// frames/<동작>/NNN.jpg → clips/<동작>.mp4 · .jpg
import {execFileSync} from 'node:child_process';
import {mkdirSync} from 'node:fs';
import {MOVES, plan} from './src/moves/index.js';
mkdirSync('clips', {recursive: true});
const ff = (...a) => execFileSync('ffmpeg', ['-v', 'error', '-y', ...a]), pad = (i) => String(i).padStart(3, '0');
for (const k of process.argv.length > 2 ? process.argv.slice(2) : Object.keys(MOVES)) {
  const {fps, best, repeat} = plan(MOVES[k]);
  ff('-stream_loop', String(repeat - 1), '-framerate', String(fps), '-i', `frames/${k}/%03d.jpg`, '-c:v', 'libx264', '-preset', 'veryslow', '-crf', '27', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-an', `clips/${k}.mp4`);
  ff('-i', `frames/${k}/${pad(best)}.jpg`, '-vf', 'scale=640:-2', '-q:v', '5', `clips/${k}.jpg`);
}
