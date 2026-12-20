'use client';

import { useEffect } from 'react';
import { useGameStore } from '@/game/store';
import type { FeedbackTone } from '@/game/types';

const TONE_STYLES: Record<FeedbackTone, string> = {
  success: 'border-emerald-500/60 bg-emerald-950 text-emerald-100',
  error: 'border-red-500/60 bg-red-950 text-red-100',
  info: 'border-neutral-600 bg-neutral-900 text-neutral-100',
};

export default function MessageToast() {
  const feedback = useGameStore((store) => store.feedback);
  const clearFeedback = useGameStore((store) => store.clearFeedback);

  useEffect(() => {
    if (!feedback) return;
    const duration = Math.max(4000, feedback.message.length * 60);
    const id = setTimeout(clearFeedback, duration);
    return () => clearTimeout(id);
  }, [feedback, clearFeedback]);

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 top-20 z-40 flex justify-center px-4"
    >
      {feedback && (
        <p
          key={feedback.id}
          className={`max-w-md rounded-lg border px-4 py-3 text-sm shadow-lg ${TONE_STYLES[feedback.tone]}`}
        >
          {feedback.message}
        </p>
      )}
    </div>
  );
}
