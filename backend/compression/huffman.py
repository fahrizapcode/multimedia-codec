import heapq
import collections
import pickle

class HuffmanNode:
    def __init__(self, char, freq):
        self.char = char
        self.freq = freq
        self.left = None
        self.right = None

    def __lt__(self, other):
        return self.freq < other.freq

def build_huffman_tree(text):
    frequency = collections.Counter(text)
    heap = [HuffmanNode(char, freq) for char, freq in frequency.items()]
    heapq.heapify(heap)

    while len(heap) > 1:
        node1 = heapq.heappop(heap)
        node2 = heapq.heappop(heap)
        merged = HuffmanNode(None, node1.freq + node2.freq)
        merged.left = node1
        merged.right = node2
        heapq.heappush(heap, merged)

    return heap[0] if heap else None

def build_codes_helper(root, current_code, codes):
    if root is None:
        return
    if root.char is not None:
        codes[root.char] = current_code
        return
    build_codes_helper(root.left, current_code + "0", codes)
    build_codes_helper(root.right, current_code + "1", codes)

def compress(data: bytes) -> bytes:
    # A simple huffman for byte data
    if not data:
        return b""
    
    frequency = collections.Counter(data)
    heap = [HuffmanNode(char, freq) for char, freq in frequency.items()]
    heapq.heapify(heap)

    if len(heap) == 1:
        node = heapq.heappop(heap)
        codes = {node.char: "0"}
        root = node
    else:
        while len(heap) > 1:
            node1 = heapq.heappop(heap)
            node2 = heapq.heappop(heap)
            merged = HuffmanNode(None, node1.freq + node2.freq)
            merged.left = node1
            merged.right = node2
            heapq.heappush(heap, merged)
        root = heap[0]

    codes = {}
    build_codes_helper(root, "", codes)

    encoded_text = "".join(codes[byte] for byte in data)
    
    # Pad encoded text
    extra_padding = 8 - len(encoded_text) % 8
    for i in range(extra_padding):
        encoded_text += "0"
    
    padded_info = "{0:08b}".format(extra_padding)
    encoded_text = padded_info + encoded_text

    b = bytearray()
    for i in range(0, len(encoded_text), 8):
        byte = encoded_text[i:i+8]
        b.append(int(byte, 2))
        
    # Serialize the tree map and byte array
    return pickle.dumps((frequency, bytes(b)))

def decompress(compressed_data: bytes) -> bytes:
    if not compressed_data:
        return b""
    
    frequency, byte_data = pickle.loads(compressed_data)
    
    heap = [HuffmanNode(char, freq) for char, freq in frequency.items()]
    heapq.heapify(heap)

    if len(heap) == 1:
        root = heapq.heappop(heap)
    else:
        while len(heap) > 1:
            node1 = heapq.heappop(heap)
            node2 = heapq.heappop(heap)
            merged = HuffmanNode(None, node1.freq + node2.freq)
            merged.left = node1
            merged.right = node2
            heapq.heappush(heap, merged)
        root = heap[0]
        
    bit_string = ""
    for byte in byte_data:
        bits = bin(byte)[2:].rjust(8, '0')
        bit_string += bits
        
    padded_info = bit_string[:8]
    extra_padding = int(padded_info, 2)
    
    bit_string = bit_string[8:]
    encoded_text = bit_string[:-1*extra_padding] if extra_padding > 0 else bit_string
    
    current_node = root
    decoded_bytes = bytearray()
    
    if root.left is None and root.right is None:
        for bit in encoded_text:
            decoded_bytes.append(root.char)
        return bytes(decoded_bytes)
        
    for bit in encoded_text:
        if bit == '0':
            current_node = current_node.left
        else:
            current_node = current_node.right
            
        if current_node.char is not None:
            decoded_bytes.append(current_node.char)
            current_node = root
            
    return bytes(decoded_bytes)
