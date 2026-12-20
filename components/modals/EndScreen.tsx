'use client';

import Link from 'next/link';
import { MAX_HINTS } from '@/game/data';
import { useGameStore } from '@/game/store';

function formatTime(ms: number) {
  const totalSeconds = Math.floor(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${String(seconds).padStart(2, '0')}`;
}

export default function EndScreen() {
  const status = useGameStore((store) => store.game.status);
  const timeLeftAtEnd = useGameStore((store) => store.game.timeLeftAtEnd);
  const hintsUsed = useGameStore((store) => store.game.hintsUsed);
  const restart = useGameStore((store) => store.restart);

  if (status !== 'won' && status !== 'lost') return null;

  const won = status === 'won';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="end-title"
      className="fixed inset-0 z-50 flex justify-center overflow-y-auto bg-black/85 p-6"
    >
      <div className="my-auto w-full max-w-sm space-y-6 text-center">
        <div className="space-y-2">
          <p className={`text-sm uppercase tracking-[0.3em] ${won ? 'text-emerald-400' : 'text-red-400'}`}>
            {won ? 'Escaped' : 'Locked down'}
          </p>
          <h2 id="end-title" className="text-4xl font-bold">
            {won ? 'You made it out!' : 'Time is up'}
          </h2>
          <p className="text-neutral-400">
            {won
              ? 'The door hisses open and cool night air rushes in.'
              : 'The facility sealed itself. Maybe next time.'}
          </p>
        </div>

        {won && (
          <dl className="grid grid-cols-2 gap-3">
            <div className="rounded-lg border border-neutral-800 p-3">
              <dt className="text-xs text-neutral-400">Time left</dt>
              <dd className="font-mono text-2xl">{formatTime(timeLeftAtEnd ?? 0)}</dd>
            </div>
            <div className="rounded-lg border border-neutral-800 p-3">
              <dt className="text-xs text-neutral-400">Hints used</dt>
              <dd className="font-mono text-2xl">
                {hintsUsed}/{MAX_HINTS}
              </dd>
            </div>
          </dl>
        )}

        <div className="flex flex-col gap-3">
          <button
            type="button"
            onClick={restart}
            autoFocus
            className="min-h-11 rounded-lg bg-amber-400 px-6 py-3 font-semibold text-neutral-950 hover:bg-amber-300"
          >
            Play again
          </button>
          <Link
            href="/"
            className="flex min-h-11 items-center justify-center rounded-lg border border-neutral-700 px-6 py-3 font-semibold hover:border-neutral-500"
          >
            Main menu
          </Link>
        </div>
      </div>
    </div>
  );
}
