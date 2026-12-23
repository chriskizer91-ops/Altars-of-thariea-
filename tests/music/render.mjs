// render.mjs (Dec 23, 2026): the real player (game/shared/music.js) playing the real packed songs into a file, faster than time, with
// no browser and no speakers: node render.mjs <ready folder> <plan.json> <out.wav>. Run it where node-web-audio-api is installed.
import fs from 'fs'; import { execFileSync } from 'child_process'; import path from 'path'; import { createRequire } from 'module';
const W = await import(createRequire(process.cwd() + '/').resolve('node-web-audio-api').replace('index.cjs', 'index.mjs')).catch(() => import(process.cwd() + '/node_modules/node-web-audio-api/index.mjs'));
const [dir, planf, out] = process.argv.slice(2), SR = 32000, plan = JSON.parse(fs.readFileSync(planf)), secs = plan.seconds;
globalThis.window = globalThis; const src = fs.readFileSync(new URL('../../game/shared/music.js', import.meta.url), 'utf8'); (0, eval)(src);
const ctx = new W.OfflineAudioContext(2, secs * SR, SR), songs = {};
for (const f of fs.readdirSync(dir)) if (f.endsWith('.json')) songs[f.slice(0, -5)] = JSON.parse(fs.readFileSync(path.join(dir, f))).song;
const P = new AltarsMusic.Player({ songs, bytes: id => id, phone: true }); P.vol = 1; P.build(ctx);
ctx.decodeAudioData = async id => { const b = execFileSync('ffmpeg', ['-v', 'error', '-i', path.join(dir, id + '.ogg'), '-ac', '2', '-ar', String(SR), '-f', 'f32le', '-'], { maxBuffer: 1 << 28 }); const a = new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)), n = a.length / 2, B = ctx.createBuffer(2, n, SR); for (const c of [0, 1]) { const d = new Float32Array(n); for (let i = 0; i < n; i++) d[i] = a[i * 2 + c]; B.copyToChannel(d, c); } return B; };
let most = 0; for (let t = 0.25; t < secs; t += 0.25) ctx.suspend(t).then(async () => { let w = plan.steps[0][1]; for (const [at, o] of plan.steps) if (at <= ctx.currentTime + 0.01) w = o; P.update({ level: 0, rate: 1, ...w }); await new Promise(r => setTimeout(r, 0)); for (const k in P.coming) await P.coming[k]; most = Math.max(most, Object.values(P.kept).reduce((s, k) => s + k.buf.duration, 0)); ctx.resume(); });
const B = await ctx.startRendering(), L = B.getChannelData(0), R = B.getChannelData(1), buf = Buffer.alloc(L.length * 8); for (let i = 0; i < L.length; i++) { buf.writeFloatLE(L[i], i * 8); buf.writeFloatLE(R[i], i * 8 + 4); }
fs.writeFileSync(out + '.f32', buf); execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'f32le', '-ar', String(SR), '-ac', '2', '-i', out + '.f32', '-c:a', 'pcm_f32le', out]); fs.unlinkSync(out + '.f32');
console.log(JSON.stringify({ log: P.log, keptSeconds: +most.toFixed(0), playing: P.voices.length })); process.exit(0);
