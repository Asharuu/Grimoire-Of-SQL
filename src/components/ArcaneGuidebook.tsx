'use client';

import React, { useState } from 'react';
import { useGameStore } from '@/store/useGameStore';
import { LEVELS } from '@/data/levels';
import { sounds } from '@/lib/soundEffects';
import { BookOpen, X, Sparkles, Copy, Check, ChevronDown, ChevronRight, Lightbulb, Key, ShieldCheck } from 'lucide-react';

export const ArcaneGuidebook: React.FC = () => {
  const {
    currentFloorId,
    dialect,
    isGuidebookOpen,
    setGuidebookOpen,
    setActiveQuery,
  } = useGameStore();

  const [activeTab, setActiveTab] = useState<'theory' | 'mysql' | 'postgres'>('theory');
  const [revealedHints, setRevealedHints] = useState<Record<number, boolean>>({
    0: true, // Hint 1 terbuka secara default
    1: false,
    2: false,
  });
  const [copied, setCopied] = useState(false);

  const currentLevel = LEVELS.find((l) => l.id === currentFloorId) || LEVELS[0];
  const { guidebook } = currentLevel;

  if (!isGuidebookOpen) return null;

  const handleClose = () => {
    sounds.playClick();
    setGuidebookOpen(false);
  };

  const toggleHint = (idx: number) => {
    sounds.playClick();
    setRevealedHints((prev) => ({
      ...prev,
      [idx]: !prev[idx],
    }));
  };

  const copyToEditor = (code: string) => {
    sounds.playClick();
    setActiveQuery(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex justify-end select-none animate-fade-in">
      {/* Click outside to close */}
      <div className="flex-1" onClick={handleClose} />

      {/* Drawer Container */}
      <div className="w-full max-w-lg bg-slate-950 border-l border-amber-500/30 flex flex-col h-full shadow-2xl text-slate-100 z-10 animate-slide-left">
        {/* Drawer Header */}
        <div className="p-4 bg-slate-900/90 border-b border-slate-800 flex items-center justify-between shrink-0">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 rounded-lg bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400">
              <BookOpen className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-amber-300">
                ARCANE GUIDEBOOK
              </h2>
              <p className="text-[11px] text-slate-400">
                Panduan Belajar — {currentLevel.title}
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

        {/* Navigation Tabs */}
        <div className="flex border-b border-slate-800 bg-slate-900/40 px-4 pt-2 text-xs font-semibold shrink-0">
          <button
            onClick={() => setActiveTab('theory')}
            className={`pb-2 px-3 border-b-2 transition-all cursor-pointer ${
              activeTab === 'theory'
                ? 'border-amber-400 text-amber-300'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            📘 Teori Mantra
          </button>
          <button
            onClick={() => setActiveTab('mysql')}
            className={`pb-2 px-3 border-b-2 transition-all cursor-pointer ${
              activeTab === 'mysql'
                ? 'border-cyan-400 text-cyan-300'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            🐬 Mode MySQL
          </button>
          <button
            onClick={() => setActiveTab('postgres')}
            className={`pb-2 px-3 border-b-2 transition-all cursor-pointer ${
              activeTab === 'postgres'
                ? 'border-blue-400 text-blue-300'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            🐘 Mode PostgreSQL
          </button>
        </div>

        {/* Drawer Body Content */}
        <div className="flex-1 overflow-y-auto p-4 space-y-5 text-xs sm:text-sm">
          {/* Theory Tab */}
          {activeTab === 'theory' && (
            <div className="space-y-4 animate-fade-in">
              <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-3.5 space-y-2">
                <span className="text-[11px] uppercase tracking-wider font-bold text-amber-400 font-mono">
                  ✦ Konsep Logika Database
                </span>
                <p className="text-slate-200 leading-relaxed text-xs sm:text-sm">
                  {guidebook.theory}
                </p>
              </div>

              {/* Perbedaan Faksi / Dialect Notes */}
              <div className="bg-gradient-to-r from-indigo-950/40 to-slate-900 border border-indigo-500/30 rounded-xl p-3.5 space-y-1.5">
                <span className="text-[11px] font-bold text-indigo-300 font-mono flex items-center space-x-1">
                  <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
                  <span>Catatan Perbandingan Faksi (MySQL vs Postgres)</span>
                </span>
                <p className="text-slate-300 text-xs leading-relaxed">
                  {guidebook.dialectNotes}
                </p>
              </div>
            </div>
          )}

          {/* MySQL Syntax Tab */}
          {activeTab === 'mysql' && (
            <div className="space-y-4 animate-fade-in">
              <div className="bg-slate-900/80 border border-cyan-500/30 rounded-xl p-3.5 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-cyan-300 font-mono">
                    🐬 Contoh Sintaks MySQL
                  </span>
                  <button
                    onClick={() => copyToEditor(guidebook.mysqlSyntax)}
                    className="flex items-center space-x-1 px-2 py-0.5 bg-cyan-600/20 hover:bg-cyan-600/30 text-cyan-300 rounded border border-cyan-500/40 text-[11px] transition-colors cursor-pointer"
                  >
                    {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                    <span>{copied ? 'Tersalin!' : 'Terapkan ke Editor'}</span>
                  </button>
                </div>
                <pre className="bg-slate-950 p-3 rounded-lg border border-slate-800 font-mono text-cyan-200 text-xs overflow-x-auto">
                  {guidebook.mysqlSyntax}
                </pre>
              </div>
            </div>
          )}

          {/* PostgreSQL Syntax Tab */}
          {activeTab === 'postgres' && (
            <div className="space-y-4 animate-fade-in">
              <div className="bg-slate-900/80 border border-blue-500/30 rounded-xl p-3.5 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-blue-300 font-mono">
                    🐘 Contoh Sintaks PostgreSQL
                  </span>
                  <button
                    onClick={() => copyToEditor(guidebook.postgresSyntax)}
                    className="flex items-center space-x-1 px-2 py-0.5 bg-blue-600/20 hover:bg-blue-600/30 text-blue-300 rounded border border-blue-500/40 text-[11px] transition-colors cursor-pointer"
                  >
                    {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                    <span>{copied ? 'Tersalin!' : 'Terapkan ke Editor'}</span>
                  </button>
                </div>
                <pre className="bg-slate-950 p-3 rounded-lg border border-slate-800 font-mono text-blue-200 text-xs overflow-x-auto">
                  {guidebook.postgresSyntax}
                </pre>
              </div>
            </div>
          )}

          {/* Tiered Hints Section */}
          <div className="space-y-2.5 pt-2 border-t border-slate-800">
            <h3 className="text-xs font-bold text-amber-400 uppercase tracking-wider font-mono flex items-center space-x-1.5">
              <Lightbulb className="w-4 h-4 text-amber-400" />
              <span>Petunjuk Bertingkat (Tiered Hints)</span>
            </h3>

            {guidebook.hints.map((hint, idx) => {
              const isRevealed = !!revealedHints[idx];
              const hintTitles = [
                'Tingkat 1: Petunjuk Logika Awal',
                'Tingkat 2: Kerangka Pola Mantra',
                'Tingkat 3: Bocoran Kunci Jawaban Lengkap',
              ];

              return (
                <div
                  key={idx}
                  className="bg-slate-900/60 border border-slate-800 rounded-lg overflow-hidden"
                >
                  <button
                    onClick={() => toggleHint(idx)}
                    className="w-full px-3 py-2 flex items-center justify-between text-left hover:bg-slate-800/60 transition-colors"
                  >
                    <span className="text-xs font-semibold text-slate-300">
                      {hintTitles[idx]}
                    </span>
                    {isRevealed ? (
                      <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                    ) : (
                      <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                    )}
                  </button>

                  {isRevealed && (
                    <div className="p-3 bg-slate-950/70 border-t border-slate-800 text-xs text-slate-300 space-y-2">
                      <p className="font-mono text-amber-200/90 leading-relaxed">
                        {hint}
                      </p>
                      {idx === 2 && (
                        <button
                          onClick={() => copyToEditor(currentLevel.solutionQuery)}
                          className="px-2.5 py-1 bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 rounded text-[11px] font-semibold flex items-center space-x-1.5 transition-colors cursor-pointer"
                        >
                          <Copy className="w-3 h-3" />
                          <span>Salin Solusi Langsung ke Editor</span>
                        </button>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer */}
        <div className="p-3 bg-slate-900/90 border-t border-slate-800 text-center text-[11px] text-slate-400 shrink-0">
          <span>Tutup panduan untuk kembali merapalkan mantra</span>
        </div>
      </div>
    </div>
  );
};
