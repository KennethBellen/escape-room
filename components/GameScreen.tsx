'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';                 
import MessageToast from '@/components/hud/MessageToast';    
import Timer from '@/components/hud/Timer';
import Room from '@/components/room/Room';                   
import { useGameStore, useHasHydrated } from '@/game/store';
import type { PuzzleId } from '@/game/types';       
import Inventory from '@/components/hud/Inventory';        
import SymbolLock from '@/components/puzzles/SymbolLock'; 
import SafeDial from '@/components/puzzles/SafeDial';
import HintButton from '@/components/hud/HintButton';
import EndScreen from '@/components/modals/EndScreen';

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
    <main className="flex h-dvh flex-col bg-neutral-950 text-neutral-100">
      <header className="flex items-center justify-between gap-3 border-b border-neutral-800 px-4 py-2">
        <Link href="/" className="flex min-h-11 items-center text-sm text-neutral-400 hover:text-neutral-200">
          ← Menu
        </Link>
        <Timer />
        <HintButton />
      </header>

      <section aria-label="Room" className="flex-1 overflow-y-auto p-4">
        <Room onOpenPuzzle={setOpenPuzzle} />                
      </section>

            <footer
        aria-label="Inventory"
        className="border-t border-neutral-800 px-4 pt-2 pb-[max(0.75rem,env(safe-area-inset-bottom))]"
      >
        <Inventory />
      </footer>

      <MessageToast /> 

     {status === 'playing' && openPuzzle === 'symbolLock' && (
        <SymbolLock onClose={() => setOpenPuzzle(null)} />
      )}
      {status === 'playing' && openPuzzle === 'safeDial' && (
        <SafeDial onClose={() => setOpenPuzzle(null)} />
      )}
            <EndScreen />
    </main>
  );
}