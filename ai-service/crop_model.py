"""Crop Recommendation ML Service powered by Scikit-learn RandomForest."""
import os
import joblib
import numpy as np
from knowledge_base import CROP_PROFILES


class CropRecommendationEngine:
    def __init__(self, model_path: str = "models/crop_recommender.joblib"):
        self.model_path = model_path
        self.model = None
        self.loaded = False
        self._load()

    def _load(self):
        if os.path.exists(self.model_path):
            self.model = joblib.load(self.model_path)
            self.loaded = True

    def predict(
        self,
        nitrogen: float,
        phosphorus: float,
        potassium: float,
        temperature: float,
        humidity: float,
        ph: float,
        rainfall: float,
        soil_type: str = "",
        season: str = "",
        top_k: int = 5,
    ) -> dict:
        if not self.loaded:
            raise RuntimeError("Crop recommender model is not loaded. Run train_models.py first.")

        features = np.array([[nitrogen, phosphorus, potassium, temperature, humidity, ph, rainfall]], dtype=float)
        probs = self.model.predict_proba(features)[0]
        classes = self.model.classes_

        # Light contextual boost only for soil/season compatibility display without fabricating scores
        ranked = []
        for cls, p in zip(classes, probs):
            profile = CROP_PROFILES.get(cls, {})
            season_match = bool(season) and season.lower() in profile.get("season", "").lower()
            soil_match = bool(soil_type) and any(
                tok in profile.get("soil_type", "").lower()
                for tok in soil_type.lower().replace("/", " ").split()
                if len(tok) > 3
            )
            ranked.append((cls, float(p), season_match, soil_match, profile))

        ranked.sort(key=lambda x: x[1], reverse=True)
        top = ranked[:top_k]

        recommendations = []
        for rank_idx, (crop, prob, season_match, soil_match, profile) in enumerate(top, start=1):
            suitability_pct = round(min(98.5, max(5.0, prob * 100.0)), 1)
            compat = "Excellent" if (soil_match and season_match) else ("Good" if (soil_match or season_match or suitability_pct >= 25) else "Moderate")
            recommendations.append({
                "rank": rank_idx,
                "crop": crop,
                "suitabilityPercent": suitability_pct,
                "soilCompatibility": compat,
                "optimalSoilType": profile.get("soil_type", "Loamy"),
                "growingPeriod": profile.get("growing_days", "90–120 days"),
                "waterRequirement": profile.get("water_req", "Moderate"),
                "idealSeason": profile.get("season", "Kharif / Rabi"),
                "farmingRecommendation": profile.get("tip", "Follow local KVK nutrient scheduling and regular field scouting.")
            })

        return {
            "modelType": "scikit-learn-random-forest",
            "isDemoMode": False,
            "recommendations": recommendations,
            "disclaimer": "Suitability percentages are estimated ML model probabilities from agronomic NPK/climate envelopes and do not guarantee actual harvest yield."
        }
