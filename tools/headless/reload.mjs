// a page opened again: node reload.mjs game preset state.json hashFromState.json
import fs from 'fs'; import { openPage } from './page.mjs';
const [file, which, sf, hf] = process.argv.slice(2), st = JSON.parse(fs.readFileSync(sf)), hs = JSON.parse(fs.readFileSync(hf)); const [w, h] = which === 'phone' ? [412, 915] : [1100, 620];
const p = await openPage(file, { query: '?test&preset=' + which, hash: hs.hash, w, h, touch: which === 'phone', storage: st.storage }); await p.ready(200); const M = __M(); for (let i = 0; i < 10; i++) M.frame(0.1);
const G = M.growth; const { giftSpells } = { }; console.log(JSON.stringify({ land: window.__ALTARS_GAME.land, which, loaded: !!G.loaded, level: G.st.level, gifts: G.st.gifts, k: G.summary().k, bloom: M.marks && M.marks.wave ? M.marks.wave.value : undefined, castGift: G.cast && G.cast.gift ? G.cast.gift() : (M.cast && M.cast.gift ? M.cast.gift() : null), errors: p.errors })); process.exit();
