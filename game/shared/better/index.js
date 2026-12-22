// Better plants, stones and other scattered things (Dec 22, 2026): each file in kinds/ exports KINDS = { <kind name>: (d, Q, world) => d' }.
// d is the region builder's own row (regions/region.js makeKinds: name, lods [{ build }], dist, solid, h, material, sink, cap); the answer
// is the row to use in its place (keep name, solid and h, so placement and walking round it stay the same). Nothing here places anything.
import ALL from 'better-all-kinds';
export function betterKinds(defs, Q, world) {
  for (const K of ALL) for (let i = 0; i < defs.length; i++) { const f = K[defs[i].name]; if (f) defs[i] = { ...defs[i], ...f(defs[i], Q, world) }; }
}
