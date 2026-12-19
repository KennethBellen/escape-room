'use client';

import { HOTSPOTS } from '@/game/data';
import { canAttempt } from '@/game/logic';
import { useGameStore } from '@/game/store';
import type { HotspotId, PuzzleId } from '@/game/types';
import Hotspot from './Hotspot';

interface RoomProps {
  onOpenPuzzle: (puzzleId: PuzzleId) => void;
}

export default function Room({ onOpenPuzzle }: RoomProps) {
  const game = useGameStore((store) => store.game);
  const inspect = useGameStore((store) => store.inspect);
  const apply = useGameStore((store) => store.apply);
  const select = useGameStore((store) => store.select);

  function handleClick(hotspotId: HotspotId) {
    if (game.selectedItem) {
      apply(game.selectedItem, hotspotId);
      select(null);
      return;
    }

    const puzzleId = HOTSPOTS[hotspotId].puzzle;
    if (puzzleId && canAttempt(game, puzzleId)) {
      onOpenPuzzle(puzzleId);
      return;
    }

    inspect(hotspotId);
  }

  function isDone(hotspotId: HotspotId) {
    const puzzleId = HOTSPOTS[hotspotId].puzzle;
    if (puzzleId) return game.solved.includes(puzzleId);
    return game.searched.includes(hotspotId);
  }

  return (
    <div className="mx-auto grid max-w-3xl grid-cols-2 gap-3 sm:grid-cols-3">
      {Object.values(HOTSPOTS).map((hotspot) => (
        <Hotspot
          key={hotspot.id}
          label={hotspot.label}
          done={isDone(hotspot.id)}
          targeting={game.selectedItem !== null}
          onClick={() => handleClick(hotspot.id)}
        />
      ))}
    </div>
  );
}