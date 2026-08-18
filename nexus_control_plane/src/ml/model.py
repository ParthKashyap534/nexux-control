import torch
import torch.nn as nn
import numpy as np
from src.ml.data_generator import generate_baseline_data

class TelemetryAutoencoder(nn.Module):
    def __init__(self):
        super(TelemetryAutoencoder, self).__init__()
        # PyTorch Autoencoder: Compresses 5 features down to 2, then reconstructs
        self.encoder = nn.Sequential(
            nn.Linear(5, 12),
            nn.ReLU(),
            nn.Linear(12, 4),
            nn.ReLU(),
            nn.Linear(4, 2)
        )
        self.decoder = nn.Sequential(
            nn.Linear(2, 4),
            nn.ReLU(),
            nn.Linear(4, 12),
            nn.ReLU(),
            nn.Linear(12, 5),
            nn.Sigmoid() # Normalize output
        )

    def forward(self, x):
        encoded = self.encoder(x)
        decoded = self.decoder(encoded)
        return decoded

class AnomalyEngine:
    def __init__(self):
        self.model = TelemetryAutoencoder()
        self.criterion = nn.MSELoss()
        self.optimizer = torch.optim.Adam(self.model.parameters(), lr=0.01)
        self.threshold = 0.0
        self.max_vals = np.array([100.0, 100.0, 3000.0, 3000.0, 6000.0]) # For normalization

    def train_engine(self):
        print("[ML ENGINE] Booting PyTorch Autoencoder...")
        raw_data = generate_baseline_data(2000)
        # Normalize data between 0 and 1
        norm_data = raw_data / self.max_vals
        tensor_data = torch.FloatTensor(norm_data)

        # Quick training loop
        self.model.train()
        for epoch in range(50):
            self.optimizer.zero_grad()
            outputs = self.model(tensor_data)
            loss = self.criterion(outputs, tensor_data)
            loss.backward()
            self.optimizer.step()

        # Calculate anomaly threshold based on max reconstruction error of normal data
        self.model.eval()
        with torch.no_grad():
            reconstructed = self.model(tensor_data)
            errors = torch.mean((tensor_data - reconstructed)**2, dim=1)
            self.threshold = float(torch.mean(errors) + 3 * torch.std(errors))
            
        print(f"[ML ENGINE] Training complete. Anomaly Threshold: {self.threshold:.6f}")

    def predict(self, features):
        self.model.eval()
        with torch.no_grad():
            norm_features = np.array(features) / self.max_vals
            tensor_input = torch.FloatTensor(norm_features).unsqueeze(0)
            reconstructed = self.model(tensor_input)
            error = float(torch.mean((tensor_input - reconstructed)**2))
            
            is_anomaly = error > self.threshold
            return is_anomaly, error
