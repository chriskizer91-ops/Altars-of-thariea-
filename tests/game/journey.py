# journey.py: the whole game (build/altars-of-thariea.html) from the start screen to the ending, in the test browser,
# one land after another, every trip made by the land's own "Sail on" button (Noi's ship: the page loads again and the next
# land opens with what the witches carry). In each land the level climb is done by the land's own test shortcut
# (growth.quickLevel: the camp altars raised and set, the rites counted done, the land's gate boss counted beaten at
# Medium, the great altar lit), because walking every land in a software-drawn browser would take days. The walking, the
# rites and the fights themselves are each land's own tests (tests/<land>/). This checks what only the whole game can:
# that every land opens from the one file, that what is carried arrives (level, XP, pieces, spells, bosses beaten, the
# setting cap), and that nothing errors on the way.
# Usage: python3 -I tests/game/journey.py laptop|phone [first land] [last land]
import os, sys, time, json
from playwright.sync_api import sync_playwright
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
PAGE = os.environ.get('GAME_PAGE', os.path.join(R, 'build', 'altars-of-thariea.html'))
OUT = os.path.join(R, 'docs', 'game', 'pictures'); os.makedirs(OUT, exist_ok=True)
LANDS = ['home-isle', 'mirrormere', 'bogmire', 'heartwood', 'northwood', 'harvest', 'stormwall', 'frostcrown', 'mesas', 'glass', 'heartisle']
which = sys.argv[1] if len(sys.argv) > 1 else 'laptop'
first = sys.argv[2] if len(sys.argv) > 2 else 'home-isle'
last = sys.argv[3] if len(sys.argv) > 3 else 'heartisle'
SIZE = {'laptop': dict(viewport={'width': 1366, 'height': 768}), 'phone': dict(viewport={'width': 412, 'height': 915}, is_mobile=True, has_touch=True, device_scale_factor=1)}[which]
LOG = os.path.join(R, 'docs', 'game', 'journey-' + which + '.json')
res = {'which': which, 'lands': [], 'errors': []}
def save(): json.dump(res, open(LOG, 'w'), indent=1)
t0 = time.time()
def log(*a): print(round(time.time() - t0), *a, flush=True)

ARRIVED = '''(() => { const G = __M().growth, s = G.summary(), J = G.journey || {};
  return { level: s.level, xp: s.xp, by: s.arrived && s.arrived.by, pieces: Object.keys(s.held).filter(k => s.held[k] > 0).length,
    io: s.learned.io.length, kore: s.learned.kore.length, beaten: J.beaten || null, lowest: J.lowest || null, lands: J.lands || null,
    problems: (G.arriveProblems || []).slice(0, 6), greatLit: s.greatLit }; })()'''
FINISH = '''(() => { const G = __M().growth, out = { quick: 0, forced: [] };
  for (let i = 0; i < 40; i++) { const r = G.quickLevel(); out.quick++; if (!r) break; }
  const GS = () => G.greatState ? G.greatState() : { lit: !!((G.st.great || {}).home), missing: G.wraithBeaten ? [{ what: 'level', line: 'the bar' }] : [{ what: 'wraith', line: 'the Blight Wraith (Home Isle)' }] };
  let gs = GS();
  for (let round = 0; round < 3 && !gs.lit; round++) {
    for (const m of gs.missing || []) {
      if (m.what === 'rite') { G.quickRites(); out.forced.push('rite'); continue; }
      if (m.what === 'level') continue;
      if (m.what === 'wraith') { G.wraithBeaten = true; out.forced.push('wraith'); continue; }
      G[m.what + 'Cut'] = true; G[m.what + 'Beaten'] = true; G.bosses = { ...(G.bosses || {}), [m.what]: (G.bosses || {})[m.what] || 'medium' };
      out.forced.push(m.what);
    }
    for (let i = 0; i < 10; i++) { if (!G.quickLevel()) break; }
    gs = GS();
  }
  out.lit = !!gs.lit; out.missing = (gs.missing || []).map(m => m.what + ': ' + m.line);
  const s = G.summary(); out.level = s.level; out.xp = s.xp; out.bosses = G.bosses || null;
  return out; })()'''

with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', headless=True, args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-webgl'])
    ctx = b.new_context(**SIZE); pg = ctx.new_page()
    errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
    q = '?test&creatures&fights&preset=' + which
    if first == 'home-isle':
        pg.goto('file://' + PAGE + q, timeout=300000, wait_until='load')
        pg.wait_for_selector('#menu button', timeout=180000)
        try: localStorage_cleared = pg.evaluate('(() => { const n = []; for (let i = 0; i < localStorage.length; i++) n.push(localStorage.key(i)); n.forEach(k => localStorage.removeItem(k)); sessionStorage.clear(); return n.length; })()')
        except Exception as e: localStorage_cleared = str(e)
        pg.reload(wait_until='load'); pg.wait_for_selector('#menu button', timeout=180000)
        res['start'] = {'buttons': pg.eval_on_selector_all('#start button', 'bs => bs.map(b => b.innerText.replace(/\\n/g, " / "))'), 'cleared': localStorage_cleared}
        log('start screen', res['start'])
        pg.click('#menu button')
    else:
        pg.goto('file://' + PAGE + q + '#go=' + first, timeout=300000, wait_until='commit')
    i0, i1 = LANDS.index(first), LANDS.index(last)
    for land in LANDS[i0:i1 + 1]:
        r = {'land': land}; res['lands'].append(r); t1 = time.time()
        pg.wait_for_function('window.__ready === true && window.__ALTARS_GAME && window.__ALTARS_GAME.land === ' + json.dumps(land), timeout=600000, polling=2000)
        r['ready'] = round(time.time() - t1, 1); r['hash'] = pg.evaluate('location.hash.slice(0, 40)')
        # the scene fades in from black over its first seconds; let a few seconds of game time pass before the picture
        # (the browser here draws about one frame a second and each frame counts at most 0.05 s, so step the land on by hand)
        try: r['drawn'] = pg.evaluate('(() => { const M = __M(); for (let i = 0; i < 10 && M.S.t < 4; i++) M.frame(0.5); return Math.round(M.S.t * 10) / 10; })()')
        except Exception as e: r['drawn'] = str(e)[:120]
        time.sleep(1)
        r['arrived'] = pg.evaluate(ARRIVED); log(land, 'arrived', r['arrived'])
        pg.screenshot(path=os.path.join(OUT, '%s-%02d-%s-arrive.jpg' % (which, LANDS.index(land) + 1, land)), type='jpeg', quality=78, timeout=300000)
        r['finish'] = pg.evaluate(FINISH); log(land, 'finish', r['finish'])
        pg.evaluate('__M().growth.endCard()')
        btn = '#gEndAgain' if land == 'heartisle' else '#gEndSail'
        if land == 'heartisle':
            # the ending is four cards: the numbers, Noi's deck, the flight home, then the star with Play again
            r['endingCards'] = []
            for k in range(3):
                pg.wait_for_selector('#gEndNext', timeout=120000); time.sleep(1.5)
                r['endingCards'].append(pg.evaluate('document.getElementById("gEnd").innerText.replace(/\\s+/g, " ").slice(0, 400)'))
                log(land, 'ending card', k + 1, r['endingCards'][-1][:140])
                pg.screenshot(path=os.path.join(OUT, '%s-11-heartisle-ending-%d.jpg' % (which, k + 1)), type='jpeg', quality=78, timeout=300000)
                pg.click('#gEndNext')
        pg.wait_for_selector(btn, timeout=120000)
        r['endCard'] = pg.evaluate('(() => { const b = document.querySelector(%s); let d = b; while (d && d.parentElement && d.parentElement !== document.body) d = d.parentElement; return (d || b).innerText.replace(/\\s+/g, " ").slice(0, 400); })()' % json.dumps(btn))
        log(land, 'end card', r['endCard'][:160])
        time.sleep(2)
        pg.screenshot(path=os.path.join(OUT, '%s-%02d-%s-end.jpg' % (which, LANDS.index(land) + 1, land)), type='jpeg', quality=78, timeout=300000)
        r['errors'] = errs[:]; errs.clear(); r['seconds'] = round(time.time() - t1, 1); save()
        if land == 'heartisle':
            # Play again: in test mode it only clears the saves; then open the Home Isle the way the button does in play
            pg.click(btn); time.sleep(1)
            r['playAgain'] = pg.evaluate('(() => { const n = []; for (let i = 0; i < localStorage.length; i++) n.push(localStorage.key(i)); return n; })()')
            pg.evaluate("window.__ALTARS_GAME.go('home-isle', '')")
            pg.wait_for_function('window.__ready === true && window.__ALTARS_GAME && window.__ALTARS_GAME.land === "home-isle"', timeout=600000, polling=2000)
            time.sleep(1)
            r['homeAgain'] = pg.evaluate('(() => { const s = __M().growth.summary(); return { level: s.level, xp: s.xp, by: s.arrived && s.arrived.by }; })()')
            log('home again', r['homeAgain'], 'saves left', r['playAgain'])
            pg.screenshot(path=os.path.join(OUT, '%s-12-home-again.jpg' % which), type='jpeg', quality=78, timeout=300000)
            r['errors'] += errs[:]; errs.clear(); save()
        if land == last or land == 'heartisle': break
        pg.click(btn)
    res['seconds'] = round(time.time() - t0, 1); save()
    b.close()
log('done', LOG)
