import numpy as np
import pandas as pd
import torch

from src.hybrid.models.physio_lstm import PhysiologicalLSTM
from src.hybrid.models.behavior_mlp import BehavioralMLP


class HybridStateBuilder:

    def __init__(self, physio_model_path, behavior_model_path, data_path=None):
        self.data_path = data_path

        # Feature names used when raw CSV data is provided.
        self.physio_cols = [
            "heart_rate", "hrv", "spo2", "steps",
            "activity_level", "sleep_hours", "sleep_quality", "body_temperature"
        ]

        # Load dataset only when path is provided (optional for offline vectorized flows).
        self.df = pd.read_csv(data_path) if data_path else None

        # Load trained models
        self.physio_model = PhysiologicalLSTM(input_dim=8, hidden_dim=64, embedding_dim=32)
        self.physio_model.load_state_dict(torch.load(physio_model_path, map_location="cpu"))
        self.physio_model.eval()

        self.behavior_model = BehavioralMLP(input_dim=16, embedding_dim=16)

        self.behavior_model.load_state_dict(torch.load(behavior_model_path, map_location="cpu"))
        self.behavior_model.eval()

    # -------------------------------------------------------
    # EXTRACT PHYSIOLOGICAL EMBEDDING (LSTM)
    # -------------------------------------------------------
    def get_physio_embedding(self):
        if self.df is None:
            raise ValueError("data_path is required when physio_input is not provided.")

        seq = self.df[self.physio_cols].tail(10).values  # last 10 timesteps
        seq = torch.tensor(seq).float().unsqueeze(0)

        with torch.no_grad():
            _, embedding = self.physio_model(seq)
        embedding = embedding.detach().numpy()[0]
        return embedding  # shape (32,)

    # -------------------------------------------------------
    # EXTRACT BEHAVIORAL EMBEDDING (MLP)
    # -------------------------------------------------------
    def get_behavior_embedding(self):
        if self.df is None:
            raise ValueError("data_path is required when behavior_input is not provided.")

        df = self.df

        # Build final 16-D vector (same order as training)
        row = np.array([
            df["text_sentiment"].iloc[-1],
            df["emotion_score"].iloc[-1],
            df["voice_stress"].iloc[-1],
            df["social_interaction_level"].iloc[-1],
            df["facial_emotion_score"].iloc[-1],
            df["speech_rate"].iloc[-1],

            df["screen_time"].iloc[-1],
            df["diet_score"].iloc[-1],

            df["hydration_level"].iloc[-1],
            df["environmental_context"].iloc[-1],
            df["age"].iloc[-1],
            df["chronic_condition"].iloc[-1],

            df["user_feedback"].iloc[-1],
            df["explicit_feedback"].iloc[-1],
            df["health_improvement_score"].iloc[-1],

            0.0
        ], dtype=float)

        row = torch.tensor(row).float().unsqueeze(0)
        with torch.no_grad():
            emb = self.behavior_model.encode(row)
        return emb.squeeze(0).numpy()


    # -------------------------------------------------------
    # FINAL HYBRID STATE = CONCAT( LSTM(32) + MLP(16) )
    # -------------------------------------------------------
    def build_state(self, physio_input=None, behavior_input=None):
        if physio_input is None:
            physio_emb = self.get_physio_embedding()
        else:
            physio_tensor = torch.tensor(np.asarray(physio_input, dtype=float)).float().unsqueeze(0)
            with torch.no_grad():
                _, physio_emb = self.physio_model(physio_tensor)
            physio_emb = physio_emb.detach().numpy()[0]  # (32,)

        if behavior_input is None:
            behavior_emb = self.get_behavior_embedding()
        else:
            behavior_tensor = torch.tensor(np.asarray(behavior_input, dtype=float)).float().unsqueeze(0)
            with torch.no_grad():
                behavior_emb = self.behavior_model.encode(behavior_tensor)
            behavior_emb = behavior_emb.detach().numpy()[0]  # (16,)

        fused = np.concatenate([physio_emb, behavior_emb])  # (48,)
        return fused


