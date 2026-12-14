// Frostcrown's own changes to copies of Eleven Altars' files while bundling (build.mjs and node_bundle.mjs), each found
// exactly once or the build stops. The shared files are not changed.
// The far land's reach (edges/farland.js makeMesh), from the options it is given (Mirrormere's change, the same here:
// at one third the sheet reaches 22 km / 3)
export const FARLAND_PATCHES = [['const [A, NR] = q, RMAX = 22000;', 'const [A, NR] = q, RMAX = o.rmax || 22000;      // Altars (Frostcrown, as Mirrormere): the reach may be given (one third: 22 km / 3)']];
