// The Stormwall, step 4 (Dec 14, 2026, wave 2): where the coast's animals live, from the places storm_layout.js finds
// (no page needed: tests/stormwall/beast_sites.mjs calls it with the land alone). Every number: storm_beasts.json groups.
//   - gulls in flocks round the lighthouse, the two coves' hamlets, the wreck and the causeway's landward end
//   - puffins on the puffin ledge; a sea eagle on the sea stack and one over the south cove's west cliffs (the cave)
//   - seals on the rocks by the wreck and on the north cove's shore; shore crabs on the hamlets' shingle
//   - cliff goats on the cliff road and near Horncliff's ledge; Horncliff on his ledge (storm_layout.js P.horncliff)
// Each spot is moved, if it must be, to the nearest ground its kind may stand on (Eleven Altars' Beasts.ok: 70 m inside
// the wind; land dry, shore at most 1.1 m under the water; birds anywhere).
import B from './storm_beasts.json';

export const KINDS = Object.fromEntries(Object.entries(B.kinds).filter(([k]) => !k.startsWith('_')));
const rng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

export function okFor(W, sp, x, z) {
  const k = KINDS[sp]; if (!k || W.wallDist(x, z) < 72) return false;
  const h = W.h(x, z), wl = W.wlAt(x, z);
  if (k.ground === 'land') return h > wl + 0.2;
  if (k.ground === 'shore') return h > wl - 0.9;
  return true;
}
// the nearest spot this kind may stand on, rings of 1.5 m out to 30 m (null if none)
function settle(W, sp, x, z) {
  if (okFor(W, sp, x, z)) return { x, z };
  for (let r = 1.5; r <= 30; r += 1.5) for (let a = 0; a < 6.28; a += 0.4) { const px = x + Math.sin(a) * r, pz = z + Math.cos(a) * r; if (okFor(W, sp, px, pz)) return { x: px, z: pz }; }
  return null;
}
// the named spots the groups use
function spotsOf(P) {
  const road = P.road && P.road.pts, at = t => road ? road[Math.round(t * (road.length - 1))] : null;
  const H = Object.fromEntries((P.hamlets || []).map(h => [h.key, h]));
  const hc = P.horncliff;
  return {
    lighthouse: P.lighthouse, wreck: P.wreck, great: P.great, cave: P.cave, ledge: P.ledge,
    hamletSouth: H.hamletSouth, hamletNorth: H.hamletNorth, causewayLand: P.causeway && P.causeway.a,
    road1: at(0.3), road2: at(0.7), horncliffNear: hc ? { x: hc.x + 22, z: hc.z + 18 } : null,
  };
}
export function sitesOf(W, P, phone) {
  const r = rng(1307), N = spotsOf(P), all = [];
  for (const [sp, g] of Object.entries(B.groups)) {
    if (sp.startsWith('_')) continue;
    g.at.forEach((name, gi) => {
      const s = N[name]; if (!s) return;
      const n = phone ? g.eachPhone : g.each, cursed = gi % 3 !== 2;
      for (let i = 0; i < n; i++) {
        const a = r() * 6.28, d = g.off * (0.6 + r() * 0.8);
        const p = settle(W, sp, s.x + Math.sin(a) * d, s.z + Math.cos(a) * d); if (!p) continue;
        all.push({ sp, x: p.x, z: p.z, cursed, home: { x: s.x, z: s.z }, where: name });
      }
    });
  }
  let horncliff = null;
  if (P.horncliff) { const p = settle(W, 'horncliff', P.horncliff.x, P.horncliff.z); if (p) { horncliff = { x: p.x, z: p.z }; all.push({ sp: 'horncliff', x: p.x, z: p.z, cursed: true, home: null, where: 'his ledge' }); } }
  return { all, horncliff };
}
