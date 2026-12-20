export type ItemId = 'note' | 'uvLight' | 'battery' | 'keycard';

export type PuzzleId = 'symbolLock' | 'uvReveal' | 'safeDial' | 'backupPower' | 'exitDoor';

export type HotspotId = 'bookshelf' | 'drawer' | 'painting' | 'safe' | 'powerPanel' | 'door';

export type GameStatus = 'idle' | 'playing' | 'paused' | 'won' | 'lost';

export interface Item {
  id: ItemId;
  name: string;
  description: string;
  icon: string;
}

export type Requirement =
  | { type: 'item'; id: ItemId }
  | { type: 'puzzle'; id: PuzzleId };

export interface Puzzle {
  id: PuzzleId;
  name: string;
  hotspot: HotspotId;
  requires: Requirement[];
  rewards: ItemId[];
  consumes?: ItemId[];
  solution?: string;
  hint: string;
  lockedMessage: string;
  solvedMessage: string;
}

export interface Hotspot {
  id: HotspotId;
  label: string;
  description: string;
  reveals?: ItemId[];
  puzzle?: PuzzleId;
}

export interface GameState {
  status: GameStatus;
  endsAt: number | null;
  pausedRemaining: number | null;
  timeLeftAtEnd: number | null;
  inventory: ItemId[];
  usedItems: ItemId[];
  selectedItem: ItemId | null;
  searched: HotspotId[];
  solved: PuzzleId[];
  hintsUsed: number;
  hintLog: PuzzleId[];
  attempts: Partial<Record<PuzzleId, number>>;
}

export type FeedbackTone = 'success' | 'error' | 'info';

export interface ActionResult {
  state: GameState;
  message: string;
  tone: FeedbackTone;
}
