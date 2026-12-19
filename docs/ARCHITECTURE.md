# Technical Architecture

> Assessment sections 6.3 and 6.4. Replace every _italic prompt_ with your own words.

## Overview

The app is split into three layers:

| Layer | Folder | Responsibility |
| --- | --- | --- |
| Data | `game/data.ts`, `game/types.ts` | What items, puzzles and hotspots exist |
| Logic | `game/logic.ts` | Pure functions that decide what is allowed |
| UI | `components/`, `app/` | Display state and call actions; no game rules |

_Write why you separated them (testability, easy to change, easy to add a puzzle)._

## Project structure

```
app/
  layout.tsx
  page.tsx            # title screen
  play/page.tsx       # game screen
game/
  types.ts
  data.ts
  logic.ts
  logic.test.ts
  store.ts
components/
  room/               # Room, Hotspot
  hud/                # Timer, Inventory, HintButton, MessageToast
  puzzles/            # SymbolLock, SafeDial
  modals/             # ItemInspect, EndScreen
hooks/
  useCountdown.ts
docs/
```

_Update this as the project grows._

## Data model

- Puzzles are configuration: each one lists what it `requires`, what it `rewards` and what it `consumes`.
- `Requirement` is a TypeScript discriminated union: `{ type: 'item' }` or `{ type: 'puzzle' }`.
- IDs are string literal unions, so a misspelled ID is a compile error.

_Write why this makes adding a new puzzle easy._

## State management

_Write which approach you chose (Zustand or useReducer + Context) and why. Mention how persistence works._

## Component communication

_Write how components talk to each other: they read from the store and call store actions; the store calls logic functions._

## Timer design

The timer stores `endsAt` (a timestamp) instead of counting down a number. Remaining time = `endsAt - Date.now()`.

_Write why: survives refresh, inactive tabs, and save/restore._

## Next.js App Router

_Write which components are Client Components (`"use client"`) and which stay Server Components, and why._

## Technical skills applied

| Skill | Where | Why |
| --- | --- | --- |
| TypeScript unions and interfaces | `game/types.ts` | _Write why_ |
| Pure functions | `game/logic.ts` | _Write why_ |
| Custom hooks | `hooks/useCountdown.ts` | _Write why_ |
| Conditional rendering | _file_ | _Write why_ |
| Event handling | _file_ | _Write why_ |
| Animations and transitions | _file_ | _Write why_ |
| Unit testing | `game/logic.test.ts` | _Write why_ |

## How AI influenced the architecture

_Write briefly; full examples in [AI_LOG.md](AI_LOG.md)._
