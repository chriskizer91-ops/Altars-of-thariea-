// The Heartwood, step 3, checked in node (Dec 14, 2026; no browser that draws 3D on this machine). Bogmire's
// tests/bogmire/lessons_test.mjs (Mirrormere's, with the fen's files) with the Heartwood's files. What can be proven
// without a page: the lesson list the page builds (hw_lessons.js heartLessonList, bundled and run here) is whole and every
// name in it points at something the page has:
//   - every lesson brought from Home Isle or Mirrormere exists there and keeps its words exactly (except steps in 'words')
//   - every 'st:<name>' is answered by the Heartwood's st() or Home Isle's; every 'ev:<name>' is sent somewhere in the
//     page's code
//   - every marker 'w:<name>' is placed by point(); every '#id' a ring points at exists in the page or is made by its code
//   - 'after:', 'needs', 'known', 'done:' name lessons that exist; no two lessons share an id
// It also writes docs/heartwood/lessons.md, the plain list for Christopher.
//     node tests/heartwood/lessons_test.mjs
import fs from 'fs';
import path from 'path';
import { createRequire } from 'module';
import { fileURLToPath } from 'url';

const HERE = path.dirname(fileURLToPath(import.meta.url)), REPO = path.resolve(HERE, '..', '..');
const WORK = process.env.ALTARS_WORK || '/home/claude/work/home-isle/work', OUTD = '/home/claude/work/heartwood/gen';
const EA = process.env.ALTARS_EA || '/home/claude/chriskizer91-ops/io-and-kore-lighting-the-alters-/game/src';
const eaPath = { name: 'ea', setup(b) { b.onResolve({ filter: /^ea\// }, a => ({ path: path.join(EA, a.path.slice(3)) })); } };
const esbuild = createRequire(path.join(WORK, 'package.json'))('esbuild');
fs.mkdirSync(OUTD, { recursive: true });
const out = path.join(OUTD, 'lessons_bundle.mjs');
await esbuild.build({ entryPoints: [path.join(REPO, 'game/heartwood/hw_lessons.js')], bundle: true, format: 'esm', platform: 'neutral', outfile: out, nodePaths: [path.join(WORK, 'node_modules')], logLevel: 'error',
  plugins: [eaPath], banner: { js: "globalThis.location = globalThis.location || { search: '', hash: '' };" } });
const { heartLessonList } = await import(out + '?' + Date.now());
const read = f => fs.readFileSync(path.join(REPO, f), 'utf8');
const HOME = JSON.parse(read('game/home-isle/lessons.json')).lessons, MERE = JSON.parse(read('game/mirrormere/mere_lessons.json')).lessons.filter(l => l.id);
const BOG = JSON.parse(read('game/heartwood/hw_lessons.json')).lessons;
const list = heartLessonList(), ids = new Set(list.map(l => l.id));
const checks = [];
const check = (name, bad) => { checks.push({ name, pass: !bad.length, bad }); };

const srcBog = read('game/heartwood/hw_lessons.js'), srcHome = read('game/home-isle/isle_lessons.js');
const cases = (s, fn) => { const i = s.indexOf('  ' + fn + '(name) {'); const j = s.indexOf('\n  }\n', i); return new Set([...s.slice(i, j).matchAll(/case '([^']+)'/g)].map(m => m[1])); };
const ST = new Set([...cases(srcBog, 'st'), ...cases(srcHome, 'st')]), PT = new Set([...cases(srcBog, 'point'), ...cases(srcHome, 'point')]);
const stOk = n => ST.has(n) || n.startsWith('inHand:');
const code = ['game/heartwood', 'game/home-isle', 'game/shared'].flatMap(d => fs.readdirSync(path.join(REPO, d)).filter(f => f.endsWith('.js')).map(f => read(d + '/' + f))).join('\n')
  + '\n' + fs.readFileSync('/home/claude/chriskizer91-ops/io-and-kore-lighting-the-alters-/game/src/gear/screens.js', 'utf8') + '\n' + fs.readFileSync('/home/claude/chriskizer91-ops/io-and-kore-lighting-the-alters-/game/src/chapter/heartwood/rootway.js', 'utf8');
const SENT = new Set([...code.matchAll(/(?:LES|emit|\bev)\(\s*'([A-Za-z]+:?[A-Za-z]*)'/g)].map(m => m[1]));
const evOk = n => SENT.has(n) || (n.includes(':') && SENT.has(n.split(':')[0] + ':')) || n === 'rite:rings' && SENT.has('rite:');
const page = read('game/heartwood/page.html');
const idOk = id => page.includes(`id="${id}"`) || code.includes(`id = '${id}'`) || code.includes(`id="${id}"`) || new RegExp(`\\.id\\s*=\\s*['"]${id}['"]`).test(code) || code.includes(`id=\\"${id}\\"`);

const seen = {}, dup = []; for (const l of list) { if (seen[l.id]) dup.push(l.id); seen[l.id] = 1; }
check('no two lessons share an id', dup);
check('every lesson brought across exists where it comes from', BOG.filter(e => (e.from && !HOME.some(h => h.id === e.from)) || (e.fromMere && !MERE.some(h => h.id === e.fromMere))).map(e => e.from || e.fromMere));
const known = id => ids.has(id) || HOME.some(h => h.id === id) || MERE.some(h => h.id === id);
const named = [];
for (const l of list) {
  for (const t of String(l.trigger || '').split('|')) if (t.startsWith('after:') && !ids.has(t.slice(6))) named.push(l.id + ' trigger ' + t);
  if (l.needs && !ids.has(l.needs)) named.push(l.id + ' needs ' + l.needs);
  if (l.known && !known(l.known)) named.push(l.id + ' known ' + l.known);
  for (const s of l.steps) if (s.skipIf) for (const c of s.skipIf.split('|')) if (c.startsWith('done:') && !known(c.slice(5))) named.push(l.id + ' skipIf ' + c);
}
check("'after:', 'needs', 'known' and 'done:' name lessons that exist", named);

const changedWords = [];
for (const l of list.filter(l => l.home || l.mere)) {
  const h = (l.home ? HOME : MERE).find(x => x.id === l.id), e = BOG.find(x => (x.from || x.fromMere) === l.id), idx = e.only || h.steps.map((_, i) => i);
  l.steps.forEach((s, k) => { const hs = h.steps[idx[k]]; if ((l.changed || []).includes(k)) return; if (s.say !== hs.say || (s.keys || null) !== (hs.keys || null)) changedWords.push(`${l.id} step ${k}`); });
  if (l.title !== h.title) changedWords.push(l.id + ' title');
}
check("lessons brought across keep their own words exactly (the steps in 'words' aside)", changedWords);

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

// the plain list for Christopher
const md = ['# The Heartwood: the lessons (written from game/heartwood/hw_lessons.json by tests/heartwood/lessons_test.mjs)', '',
  'NEW means a sentence written for the Heartwood (a proposal: change it in hw_lessons.json). HOME and MIRRORMERE mean the words are that land\'s own, unchanged.', ''];
for (const l of list) {
  const tag = l.home ? 'HOME' : l.mere ? 'MIRRORMERE' : 'NEW';
  md.push(`## ${l.title} (${l.id})`, '', `Starts: ${l.trigger || 'start'}${l.under ? '; shows under the water' : ''}`, '');
  l.steps.forEach((s, k) => md.push(`${k + 1}. ${s.say} [${(l.changed || []).includes(k) ? 'NEW' : tag}]`));
  md.push('');
}
fs.writeFileSync(path.join(REPO, 'docs/heartwood/lessons.md'), md.join('\n'));
const steps = list.reduce((n, l) => n + l.steps.length, 0), fromHome = list.filter(l => l.home).length, fromMere = list.filter(l => l.mere).length;
const res = { when: new Date().toISOString(), lessons: list.length, steps, fromHome, fromMere, own: list.length - fromHome - fromMere, checks };
fs.writeFileSync(path.join(HERE, 'results-lessons-node.json'), JSON.stringify(res, null, 1));
for (const c of checks) console.log((c.pass ? 'ok   ' : 'FAIL ') + c.name + (c.pass ? '' : ': ' + c.bad.join('; ')));
console.log(`${checks.filter(c => c.pass).length} of ${checks.length}; ${list.length} lessons (${fromHome} from Home Isle, ${fromMere} from Mirrormere), ${steps} steps`);
process.exit(checks.every(c => c.pass) ? 0 : 1);
