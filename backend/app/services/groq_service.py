import os
import json
from datetime import date
from groq import Groq
from dotenv import load_dotenv


load_dotenv()
api_key = os.environ.get("GROQ_API_KEY")
if not api_key:
    raise ValueError("GROQ_API_KEY is missing from the .env file!")
client = Groq(api_key=os.environ.get("GROQ_API_KEY"))

def calculate_age(date_of_birth: date) -> int:
    """Calculates exact age based on today's date."""
    today = date.today()
    return today.year - date_of_birth.year - ((today.month, today.day) < (date_of_birth.month, date_of_birth.day))

def generate_clinical_report(date_of_birth: date, diagnosis_class: str, confidence: float) -> dict:
    """
    Sends patient data to Groq and returns a strictly formatted JSON report.
    """
    age = calculate_age(date_of_birth)
    
    system_prompt = """
    You are an elite, empathetic AI Ophthalmologist. 
    Your job is to analyze retinal scan results and provide a highly detailed, personalized clinical summary.
    You MUST respond in pure, valid JSON format. Do not include markdown formatting like ```json.
    """

    user_prompt = f"""
    Patient Profile:
    - Age: {age} years old
    - Scan Result: {diagnosis_class}
    - AI Confidence Score: {confidence * 100:.1f}%

    Based on this specific age and diagnosis, generate a personalized report. 
    
    Required JSON Structure:
    {{
        "clinical_assessment": "Explain their condition clearly. Is it normal? Is it dangerous? What does the confidence score mean in simple terms?",
        "dietary_plan": "Detail specific foods to eat and avoid to protect their optic nerve at {age} years old.",
        "precautions": "List specific daily habits, screen-time rules, or physical activities to avoid that might increase eye pressure.",
        "timeline": "Tell them exactly how many days/weeks they should follow this routine, and explicitly state if/when they need to visit an eye doctor based on the severity."
    }}
    """

    try:
        # 3. CALL GROQ API (Using Llama 3 for fast, smart reasoning)
        chat_completion = client.chat.completions.create(
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_prompt}
            ],
           model="llama-3.1-8b-instant",
            response_format={"type": "json_object"}, # FORCES JSON OUTPUT
            temperature=0.7, # Slightly creative but highly clinical
        )

        # 4. PARSE AND RETURN THE JSON
        report_data = json.loads(chat_completion.choices[0].message.content)
        return report_data

    except Exception as e:
        print(f"Groq API Error: {e}")
        # Fallback safety in case the API fails
        return {
            "clinical_assessment": f"The ML model detected {diagnosis_class}. Our AI doctor is currently unavailable to generate a detailed summary.",
            "dietary_plan": "Maintain a balanced diet rich in leafy greens.",
            "precautions": "Wear UV protection and rest your eyes frequently.",
            "timeline": "Please consult a human ophthalmologist immediately for a verified diagnosis."
        }