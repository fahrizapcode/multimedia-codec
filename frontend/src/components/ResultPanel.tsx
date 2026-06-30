"use client";

import { Download, CheckCircle, Clock, HardDrive, Percent, MessageSquare } from "lucide-react";
import { motion } from "framer-motion";

interface ResultPanelProps {
  result: any;
  onClose: () => void;
}

export function ResultPanel({ result, onClose }: ResultPanelProps) {
  if (!result) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass rounded-2xl p-6 w-full max-w-xl mx-auto shadow-xl mt-6 border-l-4 border-l-green-500"
    >
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-2 text-green-600">
          <CheckCircle className="w-6 h-6" />
          <h3 className="text-lg font-semibold text-gray-800">Processing Complete</h3>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-6">
        {result.elapsed_time !== undefined && (
          <div className="bg-white/50 p-3 rounded-lg flex items-center space-x-3">
            <Clock className="w-5 h-5 text-blue-500" />
            <div>
              <p className="text-xs text-gray-500 font-medium">Time</p>
              <p className="text-sm font-semibold">{result.elapsed_time.toFixed(3)}s</p>
            </div>
          </div>
        )}
        
        {result.ratio !== undefined && (
          <div className="bg-white/50 p-3 rounded-lg flex items-center space-x-3">
            <Percent className="w-5 h-5 text-purple-500" />
            <div>
              <p className="text-xs text-gray-500 font-medium">Ratio</p>
              <p className="text-sm font-semibold">{result.ratio.toFixed(2)}%</p>
            </div>
          </div>
        )}
        
        {result.original_size !== undefined && (
          <div className="bg-white/50 p-3 rounded-lg flex items-center space-x-3">
            <HardDrive className="w-5 h-5 text-gray-500" />
            <div>
              <p className="text-xs text-gray-500 font-medium">Original</p>
              <p className="text-sm font-semibold">{(result.original_size / 1024).toFixed(1)} KB</p>
            </div>
          </div>
        )}

        {result.processed_size !== undefined && (
          <div className="bg-white/50 p-3 rounded-lg flex items-center space-x-3">
            <HardDrive className="w-5 h-5 text-green-500" />
            <div>
              <p className="text-xs text-gray-500 font-medium">Processed</p>
              <p className="text-sm font-semibold">{(result.processed_size / 1024).toFixed(1)} KB</p>
            </div>
          </div>
        )}
      </div>

      {result.message && (
        <div className="bg-blue-50 border border-blue-100 p-4 rounded-xl mb-6">
          <div className="flex items-center space-x-2 text-blue-700 mb-2">
            <MessageSquare className="w-4 h-4" />
            <h4 className="font-semibold text-sm">Extracted Message</h4>
          </div>
          <p className="text-sm text-gray-700 break-all bg-white p-3 rounded border">{result.message}</p>
        </div>
      )}

      {result.download_url && (
        <a
          href={`http://localhost:8000${result.download_url}`}
          download
          className="w-full py-3 rounded-lg font-medium text-white bg-green-600 hover:bg-green-700 shadow-md hover:shadow-lg flex items-center justify-center transition-all"
        >
          <Download className="w-5 h-5 mr-2" />
          Download Result
        </a>
      )}
    </motion.div>
  );
}
