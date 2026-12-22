#!/usr/bin/env python3
"""cut_honeysuckle.py: the frame of the Honeysuckle island, on Christopher's Tidemark map, at one third (Dec 22, 2026).

Christopher (Dec 21): "the honeysuckle witch is like fighting the gnaw on a higher plane and once the witches go to her
Tower that should be like a point at which they get more power". Earlier (Dec 16): the tower and its woods as "an island
off the coast of the current map". His map already has a small wooded island with no name, off the west coast by
Northwood: two wooded ridges round a hollow, a tidal inlet running in from the south. Nothing on the map is changed.

    python3 -I tools/honeysuckle/cut_honeysuckle.py      writes the frame: game/honeysuckle/honey_data.js
    node sample_map.mjs honeysuckle; python3 -I tools/map/cut_map.py honeysuckle      then the map's own ground (tools/map)
"""
import json, math, os
REPO = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
OUT = os.path.join(REPO, 'game', 'honeysuckle', 'honey_data.js')
STEP = 40 / 3; SIZE = 36 * STEP; N = 42; X0 = -(N - 1) / 2 * STEP
CENTRE = [148.0, 1154.0 - 2.0]                                   # atlas, 10 m a unit
# out in the sea round the island: where the current turns them back
R = [(a, 196 if math.sin(math.radians(a)) < 0.6 else 206) for a in range(0, 360, 12)]
BORDER = [[round(236 * math.sin(2 * math.pi * i / 32), 2), round(-236 * math.cos(2 * math.pi * i / 32), 2)] for i in range(32)]      # out in the sea on every side, so the current never reaches the landing
data = {
    'id': 'honeysuckle', 'n': 12, 'name': 'The Honeysuckle Isle', 'wall': 'The sea, with currents too strong to swim',
    'method': "Christopher's Tidemark map at one third size", 'island': True,
    'atlas': {'centre': CENTRE, 'metresPerPixel': 10 / 3}, 'size': SIZE, 'yOffset': 3.0, 'reach': 206.0,
    'scale': {'k': 1 / 3, 'flipZ': True, 'eaWL': 3.0, 'eaYOffset': 3.0},
    'coarse': {'n': N, 'step': STEP, 'x0': X0, 'z0': -X0, 'h': [0] * (N * N), 'k': '0' * (N * N)},
    'border': BORDER, 'spawn': {'x': 0, 'z': 0, 'lookX': 0, 'lookZ': -1}, 'sites': [],
    'corrupt': {'x': 100000, 'z': 100000, 'r': 1, 'blend': 1},
}
open(OUT, 'w').write("// The Honeysuckle Isle's frame, by tools/honeysuckle/cut_honeysuckle.py; do not edit by hand. x east, z south, metres.\nexport default " + json.dumps(data, separators=(',', ':')) + ';\n')
print('wrote', OUT)
