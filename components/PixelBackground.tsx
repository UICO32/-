import React from 'react';

const DANMAKU_TEXTS = [
  "LOGO再大点", "五彩斑斓的黑", "要大气", "Final_v9.psd", "ASAP", "下班了吗", 
  "预算不够", "抄个竞品", "感觉不对", "再改改", "像素眼", "别用Word做图",
  "字距微调", "换个字体", "色彩不抓人", "要有冲击力"
];

export const PixelBackground: React.FC = () => {
  return (
    <div className="absolute inset-0 z-0 overflow-hidden bg-slate-900 select-none pointer-events-none">
      {/* Grid Floor */}
      <div 
        className="absolute inset-x-0 bottom-0 h-1/2 opacity-20"
        style={{
          background: `
            linear-gradient(transparent 95%, #3b82f6 95%),
            linear-gradient(90deg, transparent 95%, #3b82f6 95%)
          `,
          backgroundSize: '40px 40px',
          transform: 'perspective(500px) rotateX(60deg) translateY(0)',
          transformOrigin: 'bottom'
        }}
      />
      
      {/* Top Grid Ceiling */}
      <div 
        className="absolute inset-x-0 top-0 h-1/2 opacity-10"
        style={{
          background: `
            linear-gradient(#ec4899 2px, transparent 2px),
            linear-gradient(90deg, #ec4899 2px, transparent 2px)
          `,
          backgroundSize: '60px 60px',
          transform: 'perspective(500px) rotateX(-60deg)',
          transformOrigin: 'top'
        }}
      />

      {/* Floating Ghost Cards */}
      <div className="absolute inset-0 overflow-hidden opacity-30">
        {[...Array(6)].map((_, i) => (
           <div 
             key={`ghost-card-${i}`}
             className="absolute bg-stone-700 border border-stone-500 rounded-sm w-12 h-16 md:w-20 md:h-28 shadow-lg"
             style={{
               left: `${Math.random() * 90}%`,
               top: '120%',
               animation: `floatUp ${15 + Math.random() * 20}s linear infinite`,
               animationDelay: `-${Math.random() * 20}s`,
               opacity: 0.2 + Math.random() * 0.3,
             }}
           >
              <div className="w-full h-full bg-gradient-to-br from-white/10 to-transparent"></div>
           </div>
        ))}
      </div>

      {/* Danmaku Text Layer */}
       <div className="absolute inset-0 overflow-hidden">
        {DANMAKU_TEXTS.map((text, i) => (
           <div 
             key={`danmaku-${i}`}
             className="absolute whitespace-nowrap text-stone-500/10 font-mono font-bold text-sm md:text-2xl"
             style={{
               left: '100%',
               top: `${Math.random() * 90}%`,
               animation: `danmaku ${15 + Math.random() * 20}s linear infinite`,
               animationDelay: `-${Math.random() * 30}s`,
               opacity: 0.1 + Math.random() * 0.2
             }}
           >
             {text}
           </div>
        ))}
      </div>

      {/* Retro Sun / Moon */}
      <div className="absolute top-20 right-10 w-32 h-32 rounded-full bg-gradient-to-b from-amber-400 to-rose-500 blur-2xl opacity-40"></div>
      
      {/* Office Window (Pixel Art CSS) */}
      <div className="absolute top-1/4 left-10 w-24 h-32 border-4 border-slate-700 bg-slate-800 opacity-30 hidden lg:block">
         <div className="w-full h-full bg-sky-900/50 relative overflow-hidden">
            {/* Cloud */}
            <div className="absolute top-4 -left-10 w-12 h-6 bg-white/10 animate-[moveRight_20s_linear_infinite]"></div>
         </div>
         {/* Window Frame */}
         <div className="absolute inset-0 border-t-[16px] border-b-[8px] border-l-[4px] border-r-[4px] border-slate-700"></div>
         <div className="absolute top-1/2 left-0 w-full h-1 bg-slate-700"></div>
         <div className="absolute left-1/2 top-0 h-full w-1 bg-slate-700"></div>
      </div>

      <style>{`
        @keyframes moveRight {
          from { transform: translateX(-50px); }
          to { transform: translateX(150px); }
        }
        @keyframes floatUp {
          0% { top: 120%; transform: rotate(0deg) scale(0.8); }
          100% { top: -20%; transform: rotate(360deg) scale(0.5); }
        }
        @keyframes danmaku {
          0% { left: 100%; transform: translateX(0); }
          100% { left: 0%; transform: translateX(-100vw); }
        }
      `}</style>
    </div>
  );
};
