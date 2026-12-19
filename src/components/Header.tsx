'use client';

import React from 'react';
import { useGameStore, Dialect, LayoutMode } from '@/store/useGameStore';
import { LEVELS } from '@/data/levels';
import { sounds } from '@/lib/soundEffects';
import { BookOpen, Map, Volume2, VolumeX, Sparkles, LayoutTemplate, Columns, Rows } from 'lucide-react';

export const Header: React.FC = () => {
  const {
    currentFloorId,
    dialect,
    setDialect,
    layoutMode,
    setLayoutMode,
    setGuidebookOpen,
    setLevelSelectOpen,
    isMuted,
    toggleMute,
    completedFloors,
  } = useGameStore();

  const currentLevel = LEVELS.find((l) => l.id === currentFloorId) || LEVELS[0];

  const handleDialectChange = (newDialect: Dialect) => {
    sounds.playClick();
    setDialect(newDialect);
  };

  const handleLayoutToggle = () => {
    sounds.playClick();
    setLayoutMode(layoutMode === 'vertical' ? 'horizontal' : 'vertical');
  };

  const handleMuteToggle = () => {
    toggleMute();
    sounds.toggleMute();
  };

  return (
    <header className="h-14 bg-slate-950/90 backdrop-blur-md border-b border-amber-500/20 px-4 flex items-center justify-between text-slate-100 select-none z-30 shrink-0">
      {/* Brand & Floor Title */}
      <div className="flex items-center space-x-3">
        <div className="flex items-center space-x-2 bg-amber-500/10 border border-amber-500/30 px-3 py-1 rounded-lg">
          <Sparkles className="w-4 h-4 text-amber-400 animate-pulse" />
          <span className="font-bold tracking-wider text-amber-400 text-sm hidden sm:inline">GRIMOIRE OF SQL</span>
        </div>

        <button
          onClick={() => {
            sounds.playClick();
            setLevelSelectOpen(true);
          }}
          className="flex items-center space-x-2 bg-slate-900/80 hover:bg-slate-800 border border-slate-700/60 hover:border-amber-400/50 px-3 py-1 rounded-lg text-xs transition-colors"
          title="Klik untuk memilih lantai dungeon"
        >
          <span className="text-amber-400 font-semibold">Lantai {currentLevel.id}/{LEVELS.length}:</span>
          <span className="text-slate-200 truncate max-w-[140px] sm:max-w-[220px]">{currentLevel.title.split(':')[1]?.trim() || currentLevel.title}</span>
          <Map className="w-3.5 h-3.5 text-slate-400" />
        </button>
      </div>

      {/* Dialect Switcher & Controls */}
      <div className="flex items-center space-x-2 sm:space-x-3">
        {/* Dual-Dialect Toggle (MySQL vs PostgreSQL) */}
        <div className="flex items-center bg-slate-900 border border-slate-700/80 rounded-lg p-0.5 text-xs">
          <button
            onClick={() => handleDialectChange('mysql')}
            className={`px-2.5 py-1 rounded-md font-medium flex items-center space-x-1 transition-all ${
              dialect === 'mysql'
                ? 'bg-cyan-600 text-white shadow-sm shadow-cyan-500/30 font-semibold'
                : 'text-slate-400 hover:text-slate-200'
            }`}
            title="Gunakan dialek sintaks MySQL"
          >
            <span>🐬</span>
            <span className="hidden md:inline">MySQL</span>
          </button>
          <button
            onClick={() => handleDialectChange('postgres')}
            className={`px-2.5 py-1 rounded-md font-medium flex items-center space-x-1 transition-all ${
              dialect === 'postgres'
                ? 'bg-blue-600 text-white shadow-sm shadow-blue-500/30 font-semibold'
                : 'text-slate-400 hover:text-slate-200'
            }`}
            title="Gunakan dialek sintaks PostgreSQL"
          >
            <span>🐘</span>
            <span className="hidden md:inline">PostgreSQL</span>
          </button>
        </div>

        {/* Layout Switcher (Vertical 2/3 vs Horizontal Split) */}
        <button
          onClick={handleLayoutToggle}
          className="flex items-center space-x-1.5 bg-slate-900 hover:bg-slate-800 border border-slate-700/60 hover:border-slate-500 text-slate-300 px-2.5 py-1.5 rounded-lg text-xs transition-all"
          title={`Ganti tata letak (Saat ini: ${layoutMode === 'vertical' ? '2/3 Atas Game + 1/3 Bawah Script' : 'Kiri Game + Kanan Script'})`}
        >
          {layoutMode === 'vertical' ? (
            <>
              <Rows className="w-3.5 h-3.5 text-amber-400" />
              <span className="hidden lg:inline">Layout Atas-Bawah</span>
            </>
          ) : (
            <>
              <Columns className="w-3.5 h-3.5 text-cyan-400" />
              <span className="hidden lg:inline">Layout Kiri-Kanan</span>
            </>
          )}
        </button>

        {/* Arcane Guidebook Trigger Button */}
        <button
          onClick={() => {
            sounds.playClick();
            setGuidebookOpen(true);
          }}
          className="flex items-center space-x-1.5 bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/50 hover:border-amber-400 text-amber-300 px-3 py-1.5 rounded-lg text-xs font-semibold shadow-sm shadow-amber-500/20 transition-all cursor-pointer animate-pulse"
        >
          <BookOpen className="w-3.5 h-3.5" />
          <span>Buku Panduan</span>
        </button>

        {/* Audio Mute Toggle */}
        <button
          onClick={handleMuteToggle}
          className="p-1.5 bg-slate-900 hover:bg-slate-800 border border-slate-700/60 text-slate-400 hover:text-slate-200 rounded-lg text-xs transition-colors"
          title={isMuted ? 'Nyalakan Audio' : 'Bisukan Audio'}
        >
          {isMuted ? <VolumeX className="w-4 h-4 text-red-400" /> : <Volume2 className="w-4 h-4 text-emerald-400" />}
        </button>
      </div>
    </header>
  );
};
