import React from 'react';

interface AdPlaceholderProps {
  type: 'sidebar' | 'banner' | 'infeed';
  className?: string;
}

export const AdPlaceholder: React.FC<AdPlaceholderProps> = ({ type, className = '' }) => {
  const dimensions = {
    sidebar: 'w-full h-[600px] max-w-[300px]',
    banner: 'w-full h-[90px] max-w-[728px]',
    infeed: 'w-full h-[250px]',
  };

  return (
    <div className={`flex flex-col items-center justify-center bg-white/5 border-2 border-dashed border-white/10 rounded-xl overflow-hidden ${dimensions[type]} ${className}`}>
      <span className="text-[10px] uppercase tracking-widest text-white/30 mb-2 font-bold">Advertisement</span>
      <div className="text-white/20 text-sm font-medium">Adstera {type === 'sidebar' ? '300x600' : type === 'banner' ? '728x90' : 'In-feed'}</div>
      {/* 
        Adstera Script Placeholder:
        Insert your Adstera script tags here in production.
      */}
    </div>
  );
};
