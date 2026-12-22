// Altars of Thariea (Home Isle, step 3, Dec 9, 2026; step 3b the same day): the screens for growing, shared by every land.
//
//   - the prompt: one button that shows only while a witch stands at something she can use ("Kindle the shrine",
//     "Raise the camp altar", "Set my altar", "Rest", "Take the Rabbit's Tooth"); E on a keyboard
//   - the Gear button (the one new button on the play screen) and Eleven Altars' own Gear screen (gear/screens.js, with
//     the changes in growth_patches.mjs), with this game's additions at its top and bottom: the level and its bar, the
//     witches' altar (a button to its own view), what each witch knows; and the altar pieces carried
//   - step 3b: THE ALTAR VIEW (Christopher: one altar, the witches' own, planned in the menu and set at camp). Opened from
//     the Gear screen's "Your altar" (no new button on the play screen), or at a camp altar. The altar seen close (drawn
//     by the page, host.view), its candle spots round it, its places, the pieces carried, what each gives and teaches.
//     Changing it here changes the PLAN; "Set my altar" at a raised camp altar makes the plan real (host.setHere).
//   - setting: Eleven Altars' level-up order (altars2/levelup.js): the list goes, the candles kindle, the view turns
//     round the altar, then a card with what grew, in numbers.
import { createGear } from 'ea/gear/screens.js';
import { chime, givesText as givesText0 } from 'ea/altars2/levelup.js';
import * as A from './altar_rules.js';
// "+1 flame for passives", not "+1 flames"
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
.gr-alt{display:flex;align-items:center;gap:10px;width:100%;min-height:58px;margin:0 0 8px;padding:8px 12px;border-radius:12px;border:1.5px solid rgba(240,201,122,.6);background:rgba(240,201,122,.12);color:#f6dfbc;text-align:left;font:700 18px var(--serif,Georgia,serif)}
.gr-alt span{flex:1}.gr-alt small{display:block;font:600 13.5px system-ui,sans-serif;color:#d8c8e8;margin-top:2px}.gr-alt small.not{color:#ffd27a}
.gr-alt .go{font-size:26px;color:#f0c97a}
.gr-knows{margin:0 0 4px;font-size:15px;line-height:1.45;color:#e6d8f2}
.gr-knows em{font-style:normal;color:#bfa4d8;font-size:13px}
.gr-from{font:600 12px system-ui,sans-serif;color:#bfa4d8;margin-left:6px}
/* the altar view, and setting it */
#gv,#gb{position:fixed;inset:0;z-index:16;pointer-events:none;font-family:var(--serif,Georgia,serif);color:#efe6f7}
#gv{z-index:30}
#gv .top,#gb .top{position:absolute;left:50%;transform:translateX(-50%);top:max(10px,env(safe-area-inset-top));width:min(440px,calc(100% - 20px));border-radius:16px;padding:8px 12px;background:rgba(26,12,38,.86);border:1px solid rgba(240,201,122,.4);pointer-events:auto}
#gv .r1{display:flex;align-items:center;gap:10px}
#gv .r1 b{font:700 21px var(--serif);color:#f6dfbc;flex:1}
#gv .r1 button{min-height:44px;min-width:44px;border-radius:22px;border:1.5px solid rgba(240,201,122,.6);background:rgba(42,18,54,.8);color:#f6dfbc;font:700 17px system-ui;padding:0 14px}
#gv .st{font:600 14px system-ui,sans-serif;color:#cdbbe0;margin-top:3px}#gv .st.not{color:#ffd27a}
#gv .gives{margin-top:3px;color:#ffe0a0;font-size:15.5px;min-height:19px}
#gv .prob{color:#ffb4b4;font-size:14px}
#gv .sheet{position:absolute;left:50%;transform:translateX(-50%);bottom:0;width:min(460px,100%);max-height:54vh;display:flex;flex-direction:column;background:rgba(26,12,38,.96);border:1px solid rgba(240,201,122,.4);border-bottom:0;border-radius:18px 18px 0 0;pointer-events:auto;padding-bottom:env(safe-area-inset-bottom)}
#gv .list{overflow:auto;padding:8px 12px 4px;overscroll-behavior:contain}
#gv .hint{margin:0 2px 8px;font-size:14px;color:#cdbbe0;line-height:1.3}
#gv .acts{display:grid;grid-template-columns:1fr;gap:8px;padding:8px 12px 12px;border-top:1px solid rgba(240,201,122,.18)}
#gv .acts.two{grid-template-columns:1fr 1.4fr}
#gv .row.on{border-color:#f0c97a;background:rgba(240,201,122,.16)}
#gv .row .tick{flex:none;width:34px;height:34px;border-radius:17px;border:1.5px solid rgba(240,201,122,.5);display:grid;place-items:center;font:700 18px system-ui;color:#f0c97a}
#gv .row.on .tick{background:#f0c97a;color:#2a1240}
#gv .lrn{display:block;font:600 12.5px system-ui,sans-serif;color:#9fe0b0;margin-top:2px}
#gv .ring{position:relative;width:236px;height:196px;margin:2px auto 6px}
#gv .ring .tab{position:absolute;left:78px;top:70px;width:80px;height:46px;border-radius:8px;background:rgba(240,201,122,.14);border:1px solid rgba(240,201,122,.4);font:600 11px system-ui;color:#cdbbe0;display:grid;place-items:center;text-align:center}
#gv .ring .sp{position:absolute;width:44px;height:44px;margin:-22px 0 0 -22px;border-radius:22px;border:1.5px dashed rgba(240,201,122,.55);background:rgba(42,18,54,.85);color:#f0c97a;font:700 18px system-ui}
#gv .ring .sp.on{border-style:solid;background:#f0c97a;color:#2a1240}
#gv .cl{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin:0 0 8px}#gv .cl .gr-btn{min-height:44px;padding:0 14px;font-size:15px}
#gv .cl .gr-btn.on{background:rgba(240,201,122,.45)}
@media(min-aspect-ratio:1/1){#gv .sheet{left:auto;right:max(12px,env(safe-area-inset-right));transform:none;top:12px;bottom:12px;max-height:none;width:min(440px,46vw);border-radius:18px;border-bottom:1px solid rgba(240,201,122,.4)}
  #gv .top{left:12px;transform:none;width:min(440px,calc(100% - min(440px,46vw) - 36px))}#gb .grew{left:12px;transform:none;width:min(440px,calc(100% - 24px))}}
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

// host: { R, st(), toast(msg, ms), pause(), resume(), hud(on), freeCam(view|null), hold(on), witchesAt(site),
//         view: { open(plan), show(plan), close() } (the altar drawn in the menu), spots() (candle spots, altar space),
//         spotR, camp() (the camp altar she stands at, or null), setHere(site, plan, o) (the set altar drawn there),
//         ritual(site, secs), saved(why) }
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

  // ---------------------------------------------------------------- the Gear screen (Eleven Altars'), with the level and the altar at its top
  function barLine() {
    const s = st(), b = A.barOf(s);
    if (b.last === 'great') return `The bar stops at level ${s.level} on Home Isle: the great altar must be lit to grow. XP still teaches.`;
    if (b.last === 'end') return `Level ${s.level}: as far as the build goes.`;
    return `${b.toGo} XP more to level ${s.level + 1}.`;
  }
  function levelBox() {
    const s = st(), b = A.barOf(s);
    const bl = host.bossLine ? host.bossLine() : '';
    return `<div class="gr-lv"><b>Level ${s.level}</b><span>${s.xp} XP · ${esc(barLine())}</span><i><b style="width:${Math.round(b.k * 100)}%"></b></i>${bl ? `<span class="gr-boss" style="display:block;font-size:13px;color:#b9a9cf;margin-top:3px">${esc(bl)}</span>` : ''}</div>`;
  }
  // how strong a spell is, as small dots: a filled one for each form she has (two of three: ●●○)
  const pips = (n, of) => of > 1 ? `<span class="gr-pips" aria-label="form ${n} of ${of}">${'●'.repeat(n)}${'○'.repeat(of - n)}</span>` : '';
  // the one line under "Your altar": set, or not set yet
  function altarLine() {
    const s = st(), al = A.setAltar(s), n = al ? al.pieces.filter(p => !A.isCandle(p.item)).length : 0, c = al ? al.pieces.filter(p => A.isCandle(p.item)).reduce((t, p) => t + A.count(p.item), 0) : 0;
    if (A.planDiffers(s)) return `<small class="not">Not set yet. Set it at a camp altar.</small>`;
    return `<small>Set: ${n} piece${n === 1 ? '' : 's'} and ${c} candle${c === 1 ? '' : 's'}</small>`;
  }
  const altarButton = () => `<button class="gr-alt" data-gv="open"><span>Your altar${altarLine()}</span><span class="go">›</span></button>`;
  function knows(who) {
    const s = st(), w = s.witches[who], ids = [...new Set([...R.D.witches[who].knows, ...w.learned])];
    // (Dec 21: thirteen spells that grow) one line for each spell: how strong it is now, what it does, and what makes it
    // stronger next, if that waits in a land they have reached
    const teacher = a => { for (const T of [R.D.items, R.D.gear]) for (const [k, I] of Object.entries(T)) if ((I.teaches || I.abilities || []).includes(a)) return I.name; return null; };
    const row = (name, step, forms) => { const next = forms.slice(step).find(f => f.by), a = next && next.by, A2 = a && R.D.abilities[a], t = a && teacher(a);
      const more = t ? ` <em>Stronger from ${esc(t)}${w.progress[a] ? ` (${Math.floor(w.progress[a])} of ${A2.learn[who]} XP)` : ''}${next.says ? ': ' + esc(next.says) : ''}.</em>` : '';
      return `<p class="gr-knows"><b>${esc(name)}</b> ${pips(step, forms.length)}${forms[step - 1].says ? ' ' + esc(forms[step - 1].says) + '.' : ''}${more}</p>`; };
    let sp = '';
    for (const [id, S] of Object.entries(R.D.spells.spells)) if (S.who === who && A.stepOf(s, who, id)) sp += row(R.D.abilities[id].name, A.stepOf(s, who, id), S.forms);
    sp += row('Blade', A.bladeStep(s, who), R.D.spells.blade[who]);
    const by = ids.map(a => R.D.abilities[a]).filter(a => a && (a.kind === 'passive' || a.kind === 'field'));
    return `<div class="gr-h">${NAME[who]}'s spells</div>${sp}<div class="gr-h">${NAME[who]} also knows (for good)</div><p class="gr-knows">${by.map(a => esc(a.name) + (a.kind === 'passive' ? ` <em>helper, ${a.cost} flames</em>` : '')).join(' · ')}</p>`;
  }
  function piecesCarried() {
    const s = st(), list = Object.entries(s.held || {}).filter(([, n]) => n > 0), on = new Set((A.setAltar(s) || { pieces: [] }).pieces.map(p => p.item));
    let h = `<div class="gr-h">Altar pieces carried</div>`;
    if (!list.length) return h + `<p class="gr-sub">None yet. Pieces wait at the camp altars and in the island's old places.</p>`;
    for (const [id] of list) h += pieceRow(id, on.has(id) ? '<span class="gr-from">on your altar</span>' : '');
    return h;
  }
  // Altars (Dec 9): a cluster of candles says how many it counts as, and from which level it can be set
  const clusterWords = I => `A cluster of ${I.count} candles. Clusters can be set on an altar from level ${R.D.levels.clustersFrom}.`;
  // what a piece teaches, with how far each witch is: "Lunar Mend: Io 12 of 40 XP" / "Io: hers for good"
  function teachWords(id) {
    const I = R.D.items[id], s = st(); if (I && A.isCandle(id) && A.count(id) > 1) return clusterWords(I);
    if (!I || !(I.teaches || []).length) return 'Teaches nothing';
    return 'Teaches ' + I.teaches.map(a => { const T = R.D.abilities[a], l = T.learn || {}, ws = Object.keys(l);
      return `<b>${esc(T.name)}</b> (${ws.map(k => R.isLearned(s, k, a) ? `${NAME[k]}: hers for good` : `${NAME[k]} ${Math.floor(s.witches[k].progress[a] || 0)} of ${l[k]} XP`).join(', ')})`; }).join(', ');
  }
  function pieceRow(id, extra, tick) {
    const I = R.D.items[id], K = R.D.pieces[I.kind], done = A.pieceLearned(st(), id);
    return `<div class="gr-row${tick ? ' row' + (tick.on ? ' on' : '') : ''}" ${tick ? `data-v="toggle" data-id="${id}" role="button"` : ''} style="min-height:58px"><span class="t"><span class="k">${KIND_WORD[I.kind] || K.name} · ${esc(givesText(K.gives))}${extra || ''}</span><span class="n">${esc(I.name)}</span><span class="g">${teachWords(id)}</span>${done ? '<span class="lrn">Learned: keep it for its strength, or make room.</span>' : ''}</span>${tick ? `<span class="tick">${tick.on ? '✓' : '+'}</span>` : ''}</div>`;
  }
  // a spell on the learning list says where it comes from until it is hers for good
  function learnNote(who, a) {
    if (a.done) return '';
    const t = A.teaching(st(), who).find(x => x.id === a.id);
    return `<span class="gr-from">${t && t.from === 'altar' ? 'from the altar' : 'from what she wears'}</span>`;
  }
  const gear = createGear(R, st, {
    header: who => levelBox() + altarButton() + knows(who),
    footer: () => piecesCarried(),
    learnNote,
    onChange: () => host.onChange && host.onChange(),
    onWear: (who, slot, id) => host.onWear && host.onWear(who, slot, id),
    pause: () => host.pause(), resume: () => host.resume(),
  });
  gear.el.addEventListener('click', e => { const b = e.target.closest('[data-gv]'); if (b) { e.stopPropagation(); viewOpen({}); } }, true);

  // ---------------------------------------------------------------- the altar view (step 3b)
  const gv = document.createElement('section'); gv.id = 'gv'; gv.className = 'gone'; document.body.appendChild(gv);
  for (const ev of ['touchstart', 'touchmove', 'mousedown', 'wheel']) gv.addEventListener(ev, e => { if (e.target.closest('.top,.sheet')) e.stopPropagation(); }, { passive: true });
  let V = null;          // { kind: the candle piece a tapped spot gets, camp: the camp altar she stands at (or null), msg }
  function viewOpen(o = {}) {
    if (V) return;
    const s = st(); V = { kind: 'candle', camp: o.camp || null, msg: '', onClose: o.onClose };
    if (!o.camp) gear.el.classList.add('gr-gone');
    else { host.hold(true); host.pause(); }      // at a camp altar: the game waits while the altar is drawn in its own view
    host.hud(false); host.view.open(s.plan); gv.className = ''; viewRender();
  }
  function viewClose() {
    const v = V; if (!v) return; V = null; gv.className = 'gone'; gv.innerHTML = ''; host.view.close();
    host.hud(true);
    if (!v.camp) { gear.el.classList.remove('gr-gone'); gear.render(); } else { host.hold(false); host.resume(); }
    if (v.onClose) v.onClose();
  }
  function viewRender() {
    const s = st(), L = s.level, AL = A.allows(L), plan = s.plan, c = A.checkPlan(s), nC = plan.candles.reduce((t, x) => t + A.count(x.item), 0), nP = plan.pieces.length;
    const differs = A.planDiffers(s), spots = host.spots(), fl = R.D.pieces.candle.gives.flames;
    const carried = Object.entries(s.held || {}).filter(([id, k]) => k > 0 && !A.isCandle(id)).map(([id]) => id);
    const clustersOk = L >= (R.D.levels.clustersFrom || 1e9);
    const candleKinds = Object.keys(R.D.items).filter(id => A.isCandle(id) && !R.D.items[id].hidden && (R.D.items[id].always || (s.held || {})[id] > 0));
    const at = i => plan.candles.find(x => x.spot === i);
    const ring = spots.map((sp, i) => { const x = 118 + sp.x / host.spotR * 92, y = 93 + sp.z / host.spotR * 76, cd = at(i), k = cd ? A.count(cd.item) : 0;
      return `<button class="sp${cd ? ' on' : ''}" data-v="spot" data-i="${i}" style="left:${x.toFixed(0)}px;top:${y.toFixed(0)}px" aria-label="Candle spot ${i + 1}">${cd ? (k > 1 ? k : '✓') : ''}</button>`; }).join('');
    const status = !A.setAltar(s) ? 'Not set yet. Set it at a camp altar.' : differs ? 'Changed here, not set yet. Set it at a camp altar.' : 'This is your altar as it stands set.';
    let rows = `<div class="gr-h">Candles · ${nC} of ${AL.candles} · +${fl} flames each</div>
      <p class="hint">Level ${L} takes ${AL.candles} candle${AL.candles > 1 ? 's' : ''}, earned with the level. Tap a spot round the altar to stand one there; tap it again to take it away.</p>
      <div class="ring"><div class="tab">the altar<br>(front below)</div>${ring}</div>
      <div class="cl"><button class="gr-btn soft" data-v="autoc">Stand them for me</button>${clustersOk ? candleKinds.map(id => `<button class="gr-btn soft${V.kind === id ? ' on' : ''}" data-v="kind" data-id="${id}">${A.count(id) > 1 ? A.count(id) + ' together' : 'Single'}</button>`).join('') : ''}</div>
      ${clustersOk ? '' : `<p class="hint">Single candles only here. Clusters of 2 or 3 candles can stand from level ${R.D.levels.clustersFrom}.</p>`}`;
    rows += `<div class="gr-h">Pieces · ${nP} of ${AL.pieces} places</div>`;
    if (!carried.length) rows += `<p class="hint">You carry no altar pieces yet. They wait at the camp altars and in the island's old places.</p>`;
    for (const id of carried) rows += pieceRow(id, '', { on: plan.pieces.includes(id) });
    const camp = V.camp, canSet = camp && c.ok && (differs || !A.setAltar(s));
    gv.innerHTML = `<div class="top"><div class="r1"><b>Your altar · Level ${L}</b><button data-v="back" aria-label="Back">${camp ? 'Close' : 'Back'}</button></div>
      <div class="st${differs ? ' not' : ''}">${esc(status)}</div>
      <div class="gives">${esc(givesText(c.gives))}</div>
      <div class="prob">${V.msg ? esc(V.msg) : c.ok ? '' : esc(c.problems.join(' '))}</div></div>
      <div class="sheet"><div class="list"><p class="hint">Your one altar holds ${AL.pieces} pieces at level ${L}. Nothing is used up: take a piece off or put it back whenever you like. Pieces teach while the altar stands set with them.</p>${rows}</div>
      ${camp ? `<div class="acts two"><button class="gr-btn soft" data-v="back">Not now</button><button class="gr-btn" data-v="set" ${canSet ? '' : 'disabled'}>Set my altar here</button></div>` : ''}</div>`;
    V.msg = '';
    host.view.show(s.plan);
  }
  gv.addEventListener('click', e => {
    const b = e.target.closest('[data-v]'); if (!b || !V || b.disabled) return;
    const a = b.dataset.v, id = b.dataset.id, s = st(), plan = s.plan, AL = A.allows(s.level), y = (gv.querySelector('.list') || {}).scrollTop || 0;
    if (a === 'toggle') { const i = plan.pieces.indexOf(id); if (i >= 0) plan.pieces.splice(i, 1); else if (plan.pieces.length < AL.pieces) plan.pieces.push(id); else V.msg = `The altar holds ${AL.pieces} pieces at level ${s.level}: take one off first.`; }
    else if (a === 'spot') { const i = +b.dataset.i, k = plan.candles.findIndex(x => x.spot === i), used = plan.candles.reduce((t, x) => t + A.count(x.item), 0);
      if (k >= 0) plan.candles.splice(k, 1); else if (used + A.count(V.kind) <= AL.candles) plan.candles.push({ spot: i, item: V.kind }); else V.msg = `Level ${s.level} takes ${AL.candles} candle${AL.candles > 1 ? 's' : ''}: take one away first.`; }
    else if (a === 'autoc') { plan.candles = []; A.fillCandles(s, true); }
    else if (a === 'kind') { V.kind = id; }
    else if (a === 'back') return viewClose();
    else if (a === 'set') { const camp = V.camp; viewClose(); return setAt(camp); }
    viewRender(); const l = gv.querySelector('.list'); if (l) l.scrollTop = y;
    host.onChange && host.onChange();
  });

  // ---------------------------------------------------------------- setting the altar at a camp altar
  const gb = document.createElement('section'); gb.id = 'gb'; gb.className = 'gone'; document.body.appendChild(gb);
  for (const ev of ['touchstart', 'touchmove', 'mousedown', 'wheel']) gb.addEventListener(ev, e => { if (e.target.closest('.grew')) e.stopPropagation(); }, { passive: true });
  let B = null;
  async function setAt(site, o = {}) {
    const s = st(), before = { io: R.stats(s, 'io'), kore: R.stats(s, 'kore') }, learningBefore = { io: R.learning(s, 'io').map(x => x.id), kore: R.learning(s, 'kore').map(x => x.id) };
    const res = o.result || A.setPlan(s, site.id);
    if (!res.ok) { host.toast((res.problems || []).join(' '), 4200); if (o.result) { host.freeCam(null); host.hold(false); host.hud(true); } return false; }      // (Dec 22, 2026: a great altar lit while the plan could not be set held the game for good)
    B = { site, res, o };
    host.hold(true); host.hud(false); host.witchesAt(site); host.freeCam(site.view());
    gb.className = ''; gb.innerHTML = '';
    host.setHere(site); host.saved && host.saved(o.why || 'set');
    try { chime(); } catch (_) { }
    await host.ritual(site, o.fast ? 0.05 : (o.secs || 1.7));
    const now = res.stats, was = o.before || before;
    const row = k => `<tr><td>${WORDS[k] || k}</td>${['io', 'kore'].map(w => `<td>${was[w][k]}${PCT.has(k) ? '%' : ''} → <span class="up">${now[w][k]}${PCT.has(k) ? '%' : ''}</span></td>`).join('')}</tr>`;
    const changed = Object.keys(WORDS).filter(k => now.io[k] !== was.io[k] || now.kore[k] !== was.kore[k]);
    const nowLearning = ['io', 'kore'].map(w => { const L = R.learning(s, w).filter(x => !x.learned && !learningBefore[w].includes(x.id)); return L.length ? `<b>${NAME[w]}</b> begins to learn ${L.map(x => `${esc(x.name)} (${Math.floor(x.have)} of ${x.need} XP)`).join(', ')}.` : ''; }).filter(Boolean);
    const card = document.createElement('div'); card.className = 'grew';
    card.innerHTML = `<h2>${o.title || 'Your altar is set'}</h2><div class="sub">${o.sub || 'It stands set here, and goes with you to every camp altar.'}</div>
      ${changed.length ? `<table><tr><th></th><th>Io</th><th>Kore</th></tr>${changed.map(row).join('')}</table>` : '<p class="learn">Their numbers stay the same.</p>'}
      ${nowLearning.length ? `<p class="learn">${nowLearning.join('<br>')}</p>` : ''}<button class="gr-btn" data-a="done" style="width:100%;margin-top:12px">Done</button>`;
    gb.appendChild(card);
    return true;
  }
  gb.addEventListener('click', e => { const b = e.target.closest('[data-a="done"]'); if (b && B) setClose(); });
  function setClose() {
    const b = B; B = null; gb.className = 'gone'; gb.innerHTML = '';
    host.freeCam(null); host.hold(false); host.hud(true);
    if (b.o.onClose) b.o.onClose();
  }

  // ---------------------------------------------------------------- every few frames: the Gear button's mark
  function tick() {
    const s = st(), btn = document.getElementById('bGear');
    if (btn) btn.classList.toggle('ready', A.planDiffers(s));
  }

  return { prompt, get promptLabel() { return actLabel; }, fire, gear, tick, viewOpen, viewClose, viewRender, setAt, setClose,
    get viewing() { return !!V; }, get setting() { return !!B; }, get building() { return !!V || !!B; }, levelBox, barLine };
}
