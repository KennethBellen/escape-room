'use client';

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { useGameStore } from '@/game/store';
import { useEscapeKey } from '@/hooks/useEscapeKey';
import { sounds } from '@/sound/sounds';

const DIGITS = 10;
const STEP = 360 / DIGITS;
const CODE_LENGTH = 4;

type Status = 'entering' | 'wrong' | 'open';

function wrap(value: number) {
  return ((value % DIGITS) + DIGITS) % DIGITS;
}

function snap(rotation: number) {
  return Math.round(rotation / STEP) * STEP;
}

function DialFace() {
  return (
    <svg viewBox="0 0 200 200" className="size-full" aria-hidden="true">
      <defs>
        <radialGradient id="dial-face" cx="40%" cy="35%" r="75%">
          <stop offset="0%" stopColor="#4b5563" />
          <stop offset="100%" stopColor="#111827" />
        </radialGradient>
        <radialGradient id="dial-knob" cx="35%" cy="30%" r="80%">
          <stop offset="0%" stopColor="#e5e7eb" />
          <stop offset="60%" stopColor="#9ca3af" />
          <stop offset="100%" stopColor="#4b5563" />
        </radialGradient>
        <linearGradient id="dial-rim" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#d1d5db" />
          <stop offset="100%" stopColor="#4b5563" />
        </linearGradient>
      </defs>

      <circle cx="100" cy="100" r="99" fill="url(#dial-rim)" />
      {Array.from({ length: 72 }, (_, index) => (
        <rect
          key={index}
          x="99"
          y="1"
          width="2"
          height="7"
          fill="#1f2937"
          opacity="0.55"
          transform={`rotate(${index * 5} 100 100)`}
        />
      ))}

      <circle cx="100" cy="100" r="88" fill="url(#dial-face)" stroke="#030712" strokeWidth="2" />

      {Array.from({ length: 50 }, (_, index) => {
        const major = index % 5 === 0;
        return (
          <rect
            key={index}
            x={major ? 98.5 : 99.25}
            y="14"
            width={major ? 3 : 1.5}
            height={major ? 12 : 6}
            fill={major ? '#f3f4f6' : '#9ca3af'}
            transform={`rotate(${index * 7.2} 100 100)`}
          />
        );
      })}

      {Array.from({ length: DIGITS }, (_, digit) => (
        <text
          key={digit}
          x="100"
          y="46"
          textAnchor="middle"
          fontSize="17"
          fontWeight="700"
          fontFamily="ui-monospace, monospace"
          fill="#f9fafb"
          transform={`rotate(${digit * STEP} 100 100)`}
        >
          {digit}
        </text>
      ))}

      <circle cx="100" cy="100" r="36" fill="url(#dial-knob)" stroke="#111827" strokeWidth="2" />
      {Array.from({ length: 16 }, (_, index) => (
        <line
          key={index}
          x1="100"
          y1="66"
          x2="100"
          y2="74"
          stroke="#374151"
          strokeWidth="2"
          transform={`rotate(${index * 22.5} 100 100)`}
        />
      ))}
      <circle cx="100" cy="100" r="12" fill="#6b7280" stroke="#111827" strokeWidth="2" />
      <rect x="98" y="66" width="4" height="16" rx="2" fill="#f59e0b" />
    </svg>
  );
}

interface SafeDialProps {
  onClose: () => void;
}

export default function SafeDial({ onClose }: SafeDialProps) {
  useEscapeKey(onClose);
  const submit = useGameStore((store) => store.submit);
  const [rotation, setRotation] = useState(0);
  const [entered, setEntered] = useState<number[]>([]);
  const [dragging, setDragging] = useState(false);
  const [status, setStatus] = useState<Status>('entering');

  const rotationRef = useRef(0);
  const lastAngleRef = useRef(0);

  const value = wrap(Math.round(-rotation / STEP));

  useEffect(() => {
    if (status === 'open') {
      const id = setTimeout(onClose, 900);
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

  function applyRotation(next: number) {
    if (wrap(Math.round(-next / STEP)) !== wrap(Math.round(-rotationRef.current / STEP))) sounds.dial();
    rotationRef.current = next;
    setRotation(next);
  }

  function turn(steps: number) {
    if (status === 'open') return;
    applyRotation(snap(rotationRef.current) - steps * STEP);
  }

  function setDigit() {
    if (status !== 'entering') return;
    sounds.click();
    const next = [...entered, value];

    if (next.length < CODE_LENGTH) {
      setEntered(next);
      setStatus('entering');
      return;
    }

    setEntered(next);
    if (submit('safeDial', next.join(''))) {
      setStatus('open');
      return;
    }

    setStatus('wrong');
  }

  function pointerAngle(event: PointerEvent<HTMLDivElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    return (Math.atan2(event.clientY - centerY, event.clientX - centerX) * 180) / Math.PI;
  }

  function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
    if (status === 'open') return;
    event.currentTarget.setPointerCapture(event.pointerId);
    lastAngleRef.current = pointerAngle(event);
    setDragging(true);
  }

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    if (!dragging) return;
    const angle = pointerAngle(event);
    let delta = angle - lastAngleRef.current;
    if (delta > 180) delta -= 360;
    if (delta < -180) delta += 360;
    lastAngleRef.current = angle;
    applyRotation(rotationRef.current + delta);
  }

  function handlePointerUp() {
    setDragging(false);
    applyRotation(snap(rotationRef.current));
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === 'ArrowRight' || event.key === 'ArrowUp') turn(1);
    else if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') turn(-1);
    else if (event.key === 'Enter' || event.key === ' ') setDigit();
    else return;
    event.preventDefault();
  }

  const slotColors: Record<Status, string> = {
    entering: 'border-amber-500/40 text-amber-300',
    wrong: 'border-red-500 text-red-400',
    open: 'border-emerald-400 text-emerald-300',
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="safe-dial-title"
      className="fixed inset-0 z-30 flex justify-center overflow-y-auto bg-black/75 p-4"
    >
      <div className="relative mt-auto w-full max-w-sm overflow-hidden rounded-2xl border-4 border-neutral-950 bg-gradient-to-b from-slate-600 via-slate-700 to-slate-800 p-5 shadow-2xl sm:my-auto short-landscape:grid short-landscape:max-w-2xl short-landscape:grid-cols-[auto_minmax(0,1fr)] short-landscape:items-center short-landscape:gap-x-6">
        {['top-3 left-3', 'top-3 right-3', 'bottom-3 left-3', 'bottom-3 right-3'].map((position) => (
          <span
            key={position}
            aria-hidden="true"
            className={`absolute ${position} size-3 rounded-full border border-slate-900 bg-gradient-to-br from-slate-300 to-slate-500`}
          />
        ))}

        <div className="mb-4 text-center short-landscape:col-start-2 short-landscape:mb-3">
          <h2 id="safe-dial-title" className="text-xs font-bold tracking-[0.35em] text-slate-300 uppercase">
            Wall safe
          </h2>
          <p className="mt-1 text-sm text-slate-300/80">Turn the dial, then press Set for each digit.</p>
        </div>

        <div
          aria-live="polite"
          aria-label={`Code entered: ${entered.length} of ${CODE_LENGTH} digits`}
          className={`mb-5 flex justify-center gap-2 rounded-xl border-2 border-slate-900 bg-slate-950 p-2 shadow-inner short-landscape:col-start-2 short-landscape:mb-3 ${
            status === 'wrong' ? 'motion-safe:animate-shake' : ''
          }`}
        >
          {Array.from({ length: CODE_LENGTH }, (_, index) => {
            const active = status === 'entering' && index === entered.length;
            return (
              <span
                key={index}
                className={`flex h-12 w-10 items-center justify-center rounded-md border-2 bg-gradient-to-b from-neutral-900 to-black font-mono text-2xl font-bold transition-colors ${
                  slotColors[status]
                } ${active ? 'border-amber-400 shadow-[0_0_12px_rgba(251,191,36,0.45)]' : ''}`}
              >
                {entered[index] ?? ''}
              </span>
            );
          })}
        </div>

        <div className="relative mx-auto mb-5 size-60 short-landscape:col-start-1 short-landscape:row-span-4 short-landscape:row-start-1 short-landscape:mb-0 short-landscape:size-48">
          <div
            aria-hidden="true"
            className="absolute -top-1 left-1/2 z-10 -translate-x-1/2 border-x-[10px] border-t-[16px] border-x-transparent border-t-amber-400 drop-shadow-[0_0_6px_rgba(251,191,36,0.7)]"
          />
          <div className="absolute inset-2 rounded-full bg-black/40 blur-md" aria-hidden="true" />
          <div
            role="slider"
            tabIndex={0}
            aria-label="Safe dial"
            aria-valuemin={0}
            aria-valuemax={9}
            aria-valuenow={value}
            onKeyDown={handleKeyDown}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            style={{ transform: `rotate(${rotation}deg)` }}
            className={`absolute inset-3 cursor-grab touch-none rounded-full select-none active:cursor-grabbing focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-300 ${
              dragging ? '' : 'transition-transform duration-150'
            }`}
          >
            <DialFace />
          </div>
        </div>

        <div className="mb-3 grid grid-cols-[auto_1fr_auto] items-center gap-3 short-landscape:col-start-2">
          <button
            type="button"
            onClick={() => turn(-1)}
            aria-label="Turn left"
            className="flex size-12 items-center justify-center rounded-full border-2 border-slate-900 bg-gradient-to-b from-slate-400 to-slate-600 text-lg text-slate-900 shadow active:translate-y-px"
          >
            ◀
          </button>
          <button
            type="button"
            onClick={setDigit}
            disabled={status === 'open'}
            className="min-h-12 rounded-xl border-2 border-amber-700 bg-gradient-to-b from-amber-300 to-amber-500 font-bold tracking-wider text-neutral-950 shadow active:translate-y-px disabled:opacity-60"
          >
            {status === 'open' ? 'UNLOCKED' : `SET ${value}`}
          </button>
          <button
            type="button"
            onClick={() => turn(1)}
            aria-label="Turn right"
            className="flex size-12 items-center justify-center rounded-full border-2 border-slate-900 bg-gradient-to-b from-slate-400 to-slate-600 text-lg text-slate-900 shadow active:translate-y-px"
          >
            ▶
          </button>
        </div>

        <div className="flex gap-2 short-landscape:col-start-2">
          <button
            type="button"
            onClick={() => {
              setEntered([]);
              setStatus('entering');
            }}
            disabled={entered.length === 0 || status === 'open'}
            className="min-h-11 flex-1 rounded-lg border border-slate-900 bg-slate-800/70 text-sm text-slate-200 disabled:opacity-40"
          >
            Clear
          </button>
          <button
            type="button"
            onClick={onClose}
            className="min-h-11 flex-1 rounded-lg border border-slate-900 bg-slate-800/70 text-sm text-slate-200"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
