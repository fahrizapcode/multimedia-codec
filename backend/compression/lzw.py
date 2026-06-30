import pickle

def compress(data: bytes) -> bytes:
    """Compress a bytes object using LZW."""
    if not data:
        return b""

    # Build the dictionary.
    dict_size = 256
    dictionary = {bytes([i]): i for i in range(dict_size)}

    w = b""
    result = []
    for byte in data:
        c = bytes([byte])
        wc = w + c
        if wc in dictionary:
            w = wc
        else:
            result.append(dictionary[w])
            # Add wc to the dictionary.
            dictionary[wc] = dict_size
            dict_size += 1
            w = c

    # Output the code for w.
    if w:
        result.append(dictionary[w])

    # Convert array of integers to bytes using pickle for simplicity
    return pickle.dumps(result)

def decompress(data: bytes) -> bytes:
    """Decompress a bytes object using LZW."""
    if not data:
        return b""

    compressed = pickle.loads(data)

    # Build the dictionary.
    dict_size = 256
    dictionary = {i: bytes([i]) for i in range(dict_size)}

    result = bytearray()
    w = bytes([compressed.pop(0)])
    result.extend(w)

    for k in compressed:
        if k in dictionary:
            entry = dictionary[k]
        elif k == dict_size:
            entry = w + bytes([w[0]])
        else:
            raise ValueError("Bad compressed k: %s" % k)
        result.extend(entry)

        # Add w+entry[0] to the dictionary.
        dictionary[dict_size] = w + bytes([entry[0]])
        dict_size += 1
        w = entry

    return bytes(result)
