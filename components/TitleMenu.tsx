'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useGameStore, useHasHydrated } from '@/game/store';

export default function TitleMenu() {
  const router = useRouter();
  const hydrated = useHasHydrated();
  const status = useGameStore((store) => store.game.status);
  const start = useGameStore((store) => store.start);

  const canContinue = hydrated && status === 'playing';

  function handleNewGame() {
    start();
    router.push('/play');
  }

  return (
    <div className="flex w-full max-w-xs flex-col gap-3">
      <button
        type="button"
        onClick={handleNewGame}
        className="rounded-lg bg-amber-400 px-6 py-3 font-semibold text-neutral-950 hover:bg-amber-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300"
      >
        New game
      </button>
      {canContinue && (
        <Link
          href="/play"
          className="rounded-lg border border-neutral-700 px-6 py-3 font-semibold hover:border-neutral-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300"
        >
          Continue
        </Link>
      )}
    </div>
  );
}
