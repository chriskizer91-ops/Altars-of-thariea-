// Cut-out leaves on baked pieces (waterwood): a baked piece whose data carries `cut` (a grey picture: 0 = nothing there) may have leaves, grass and
// hanging moss on cards beside its solid parts, all on the one picture. Pieces without `cut` are drawn exactly as before.
const F = 'src/edges/bake/baked.js';
export const PATCHES = [
  [F, 'T.ready = Promise.all([D.col, D.nx, D.ny, D.ao, D.moss, D.det || D.ao].map(load)).then(([ic, ix, iy, io, im, id]) => {', 'T.ready = Promise.all([D.col, D.nx, D.ny, D.ao, D.moss, D.det || D.ao, D.cut || D.ao].map(load)).then(([ic, ix, iy, io, im, id, iu]) => {'],
  [F, 'M = px(ms, im), b = ms.g', 'M = px(ms, im), KU = D.cut ? px(ms, iu) : null, b = ms.g'],
  [F, 'B[i + 1] = M[i]; B[i + 2] = 0;', 'B[i + 1] = M[i]; B[i + 2] = KU ? KU[i] : 0;'],
  [F, 'defines: { ...(o.clay ? { CLAY: 1 } : {}),', 'side: D.cut ? THREE.DoubleSide : THREE.FrontSide, defines: { ...(D.cut ? { CUT: 1 } : {}), ...(o.clay ? { CLAY: 1 } : {}),'],
  [F, 'vec3 N=normalize(vN); if(!gl_FrontFacing) N=-N;\n', `
        #ifdef CUT
        if(texture2D(uMask,vUv).b<mix(0.45,0.2,smoothstep(8.,70.,distance(vW,uCam)))) discard; vec3 N=normalize(vN);      // (a leaf keeps its given light on both sides; the solid parts are closed)
        #else
        vec3 N=normalize(vN); if(!gl_FrontFacing) N=-N;
        #endif
`],
];
