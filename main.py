from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional
import uvicorn
import os
from dotenv import load_dotenv

load_dotenv()

app = FastAPI(
    title="Performance Sports ML Service",
    description="Servicio de Machine Learning para análisis deportivo",
    version="1.0.0"
)

# Configurar CORS con variables de entorno
cors_origins = os.getenv("CORS_ORIGINS", "http://localhost:3000,http://localhost:3001").split(",")
app.add_middleware(
    CORSMiddleware,
    allow_origins=cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Modelos de datos
class TrainingData(BaseModel):
    heart_rate: List[float]
    duration: float
    intensity: str
    sport_type: str
    user_id: str

class FatiguePrediction(BaseModel):
    fatigue_level: float
    confidence: float
    recommendations: List[str]

class PerformancePrediction(BaseModel):
    predicted_performance: float
    confidence: float
    factors: List[str]

class InjuryRisk(BaseModel):
    risk_level: float
    confidence: float
    risk_factors: List[str]
    recommendations: List[str]

# Endpoints básicos
@app.get("/")
async def root():
    return {"message": "Performance Sports ML Service"}

@app.get("/health")
async def health_check():
    return {"status": "healthy"}

@app.post("/predict/fatigue", response_model=FatiguePrediction)
async def predict_fatigue(training_data: TrainingData):
    """
    Predice el nivel de fatiga basado en datos de entrenamiento
    """
    # Aquí implementarías el modelo real de ML
    # Por ahora retornamos datos simulados
    return FatiguePrediction(
        fatigue_level=0.7,
        confidence=0.85,
        recommendations=[
            "Considera reducir la intensidad del próximo entrenamiento",
            "Aumenta el tiempo de recuperación",
            "Mantén una hidratación adecuada"
        ]
    )

@app.post("/predict/performance", response_model=PerformancePrediction)
async def predict_performance(training_data: TrainingData):
    """
    Predice el rendimiento futuro basado en datos históricos
    """
    return PerformancePrediction(
        predicted_performance=0.85,
        confidence=0.78,
        factors=[
            "Frecuencia cardíaca promedio",
            "Duración del entrenamiento",
            "Tipo de deporte"
        ]
    )

@app.post("/analyze/injury-risk", response_model=InjuryRisk)
async def analyze_injury_risk(training_data: TrainingData):
    """
    Analiza el riesgo de lesión basado en patrones de entrenamiento
    """
    return InjuryRisk(
        risk_level=0.3,
        confidence=0.82,
        risk_factors=[
            "Aumento súbito en la intensidad",
            "Falta de días de descanso"
        ],
        recommendations=[
            "Incluye más días de recuperación",
            "Progresión gradual en la intensidad"
        ]
    )

if __name__ == "__main__":
    port = int(os.getenv("PORT", 8000))
    uvicorn.run(app, host="0.0.0.0", port=port)
