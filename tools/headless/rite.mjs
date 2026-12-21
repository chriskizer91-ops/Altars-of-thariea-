// plays a land's great altar in the real page: she walks up to it, stands the candles, lights it by the game's own button, and sets her altar there
import { openPage } from './page.mjs';
const [file, preset = 'laptop', out, w = 720, h = 480] = process.argv.slice(2), name = file.split('/').pop().replace('.html', '');
const p = await openPage(file, { query: '?test&fresh&preset=' + preset, w: +w, h: +h, touch: preset === 'phone' }); await p.ready(200);
const M = __M(), g = M.growth, G = g.great, res = {}, T0 = Date.now(), S = M.S, W = M.world;
const loc = (x, z) => { const c = Math.cos(G.rot), s = Math.sin(G.rot); return [G.x + x * c + z * s, G.z - x * s + z * c]; }, inv = q => { const c = Math.cos(G.rot), s = Math.sin(G.rot), dx = q.x - G.x, dz = q.z - G.z; return [+(dx * c - dz * s).toFixed(2), +(dx * s + dz * c).toFixed(2), +(q.y - G.y).toFixed(2)]; };
const step = n => { S.noDraw = true; for (let i = 0; i < n; i++) M.frame(1 / 30); S.noDraw = false; }, draw = f => { M.frame(1 / 60); M.frame(1 / 60); return p.shot(out + '-' + f + '.jpg'); };
const put = (wt, x, z) => { const q = loc(x, z), fl = M.solids.floor(q[0], G.y + 3, q[1], 0.5, 8); wt.pos.set(q[0], Math.max(W.h(q[0], q[1]), fl ?? -1e9), q[1]); wt.vy = 0; wt.ground = true; };
const walk = (tx, tz, sec) => { let t = 0; const P = M.player, [x, z] = loc(tx, tz); while (t < sec) { const dx = x - P.pos.x, dz = z - P.pos.z; if (Math.hypot(dx, dz) < 0.35) break; S.camYaw = Math.atan2(dx, dz); M.input.keys = { KeyW: true }; step(1); t += 1 / 30; } M.input.keys = {}; step(6); return [...inv(P.pos), +t.toFixed(1)]; };
try {
  g.fast = !process.env.SLOW; const flags = ['knellCut', 'choirCut', 'rimeOrreryBeaten', 'hourglassCut', 'gleanerBeaten', 'thirdSunCut', 'falseMoonCut', 'bareCrownCut', 'wrecklightBeaten', 'coldHeartCut', 'wraithBeaten', 'wraithCut']; for (const f of flags) g[f] = true;
  g.haveAll(); const id = G.id === 'great-home' ? 'home' : G.id; let n = 0;
  while (n++ < 14) { if (g.quickRites) g.quickRites(); if (g.greatState && g.greatState().canLight) break; const lv = g.st.level; const c0 = g.greatState; if (g.st.level >= G.holders.length) break; if (!g.quickLevel() || g.st.level === lv) break; }
  res.level = g.st.level; res.state = g.greatState ? { can: g.greatState().canLight, missing: g.greatState().missing.map(m => m.line) } : null;
  // the walk up from the front, and from the sides and back
  put(M.player, 0.3, 15); put(M.ally, 2, 16); step(10); res.from = inv(M.player.pos); res.up = walk(0, 0, 5); put(M.player, 0.4, 9); res.up2 = walk(0, 0, 5); res.floorAt = M.solids.floor(M.player.pos.x, M.player.pos.y, M.player.pos.z, 0.5, 4) === null ? 'ground' : 'stone';
  res.sides = []; for (const a of [90, 180, 270]) { const r = 13, s = Math.sin(a * Math.PI / 180), c = Math.cos(a * Math.PI / 180); put(M.player, s * r, c * r); step(4); res.sides.push([a, ...walk(0, 0, 8)]); }
  put(M.player, 0.3, G.model.game ? G.model.game.stand[0][1] * G.model.scale + 0.4 : 5); put(M.ally, 1.8, 7); step(12); const nr = g.nearest(); res.prompt = g.label(nr); S.snap = true; S.camYaw = Math.atan2(G.x - M.player.pos.x, G.z - M.player.pos.z); res.walkPic = draw('stand');
  const before = g.st.level; g.act(nr); step(2); res.prompt2 = g.label(g.nearest());
  const act2 = () => { const q = g.nearest(); if (/Light/.test(g.label(q) || '')) g.act(q); }; if (!g.lighting) act2(); res.lighting = !!g.lighting;
  let k = 0; const t1 = Date.now(); let mid = 0; while (Date.now() - t1 < 45000) { step(2); await new Promise(r => setTimeout(r, 4)); if (!mid && g.st.great[id]) { mid = Date.now(); step(20); res.mid = draw('rite'); } if (mid && ((!g.lighting && !g.ui.building) || (G.pieces && Date.now() - mid > 5000))) break; }
  res.great = !!g.st.great[id]; res.level2 = [before, g.st.level]; res.pieces = G.pieces && G.pieces.children.length; res.candles = G.candles && G.candles.children.length; res.shown = g.shownAt === G;
  res.wit = [inv(M.player.pos), inv(M.ally.pos)]; if (G.pieces) { const bx = G.pieces.children.map(o => o.position.toArray().map(v => +v.toFixed(2))); let md = 9; bx.forEach((a, i) => bx.forEach((b, j) => { if (j > i) md = Math.min(md, Math.hypot(a[0] - b[0], a[2] - b[2])); })); res.gap = +md.toFixed(2); }
  g.lighting = false; S.freeCam = null; S.snap = true; S.camYaw = Math.atan2(G.x - M.player.pos.x, G.z - M.player.pos.z); step(50); res.end = draw('after'); const v = G.view(); S.freeCam = { pos: v.pos, look: v.look }; S.snap = true; res.view = draw('view'); const l3 = (x, y, z) => { const q = loc(x, z); return [q[0], G.y + y, q[1]]; }; if (!process.env.NOFAR) { M.player.pos.y -= 0; put(M.player, -9, 12); put(M.ally, -10, 13); S.freeCam = { pos: l3(3.4, 3.1, 8.6), look: l3(0.3, 1.5, 0) }; S.snap = true; res.near = draw('near'); S.freeCam = { pos: l3(5.5, 4.2, 11.5), look: l3(0, 1.8, 0) }; S.snap = true; res.far = draw('far'); }
} catch (e) { res.err = String(e.stack || e).slice(0, 400); }
res.errors = p.errors.slice(0, 5); res.sec = (Date.now() - T0) / 1000; console.log(name, preset, JSON.stringify(res)); process.exit(0);
