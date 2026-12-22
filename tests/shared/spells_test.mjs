// The thirteen spells that grow (Dec 21, 2026): the table holds together, everything in it can be learned somewhere, and an
// old save's spells become the new ones. Plain node, no page:  node tests/shared/spells_test.mjs
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
import { moveSpells } from '../../game/shared/spell_rules.js';
const G = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'game'), J = f => JSON.parse(fs.readFileSync(path.join(G, f), 'utf8')), S = J('shared/rules/spells.json');
const clean = o => Object.fromEntries(Object.entries(o).filter(([k]) => k[0] !== '_')), A = clean(J('shared/rules/abilities.json').abilities || J('shared/rules/abilities.json'));
let bad = 0; const ok = (what, pass, got) => { if (!pass) bad++; console.log((pass ? 'ok    ' : 'FAIL  ') + what + (pass ? '' : '  got ' + JSON.stringify(got).slice(0, 300))); };
const ids = Object.keys(S.spells), LANDS = fs.readdirSync(G).filter(d => d !== 'shared' && fs.statSync(path.join(G, d)).isDirectory());
ok('there are 13 spells: 7 are Io\'s and 6 are Kore\'s', ids.length === 13 && ids.filter(i => S.spells[i].who === 'io').length === 7, ids);
ok('what Chris asked for: Io has a summon and a heal; Kore has a taunt and Sealed Fate, which grows into Curtain Call', S.spells.lunara.who === 'io' && S.spells.lunarMend.forms[0].heal > 0 && S.spells.mirage.who === 'kore' && S.spells.mirage.forms[0].miss > 0 && S.spells.sealedFate.forms.some(f => f.by === 'curtainCall'), 0);
// who teaches what, anywhere: items, gear, every land's tables, and what a witch learns by leveling or a rite
const taught = new Set(), walk = o => { if (!o || typeof o !== 'object') return; for (const [k, v] of Object.entries(o)) { if ((k === 'teaches' || k === 'abilities') && Array.isArray(v)) v.forEach(x => typeof x === 'string' && taught.add(x)); walk(v); } };
for (const f of ['shared/rules/items.json', 'shared/rules/gear.json', ...LANDS.flatMap(l => fs.readdirSync(path.join(G, l)).filter(x => /_tables\.json$/.test(x)).map(x => `${l}/${x}`))]) walk(J(f));
const hers = id => A[id] && (A[id].innate || A[id].rite || taught.has(id)), W = J('shared/rules/witches.json');
const known = JSON.stringify(W);
ok('every spell is an ability of its witch\'s, and can be had', ids.every(i => A[i] && (hers(i) || known.includes(`"${i}"`))), ids.filter(i => !A[i] || !(hers(i) || known.includes(`"${i}"`))));
const steps = ids.flatMap(i => S.spells[i].forms.filter(f => f.by).map(f => f.by)), blades = Object.values(S.blade).flat().map(b => b.by).filter(Boolean);
ok(`every stronger step (${steps.length} of spells, ${blades.length} of blades) is taught somewhere`, [...steps, ...blades].every(hers), [...steps, ...blades].filter(x => !hers(x)));
ok('no step is weaker than the one before it', ids.every(i => S.spells[i].forms.every((f, k, L) => !k || ((f.x ?? 0) >= (L[k - 1].x ?? 0) && (f.n ?? 0) >= (L[k - 1].n ?? 0) && (f.heal ?? 0) >= (L[k - 1].heal ?? 0) && (f.back ?? 0) >= (L[k - 1].back ?? 0) && (f.hold ?? 0) >= (L[k - 1].hold ?? 0)))), 0);
ok('every step says what it does in a few words', ids.every(i => S.spells[i].forms.every(f => f.says && f.says.length <= 48)), ids.map(i => S.spells[i].forms.filter(f => !f.says || f.says.length > 48).map(f => f.says)).flat());
ok('nothing any land teaches is missing from the rules', [...taught].every(t => A[t] || LANDS.some(l => fs.readdirSync(path.join(G, l)).filter(x => /_tables\.json$/.test(x)).some(x => (J(`${l}/${x}`).abilities || {})[t]))), [...taught].filter(t => !A[t]));
// an old save
const st = { witches: { io: { learned: ['starbolt', 'silverleafSalve', 'moonstep'], progress: {} }, kore: { learned: ['squall', 'curtainCall'], progress: {} } } };
const now = moveSpells(st, { spells: S, abilities: A }), L = [...now.witches.io.learned, ...now.witches.kore.learned];
ok('an old save opens: every spell it knew is one of the new ones or gone, and a travel spell stays', L.every(x => A[x] || x === 'moonstep') && now.witches.io.learned.includes('moonstep') && now.witches.kore.learned.includes('curtainCall'), L);
const text = LANDS.flatMap(l => fs.readdirSync(path.join(G, l)).filter(x => /lessons?\.json$/.test(x)).map(x => [`${l}/${x}`, fs.readFileSync(path.join(G, l, x), 'utf8')]));
const old = Object.keys(S.were || {}).filter(o => !A[o]); const left = text.flatMap(([f, t]) => old.filter(o => t.includes(':' + o + '"') || t.includes('=' + o + ']')).map(o => f + ' ' + o));
ok('no lesson asks for a spell that is gone', !left.length, left);
console.log(bad ? `${bad} failed` : 'all passed'); process.exit(bad ? 1 : 0);
