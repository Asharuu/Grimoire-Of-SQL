'use client';

import React, { useState } from 'react';
import { useGameStore } from '@/store/useGameStore';
import { LEVELS } from '@/data/levels';
import { sounds } from '@/lib/soundEffects';
import { Database, Table, ChevronRight, ChevronDown, Key } from 'lucide-react';

export const SchemaInspector: React.FC = () => {
  const { currentFloorId, activeQuery, setActiveQuery } = useGameStore();
  const currentLevel = LEVELS.find((l) => l.id === currentFloorId) || LEVELS[0];
  const [expandedTables, setExpandedTables] = useState<Record<string, boolean>>({
    [currentLevel.tables[0]?.name || '']: true,
  });

  const toggleTable = (tableName: string) => {
    sounds.playClick();
    setExpandedTables((prev) => ({
      ...prev,
      [tableName]: !prev[tableName],
    }));
  };

  const insertColumn = (colName: string) => {
    sounds.playClick();
    // Sisipkan nama kolom di posisi kueri saat ini atau tambahkan
    setActiveQuery(`${activeQuery.trim()} ${colName}`);
  };

  return (
    <div className="h-full bg-slate-950/80 border border-slate-800/80 rounded-xl p-3 flex flex-col text-slate-200 select-none overflow-hidden">
      <div className="flex items-center justify-between pb-2 border-b border-slate-800/80 mb-2 shrink-0">
        <div className="flex items-center space-x-2">
          <Database className="w-4 h-4 text-cyan-400" />
          <span className="text-xs font-bold text-slate-100 uppercase tracking-wider">
            Skema Arsip Dungeon
          </span>
        </div>
        <span className="text-[10px] text-slate-400 bg-slate-900 border border-slate-700/60 px-1.5 py-0.5 rounded">
          {currentLevel.tables.length} Tabel
        </span>
      </div>

      <div className="flex-1 overflow-y-auto space-y-2 pr-1 text-xs">
        {currentLevel.tables.map((table) => {
          const isExpanded = !!expandedTables[table.name];
          return (
            <div
              key={table.name}
              className="bg-slate-900/60 border border-slate-800 rounded-lg overflow-hidden"
            >
              {/* Table Header */}
              <button
                onClick={() => toggleTable(table.name)}
                className="w-full flex items-center justify-between px-2.5 py-1.5 hover:bg-slate-800/80 text-left transition-colors"
              >
                <div className="flex items-center space-x-1.5 font-mono text-cyan-300 font-semibold truncate">
                  <Table className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                  <span className="truncate">{table.name}</span>
                </div>
                {isExpanded ? (
                  <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                ) : (
                  <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                )}
              </button>

              {/* Columns List */}
              {isExpanded && (
                <div className="px-2.5 py-2 border-t border-slate-800/60 bg-slate-950/40 space-y-1">
                  <div className="text-[10px] text-slate-400 uppercase font-mono pb-1 flex justify-between border-b border-slate-800/40">
                    <span>Nama Kolom</span>
                    <span>Tipe Data</span>
                  </div>
                  {table.columns.map((col) => (
                    <div
                      key={col.name}
                      onClick={() => insertColumn(col.name)}
                      className="group flex items-center justify-between py-1 px-1 rounded hover:bg-slate-800/60 cursor-pointer font-mono text-[11px] transition-colors"
                      title="Klik untuk menyisipkan nama kolom ke editor"
                    >
                      <div className="flex items-center space-x-1 text-slate-300 group-hover:text-amber-300 truncate">
                        {col.name === 'id' && (
                          <Key className="w-3 h-3 text-amber-400 shrink-0" />
                        )}
                        <span className="truncate">{col.name}</span>
                      </div>
                      <span className="text-[10px] text-slate-500 group-hover:text-slate-400 shrink-0">
                        {col.type}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="pt-2 border-t border-slate-800/60 text-[10px] text-slate-400 flex items-center justify-center shrink-0">
        <span>💡 Klik nama kolom untuk menyalin ke mantra</span>
      </div>
    </div>
  );
};
