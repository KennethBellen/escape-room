'use client';

import { useEffect } from 'react';
import { useGameStore } from '@/game/store';
import { useGameClock } from '@/hooks/useGameClock';

export default function Timer() {
  const tick = useGameStore((store) => store.tick);
  const { status, remaining, minutes, seconds, display } = useGameClock();

  useEffect(() => {
    if (status === 'playing' && remaining === 0) tick();
  }, [status, remaining, tick]);

  return (
    <p role="timer" aria-label={`Time left: ${minutes} minutes ${seconds} seconds`} className="sr-only">
      {display}
    </p>
  );
}
