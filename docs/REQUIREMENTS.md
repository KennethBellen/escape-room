# Requirements Analysis

> Assessment section 6.1. Replace every _italic prompt_ with your own words.

## How I understood the brief

_Write 2–3 sentences: what the assessment is really testing, in your words (hint: interconnected logic, state management, no bypassing steps)._

## Breaking it into tasks

_Write how you split the work. Example structure:_

1. Plan the puzzle chain on paper
2. Define types and game data (`game/types.ts`, `game/data.ts`)
3. Write the rules as pure functions with tests (`game/logic.ts`)
4. Build the store and save/restore
5. Build the UI: room, inventory, puzzles, timer, hints, end screens
6. Polish, responsive design, edge cases, documentation

## Puzzle dependency chain

Bookshelf (find note) → Symbol lock (gives UV flashlight) → Painting under UV (reveals code) → Safe dial (gives fuse + keycard) → Power panel (uses fuse) → Exit door (uses keycard) → Escape

_Add your drawing or a screenshot of it here if you like._

## Requirement mapping

| ID | Requirement | Implemented in | Status |
| --- | --- | --- | --- |
| ER-01 | Interactive environment | `components/room/Room.tsx`, `Hotspot.tsx`, `HOTSPOTS` in `game/data.ts` | Done |
| ER-02 | 3+ interconnected puzzles | `game/data.ts` (PUZZLES: 5 linked steps) | Done |
| ER-03 | Inventory management | `components/hud/Inventory.tsx`, `modals/ItemInspect.tsx`, `selectItem` and `applyItem` in `game/logic.ts` | Done |
| ER-04 | Unlocking mechanism | `game/logic.ts` (`isUnlocked`) | Done |
| ER-05 | Countdown timer | `hooks/useCountdown.ts`, `components/hud/Timer.tsx` | Done |
| ER-06 | Hint system | `game/logic.ts` (`getHint`), `HintButton.tsx` | Done |
| ER-07 | Dynamic feedback | `components/hud/MessageToast.tsx`, shake animation, timer warning, sound effects (`hooks/useGameSounds.ts`) | Done |
| ER-08 | Mission completion | `checkTimeout`, `recordEnd` in `game/logic.ts`; `components/modals/EndScreen.tsx` | Done |
| ER-09 | Save, restore, restart | `persist` in `game/store.ts`, `pauseGame`/`resumeGame`, Continue and Play again | Done |
| ER-10 | Custom component | `components/puzzles/SafeDial.tsx` (also `SymbolLock.tsx`) | Done |

## Priorities

_Write what you built first and why (e.g. logic before visuals, so the game works even if polish runs out of time)._

## How AI helped with the analysis

_Write briefly, and log the full example in [AI_LOG.md](AI_LOG.md)._
