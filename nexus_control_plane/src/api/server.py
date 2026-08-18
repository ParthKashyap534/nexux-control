from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles
from src.api.routes import router

app = FastAPI(title="Nexus Control Plane API")

# Include the WebSocket routes
app.include_router(router)

# Mount the static files (HTML, CSS, JS)
app.mount("/", StaticFiles(directory="src/static", html=True), name="static")
