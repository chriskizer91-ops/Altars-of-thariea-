// The Red Mesas' border wall (edges/wallkit.js rockface, kind 'red') is now made as red sandstone itself: its own colours are kept, not turned red by the shader.
export const PATCHES = [['src/edges/bake/baked.js', 'uKind: { value: KINDS[o.kind] || 0 }', 'uKind: { value: D.meta.ownColour ? 0 : KINDS[o.kind] || 0 }']];
