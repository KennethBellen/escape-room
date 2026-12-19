'use client';

import { useState } from 'react';
import HintPanel from '@/components/modals/HintPanel';
import { MAX_HINTS } from '@/game/data';
import { useGameStore } from '@/game/store';

export default function HintButton() {
  const hintsUsed = useGameStore((store) => store.game.hintsUsed);
  const status = useGameStore((store) => store.game.status);
  const [open, setOpen] = useState(false);

  const hintsLeft = MAX_HINTS - hintsUsed;
  const playing = status === 'playing';

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        disabled={!playing}
        aria-label={`Hints, ${hintsLeft} left`}
        title={`Hints (${hintsLeft} left)`}
        className={`relative flex size-11 items-center justify-center rounded-full border border-neutral-700 transition hover:border-amber-300/60 hover:bg-amber-300/10 disabled:opacity-40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 ${
          hintsLeft > 0 ? 'text-amber-300' : 'text-neutral-500'
        }`}
      >
        <svg
          viewBox="0 0 24 24"
          className="size-6"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M9 18h6" />
          <path d="M10 21h4" />
          <path d="M12 3a6 6 0 0 0-3.6 10.8c.6.5 1 1.2 1 2V16h5.2v-.2c0-.8.4-1.5 1-2A6 6 0 0 0 12 3Z" />
        </svg>
        <span
          aria-hidden="true"
          className={`absolute -top-1 -right-1 flex size-5 items-center justify-center rounded-full text-[11px] font-bold ${
            hintsLeft > 0 ? 'bg-amber-400 text-neutral-950' : 'bg-neutral-700 text-neutral-400'
          }`}
        >
          {hintsLeft}
        </span>
      </button>

      {open && playing && <HintPanel onClose={() => setOpen(false)} />}
    </>
  );
}
