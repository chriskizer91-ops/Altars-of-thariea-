// Ice and glass that light goes into (Dec 22, 2026): the baked pieces may carry a sixth picture, `thin` (how thin the ice or
// glass is behind each point; it goes into the mask's empty blue plane), and pieces with meta.crystal get the see-into material
// (edges/bake/ice_material.js) wherever they are used: the border wall and the frozen waterfall call bakedMaterial() themselves.
const F = 'src/edges/bake/baked.js';
export const PATCHES = [
  [F, "import { U, GLSL } from '../../world.js';\n", "import { U, GLSL } from '../../world.js';\nimport { crystalMaterial } from './ice_material.js';\n"],
  [F, "D.moss, D.det || D.ao].map(load)).then(([ic, ix, iy, io, im, id]) => {", "D.moss, D.det || D.ao, D.thin || D.ao].map(load)).then(([ic, ix, iy, io, im, id, iq]) => {"],
  [F, "M = px(ms, im), b = ms.g", "M = px(ms, im), Q = D.thin ? px(ms, iq) : null, b = ms.g"],
  [F, "B[i + 2] = 0; B[i + 3] = 255; }\n    ms.g", "B[i + 2] = Q ? Q[i] : 0; B[i + 3] = 255; }\n    ms.g"],
  [F, "export function bakedMaterial(D, o = {}) {\n", "export function bakedMaterial(D, o = {}) {\n  if (D.meta.crystal && !o.clay && !o.view && !o.plain) return crystalMaterial(D, o);\n"],
];
