from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager

from app.api.auth import router as auth_router 
from app.core.config import settings
from app.core.database import engine, Base
from app.models import User, ScanResult
from app.api.predict import router as predict_router

# Safely create tables using the pure Python driver
@asynccontextmanager
async def lifespan(app: FastAPI):
    print("Connecting to NeonDB...")
    Base.metadata.create_all(bind=engine)
    print("Database check complete!")
    yield

app = FastAPI(title=settings.APP_NAME, lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Health Check Route
@app.get("/health", tags=["System"])
def health_check():
    return {"status": "success", "message": "GlaucoVision AI Backend is LIVE!"}

# Attach routers
app.include_router(auth_router, prefix="/auth", tags=["Authentication"]) 
app.include_router(predict_router, prefix="/api", tags=["Predict"])


#uvicorn app.main:app --reload --host 0.0.0.0 --port 8000