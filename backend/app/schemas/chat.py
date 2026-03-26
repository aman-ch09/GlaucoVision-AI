from pydantic import BaseModel

class ChatRequest(BaseModel):
    message: str
    context_diagnosis: str
    context_confidence: str
    language: str = "English"