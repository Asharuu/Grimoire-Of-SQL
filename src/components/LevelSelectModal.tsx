'use client';

import React from 'react';
import { useGameStore } from '@/store/useGameStore';
import { LEVELS } from '@/data/levels';
import { sounds } from '@/lib/soundEffects';
import { Map, X, Star, Lock, CheckCircle2 } from 'lucide-react';

export const LevelSelectModal: React.FC = () => {
  const {
    currentFloorId,
    setCurrentFloor,
    completedFloors,
    isLevelSelectOpen,
    setLevelSelectOpen,
  } = useGameStore();

  if (!isLevelSelectOpen) return null;

  const handleClose = () => {
    sounds.playClick();
    setLevelSelectOpen(false);
  };

  const handleSelectFloor = (floorId: number) => {
    sounds.playClick();
    setCurrentFloor(floorId);
    setLevelSelectOpen(false);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 select-none animate-fade-in">
      <div className="w-full max-w-2xl bg-slate-950 border border-amber-500/30 rounded-2xl p-5 shadow-2xl flex flex-col max-h-[85vh]">
        {/* Modal Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-800 shrink-0">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 rounded-lg bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400">
              <Map className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-bold text-slate-100">
                PETA DUNGEON OF RELATIA
              </h2>
              <p className="text-xs text-slate-400">
                Pilih lantai yang sudah terbuka untuk menjelajah kembali
              </p>
            </div>
          </div>

          <button
            onClick={handleClose}
            className="p-1.5 hover:bg-slate-800 text-slate-400 hover:text-slate-200 rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Level Grid */}
        <div className="flex-1 overflow-y-auto py-4 grid grid-cols-1 sm:grid-cols-2 gap-3 pr-1">
          {LEVELS.map((lvl) => {
            const isCompleted = completedFloors.includes(lvl.id);
            const isCurrent = currentFloorId === lvl.id;
            // Lantai terbuka jika lantai 1, atau lantai sebelumnya sudah diselesaikan
            const isUnlocked = lvl.id === 1 || completedFloors.includes(lvl.id - 1);

            return (
              <div
                key={lvl.id}
                onClick={() => isUnlocked && handleSelectFloor(lvl.id)}
                className={`p-3.5 rounded-xl border transition-all text-left flex items-start space-x-3 ${
                  isCurrent
                    ? 'bg-amber-500/10 border-amber-400/80 shadow-md shadow-amber-500/20 ring-1 ring-amber-400/50'
                    : isCompleted
                    ? 'bg-slate-900/80 border-emerald-500/40 hover:border-emerald-400 hover:bg-slate-800/80 cursor-pointer'
                    : isUnlocked
                    ? 'bg-slate-900/60 border-slate-700 hover:border-slate-500 hover:bg-slate-800/60 cursor-pointer'
                    : 'bg-slate-950/60 border-slate-800/60 opacity-50 cursor-not-allowed'
                }`}
              >
                {/* Emoji Avatar */}
                <div className="w-11 h-11 rounded-lg bg-slate-900 border border-slate-700 flex items-center justify-center text-2xl shrink-0 shadow-inner">
                  {isUnlocked ? lvl.monsterEmoji : <Lock className="w-4 h-4 text-slate-600" />}
                </div>

                {/* Level Details */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-mono text-amber-400 uppercase font-semibold">
                      Lantai {lvl.id}
                    </span>
                    {isCompleted && (
                      <span className="text-amber-400 text-xs flex">
                        ⭐⭐⭐
                      </span>
                    )}
                  </div>

                  <h3 className="text-xs sm:text-sm font-bold text-slate-200 truncate mt-0.5">
                    {lvl.title.split(':')[1]?.trim() || lvl.title}
                  </h3>

                  <p className="text-[11px] text-slate-400 truncate mt-0.5">
                    {lvl.subtitle.split('—')[1]?.trim() || lvl.subtitle}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Modal Footer */}
        <div className="pt-3 border-t border-slate-800 text-xs text-slate-400 flex items-center justify-between shrink-0">
          <span>Progres: {completedFloors.length} / {LEVELS.length} Lantai Selesai</span>
          <button
            onClick={handleClose}
            className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-semibold transition-colors"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
};
