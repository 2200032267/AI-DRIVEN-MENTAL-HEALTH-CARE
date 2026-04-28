import requests
import pandas as pd

# Read the sample CSV
df = pd.read_csv('ml_backend/data/hybrid_user_data.csv')
print(f"CSV shape: {df.shape}")
print(f"Columns: {list(df.columns)}")

# Required columns
PHYSIO_COLS = [
    "heart_rate",
    "hrv",
    "spo2",
    "steps",
    "activity_level",
    "sleep_hours",
    "sleep_quality",
    "body_temperature",
]

BEHAVIOR_VECTOR_ORDER = [
    "text_sentiment",
    "emotion_score",
    "voice_stress",
    "social_interaction_level",
    "facial_emotion_score",
    "speech_rate",
    "screen_time",
    "diet_score",
    "hydration_level",
    "environmental_context",
    "age",
    "chronic_condition",
    "user_feedback",
    "explicit_feedback",
    "health_improvement_score",
]

required = set(PHYSIO_COLS + BEHAVIOR_VECTOR_ORDER)
missing = [c for c in required if c not in df.columns]
print(f"\nMissing columns: {missing}")

# Try uploading
print("\n--- Testing CSV upload ---")
with open('ml_backend/data/hybrid_user_data.csv', 'rb') as f:
    files = {'file': f}
    response = requests.post('http://localhost:8000/api/ml/recommendation', files=files)
    print(f"Status: {response.status_code}")
    print(f"Response: {response.json()}")
