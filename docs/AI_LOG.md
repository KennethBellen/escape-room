# AI Utilization Log

> Assessment section 6.5. Each example follows the 8 required fields.
> Prompts are summarised from my real conversation with the AI.

## Tools used

| Tool | Used for |
| --- | --- |
| Claude | Reading the brief, planning, explaining code, debugging, reviewing my decisions |

---

## Example 1: Choosing which exercise to build

- **Problem or objective:** The brief offers three exercises and I could only pick one. I needed the one I could finish well within 72 hours.
- **AI tool:** Claude
- **Prompt (summary):** I shared the assessment PDF and asked, "Which one do you recommend?"
- **AI recommendation:** The Escape Room. Its puzzle chain can be built and tested step by step, it gives the most room for visual design (UI/UX and creativity are 30 of 100 points), and its likely live-challenge changes (add a puzzle, change the hint rules) are small if puzzles are stored as data.
- **Evaluation:** I compared it with my own situation: I am applying for a frontend role, I have limited time, and the Adventurer's Trial and Mission Control both need several systems kept in sync or real-time simulation, which is riskier to finish.
- **Modification:** I chose the Escape Room but shaped it myself: I picked the name "Brownout", asked for a short intro screen before the timer starts, required the game to be playable on mobile, and asked for the timer to pause when the player leaves.
- **Verification:** All 10 functional requirements (ER-01 to ER-10) were working and deployed by the end of day 1.
- **Learning:** Picking the option I could finish and polish matters more than picking the most complex one.

---

## Example 2: Setting up GitHub and Vercel

- **Problem or objective:** Deploy the project from GitHub to Vercel.
- **AI tool:** Claude
- **Prompt (summary):** I sent screenshots of each Vercel screen, including one saying "A repository named escape-room already exists", and asked what to do.
- **AI recommendation:** That screen was Vercel's "clone" flow, which creates a new repo. I needed "Import Git Repository" instead, and to give the Vercel GitHub app access to my repo under "Adjust GitHub App Permissions".
- **Evaluation:** The explanation matched what I saw: only my portfolio repo was listed, because Vercel only had access to that one.
- **Modification:** I chose "Only select repositories" access instead of all repositories. Along the way I also fixed my own mistakes: a typo in the repo name (`ecape-room`, fixed with `git remote set-url`) and commits made with the wrong GitHub account (fixed by rewriting the commit authors and force-pushing).
- **Verification:** The site deploys automatically on every push to https://kenneth-escape-room.vercel.app, and every commit shows my main account.
- **Learning:** How Vercel connects to GitHub, and that `git config user.name/email` inside a project only affects that project.

---

## Example 3: Fixing a dependency conflict

- **Problem or objective:** `npm install -D vitest` failed with an `ERESOLVE` error.
- **AI tool:** Claude
- **Prompt (summary):** I pasted the full error output.
- **AI recommendation:** Vitest needs `@types/node` version 22 or newer but the project had version 20. Check my Node version with `node -v`, then install the matching `@types/node`. It advised against `--force` and `--legacy-peer-deps`, which the error message suggested.
- **Evaluation:** `node -v` showed v24, so matching `@types/node@24` made sense. Forcing the install would hide the conflict instead of fixing it.
- **Modification:** I ran `npm install -D @types/node@24 vitest`. The yellow ESLint peer warnings were explained as harmless, so I left them.
- **Verification:** The install succeeded and `npm test` ran the tests.
- **Learning:** Read dependency errors instead of forcing them, and keep type packages matched to the Node version.

---

## Example 4: A function name that breaks React's rules

- **Problem or objective:** I needed a logic function to use an inventory item on a spot in the room.
- **AI tool:** Claude
- **Prompt (summary):** I asked for `game/logic.ts`, the game's rules, based on my `types.ts` and `data.ts`.
- **AI recommendation:** It first named the function `useItem`, then corrected itself before I used it: React treats any function starting with `use` as a hook, and hooks cannot be called inside click handlers, so ESLint would flag it.
- **Evaluation:** I checked the rule: hook names start with `use`, and they must only be called at the top level of a component.
- **Modification:** The function was renamed to `applyItem` in `logic.ts` and the tests.
- **Verification:** `npm test` passed and using items from the inventory works with no lint errors.
- **Learning:** AI code can look right and still break a framework rule. Names in React carry meaning, so I check generated code against the rules I know.

---

## Example 5: The timer kept running after leaving the game

- **Problem or objective:** I wanted the timer to pause when the player leaves the game and continue from the same time on "Continue". After adding the pause code, the timer still kept counting.
- **AI tool:** Claude
- **Prompt (summary):** "Still continuing", followed by a screenshot of localStorage and my `GameScreen.tsx` code.
- **AI recommendation:** It walked me through checking localStorage first. The status still said `"playing"` after leaving, so the game never paused. Looking at my code, the pause `useEffect` was inside an `if` block after a `return`, so it never ran.
- **Evaluation:** This matched what localStorage showed. It also explained the Rules of Hooks: hooks must be called at the top of a component, never after an early return or inside a condition.
- **Modification:** I moved the `useEffect` above the `if`. Then Continue disappeared, because `canContinue` only accepted `'playing'`; I added `'paused'`.
- **Verification:** I left the game at about 14:30, waited, and came back to the same time. Closing and reopening the browser also kept the time. Five unit tests now cover pausing.
- **Learning:** The Rules of Hooks, and debugging by checking the saved state before changing code.

---

## Example 6: Portrait or landscape on mobile

- **Problem or objective:** I wanted to make phone players turn their screen to landscape.
- **AI tool:** Claude
- **Prompt (summary):** "When in mobile you can't play portrait, so can it ask the user to make it landscape?"
- **AI recommendation:** Browsers cannot force landscape (iPhones do not allow it at all). It suggested keeping portrait playable instead, because most people hold phones upright and the brief grades responsive design. It showed a CSS-only "rotate your phone" message as an option.
- **Evaluation:** _Write your own view here: do you agree portrait should stay playable? Why?_
- **Modification:** _Write what you decided: keep portrait, add an optional tip, or block portrait._
- **Verification:** _Write how you tested it on your phone._
- **Learning:** _Write what you learned._
