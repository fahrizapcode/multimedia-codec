import time
import os
import uuid
from fastapi import APIRouter, File, UploadFile, Form
from fastapi.responses import FileResponse, JSONResponse
from compression import huffman, lzw, rle
from steganography import lsb

router = APIRouter()

@router.post("/compress")
async def compress_image(
    file: UploadFile = File(...),
    algorithm: str = Form(...)
):
    start_time = time.time()
    
    # Read file
    content = await file.read()
    original_size = len(content)
    
    if algorithm == "Huffman":
        compressed_data = huffman.compress(content)
    elif algorithm == "LZW":
        compressed_data = lzw.compress(content)
    elif algorithm == "RLE":
        compressed_data = rle.compress(content)
    else:
        return JSONResponse(status_code=400, content={"error": "Invalid algorithm"})
        
    compressed_size = len(compressed_data)
    
    # Save to temp
    filename = f"{uuid.uuid4()}.bin"
    filepath = os.path.join("temp", filename)
    with open(filepath, "wb") as f:
        f.write(compressed_data)
        
    elapsed = time.time() - start_time
    ratio = (compressed_size / original_size) * 100 if original_size else 0
    
    return {
        "original_size": original_size,
        "processed_size": compressed_size,
        "ratio": ratio,
        "elapsed_time": elapsed,
        "download_url": f"/temp/{filename}",
        "success": True,
        "filename": filename
    }

@router.post("/decompress")
async def decompress_image(
    file: UploadFile = File(...),
    algorithm: str = Form(...)
):
    start_time = time.time()
    content = await file.read()
    
    if algorithm == "Huffman":
        decompressed_data = huffman.decompress(content)
    elif algorithm == "LZW":
        decompressed_data = lzw.decompress(content)
    elif algorithm == "RLE":
        decompressed_data = rle.decompress(content)
    else:
        return JSONResponse(status_code=400, content={"error": "Invalid algorithm"})
        
    # Save to temp
    filename = f"{uuid.uuid4()}_decompressed"
    # Try to guess extension or return as .png if image
    filepath = os.path.join("temp", f"{filename}.png")
    with open(filepath, "wb") as f:
        f.write(decompressed_data)
        
    elapsed = time.time() - start_time
    
    return {
        "elapsed_time": elapsed,
        "download_url": f"/temp/{filename}.png",
        "success": True,
        "filename": f"{filename}.png"
    }

@router.post("/stego/hide")
async def stego_hide_image(
    file: UploadFile = File(...),
    message: str = Form(...)
):
    start_time = time.time()
    
    # Save original to temp
    temp_id = uuid.uuid4()
    orig_path = os.path.join("temp", f"{temp_id}_{file.filename}")
    out_path = os.path.join("temp", f"stego_{temp_id}.png")
    
    with open(orig_path, "wb") as f:
        f.write(await file.read())
        
    try:
        lsb.hide_image_lsb(orig_path, message, out_path)
    except Exception as e:
        return JSONResponse(status_code=500, content={"error": str(e)})
        
    elapsed = time.time() - start_time
    
    return {
        "elapsed_time": elapsed,
        "download_url": f"/temp/stego_{temp_id}.png",
        "success": True,
        "filename": f"stego_{temp_id}.png"
    }

@router.post("/stego/extract")
async def stego_extract_image(
    file: UploadFile = File(...)
):
    start_time = time.time()
    
    temp_id = uuid.uuid4()
    orig_path = os.path.join("temp", f"{temp_id}_{file.filename}")
    
    with open(orig_path, "wb") as f:
        f.write(await file.read())
        
    try:
        message = lsb.extract_image_lsb(orig_path)
    except Exception as e:
        return JSONResponse(status_code=500, content={"error": str(e)})
        
    elapsed = time.time() - start_time
    
    return {
        "elapsed_time": elapsed,
        "message": message,
        "success": True
    }
