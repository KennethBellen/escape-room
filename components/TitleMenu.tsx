'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useGameStore, useHasHydrated } from '@/game/store';

const PRIMARY =
  'min-h-11 rounded-lg bg-amber-400 px-6 py-3 font-semibold text-neutral-950 hover:bg-amber-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300';
const SECONDARY =
  'flex min-h-11 items-center justify-center rounded-lg border border-neutral-700 px-6 py-3 font-semibold hover:border-neutral-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300';

export default function TitleMenu() {
  const router = useRouter();
  const hydrated = useHasHydrated();
  const status = useGameStore((store) => store.game.status);
  const [confirming, setConfirming] = useState(false);

  const canContinue = hydrated && (status === 'playing' || status === 'paused');

  function handleNewGame() {
    if (canContinue) {
      setConfirming(true);
      return;
    }
    router.push('/intro');
  }

  if (confirming) {
    return (
      <div role="alertdialog" aria-labelledby="confirm-title" className="flex w-full max-w-xs flex-col gap-3">
        <p id="confirm-title" className="text-neutral-300">
          Start over? Your saved game will be lost.
        </p>
        <button type="button" onClick={() => router.push('/intro')} autoFocus className={PRIMARY}>
          Yes, start over
        </button>
        <button type="button" onClick={() => setConfirming(false)} className={SECONDARY}>
          Cancel
        </button>
      </div>
    );
  }

  return (
    <div className="flex w-full max-w-xs flex-col gap-3">
      {canContinue && (
        <Link href="/play" className={PRIMARY + ' text-center'}>
          Continue
        </Link>
      )}
      <button type="button" onClick={handleNewGame} className={canContinue ? SECONDARY : PRIMARY}>
        New game
      </button>
    </div>
  );
}
