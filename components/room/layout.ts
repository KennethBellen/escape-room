import type { HotspotId } from '@/game/types';

export interface Area {
  x: number;
  y: number;
  width: number;
  height: number;
}

export const SCENE_WIDTH = 1600;
export const SCENE_HEIGHT = 1000;

export const HOTSPOT_AREAS: Record<HotspotId, Area> = {
  bookshelf: { x: 272, y: 300, width: 92, height: 104 },
  painting: { x: 470, y: 120, width: 320, height: 240 },
  drawer: { x: 610, y: 876, width: 380, height: 116 },
  safe: { x: 896, y: 146, width: 208, height: 208 },
  fuseBoxPanel: { x: 1126, y: 296, width: 128, height: 208 },
  door: { x: 1296, y: 106, width: 248, height: 538 },
};

export function toPercent(area: Area) {
  return {
    left: `${(area.x / SCENE_WIDTH) * 100}%`,
    top: `${(area.y / SCENE_HEIGHT) * 100}%`,
    width: `${(area.width / SCENE_WIDTH) * 100}%`,
    height: `${(area.height / SCENE_HEIGHT) * 100}%`,
  };
}

export interface Point {
  x: number;
  y: number;
}

export function isInside(point: Point, area: Area) {
  return (
    point.x >= area.x &&
    point.x <= area.x + area.width &&
    point.y >= area.y &&
    point.y <= area.y + area.height
  );
}

export function centerOf(area: Area): Point {
  return { x: area.x + area.width / 2, y: area.y + area.height / 2 };
}
