// walks a land in the real page from its start to its great altar, by the keys a player has: node walk.mjs <page.html> <preset> <outprefix> [camps]
// The way is found on the land's own ground (3 m squares, no steeper than she can climb, wading but not through walls); then she walks it.
import { openPage } from './page.mjs';
const [file, preset = 'laptop', out = '/tmp/walk', all = ''] = process.argv.slice(2), phone = preset === 'phone';
const p = await openPage(file, { query: '?test&fresh&preset=' + preset, w: phone ? 412 : 720, h: phone ? 700 : 450, touch: phone }); await p.ready(240);
const M = __M(), W = M.world, S = M.S, g = M.growth, G = g.great, P = M.player, res = { land: file.split('/').pop().replace('.html', ''), preset }, T0 = Date.now(); const { hypot, atan2, max, min, round } = Math;
const step = n => { S.noDraw = true; for (let i = 0; i < n; i++) M.frame(1 / 30); S.noDraw = false; };
if (g.haveAll) g.haveAll(); try { if (g.quickRites) g.quickRites(); } catch (e) { } for (const w of ['io', 'kore']) { const L = g.st && g.st.witches && g.st.witches[w] && g.st.witches[w].learned; if (L && !L.includes('ivyhold') && res.land === 'stormwall') L.push('ivyhold'); }      // every spell known, so sheer rock can be climbed where a land asks it
const C = 3, H0 = W.HALF, N = Math.floor(2 * H0 / C), gy = new Float32Array(N * N), bad = new Uint8Array(N * N);
for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = -H0 + (i + 0.5) * C, z = -H0 + (j + 0.5) * C, k = j * N + i, h = W.h(x, z), w = W.wlAt(x, z); gy[k] = max(h, w - 1); bad[k] = W.wallDist(x, z) < 26 ? 9 : h < w - 1.2 ? 2 : 0; }
if (W.place && W.place.collide) for (let k = 0; k < N * N; k++) { if (bad[k] > 1) continue; const x = -H0 + (k % N + 0.5) * C, z = -H0 + (((k / N) | 0) + 0.5) * C, v = { x, y: gy[k], z }; try { W.place.collide(W, v, 0.9); } catch (e) { break; } if (hypot(v.x - x, v.z - z) > 0.4) bad[k] = 9; }
// (what stands solid on the way, towers and walls, is walked round: only looked at within 45 m of a place)
if (M.solids && M.solids.push && M.marks && M.marks.list) { const v = P.pos.clone(), L = M.marks.list.map(o => [o.x, o.z]).filter(o => Number.isFinite(o[0])); L.push([G.x, G.z]);
  for (let k = 0; k < N * N; k++) { if (bad[k] > 1) continue; const x = -H0 + (k % N + 0.5) * C, z = -H0 + (((k / N) | 0) + 0.5) * C; if (hypot(x - G.x, z - G.z) < 9 || !L.some(o => Math.abs(x - o[0]) < 45 && Math.abs(z - o[1]) < 45)) continue; v.set(x, gy[k] + 0.05, z); M.solids.push(v, 0.8, 1.6); if (hypot(v.x - x, v.z - z) > 0.3) bad[k] = 9; } }
const at = (x, z) => min(N - 1, max(0, Math.floor((z + H0) / C))) * N + min(N - 1, max(0, Math.floor((x + H0) / C)));
function way(a, b) { const D = new Float32Array(N * N).fill(1e9), from = new Int32Array(N * N).fill(-1), done = new Uint8Array(N * N), s = at(a.x, a.z), e = at(b.x, b.z), hp = [[0, s]]; D[s] = 0;
  const push = v => { hp.push(v); let i = hp.length - 1; while (i) { const q = (i - 1) >> 1; if (hp[q][0] <= hp[i][0]) break; [hp[q], hp[i]] = [hp[i], hp[q]]; i = q; } }, pop = () => { const t = hp[0], l = hp.pop(); if (hp.length) { hp[0] = l; let i = 0; for (;;) { let m = i; for (const c of [2 * i + 1, 2 * i + 2]) if (c < hp.length && hp[c][0] < hp[m][0]) m = c; if (m === i) break; [hp[m], hp[i]] = [hp[i], hp[m]]; i = m; } } return t; };
  while (hp.length) { const [, k] = pop(); if (done[k]) continue; done[k] = 1; if (k === e) break; const i = k % N, j = (k / N) | 0;
    for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { const a2 = i + di, b2 = j + dj; if (a2 < 1 || b2 < 1 || a2 >= N - 1 || b2 >= N - 1) continue; const q = b2 * N + a2; if (done[q] || bad[q] === 9) continue; const d = hypot(di, dj) * C, sl = (gy[q] - gy[k]) / d;
      const c = D[k] + d * (1 + (sl > 0 ? sl * sl * 6 : 0) + (sl > 1.35 ? 60 : 0) + (sl < -1.5 ? 6 : 0) + bad[q] * 1.5); if (c < D[q]) { D[q] = c; from[q] = k; push([c, q]); } } }
  if (from[e] < 0) return null; const o = []; for (let k = e; k >= 0; k = from[k]) o.push([-H0 + (k % N + 0.5) * C, -H0 + (((k / N) | 0) + 0.5) * C]); return o.reverse(); }
const drive = (to, name) => { const w = way(P.pos, to); if (!w) return { name, way: false }; let i = 0, t = 0, best = 1e9, stuck = 0, len = 0, jumps = 0, sides = 0; const a = P.pos.clone(), climbs = w.reduce((s, q, k) => k ? max(s, (gy[at(...q)] - gy[at(...w[k - 1])]) / hypot(q[0] - w[k - 1][0], q[1] - w[k - 1][1])) : 0, 0);
  const goal = to.r || 4; let lx = P.pos.x, lz = P.pos.z, ly = P.pos.y;
  while (t < 900) { while (i < w.length - 1 && hypot(w[i][0] - P.pos.x, w[i][1] - P.pos.z) < 5) i++; const q = i >= w.length - 1 ? [to.x, to.z] : w[i], d = hypot(to.x - P.pos.x, to.z - P.pos.z); if (d < goal) break;
    S.camYaw = atan2(q[0] - P.pos.x, q[1] - P.pos.z) + (sides ? (sides % 2 ? 1.1 : -1.1) : 0); M.input.keys = { KeyW: true, ShiftLeft: true }; step(3); t += 0.1; const m = hypot(P.pos.x - lx, P.pos.z - lz); len += m; const up = P.pos.y - ly; lx = P.pos.x; lz = P.pos.z; ly = P.pos.y;
    if (m < 0.12 && up < 0.05) { stuck++; if (stuck > 5) { M.input.keys = { KeyW: true, Space: true }; step(8); t += 0.3; jumps++; sides = 1 + (jumps % 4); stuck = 0; if (jumps > 60) break; } } else { stuck = 0; if (sides && m > 0.3 && Math.random() < 0.2) sides = 0; }
    if (g.lighting) break; }
  M.input.keys = {}; step(4); const d = hypot(to.x - P.pos.x, to.z - P.pos.z); return { name, ok: d < goal + 1, left: +d.toFixed(1), metres: round(len), secs: round(t), nudges: jumps, steepest: +climbs.toFixed(2), y: [+a.y.toFixed(1), +P.pos.y.toFixed(1)] }; };
try { res.start = [round(P.pos.x), round(P.pos.z)]; step(10); res.legs = [];
  if (all) for (const c of g.camps || (M.marks.camps && M.marks.camps.spots) || (g.sites || []).filter(s => s.kind === 'lesser')) res.legs.push(drive({ x: c.x, z: c.z, r: 4.5 }, c.id));
  if (all) { const sp = W.SPAWN; P.pos.set(sp.x, W.h(sp.x, sp.z), sp.z); step(5); }
  res.legs.push(drive({ x: G.x, z: G.z, r: 7.5 }, 'great altar')); S.freeCam = null; S.snap = true; S.camYaw = atan2(G.x - P.pos.x, G.z - P.pos.z); for (let i = 0; i < 4; i++) M.frame(1 / 30); p.shot(out + '-' + res.land + '-' + preset + '.jpg');
} catch (e) { res.err = String(e.stack || e).slice(0, 400); }
res.errors = p.errors.slice(0, 4); res.sec = round((Date.now() - T0) / 1000); console.log(JSON.stringify(res)); process.exit(0);
