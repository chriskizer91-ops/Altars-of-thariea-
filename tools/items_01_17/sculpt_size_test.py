"""Sculpt-size test (Chris's question): the same game model baked from sculpts of different sizes.

Run:  SCULPT_LIN=<f> python3 sculpt_size_test.py knife|ring <label>
SCULPT_LIN=1 is the normal (million-plus) sculpt and must run first: it saves the game model and
its texture layout, which the smaller sculpts reuse, so only the sculpt differs.
Writes to /home/claude/work/items17/sizetest/ (scratch, not shipped).
"""
import json, os, resource, sys, time
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import lib17 as L

OUT = "/home/claude/work/items17/sizetest"
which, label = sys.argv[1], sys.argv[2]
t0 = time.time()
if which == "knife":
    import item01_bog_oak_knife as K
    parts, tot, meta = K.build(log=lambda *a: None)
    s = K.LENGTH_M / meta["length_px"]; t = -s * np.array([meta["axis_x"], -meta["grip_row"], 0])
else:
    import item12_oakleaf_ring as K
    parts, tot = K.build(log=lambda *a: None)
    s = (K.INNER_DIAM_M / 2) / K.RI; t = np.zeros(3)
t_sculpt = time.time() - t0
gfile = f"{OUT}/{which}_game.npz"
if label == "full":
    GV, GF, GL = L.build_game(parts, log=lambda *a: None)
    layout = L.uv_layout(GV, GF, 1024)
    np.savez(gfile, GV=GV, GF=GF, GL=GL, vmap=layout[0], idx=layout[1], uv=layout[2])
else:
    z = np.load(gfile); GV, GF, GL = z["GV"], z["GF"], z["GL"]; layout = (z["vmap"], z["idx"], z["uv"])
g = L.bake(parts, GV, GF, GL, 1024, layout=layout)
g2 = L.transform_game(g, np.eye(3) * s, t)
L.write_glb(f"{OUT}/{which}_{label}.glb", g2, f"{which} {label}", normal_px=1024)
np.savez_compressed(f"{OUT}/{which}_{label}_maps.npz", color=g["color"], normal=g["normal"], cover=g["cover"])
info = dict(item=which, label=label, lin=L.LIN, sculpt_triangles=int(tot), game_triangles=int(len(GF)),
            seconds_total=round(time.time() - t0, 1), seconds_sculpt_and_paint=round(t_sculpt, 1),
            peak_mb=round(resource.getrusage(resource.RUSAGE_SELF).ru_maxrss / 1024))
json.dump(info, open(f"{OUT}/{which}_{label}.json", "w"))
print(info)
