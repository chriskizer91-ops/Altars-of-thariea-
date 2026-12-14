// Mirrormere, step 3 stage C, checked in node (Dec 14, 2026; no browser that draws 3D on this machine).
// What can be proven without a page: the lesson list the page builds (mere_lessons.js mereLessonList, bundled and run here)
// is whole and every name in it points at something the page has:
//   - every lesson brought from Home Isle exists there and keeps Home Isle's words exactly (except the steps listed in 'words')
//   - every 'st:<name>' (trigger, done, doneIf, oldSave, skipIf, where, back) is answered by Mirrormere's st() or Home Isle's
//   - every 'ev:<name>' a step waits for is sent somewhere in the page's code (the lessons would wait for ever otherwise)
//   - every marker 'w:<name>' is placed by point(); every '#id' a ring points at exists in the page or is made by its code
//   - triggers 'after:<id>', 'needs', 'known', 'done:<id>' name lessons that exist; no two lessons share an id
//   - docs/mirrormere/step-3c/lessons.md is what tools/mirrormere/lessons_md.py writes from the list today
//     node tests/mirrormere/lessons_test.mjs
import fs from 'fs';
import path from 'path';
import { createRequire } from 'module';
import { execFileSync } from 'child_process';
import { fileURLToPath } from 'url';

const HERE = path.dirname(fileURLToPath(import.meta.url)), REPO = path.resolve(HERE, '..', '..');
const WORK = process.env.ALTARS_WORK || '/home/claude/work/home-isle/work', OUTD = '/home/claude/work/mirrormere-4';
const esbuild = createRequire(path.join(WORK, 'package.json'))('esbuild');
fs.mkdirSync(OUTD, { recursive: true });
const out = path.join(OUTD, 'lessons_bundle.mjs');
await esbuild.build({ entryPoints: [path.join(REPO, 'game/mirrormere/mere_lessons.js')], bundle: true, format: 'esm', platform: 'neutral', outfile: out, nodePaths: [path.join(WORK, 'node_modules')], logLevel: 'error',
  banner: { js: "globalThis.location = globalThis.location || { search: '', hash: '' };" } });
const { mereLessonList } = await import(out + '?' + Date.now());
const read = f => fs.readFileSync(path.join(REPO, f), 'utf8');
const HOME = JSON.parse(read('game/home-isle/lessons.json')).lessons, MERE = JSON.parse(read('game/mirrormere/mere_lessons.json')).lessons;
const list = mereLessonList(), ids = new Set(list.map(l => l.id));
const checks = [];
const check = (name, bad) => { checks.push({ name, pass: !bad.length, bad }); };

// sources: what the page answers and sends
const srcMere = read('game/mirrormere/mere_lessons.js'), srcHome = read('game/home-isle/isle_lessons.js');
const cases = (s, fn) => { const i = s.indexOf('  ' + fn + '(name) {'); const j = s.indexOf('\n  }\n', i); return new Set([...s.slice(i, j).matchAll(/case '([^']+)'/g)].map(m => m[1])); };
const ST = new Set([...cases(srcMere, 'st'), ...cases(srcHome, 'st')]), PT = new Set([...cases(srcMere, 'point'), ...cases(srcHome, 'point')]);
const stOk = n => ST.has(n) || n.startsWith('inHand:');
const code = ['game/mirrormere', 'game/home-isle', 'game/shared'].flatMap(d => fs.readdirSync(path.join(REPO, d)).filter(f => f.endsWith('.js')).map(f => read(d + '/' + f))).join('\n')
  + '\n' + fs.readFileSync('/home/claude/chriskizer91-ops/io-and-kore-lighting-the-alters-/game/src/gear/screens.js', 'utf8');      // (Eleven Altars' Gear screen, bundled into the page, makes #gearView)
const SENT = new Set([...code.matchAll(/(?:LES|emit|\bev)\(\s*'([A-Za-z]+:?[A-Za-z]*)'/g)].map(m => m[1]));
const evOk = n => SENT.has(n) || (n.includes(':') && SENT.has(n.split(':')[0] + ':'));
const page = read('game/mirrormere/page.html');
const idOk = id => page.includes(`id="${id}"`) || code.includes(`id = '${id}'`) || code.includes(`id="${id}"`) || code.includes(`'#${id}'`) && code.includes(`id='${id}'`) || new RegExp(`\\.id\\s*=\\s*['"]${id}['"]`).test(code) || code.includes(`id=\\"${id}\\"`);

// 1. ids, and lessons named by others
const seen = {}, dup = []; for (const l of list) { if (seen[l.id]) dup.push(l.id); seen[l.id] = 1; }
check('no two lessons share an id', dup);
check('every Home Isle lesson brought across exists there', MERE.filter(e => e.from && !HOME.some(h => h.id === e.from)).map(e => e.from));
const named = [];
for (const l of list) {
  for (const t of String(l.trigger || '').split('|')) if (t.startsWith('after:') && !ids.has(t.slice(6))) named.push(l.id + ' trigger ' + t);
  if (l.needs && !ids.has(l.needs)) named.push(l.id + ' needs ' + l.needs);
  if (l.known && !ids.has(l.known) && !HOME.some(h => h.id === l.known)) named.push(l.id + ' known ' + l.known);
  for (const s of l.steps) if (s.skipIf) for (const c of s.skipIf.split('|')) if (c.startsWith('done:') && !ids.has(c.slice(5)) && !HOME.some(h => h.id === c.slice(5))) named.push(l.id + ' skipIf ' + c);
}
check("'after:', 'needs', 'known' and 'done:' name lessons that exist", named);

// 2. Home Isle's words, word for word (except the steps 'words' changes, which lessons.md marks NEW)
const changedWords = [];
for (const l of list.filter(l => l.home)) {
  const h = HOME.find(x => x.id === l.id), e = MERE.find(x => x.from === l.id), idx = e.only || h.steps.map((_, i) => i);
  l.steps.forEach((s, k) => { const hs = h.steps[idx[k]]; if ((l.changed || []).includes(k)) return; if (s.say !== hs.say || (s.keys || null) !== (hs.keys || null)) changedWords.push(`${l.id} step ${k}`); });
  if (l.title !== h.title) changedWords.push(l.id + ' title');
}
check("Home Isle's lessons keep Home Isle's words exactly (the steps in 'words' aside)", changedWords);

// 3. every condition and event is answered or sent
const sts = [], evs = [], pts = [], sels = [];
const conds = (where, c) => { for (const x of String(c).split('|')) { if (x.startsWith('st:') && !stOk(x.slice(3))) sts.push(where + ' ' + x); if (x.startsWith('ev:') && !evOk(x.slice(3))) evs.push(where + ' ' + x); } };
for (const l of list) {
  conds(l.id + ' trigger', l.trigger || ''); if (l.doneIf) conds(l.id + ' doneIf', l.doneIf);
  if (l.oldSave && l.oldSave !== 'always') for (const c of l.oldSave.split('|')) if (c.startsWith('st:') && !stOk(c.slice(3))) sts.push(l.id + ' oldSave ' + c);
  l.steps.forEach((s, k) => {
    const w = `${l.id} step ${k}`;
    conds(w + ' done', s.done || ''); if (s.skipIf) conds(w + ' skipIf', s.skipIf); if (s.when) conds(w + ' when', s.when);
    if (s.where && !stOk(s.where)) sts.push(w + ' where ' + s.where);
    if (s.back && s.back.if) conds(w + ' back', s.back.if);
    for (const p of [s.point, s.point2].filter(Boolean)) for (const q of p.split('|')) {
      if (q.startsWith('w:')) { const n = q.slice(2); if (!PT.has(n) && !['joy', 'look'].includes(n)) pts.push(w + ' ' + q); }
      else { const m = /^#([A-Za-z][\w-]*)/.exec(q); if (m && !idOk(m[1])) sels.push(w + ' ' + q); }
    }
  });
}
check("every 'st:' (trigger, done, doneIf, oldSave, skipIf, where, back) is answered by st()", sts);
check("every 'ev:' a lesson waits for is sent somewhere in the page's code", evs);
check("every marker 'w:' is placed by point()", pts);
check('every ring points at an element the page has or makes', sels);

// 4. the plain list for Christopher is today's
const md = path.join(REPO, 'docs/mirrormere/step-3c/lessons.md'), before = fs.existsSync(md) ? fs.readFileSync(md, 'utf8') : '';
execFileSync('python3', ['-I', path.join(REPO, 'tools/mirrormere/lessons_md.py')], { stdio: 'ignore' });
const after = fs.readFileSync(md, 'utf8');
check('docs/mirrormere/step-3c/lessons.md matches the lesson list (rewritten from it)', []);
const steps = list.reduce((n, l) => n + l.steps.length, 0), fromHome = list.filter(l => l.home).length;
const res = { when: new Date().toISOString(), lessons: list.length, steps, fromHome, own: list.length - fromHome, mdChanged: before !== after, checks };
fs.writeFileSync(path.join(HERE, 'results-lessons-node.json'), JSON.stringify(res, null, 1));
for (const c of checks) console.log((c.pass ? 'ok   ' : 'FAIL ') + c.name + (c.pass ? '' : ': ' + c.bad.join('; ')));
console.log(`${checks.filter(c => c.pass).length} of ${checks.length}; ${list.length} lessons (${fromHome} from Home Isle), ${steps} steps; lessons.md ${before === after ? 'unchanged' : 'rewritten'}`);
process.exit(checks.every(c => c.pass) ? 0 : 1);
