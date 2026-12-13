"""look3_timing.py: Mirrormere look pass 3 (Dec 12, 2026): gathers the timing runs into results-look3-timing.json.
The runs (made in turns: before the Mirror, pass 2, now; twice each; one Chrome at a time) are in RUNS:
  cost-<laptop|phone>-<before|pass2|now>-<1|2>.json   look3_cost.py: gliding (12 stops on 3 circles) and 5 or 3 views
  panel-<laptop|phone>-<before|pass2|now>-<1|2>.json  panel_run.py: the test panel's own run (its STANDING and GLIDING
                                                       tables; the "chip" column is the time to draw a frame)
    python3 -I tests/mirrormere/look3_timing.py [RUNS]"""
import json, os, sys, time
HERE = os.path.dirname(os.path.abspath(__file__))
RUNS = sys.argv[1] if len(sys.argv) > 1 else '/home/claude/work/mirrormere-look3/runs'
PAGES = ('before', 'pass2', 'now')
def load(n):
    p = os.path.join(RUNS, n); return json.load(open(p)) if os.path.exists(p) else None
def rows(text, part):
    """the 'As it is (nothing off)' and 'As it is, again' rows of a table: (fps, chip ms)"""
    sec = text.split(part, 1)[1] if part in text else ''; out = {}
    for l in sec.split('\n'):
        if l.startswith('Thinking'): break
        f = l.split()
        if l.startswith('As it is (nothing off)'): out['first'] = (float(f[5]), int(f[9]))
        elif l.startswith('As it is, again'): out['again'] = (float(f[4]), int(f[8]))
    return out
R = {'about': 'Drawing times on this machine (2 cores, no graphics chip: Chrome draws in software, so every dot\'s work shows). before = the page before the Mirror (look pass 1), pass2 = look pass 2, now = look pass 3. Each page measured twice, in turns.', 'cost': {}, 'panel': {}}
for s in ('laptop', 'phone'):
    c = {}
    for p in PAGES:
        rs = [load('cost-%s-%s-%d.json' % (s, p, i)) for i in (1, 2)]; rs = [r for r in rs if r]
        if not rs: continue
        c[p] = {'glide_ms': [r['glide_mean_ms'] for r in rs], 'glide_no_water_ms': [r['glide_mean_ms_no_water'] for r in rs], 'glide_water_ms': [r['glide_mean_water_ms'] for r in rs],
                'views_ms': [r.get('views_mean_ms') for r in rs], 'views_water_ms': [r.get('views_mean_water_ms') for r in rs]}
        # the Mirror's cost as a share of the frame: (water now - water before the Mirror) / frame without water, from the same run's own no-water frames
    if 'before' in c:
        wb = sum(c['before']['glide_water_ms']) / len(c['before']['glide_water_ms'])
        for p in ('pass2', 'now'):
            if p in c:
                nw = sum(c[p]['glide_no_water_ms']) / len(c[p]['glide_no_water_ms']); w = sum(c[p]['glide_water_ms']) / len(c[p]['glide_water_ms'])
                c[p]['adds_pct'] = round(100 * (w - wb) / (nw + wb), 1)
                c[p]['frame_vs_before_pct'] = round(100 * (sum(c[p]['glide_ms']) / len(c[p]['glide_ms']) / (sum(c['before']['glide_ms']) / len(c['before']['glide_ms'])) - 1), 1)
    if c: R['cost'][s] = c
    pn = {}
    for p in PAGES:
        rs = [load('panel-%s-%s-%d.json' % (s, p, i)) for i in (1, 2)]; rs = [r for r in rs if r and r.get('text')]
        if not rs: continue
        g = [rows(r['text'], 'GLIDING') for r in rs]; st = [rows(r['text'], 'STANDING') for r in rs]
        pn[p] = {'glide_chip': [x['first'][1] for x in g if 'first' in x], 'glide_chip_again': [x['again'][1] for x in g if 'again' in x],
                 'glide_fps': [x['first'][0] for x in g if 'first' in x], 'stand_chip': [x['first'][1] for x in st if 'first' in x], 'stand_fps': [x['first'][0] for x in st if 'first' in x],
                 'put_back': [r.get('put_back') for r in rs], 'errors': [len(r.get('errors') or []) for r in rs], 'requests': [len(r.get('requests') or []) for r in rs]}
        both = pn[p]['glide_chip'] + pn[p]['glide_chip_again']; pn[p]['glide_chip_mean_of_both_rows'] = round(sum(both) / len(both)) if both else None
    if 'before' in pn:
        b = pn['before']['glide_chip_mean_of_both_rows']
        for p in ('pass2', 'now'):
            if p in pn and b: pn[p]['glide_vs_before_pct'] = round(100 * (pn[p]['glide_chip_mean_of_both_rows'] / b - 1), 1)
    if pn: R['panel'][s] = pn
R['when'] = time.strftime('%Y-%m-%d %H:%M')
json.dump(R, open(os.path.join(HERE, 'results-look3-timing.json'), 'w'), indent=1); print(json.dumps(R, indent=1))
