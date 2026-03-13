from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
import joblib
import pandas as pd
import numpy as np
from fastapi.middleware.cors import CORSMiddleware
import os

app = FastAPI(title="AI Campus Guardian Prediction Service")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Load model if present, otherwise fail predictably
MODEL_PATH = "model.joblib"
FEATURES_PATH = "features.joblib"

if os.path.exists(MODEL_PATH) and os.path.exists(FEATURES_PATH):
    model = joblib.load(MODEL_PATH)
    feature_names = joblib.load(FEATURES_PATH)
else:
    model = None
    feature_names = None
    print("WARNING: Model artifacts not found. Run train_model.py first.")

class FeaturesInput(BaseModel):
    attendance_rate: float
    gpa: float
    engagement_score: float
    isolation_score: float
    recent_mood: float

class ChatMessage(BaseModel):
    message: str

@app.post("/predict")
def predict_risk(data: FeaturesInput):
    if model is None:
        raise HTTPException(status_code=500, detail="Model is not loaded")
        
    input_df = pd.DataFrame([{
        'attendance_rate': data.attendance_rate,
        'gpa': data.gpa,
        'engagement_score': data.engagement_score,
        'isolation_score': data.isolation_score,
        'recent_mood': data.recent_mood
    }])
    
    # Predict risk score
    risk_score = float(model.predict(input_df)[0])
    
    # Determine risk level
    if risk_score > 75:
        level = "critical"
    elif risk_score > 50:
        level = "high_risk"
    elif risk_score > 30:
        level = "monitor"
    else:
        level = "safe"
        
    # Feature importance extraction (simplified as absolute deviations from 'safe' norms)
    # E.g., if attendance is low, it contributed a lot.
    contributions = {}
    if data.attendance_rate < 75:
        contributions["Poor Attendance"] = (75 - data.attendance_rate) * 1.5
    if data.gpa < 2.5:
        contributions["Low GPA"] = (2.5 - data.gpa) * 15
    if data.isolation_score > 60:
        contributions["High Isolation"] = data.isolation_score * 0.5
    if data.recent_mood >= 3:
        contributions["Negative Mood"] = data.recent_mood * 5
        
    explanation = "General risk factors are low."
    if contributions:
        highest_factor = max(contributions, key=contributions.get)
        explanation = f"Primary risk factor: {highest_factor}. Other contributing factors include generally poor engagement."

    return {
        "risk_score": round(risk_score, 1),
        "risk_level": level,
        "explanation": explanation
    }

@app.get("/health")
def health_check():
    return {"status": "ok", "model_loaded": model is not None}

@app.post("/chat")
def chat_with_ai(data: ChatMessage):
    """
    Mock endpoint simulating an LLM generating wellness advice.
    In production, this would connect to an LLM API (like OpenAI or Gemini) 
    using the student's data as context.
    """
    msg_low = data.message.lower()
    
    if "stress" in msg_low or "overwhelm" in msg_low or "anxious" in msg_low:
        reply = "I hear you. University can be incredibly stressful. It might help to break down your tasks into smaller, manageable chunks. Have you tried the 25-minute Pomodoro method today?"
    elif "alone" in msg_low or "lonely" in msg_low or "isolation" in msg_low:
        reply = "It's normal to feel isolated sometimes. Consider joining a campus club or just reaching out to a classmate about an assignment. Even a small connection helps. Would you like me to show you upcoming campus events?"
    elif "sleep" in msg_low or "tired" in msg_low or "exhausted" in msg_low:
        reply = "Sleep is critical for academic performance and mental health. Try to establish a consistent bedtime and avoid screens an hour before sleep. Does your schedule allow you to get 7-8 hours tonight?"
    elif "assignment" in msg_low or "exam" in msg_low or "study" in msg_low:
        reply = "Exams and assignments are tough! Don't forget that your professors and TAs have office hours designed specifically to help you. When is the deadline?"
    else:
        reply = f"I'm here to support your wellbeing. You mentioned '{data.message}'. Can you tell me a bit more about how you're feeling about that?"
        
    return {"reply": reply}
