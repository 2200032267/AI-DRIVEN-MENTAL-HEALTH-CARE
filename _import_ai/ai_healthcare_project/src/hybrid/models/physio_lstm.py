import torch
import torch.nn as nn

class PhysiologicalLSTM(nn.Module):
    def __init__(self, input_dim=8, hidden_dim=64, embedding_dim=32):
        super().__init__()
        self.hidden_dim = hidden_dim

        self.lstm = nn.LSTM(
            input_dim, hidden_dim,
            batch_first=True
        )

        # Embedding layer for RL
        self.embedding_layer = nn.Linear(hidden_dim, embedding_dim)

        # Prediction layer for metrics
        self.pred_layer = nn.Linear(embedding_dim, input_dim)

    def forward(self, x):
        out, _ = self.lstm(x)              # shape: (batch, seq, hidden)
        h = out[:, -1, :]                  # last timestep hidden
        emb = self.embedding_layer(h)      # 32-D embedding
        pred = self.pred_layer(emb)        # 8-D prediction
        return pred, emb
