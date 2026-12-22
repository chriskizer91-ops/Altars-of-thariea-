// One step of a witch over the ground (Dec 22, 2026). A dash or a fast glide goes more than a metre in one picture on a slow phone, and a thin wall was
// passed without touching it (24 of 24 flights at the Stormwall's lighthouse, at 20 pictures a second). So a long step is taken in short ones, and
// she stops at the first wall. A step of ordinary length is what it was.
export function stepTo(w, x, z, solids) {
  const dx = x - w.pos.x, dz = z - w.pos.z, n = Math.ceil(Math.hypot(dx, dz) / 0.3);
  if (n > 1) for (let i = 1; i < n; i++) { w.pos.x += dx / n; w.pos.z += dz / n; if (solids.push(w.pos, 0.35, 1.6)) return; }
  if (n > 1) { w.pos.x += dx / n; w.pos.z += dz / n; } else { w.pos.x = x; w.pos.z = z; }
}
