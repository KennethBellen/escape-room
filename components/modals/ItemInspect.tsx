'use client';

import NoteArt from '@/components/items/NoteArt';
import { ITEMS } from '@/game/data';
import type { ItemId } from '@/game/types';
import { useEscapeKey } from '@/hooks/useEscapeKey';

interface ItemInspectProps {
  itemId: ItemId;
  onClose: () => void;
}

function CloseButton({ onClose, className }: { onClose: () => void; className: string }) {
  return (
    <button
      type="button"
      onClick={onClose}
      autoFocus
      aria-label="Close"
      className={`flex size-11 items-center justify-center rounded-full border border-neutral-600 bg-neutral-900 text-neutral-200 shadow-lg hover:bg-neutral-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 ${className}`}
    >
      <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
        <path d="M6 6l12 12M18 6L6 18" />
      </svg>
    </button>
  );
}

export default function ItemInspect({ itemId, onClose }: ItemInspectProps) {
  useEscapeKey(onClose);
  const item = ITEMS[itemId];

  if (itemId === 'note') {
    return (
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="item-title"
        onClick={(event) => {
          if (event.target === event.currentTarget) onClose();
        }}
        className="fixed inset-0 z-30 flex items-center justify-center overflow-y-auto bg-black/75 p-6"
      >
        <h2 id="item-title" className="sr-only">
          {item.name}
        </h2>
        <div className="relative w-full max-w-[17rem]">
          <NoteArt />
          <CloseButton onClose={onClose} className="absolute -top-2 -right-4" />
        </div>
      </div>
    );
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="item-title"
      className="fixed inset-0 z-30 flex justify-center overflow-y-auto bg-black/70 p-4"
    >
      <div className="w-full max-w-sm space-y-4 rounded-xl border border-neutral-800 bg-neutral-900 p-5 text-center my-auto">
        <p className="text-5xl" aria-hidden="true">
          {item.icon}
        </p>
        <h2 id="item-title" className="text-lg font-semibold">
          {item.name}
        </h2>
        <p className="text-neutral-300">{item.description}</p>
        <button
          type="button"
          onClick={onClose}
          autoFocus
          className="min-h-11 w-full rounded-lg border border-neutral-700"
        >
          Close
        </button>
      </div>
    </div>
  );
}
