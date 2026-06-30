import cv2
import numpy as np
import wave
import os
import ffmpeg

# -----------------
# Utility Functions
# -----------------
def msg_to_bin(msg):
    if type(msg) == str:
        return ''.join([format(ord(i), "08b") for i in msg])
    elif type(msg) == bytes or type(msg) == np.ndarray:
        return [format(i, "08b") for i in msg]
    elif type(msg) == int or type(msg) == np.uint8:
        return format(msg, "08b")
    else:
        raise TypeError("Input type not supported")

# -----------------
# Image Steganography
# -----------------
def hide_image_lsb(image_path, secret_message, output_path):
    image = cv2.imread(image_path)
    # Add a delimiter so we know when the message ends
    secret_message += "#####"
    binary_secret_msg = msg_to_bin(secret_message)
    data_len = len(binary_secret_msg)
    
    data_index = 0
    for values in image:
        for pixel in values:
            r, g, b = msg_to_bin(pixel)
            if data_index < data_len:
                pixel[0] = int(r[:-1] + binary_secret_msg[data_index], 2)
                data_index += 1
            if data_index < data_len:
                pixel[1] = int(g[:-1] + binary_secret_msg[data_index], 2)
                data_index += 1
            if data_index < data_len:
                pixel[2] = int(b[:-1] + binary_secret_msg[data_index], 2)
                data_index += 1
            if data_index >= data_len:
                break
    cv2.imwrite(output_path, image)
    return output_path

def extract_image_lsb(image_path):
    image = cv2.imread(image_path)
    binary_data = ""
    for values in image:
        for pixel in values:
            r, g, b = msg_to_bin(pixel)
            binary_data += r[-1]
            binary_data += g[-1]
            binary_data += b[-1]
            
    # Split by 8-bits
    all_bytes = [binary_data[i: i+8] for i in range(0, len(binary_data), 8)]
    
    decoded_data = ""
    for byte in all_bytes:
        decoded_data += chr(int(byte, 2))
        if decoded_data[-5:] == "#####":
            break
            
    return decoded_data[:-5]

# -----------------
# Audio Steganography (WAV)
# -----------------
def hide_audio_lsb(audio_path, secret_message, output_path):
    song = wave.open(audio_path, mode='rb')
    frame_bytes = bytearray(list(song.readframes(song.getnframes())))
    
    secret_message += "#####"
    
    string = secret_message
    string = string + int((len(frame_bytes)-(len(string)*8*8))/8) *'#'
    bits = list(map(int, ''.join([bin(ord(i)).lstrip('0b').rjust(8,'0') for i in string])))
    
    for i, bit in enumerate(bits):
        frame_bytes[i] = (frame_bytes[i] & 254) | bit
        
    frame_modified = bytes(frame_bytes)
    
    with wave.open(output_path, 'wb') as fd:
        fd.setparams(song.getparams())
        fd.writeframes(frame_modified)
    song.close()
    return output_path
    
def extract_audio_lsb(audio_path):
    song = wave.open(audio_path, mode='rb')
    frame_bytes = bytearray(list(song.readframes(song.getnframes())))
    
    extracted = [frame_bytes[i] & 1 for i in range(len(frame_bytes))]
    string = "".join(chr(int("".join(map(str,extracted[i:i+8])),2)) for i in range(0,len(extracted),8))
    
    decoded = string.split("#####")[0]
    song.close()
    return decoded

# -----------------
# Video Steganography
# -----------------
def hide_video_lsb(video_path, secret_message, output_path):
    # For simplicity, extract first frame, embed message, and reconstruct
    # Warning: Standard video compression (H.264) will destroy LSB.
    # We must save as lossless video, like FFV1.
    temp_frame = "temp_frame.png"
    temp_audio = "temp_audio.wav"
    
    # Extract first frame
    cap = cv2.VideoCapture(video_path)
    ret, frame = cap.read()
    if not ret:
        raise Exception("Cannot read video")
    
    cv2.imwrite(temp_frame, frame)
    
    # Hide message in the extracted frame
    hide_image_lsb(temp_frame, secret_message, temp_frame)
    
    # Extract audio
    ffmpeg.input(video_path).output(temp_audio, acodec='pcm_s16le').overwrite_output().run(quiet=True)
    
    # Get video properties for reconstruction
    fps = cap.get(cv2.CAP_PROP_FPS)
    width = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH))
    height = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))
    
    # Reconstruct Video (Replace first frame, copy others)
    # This is complex in python, so let's do a simplified version: We embed ONLY in frame 0 and output lossless
    
    temp_video = "temp_lossless.avi"
    fourcc = cv2.VideoWriter_fourcc(*'FFV1')
    out = cv2.VideoWriter(temp_video, fourcc, fps, (width, height))
    
    # Write the modified first frame
    stego_frame = cv2.imread(temp_frame)
    out.write(stego_frame)
    
    # Write remaining frames
    while True:
        ret, frame = cap.read()
        if not ret:
            break
        out.write(frame)
        
    cap.release()
    out.release()
    
    # Combine with audio
    input_video = ffmpeg.input(temp_video)
    input_audio = ffmpeg.input(temp_audio)
    
    # Use lossless codec for video to preserve LSB
    ffmpeg.output(input_video, input_audio, output_path, vcodec='ffv1', acodec='copy').overwrite_output().run(quiet=True)
    
    # Clean up
    if os.path.exists(temp_frame): os.remove(temp_frame)
    if os.path.exists(temp_audio): os.remove(temp_audio)
    if os.path.exists(temp_video): os.remove(temp_video)
    
    return output_path

def extract_video_lsb(video_path):
    cap = cv2.VideoCapture(video_path)
    ret, frame = cap.read()
    if not ret:
        raise Exception("Cannot read video")
        
    temp_frame = "temp_extract_frame.png"
    cv2.imwrite(temp_frame, frame)
    
    message = extract_image_lsb(temp_frame)
    
    if os.path.exists(temp_frame): os.remove(temp_frame)
    
    return message
