from groq import Groq
from app.core.config import settings

def ask_groq(prompt: str) -> str:
    """Sends a prompt to the Groq API and returns the generated medical report."""
    if not settings.GROQ_API_KEY or "YOUR_GROQ_API_KEY" in settings.GROQ_API_KEY:
        return "System Error: Missing Groq API Key in environment configuration."
    
    try:
        client = Groq(api_key=settings.GROQ_API_KEY)
        completion = client.chat.completions.create(
            model="llama-3.1-8b-instant",
            messages=[
                {"role": "system", "content": "You are a helpful expert ophthalmologist assistant."},
                {"role": "user", "content": prompt}
            ],
            temperature=0.7,
            max_tokens=300,
        )
        return completion.choices[0].message.content
    except Exception as e:
        return f"AI Communication Error: {str(e)}"