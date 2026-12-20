# Testing and Problem-Solving

> Assessment section 6.6.

## Testing approach

| Type | Tool | What it covers |
| --- | --- | --- |
| Unit tests | Vitest (`game/logic.test.ts`, 40 tests) | Every game rule: unlocking, answers, items, hints, pausing, winning, losing, save validation |
| Manual playthrough | Browser and phone | The full game from title screen to win and lose screens |
| "Cheater" pass | Browser | Trying to break each rule on purpose |
| Responsive check | Browser DevTools device mode | 375px, 768px and 1280px wide |
| Production build | `npm run build` | Catches errors before Vercel does |

Run the unit tests with `npm test`.

### Unit test groups

| Group | What it proves |
| --- | --- |
| Starting and timing | A game starts with 15 minutes; time never goes negative; the player loses at 0:00 |
| Pausing | Time freezes while paused, continues correctly after a long break, and the player cannot lose or act while paused |
| Searching / inspecting the room | Items are found once only; locked and solved spots show the right message |
| Symbol lock | Locked without the note; wrong orders are rejected and counted; spaces and capitals are ignored; no double rewards |
| Cheating is not possible | No opening the safe early, no keycard before power, no using items you do not have or in the wrong place, no actions after the game ends |
| Full escape | The battery is used up, the door unlocks, and using the keycard wins |
| Recording the end of the game | Time left is saved once when the game is won or lost |
| Items and hints | Selecting and deselecting items; hints follow progress, are remembered, never cost twice for one step, and stop at 3 |
| Save validation | Real saves load; broken or old saves are rejected |

## Edge cases

| Edge case | Expected behaviour | How it is tested | Result |
| --- | --- | --- | --- |
| Opening the safe before the code is revealed | Rejected, even with the right digits | Unit test | Pass |
| Using the keycard before the battery is in | "Needs power" message; keycard kept | Unit test | Pass |
| Searching the bookshelf twice | The note is not added twice; "Nothing else to see here." | Unit test | Pass |
| Tapping a puzzle that is already solved | "Nothing else to see here." instead of repeating the solved message | Unit test | Pass |
| Solving an already-solved puzzle | No duplicate rewards | Unit test | Pass |
| Actions after winning or losing | Ignored | Unit test | Pass |
| Asking for a 4th hint | Refused; the Reveal button is disabled | Unit test + manual | Pass |
| Asking for a hint twice on the same step | No second hint is spent | Unit test | Pass |
| Pressing Escape in a panel | The panel closes | Manual | _Pass / Fail_ |
| New game while a save exists | Asks "Start over?" first | Manual | _Pass / Fail_ |
| Corrupted or old save data | Ignored; a fresh game starts | Unit test + save key versioning | Pass |
| Leaving to the menu, then Continue | Timer resumes from the same time | Unit test + manual | Pass |
| Switching tabs or apps | Timer pauses and resumes | Manual | _Pass / Fail_ |
| Closing and reopening the browser | Same inventory, puzzles and time left | Manual | _Pass / Fail_ |
| Time runs out while a puzzle is open | The puzzle closes and the lose screen shows | Manual (with a 10-second timer) | _Pass / Fail_ |
| Opening `/play` with no saved game | Redirected to the title screen | Manual | _Pass / Fail_ |
| Refreshing on the win screen | Stays on the win screen with the same time left | Manual | _Pass / Fail_ |
| Dragging the safe dial on a phone | The dial turns; the page does not scroll | Manual (real phone) | _Pass / Fail_ |
| Small phone screen (375px) | Only the room scrolls sideways; buttons are easy to tap | Manual | _Pass / Fail_ |
| Phone turned sideways | Top bar and inventory move to a side column; the whole room fits without scrolling | Manual (real phone and DevTools) | _Pass / Fail_ |
| Sound before the first tap | No error; sound starts after the first tap or key press | Manual | _Pass / Fail_ |
| Mute, then refresh | Still muted, including the hum | Manual | _Pass / Fail_ |
| Brownout hum | Stops when the battery is fitted, when the game is paused and when muted | Manual | _Pass / Fail_ |

## Bugs found and fixed

| Bug | Cause | Fix |
| --- | --- | --- |
| "Module not found" for `TitleMenu` and `useCountdown` | File names did not match the imports (`Titlemenu.tsx`, `UseCountdown.ts`) | Renamed the files; follow PascalCase for components and camelCase for hooks |
| Packages installed in the wrong place | Ran `npm install` in the parent folder | Deleted the stray files and reinstalled inside the project |
| Vitest would not install | `@types/node` 20 was too old for Vitest | Installed `@types/node@24` to match Node 24 |
| Timer kept running after leaving the game | The pause `useEffect` was after an early `return` (breaks the Rules of Hooks) | Moved the hook to the top of the component |
| Continue button disappeared | `canContinue` only accepted `'playing'`, not `'paused'` | Accept both statuses |
| Timer showed 15:01 at the start | "Now" was rounded down and the result rounded up | Used `Math.floor` for the display |
| Win screen showed 0:00 time left | `recordEnd` was not called in the store | Wrapped the state in `recordEnd(...)` inside `run` |
| Safe still opened a text box | `GameScreen` still used the temporary `AnswerPanel` for every puzzle except the symbol lock | Showed `SafeDial` for the safe; deleted `AnswerPanel` |
| Taps on objects did nothing | The SVG drawing was positioned on top of the buttons | Made the drawing `pointer-events-none` and the buttons absolutely positioned on top |
| Holding the note and tapping the drawer said "does nothing here" | The click handler tried to use the item before checking whether the puzzle could be opened | Check `canAttempt` first, then use the item |
| The symbol lock gave away its answer | The four buttons were in the solution order | Reordered the buttons (and the drawing on the drawer) so they no longer match the answer |
| A finger covered the UV light on phones | The beam was centred under the touch point | On touch screens the beam shines above the finger |
| 3D objects overlapped each other or their tap areas | In the new perspective room, the plant covered the door's tap area, the desk covered the bookshelf, a hanging lamp covered the painting, and the open door covered the safe | Moved the plant, narrowed the desk, replaced the lamp with a ceiling panel and showed the escape as light through the doorway; checked every tap area with debug outlines |
| On phones, the "That is not right." message covered the symbol buttons and blocked taps | Panels sat at the bottom of the screen, right where the message appears, and the message caught taps | Centred every panel, moved messages near the top, and made them let taps pass through (`pointer-events-none`) |
| The countdown digits sat off-centre | The text was positioned from its left edge and baseline | Centred it with `textAnchor="middle"` and `dominantBaseline="central"` |

## Most challenging requirement

_Write which one was hardest for you and why. Suggestion: ER-09 (save, restore and pausing), because the timer had to survive refreshes, closing the browser and leaving the game, and the first attempt broke the Rules of Hooks. Describe it in your own words._

## Alternative solutions considered

| Problem | Options considered | Chosen | Why |
| --- | --- | --- | --- |
| Shared game state | React Context, Redux, Zustand | Zustand | No Provider, components re-render only for the values they select, and `persist` gives saving in a few lines. Redux was more setup than one room needs |
| Timer | Count down a number every second, or store the end time | Store `endsAt` | A counted number drifts and stops in background tabs; `endsAt - now` is always right, even after a refresh |
| Safe input | A text box for the code, or a dial | A dial (`SafeDial`) | Feels like a real safe and covers ER-10; buttons and arrow keys keep it usable without dragging |
| Phones held upright | Force landscape, show a "rotate" message, or support both | Support both | Browsers cannot lock orientation on iPhones; upright scrolls the room, sideways gets a side layout |
| 3D look | Isometric (angled) room, or 3D objects in a front view | 3D objects in a front view | Keeps every object easy to see and tap; the isometric version was tried and rejected |
| Sound | Audio files, or sounds made in code | Web Audio API | No files to find or license, tiny to load, and easy to change |

## Using AI for debugging

I described each problem and shared the error message, a screenshot, or the saved data in localStorage. Before changing code, I checked the evidence the AI pointed to, for example confirming in localStorage that the status still said `"playing"`, so I knew the cause before applying the fix. I then confirmed each fix with `npm test` and by repeating the steps that caused the bug.

## With more time I would

- Add end-to-end tests (Playwright) that play the whole game in a real browser
- Test with a screen reader from start to finish
- Randomise the codes each playthrough so the game can be replayed
