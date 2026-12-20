import { describe, expect, it } from 'vitest';
import { GAME_DURATION_MS, MAX_HINTS } from './data';
import {
  canAttempt,
  checkTimeout,
  createInitialState,
  getHint,
  inspectHotspot,
  isUnlocked,
  isValidSave,
  pauseGame,
  recordEnd,
  resumeGame,
  searchHotspot,
  selectItem,
  startGame,
  submitAnswer,
  timeLeft,
  applyItem,
} from './logic';
import type { GameState } from './types';

const NOW = 1_000_000;

function playThroughTo(step: 'note' | 'uv' | 'code' | 'safe' | 'power'): GameState {
  let state = startGame(NOW);
  state = searchHotspot(state, 'bookshelf').state;
  if (step === 'note') return state;
  state = submitAnswer(state, 'symbolLock', 'circle,triangle,diamond,square').state;
  if (step === 'uv') return state;
  state = applyItem(state, 'uvLight', 'painting').state;
  if (step === 'code') return state;
  state = submitAnswer(state, 'safeDial', '3142').state;
  if (step === 'safe') return state;
  return applyItem(state, 'battery', 'powerPanel').state;
}

describe('starting and timing', () => {
  it('starts a game with a 15 minute timer', () => {
    const state = startGame(NOW);
    expect(state.status).toBe('playing');
    expect(timeLeft(state, NOW)).toBe(GAME_DURATION_MS);
  });

  it('never reports negative time', () => {
    expect(timeLeft(startGame(NOW), NOW + GAME_DURATION_MS * 2)).toBe(0);
  });

  it('loses when time runs out', () => {
    const result = checkTimeout(startGame(NOW), NOW + GAME_DURATION_MS);
    expect(result.state.status).toBe('lost');
  });

  it('does not lose before time runs out', () => {
    const result = checkTimeout(startGame(NOW), NOW + 1000);
    expect(result.state.status).toBe('playing');
  });
});

describe('pausing', () => {
  it('freezes the remaining time when paused', () => {
    const paused = pauseGame(startGame(NOW), NOW + 60_000);
    expect(paused.status).toBe('paused');
    expect(paused.endsAt).toBeNull();
    expect(paused.pausedRemaining).toBe(GAME_DURATION_MS - 60_000);
  });

  it('continues from the same time after a long break', () => {
    const paused = pauseGame(startGame(NOW), NOW + 60_000);
    const resumed = resumeGame(paused, NOW + 10 * 60 * 60 * 1000);
    expect(resumed.status).toBe('playing');
    expect(timeLeft(resumed, NOW + 10 * 60 * 60 * 1000)).toBe(GAME_DURATION_MS - 60_000);
  });

  it('cannot lose while paused', () => {
    const paused = pauseGame(startGame(NOW), NOW);
    expect(checkTimeout(paused, NOW + GAME_DURATION_MS * 2).state.status).toBe('paused');
  });

  it('blocks actions while paused', () => {
    const paused = pauseGame(startGame(NOW), NOW);
    expect(searchHotspot(paused, 'bookshelf').state.inventory).toEqual([]);
  });

  it('does nothing when pausing a finished game', () => {
    const lost = checkTimeout(startGame(NOW), NOW + GAME_DURATION_MS).state;
    expect(pauseGame(lost, NOW)).toBe(lost);
  });
});

describe('searching', () => {
  it('finds the note on the bookshelf', () => {
    const result = searchHotspot(startGame(NOW), 'bookshelf');
    expect(result.state.inventory).toEqual(['note']);
    expect(result.tone).toBe('success');
  });

  it('does not give the note twice', () => {
    const once = searchHotspot(startGame(NOW), 'bookshelf').state;
    const twice = searchHotspot(once, 'bookshelf').state;
    expect(twice.inventory).toEqual(['note']);
  });
});

describe('inspecting the room', () => {
  it('searches hotspots that hide items', () => {
    expect(inspectHotspot(startGame(NOW), 'bookshelf').state.inventory).toEqual(['note']);
  });

  it('shows the locked message for a locked puzzle', () => {
    const result = inspectHotspot(startGame(NOW), 'safe');
    expect(result.message).toBe('A combination safe. You need a code first.');
  });

  it('says there is nothing left to see once a puzzle is solved', () => {
    const result = inspectHotspot(playThroughTo('uv'), 'drawer');
    expect(result.message).toBe('Nothing else to see here.');
  });

  it('says there is nothing left to see in a spot already searched', () => {
    const result = inspectHotspot(playThroughTo('note'), 'bookshelf');
    expect(result.message).toBe('Nothing else to see here.');
    expect(result.state.inventory).toEqual(['note']);
  });

  it('only allows answer puzzles that are unlocked and unsolved', () => {
    expect(canAttempt(startGame(NOW), 'symbolLock')).toBe(false);
    expect(canAttempt(playThroughTo('note'), 'symbolLock')).toBe(true);
    expect(canAttempt(playThroughTo('uv'), 'symbolLock')).toBe(false);
    expect(canAttempt(playThroughTo('uv'), 'uvReveal')).toBe(false);
  });
});

describe('symbol lock', () => {
  it('is locked without the note', () => {
    const result = submitAnswer(startGame(NOW), 'symbolLock', 'circle,triangle,diamond,square');
    expect(result.tone).toBe('error');
    expect(result.state.inventory).not.toContain('uvLight');
  });

  it('rejects a wrong order and counts the attempt', () => {
    const result = submitAnswer(playThroughTo('note'), 'symbolLock', 'square,circle,triangle,diamond');
    expect(result.tone).toBe('error');
    expect(result.state.attempts.symbolLock).toBe(1);
  });

  it('gives the UV flashlight for the right order', () => {
    const state = playThroughTo('uv');
    expect(state.inventory).toContain('uvLight');
    expect(state.solved).toContain('symbolLock');
  });

  it('ignores spaces and capitals in the answer', () => {
    const result = submitAnswer(playThroughTo('note'), 'symbolLock', ' Circle, Triangle, Diamond, Square ');
    expect(result.tone).toBe('success');
  });

  it('does not reward twice', () => {
    const again = submitAnswer(playThroughTo('uv'), 'symbolLock', 'circle,triangle,diamond,square');
    expect(again.state.inventory.filter((item) => item === 'uvLight')).toHaveLength(1);
  });
});

describe('cheating is not possible', () => {
  it('cannot open the safe before the code is revealed, even with the right code', () => {
    const result = submitAnswer(playThroughTo('uv'), 'safeDial', '3142');
    expect(result.tone).toBe('error');
    expect(result.state.inventory).not.toContain('keycard');
  });

  it('cannot use the keycard before power is restored', () => {
    const result = applyItem(playThroughTo('safe'), 'keycard', 'door');
    expect(result.tone).toBe('error');
    expect(result.state.status).toBe('playing');
    expect(result.state.inventory).toContain('keycard');
  });

  it('cannot use an item the player does not have', () => {
    const result = applyItem(startGame(NOW), 'uvLight', 'painting');
    expect(result.tone).toBe('error');
  });

  it('cannot use an item on the wrong hotspot', () => {
    const result = applyItem(playThroughTo('uv'), 'uvLight', 'safe');
    expect(result.tone).toBe('error');
  });

  it('ignores all actions after the game ends', () => {
    const lost = checkTimeout(playThroughTo('note'), NOW + GAME_DURATION_MS).state;
    const result = submitAnswer(lost, 'symbolLock', 'circle,triangle,diamond,square');
    expect(result.state.inventory).not.toContain('uvLight');
  });
});

describe('full escape', () => {
  it('uses up the battery and unlocks the door', () => {
    const state = playThroughTo('power');
    expect(state.inventory).not.toContain('battery');
    expect(state.usedItems).toContain('battery');
    expect(isUnlocked(state, 'exitDoor')).toBe(true);
  });

  it('wins when the keycard is used on the powered door', () => {
    const result = applyItem(playThroughTo('power'), 'keycard', 'door');
    expect(result.state.status).toBe('won');
  });
});

describe('recording the end of the game', () => {
  it('records the time left when the player escapes', () => {
    const won = applyItem(playThroughTo('power'), 'keycard', 'door').state;
    const ended = recordEnd(won, NOW + 60_000);
    expect(ended.timeLeftAtEnd).toBe(GAME_DURATION_MS - 60_000);
    expect(ended.endsAt).toBeNull();
  });

  it('records zero time left when the player runs out of time', () => {
    const lost = checkTimeout(startGame(NOW), NOW + GAME_DURATION_MS).state;
    expect(recordEnd(lost, NOW + GAME_DURATION_MS).timeLeftAtEnd).toBe(0);
  });

  it('only records the end once', () => {
    const won = applyItem(playThroughTo('power'), 'keycard', 'door').state;
    const ended = recordEnd(won, NOW + 60_000);
    expect(recordEnd(ended, NOW + 120_000)).toBe(ended);
  });

  it('does nothing while the game is still running', () => {
    const playing = startGame(NOW);
    expect(recordEnd(playing, NOW)).toBe(playing);
  });
});

describe('items and hints', () => {
  it('selects and deselects an item', () => {
    const selected = selectItem(playThroughTo('note'), 'note');
    expect(selected.selectedItem).toBe('note');
    expect(selectItem(selected, 'note').selectedItem).toBeNull();
  });

  it('cannot select an item not in the inventory', () => {
    expect(selectItem(startGame(NOW), 'keycard').selectedItem).toBeNull();
  });

  it('gives a hint for the current step and remembers it', () => {
    const result = getHint(playThroughTo('uv'));
    expect(result.message).toContain('different kind of light');
    expect(result.state.hintsUsed).toBe(1);
    expect(result.state.hintLog).toEqual(['uvReveal']);
  });

  it('does not spend a second hint on the same step', () => {
    const once = getHint(startGame(NOW)).state;
    const twice = getHint(once);
    expect(twice.message).toContain('already have the hint');
    expect(twice.state.hintsUsed).toBe(1);
  });

  it('gives a new hint once the player reaches the next step', () => {
    const first = getHint(playThroughTo('note')).state;
    const moved = submitAnswer(first, 'symbolLock', 'circle,triangle,diamond,square').state;
    const second = getHint(moved).state;
    expect(second.hintLog).toEqual(['symbolLock', 'uvReveal']);
    expect(second.hintsUsed).toBe(2);
  });

  it('refuses hints after the limit', () => {
    const state = { ...playThroughTo('uv'), hintsUsed: MAX_HINTS };
    const result = getHint(state);
    expect(result.message).toBe('No hints left.');
    expect(result.state.hintsUsed).toBe(MAX_HINTS);
  });
});

describe('save validation', () => {
  it('accepts a real game state', () => {
    expect(isValidSave(startGame(NOW))).toBe(true);
    expect(isValidSave(createInitialState())).toBe(true);
  });

  it('rejects corrupted data', () => {
    expect(isValidSave(null)).toBe(false);
    expect(isValidSave('hello')).toBe(false);
    expect(isValidSave({ status: 'flying' })).toBe(false);
  });
});
