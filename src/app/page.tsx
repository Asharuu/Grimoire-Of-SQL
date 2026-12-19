'use client';

import React, { useEffect, useState } from 'react';
import { Header } from '@/components/Header';
import { DungeonCanvas } from '@/components/DungeonCanvas';
import { SchemaInspector } from '@/components/SchemaInspector';
import { SpellbookEditor } from '@/components/SpellbookEditor';
import { ResultMirror } from '@/components/ResultMirror';
import { ArcaneGuidebook } from '@/components/ArcaneGuidebook';
import { LevelSelectModal } from '@/components/LevelSelectModal';
import { useGameStore } from '@/store/useGameStore';
import { LEVELS } from '@/data/levels';
import { sqlEngine } from '@/lib/sqlEngine';

export default function Home() {
  const { currentFloorId, layoutMode } = useGameStore();
  const [mounted, setMounted] = useState(false);
  const [isLoadingLevel, setIsLoadingLevel] = useState(true);

  const currentLevel = LEVELS.find((l) => l.id === currentFloorId) || LEVELS[0];

  useEffect(() => {
    setMounted(true);
  }, []);

  // Inisialisasi tabel SQL setiap kali lantai berganti
  useEffect(() => {
    if (!mounted) return;

    let isMounted = true;
    setIsLoadingLevel(true);

    sqlEngine
      .loadLevelTables(currentLevel.tables)
      .then(() => {
        if (isMounted) setIsLoadingLevel(false);
      })
      .catch((err) => {
        console.error('Gagal memuat level tables:', err);
        if (isMounted) setIsLoadingLevel(false);
      });

    return () => {
      isMounted = false;
    };
  }, [currentFloorId, mounted, currentLevel]);

  if (!mounted) {
    return (
      <main suppressHydrationWarning className="h-screen w-screen bg-slate-950 flex flex-col items-center justify-center text-amber-400">
        <div className="w-10 h-10 border-2 border-amber-400 border-t-transparent rounded-full animate-spin mb-3" />
        <p className="font-mono text-xs tracking-widest uppercase">Membuka Grimoire of SQL...</p>
      </main>
    );
  }

  return (
    <main suppressHydrationWarning className="h-screen w-screen bg-slate-950 text-slate-100 flex flex-col overflow-hidden">
      {/* Top Header */}
      <Header />

      {/* Main Workspace based on Layout Mode */}
      {layoutMode === 'vertical' ? (
        /* ================= LAYOUT 1: VERTIKAL (2/3 ATAS GAME, 1/3 BAWAH SCRIPT) ================= */
        <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
          {/* Top: 2/3 Screen (~62% height) for Game Canvas */}
          <section className="h-[60%] sm:h-[63%] min-h-0 p-2 sm:p-3 pb-1">
            <DungeonCanvas />
          </section>

          {/* Bottom: 1/3 Screen (~37% height) for Script Terminal Grid */}
          <section className="h-[40%] sm:h-[37%] min-h-0 p-2 sm:p-3 pt-1 grid grid-cols-1 md:grid-cols-12 gap-2 sm:gap-3">
            {/* Col 1: Schema Inspector (25% width) */}
            <div className="hidden md:block md:col-span-3 h-full min-h-0">
              <SchemaInspector />
            </div>

            {/* Col 2: Spellbook Editor (45% width) */}
            <div className="md:col-span-5 h-full min-h-0">
              <SpellbookEditor />
            </div>

            {/* Col 3: Result Mirror (30% width) */}
            <div className="md:col-span-4 h-full min-h-0">
              <ResultMirror />
            </div>
          </section>
        </div>
      ) : (
        /* ================= LAYOUT 2: HORIZONTAL (KIRI GAME, KANAN SCRIPT) ================= */
        <div className="flex-1 flex flex-col lg:flex-row min-h-0 overflow-hidden p-2 sm:p-3 gap-2 sm:gap-3">
          {/* Sisi Kiri: Layar Game Canvas (~55% width) */}
          <section className="lg:w-[55%] h-full min-h-0">
            <DungeonCanvas />
          </section>

          {/* Sisi Kanan: Panel Script & Data (~45% width) */}
          <section className="lg:w-[45%] h-full min-h-0 flex flex-col gap-2 sm:gap-3">
            {/* Atas: Spellbook Editor */}
            <div className="h-[55%] min-h-0">
              <SpellbookEditor />
            </div>

            {/* Bawah: Split Schema & Result */}
            <div className="h-[45%] min-h-0 grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3">
              <div className="h-full min-h-0">
                <SchemaInspector />
              </div>
              <div className="h-full min-h-0">
                <ResultMirror />
              </div>
            </div>
          </section>
        </div>
      )}

      {/* Modals & Slide-over Panels */}
      <ArcaneGuidebook />
      <LevelSelectModal />
    </main>
  );
}
