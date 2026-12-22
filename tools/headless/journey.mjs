// The whole game file, one land to a process: node journey.mjs <game.html> <laptop|phone> <state.json> <outdir>. Each run opens the land the
// state names (nothing yet: the start screen, Begin), plays its test shortcut and lights its great altar, presses Sail on, and keeps what the
// browser would (the saves and the address) for the next run.
import fs from 'fs'; import { openPage } from './page.mjs'; import { ARRIVED, FINISH } from './journey_js.mjs';
const [file, which, sf, out] = process.argv.slice(2), st = fs.existsSync(sf) ? JSON.parse(fs.readFileSync(sf)) : { storage: {}, hash: '', lands: [] }; const T0 = Date.now();
const [w, h] = which === 'phone' ? [412, 915] : [1100, 620], r = {}; const sleep = ms => new Promise(a => setTimeout(a, ms));
const q = '?test&creatures&fights&preset=' + which; let reload = null;
const p = await openPage(file, { query: q, hash: st.hash, w, h, touch: which === 'phone', storage: st.storage }); p.onreload = u => { reload = u; };
if (!st.hash) { await sleep(300); const b = [...document.querySelectorAll('#menu button')]; r.start = b.map(x => x.textContent); b[0].onclick(); }
r.load = await p.ready(200); const land = r.land = (window.__ALTARS_GAME || {}).land;
try {
  const M = __M(); for (let i = 0; i < 12 && M.S.t < 4; i++) M.frame(0.4); r.arrived = eval(ARRIVED); const n = String(st.lands.length + 1).padStart(2, '0'); M.frame(1 / 60); r.pic = p.shot(`${out}/${which}-${n}-${land}-arrive.jpg`); const gift = () => [JSON.stringify(M.growth.st.gifts || null), M.growth.summary().k]; r.gift = gift();
  if (land === 'honeysuckle') { await (await import('./isle_stop.mjs')).default({ M, G: M.growth, p, r, out, which, n, sleep }); r.gift = gift(); }
  else {
  r.finish = eval(FINISH); var G = M.growth.great; if (G && G.model && G.model.epic) r.altar = G.model.name;
  for (let i = 0; i < 40; i++) { M.S.noDraw = true; M.frame(1 / 10); } M.S.noDraw = false;
  if (G) { const c = Math.cos(G.rot), s = Math.sin(G.rot), L = (x, y, z) => [G.x + x * c + z * s, G.y + y, G.z - x * s + z * c]; M.S.freeCam = { pos: L(3.6, 3.4, 9), look: L(0, 1.6, 0) }; M.S.snap = true; for (let i = 0; i < 3; i++) M.frame(1 / 60); r.pic2 = p.shot(`${out}/${which}-${n}-${land}-altar.jpg`); M.S.freeCam = null; }
  }
  M.growth.endCard(); await sleep(400);
  if (land === 'heartisle') { r.cards = []; for (let k = 0; k < 3; k++) { for (let i = 0; i < 100 && !document.querySelector('#gEndNext'); i++) await sleep(50); r.cards.push(document.getElementById('gEnd').textContent.replace(/\s+/g, ' ').slice(0, 160)); document.querySelector('#gEndNext').click(); await sleep(600); } r.again = !!document.querySelector('#gEndAgain'); }
  else { for (let i = 0; i < 100 && !document.querySelector('#gEndSail'); i++) await sleep(50); r.end = document.getElementById('gEnd').textContent.replace(/\s+/g, ' ').slice(0, 200); document.querySelector('#gEndSail').click(); for (let i = 0; i < 200 && !reload; i++) { await sleep(50); __raf(); } }
} catch (e) { r.err = String(e.stack || e).slice(0, 500); }
const store = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); store[k] = localStorage.getItem(k); }
r.next = reload ? new URL(reload).hash.slice(0, 30) : null; r.errors = p.errors.slice(0, 6); r.sec = (Date.now() - T0) / 1000; st.lands.push(r); st.storage = store; st.hash = reload ? new URL(reload).hash.slice(1) : ''; st.done = !reload; fs.writeFileSync(sf, JSON.stringify(st));
console.log(JSON.stringify({ land, load: r.load, start: r.start, lvl: r.arrived && [r.arrived.level, r.arrived.by, r.arrived.lands && r.arrived.lands.length], lit: r.finish && [r.finish.lit, r.finish.level, r.finish.missing], altar: r.altar, gift: r.gift, isle: r.isle, end: (r.end || '').slice(0, 60), cards: r.cards, again: r.again, pics: [r.pic, r.pic2], next: r.next, err: r.err, errors: r.errors, sec: r.sec })); process.exit(r.err || p.errors.length ? 1 : 0);
