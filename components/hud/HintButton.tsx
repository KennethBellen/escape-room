'use client';

import { MAX_HINTS } from '@/game/data';
import { useGameStore } from '@/game/store';

export default function HintButton() {
  const hintsUsed = useGameStore((store) => store.game.hintsUsed);
  const status = useGameStore((store) => store.game.status);
  const hint = useGameStore((store) => store.hint);

  const hintsLeft = MAX_HINTS - hintsUsed;

  return (
    <button
      type="button"
      onClick={hint}
      disabled={hintsLeft === 0 || status !== 'playing'}
      aria-label={`Get a hint, ${hintsLeft} left`}
      className="min-h-11 rounded-lg border border-neutral-700 px-3 text-sm hover:border-neutral-500 disabled:opacity-40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300"
    >
      Hint ({hintsLeft})
    </button>
  );
}