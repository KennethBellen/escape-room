/**
 * One torn-paper shape, used everywhere the note appears: on the bookshelf, in the inventory and in the close-up.
 * It is drawn in a 100 × 138 box.
 */
export const TORN_NOTE_SHAPE =
  'M4 10 L20 2 L30 12 L46 0 L62 9 L78 3 L97 8 L92 30 L100 48 L91 66 L99 86 L92 104 L98 128 L78 124 L64 136 L50 126 L34 138 L22 128 L8 132 L2 112 L9 94 L1 76 L8 56 L0 36 Z';

export const TORN_NOTE_FOLD = 'M78 3 L84 20 L97 8 Z';

const SCRIBBLES = 'M14 36 Q50 30 86 36 M12 62 Q50 56 88 64 M14 88 Q40 84 72 88';

/** The note as a small picture for the inventory slot. */
export function NoteIcon() {
  return (
    <svg viewBox="-6 -6 112 150" className="h-9 w-auto -rotate-6" aria-hidden="true">
      <path d={TORN_NOTE_SHAPE} fill="#f3e9cf" stroke="#8a7349" strokeWidth="5" strokeLinejoin="round" />
      <path d={TORN_NOTE_FOLD} fill="#ded0ad" />
      <path d={SCRIBBLES} fill="none" stroke="#a08c66" strokeWidth="7" strokeLinecap="round" />
    </svg>
  );
}

/** The note as it sits in the bookshelf, drawn inside the 100 × 138 box. */
export function ShelfNote({ ink }: { ink: string }) {
  return (
    <g>
      <path d={TORN_NOTE_SHAPE} fill="#f3e9cf" stroke={ink} strokeWidth="2" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
      <path d={TORN_NOTE_FOLD} fill="#ded0ad" />
      <path d={SCRIBBLES} fill="none" stroke="#a08c66" strokeWidth="7" strokeLinecap="round" />
    </g>
  );
}
