'use client';

import React, { useState, useRef } from 'react';
import { useGameStore } from '@/store/useGameStore';
import { LEVELS } from '@/data/levels';
import { sqlEngine } from '@/lib/sqlEngine';
import { sounds } from '@/lib/soundEffects';
import { formatKeywordOnBoundary, formatAllSqlKeywords } from '@/lib/sqlFormatter';
import { Play, RotateCcw, BookOpen, Terminal, Wand2 } from 'lucide-react';

export const SpellbookEditor: React.FC = () => {
  const {
    currentFloorId,
    dialect,
    activeQuery,
    setActiveQuery,
    setLastResult,
    setQuestStatus,
    addBattleLog,
    damageMonster,
    completeCurrentFloor,
    setGuidebookOpen,
  } = useGameStore();

  const [isExecuting, setIsExecuting] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const currentLevel = LEVELS.find((l) => l.id === currentFloorId) || LEVELS[0];

  const handleCastSpell = async () => {
    if (!activeQuery.trim() || isExecuting) return;

    setIsExecuting(true);
    sounds.playSpellCast();

    try {
      // Pastikan tabel level ini sudah terpasang
      await sqlEngine.loadLevelTables(currentLevel.tables);

      // Eksekusi query
      const result = sqlEngine.execute(activeQuery, dialect);
      setLastResult(result);

      if (result.success) {
        // Validasi hasil terhadap quest
        const validation = currentLevel.validateResult(result.rows, activeQuery);

        if (validation.success) {
          sounds.playVictory();
          setQuestStatus('success');
          completeCurrentFloor();
          addBattleLog(`✅ ${validation.message}`);
        } else {
          sounds.playError();
          setQuestStatus('failed');
          addBattleLog(`⚠️ ${validation.message}`);
        }
      } else {
        sounds.playError();
        setQuestStatus('failed');
        addBattleLog(`❌ ${result.error || 'Mantra gagal dirapalkan!'}`);
      }
    } catch (err: any) {
      sounds.playError();
      setQuestStatus('failed');
      addBattleLog(`❌ Error: ${err?.message || err}`);
    } finally {
      setIsExecuting(false);
    }
  };

  /**
   * Menangani perubahan teks dengan deteksi pembatas kata (spasi/enter/titik-koma/kurung)
   * untuk otomatis mengubah kata kunci SQL menjadi UPPERCASE.
   */
  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const target = e.target;
    const val = target.value;
    const cursor = target.selectionStart;

    const { newValue, newCursor, changed } = formatKeywordOnBoundary(val, cursor);

    if (changed) {
      setActiveQuery(newValue);
      // Pulihkan posisi kursor dengan mulus
      requestAnimationFrame(() => {
        if (textareaRef.current) {
          textareaRef.current.selectionStart = newCursor;
          textareaRef.current.selectionEnd = newCursor;
        }
      });
    } else {
      setActiveQuery(val);
    }
  };

  /**
   * Format seluruh teks query agar semua kata kunci SQL menjadi UPPERCASE rapi
   */
  const handleFormatAll = () => {
    sounds.playClick();
    const formatted = formatAllSqlKeywords(activeQuery);
    setActiveQuery(formatted);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    // Shortcut Ctrl+Enter atau Cmd+Enter untuk Cast Spell
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      handleCastSpell();
    }
    // Dukungan tombol Tab di dalam textarea
    if (e.key === 'Tab') {
      e.preventDefault();
      const target = e.currentTarget;
      const start = target.selectionStart;
      const end = target.selectionEnd;
      const val = target.value;
      setActiveQuery(val.substring(0, start) + '  ' + val.substring(end));
      setTimeout(() => {
        target.selectionStart = target.selectionEnd = start + 2;
      }, 0);
    }
  };

  const handleReset = () => {
    sounds.playClick();
    setActiveQuery(currentLevel.starterQuery);
  };

  const linesCount = Math.max(activeQuery.split('\n').length, 4);

  return (
    <div className="h-full bg-slate-950/90 border border-slate-800/80 rounded-xl flex flex-col overflow-hidden text-slate-100 shadow-xl">
      {/* Editor Header / Command Deck */}
      <div className="h-10 bg-slate-900/90 border-b border-slate-800 px-3 flex items-center justify-between shrink-0 select-none">
        <div className="flex items-center space-x-2">
          <Terminal className="w-4 h-4 text-amber-400" />
          <span className="text-xs font-bold text-slate-200 tracking-wide">
            KONSOL SPELLBOOK
          </span>
          <span className="text-[10px] bg-slate-800 text-slate-400 border border-slate-700 px-1.5 py-0.5 rounded uppercase font-mono">
            Mode {dialect}
          </span>
        </div>

        <div className="flex items-center space-x-1.5 text-xs">
          {/* Tombol Format SQL */}
          <button
            onClick={handleFormatAll}
            className="flex items-center space-x-1 px-2 py-0.5 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-amber-300 rounded border border-slate-700 transition-colors"
            title="Rapikan seluruh kata kunci SQL menjadi huruf kapital (UPPERCASE)"
          >
            <Wand2 className="w-3 h-3 text-amber-400" />
            <span className="text-[10px] hidden sm:inline">Format SQL</span>
          </button>

          <button
            onClick={handleReset}
            className="p-1 hover:bg-slate-800 text-slate-400 hover:text-slate-200 rounded transition-colors"
            title="Reset mantra ke awal"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={() => {
              sounds.playClick();
              setGuidebookOpen(true);
            }}
            className="flex items-center space-x-1 text-amber-400/90 hover:text-amber-300 px-2 py-0.5 bg-amber-500/10 hover:bg-amber-500/20 rounded border border-amber-500/30 transition-colors"
          >
            <BookOpen className="w-3 h-3" />
            <span className="text-[11px]">Buka Panduan</span>
          </button>
        </div>
      </div>

      {/* Editor Area with Line Numbers */}
      <div className="flex-1 flex overflow-hidden font-mono text-xs sm:text-sm bg-slate-950">
        {/* Line Numbers */}
        <div className="w-9 bg-slate-900/50 border-r border-slate-800/60 py-3 text-right pr-2 text-slate-600 select-none shrink-0 leading-relaxed font-mono">
          {Array.from({ length: linesCount }, (_, i) => (
            <div key={i}>{i + 1}</div>
          ))}
        </div>

        {/* Textarea with Auto-Uppercase */}
        <textarea
          ref={textareaRef}
          value={activeQuery}
          onChange={handleTextChange}
          onKeyDown={handleKeyDown}
          placeholder="-- Ketik mantra SQL di sini..."
          spellCheck={false}
          className="flex-1 bg-transparent text-amber-100/90 p-3 outline-none resize-none leading-relaxed font-mono caret-amber-400 placeholder:text-slate-600 selection:bg-amber-500/30"
        />
      </div>

      {/* Editor Action Footer */}
      <div className="h-11 bg-slate-900/80 border-t border-slate-800/80 px-3 flex items-center justify-between shrink-0 select-none">
        <span className="text-[11px] text-slate-400 hidden sm:inline font-mono">
          Tekan <kbd className="bg-slate-800 border border-slate-700 px-1 py-0.5 rounded text-[10px] text-slate-300">Ctrl</kbd> + <kbd className="bg-slate-800 border border-slate-700 px-1 py-0.5 rounded text-[10px] text-slate-300">Enter</kbd> untuk merapalkan
        </span>

        <button
          onClick={handleCastSpell}
          disabled={isExecuting}
          className="w-full sm:w-auto px-4 py-1.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold rounded-lg text-xs flex items-center justify-center space-x-1.5 shadow-md shadow-amber-500/20 active:scale-95 transition-all cursor-pointer disabled:opacity-50"
        >
          <Play className="w-3.5 h-3.5 fill-current" />
          <span>⚡ Rapalkan Mantra</span>
        </button>
      </div>
    </div>
  );
};
