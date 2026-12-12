// Mirrormere's land: Eleven Altars' RegionWorld (game/src/regions/region.js, used unchanged) on Eleven Altars' own cut of
// the crater and lake (regions/mirrormere.js) at one third (mere_data.js, made by tools/mirrormere/cut_mirrormere.py), and
// what Eleven Altars' own Mirrormere chapter does to that land when it loads (chapter/mirrormere/index.js), at one third:
//   1. it finds its places from the land (sites.js: the middle of the lake, the landing on the shore, ...); here only
//      the landing (the start) and the drowned island are used, the rest wait for step 2
//   2. it raises the drowned island in the middle of the lake (island.js raiseIsland: a rocky shelf a hand's depth under
//      the water, knee-deep to wade on). Its dais, centre stone and broken pillars are the great altar's: not yet
//   3. past the crater's ridge, its far land: the map round Mirrormere (chapter/mirrormere/farland_data.js, Eleven
//      Altars' edges/farland.js), with the region's own ground sunk under it past the seam (chapter/edges.js adaptRegion)
// The changes for one third are marked "Altars:". Coordinates: x east, z south, metres (Eleven Altars' own: z north).
import * as THREE from 'three';
import { RegionWorld } from 'ea/regions/region.js';
import { WL, U } from 'ea/world.js';
import { FarLand } from 'ea/edges/farland.js';
import { makeRegion } from 'ea/edges/region.js';
import { FARLAND } from 'ea/chapter/mirrormere/farland_data.js';
import { findSites } from 'ea/chapter/mirrormere/sites.js';
import { raiseIsland } from 'ea/chapter/mirrormere/island.js';
import { clearProps } from 'ea/chapter/land.js';
import { MOODS } from '../shared/ea_patches.mjs';      // Altars (Mirrormere, look pass 2): the dusk sky's colours, for the Mirror (read only)

const sm = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };

// Altars (Mirrormere, look pass 2): the Mirror's numbers (see lookWater). t0: the first step (m); grow: each step this much
// longer; n: at most this many steps (3 m * 1.42^16 reaches about 800 m, across the crater; the Phone's 1.75^10 about the
// same in fewer, coarser steps); calm: how much of the ripples' tilt the mirror keeps near and far (1 = all of it)
const MIRROR = { laptop: { t0: 3, grow: 1.42, n: 16, refine: 2, calm: [0.07, 0.025] }, ultra: { t0: 3, grow: 1.42, n: 16, refine: 2, calm: [0.07, 0.025] }, phone: { t0: 3, grow: 1.75, n: 10, refine: 2, calm: [0.07, 0.025] } };
const MIRROR_CANOPY = 9;      // how far the pines stand above the ground, for the line of the far shore in the water
const SKYTOP = MOODS.coven.skyTop.map(v => v.toFixed(4)).join(',');
const f = (v) => Number(v).toFixed(4);
function mirrorGLSL(deep, M) {
  return `/* Altars (Mirrormere, look pass 2): the Mirror (mere_world.js lookWater) */
        float mrK=mix(${f(M.calm[0])},${f(M.calm[1])},smoothstep(15.,180.,distance(vW,uCam)));
        vec3 mrN=normalize(vec3(n.x*mrK,1.,n.z*mrK)); vec3 mrD=reflect(-v,mrN); mrD.y=max(mrD.y,0.002);
        vec3 mrC=mix(uFogColor*1.05,mix(vec3(${SKYTOP}),vec3(0.012,0.008,0.035),uMood),smoothstep(-0.05,mix(0.85,0.55,uMood),mrD.y));
        mrC+=pow(max(dot(mrD,uMoonDir),0.),8.)*vec3(0.05,0.04,0.1);
        float mrT0=0., mrD0=max(d,0.), mrD1=0., mrT=${f(M.t0)}, mrTH=-1.;
        for(int i=0;i<${M.n};i++){ vec3 q=vW+mrD*mrT; if(q.y>uMirTop) break;
          float g=texture2D(uH,hmUV(q.xz)).r; g+=${f(MIRROR_CANOPY)}*smoothstep(vW.y+2.,vW.y+9.,g);
          float dd=q.y-g; if(dd<0.){ mrTH=mrT; mrD1=dd; break; }
          mrT0=mrT; mrD0=dd; mrT*=${f(M.grow)}; }
        if(mrTH>0.){ for(int k=0;k<${M.refine};k++){ float tm=0.5*(mrT0+mrTH); vec3 q=vW+mrD*tm;      /* the meeting point, closer: halved, then the last bit in a line */
            float g=texture2D(uH,hmUV(q.xz)).r; g+=${f(MIRROR_CANOPY)}*smoothstep(vW.y+2.,vW.y+9.,g); float dm=q.y-g;
            if(dm<0.){ mrTH=tm; mrD1=dm; } else { mrT0=tm; mrD0=dm; } }
          mrTH=mrT0+(mrTH-mrT0)*mrD0/(mrD0-mrD1); }
        /* the arch: a flat shape standing on the dais (its pillars and the round of the arch), seen in the water */
        float mrA=-1.; if(uMirArchS.x>0.){ vec2 an=vec2(sin(uMirArch.z),cos(uMirArch.z)); float dn=dot(mrD.xz,an);
          if(abs(dn)>1e-4){ float ta=dot(uMirArch.xy-vW.xz,an)/dn; if(ta>0.&&(mrTH<0.||ta<mrTH)){ vec3 q=vW+mrD*ta; float u=abs(dot(q.xz-uMirArch.xy,vec2(an.y,-an.x)));
            float yy=q.y-uMirArch.w, ro=uMirArchS.x, ri=uMirArchS.y, op=uMirArchS.z-uMirArch.w, tp=uMirArchS.w-uMirArch.w;
            bool outer=u<ro&&yy<tp-(tp-op)*(u*u)/(ro*ro), inner=u<ri&&yy<op*(1.-0.38*(u*u)/(ri*ri));
            if(yy>0.&&outer&&!inner) mrA=ta; } } }
        for(int i=0;i<4;i++){ vec4 P=uMirPost[i]; if(P.w<-100.) continue; vec2 rel=P.xy-vW.xz; float L=length(mrD.xz); float s=dot(rel,mrD.xz)/(L*L);
          if(s<=0.) continue; vec2 cl=vW.xz+mrD.xz*s; if(distance(cl,P.xy)<P.z&&vW.y+mrD.y*s<P.w&&(mrTH<0.||s<mrTH)&&(mrA<0.||s<mrA)) mrA=s; }
        if(mrTH>0.&&(mrA<0.||mrTH<mrA)){ vec2 hq=(vW+mrD*mrTH).xz; float h0=texture2D(uH,hmUV(hq)).r;
          vec3 ln=normalize(vec3(h0-texture2D(uH,hmUV(hq+vec2(3.,0.))).r,3.,h0-texture2D(uH,hmUV(hq+vec2(0.,3.))).r));
          float rk=smoothstep(0.8,0.55,ln.y)*(1.-0.6*smoothstep(vW.y+14.,vW.y+40.,h0));
          float mrNear=1.-smoothstep(45.,220.,mrTH+distance(vW,uCam));      /* near banks keep the ground's own lightness; far off, the forest en masse (as the land itself) */
          vec3 lc=mix(mix(vec3(0.020,0.029,0.033),vec3(0.075,0.085,0.09),mrNear)*(0.7+0.6*vnoise(hq*0.3)),mix(vec3(0.075,0.072,0.082),vec3(0.13,0.125,0.14),mrNear)*(0.75+0.5*vnoise(hq*0.07)),rk);
          lc*=hemi(ln)*2.2+MOON*max(dot(ln,uMoonDir),0.)*1.0;
          lc*=0.75+0.25*smoothstep(vW.y+0.2,vW.y+3.,h0);
          mrC=mix(lc,uFogColor,clamp(1.-exp(-pow(mrTH*uFogDensity,1.6)),0.,1.)); }
        else if(mrA>0.){ mrC=mix(vec3(0.045,0.06,0.052)*(hemi(vec3(0.,1.,0.))*2.2+MOON*0.5),uFogColor,clamp(1.-exp(-pow(mrA*uFogDensity,1.6)),0.,1.)); }
        float mrF=pow(1.-max(dot(mrN,v),0.),3.);
        vec3 col=mix(${deep}*0.8,mrC,0.42+0.55*mrF);`;
}
export const SEAM = 1.08;          // Eleven Altars' chapter's own seam for Mirrormere (index.js: RegionEdges seam 1.08)

export class MereWorld extends RegionWorld {
  // Altars: Eleven Altars' region kit turns a lake cell standing more than 4 m off the water level into wet fen ground
  // (a pond at another height has no water plane). At one third the map's heights are a third, so its test is made on
  // the full-size heights (4 m there is 1.33 m here), so the same ponds stay fen as in Eleven Altars' own Mirrormere.
  coarse() {
    super.coarse();
    const k = this.D.scale.k, n = this.cn, L = this.cW.lake; if (!L) return;
    for (let i = 0; i < n * n; i++) {
      if (!L[i] || this.cK[i] !== 2) continue;
      const hFull = (this.cH[i] - WL) / k + WL;
      if (Math.abs(this.cH[i] - WL) <= 4 && Math.abs(hFull - WL) > 4) { L[i] = 0; (this.cW.fen || (this.cW.fen = new Float32Array(n * n)))[i] = 1; }
    }
    this.groups = Object.keys(this.cW);
  }

  // Eleven Altars' chapter's own steps on its land, in its own order (index.js start): find the places, raise the island,
  // build the edge's far land. Then the landing is cleared of trees, as its chapter does.
  async chapterLand(progress, quality) {
    await progress('Finding the drowned island', 0.8);
    const S = this.sites2 = findSites(this, WL);
    this.island = S.island;
    this.islandBase = raiseIsland(this, U, S.island, WL);
    // the witches start where Noi's airship sets down (sites.js "landing"; Christopher, Dec 11: "Yes noi's ship"), looking
    // along the longest stretch of open water from there (toward the island a hill of the same point of land is in the
    // way). (Its "spawn", 9 m further inland, is for arriving on foot; at one third it stands on the bank's steep foot.)
    this.SPAWN = { x: S.landing.x, z: S.landing.z, yaw: this.openView(S.landing) };
    // the chapter's own clearing round the landing and the start (index.js), and its violet willows kept off the landing
    clearProps(this, [{ ...S.landing, r: 20 }, { ...S.spawn, r: 9 }]);
    clearProps(this, [{ ...S.landing, r: 62 }], ['willow']);
    // Altars (Mirrormere): the region kit's own sea sheet (the map's sea in the far south-west, outside the crater) is
    // left to the far land, which draws the same sea; the two together showed the frame's square edge
    if (this.sea) { this.scene.remove(this.sea); this.sea = null; }
    await progress('Raising the far land', 0.88);
    await this.farLand(quality);
    this.lookWater(quality);
    return S;
  }

  // Altars (Mirrormere, look pass, Dec 12): the first view. From the start the great altar's arch stands 155 m across
  // the water; a fir on the knoll's edge stood just left of it (on the Phone it filled the left third of the screen). The
  // trees (and Eleven Altars' pale crystal shards, one of which stood behind that fir) whose crowns reach into the middle of the start's view (about 17 degrees either side of the line to the arch,
  // within 60 m) are let go. Returns what went, for the report.
  clearStartView(s, I) {
    const yaw = Math.atan2(I.x - s.x, I.z - s.z), fx = Math.sin(yaw), fz = Math.cos(yaw), gone = [];
    for (const [name, k] of Object.entries(this.kinds || {})) {
      if (!/^c_|^willow$|^cap$|^crystal$|^pine$|^oak$|^birch$/.test(name)) continue;
      k.cells = k.cells.map(a => { const keep = []; for (const idx of a) {
        const dx = k.pos[idx * 4] - s.x, dz = k.pos[idx * 4 + 2] - s.z, al = dx * fx + dz * fz, sd = Math.abs(dx * fz - dz * fx);
        if (al > -2 && al < 60 && sd < 3 + al * 0.3 + 4.8 * k.pos[idx * 4 + 3]) gone.push([name, +(dx + s.x).toFixed(1), +(dz + s.z).toFixed(1), +Math.hypot(dx, dz).toFixed(1)]); else keep.push(idx); }
        return keep.length === a.length ? a : Int32Array.from(keep); });
    }
    this.dirtyKinds = true; this.startCleared = gone; return gone;
  }

  // Altars (Mirrormere, look pass, Dec 12): the moon's glint on the lake. The region kit's water (region.js) gives the
  // moon one sharp, very bright reflection off ripples a metre or two across; near the camera one ripple filled a big
  // part of the screen and went white (with the laptop's glow over it). Here the glint is made of many small sparkles
  // on a finer ripple, never brighter than the moon's own light, and it fades in over the nearest 2 to 20 m, so it
  // reads as a soft glitter path toward the moon. Cost: three more small noise sums on each water pixel (no texture reads).
  //
  // Altars (Mirrormere, look pass 2, Dec 12): the Mirror. Eleven Altars: the lake was "so still it was called the Mirror".
  // The region kit's water mixes a deep colour with the haze's colour (as if the whole sky were mirrored), so the lake
  // read as a flat pale lilac sheet. Here each dot of water follows its mirrored line of sight a few steps across the
  // land's own height picture (uH, already on the page; nothing is drawn a second time): where the line meets the land it
  // shows that slope (dark forest, or grey rock where the ground rose steeply, lit a little where the face turns to the
  // moon, hazed by the distance), else the dusk sky's own colour for that direction. The ripples are calmed for it, so
  // the shore stands upside down in the water and shimmers a little; the soft glitter path above is kept. The great
  // altar's arch (and its pillars) give a simple dark reflection, worked out from their shapes, not drawn.
  // MIRROR (by setting): steps along the line (first step, how much longer each step is, how many). Laptop and 10M
  // View: the fuller one; the Phone: fewer, longer steps (costed in docs/mirrormere/look-2/REPORT.md).
  lookWater(quality) {
    const from = 'float sp=pow(max(dot(reflect(-v,n),uMoonDir),0.),180.); col+=sp*vec3(1.,0.95,1.2)*6.;';
    const to = `float dcw=distance(vW,uCam); vec2 gq=p*3.1+vec2(uTime*0.5,-uTime*0.37);
          vec3 ng=normalize(n+vec3(vnoise(gq)-0.5,0.,vnoise(gq.yx+5.3)-0.5)*0.3);
          float sp=pow(max(dot(reflect(-v,ng),uMoonDir),0.),110.);
          float tw=smoothstep(0.62,0.92,vnoise(p*6.3+vec2(uTime*1.3,-uTime*0.9)));
          col+=min(sp*(0.1+2.0*tw),0.7)*vec3(0.80,0.80,1.0)*smoothstep(2.,20.,dcw);   /* Altars (Mirrormere, look pass): a soft glitter path */`;
    const M = MIRROR[quality] || MIRROR.laptop;
    for (const w of [this.water]) {
      if (!w) continue; const m = w.material;
      if (m.fragmentShader.split(from).length !== 2) throw new Error('Mirrormere look: the water glint line was not found once');
      m.fragmentShader = m.fragmentShader.replace(from, to);
      if (M) {
        // the line that mixes the deep colour with the sky (levelWater's, or the plain sheet's), found exactly once
        const mix = /vec3 col=mix\((uDeep|deep),sky,[^;]*\);/g, found = m.fragmentShader.match(mix);
        if (!found || found.length !== 1) throw new Error('Mirrormere look: the water colour line was not found once');
        const deep = /uDeep/.test(found[0]) ? 'uDeep' : 'deep';
        m.fragmentShader = m.fragmentShader.replace(found[0], () => mirrorGLSL(deep, M)).replace('varying vec3 vW;', 'varying vec3 vW; uniform float uMirTop; uniform vec4 uMirPost[4]; uniform vec4 uMirArch; uniform vec4 uMirArchS;');
        m.uniforms.uMirTop = { value: this.mirrorTop() };
        m.uniforms.uMirPost = { value: [0, 1, 2, 3].map(() => new THREE.Vector4(0, 0, 0, -1e3)) };
        m.uniforms.uMirArch = { value: new THREE.Vector4(0, 0, 0, 0) }; m.uniforms.uMirArchS = { value: new THREE.Vector4(0, 0, 0, 0) };
        this.mirror = m.uniforms;
      }
      m.needsUpdate = true;
    }
  }
  // the highest the mirrored line can meet: the land's highest ground, and the pines on it
  mirrorTop() { let hi = -1e9; for (let i = 0; i < this.HM.length; i++) if (this.HM[i] > hi) hi = this.HM[i]; return hi + MIRROR_CANOPY; }
  // the great altar's arch, for its reflection: worked out once from its own stone model (mere_marks.js great): which way
  // it faces, how wide it is outside and inside its opening, where the opening's round begins and the arch's top. Its two
  // pillars stand in the same flat shape. (Up to 4 more posts, x, z, radius, top, may be given; none are used now.)
  mirrorArch(great) {
    if (!this.mirror || !great) return null;
    // (the stone model holds the dais as well: only stone more than 1.2 m above the dais' foot is the arch)
    const g = great.model.stone.geometry, P = g.attributes.position, grp = great.model.grp; let y0 = 1e9, y1 = -1e9, x1 = 0, zt = 0;
    for (let i = 0; i < P.count; i++) { y0 = Math.min(y0, P.getY(i)); y1 = Math.max(y1, P.getY(i)); }
    for (let i = 0; i < P.count; i++) if (P.getY(i) > y0 + 1.2) { x1 = Math.max(x1, Math.abs(P.getX(i))); zt = Math.max(zt, Math.abs(P.getZ(i))); }
    // the opening: the nearest stone to the middle line between 2 and 4 m up (above the centre stone)
    let ri = x1; for (let i = 0; i < P.count; i++) { const y = P.getY(i); if (y > y0 + 2 && y < y0 + 4) ri = Math.min(ri, Math.abs(P.getX(i))); }
    // where the opening's round ends at its top: the lowest stone near the middle line, above 4 m
    let spring = y1; for (let i = 0; i < P.count; i++) { if (Math.abs(P.getX(i)) < ri * 0.3 && P.getY(i) > y0 + 4) spring = Math.min(spring, P.getY(i)); }
    const s = grp.scale.x, base = grp.position.y, top = base + y1 * s, open = base + spring * s;
    const ro = x1 * s, rin = ri * s, rise = top - open;      // the opening's round reaches up to open; the outside's round to top
    this.mirror.uMirArch.value.set(grp.position.x, grp.position.z, grp.rotation.y, base);
    this.mirror.uMirArchS.value.set(ro, rin, open, top);
    return this.mirrorArchInfo = { x: +grp.position.x.toFixed(2), z: +grp.position.z.toFixed(2), yaw: +grp.rotation.y.toFixed(3), outer: +ro.toFixed(2), inner: +rin.toFixed(2), opening: +open.toFixed(2), top: +top.toFixed(2), base: +base.toFixed(2), rise: +rise.toFixed(2), thick: +(zt * 2).toFixed(2), modelFoot: +y0.toFixed(2) };
  }

  // Altars (Mirrormere): which way from a spot shows the most water before the land rises above eye height (72 directions)
  openView(p) {
    const eye = this.h(p.x, p.z) + 1.6; let best = 0, bestA = 0;
    for (let k = 0; k < 72; k++) {
      const a = k / 72 * 2 * Math.PI; let water = 0;
      for (let r = 4; r < 500; r += 4) { const x = p.x + Math.sin(a) * r, z = p.z + Math.cos(a) * r, h = this.h(x, z); if (h < this.wlAt(x, z)) water++; else if (h > eye + r * 0.02) break; }
      if (water > best) { best = water; bestA = a; }
    }
    return bestA;
  }

  // the far land past the crater's ridge: Eleven Altars' FarLand with Mirrormere's own map cut, at one third
  async farLand(quality) {
    const reg = this.edgeRegion = makeRegion({ id: 'mirrormere', name: this.name, border: this.D.border, center: [this.middle.x, this.middle.z], style: 'needles', foot: 0.98 });
    this.far = new MereFarLand({ scene: this.scene, region: reg, data: FARLAND, U, innerH: (x, z) => this.h(x, z), seam: SEAM, quality, k: this.D.scale.k, eaOff: this.D.scale.eaYOffset, sea: this.seaLevel, rmax: 22000 * this.D.scale.k });
    await this.far.build();
    this.adaptRegion();
    this.stats.world += this.far.tris;
  }
  // Eleven Altars' chapter/edges.js adaptRegion, unchanged but for its names: past the seam the region's own ground sinks
  // under the far land, and what grows there is let go
  adaptRegion() {
    const W = this, reg = this.edgeRegion, far = this.far, N = W.N, st = W.STEP, H0 = W.HALF, HM = W.HM;
    const hTex = U.uH.value, h16 = hTex && hTex.image.data instanceof Uint16Array ? hTex.image.data : null;
    let changed = 0;
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const x = -H0 + i * st, z = -H0 + j * st, d = reg.dist(x, z); if (d <= SEAM) continue;
      const k = sm(SEAM, SEAM + 0.012, d), ix = j * N + i;
      HM[ix] = HM[ix] * (1 - k) + (far.heightAt(x, z) - 2.5) * k; changed++;
      if (h16) h16[ix] = THREE.DataUtils.toHalfFloat(HM[ix]);
      W.BM[ix * 4] = 0; W.BM[ix * 4 + 2] = 0;
    }
    if (hTex) hTex.needsUpdate = true; if (U.uB.value) U.uB.value.needsUpdate = true;
    for (const c of W.chunks) {
      const xs = [-H0 + c.i0 * st, -H0 + c.i1 * st], zs = [-H0 + c.j0 * st, -H0 + c.j1 * st];
      if (!xs.some(x => zs.some(z => reg.dist(x, z) > SEAM - 0.05))) continue;
      for (let l = 0; l < 4; l++) W.dropLod(c, l);
      let lo = 1e9, hi = -1e9; for (let j = c.j0; j <= c.j1; j += 2) for (let i = c.i0; i <= c.i1; i += 2) { const h = HM[j * N + i]; lo = Math.min(lo, h); hi = Math.max(hi, h); }
      c.lo = lo - 3; c.hi = hi + 1; c.box.min.y = c.lo; c.box.max.y = c.hi;
      W.buildLod(c, 2); W.buildLod(c, 3);
    }
    if (W.td) { const T = W.TILE, n = W.TN; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) if (reg.dist(-H0 + (i + 0.5) * T, -H0 + (j + 0.5) * T) > SEAM - 0.01) { W.td[j * n + i] = 0; W.tf[j * n + i] = 0; } }
    let gone = 0;
    for (const kind of Object.values(W.kinds || {})) {
      kind.cells = kind.cells.map(a => { const keep = []; for (const idx of a) { if (reg.dist(kind.pos[idx * 4], kind.pos[idx * 4 + 2]) > SEAM - 0.004) gone++; else keep.push(idx); } return Int32Array.from(keep); });
    }
    this.adapted = { cells: changed, props: gone };
  }
}

// Eleven Altars' far land (edges/farland.js), with chapter/edges.js's lift, at one third. Altars: the map picture is read
// three times as far out (one third size) and the right way round (z south here), and its heights are a third, measured
// from the lake as the land's are. The sheet reaches 22 km / 3 (build.mjs lets farland.js take `rmax`).
class MereFarLand extends FarLand {
  dataUV(x, z) { const [AX, AY] = this.o.data.atlas, k = this.o.k; return [AX / 4 + x / k / 40, AY / 4 + z / k / 40]; }
  mapH(x, z) { return (super.mapH(x, z) + this.o.eaOff - WL) * this.o.k + WL; }
  ground(x, z) { return Math.max(this.o.sea, this.heightAt(x, z)); }
}
