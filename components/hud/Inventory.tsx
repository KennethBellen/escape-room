'use client';

import { useState } from 'react';
import { NoteIcon } from '@/components/items/tornNote';
import ItemInspect from '@/components/modals/ItemInspect';
import { ITEMS } from '@/game/data';
import { useGameStore } from '@/game/store';
import type { ItemId } from '@/game/types';

const SLOT_COUNT = 4;

export default function Inventory() {
  const inventory = useGameStore((store) => store.game.inventory);
  const selectedItem = useGameStore((store) => store.game.selectedItem);
  const select = useGameStore((store) => store.select);
  const [inspecting, setInspecting] = useState<ItemId | null>(null);

  const emptySlots = Math.max(0, SLOT_COUNT - inventory.length);

  return (
    <>
      <div className="mx-auto flex max-w-3xl items-center justify-center gap-3 overflow-x-auto pt-2 short-landscape:flex-col short-landscape:justify-start short-landscape:overflow-x-visible">
        {inventory.map((itemId) => {
          const item = ITEMS[itemId];
          const selected = selectedItem === itemId;

          return (
            <div key={itemId} className="relative shrink-0">
              <button
                type="button"
                onClick={() => select(itemId)}
                aria-pressed={selected}
                aria-label={item.name}
                className={`flex size-14 items-center justify-center rounded-lg border text-2xl transition short-landscape:size-11 short-landscape:text-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 ${
                  selected ? 'border-amber-400 bg-amber-400/15 ring-2 ring-amber-400' : 'border-neutral-700'
                }`}
              >
                {itemId === 'note' ? <NoteIcon /> : item.icon}
              </button>
              <button
                type="button"
                onClick={() => setInspecting(itemId)}
                aria-label={`Inspect ${item.name}`}
                className="absolute -top-2 -right-2 flex size-6 items-center justify-center rounded-full border border-neutral-600 bg-neutral-900 text-xs"
              >
                i
              </button>
            </div>
          );
        })}

        {Array.from({ length: emptySlots }, (_, index) => (
          <div
            key={`empty-${index}`}
            aria-hidden="true"
            className="size-14 shrink-0 rounded-lg border border-dashed border-neutral-700 short-landscape:size-11"
          />
        ))}
      </div>

      <p className="mx-auto mt-2 min-h-4 max-w-3xl text-center text-xs text-neutral-400 short-landscape:hidden">
        {selectedItem === 'uvLight' && 'UV flashlight on: move it around the room. Tap it again to turn it off.'}
        {selectedItem &&
          selectedItem !== 'uvLight' &&
          `Using ${ITEMS[selectedItem].name}: tap where to use it, or tap it again to cancel.`}
      </p>

      {inspecting && <ItemInspect itemId={inspecting} onClose={() => setInspecting(null)} />}
    </>
  );
}
