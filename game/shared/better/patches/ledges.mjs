// The red sandstone ledges in the cliffs (Dec 22, 2026): blocks, caps and buttresses standing in the steep red faces, as Christopher's map has them.
// Only the two red lands carry them (their models would weigh on the other nine pages for nothing), so the land being built is read from the build's own
// name; what they are and where they stand is kits/ledges.js (assets/3d/kits). They go in after everything else has been placed, from numbers of
// their own, so nothing already standing moves; they are not solid.
const land = (/[\\/]tools[\\/]([\w-]+)[\\/]build\.mjs$/.exec(process.argv[1] || '') || [])[1];
export const PATCHES = land === 'frostcrown' ? [      // and Frostcrown's snow-capped boulders (kits/frostrocks.js)
  ['src/regions/region.js', "export class RegionWorld extends World {\n", "import { frostRocks } from 'better-kits/frostrocks.js';\nexport class RegionWorld extends World {\n"],
  ['src/regions/region.js', "    // cells + matrices + meshes (as in the valley)\n", "    frostRocks(this, K, clear);\n    // cells + matrices + meshes (as in the valley)\n"],
] : land !== 'stormwall' && land !== 'mesas' ? [] : [
  ['src/regions/region.js', "export class RegionWorld extends World {\n", "import { ledgeKinds, ledgeScatter, ledgeSettle } from 'better-kits/ledges.js';\nexport class RegionWorld extends World {\n"],
  ['src/regions/region.js', "    const K = this.kinds = {};\n", "    ledgeKinds(defs, Q, this);\n    const K = this.kinds = {};\n"],
  ['src/regions/region.js', "    // cells + matrices + meshes (as in the valley)\n", "    ledgeScatter(this, K, clear);\n    // cells + matrices + meshes (as in the valley)\n"],
  ['src/regions/region.js', "  updateKinds(cam, frustum) {\n", "  updateKinds(cam, frustum) {\n    if (this.ledgesLoose) ledgeSettle(this);\n"],
  // a place, a camp or a road that is cleared or cut takes the ledges on its ground away too
  ['src/chapter/land.js', "  for (const name of kinds) {\n", "  kinds = [...new Set([...kinds, ...Object.keys(W.kinds || {}).filter(k => k.startsWith('ledge_'))])];\n  for (const name of kinds) {\n"],
  ['src/chapter/land.js', "const r = s.r + (", "const r = s.r + (name.startsWith('ledge_') ? 6 : "],
  ['src/chapter/mirrormere/places/ground.js', "  if (!changed) return 0;\n", "  if (!changed) return 0;\n  W.ledgesLoose = true;\n"],
];
