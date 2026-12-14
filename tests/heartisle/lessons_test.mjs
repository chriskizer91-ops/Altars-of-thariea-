// The Heartisle, step 3: the lessons, checked in node without a page (the page's own walk-through is page_test.mjs,
// for a browser later). Checks that every lesson in heart_lessons.json can start and finish here: each Home Isle lesson it
// brings across exists, each 'st:' and 'where' it asks is answered (heart_lessons.js or Home Isle's runner), each 'ev:'
// is sent by the Heartisle's code or the runner, each 'w:' marker has a place, each 'known' is a Mirrormere lesson, and
// every 'after:'/'needs' names a lesson in the list. Also: one lesson for each new thing on the Heartisle.
//   node tests/heartisle/lessons_test.mjs
import fs from 'fs';
import path from 'path';
import { REPO, LAND } from '../../tools/heartisle/plugin.mjs';

const J = f => JSON.parse(fs.readFileSync(f, 'utf8'));
const DATA = J(path.join(LAND, 'heart_lessons.json')), HOME = J(path.join(REPO, 'game', 'home-isle', 'lessons.json')), MERE = J(path.join(REPO, 'game', 'mirrormere', 'mere_lessons.json'));
const src = f => fs.readFileSync(f, 'utf8');
const mine = src(path.join(LAND, 'heart_lessons.js')), runner = src(path.join(REPO, 'game', 'home-isle', 'isle_lessons.js'));
const cases = s => new Set([...s.matchAll(/case '([A-Za-z0-9:]+)'/g)].map(m => m[1]));
const ST = new Set([...cases(mine), ...cases(runner)]);
const code = fs.readdirSync(LAND).filter(f => f.endsWith('.js')).map(f => src(path.join(LAND, f))).join('\n');
const EV = new Set([...code.matchAll(/\b(?:ev|LES|emit)\('([A-Za-z0-9:]+)'/g), ...code.matchAll(/\bev\(n\.down \? '([A-Za-z]+)' : '([A-Za-z]+)'/g)].flatMap(m => m.slice(1).filter(Boolean)).concat(['ok', 'moved', 'looked']));
const evOk = e => EV.has(e) || /^(cast|pick|rite|castAir):/.test(e) || /^gear:/.test(e);
const H = Object.fromEntries(HOME.lessons.map(l => [l.id, l])), M = new Set(MERE.lessons.map(l => l.id || l.from));
const list = DATA.lessons.map(e => e.from ? { ...JSON.parse(JSON.stringify(H[e.from] || { id: e.from, missing: true, steps: [] })), ...Object.fromEntries(['trigger', 'needs', 'doneIf', 'oldSave', 'known', 'under', 'cut'].filter(k => e[k] !== undefined).map(k => [k, e[k]])), _from: e.from, _only: e.only } : e);
for (const l of list) if (l._only) l.steps = l._only.map(i => l.steps[i]);
const ids = new Set(list.map(l => l.id));
const res = [], ok = (name, pass, nums) => { res.push({ name, pass: !!pass, nums }); console.log((pass ? 'ok   ' : 'FAIL ') + name + (nums ? '  ' + JSON.stringify(nums) : '')); };

ok('every Home Isle lesson brought across exists', list.every(l => !l.missing), { missing: list.filter(l => l.missing).map(l => l.id) });
const bad = { st: [], ev: [], w: [], after: [], known: [] };
const cond = (c, where) => { for (const x of String(c).split('|')) {
  if (x.startsWith('st:')) { const n = x.slice(3); if (!ST.has(n) && !n.startsWith('inHand:')) bad.st.push(where + ' ' + n); }
  else if (x.startsWith('ev:')) { if (!evOk(x.slice(3))) bad.ev.push(where + ' ' + x.slice(3)); }
  else if (x.startsWith('after:')) { if (!ids.has(x.slice(6))) bad.after.push(where + ' ' + x.slice(6)); }
  else if (x.startsWith('done:')) { if (!ids.has(x.slice(5)) && !H[x.slice(5)]) bad.after.push(where + ' ' + x.slice(5)); } } };
const W = new Set([...cases(mine.slice(mine.indexOf('  point(name)'))), ...cases(runner.slice(runner.indexOf('  point(name)'))), ...[...runner.matchAll(/name === '([a-z0-9]+)'/g)].map(m => m[1])]);      // (Home Isle's joystick and look-drag marks: placeMark)
for (const l of list) {
  cond(l.trigger, l.id); if (l.doneIf) cond(l.doneIf, l.id); if (l.needs && !ids.has(l.needs)) bad.after.push(l.id + ' needs ' + l.needs);
  if (l.known && !M.has(l.known) && !H[l.known]) bad.known.push(l.id + ' ' + l.known);
  for (const s of l.steps) { cond(s.done, l.id); if (s.where) cond('st:' + s.where, l.id); if (s.skipIf) cond(s.skipIf, l.id);
    for (const p of [s.point, s.point2]) if (p && p.startsWith('w:') && !W.has(p.slice(2))) bad.w.push(l.id + ' ' + p); }
}
ok('every st: and where is answered here or by Home Isle\'s runner', !bad.st.length, { bad: bad.st });
ok('every ev: is sent by the Heartisle\'s code or the runner', !bad.ev.length, { bad: bad.ev });
ok('every w: marker has a place', !bad.w.length, { bad: bad.w });
ok('every after:, done: and needs names a lesson', !bad.after.length, { bad: bad.after });
ok('every known names a Mirrormere or Home Isle lesson', !bad.known.length, { bad: bad.known });
const own = list.filter(l => l.id.startsWith('heart:'));
const want = { 'the keep': 'heart:keep', 'a tower and the rite': 'heart:tower', 'the rite done': 'heart:riteDone', 'the stair': 'heart:stair', 'the room under the keep': 'heart:room', 'the current': 'heart:current', 'the last level': 'heart:lastLevel', 'Heartfire Cut': 'heart:heartfire', 'the Hollow Scythe': 'heart:scythe', 'the star on the altar': 'heart:arrive', 'a cursed animal (step 4)': 'beast', 'a staged fight': 'fight', 'a tower\'s guard': 'heart:towerGuard', 'the Blight Wraith': 'wraith', 'How hard?': 'bossPick', 'the Cold Heart': 'heart:coldHeart', 'the last gate lost': 'heart:gateLost', 'the Cold Heart cut loose': 'heart:afterCut' };
ok('a lesson the first time for each new thing on the Heartisle', Object.values(want).every(id => ids.has(id)), { lessons: list.length, heartisleOwn: own.length, missing: Object.entries(want).filter(([, id]) => !ids.has(id)).map(([k]) => k) });
const words = own.flatMap(l => l.steps.map(s => s.say)); const long = words.filter(w => w.split(/\s+/).length > 26);
ok('one short sentence a step (as Home Isle\'s)', !long.length, { longest: Math.max(...words.map(w => w.split(/\s+/).length)), over26: long });
const bad2 = words.filter(w => /Mirrormere|lake|Still Mere|standing stones|False Moon/i.test(w));
ok('no Mirrormere words left in the Heartisle\'s own lessons', !bad2.length, { bad: bad2 });
const n = res.filter(r => !r.pass).length; console.log(n ? n + ' failed' : 'all ' + res.length + ' passed'); process.exit(n ? 1 : 0);
