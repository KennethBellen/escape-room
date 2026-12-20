# Known Limitations and Future Improvements

## Known limitations

- **One room, fixed answers.** The codes and the puzzle order are the same every game, so replaying is easy once you know them.
- **Answers are in the client code.** Anyone who opens the browser's developer tools can find the solutions. This is acceptable for a single-player game with no backend, but not for anything competitive.
- **Progress is saved per browser.** localStorage does not sync between devices, and clearing browser data deletes the save.
- **Wall timer can be off-screen on upright phones.** The room scrolls sideways on narrow screens, so the countdown on the wall is not visible while looking at the bookshelf. Turning the phone sideways shows the whole room.
- **Small hidden note.** On the smallest phone screens the note is a small tap target. This is intentional for a hidden object, but it can be fiddly.
- **Simple sounds.** The sound effects are generated in code, so they are simple tones rather than recorded sounds, and there is no music or volume slider.
- **No end-to-end tests.** The rules have unit tests, but full playthroughs are tested by hand.
- **Hand-placed drawing.** Object positions in the SVG and the clickable areas in `layout.ts` are kept in sync by hand, so moving an object means updating both.

## Potential improvements

- Several rooms or difficulty levels (for example 10, 15 or 20 minutes)
- Random codes each game so it can be replayed
- Recorded sound effects, background music and a volume slider
- A small timer in the top bar on narrow screens only
- End-to-end tests with Playwright that play the whole game in a real browser
- A best-times screen saved locally
- Generating the clickable areas from the SVG so they cannot drift out of line
