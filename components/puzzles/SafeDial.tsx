'use client';

import { useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { useGameStore } from '@/game/store';

const DIGITS = 10;
const STEP = 360 / DIGITS;
const CODE_LENGTH = 4;

function wrap(value: number) {
  return ((value % DIGITS) + DIGITS) % DIGITS;
}

function snap(rotation: number) {
  return Math.round(rotation / STEP) * STEP;
}

interface SafeDialProps {
  onClose: () => void;
}

export default function SafeDial({ onClose }: SafeDialProps) {
  const submit = useGameStore((store) => store.submit);
  const [rotation, setRotation] = useState(0);
  const [entered, setEntered] = useState<number[]>([]);
  const [dragging, setDragging] = useState(false);
  const [shaking, setShaking] = useState(false);

  const rotationRef = useRef(0);
  const lastAngleRef = useRef(0);

  const value = wrap(Math.round(-rotation / STEP));

  function applyRotation(next: number) {
    rotationRef.current = next;
    setRotation(next);
  }

  function turn(steps: number) {
    applyRotation(snap(rotationRef.current) - steps * STEP);
  }

  function setDigit() {
    const next = [...entered, value];

    if (next.length < CODE_LENGTH) {
      setEntered(next);
      return;
    }

    if (submit('safeDial', next.join(''))) {
      onClose();
      return;
    }

    setEntered([]);
    setShaking(true);
  }

  function pointerAngle(event: PointerEvent<HTMLDivElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    return (Math.atan2(event.clientY - centerY, event.clientX - centerX) * 180) / Math.PI;
  }

  function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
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

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="safe-dial-title"
      className="fixed inset-0 z-30 flex items-end justify-center bg-black/70 p-4 sm:items-center"
    >
      <div className="w-full max-w-sm space-y-5 rounded-xl border border-neutral-800 bg-neutral-900 p-5">
        <div className="space-y-1 text-center">
          <h2 id="safe-dial-title" className="text-lg font-semibold">
            Wall safe
          </h2>
          <p className="text-sm text-neutral-400">
            Turn the dial and press Set for each of the 4 digits.
          </p>
        </div>

        <div
          aria-label={`Code entered: ${entered.length} of ${CODE_LENGTH} digits`}
          onAnimationEnd={() => setShaking(false)}
          className={`flex justify-center gap-2 ${shaking ? 'motion-safe:animate-shake' : ''}`}
        >
          {Array.from({ length: CODE_LENGTH }, (_, index) => (
            <span
              key={index}
              className="flex size-11 items-center justify-center rounded-lg border border-neutral-700 bg-neutral-950 font-mono text-xl"
            >
              {entered[index] ?? ''}
            </span>
          ))}
        </div>

        <div className="relative mx-auto flex size-60 items-center justify-center">
          <div
            aria-hidden="true"
            className="absolute top-0 left-1/2 z-10 -translate-x-1/2 border-x-8 border-t-[12px] border-x-transparent border-t-amber-400"
          />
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
            className={`relative size-52 cursor-grab touch-none rounded-full border-4 border-neutral-600 bg-neutral-800 shadow-inner select-none active:cursor-grabbing focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-300 ${
              dragging ? '' : 'transition-transform duration-150'
            }`}
          >
            {Array.from({ length: DIGITS }, (_, digit) => (
              <span
                key={digit}
                style={{ transform: `rotate(${digit * STEP}deg) translateY(-5.25rem)` }}
                className="absolute top-1/2 left-1/2 -mt-3 -ml-3 flex size-6 items-center justify-center font-mono text-lg"
              >
                {digit}
              </span>
            ))}
            <span className="absolute top-1/2 left-1/2 size-16 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-neutral-500 bg-neutral-700" />
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={() => turn(-1)}
            aria-label="Turn left"
            className="min-h-11 rounded-lg border border-neutral-700 text-xl"
          >
            ◀
          </button>
          <button
            type="button"
            onClick={setDigit}
            className="min-h-11 rounded-lg bg-amber-400 font-semibold text-neutral-950"
          >
            Set {value}
          </button>
          <button
            type="button"
            onClick={() => turn(1)}
            aria-label="Turn right"
            className="min-h-11 rounded-lg border border-neutral-700 text-xl"
          >
            ▶
          </button>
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