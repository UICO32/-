import React, { useState, useRef, useEffect } from 'react';
import { GameCard as GameCardType, Effect } from '../types';
import { Timer, HelpCircle, Gift, FlaskConical, Disc } from 'lucide-react';
import { PixelAvatar } from './PixelAvatar';
import { audioManager } from '../utils/audio';

interface Props {
  card: GameCardType;
  onSwipe: (direction: 'left' | 'right') => void;
  onHoverDrag: (preview: Effect | null) => void;
  turnCount: number;
}

export const GameCard: React.FC<Props> = ({ card, onSwipe, onHoverDrag, turnCount }) => {
  const [dragStart, setDragStart] = useState<{ x: number } | null>(null);
  const [offset, setOffset] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);
  const [timeLeft, setTimeLeft] = useState<number | null>(null);
  const [textVisible, setTextVisible] = useState(false);
  const [isIdle, setIsIdle] = useState(false);
  const [isWobbling, setIsWobbling] = useState(false);
  
  const cardRef = useRef<HTMLDivElement>(null);
  const idleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const speechIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const ROTATION_FACTOR = 0.04;
  const THRESHOLD = 70;
  const IDLE_THRESHOLD_MS = 10000;
  
  useEffect(() => {
    setTextVisible(false);
    setIsIdle(false);
    resetIdleTimer();

    const timer = setTimeout(() => {
      setTextVisible(true);
      audioManager.playCardAppear();
      
      if (turnCount === 1) {
        setIsWobbling(true);
        setTimeout(() => setIsWobbling(false), 1200);
      }

      let speechCount = 0;
      speechIntervalRef.current = setInterval(() => {
        audioManager.playSpeechBlip();
        speechCount++;
        if (speechCount > 5) { 
           if (speechIntervalRef.current) clearInterval(speechIntervalRef.current);
        }
      }, 100);

    }, 200);

    return () => {
      clearTimeout(timer);
      if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
      if (speechIntervalRef.current) clearInterval(speechIntervalRef.current);
    };
  }, [card.id]);

  const resetIdleTimer = () => {
    setIsIdle(false);
    if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
    idleTimerRef.current = setTimeout(() => {
      setIsIdle(true);
    }, IDLE_THRESHOLD_MS);
  };

  useEffect(() => {
    if (card.type === 'timed' && card.timeoutSeconds) {
      setTimeLeft(card.timeoutSeconds);
      audioManager.playAlert();
      const timer = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev === null || prev <= 0) {
            clearInterval(timer);
            return 0;
          }
          return prev - 0.1;
        });
      }, 100);
      return () => clearInterval(timer);
    } else {
      setTimeLeft(null);
    }
  }, [card]);

  useEffect(() => {
    if (timeLeft !== null && timeLeft <= 0 && !isAnimating) {
      handleRelease(0, true); 
    }
  }, [timeLeft]);

  const handleStart = (clientX: number) => {
    setDragStart({ x: clientX });
    setIsAnimating(false);
    resetIdleTimer();
    setIsWobbling(false);
  };

  const handleMove = (clientX: number) => {
    resetIdleTimer();
    if (!dragStart) return;
    const dx = clientX - dragStart.x;
    setOffset(dx);

    if (dx > 20) onHoverDrag(card.rightEffect);
    else if (dx < -20) onHoverDrag(card.leftEffect);
    else onHoverDrag(null);
  };

  const handleRelease = (currentOffset: number, forceTimeout = false) => {
    setDragStart(null);
    onHoverDrag(null);
    if (idleTimerRef.current) clearTimeout(idleTimerRef.current);

    if (forceTimeout) {
      setIsAnimating(true);
      setOffset(-800);
      audioManager.playGameOver();
      setTimeout(() => onSwipe('left'), 300);
      return;
    }

    if (Math.abs(currentOffset) > THRESHOLD) {
      const direction = currentOffset > 0 ? 'right' : 'left';
      setIsAnimating(true);
      setOffset(currentOffset > 0 ? 800 : -800);
      audioManager.playSwipeSuccess();
      setTimeout(() => {
        onSwipe(direction);
        setOffset(0);
        setIsAnimating(false);
      }, 300);
    } else {
      setIsAnimating(true);
      setOffset(0);
      setTimeout(() => setIsAnimating(false), 300);
    }
  };

  const rotation = offset * ROTATION_FACTOR;
  
  const getTypeIcon = () => {
    switch (card.type) {
      case 'mystery': return <HelpCircle className="text-purple-600 animate-pulse" size={24} />;
      case 'timed': return <Timer className="text-red-600 animate-bounce" size={24} />;
      case 'lucky': return <Gift className="text-yellow-500 animate-pulse" size={24} />;
      case 'potion_discovery': return <FlaskConical className="text-pink-500 animate-pulse" size={24} />;
      default: return <Disc className="text-stone-500" size={24} />;
    }
  };

  const getCardStyle = () => {
    if (card.themeColor) return card.themeColor;
    switch (card.type) {
        case 'timed': return 'bg-red-100';
        case 'mystery': return 'bg-purple-100';
        default: return 'bg-stone-200';
    }
  };

  const getLabelStyle = (effect: Effect) => {
    if (card.type === 'mystery') return "border-purple-600 text-purple-600 bg-white shadow-[8px_8px_0px_rgba(147,51,234,0.4)]";
    const netImpact = (effect.energy || 0) + (effect.creativity || 0) + (effect.happiness || 0);
    if (netImpact > 0) return "border-emerald-600 text-emerald-600 bg-white shadow-[8px_8px_0px_rgba(16,185,129,0.4)]";
    else if (netImpact < 0) return "border-red-600 text-red-600 bg-white shadow-[8px_8px_0px_rgba(239,68,68,0.4)]";
    return "border-stone-500 text-stone-500 bg-white shadow-[8px_8px_0px_rgba(120,113,108,0.4)]";
  };

  return (
    <div className="relative w-full max-w-xs md:max-w-sm h-[24rem] md:h-[26rem] flex items-center justify-center perspective-1000 my-1 z-20">
      <div className="absolute top-1 left-1 w-full h-full bg-stone-800 rounded-sm border-2 border-stone-900 -z-10 transform rotate-1 shadow-lg"></div>
      
      <div
        ref={cardRef}
        className={`
          absolute inset-0 
          ${getCardStyle()}
          rounded-sm
          border-[6px] border-stone-800
          flex flex-col items-center justify-between p-3 md:p-4
          cursor-grab active:cursor-grabbing touch-none select-none overflow-hidden
          shadow-[8px_8px_0px_rgba(0,0,0,0.5)]
          ${isAnimating ? 'transition-transform duration-300 ease-in' : ''}
          ${isWobbling ? 'animate-guide-wobble' : ''}
        `}
        style={{ transform: `translateX(${offset}px) rotate(${rotation}deg)` }}
        onMouseDown={(e) => handleStart(e.clientX)}
        onMouseMove={(e) => handleMove(e.clientX)}
        onMouseUp={() => handleRelease(offset)}
        onMouseLeave={() => dragStart && handleRelease(offset)}
        onTouchStart={(e) => handleStart(e.touches[0].clientX)}
        onTouchMove={(e) => handleMove(e.touches[0].clientX)}
        onTouchEnd={() => handleRelease(offset)}
      >
        <div className="w-full flex justify-between items-center mb-1 bg-stone-800 p-2 rounded-sm text-stone-200 shadow-inner">
           <div className="flex items-center gap-2">
             <div className="w-3 h-3 rounded-full bg-red-500 border-2 border-stone-900 shadow-[0_0_5px_rgba(239,68,68,0.5)]"></div>
             <div className="text-[9px] font-mono font-black uppercase text-stone-400">ID: {card.id.slice(0, 8)}</div>
           </div>
           <div className="bg-stone-900 p-1 rounded-sm border border-stone-600">{getTypeIcon()}</div>
        </div>

        <div className="absolute inset-y-0 right-4 flex items-center justify-center z-50 pointer-events-none transition-opacity duration-150" style={{ opacity: Math.max(0, -offset / 40) }}>
          <div className={`border-[6px] font-black text-3xl px-4 py-2 transform rotate-12 whitespace-nowrap ${getLabelStyle(card.leftEffect)}`}>{card.leftLabel}</div>
        </div>

        <div className="absolute inset-y-0 left-4 flex items-center justify-center z-50 pointer-events-none transition-opacity duration-150" style={{ opacity: Math.max(0, offset / 40) }}>
          <div className={`border-[6px] font-black text-3xl px-4 py-2 transform -rotate-12 whitespace-nowrap ${getLabelStyle(card.rightEffect)}`}>{card.rightLabel}</div>
        </div>

        <div className="relative w-full flex-grow flex flex-col items-center justify-start gap-2">
            <div className="relative w-full bg-stone-900 rounded-sm p-3 border-b-4 border-stone-700 shadow-inner flex flex-col items-center justify-center min-h-[7rem] md:min-h-[8rem]">
              <PixelAvatar 
                seed={card.character || card.id} 
                className="w-20 h-20 md:w-24 md:h-24 border-2 border-stone-600 shadow-xl" 
                isSpeaking={(textVisible && offset === 0 && !isIdle && timeLeft === null) || isIdle} 
              />
              {card.speakerName && (
                <div className="absolute bottom-1 left-1/2 -translate-x-1/2 translate-y-1/2 bg-stone-800 text-emerald-400 text-[9px] font-black px-3 py-0.5 border-2 border-stone-600 shadow-md uppercase tracking-widest font-mono z-10 whitespace-nowrap">
                  &lt; {card.speakerName} &gt;
                </div>
              )}
            </div>

            <div className={`
              w-full bg-white border-4 border-stone-300 p-4 mt-3 shadow-sm transform -rotate-0.5 min-h-[5rem] flex flex-col justify-center
              transition-opacity duration-300 ${textVisible ? 'opacity-100' : 'opacity-0'}
            `}>
              <p className="text-stone-900 font-black text-sm md:text-base leading-snug text-center font-mono">{card.text}</p>
            </div>
        </div>

        {card.type === 'timed' && timeLeft !== null && card.timeoutSeconds && (
          <div className="w-full h-3 bg-stone-800 mt-2 border-2 border-stone-600 overflow-hidden relative rounded-sm">
            <div className="h-full bg-red-600 transition-all duration-100" style={{ width: `${(timeLeft / card.timeoutSeconds) * 100}%` }} />
          </div>
        )}

        <div className="w-full flex justify-between items-center mt-2 px-1 pb-1">
           <div className="w-3 h-3 rounded-full bg-stone-400 border-2 border-stone-600 flex items-center justify-center shadow-sm"></div>
           <div className="text-[9px] font-mono font-black text-stone-500 uppercase flex gap-6 tracking-tight">
              <span>← {card.leftLabel}</span>
              <span>{card.rightLabel} →</span>
           </div>
           <div className="w-3 h-3 rounded-full bg-stone-400 border-2 border-stone-600 flex items-center justify-center shadow-sm"></div>
        </div>
      </div>

      <style>{`
        @keyframes guide-wobble {
          0% { transform: translateX(0) rotate(0); }
          25% { transform: translateX(-40px) rotate(-3deg); }
          50% { transform: translateX(40px) rotate(3deg); }
          75% { transform: translateX(-20px) rotate(-1deg); }
          100% { transform: translateX(0) rotate(0); }
        }
        .animate-guide-wobble { animation: guide-wobble 1.2s ease-in-out; }
      `}</style>
    </div>
  );
};
