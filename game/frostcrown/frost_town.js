// The ice town (Frostcrown Peaks): "A stone town on a ledge ... the town was left under ice" (Eleven Altars' lore,
// 3-places.md). Eleven Altars has ruined houses (its Heartwood's kit, kits/ruins: the ruined town house and what is left
// of its roof, baked from his photos) and lays them out at its ruins by a plan (kits/ruins/index.js PLANS). Here, at the
// ice town (Eleven Altars' own site in its Frostcrown cut, full size), the houses stand as Eleven Altars' "walled town"
// plan stands them (eight houses either side of a street running across the slope, four with roofs), as the region kit
// does, through the land's own kinds (so they are drawn near and far by distance, like the rest). Its solid walls:
// Eleven Altars' ruinCollide (kits/ruins/index.js), copied (that file also brings the town wall's 0.7 MB model and the
// windows' strange light, which are left out here).
// Altars (Claude's calls, each can be overruled): no town wall (its model is 0.7 MB more, and a ledge town need not have
// one), no light in the windows (that light is the Heartwood's own: "the strange light in their windows"), and snow
// drifts kept off the street (frost_layout.js keepClear).
import { bakedGeometry, bakedMaterial } from 'ea/edges/bake/baked.js';
import RUINHOUSE from 'ea/kits/bake/ruinhouse.baked.js';
import RUINROOF from 'ea/kits/bake/ruinroof.baked.js';
import { WALLS, T } from 'ea/kits/ruins/layout.mjs';

// Eleven Altars' fen kit's bakedKind (kits/fen/index.js), copied (that file also brings the fen's reed and peat models)
function bakedKind(name, D, dist, o = {}) {
  return { name, lods: [{ build: () => bakedGeometry(D, 0) }, { build: () => bakedGeometry(D, 1) }], dist, material: () => bakedMaterial(D), sink: o.sink ?? 0, h: o.h ?? 2, solid: o.solid, cap: o.cap };
}
export function townKinds(Q) {
  const D = Q.treeD;
  return [
    bakedKind('ruinhouse', RUINHOUSE, [D[0] * 2.6, D[2] * 1.25], { h: 9, cap: [60, 400] }),
    bakedKind('ruinroof', RUINROOF, [D[0] * 2.6, D[2] * 1.0], { h: 9, cap: [60, 400] }),
  ];
}
// Eleven Altars' "walled town" plan (kits/ruins/index.js PLANS): [along the street, across it, turn, size, roof]
export const TOWN_PLAN = [[-24, -12, 0, 1, 1], [-10, -13, 0.05, 1.05, 0], [5, -12, -0.04, 0.95, 1], [20, -13, 0.03, 1, 0],
  [-22, 13, Math.PI, 1, 0], [-6, 14, Math.PI + 0.04, 1.1, 1], [12, 13, Math.PI - 0.05, 1, 0], [30, 6, -Math.PI / 2, 0.95, 1]];
export function townScatter(world, K, town) {
  const houses = [];
  // the street runs across the slope the site was cut from (Eleven Altars' rule: its direction from the map's own shape)
  const e = 30, gx = world.mapH(town.x + e, town.z) - world.mapH(town.x - e, town.z), gz = world.mapH(town.x, town.z + e) - world.mapH(town.x, town.z - e);
  const a0 = Math.atan2(-gx, gz) || 0, ca = Math.cos(a0), sa = Math.sin(a0);
  for (const [ox, oz, rot, s, roof] of TOWN_PLAN) {
    const x = town.x + ox * ca + oz * sa, z = town.z - ox * sa + oz * ca, r = rot + a0, y = world.h(x, z) - 0.05;
    K.ruinhouse.items.push([x, y, z, r, s]); if (roof) K.ruinroof.items.push([x, y, z, r, s]);
    houses.push({ x, y, z, rot: r, s });
  }
  world.ruins = { houses, walls: [], street: a0 };
  return houses;
}
// the houses' stone is solid (Eleven Altars' ruinCollide, copied without its town wall)
const BOXES = []; for (const W of WALLS) for (const [x0, x1, yb, yt] of W.sections) if (yt > 0.7) BOXES.push({ W, x0, x1, yt });
export function townCollide(world, p, r) {
  const R0 = world.ruins; if (!R0) return;
  for (const h of R0.houses) {
    const dx = p.x - h.x, dz = p.z - h.z; if (dx * dx + dz * dz > 100 * h.s * h.s) continue;
    if (p.y > h.y + 9 * h.s) continue;
    const c = Math.cos(h.rot), s = Math.sin(h.rot);
    let lx = (dx * c - dz * s) / h.s, lz = (dx * s + dz * c) / h.s;
    for (const B of BOXES) {
      if (p.y > h.y + B.yt * h.s + 0.3) continue;
      const W = B.W, wc = Math.cos(W.yaw), ws = Math.sin(W.yaw);
      const qx = lx - W.at[0], qz = lz - W.at[2], ax = qx * wc - qz * ws, az = qx * ws + qz * wc;
      const hx = (B.x1 - B.x0) / 2, mx = (B.x0 + B.x1) / 2, rr = r / h.s;
      const ex = hx + rr - Math.abs(ax - mx), ez = T + rr - Math.abs(az);
      if (ex <= 0 || ez <= 0) continue;
      let bx = ax, bz = az; if (ez < ex) bz += Math.sign(az || 1) * ez; else bx += Math.sign(ax - mx || 1) * ex;
      const nx = bx * wc + bz * ws + W.at[0], nz = -bx * ws + bz * wc + W.at[2];
      lx = nx; lz = nz;
    }
    p.x = h.x + (lx * c + lz * s) * h.s; p.z = h.z + (-lx * s + lz * c) * h.s;
  }
}
// step 4: where the Rime Orrery falls when it is cut loose (21 m across its rings): in the street, past the last houses at
// its uphill-left end (38 m along it from the town's middle), so it lies in the open snow and not over a house; the Hoarfrost
// Bell lies by it, toward the town (frost_growth.js spotOf townOrrery). A call.
export const FALL = { along: -38, bell: -26 };
export function fallSpot(world, town, along = FALL.along) {
  const a0 = world.ruins ? world.ruins.street : 0, ca = Math.cos(a0), sa = Math.sin(a0);
  return { x: town.x + along * ca, z: town.z - along * sa };
}

