'use client';

import { useState } from 'react';
import { MAX_HINTS, PUZZLES } from '@/game/data';
import { useGameStore } from '@/game/store';
import { useEscapeKey } from '@/hooks/useEscapeKey';

interface HintPanelProps {
  onClose: () => void;
}

export default function HintPanel({ onClose }: HintPanelProps) {
  useEscapeKey(onClose);
  const hintLog = useGameStore((store) => store.game.hintLog);
  const hintsUsed = useGameStore((store) => store.game.hintsUsed);
  const hint = useGameStore((store) => store.hint);
  const [notice, setNotice] = useState('');

  const hintsLeft = MAX_HINTS - hintsUsed;

  function handleReveal() {
    const result = hint();
    setNotice(result.tone === 'success' ? '' : result.message);
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="hint-title"
      className="fixed inset-0 z-30 flex justify-center overflow-y-auto bg-black/70 p-4"
    >
      <div className="w-full max-w-sm space-y-4 rounded-xl border border-neutral-800 bg-neutral-900 p-5 mt-auto sm:my-auto">
        <div className="flex items-baseline justify-between">
          <h2 id="hint-title" className="text-lg font-semibold">
            Hints
          </h2>
          <p className="text-sm text-neutral-400">{hintsLeft} left</p>
        </div>

        {hintLog.length === 0 ? (
          <p className="text-center text-sm text-neutral-400">
            No hints yet. Reveal one if you are stuck. Each hint helps with the step you are on now.
          </p>
        ) : (
          <ol className="max-h-64 space-y-2 overflow-y-auto">
            {hintLog.map((puzzleId, index) => (
              <li key={puzzleId} className="rounded-lg border border-amber-400/30 bg-amber-400/5 p-3 text-center text-sm">
                <span className="mb-1 block text-xs font-semibold text-amber-300">Hint {index + 1}</span>
                {PUZZLES[puzzleId].hint}
              </li>
            ))}
          </ol>
        )}

        <p aria-live="polite" className="min-h-5 text-center text-sm text-balance text-neutral-400">
          {notice}
        </p>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={onClose}
            className="min-h-11 flex-1 rounded-lg border border-neutral-700"
          >
            Close
          </button>
          <button
            type="button"
            onClick={handleReveal}
            disabled={hintsLeft === 0}
            className="min-h-11 flex-1 rounded-lg bg-amber-400 font-semibold text-neutral-950 disabled:opacity-40"
          >
            Reveal a hint
          </button>
        </div>
      </div>
    </div>
  );
}
