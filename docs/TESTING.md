# Testing and Problem-Solving

> Assessment section 6.6. Replace every _italic prompt_ with your own words.

## Testing approach

| Type | Tool | What it covers |
| --- | --- | --- |
| Unit tests | Vitest (`game/logic.test.ts`) | Game rules: unlocking, answers, items, win/lose |
| Manual playthrough | Browser + phone | Full game, start to finish |
| "Cheater" pass | Browser | Trying to break each rule on purpose |
| Responsive check | DevTools | 375px, 768px, 1280px |

## Edge cases

| Edge case | Expected behaviour | Result |
| --- | --- | --- |
| Opening the safe before the code is revealed | Rejected, even with the right digits | _Pass / Fail_ |
| Using the keycard before the fuse is in | "No power" message; keycard kept | _Pass / Fail_ |
| Searching the bookshelf twice | Note is not added twice | _Pass / Fail_ |
| Solving an already-solved puzzle | No duplicate rewards | _Pass / Fail_ |
| Actions after win or loss | Ignored; timer stopped | _Pass / Fail_ |
| Refreshing mid-game | Same inventory, puzzles and time left | _Pass / Fail_ |
| Timer hits zero while a puzzle is open | Puzzle closes, lose screen shows | _Pass / Fail_ |
| Leaving the tab for a few minutes | Correct time on return | _Pass / Fail_ |
| Corrupted or old save data | Ignored; fresh game starts | _Pass / Fail_ |
| Asking for a 4th hint | Refused | _Pass / Fail_ |
| Restart | Save cleared; everything reset | _Pass / Fail_ |

_Add any new edge cases you discover._

## Bugs found and fixed

| Bug | Cause | Fix |
| --- | --- | --- |
| _e.g. timer reset on refresh_ | _..._ | _..._ |

## Most challenging requirement

_Write which one, why it was hard, what alternatives you considered, and how you solved it._

## Using AI for debugging

_Write how you used AI to debug and how you checked its fixes were correct._

## With more time I would

_Write 2–4 improvements._
