"use client";

import { useState, useEffect } from "react";
import axios from "axios";
import { Tabs } from "@/components/ui/tabs";
import { UploadCard } from "@/components/UploadCard";
import { ResultPanel } from "@/components/ResultPanel";

const API_BASE_URL = "http://localhost:8000/api";

interface HistoryItem {
  date: string;
  filename: string;
  mediaType: string;
  operation: string;
  result: any;
}

export function Dashboard() {
  const [activeTab, setActiveTab] = useState("image");
  const [isProcessing, setIsProcessing] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);

  // Load history safely on the client after mount to avoid hydration mismatch
  useEffect(() => {
    const stored = localStorage.getItem('codec_history');
    if (stored) {
      setHistory(JSON.parse(stored));
    }
  }, []);

  const handleProcess = async (file: File, operation: string, algorithm: string, message: string) => {
    setIsProcessing(true);
    setResult(null);

    try {
      const formData = new FormData();
      formData.append("file", file);

      let endpoint = "";

      if (operation === "compress" || operation === "decompress") {
        formData.append("algorithm", algorithm);
        endpoint = `${API_BASE_URL}/${activeTab}/${operation}`;
      } else if (operation === "hide") {
        formData.append("message", message);
        endpoint = `${API_BASE_URL}/${activeTab}/stego/hide`;
      } else if (operation === "extract") {
        endpoint = `${API_BASE_URL}/${activeTab}/stego/extract`;
      }

      const response = await axios.post(endpoint, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      setResult(response.data);

      // Save to local storage history and update state
      const historyItem: HistoryItem = {
        date: new Date().toISOString(),
        filename: file.name,
        mediaType: activeTab,
        operation,
        result: response.data
      };
      const newHistory = [historyItem, ...history].slice(0, 10);
      localStorage.setItem('codec_history', JSON.stringify(newHistory));
      setHistory(newHistory);

    } catch (error: any) {
      console.error(error);
      alert(error.response?.data?.error || "An error occurred during processing.");
    } finally {
      setIsProcessing(false);
    }
  };

  const tabs = [
    { id: "image", label: "Image" },
    { id: "audio", label: "Audio" },
    { id: "video", label: "Video" },
  ];

  return (
    <div className="w-full relative z-10 py-16" id="dashboard">
      <div className="max-w-4xl mx-auto">
        <header className="text-center mb-12">
          <h2 className="text-4xl font-semibold text-gray-900 mb-2 tracking-tight">Media Dashboard</h2>
          <p className="text-gray-600">Select media type and operation</p>
        </header>

        <div className="mb-8 w-full max-w-md mx-auto">
          <Tabs tabs={tabs} activeTab={activeTab} onChange={(id) => { setActiveTab(id); setResult(null); }} />
        </div>

        <UploadCard
          mediaType={activeTab as any}
          onProcess={handleProcess}
          isProcessing={isProcessing}
        />

        <ResultPanel result={result} onClose={() => setResult(null)} />

        {/* History View */}
        <div className="mt-16 max-w-xl mx-auto">
          <h3 className="text-xl font-semibold text-gray-800 mb-4 text-center">Recent Operations</h3>
          <div className="space-y-3">
            {history.length === 0 ? (
              <p className="text-sm text-gray-500 italic text-center">No history yet.</p>
            ) : (
              history.map((item, i) => (
                <div key={i} className="glass p-4 rounded-xl flex justify-between items-center text-sm">
                  <div>
                    <p className="font-semibold text-blue-700 capitalize">
                      {item.operation} <span className="text-gray-500 font-normal">({item.mediaType})</span>
                    </p>
                    <p className="text-gray-600 truncate max-w-[200px]">{item.filename}</p>
                  </div>
                  <div className="text-right">
                    {item.result.success
                      ? <span className="text-green-600 font-medium">Success</span>
                      : <span className="text-red-500">Failed</span>
                    }
                    <p className="text-xs text-gray-400">{new Date(item.date).toLocaleTimeString()}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
