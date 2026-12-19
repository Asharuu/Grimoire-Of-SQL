'use client';

import React from 'react';
import { useGameStore } from '@/store/useGameStore';
import { Table, CheckCircle2, AlertTriangle, Clock, Layers } from 'lucide-react';

export const ResultMirror: React.FC = () => {
  const { lastResult, questStatus } = useGameStore();

  return (
    <div className="h-full bg-slate-950/80 border border-slate-800/80 rounded-xl p-3 flex flex-col text-slate-200 select-none overflow-hidden">
      {/* Header Result Mirror */}
      <div className="flex items-center justify-between pb-2 border-b border-slate-800/80 mb-2 shrink-0">
        <div className="flex items-center space-x-2">
          <Table className="w-4 h-4 text-emerald-400" />
          <span className="text-xs font-bold text-slate-100 uppercase tracking-wider">
            Cermin Hasil Mantra
          </span>
        </div>

        {lastResult && (
          <div className="flex items-center space-x-2 text-[10px] font-mono text-slate-400">
            <span className="flex items-center space-x-1 bg-slate-900 border border-slate-700/60 px-1.5 py-0.5 rounded">
              <Clock className="w-3 h-3 text-cyan-400" />
              <span>{lastResult.executionTimeMs} ms</span>
            </span>
            <span className="flex items-center space-x-1 bg-slate-900 border border-slate-700/60 px-1.5 py-0.5 rounded">
              <Layers className="w-3 h-3 text-emerald-400" />
              <span>{lastResult.rows?.length || 0} baris</span>
            </span>
          </div>
        )}
      </div>

      {/* Result Content */}
      <div className="flex-1 overflow-auto">
        {!lastResult ? (
          <div className="h-full flex flex-col items-center justify-center text-center p-4 text-slate-500 text-xs">
            <Table className="w-8 h-8 text-slate-700 mb-2" />
            <p>Mantra belum dirapalkan.</p>
            <p className="text-[11px] text-slate-600 mt-0.5">
              Tekan <kbd className="bg-slate-900 px-1 py-0.5 rounded border border-slate-800">Ctrl+Enter</kbd> untuk melihat pantulan data.
            </p>
          </div>
        ) : !lastResult.success ? (
          /* Error State */
          <div className="bg-red-950/40 border border-red-500/40 rounded-lg p-3 text-red-200 text-xs space-y-1 animate-fade-in">
            <div className="flex items-center space-x-1.5 font-bold text-red-400">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>Mantra Gagal Dirapalkan!</span>
            </div>
            <p className="font-mono text-[11px] text-red-300/90 leading-relaxed pt-1">
              {lastResult.error}
            </p>
          </div>
        ) : lastResult.rows.length === 0 ? (
          /* Empty rows */
          <div className="h-full flex flex-col items-center justify-center text-center p-4 text-amber-500/70 text-xs">
            <AlertTriangle className="w-6 h-6 text-amber-500/50 mb-1.5" />
            <p className="font-semibold text-amber-300">Hasil Kosong (0 Baris)</p>
            <p className="text-[11px] text-slate-400 mt-1 max-w-xs">
              Mantra valid dieksekusi, namun tidak ada baris data yang cocok dengan syarat kondisimu.
            </p>
          </div>
        ) : (
          /* Table View */
          <div className="rounded-lg border border-slate-800 overflow-hidden font-mono text-xs">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-900 border-b border-slate-800 text-slate-400 text-[11px] uppercase">
                  {lastResult.columns.map((col) => (
                    <th key={col} className="py-1.5 px-3 font-semibold tracking-wider">
                      {col}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {lastResult.rows.map((row, idx) => (
                  <tr
                    key={idx}
                    className="hover:bg-slate-800/40 transition-colors odd:bg-slate-950 even:bg-slate-900/30 text-slate-200"
                  >
                    {lastResult.columns.map((col) => (
                      <td key={col} className="py-1.5 px-3 text-[11px] truncate max-w-[150px]">
                        {row[col] === null ? (
                          <span className="text-slate-600 italic">NULL</span>
                        ) : typeof row[col] === 'boolean' ? (
                          row[col] ? 'TRUE' : 'FALSE'
                        ) : (
                          String(row[col])
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Notices banner if dialect translation happened */}
      {lastResult?.notices && lastResult.notices.length > 0 && (
        <div className="mt-2 pt-1 border-t border-slate-800/60 text-[10px] text-cyan-400/80 font-mono truncate">
          ✨ {lastResult.notices[0]}
        </div>
      )}
    </div>
  );
};
