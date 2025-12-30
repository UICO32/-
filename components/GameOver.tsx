import React, { useRef } from 'react';
import { GameState } from '../types';
import { RefreshCw, Scroll, Award, Download, AlertTriangle, Ghost, Coffee, Trash2, Heart } from 'lucide-react';

interface Props {
  gameState: GameState;
  finalTitle: string;
  onRestart: () => void;
}

export const GameOver: React.FC<Props> = ({ gameState, finalTitle, onRestart }) => {
  const modalRef = useRef<HTMLDivElement>(null);

  const getSceneIcon = () => {
    const reason = gameState.gameOverReason;
    if (reason.includes("过劳")) return <AlertTriangle size={80} className="text-red-500" />;
    if (reason.includes("灵感枯竭")) return <Ghost size={80} className="text-slate-400" />;
    if (reason.includes("抑郁")) return <Trash2 size={80} className="text-stone-600" />;
    if (reason.includes("没人懂你")) return <Award size={80} className="text-purple-500" />;
    if (reason.includes("乐不思蜀") || reason.includes("不再想工作")) return <Heart size={80} className="text-pink-400" />;
    return <Coffee size={80} className="text-amber-600" />;
  };

  const handleDownload = () => {
    const log = gameState.history.map(h => `WK ${h.turn}: ${h.event} -> ${h.choice}`).join('\n');
    const content = `UX SURVIVOR CAREER REPORT\nRank: ${finalTitle}\nWeeks Survived: ${gameState.turnCount}\nEnd Reason: ${gameState.gameOverReason}\n\nTimeline:\n${log}`;
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `career_report_${Date.now()}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-slate-900/90 backdrop-blur-md overflow-hidden p-4 animate-in fade-in duration-500">
      <div 
        ref={modalRef}
        className="w-full max-w-2xl bg-stone-200 border-4 border-stone-600 rounded-xl p-6 md:p-8 shadow-[20px_20px_0px_rgba(0,0,0,0.5)] transform scale-100 flex flex-col max-h-[90vh]"
      >
        
        <div className="flex justify-between items-start mb-6 border-b-4 border-stone-800 pb-4">
             <div>
                <h2 className="text-5xl md:text-6xl font-black text-stone-800 uppercase tracking-tighter drop-shadow-sm">
                GAME OVER
                </h2>
                <div className="text-stone-600 font-mono text-xs tracking-[0.2em] mt-1 uppercase font-bold">Termination Protocol Sequence Complete</div>
             </div>
             <div className="bg-stone-800 p-3 rounded-lg border-2 border-stone-400 shadow-lg">
                <span className="text-amber-500 font-mono font-black text-2xl">{gameState.turnCount} WKS</span>
             </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
            <div className="md:col-span-1 bg-stone-900 rounded-lg flex flex-col items-center justify-center p-6 border-2 border-stone-400 shadow-inner min-h-[200px]">
                <div className="mb-4 animate-bounce">
                    {getSceneIcon()}
                </div>
                <div className="text-xs font-mono text-stone-500 uppercase font-bold tracking-widest">Incident Scene</div>
            </div>

            <div className="md:col-span-2 bg-slate-800 text-amber-500 font-mono p-6 rounded-lg border-2 border-slate-600 shadow-inner relative overflow-hidden">
                <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI0IiBoZWlnaHQ9IjQiPgo8cmVjdCB3aWR0aD0iNCIgaGVpZ2h0PSIxIiBmaWxsPSIjMDAwIiBvcGFjaXR5PSIwLjEiLz4KPC9zdmc+')] opacity-20 pointer-events-none"></div>
                <div className="relative z-10 flex flex-col h-full justify-between gap-4">
                    <div>
                        <div className="text-xs text-red-400 font-black mb-1 uppercase tracking-widest border-b border-red-900/50 pb-1">Report Description</div>
                        <div className="text-white text-xl font-bold leading-tight">
                            {gameState.gameOverReason}
                        </div>
                    </div>
                    <div>
                        <div className="text-xs text-blue-400 font-black mb-1 uppercase tracking-widest border-b border-blue-900/50 pb-1">Designation Earned</div>
                        <div className="text-3xl font-black text-emerald-400 uppercase tracking-tight drop-shadow-[0_0_8px_rgba(52,211,153,0.3)]">
                            {finalTitle}
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <div className="flex-grow flex flex-col overflow-hidden mb-6">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-stone-800 font-black flex items-center gap-2 uppercase tracking-widest text-base">
                <Scroll size={20} /> Career History Log
            </h3>
            <button 
                onClick={handleDownload}
                className="flex items-center gap-2 text-xs bg-stone-800 text-stone-200 px-4 py-2 rounded-sm hover:bg-stone-700 active:translate-y-0.5 transition-all border border-stone-600 uppercase font-mono font-bold shadow-md"
            >
                <Download size={14} /> Export Report
            </button>
          </div>
          <div className="flex-grow overflow-y-auto bg-stone-100 border-2 border-stone-300 p-5 rounded-lg text-sm font-mono space-y-4 custom-scrollbar shadow-inner">
            {gameState.history.slice().reverse().map((log, idx) => (
              <div key={idx} className="border-b-2 border-stone-200 pb-3 last:border-0 last:pb-0 hover:bg-white/50 transition-colors p-2 rounded">
                <div className="flex justify-between text-stone-500 mb-1 font-bold">
                   <span className="bg-stone-200 px-2 py-0.5 rounded text-[10px]">T_{log.turn.toString().padStart(3, '0')}</span>
                   <span className="text-stone-800 uppercase tracking-tighter">{log.choice}</span>
                </div>
                <div className="text-stone-800 font-bold leading-snug mb-1 text-base">"{log.event}"</div>
                <div className="text-emerald-700 font-bold border-l-4 border-emerald-500 pl-2">&gt;&gt; {log.resultText}</div>
              </div>
            ))}
          </div>
        </div>

        <button 
          onClick={onRestart}
          className="w-full bg-amber-500 hover:bg-amber-400 text-slate-900 font-black py-5 px-6 rounded-lg border-b-8 border-amber-700 active:border-b-0 active:translate-y-2 transition-all flex items-center justify-center gap-4 uppercase tracking-widest text-2xl shadow-xl"
        >
          <RefreshCw size={28} className="animate-spin-slow" />
          New Simulation
        </button>
      </div>
    </div>
  );
};
