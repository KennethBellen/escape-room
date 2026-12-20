import { useEffect, useRef } from 'react';
import { useGameStore } from '@/game/store';
import { sounds, startHum, stopHum, unlockAudio } from '@/sound/sounds';
import { useSoundStore } from '@/sound/soundStore';
import { useGameClock } from './useGameClock';

export function useGameSounds() {
  const status = useGameStore((store) => store.game.status);
  const powered = useGameStore((store) => store.game.solved.includes('backupPower'));
  const muted = useSoundStore((store) => store.muted);
  const { urgent, seconds } = useGameClock();
  const lastTick = useRef(seconds);

  useEffect(() => {
    return useGameStore.subscribe((state, previous) => {
      const solvedNow = state.game.solved.filter((id) => !previous.game.solved.includes(id));

      if (state.game.status !== previous.game.status) {
        if (state.game.status === 'won') return sounds.victory();
        if (state.game.status === 'lost') return sounds.lose();
      }
      if (solvedNow.includes('safeDial')) return sounds.unlock();
      if (solvedNow.includes('backupPower')) return sounds.powerUp();
      if (state.game.hintsUsed > previous.game.hintsUsed) return sounds.hint();

      if (state.feedback && state.feedback !== previous.feedback) {
        if (state.feedback.tone === 'error') sounds.wrong();
        if (state.feedback.tone === 'success') sounds.success();
      }
    });
  }, []);

  useEffect(() => {
    if (status === 'playing' && !powered && !muted) startHum();
    else stopHum();
    return stopHum;
  }, [status, powered, muted]);

  useEffect(() => {
    if (urgent && seconds !== lastTick.current) sounds.tick();
    lastTick.current = seconds;
  }, [urgent, seconds]);

  useEffect(() => {
    window.addEventListener('pointerdown', unlockAudio, { once: true });
    window.addEventListener('keydown', unlockAudio, { once: true });
    return () => {
      window.removeEventListener('pointerdown', unlockAudio);
      window.removeEventListener('keydown', unlockAudio);
    };
  }, []);
}
