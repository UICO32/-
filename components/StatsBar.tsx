import React from 'react';
import { Zap, Palette, Smile } from 'lucide-react';
import { COLORS } from '../constants';

interface StatsBarProps {
  stats: { energy: number; creativity: number; happiness: number };
  previewChange?: { energy?: number; creativity?: number; happiness?: number } | null;
  previewSource?: 'card' | 'item' | null;
  isMystery?: boolean;
  difficultyLevel: number;
  turnCount: number;
}

const StatItem = ({ 
  value, 
  preview, 
  previewSource,
  colorClass, 
  label,
  icon: Icon,
  turnCount,
  isMystery
}: { 
  icon: any,
  value: number, 
  preview?: number, 
  previewSource?: 'card' | 'item' | null,
  colorClass: string,
  label: string,
  turnCount: number,
  isMystery?: boolean
}) => {
  const isDanger = value <= 15 || value >= 90;
  
  const renderPreview = () => {
    if (preview === undefined || (typeof preview === 'number' && preview === 0)) return null;
    
    // Items always show colors. Card swipes might hide colors under difficulty or mystery conditions.
    const forceShowColors = previewSource === 'item';
    const isMysteryMode = !forceShowColors && (isMystery || isNaN(preview as any) || turnCount > 25);
    const absVal = isNaN(preview) ? 15 : Math.abs(preview);
    
    let dotSize = "w-2 h-2"; 
    if (absVal >= 25) dotSize = "w-6 h-6";
    else if (absVal >= 10) dotSize = "w-4 h-4";

    let dotColor = "bg-white shadow-[0_0_8px_#fff]"; 
    if (!isMysteryMode) {
      dotColor = preview > 0 
        ? "bg-emerald-500 shadow-[0_0_12px_rgba(16,185,129,0.9)]" 
        : "bg-red-500 shadow-[0_0_12px_rgba(239,68,68,0.9)]";
    }

    return (
      <div className="flex items-center justify-center h-6">
        <div className={`${dotSize} rounded-full ${dotColor} transition-all duration-300 animate-pulse`} />
      </div>
    );
  };

  return (
    <div className="flex flex-col items-center gap-1 w-full">
      <div className={`relative flex items-center justify-center w-10 h-10 md:w-11 md:h-11 rounded-sm border-b-2 border-r-2 border-stone-950 bg-stone-800 ${colorClass} ${isDanger ? 'animate-pulse ring-1 ring-red-500' : ''} transition-all shadow-md`}>
        <Icon size={18} md:size={20} strokeWidth={2.5} />
        <div 
          className="absolute -top-0.5 -right-0.5 w-1.5 h-1.5 rounded-full border border-stone-900" 
          style={{ 
            backgroundColor: value > 50 ? '#10b981' : (value > 20 ? '#f59e0b' : '#ef4444'),
            boxShadow: `0 0 4px ${value > 50 ? '#10b981' : (value > 20 ? '#f59e0b' : '#ef4444')}`
          }}
        />
      </div>
      
      <span className={`text-[8px] font-bold ${colorClass.replace('text-', 'text-stone-500 ')} uppercase tracking-tighter`}>
        {label}
      </span>

      <div className="w-full h-1.5 bg-stone-900 rounded-none border border-stone-700 relative overflow-hidden shadow-inner">
        <div 
          className={`h-full transition-all duration-500 ease-out relative ${value > 85 ? 'bg-red-500' : (colorClass.replace('text-', 'bg-'))}`} 
          style={{ width: `${Math.max(0, Math.min(100, value))}%` }}
        />
      </div>

      <div className="h-6 flex items-center justify-center mt-0.5">
        {renderPreview()}
      </div>
    </div>
  );
};

export const StatsBar: React.FC<StatsBarProps> = ({ stats, previewChange, previewSource, isMystery, difficultyLevel, turnCount }) => {
  const getPreview = (key: 'energy' | 'creativity' | 'happiness') => {
    if (!previewChange) return 0;
    // Potions (items) ignore mystery and difficulty logic
    if (previewSource === 'item') return previewChange[key] || 0;
    
    if (isMystery && previewChange[key] !== 0) return NaN;
    if (difficultyLevel > 2.5 && previewChange[key] !== 0 && Math.abs(previewChange[key] || 0) < 5) return NaN;
    return previewChange[key] || 0;
  };

  return (
    <div className="flex justify-between items-start gap-2 w-full max-w-sm px-3 py-2 bg-stone-800 rounded-sm border-2 border-stone-900 shadow-[0_3px_0_rgba(0,0,0,0.5)]">
      <StatItem 
        icon={Zap} 
        label="精力"
        value={stats.energy} 
        previewSource={previewSource}
        colorClass={COLORS.energy} 
        preview={getPreview('energy')}
        turnCount={turnCount}
        isMystery={isMystery}
      />
      <StatItem 
        icon={Palette} 
        label="创意"
        value={stats.creativity} 
        previewSource={previewSource}
        colorClass={COLORS.creativity} 
        preview={getPreview('creativity')}
        turnCount={turnCount}
        isMystery={isMystery}
       />
      <StatItem 
        icon={Smile} 
        label="快乐"
        value={stats.happiness} 
        previewSource={previewSource}
        colorClass={COLORS.happiness} 
        preview={getPreview('happiness')}
        turnCount={turnCount}
        isMystery={isMystery}
      />
    </div>
  );
};
