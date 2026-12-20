# Brownout — Escape Room

An interactive escape room built for the Tidewrk Front-End Developer internship assessment (Assessment 01).

You are working late in a research lab when a brownout hits and the doors seal. Find the clues, restore power and get out before the 15-minute lockdown.

**Live demo:** https://kenneth-escape-room.vercel.app

## Tech stack

| Technology | Why |
| --- | --- |
| Next.js (App Router) | Required by the assessment |
| React + TypeScript | Required; types keep game rules safe from typos |
| Tailwind CSS | Fast, consistent styling with mobile-first breakpoints, plus custom animations |
| Zustand | Small global store with built-in localStorage persistence (see docs/ARCHITECTURE.md) |
| Vitest | 39 unit tests for the game rules |
| Web Audio API | Sound effects generated in code, no audio files |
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

- Explore the dark room by hovering or tapping. Objects glow when you find something you can interact with.
- Items you collect go to the inventory at the bottom. Tap an item to hold it, then tap where to use it. Tap "i" to inspect it.
- Every clue leads to the next lock. Restore the power and get through the exit door before the countdown on the wall reaches 0:00.
- Stuck? The light bulb gives up to 3 hints, and you can reread them any time.
- Progress saves automatically, and the timer pauses when you leave.
- Use the speaker button to turn sound on or off.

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
