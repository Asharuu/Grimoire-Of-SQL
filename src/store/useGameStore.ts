import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { QueryExecutionResult } from '@/lib/sqlEngine';
import { LEVELS } from '@/data/levels';

export type LayoutMode = 'vertical' | 'horizontal';
export type Dialect = 'mysql' | 'postgres';

interface GameState {
  currentFloorId: number;
  dialect: Dialect;
  layoutMode: LayoutMode;
  completedFloors: number[];
  floorStars: Record<number, number>;
  playerHp: number;
  playerMana: number;
  isGuidebookOpen: boolean;
  isLevelSelectOpen: boolean;
  isMuted: boolean;
  activeQuery: string;
  battleLog: string[];
  lastResult: QueryExecutionResult | null;
  questStatus: 'idle' | 'success' | 'failed';
  currentMonsterHp: number;

  // Actions
  setDialect: (dialect: Dialect) => void;
  setLayoutMode: (mode: LayoutMode) => void;
  setCurrentFloor: (floorId: number) => void;
  setActiveQuery: (query: string) => void;
  setGuidebookOpen: (open: boolean) => void;
  setLevelSelectOpen: (open: boolean) => void;
  toggleMute: () => void;
  addBattleLog: (msg: string) => void;
  setLastResult: (result: QueryExecutionResult | null) => void;
  setQuestStatus: (status: 'idle' | 'success' | 'failed') => void;
  damageMonster: (dmg: number) => void;
  completeCurrentFloor: () => void;
  nextFloor: () => void;
}

export const useGameStore = create<GameState>()(
  persist(
    (set, get) => ({
      currentFloorId: 1,
      dialect: 'mysql',
      layoutMode: 'vertical', // Default 2/3 Atas Game, 1/3 Bawah Script
      completedFloors: [],
      floorStars: {},
      playerHp: 100,
      playerMana: 100,
      isGuidebookOpen: false,
      isLevelSelectOpen: false,
      isMuted: false,
      activeQuery: LEVELS[0].starterQuery,
      battleLog: ['Selamat datang di Grimoire of SQL! Buka buku panduan jika butuh bimbingan.'],
      lastResult: null,
      questStatus: 'idle',
      currentMonsterHp: LEVELS[0].monsterHp,

      setDialect: (dialect) => set({ dialect }),
      setLayoutMode: (layoutMode) => set({ layoutMode }),
      
      setCurrentFloor: (floorId) => {
        const lvl = LEVELS.find((l) => l.id === floorId) || LEVELS[0];
        set({
          currentFloorId: floorId,
          activeQuery: lvl.starterQuery,
          currentMonsterHp: lvl.monsterHp,
          lastResult: null,
          questStatus: 'idle',
          battleLog: [`Memasuki ${lvl.title}...`, lvl.dialogue],
        });
      },

      setActiveQuery: (activeQuery) => set({ activeQuery }),
      setGuidebookOpen: (isGuidebookOpen) => set({ isGuidebookOpen }),
      setLevelSelectOpen: (isLevelSelectOpen) => set({ isLevelSelectOpen }),
      toggleMute: () => set((state) => ({ isMuted: !state.isMuted })),

      addBattleLog: (msg) =>
        set((state) => ({
          battleLog: [msg, ...state.battleLog].slice(0, 8),
        })),

      setLastResult: (lastResult) => set({ lastResult }),
      setQuestStatus: (questStatus) => set({ questStatus }),

      damageMonster: (dmg) =>
        set((state) => ({
          currentMonsterHp: Math.max(0, state.currentMonsterHp - dmg),
        })),

      completeCurrentFloor: () => {
        const { currentFloorId, completedFloors, floorStars } = get();
        const updatedCompleted = Array.from(new Set([...completedFloors, currentFloorId]));
        set({
          completedFloors: updatedCompleted,
          floorStars: { ...floorStars, [currentFloorId]: 3 },
          questStatus: 'success',
          currentMonsterHp: 0,
        });
      },

      nextFloor: () => {
        const { currentFloorId } = get();
        const nextId = currentFloorId + 1;
        const nextLvl = LEVELS.find((l) => l.id === nextId);
        if (nextLvl) {
          get().setCurrentFloor(nextId);
        }
      },
    }),
    {
      name: 'grimoire-of-sql-savegame',
      partialize: (state) => ({
        completedFloors: state.completedFloors,
        floorStars: state.floorStars,
        dialect: state.dialect,
        layoutMode: state.layoutMode,
        isMuted: state.isMuted,
      }),
    }
  )
);
