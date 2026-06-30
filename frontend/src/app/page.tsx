import { ArrowRight, Image as ImageIcon, Music, Video, Shield } from "lucide-react";
import { Dashboard } from "@/components/Dashboard";

export default function Home() {
  return (
    <div className="min-h-screen relative bg-gradient-to-br from-[#F8FAFC] to-[#e2e8f0]">
      {/* Background decorations */}
      <div className="fixed top-[-10%] left-[-10%] w-96 h-96 bg-blue-400 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob pointer-events-none"></div>
      <div className="fixed top-[20%] right-[-10%] w-96 h-96 bg-purple-400 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob animation-delay-2000 pointer-events-none"></div>
      <div className="fixed bottom-[-20%] left-[20%] w-96 h-96 bg-pink-400 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob animation-delay-4000 pointer-events-none"></div>

      <main className="relative flex flex-col min-h-screen px-4 py-16 z-10 max-w-7xl mx-auto">
        
        <div className="flex flex-col md:flex-row items-center justify-between flex-1 w-full mt-12 min-h-[70vh]">
          
          <div className="md:w-1/2 text-left md:pr-8 flex flex-col items-start">
            <h1 className="text-5xl md:text-7xl font-semibold text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-purple-600 mb-6 drop-shadow-sm tracking-tight leading-tight">
              Multimedia Codec
            </h1>
            
            <p className="text-lg md:text-xl text-gray-700 max-w-lg mb-10 font-light leading-relaxed">
              Advanced compression and secure steganography for all your Image, Audio, and Video files. Built for speed and security.
            </p>

            <a
              href="#dashboard"
              className="group relative inline-flex items-center justify-center px-8 py-4 font-semibold text-white bg-blue-600 rounded-full overflow-hidden shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-105"
            >
              <span className="absolute w-0 h-0 transition-all duration-500 ease-out bg-white rounded-full group-hover:w-56 group-hover:h-56 opacity-10"></span>
              <span className="relative flex items-center">
                Go to Dashboard <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </span>
            </a>
          </div>

          <div className="md:w-1/2 mt-12 md:mt-0 flex justify-center md:justify-end">
             {/* eslint-disable-next-line @next/next/no-img-element */}
             <img 
                src="/ill.jpg" 
                alt="Illustration" 
                className="w-full max-w-[500px] object-cover rounded-3xl shadow-2xl transition-transform duration-500" 
             />
          </div>

        </div>

        <div className="mt-20 grid grid-cols-1 md:grid-cols-4 gap-6 w-full pb-16">
          {[
            { icon: ImageIcon, title: "Image Processing", desc: "Lossless compression and LSB steganography for pristine images." },
            { icon: Music, title: "Audio Encoding", desc: "Hide secrets within waveforms without affecting audio quality." },
            { icon: Video, title: "Video Steganography", desc: "Frame-by-frame data embedding for maximum security." },
            { icon: Shield, title: "Advanced Algorithms", desc: "Utilizing Huffman, LZW, and RLE for optimal compression ratios." }
          ].map((feature, i) => (
            <div key={i} className="glass p-6 rounded-2xl flex flex-col items-center text-center transition-all duration-300">
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mb-4 text-blue-600 shadow-inner">
                <feature.icon className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-semibold text-gray-800 mb-2">{feature.title}</h3>
              <p className="text-sm text-gray-600">{feature.desc}</p>
            </div>
          ))}
        </div>

        {/* Dashboard Section */}
        <div className="mt-10 border-t border-gray-300/50 pt-10">
          <Dashboard />
        </div>
      </main>
    </div>
  );
}
