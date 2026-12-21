// One broken point must never black out the whole picture (Dec 21, 2026: the black screen in Bogmire and the Heartwood on
// the Laptop setting). The cause was a find lying on the ground whose model has points with no direction (items3d.js, now
// mended): lit, such a point gives 'not a number', and the glow pass (bloom) smears that over everything. As a second
// guard, the glow pass now leaves out any point that is not a number, or is far too bright to be real.
export function safeBloom(bloom) {
  const m = bloom && bloom.materialHighPassFilter; if (!m || m.userData.safe) return bloom;
  const a = 'vec4 texel = texture2D( tDiffuse, vUv );', fs = m.fragmentShader;
  if (!fs.includes(a)) { console.warn('safeBloom: the glow pass has changed; its guard is not in'); return bloom; }
  m.fragmentShader = fs.replace(a, a + `
      if (any(isnan(texel)) || any(isinf(texel)) || !(dot(texel.rgb, vec3(1.0)) >= 0.0)) texel = vec4(0.0, 0.0, 0.0, 1.0);
      texel.rgb = min(texel.rgb, vec3(200.0));`);
  m.userData.safe = true; m.needsUpdate = true; return bloom;
}
