// Frostcrown Peaks as a "place" for Eleven Altars' RegionWorld (game/src/regions/region.js, unchanged): Eleven Altars' own
// place for Frostcrown (game/src/regions/places/frostcrown.js: the snow's drifts and sastrugi, blue ice where it is steep,
// bare rock where the map has rock, frost-rimed heather where the wind has scoured the snow thin, its crevasse field, its
// kit of snow drifts, ice walls and crevasse pieces, and the whiteout at the wall), copied here so its numbers can be set
// for this land at ONE THIRD (Home Isle's size; frost_data.js). Everything Eleven Altars' file does is kept; the changes
// are marked "Altars:". What is real size stays real size (a drift is 2.4 m high, a crack is a few metres across and
// 14 m deep, a sastrugi ridge a third of a metre); what is measured across the land is a third (how far the crevasse
// field lies from the start, how far in from the wall, how big a stretch of the snowfield it covers).
//
// Coordinates: x east, z south, metres (as the land). The start and the places are chosen in frost_layout.js.
import { PLACES } from 'ea/edges/places.js';
import ICEBLOCK from 'ea/edges/bake/iceblock.baked.js';
import { SHAPES } from 'ea/edges/wallkit.js';
import { fbm, noise, smooth } from 'ea/noise.js';
import { FROSTCROWN as PHOTO } from 'ea/kits/tex/ground.js';
import { groundTexture, dryStops, grassLook } from 'ea/kits/dry/index.js';
import { frostKinds, frostScatter } from 'ea/kits/frost/index.js';
import { townKinds, townScatter, townCollide } from './frost_town.js';

const K = 1 / 3;
const HOAR = 0.9;
const P0 = PLACES.frostcrown;
// Altars: the wall's crevasses a third as deep (40 m there, 13.3 m here), as the land's heights are a third: the cracks
// at the wall are the land's own edge, not a thing standing on it
const WALLS = P0.walls.map(L => (L.shape === 'crevasse' ? { ...L, depth: L.depth * K } : { ...L }));
const CREV = WALLS.find(L => L.shape === 'crevasse');
const WA = 0.62, WC = Math.cos(WA), WS = Math.sin(WA);

// the crevasse field's numbers (Eleven Altars': 260 to 340 m from the start; 110 to 170 m in from the wall; a stretch
// of the snowfield picked by noise at 0.0024 a metre; kept 70 m off every ruin; 14 m deep). Altars: the distances
// across the land a third; the noise that picks the stretch three times as fine (so the stretch is a third as big); the
// ruins' margin a third (they stand full size, but the land between them is a third). The cracks themselves, their
// spacing and their depth, real size.
export const FIELD_RULE = { fromStart: [260 * K, 340 * K], fromWall: [110 * K, 170 * K], patch: 0.0024 / K, offRuins: 70 * K, depth: 14 };

function snowShape(x, z) {
  const u = x * WC + z * WS, v = -x * WS + z * WC;
  const drift = (fbm(u * 0.004, v * 0.012, 3)) * 2.4;
  const sv = v * 0.21 + 1.8 * noise(u * 0.02, v * 0.02), sf = sv - Math.floor(sv);
  const sas = (sf < 0.25 ? sf / 0.25 : 1 - (sf - 0.25) / 0.75) * 0.32 * smooth(0.35, 0.7, noise(u * 0.012 + 4, v * 0.03));
  return drift + sas;
}
function heatherAt(w, x, z) { return smooth(0.2, 0.45, smooth(0.55, 0.78, noise(x * 0.008 + 13, z * 0.008 - 5) * 0.6 + fbm(x * 0.03, z * 0.03, 2) * 0.5 + w.rock * 0.5)); }

// a ground picture only where there is a page (the node checks build the land without one)
const ground = () => (typeof document !== 'undefined' ? groundTexture(PHOTO.url) : null);

export function frostPlace(data, layout) {
  const R = FIELD_RULE;
  // Altars: the crevasse field is measured from the place's own start (Eleven Altars: the cut's start spot) and kept off
  // the places (frost_layout.js keep: the ruins, the well, the shore, the cave, the cairn, the landing)
  let FIELD = null;
  const crevAt = (x, z) => {
    if (!FIELD) return 0;
    const k = smooth(0.32, 0.5, noise(x * R.patch + 5.3, z * R.patch + 1.7)) * smooth(R.fromStart[0], R.fromStart[1], Math.hypot(x - FIELD.sx, z - FIELD.sz)) * smooth(R.fromWall[0], R.fromWall[1], FIELD.world.wallDist(x, z));
    if (k <= 0) return 0;
    for (const t of FIELD.world.sites) if (Math.hypot(x - t.x, z - t.z) < t.r + R.offRuins) return 0;
    const u = x * WC + z * WS, v = -x * WS + z * WC, r = Math.abs(noise(u * 0.004 + 3, v * 0.021) * 2 - 1 + 0.08 * noise(u * 0.05, v * 0.05));
    return k * (1 - smooth(0.035, 0.085, r));
  };
  const place = {
    ...P0,
    walls: WALLS,
    crevAt,
    crevWall: (world, x, z) => CREV ? Math.min(1, -SHAPES.crevasse(world.edgeD(x, z), x, z, CREV) / CREV.depth * 1.4) : 0,
    farland: null,                // Altars: the far land is frost_world.js's own (at one third, as Mirrormere's)
    dry: true,
    pieces: { iceblock: { tall: 9.5, solid: 3.5, wide: 10, baked: ICEBLOCK } },
    ground(world, x, z, h, L, sd, w, slope) {
      const snow = Math.min(1, w.snow + w.rock * 0.35), steep = smooth(0.45, 1.0, slope || 0);
      const soft = snow * (1 - steep);
      h = h * (1 - soft * 0.8) + (world.mapH(x, z) + snowShape(x, z)) * soft * 0.8;
      if (CREV) h += SHAPES.crevasse(world.edgeD(x, z), x, z, CREV);
      if (!FIELD) { const s = layout && layout.fieldFrom ? layout.fieldFrom : (world.D.spawn || { x: 0, z: 0 }); FIELD = { world, sx: s.x, sz: s.z }; }
      h -= R.depth * crevAt(x, z);
      // Altars: the places' own ground (frost_layout.js shape: the frozen tarn's flat ice, the summit's cairn top), last
      if (layout && layout.shapeGround) h = layout.shapeGround(world, x, z, h);
      return h;
    },
    grassKind(w, x, z, h, slope) {
      const hth = heatherAt(w, x, z);
      return (HOAR * smooth(0.3, 0.6, noise(x * 0.05 + 2, z * 0.05) * 0.5 + 0.5) * Math.min(1, w.snow + w.rock * 0.7) * (1 - smooth(0.45, 0.75, slope))) * (1 - hth) + (0.9 + 0.1 * hth) * (1 - smooth(0.6, 0.95, slope)) * hth;
    },
    paint(world, x, z, h, slope, sd, w, BM, BM2, o) {
      const steep = smooth(0.55, 1.1, slope), crev = Math.min(1, (CREV ? -SHAPES.crevasse(world.edgeD(x, z), x, z, CREV) / 3 : 0) + crevAt(x, z) * 2);
      const rock = Math.max(w.rock * 0.85 * smooth(0.25, 0.6, slope + 0.2 * noise(x * 0.02, z * 0.02)), steep * 0.9);
      BM[o + 1] = heatherAt(w, x, z) * 255; BM[o + 2] = 0; BM[o + 3] = rock * 255;
      BM[o] = BM[o] * (1 - crev);
      BM2[o + 3] = Math.min(1, w.snow + w.rock * 0.4) * (1 - steep * 0.5) * 255;
      BM2[o] = 0; BM2[o + 1] = crev * 255;
      if (layout && layout.paint) layout.paint(world, x, z, BM, BM2, o);      // Altars: the frozen tarn's ice
    },
    terrain: {
      uniforms: { uGround: { value: ground() } },
      decl: 'uniform sampler2D uGround;',
      glsl: `{ vec3 p1=texture2D(uGround,vW.xz/7.3).rgb, p2=texture2D(uGround,vW.xz/37.+0.31).rgb; float pf=1.-fd*0.75;
      float sn=b2.a, rk=b.a, cv=b2.g, sh=(p1.r-0.5)*0.55*pf+(p2.r-0.5)*0.6;
      vec3 snowc=mix(vec3(0.26,0.29,0.37),vec3(0.36,0.39,0.47),n2)*(1.+sh*0.4);
      snowc=mix(snowc,vec3(0.16,0.22,0.36),(1.-smoothstep(0.55,0.95,n.y))*0.55);
      vec3 icec=mix(vec3(0.05,0.13,0.24),vec3(0.13,0.26,0.4),p1.g)*(0.8+0.4*n3);
      vec3 rockc=mix(vec3(0.055,0.055,0.07),vec3(0.15,0.145,0.17),p1.b*0.8+n3*0.3)*(0.85+0.3*p2.b);
      vec3 s=mix(snowc,icec,smoothstep(0.62,0.38,n.y)*0.8);
      c=mix(s,rockc,rk*(1.-sn*0.35));
      c=mix(c,rockc*0.6+vec3(0.,0.012,0.03),clamp(rk-sn,0.,1.)*0.3);
      c=mix(c,vec3(0.01,0.05,0.13),cv*0.85);
      c=mix(c,mix(vec3(0.07,0.15,0.25),vec3(0.16,0.27,0.38),p2.g),b2.b*0.9); }`,      // Altars: the frozen tarn (the still-water channel, b2.b)
      lit: `{ float sn=b2.a*(1.-b.a); vec2 q=floor(vW.xz*5.), f=fract(vW.xz*5.)-0.5-0.3*(vec2(hash12(q+3.),hash12(q+7.))-0.5);
      float g=step(0.975,hash12(q))*smoothstep(0.09,0.0,length(f))*(1.-smoothstep(4.,22.,distance(vW,uCam)));
      float sp=pow(max(dot(reflect(-uMoonDir,n),v),0.),3.);
      col+=vec3(0.75,0.82,1.)*g*(0.4+sp)*1.6*sn+vec3(0.22,0.25,0.35)*pow(max(dot(reflect(-uMoonDir,n),v),0.),12.)*sn*0.35;
      col+=vec3(0.25,0.32,0.45)*pow(max(dot(reflect(-uMoonDir,n),v),0.),40.)*b2.b*0.8; }`,
    },
    grassLook: world => grassLook(world, { root: [0.16, 0.16, 0.21], tipA: [[0.4, 0.44, 0.56], [0.56, 0.6, 0.72]], tipB: [[0.13, 0.08, 0.11], [0.22, 0.15, 0.19]], height: 0.22, width: 0.62,
      hg: 'mix(0.16,0.75,b.g)', mix: 'b.g*(0.6+0.4*step(0.3,r2))' }),
    grassK: () => 1,
    treeK: 0, tree: () => false,
    valleyK: { fern: 0, shroom: 0, bush: 0, crystal: 0, rock: 0 },
    kinds: Q => [...frostKinds(Q), ...townKinds(Q)],      // Altars: and the ice town's houses (frost_town.js)
    scatter: (world, Kd, Rn, f) => {
      frostScatter(world, Kd, Rn, f);
      if (layout && layout.P && layout.P.town) townScatter(world, Kd, layout.P.town);      // Altars: the ice town's houses
      // Altars: nothing of the kit stands on a place (frost_layout.js keep), nor on the way up from the landing
      if (layout && layout.keepClear) for (const k of ['snowdrift', 'icewall', 'crevasse']) if (Kd[k]) Kd[k].items = Kd[k].items.filter(it => !layout.keepClear(it[0], it[2], k));
      if (layout && layout.cave) world.caveWalls = layout.cave(world, Kd);      // Altars: the hermit's cave (frost_layout.js caveWalls)
    },
    scatterLabel: 'the drifts and the ice',
    collide: (world, p, r) => townCollide(world, p, r),      // Altars: the ice town's walls are solid
    // Altars: the start is where Noi's ship sets down, below the snow line (frost_layout.js)
    spawn: world => layout.start(world),
    benchStops: world => dryStops(world, { spawn: 'Start, below the snow line', middle: 'The deep snowfield', shore: 'Across the snow, looking back', crest: 'High on the peaks, looking in', air: 'In the air over the peaks' }),
    // the whiteout (Eleven Altars': from edgeD 0.88 to 1, the haze six times as thick and pale blue-grey); frost_edge.js
    storm: { from: 0.88, to: 1.0, thick: 5, col: [0.5, 0.54, 0.64], mix: 0.85 },
    pushNote: 'The whiteout drives you back.',
    where(world, p) {
      const e = world.edgeD(p.x, p.z);
      if (e > 0.9) return 'In the whiteout';
      const at = layout && layout.where ? layout.where(p) : null; if (at) return at;
      return world.b(p.x, p.z, 3) > 0.5 ? 'On the rock' : world.slopeAt(p.x, p.z) > 0.6 ? 'On the ice' : 'On the snowfield';
    },
  };
  return place;
}
