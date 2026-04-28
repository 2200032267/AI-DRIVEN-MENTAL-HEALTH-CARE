from __future__ import annotations

from pathlib import Path
from typing import Dict, List

import io
import numpy as np
import pandas as pd
import torch
import torch.nn as nn
from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware

BASE_DIR = Path(__file__).resolve().parent
MODELS_DIR = BASE_DIR / "models"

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

ACTIONS: Dict[int, str] = {
    0: "Drink a glass of water",
    1: "Take a short walk for 10 minutes",
    2: "Do 5 minutes of deep breathing",
    3: "Take a 20-minute nap",
    4: "Reduce screen exposure for 30 minutes",
    5: "Stretch your body for 5 minutes",
    6: "Meditation for 10 minutes",
    7: "Light exercise for 15 minutes",
    8: "Avoid caffeine for the next few hours",
    9: "Spend 5 minutes journaling",
    10: "Call or talk to a close friend",
    11: "Relax and rest for a few minutes",
}


class BehavioralMLP(nn.Module):
    def __init__(self, input_dim: int = 16, embedding_dim: int = 16) -> None:
        super().__init__()
        self.encoder = nn.Sequential(
            nn.Linear(input_dim, 32),
            nn.ReLU(),
            nn.Linear(32, embedding_dim),
            nn.ReLU(),
        )

        self.decoder = nn.Sequential(
            nn.Linear(embedding_dim, 32),
            nn.ReLU(),
            nn.Linear(32, input_dim),
        )

    def forward(self, x: torch.Tensor) -> tuple[torch.Tensor, torch.Tensor]:
        emb = self.encoder(x)
        recon = self.decoder(emb)
        return recon, emb

    def encode(self, x: torch.Tensor) -> torch.Tensor:
        return self.encoder(x)


class PhysiologicalLSTM(nn.Module):
    def __init__(self, input_dim: int = 8, hidden_dim: int = 64, embedding_dim: int = 32) -> None:
        super().__init__()
        self.lstm = nn.LSTM(input_dim, hidden_dim, batch_first=True)
        self.embedding_layer = nn.Linear(hidden_dim, embedding_dim)
        self.pred_layer = nn.Linear(embedding_dim, input_dim)

    def forward(self, x: torch.Tensor) -> tuple[torch.Tensor, torch.Tensor]:
        out, _ = self.lstm(x)
        hidden = out[:, -1, :]
        emb = self.embedding_layer(hidden)
        pred = self.pred_layer(emb)
        return pred, emb


class DQNModel(nn.Module):
    def __init__(self, state_dim: int = 48, action_dim: int = 12) -> None:
        super().__init__()
        self.net = nn.Sequential(
            nn.Linear(state_dim, 64),
            nn.ReLU(),
            nn.Linear(64, 64),
            nn.ReLU(),
            nn.Linear(64, action_dim),
        )

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        return self.net(x)


def _analyze_physiology(sequence_last_row: np.ndarray) -> List[str]:
    hr, hrv, _spo2, steps, _activity, _sleep_hours, sleep_quality, temp = sequence_last_row
    issues: List[str] = []

    if hr > 90:
        issues.append("Elevated heart rate")
    if hrv < 20:
        issues.append("Low HRV (stress indicator)")
    if sleep_quality < 0.5:
        issues.append("Poor sleep quality")
    if steps < 2000:
        issues.append("Low physical activity")
    if temp > 37.5:
        issues.append("High body temperature")

    return issues


def _analyze_behavior(vector: np.ndarray) -> List[str]:
    (
        sentiment,
        emotion,
        voice_stress,
        social_interaction,
        facial,
        _speech_rate,
        screen_time,
        diet_score,
        hydration,
        environment,
        _age,
        chronic_cond,
        _user_feedback,
        explicit_fb,
        improvement,
        _reserved,
    ) = vector

    issues: List[str] = []

    if sentiment < 0.3:
        issues.append("Low sentiment")
    if emotion > 0.7:
        issues.append("High emotional distress")
    if voice_stress > 0.6:
        issues.append("High voice stress")
    if social_interaction < 0.3:
        issues.append("Low social interaction")
    if facial > 0.6:
        issues.append("Negative facial emotion")

    if diet_score < 0.4:
        issues.append("Poor diet")
    if hydration < 0.5:
        issues.append("Low hydration")
    if screen_time > 0.7:
        issues.append("Excessive screen time")

    if environment < 0.3:
        issues.append("Poor environment")

    if chronic_cond > 0:
        issues.append("Chronic condition risk")
    if explicit_fb < 0:
        issues.append("Negative feedback history")
    if improvement < 0.2:
        issues.append("Low health improvement trend")

    return issues


class HybridRecommender:
    def __init__(self) -> None:
        self.physio_model = PhysiologicalLSTM()
        self.behavior_model = BehavioralMLP()
        self.rl_model = DQNModel()

        self.physio_model.load_state_dict(torch.load(MODELS_DIR / "physio_lstm.pt", map_location="cpu"))
        self.behavior_model.load_state_dict(torch.load(MODELS_DIR / "behavior_mlp.pt", map_location="cpu"))
        self.rl_model.load_state_dict(torch.load(MODELS_DIR / "hybrid_trained_dqn_agent.pt", map_location="cpu"))

        self.physio_model.eval()
        self.behavior_model.eval()
        self.rl_model.eval()

    def _validate_columns(self, df: pd.DataFrame) -> None:
        required = set(PHYSIO_COLS + BEHAVIOR_VECTOR_ORDER)
        missing = [c for c in required if c not in df.columns]
        if missing:
            raise ValueError("Missing required columns: " + ", ".join(sorted(missing)))

    def _build_inputs(self, df: pd.DataFrame) -> tuple[np.ndarray, np.ndarray]:
        if len(df) < 10:
            raise ValueError("CSV must contain at least 10 rows (time steps).")

        sequence = df[PHYSIO_COLS].tail(10).astype(float).to_numpy()

        last = df.tail(1).iloc[0]
        behavior = np.array([float(last[c]) for c in BEHAVIOR_VECTOR_ORDER] + [0.0], dtype=np.float32)

        return sequence, behavior

    def predict(self, df: pd.DataFrame) -> Dict[str, object]:
        self._validate_columns(df)
        physio_seq, behavior_vec = self._build_inputs(df)

        with torch.no_grad():
            physio_tensor = torch.tensor(physio_seq, dtype=torch.float32).unsqueeze(0)
            behavior_tensor = torch.tensor(behavior_vec, dtype=torch.float32).unsqueeze(0)

            _, physio_emb_tensor = self.physio_model(physio_tensor)
            physio_emb = physio_emb_tensor.numpy()[0]
            behavior_emb = self.behavior_model.encode(behavior_tensor).numpy()[0]

            fused = np.concatenate([physio_emb, behavior_emb]).astype(np.float32)
            q_values = self.rl_model(torch.tensor(fused, dtype=torch.float32).unsqueeze(0)).numpy()[0]

        action_id = int(np.argmax(q_values))
        q_sum = float(np.sum(np.abs(q_values))) + 1e-6
        confidence = float(q_values[action_id] / q_sum)

        return {
            "actionId": action_id,
            "recommendation": ACTIONS.get(action_id, "No recommendation available"),
            "confidence": round(confidence, 4),
            "physiologicalIssues": _analyze_physiology(physio_seq[-1]),
            "behavioralIssues": _analyze_behavior(behavior_vec),
        }


app = FastAPI(title="MindAI Hybrid Recommendation API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

recommender: HybridRecommender | None = None


@app.on_event("startup")
def startup_event() -> None:
    global recommender
    try:
        print("🔧 Starting up ML models...")
        recommender = HybridRecommender()
        print("✓ ML models loaded successfully!")
    except Exception as e:
        print(f"✗ Failed to load models: {e}")
        import traceback
        traceback.print_exc()
        recommender = None


@app.get("/health")
def health() -> Dict[str, str]:
    status = "ok" if recommender is not None else "models_not_loaded"
    return {"status": status, "recommender_initialized": recommender is not None}


@app.post("/api/ml/recommendation")
async def recommendation(file: UploadFile = File(...)) -> Dict[str, object]:
    if not file.filename.lower().endswith(".csv"):
        raise HTTPException(status_code=400, detail="Only CSV files are supported.")

    try:
        content = await file.read()
        df = pd.read_csv(io.BytesIO(content))
        if recommender is None:
            raise RuntimeError("Model server is not initialized.")
        result = recommender.predict(df)
        return result
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Inference failed: {exc}") from exc
