import type { ReactNode } from 'react';
import type { HotspotId } from '@/game/types';
import { NOTE_CORNERS } from './layout';
import {
  BACK_WALL,
  front,
  onFloor,
  onRightWall,
  points,
  project,
  VANISHING_POINT,
  type Vec3,
} from './perspective';
import { SCENE_HEIGHT, SCENE_WIDTH, type Point } from './layout';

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

interface Material {
  front: string;
  top: string;
  side: string;
  bottom: string;
}

const WOOD: Material = { front: 'url(#wood)', top: '#b47e58', side: '#5a3925', bottom: '#43291a' };
const STEEL: Material = { front: 'url(#steel)', top: '#b8c2d2', side: '#4b5466', bottom: '#373e4c' };
const DARK: Material = { front: '#151a26', top: '#3a4256', side: '#202634', bottom: '#11151f' };
const FRAME: Material = { front: 'url(#gold)', top: '#d2a85f', side: '#7c5a2a', bottom: '#5e4320' };
const CLAY: Material = { front: 'url(#clay)', top: '#e08a5c', side: '#7f3b20', bottom: '#652f19' };
const BOOK_COLORS = ['#b83a3a', '#3567a8', '#3f8f5a', '#c9902f', '#7a52c4', '#5b6678'];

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
      <polygon points={points(...front(x1, y1, x2, y2, z2))} fill={material.front} />
    </g>
  );
}

function WallShadow({ x1, y1, x2, y2 }: { x1: number; y1: number; x2: number; y2: number }) {
  return <polygon points={points(...front(x1 + 14, y1 + 16, x2 + 18, y2 + 22, 0))} fill="#000" opacity="0.4" filter="url(#soft)" />;
}

function FloorShadow({ x1, x2, z1, z2 }: { x1: number; x2: number; z1: number; z2: number }) {
  return <polygon points={points(...onFloor(x1 - 16, x2 + 30, z1 - 0.03, z2 + 0.06, FLOOR))} fill="#000" opacity="0.45" filter="url(#soft)" />;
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
  const { left: L, right: R, top: T } = BACK_WALL;
  const plant = project(375, 612, 1.05);
  const dial = project(1040, 310, 0.28);
  const digitColor = urgent ? '#f87171' : '#fbbf24';
  const clockCenter = project(1195, 186, 0.12);

  const outlines: Record<HotspotId, ReactNode> = {
    bookshelf: noteFound ? null : <polygon points={points(...NOTE_CORNERS)} />,
    painting: <polygon points={points(...front(660, 190, 900, 370, 0.05))} />,
    drawer: <polygon points={points(...front(855, 558, 1005, 628, drawerOpen ? 1.42 : 1.13))} />,
    safe: <polygon points={points(...front(960, 230, 1120, 390, 0.28))} />,
    fuseBoxPanel: <polygon points={points(...front(1170, 330, 1250, 470, 0.15))} />,
    door: <polygon points={points(...onRightWall(330, FLOOR, 0.35, 0.95))} />,
  };

  const conduit: Vec3[] = [
    [1210, 330, 0.08],
    [1210, T + 8, 0.08],
    [R - 8, T + 8, 0.08],
    [R - 8, T + 8, 0.235],
    [R - 8, 440, 0.235],
  ];

  return (
    <svg
      viewBox={`0 0 ${SCENE_WIDTH} ${SCENE_HEIGHT}`}
      className="pointer-events-none absolute inset-0 size-full"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="back-wall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#3a4766" />
          <stop offset="100%" stopColor="#2b3550" />
        </linearGradient>
        <linearGradient id="left-wall" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#1f2739" />
          <stop offset="100%" stopColor="#303c57" />
        </linearGradient>
        <linearGradient id="right-wall" x1="1" y1="0" x2="0" y2="0">
          <stop offset="0%" stopColor="#1c2335" />
          <stop offset="100%" stopColor="#2c3752" />
        </linearGradient>
        <linearGradient id="floor" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#262f45" />
          <stop offset="100%" stopColor="#151b2a" />
        </linearGradient>
        <linearGradient id="wood" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#9a6845" />
          <stop offset="100%" stopColor="#6d452e" />
        </linearGradient>
        <linearGradient id="steel" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#9aa5b8" />
          <stop offset="100%" stopColor="#5b6577" />
        </linearGradient>
        <linearGradient id="gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#c99a4f" />
          <stop offset="100%" stopColor="#8a6430" />
        </linearGradient>
        <linearGradient id="clay" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#d27548" />
          <stop offset="100%" stopColor="#9c4c2a" />
        </linearGradient>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#3d5a80" />
          <stop offset="100%" stopColor="#1f2f47" />
        </linearGradient>
        <linearGradient id="lamp-cone" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fde68a" stopOpacity="0.5" />
          <stop offset="100%" stopColor="#fde68a" stopOpacity="0" />
        </linearGradient>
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

      {/* Room shell: ceiling, side walls, floor and back wall in one-point perspective */}
      <polygon points={points([L, T, 0], [R, T, 0], [R, T, FAR], [L, T, FAR])} fill="#161d2e" />
      <polygon points={points([L, T, 0], [L, FLOOR, 0], [L, FLOOR, FAR], [L, T, FAR])} fill="url(#left-wall)" />
      <polygon points={points([R, T, 0], [R, FLOOR, 0], [R, FLOOR, FAR], [R, T, FAR])} fill="url(#right-wall)" />
      <polygon points={points([L, FLOOR, 0], [R, FLOOR, 0], [R, FLOOR, FAR], [L, FLOOR, FAR])} fill="url(#floor)" />
      <polygon points={points(...front(L, T, R, FLOOR, 0))} fill="url(#back-wall)" stroke={INK} strokeWidth="3" />

      {/* Wainscoting and baseboards wrapping around the room */}
      <polygon points={points(...front(L, 520, R, FLOOR, 0))} fill="#26304a" />
      <polygon points={points([L, 520, 0], [L, FLOOR, 0], [L, FLOOR, FAR], [L, 520, FAR])} fill="#1d2538" />
      <polygon points={points([R, 520, 0], [R, FLOOR, 0], [R, FLOOR, FAR], [R, 520, FAR])} fill="#1a2133" />
      <polyline points={points([L, 520, FAR], [L, 520, 0], [R, 520, 0], [R, 520, FAR])} fill="none" stroke="#4a5878" strokeWidth="5" />
      <polyline points={points([L, 672, FAR], [L, 672, 0], [R, 672, 0], [R, 672, FAR])} fill="none" stroke="#111624" strokeWidth="7" />

      {/* Floor tiles converging on the vanishing point */}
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

      {/* Rug */}
      <polygon points={points(...onFloor(470, 1130, 0.55, 1.45, FLOOR))} fill="#5a2a35" stroke={INK} strokeWidth="3" />
      <polygon points={points(...onFloor(500, 1100, 0.62, 1.38, FLOOR))} fill="none" stroke="#c9a26b" strokeWidth="4" opacity="0.6" />

      {/* Left wall vent */}
      <polygon points={points([L, 170, 0.5], [L, 170, 0.95], [L, 250, 0.95], [L, 250, 0.5])} fill="#2f3a52" stroke={INK} strokeWidth="3" />
      {[0, 1, 2, 3].map((i) => (
        <polyline
          key={i}
          points={points([L, 185 + i * 18, 0.55], [L, 185 + i * 18, 0.9])}
          stroke="#151b2a"
          strokeWidth="5"
        />
      ))}

      {/* Ceiling light panel */}
      {powered && (
        <polygon
          points={points([720, T, 0.95], [880, T, 0.95], [1040, 530, 1.15], [650, 530, 1.15])}
          fill="url(#lamp-cone)"
          opacity="0.7"
        />
      )}
      <polygon
        points={points([710, T, 0.5], [890, T, 0.5], [890, T, 0.95], [710, T, 0.95])}
        fill="#252d40"
        stroke={INK}
        strokeWidth="3"
      />
      <polygon
        points={points([725, T, 0.56], [875, T, 0.56], [875, T, 0.89], [725, T, 0.89])}
        fill={powered ? '#fef3c7' : '#3a4358'}
        filter={powered ? 'url(#glow)' : undefined}
      />

      {/* Emergency beacon */}
      <Solid x1={470} y1={128} x2={520} y2={150} z1={0} z2={0.06} material={DARK} />
      <circle
        cx={project(495, 160, 0.06).x}
        cy={project(495, 160, 0.06).y}
        r="16"
        fill={powered ? '#7f1d1d' : '#ef4444'}
        stroke={INK}
        strokeWidth="3"
        filter={powered ? undefined : 'url(#glow)'}
      />

      {/* Bookshelf */}
      <WallShadow x1={380} y1={250} x2={600} y2={FLOOR} />
      <Solid x1={380} y1={250} x2={600} y2={FLOOR} z1={0} z2={0.35} material={WOOD} />
      <polygon points={points(...front(395, 265, 585, 675, 0.35))} fill="#2e1c12" stroke={INK} strokeWidth="2" />
      {[390, 520].map((y) => (
        <g key={y}>
          <polygon points={points(...front(395, y, 585, y + 12, 0.35))} fill="#a06f4c" stroke={INK} strokeWidth="2" />
        </g>
      ))}
      {[
        { top: 272, bottom: 390, count: 4 },
        { top: 402, bottom: 520, count: 5 },
        { top: 532, bottom: 675, count: 6 },
      ].map((shelf, row) =>
        Array.from({ length: shelf.count }, (_, i) => {
          const x = 405 + i * 29;
          const height = shelf.bottom - shelf.top - 8 - ((i + row) % 3) * 10;
          const color = BOOK_COLORS[(i + row * 2) % BOOK_COLORS.length];
          return (
            <g key={`${row}-${i}`}>
              <polygon points={points(...front(x, shelf.bottom - height, x + 23, shelf.bottom, 0.33))} fill={color} stroke={INK} strokeWidth="2" />
              <polygon points={points(...front(x + 5, shelf.bottom - height + 12, x + 18, shelf.bottom - height + 18, 0.33))} fill="#fff" opacity="0.35" />
            </g>
          );
        }),
      )}
      <circle cx={project(545, 345, 0.3).x} cy={project(545, 345, 0.3).y} r="28" fill="#2b6cb0" stroke={INK} strokeWidth="2.5" />
      <path
        d={`M${project(523, 340, 0.3).x} ${project(523, 340, 0.3).y} Q${project(545, 325, 0.3).x} ${project(545, 325, 0.3).y} ${project(567, 343, 0.3).x} ${project(567, 343, 0.3).y}`}
        stroke="#68d391"
        strokeWidth="5"
        fill="none"
      />
      <polygon points={points(...front(536, 373, 554, 390, 0.32))} fill="#b7791f" stroke={INK} strokeWidth="2" />
      {!noteFound && (
        <g>
          <polygon points={points(...NOTE_CORNERS)} fill="#f3e9cf" stroke={INK} strokeWidth="2.5" />
          {[0, 1, 2].map((i) => {
            const a = project(553, 424 + i * 9, 0.37);
            const b = project(570, 421 + i * 9, 0.37);
            return <line key={i} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="#a08c66" strokeWidth="3" />;
          })}
        </g>
      )}

      {/* Painting */}
      <WallShadow x1={660} y1={190} x2={900} y2={370} />
      <Solid x1={660} y1={190} x2={900} y2={370} z1={0} z2={0.05} material={FRAME} />
      <polygon points={points(...front(676, 206, 884, 354, 0.05))} fill="url(#sky)" stroke={INK} strokeWidth="2" />
      <circle cx={project(840, 240, 0.05).x} cy={project(840, 240, 0.05).y} r="14" fill="#e2e8f0" opacity="0.85" />
      <polygon points={points([676, 354, 0.05], [740, 285, 0.05], [785, 320, 0.05], [835, 268, 0.05], [884, 354, 0.05])} fill="#2c4260" />
      <polygon points={points(...front(676, 335, 884, 354, 0.05))} fill="#1a2a40" opacity="0.7" />

      {/* Wall safe */}
      <WallShadow x1={960} y1={230} x2={1120} y2={390} />
      <Solid x1={960} y1={230} x2={1120} y2={390} z1={0} z2={0.28} material={STEEL} />
      {safeOpen ? (
        <g>
          <polygon points={points(...front(972, 242, 1108, 378, 0.28))} fill="#05070d" />
          <polygon points={points(...front(972, 330, 1108, 338, 0.2))} fill="#2d3748" />
          <polygon points={points([1108, 242, 0.28], [1108, 378, 0.28], [1108, 378, 0.72], [1108, 242, 0.72])} fill="url(#steel)" stroke={INK} strokeWidth="2.5" />
        </g>
      ) : (
        <g>
          <polygon points={points(...front(972, 242, 1108, 378, 0.28))} fill="#8e99ab" stroke={INK} strokeWidth="2.5" />
          <circle cx={dial.x} cy={dial.y} r="40" fill="#2d3748" stroke="#cbd5e0" strokeWidth="4" />
          {Array.from({ length: 10 }, (_, i) => (
            <line
              key={i}
              x1={dial.x}
              y1={dial.y - 34}
              x2={dial.x}
              y2={dial.y - 26}
              stroke="#cbd5e0"
              strokeWidth="3"
              transform={`rotate(${i * 36} ${dial.x} ${dial.y})`}
            />
          ))}
          <circle cx={dial.x} cy={dial.y} r="12" fill="#4a5568" stroke="#cbd5e0" strokeWidth="2" />
          <polygon points={points(...front(1090, 290, 1098, 330, 0.29))} fill="#d1d5db" stroke={INK} strokeWidth="2" />
        </g>
      )}

      {/* Power panel and the cable to the door reader */}
      <polyline points={points(...conduit)} fill="none" stroke="#4a5568" strokeWidth="11" strokeLinejoin="round" />
      <polyline points={points(...conduit)} fill="none" stroke={powered ? '#facc15' : '#2d3748'} strokeWidth="4" strokeLinejoin="round" />
      <WallShadow x1={1170} y1={330} x2={1250} y2={470} />
      <Solid x1={1170} y1={330} x2={1250} y2={470} z1={0} z2={0.15} material={STEEL} />
      {[0, 1, 2, 3].map((i) => (
        <polygon
          key={i}
          points={points([1178 + i * 17, 352, 0.15], [1186 + i * 17, 340, 0.15], [1193 + i * 17, 340, 0.15], [1185 + i * 17, 352, 0.15])}
          fill="#facc15"
        />
      ))}
      <polygon points={points(...front(1190, 365, 1230, 425, 0.15))} fill="#111827" stroke={INK} strokeWidth="2.5" />
      {powered && <polygon points={points(...front(1200, 373, 1220, 417, 0.16))} fill="#e2e8f0" stroke={INK} strokeWidth="2" />}
      <circle
        cx={project(1210, 448, 0.15).x}
        cy={project(1210, 448, 0.15).y}
        r="9"
        fill={powered ? '#22c55e' : '#ef4444'}
        filter="url(#glow)"
        className={powered ? '' : 'motion-safe:animate-pulse'}
      />

      {/* Exit door in the right wall, with the card reader beside it */}
      <polygon points={points(...onRightWall(318, FLOOR, 0.32, 0.98))} fill="#141a28" stroke={INK} strokeWidth="3" />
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
          <polygon points={points(...onRightWall(330, FLOOR, 0.35, 0.95))} fill="#3a4a64" />
          <polygon points={points(...onRightWall(370, 500, 0.45, 0.85))} fill="#16202f" />
          <polygon points={points(...onRightWall(545, 660, 0.42, 0.88))} fill="none" stroke="#2b3850" strokeWidth="4" />
          <polygon points={points(...onRightWall(512, 522, 0.86, 0.92))} fill="#cbd5e1" />
        </g>
      )}
      <polygon points={points(...onRightWall(440, 520, 0.2, 0.27))} fill="#151a26" stroke={INK} strokeWidth="2.5" />
      <polygon points={points(...onRightWall(452, 460, 0.215, 0.255))} fill={powered ? '#22c55e' : '#7f1d1d'} filter={powered ? 'url(#glow)' : undefined} />

      {/* Potted plant */}
      <FloorShadow x1={335} x2={415} z1={0.95} z2={1.15} />
      <Solid x1={335} y1={615} x2={415} y2={FLOOR} z1={0.95} z2={1.15} material={CLAY} />
      {[
        [0, -78, 0],
        [-36, -64, -30],
        [36, -64, 30],
        [-56, -34, -60],
        [56, -34, 60],
      ].map(([dx, dy, angle], i) => (
        <ellipse
          key={i}
          cx={plant.x + dx}
          cy={plant.y + dy}
          rx="16"
          ry="46"
          transform={`rotate(${angle} ${plant.x + dx} ${plant.y + dy + 32})`}
          fill={i % 2 ? '#48bb78' : '#2f855a'}
          stroke={INK}
          strokeWidth="2.5"
        />
      ))}

      {/* Desk: legs, drawer unit, top */}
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
        <Solid key={`front-${x}`} x1={x} y1={546} x2={x + 20} y2={FLOOR} z1={z} z2={z + 0.05} material={WOOD} />
      ))}
      {drawerOpen ? (
        <g>
          <polygon points={points(...front(855, 558, 1005, 628, 1.13))} fill="#140b06" stroke={INK} strokeWidth="2.5" />
          <Solid x1={855} y1={570} x2={1005} y2={628} z1={1.13} z2={1.42} material={WOOD} />
          <polygon points={points(...onFloor(866, 994, 1.15, 1.38, 571))} fill="#2a180d" />
        </g>
      ) : (
        <g>
          <polygon points={points(...front(855, 558, 1005, 628, 1.13))} fill="#8a5a3f" stroke={INK} strokeWidth="2.5" />
          <polygon points={points(...front(878, 566, 982, 594, 1.13))} fill="#2a180d" stroke={INK} strokeWidth="2" />
          {['■', '◆', '●', '▲'].map((symbol, i) => {
            const p = project(894 + i * 24, 588, 1.13);
            return (
              <text key={symbol} x={p.x} y={p.y} textAnchor="middle" fontSize="20" fill="#f6e05e">
                {symbol}
              </text>
            );
          })}
          <polygon points={points(...front(915, 606, 945, 613, 1.13))} fill="#d6d3d1" stroke={INK} strokeWidth="1.5" />
        </g>
      )}
      <Solid x1={650} y1={530} x2={1040} y2={546} z1={0.7} z2={1.15} material={WOOD} />

      {/* Things on the desk */}
      <Solid x1={672} y1={514} x2={752} y2={530} z1={0.8} z2={0.95} material={{ front: '#2c6b6b', top: '#3f8f8f', side: '#1f4f4f', bottom: '#1f4f4f' }} />
      <Solid x1={678} y1={500} x2={746} y2={514} z1={0.82} z2={0.93} material={{ front: '#5b3b98', top: '#7a52c4', side: '#432c72', bottom: '#432c72' }} />
      <polygon points={points([770, 529, 0.86], [840, 529, 0.83], [846, 529, 1.0], [776, 529, 1.03])} fill="#f3e9cf" stroke={INK} strokeWidth="2" />
      <ellipse cx={project(885, 529, 0.98).x} cy={project(885, 529, 0.98).y} rx="22" ry="10" fill="#64748b" stroke="#1f2937" strokeWidth="5" />
      <line
        x1={project(905, 529, 1.0).x}
        y1={project(905, 529, 1.0).y}
        x2={project(940, 529, 1.08).x}
        y2={project(940, 529, 1.08).y}
        stroke="#1f2937"
        strokeWidth="9"
        strokeLinecap="round"
      />
      <Solid x1={950} y1={496} x2={978} y2={530} z1={0.86} z2={0.93} material={{ front: '#cbd5e1', top: '#e5e7eb', side: '#94a3b8', bottom: '#94a3b8' }} />

      {/* Lighting: darker during the brownout, with a hole where the UV beam shines */}
      <rect
        width={SCENE_WIDTH}
        height={SCENE_HEIGHT}
        fill="#03050a"
        opacity={powered ? 0 : 0.72}
        mask={beam ? 'url(#beam-hole)' : undefined}
        className="transition-opacity duration-1000"
      />

      {/* Countdown box on the back wall, over the darkness but under the alarm light */}
      <Solid x1={1120} y1={150} x2={1280 - 10} y2={222} z1={0} z2={0.12} material={DARK} />
      <polygon points={points(...front(1128, 158, 1262, 214, 0.12))} fill="#120d02" />
      <text x={clockCenter.x} y={clockCenter.y} textAnchor="middle" dominantBaseline="central" fontSize="50" fontWeight="700" fontFamily="ui-monospace, monospace" fill={digitColor} opacity="0.1">
        88:88
      </text>
      <text
        x={clockCenter.x}
        y={clockCenter.y}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize="50"
        fontWeight="700"
        fontFamily="ui-monospace, monospace"
        fill={digitColor}
        filter="url(#glow)"
        className={urgent ? 'motion-safe:animate-pulse' : undefined}
      >
        {clock}
      </text>

      {!powered && (
        <rect width={SCENE_WIDTH} height={SCENE_HEIGHT} fill="url(#alarm)" className="motion-safe:animate-pulse" />
      )}

      {/* Glow around the object under the pointer or finger */}
      {highlighted && (
        <g fill="none" stroke="#fde68a" strokeWidth="5" strokeLinejoin="round" filter="url(#glow)">
          {outlines[highlighted]}
        </g>
      )}

      {/* UV flashlight beam and the hidden ink it reveals */}
      {beam && (
        <g>
          <circle cx={beam.x} cy={beam.y} r={BEAM_RADIUS} fill="#a855f7" opacity="0.2" />
          <g clipPath="url(#beam-clip)" filter="url(#glow)">
            <text
              x={project(780, 300, 0.06).x}
              y={project(780, 300, 0.06).y}
              textAnchor="middle"
              fontSize="50"
              fontWeight="700"
              fontFamily="ui-monospace, monospace"
              fill="#e9d5ff"
            >
              3 1 4 2
            </text>
            <path
              d={`M${project(905, 285, 0.06).x} ${project(905, 285, 0.06).y} Q${project(930, 255, 0.06).x} ${project(930, 255, 0.06).y} ${project(952, 280, 0.06).x} ${project(952, 280, 0.06).y}`}
              stroke="#e9d5ff"
              strokeWidth="6"
              fill="none"
              strokeLinecap="round"
            />
            <polygon
              points={`${project(944, 268, 0.06).x},${project(944, 268, 0.06).y} ${project(958, 286, 0.06).x},${project(958, 286, 0.06).y} ${project(940, 288, 0.06).x},${project(940, 288, 0.06).y}`}
              fill="#e9d5ff"
            />
          </g>
          <circle cx={beam.x} cy={beam.y} r={BEAM_RADIUS} fill="none" stroke="#c084fc" strokeOpacity="0.6" strokeWidth="3" />
        </g>
      )}
    </svg>
  );
}
