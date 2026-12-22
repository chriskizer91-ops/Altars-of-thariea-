// Better models (Dec 22, 2026; Christopher: "really like work through this whole game and make it even more beautiful").
// Every land's build passes its plugins through better([...]). The land's own plugins do what they always did; on the way
// out of each file they load, this puts the remade things in:
//   - assets/3d/creatures/<land>/<key>.data.js   in place of Eleven Altars' creatures2/<land>/<key>.data.js (only where the land carries it)
//   - assets/3d/kits/<name>.baked.js             in place of any Eleven Altars <name>.baked.js (rocks, ice, ruins, barns, props)
//   - game/shared/better/patches/*.mjs           small changes to copies of Eleven Altars' and Coven's files while bundling: each exports
//                                                PATCHES = [[file ending, from, to, times?], ...]; each "from" must be found exactly once (or `times`)
//   - game/shared/better/files/<path>             a whole file in place of Eleven Altars' game/src/<path> (not for world, landmarks, creatures, entity or farland.js:
//                                                those are changed by the lands' own patches too)
//   - game/shared/better/kinds/*.js              better plants and stones for the region builder's own kinds, by name (better/index.js)
// Nothing in the older games' folders is ever written. BETTER=old builds without any of it (for before and after pictures);
// BETTER_ADD=<folder> looks for creatures/, kits/, plants/, patches/, kinds/, files/ there first (a helper's own work, before it is in the repo).
import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..'), OLD = process.env.BETTER === 'old', ADD = process.env.BETTER_ADD ? path.resolve(process.env.BETTER_ADD) : null;
const nice = p => p.split(path.sep).join('/');
const dirs = (kind) => [ADD && path.join(ADD, kind), /^(patches|kinds|files)$/.test(kind) ? path.join(REPO, 'game', 'shared', 'better', kind) : path.join(REPO, 'assets', '3d', kind)].filter(Boolean);
export const find = (kind, rel) => { for (const d of dirs(kind)) { const f = path.join(d, rel); if (fs.existsSync(f)) return f; } return null; };
const list = (kind, ext) => { const m = new Map(); for (const d of dirs(kind).reverse()) if (fs.existsSync(d)) for (const f of fs.readdirSync(d).sort()) if (f.endsWith(ext)) m.set(f, path.join(d, f)); return [...m.values()]; };

const PATCHES = [];
if (!OLD) for (const f of list('patches', '.mjs')) for (const p of (await import(pathToFileURL(f).href)).PATCHES) PATCHES.push([...p]);
// the kinds' own door into the region builder: after the land has named its kinds, better() may swap a kind's shapes and material
if (!OLD) PATCHES.push(['src/regions/region.js', "    for (const d of own) defs.push(d);\n", "    for (const d of own) defs.push(d);\n    betterKinds(defs, Q, this);      // Altars (better models)\n"],
  ['src/regions/region.js', "import * as THREE from 'three';\n", "import * as THREE from 'three';\nimport { betterKinds } from 'altars-better';\n"]);

const seen = new Set();
function change(p, r) {
  if (OLD || !r || typeof r.contents !== 'string') return r;
  const q = nice(p); let s = r.contents;
  const c = q.match(/creatures2\/(.+\.data\.js)$/);
  if (c && s !== 'export default null;') { const f = find('creatures', c[1]); if (f) { seen.add('creature ' + c[1]); return { ...r, contents: fs.readFileSync(f, 'utf8') }; } }
  const k = q.match(/\/src\/.*?([^/]+\.baked\.js)$/); if (k) { const f = find('kits', k[1]); if (f) { seen.add('kit ' + k[1]); return { ...r, contents: fs.readFileSync(f, 'utf8') }; } }
  const w = q.match(/\/game\/src\/(.+)$/), whole = w && find('files', w[1]); if (whole) { s = fs.readFileSync(whole, 'utf8'); seen.add('file ' + w[1]); }
  for (const [end, from, to, times = 1] of PATCHES) if (q.endsWith('/' + end)) { const n = s.split(from).length - 1; if (n !== times) throw new Error(`better: ${end}: expected ${times}, found ${n}: ${from.slice(0, 70)}`); s = s.split(from).join(to); seen.add('change ' + end); }
  return s === r.contents ? r : { ...r, contents: s };
}
const TEXT = /\.(js|mjs)$/;
export function better(plugins) {
  const wrap = p => ({ name: p.name, setup: b => p.setup(new Proxy(b, { get(t, k) { if (k !== 'onLoad') { const v = t[k]; return typeof v === 'function' ? v.bind(t) : v; }
    return (o, f) => t.onLoad(o, async a => { const r = await f(a); return r && TEXT.test(a.path) ? change(a.path, r) : r; }); } })) });
  const kinds = list('kinds', '.js');
  return [{ name: 'better-doors', setup(b) {
    b.onResolve({ filter: /^altars-better$/ }, () => ({ path: path.join(REPO, 'game', 'shared', 'better', 'index.js') }));
    b.onResolve({ filter: /^altars-plants$/ }, () => ({ path: path.join(REPO, 'game', 'shared', 'better', 'plants.js') }));
    b.onResolve({ filter: /^better-(plants|kits|creatures)\// }, a => { const [, kind, rel] = a.path.match(/^better-(plants|kits|creatures)\/(.+)$/), f = find(kind, rel); return f ? { path: f } : { errors: [{ text: 'better: no ' + a.path }] }; });
    b.onResolve({ filter: /^better-all-kinds$/ }, () => ({ path: 'all', namespace: 'better-kinds' }));
    b.onLoad({ filter: /.*/, namespace: 'better-kinds' }, () => ({ loader: 'js', resolveDir: REPO, contents: OLD ? 'export default [];' : kinds.map((f, i) => `import { KINDS as K${i} } from ${JSON.stringify(f)};`).join('\n') + `\nexport default [${kinds.map((_, i) => 'K' + i).join(', ')}];` }));
  } }, ...plugins.map(wrap), { name: 'better-rest', setup(b) {      // the files no plugin of the land's own loads
    b.onLoad({ filter: /[\\/](src|coven)[\\/].*\.js$/ }, a => { const r0 = { contents: null }; const q = nice(a.path); if (OLD) return; const w = q.match(/\/game\/src\/(.+)$/), hit = /\.baked\.js$/.test(q) || (w && find('files', w[1])) || PATCHES.some(([e]) => q.endsWith('/' + e)); if (!hit) return; r0.contents = fs.readFileSync(a.path, 'utf8'); const r = change(a.path, r0); return { contents: r.contents, loader: 'js', resolveDir: path.dirname(a.path) }; });
    b.onEnd(() => { if (process.env.BETTER_SAY) console.log('better:', [...seen].sort().join('\n  ')); });
  } }];
}
