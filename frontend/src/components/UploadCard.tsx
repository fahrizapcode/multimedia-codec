"use client";

import { useState, useRef } from "react";
import { UploadCloud, File, Activity, Lock, Unlock, Zap, ZapOff } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface UploadCardProps {
  mediaType: "image" | "audio" | "video";
  onProcess: (file: File, operation: string, algorithm: string, message: string) => void;
  isProcessing: boolean;
}

export function UploadCard({ mediaType, onProcess, isProcessing }: UploadCardProps) {
  const [file, setFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [algorithm, setAlgorithm] = useState("LZW");
  const [operation, setOperation] = useState("compress");
  const [message, setMessage] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => setIsDragging(false);

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const handleSubmit = () => {
    if (file) {
      onProcess(file, operation, algorithm, message);
    }
  };

  return (
    <div className="glass rounded-2xl p-6 w-full max-w-xl mx-auto shadow-xl transition-all duration-300">
      <div
        className={`border-2 border-dashed rounded-xl p-8 flex flex-col items-center justify-center transition-colors duration-200 cursor-pointer ${
          isDragging ? "border-blue-500 bg-blue-50/50" : "border-gray-300 hover:border-blue-400"
        }`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
      >
        <input
          type="file"
          ref={fileInputRef}
          className="hidden"
          accept={mediaType === "image" ? "image/*" : mediaType === "audio" ? "audio/*" : "video/*"}
          onChange={handleFileSelect}
        />
        <motion.div animate={{ scale: isDragging ? 1.1 : 1 }}>
          <UploadCloud className="w-12 h-12 text-blue-500 mb-4" />
        </motion.div>
        {file ? (
          <div className="flex items-center space-x-2 text-sm font-medium text-gray-700">
            <File className="w-4 h-4" />
            <span>{file.name}</span>
          </div>
        ) : (
          <div className="text-center">
            <p className="text-sm font-medium text-gray-700">Drag and drop your {mediaType} file here</p>
            <p className="text-xs text-gray-500 mt-1">or click to browse</p>
          </div>
        )}
      </div>

      <div className="mt-6 space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Operation</label>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
            {[
              { id: "compress", label: "Compress", icon: Zap },
              { id: "decompress", label: "Decompress", icon: ZapOff },
              { id: "hide", label: "Hide Msg", icon: Lock },
              { id: "extract", label: "Extract Msg", icon: Unlock },
            ].map((op) => (
              <button
                key={op.id}
                onClick={() => setOperation(op.id)}
                className={`flex flex-col items-center justify-center p-2 rounded-lg text-xs font-medium transition-colors ${
                  operation === op.id ? "bg-blue-600 text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                <op.icon className="w-4 h-4 mb-1" />
                {op.label}
              </button>
            ))}
          </div>
        </div>

        <AnimatePresence>
          {(operation === "compress" || operation === "decompress") && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
            >
              <label className="block text-sm font-medium text-gray-700 mb-1">Compression Algorithm</label>
              <select
                value={algorithm}
                onChange={(e) => setAlgorithm(e.target.value)}
                className="w-full rounded-lg border-gray-300 border p-2 text-sm focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="Huffman">Huffman</option>
                <option value="LZW">LZW</option>
                <option value="RLE">RLE</option>
              </select>
            </motion.div>
          )}

          {operation === "hide" && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
            >
              <label className="block text-sm font-medium text-gray-700 mb-1">Secret Message</label>
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Enter the secret message to hide..."
                className="w-full rounded-lg border-gray-300 border p-2 text-sm focus:ring-blue-500 focus:border-blue-500 min-h-[80px]"
              />
            </motion.div>
          )}
        </AnimatePresence>

        <button
          onClick={handleSubmit}
          disabled={!file || isProcessing}
          className={`w-full py-3 rounded-lg font-medium text-white flex items-center justify-center transition-all ${
            !file || isProcessing ? "bg-blue-400 cursor-not-allowed" : "bg-blue-600 hover:bg-blue-700 shadow-md hover:shadow-lg"
          }`}
        >
          {isProcessing ? (
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
              className="mr-2"
            >
              <Activity className="w-5 h-5" />
            </motion.div>
          ) : null}
          {isProcessing ? "Processing..." : "Process Media"}
        </button>
      </div>
    </div>
  );
}
