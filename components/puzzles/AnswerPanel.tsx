'use client';

import { useState, type FormEvent } from 'react';
import { PUZZLES } from '@/game/data';
import { useGameStore } from '@/game/store';
import type { PuzzleId } from '@/game/types';

interface AnswerPanelProps {
  puzzleId: PuzzleId;
  onClose: () => void;
}

export default function AnswerPanel({ puzzleId, onClose }: AnswerPanelProps) {
  const [answer, setAnswer] = useState('');
  const submit = useGameStore((store) => store.submit);
  const puzzle = PUZZLES[puzzleId];

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submit(puzzleId, answer)) onClose();
    else setAnswer('');
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="puzzle-title"
      className="fixed inset-0 z-30 flex items-end justify-center bg-black/70 p-4 sm:items-center"
    >
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-sm space-y-4 rounded-xl border border-neutral-800 bg-neutral-900 p-5"
      >
        <h2 id="puzzle-title" className="text-lg font-semibold">
          {puzzle.name}
        </h2>
        <input
          value={answer}
          onChange={(event) => setAnswer(event.target.value)}
          aria-label="Your answer"
          autoFocus
          className="min-h-11 w-full rounded-lg border border-neutral-700 bg-neutral-950 px-3"
        />
        <div className="flex gap-2">
          <button
            type="button"
            onClick={onClose}
            className="min-h-11 flex-1 rounded-lg border border-neutral-700"
          >
            Close
          </button>
          <button type="submit" className="min-h-11 flex-1 rounded-lg bg-amber-400 font-semibold text-neutral-950">
            Submit
          </button>
        </div>
      </form>
    </div>
  );
}