'use client';

import { useRouter } from 'next/navigation';
import { useGameStore } from '@/game/store';

export default function StartButton() {
  const router = useRouter();
  const start = useGameStore((store) => store.start);

  function handleStart() {
    start();
    router.push('/play');
  }

  return (
    <button
      type="button"
      onClick={handleStart}
      className="min-h-11 w-full max-w-xs rounded-lg bg-amber-400 px-6 py-3 font-semibold text-neutral-950 hover:bg-amber-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300"
    >
      Start
    </button>
  );
}