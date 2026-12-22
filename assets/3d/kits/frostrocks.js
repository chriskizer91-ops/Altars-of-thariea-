// bump pictures slimmed (tools/models/slim_pictures.py)
// Snow-capped boulders in Frostcrown (Dec 22, 2026): the remade ones (boulder_frost, better/kinds/stones.js) stood nowhere, because the land lets none of the
// valley's stones in (frost_place.js valleyK rock: 0). His map strews stones where its ground is bare rock, fewer on its snow, in drifts of a few together.
// They are the land's own 'rock' kind: solid, cleared from every place and camp like the rest. Numbers of their own, so nothing else moves.
function numbers(seed) { let s = seed >>> 0; return () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
import { noise } from 'ea/noise.js';
export function frostRocks(W, K, clear) {
  const R = numbers(7331), H0 = W.HALF, G = 11, P = W.place, I = K.rock.items, others = []; for (const k of Object.keys(K)) if (k !== 'rock') for (const t of K[k].items) others.push([t[0], t[2], k === 'snowdrift' ? 3 : 7]);
  const cells = new Map(), key = (x, z) => Math.floor(x / 16) * 4096 + Math.floor(z / 16); for (const o of others) { const k = key(o[0], o[1]); if (!cells.has(k)) cells.set(k, []); cells.get(k).push(o); }
  const taken = (x, z, r) => { for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const o of cells.get(key(x + i * 16, z + j * 16)) || []) if (Math.hypot(o[0] - x, o[1] - z) < o[2] + r) return true; return false; };
  const set = (x, z, s, rot) => { const sl = W.slopeAt(x, z); if (sl > 1.0 || W.h(x, z) < W.wlAt(x, z) + .5 || clear(x, z, 26) || taken(x, z, 1.4 * s) || (P.crevAt && P.crevAt(x, z) > .02) || W.b2(x, z, 2) > .3) return false; I.push([x, W.h(x, z) - .10 * s - .5 * sl * s, z, rot, s]); return true; };
  for (let z0 = -H0; z0 < H0; z0 += G) for (let x0 = -H0; x0 < H0; x0 += G) {
    const r1 = R(), r2 = R(), r3 = R(), r4 = R(), r5 = R(), r6 = R(), x = x0 + r1 * G, z = z0 + r2 * G; if (W.wallDist(x, z) < -60) continue; const w = W.weights(x, z), drift = noise(x * .02 + 31, z * .02 - 8);
    const p = (w.rock * .50 + w.snow * .09) * (drift > .52 ? 1.5 : .35); if (r3 > p) continue; const s = .45 + r4 * r4 * r4 * 2.3; if (!set(x, z, s, r5 * 6.283)) continue;
    if (r6 < .55) { const a = r6 * 11.4, d = 2.0 * s + 1; set(x + Math.cos(a) * d, z + Math.sin(a) * d, s * (.35 + .3 * r5), r4 * 6.283); }      // a smaller one by its side
  }
}
