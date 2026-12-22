// journey.js: one game across the eleven lands (Altars of Thariea, Dec 14, 2026). Christopher: "Ok altars of thariea I
// want to see if you can finish it completely".
//
// Every land is still its own page (build/<land>.html), built by its own tools/<land>/build.mjs, so each can be tested
// alone. The whole game (build/altars-of-thariea.html, tools/game/build_game.mjs) holds every land's page in one file
// and opens one land at a time. Going from one land to the next is the same in both:
//
//   Journey.read(landId)   -> what the witches carry into this land, or null (then the land uses its own baked arrival)
//   Journey.leave(nextId, carried)   -> Noi's ship takes them on. In the whole game the next land opens; in a land's own
//                                       page a card says where the ship goes, and the carried save is kept for the next.
//   Journey.card(landId)   -> the chapter's title card, "Chapter III / Lamps of the Black Fen", once per arrival
//
// `carried` is plain data: { rules: A.save(st) (game/shared/altar_rules.js), beaten: {landId: 'easy'|...}, told: {...},
//   lowest: 'easy'|'medium'|'hard'|'crazy' (the lowest setting a gate boss was beaten at: the next pick may not be
//   harder), lands: [ids done], t: minutes played }.
// It travels in the address (#go=<land>&j=<data>) as well as in the browser's storage, so it works where a phone's
// browser refuses to save (a file opened from Downloads).

export const LANDS = [
  { id: 'home-isle', n: 1, roman: 'I', place: 'Home Isle', title: 'Curse of the Moonwood', levels: [1, 3] },
  { id: 'mirrormere', n: 2, roman: 'II', place: 'Mirrormere', title: 'Moonlight in the Mere', levels: [4, 5] },
  { id: 'bogmire', n: 3, roman: 'III', place: 'Bogmire Fen', title: 'Lamps of the Black Fen', levels: [6, 7] },
  { id: 'heartwood', n: 4, roman: 'IV', place: 'The Heartwood', title: 'The Tolling', levels: [8, 9] },
  { id: 'northwood', n: 5, roman: 'V', place: 'Northwood', title: 'Midnight', levels: [10, 10] },
  // (Dec 22, 2026; Christopher: "Yes, go ahead with the island near Northwood") a visit between two chapters, with no altar and
  // no great beastie: the Honeysuckle witch's tower, where every spell grows stronger for good (rules/spells.json gifts). To
  // move it on the journey: move this one line, run tools/honeysuckle/give_gift.py, and set the words of the land before it
  { id: 'honeysuckle', n: 5.5, roman: null, place: 'The Honeysuckle Isle', title: 'The Honeysuckle Tower', levels: [11, 11], visit: true },
  { id: 'harvest', n: 6, roman: 'VI', place: 'Harvest Downs', title: 'The Reaping', levels: [11, 12] },
  { id: 'stormwall', n: 7, roman: 'VII', place: 'The Stormwall', title: 'Cliffs of the Wrecklight', levels: [13, 14] },
  { id: 'frostcrown', n: 8, roman: 'VIII', place: 'Frostcrown Peaks', title: 'Crown of Frost', levels: [15, 15] },
  { id: 'mesas', n: 9, roman: 'IX', place: 'Red Mesas', title: 'The Third Sun', levels: [16, 17] },
  { id: 'glass', n: 10, roman: 'X', place: 'Glass Desert', title: 'The Hourglass', levels: [18, 19] },
  { id: 'heartisle', n: 11, roman: 'XI', place: 'The Heartisle', title: 'The Eleventh Altar', levels: [20, 20] },
];
export const LAND = Object.fromEntries(LANDS.map(l => [l.id, l]));
export const next = (id) => { const i = LANDS.findIndex(l => l.id === id); return i >= 0 && i < LANDS.length - 1 ? LANDS[i + 1] : null; };

const KEY = 'altarsOfThariea.journey';
const SETTINGS = ['easy', 'medium', 'hard', 'crazy'];

function fromAddress() {
  try {
    const h = new URLSearchParams(location.hash.replace(/^#/, ''));
    const j = h.get('j');
    return j ? { go: h.get('go'), carried: JSON.parse(decodeURIComponent(escape(atob(j)))) } : (h.get('go') ? { go: h.get('go'), carried: null } : null);
  } catch (_) { return null; }
}
function fromStorage() { try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (_) { return null; } }
function toStorage(o) { try { localStorage.setItem(KEY, JSON.stringify(o)); return true; } catch (_) { return false; } }

export const Journey = {
  inGame: () => typeof window !== 'undefined' && !!window.__ALTARS_GAME,
  // what the witches carry into `landId`: from the address first (a trip just made), then the browser's storage
  read(landId) {
    const a = fromAddress();
    if (a && a.go === landId && a.carried) return a.carried;
    const s = fromStorage();
    if (s && s.to === landId && s.carried) return s.carried;
    return null;
  },
  // the lowest setting a gate boss has been beaten at so far (the pick may stay or go lower, never higher)
  ceiling(carried) { const l = carried && carried.lowest; return SETTINGS.includes(l) ? l : 'crazy'; },
  beat(carried, landId, setting) {
    const c = carried || {}; c.beaten = { ...(c.beaten || {}), [landId]: setting };
    const lo = Journey.ceiling(c); c.lowest = SETTINGS.indexOf(setting) < SETTINGS.indexOf(lo) ? setting : lo; return c;
  },
  // Noi's ship takes them on to `toId`
  leave(toId, carried) {
    const c = { ...(carried || {}), lands: [...new Set([...((carried && carried.lands) || []), ...(carried && carried.from ? [carried.from] : [])])] };
    const o = { to: toId, carried: c, when: Date.now() };
    toStorage(o);
    const j = btoa(unescape(encodeURIComponent(JSON.stringify(c))));
    if (Journey.inGame()) { window.__ALTARS_GAME.go(toId, j); return true; }
    Journey.shipCard(toId);
    return false;
  },
  // a land's own page (not the whole game): a card says where the ship goes next
  shipCard(toId) {
    const L = LAND[toId]; if (typeof document === 'undefined') return;
    const d = document.createElement('div');
    d.id = 'journeyShip';
    d.style.cssText = 'position:fixed;inset:0;display:flex;align-items:center;justify-content:center;background:rgba(6,8,16,.82);z-index:9999;color:#efe6cf;font:16px/1.5 Georgia,serif;text-align:center;padding:24px';
    d.innerHTML = '<div><div style="opacity:.75;letter-spacing:.2em;font-size:13px">NOI\'S SHIP</div><div style="font-size:24px;margin:8px 0">' + (L ? 'On to ' + L.place : 'Home') + '</div><div style="opacity:.8;font-size:14px">In the whole game, the next land opens here.</div><button style="margin-top:18px;padding:10px 22px;border-radius:20px;border:1px solid #c9b98f;background:transparent;color:#efe6cf;font:inherit">Stay here</button></div>';
    d.querySelector('button').onclick = () => d.remove();
    document.body.appendChild(d);
  },
  // the chapter's title card, shown once each time a land is arrived in (Eleven Altars: "the title card fades in, fades
  // away, and hands off smoothly into play")
  card(landId, opts = {}) {
    const L = LAND[landId]; if (!L || typeof document === 'undefined') return Promise.resolve();
    const seenKey = 'altarsOfThariea.card.' + landId;
    if (!opts.always) { try { if (sessionStorage.getItem(seenKey)) return Promise.resolve(); sessionStorage.setItem(seenKey, '1'); } catch (_) { } }
    const d = document.createElement('div');
    d.id = 'chapterCard';
    d.style.cssText = 'position:fixed;inset:0;display:flex;align-items:center;justify-content:center;pointer-events:none;z-index:9998;color:#f3ead2;font-family:Georgia,serif;text-align:center;opacity:0;transition:opacity 1.6s ease;text-shadow:0 2px 12px rgba(0,0,0,.8)';
    d.innerHTML = '<div><div style="font-size:15px;letter-spacing:.35em;opacity:.8">' + (L.visit ? 'BETWEEN CHAPTERS' : 'CHAPTER ' + L.roman) + '</div><div style="font-size:30px;margin-top:10px">' + L.title + '</div><div style="font-size:14px;margin-top:8px;opacity:.7">' + L.place + '</div></div>';
    document.body.appendChild(d);
    return new Promise(res => {
      requestAnimationFrame(() => { d.style.opacity = '1'; });
      setTimeout(() => { d.style.opacity = '0'; }, opts.hold || 3600);
      setTimeout(() => { d.remove(); res(); }, (opts.hold || 3600) + 1700);
    });
  },
  clear() { try { localStorage.removeItem(KEY); } catch (_) { } },
};
if (typeof window !== 'undefined') window.JOURNEY = Journey;
