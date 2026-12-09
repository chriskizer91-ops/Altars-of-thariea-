// Home Isle, step 3: how the build brings in Eleven Altars' growth files (its rules, its Gear screen, its workshop pieces)
// with this game's data and the changes in game/shared/growth_patches.mjs. Used by build.mjs (the page) and by
// tests/home-isle/rules_test.mjs (the rules on their own, with no page).
//   - Eleven Altars' rules read their tables as './data/<name>.json'; here they read this game's own tables instead, in
//     game/shared/rules/ (the numbers a person can change later)
//   - each change in GROWTH_PATCHES must be found exactly once in the copy, or the build stops and says which
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const REPO = path.resolve(HERE, '..', '..');
export const RULES_DATA = path.join(REPO, 'game', 'shared', 'rules');
const { GROWTH_PATCHES } = await import(path.join(REPO, 'game', 'shared', 'growth_patches.mjs'));

export function growthPlugin(EA) {
  const byFile = {}; for (const [f, a, c] of GROWTH_PATCHES) (byFile[f] = byFile[f] || []).push([a, c]);
  const rel = p => path.relative(EA, p).split(path.sep).join('/');
  return {
    name: 'altars-growth',
    setup(b) {
      // Eleven Altars' rules tables -> this game's
      b.onResolve({ filter: /^\.\/data\/[A-Za-z0-9-]+\.json$/ }, (a) => {
        if (rel(a.importer) !== 'rules/data.js') return undefined;
        const f = path.join(RULES_DATA, path.basename(a.path));
        if (!fs.existsSync(f)) throw new Error('missing rules table ' + f);
        return { path: f };
      });
      b.onLoad({ filter: /io-and-kore-lighting-the-alters-[\\/]game[\\/]src[\\/](rules|gear|workshop)[\\/][^\\/]+\.js$/ }, (a) => {
        const k = rel(a.path), list = byFile[k]; if (!list) return undefined;
        let s = fs.readFileSync(a.path, 'utf8');
        for (const [from, to] of list) {
          const n = s.split(from).length - 1;
          if (n !== 1) throw new Error(k + ': expected once, found ' + n + ': ' + from.slice(0, 60));
          s = s.replace(from, () => to);
        }
        return { contents: s, loader: 'js', resolveDir: path.dirname(a.path) };
      });
    },
  };
}
