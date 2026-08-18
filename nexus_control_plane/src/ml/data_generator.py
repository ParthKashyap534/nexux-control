import numpy as np
import random

SERVICES = ["API-Gateway", "Auth-Service", "User-DB", "Payment-Engine", "Cache-Layer"]

def generate_baseline_data(samples=2000):
    # Generates normal operational data (CPU, RAM, Net_Tx, Net_Rx, Latency)
    data = np.random.normal(loc=[30, 40, 100, 100, 45], scale=[10, 10, 20, 20, 10], size=(samples, 5))
    return np.clip(data, 0, None) # No negative values

def generate_live_event():
    service = random.choice(SERVICES)
    # 5% chance to generate a massive system spike (Anomaly)
    if random.random() < 0.05:
        features = [
            random.uniform(85, 100),   # CPU
            random.uniform(80, 99),    # RAM
            random.uniform(500, 2000), # Net_Tx
            random.uniform(500, 2000), # Net_Rx
            random.uniform(1000, 5000) # Latency ms
        ]
    else:
        features = [
            random.uniform(10, 60),
            random.uniform(20, 60),
            random.uniform(50, 200),
            random.uniform(50, 200),
            random.uniform(10, 100)
        ]
    return service, features
