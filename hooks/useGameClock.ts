import { useGameStore } from '@/game/store';
import { useCountdown } from './useCountdown';

const URGENT_MS = 2 * 60 * 1000;

export function useGameClock() {
  const endsAt = useGameStore((store) => store.game.endsAt);
  const status = useGameStore((store) => store.game.status);
  const pausedRemaining = useGameStore((store) => store.game.pausedRemaining);
  const timeLeftAtEnd = useGameStore((store) => store.game.timeLeftAtEnd);
  const countdown = useCountdown(endsAt);

  let remaining = countdown;
  if (status === 'paused') remaining = pausedRemaining ?? 0;
  if (status === 'won' || status === 'lost') remaining = timeLeftAtEnd ?? 0;

  const totalSeconds = Math.floor(remaining / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  const display = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  const urgent = status === 'playing' && remaining < URGENT_MS;

  return { status, remaining, minutes, seconds, display, urgent };
}
