def compress(data: bytes) -> bytes:
    """Compress a bytes object to a bytes object using RLE."""
    if not data:
        return b""

    compressed = bytearray()
    i = 0
    while i < len(data):
        count = 1
        while i + count < len(data) and data[i] == data[i + count] and count < 255:
            count += 1
        compressed.append(count)
        compressed.append(data[i])
        i += count
    return bytes(compressed)

def decompress(data: bytes) -> bytes:
    """Decompress a bytes object using RLE."""
    if not data:
        return b""

    decompressed = bytearray()
    for i in range(0, len(data), 2):
        count = data[i]
        byte = data[i + 1]
        decompressed.extend(bytes([byte]) * count)
    return bytes(decompressed)
