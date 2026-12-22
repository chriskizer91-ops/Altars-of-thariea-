// (the deer's own copy of shoot.mjs, with free views: --views "az,el,dist,x,y,z;..." in the model's metres, --move name,time)
// pictures of a creature in the game's own material: node shoot.mjs <key> <out.jpg> [--new dir] [--set main|moves|close] [--w 640]
import { install, makeGL, grab, saveJpg, createCanvas } from '../headless.mjs'; import { bundle } from '../bundle.mjs'; import path from 'path'; import fs from 'fs';
install();
const A = process.argv.slice(2), opt = (k, d) => { const i = A.indexOf('--' + k); return i < 0 ? d : A[i + 1]; };
const [key, out] = A, W = +opt('w', 640), H = Math.round(W * 0.75), set = opt('set', 'main'), ov = opt('new', null);
const tmp = `/tmp/shoot-${process.pid}.mjs`;
await bundle(`export * from './index.js'; export * as THREE from 'three';`, tmp, ov && path.resolve(ov));
const { make, CLOCK, THREE, byKey } = await import(tmp); fs.unlinkSync(tmp);
const { gl, canvas } = makeGL(W, H);
const R = new THREE.WebGLRenderer({ canvas, context: gl, antialias: true }); R.setSize(W, H, false); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap; R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.05;
const c = await make(key), S = new THREE.Scene(); S.add(c.root);
c.root.traverse(o => { if (o.isMesh) { o.castShadow = true; } });
c.setLook(false); c.play('idle'); for (let i = 0; i < 20; i++) c.update(0.05);
c.root.updateMatrixWorld(true);
const box = new THREE.Box3(), v = new THREE.Vector3();
c.root.traverse(o => { if (o.isSkinnedMesh && o.visible) { const p = o.geometry.attributes.position; for (let i = 0; i < p.count; i += 3) { v.fromBufferAttribute(p, i); o.applyBoneTransform(i, v); v.applyMatrix4(o.matrixWorld); box.expandByPoint(v); } } else if (o.isMesh && o.visible) box.expandByObject(o); });
const sz = box.getSize(new THREE.Vector3()), ctr = box.getCenter(new THREE.Vector3()), rad = Math.max(sz.x, sz.y, sz.z) * 0.62;
const gnd = new THREE.Mesh(new THREE.CircleGeometry(rad * 14, 48), new THREE.MeshStandardMaterial({ color: '#6b7a4a', roughness: 1 })); gnd.rotation.x = -Math.PI / 2; gnd.position.y = Math.min(0, box.min.y) ; gnd.receiveShadow = true; S.add(gnd);
const hemi = new THREE.HemisphereLight('#cfdcff', '#6d6a4c', 1.5), sun = new THREE.DirectionalLight('#fff0d8', 3.0), rim = new THREE.DirectionalLight('#9fb4ff', 0.9);
sun.position.set(ctr.x + rad * 2.2, ctr.y + rad * 4, ctr.z + rad * 2.6); sun.target.position.copy(ctr); rim.position.set(-rad * 3, rad * 2, -rad * 3); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0005; sun.shadow.normalBias = rad * 0.01;
Object.assign(sun.shadow.camera, { left: -rad * 1.8, right: rad * 1.8, top: rad * 1.8, bottom: -rad * 1.8, near: 0.01, far: rad * 12 }); S.add(hemi, sun, sun.target, rim);
const cam = new THREE.PerspectiveCamera(28, W / H, rad * 0.01, rad * 60);
const day = () => { S.background = new THREE.Color('#b9c8d2'); hemi.intensity = 1.5; sun.intensity = 3; sun.color.set('#fff0d8'); }, night = () => { S.background = new THREE.Color('#171226'); hemi.intensity = 0.9; sun.intensity = 0.9; sun.color.set('#b7c4ff'); };
// az: 0 = nose on, 90 = side on (nose to the left)
const shot = (az, el, dist = 1, tgt = null) => { const a = az * Math.PI / 180, e = el * Math.PI / 180, d = rad / Math.tan(14 * Math.PI / 180) * 1.02 * dist, t = tgt || ctr; cam.position.set(t.x + Math.sin(a) * Math.cos(e) * d, t.y + Math.sin(e) * d, t.z + Math.cos(a) * Math.cos(e) * d); if (cam.position.y < 0.02 * rad) cam.position.y = 0.02 * rad; cam.lookAt(t); CLOCK.value = 1.3; R.render(S, cam); return grab(gl, W, H); };
const hb = () => { let b = null; c.root.traverse(o => { if (o.isBone && /^head$|^skull$/.test(o.name) && !b) b = o; }); return b ? b.getWorldPosition(new THREE.Vector3()) : ctr; };
const step = (m, t) => { c.play(m); const n = Math.max(1, Math.round(t / 0.04)); for (let i = 0; i < n; i++) c.update(0.04); };
let cells = [], cols = 3;
if (set === 'main') { day(); cells = [['side', shot(90, 6)], ['three-quarter', shot(38, 12)], ['front', shot(4, 6)], ['back three-quarter', shot(145, 18)], ['head', shot(50, 8, 0.36, hb())]]; c.setLook(true); c.update(0.01); night(); cells.push(['cursed', shot(38, 12)]); }
if (set === 'pair') { day(); cells = [['side', shot(90, 6)], ['three-quarter', shot(38, 12)], ['head', shot(50, 8, 0.36, hb())]]; }
if (set === 'moves') { cols = 4; day(); const mv = (byKey[key].moves || ['idle', 'walk', 'run', 'attack', 'flinch', 'calmed', 'thanks', 'wild']).map(m => Array.isArray(m) ? m[0] : m.move || m.key || m); for (const m of mv) { step('idle', 0.6); const cur = m === 'calmed' || m === 'cutloose'; step(m, 0.55); cells.push([m + ' a', shot(70, 8, 1.35)]); step(m === 'x' ? m : m, 0.0001); for (let i = 0; i < 9; i++) c.update(0.04); cells.push([m + ' b', shot(70, 8, 1.35)]); } }
if (opt('views', null)) { cells = []; cols = 3; c.setLook(false); c.play('idle'); c.update(.01); day(); const k = byKey[key].scale || 1; const mvv = opt('move', null); if (mvv) { const [m, t] = mvv.split(','); step(m, +t); } if (opt("look","")==="cursed") { c.setLook(true); c.update(.01); night(); }
  for (const s of opt('views').split(';')) { const [a, e, d, x, y, z] = s.split(',').map(Number); cells.push([s, shot(a, e, d, x === undefined ? null : new THREE.Vector3(x * k, y * k, z * k))]); } cols = +opt('cols', 3); }
const rows = Math.ceil(cells.length / cols), sh = createCanvas(W * cols, H * rows), x = sh.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, sh.width, sh.height);
cells.forEach(([n, im], i) => { const X = (i % cols) * W, Y = Math.floor(i / cols) * H; x.drawImage(im, X, Y); x.fillStyle = '#fff'; x.font = '15px sans-serif'; x.fillText(n, X + 8, Y + H - 9); });
saveJpg(sh, out); console.log(key, 'size', sz.toArray().map(n => +n.toFixed(2)), 'tris', c.info.tris, 'moves', JSON.stringify(byKey[key].moves || null)?.slice(0, 200));
process.exit(0);
