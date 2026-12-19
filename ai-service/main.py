"""AgriMind Python FastAPI AI/ML Microservice."""
import os
from typing import Optional
from fastapi import FastAPI, File, Form, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from crop_model import CropRecommendationEngine
from disease_model import DiseaseDetectionEngine
from fertilizer_engine import analyze_soil_and_fertilizer

ALLOWED_IMAGE_TYPES = {"image/jpeg", "image/jpg", "image/png", "image/webp"}
MAX_IMAGE_BYTES = 10 * 1024 * 1024  # 10 MB

app = FastAPI(
    title="AgriMind AI/ML Service",
    description="Crop disease detection, crop recommendation, soil analysis, and fertilizer category guidance.",
    version="1.0.0",
)

origins = [o.strip() for o in os.getenv("CORS_ORIGINS", "http://localhost:5173,http://localhost:8080").split(",") if o.strip()]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

model_dir = os.getenv("MODEL_DIR", "models")
disease_engine = DiseaseDetectionEngine(
    rf_model_path=os.path.join(model_dir, "disease_leaf_clf.joblib"),
    cnn_model_path=os.getenv("PLANT_DISEASE_CNN_MODEL_PATH", os.path.join(model_dir, "plant_disease_cnn.keras")),
    cnn_class_map_path=os.getenv("PLANT_DISEASE_CLASS_MAP_PATH", os.path.join(model_dir, "plant_disease_classes.json")),
)
crop_engine = CropRecommendationEngine(model_path=os.path.join(model_dir, "crop_recommender.joblib"))


class CropRequest(BaseModel):
    nitrogen: float = Field(..., ge=0, le=300)
    phosphorus: float = Field(..., ge=0, le=300)
    potassium: float = Field(..., ge=0, le=350)
    temperature: float = Field(..., ge=-5, le=55)
    humidity: float = Field(..., ge=0, le=100)
    ph: float = Field(..., ge=2.5, le=10.5)
    rainfall: float = Field(..., ge=0, le=600)
    soilType: Optional[str] = ""
    season: Optional[str] = ""
    location: Optional[str] = ""


class SoilFertilizerRequest(BaseModel):
    crop: str = Field("General", min_length=1, max_length=80)
    nitrogen: float = Field(..., ge=0, le=400)
    phosphorus: float = Field(..., ge=0, le=400)
    potassium: float = Field(..., ge=0, le=400)
    ph: float = Field(..., ge=2.5, le=10.5)
    moisture: float = Field(45.0, ge=0, le=100)
    organicCarbon: float = Field(0.65, ge=0, le=10)


@app.get("/health")
def health():
    return {
        "status": "UP",
        "service": "AgriMind AI Service",
        "diseaseModelMode": disease_engine.mode,
        "diseaseIsDemoModel": disease_engine.mode != "cnn-tensorflow",
        "cropModelLoaded": crop_engine.loaded,
    }


@app.post("/predict/disease")
async def predict_disease(
    file: UploadFile = File(...),
    cropType: str = Form("General Crop"),
):
    if file.content_type not in ALLOWED_IMAGE_TYPES:
        raise HTTPException(status_code=400, detail=f"Unsupported image format: {file.content_type}. Use JPG, PNG, or WEBP.")

    data = await file.read()
    if len(data) == 0:
        raise HTTPException(status_code=400, detail="Uploaded image file is empty.")
    if len(data) > MAX_IMAGE_BYTES:
        raise HTTPException(status_code=413, detail="Image exceeds 10 MB maximum upload size.")

    try:
        return disease_engine.predict(data, crop_type=cropType)
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Disease analysis failed: {exc}")


@app.post("/predict/crop")
def predict_crop(req: CropRequest):
    try:
        return crop_engine.predict(
            nitrogen=req.nitrogen,
            phosphorus=req.phosphorus,
            potassium=req.potassium,
            temperature=req.temperature,
            humidity=req.humidity,
            ph=req.ph,
            rainfall=req.rainfall,
            soil_type=req.soilType or "",
            season=req.season or "",
            top_k=5,
        )
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Crop recommendation failed: {exc}")


@app.post("/analyze/soil")
def analyze_soil(req: SoilFertilizerRequest):
    return analyze_soil_and_fertilizer(
        crop=req.crop,
        nitrogen=req.nitrogen,
        phosphorus=req.phosphorus,
        potassium=req.potassium,
        ph=req.ph,
        moisture=req.moisture,
        organic_carbon=req.organicCarbon,
    )
