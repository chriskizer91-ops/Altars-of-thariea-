// The soundtrack in the real pages (Dec 23, 2026): node music.mjs <game.html> laptop|phone <land> [title]. Opens one land of the whole game,
// makes each thing happen that has its own music, and writes down which song the player picked. Sound itself is a silent stand-in
// here (tests/music/render.mjs is where the player is heard and measured).
import { openPage } from './page.mjs'; import { FINISH } from './journey_js.mjs';
const [file, which, land, first] = process.argv.slice(2), [w, h] = which === 'phone' ? [412, 915] : [960, 540], T0 = Date.now(), r = { land }, bad = []; const sleep = ms => new Promise(a => setTimeout(a, ms));
const p = await openPage(file, { query: '?test&creatures&fights&preset=' + which, hash: first ? '' : 'go=' + land, w, h, touch: which === 'phone' });
const A = window.AltarsMusic, note = () => { const e = document.getElementById('noteBox'); return !!e && e.style.display !== 'none'; };
if (first) { await sleep(400); A.tick(); r.title = [A.watch.last.song, note()]; r.chapters = document.querySelectorAll('#chapters button').length; document.querySelector('#menu button').onclick(); }
const load = await p.ready(200), M = __M(), S = M.S, G = M.growth, step = n => { S.noDraw = true; for (let i = 0; i < n; i++) M.frame(1 / 30); }, now = () => { A.tick(); const l = A.watch.last; return l.song + (l.level ? ':' + l.level : '') + (l.rate !== 1 ? ' x' + l.rate : '') + (l.duck ? ' duck ' + l.duck : '') + (l.wet ? ' wet' : ''); };
const want = (k, got, ok) => { r[k] = got; if (!ok) bad.push(k); };
try {
  step(10); const base = land; let g = now(); want('walk', g, g.startsWith(base)); want('noteHidden', note(), !note());
  const b = M.beasts && M.beasts(), f = M.fight && M.fight(), me = M.player.pos;
  if (b && b.C) { const c = b.C.list.find(c => c.cursed && !c.great); if (c) { const o = [c.x, c.z, c.state, c.active]; c.x = me.x + 12; c.z = me.z; c.active = true; c.state = 'wander'; g = now(); want('near', g, g === base + ' x1.03'); c.state = 'chase'; g = now(); want('chased', g, g === base + ':1'); [c.x, c.z, c.state, c.active] = o; } else r.near = 'no cursed animal'; }
  for (let i = 0; i < 4; i++) A.watch.moved = -99, g = now(); want('still', g, /x0.97|x1.03/.test(g) || g === base);
  S.paused = true; g = now(); want('paused', g + (note() ? ' note' : ''), /duck 0.5/.test(g) && note()); S.paused = false; S.talking = true; g = now(); want('talk', g, /duck 0.6/.test(g)); S.talking = false;
  if (f && f.start) for (const kind of ['snarls', land === 'home-isle' ? 'wraith' : 'gate']) {
    f.start(kind, { setting: 'easy', keys: undefined }).catch(e => bad.push(kind + ': ' + String(e).slice(0, 160))); for (let i = 0; i < 200 && !(f.open && f.foes && f.foes.length); i++) { await sleep(20); step(1); }
    const n = f.gate ? f.gate.fights.length : 1; let s = []; for (let i = 0; i < n; i++) { if (f.gate) f.gate.i = i; s.push(now()); }
    const foes = f.foes || [], hp = foes.map(u => u.hp); foes.forEach(u => u.hp = u.max * 0.2); s.push('nearly down: ' + now()); foes.forEach((u, i) => u.hp = hp[i]);
    const last = s[n - 1]; want(kind, s.join(', '), kind === 'snarls' ? last === 'battle' : last === (land === 'heartisle' ? 'cold-heart' : 'boss')); f.open = false; f.gate = null; f.foes = []; S.hold = false; S.paused = false;
  }
  if (land !== 'honeysuckle') {
    if (land === 'home-isle') { want('riteField', 'riteBusy', /riteBusy/.test(G.beginRite.toString())); G.riteBusy = true; g = now(); G.riteBusy = false; } else { const q = M.cast.rite; want('riteField', typeof q.open, typeof q.open === 'boolean'); q.open = true; g = now(); q.open = false; } want('rite', g, g.startsWith('rite'));
    want('lightField', 'lighting', /\.lighting ?= ?/.test(G.lightGreat.toString())); G.lighting = true; g = now(); G.lighting = false; A.player.isOver = () => false; const g2 = now(); A.player.isOver = () => true; const g3 = now(); delete A.player.isOver; want('altar', [g, g2, g3].join(' > '), g === 'altar' && g2 === 'altar' && g3.startsWith(base));
    r.fin = eval(FINISH).lit;
  } else { G.st.gifts = {}; now(); G.st.gifts = { t: true }; g = now(); want('bloom', g, g === base + ':1'); }
  const u = M.cast && M.cast.under; if (u) { u.under = true; g = now(); u.under = false; want('under', g, /wet/.test(g)); }
  G.endCard(); await sleep(500); g = now(); want('end', g, g === (land === 'heartisle' ? 'ending' : 'noi')); want('noteAtEnd', note(), note());
} catch (e) { bad.push(String(e.stack || e).slice(0, 400)); }
r.bad = bad; r.errors = p.errors.slice(0, 5); r.load = load; r.sec = Math.round((Date.now() - T0) / 1000); console.log(JSON.stringify(r)); process.exit(0);
