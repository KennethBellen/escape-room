'use client';

import { useState } from 'react';
import { useGameStore } from '@/game/store';
import { useEscapeKey } from '@/hooks/useEscapeKey';
import { sounds } from '@/sound/sounds';

const SYMBOLS = [
  { id: 'square', glyph: '■', label: 'Square' },
  { id: 'diamond', glyph: '◆', label: 'Diamond' },
  { id: 'circle', glyph: '●', label: 'Circle' },
  { id: 'triangle', glyph: '▲', label: 'Triangle' },
] as const;

type SymbolId = (typeof SYMBOLS)[number]['id'];

const CODE_LENGTH = 4;

function glyphFor(id: SymbolId) {
  return SYMBOLS.find((symbol) => symbol.id === id)?.glyph;
}

interface SymbolLockProps {
  onClose: () => void;
}

export default function SymbolLock({ onClose }: SymbolLockProps) {
  useEscapeKey(onClose);
  const submit = useGameStore((store) => store.submit);
  const [entered, setEntered] = useState<SymbolId[]>([]);
  const [shaking, setShaking] = useState(false);

  function press(id: SymbolId) {
    sounds.click();
    const next = [...entered, id];

    if (next.length < CODE_LENGTH) {
      setEntered(next);
      return;
    }

    if (submit('symbolLock', next.join(','))) {
      onClose();
      return;
    }

    setEntered([]);
    setShaking(true);
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="symbol-lock-title"
      className="fixed inset-0 z-30 flex justify-center overflow-y-auto bg-black/70 p-4"
    >
      <div className="w-full max-w-sm space-y-5 rounded-xl border border-neutral-800 bg-neutral-900 p-5 mt-auto sm:my-auto">
        <div className="space-y-1 text-center">
          <h2 id="symbol-lock-title" className="text-lg font-semibold">
            Symbol lock
          </h2>
          <p className="text-sm text-neutral-400">Press the four symbols in the right order.</p>
        </div>

        <div
          aria-label={`${entered.length} of ${CODE_LENGTH} symbols entered`}
          onAnimationEnd={() => setShaking(false)}
          className={`flex justify-center gap-2 ${shaking ? 'motion-safe:animate-shake' : ''}`}
        >
          {Array.from({ length: CODE_LENGTH }, (_, index) => (
            <span
              key={index}
              className="flex size-12 items-center justify-center rounded-lg border border-neutral-700 bg-neutral-950 text-2xl"
            >
              {entered[index] ? glyphFor(entered[index]) : ''}
            </span>
          ))}
        </div>

        <div className="grid grid-cols-4 gap-2">
          {SYMBOLS.map((symbol) => (
            <button
              key={symbol.id}
              type="button"
              onClick={() => press(symbol.id)}
              aria-label={symbol.label}
              className="flex aspect-square min-h-14 items-center justify-center rounded-lg border border-neutral-700 text-3xl transition hover:border-amber-400 active:scale-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300"
            >
              {symbol.glyph}
            </button>
          ))}
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setEntered([])}
            disabled={entered.length === 0}
            className="min-h-11 flex-1 rounded-lg border border-neutral-700 disabled:opacity-40"
          >
            Clear
          </button>
          <button
            type="button"
            onClick={onClose}
            className="min-h-11 flex-1 rounded-lg border border-neutral-700"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
