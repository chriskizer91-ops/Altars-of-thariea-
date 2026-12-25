# play.py <ids> [--fast]: plays the scores and packs them for the game: <out>/<id>.ogg + .json (as prepare.py does), a .wav to measure
import sys, os, json, importlib, time; H = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [H, os.path.join(H, '../scores')]
from engine import *; import desk
OUT = os.environ.get('OUT', '/home/claude/work/played'); os.makedirs(OUT, exist_ok=True); PAD = .15
def play(id, kbps=64):
    t0 = time.time(); S = importlib.import_module(id.replace('-', '_')).forms(); parts = []; at = 0; meta = dict(S['meta']); meta['loops'] = []; info = dict(id=id, mark='claude', stems=[])
    for F, how in S['loops']:
        x = F.mix(**how); desk.stems(F); info['stems'].append(F.stems); info.setdefault('lufs', []).append(round(loud(x), 2)); info.setdefault('peak', []).append(round(float(np.abs(x).max()), 3))
        if meta.get('once'): parts.append(x); meta['loops'].append(dict(start=0, end=F.n / SR, beat=F.spb)); continue
        n = int(PAD * SR); parts.append(np.concatenate([x[:, -n:], x, x[:, :n]], 1)); meta['loops'].append(dict(start=(at + n) / SR, end=(at + n + F.n) / SR, beat=F.n / SR / F.beats)); at += F.n + 2 * n
    y = np.concatenate(parts, 1).T; w = f'{OUT}/{id}.wav'; sf.write(w, y, SR, subtype='PCM_16'); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', w, '-c:a', 'libopus', '-b:a', f'{kbps}k', '-vbr', 'on', f'{OUT}/{id}.ogg'], check=True)
    info['seconds'] = round(len(y) / SR, 1); info['bytes'] = os.path.getsize(f'{OUT}/{id}.ogg'); json.dump(dict(song=meta, found=info), open(f'{OUT}/{id}.json', 'w'), indent=1); print(id, info['lufs'], info['peak'], info['seconds'], info['bytes'], f'{time.time() - t0:.0f}s', flush=True)
if __name__ == '__main__':
    for i in sys.argv[1:]: play(i)
