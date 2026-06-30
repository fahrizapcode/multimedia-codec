# Multimedia Codec Web Application

A modern, full-stack web application for media compression and steganography.

## Features

- **Compression & Decompression**: Supports Image, Audio, and Video files.
- **Algorithms**: Huffman Coding, LZW, and Run Length Encoding (RLE).
- **Steganography**: Hide and extract secret messages inside Image (LSB), Audio (LSB), and Video (Frame LSB).
- **Modern UI**: Next.js 15, Tailwind CSS, Framer Motion, and Glassmorphism design.

## Project Structure

- `backend/`: FastAPI Python backend handling compression and steganography.
- `frontend/`: Next.js 15 frontend application.

## Prerequisites

- Python 3.9+
- Node.js 18+
- FFmpeg (Must be installed on your system path for video processing)

## Installation & Setup

### 1. Backend Setup

```bash
cd backend
python -m venv venv
# Activate venv (Windows: venv\Scripts\activate, Linux/Mac: source venv/bin/activate)
pip install -r requirements.txt
```

### 2. Frontend Setup

```bash
cd frontend
npm install
```

## Running the Application

### Start the Backend Server

```bash
cd backend
uvicorn main:app --reload --port 8000
```
The API will be available at `http://localhost:8000`. Swagger docs at `http://localhost:8000/docs`.

### Start the Frontend Server

```bash
cd frontend
npm run dev
```
The application will be available at `http://localhost:3000`.

## Architecture Details

### Backend
- Built with FastAPI for high performance.
- Uses `Pillow` for image manipulation, `pydub`/`wave` for audio, and `opencv-python`/`ffmpeg-python` for video.
- All files are temporarily processed in a `temp/` folder and served back to the client.

### Frontend
- Built with Next.js 15 App Router.
- Uses `axios` for multipart form data uploads.
- Smooth animations using `framer-motion`.
- Dashboard saves history in Local Storage.
