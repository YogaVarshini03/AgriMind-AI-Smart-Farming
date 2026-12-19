"""Crop Disease Detection Engine for AgriMind.

Dual-mode architecture:
1. CNN Mode (when a real TensorFlow/Keras PlantVillage model file exists at
   PLANT_DISEASE_CNN_MODEL_PATH + class map JSON).
2. Spectral Computer-Vision + RandomForest Mode (default honest fallback):
   Uses OpenCV/PIL on the actual uploaded image pixels to extract HSV/LAB color
   indices, ExG chlorophyll ratio, chlorosis (yellowing), necrosis (browning),
   dark lesions, white/powdery patches, edge density, and texture variance, then
   classifies with our trained Scikit-learn RandomForestClassifier.
   Explicitly reports `modelType: "spectral-cv-rf"` and `isDemoModel: true` so the
   UI transparently tells the user it is a computer-vision screening tool rather
   than a certified PlantVillage CNN diagnosis.
"""
import io
import json
import os
import joblib
import numpy as np
from PIL import Image
from knowledge_base import DISEASE_KB

try:
    import cv2
    HAS_CV2 = True
except ImportError:
    HAS_CV2 = False


class DiseaseDetectionEngine:
    def __init__(
        self,
        rf_model_path: str = "models/disease_leaf_clf.joblib",
        cnn_model_path: str = "models/plant_disease_cnn.keras",
        cnn_class_map_path: str = "models/plant_disease_classes.json",
    ):
        self.rf_model = joblib.load(rf_model_path) if os.path.exists(rf_model_path) else None
        self.cnn_model = None
        self.cnn_classes = []
        self.mode = "spectral-cv-rf" if self.rf_model is not None else "unavailable"
        self._try_load_cnn(cnn_model_path, cnn_class_map_path)

    def _try_load_cnn(self, cnn_path: str, map_path: str):
        if os.path.exists(cnn_path) and os.path.exists(map_path):
            try:
                import tensorflow as tf  # optional heavy dependency
                self.cnn_model = tf.keras.models.load_model(cnn_path)
                with open(map_path, "r", encoding="utf-8") as f:
                    self.cnn_classes = json.load(f)
                self.mode = "cnn-tensorflow"
            except Exception as exc:
                print(f"[DiseaseEngine] Could not load TF CNN model ({exc}); using spectral-cv-rf.")

    def _extract_features(self, rgb_img: np.ndarray) -> tuple[np.ndarray, dict]:
        # Resize to standardized 256x256 for fast deterministic analysis
        pil_resized = Image.fromarray(rgb_img).resize((256, 256))
        arr = np.asarray(pil_resized, dtype=np.uint8)

        # Normalize RGB channels
        r = arr[:, :, 0].astype(np.float32) / 255.0
        g = arr[:, :, 1].astype(np.float32) / 255.0
        b = arr[:, :, 2].astype(np.float32) / 255.0

        # Excess Green Index (ExG) = 2G - R - B
        exg = (2.0 * g) - r - b
        # Convert to HSV
        if HAS_CV2:
            hsv = cv2.cvtColor(arr, cv2.COLOR_RGB2HSV)
            h = hsv[:, :, 0].astype(np.float32) * 2.0  # 0..360 deg
            s = hsv[:, :, 1].astype(np.float32) / 255.0
            v = hsv[:, :, 2].astype(np.float32) / 255.0
            gray = cv2.cvtColor(arr, cv2.COLOR_RGB2GRAY)
            edges = cv2.Canny(gray, 80, 180)
            edge_density = float(np.mean(edges > 0))
            lap_var = float(min(1.0, cv2.Laplacian(gray, cv2.CV_64F).var() / 1800.0))
        else:
            # Pure NumPy fallback HSV
            hsv_img = np.asarray(pil_resized.convert("HSV"), dtype=np.float32)
            h = hsv_img[:, :, 0] * (360.0 / 255.0)
            s = hsv_img[:, :, 1] / 255.0
            v = hsv_img[:, :, 2] / 255.0
            gray = (0.299 * r + 0.587 * g + 0.114 * b) * 255.0
            gx = np.abs(np.diff(gray, axis=1))
            gy = np.abs(np.diff(gray, axis=0))
            edge_density = float((np.mean(gx > 28) + np.mean(gy > 28)) / 2.0)
            lap_var = float(min(1.0, np.std(gray) / 90.0))

        # Background masking: exclude near-black shadows & plain bright studio white background
        foreground_mask = ~((s < 0.10) & (v > 0.90)) & (v > 0.08)
        if np.sum(foreground_mask) < 500:
            foreground_mask = np.ones_like(v, dtype=bool)

        hf = h[foreground_mask]
        sf = s[foreground_mask]
        vf = v[foreground_mask]
        exgf = exg[foreground_mask]

        # Spectral pathology masks
        healthy_green = ((hf >= 68) & (hf <= 165) & (sf >= 0.18) & (vf >= 0.20)).mean()
        chlorosis_yellow = ((hf >= 38) & (hf < 68) & (sf >= 0.22) & (vf >= 0.28)).mean()
        necrosis_brown = ((hf >= 10) & (hf < 38) & (sf >= 0.18) & (vf >= 0.16) & (vf <= 0.72)).mean()
        dark_lesion = ((vf < 0.24) & (sf < 0.65)).mean()
        white_mildew = ((sf < 0.16) & (vf >= 0.58) & (vf <= 0.92)).mean()

        mean_exg_norm = float(np.clip((np.mean(exgf) + 0.5) / 1.2, 0.0, 1.0))
        sat_mean = float(np.mean(sf))
        val_std = float(np.clip(np.std(vf) * 1.4, 0.0, 1.0))

        vec = np.array([[
            float(healthy_green),
            float(chlorosis_yellow),
            float(necrosis_brown),
            float(dark_lesion),
            float(white_mildew),
            mean_exg_norm,
            float(min(1.0, edge_density)),
            lap_var,
            sat_mean,
            val_std,
        ]], dtype=float)

        metrics = {
            "healthyGreenPercent": round(float(healthy_green * 100.0), 1),
            "chlorosisPercent": round(float(chlorosis_yellow * 100.0), 1),
            "necrosisBrownPercent": round(float(necrosis_brown * 100.0), 1),
            "darkLesionPercent": round(float(dark_lesion * 100.0), 1),
            "powderyWhitePercent": round(float(white_mildew * 100.0), 1),
            "chlorophyllIndex": round(float(np.mean(exgf)), 3),
            "edgeTextureScore": round(float(edge_density * 100.0), 1),
        }
        return vec, metrics

    def predict(self, image_bytes: bytes, crop_type: str = "General Crop") -> dict:
        img = Image.open(io.BytesIO(image_bytes)).convert("RGB")
        rgb = np.asarray(img, dtype=np.uint8)
        feat_vec, spectral = self._extract_features(rgb)

        if self.mode == "cnn-tensorflow" and self.cnn_model is not None:
            resized = np.asarray(img.resize((224, 224)), dtype=np.float32) / 255.0
            preds = self.cnn_model.predict(np.expand_dims(resized, axis=0), verbose=0)[0]
            top_idx = int(np.argmax(preds))
            disease_name = self.cnn_classes[top_idx]
            confidence = round(float(preds[top_idx] * 100.0), 1)
            is_demo_model = False
            model_note = "Predicted by loaded TensorFlow/Keras CNN model."
        elif self.rf_model is not None:
            probs = self.rf_model.predict_proba(feat_vec)[0]
            classes = self.rf_model.classes_
            order = np.argsort(probs)[::-1]
            top_idx = int(order[0])
            disease_name = str(classes[top_idx])
            confidence = round(float(probs[top_idx] * 100.0), 1)
            # Keep honesty: cap confidence realistically for spectral screening
            confidence = min(92.0, confidence)
            is_demo_model = True
            model_note = (
                "Analyzed using OpenCV/PIL HSV spectral pathology features + Scikit-learn RandomForest screening model "
                "(no PlantVillage TensorFlow CNN weights currently mounted). Treat as preliminary screening and verify with a local KVK/agronomist."
            )
            top_candidates = [
                {"disease": str(classes[int(i)]), "probability": round(float(min(92.0, probs[int(i)] * 100.0)), 1)}
                for i in order[:3]
            ]
        else:
            raise RuntimeError("No disease classification model available.")

        kb = DISEASE_KB.get(disease_name, DISEASE_KB["Healthy Leaf"])
        # Derive an honest leaf health score from actual green/lesion pixel metrics
        health_score = round(float(np.clip(
            spectral["healthyGreenPercent"] * 1.05
            - spectral["necrosisBrownPercent"] * 1.15
            - spectral["darkLesionPercent"] * 0.9
            - spectral["chlorosisPercent"] * 0.55
            - spectral["powderyWhitePercent"] * 0.75
            + 12.0,
            8.0, 98.0
        )), 1)

        return {
            "detectedCrop": crop_type or "General Crop",
            "predictedDisease": disease_name,
            "confidenceScore": confidence,
            "cropHealthStatus": kb["health_status"],
            "severity": kb["severity"],
            "leafHealthScore": health_score,
            "description": kb["description"],
            "causes": kb["causes"],
            "symptoms": kb["symptoms"],
            "recommendedTreatment": kb["recommended_treatment"],
            "preventiveMeasures": kb["preventive_measures"],
            "organicOptions": kb["organic_options"],
            "chemicalInfo": kb["chemical_info"],
            "safetyPrecautions": kb["safety_precautions"],
            "spectralMetrics": spectral,
            "topCandidates": top_candidates if self.mode != "cnn-tensorflow" else [{"disease": disease_name, "probability": confidence}],
            "modelType": self.mode,
            "isDemoModel": is_demo_model,
            "modelNotice": model_note,
        }
