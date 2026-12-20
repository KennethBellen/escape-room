export const VANISHING_POINT = { x: 800, y: 430 };
const FOCAL = 3.2;

export const BACK_WALL = { left: 320, right: 1280, top: 110, bottom: 690 };

export type Vec3 = [x: number, y: number, z: number];

export function scaleAt(z: number) {
  return 1 / (1 - z / FOCAL);
}

export function project(x: number, y: number, z: number) {
  const scale = scaleAt(z);
  return {
    x: VANISHING_POINT.x + (x - VANISHING_POINT.x) * scale,
    y: VANISHING_POINT.y + (y - VANISHING_POINT.y) * scale,
  };
}

export function points(...corners: Vec3[]) {
  return corners
    .map(([x, y, z]) => {
      const p = project(x, y, z);
      return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
    })
    .join(' ');
}

export function front(x1: number, y1: number, x2: number, y2: number, z: number): Vec3[] {
  return [
    [x1, y1, z],
    [x2, y1, z],
    [x2, y2, z],
    [x1, y2, z],
  ];
}

export function onFloor(x1: number, x2: number, z1: number, z2: number, y: number): Vec3[] {
  return [
    [x1, y, z1],
    [x2, y, z1],
    [x2, y, z2],
    [x1, y, z2],
  ];
}

export function onLeftWall(y1: number, y2: number, z1: number, z2: number): Vec3[] {
  return [
    [BACK_WALL.left, y1, z1],
    [BACK_WALL.left, y1, z2],
    [BACK_WALL.left, y2, z2],
    [BACK_WALL.left, y2, z1],
  ];
}

export function onRightWall(y1: number, y2: number, z1: number, z2: number): Vec3[] {
  return [
    [BACK_WALL.right, y1, z1],
    [BACK_WALL.right, y1, z2],
    [BACK_WALL.right, y2, z2],
    [BACK_WALL.right, y2, z1],
  ];
}

export function screenBounds(corners: Vec3[], padding = 0) {
  const projected = corners.map(([x, y, z]) => project(x, y, z));
  const xs = projected.map((p) => p.x);
  const ys = projected.map((p) => p.y);
  const left = Math.min(...xs) - padding;
  const top = Math.min(...ys) - padding;
  return {
    x: left,
    y: top,
    width: Math.max(...xs) + padding - left,
    height: Math.max(...ys) + padding - top,
  };
}
