'use client';

import { useEffect } from 'react';
import { useGameStore } from '@/game/store';
import { useCountdown } from '@/hooks/useCountdown';

const URGENT_MS = 2 * 60 * 1000;

export default function Timer() {
  const endsAt = useGameStore((store) => store.game.endsAt);
  const status = useGameStore((store) => store.game.status);
  const pausedRemaining = useGameStore((store) => store.game.pausedRemaining);
  const timeLeftAtEnd = useGameStore((store) => store.game.timeLeftAtEnd);
  const tick = useGameStore((store) => store.tick);
  const countdown = useCountdown(endsAt);

  let remaining = countdown;
  if (status === 'paused') remaining = pausedRemaining ?? 0;
  if (status === 'won' || status === 'lost') remaining = timeLeftAtEnd ?? 0;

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