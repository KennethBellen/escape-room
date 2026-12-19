import type { Hotspot, HotspotId, Item, ItemId, Puzzle, PuzzleId } from './types';

export const GAME_DURATION_MS = 15 * 60 * 1000;
export const MAX_HINTS = 3;
export const SAVE_KEY = 'escape-room-save-v4';

export const ITEMS: Record<ItemId, Item> = {
  note: {
    id: 'note',
    name: 'Torn note',
    description: 'A scrap of paper with four symbols: ● ▲ ◆ ■',
    icon: '📜',
  },
  uvLight: {
    id: 'uvLight',
    name: 'UV flashlight',
    description: 'A small flashlight that glows purple. Shows hidden ink.',
    icon: '🔦',
  },
  fuse: {
    id: 'fuse',
    name: 'Fuse',
    description: 'A heavy glass fuse. It looks like it fits a power panel.',
    icon: '🔌',
  },
  keycard: {
    id: 'keycard',
    name: 'Keycard',
    description: 'Facility access card. The door reader needs power to accept it.',
    icon: '💳',
  },
};

export const PUZZLE_ORDER: PuzzleId[] = ['symbolLock', 'uvReveal', 'safeDial', 'fuseBox', 'exitDoor'];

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
    rewards: ['fuse', 'keycard'],
    solution: '3142',
    hint: 'The safe needs a 4-digit code. It is hidden somewhere you can only see with UV light.',
    lockedMessage: 'A combination safe. You need a code first.',
    solvedMessage: 'The dial clicks into place. Inside: a fuse and a keycard.',
  },
  fuseBox: {
    id: 'fuseBox',
    name: 'Power panel',
    hotspot: 'fuseBoxPanel',
    requires: [{ type: 'item', id: 'fuse' }],
    rewards: [],
    consumes: ['fuse'],
    hint: 'The door has no power. The panel has an empty fuse slot.',
    lockedMessage: 'The panel has an empty fuse slot. Nothing works without power.',
    solvedMessage: 'The fuse slots in. Lights flicker on and the door reader beeps.',
  },
  exitDoor: {
    id: 'exitDoor',
    name: 'Exit door',
    hotspot: 'door',
    requires: [
      { type: 'puzzle', id: 'fuseBox' },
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
  fuseBoxPanel: {
    id: 'fuseBoxPanel',
    label: 'Power panel',
    description: 'A grey panel with an empty fuse slot.',
    puzzle: 'fuseBox',
  },
  door: {
    id: 'door',
    label: 'Exit door',
    description: 'A sealed door with a keycard reader.',
    puzzle: 'exitDoor',
  },
};
