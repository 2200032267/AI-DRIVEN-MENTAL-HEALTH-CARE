import os
import json
import numpy as np
import pandas as pd
from sklearn.preprocessing import MinMaxScaler, StandardScaler

# Paths
RAW_PATH = "data/raw/hybrid_user_data.csv"
PROCESSED_DIR = "data/processed/"
os.makedirs(PROCESSED_DIR, exist_ok=True)


# ---------------------------------------------------------
# Feature Groups
# ---------------------------------------------------------
PHYSIO_FEATURES = [
    "heart_rate", "hrv", "spo2", "steps",
    "activity_level", "sleep_hours",
    "sleep_quality", "body_temperature"
]

BEHAVIOR_FEATURES = [
    "text_sentiment", "emotion_score", "voice_stress",
    "social_interaction_level", "facial_emotion_score",
    "speech_rate"
]

LIFESTYLE_FEATURES = [
    "diet_score", "hydration_level",
    "screen_time", "environmental_context"
]

MEDICAL_FEATURES = [
    "age", "chronic_condition", "medication_flag"
]

RL_FEEDBACK = [
    "recommendation_id", "user_feedback",
    "explicit_feedback", "health_improvement_score"
]


# ---------------------------------------------------------
# Create 7-day rolling windows for LSTM
# ---------------------------------------------------------
def create_lstm_sequences(data, seq_len=7):
    X = []
    for i in range(len(data) - seq_len):
        X.append(data[i:i+seq_len])
    return np.array(X)


# ---------------------------------------------------------
# Main Preprocessing Function
# ---------------------------------------------------------
def preprocess_hybrid_data():

    print("Loading dataset...")
    df = pd.read_csv(RAW_PATH)

    # ------------------------------
    # 1. Extract feature groups
    # ------------------------------
    physio = df[PHYSIO_FEATURES].values
    behavior = df[BEHAVIOR_FEATURES].values
    lifestyle = df[LIFESTYLE_FEATURES].values
    medical = df[MEDICAL_FEATURES].values

    # ------------------------------
    # 2. Apply normalization
    # ------------------------------

    # MinMax scaling for physiological features
    physio_scaler = MinMaxScaler()
    physio_scaled = physio_scaler.fit_transform(physio)

    # Standard scaling for behavioral, lifestyle, medical
    behavior_scaler = StandardScaler()
    behavior_scaled = behavior_scaler.fit_transform(behavior)

    lifestyle_scaler = StandardScaler()
    lifestyle_scaled = lifestyle_scaler.fit_transform(lifestyle)

    medical_scaler = StandardScaler()
    medical_scaled = medical_scaler.fit_transform(medical)

    # Combine all non-physio features for MLP
    mlp_features = np.concatenate([
        behavior_scaled, lifestyle_scaled, medical_scaled
    ], axis=1)

    # ------------------------------
    # 3. Create LSTM sequences
    # ------------------------------
    physio_sequences = create_lstm_sequences(physio_scaled, seq_len=7)

    # Align MLP data (remove first 7 rows)
    mlp_features = mlp_features[7:]

    # ------------------------------
    # 4. Save processed dataset
    # ------------------------------
    np.save(PROCESSED_DIR + "hybrid_physio_sequences.npy", physio_sequences)
    np.save(PROCESSED_DIR + "hybrid_behavior_vectors.npy", mlp_features)

    # Save scalers metadata
    scalers = {
        "physio_scaler": physio_scaler.scale_.tolist(),
        "physio_min": physio_scaler.min_.tolist(),
        "behavior_mean": behavior_scaler.mean_.tolist(),
        "behavior_std": behavior_scaler.scale_.tolist()
    }
    with open(PROCESSED_DIR + "hybrid_metadata.json", "w") as f:
        json.dump(scalers, f, indent=4)

    print("\nHybrid preprocessing complete!")
    print(f"Saved: hybrid_physio_sequences.npy")
    print(f"Saved: hybrid_behavior_vectors.npy")
    print(f"Saved: hybrid_metadata.json")


if __name__ == "__main__":
    preprocess_hybrid_data()
