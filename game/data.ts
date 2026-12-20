import type { Hotspot, HotspotId, Item, ItemId, Puzzle, PuzzleId } from './types';

export const GAME_DURATION_MS = 15 * 60 * 1000;
export const MAX_HINTS = 3;
export const SAVE_KEY = 'escape-room-save-v5';

export const ITEMS: Record<ItemId, Item> = {
  note: {
    id: 'note',
    name: 'Torn note',
    description: 'A torn scrap of paper. Someone scribbled four symbols on it, in order.',
    icon: '📜',
  },
  uvLight: {
    id: 'uvLight',
    name: 'UV flashlight',
    description: 'A small flashlight that glows purple. Shows hidden ink.',
    icon: '🔦',
  },
  battery: {
    id: 'battery',
    name: 'Backup battery',
    description: 'A heavy, fully charged battery pack. It looks like it fits the emergency power unit.',
    icon: '🔋',
  },
  keycard: {
    id: 'keycard',
    name: 'Keycard',
    description: 'Facility access card. The door reader needs power to accept it.',
    icon: '💳',
  },
};

export const PUZZLE_ORDER: PuzzleId[] = ['symbolLock', 'uvReveal', 'safeDial', 'backupPower', 'exitDoor'];

export const PUZZLES: Record<PuzzleId, Puzzle> = {
  symbolLock: {
    id: 'symbolLock',
    name: 'Symbol lock',
    hotspot: 'drawer',
    requires: [{ type: 'item', id: 'note' }],
    rewards: ['uvLight'],
    solution: 'circle,triangle,diamond,square',
    hint: 'The drawer wants four symbols in order. Something on the bookshelf shows them.',
    lockedMessage: 'Four symbol buttons. You have no idea which order to press them in.',
    solvedMessage: 'Click. The drawer slides open. Inside: a UV flashlight.',
  },
  uvReveal: {
    id: 'uvReveal',
    name: 'Hidden ink',
    hotspot: 'painting',
    requires: [{ type: 'item', id: 'uvLight' }],
    rewards: [],
    hint: 'The painting looks ordinary in normal light. Try a different kind of light.',
    lockedMessage: 'An old painting of the lab. Nothing unusual... in this light.',
    solvedMessage: 'Glowing digits appear on the painting under the UV light.',
  },
  safeDial: {
    id: 'safeDial',
    name: 'Wall safe',
    hotspot: 'safe',
    requires: [{ type: 'puzzle', id: 'uvReveal' }],
    rewards: ['battery', 'keycard'],
    solution: '3142',
    hint: 'The safe needs a 4-digit code. It is hidden somewhere you can only see with UV light.',
    lockedMessage: 'A combination safe. You need a code first.',
    solvedMessage: 'The dial clicks into place. Inside: a backup battery and a keycard.',
  },
  backupPower: {
    id: 'backupPower',
    name: 'Emergency power',
    hotspot: 'powerPanel',
    requires: [{ type: 'item', id: 'battery' }],
    rewards: [],
    consumes: ['battery'],
    hint: 'The building has no power. The emergency power unit has an empty battery slot.',
    lockedMessage: 'The emergency power unit has an empty battery slot. Nothing works without power.',
    solvedMessage: 'The battery clicks in. Emergency power hums on, the lights come back and the door reader beeps.',
  },
  exitDoor: {
    id: 'exitDoor',
    name: 'Exit door',
    hotspot: 'door',
    requires: [
      { type: 'puzzle', id: 'backupPower' },
      { type: 'item', id: 'keycard' },
    ],
    rewards: [],
    consumes: ['keycard'],
    hint: 'Power is back. The door reader is waiting for an access card.',
    lockedMessage: 'The door reader is dark. It needs power and an access card.',
    solvedMessage: 'Access granted. The door hisses open. You escaped!',
  },
};

export const HOTSPOTS: Record<HotspotId, Hotspot> = {
  bookshelf: {
    id: 'bookshelf',
    label: 'Bookshelf',
    description: 'Dusty lab manuals. A torn note is tucked behind one of them.',
    reveals: ['note'],
  },
  drawer: {
    id: 'drawer',
    label: 'Locked drawer',
    description: 'A desk drawer with four symbol buttons.',
    puzzle: 'symbolLock',
  },
  painting: {
    id: 'painting',
    label: 'Painting',
    description: 'An old painting of the lab.',
    puzzle: 'uvReveal',
  },
  safe: {
    id: 'safe',
    label: 'Wall safe',
    description: 'A steel safe with a rotating dial.',
    puzzle: 'safeDial',
  },
  powerPanel: {
    id: 'powerPanel',
    label: 'Emergency power unit',
    description: 'An emergency power unit with an empty battery slot.',
    puzzle: 'backupPower',
  },
  door: {
    id: 'door',
    label: 'Exit door',
    description: 'A sealed door with a keycard reader.',
    puzzle: 'exitDoor',
  },
};
