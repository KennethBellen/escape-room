'use client';

import { useEffect, useState } from 'react';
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
type Status = 'entering' | 'wrong' | 'open';

const CODE_LENGTH = 4;

function glyphFor(id: SymbolId) {
  return SYMBOLS.find((symbol) => symbol.id === id)?.glyph;
}

const SLOT_STYLES: Record<Status, string> = {
  entering: 'border-amber-400 text-amber-300 shadow-[0_0_12px_rgba(251,191,36,0.45)]',
  wrong: 'border-red-500 text-red-400 shadow-[0_0_12px_rgba(239,68,68,0.5)]',
  open: 'border-emerald-400 text-emerald-300 shadow-[0_0_12px_rgba(52,211,153,0.5)]',
};

const STATUS_TEXT: Record<Status, string> = {
  entering: 'Enter the four symbols',
  wrong: 'Wrong order',
  open: 'Unlocked',
};

interface SymbolLockProps {
  onClose: () => void;
}

export default function SymbolLock({ onClose }: SymbolLockProps) {
  useEscapeKey(onClose);
  const submit = useGameStore((store) => store.submit);
  const [entered, setEntered] = useState<SymbolId[]>([]);
  const [status, setStatus] = useState<Status>('entering');

  useEffect(() => {
    if (status === 'open') {
      const id = setTimeout(onClose, 800);
      return () => clearTimeout(id);
    }
    if (status === 'wrong') {
      const id = setTimeout(() => {
        setEntered([]);
        setStatus('entering');
      }, 700);
      return () => clearTimeout(id);
    }
  }, [status, onClose]);

  function press(id: SymbolId) {
    if (status !== 'entering') return;
    sounds.click();
    const next = [...entered, id];
    setEntered(next);
    if (next.length < CODE_LENGTH) return;
    setStatus(submit('symbolLock', next.join(',')) ? 'open' : 'wrong');
  }

  function removeLast() {
    if (status !== 'entering') return;
    setEntered(entered.slice(0, -1));
  }

  const statusColor = status === 'wrong' ? 'text-red-400' : status === 'open' ? 'text-emerald-300' : 'text-amber-200/70';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="symbol-lock-title"
      className="fixed inset-0 z-30 flex justify-center overflow-y-auto bg-black/75 p-4"
    >
      <div className="relative my-auto w-full max-w-sm overflow-hidden rounded-2xl border-4 border-[#2a180d] bg-gradient-to-b from-[#9a6845] to-[#6d452e] p-5 shadow-2xl">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-25 [background-image:repeating-linear-gradient(0deg,transparent_0_9px,rgba(59,36,22,0.6)_9px_10px)]"
        />

        <div className="relative mb-4 text-center">
          <h2 id="symbol-lock-title" className="text-xs font-bold tracking-[0.35em] text-amber-100 uppercase">
            Symbol lock
          </h2>
          <p className="mt-1 text-sm text-amber-100/75">Press the four symbols in the right order.</p>
        </div>

        <div
          className={`relative mb-5 rounded-xl border-2 border-black/60 bg-[#1c120a] p-3 shadow-inner ${
            status === 'wrong' ? 'motion-safe:animate-shake' : ''
          }`}
        >
          <div className="flex justify-center gap-2" aria-label={`${entered.length} of ${CODE_LENGTH} symbols entered`}>
            {Array.from({ length: CODE_LENGTH }, (_, index) => {
              const symbol = entered[index];
              const isNext = status === 'entering' && index === entered.length;
              let look = 'scale-95 border-[#5c4128]';
              if (symbol) look = `scale-100 ${SLOT_STYLES[status]}`;
              else if (isNext) look = 'scale-95 border-amber-400/70 motion-safe:animate-pulse';
              return (
                <span
                  key={index}
                  className={`flex size-12 items-center justify-center rounded-md border-2 bg-[#2f2014] text-2xl transition duration-150 ${look}`}
                >
                  {symbol ? glyphFor(symbol) : ''}
                </span>
              );
            })}
          </div>
          <p aria-live="polite" className={`mt-2 text-center font-mono text-xs tracking-[0.25em] uppercase ${statusColor}`}>
            {status === 'entering' && entered.length > 0 ? `${entered.length} / ${CODE_LENGTH}` : STATUS_TEXT[status]}
          </p>
        </div>

        <div className="relative mb-4 grid grid-cols-4 gap-2">
          {SYMBOLS.map((symbol) => (
            <button
              key={symbol.id}
              type="button"
              onClick={() => press(symbol.id)}
              disabled={status !== 'entering'}
              aria-label={symbol.label}
              className="flex aspect-square min-h-14 items-center justify-center rounded-lg border-2 border-b-[6px] border-[#3b2416] bg-[#2f2014] text-3xl text-amber-300 shadow-md transition hover:bg-[#3a2819] hover:text-amber-200 active:translate-y-1 active:border-b-2 disabled:opacity-60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300"
            >
              {symbol.glyph}
            </button>
          ))}
        </div>

        <div className="relative flex gap-2">
          <button
            type="button"
            onClick={removeLast}
            disabled={entered.length === 0 || status !== 'entering'}
            className="min-h-11 flex-1 rounded-lg border border-amber-100/30 bg-black/20 font-semibold text-amber-50 hover:bg-black/30 disabled:opacity-40"
          >
            Delete
          </button>
          <button
            type="button"
            onClick={onClose}
            className="min-h-11 flex-1 rounded-lg border border-amber-100/30 bg-black/20 font-semibold text-amber-50 hover:bg-black/30"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
