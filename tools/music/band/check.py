# check.py <id>...: numbers for what ears would notice first: loudness as it goes, balance low to high, how it holds up on a phone's
# small speaker and in one ear, the join, and a picture.
import sys, json; from engine import *
W = os.environ.get('OUT', '/home/claude/work/played')
BAND = [(20, 60), (60, 120), (120, 250), (250, 500), (500, 1000), (1000, 2000), (2000, 4000), (4000, 8000), (8000, 16000)]
def look(id):
    x, sr = sf.read(f'{W}/{id}.wav', always_2d=True); x = x.T; J = json.load(open(f'{W}/{id}.json'))['song']; import pyloudnorm; M = pyloudnorm.Meter(sr); print('==', id)
    for i, L in enumerate(J['loops']):
        y = x[:, int(L['start'] * sr):int(L['end'] * sr)]; bar = L['beat'] * J.get('bar', 4); f = np.abs(np.fft.rfft(y.mean(0)[:len(y[0]) // 2 * 2])) ** 2; fr = np.fft.rfftfreq(len(y[0]) // 2 * 2, 1 / sr); b = [10 * np.log10(f[(fr >= a) & (fr < c)].sum() + 1e-9) for a, c in BAND]; m = max(b)
        w = int(bar * 4 * sr); sh = [round(M.integrated_loudness(y[:, k:k + w].T), 1) for k in range(0, y.shape[1] - w // 2, w)]
        ph = eq(np.vstack([y.mean(0)] * 2), [('hp', 380), ('hp', 380), ('lp', 9000)]); mono = 10 * np.log10((y.mean(0) ** 2).mean() / (y ** 2).mean())
        j = np.abs(np.diff(np.concatenate([y[:, -2000:], y[:, :2000]], 1))).max(1); body = np.percentile(np.abs(np.diff(y)), 99.9)
        print(f' loop {i}: {y.shape[1] / sr:.1f}s {60 / L["beat"]:.0f}bpm  whole {loud(y):.1f} LUFS, every 4 bars {sh}\n   low to high', ' '.join(f'{v - m:.0f}' for v in b), f'| phone speaker {loud(ph):.1f} | one ear {mono:.1f} dB | join {j.max() / body:.2f}')
if __name__ == '__main__':
    for i in sys.argv[1:]: look(i)
