import { openPage } from './page.mjs';
const [file, px, pz, dist = 17] = process.argv.slice(2);
const p = await openPage(file, { query: '?test&preset=laptop', w: 480, h: 320 }); await p.ready(200);
const M = __M(), G = M.growth.great, c = Math.cos(G.rot), s = Math.sin(G.rot), loc = (x, y, z) => [G.x + x * c + z * s, G.y + y, G.z - x * s + z * c];
M.S.freeCam = { pos: loc(9, 5.5, 17), look: loc(0, 2.2, 0) }; M.S.snap = true; for (let i = 0; i < 4; i++) M.frame(1 / 60); console.log('mean', p.shot('/tmp/blk.jpg'));
const mean = () => { M.frame(1 / 1000); return p.shot('/tmp/blk.jpg'); };
// which object: hide by wrapping onBeforeRender impossible, so set layers off
const all = []; M.scene.traverseVisible(o => { if ((o.isMesh || o.isPoints || o.isSprite || o.isLine) && o.layers.mask) all.push(o); });
const hide = (L, on) => L.forEach(o => { if (on) { o.__m = o.layers.mask; o.layers.mask = 0; } else o.layers.mask = o.__m; });
const only = L => { const S = new Set(L), H = all.filter(o => !S.has(o)); hide(H, true); const m = mean(); hide(H, false); return m; };
globalThis.BADS = [];
// sky: the object that alone gives light over the picture
let sky = null; { let L = all; for (const o of all) if (/sky/i.test(o.name) || (o.geometry.type === 'SphereGeometry' && o.geometry.parameters.radius > 500)) { sky = o; break; } } console.log('sky', sky && [sky.name, sky.geometry.type], only(sky ? [sky] : []));
const nm = o => { let n = o, r = []; while (n) { r.push(n.name || n.type); n = n.parent; } return r.join(' < '); };
let rest = all.filter(o => o !== sky);
for (let q = 0; q < 6; q++) { if (only([sky, ...rest]) > 0.01) break; let L = rest; while (L.length > 1) { const k = L.length >> 1, a = L.slice(0, k), b = L.slice(k); if (only([sky, ...a]) <= 0.01) L = a; else if (only([sky, ...b]) <= 0.01) L = b; else { console.log('needs both', L.length); break; } } const o = L[0]; console.log('BAD', L.length, nm(o), o.material.type, JSON.stringify(Object.keys(o.material.userData)), o.geometry.attributes.position.count, o.isInstancedMesh ? o.count : '', o.getWorldPosition(new o.position.constructor()).toArray().map(v => v.toFixed(1)).join()); BADS.push(o); rest = rest.filter(x => x !== o); }
globalThis.BAD = BADS[0];
const o = globalThis.BAD; if (o) { const g = o.geometry; for (const k in g.attributes) { const a = g.attributes[k].array; let bad = 0; for (let i = 0; i < a.length; i++) if (!Number.isFinite(a[i])) bad++; console.log(k, g.attributes[k].itemSize, a.length, 'nonfinite', bad); }
  const n = g.attributes.normal; if (n) { let z = 0; for (let i = 0; i < n.count; i++) if (Math.hypot(n.getX(i), n.getY(i), n.getZ(i)) < 1e-6) z++; console.log('zero normals', z, 'of', n.count, n.normalized); }
  if (o.isInstancedMesh) { let b = 0; for (const v of o.instanceMatrix.array) if (!Number.isFinite(v)) b++; console.log('matrix bad', b); }
  console.log((o.material.fragmentShader || '').slice(0, 3000)); }
process.exit(0);
