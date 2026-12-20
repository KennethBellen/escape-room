# Design Decisions

> Assessment section 6.2.

## Concept

**Brownout.** The player is working late in a research lab when a brownout hits. The backup system seals every door, and the facility locks down for good in 15 minutes. The player must find clues, restore power and get out.

I chose a brownout because it is familiar in the Philippines, so the setting feels local and personal, and because "restore the power" gives every puzzle a clear purpose that leads to the exit.

## Visual style

| Choice | Decision | Why |
| --- | --- | --- |
| Art | A hand-drawn SVG room seen from the front in one-point perspective. Every object is a 3D box with visible top and side faces: the bookshelf, safe, power panel, desk with a drawer that slides out, the painting on the left wall, and the exit door on the right wall. Objects are drawn with real detail, not plain shapes: wood grain, brushed steel, bevels, screws and rivets, a night landscape in the painting, books with spines and labels, a glowing EXIT sign that lights up with the power | The example image in the brief is flat, so 3D objects make the room look like my own. A straight-on view keeps every object easy to see and tap. SVG stays sharp on every screen and is small to load |
| Lighting | Very dark during the brownout with a pulsing red alarm light; a warm ceiling light once power is restored, and light spills through the doorway on escape | The darkness is the story. Restoring power visibly changes the room, which rewards the player |
| Colours | Slate blue walls, warm wood, amber for interactive highlights, purple for UV, green for "power on", red for alarm and danger | Each colour has one meaning, so players learn it quickly |
| Typography | System sans-serif for text, monospace for codes and the countdown | Monospace digits do not shift as they change and read like a real display |
| Timer | A glowing yellow digital display mounted on the right wall above the EXIT sign, angled with the wall like the door, turning red under 2 minutes | The countdown is part of the room instead of a separate box, and it is the brightest thing in the dark |
| Title screen | Only the flickering title, "An escape room game" and the menu, over a blurred view of the dark room with a red alarm glow | Sets the mood without text to read; the story is saved for the intro |
| Intro | A "facility alert" terminal whose log lines appear one by one, then the story and four how-to-play icons | Feels like part of the world instead of an instructions page |
| Sound | Sound effects generated in code: a low hum during the brownout, clicks, a buzz for wrong answers, a chime for progress, a clunk when the safe opens, a power-up sound, a clock tick in the last 2 minutes, and win and lose chords | Not required by the brief, but it makes the room feel real and makes feedback (ER-07) clearer. The hum stopping when power returns rewards the player |

## Layout

- **Title screen**, then an **intro** that tells the story and explains how to play. The timer only starts when the player presses Start.
- **Game screen:** a slim top bar (Menu on the left, sound and hints on the right), the room in the middle, and the inventory at the bottom within thumb reach on phones.
- Puzzles, item details and hints open as panels in the centre of the screen.
- Messages appear near the top of the screen and let taps pass through, so they never cover the buttons of an open panel.

## Interaction patterns

- **Explore by touch or hover.** There are no labels on objects. An object glows along its own outline only when the mouse is over it or a finger is on it, so players discover things like in a real escape room.
- **Hidden object.** The torn note is a small paper tucked into the bookshelf. Only the paper glows, not the whole shelf. It is a ripped scrap with the same torn shape on the shelf, in the inventory slot and in the close-up, so it always reads as the same object. In the room it only shows scribbles, so spotting it does not give the answer away. Inspecting it opens the note itself, full size with an X to close: the four symbols hand-drawn with arrows between them. The drawing reads the order from the puzzle's `solution`, so it can never disagree with the lock.
- **Items.** Tap an item to select it, then tap where to use it. Tap it again to put it away. The small "i" shows its description.
- **UV flashlight.** Selecting it turns on a purple beam that follows the mouse or finger. Hidden ink only appears inside the beam. The code on the painting does not stay visible: the player has to shine the light again to reread it. On touch screens the beam shines above the finger so the finger does not cover it.
- **Symbol lock.** Styled as the wooden drawer front it belongs to, with raised keys that press down. Each symbol lights up in its slot and the next empty slot pulses. A wrong order turns the slots red and shakes before clearing; the right order turns them green and shows UNLOCKED, and the symbols on the drawer in the room light up green too. Delete removes the last symbol. The buttons are not in the answer order, so the player must find the note.
- **Safe dial.** Styled as a steel safe door. The dial can be dragged, turned with buttons, or turned with the arrow keys. A wrong code turns red and shakes; the right code turns green and shows UNLOCKED.
- **Hints.** A light bulb with a badge for hints left. It opens a panel that keeps every revealed hint, so players can reread them for free. Asking again on the same step never spends a second hint.
- **Fairness.** The timer pauses when the player leaves the game, switches tabs or closes the browser, and Continue resumes at the same time. Starting a new game over a saved one asks for confirmation.

## Responsive design

- Built mobile-first and tested at 375px, 768px and 1280px, and on a real phone.
- The room keeps its 16:10 shape so objects stay in place. On narrow phones held upright it keeps a minimum width and scrolls sideways ("Swipe sideways to look around the room"). I chose this over forcing landscape because browsers cannot lock orientation on iPhones, and most people hold their phone upright.
- **Phones turned sideways:** the screen is short, so the top bar and the inventory move into a narrow column on the right and the room fills the rest. The room is sized with container query units so it fits both the width and the height without scrolling.
- Touch targets are at least 44px where possible; the safe dial and flashlight disable page scrolling while dragging.
- `h-dvh` and safe-area padding keep the inventory visible above phone browser bars and the iPhone home bar.

## Accessibility

- Every interactive object is a real `<button>` with a label, so screen readers announce "Wall safe", "Exit door (done)" and so on, even though there are no visible labels.
- Keyboard players can Tab between objects (the focused object glows), turn the dial with the arrow keys, and close any panel with Escape.
- The hidden header timer keeps `role="timer"` for screen readers.
- Feedback never relies on colour alone: messages are written out, and the selected item uses `aria-pressed`.
- Sound is never the only feedback: every sound has a written message or a visual change with it. The mute button uses `aria-pressed` and the choice is remembered.
- Animations (shake, flicker, pulsing alarm) only run for players who have not turned on "reduce motion".

## AI in the design process

- I asked the AI to match the quality of the example image in the brief. Its first drawing was flat shapes; I pointed out it was not good enough, and the second version added depth, outlines and props.
- I made several design calls myself and had the AI implement them: a darker brownout, a movable UV flashlight instead of the code just appearing, glowing outlines only on hover or tap, the note as a hidden object, the countdown above the exit door, a light bulb icon for hints, and a hint panel to reread hints.
- I accepted the AI's suggestion to keep portrait playable instead of forcing landscape, and later asked for a proper layout when the phone is turned sideways.
- When I asked for the room to look "more 3D", the AI first redrew it as an isometric (angled) room. That was not what I meant: I wanted the objects to look 3D while the view stayed straight-on. I explained, and it was rebuilt in one-point perspective (see [AI_LOG.md](AI_LOG.md)).
- After the 3D rebuild, I felt the objects still looked like simple shapes put together, so I asked for higher-quality art. The objects now have textures, shading and small details, while every object stayed in the same place so the tap areas did not move.
- I noticed the story did not make sense: in a brownout the building has no power, so a fuse could not bring it back, and its plug icon was confusing. I changed it to a charged backup battery that goes into an emergency power unit. The panel now shows an empty battery bay, then the battery with glowing charge bars.
- I checked whether the brief required sound (it does not), then decided to add it anyway for immersion, with a mute button.

_Review this file and change anything that does not match what you think. Add one or two sentences on what you are proudest of._
