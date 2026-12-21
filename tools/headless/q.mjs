import { openPage } from './page.mjs';
const [file, code, out] = process.argv.slice(2); const p = await openPage(file, { query: '?test&preset=laptop', w: 960, h: 640 }); await p.ready(200);
globalThis.M = __M(); globalThis.p = p; globalThis.G = M.growth.great; globalThis.loc = (x, y, z) => { const c = Math.cos(G.rot), s = Math.sin(G.rot); return [G.x + x * c + z * s, G.y + y, G.z - x * s + z * c]; };
globalThis.look = (name, a, b, v = 1) => { M.S.freeCam = { pos: loc(...a), look: loc(...b) }; M.S.snap = true; for (let i = 0; i < 4; i++) { G.lit.value = v; M.frame(1 / 60); } return p.shot(out + name + '.jpg'); };
console.log(JSON.stringify(await (0, eval)('(async () => {' + code + '})()'))); if (p.errors.length) console.log(p.errors.slice(0, 5)); process.exit(0);
