import React from 'react';

interface Props {
  seed: string;
  className?: string;
  isSpeaking?: boolean;
}

export const PixelAvatar: React.FC<Props> = ({ seed, className, isSpeaking }) => {
  // Simple deterministic color generator
  const getColor = (str: string, index: number) => {
    const colors = [
      '#ef4444', // red
      '#f97316', // orange
      '#eab308', // yellow
      '#22c55e', // green
      '#3b82f6', // blue
      '#a855f7', // purple
      '#ec4899', // pink
      '#64748b', // slate
    ];
    const charCode = str.charCodeAt(index % str.length);
    return colors[charCode % colors.length];
  };

  const baseColor = getColor(seed, 0);
  const secondaryColor = getColor(seed, 1);
  const skinTone = ['#fecaca', '#fde047', '#fdba74', '#bfdbfe'][seed.length % 4];

  return (
    <div className={`relative w-24 h-24 overflow-hidden rounded-lg border-4 border-slate-800 bg-slate-200 pixel-art ${className}`}>
      <svg viewBox="0 0 8 8" className="w-full h-full" shapeRendering="optimizeSpeed">
        {/* Background */}
        <rect width="8" height="8" fill="#e2e8f0" />
        
        {/* Shoulders */}
        <rect x="1" y="6" width="6" height="2" fill={baseColor} />
        <rect x="2" y="7" width="4" height="1" fill={secondaryColor} opacity="0.5" />

        {/* Head */}
        <rect x="2" y="2" width="4" height="4" fill={skinTone} />
        
        {/* Hair */}
        <rect x="2" y="1" width="4" height="1" fill={baseColor} />
        <rect x="1" y="2" width="1" height="2" fill={baseColor} />
        <rect x="6" y="2" width="1" height="2" fill={baseColor} />
        
        {/* Eyes */}
        <rect x="3" y="3" width="1" height="1" fill="#1e293b" />
        <rect x="5" y="3" width="1" height="1" fill="#1e293b" />
        
        {/* Mouth (Animated if speaking) */}
        {isSpeaking ? (
          <rect x="3" y="5" width="2" height="1" fill="#9f1239">
            <animate attributeName="height" values="1;2;1" dur="0.2s" repeatCount="indefinite" />
          </rect>
        ) : (
           <rect x="3" y="5" width="2" height="1" fill="#9f1239" />
        )}
      </svg>
      
      {/* Scanline overlay for that monitor look */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(0,0,0,0)_50%,rgba(0,0,0,0.1)_50%)] bg-[length:100%_4px] pointer-events-none" />
    </div>
  );
};
