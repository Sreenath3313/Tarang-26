# AI Campus Guardian

Proactive student wellbeing and campus intelligence platform for modern universities. Predict dropout risks, provide targeted interventions, and optimize campus resources all in one unified SaaS application.

## 🌟 Features

### 1. Student Wellbeing Monitoring
- **Daily Mood Check-ins**: Soft, supportive UI for students to share how they feel.
- **Wellbeing Dashboard**: View academic progression and wellbeing score visually.
- **Anonymous Help Requests**: Allow students to get help securely.
- **AI Coach Interface**: Supportive suggestions for time-management and stress relief.

### 2. Mentor & Counselor Portal
- **Risk Monitoring Table**: Filterable table showing AI-determined student risks ranging from Safe to Critical.
- **Student Profile Timeline**: Drill down into a student's attendance history, mood patterns, and past interventions.
- **Intervention Management**: Schedule meetings and log detailed observation notes.

### 3. Campus Intelligence (Admin)
- **Risk Distribution Charts**: Understand which departments need the most support.
- **Resource Optimization**: Beautiful Area Charts monitoring energy consumption vs building occupancy.
- **Automated AI Suggestions**: System-generated insights bridging wellbeing data and resource data.

## 🏗 Architecture

The platform follows a modern full-stack monorepo structure:
- **Frontend**: Next.js (App Router), React, Tailwind CSS, Recharts for stunning premium UI components.
- **Backend API**: Node.js, Express, TypeScript serving REST endpoints and aggregating data.
- **AI Microservice**: Python FastAPI, scikit-learn mock Random Forest model to predict risk based on behavior.
- **Database & Auth**: Supabase PostgreSQL schemas with robust Row-Level Security (RLS) separating roles.

## 🚀 Getting Started

### Prerequisites
- Node.js > 18
- Python > 3.9
- Supabase Account / Local CLI

### 1. Database Setup
Create a Supabase project. Navigate to `supabase/migrations/0000_initial_schema.sql` and run this in your SQL Editor to provision tables and RLS policies.

### 2. Run the AI Prediction Service
```bash
cd ai-service
python -m venv venv
# Activate venv: source venv/bin/activate (Linux/Mac) or .\venv\Scripts\activate (Windows)
pip install -r requirements.txt # (fastapi uvicorn scikit-learn pandas numpy pydantic)
python train_model.py # Generates dummy model.joblib
uvicorn app:app --reload --port 8001
```

### 3. Run the Backend Node Server
```bash
cd backend
npm install
# Create a .env file with SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY
npm run dev
```

### 4. Run the Next.js Frontend
```bash
cd frontend
npm install
# Create .env.local with NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY
npm run dev
```
Navigate to `http://localhost:3000` to view the beautiful Landing Page. Select Student, Mentor, or Admin Login to view the respective dashboards!
