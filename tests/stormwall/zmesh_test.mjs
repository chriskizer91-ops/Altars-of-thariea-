// The Stormwall, step 4: the slim creature files' packed mesh (tools/stormwall/slim_creatures.py) unpacks to exactly the
// numbers of Eleven Altars' own files (read only). Runs the same unpacking the page's build puts into its copy of
// creatures2/common/runtime.js (tools/stormwall/plugin.mjs RUNTIME_PATCH).    node tests/stormwall/zmesh_test.mjs
import fs from 'fs';
import path from 'path';
import { createRequire } from 'module';
import { RUNTIME_PATCH, CGEN, EA, WORK, makeCreatures } from '../../tools/stormwall/plugin.mjs';
makeCreatures();
const req = createRequire(path.join(WORK, 'package.json'));
const fflate = await import(req.resolve('three/examples/jsm/libs/fflate.module.js'));
const b64 = s => new Uint8Array(Buffer.from(s, 'base64'));
const src = RUNTIME_PATCH[0][1].split('\n').slice(1).join('\n');
const unpackMesh_ = new Function('unz_', 'b64', src + '\nreturn unpackMesh_;')(fflate.unzlibSync, b64);
const read = f => JSON.parse(fs.readFileSync(f, 'utf8').split('export default ')[1].trim().replace(/;$/, ''));
let pass = 0, fail = 0; const out = [];
for (const f of fs.readdirSync(path.join(CGEN, 'stormwall'))) {
  const a = read(path.join(EA, 'creatures2', 'stormwall', f)), b = read(path.join(CGEN, 'stormwall', f)), u = unpackMesh_(b);
  const same = (x, y) => Buffer.compare(Buffer.from(x.buffer, x.byteOffset, x.byteLength), Buffer.from(y)) === 0;
  const ok = same(u.P, b64(a.pos)) && same(u.N, b64(a.nrm)) && same(u.UV, b64(a.uv)) && same(u.JI, b64(a.ji)) && same(u.JW, b64(a.jw)) && same(u.IB, b64(a.idx)) && JSON.stringify(a.meta) === JSON.stringify(b.meta);
  ok ? pass++ : fail++; out.push({ file: f, same: ok, mb: [+(fs.statSync(path.join(EA, 'creatures2', 'stormwall', f)).size / 1e6).toFixed(2), +(fs.statSync(path.join(CGEN, 'stormwall', f)).size / 1e6).toFixed(2)] });
  console.log((ok ? 'ok  ' : 'FAIL') + ' ' + f);
}
console.log(`${pass} of ${pass + fail} unpack exactly`);
fs.writeFileSync(new URL('./results-zmesh.json', import.meta.url), JSON.stringify({ pass, fail, files: out }, null, 1));
process.exit(fail ? 1 : 0);
