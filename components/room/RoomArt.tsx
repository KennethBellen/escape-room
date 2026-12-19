import type { ReactNode } from 'react';
import type { HotspotId } from '@/game/types';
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

const BEAM_RADIUS = 120;

const INK = '#0d1220';
const LINE = 4;

const BOOKS = [
  { color: '#9b2c2c', height: 96 },
  { color: '#2c5282', height: 84 },
  { color: '#2f855a', height: 100 },
  { color: '#b7791f', height: 78 },
  { color: '#6b46c1', height: 92 },
  { color: '#4a5568', height: 86 },
];

const LEAVES = [
  [40, 60, -30],
  [70, 110, 20],
  [48, 160, -40],
  [90, 205, 10],
  [60, 255, -20],
  [130, 40, 35],
  [170, 80, -15],
  [150, 130, 30],
  [200, 30, -25],
] as const;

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
      <rect x="290" y="318" width="48" height="64" transform="rotate(-14 312 350)" />
    ),
    painting: <rect x="470" y="120" width="320" height="240" rx="6" />,
    drawer: drawerOpen ? (
      <rect x="606" y="930" width="388" height="70" rx="6" />
    ) : (
      <rect x="620" y="884" width="360" height="100" rx="6" />
    ),
    safe: <rect x="900" y="150" width="200" height="200" rx="10" />,
    fuseBoxPanel: <rect x="1130" y="300" width="120" height="200" rx="8" />,
    door: <rect x="1300" y="110" width="240" height="530" />,
  };

  return (
    <svg
      viewBox={`0 0 ${SCENE_WIDTH} ${SCENE_HEIGHT}`}
      className="pointer-events-none absolute inset-0 size-full"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="wall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#3a4766" />
          <stop offset="100%" stopColor="#2a3450" />
        </linearGradient>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#3d5a80" />
          <stop offset="100%" stopColor="#1f2f47" />
        </linearGradient>
        <linearGradient id="glass" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#64748b" />
          <stop offset="100%" stopColor="#1e293b" />
        </linearGradient>
        <linearGradient id="lamp-cone" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fde68a" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#fde68a" stopOpacity="0" />
        </linearGradient>
        <radialGradient id="alarm" cx="74%" cy="0%" r="80%">
          <stop offset="0%" stopColor="#ef4444" stopOpacity="0.4" />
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
      </defs>

      {/* Wall, wainscoting and floor */}
      <rect width={SCENE_WIDTH} height="640" fill="url(#wall)" />
      <rect y="470" width={SCENE_WIDTH} height="170" fill="#232b42" />
      <rect y="462" width={SCENE_WIDTH} height="12" fill="#46557a" />
      {[160, 480, 800, 1120, 1440].map((x) => (
        <rect key={x} x={x - 110} y="495" width="220" height="120" rx="6" fill="none" stroke="#2d3756" strokeWidth="4" />
      ))}
      <rect y="640" width={SCENE_WIDTH} height="360" fill="#1b2134" />
      <rect y="636" width={SCENE_WIDTH} height="10" fill="#141a2b" />
      {[0, 200, 400, 600, 800, 1000, 1200, 1400, 1600].map((x) => (
        <line key={x} x1={x} y1="646" x2={x + (x - 800) * 0.25} y2="780" stroke="#232a40" strokeWidth="3" />
      ))}

      {/* Bookshelf */}
      <rect x="60" y="120" width="300" height="520" rx="6" fill="#6b4430" stroke={INK} strokeWidth={LINE} />
      <rect x="78" y="138" width="264" height="484" fill="#3a2418" />
      <rect x="60" y="120" width="300" height="10" fill="#8a5a3f" />
      {[250, 380, 510].map((y) => (
        <g key={y}>
          <rect x="78" y={y} width="264" height="16" fill="#7a4d36" />
          <rect x="78" y={y + 16} width="264" height="6" fill="#2a1a11" />
        </g>
      ))}
      <circle cx="140" cy="196" r="34" fill="#2b6cb0" stroke={INK} strokeWidth="3" />
      <path d="M112 186 Q140 170 168 190 M118 210 Q140 222 162 206" stroke="#68d391" strokeWidth="6" fill="none" />
      <rect x="128" y="230" width="24" height="20" fill="#b7791f" stroke={INK} strokeWidth="3" />
      <rect x="220" y="196" width="96" height="54" rx="3" fill="#c69c6d" stroke={INK} strokeWidth="3" />
      <line x1="220" y1="214" x2="316" y2="214" stroke="#8b6a45" strokeWidth="4" />
      {[266, 396, 526].map((shelfBottom, row) => (
        <g key={shelfBottom}>
          {BOOKS.map((book, index) => {
            const height = book.height - ((index + row) % 3) * 10;
            const x = 92 + index * 40;
            const y = shelfBottom + 114 - height;
            return (
              <g key={index}>
                <rect x={x} y={y} width="32" height={height} rx="2" fill={book.color} stroke={INK} strokeWidth="3" />
                <rect x={x + 6} y={y + 12} width="20" height="5" fill="#ffffff" opacity="0.35" />
              </g>
            );
          })}
        </g>
      ))}
      {!noteFound && (
        <g transform="rotate(-14 312 350)">
          <rect x="290" y="318" width="48" height="64" fill="#f3e9cf" stroke={INK} strokeWidth="3" />
          <path d="M298 336 H330 M298 348 H324 M298 360 H328" stroke="#a08c66" strokeWidth="3" />
        </g>
      )}

      {/* Hanging vines */}
      <path d="M0 0 C60 60 30 140 70 200 S60 260 70 300" stroke="#2f6b42" strokeWidth="6" fill="none" />
      <path d="M100 0 C150 50 140 100 170 140" stroke="#2f6b42" strokeWidth="6" fill="none" />
      {LEAVES.map(([x, y, angle], index) => (
        <ellipse
          key={index}
          cx={x}
          cy={y}
          rx="18"
          ry="10"
          transform={`rotate(${angle} ${x} ${y})`}
          fill={index % 2 ? '#48bb78' : '#38a169'}
          stroke={INK}
          strokeWidth="2.5"
        />
      ))}

      {/* Painting */}
      <rect x="470" y="120" width="320" height="240" rx="6" fill="#a07a42" stroke={INK} strokeWidth={LINE} />
      <rect x="488" y="138" width="284" height="204" fill="#7a5a2e" />
      <rect x="500" y="150" width="260" height="180" fill="url(#sky)" />
      <circle cx="700" cy="190" r="20" fill="#e2e8f0" opacity="0.85" />
      <polygon points="500,330 570,240 620,290 680,215 760,330" fill="#2c4260" />
      <polygon points="500,330 550,290 610,330" fill="#22344d" />
      <rect x="500" y="300" width="260" height="30" fill="#1a2a40" opacity="0.7" />

      {/* Pendant lamp */}
      <line x1="840" y1="0" x2="840" y2="70" stroke={INK} strokeWidth="4" />
      {powered && <polygon points="790,112 890,112 1010,470 670,470" fill="url(#lamp-cone)" />}
      <polygon points="805,70 875,70 905,112 775,112" fill="#2f3a4f" stroke={INK} strokeWidth="3" />
      <circle
        cx="840"
        cy="118"
        r="14"
        fill={powered ? '#fde68a' : '#4a5568'}
        stroke={INK}
        strokeWidth="3"
        filter={powered ? 'url(#glow)' : undefined}
      />

      {/* Wall safe */}
      <rect x="900" y="150" width="200" height="200" rx="10" fill="#4a5568" stroke={INK} strokeWidth={LINE} />
      {safeOpen ? (
        <g>
          <rect x="916" y="166" width="168" height="168" fill="#0b0f19" />
          <rect x="916" y="270" width="168" height="10" fill="#2d3748" />
          <polygon points="916,166 860,186 860,314 916,334" fill="#718096" stroke={INK} strokeWidth="3" />
        </g>
      ) : (
        <g>
          <rect x="916" y="166" width="168" height="168" rx="6" fill="#718096" stroke={INK} strokeWidth="3" />
          <rect x="916" y="166" width="168" height="10" fill="#a0aec0" opacity="0.5" />
          <circle cx="1000" cy="250" r="46" fill="#2d3748" stroke="#cbd5e0" strokeWidth="5" />
          {Array.from({ length: 10 }, (_, index) => (
            <line
              key={index}
              x1="1000"
              y1="210"
              x2="1000"
              y2="220"
              stroke="#cbd5e0"
              strokeWidth="3"
              transform={`rotate(${index * 36} 1000 250)`}
            />
          ))}
          <circle cx="1000" cy="250" r="14" fill="#4a5568" stroke="#cbd5e0" strokeWidth="3" />
          <rect x="1058" y="226" width="12" height="48" rx="4" fill="#cbd5e0" stroke={INK} strokeWidth="2" />
        </g>
      )}

      {/* Conduit from the power panel to the door reader */}
      <path d="M1191 300 V60 H1270 V360" stroke="#4a5568" strokeWidth="14" fill="none" strokeLinejoin="round" />
      <path d="M1191 300 V60 H1270 V360" stroke={powered ? '#facc15' : '#2d3748'} strokeWidth="4" fill="none" strokeLinejoin="round" />

      {/* Power panel */}
      <rect x="1130" y="300" width="120" height="200" rx="8" fill="#718096" stroke={INK} strokeWidth={LINE} />
      {Array.from({ length: 5 }, (_, index) => (
        <polygon
          key={index}
          points={`${1142 + index * 22},322 ${1152 + index * 22},306 ${1162 + index * 22},306 ${1152 + index * 22},322`}
          fill="#facc15"
        />
      ))}
      <rect x="1160" y="350" width="60" height="80" rx="6" fill="#1a202c" stroke={INK} strokeWidth="3" />
      {powered && <rect x="1176" y="362" width="28" height="56" rx="6" fill="#e2e8f0" stroke={INK} strokeWidth="2" />}
      <circle
        cx="1190"
        cy="466"
        r="10"
        fill={powered ? '#22c55e' : '#ef4444'}
        filter="url(#glow)"
        className={powered ? '' : 'motion-safe:animate-pulse'}
      />

      {/* Keycard reader */}
      <rect x="1256" y="360" width="34" height="72" rx="6" fill="#1a202c" stroke={INK} strokeWidth="3" />
      <rect x="1263" y="372" width="20" height="8" rx="2" fill={powered ? '#22c55e' : '#7f1d1d'} filter={powered ? 'url(#glow)' : undefined} />
      <rect x="1264" y="392" width="18" height="30" rx="3" fill="#2d3748" />

      {/* Exit door */}
      <rect x="1300" y="110" width="240" height="530" fill="#1c2436" stroke={INK} strokeWidth={LINE} />
      {escaped ? (
        <g>
          <rect x="1316" y="126" width="208" height="514" fill="#e2e8f0" />
          <polygon points="1316,126 1360,150 1360,620 1316,640" fill="#3a4a64" stroke={INK} strokeWidth="3" />
        </g>
      ) : (
        <g>
          <rect x="1316" y="126" width="208" height="514" fill="#3a4a64" stroke={INK} strokeWidth="3" />
          <rect x="1356" y="160" width="128" height="140" rx="6" fill="url(#glass)" stroke={INK} strokeWidth="3" />
          <line x1="1370" y1="270" x2="1420" y2="180" stroke="#94a3b8" strokeWidth="4" opacity="0.5" />
          <rect x="1340" y="340" width="160" height="230" rx="6" fill="none" stroke="#2d3a52" strokeWidth="4" />
          <rect x="1488" y="390" width="22" height="16" rx="4" fill="#cbd5e1" stroke={INK} strokeWidth="2" />
          <rect x="1460" y="394" width="40" height="10" rx="4" fill="#cbd5e1" stroke={INK} strokeWidth="2" />
          <rect x="1316" y="600" width="208" height="40" fill="#4a5a76" />
        </g>
      )}

      {/* Emergency beacon */}
      <rect x="1080" y="0" width="70" height="20" rx="4" fill="#4a5568" stroke={INK} strokeWidth="3" />
      <circle
        cx="1115"
        cy="28"
        r="16"
        fill={powered ? '#7f1d1d' : '#ef4444'}
        stroke={INK}
        strokeWidth="3"
        filter={powered ? undefined : 'url(#glow)'}
      />

      {/* Desk in the foreground */}
      <polygon points="120,770 1480,770 1600,870 0,870" fill="#8a5a3f" stroke={INK} strokeWidth={LINE} />
      <polygon points="120,770 1480,770 1494,782 106,782" fill="#a06b4c" />
      <rect x="0" y="870" width={SCENE_WIDTH} height="130" fill="#5c3826" stroke={INK} strokeWidth={LINE} />
      <rect x="0" y="870" width={SCENE_WIDTH} height="10" fill="#6e4530" />

      {/* Desk drawer with the symbol lock */}
      {drawerOpen ? (
        <g>
          <rect x="620" y="884" width="360" height="56" fill="#140b06" stroke={INK} strokeWidth="3" />
          <rect x="606" y="930" width="388" height="70" rx="6" fill="#7a4d36" stroke={INK} strokeWidth={LINE} />
          <rect x="770" y="956" width="60" height="12" rx="6" fill="#d6d3d1" stroke={INK} strokeWidth="2" />
        </g>
      ) : (
        <g>
          <rect x="620" y="884" width="360" height="100" rx="6" fill="#6e4530" stroke={INK} strokeWidth={LINE} />
          <rect x="680" y="900" width="240" height="44" rx="6" fill="#3a2418" stroke={INK} strokeWidth="3" />
          {['■', '◆', '●', '▲'].map((symbol, index) => (
            <text
              key={symbol}
              x={710 + index * 60}
              y="932"
              textAnchor="middle"
              fontSize="24"
              fill="#f6e05e"
            >
              {symbol}
            </text>
          ))}
          <rect x="770" y="956" width="60" height="12" rx="6" fill="#d6d3d1" stroke={INK} strokeWidth="2" />
        </g>
      )}

      {/* Things on the desk */}
      <ellipse cx="250" cy="806" rx="70" ry="12" fill="#000" opacity="0.25" />
      <polygon points="210,740 290,740 278,806 222,806" fill="#c05621" stroke={INK} strokeWidth="3" />
      <rect x="204" y="732" width="92" height="14" rx="4" fill="#dd6b20" stroke={INK} strokeWidth="3" />
      {[
        [250, 700, 0],
        [218, 690, -35],
        [282, 690, 35],
        [200, 716, -60],
        [300, 716, 60],
      ].map(([x, y, angle], index) => (
        <ellipse
          key={index}
          cx={x}
          cy={y}
          rx="16"
          ry="38"
          transform={`rotate(${angle} ${x} ${y + 30})`}
          fill={index % 2 ? '#48bb78' : '#38a169'}
          stroke={INK}
          strokeWidth="3"
        />
      ))}

      <ellipse cx="440" cy="812" rx="90" ry="12" fill="#000" opacity="0.25" />
      <rect x="370" y="776" width="150" height="30" rx="4" fill="#2c7a7b" stroke={INK} strokeWidth="3" />
      <rect x="384" y="748" width="130" height="28" rx="4" fill="#553c9a" stroke={INK} strokeWidth="3" />
      <rect x="376" y="784" width="136" height="5" fill="#ffffff" opacity="0.3" />

      <ellipse cx="1080" cy="814" rx="80" ry="10" fill="#000" opacity="0.25" />
      <circle cx="1050" cy="790" r="30" fill="url(#glass)" stroke="#2d3748" strokeWidth="8" />
      <line x1="1072" y1="812" x2="1130" y2="838" stroke="#2d3748" strokeWidth="12" strokeLinecap="round" />

      <g transform="rotate(-8 1300 812)">
        <rect x="1230" y="790" width="150" height="46" fill="#f3e9cf" stroke={INK} strokeWidth="3" />
        <path d="M1244 804 H1360 M1244 816 H1340 M1244 828 H1352" stroke="#a08c66" strokeWidth="3" />
      </g>

      {/* Lighting: darker during the brownout, with a hole where the UV beam shines */}
      <rect
        width={SCENE_WIDTH}
        height={SCENE_HEIGHT}
        fill="#03050a"
        opacity={powered ? 0 : 0.72}
        mask={beam ? 'url(#beam-hole)' : undefined}
        className="transition-opacity duration-1000"
      />
      {/* Countdown display above the door, drawn over the darkness but under the red alarm light */}
      <rect x="1340" y="30" width="160" height="70" rx="8" fill="#0a0a0a" stroke={INK} strokeWidth="4" />
      <rect x="1348" y="38" width="144" height="54" rx="4" fill="#120d02" />
      <text
        x="1420"
        y="81"
        textAnchor="middle"
        fontSize="44"
        fontWeight="700"
        fontFamily="ui-monospace, monospace"
        fill={urgent ? '#f87171' : '#fbbf24'}
        opacity="0.1"
      >
        88:88
      </text>
      <text
        x="1420"
        y="81"
        textAnchor="middle"
        fontSize="44"
        fontWeight="700"
        fontFamily="ui-monospace, monospace"
        fill={urgent ? '#f87171' : '#fbbf24'}
        filter="url(#glow)"
        className={urgent ? 'motion-safe:animate-pulse' : undefined}
      >
        {clock}
      </text>

      {!powered && (
        <rect
          width={SCENE_WIDTH}
          height={SCENE_HEIGHT}
          fill="url(#alarm)"
          className="motion-safe:animate-pulse"
        />
      )}

      {/* Glow around the object under the pointer or finger */}
      {highlighted && (
        <g fill="none" stroke="#fde68a" strokeWidth="5" filter="url(#glow)">
          {outlines[highlighted]}
        </g>
      )}

      {/* UV flashlight beam and the hidden ink it reveals */}
      {beam && (
        <g>
          <circle cx={beam.x} cy={beam.y} r={BEAM_RADIUS} fill="#a855f7" opacity="0.2" />
          <g clipPath="url(#beam-clip)" filter="url(#glow)">
            <text
              x="630"
              y="262"
              textAnchor="middle"
              fontSize="56"
              fontFamily="monospace"
              fontWeight="700"
              fill="#e9d5ff"
            >
              3 1 4 2
            </text>
            <path
              d="M800 300 Q850 330 880 290"
              stroke="#e9d5ff"
              strokeWidth="6"
              fill="none"
              strokeLinecap="round"
            />
            <polygon points="872,276 896,284 878,302" fill="#e9d5ff" />
          </g>
          <circle
            cx={beam.x}
            cy={beam.y}
            r={BEAM_RADIUS}
            fill="none"
            stroke="#c084fc"
            strokeOpacity="0.6"
            strokeWidth="3"
          />
        </g>
      )}
    </svg>
  );
}
