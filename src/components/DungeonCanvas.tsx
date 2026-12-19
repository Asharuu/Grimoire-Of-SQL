'use client';

import React, { useEffect, useState } from 'react';
import { useGameStore } from '@/store/useGameStore';
import { LEVELS } from '@/data/levels';
import { sounds } from '@/lib/soundEffects';
import confetti from 'canvas-confetti';
import { Shield, Zap, Sparkles, Trophy, ArrowRight, RotateCcw, Flame } from 'lucide-react';

interface DungeonCanvasProps {
  onCastSpellAgain?: () => void;
}

export const DungeonCanvas: React.FC<DungeonCanvasProps> = () => {
  const {
    currentFloorId,
    currentMonsterHp,
    questStatus,
    nextFloor,
    setCurrentFloor,
    battleLog,
  } = useGameStore();

  const currentLevel = LEVELS.find((l) => l.id === currentFloorId) || LEVELS[0];
  const [isHitting, setIsHitting] = useState(false);

  const hpPercentage = Math.max(
    0,
    Math.min(100, (currentMonsterHp / currentLevel.monsterMaxHp) * 100)
  );

  useEffect(() => {
    if (questStatus === 'success') {
      setIsHitting(true);
      sounds.playVictory();
      
      // Trigger magical victory confetti
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#f59e0b', '#3b82f6', '#10b981', '#a855f7'],
      });

      const timer = setTimeout(() => setIsHitting(false), 800);
      return () => clearTimeout(timer);
    }
  }, [questStatus]);

  const handleNextFloor = () => {
    sounds.playClick();
    nextFloor();
  };

  const handleReplayFloor = () => {
    sounds.playClick();
    setCurrentFloor(currentFloorId);
  };

  return (
    <div className="relative w-full h-full bg-gradient-to-b from-slate-950 via-slate-900 to-indigo-950/80 border border-slate-800/80 rounded-xl overflow-hidden shadow-2xl flex flex-col justify-between p-4 select-none">
      {/* Background Arcane Runes & Atmosphere */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-indigo-900/20 via-transparent to-black pointer-events-none" />
      <div className="absolute top-2 left-4 text-xs font-mono text-amber-500/40 tracking-widest pointer-events-none">
        ✦ CHAMBER OF SCHEMATA // SECTOR #{currentLevel.id} ✦
      </div>

      {/* Top Section: Monster & Boss Arena */}
      <div className="relative z-10 flex flex-col items-center justify-center my-auto py-2">
        {/* Monster Card */}
        <div className={`relative flex flex-col items-center transition-transform duration-300 ${isHitting ? 'scale-95 translate-y-1' : 'animate-bounce-slow'}`}>
          {/* Monster Aura Glow */}
          <div className="absolute -inset-4 bg-amber-500/10 rounded-full blur-xl pointer-events-none" />

          {/* Monster Avatar/Emoji */}
          <div className="relative w-24 h-24 sm:w-28 sm:h-28 flex items-center justify-center bg-slate-900/90 border-2 border-amber-500/40 rounded-2xl shadow-xl shadow-amber-500/10 mb-2">
            <span className="text-5xl sm:text-6xl drop-shadow-md select-none">
              {currentLevel.monsterEmoji}
            </span>

            {/* Hit Effect Particle */}
            {isHitting && (
              <div className="absolute inset-0 bg-amber-400/30 rounded-2xl animate-ping pointer-events-none" />
            )}
          </div>

          {/* Monster Name */}
          <h2 className="text-base sm:text-lg font-bold text-slate-100 flex items-center space-x-1.5">
            <span>{currentLevel.monsterName}</span>
            <span className="text-xs bg-slate-800 border border-slate-700 text-amber-400 px-2 py-0.5 rounded-full">
              Lantai {currentLevel.id}
            </span>
          </h2>

          {/* Monster HP Bar */}
          <div className="w-56 sm:w-72 mt-2 bg-slate-950 border border-slate-700/80 rounded-full p-1 shadow-inner">
            <div className="flex justify-between text-[10px] text-slate-400 px-2 pb-0.5 font-mono">
              <span>HP TARGET</span>
              <span>
                {currentMonsterHp} / {currentLevel.monsterMaxHp}
              </span>
            </div>
            <div className="h-2.5 w-full bg-slate-800/80 rounded-full overflow-hidden">
              <div
                className={`h-full transition-all duration-500 rounded-full ${
                  hpPercentage > 50
                    ? 'bg-gradient-to-r from-emerald-500 to-teal-400'
                    : hpPercentage > 20
                    ? 'bg-gradient-to-r from-amber-500 to-yellow-400'
                    : 'bg-gradient-to-r from-red-600 to-rose-400 animate-pulse'
                }`}
                style={{ width: `${hpPercentage}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Middle/Bottom: Quest Objective & Mentor Box */}
      <div className="relative z-10 bg-slate-950/80 backdrop-blur-md border border-slate-800 rounded-xl p-3 sm:p-4 shadow-lg mb-1">
        <div className="flex items-start space-x-3">
          <div className="w-10 h-10 rounded-full bg-indigo-950 border border-indigo-500/40 flex items-center justify-center shrink-0 shadow-md">
            <span className="text-xl">🧙‍♂️</span>
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center space-x-2">
              <span className="text-xs font-semibold text-indigo-400">Archmage Elrond (Pemandu):</span>
              <span className="text-[10px] bg-indigo-950/60 border border-indigo-700/40 text-indigo-300 px-1.5 py-0.2 rounded">
                Misi Utama
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-200 mt-0.5 line-clamp-2">
              "{currentLevel.dialogue}"
            </p>
            <div className="mt-2 bg-amber-500/10 border-l-2 border-amber-500 px-2.5 py-1 text-xs text-amber-300/90 font-medium rounded-r">
              🎯 <strong className="text-amber-200">Target:</strong> {currentLevel.questObjective}
            </div>
          </div>
        </div>

        {/* Latest Battle Log Banner */}
        {battleLog.length > 0 && (
          <div className="mt-2.5 pt-2 border-t border-slate-800/60 flex items-center justify-between text-[11px] text-slate-400 font-mono">
            <div className="truncate flex items-center space-x-1.5">
              <Sparkles className="w-3 h-3 text-amber-400 shrink-0" />
              <span className="truncate">{battleLog[0]}</span>
            </div>
          </div>
        )}
      </div>

      {/* Victory Overlay Modal */}
      {questStatus === 'success' && (
        <div className="absolute inset-0 z-30 bg-slate-950/90 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center animate-fade-in">
          <div className="w-16 h-16 bg-amber-500/20 border-2 border-amber-400 rounded-2xl flex items-center justify-center mb-3 shadow-lg shadow-amber-500/20">
            <Trophy className="w-8 h-8 text-amber-400 animate-bounce" />
          </div>

          <div className="flex space-x-1 text-amber-400 text-xl mb-1">
            <span>⭐</span>
            <span>⭐</span>
            <span>⭐</span>
          </div>

          <h3 className="text-xl sm:text-2xl font-bold text-slate-100">
            MANTRA BERHASIL DIRAPALKAN!
          </h3>
          <p className="text-xs sm:text-sm text-slate-300 max-w-md mt-1 mb-5">
            Kamu telah menundukkan tantangan di {currentLevel.title}. Pemahaman mantramu kian mendekati tingkat Archmage!
          </p>

          <div className="flex items-center space-x-3">
            <button
              onClick={handleReplayFloor}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 border border-slate-600 rounded-lg text-xs font-semibold text-slate-200 flex items-center space-x-1.5 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Coba Ulang</span>
            </button>

            {currentFloorId < LEVELS.length ? (
              <button
                onClick={handleNextFloor}
                className="px-5 py-2 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 rounded-lg text-xs sm:text-sm font-bold flex items-center space-x-2 shadow-lg shadow-amber-500/30 transition-all cursor-pointer"
              >
                <span>Lantai Berikutnya</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <div className="px-5 py-2 bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 rounded-lg text-sm font-bold shadow-lg shadow-emerald-500/30">
                🎉 TAMAT: Penguasa Seluruh Lantai!
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
