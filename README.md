# clawd-kitchen

A small pixel-art kitchen above your Claude Code prompt. Clawd cooks while Claude works.

![Clawd chopping a carrot, one chop for every key you type](docs/images/chop.gif)

**Every key you type is a chop.** He holds up a phone while Claude thinks, stirs the pot while the answer streams, seasons it on every edit, and serves a plate when the turn is done.

![Clawd thinking](docs/images/think.gif)

> Unofficial fan project, not affiliated with Anthropic. See [NOTICE.md](NOTICE.md).

## Install

At the Claude Code prompt:

```
/plugin install clawd-kitchen --marketplace AtelierMizumi/clawd-kitchen
```

Answer `y` to add the marketplace, then pick a scope (user scope puts Clawd in
every session). Or from a shell:

```bash
claude plugin install clawd-kitchen --marketplace AtelierMizumi/clawd-kitchen
```

### From a local clone

```bash
git clone https://github.com/AtelierMizumi/clawd-kitchen.git
claude --plugin-dir ./clawd-kitchen
```

`--plugin-dir` loads it for that session only. To keep it, add the clone as a
marketplace and install from it:

```bash
claude plugin marketplace add ./clawd-kitchen
claude plugin install clawd-kitchen@clawd-kitchen
```

### Uninstall

```bash
claude plugin uninstall clawd-kitchen
```

## Requirements

- **Claude Code** with plugin hooks (mods) support. Built and tested on 2.1.300.
- **A terminal with truecolor**: Konsole, kitty, WezTerm, Alacritty, GNOME
  Terminal, iTerm2, Windows Terminal.
- **At least 48 columns.** The v3 kitchen is shown whole from 80 columns and cropped around
  Clawd from 48 to 79; below 48 the v2 kitchen is shown instead (about 57 columns), and below
  that nothing.
- **A font with proper braille glyphs.** Steam, sparkles and zzz are drawn with
  braille dots. See [Fonts](docs/FONTS.md).

The kitchen draws in the terminal only. In the VS Code extension, the desktop
app and on the phone through Remote Control it does not show.

## Usage

Nothing to do: Clawd, in a chef hat, appears above the prompt when a session starts.

| What Clawd does | When |
|---|---|
| Breathes (the head rises half a model pixel, the hat pressed by it and floating on a beat), blinks, glances at the pot or the table, and now and then hops, stretches, tastes the soup (the lid comes off, he stirs, is delighted and winks) or whistles with notes floating up. Waves hello for the first moments of a session | Idle |
| Notices the prep table at the left, steps over and tugs it to the board in two tugs; then **every key is a chop**: he jumps with the knife, strikes, and a slice flies onto the pile, and the board gives under the blow. When the pile is full he sweeps it off and a new ingredient pops in (carrot, cucumber, meat). Typing fast gives quick chops, every fourth chop (or a paste) is a power chop, and with no keys he holds the knife ready, then puts it down | You are typing in the prompt |
| Holds up a phone with its screen scrolling, his eyes on it, and a comic thought bubble grows over his hat: two small bubbles, a cloud, and three dots coming one at a time | Claude is thinking |
| Stirs the pot slowly, bubbles popping, steam rising, content | The answer is streaming in |
| Stirs fast, leaning into it, the soup spitting | Claude runs a Bash command |
| Shakes a shaker four times over the pot, flakes falling into the soup, then a happy flourish | Claude edits or writes a file |
| Crouches, springs up and holds a plate high (a roast, a salad or a cake, in turn) with sparkles and a floating hat, then bows | An answer is served |
| Coughs three times, fanning the smoke from a burnt pot with his arms | Claude errors or refuses |
| Yawns, stretches, slumps, and breathes slowly while Zs float up; woken, he is startled (a jump, a "!") before whatever comes next | Quiet for five minutes |

### Commands

`/clawd` prints what Clawd currently sees and how fast the band is redrawn, for example
`Clawd is in the simmer mood · answer text pieces: 42 · table: -9 · v3 stage: last 240 redraw gaps, median 21 ms, longest 45 ms`.
If Clawd does not react while the answer streams, run it right after the answer: a
count of 0 means the mod was not told about the text. `/clawd v2` switches to the
earlier kitchen for the session's state, `/clawd v3` back.

## Status

Version 0.2, in progress. The default stage (v3) runs at 24 frames a second and has every mood. The earlier kitchen is still there as `/clawd v2`. Sound, petting and a compact mode are planned.

Want to change the art or the timing? Start with [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md).

## License

MIT, see [LICENSE](LICENSE). Clawd and Claude are Anthropic's; see
[NOTICE.md](NOTICE.md).
