'use client';

import { ITEMS } from '@/game/data';
import type { ItemId } from '@/game/types';
import { useEscapeKey } from '@/hooks/useEscapeKey';

interface ItemInspectProps {
  itemId: ItemId;
  onClose: () => void;
}

export default function ItemInspect({ itemId, onClose }: ItemInspectProps) {
  useEscapeKey(onClose);
  const item = ITEMS[itemId];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="item-title"
      className="fixed inset-0 z-30 flex items-end justify-center bg-black/70 p-4 sm:items-center"
    >
      <div className="w-full max-w-sm space-y-4 rounded-xl border border-neutral-800 bg-neutral-900 p-5 text-center">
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
