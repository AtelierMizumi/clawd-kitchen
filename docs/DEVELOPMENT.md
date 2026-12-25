# Development

```bash
python3 tools/build.py          # sprites/*.txt, sprites/v3/*.txt → hooks/gen/data.ts, hooks/gen/v3.ts
python3 -m pytest -q tests      # sprite format (anchors, @scale, @shade, two-colour check)
claude plugin test .            # hooks logic
claude plugin validate .
npx -y -p typescript@5.6.3 tsc -p . --noEmit

# v3 previews, rendered by the mod's own code (V3_ASKS, V3_LEAVE, V3_MOOD choose what plays)
V3_ASKS="0,67,68,69" python3 tools/v3_gif.py sheet "chop:67:16" preview/out/chop.png
V3_MOOD=thinking python3 tools/v3_gif.py gif 0 120 preview/out/thinking.gif
V3_COLUMNS=48 python3 tools/v3_gif.py sheet "narrow:0:1" preview/out/narrow.png   # a cropped, narrow terminal
# V3_PREV=sleep shows the wake, V3_GREET=1 the greeting; V3_TSX picks another way to run TypeScript
pnpm dlx tsx@4.19.2 tools/v3_live.ts 30     # plays the stage in this terminal at 24 fps
```

The v3 stage is 160×32 pixels (80 cells by 16 rows). Claude Code accepts only
code points in the Basic Multilingual Plane, so quadrants are the finest
blocks available (sextants and octants would be refused). Every terminal cell shows
one foreground and one background colour, so the art is drawn to keep each cell to
two: props in 2×2 blocks (`@scale 2`, with `@shade` to light the top edge and
darken the bottom edge of each block), Clawd on the model Claude Code draws.
`hooks/v3.*.test.ts` check that on every frame of every mood.

Sprites are plain text: `palette.txt` maps one character to one colour, `.` is
transparent, `@frame <name>` starts each frame, `@anchor` marks the points parts
attach to. v3 timing is in `hooks/v3/time.ts` (exposure sheets and spacing charts),
the rig in `hooks/v3/clawd.ts`, the idle, typing (`chop.ts`) and turn moods
(`moods.ts`) are pure functions of frames, and `hooks/v3/stage.ts` draws them. The
design is in `docs/superpowers/specs/2026-10-18-anime-timing-typing-design.md`. v2 lives
in `hooks/lib/` and `sprites/*.txt`, with previews through `tools/gif.py` and
`tools/strip.py`.

To work on it with hot reload, run `claude --plugin-dir .` from the repo.
