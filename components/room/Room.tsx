'use client';

import { useState, type PointerEvent } from 'react';
import { HOTSPOTS } from '@/game/data';
import { canAttempt } from '@/game/logic';
import { useGameStore } from '@/game/store';
import { useGameClock } from '@/hooks/useGameClock';
import type { HotspotId, PuzzleId } from '@/game/types';
import Hotspot from './Hotspot';
import {
  HOTSPOT_AREAS,
  SCENE_HEIGHT,
  SCENE_WIDTH,
  centerOf,
  isInside,
  toPercent,
  type Point,
} from './layout';
import RoomArt from './RoomArt';

interface RoomProps {
  onOpenPuzzle: (puzzleId: PuzzleId) => void;
}

const SCENE_CENTER: Point = { x: SCENE_WIDTH / 2, y: SCENE_HEIGHT / 2 };
const TOUCH_OFFSET = 180;

export default function Room({ onOpenPuzzle }: RoomProps) {
  const game = useGameStore((store) => store.game);
  const inspect = useGameStore((store) => store.inspect);
  const apply = useGameStore((store) => store.apply);
  const select = useGameStore((store) => store.select);
  const [beamPosition, setBeamPosition] = useState<Point>(SCENE_CENTER);
  const [highlighted, setHighlighted] = useState<HotspotId | null>(null);
  const { display, urgent } = useGameClock();

  const flashlightOn = game.selectedItem === 'uvLight';
  const uvSolved = game.solved.includes('uvReveal');

  function revealWithUv() {
    if (!uvSolved) apply('uvLight', 'painting');
  }

  function moveBeam(event: PointerEvent<HTMLDivElement>) {
    if (!flashlightOn) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const fingerOffset = event.pointerType === 'touch' ? TOUCH_OFFSET : 0;
    const point = {
      x: ((event.clientX - rect.left) / rect.width) * SCENE_WIDTH,
      y: ((event.clientY - rect.top) / rect.height) * SCENE_HEIGHT - fingerOffset,
    };
    setBeamPosition(point);
    if (isInside(point, HOTSPOT_AREAS.painting)) revealWithUv();
  }

  function handleClick(hotspotId: HotspotId) {
    if (flashlightOn && hotspotId === 'painting') {
      setBeamPosition(centerOf(HOTSPOT_AREAS.painting));
      revealWithUv();
      return;
    }

    const puzzleId = HOTSPOTS[hotspotId].puzzle;
    if (puzzleId && canAttempt(game, puzzleId)) {
      if (game.selectedItem) select(null);
      onOpenPuzzle(puzzleId);
      return;
    }

    if (flashlightOn) return;

    if (game.selectedItem) {
      apply(game.selectedItem, hotspotId);
      select(null);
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
    <div className="flex h-full flex-col justify-center sm:[container-type:size]">
      <div className="overflow-x-auto">
        <div
          onPointerMove={moveBeam}
          onPointerDown={moveBeam}
          className={`relative mx-auto aspect-[16/10] w-full max-w-5xl min-w-[640px] overflow-hidden rounded-xl border border-neutral-800 sm:w-[min(100cqw,calc(100cqh*1.6))] sm:min-w-0 ${
            flashlightOn ? 'cursor-crosshair touch-none' : ''
          }`}
        >
          <RoomArt
            noteFound={game.searched.includes('bookshelf')}
            drawerOpen={game.solved.includes('symbolLock')}
            safeOpen={game.solved.includes('safeDial')}
            powered={game.solved.includes('backupPower')}
            escaped={game.solved.includes('exitDoor')}
            beam={flashlightOn ? beamPosition : null}
            highlighted={flashlightOn ? null : highlighted}
            clock={display}
            urgent={urgent}
          />
          {Object.values(HOTSPOTS).map((hotspot) => (
            <Hotspot
              key={hotspot.id}
              label={hotspot.label}
              done={isDone(hotspot.id)}
              style={toPercent(HOTSPOT_AREAS[hotspot.id])}
              onClick={() => handleClick(hotspot.id)}
              onHighlight={(on) => setHighlighted(on ? hotspot.id : null)}
            />
          ))}
        </div>
      </div>
      <p className="mt-2 text-center text-xs text-neutral-500 sm:hidden">
        {flashlightOn ? 'Drag your finger to move the light.' : 'Swipe sideways to look around the room.'}
      </p>
    </div>
  );
}
