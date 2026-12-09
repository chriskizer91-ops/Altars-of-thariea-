// Altars of Thariea (Home Isle, step 3, Dec 9, 2026): the screens for growing, shared by every land.
//
//   - the prompt: one button that shows only while a witch stands at something she can use ("Kindle the altar",
//     "Raise the altar", "Build the altar", "Rest", "Take the Rabbit's Tooth"); E on a keyboard
//   - the Gear button (the one new button on the play screen) and Eleven Altars' own Gear screen (gear/screens.js, with
//     the changes in growth_patches.mjs), with this game's two additions at its top and bottom: the level and its
//     experience, what each witch knows; and the altar pieces carried
//   - building a level's altar: Eleven Altars' level-up (altars2/levelup.js), its words and its order: the altar in a
//     close view, how many pieces it holds and how many candles, what the pieces give as they are set; "Not now" or
//     "Raise the altar"; the candles kindle and the view turns round the altar; a card with what grew, in numbers.
//     Altars: changed from Eleven Altars: the pieces are chosen from a list of what is carried (each row says what the
//     piece gives and what it teaches, to whom, for how much experience) and set in fixed places on the altar, instead
//     of Eleven Altars' Altar Workshop with its free placing; the workshop makes two more drawing surfaces of its own,
//     too heavy for the phone. And the close view is drawn by the game's own renderer.
import * as GL from 'ea/gear/logic.js';
import { createGear } from 'ea/gear/screens.js';
import { LINE, chime, givesText as givesText0 } from 'ea/altars2/levelup.js';
// Altars (Dec 9): "+1 flame for passives", not "+1 flames"
const givesText = g => givesText0(g).replace(/\+1 flames/g, '+1 flame');

const NAME = { io: 'Io', kore: 'Kore' };
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const WORDS = { light: 'Light', flames: 'Flames for passives', strength: 'Blade strength', magic: 'Magic', resolve: 'Resolve', witching: 'Witching Hour, faster', healing: 'Heals, stronger', guard: 'Guard', ward: 'Ward' };
const PCT = new Set(['witching', 'healing']);
const KIND_WORD = { candle: 'Candle', jar: 'Jar', blade: 'Little blade', crystal: 'Crystal', bone: 'Bone', moonCharm: 'Moon charm', herb: 'Herb bundle' };

const CSS = `
#gAct{position:fixed;z-index:7;left:50%;bottom:max(108px,calc(env(safe-area-inset-bottom) + 96px));transform:translateX(-50%);min-height:52px;max-width:min(78vw,420px);padding:0 24px;border-radius:26px;
  border:1.5px solid rgba(240,201,122,.85);background:rgba(30,12,44,.78);color:#fff2d6;font:700 19px var(--serif);box-shadow:0 4px 18px rgba(0,0,0,.45);pointer-events:auto;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#gAct small{font:600 12px system-ui,sans-serif;color:#cdbbe0;margin-left:8px}
#gAct.press{background:rgba(240,201,122,.45)}
@media(pointer:coarse){#gAct{left:auto;transform:none;right:max(16px,env(safe-area-inset-right));bottom:calc(max(18px,env(safe-area-inset-bottom)) + 184px);min-height:56px;max-width:62vw}#gAct small{display:none}}
#bGear{position:relative}
#bGear.ready::after{content:"";position:absolute;right:3px;top:3px;width:10px;height:10px;border-radius:5px;background:#ffd27a;box-shadow:0 0 8px #ffd27a}
.gr-lv{margin:0 0 8px;padding:9px 12px;border-radius:12px;background:rgba(240,201,122,.09);text-align:center;line-height:1.3}
.gr-lv b{display:block;font:700 22px var(--serif,Georgia,serif);color:#f6dfbc}
.gr-lv span{font-size:15px;color:#d8c8e8}
.gr-lv i{display:block;height:7px;border-radius:4px;background:rgba(255,255,255,.08);overflow:hidden;margin:6px 0 2px}
.gr-lv i b{height:100%;background:linear-gradient(90deg,#c08a3a,#f0c97a);border-radius:4px}
.gr-knows{margin:0 0 4px;font-size:15px;line-height:1.45;color:#e6d8f2}
.gr-knows em{font-style:normal;color:#bfa4d8;font-size:13px}
/* building a level's altar */
#gb{position:fixed;inset:0;z-index:16;pointer-events:none;font-family:var(--serif,Georgia,serif);color:#efe6f7}
#gb .top{position:absolute;left:50%;transform:translateX(-50%);top:max(10px,env(safe-area-inset-top));width:min(440px,calc(100% - 20px));border-radius:16px;padding:9px 13px;background:rgba(26,12,38,.86);border:1px solid rgba(240,201,122,.4);pointer-events:auto}
#gb .r1{display:flex;align-items:baseline;gap:10px;flex-wrap:wrap}
#gb .r1 b{font:700 22px var(--serif);color:#f6dfbc}
#gb .cnt{font:600 13px system-ui,sans-serif;color:#b9a6cf}#gb .cnt.full{color:#f6dfbc}
#gb .gives{margin-top:4px;color:#ffe0a0;font-size:16px;min-height:20px}
#gb .teach{color:#d8c8e8;font-size:14.5px;line-height:1.3}
#gb .prob{color:#ffb4b4;font-size:14px}
#gb .sheet{position:absolute;left:50%;transform:translateX(-50%);bottom:0;width:min(460px,100%);max-height:52vh;display:flex;flex-direction:column;background:rgba(26,12,38,.95);border:1px solid rgba(240,201,122,.4);border-bottom:0;border-radius:18px 18px 0 0;pointer-events:auto;padding-bottom:env(safe-area-inset-bottom)}
#gb .list{overflow:auto;padding:10px 12px 4px;overscroll-behavior:contain}
#gb .hint{margin:0 2px 8px;font-size:14.5px;color:#cdbbe0;line-height:1.3}
#gb .acts{display:grid;grid-template-columns:1fr 1.4fr;gap:8px;padding:8px 12px 12px;border-top:1px solid rgba(240,201,122,.18)}
#gb .row.on{border-color:#f0c97a;background:rgba(240,201,122,.16)}
#gb .row .tick{flex:none;width:34px;height:34px;border-radius:17px;border:1.5px solid rgba(240,201,122,.5);display:grid;place-items:center;font:700 18px system-ui;color:#f0c97a}
#gb .row.on .tick{background:#f0c97a;color:#2a1240}
#gb .pm{display:flex;gap:6px;flex:none}#gb .pm button{width:44px;height:44px;border-radius:22px;border:1.5px solid rgba(240,201,122,.6);background:rgba(42,18,54,.8);color:#f6dfbc;font:700 22px system-ui}
#gb .pm span{min-width:24px;text-align:center;font:700 18px system-ui;color:#f6dfbc;align-self:center}
#gb.ritual .sheet,#gb.ritual .top{display:none}
@media(min-aspect-ratio:1/1){#gb .sheet{left:auto;right:max(12px,env(safe-area-inset-right));transform:none;top:12px;bottom:12px;max-height:none;width:min(440px,46vw);border-radius:18px;border-bottom:1px solid rgba(240,201,122,.4)}
  #gb .top{left:12px;transform:none;width:min(440px,calc(100% - min(440px,46vw) - 36px))}#gb .grew{left:12px;transform:none;width:min(440px,calc(100% - 24px))}}
#gb .grew{position:absolute;left:50%;bottom:max(16px,env(safe-area-inset-bottom));transform:translateX(-50%);width:min(440px,calc(100% - 20px));max-height:70vh;overflow:auto;border-radius:18px;padding:14px 16px 12px;text-align:center;background:rgba(26,12,38,.95);border:1px solid rgba(240,201,122,.5);pointer-events:auto}
#gb .grew h2{margin:0;font:700 30px/1.05 var(--serif);color:#f6dfbc}
#gb .grew .sub{color:#b9a6cf;font-size:14px;margin:3px 0 8px}
#gb .grew table{width:100%;border-collapse:collapse;font-size:16px;font-variant-numeric:tabular-nums}
#gb .grew th{color:#b9a6cf;font:600 12px system-ui,sans-serif;text-align:right;padding:0 4px 3px}
#gb .grew th:first-child,#gb .grew td:first-child{text-align:left}
#gb .grew td{padding:6px 4px;border-top:1px solid rgba(226,184,110,.14);text-align:right}
#gb .grew td .up{color:#ffe0a0;font-weight:700}
#gb .grew .learn{margin:10px 0 0;font-size:15px;color:#e6d8f2;text-align:left;line-height:1.35}
`;

// host: { R, st(), toast(msg, ms), pause(), resume(), hud(on), freeCam(view|null), hold(on), witchesAt(site), fmtXp }
export function makeGrowthUI(host) {
  const R = host.R, st = () => host.st();
  if (!document.getElementById('growth-css')) { const s = document.createElement('style'); s.id = 'growth-css'; s.textContent = CSS; document.head.appendChild(s); }
  globalThis.ALTARS_NO_FIGHTS = true;

  // ---------------------------------------------------------------- the prompt
  const act = document.createElement('button'); act.id = 'gAct'; act.className = 'gone'; document.body.appendChild(act);
  let actFn = null, actLabel = '';
  const fire = e => { if (e) e.preventDefault(); if (actFn) actFn(); };
  act.addEventListener('touchstart', e => { e.preventDefault(); act.classList.add('press'); }, { passive: false });
  act.addEventListener('touchend', e => { e.preventDefault(); act.classList.remove('press'); fire(); });
  act.addEventListener('click', fire);
  for (const ev of ['touchstart', 'mousedown']) act.addEventListener(ev, e => e.stopPropagation());
  function prompt(label, fn) {
    if (label === actLabel && fn === actFn) return;
    actLabel = label || ''; actFn = label ? fn : null;
    if (!label) { act.classList.add('gone'); return; }
    act.innerHTML = `${esc(label)}<small>E</small>`; act.classList.remove('gone');
  }

  // ---------------------------------------------------------------- the Gear screen (Eleven Altars'), with the level at its top
  function levelBox() {
    const s = st(), L = s.level, n = R.nextLevel(s), have = s.xp, from = R.xpFor(Math.max(1, L)), to = n.xpNeeded;
    const k = L >= 1 ? Math.min(1, (have - from) / Math.max(1, to - from)) : 1;
    const line = n.ready ? `Level ${n.level}'s altar can be built now: ${n.altar.pieces} pieces and ${n.altar.candles} candles.` : n.needsLand ? landLine(n) : `${n.xpToGo} XP more to build level ${n.level}'s altar.`;
    return `<div class="gr-lv"><b>${L ? 'Level ' + L : 'No altar built yet'}</b><span>${have} XP · ${esc(line)}</span><i><b style="width:${Math.round(k * 100)}%"></b></i></div>`;
  }
  // Altars (Dec 9): a level's altar needs a named piece of its own land (the land's name is the level plan's)
  const landLine = n => n.needsLand === host.land ? `To build level ${n.level}'s altar, find an altar piece first: raise a lesser altar, or look in the island's old places.`
    : `Level ${n.level}'s altar needs an altar piece from ${n.needsLand}, another land. None is found here. XP earned now still teaches.`;
  function knows(who) {
    const s = st(), w = s.witches[who], ids = [...new Set([...R.D.witches[who].knows, ...w.learned])];
    const by = ids.map(a => R.D.abilities[a]).filter(Boolean);
    return `<div class="gr-h">${NAME[who]} knows (for good)</div><p class="gr-knows">${by.map(a => esc(a.name) + (a.kind === 'passive' ? ` <em>passive, ${a.cost} flames</em>` : '')).join(' · ')}</p>`;
  }
  function piecesCarried() {
    const s = st(), list = Object.entries(s.held || {}).filter(([, n]) => n > 0);
    let h = `<div class="gr-h">Altar pieces carried</div>`;
    if (!list.length) return h + `<p class="gr-sub">None yet. Pieces wait at the lesser altars and in the island's old places.</p>`;
    for (const [id, n] of list) h += pieceRow(id, n, null);
    return h;
  }
  // Altars (Dec 9): a cluster of candles says how many it counts as, and from which level it can be set
  const clusterWords = I => `A cluster of ${I.count} candles. Clusters can be set on an altar from level ${R.D.levels.clustersFrom}.`;
  function teachWords(id) {
    const I = R.D.items[id]; if (I && I.kind === 'candle' && (I.count || 1) > 1) return clusterWords(I);
    if (!I || !(I.teaches || []).length) return 'Teaches nothing';
    return 'Teaches ' + I.teaches.map(a => { const A = R.D.abilities[a], l = A.learn || {}, ws = Object.keys(l);
      return `<b>${esc(A.name)}</b> (${ws.map(k => `${NAME[k]} ${l[k]}`).join(', ')} XP)`; }).join(', ');
  }
  function pieceRow(id, n, extra) {
    const I = R.D.items[id], K = R.D.pieces[I.kind];
    return `<div class="gr-row" style="min-height:58px"><span class="t"><span class="k">${KIND_WORD[I.kind] || K.name} · ${esc(givesText(K.gives))}${n > 1 ? ` · ${n}` : ''}</span><span class="n">${esc(I.name)}</span><span class="g">${teachWords(id)}</span></span>${extra || ''}</div>`;
  }
  const gear = createGear(R, st, {
    header: who => levelBox() + knows(who),
    footer: () => piecesCarried(),
    onChange: () => host.onChange && host.onChange(),
    onWear: (who, slot, id) => host.onWear && host.onWear(who, slot, id),
    pause: () => host.pause(), resume: () => host.resume(),
  });

  // ---------------------------------------------------------------- building a level's altar
  const gb = document.createElement('section'); gb.id = 'gb'; gb.className = 'gone'; document.body.appendChild(gb);
  for (const ev of ['touchstart', 'touchmove', 'mousedown', 'wheel']) gb.addEventListener(ev, e => { if (e.target.closest('.top,.sheet,.grew')) e.stopPropagation(); }, { passive: true });
  // B: { site, chosen: [piece ids], spots: [candle spot numbers], look: the candles' look }
  // Altars (Dec 9): Christopher: "each level requires a candle. So level 1, you have 1 candle. Level 2, you have 2 single
  // candles. Level 3, you have 3 single candles." The candles are set in spots of their own round the altar (host.spots:
  // more spots than candles, so where they stand is the player's choice): tap a spot to set a candle, tap it again to
  // take it back. The pieces stay a choice (fewer than the altar holds is allowed); the candles are required.
  let B = null;
  function buildOpen(site, o = {}) {
    if (B) return false;
    const s = st(); if (!R.levelReady(s)) return false;
    B = { site, chosen: [], spots: [], spotItem: {}, kind: 'candle', o };
    host.hold(true); host.hud(false); host.witchesAt(site); host.freeCam(site.view());
    gb.className = ''; buildRender(); return true;
  }
  const placed = () => [...B.chosen.map(c => ({ kind: R.D.items[c].kind, item: c })), ...B.spots.map(i => ({ kind: 'candle', item: B.spotItem[i] || 'candle', spot: i }))];
  const SPOT_CSS = `#gb .ring{position:relative;width:236px;height:200px;margin:2px auto 6px}
    #gb .ring .tab{position:absolute;left:78px;top:70px;width:80px;height:46px;border-radius:8px;background:rgba(240,201,122,.14);border:1px solid rgba(240,201,122,.4);font:600 11px system-ui;color:#cdbbe0;display:grid;place-items:center;text-align:center}
    #gb .ring .sp{position:absolute;width:44px;height:44px;margin:-22px 0 0 -22px;border-radius:22px;border:1.5px dashed rgba(240,201,122,.55);background:rgba(42,18,54,.85);color:#f0c97a;font:700 18px system-ui}
    #gb .ring .sp.on{border-style:solid;background:#f0c97a;color:#2a1240}
    #gb .cl{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin:0 0 8px}#gb .cl .gr-btn{min-height:44px;padding:0 16px;font-size:16px}
    #gb .cl .gr-btn.on{background:rgba(240,201,122,.45)}`;
  function buildRender() {
    const s = st(), n = R.nextLevel(s), A = n.altar, P = placed(), c = R.checkAltar(s, P), cnt = id => R.D.items[id].count || 1, nC = B.spots.reduce((t, i) => t + cnt(B.spotItem[i] || 'candle'), 0), nP = B.chosen.length;
    const teach = [...new Set(B.chosen.flatMap(id => R.D.items[id].teaches || []))].map(a => { const A2 = R.D.abilities[a], ws = Object.keys(A2.learn || {}); return `${A2.name} (${ws.length > 1 ? 'both' : NAME[ws[0]]})`; });
    const carried = Object.entries(s.held || {}).filter(([, k]) => k > 0).map(([id]) => id).filter(id => R.D.items[id].kind !== 'candle');
    // the candle pieces she can set: singles always; clusters (always to hand, or carried) only from clustersFrom
    const candleKinds = Object.keys(R.D.items).filter(id => R.D.items[id].kind === 'candle' && (R.D.items[id].always || (s.held || {})[id] > 0));
    const clustersOk = n.level >= (R.D.levels.clustersFrom || 1e9);
    const tick = id => { const on = B.chosen.includes(id); return pieceRow(id, 1, `<span class="tick">${on ? '✓' : '+'}</span>`).replace('class="gr-row"', `class="gr-row row${on ? ' on' : ''}" data-a="toggle" data-id="${id}" role="button"`); };
    const fl = R.D.pieces.candle.gives.flames, spots = host.spots(B.site);
    // the spots, as they lie round the altar seen from above, its front at the bottom
    const ring = spots.map((sp, i) => { const x = 118 + sp.x / host.spotR * 92, y = 93 + sp.z / host.spotR * 78, on = B.spots.includes(i), k = on ? cnt(B.spotItem[i] || 'candle') : 0;
      return `<button class="sp${on ? ' on' : ''}" data-a="spot" data-i="${i}" style="left:${x.toFixed(0)}px;top:${y.toFixed(0)}px" aria-label="Candle spot ${i + 1}">${on ? (k > 1 ? k : '✓') : ''}</button>`; }).join('');
    const candleLine = nC >= A.candles ? `${nC} of ${A.candles} candle${A.candles > 1 ? 's' : ''} set` : `${A.candles - nC} candle${A.candles - nC > 1 ? 's' : ''} to set`;
    let rows = `<div class="gr-h">Candles · ${candleLine} · +${fl} flame${fl > 1 ? 's' : ''} each</div>
      <p class="hint">Level ${n.level} needs ${A.candles} candle${A.candles > 1 ? 's' : ''}. Tap a spot round the altar to set one there; tap it again to take it back.</p>
      <div class="ring"><div class="tab">the altar<br>(front below)</div>${ring}</div>
      <div class="cl"><button class="gr-btn soft" data-a="autoc">Set them for me</button>${clustersOk ? candleKinds.map(id => `<button class="gr-btn soft${B.kind === id ? ' on' : ''}" data-a="kind" data-id="${id}">${esc(R.D.items[id].name)} · ${cnt(id)}</button>`).join('') : ''}</div>
      ${clustersOk ? '' : `<p class="hint">Single candles only here. Clusters of 2 or 3 candles can be set from level ${R.D.levels.clustersFrom}.</p>`}`;
    rows += `<div class="gr-h">Pieces · ${nP} of ${A.pieces} places</div>`;
    for (const id of carried) if (!R.D.items[id].look) rows += tick(id);
    const missing = []; if (!nP) missing.push('a piece'); if (nC < A.candles) missing.push(`${A.candles - nC} more candle${A.candles - nC > 1 ? 's' : ''}`);
    const probs = c.problems.filter(p => !/XP|candle/.test(p) && (nP || !/needs an altar piece/.test(p)));
    gb.innerHTML = `<style>${SPOT_CSS}</style><div class="top"><div class="r1"><b>Level ${n.level}</b><span class="cnt${nP >= A.pieces ? ' full' : ''}">${nP} of ${A.pieces} pieces</span><span class="cnt${nC >= A.candles ? ' full' : ''}">${candleLine}</span></div>
      <div class="gives">${P.length ? esc(givesText(c.gives)) : 'Set pieces on the altar. What they are decides what grows.'}</div>
      ${teach.length ? `<div class="teach">While it stands, it teaches: ${esc(teach.join(', '))}</div>` : ''}
      <div class="prob">${c.ok ? '' : esc([missing.length ? 'Still to set: ' + missing.join(' and ') + '.' : '', ...probs].filter(Boolean).join(' '))}</div></div>
      <div class="sheet"><div class="list"><p class="hint">This altar holds up to ${A.pieces} pieces on its table. The pieces stay for good, and teach while they stand.</p>
      ${rows}${carried.length ? '' : '<p class="hint">You carry no altar pieces yet.</p>'}</div>
      <div class="acts"><button class="gr-btn soft" data-a="no">Not now</button><button class="gr-btn" data-a="go" ${c.ok ? '' : 'disabled'}>Raise the altar</button></div></div>`;
    host.showPieces(B.site, B);
  }
  gb.addEventListener('click', e => {
    const b = e.target.closest('[data-a]'); if (!b || !B || b.disabled) return;
    const a = b.dataset.a, id = b.dataset.id, s = st(), A = R.nextLevel(s).altar, y = (gb.querySelector('.list') || {}).scrollTop || 0;
    if (a === 'toggle') { const i = B.chosen.indexOf(id); if (i >= 0) B.chosen.splice(i, 1); else if (B.chosen.length < A.pieces) B.chosen.push(id); }
    else if (a === 'spot') { const i = +b.dataset.i, k = B.spots.indexOf(i), cnt = id => R.D.items[id].count || 1, used = B.spots.reduce((t, j) => t + cnt(B.spotItem[j] || 'candle'), 0);
      if (k >= 0) { B.spots.splice(k, 1); delete B.spotItem[i]; } else if (used + cnt(B.kind) <= A.candles) { B.spots.push(i); B.spotItem[i] = B.kind; } }
    else if (a === 'autoc') { B.spots = host.spotOrder(A.candles); B.spotItem = {}; for (const i of B.spots) B.spotItem[i] = 'candle'; }
    else if (a === 'kind') { B.kind = id; }
    else if (a === 'no') return buildClose(false);
    else if (a === 'go') return raise();
    else if (a === 'done') return buildClose(true);
    buildRender(); const l = gb.querySelector('.list'); if (l) l.scrollTop = y;
  });
  async function raise() {
    const s = st(), P = placed(), before = { io: R.stats(s, 'io'), kore: R.stats(s, 'kore') }, learningBefore = { io: R.learning(s, 'io').map(x => x.id), kore: R.learning(s, 'kore').map(x => x.id) };
    const res = R.buildAltar(s, P, { at: B.site.id });
    if (!res.ok) { gb.querySelector('.prob').textContent = res.problems.join(' '); return; }
    // the ritual: the list goes, the candles kindle, the view turns slowly round the new altar (Eleven Altars' own order)
    gb.className = 'ritual'; host.built(B.site, B, res.level); try { chime(); } catch (_) { }
    await host.ritual(B.site, B.o.fast ? 0.05 : 1.7);
    const keys = [...new Set([...Object.keys(res.gives || {}).filter(k => res.gives[k]), ...Object.keys(WORDS).filter(k => res.stats.io[k] !== before.io[k] || res.stats.kore[k] !== before.kore[k])])];
    const row = k => `<tr><td>${WORDS[k] || k}</td>${['io', 'kore'].map(w => `<td>${before[w][k]}${PCT.has(k) ? '%' : ''} → <span class="up">${res.stats[w][k]}${PCT.has(k) ? '%' : ''}</span></td>`).join('')}</tr>`;
    const nowLearning = ['io', 'kore'].map(w => { const L = R.learning(s, w).filter(x => !x.learned && !learningBefore[w].includes(x.id)); return L.length ? `<b>${NAME[w]}</b> begins to learn ${L.map(x => `${esc(x.name)} (0 of ${x.need} XP)`).join(', ')}.` : ''; }).filter(Boolean);
    const card = document.createElement('div'); card.className = 'grew';
    card.innerHTML = `<h2>Level ${res.level}</h2><div class="sub">The altar is raised. Both witches grow.</div>
      <table><tr><th></th><th>Io</th><th>Kore</th></tr>${keys.map(row).join('')}</table>
      ${nowLearning.length ? `<p class="learn">${nowLearning.join('<br>')}</p>` : ''}<button class="gr-btn" data-a="done" style="width:100%;margin-top:12px">Done</button>`;
    gb.appendChild(card); B.result = res;
  }
  function buildClose(built) {
    const b = B; B = null; gb.className = 'gone'; gb.innerHTML = '';
    if (!built) host.showPieces(b.site, null);
    host.freeCam(null); host.hold(false); host.hud(true);
    if (built) host.toast(`Level ${b.result.level}. The altar stays here.`, 3600);
    if (b.o.onClose) b.o.onClose(built);
  }

  // ---------------------------------------------------------------- the line when a level is ready (Eleven Altars' levelup.tick)
  let lineFor = 0, landFor = 0;
  function tick() {
    const s = st(), ready = R.levelReady(s), btn = document.getElementById('bGear');
    if (btn) btn.classList.toggle('ready', ready);
    const n = R.nextLevel(s), L = s.level + 1;
    if (n.needsLand) { if (landFor < L && n.needsLand !== host.land) { landFor = L; host.toast(landLine(n), 6000); } return; }   // Altars: once, plainly (not for this land's own pieces: finding them is the game)
    if (!ready || lineFor >= L) return;
    lineFor = L; try { chime(); } catch (_) { } host.toast(LINE, 4200);
  }

  return { prompt, get promptLabel() { return actLabel; }, fire, gear, buildOpen, buildClose, get building() { return !!B; }, build: () => B, tick, buildRender,
    set lineFor(v) { lineFor = v; }, set landFor(v) { landFor = v; }, levelBox, landLine };
}
