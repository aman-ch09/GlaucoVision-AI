import json
from datetime import datetime
from fastapi import APIRouter, UploadFile, File, Depends, HTTPException
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import get_current_user
from app.models import User, ScanResult
from app.schemas.predict import PredictionResponse
from app.schemas.chat import ChatRequest
from app.services.ml_service import process_and_predict
from app.services.groq_service import generate_clinical_report

try:
    from app.services.groq_service import ask_groq
except ImportError:
    from app.services.llm_service import ask_groq

router = APIRouter()

# --- FIX 1: THE JSON PARSER ---
def format_ai_response(data):
    """Converts raw AI JSON dictionaries into clean, human-readable medical bullet points."""
    if not data:
        return "Data unavailable"
        
    if isinstance(data, dict):
        lines = []
        for key, value in data.items():
            if isinstance(value, list):
                for item in value:
                    lines.append(f"• {item}")
            elif isinstance(value, dict):
                for sub_v in value.values():
                    lines.append(f"• {sub_v}")
            else:
                # Clean up keys like 'protective_foods' -> 'Protective Foods'
                clean_key = str(key).replace("_", " ").title()
                lines.append(f"• {clean_key}: {value}")
        return "\n\n".join(lines)
    
    elif isinstance(data, list):
        return "\n".join([f"• {str(item)}" for item in data])
        
    return str(data)

# --- SCAN ROUTE ---
@router.post("/scan", response_model=PredictionResponse)
async def analyze_scan(
    file: UploadFile = File(...), 
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    try:
        file_bytes = await file.read()
        prediction, confidence, vessel_b64 = process_and_predict(file_bytes)
        
        ai_report = generate_clinical_report(
            date_of_birth=current_user.date_of_birth,
            diagnosis_class=prediction,
            confidence=confidence
        )
        
        # Save using our new bullet-point formatter
        new_scan = ScanResult(
            user_id=current_user.user_id,
            glaucoma_probability=confidence,
            risk_level=prediction,
            clinical_assessment=format_ai_response(ai_report.get("clinical_assessment")),
            dietary_plan=format_ai_response(ai_report.get("dietary_plan")),
            precautions=format_ai_response(ai_report.get("precautions")),
            timeline=format_ai_response(ai_report.get("timeline"))
        )
        db.add(new_scan)
        db.commit()
        
        return PredictionResponse(
            diagnosis_class=prediction,
            confidence=confidence,
            vessel_image=vessel_b64,
            clinical_assessment=format_ai_response(ai_report.get("clinical_assessment")),
            dietary_plan=format_ai_response(ai_report.get("dietary_plan")),
            precautions=format_ai_response(ai_report.get("precautions")),
            timeline=format_ai_response(ai_report.get("timeline"))
        )
    except Exception as e:
        print(f"Prediction Error: {e}")
        raise HTTPException(status_code=500, detail="An error occurred while analyzing the scan.")


# --- FETCH PATIENT RECORDS ROUTE ---
@router.get("/records")
async def get_patient_records(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    scans = db.query(ScanResult).filter(ScanResult.user_id == current_user.user_id).all()
    scans.reverse() 
    
    formatted_records = []
    for index, scan in enumerate(scans):
        record_id = getattr(scan, 'scan_id', getattr(scan, 'id', index + 1))
        
        # Safely extract and format the timestamp
        scan_date = "Recent Scan"
        if hasattr(scan, 'created_at') and scan.created_at:
            try:
                scan_date = scan.created_at.strftime("%d %b %Y") 
            except:
                scan_date = str(scan.created_at).split(" ")[0]

        formatted_records.append({
            "id": f"REC-{record_id}",
            "date": scan_date, 
            "type": "Retinal AI Scan",
            "result": scan.risk_level,
            "cdr": round(scan.glaucoma_probability, 1) if scan.glaucoma_probability else 0.0,
            "status": "Warning" if scan.risk_level == "Glaucoma" else "Normal",
            "aiAnalysis": scan.clinical_assessment,
            "diet": scan.dietary_plan,
            "precautions": scan.precautions
        })

    # Safely check for username, name, or full_name
    patient_name = getattr(current_user, 'full_name', getattr(current_user, 'username', getattr(current_user, 'name', 'Patient')))

    age = 0
    if hasattr(current_user, 'date_of_birth') and current_user.date_of_birth:
        try:
            today = datetime.today()
            dob = datetime.strptime(str(current_user.date_of_birth), "%Y-%m-%d")
            age = today.year - dob.year - ((today.month, today.day) < (dob.month, dob.day))
        except:
            age = 0 

    return {
        "id": f"PT-{current_user.user_id}",
        "name": patient_name, 
        "age": age,
        "bloodType": getattr(current_user, 'blood_type', 'Unknown'),
        "records": formatted_records
    }


# --- MIGRATED CHAT ROUTE ---
@router.post("/chat")
async def chat_with_doctor(
    request: ChatRequest,
    current_user: User = Depends(get_current_user) 
):
    prompt = f"""
    Context: Patient diagnosed with {request.context_diagnosis} ({request.context_confidence}%).
    User Question: {request.message}
    TARGET LANGUAGE: {request.language}
    
    Instruction: Answer the user's question accurately. 
    CRITICAL: The answer MUST be translated into {request.language}.
    """
    reply = ask_groq(prompt)
    return {"reply": reply}


# --- MIGRATED DOWNLOAD ROUTE ---
@router.get("/download-report")
def download_report():
    return FileResponse("report.pdf", media_type="application/pdf", filename="Patient_Report.pdf")