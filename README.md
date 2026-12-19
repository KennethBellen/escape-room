# Lab 7: Blackout — Escape Room

An interactive escape room built for the Tidewrk Front-End Developer internship assessment (Assessment 01).

You wake up in a sealed research lab after a power failure. Find clues, solve connected puzzles and get out before the 15-minute lockdown.

**Live demo:** https://kenneth-escape-room.vercel.app

## Tech stack

| Technology | Why |
| --- | --- |
| Next.js (App Router) | Required by the assessment |
| React + TypeScript | Required; types keep game rules safe from typos |
| Tailwind CSS | _Write why you chose it_ |
| Zustand | _Write why (see docs/ARCHITECTURE.md)_ |
| Vitest | Unit tests for the game logic |
| localStorage | Saves and restores progress (no backend needed) |

## Getting started

Requirements: Node.js 20 or newer.

```bash
git clone https://github.com/KennethBellen/escape-room.git
cd escape-room
npm install
npm run dev
```

Open http://localhost:3000.

Run the tests:

```bash
npm test
```

## How to play

_Write 3–5 short lines: what the player clicks, how the inventory works, how hints and the timer work. Do not give away the solutions._

## Project documentation

| Document | Contents |
| --- | --- |
| [Design decisions](docs/DESIGN.md) | Concept, visual style, UX, responsiveness, accessibility |
| [Architecture](docs/ARCHITECTURE.md) | Folder structure, components, state management, TypeScript |
| [Requirements analysis](docs/REQUIREMENTS.md) | How the brief was broken down; ER-01 to ER-10 mapping |
| [AI utilization](docs/AI_LOG.md) | How AI was used, evaluated and corrected |
| [Testing](docs/TESTING.md) | Testing approach and edge cases |
| [Limitations](docs/LIMITATIONS.md) | Known issues and future improvements |

## Author

Kenneth D. Bellen — [GitHub](https://github.com/KennethBellen) · [LinkedIn](https://linkedin.com/in/kenneth-bellen-687903392)
