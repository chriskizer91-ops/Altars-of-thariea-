// node test: the Rite of the Frozen Rings' rules (frost_rite.js press, answered, says, shortest). Every state the three
// buttons can reach from the start is walked (breadth first): the start is not answered; a ring never thaws out of order;
// the answer is reachable from every reachable state (no dead end); the shortest answer from the start is a handful of
// presses, not one. Altars of Thariea, Frostcrown Peaks.
//   node tests/frostcrown/rite_test.mjs
import '../../tools/frostcrown/node_stubs.mjs';
import { bundleForNode, REPO } from '../../tools/frostcrown/node_bundle.mjs';
import path from 'path';
const out = await bundleForNode(`export * from '${path.join(REPO, 'game/frostcrown/frost_rite.js')}';`, 'rite_node.mjs');
const R = await import(out + '?' + Date.now());
let pass = 0, fail = 0; const ok = (name, c, got) => { (c ? pass++ : fail++); console.log((c ? 'PASS ' : 'FAIL ') + name + (got !== undefined ? '  ' + JSON.stringify(got) : '')); };
const key = s => s.steps.join('') + s.thawed.map(Number).join('');
const s0 = R.fresh(), seen = new Map([[key(s0), s0]]); let q = [s0], outOfOrder = 0, links = 0;
while (q.length) { const nq = []; for (const s of q) for (let k = 0; k < 3; k++) { const r = R.press(s, k);
  if (r.did === 'thaw' && k > 0 && !(s.thawed[k - 1] && s.steps[k - 1] === 0)) outOfOrder++;
  if (r.moved.length > 1) links++;
  const kk = key(r.s); if (!seen.has(kk)) { seen.set(kk, r.s); nq.push(r.s); } } q = nq; }
const states = [...seen.values()], answers = states.filter(R.answered);
ok('the start is not answered: every ring frozen and away from home', !R.answered(s0) && s0.thawed.every(t => !t) && s0.steps.every(v => v !== 0), s0);
ok('a ring never thaws out of order (the outer first; each only once the one outside it stands home)', outOfOrder === 0, { outOfOrder });
ok('the inner and middle rings cannot be thawed at the start', R.press(s0, 1).did === 'held' && R.press(s0, 2).did === 'held');
ok('the rings are linked: some turns carry the ring inside', links > 0, { links });
ok('exactly one answer, and it is reachable', answers.length === 1 && answers[0].steps.every(v => v === 0), { states: states.length, answers: answers.length });
let dead = 0; for (const s of states) if (R.shortest(s) < 0) dead++;
ok('no dead end: from every reachable state the answer can still be reached', dead === 0, { dead, states: states.length });
const best = R.shortest(s0);
ok('the shortest answer from the start is a handful of presses (8 to 20)', best >= 8 && best <= 20, { best });
ok('the words for each moment are plain sentences', [R.says(s0), R.says(R.press(s0, 0).s), R.says(s0, { did: 'held', k: 2 })].every(t => typeof t === 'string' && t.length > 10), [R.says(s0), R.says(s0, { did: 'held', k: 2 })]);
// playing it the plain way: thaw outer, turn it home, thaw middle, turn home, thaw inner, turn home
let s = R.fresh(), n = 0; for (let k = 0; k < 3; k++) { s = R.press(s, k).s; n++; while (s.steps[k] !== 0) { s = R.press(s, k).s; n++; } }
ok('the plain way (each ring thawed then turned home, outer to inner) answers it', R.answered(s), { presses: n, steps: s.steps });
console.log(pass, 'of', pass + fail, 'pass');
process.exit(fail ? 1 : 0);
