from pydantic import BaseModel

class PredictionResponse(BaseModel):
    # ML Model Outputs
    diagnosis_class: str
    confidence: float
    vessel_image: str
    
    # Groq AI Generated Clinical Summary (Structured)
    clinical_assessment: str
    dietary_plan: str
    precautions: str
    timeline: str