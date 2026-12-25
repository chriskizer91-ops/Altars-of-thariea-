# clicks.py <id>...: every held part alone, looked at above 9 kHz for sudden spikes (a click), and where
import sys, os, importlib; sys.path[:0] = [os.path.dirname(os.path.abspath(__file__)), os.path.join(os.path.dirname(os.path.abspath(__file__)), '../scores')]
from engine import *; import desk
from scipy.ndimage import median_filter
for id in sys.argv[1:]:
    for F, _ in importlib.import_module(id.replace('-', '_')).forms()['loops']:
        for t in F.tracks:
            if not isinstance(t.ins, str): continue
            bank(t.ins)
            if KIND.get(t.ins, 'p') == 'p' or not t.notes: continue
            x = t.render().mean(0)[None]; h = np.abs(eq(eq(x, [('hp', 9000)] * 3), []))[0]; w = 96; n = len(h) // w; e = h[:n * w].reshape(n, w).max(1); m = median_filter(e, 41) + np.abs(x).max() * 2e-4; r = e / m; k = [i for i in np.argsort(-r)[:400] if r[i] > 14]
            ts = sorted({round(i * w / SR / F.spb, 1) for i in k}); print(f'{F.name:12} {t.name:12} {t.ins:8} worst x{r.max():.0f}  over: {len(ts)}  at beats {ts[:12]}')
