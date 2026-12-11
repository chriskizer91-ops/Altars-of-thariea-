"""wraith_balance.py: Home Isle, step 4 (Dec 11, the coordinator's mend 1): is the Blight Wraith the island's one hard
fight in truth? Three players fight it, each three times, by taps on the fight's own menu (Phone, level 3):
  blade     Blade on every turn (what a player who read only "Blade" might do)
  cards     what the cards say: spells wear the thread down; when it frays, Blade; Lunar Mend when a witch's light is
            under 45; Bramble Cradle (her guard) when a witch is under 70 and no thorns are up
  careless  spells and Blade as the cards say, but never heals and never guards
For each: won or lost, witch turns, taps, seconds of play, how far down the two witches' light was at the worst moment (worst) and at the end (netLost: what is
missing from their two lights together at the end), the light lost in all (both witches, % of their light; a
heal gives some back, so this counts every blow: the sum of both witches' losses over their two lights together, 200), heals and guards. Checks: (a) Blade alone does not win quickly;
(b) the card player wins, at the worst moment 40 to 70% down on the two witches' light together (a heal gives light
back, so the end alone depends on when she healed; every blow taken is in lightLost),
healing or guarding at least once; (c) the careless player can lose.
Writes results-wraith-balance.json and a turn-by-turn log of one card player's fight."""
import json, os, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from drive import Isle
HERE = os.path.dirname(os.path.abspath(__file__))
RUN = '(n) => { const M = __M(); M.S.noDraw = true; for (let i = 0; i < n; i++) M.frame(1 / 30); M.S.noDraw = false; }'
SUM = "() => __M().fight().summary()"
RUNS = int(os.environ.get('WB_RUNS', '3'))
res = {'checks': [], 'runs': {}}
def check(name, ok, got=None):
    res['checks'].append({'name': name, 'pass': bool(ok), 'got': got}); print(('ok  ' if ok else 'FAIL') + ' ' + name, '' if ok else json.dumps(got)[:500], flush=True)
with Isle('phone', (412, 915), touch=True, mobile=True, extra='&fights&level=3') as m:
    T = lambda c, a=None: m.js(c, a)
    T(RUN, 10)
    def fight(policy):
        T("() => { const M = __M(), F = M.fight(), w = F.wraith; F.fast = true; w.beaten = false; M.growth.wraithBeaten = false; w.state = 'dormant'; w.m.root.visible = false; for (const x of [M.player, M.ally]) { x.light = 100; x.faint = 0; } M.park(w.x + 16, w.z + 4, -1.3); F.events = []; F.start('wraith'); }")
        time.sleep(0.3); T(RUN, 6)
        t0 = T("() => __M().S.t"); taps = 0; turns = 0; heals = 0; guards = 0; log = []; last = [100, 100]; worst = 0
        for k in range(3000):
            s = T(SUM)
            if not s['open']: break
            if s['heroes']: last = [h['light'] for h in s['heroes']]; worst = max(worst, (200 - sum(max(0, x) for x in last)) / 2)
            if s['menu'] and T("() => !document.getElementById('ffMenu').classList.contains('gone')"):
                turns += 1; who = s['menu']
                st = T("() => { const F = __M().fight(), u = F.foes[0]; return { frayed: !!u.frayed, thorns: !!(F.thorns && F.thorns.turns > 0), hp: Math.round(u.hp), left: u.threadsLeft ?? u.threads }; }")
                low = min(h['light'] for h in s['heroes'] if not h['down'])
                can = lambda sp: T("(s) => !!document.querySelector('#ffMenu button[data-sp=\"' + s + '\"]:not([disabled])')", sp)
                if policy == 'blade': want = 'blade'
                else:
                    want = None
                    if policy == 'cards' and low < 45 and can('lunarMend'): want = 'lunarMend'; heals += 1
                    elif policy == 'cards' and low < 70 and not st['thorns'] and can('brambleCradle'): want = 'brambleCradle'; guards += 1
                    elif st['frayed']: want = 'blade'
                    else: want = 'starbolt' if who == 'io' else 'jestSparks'
                    if not can(want): want = 'blade'
                m.pg.tap('#ffMenu button[data-sp="%s"]' % want); taps += 1
                log.append({'turn': turns, 'who': who, 'did': want, 'curse': st['hp'], 'threads': st['left'], 'frayed': st['frayed'], 'light': [h['light'] for h in s['heroes']], 't': round(T("() => __M().S.t") - t0, 1)})
                T(RUN, 4)
            else: T(RUN, 6)
            if T("() => __M().S.t") - t0 > 600: break
        s = T(SUM); ev = T("() => __M().fight().events")
        lost = sum(e['pct'] for e in ev if e['what'] == 'hurt')
        out = {'result': s['result'] or ('open' if s['open'] else None), 'turns': turns, 'taps': taps, 'seconds': round(T("() => __M().S.t") - t0, 1), 'lightLost': round(lost / 2), 'lostPoints': round(lost), 'heals': heals, 'guards': guards,
               'threads': [e['left'] for e in ev if e['what'] == 'thread'], 'wraithTurns': len([e for e in ev if e['what'] == 'wraithAct']), 'end': last, 'netLost': round((200 - sum(max(0, x) for x in last)) / 2), 'worst': round(max(worst, (200 - sum(max(0, x) for x in last)) / 2))}
        T(RUN, 80); time.sleep(0.3); T(RUN, 20)
        return out, log
    for policy in ('blade', 'cards', 'careless'):
        res['runs'][policy] = []
        for r in range(RUNS):
            out, log = fight(policy); res['runs'][policy].append(out)
            if policy == 'cards' and 'log' not in res: res['log'] = log
            print(policy, out, flush=True)
            json.dump(res, open(os.path.join(HERE, 'results-wraith-balance.json'), 'w'), indent=1)
    res['errors'] = [e for e in m.errors if 'accounts.google' not in e][:8]; res['requests'] = len(m.requests)
R = res['runs']
b, c, k = R['blade'], R['cards'], R['careless']
check('(a) Blade alone does not win quickly: %s' % [(x['result'], x['turns'], x['seconds']) for x in b], all(x['result'] != 'won' or x['turns'] >= 2 * max(1, min(y['turns'] for y in c)) for x in b), b)
check('(b) the card player wins, at the worst moment 40 to 70%% down on the two witches\' light together, having healed or guarded (worst, at the end, heals, guards): %s' % [(x['result'], x['worst'], x['netLost'], x['heals'], x['guards']) for x in c], all(x['result'] == 'won' and 40 <= x['worst'] <= 70 and x['heals'] + x['guards'] >= 1 for x in c), c)
check('(c) the careless player can lose: %s' % [x['result'] for x in k], any(x['result'] == 'lost' for x in k), k)
check('no page errors, 0 internet requests', not res['errors'] and res['requests'] == 0, [res['errors'], res['requests']])
json.dump(res, open(os.path.join(HERE, 'results-wraith-balance.json'), 'w'), indent=1)
print('%d of %d checks pass' % (sum(x['pass'] for x in res['checks']), len(res['checks'])))
