// Northwood's pine wolf and pine marten (Dec 22, 2026): animals of their own, sculpted whole (tools/models/creatures), in place of the recoloured
// Thornhound and Wickstoat. Their rows in Eleven Altars' table change here, for Northwood's page only (no other land has them).
import fs from 'fs';
const land = (/[\\/]tools[\\/]([\w-]+)[\\/]build\.mjs$/.exec(process.argv[1] || '') || [])[1], C = 'src/creatures2/catalog.js';
const T = fs.readFileSync(new URL('../../../../../chriskizer91-ops/io-and-kore-lighting-the-alters-/game/src/creatures2/catalog.js', import.meta.url), 'utf8');
const row = key => { const a = T.indexOf(`    key: '${key}',`), b = T.indexOf(' wild: ', T.indexOf('    made: ', a)); if (a < 0) throw new Error('northwood: no row ' + key); return T.slice(a, b); };      // from its key to its "made" note
export const PATCHES = land !== 'northwood' ? [] : [
  [C, row('pinewolf'), `    key: 'pinewolf', region: 'northwood', kind: 'beast', name: 'Pine wolf', data: () => import('better-creatures/northwood/pinewolf.data.js'),
    plan: 'quad5', P: { height: 0.76, stride: 1.0, walkF: 4.2, runF: 9.5, flex: 1.0, attack: 'lunge', thanks: 'bow', wild: 'sniff', legLen: 0.37 }, ground: 'land', focus: [0, 0.76, 0.38], threadR: 0.005,
    made: 'New (Northwood): a true wolf, sculpted whole',`],
  [C, row('marten_north'), `    key: 'marten_north', region: 'northwood', kind: 'beast', name: 'Pine marten', data: () => import('better-creatures/northwood/marten.data.js'), scale: 1.1,
    plan: 'quad', P: { height: 0.3, stride: 1.1, walkF: 5, runF: 11, flex: 1.6, attack: 'lunge', thanks: 'stand', standK: 0.8, wild: 'sniff', legLen: 0.1 }, ground: 'land', view: { dist: 1.6, y: 0.18 }, focus: [0, 0.19, 0.12], threadR: 0.0025,
    made: 'New (Northwood): a true pine marten, sculpted whole',`],
];
