# Wave 1: finishing the v3 kitchen

Brief (from the user, 2026-10-21): keep improving the plugin; refine the older parts, add what users will like. The
roadmap was agreed in three waves (finish v3; new features: sous-chefs for subagents, a compact mood, a day/night
window, `/clawd stats`; personalisation: hats, optional sound). This is wave 1, the gaps the v3 spec still lists, plus a
few touches. Constraints carried over: Clawd stays on model and flat, every terminal cell keeps to two colours (props are
whole 2x2 blocks, moves are whole blocks or model pixels), 24 fps sheets that are pure functions of frames, test first.
The user delegated the details, so there is no review stop between this spec, the plan and the work.

## 1. Changing the ingredient

When the pile is full (8 slices) the ingredient changes, ~16 frames, a pure function of the frame the 8th slice lands:

| age (f) | the pile | the food on the board |
|---|---|---|
| 0-3 | slides left on ones, 2 px a frame, off the board's end | the old food stays |
| 4-7 | falls 2 px more a frame, gone at 8 | the old food stays |
| 8-9 | gone | gone |
| 10-11 | gone | the new one, small (its first 4 columns), with a `pop` |
| 12-13 | gone | too big: full width, a block higher |
| 14+ | empty | right size, in place |

The view carries `change: { age } | null`; slices thrown while it plays land on the new pile. After it the pile starts at 0
and the ingredient is the next of carrot, cucumber, meat.

## 2. The board gives under the blow

On the impact and hit-stop frames the table top, the food and the pile drop a block (2 px) and the table's legs stay, so
the leg stubs are covered: the knife seems to press in. A `bump` flag on the view; the stage draws it.

## 3. Narrow terminals (48 to 79 columns)

The stage crops to the terminal's width instead of falling back to v2: a window of `n` columns starting at
`clamp(36 - floor(n/2), 0, 80 - n)` (centred on column 36), so Clawd, the stove, the pile and the food stay in (it was first
centred on 40, which cut the pile off at 48 columns). Below 48 columns, v2 then
nothing, as before. `stageCells(ms, typing, scene, columns)` returns the cropped cells.

## 4. A bigger pot

The pot is ten blocks wide (columns 46..55): lid, soup and body frames, the steam, the bubbles and the spoon's circle
follow. The phone stays as it is (a taller one would touch the thought cloud).

## 5. Waking up, and saying hello

- **Wake**: leaving sleep, Clawd is startled for 16 frames before the next mood: eyes snap open, he jumps (stretch, lifted
  4 px), the hat floats, a `!` over his head; then the mood starts. `scene.prev` tells the stage the mood before.
- **Greet**: for the first 36 frames of a session he waves (the arms-up drawing, up and down on fours), happy eyes. `scene.greet`.

## 6. Two more fidgets

The idle loop is 1080 frames (every sheet divides it): after the hop and the others come **taste** (the lid comes off,
he tastes the soup with the spoon, a happy wink) and **whistle** (happy eyes, two music notes drifting up, the hat bobbing).
`fidgetAt` names the fidget so the stage can open the pot or draw the notes.

## Verification

Tests first: the change's ages and the pile it leaves; the bump; the crop window equals the matching columns of the full
stage; the pot's width in every frame that draws it; wake and greet sequences and that they hand over to the mood;
the new fidgets in the idle loop; two colours a cell on every frame of every new sheet. Visual: strips of the
ingredient change, the bump, the wake and the fidgets; GIFs in `preview/out/`.
