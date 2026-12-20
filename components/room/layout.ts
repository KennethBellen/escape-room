import type { HotspotId } from '@/game/types';
import { BACK_WALL, front, onLeftWall, onRightWall, screenBounds, type Vec3 } from './perspective';

export interface Area {
  x: number;
  y: number;
  width: number;
  height: number;
}

export const SCENE_WIDTH = 1600;
export const SCENE_HEIGHT = 1000;

function rotateOnWall(corners: Vec3[], degrees: number): Vec3[] {
  const cx = corners.reduce((sum, [x]) => sum + x, 0) / corners.length;
  const cy = corners.reduce((sum, [, y]) => sum + y, 0) / corners.length;
  const angle = (degrees * Math.PI) / 180;
  return corners.map(([x, y, z]) => [
    cx + (x - cx) * Math.cos(angle) - (y - cy) * Math.sin(angle),
    cy + (x - cx) * Math.sin(angle) + (y - cy) * Math.cos(angle),
    z,
  ]);
}

export const PAINTING = { top: 262, bottom: 412, far: 0.44, near: 1.02 };

export const NOTE_TILT = 'rotate(-12 562 434)';

export const NOTE_CORNERS = rotateOnWall(front(546, 412, 578, 456, 0.37), -12);

export const HOTSPOT_AREAS: Record<HotspotId, Area> = {
  bookshelf: screenBounds(NOTE_CORNERS, 14),
  painting: screenBounds(onLeftWall(PAINTING.top, PAINTING.bottom, PAINTING.far, PAINTING.near)),
  drawer: screenBounds(front(855, 558, 1005, 628, 1.13), 8),
  safe: screenBounds(front(960, 230, 1120, 390, 0.28)),
  powerPanel: screenBounds(front(1170, 330, 1250, 470, 0.15), 6),
  door: screenBounds(onRightWall(330, BACK_WALL.bottom, 0.35, 0.95)),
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
