// pictures of a land's great altar in the real page: node altar.mjs <page.html> <preset> <outprefix> [w h] ; views: far, near, menu (the game's own view), dark
import { openPage } from './page.mjs';
const [file, preset = 'laptop', out, w = 960, h = 640, only = ''] = process.argv.slice(2);
const p = await openPage(file, { query: '?test&preset=' + preset, w: +w, h: +h, touch: preset === 'phone' }); const load = await p.ready(280); const res = { load };
if (globalThis.__ready) { const M = __M(), g = M.growth, G = g.great, solidsAt = (x, z) => (M.solids.floor ? M.solids.floor(x, G.y + 3, z, 0.5, 6) : null);
  const loc = (x, y, z) => { const c = Math.cos(G.rot), s = Math.sin(G.rot); return [G.x + x * c + z * s, G.y + y, G.z - x * s + z * c]; };
  const [px, , pz] = loc(-1.6, 0, 9); M.park ? M.park(px, pz, Math.atan2(G.x - px, G.z - pz), 0.2) : 0; { const [ax, , az] = loc(1.8, 0, 9.5); M.ally.pos.set(ax, M.world.h(ax, az), az); }
  const lit = v => { G.lit.value = v; }; try { g.standGreat(G.holders.length); } catch (e) { res.stand = String(e); } try { g.showSet(G); } catch (e) { res.show = String(e); }
  const views = { far: [loc(9, 5.5, 17), loc(0, 2.2, 0)], near: [loc(3.4, 3.1, 8.6), loc(0.3, 1.5, 0)], back: [loc(-10, 6, -12), loc(0, 2, 0)] };
  const go = (name, cam, v = 1) => { if (only && !only.split(',').includes(name)) return; M.S.freeCam = cam ? { pos: cam[0], look: cam[1] } : null; M.S.snap = true; for (let i = 0; i < 4; i++) { lit(v); M.frame(1 / 60); } const t = Date.now(); lit(v); M.frame(1 / 60); res[name] = [p.shot(out + '-' + name + '.jpg'), M.renderer.info.render.triangles, M.renderer.info.render.calls, Date.now() - t]; };
  go('far', views.far); go('near', views.near); go('back', views.back); go('dark', views.near, 0);
  { const v = G.view(); go('menu', [v.pos, v.look]); } G.holdersLit = 1;
  res.model = [G.model.tris, (M.marks && M.marks.great || {}).lodTris]; res.holders = G.holders.length; }
res.errors = p.errors.slice(0, 6); console.log(file.split('/').pop(), JSON.stringify(res)); process.exit(0);
