// Opens the older games' region builder to added kinds (kinds/added.js, which says what each call does): the desert's cacti, agaves and bunchgrass first.
import { fileURLToPath } from 'url';
const DOOR = JSON.stringify(fileURLToPath(new URL('../kinds/added.js', import.meta.url))), R = 'src/regions/region.js', L = 'src/chapter/land.js', B = 'src/chapter/beasts.js';
export const PATCHES = [
  [R, "import * as G from '../geo.js';\n", `import * as G from '../geo.js';\nimport { addKinds, sowKinds, seatAdded } from ${DOOR};\n`],
  [R, '    for (const d of defs) if (FARTREE[d.name])', '    addKinds(defs, Q, this);\n    for (const d of defs) if (FARTREE[d.name])'],
  [R, '    // cells + matrices + meshes (as in the valley)\n', '    sowKinds(this, K, clear);\n    // cells + matrices + meshes (as in the valley)\n'],
  [R, '  updateKinds(cam, frustum) {\n', '  updateKinds(cam, frustum) {\n    if (!this.addedSeated) seatAdded(this);\n'],
  [L, 'export function clearProps(W, spots,', `import { clearAdded } from ${DOOR};\nexport function clearProps(W, spots,`],
  [L, '  const CELL = W.CELL, CN = W.CN, H0 = W.HALF; let gone = 0;\n', '  const CELL = W.CELL, CN = W.CN, H0 = W.HALF; let gone = 0; clearAdded(W, spots);\n'],
  // a great beast's fighting ground, and room round every cursed animal's home
  [B, "import { COL } from '../magic.js';\n", `import { COL } from '../magic.js';\nimport { clearAdded } from ${DOOR};\n`],
  [B, "    const W = this.world, c = {\n", "    if (cursed) clearAdded(this.world, [{ x, z, r: S.great ? 16 : 2 }]);\n    const W = this.world, c = {\n"],
];
