import React from 'react';
import { Copy, Download, FileText, Check, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface ResultSectionProps {
  text: string;
  onCopy: () => void;
  onDownload: (format: 'txt' | 'srt') => void;
  isCopied: boolean;
}

export const ResultSection: React.FC<ResultSectionProps> = ({ text, onCopy, onDownload, isCopied }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="w-full mt-8"
      id="result-section"
    >
      <div className="glass rounded-2xl p-6 md:p-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 gap-4">
          <h3 className="text-xl font-semibold flex items-center gap-2">
            <FileText className="text-brand-accent w-5 h-5" />
            Transcription Result
          </h3>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={onCopy}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white/5 hover:bg-white/10 transition-colors text-sm font-medium border border-white/10"
              id="copy-btn"
            >
              {isCopied ? <Check className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4" />}
              {isCopied ? 'Copied!' : 'Copy Text'}
            </button>
            <button
              onClick={() => onDownload('txt')}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white/5 hover:bg-white/10 transition-colors text-sm font-medium border border-white/10"
              id="download-txt-btn"
            >
              <Download className="w-4 h-4" />
              .TXT
            </button>
            <button
              onClick={() => onDownload('srt')}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-brand-accent/10 hover:bg-brand-accent/20 text-brand-accent transition-colors text-sm font-medium border border-brand-accent/20"
              id="download-srt-btn"
            >
              <Download className="w-4 h-4" />
              .SRT
            </button>
          </div>
        </div>
        
        <div className="bg-black/30 rounded-xl p-6 min-h-[200px] max-h-[500px] overflow-y-auto border border-white/5 leading-relaxed text-gray-300 whitespace-pre-wrap">
          {text}
        </div>
      </div>
    </motion.div>
  );
};
