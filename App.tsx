import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { StatsBar } from './components/StatsBar';
import { GameCard } from './components/GameCard';
import { GameOver } from './components/GameOver';
import { PixelBackground } from './components/PixelBackground';
import { Volume2, VolumeX } from 'lucide-react';
import { 
  GameState, 
  GameCard as GameCardType, 
  Effect, 
  TITLES, 
  GameLog,
  PotionItem,
  StatType,
  TitleConfig
} from './types';
import { 
  INITIAL_STATS, 
  MAX_STAT, 
  MIN_STAT, 
  getNextCard,
  DIFFICULTY_STEP_TURNS
} from './constants';
import { audioManager } from './utils/audio';

const App: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>({
    stats: { ...INITIAL_STATS },
    dangerStats: [],
    turnCount: 1, 
    isGameOver: false,
    gameOverReason: '',
    history: [],
    currentCardIndex: 0,
    lastFeedback: null,
    difficultyLevel: 1,
    inventory: []
  });

  const [currentCard, setCurrentCard] = useState<GameCardType>(getNextCard(1));
  const [previewEffect, setPreviewEffect] = useState<Effect | null>(null);
  const [previewSource, setPreviewSource] = useState<'card' | 'item' | null>(null);
  const [feedbackBanner, setFeedbackBanner] = useState<{text: string, type: 'good' | 'bad' | 'neutral' | 'danger'} | null>(null);
  const [isMusicOn, setIsMusicOn] = useState(false);

  const currentTitle = useMemo(() => {
    return [...TITLES].reverse().find(t => gameState.turnCount >= t.turn) || TITLES[0];
  }, [gameState.turnCount]);

  const toggleMusic = () => {
    const newState = !isMusicOn;
    setIsMusicOn(newState);
    audioManager.toggleBGM(newState);
  };

  const getGameOverReason = (stats: Record<StatType, number>) => {
    if (stats.energy <= MIN_STAT) return "系统崩溃: 精力耗尽 (过劳死)";
    if (stats.energy >= MAX_STAT) return "系统过载: 精力过剩 (转岗去做销售了)";
    if (stats.creativity <= MIN_STAT) return "系统崩溃: 灵感枯竭 (沦为抠图机器)";
    if (stats.creativity >= MAX_STAT) return "系统错误: 艺术造诣过高 (没人懂你)";
    if (stats.happiness <= MIN_STAT) return "系统崩溃: 抑郁离职";
    if (stats.happiness >= MAX_STAT) return "系统错误: 乐不思蜀 (不再想工作)";
    return null;
  };

  const applyEffect = (effect: Effect, sourceName: string) => {
    setGameState(prev => {
      const nextStats = {
        energy: Math.max(MIN_STAT, Math.min(MAX_STAT, prev.stats.energy + (effect.energy || 0))),
        creativity: Math.max(MIN_STAT, Math.min(MAX_STAT, prev.stats.creativity + (effect.creativity || 0))),
        happiness: Math.max(MIN_STAT, Math.min(MAX_STAT, prev.stats.happiness + (effect.happiness || 0))),
      };

      const currentDangerStats: StatType[] = [];
      if (nextStats.energy <= MIN_STAT || nextStats.energy >= MAX_STAT) currentDangerStats.push('energy');
      if (nextStats.creativity <= MIN_STAT || nextStats.creativity >= MAX_STAT) currentDangerStats.push('creativity');
      if (nextStats.happiness <= MIN_STAT || nextStats.happiness >= MAX_STAT) currentDangerStats.push('happiness');

      let isGameOver = false;
      let reason = "";
      const persistentDanger = prev.dangerStats.find(s => currentDangerStats.includes(s));
      if (persistentDanger) {
         isGameOver = true;
         reason = getGameOverReason(nextStats) || "系统严重错误";
      }

      const feedbackText = `使用了 ${sourceName}`;
      setFeedbackBanner({ text: feedbackText, type: 'good' });
      setTimeout(() => setFeedbackBanner(null), 2000);

      return {
        ...prev,
        stats: nextStats,
        dangerStats: currentDangerStats,
        isGameOver,
        gameOverReason: reason,
        lastFeedback: feedbackText
      };
    });
    audioManager.playTypewriter();
  };

  const usePotion = (potion: PotionItem) => {
    applyEffect(potion.effect, potion.name);
    setGameState(prev => ({
      ...prev,
      inventory: prev.inventory.filter(p => p !== potion)
    }));
  };

  const handleSwipe = useCallback((direction: 'left' | 'right') => {
    const isLeft = direction === 'left';
    const cardEffect = isLeft ? currentCard.leftEffect : currentCard.rightEffect;
    
    let newInventory = [...gameState.inventory];
    let lootMsg = "";
    if (currentCard.loot && isLeft) {
       newInventory.push(currentCard.loot);
       lootMsg = ` 获得[${currentCard.loot.name}]!`;
       audioManager.playSwipeSuccess();
    }

    const flavorText = isLeft ? currentCard.leftResult : currentCard.rightResult;
    let feedbackText = flavorText || "";
    
    setGameState(prev => {
      const nextStats = {
        energy: Math.max(MIN_STAT, Math.min(MAX_STAT, prev.stats.energy + (cardEffect.energy || 0))),
        creativity: Math.max(MIN_STAT, Math.min(MAX_STAT, prev.stats.creativity + (cardEffect.creativity || 0))),
        happiness: Math.max(MIN_STAT, Math.min(MAX_STAT, prev.stats.happiness + (cardEffect.happiness || 0))),
      };

      const currentDangerStats: StatType[] = [];
      if (nextStats.energy <= MIN_STAT || nextStats.energy >= MAX_STAT) currentDangerStats.push('energy');
      if (nextStats.creativity <= MIN_STAT || nextStats.creativity >= MAX_STAT) currentDangerStats.push('creativity');
      if (nextStats.happiness <= MIN_STAT || nextStats.happiness >= MAX_STAT) currentDangerStats.push('happiness');

      let isGameOver = false;
      let reason = "";
      const persistentDanger = prev.dangerStats.find(s => currentDangerStats.includes(s));
      if (persistentDanger) {
         isGameOver = true;
         reason = getGameOverReason(nextStats) || "系统严重错误";
      }

      const totalImpact = (cardEffect.energy||0) + (cardEffect.creativity||0) + (cardEffect.happiness||0);
      let feedbackType: 'good' | 'bad' | 'neutral' | 'danger' = totalImpact > 0 ? 'good' : (totalImpact < -5 ? 'bad' : 'neutral');
      if (currentDangerStats.length > 0 && !isGameOver) {
          feedbackType = 'danger';
          feedbackText = "⚠️ 警告：系统临界！下一回合必须恢复状态！";
          audioManager.playAlert();
      }

      setFeedbackBanner({ text: feedbackText + lootMsg, type: feedbackType });
      
      const newLog: GameLog = {
        turn: prev.turnCount,
        event: currentCard.text,
        choice: isLeft ? currentCard.leftLabel : currentCard.rightLabel,
        resultText: feedbackText + lootMsg,
        statsChanged: cardEffect
      };

      return {
        ...prev,
        stats: nextStats,
        dangerStats: currentDangerStats,
        turnCount: prev.turnCount + 1,
        isGameOver,
        gameOverReason: reason,
        history: [...prev.history, newLog],
        lastFeedback: `${isLeft ? currentCard.leftLabel : currentCard.rightLabel}: ${feedbackText}`,
        difficultyLevel: 1 + Math.floor((prev.turnCount + 1) / DIFFICULTY_STEP_TURNS) * 0.1,
        inventory: newInventory
      };
    });

    if (!currentCard.loot) audioManager.playSwipeSuccess();
    setTimeout(() => setFeedbackBanner(null), 3500);
    setTimeout(() => {
      setCurrentCard(getNextCard(gameState.turnCount + 1));
      setPreviewEffect(null);
      setPreviewSource(null);
    }, 400);

  }, [currentCard, gameState.turnCount, gameState.inventory, gameState.dangerStats]);

  const restartGame = () => {
    setGameState({
      stats: { ...INITIAL_STATS },
      dangerStats: [],
      turnCount: 1,
      isGameOver: false,
      gameOverReason: '',
      history: [],
      currentCardIndex: 0,
      lastFeedback: null,
      difficultyLevel: 1,
      inventory: []
    });
    setCurrentCard(getNextCard(1));
    setPreviewEffect(null);
    setPreviewSource(null);
    setFeedbackBanner(null);
  };

  return (
    <div className="min-h-screen bg-stone-900 text-stone-200 font-sans selection:bg-amber-500 selection:text-stone-900 overflow-hidden relative touch-none">
      <PixelBackground />
      <div className="fixed inset-0 pointer-events-none z-[100] bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI0IiBoZWlnaHQ9IjQiPgo8cmVjdCB3aWR0aD0iNCIgaGVpZ2h0PSI0IiBmaWxsPSIjZmZmIi8+CjxyZWN0IHdpZHRoPSI0IiBoZWlnaHQ9IjEiIGZpbGw9IiMwMDAiIG9wYWNpdHk9IjAuMiIvPgo8L3N2Zz4=')] opacity-5 mix-blend-overlay"></div>
      
      <div className="relative z-50 flex flex-col h-[100dvh] max-w-md mx-auto bg-stone-800 border-x-4 border-stone-950 shadow-2xl">
        <div className="h-6 bg-stone-700 border-b-2 border-stone-950 w-full flex items-center justify-between px-3">
            <div className="flex gap-2 items-center">
                <div className={`w-2 h-2 rounded-full ${isMusicOn ? 'bg-emerald-500 animate-pulse' : 'bg-red-900'}`}></div>
                <div className="text-[10px] font-mono font-black text-stone-400 uppercase tracking-tighter">SURVIVOR_OS_v2.8</div>
            </div>
            <div className="flex items-center gap-4">
              <button onClick={toggleMusic} className="text-stone-400 hover:text-stone-200 transition-colors">
                {isMusicOn ? <Volume2 size={16} /> : <VolumeX size={16} />}
              </button>
            </div>
        </div>

        <header className="flex-none pt-3 px-4 flex flex-col items-center gap-2 bg-stone-800">
          <div className="w-full flex justify-between items-center bg-stone-900 p-3 rounded-sm border-2 border-stone-700 shadow-inner overflow-hidden">
            <div className="flex flex-col">
              <h1 className="text-2xl font-black italic tracking-widest text-amber-500 font-mono drop-shadow-[0_0_5px_rgba(245,158,11,0.5)]">UX SURVIVOR</h1>
              <div className="flex items-center gap-2 mt-1">
                 <div className="px-2 py-0.5 bg-stone-800 rounded-sm border border-stone-600 text-xs font-mono font-black text-stone-300">WEEK_{gameState.turnCount.toString().padStart(3, '0')}</div>
              </div>
            </div>
            <div className="text-right flex flex-col items-end">
               <div className={`px-3 py-1 bg-stone-950 border-2 border-stone-800 rounded-sm text-lg font-black font-mono shadow-lg transition-all duration-500 ${currentTitle.color}`}>
                {currentTitle.decorationLeft} {currentTitle.title} {currentTitle.decorationRight}
              </div>
            </div>
          </div>
          <StatsBar 
            stats={gameState.stats} 
            previewChange={previewEffect} 
            previewSource={previewSource}
            isMystery={currentCard.type === 'mystery'} 
            difficultyLevel={gameState.difficultyLevel} 
            turnCount={gameState.turnCount}
          />
          <div className="w-full h-16 relative bg-stone-950 rounded-sm border-2 border-stone-700 flex items-center justify-center overflow-hidden">
             <div className="absolute inset-0 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.1)_50%)] bg-[length:100%_4px] pointer-events-none opacity-50 z-10"></div>
             {feedbackBanner ? (
                <div className={`w-full px-4 text-center font-mono text-lg font-black animate-in slide-in-from-top duration-300 z-20 drop-shadow-md
                  ${feedbackBanner.type === 'good' ? 'text-emerald-400' : ''}
                  ${feedbackBanner.type === 'bad' ? 'text-red-400' : ''}
                  ${feedbackBanner.type === 'neutral' ? 'text-amber-200' : ''}
                  ${feedbackBanner.type === 'danger' ? 'text-white animate-pulse bg-red-900/40 py-2' : ''}
                `}>
                  {feedbackBanner.text}
                </div>
             ) : (
                <div className="text-[10px] text-stone-700 font-mono tracking-[0.3em] font-black opacity-40 animate-pulse uppercase">Syncing input streams...</div>
             )}
          </div>
        </header>

        <main className="flex-grow flex flex-col items-center justify-center relative w-full overflow-visible z-10 px-4 mt-[-1rem]">
           <GameCard 
             card={currentCard} 
             onSwipe={handleSwipe} 
             onHoverDrag={(eff) => {
               setPreviewEffect(eff);
               setPreviewSource(eff ? 'card' : null);
             }} 
             turnCount={gameState.turnCount} 
           />
        </main>

        <footer className="flex-none p-4 pb-6 bg-stone-800">
          <div className="flex gap-2 mb-3 justify-center">
            {gameState.inventory.length === 0 && <div className="text-[10px] text-stone-500 font-mono italic uppercase opacity-50">Empty Inventory</div>}
            {gameState.inventory.map((item, idx) => (
                <button 
                  key={item.id + idx} 
                  onClick={() => usePotion(item)} 
                  onMouseEnter={() => {
                    setPreviewEffect(item.effect);
                    setPreviewSource('item');
                  }}
                  onMouseLeave={() => {
                    setPreviewEffect(null);
                    setPreviewSource(null);
                  }}
                  className="group relative w-10 h-10 bg-stone-900 border-2 border-stone-500 rounded-sm flex items-center justify-center hover:bg-stone-700 active:scale-95 transition-all shadow-md active:border-emerald-500"
                >
                  <span className="text-xl">{item.icon}</span>
                  <div className="absolute bottom-12 left-1/2 -translate-x-1/2 w-40 bg-black border-2 border-stone-500 text-[10px] p-2 z-[100] hidden group-hover:block rounded-sm shadow-2xl leading-tight">
                      <div className="text-emerald-400 font-black mb-1 uppercase">{item.name}</div>
                      <div className="text-stone-300">{item.description}</div>
                  </div>
                </button>
            ))}
          </div>

          <div className="bg-black p-3 font-mono text-sm border-t-4 border-amber-600 shadow-inner h-20 overflow-hidden relative rounded-b-sm">
             <div className="flex flex-col-reverse h-full gap-1">
               {gameState.lastFeedback && <div className="text-amber-400 font-black text-xs">&gt; {gameState.lastFeedback}</div>}
               {gameState.history.length > 0 && <div className="text-stone-600 font-bold text-[10px]">&gt; PREV_ACTION: {gameState.history[gameState.history.length-1].choice}</div>}
               <div className="text-stone-800 text-[9px] font-black uppercase tracking-widest mt-auto opacity-40">STABLE_OS_CORE_READY</div>
             </div>
          </div>
        </footer>
        
        <div className="h-4 bg-stone-700 border-t-2 border-stone-950 w-full flex justify-center items-center gap-6">
           <div className="w-12 h-1 bg-stone-900 rounded-full"></div>
           <div className="w-12 h-1 bg-stone-900 rounded-full"></div>
        </div>
      </div>

      {gameState.isGameOver && <GameOver gameState={gameState} finalTitle={currentTitle.title} onRestart={restartGame} />}
    </div>
  );
};

export default App;
