from sqlalchemy import Column, Integer, String, Float, DateTime, Date, ForeignKey, Text
from sqlalchemy.orm import relationship
from datetime import datetime, timezone
from app.core.database import Base

class User(Base):
    __tablename__ = "users"

    user_id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    email = Column(String(100), unique=True, index=True, nullable=False)
    password_hash = Column(String(255), nullable=False)
    
    # Replaced 'age' with exact Date of Birth
    date_of_birth = Column(Date, nullable=False) 
    gender = Column(String(20), nullable=True)
    
    # Establish relationship to scans
    scans = relationship("ScanResult", back_populates="patient")


class ScanResult(Base):
    __tablename__ = "scan_results"

    scan_id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.user_id"), nullable=False)
    scan_date = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    glaucoma_probability = Column(Float, nullable=False)
    risk_level = Column(String(50), nullable=False)
    
    # Groq AI Generated Structured Fields
    clinical_assessment = Column(Text, nullable=True)
    dietary_plan = Column(Text, nullable=True)
    precautions = Column(Text, nullable=True)
    timeline = Column(Text, nullable=True)
    
    # Establish relationship to user
    patient = relationship("User", back_populates="scans")