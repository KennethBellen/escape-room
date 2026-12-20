# Technical Architecture

> Assessment sections 6.3 and 6.4.

## Overview

The app is split into three layers so that each can change without breaking the others.

| Layer | Folder | Responsibility |
| --- | --- | --- |
| Data | `game/types.ts`, `game/data.ts` | What items, puzzles and spots exist, and the game settings |
| Logic | `game/logic.ts` | Pure functions that decide what is allowed. No React, no browser |
| State | `game/store.ts` | One Zustand store that calls the logic and saves progress |
| UI | `app/`, `components/`, `hooks/` | Show the state and call store actions. No game rules |

Because the rules are pure functions, they are covered by 40 unit tests that run in under a second, and adding a puzzle is mostly a new entry in `data.ts`.

## Project structure

```
app/
  layout.tsx            metadata
  page.tsx              title screen (Server Component)
  intro/page.tsx        story and how to play (Server Component)
  play/page.tsx         renders GameScreen
game/
  types.ts              GameState, Item, Puzzle, Hotspot, Requirement
  data.ts               items, puzzles, spots, settings, SAVE_KEY
  logic.ts              rule functions
  logic.test.ts         unit tests (Vitest)
  store.ts              Zustand store, persistence, useHasHydrated
components/
  TitleMenu.tsx, StartButton.tsx, GameScreen.tsx, SceneBackdrop.tsx, GameSounds.tsx
  room/                 Room, RoomArt (SVG drawing), Hotspot, layout, perspective
  hud/                  Timer, HintButton, SoundToggle, Inventory, MessageToast
  puzzles/              SymbolLock, SafeDial
  modals/               ItemInspect, HintPanel, EndScreen
hooks/
  useCountdown.ts       ticking clock
  useGameClock.ts       time left, display text and warning state
  useEscapeKey.ts       close panels with Escape
  useGameSounds.ts      plays sounds when the game state changes
sound/
  sounds.ts             sound effects made with the Web Audio API
  soundStore.ts         mute setting (saved separately from the game)
docs/
```

## Data model

- IDs are string literal unions (`'note' | 'uvLight' | ...`), so a misspelled ID is a compile error.
- Each puzzle lists what it `requires`, what it `rewards` and what it `consumes`. `Requirement` is a discriminated union: `{ type: 'item' }` or `{ type: 'puzzle' }`.
- Puzzles with a `solution` are typed or entered answers (symbol lock, safe). Puzzles without one are solved by using an item (UV flashlight, backup battery, keycard).
- `GameState` holds only what changes: status, timing fields, inventory, solved puzzles, searched spots, hints and attempts.

## Key logic functions

| Function | What it does |
| --- | --- |
| `startGame`, `pauseGame`, `resumeGame`, `recordEnd` | Start, pause, continue and stop the clock |
| `isUnlocked` | True only when every requirement is met; the whole unlock system in one line |
| `inspectHotspot`, `searchHotspot` | Look at a spot; items are found once only |
| `submitAnswer` | Typed answers; checks the unlock before the answer, so a known code cannot be used early |
| `applyItem` | Use an item on a spot; the only way to solve item puzzles |
| `canAttempt` | Whether a puzzle panel may open |
| `getHint` | Hint for the current step; never spends two hints on one step; at most 3 |
| `checkTimeout`, `isValidSave` | Losing at 0:00; rejecting broken or old saves |

Every action returns `{ state, message, tone }` and never changes the old state.

## State management

I used **Zustand**: one small global store that any component can read with a selector, with no Provider and no prop drilling. Its `persist` middleware saves the game to localStorage after every change.

- **Actions are thin:** each one calls a logic function and saves the result. The store contains no rules.
- **`merge` + `isValidSave`** ignore broken saves, and `SAVE_KEY` is versioned so old saves are dropped when the shape of `GameState` changes.
- **`useHasHydrated`** (built on `useSyncExternalStore`) waits until the save has loaded in the browser, which prevents hydration errors.
- Local UI state that no other component needs (typed input, dial rotation, which panel is open) stays in `useState`.

## Timer design

The timer stores `endsAt`, the moment time runs out, instead of counting down a number. Time left is `endsAt - now`, so it stays correct after a refresh or in a background tab.

- **Pause:** leaving the game, switching tabs or closing the page stores `pausedRemaining` and clears `endsAt`; Continue sets a new `endsAt`.
- **End:** `recordEnd` stores `timeLeftAtEnd` once, for the win screen.
- `useGameClock` turns this into the display text and the under-2-minutes warning. Both the wall display above the exit door and the hidden header timer use it, so the calculation exists once.

## Component communication

- Components read from the store with selectors and call store actions.
- `Room` decides what a tap means (open a puzzle, use an item, or inspect) and tells `GameScreen` which puzzle to open through a callback prop, `onOpenPuzzle`.
- `Hotspot` and `RoomArt` know nothing about the game: they receive props. `RoomArt` gets six true/false values (note found, drawer open, safe open, power on, escaped) plus the beam position and the clock, and draws the room to match.

## The room scene

- `RoomArt` is one SVG on a 1600 × 1000 grid. It is decoration only (`aria-hidden`, `pointer-events-none`).
- Invisible `<button>`s sit on top, placed from `layout.ts` in percentages so they line up at any size.
- **3D objects:** `perspective.ts` has a `project(x, y, z)` function. `z` is how far an object sticks out from the back wall; the further out, the bigger it is drawn and the further it moves away from the vanishing point in the middle of the room. A `Solid` component uses it to draw a box's front, top and side faces, and only the faces the player can see.
- A `Plane` component draws detail on a surface facing the player at depth `z`. Because a flat surface at one depth only gets scaled toward the vanishing point, it wraps plain SVG in a single `matrix(...)` transform, so the safe door, the drawer and the books are drawn in normal coordinates. The painting hangs on the left wall: `leftWallMatrix` maps the flat landscape onto the wall, and a clip path in the true wall shape keeps its edges exact. `RightWallSign` does the same for the EXIT sign on the right wall, and the countdown above it uses a small matrix calculated at its centre (`sideWallMatrix`) so the digits slant with the wall; the hidden UV digits on the painting use the same function.
- `RoomArt` is split into small components (`Bookshelf`, `Painting`, `Safe`, `PowerPanel`, `ExitDoor`, `Plant`, `Desk`), so each object can be changed on its own.
- The clickable areas in `layout.ts` are calculated from the same `project` function (`screenBounds`), so a button always covers the object it belongs to.
- The torn note's outline is defined once in `components/items/tornNote.tsx` (`TORN_NOTE_SHAPE`, in a 100 × 138 box). The bookshelf scales it into place with a transform, the inventory shows it as `NoteIcon`, and the close-up `NoteArt` draws the symbols on it, so all three always match.
- `SceneBackdrop` reuses `RoomArt`, blurred, behind the title and intro screens.
- SVG layers are drawn in order: room, darkness, countdown, red alarm, object glow, UV beam.
- The UV flashlight uses an SVG **mask** to cut a hole in the darkness and a **clipPath** so hidden ink only shows inside the beam.

## Sound

- `sound/sounds.ts` creates every sound in code with the **Web Audio API**: an oscillator makes a tone (its pitch and wave shape decide the sound), and a gain node fades it in and out so it does not click. The safe's clunk is random noise through a low-pass filter. There are no audio files.
- Browsers block sound until the player taps or presses a key, so `unlockAudio` starts the audio on the first interaction.
- `useGameSounds` subscribes to the game store and compares the new state with the previous one. For example, when `backupPower` appears in `solved`, it plays the power-up sound. The game logic did not change, and no tests had to change.
- The hook lives in `<GameSounds />`, a component that renders nothing, so the clock tick (which updates every second) only re-renders that component and not the whole screen.
- The mute setting is a second, small Zustand store with its own localStorage key, so it is not part of the game save.

## Next.js App Router

- Pages that only show content (title, intro) are **Server Components**.
- Anything interactive or that reads the saved game is a **Client Component** with `'use client'` (TitleMenu, StartButton, GameScreen and everything under it).

## Technical skills applied

| Skill | Where | Why |
| --- | --- | --- |
| TypeScript unions, interfaces, type guards | `types.ts`, `isValidSave`, `SymbolId` built from data | Catch mistakes at compile time and validate saved data |
| Pure functions and immutability | `logic.ts` | Easy to test and predictable for React |
| Unit testing | `logic.test.ts` | Proves the rules, including "cheater" cases |
| Global state with persistence | `store.ts` | Shared state and save/restore without a backend |
| Custom hooks | `useCountdown`, `useGameClock`, `useEscapeKey` | Share logic between components without copying it |
| `useSyncExternalStore` | `useCountdown`, `useHasHydrated` | Read the clock and the save safely |
| Pointer events and geometry | `SafeDial`, `Room` | Dragging the dial with `atan2`, moving the UV beam |
| SVG (masks, clip paths, filters) | `RoomArt`, `SafeDial` | The illustrated room, glows and the flashlight |
| Conditional rendering | Throughout | The room and panels change with the game state |
| Accessibility (ARIA, keyboard) | Hotspots, dial, panels | Usable with a keyboard and screen reader |
| Animations | Tailwind keyframes | Shake, flicker, pulse, fade-up, all respecting reduce motion |
| Perspective projection | `perspective.ts`, `RoomArt` | Draw 3D-looking objects from simple 3D coordinates |
| Web Audio API | `sound/sounds.ts` | Sound effects without audio files |
| Store subscriptions | `useGameSounds` | React to changes in the game without touching the rules |
| Custom variants and container queries | `globals.css`, `GameScreen`, `Room` | A sideways-phone layout and a room that fits its space |

## How AI influenced the architecture

The AI proposed the data / logic / UI split and the `endsAt` timer at the start, and I kept both. I questioned its choices when bugs appeared, for example the `useItem` name and the hook placed after an early return, and those are documented in [AI_LOG.md](AI_LOG.md).
