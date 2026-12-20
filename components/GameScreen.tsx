'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import GameSounds from '@/components/GameSounds';
import HintButton from '@/components/hud/HintButton';
import Inventory from '@/components/hud/Inventory';
import MessageToast from '@/components/hud/MessageToast';
import SoundToggle from '@/components/hud/SoundToggle';
import Timer from '@/components/hud/Timer';
import EndScreen from '@/components/modals/EndScreen';
import SafeDial from '@/components/puzzles/SafeDial';
import SymbolLock from '@/components/puzzles/SymbolLock';
import Room from '@/components/room/Room';
import { useGameStore, useHasHydrated } from '@/game/store';
import type { PuzzleId } from '@/game/types';

export default function GameScreen() {
  const router = useRouter();
  const hydrated = useHasHydrated();
  const status = useGameStore((store) => store.game.status);
  const pause = useGameStore((store) => store.pause);
  const resume = useGameStore((store) => store.resume);
  const [openPuzzle, setOpenPuzzle] = useState<PuzzleId | null>(null);

  useEffect(() => {
    if (hydrated && status === 'idle') router.replace('/');
  }, [hydrated, status, router]);

  useEffect(() => {
    if (!hydrated) return;
    resume();

    function handleVisibility() {
      if (document.visibilityState === 'hidden') pause();
      else resume();
    }

    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('pagehide', pause);

    return () => {
      pause();
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('pagehide', pause);
    };
  }, [hydrated, pause, resume]);

  if (!hydrated || status === 'idle') {
    return (
      <main className="flex h-dvh items-center justify-center bg-neutral-950 text-neutral-400">
        Loading...
      </main>
    );
  }

  return (
    <main className="grid h-dvh grid-rows-[auto_minmax(0,1fr)_auto] bg-neutral-950 text-neutral-100 short-landscape:grid-cols-[minmax(0,1fr)_auto] short-landscape:grid-rows-[auto_minmax(0,1fr)]">
      <header className="row-start-1 flex items-center justify-between gap-3 border-b border-neutral-800 px-4 py-2 short-landscape:col-start-2 short-landscape:flex-col short-landscape:justify-start short-landscape:gap-2 short-landscape:border-b-0 short-landscape:border-l short-landscape:px-3">
        <Link href="/" className="flex min-h-11 items-center text-sm text-neutral-400 hover:text-neutral-200">
          ← Menu
        </Link>
        <Timer />
        <div className="flex items-center gap-2 short-landscape:flex-col">
          <SoundToggle />
          <HintButton />
        </div>
      </header>
      <GameSounds />

      <section
        aria-label="Room"
        className="row-start-2 min-h-0 overflow-y-auto p-4 short-landscape:col-start-1 short-landscape:row-span-2 short-landscape:row-start-1 short-landscape:p-2"
      >
        <Room onOpenPuzzle={setOpenPuzzle} />
      </section>

      <footer
        aria-label="Inventory"
        className="row-start-3 border-t border-neutral-800 px-4 pt-2 pb-[max(0.75rem,env(safe-area-inset-bottom))] short-landscape:col-start-2 short-landscape:row-start-2 short-landscape:overflow-y-auto short-landscape:border-t-0 short-landscape:border-l short-landscape:px-3"
      >
        <Inventory />
      </footer>

      <MessageToast />
      {status === 'playing' && openPuzzle === 'symbolLock' && (
        <SymbolLock onClose={() => setOpenPuzzle(null)} />
      )}
      {status === 'playing' && openPuzzle === 'safeDial' && <SafeDial onClose={() => setOpenPuzzle(null)} />}
      <EndScreen />
    </main>
  );
}
