import { PUZZLES } from '@/game/data';
import { TORN_NOTE_FOLD, TORN_NOTE_SHAPE } from './tornNote';

const INK = '#1e2a4a';
const HAND = "'Segoe Print', 'Bradley Hand', 'Comic Sans MS', cursive";

type Shape = 'circle' | 'triangle' | 'diamond' | 'square';

/** Hand-drawn symbol, centred on (0, 0), about 36 units wide. */
function Symbol({ shape }: { shape: Shape }) {
  const style = { fill: INK, stroke: INK, strokeWidth: 3, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };
  switch (shape) {
    case 'circle':
      return <path d="M1 -17 C12 -17 18 -8 17 2 C16 12 8 18 -1 17 C-11 16 -18 8 -17 -2 C-16 -11 -9 -17 1 -17 Z" {...style} />;
    case 'triangle':
      return <path d="M0 -19 L18 15 C6 17 -6 16 -18 14 Z" {...style} />;
    case 'diamond':
      return <path d="M0 -20 L16 -1 L1 20 L-15 0 Z" {...style} />;
    case 'square':
      return <path d="M-15 -15 L16 -16 L15 15 L-16 16 Z" {...style} />;
  }
}

/** The close-up of the torn note: the same shape as on the shelf and in the inventory, with the symbols in order. */
export default function NoteArt() {
  const order = (PUZZLES.symbolLock.solution ?? '').split(',') as Shape[];
  const label = `A torn note with four symbols written in order: ${order.join(', ')}.`;

  return (
    <svg viewBox="-8 -8 116 154" role="img" aria-label={label} className="mx-auto w-full drop-shadow-2xl">
      <defs>
        <linearGradient id="note-paper" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#f8efd6" />
          <stop offset="100%" stopColor="#e3d0a2" />
        </linearGradient>
      </defs>
      <g transform="rotate(-4 50 69)">
        <path d={TORN_NOTE_SHAPE} fill="url(#note-paper)" stroke="#8a7349" strokeWidth="1" strokeLinejoin="round" />
        <path d={TORN_NOTE_FOLD} fill="#d9c69a" stroke="#8a7349" strokeWidth="0.6" />
        <circle cx="72" cy="112" r="11" fill="none" stroke="#b08a5a" strokeWidth="2.2" opacity="0.22" />
        {[38, 60, 82, 104].map((y) => (
          <line key={y} x1="8" y1={y + 9} x2="92" y2={y + 8} stroke="#9fb4d6" strokeWidth="0.5" opacity="0.6" />
        ))}
        <text x="14" y="26" fontSize="10" fontFamily={HAND} fill={INK} opacity="0.85">
          drawer code
        </text>
        <path d="M14 29 Q36 31 64 28" stroke={INK} strokeWidth="0.8" fill="none" opacity="0.6" />
        {order.map((shape, index) => {
          const y = 42 + index * 22;
          return (
            <g key={shape}>
              <text x="22" y={y + 4} textAnchor="middle" fontSize="11" fontFamily={HAND} fill={INK} opacity="0.75">
                {index + 1}.
              </text>
              <g transform={`translate(${46 + (index % 2 ? 3 : 0)} ${y}) rotate(${index % 2 ? 6 : -5}) scale(0.38)`}>
                <Symbol shape={shape} />
              </g>
            </g>
          );
        })}
      </g>
    </svg>
  );
}
