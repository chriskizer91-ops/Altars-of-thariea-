// how far each creature's lowest point sits from the ground, old and new: node ground.mjs <new dir or -> key...
import { install, makeGL } from './headless.mjs'; import { bundle } from './bundle.mjs'; import path from 'path'; import fs from 'fs';
install(); const [ov, ...keys] = process.argv.slice(2), tmp = `/tmp/ground-${process.pid}.mjs`;
await bundle(`export * from './index.js'; export * as THREE from 'three';`, tmp, ov !== '-' && path.resolve(ov));
const { make, THREE, byKey } = await import(tmp); fs.unlinkSync(tmp); const v = new THREE.Vector3();
for (const k of keys) { try { const c = await make(k); c.setLook(false);
  const low = () => { let m = 1e9, low = 0, n = 0, H = -1e9; c.root.updateMatrixWorld(true); const ys = []; c.root.traverse(o => { if (o.isSkinnedMesh && o.visible) { const p = o.geometry.attributes.position; for (let i = 0; i < p.count; i += 2) { v.fromBufferAttribute(p, i); o.applyBoneTransform(i, v); v.applyMatrix4(o.matrixWorld); ys.push(v.y); } } }); ys.sort((a, b) => a - b); return [ys[0], ys[Math.floor(ys.length * 0.02)], ys[Math.floor(ys.length * 0.5)], ys[ys.length - 1]]; };
  const out = {}; for (const m of ['idle', 'walk']) { c.play('idle'); for (let i = 0; i < 20; i++) c.update(0.05); c.play(m); const L = []; for (let i = 0; i < 10; i++) { c.update(0.08); L.push(low()); } out[m] = [0, 1, 2, 3].map(j => +(L.reduce((a, b) => a + b[j], 0) / L.length).toFixed(3)); }
  console.log(k.padEnd(14), 'idle', out.idle.join(' '), ' walk', out.walk.join(' ')); } catch (e) { console.log(k, 'ERR', e.message.slice(0, 80)); } }
process.exit(0);
