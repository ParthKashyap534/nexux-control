import asyncio
import random
from fastapi import APIRouter, WebSocket
from src.ml.model import AnomalyEngine
from src.ml.data_generator import generate_live_event, SERVICES

router = APIRouter()

# Initialize and train the PyTorch model on startup
engine = AnomalyEngine()
engine.train_engine()

# A queue to hold your manual attacks
manual_attack_queue = []

# --- NEW: REST API to receive your UI button clicks ---
@router.post("/api/attack/{service_name}")
async def trigger_manual_attack(service_name: str):
    manual_attack_queue.append(service_name)
    return {"status": "Threat injected", "target": service_name}

@router.websocket("/ws/stream")
async def telemetry_stream(websocket: WebSocket):
    await websocket.accept()
    try:
        while True:
            # Check if you pressed an attack button
            if len(manual_attack_queue) > 0:
                service = manual_attack_queue.pop(0)
                # Generate a forced massive anomaly (Max CPU, Max RAM, Max Latency)
                features = [100.0, 99.0, 4500.0, 4500.0, 9000.0]
            else:
                # Otherwise, run normal baseline traffic
                service, features = generate_live_event()
            
            # Predict using PyTorch Autoencoder
            is_anomaly, error_score = engine.predict(features)
            
            payload = {
                "service": service,
                "cpu": round(features[0], 1),
                "ram": round(features[1], 1),
                "net_tx": round(features[2], 0),
                "net_rx": round(features[3], 0),
                "latency": round(features[4], 1),
                "is_anomaly": bool(is_anomaly),
                "loss_score": round(error_score, 5)
            }
            
            await websocket.send_json(payload)
            await asyncio.sleep(0.15)
    except Exception as e:
        print(f"[WS] Disconnected: {e}")
        