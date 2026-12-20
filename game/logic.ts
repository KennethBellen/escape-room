import { GAME_DURATION_MS, HOTSPOTS, ITEMS, MAX_HINTS, PUZZLE_ORDER, PUZZLES } from './data';
import type {
  ActionResult,
  FeedbackTone,
  GameState,
  HotspotId,
  ItemId,
  Puzzle,
  PuzzleId,
  Requirement,
} from './types';

export function createInitialState(): GameState {
  return {
    status: 'idle',
    endsAt: null,
    pausedRemaining: null,
    timeLeftAtEnd: null,
    inventory: [],
    usedItems: [],
    selectedItem: null,
    searched: [],
    solved: [],
    hintsUsed: 0,
    hintLog: [],
    attempts: {},
  };
}

export function startGame(now: number): GameState {
  return { ...createInitialState(), status: 'playing', endsAt: now + GAME_DURATION_MS };
}

export function pauseGame(state: GameState, now: number): GameState {
  if (state.status !== 'playing' || state.endsAt === null) return state;
  return {
    ...state,
    status: 'paused',
    endsAt: null,
    pausedRemaining: Math.max(0, state.endsAt - now),
  };
}

export function resumeGame(state: GameState, now: number): GameState {
  if (state.status !== 'paused' || state.pausedRemaining === null) return state;
  return {
    ...state,
    status: 'playing',
    endsAt: now + state.pausedRemaining,
    pausedRemaining: null,
  };
}

export function recordEnd(state: GameState, now: number): GameState {
  const finished = state.status === 'won' || state.status === 'lost';
  if (!finished || state.timeLeftAtEnd !== null) return state;
  const timeLeftAtEnd = state.endsAt === null ? 0 : Math.max(0, state.endsAt - now);
  return { ...state, timeLeftAtEnd, endsAt: null };
}

export function timeLeft(state: GameState, now: number): number {
  if (state.endsAt === null) return 0;
  return Math.max(0, state.endsAt - now);
}

const NOTHING_HERE = 'Nothing else to see here.';

function result(state: GameState, message: string, tone: FeedbackTone): ActionResult {
  return { state, message, tone };
}

function gameOver(state: GameState): ActionResult | null {
  if (state.status === 'playing') return null;
  return result(state, 'The game is not running.', 'info');
}

function isRequirementMet(state: GameState, requirement: Requirement): boolean {
  if (requirement.type === 'item') return state.inventory.includes(requirement.id);
  return state.solved.includes(requirement.id);
}

export function isUnlocked(state: GameState, puzzleId: PuzzleId): boolean {
  return PUZZLES[puzzleId].requires.every((requirement) => isRequirementMet(state, requirement));
}

function countAttempt(state: GameState, puzzleId: PuzzleId): GameState {
  const attempts = { ...state.attempts, [puzzleId]: (state.attempts[puzzleId] ?? 0) + 1 };
  return { ...state, attempts };
}

function solve(state: GameState, puzzle: Puzzle): ActionResult {
  const consumed = puzzle.consumes ?? [];
  const newRewards = puzzle.rewards.filter((item) => !state.inventory.includes(item));
  const inventory = [...state.inventory.filter((item) => !consumed.includes(item)), ...newRewards];
  const selectedItem =
    state.selectedItem && consumed.includes(state.selectedItem) ? null : state.selectedItem;

  const next: GameState = {
    ...state,
    inventory,
    selectedItem,
    usedItems: [...state.usedItems, ...consumed],
    solved: [...state.solved, puzzle.id],
    status: puzzle.id === 'exitDoor' ? 'won' : state.status,
  };

  return result(next, puzzle.solvedMessage, 'success');
}

function normalise(answer: string): string {
  return answer.trim().toLowerCase().replace(/\s+/g, '');
}

export function searchHotspot(state: GameState, hotspotId: HotspotId): ActionResult {
  const blocked = gameOver(state);
  if (blocked) return blocked;

  const hotspot = HOTSPOTS[hotspotId];
  if (!hotspot.reveals?.length) return result(state, hotspot.description, 'info');
  if (state.searched.includes(hotspotId)) return result(state, NOTHING_HERE, 'info');

  const found = hotspot.reveals.filter((item) => !state.inventory.includes(item));
  const names = found.map((item) => ITEMS[item].name).join(', ');
  const next: GameState = {
    ...state,
    searched: [...state.searched, hotspotId],
    inventory: [...state.inventory, ...found],
  };

  return result(next, `${hotspot.description} You found: ${names}.`, 'success');
}

export function inspectHotspot(state: GameState, hotspotId: HotspotId): ActionResult {
  const hotspot = HOTSPOTS[hotspotId];
  if (hotspot.reveals?.length) return searchHotspot(state, hotspotId);

  const blocked = gameOver(state);
  if (blocked) return blocked;

  if (!hotspot.puzzle) return result(state, hotspot.description, 'info');

  const puzzle = PUZZLES[hotspot.puzzle];
  if (state.solved.includes(puzzle.id)) return result(state, NOTHING_HERE, 'info');
  if (!isUnlocked(state, puzzle.id)) return result(state, puzzle.lockedMessage, 'info');
  return result(state, hotspot.description, 'info');
}

export function canAttempt(state: GameState, puzzleId: PuzzleId): boolean {
  const puzzle = PUZZLES[puzzleId];
  return (
    state.status === 'playing' &&
    puzzle.solution !== undefined &&
    !state.solved.includes(puzzleId) &&
    isUnlocked(state, puzzleId)
  );
}

export function submitAnswer(state: GameState, puzzleId: PuzzleId, answer: string): ActionResult {
  const blocked = gameOver(state);
  if (blocked) return blocked;

  const puzzle = PUZZLES[puzzleId];
  if (puzzle.solution === undefined) return result(state, 'Try using an item here.', 'info');
  if (state.solved.includes(puzzleId)) return result(state, 'You already solved this.', 'info');
  if (!isUnlocked(state, puzzleId)) return result(state, puzzle.lockedMessage, 'error');

  const counted = countAttempt(state, puzzleId);
  if (normalise(answer) !== puzzle.solution) return result(counted, 'That is not right.', 'error');

  return solve(counted, puzzle);
}

export function applyItem(state: GameState, itemId: ItemId, hotspotId: HotspotId): ActionResult {
  const blocked = gameOver(state);
  if (blocked) return blocked;

  if (!state.inventory.includes(itemId)) return result(state, 'You do not have that item.', 'error');

  const puzzleId = HOTSPOTS[hotspotId].puzzle;
  const puzzle = puzzleId ? PUZZLES[puzzleId] : undefined;
  const itemFits = puzzle?.requires.some((r) => r.type === 'item' && r.id === itemId);

  if (!puzzle || puzzle.solution !== undefined || !itemFits) {
    return result(state, `The ${ITEMS[itemId].name.toLowerCase()} does nothing here.`, 'error');
  }
  if (state.solved.includes(puzzle.id)) return result(state, 'You already solved this.', 'info');

  const counted = countAttempt(state, puzzle.id);
  if (!isUnlocked(counted, puzzle.id)) return result(counted, puzzle.lockedMessage, 'error');

  return solve(counted, puzzle);
}

export function selectItem(state: GameState, itemId: ItemId | null): GameState {
  if (itemId !== null && !state.inventory.includes(itemId)) return state;
  return { ...state, selectedItem: state.selectedItem === itemId ? null : itemId };
}

export function getHint(state: GameState): ActionResult {
  const blocked = gameOver(state);
  if (blocked) return blocked;

  const nextPuzzle = PUZZLE_ORDER.find((id) => !state.solved.includes(id));
  if (!nextPuzzle) return result(state, 'Nothing left to solve.', 'info');
  if (state.hintLog.includes(nextPuzzle)) {
    return result(state, 'You already have the hint for this step.', 'info');
  }
  if (state.hintsUsed >= MAX_HINTS) return result(state, 'No hints left.', 'info');

  const next: GameState = {
    ...state,
    hintsUsed: state.hintsUsed + 1,
    hintLog: [...state.hintLog, nextPuzzle],
  };
  return result(next, PUZZLES[nextPuzzle].hint, 'success');
}

export function checkTimeout(state: GameState, now: number): ActionResult {
  if (state.status !== 'playing' || state.endsAt === null || now < state.endsAt) {
    return result(state, '', 'info');
  }
  return result({ ...state, status: 'lost' }, 'Time is up. The facility is locked down.', 'error');
}

export function isValidSave(data: unknown): data is GameState {
  if (typeof data !== 'object' || data === null) return false;
  const save = data as Record<string, unknown>;
  return (
    ['idle', 'playing', 'paused', 'won', 'lost'].includes(save.status as string) &&
    (save.endsAt === null || typeof save.endsAt === 'number') &&
    (save.pausedRemaining === null || typeof save.pausedRemaining === 'number') &&
    (save.timeLeftAtEnd === null || typeof save.timeLeftAtEnd === 'number') &&
    Array.isArray(save.inventory) &&
    Array.isArray(save.usedItems) &&
    Array.isArray(save.searched) &&
    Array.isArray(save.solved) &&
    typeof save.hintsUsed === 'number' &&
    Array.isArray(save.hintLog) &&
    typeof save.attempts === 'object' &&
    save.attempts !== null
  );
}
