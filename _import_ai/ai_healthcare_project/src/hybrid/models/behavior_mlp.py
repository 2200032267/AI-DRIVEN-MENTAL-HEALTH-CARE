import torch
import torch.nn as nn

class BehavioralMLP(nn.Module):
    def __init__(self, input_dim=16, embedding_dim=16):
        super().__init__()

        # Encoder: 16 → 32 → 16
        self.encoder = nn.Sequential(
            nn.Linear(input_dim, 32),
            nn.ReLU(),
            nn.Linear(32, embedding_dim),
            nn.ReLU()
        )

        # Decoder: 16 → 32 → 16
        self.decoder = nn.Sequential(
            nn.Linear(embedding_dim, 32),
            nn.ReLU(),
            nn.Linear(32, input_dim)  # MUST reconstruct all 16 features
        )

    def forward(self, x):
        emb = self.encoder(x)
        recon = self.decoder(emb)
        return recon, emb

    def encode(self, x):
        return self.encoder(x)
