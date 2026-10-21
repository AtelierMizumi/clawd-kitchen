# Wave 1: finishing the v3 kitchen, Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Close the gaps the v3 spec lists (ingredient change, the board giving under the blow, narrow terminals) and add a bigger pot, a wake-up, a greeting and two more fidgets.

**Architecture:** Everything stays a pure function of frames. `hooks/v3/chop.ts` gains two fields on `View` (`change`, `bump`); `hooks/v3/idle.ts` gains two fidgets and a 1080-frame loop; `hooks/v3/moods.ts` gains `wake` and `greet` sheets; `hooks/v3/stage.ts` draws all of it and crops for narrow bands; `hooks/register.tsx` feeds the stage `prev`, `greet` and the width.

**Tech Stack:** TypeScript hooks, the `claude plugin test` runner (`claude-code/testing`), sprites as text built by `python3 tools/build.py`, pytest for the sprite tool.

**Spec:** `docs/superpowers/specs/2026-10-21-wave1-polish-design.md` (builds on `2026-10-18-anime-timing-typing-design.md`).

## Global Constraints

- Every terminal cell keeps to two colours; props are whole 2x2 blocks (`@scale 2`), moves are whole blocks or model pixels (even).
- Hat offsets: positive y presses (squashed hat), negative y is even and floats; x is even.
- 24 fps; sheets hold whole frames (>= 1); every idle sheet's length divides `IDLE_LOOP_FRAMES`.
- Test first: write the test, see it fail for the right reason, then the code. Never weaken a test; report any changed.
- Do not `git add -A`: the repo directory has stray untracked files (`.bashrc`, `.bash_profile`, `.gitconfig`, `.claude/`).
- Verify with: `claude plugin test .`, `python3 -m pytest -q tests`, `npx -y -p typescript@5.6.3 tsc -p . --noEmit`, `claude plugin validate .`.

## Review Focus

- A terminal exactly 48 or 79 columns wide, or the band resized between redraws: the crop must stay inside 80 and never throw.
- Quick chops landing slices while the ingredient change plays: the new pile and the sweeping old one must not need a third colour.
- A mood ending in the middle of the wake, or the wake interrupted by a key: the next mood's clock starts when the wake ends.
- Sleep entered while the table is out: it must wait for the leave, as every mood does.
- The first slice thrown after a change, and the 8th of a session that began after a leave (counts restart).

---

### Task 1: A ten-block pot

**Files:**
- Modify: `sprites/v3/kitchen.txt` (`pot_body`, `pot_lid`, `soup`, `soup_burnt` to ten blocks), `hooks/v3/stage.ts` (`STEAM_COLS`), `hooks/v3/moods.ts` (bubble columns `[47, 49, 51]` to `[48, 50, 52]`, smoke columns the same, `SPARKS` x of 46..53 to 46..55)
- Test: `hooks/v3.stage.test.ts`, `hooks/v3.moods.test.ts`

**Interfaces:** Produces `POT_WIDTH = 10` blocks (columns 46..55); consumes nothing new.

- [ ] **Step 1: Write the failing tests.** In `v3.stage.test.ts`: `'the pot is ten blocks wide: its body, lid and soup frames are 20 px'` (read `V3.frames.pot_body.width` etc.), and `'steam, bubbles and smoke rise from over the pot, not past its sides'` (for every mood frame, each bubble `x` in 47..54, each smoke `x` in 47..54).
- [ ] **Step 2: Run them; expect FAIL** (frames are 16 px wide, bubbles at 51).
- [ ] **Step 3: Redraw the four pot frames at ten blocks** (`AaaaaaaaaA`, lid `..NNNN..` widened to `...NN...` centred, soup `.LDLLDLLD.`) and shift the column constants.
- [ ] **Step 4: Run all tests; expect PASS** (463 + new). Render `season` and `simmer` sheets and look.
- [ ] **Step 5: Commit** `feat(v3): a ten-block pot`.

### Task 2: Changing the ingredient

**Files:**
- Modify: `hooks/v3/chop.ts` (`View.change`), `hooks/v3/stage.ts` (draw it), `sprites/v3/kitchen.txt` (no new art: `pop` exists)
- Test: `hooks/v3.chop.test.ts`, `hooks/v3.stage.test.ts`

**Interfaces:**
- Produces: `View.change: { age: number } | null`, non-null for ages 0..15 from the frame the 8th, 16th, ... slice lands (`kick + SLICE_FRAMES`); `View.pile` after it counts from 0 (the `pile` field becomes `landed % 8` once the change has begun, `landed` itself stays available as `View.landed`).
- Consumes: `Typing.plays`, `Typing.landed`.

- [ ] **Step 1: Write the failing tests.** chop: `'after the 8th slice lands the ingredient changes: change is {age 0} that frame, {age 15} fifteen frames on, null after'`, `'the pile is empty again once the change has begun'`, `'the 16th slice starts a second change'`. stage: `'during the change the old pile slides left then falls, gone by age 8'` (count pile-colour pixels at ages 0, 3, 6, 8), `'the new food pops in small, too big, then right size'` (food-colour pixel counts at ages 10, 12, 14: 4 columns, 8 columns one block higher, 8 columns in place), and the two-colour check across a long burst session.
- [ ] **Step 2: Run; expect FAIL** (`change` undefined).
- [ ] **Step 3: Add `change` and `landed` to `viewAt`** (derived from play landing frames; plays folded away count through `st.landed`, so keep the landing frame of the last 8k-th slice in `Typing` as `lastFullAt`).
- [ ] **Step 4: Draw it in `stage.ts`**: sweep offsets `-2*age` px for age 0..3, then `y + 2*(age-3)` for 4..7; food cropped to 4 columns / lifted a block / normal by age.
- [ ] **Step 5: Run all; expect PASS.** Render a strip of ages 0..16 and look.
- [ ] **Step 6: Commit** `feat(v3): the ingredient changes when the pile is full`.

### Task 3: The board gives under the blow

**Files:**
- Modify: `hooks/v3/chop.ts` (`View.bump`), `hooks/v3/stage.ts`
- Test: `hooks/v3.chop.test.ts`, `hooks/v3.stage.test.ts`

**Interfaces:** Produces `View.bump: boolean`, true on beats `impact` and `hitstop`.

- [ ] **Step 1: Failing tests.** chop: `'bump is true exactly on the impact and hit-stop frames'`. stage: `'on the impact the table top is a block lower and the legs stay'` (table-top colour at row 13 on frame `start+6`, at row 14 on `start+7`; leg colour still at row 14 columns 11 and 25 on `start+6`).
- [ ] **Step 2: Run; FAIL.**
- [ ] **Step 3: Implement** `bump` in `viewAt`; in the stage draw the table's legs row, then the top row, food and pile 2 px lower when `bump`.
- [ ] **Step 4: Run all; PASS** (the whole-session two-colour test must still pass).
- [ ] **Step 5: Commit** `feat(v3): the board gives under the blow`.

### Task 4: Taste and whistle

**Files:**
- Modify: `hooks/v3/idle.ts` (`FIDGETS`, `GAPS`, sheets), `hooks/v3/stage.ts` (open pot, notes), `sprites/v3/kitchen.txt` (`note_a`, `note_b`: pixel music notes, free of the grid, away from props)
- Test: `hooks/v3.idle.test.ts`, `hooks/v3.stage.test.ts`

**Interfaces:**
- Produces: `FIDGETS` gains `'taste'` and `'whistle'`; `IDLE_LOOP_FRAMES = 1080`; `GAPS = [150, 200, 140, 230, 180, 180]`; `fidgetAt(f)` already names the fidget.
- Consumes: `Pose.tool` spoon cels (`taste` uses `spoon_b` then `spoon_a`), `breathAt`.

- [ ] **Step 1: Failing tests.** idle: `'the loop is 1080 frames and every sheet divides it'`, `'taste: the spoon is in hand, then a wink, then it is put away, ending on model'`, `'whistle: happy eyes, the hat floats and is pressed, ends on model'`, and the existing fidget tests must pass unchanged. stage: `'while he tastes, the pot is open and the soup shows'`, `'while he whistles, notes float over him and nothing else shares their cells'`, plus a two-colour sweep over the whole 1080 loop.
- [ ] **Step 2: Run; FAIL.**
- [ ] **Step 3: Implement** the two sheets (taste ~28 f: spoon_a 4, spoon_b 6, spoon_c 4, spoon_b 6, wink 8; whistle ~36 f) and the loop change; the stage opens the pot while `fidgetAt(...)?.name === 'taste'` and draws notes (`note_a`, `note_b`, rising 1 px per 3 frames) while `whistle`.
- [ ] **Step 4: Run all; PASS.** Render both fidgets.
- [ ] **Step 5: Commit** `feat(v3): two more fidgets, taste and whistle`.

### Task 5: Wake-up and greeting

**Files:**
- Modify: `hooks/v3/moods.ts` (export `WAKE_FRAMES = 16`, `wakeAt(k)`, `greetAt(k)`, `GREET_FRAMES = 36`), `hooks/v3/stage.ts` (`Scene.prev`, `Scene.greet`), `hooks/register.tsx` (track `prev`, set `greet` for the first 1500 ms), `sprites/v3/kitchen.txt` (`bang`: a block pair `!` over his head)
- Test: `hooks/v3.moods.test.ts`, `hooks/v3.stage.test.ts`

**Interfaces:**
- Produces: `wakeAt(k: number): MoodView`, `greetAt(k: number): MoodView`; `Scene` gains `prev?: Mood`, `greet?: boolean`.
- Consumes: `moodAt` for the mood that follows; the wake's frames come before it (`k - WAKE_FRAMES`).

- [ ] **Step 1: Failing tests.** moods: `'wake: eyes snap open on the first frame, he jumps (lift 4) and the hat floats, and he is back on the ground by frame 16'`, `'greet: the arms go up and down on fours with happy eyes for 36 frames'`. stage: `'leaving sleep the wake plays first and the mood starts after it'` (the mood's first-frame pose appears at `since + 16`), `'a key during the wake does not restart it'`, `'greet plays only while scene.greet is set'`, two-colour sweeps over both.
- [ ] **Step 2: Run; FAIL.**
- [ ] **Step 3: Implement** the sheets and the stage's clock (`k = f - sinceFrame - (prev === 'sleep' ? WAKE_FRAMES : 0)`; the wake draws while that is negative); register passes `prev` and `greet`.
- [ ] **Step 4: Run all; PASS.** Render wake and greet strips.
- [ ] **Step 5: Commit** `feat(v3): wake up and say hello`.

### Task 6: Narrow terminals

**Files:**
- Modify: `hooks/v3/stage.ts` (`cropCells(cells: Uint32Array, from: number, columns: number): Uint32Array`, `cropStart(columns: number): number`, `stageCells(ms, typing, scene, columns = COLUMNS)`), `hooks/register.tsx` (`drawsV3` when `bodyColumns >= 48`, draw `min(80, bodyColumns)` columns)
- Test: `hooks/v3.stage.test.ts`

**Interfaces:** Produces `cropStart(n) = clamp(36 - floor(n / 2), 0, 80 - n)`; `stageCells(..., columns)` returns `16 * columns * 3` values equal to the matching columns of the full stage.

- [ ] **Step 1: Failing tests.** `'cropStart keeps Clawd, the stove and the near table in: 48 starts at 12, 60 at 6, 79 and 80 at 0'`, `'a cropped band is the matching columns of the full band, row by row'` (for 48, 60, 79), `'below 48 or above 80 it clamps'`.
- [ ] **Step 2: Run; FAIL.**
- [ ] **Step 3: Implement** the crop; in register, pass the width and use it in `Raster`'s `columns`; v2 only below 48.
- [ ] **Step 4: Run all; PASS.** Render a 48-column strip.
- [ ] **Step 5: Commit** `feat(v3): crop to narrow terminals`.

### Task 7: Docs, verification, PR

**Files:** `README.md` (the status line, the usage table rows for taste/whistle/wake/greeting, the 48-column note), spec section "not built" in `2026-10-18-anime-timing-typing-design.md`.

- [ ] **Step 1:** Update the docs to match.
- [ ] **Step 2:** Run the four verification commands; all green.
- [ ] **Step 3:** Render the previews (`ingredient change`, `bump`, `wake`, `taste`, `whistle`, `48 columns`) into `preview/out/`.
- [ ] **Step 4:** `git push -u origin feat/wave1-polish` and open the PR; do not merge.
