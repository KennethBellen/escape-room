'use client';

import { useEffect } from 'react';
import { useGameStore } from '@/game/store';
import { useCountdown } from '@/hooks/useCountdown';

const URGENT_MS = 2 * 60 * 1000;

export default function Timer() {
  const endsAt = useGameStore((store) => store.game.endsAt);
  const status = useGameStore((store) => store.game.status);
  const tick = useGameStore((store) => store.tick);
  const countdown = useCountdown(endsAt);
  const pausedRemaining = useGameStore((store) => store.game.pausedRemaining);
    const remaining = status === 'paused' ? (pausedRemaining ?? 0) : countdown;
    
  useEffect(() => {
    if (status === 'playing' && remaining === 0) tick();
  }, [status, remaining, tick]);

   const totalSeconds = Math.floor(remaining / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  const display = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  const urgent = status === 'playing' && remaining < URGENT_MS;
  

  return (
    <p
      role="timer"
      aria-label={`Time left: ${minutes} minutes ${seconds} seconds`}
      className={`font-mono text-2xl tabular-nums ${urgent ? 'animate-pulse text-red-500' : ''}`}
    >
      {display}
    </p>
  );
}