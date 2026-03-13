import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestRegressor
import joblib

def create_mock_model():
    print("Generating mock training data...")
    # Features: attendance_rate (0-100), gpa (0-4), engagement_score (0-100), isolation_score (0-100), recent_mood (1-4: happy-overwhelmed)
    np.random.seed(42)
    n_samples = 1000
    
    attendance = np.random.uniform(50, 100, n_samples)
    gpa = np.random.uniform(1.0, 4.0, n_samples)
    engagement = np.random.uniform(20, 100, n_samples)
    isolation = np.random.uniform(0, 100, n_samples)
    mood = np.random.randint(1, 5, n_samples)
    
    X = pd.DataFrame({
        'attendance_rate': attendance,
        'gpa': gpa,
        'engagement_score': engagement,
        'isolation_score': isolation,
        'recent_mood': mood
    })
    
    # Calculate simple deterministic target (Risk Score 0-100)
    # High risk if low attendance, low gpa, low engagement, high isolation, high mood int
    risk = (
        (100 - attendance) * 1.5 + 
        (4.0 - gpa) * 10 + 
        (100 - engagement) * 0.5 + 
        isolation * 0.8 + 
        (mood - 1) * 10
    )
    
    # Normalize to 0-100
    risk = np.clip((risk / risk.max()) * 100, 0, 100)
    y = risk
    
    print("Training RandomForest model...")
    model = RandomForestRegressor(n_estimators=100, random_state=42)
    model.fit(X, y)
    
    print("Saving model to model.joblib...")
    joblib.dump(model, 'model.joblib')
    # Save column names to identify them during prediction
    joblib.dump(list(X.columns), 'features.joblib')
    print("Done!")

if __name__ == "__main__":
    create_mock_model()
