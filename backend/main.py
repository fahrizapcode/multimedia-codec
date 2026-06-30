import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from api.routes import image, audio, video

app = FastAPI(title="Multimedia Codec API")

# Configure CORS for frontend access
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # Change this to specific domains in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Ensure temp directory exists for file processing
os.makedirs("temp", exist_ok=True)

# Mount temp directory for serving generated files
app.mount("/temp", StaticFiles(directory="temp"), name="temp")

# Include Routers
app.include_router(image.router, prefix="/api/image", tags=["Image"])
app.include_router(audio.router, prefix="/api/audio", tags=["Audio"])
app.include_router(video.router, prefix="/api/video", tags=["Video"])

@app.get("/")
def read_root():
    return {"message": "Welcome to Multimedia Codec API"}
