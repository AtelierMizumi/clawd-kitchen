// Dumps v3 stage frames as Raster cells for tools/v3_gif.py: usage v3_stage.ts <ms>...
// The typing session comes from the environment: V3_ASKS="0,67,68:p" asks for a chop on those 24 fps frames (":p" is a
// paste) and V3_LEAVE="200" ends typing on that frame. V3_MOOD="thinking" (one of the moods after the turn, or idle)
// plays that mood from frame 0, with V3_SERVED the answers served (it picks the dish), V3_PREV the mood before
// ("sleep" shows the wake) and V3_GREET=1 the greeting, V3_COLUMNS the terminal's width (48 to 79 crops).
import { ask, createTyping, leave } from '../hooks/v3/chop.ts'
import type { MoodName } from '../hooks/v3/moods.ts'
import { COLUMNS, stageCells } from '../hooks/v3/stage.ts'

const at = (f: number) => ((f + 0.5) * 1000) / 24
let typing = createTyping()
for (const item of (process.env.V3_ASKS ?? '').split(',').filter(Boolean)) {
  const [f, paste] = item.split(':')
  typing = ask(typing, at(Number(f)), paste === 'p' ? 'paste' : 'key')
}
if (process.env.V3_LEAVE) typing = leave(typing, at(Number(process.env.V3_LEAVE)))

const WIDTH = Math.min(COLUMNS, Number(process.env.V3_COLUMNS ?? COLUMNS)) // a narrow terminal's width: the stage is cropped to it
const times = process.argv.slice(2).map(Number)
process.stdout.write(JSON.stringify(times.map(t => ({ label: `t=${t}ms`, columns: WIDTH, cells: Array.from(stageCells(t, typing, { mood: (process.env.V3_MOOD ?? 'idle') as MoodName | 'idle', moodSince: 0, served: Number(process.env.V3_SERVED ?? 0), prev: process.env.V3_PREV as MoodName | 'idle' | undefined, greet: process.env.V3_GREET === '1' }, WIDTH)) }))))
