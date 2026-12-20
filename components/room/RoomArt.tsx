import type { ReactNode } from 'react';
import type { HotspotId } from '@/game/types';
import { ShelfNote, TORN_NOTE_SHAPE } from '@/components/items/tornNote';
import { NOTE_TILT, PAINTING, SCENE_HEIGHT, SCENE_WIDTH, type Point } from './layout';
import {
  BACK_WALL,
  front,
  onFloor,
  onLeftWall,
  onRightWall,
  points,
  project,
  scaleAt,
  VANISHING_POINT,
  type Vec3,
} from './perspective';

export interface RoomArtProps {
  noteFound: boolean;
  drawerOpen: boolean;
  safeOpen: boolean;
  powered: boolean;
  escaped: boolean;
  beam: Point | null;
  highlighted: HotspotId | null;
  clock: string;
  urgent: boolean;
}

const INK = '#0b0f1a';
const BEAM_RADIUS = 120;
const FAR = 2.2;
const FLOOR = BACK_WALL.bottom;
const { left: L, right: R, top: T } = BACK_WALL;

interface Material {
  front: string;
  top: string;
  side: string;
  bottom: string;
  grain?: boolean;
}

const WOOD: Material = { front: 'url(#wood)', top: '#b47e58', side: '#5a3925', bottom: '#43291a', grain: true };
const STEEL: Material = { front: 'url(#steel)', top: '#c3ccda', side: '#4b5466', bottom: '#373e4c' };
const DARK: Material = { front: '#151a26', top: '#3a4256', side: '#202634', bottom: '#11151f' };
const FRAME: Material = { front: 'url(#gold)', top: '#e0b96d', side: '#7c5a2a', bottom: '#5e4320' };

function Solid({
  x1,
  y1,
  x2,
  y2,
  z1,
  z2,
  material,
}: {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  z1: number;
  z2: number;
  material: Material;
}) {
  const { x: vx, y: vy } = VANISHING_POINT;
  const face = front(x1, y1, x2, y2, z2);
  return (
    <g stroke={INK} strokeWidth="2.5" strokeLinejoin="round">
      {y1 > vy && (
        <polygon points={points([x1, y1, z1], [x2, y1, z1], [x2, y1, z2], [x1, y1, z2])} fill={material.top} />
      )}
      {y2 < vy && (
        <polygon points={points([x1, y2, z1], [x2, y2, z1], [x2, y2, z2], [x1, y2, z2])} fill={material.bottom} />
      )}
      {x1 > vx && (
        <polygon points={points([x1, y1, z1], [x1, y2, z1], [x1, y2, z2], [x1, y1, z2])} fill={material.side} />
      )}
      {x2 < vx && (
        <polygon points={points([x2, y1, z1], [x2, y2, z1], [x2, y2, z2], [x2, y1, z2])} fill={material.side} />
      )}
      <polygon points={points(...face)} fill={material.front} />
      {material.grain && <polygon points={points(...face)} fill="url(#grain)" stroke="none" />}
      <polyline
        points={points([x1 + 3, y2 - 3, z2], [x1 + 3, y1 + 3, z2], [x2 - 3, y1 + 3, z2])}
        fill="none"
        stroke="#fff"
        strokeOpacity="0.18"
        strokeWidth="2"
      />
    </g>
  );
}

/** Draws children on a flat surface facing the viewer at depth z, so details can use plain world coordinates. */
function Plane({ z, children }: { z: number; children: ReactNode }) {
  const s = scaleAt(z);
  const { x, y } = VANISHING_POINT;
  return <g transform={`matrix(${s} 0 0 ${s} ${x - x * s} ${y - y * s})`}>{children}</g>;
}

/** Draws children on the right wall: u runs from back (z1) to front (z2), v runs from y1 down to y2. */
function RightWallSign({
  y1,
  y2,
  z1,
  z2,
  width,
  height,
  children,
}: {
  y1: number;
  y2: number;
  z1: number;
  z2: number;
  width: number;
  height: number;
  children: ReactNode;
}) {
  const origin = project(R, y1, z1);
  const across = project(R, y1, z2);
  const down = project(R, y2, z1);
  const matrix = [
    (across.x - origin.x) / width,
    (across.y - origin.y) / width,
    (down.x - origin.x) / height,
    (down.y - origin.y) / height,
    origin.x,
    origin.y,
  ];
  return <g transform={`matrix(${matrix.join(' ')})`}>{children}</g>;
}

function WallShadow({ x1, y1, x2, y2 }: { x1: number; y1: number; x2: number; y2: number }) {
  return <polygon points={points(...front(x1 + 14, y1 + 16, x2 + 18, y2 + 22, 0))} fill="#000" opacity="0.4" filter="url(#soft)" />;
}

function FloorShadow({ x1, x2, z1, z2 }: { x1: number; x2: number; z1: number; z2: number }) {
  return <polygon points={points(...onFloor(x1 - 16, x2 + 30, z1 - 0.03, z2 + 0.06, FLOOR))} fill="#000" opacity="0.45" filter="url(#soft)" />;
}

function Screw({ x, y }: { x: number; y: number }) {
  return (
    <g>
      <circle cx={x} cy={y} r="3.2" fill="#d5dbe5" stroke={INK} strokeWidth="1.2" />
      <line x1={x - 2} y1={y + 1} x2={x + 2} y2={y - 1} stroke="#6b7588" strokeWidth="1" />
    </g>
  );
}

function Defs({ beam }: { beam: Point | null }) {
  return (
    <defs>
      <linearGradient id="back-wall" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#3b4868" />
        <stop offset="100%" stopColor="#2b3550" />
      </linearGradient>
      <linearGradient id="left-wall" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stopColor="#1c2436" />
        <stop offset="100%" stopColor="#303c57" />
      </linearGradient>
      <linearGradient id="right-wall" x1="1" y1="0" x2="0" y2="0">
        <stop offset="0%" stopColor="#192032" />
        <stop offset="100%" stopColor="#2c3752" />
      </linearGradient>
      <linearGradient id="floor" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#252e44" />
        <stop offset="100%" stopColor="#121725" />
      </linearGradient>
      <linearGradient id="ceiling" x1="0" y1="1" x2="0" y2="0">
        <stop offset="0%" stopColor="#1d2538" />
        <stop offset="100%" stopColor="#111727" />
      </linearGradient>
      <linearGradient id="wall-base-shade" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#000" stopOpacity="0" />
        <stop offset="100%" stopColor="#000" stopOpacity="0.45" />
      </linearGradient>
      <linearGradient id="corner-shade-left" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stopColor="#000" stopOpacity="0.4" />
        <stop offset="100%" stopColor="#000" stopOpacity="0" />
      </linearGradient>
      <linearGradient id="corner-shade-right" x1="1" y1="0" x2="0" y2="0">
        <stop offset="0%" stopColor="#000" stopOpacity="0.4" />
        <stop offset="100%" stopColor="#000" stopOpacity="0" />
      </linearGradient>
      <linearGradient id="wood" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#a06d48" />
        <stop offset="100%" stopColor="#6d452e" />
      </linearGradient>
      <pattern id="grain" width="140" height="16" patternUnits="userSpaceOnUse">
        <path d="M0 4 C35 1 70 7 140 4" fill="none" stroke="#3b2416" strokeOpacity="0.35" strokeWidth="1.3" />
        <path d="M0 11 C45 14 90 8 140 11" fill="none" stroke="#3b2416" strokeOpacity="0.22" strokeWidth="1" />
        <path d="M30 8 C40 6 52 6 60 8" fill="none" stroke="#2a180d" strokeOpacity="0.25" strokeWidth="1" />
      </pattern>
      <linearGradient id="steel" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#b3bccb" />
        <stop offset="35%" stopColor="#d3dae5" />
        <stop offset="65%" stopColor="#8b96a9" />
        <stop offset="100%" stopColor="#626c80" />
      </linearGradient>
      <linearGradient id="steel-dark" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#8f9aad" />
        <stop offset="50%" stopColor="#aab3c2" />
        <stop offset="100%" stopColor="#58627a" />
      </linearGradient>
      <radialGradient id="dial-face" cx="40%" cy="35%" r="70%">
        <stop offset="0%" stopColor="#4b5568" />
        <stop offset="100%" stopColor="#141a26" />
      </radialGradient>
      <linearGradient id="gold" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#e2b766" />
        <stop offset="50%" stopColor="#b98a43" />
        <stop offset="100%" stopColor="#7d5a27" />
      </linearGradient>
      <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#101a33" />
        <stop offset="55%" stopColor="#2c4774" />
        <stop offset="100%" stopColor="#d9915f" />
      </linearGradient>
      <linearGradient id="far-hills" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#4a5f86" />
        <stop offset="100%" stopColor="#2b3a5a" />
      </linearGradient>
      <linearGradient id="near-hills" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#24324d" />
        <stop offset="100%" stopColor="#141d30" />
      </linearGradient>
      <linearGradient id="lake" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#c58456" />
        <stop offset="100%" stopColor="#253a5c" />
      </linearGradient>
      <radialGradient id="moon-glow">
        <stop offset="0%" stopColor="#fff7e0" stopOpacity="0.7" />
        <stop offset="100%" stopColor="#fff7e0" stopOpacity="0" />
      </radialGradient>
      <radialGradient id="globe" cx="35%" cy="30%" r="75%">
        <stop offset="0%" stopColor="#6aa7e8" />
        <stop offset="100%" stopColor="#1e4f8f" />
      </radialGradient>
      <linearGradient id="pot" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stopColor="#7a3a1f" />
        <stop offset="35%" stopColor="#d77a4b" />
        <stop offset="70%" stopColor="#a5532f" />
        <stop offset="100%" stopColor="#5e2a15" />
      </linearGradient>
      <linearGradient id="leaf" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#5ccc8a" />
        <stop offset="100%" stopColor="#21613f" />
      </linearGradient>
      <linearGradient id="leaf-dark" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#3fa86c" />
        <stop offset="100%" stopColor="#174a2f" />
      </linearGradient>
      <linearGradient id="door" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#425473" />
        <stop offset="100%" stopColor="#2f3d56" />
      </linearGradient>
      <linearGradient id="glass" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#273a58" />
        <stop offset="100%" stopColor="#0f1828" />
      </linearGradient>
      <linearGradient id="mug" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stopColor="#9aa7ba" />
        <stop offset="40%" stopColor="#eef2f7" />
        <stop offset="100%" stopColor="#8592a6" />
      </linearGradient>
      <radialGradient id="lens" cx="35%" cy="30%" r="80%">
        <stop offset="0%" stopColor="#e0f2fe" stopOpacity="0.9" />
        <stop offset="100%" stopColor="#7dd3fc" stopOpacity="0.25" />
      </radialGradient>
      <radialGradient id="beacon" cx="40%" cy="30%" r="70%">
        <stop offset="0%" stopColor="#fecaca" />
        <stop offset="45%" stopColor="#ef4444" />
        <stop offset="100%" stopColor="#7f1d1d" />
      </radialGradient>
      <radialGradient id="light-pool" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#fde68a" stopOpacity="0.28" />
        <stop offset="100%" stopColor="#fde68a" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="lamp-cone" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#fde68a" stopOpacity="0.45" />
        <stop offset="100%" stopColor="#fde68a" stopOpacity="0" />
      </linearGradient>
      <pattern id="hazard" width="16" height="16" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <rect width="16" height="16" fill="#facc15" />
        <rect width="8" height="16" fill="#1f2937" />
      </pattern>
      <radialGradient id="alarm" cx="28%" cy="10%" r="80%">
        <stop offset="0%" stopColor="#ef4444" stopOpacity="0.38" />
        <stop offset="100%" stopColor="#ef4444" stopOpacity="0" />
      </radialGradient>
      <radialGradient id="beam-edge">
        <stop offset="55%" stopColor="#000" />
        <stop offset="100%" stopColor="#fff" />
      </radialGradient>
      <mask id="beam-hole">
        <rect width={SCENE_WIDTH} height={SCENE_HEIGHT} fill="#fff" />
        {beam && <circle cx={beam.x} cy={beam.y} r={BEAM_RADIUS} fill="url(#beam-edge)" />}
      </mask>
      {beam && (
        <clipPath id="beam-clip">
          <circle cx={beam.x} cy={beam.y} r={BEAM_RADIUS} />
        </clipPath>
      )}
      <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur stdDeviation="7" result="blur" />
        <feMerge>
          <feMergeNode in="blur" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
      <filter id="soft" x="-20%" y="-20%" width="140%" height="140%">
        <feGaussianBlur stdDeviation="10" />
      </filter>
    </defs>
  );
}

function RoomShell({ powered }: { powered: boolean }) {
  const ceilingLines = [440, 560, 680, 800, 920, 1040, 1160];
  return (
    <g>
      <polygon points={points([L, T, 0], [R, T, 0], [R, T, FAR], [L, T, FAR])} fill="url(#ceiling)" />
      <g stroke="#0d1220" strokeWidth="2" opacity="0.8">
        {ceilingLines.map((x) => {
          const a = project(x, T, 0);
          const b = project(x, T, FAR);
          return <line key={x} x1={a.x} y1={a.y} x2={b.x} y2={b.y} />;
        })}
        {[0.3, 0.7, 1.2].map((z) => {
          const a = project(L, T, z);
          const b = project(R, T, z);
          return <line key={z} x1={a.x} y1={a.y} x2={b.x} y2={b.y} />;
        })}
      </g>
      <polygon points={points([L, T, 0], [L, FLOOR, 0], [L, FLOOR, FAR], [L, T, FAR])} fill="url(#left-wall)" />
      <polygon points={points([R, T, 0], [R, FLOOR, 0], [R, FLOOR, FAR], [R, T, FAR])} fill="url(#right-wall)" />
      <polygon points={points([L, FLOOR, 0], [R, FLOOR, 0], [R, FLOOR, FAR], [L, FLOOR, FAR])} fill="url(#floor)" />
      <polygon points={points(...front(L, T, R, FLOOR, 0))} fill="url(#back-wall)" stroke={INK} strokeWidth="3" />

      <g stroke="#2a3550" strokeWidth="2">
        {[480, 640, 800, 960, 1120].map((x) => (
          <line key={x} x1={x} y1={T + 4} x2={x} y2={516} />
        ))}
      </g>
      <g stroke="#45537a" strokeWidth="1.5" opacity="0.5">
        {[482, 642, 802, 962, 1122].map((x) => (
          <line key={x} x1={x} y1={T + 4} x2={x} y2={516} />
        ))}
      </g>

      <polygon points={points(...front(L, 520, R, FLOOR, 0))} fill="#26304a" />
      <g fill="none" strokeWidth="2.5">
        {[330, 490, 650, 810, 970, 1130].map((x) => (
          <g key={x}>
            <rect x={x + 8} y="538" width="134" height="114" stroke="#1a2237" />
            <polyline points={`${x + 9},651 ${x + 141},651 ${x + 141},539`} stroke="#3a4766" />
          </g>
        ))}
      </g>
      <polygon points={points([L, 520, 0], [L, FLOOR, 0], [L, FLOOR, FAR], [L, 520, FAR])} fill="#1d2538" />
      <polygon points={points([R, 520, 0], [R, FLOOR, 0], [R, FLOOR, FAR], [R, 520, FAR])} fill="#1a2133" />
      <polyline points={points([L, 520, FAR], [L, 520, 0], [R, 520, 0], [R, 520, FAR])} fill="none" stroke="#4a5878" strokeWidth="5" />
      <polyline points={points([L, 516, FAR], [L, 516, 0], [R, 516, 0], [R, 516, FAR])} fill="none" stroke="#6474a0" strokeWidth="1.5" opacity="0.6" />
      <polyline points={points([L, 672, FAR], [L, 672, 0], [R, 672, 0], [R, 672, FAR])} fill="none" stroke="#111624" strokeWidth="7" />

      <rect x={L} y={T} width="40" height={FLOOR - T} fill="url(#corner-shade-left)" />
      <rect x={R - 40} y={T} width="40" height={FLOOR - T} fill="url(#corner-shade-right)" />
      <rect x={L} y={FLOOR - 70} width={R - L} height="70" fill="url(#wall-base-shade)" />

      <g stroke="#2d3852" strokeWidth="2">
        {[440, 560, 680, 800, 920, 1040, 1160].map((x) => {
          const a = project(x, FLOOR, 0);
          const b = project(x, FLOOR, FAR);
          return <line key={x} x1={a.x} y1={a.y} x2={b.x} y2={b.y} />;
        })}
        {[0.2, 0.45, 0.75, 1.1, 1.5].map((z) => {
          const a = project(L, FLOOR, z);
          const b = project(R, FLOOR, z);
          return <line key={z} x1={a.x} y1={a.y} x2={b.x} y2={b.y} />;
        })}
      </g>
      <polygon points={points(...onFloor(L, R, 0, 0.14, FLOOR))} fill="#000" opacity="0.25" filter="url(#soft)" />

      {powered && (
        <ellipse
          cx={project(800, FLOOR, 1.1).x}
          cy={project(800, FLOOR, 1.1).y}
          rx="520"
          ry="120"
          fill="url(#light-pool)"
        />
      )}
    </g>
  );
}

function Rug() {
  const fringe = [];
  for (let x = 480; x <= 1120; x += 16) {
    const a = project(x, FLOOR, 1.45);
    const b = project(x, FLOOR, 1.5);
    fringe.push(<line key={x} x1={a.x} y1={a.y} x2={b.x} y2={b.y} />);
  }
  const center = (x: number, z: number) => project(x, FLOOR, z);
  const diamond = [center(800, 0.78), center(930, 1.0), center(800, 1.22), center(670, 1.0)];
  return (
    <g>
      <g stroke="#c9a26b" strokeWidth="2.5" opacity="0.7">
        {fringe}
      </g>
      <polygon points={points(...onFloor(470, 1130, 0.55, 1.45, FLOOR))} fill="#5a2a35" stroke={INK} strokeWidth="3" />
      <polygon points={points(...onFloor(500, 1100, 0.62, 1.38, FLOOR))} fill="none" stroke="#c9a26b" strokeWidth="4" opacity="0.6" />
      <polygon points={points(...onFloor(520, 1080, 0.67, 1.33, FLOOR))} fill="#4a2230" />
      <polygon points={diamond.map((p) => `${p.x},${p.y}`).join(' ')} fill="#6e3442" stroke="#c9a26b" strokeWidth="3" opacity="0.8" />
      <polygon
        points={[center(800, 0.9), center(865, 1.0), center(800, 1.1), center(735, 1.0)].map((p) => `${p.x},${p.y}`).join(' ')}
        fill="#c9a26b"
        opacity="0.45"
      />
    </g>
  );
}

function Vent() {
  return (
    <g>
      <polygon points={points([L, 136, 0.52], [L, 136, 0.96], [L, 206, 0.96], [L, 206, 0.52])} fill="#3a4662" stroke={INK} strokeWidth="3" />
      <polygon points={points([L, 143, 0.56], [L, 143, 0.92], [L, 199, 0.92], [L, 199, 0.56])} fill="#141a29" />
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <polyline points={points([L, 151 + i * 17, 0.57], [L, 151 + i * 17, 0.91])} stroke="#4f5d7d" strokeWidth="6" />
          <polyline points={points([L, 154 + i * 17, 0.57], [L, 154 + i * 17, 0.91])} stroke="#0b0f1a" strokeWidth="2" />
        </g>
      ))}
    </g>
  );
}

function CeilingLight({ powered }: { powered: boolean }) {
  return (
    <g>
      {powered && (
        <polygon
          points={points([720, T, 0.95], [880, T, 0.95], [1040, 530, 1.15], [650, 530, 1.15])}
          fill="url(#lamp-cone)"
          opacity="0.7"
        />
      )}
      <polygon points={points([706, T, 0.47], [894, T, 0.47], [894, T, 0.98], [706, T, 0.98])} fill="#3a4358" stroke={INK} strokeWidth="3" />
      <polygon
        points={points([722, T, 0.54], [878, T, 0.54], [878, T, 0.91], [722, T, 0.91])}
        fill={powered ? '#fef3c7' : '#2b3346'}
        filter={powered ? 'url(#glow)' : undefined}
      />
      <g stroke={powered ? '#e8d9a8' : '#1c2333'} strokeWidth="2">
        {[0.66, 0.78].map((z) => (
          <polyline key={z} points={points([722, T, z], [878, T, z])} />
        ))}
        {[774, 826].map((x) => (
          <polyline key={x} points={points([x, T, 0.54], [x, T, 0.91])} />
        ))}
      </g>
    </g>
  );
}

function Beacon({ powered }: { powered: boolean }) {
  const dome = project(495, 160, 0.06);
  return (
    <g>
      <Solid x1={466} y1={124} x2={524} y2={146} z1={0} z2={0.06} material={DARK} />
      <ellipse cx={dome.x} cy={dome.y - 2} rx="21" ry="5" fill="#2a3245" stroke={INK} strokeWidth="2" />
      <path
        d={`M${dome.x - 18} ${dome.y - 2} A18 20 0 0 1 ${dome.x + 18} ${dome.y - 2} Z`}
        transform={`rotate(180 ${dome.x} ${dome.y - 2})`}
        fill={powered ? '#5b1717' : 'url(#beacon)'}
        stroke={INK}
        strokeWidth="2.5"
        filter={powered ? undefined : 'url(#glow)'}
      />
      <ellipse cx={dome.x - 6} cy={dome.y + 6} rx="4" ry="6" fill="#fff" opacity={powered ? 0.15 : 0.5} />
    </g>
  );
}

/** Places the 100 × 138 note shape over its spot on the bookshelf. */
const NOTE_PLACEMENT = 'translate(546 412) scale(0.32)';

const SHELF_ROWS = [
  {
    bottom: 390,
    books: [
      { w: 22, h: 108, color: '#b83a3a' },
      { w: 26, h: 98, color: '#3567a8' },
      { w: 19, h: 112, color: '#3f8f5a' },
      { w: 24, h: 92, color: '#c9902f' },
      { w: 18, h: 104, color: '#5b6678' },
    ],
  },
  {
    bottom: 520,
    books: [
      { w: 24, h: 100, color: '#3f8f5a' },
      { w: 20, h: 90, color: '#c9902f' },
      { w: 26, h: 108, color: '#7a52c4' },
      { w: 22, h: 96, color: '#5b6678' },
      { w: 20, h: 104, color: '#b83a3a' },
      { w: 24, h: 92, color: '#3567a8' },
    ],
  },
  {
    bottom: 675,
    books: [
      { w: 26, h: 128, color: '#7a52c4' },
      { w: 22, h: 118, color: '#5b6678' },
      { w: 24, h: 134, color: '#b83a3a' },
      { w: 20, h: 122, color: '#3567a8' },
      { w: 28, h: 130, color: '#3f8f5a' },
      { w: 22, h: 116, color: '#c9902f' },
    ],
  },
];

function Book({ x, bottom, w, h, color, tilt = 0 }: { x: number; bottom: number; w: number; h: number; color: string; tilt?: number }) {
  const top = bottom - h;
  return (
    <g transform={tilt ? `rotate(${tilt} ${x + w} ${bottom})` : undefined}>
      <rect x={x} y={top} width={w} height={h} rx="2" fill={color} stroke={INK} strokeWidth="2" />
      <rect x={x + 2} y={top + 2} width="4" height={h - 4} fill="#fff" opacity="0.18" />
      <rect x={x + w - 6} y={top + 2} width="4" height={h - 4} fill="#000" opacity="0.22" />
      <line x1={x + 2} y1={top + 10} x2={x + w - 2} y2={top + 10} stroke="#f6d58e" strokeWidth="2" opacity="0.8" />
      <line x1={x + 2} y1={bottom - 10} x2={x + w - 2} y2={bottom - 10} stroke="#f6d58e" strokeWidth="2" opacity="0.8" />
      <rect x={x + 5} y={top + h * 0.3} width={w - 10} height={h * 0.18} rx="1" fill="#f3e9cf" opacity="0.75" />
    </g>
  );
}

function Bookshelf({ noteFound }: { noteFound: boolean }) {
  return (
    <g>
      <WallShadow x1={380} y1={250} x2={600} y2={FLOOR} />
      <Solid x1={380} y1={250} x2={600} y2={FLOOR} z1={0} z2={0.35} material={WOOD} />
      <Solid x1={372} y1={240} x2={608} y2={252} z1={0} z2={0.38} material={WOOD} />
      <Plane z={0.35}>
        <rect x="395" y="265" width="190" height="410" fill="#2a190f" stroke={INK} strokeWidth="2" />
        {[265, 402, 532].map((y) => (
          <rect key={y} x="395" y={y} width="190" height="28" fill="#000" opacity="0.35" />
        ))}
      </Plane>
      <Plane z={0.33}>
        {SHELF_ROWS.map((row, rowIndex) => {
          let x = 402;
          return (
            <g key={rowIndex}>
              {row.books.map((book, i) => {
                const node = <Book key={i} x={x} bottom={row.bottom} {...book} />;
                x += book.w + 2;
                return node;
              })}
            </g>
          );
        })}
        <Book x={559} bottom={675} w={22} h={120} color="#c25b3a" tilt={-14} />
        <g>
          <rect x="548" y="507" width="34" height="13" rx="2" fill="#3567a8" stroke={INK} strokeWidth="2" />
          <rect x="551" y="494" width="30" height="13" rx="2" fill="#c9902f" stroke={INK} strokeWidth="2" />
          <line x1="552" y1="513" x2="579" y2="513" stroke="#f3e9cf" strokeWidth="2" opacity="0.6" />
        </g>
        <g>
          <rect x="533" y="380" width="24" height="10" rx="2" fill="#8a5a2b" stroke={INK} strokeWidth="2" />
          <line x1="545" y1="380" x2="545" y2="370" stroke="#8a5a2b" strokeWidth="4" />
          <path d="M519 343 A27 27 0 0 1 572 350" fill="none" stroke="#c9a26b" strokeWidth="3" />
          <circle cx="545" cy="345" r="25" fill="url(#globe)" stroke={INK} strokeWidth="2.5" />
          <path d="M530 335 C538 328 548 332 552 338 C556 346 546 350 540 356 C534 352 528 344 530 335Z" fill="#59b27a" opacity="0.9" />
          <path d="M556 352 C562 348 568 352 566 360 C560 364 555 360 556 352Z" fill="#59b27a" opacity="0.9" />
          <ellipse cx="536" cy="334" rx="7" ry="4" fill="#fff" opacity="0.35" />
        </g>
      </Plane>
      <Plane z={0.35}>
        {[390, 520].map((y) => (
          <g key={y}>
            <rect x="395" y={y} width="190" height="12" fill="#a06f4c" stroke={INK} strokeWidth="2" />
            <rect x="395" y={y} width="190" height="12" fill="url(#grain)" />
            <line x1="397" y1={y + 2.5} x2="583" y2={y + 2.5} stroke="#fff" strokeOpacity="0.2" strokeWidth="1.5" />
          </g>
        ))}
        <rect x="372" y="672" width="236" height="18" fill="#5a3925" stroke={INK} strokeWidth="2" />
      </Plane>
      {!noteFound && (
        <g>
          <Plane z={0.37}>
            <g transform={`${NOTE_TILT} ${NOTE_PLACEMENT}`}>
              <ShelfNote ink={INK} />
            </g>
          </Plane>
        </g>
      )}
    </g>
  );
}

/** Maps a flat drawing (box x, y, width, height) onto the left wall between two depths. */
function leftWallMatrix(box: { x: number; y: number; width: number; height: number }, y1: number, y2: number, zLeft: number, zRight: number) {
  const origin = project(L, y1, zLeft);
  const across = project(L, y1, zRight);
  const down = project(L, y2, zLeft);
  const a = (across.x - origin.x) / box.width;
  const b = (across.y - origin.y) / box.width;
  const c = (down.x - origin.x) / box.height;
  const d = (down.y - origin.y) / box.height;
  return [a, b, c, d, origin.x - a * box.x - c * box.y, origin.y - b * box.x - d * box.y].join(' ');
}

const CANVAS_BOX = { x: 676, y: 206, width: 208, height: 148 };
const FRAME_DEPTH = 8;

function Painting() {
  const { top, bottom, far, near } = PAINTING;
  const out = L + FRAME_DEPTH;
  const canvas = { top: top + 15, bottom: bottom - 15, left: near - 0.055, right: far + 0.045 };
  const canvasCorners = onLeftWall(canvas.top, canvas.bottom, canvas.right, canvas.left).map(
    ([, y, z]): Vec3 => [out, y, z],
  );
  const onFrame = (y1: number, y2: number, z1: number, z2: number): Vec3[] =>
    onLeftWall(y1, y2, z1, z2).map(([, y, z]): Vec3 => [out, y, z]);
  return (
    <g stroke={INK} strokeLinejoin="round">
      <polygon points={points(...onLeftWall(top + 14, bottom + 20, far - 0.02, near - 0.03))} fill="#000" opacity="0.4" stroke="none" filter="url(#soft)" />
      <polygon points={points([L, bottom, far], [L, bottom, near], [out, bottom, near], [out, bottom, far])} fill="#5e4320" strokeWidth="2" />
      <polygon points={points([L, top, near], [L, bottom, near], [out, bottom, near], [out, top, near])} fill="#7c5a2a" strokeWidth="2" />
      <polygon points={points(...onFrame(top, bottom, far, near))} fill="url(#gold)" strokeWidth="2.5" />
      <polygon points={points(...onFrame(top + 7, bottom - 7, far + 0.02, near - 0.025))} fill="none" stroke="#5e4320" strokeWidth="2.5" />
      <polygon points={points(...onFrame(top + 10, bottom - 10, far + 0.03, near - 0.04))} fill="none" stroke="#f3d08a" strokeWidth="1.5" opacity="0.7" />
      <clipPath id="canvas-clip">
        <polygon points={points(...canvasCorners)} />
      </clipPath>
      <g clipPath="url(#canvas-clip)" stroke="none">
        <g transform={`matrix(${leftWallMatrix(CANVAS_BOX, canvas.top, canvas.bottom, canvas.left, canvas.right)})`}>
          <rect x="676" y="206" width="208" height="148" fill="url(#sky)" />
          {[
            [700, 222],
            [730, 236],
            [762, 218],
            [796, 230],
            [870, 226],
            [714, 250],
          ].map(([x, y]) => (
            <circle key={`${x}-${y}`} cx={x} cy={y} r="1.4" fill="#fff" opacity="0.8" />
          ))}
          <circle cx="840" cy="242" r="28" fill="url(#moon-glow)" />
          <circle cx="840" cy="242" r="12" fill="#fdf3d8" />
          <circle cx="836" cy="239" r="3" fill="#e9dcb8" />
          <path d="M676 312 L712 280 L738 298 L772 262 L806 292 L836 276 L884 306 L884 330 L676 330 Z" fill="url(#far-hills)" />
          <path d="M792 270 L772 262 L782 276 Z" fill="#dbe4f3" opacity="0.8" />
          <path d="M676 330 L704 312 L736 326 L768 306 L812 330 Z" fill="url(#near-hills)" />
          <rect x="676" y="328" width="208" height="26" fill="url(#lake)" />
          <rect x="834" y="332" width="12" height="2" fill="#fdf3d8" opacity="0.8" />
          <rect x="830" y="338" width="20" height="2" fill="#fdf3d8" opacity="0.5" />
          <rect x="836" y="344" width="10" height="2" fill="#fdf3d8" opacity="0.35" />
          {[690, 706, 862, 876].map((x, i) => (
            <path key={x} d={`M${x} ${330 - (i % 2 ? 22 : 30)} L${x + 9} 330 L${x - 9} 330 Z`} fill="#0d1526" />
          ))}
        </g>
      </g>
      <polygon points={points(...canvasCorners)} fill="none" strokeWidth="2" />
    </g>
  );
}

function Safe({ open }: { open: boolean }) {
  return (
    <g>
      <WallShadow x1={960} y1={230} x2={1120} y2={390} />
      <Solid x1={960} y1={230} x2={1120} y2={390} z1={0} z2={0.28} material={STEEL} />
      {open ? (
        <g>
          <Plane z={0.28}>
            <rect x="972" y="242" width="136" height="136" fill="#05070d" stroke={INK} strokeWidth="2.5" />
            <polygon points="972,242 1108,242 1094,256 986,256" fill="#1c2232" />
            <polygon points="972,242 986,256 986,364 972,378" fill="#141a28" />
            <rect x="986" y="326" width="108" height="8" fill="#3a4358" />
          </Plane>
        </g>
      ) : (
        <Plane z={0.28}>
          <rect x="972" y="242" width="136" height="136" rx="4" fill="url(#steel-dark)" stroke={INK} strokeWidth="2.5" />
          <polyline points="974,376 974,244 1106,244" fill="none" stroke="#e5e9f0" strokeWidth="2" opacity="0.7" />
          <polyline points="974,376 1106,376 1106,244" fill="none" stroke="#3a4255" strokeWidth="2" />
          {[256, 344].map((y) => (
            <rect key={y} x="1106" y={y} width="10" height="22" rx="3" fill="url(#steel)" stroke={INK} strokeWidth="1.5" />
          ))}
          {[
            [966, 236],
            [1114, 236],
            [966, 384],
            [1114, 384],
          ].map(([x, y]) => (
            <Screw key={`${x}-${y}`} x={x} y={y} />
          ))}
          <circle cx="1040" cy="310" r="44" fill="#1f2735" stroke={INK} strokeWidth="2" />
          <circle cx="1040" cy="310" r="38" fill="url(#dial-face)" stroke="#cbd5e0" strokeWidth="3" />
          {Array.from({ length: 40 }, (_, i) => (
            <line
              key={i}
              x1="1040"
              y1="275"
              x2="1040"
              y2={i % 4 === 0 ? 284 : 280}
              stroke="#cbd5e0"
              strokeWidth={i % 4 === 0 ? 2.5 : 1.2}
              transform={`rotate(${i * 9} 1040 310)`}
            />
          ))}
          <circle cx="1040" cy="310" r="14" fill="#4a5568" stroke="#cbd5e0" strokeWidth="2" />
          <rect x="1037" y="294" width="6" height="12" rx="2" fill="#cbd5e0" />
          <polygon points="1034,262 1046,262 1040,270" fill="#ef4444" stroke={INK} strokeWidth="1" />
          <rect x="982" y="288" width="12" height="44" rx="6" fill="url(#steel)" stroke={INK} strokeWidth="2" />
          <circle cx="988" cy="292" r="7" fill="#d5dbe5" stroke={INK} strokeWidth="1.5" />
          <rect x="1018" y="362" width="44" height="9" rx="2" fill="#c9a26b" stroke={INK} strokeWidth="1" />
        </Plane>
      )}
    </g>
  );
}

/** The open safe door swings out on its right-hand hinges, so it sits in front of the power panel. */
function OpenSafeDoor() {
  const HINGE_X = 1108;
  return (
    <g stroke={INK} strokeLinejoin="round">
      <polygon
        points={points([HINGE_X, 242, 0.29], [HINGE_X, 378, 0.29], [HINGE_X, 378, 0.72], [HINGE_X, 242, 0.72])}
        fill="url(#steel-dark)"
        strokeWidth="2.5"
      />
      <polygon
        points={points([HINGE_X, 242, 0.72], [HINGE_X, 378, 0.72], [HINGE_X - 10, 378, 0.72], [HINGE_X - 10, 242, 0.72])}
        fill="#cbd5e1"
        strokeWidth="2"
      />
      <polygon
        points={points([HINGE_X, 256, 0.36], [HINGE_X, 366, 0.36], [HINGE_X, 366, 0.64], [HINGE_X, 256, 0.64])}
        fill="none"
        stroke="#3a4255"
        strokeWidth="2"
      />
      {[268, 304, 340].map((y) => (
        <polygon
          key={y}
          points={points([HINGE_X, y, 0.66], [HINGE_X, y + 12, 0.66], [HINGE_X, y + 12, 0.75], [HINGE_X, y, 0.75])}
          fill="#e5e9f0"
          strokeWidth="1.5"
        />
      ))}
      {[256, 344].map((y) => (
        <polygon
          key={`hinge-${y}`}
          points={points([HINGE_X + 2, y, 0.27], [HINGE_X + 2, y + 22, 0.27], [HINGE_X + 2, y + 22, 0.31], [HINGE_X + 2, y, 0.31])}
          fill="url(#steel)"
          strokeWidth="1.5"
        />
      ))}
    </g>
  );
}

function PowerPanel({ powered }: { powered: boolean }) {
  const conduit: Vec3[] = [
    [1210, 330, 0.08],
    [1210, T + 8, 0.08],
    [R - 8, T + 8, 0.08],
    [R - 8, T + 8, 0.235],
    [R - 8, 440, 0.235],
  ];
  return (
    <g>
      <polyline points={points(...conduit)} fill="none" stroke="#4a5568" strokeWidth="11" strokeLinejoin="round" />
      <polyline points={points(...conduit)} fill="none" stroke={powered ? '#facc15' : '#2d3748'} strokeWidth="4" strokeLinejoin="round" />
      {[160, 230, 290].map((y) => {
        const p = project(1210, y, 0.08);
        return <rect key={y} x={p.x - 9} y={p.y - 4} width="18" height="8" rx="2" fill="#6b7588" stroke={INK} strokeWidth="1.5" />;
      })}
      <WallShadow x1={1170} y1={330} x2={1250} y2={470} />
      <Solid x1={1170} y1={330} x2={1250} y2={470} z1={0} z2={0.15} material={STEEL} />
      <Plane z={0.15}>
        <rect x="1176" y="337" width="68" height="14" fill="url(#hazard)" stroke={INK} strokeWidth="1.5" />
        {[
          [1175, 358],
          [1245, 358],
          [1175, 464],
          [1245, 464],
        ].map(([x, y]) => (
          <Screw key={`${x}-${y}`} x={x} y={y} />
        ))}
        <rect x="1201" y="338" width="18" height="12" rx="2" fill="#1f2937" />
        <polygon points="1212,339 1205,345 1210,345 1207,350 1215,343 1210,343" fill="#facc15" />
        <rect x="1190" y="363" width="40" height="64" rx="3" fill="#0f1523" stroke={INK} strokeWidth="2.5" />
        <rect x="1196" y="369" width="28" height="52" rx="2" fill="#05070d" />
        <rect x="1205" y="369" width="10" height="4" fill="#b45309" />
        <rect x="1205" y="417" width="10" height="4" fill="#64748b" />
        {powered ? (
          <g>
            <rect x="1205" y="372" width="10" height="6" rx="1" fill="#cbd5e1" stroke={INK} strokeWidth="1.2" />
            <rect x="1198" y="377" width="24" height="42" rx="3" fill="#1f2937" stroke={INK} strokeWidth="1.5" />
            <rect x="1198" y="377" width="24" height="8" rx="3" fill="#16a34a" />
            <rect x="1200" y="379" width="4" height="38" fill="#fff" opacity="0.12" />
            {[390, 399, 408].map((y) => (
              <rect key={y} x="1203" y={y} width="14" height="6" rx="1" fill="#4ade80" filter="url(#glow)" />
            ))}
          </g>
        ) : (
          <rect x="1199" y="377" width="22" height="41" rx="3" fill="none" stroke="#334155" strokeWidth="1.5" strokeDasharray="4 3" />
        )}
        {[1186, 1194, 1202].map((x) => (
          <rect key={x} x={x} y="436" width="5" height="14" rx="1" fill="#1f2735" />
        ))}
        <circle
          cx="1222"
          cy="448"
          r="6"
          fill={powered ? '#22c55e' : '#ef4444'}
          filter="url(#glow)"
          className={powered ? '' : 'motion-safe:animate-pulse'}
        />
      </Plane>
    </g>
  );
}

function ExitDoor({ powered, escaped }: { powered: boolean; escaped: boolean }) {
  return (
    <g>
      <polygon points={points(...onRightWall(318, FLOOR, 0.32, 0.98))} fill="#141a28" stroke={INK} strokeWidth="3" />
      <polygon points={points(...onRightWall(322, FLOOR, 0.335, 0.965))} fill="none" stroke="#3f4d6b" strokeWidth="2" />
      {escaped ? (
        <g>
          <polygon points={points(...onRightWall(330, FLOOR, 0.35, 0.95))} fill="#f8fafc" filter="url(#glow)" />
          <polygon
            points={points([R, FLOOR, 0.35], [R, FLOOR, 0.95], [1060, FLOOR, 1.15], [1110, FLOOR, 0.32])}
            fill="#fef3c7"
            opacity="0.35"
            filter="url(#soft)"
          />
        </g>
      ) : (
        <g stroke={INK} strokeWidth="2.5">
          <polygon points={points(...onRightWall(330, FLOOR, 0.35, 0.95))} fill="url(#door)" />
          <polygon points={points(...onRightWall(366, 504, 0.44, 0.86))} fill="#1a2436" />
          <polygon points={points(...onRightWall(372, 498, 0.46, 0.84))} fill="url(#glass)" />
          <g stroke="#4b5c7d" strokeWidth="1.5" opacity="0.8">
            <polyline points={points([R, 414, 0.46], [R, 414, 0.84])} />
            <polyline points={points([R, 456, 0.46], [R, 456, 0.84])} />
            <polyline points={points([R, 372, 0.59], [R, 498, 0.59])} />
            <polyline points={points([R, 372, 0.71], [R, 498, 0.71])} />
          </g>
          <polygon points={points([R, 380, 0.52], [R, 380, 0.58], [R, 470, 0.74], [R, 470, 0.68])} fill="#fff" opacity="0.12" stroke="none" />
          <polygon points={points(...onRightWall(545, 650, 0.42, 0.88))} fill="none" stroke="#2b3850" strokeWidth="4" />
          <polyline points={points([R, 650, 0.42], [R, 545, 0.42], [R, 545, 0.88])} fill="none" stroke="#5a6d93" strokeWidth="2" />
          <polygon points={points(...onRightWall(660, 686, 0.37, 0.93))} fill="url(#steel)" strokeWidth="2" />
          <polygon points={points(...onRightWall(506, 516, 0.8, 0.92))} fill="#d5dbe5" strokeWidth="2" />
          <polygon points={points(...onRightWall(502, 520, 0.89, 0.92))} fill="#9aa5b8" strokeWidth="2" />
        </g>
      )}
      <RightWallSign y1={286} y2={312} z1={0.5} z2={0.8} width={120} height={26}>
        <rect width="120" height="26" rx="3" fill={powered ? '#14532d' : '#0f1a14'} stroke={INK} strokeWidth="2.5" />
        <text
          x="60"
          y="14"
          textAnchor="middle"
          dominantBaseline="central"
          fontSize="18"
          fontWeight="800"
          fontFamily="ui-sans-serif, system-ui, sans-serif"
          letterSpacing="3"
          fill={powered ? '#bbf7d0' : '#24402e'}
          filter={powered ? 'url(#glow)' : undefined}
        >
          EXIT
        </text>
      </RightWallSign>
      <polygon points={points(...onRightWall(440, 520, 0.2, 0.27))} fill="#151a26" stroke={INK} strokeWidth="2.5" />
      <polygon points={points(...onRightWall(470, 500, 0.21, 0.26))} fill="#0b0f1a" />
      <polygon points={points(...onRightWall(452, 460, 0.215, 0.255))} fill={powered ? '#22c55e' : '#7f1d1d'} filter={powered ? 'url(#glow)' : undefined} />
    </g>
  );
}

const LEAVES = [
  { angle: 0, length: 92, fill: 'url(#leaf)' },
  { angle: -24, length: 84, fill: 'url(#leaf-dark)' },
  { angle: 24, length: 86, fill: 'url(#leaf-dark)' },
  { angle: -48, length: 74, fill: 'url(#leaf)' },
  { angle: 48, length: 76, fill: 'url(#leaf)' },
  { angle: -70, length: 58, fill: 'url(#leaf-dark)' },
  { angle: 70, length: 60, fill: 'url(#leaf-dark)' },
];

function Plant() {
  return (
    <g>
      <FloorShadow x1={335} x2={415} z1={0.95} z2={1.15} />
      <Plane z={1.12}>
        {LEAVES.map(({ angle, length, fill }) => (
          <g key={angle} transform={`translate(375 614) rotate(${angle})`}>
            <path
              d={`M0 0 C-14 ${-length * 0.35} -12 ${-length * 0.75} 0 ${-length} C12 ${-length * 0.75} 14 ${-length * 0.35} 0 0Z`}
              fill={fill}
              stroke={INK}
              strokeWidth="2"
            />
            <path d={`M0 -4 Q2 ${-length * 0.5} 0 ${-length + 8}`} fill="none" stroke="#a7f3d0" strokeOpacity="0.55" strokeWidth="1.5" />
          </g>
        ))}
        <path d="M338 622 L412 622 L402 688 Q375 694 348 688 Z" fill="url(#pot)" stroke={INK} strokeWidth="2.5" />
        <rect x="333" y="611" width="84" height="14" rx="4" fill="#c86b40" stroke={INK} strokeWidth="2.5" />
        <rect x="336" y="613" width="78" height="3" rx="1.5" fill="#fff" opacity="0.25" />
        <ellipse cx="375" cy="613" rx="36" ry="3" fill="#2a1a10" />
      </Plane>
    </g>
  );
}

function Desk({ drawerOpen }: { drawerOpen: boolean }) {
  return (
    <g>
      <FloorShadow x1={650} x2={1040} z1={0.7} z2={1.15} />
      {[
        [665, 0.72],
        [1005, 0.72],
      ].map(([x, z]) => (
        <Solid key={`back-${x}`} x1={x} y1={546} x2={x + 20} y2={FLOOR} z1={z} z2={z + 0.05} material={WOOD} />
      ))}
      <Solid x1={840} y1={546} x2={1020} y2={640} z1={0.74} z2={1.13} material={WOOD} />
      {[
        [665, 1.09],
        [1005, 1.09],
      ].map(([x, z]) => (
        <g key={`front-${x}`}>
          <Solid x1={x} y1={546} x2={x + 20} y2={FLOOR} z1={z} z2={z + 0.05} material={WOOD} />
          <Solid x1={x - 2} y1={FLOOR - 10} x2={x + 22} y2={FLOOR} z1={z - 0.005} z2={z + 0.055} material={DARK} />
        </g>
      ))}
      {drawerOpen ? (
        <g>
          <polygon points={points(...front(855, 558, 1005, 628, 1.13))} fill="#140b06" stroke={INK} strokeWidth="2.5" />
          <Solid x1={861} y1={566} x2={999} y2={626} z1={1.13} z2={1.42} material={WOOD} />
          <polygon points={points(...onFloor(869, 991, 1.16, 1.4, 567))} fill="#1c1009" stroke={INK} strokeWidth="1.5" />
          <Plane z={1.42}>
            <DrawerFront unlocked />
          </Plane>
        </g>
      ) : (
        <Plane z={1.13}>
          <DrawerFront unlocked={false} />
        </Plane>
      )}
      <Solid x1={650} y1={530} x2={1040} y2={546} z1={0.7} z2={1.15} material={WOOD} />
      <DeskItems />
    </g>
  );
}

/** The drawer's front panel with the symbol keypad; the symbols turn green once the lock is solved. */
function DrawerFront({ unlocked }: { unlocked: boolean }) {
  return (
    <g>
      <rect x="855" y="558" width="150" height="70" rx="3" fill="#8a5a3f" stroke={INK} strokeWidth="2.5" />
      <rect x="855" y="558" width="150" height="70" fill="url(#grain)" />
      <polyline points="857,626 857,560 1003,560" fill="none" stroke="#fff" strokeOpacity="0.2" strokeWidth="2" />
      <rect x="878" y="566" width="104" height="28" rx="2" fill="#1c120a" stroke={INK} strokeWidth="2" />
      {['■', '◆', '●', '▲'].map((symbol, i) => (
        <g key={symbol}>
          <rect x={883 + i * 24} y="570" width="22" height="20" rx="3" fill="#2f2014" stroke={unlocked ? '#15803d' : '#5c4128'} strokeWidth="1" />
          <text x={894 + i * 24} y="584" textAnchor="middle" fontSize="15" fill={unlocked ? '#4ade80' : '#f6e05e'}>
            {symbol}
          </text>
        </g>
      ))}
      <rect x="915" y="604" width="30" height="9" rx="4.5" fill="#d4a94f" stroke={INK} strokeWidth="1.5" />
      <rect x="918" y="605" width="24" height="2" rx="1" fill="#fff" opacity="0.4" />
    </g>
  );
}

function DeskItems() {
  const lens = project(885, 524, 0.98);
  const handleStart = project(904, 529, 1.0);
  const handleEnd = project(940, 529, 1.08);
  return (
    <g>
      <Solid x1={672} y1={514} x2={752} y2={530} z1={0.8} z2={0.95} material={{ front: '#2c6b6b', top: '#3f8f8f', side: '#efe6cf', bottom: '#1f4f4f' }} />
      <Solid x1={678} y1={500} x2={746} y2={514} z1={0.82} z2={0.93} material={{ front: '#5b3b98', top: '#7a52c4', side: '#efe6cf', bottom: '#432c72' }} />
      <Plane z={0.95}>
        <line x1="676" y1="518" x2="748" y2="518" stroke="#f6d58e" strokeWidth="1.5" opacity="0.7" />
      </Plane>
      <Plane z={0.93}>
        <line x1="682" y1="504" x2="742" y2="504" stroke="#f6d58e" strokeWidth="1.5" opacity="0.7" />
      </Plane>
      <polygon points={points([770, 529, 0.86], [840, 529, 0.83], [846, 529, 1.0], [776, 529, 1.03])} fill="#f3e9cf" stroke={INK} strokeWidth="2" />
      {[0.9, 0.94, 0.98].map((z) => (
        <polyline key={z} points={points([782, 529, z], [834, 529, z - 0.02])} stroke="#9ca3af" strokeWidth="1.5" />
      ))}
      <line x1={handleStart.x} y1={handleStart.y} x2={handleEnd.x} y2={handleEnd.y} stroke="#1f2937" strokeWidth="10" strokeLinecap="round" />
      <line x1={handleStart.x} y1={handleStart.y - 2} x2={handleEnd.x} y2={handleEnd.y - 2} stroke="#4b5563" strokeWidth="3" strokeLinecap="round" />
      <ellipse cx={lens.x} cy={lens.y} rx="24" ry="12" fill="url(#lens)" stroke="#b08d4a" strokeWidth="5" />
      <ellipse cx={lens.x - 7} cy={lens.y - 3} rx="7" ry="3" fill="#fff" opacity="0.6" />
      <Plane z={0.93}>
        <path d="M950 498 L978 498 L976 528 Q964 532 952 528 Z" fill="url(#mug)" stroke={INK} strokeWidth="2" />
        <ellipse cx="964" cy="498" rx="14" ry="3.5" fill="#3b2416" stroke={INK} strokeWidth="1.5" />
        <path d="M978 504 C988 504 988 520 977 520" fill="none" stroke={INK} strokeWidth="5" />
        <path d="M978 504 C988 504 988 520 977 520" fill="none" stroke="#dfe5ee" strokeWidth="2.5" />
        <rect x="956" y="508" width="14" height="10" rx="2" fill="#3567a8" opacity="0.8" />
      </Plane>
    </g>
  );
}

/** A flat panel standing slightly off the right wall, at x = R - depth. */
function wallPanel(depth: number, y1: number, y2: number, z1: number, z2: number): Vec3[] {
  const x = R - depth;
  return [
    [x, y1, z1],
    [x, y1, z2],
    [x, y2, z2],
    [x, y2, z1],
  ];
}

/**
 * Places text on a side wall, centred at (x, y, z), slanting with the wall.
 * `along` is +1 on the right wall (text runs toward the viewer) and -1 on the left wall (text runs away).
 */
function sideWallMatrix(x: number, y: number, z: number, along: 1 | -1) {
  const step = 0.01;
  const center = project(x, y, z);
  const towardViewer = project(x, y, z + along * step);
  const down = project(x, y + 1, z);
  const unitsPerStep = 4;
  return [
    (towardViewer.x - center.x) / unitsPerStep,
    (towardViewer.y - center.y) / unitsPerStep,
    down.x - center.x,
    down.y - center.y,
    center.x,
    center.y,
  ].join(' ');
}

const CLOCK = { top: 196, bottom: 276, back: 0.38, front: 0.92, depth: 12 };

function Countdown({ clock, urgent }: { clock: string; urgent: boolean }) {
  const digitColor = urgent ? '#f87171' : '#fbbf24';
  const { top, bottom, back, front: near, depth } = CLOCK;
  const middleY = (top + bottom) / 2;
  const middleZ = (back + near) / 2;
  const matrix = sideWallMatrix(R - depth, middleY + 2, middleZ, 1);
  const digits = {
    textAnchor: 'middle' as const,
    dominantBaseline: 'central' as const,
    fontSize: 56,
    fontWeight: 700,
    fontFamily: 'ui-monospace, monospace',
    fill: digitColor,
  };
  return (
    <g stroke={INK} strokeLinejoin="round">
      <polygon points={points([R, bottom, back], [R, bottom, near], [R - depth, bottom, near], [R - depth, bottom, back])} fill="#0d111b" strokeWidth="2" />
      <polygon points={points([R, top, near], [R, bottom, near], [R - depth, bottom, near], [R - depth, top, near])} fill="#2a3245" strokeWidth="2" />
      <polygon points={points(...wallPanel(depth, top, bottom, back, near))} fill="#151a26" strokeWidth="3" />
      <polygon points={points(...wallPanel(depth, top + 8, bottom - 8, back + 0.03, near - 0.03))} fill="#120d02" stroke="#2a3245" strokeWidth="2" />
      {[
        [top + 4, back + 0.012],
        [top + 4, near - 0.012],
        [bottom - 4, back + 0.012],
        [bottom - 4, near - 0.012],
      ].map(([y, z]) => {
        const p = project(R - depth, y, z);
        return <circle key={`${y}-${z}`} cx={p.x} cy={p.y} r="3" fill="#d5dbe5" strokeWidth="1" />;
      })}
      <g transform={`matrix(${matrix})`} stroke="none">
        <text x="0" y="0" {...digits} opacity="0.1">
          88:88
        </text>
        <text x="0" y="0" {...digits} filter="url(#glow)" className={urgent ? 'motion-safe:animate-pulse' : undefined}>
          {clock}
        </text>
      </g>
    </g>
  );
}

function UvBeam({ beam }: { beam: Point }) {
  const { top, bottom, far, near } = PAINTING;
  const digits = sideWallMatrix(L + FRAME_DEPTH, (top + bottom) / 2 + 4, (far + near) / 2, -1);
  return (
    <g>
      <circle cx={beam.x} cy={beam.y} r={BEAM_RADIUS} fill="#a855f7" opacity="0.2" />
      <g clipPath="url(#beam-clip)" filter="url(#glow)">
        <g transform={`matrix(${digits})`}>
          <text x="0" y="0" textAnchor="middle" dominantBaseline="central" fontSize="44" fontWeight="700" fontFamily="ui-monospace, monospace" fill="#e9d5ff">
            3 1 4 2
          </text>
        </g>
      </g>
      <circle cx={beam.x} cy={beam.y} r={BEAM_RADIUS} fill="none" stroke="#c084fc" strokeOpacity="0.6" strokeWidth="3" />
    </g>
  );
}

export default function RoomArt({
  noteFound,
  drawerOpen,
  safeOpen,
  powered,
  escaped,
  beam,
  highlighted,
  clock,
  urgent,
}: RoomArtProps) {
  const outlines: Record<HotspotId, ReactNode> = {
    bookshelf: noteFound ? null : (
      <Plane z={0.37}>
        <path d={TORN_NOTE_SHAPE} transform={`${NOTE_TILT} ${NOTE_PLACEMENT}`} vectorEffect="non-scaling-stroke" />
      </Plane>
    ),
    painting: <polygon points={points(...onLeftWall(PAINTING.top, PAINTING.bottom, PAINTING.far, PAINTING.near))} />,
    drawer: <polygon points={points(...front(855, 558, 1005, 628, drawerOpen ? 1.42 : 1.13))} />,
    safe: <polygon points={points(...front(960, 230, 1120, 390, 0.28))} />,
    powerPanel: <polygon points={points(...front(1170, 330, 1250, 470, 0.15))} />,
    door: <polygon points={points(...onRightWall(330, FLOOR, 0.35, 0.95))} />,
  };

  return (
    <svg
      viewBox={`0 0 ${SCENE_WIDTH} ${SCENE_HEIGHT}`}
      className="pointer-events-none absolute inset-0 size-full"
      aria-hidden="true"
    >
      <Defs beam={beam} />
      <RoomShell powered={powered} />
      <Rug />
      <Vent />
      <CeilingLight powered={powered} />
      <Beacon powered={powered} />
      <Bookshelf noteFound={noteFound} />
      <Painting />
      <Safe open={safeOpen} />
      <PowerPanel powered={powered} />
      {safeOpen && <OpenSafeDoor />}
      <ExitDoor powered={powered} escaped={escaped} />
      <Plant />
      <Desk drawerOpen={drawerOpen} />

      {/* Darker during the brownout, with a hole where the UV beam shines */}
      <rect
        width={SCENE_WIDTH}
        height={SCENE_HEIGHT}
        fill="#03050a"
        opacity={powered ? 0 : 0.72}
        mask={beam ? 'url(#beam-hole)' : undefined}
        className="transition-opacity duration-1000"
      />

      {/* The countdown sits above the darkness so it stays readable */}
      <Countdown clock={clock} urgent={urgent} />

      {!powered && (
        <rect width={SCENE_WIDTH} height={SCENE_HEIGHT} fill="url(#alarm)" className="motion-safe:animate-pulse" />
      )}

      {highlighted && (
        <g fill="none" stroke="#fde68a" strokeWidth="5" strokeLinejoin="round" filter="url(#glow)">
          {outlines[highlighted]}
        </g>
      )}

      {beam && <UvBeam beam={beam} />}
    </svg>
  );
}
