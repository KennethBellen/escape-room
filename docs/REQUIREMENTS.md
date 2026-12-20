# Requirements Analysis

> Assessment section 6.1. Replace every _italic prompt_ with your own words.

## How I understood the brief

I understood that the Escape Room is not mainly about the game itself. It tests whether I can build parts that depend on each other: each puzzle needs something from the one before, and the player must not be able to skip steps. So I treated it as a state management and logic problem first, and a visual design problem second.

## Breaking it into tasks

I split the work so that each step could be tested before the next one started:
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

I built the logic before the visuals. On day 1, I finished the rules with unit tests, the store, and a simple version of every screen, so all ten requirements (ER-01 to ER-10) worked and were deployed. On day 2, I improved the design: the 3D room, sound, the title and intro screens, and the phone layouts. This way, if I ran out of time, I would still have a complete working game instead of a nice-looking one that doesn't work.

## How AI helped with the analysis

I gave Claude the full assessment PDF and asked it to compare the three exercises. It explained the trade-offs, and I chose the Escape Room based on my own situation: I am applying for a frontend role and wanted something I could finish and polish. I then used it to turn the ten requirements into a puzzle chain where each step depends on the last, and checked that every requirement had a place in the plan (see Example 1 in AI_LOG.md).
