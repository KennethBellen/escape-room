import { useSyncExternalStore } from 'react';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { SAVE_KEY } from './data';
import {
  applyItem,
  inspectHotspot,
  checkTimeout,
  createInitialState,
  getHint,
  isValidSave,
  pauseGame,
  recordEnd,
  resumeGame,
  searchHotspot,
  selectItem,
  startGame,
  submitAnswer,
} from './logic';
import type { ActionResult, FeedbackTone, GameState, HotspotId, ItemId, PuzzleId } from './types';

export interface Feedback {
  id: number;
  message: string;
  tone: FeedbackTone;
}

interface GameStore {
  game: GameState;
  feedback: Feedback | null;
  start: () => void;
  search: (hotspotId: HotspotId) => void;
  inspect: (hotspotId: HotspotId) => void;
  submit: (puzzleId: PuzzleId, answer: string) => boolean;
  apply: (itemId: ItemId, hotspotId: HotspotId) => boolean;
  select: (itemId: ItemId | null) => void;
  hint: () => ActionResult;
  tick: () => void;
  pause: () => void;
  resume: () => void;
  restart: () => void;
  clearFeedback: () => void;
}

let feedbackId = 0;

function toFeedback(result: ActionResult): Feedback | null {
  if (!result.message) return null;
  feedbackId += 1;
  return { id: feedbackId, message: result.message, tone: result.tone };
}

export const useGameStore = create<GameStore>()(
  persist(
    (set, get) => {
      const run = (result: ActionResult): boolean => {
        set({ game: recordEnd(result.state, Date.now()), feedback: toFeedback(result) });
        return result.tone === 'success';
      };

      return {
        game: createInitialState(),
        feedback: null,

        start: () => set({ game: startGame(Date.now()), feedback: null }),

        search: (hotspotId) => {
          run(searchHotspot(get().game, hotspotId));
        },

        inspect: (hotspotId) => {
          run(inspectHotspot(get().game, hotspotId));
        },

        submit: (puzzleId, answer) => run(submitAnswer(get().game, puzzleId, answer)),

        apply: (itemId, hotspotId) => run(applyItem(get().game, itemId, hotspotId)),

        select: (itemId) => set({ game: selectItem(get().game, itemId) }),

        hint: () => {
          const result = getHint(get().game);
          set({ game: result.state });
          return result;
        },

        tick: () => {
          const result = checkTimeout(get().game, Date.now());
          if (result.state !== get().game) run(result);
        },

        pause: () => {
          const next = pauseGame(get().game, Date.now());
          if (next !== get().game) set({ game: next });
        },

        resume: () => {
          const next = resumeGame(get().game, Date.now());
          if (next !== get().game) set({ game: next });
        },

        restart: () => set({ game: startGame(Date.now()), feedback: null }),

        clearFeedback: () => set({ feedback: null }),
      };
    },
    {
      name: SAVE_KEY,
      storage: createJSONStorage(() => localStorage),
      partialize: (store) => ({ game: store.game }),
      merge: (persisted, current) => {
        const saved = (persisted as { game?: unknown } | undefined)?.game;
        return isValidSave(saved) ? { ...current, game: saved } : current;
      },
    },
  ),
);

export function useHasHydrated(): boolean {
  return useSyncExternalStore(
    (onChange) => useGameStore.persist.onFinishHydration(onChange),
    () => useGameStore.persist.hasHydrated(),
    () => false,
  );
}
