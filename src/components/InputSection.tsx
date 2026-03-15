import React, { useState, useRef } from 'react';
import { Link2, Upload, Video, Loader2, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';

interface InputSectionProps {
  onTranscribe: (input: string | File) => void;
  isLoading: boolean;
}

export const InputSection: React.FC<InputSectionProps> = ({ onTranscribe, isLoading }) => {
  const [link, setLink] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setLink('');
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setFile(e.dataTransfer.files[0]);
      setLink('');
    }
  };

  const handleSubmit = () => {
    if (link) onTranscribe(link);
    else if (file) onTranscribe(file);
  };

  return (
    <div className="glass rounded-3xl p-6 md:p-10 relative overflow-hidden" id="input-section">
      <div className="absolute top-0 right-0 p-4 opacity-10">
        <Video size={120} />
      </div>

      <div className="space-y-8 relative z-10">
        {/* Link Input */}
        <div>
          <label className="block text-sm font-semibold text-gray-400 mb-3 uppercase tracking-wider">
            Paste Video Link
          </label>
          <div className="relative group">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <Link2 className="text-gray-500 group-focus-within:text-brand-accent transition-colors w-5 h-5" />
            </div>
            <input
              type="text"
              value={link}
              onChange={(e) => {
                setLink(e.target.value);
                setFile(null);
              }}
              placeholder="YouTube, TikTok, Vimeo, etc."
              className="block w-full pl-12 pr-4 py-4 bg-black/40 border border-white/10 rounded-xl focus:ring-2 focus:ring-brand-accent focus:border-transparent transition-all outline-none text-white placeholder:text-gray-600"
              id="link-input"
            />
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="h-px bg-white/10 flex-1"></div>
          <span className="text-xs font-bold text-white/20 uppercase tracking-widest">OR</span>
          <div className="h-px bg-white/10 flex-1"></div>
        </div>

        {/* File Upload */}
        <div>
          <label className="block text-sm font-semibold text-gray-400 mb-3 uppercase tracking-wider">
            Upload Video File
          </label>
          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`
              relative border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all
              ${isDragging ? 'border-brand-accent bg-brand-accent/5' : 'border-white/10 hover:border-white/20 hover:bg-white/5'}
              ${file ? 'border-brand-accent/50 bg-brand-accent/5' : ''}
            `}
            id="drop-zone"
          >
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept="video/*"
              className="hidden"
            />
            <div className="flex flex-col items-center">
              <div className={`p-4 rounded-full mb-4 transition-colors ${file ? 'bg-brand-accent text-brand-bg' : 'bg-white/5 text-gray-400'}`}>
                <Upload className="w-6 h-6" />
              </div>
              {file ? (
                <div className="space-y-1">
                  <p className="text-brand-accent font-semibold truncate max-w-[250px]">{file.name}</p>
                  <p className="text-xs text-gray-500">{(file.size / (1024 * 1024)).toFixed(2)} MB</p>
                </div>
              ) : (
                <>
                  <p className="text-gray-300 font-medium mb-1">Click to upload or drag and drop</p>
                  <p className="text-xs text-gray-500">MP4, MOV, AVI (Max 500MB)</p>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Action Button */}
        <button
          onClick={handleSubmit}
          disabled={isLoading || (!link && !file)}
          className={`
            w-full py-4 rounded-xl font-bold text-lg flex items-center justify-center gap-2 transition-all
            ${isLoading || (!link && !file) 
              ? 'bg-gray-800 text-gray-500 cursor-not-allowed' 
              : 'bg-gradient-to-r from-brand-accent to-blue-600 text-brand-bg hover:scale-[1.02] active:scale-[0.98] shadow-lg shadow-brand-accent/20'}
          `}
          id="transcribe-btn"
        >
          {isLoading ? (
            <>
              <Loader2 className="w-6 h-6 animate-spin" />
              Processing Audio...
            </>
          ) : (
            <>
              <Sparkles className="w-5 h-5" />
              Scriptify Now
            </>
          )}
        </button>
      </div>
    </div>
  );
};
