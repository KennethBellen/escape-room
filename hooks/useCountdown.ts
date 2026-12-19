import { useSyncExternalStore } from 'react';

function subscribe(onTick: () => void) {
  const id = setInterval(onTick, 250);
  return () => clearInterval(id);
}

function getCurrentSecond() {
  return Math.floor(Date.now() / 1000) * 1000;
}

export function useCountdown(endsAt: number | null): number {
  const now = useSyncExternalStore(subscribe, getCurrentSecond, () => 0);
  if (endsAt === null) return 0;
  return Math.max(0, endsAt - now);
}