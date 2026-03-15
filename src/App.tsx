import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Video, Info, Github, Twitter, Mail } from 'lucide-react';
import { InputSection } from './components/InputSection';
import { ResultSection } from './components/ResultSection';
import { AdPlaceholder } from './components/AdPlaceholder';
import { GoogleGenAI } from "@google/genai";

export default function App() {
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [isCopied, setIsCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleTranscribe = async (input: string | File) => {
    setIsLoading(true);
    setResult(null);
    setError(null);

    try {
      if (typeof input === 'string') {
        // Handle YouTube Link via Backend
        const response = await fetch(`/api/youtube-transcript?url=${encodeURIComponent(input)}`);
        const data = await response.json();
        
        if (!response.ok) {
          if (data.code === "TRANSCRIPT_DISABLED") {
            // Fallback to Gemini AI for YouTube Link
            setError("Captions are disabled on YouTube. Attempting AI transcription via Gemini...");
            const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
            const response = await ai.models.generateContent({
              model: "gemini-3-flash-preview",
              contents: [
                {
                  role: "user",
                  parts: [
                    {
                      text: `Please transcribe the following YouTube video: ${input}. If you cannot access the video directly, please provide a detailed summary of its content based on available information. Include timestamps if possible.`,
                    },
                  ],
                },
              ],
            });
            if (!response.text) throw new Error('AI transcription failed for this link.');
            setResult(response.text);
            setError(null);
            return;
          }
          throw new Error(data.error || 'Failed to fetch transcript');
        }
        setResult(data.text);
      } else {
        // Handle File Upload via Gemini API
        const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
        
        // Convert file to base64
        const reader = new FileReader();
        const base64Promise = new Promise<string>((resolve) => {
          reader.onload = () => {
            const base64 = (reader.result as string).split(',')[1];
            resolve(base64);
          };
          reader.readAsDataURL(input);
        });

        const base64Data = await base64Promise;

        const response = await ai.models.generateContent({
          model: "gemini-3-flash-preview",
          contents: [
            {
              role: "user",
              parts: [
                {
                  inlineData: {
                    mimeType: input.type,
                    data: base64Data,
                  },
                },
                {
                  text: "Please provide a verbatim transcription of this video. Include timestamps if possible in the format [MM:SS]. If the video has multiple speakers, try to identify them.",
                },
              ],
            },
          ],
        });

        if (!response.text) throw new Error('Gemini failed to generate transcription');
        setResult(response.text);
      }
    } catch (err: any) {
      console.error("Transcription Error:", err);
      setError(err.message || "An unexpected error occurred during transcription.");
    } finally {
      setIsLoading(false);
      
      // Scroll to result or error
      setTimeout(() => {
        const targetId = result ? 'result-section' : 'error-message';
        document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    }
  };

  const handleCopy = () => {
    if (result) {
      navigator.clipboard.writeText(result);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    }
  };

  const handleDownload = (format: 'txt' | 'srt') => {
    if (!result) return;
    const blob = new Blob([result], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `transcription.${format}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="border-b border-white/5 bg-brand-bg/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <div className="flex items-center gap-2 group cursor-pointer">
            <div className="bg-brand-accent p-2 rounded-lg group-hover:rotate-12 transition-transform">
              <Video className="text-brand-bg w-6 h-6" />
            </div>
            <span className="text-2xl font-bold tracking-tight">Scriptify</span>
          </div>
          <nav className="hidden md:flex items-center gap-8">
            <a href="#" className="text-sm font-medium text-gray-400 hover:text-brand-accent transition-colors">How it works</a>
            <a href="#" className="text-sm font-medium text-gray-400 hover:text-brand-accent transition-colors">Pricing</a>
            <a href="#" className="px-5 py-2 rounded-full bg-white/5 hover:bg-white/10 text-sm font-semibold border border-white/10 transition-all">
              Sign In
            </a>
          </nav>
        </div>
      </header>

      <main className="flex-grow max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 w-full">
        {/* Hero Section */}
        <div className="text-center mb-16">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-accent/10 border border-brand-accent/20 text-brand-accent text-xs font-bold uppercase tracking-widest mb-6"
          >
            <Info size={14} />
            New: High-Accuracy Engine v2.0
          </motion.div>
          <h1 className="text-5xl md:text-7xl font-extrabold mb-6 tracking-tight">
            Turn Videos into <span className="gradient-text">Text</span> in Seconds
          </h1>
          <p className="text-xl text-gray-400 max-w-2xl mx-auto leading-relaxed">
            The fastest way to transcribe YouTube videos, TikToks, and local files. 
            High accuracy, multiple formats, and completely free.
          </p>
        </div>

        {/* Main Tool Area */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Tool */}
          <div className="lg:col-span-8 space-y-8">
            <InputSection onTranscribe={handleTranscribe} isLoading={isLoading} />
            
            {error && (
              <div id="error-message" className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-sm">
                {error}
              </div>
            )}

            {/* Mobile Ad */}
            <div className="lg:hidden">
              <AdPlaceholder type="infeed" />
            </div>

            <AnimatePresence>
              {result && (
                <ResultSection 
                  text={result} 
                  onCopy={handleCopy} 
                  onDownload={handleDownload} 
                  isCopied={isCopied} 
                />
              )}
            </AnimatePresence>
          </div>

          {/* Right Column: Sidebar Ad */}
          <aside className="hidden lg:block lg:col-span-4 sticky top-32">
            <AdPlaceholder type="sidebar" />
          </aside>
        </div>
      </main>

      {/* Footer */}
      <footer className="mt-20 border-t border-white/5 bg-black/20 pt-16 pb-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center mb-16">
            <AdPlaceholder type="banner" />
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-12 mb-16">
            <div className="col-span-2 md:col-span-1">
              <div className="flex items-center gap-2 mb-6">
                <Video className="text-brand-accent w-6 h-6" />
                <span className="text-xl font-bold">Scriptify</span>
              </div>
              <p className="text-sm text-gray-500 leading-relaxed">
                Empowering creators and professionals with lightning-fast video transcription tools.
              </p>
            </div>
            <div>
              <h4 className="font-bold mb-6 text-sm uppercase tracking-widest text-gray-400">Product</h4>
              <ul className="space-y-4 text-sm text-gray-500">
                <li><a href="#" className="hover:text-brand-accent transition-colors">Features</a></li>
                <li><a href="#" className="hover:text-brand-accent transition-colors">API Access</a></li>
                <li><a href="#" className="hover:text-brand-accent transition-colors">Chrome Extension</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold mb-6 text-sm uppercase tracking-widest text-gray-400">Company</h4>
              <ul className="space-y-4 text-sm text-gray-500">
                <li><a href="#" className="hover:text-brand-accent transition-colors">About Us</a></li>
                <li><a href="#" className="hover:text-brand-accent transition-colors">Privacy Policy</a></li>
                <li><a href="#" className="hover:text-brand-accent transition-colors">Terms of Service</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold mb-6 text-sm uppercase tracking-widest text-gray-400">Connect</h4>
              <div className="flex gap-4">
                <a href="#" className="p-2 rounded-lg bg-white/5 hover:bg-white/10 transition-colors">
                  <Twitter size={20} />
                </a>
                <a href="#" className="p-2 rounded-lg bg-white/5 hover:bg-white/10 transition-colors">
                  <Github size={20} />
                </a>
                <a href="#" className="p-2 rounded-lg bg-white/5 hover:bg-white/10 transition-colors">
                  <Mail size={20} />
                </a>
              </div>
            </div>
          </div>

          <div className="pt-8 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-gray-600">
            <p>© 2024 Scriptify AI. All rights reserved.</p>
            <div className="flex gap-6">
              <a href="#" className="hover:text-gray-400 transition-colors">Cookies</a>
              <a href="#" className="hover:text-gray-400 transition-colors">Security</a>
              <a href="#" className="hover:text-gray-400 transition-colors">Status</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
