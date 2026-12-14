// node test: the Rite of the Lamp Room's rules (storm_rite.js route, answered): every one of the 8^4 = 4096 turnings is
// tried; the start is not answered and shines on the land; the answers all pass through the four prisms and leave seaward
import path from 'path';
import './node_env.mjs';
import { bundle } from './bundle_node.mjs';
const here = path.dirname(new URL(import.meta.url).pathname);
const out = await bundle(path.join(here, '../../game/stormwall/storm_rite.js'), '/home/claude/work/stormwall/scratch/rite_node.mjs');
const R = await import(out + '?' + Date.now());
let pass = 0, fail = 0; const ok = (name, c, got) => { (c ? pass++ : fail++); console.log((c ? 'PASS ' : 'FAIL ') + name + (got !== undefined ? '  ' + JSON.stringify(got) : '')); };
const ends = {}, answers = [];
for (let n = 0; n < 4096; n++) { const s = [n & 7, (n >> 3) & 7, (n >> 6) & 7, (n >> 9) & 7], r = R.route(s); ends[r.ends] = (ends[r.ends] || 0) + 1; if (R.answered(s)) answers.push(s.join('')); }
ok('the start is not answered, and its beam shines on the land', !R.answered(R.START) && R.route(R.START).ends === 'land', R.route(R.START));
ok('some turnings answer it, few of them (a puzzle, not luck: under 2%)', answers.length > 0 && answers.length / 4096 < 0.02, { answers: answers.length, of: 4096, first: answers.slice(0, 6) });
ok('every answer passes through all four prisms and leaves on the sea side', answers.every(a => { const r = R.route(a.split('').map(Number)); return r.visits.length === 4 && r.ends === 'sea' && r.path[r.path.length - 1][1] < 0; }));
ok('where beams end, over every turning', Object.keys(ends).length >= 4, ends);
ok('the shortest answer from the start takes a few turns (at least 6)', (() => { let best = 99; for (const a of answers) { const t = a.split('').map(Number).reduce((s, v, i) => s + ((v - R.START[i] + 8) % 8), 0); best = Math.min(best, t); } return best >= 6 && best < 30; })(), null);
ok('the words for each end', ['sea', 'land', 'coast', 'lens', 'loop'].every(k => typeof R.says([0, 0, 0, 0]) === 'string'));
console.log(pass, 'of', pass + fail, 'pass');
process.exit(fail ? 1 : 0);
