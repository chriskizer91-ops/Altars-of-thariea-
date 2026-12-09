"""retake3b.py: Home Isle step 3b: three sheet pictures taken on their own, framed to show what their captions say: the great
altar at level 2 (two candles standing, the third holder empty), the game opened again after saving (save-reopened.jpg)
and storage refused (save-refused.jpg). Overwrites those in docs/home-isle/step-3b/screenshots/.
    python3 -I tests/home-isle/retake3b.py"""
import sys, os, glob, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from drive import Isle, PAGE
SH = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'docs', 'home-isle', 'step-3b', 'screenshots') + '/'
RUN = '(n) => { const M = __M(); M.S.noDraw = true; for (let i = 0; i < n; i++) M.frame(1 / 30); M.S.noDraw = false; }'
QUIET = "() => { const G = __M().growth, t = document.getElementById('toast'); G.toastQ.length = 0; G.toastT = 0; t.style.transition = 'none'; t.classList.remove('on'); void t.offsetWidth; t.style.transition = ''; }"
# 1. the great altar at level 2: two candles stand, one holder empty (framed on the three holders)
with Isle('phone', (412, 915), touch=True, mobile=True, extra='&level=2') as m:
    m.js('''() => { const M = __M(), G = M.growth, g = G.great; M.park(g.x + Math.sin(g.rot) * 6.2, g.z + Math.cos(g.rot) * 6.2, g.rot + Math.PI); }'''); m.js(RUN, 10)
    p = m.js('() => __M().growth.ui.promptLabel'); m.pg.tap('#gAct'); m.js(RUN, 10); m.js(QUIET)
    print('prompt', p, m.js('() => __M().growth.summary().great'))
    m.js('''() => { const M = __M(), g = M.growth.great, c = Math.cos(g.rot), n = Math.sin(g.rot), y = g.y + g.model.floor.y; M.S.freeCam = { pos: [g.x + n * 10.5, y + 3.4, g.z + c * 10.5], look: [g.x + n * 2.4, y + 0.3, g.z + c * 2.4] }; M.S.hideWitches = true; M.S.t = 1000; }''')
    f = glob.glob(SH + 'phone-*-great-altar-one-holder-empty.jpg')[0]; m.shot(f, 6); print('wrote', f, m.errors)
# 2. saved, closed, opened again: the altar set on the camp altar, seen
with Isle('phone', (412, 915), touch=True, mobile=True, extra='') as m:
    m.js('''() => { const G = __M().growth, s = G.sites.find(s => s.id === 'home-lesser-1'); s.raised = true; s.model.raise(1); G.st.held.lilacBlossom = 1; G.st.plan.pieces = ['lilacBlossom']; G.A.setPlan(G.st, s.id); G.A.gain(G.st, 15); const M = __M(); M.park(s.x + Math.sin(s.rot) * 2.5, s.z + Math.cos(s.rot) * 2.5, s.rot + Math.PI); G.save('test'); }''')
    m.pg.goto('file://' + PAGE + '?test&preset=phone'); m.pg.wait_for_function('window.__ready === true', timeout=900000, polling=1000)
    m.js(RUN, 40)
    m.js('''() => { const M = __M(), s = M.growth.sites.find(s => s.id === 'home-lesser-1'), c = Math.cos(s.rot), n = Math.sin(s.rot), y = s.y + s.model.top.y; M.S.camYaw = s.rot + Math.PI; M.S.camPitch = 0.3; M.S.camDist = 4.5; M.S.t = 1000; M.S.snap = true; }''')
    m.js(RUN, 4); m.step(3)
    m.pg.screenshot(path=SH + 'save-reopened.jpg', type='jpeg', quality=86); print('reopened', m.js('() => __M().growth.summary().loaded'), m.js("() => document.getElementById('toast').textContent"), m.errors)
# 3. storage refused: the line on screen
REFUSE = "Object.defineProperty(window, 'localStorage', { get() { throw new Error('storage refused (test)'); } });"
with Isle('phone', (412, 915), touch=True, mobile=True, extra='', init=REFUSE) as m:
    m.js("() => { __M().growth.told.tip = 1; }")
    for i in range(40):
        m.js(RUN, 10)
        if 'will not let' in m.js("() => document.getElementById('toast').classList.contains('on') ? document.getElementById('toast').textContent : ''"): break
    m.step(2); m.pg.screenshot(path=SH + 'save-refused.jpg', type='jpeg', quality=86); print('refused', m.js("() => document.getElementById('toast').textContent"))
