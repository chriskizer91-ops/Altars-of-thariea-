"""Pack the viewer, the 3D engine and the item models into ONE html file that works offline
(open it straight from a phone's Downloads).

Run:  python3 build_viewer.py out.html [id ...]      (no ids = every item in the manifest)
three.js is read from his Cast of Five repo (read only), the same copy his other viewer uses.
"""
import base64, json, os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(os.path.dirname(HERE))
LIB = "/home/claude/chriskizer91-ops/the-cast-of-five-on-thariea-/lib/three/"
ITEMS = os.path.join(REPO, "assets", "3d", "items-01-17")


def du(s):
    return "data:text/javascript;base64," + base64.b64encode(s.encode()).decode()


def main():
    out = sys.argv[1]; ids = sys.argv[2:]
    three = open(LIB + "three.module.min.js").read()
    bgu = open(LIB + "jsm/utils/BufferGeometryUtils.js").read()
    gl = open(LIB + "jsm/loaders/GLTFLoader.js").read().replace("'../utils/BufferGeometryUtils.js'", "'bgu'")
    oc = open(LIB + "jsm/controls/OrbitControls.js").read()
    imap = {"imports": {"three": du(three), "bgu": du(bgu), "gltf": du(gl), "orbit": du(oc)}}
    man = json.load(open(os.path.join(ITEMS, "manifest.json")))
    if ids:
        man = [m for m in man if m["id"] in ids]
    keep = ["id", "name", "group", "file", "triangles", "kb", "size_m"]
    man = [{k: m[k] for k in keep} for m in man]
    models = {m["file"]: base64.b64encode(open(os.path.join(ITEMS, m["file"]), "rb").read()).decode() for m in man}
    h = open(os.path.join(HERE, "viewer_template.html")).read()
    swaps = [
        ('<script type="importmap">{"imports":{"three":"./lib/three/three.module.min.js"}}</script>',
         '<script type="importmap">' + json.dumps(imap) + '</script>'),
        ("import { GLTFLoader } from './lib/three/jsm/loaders/GLTFLoader.js';", "import { GLTFLoader } from 'gltf';"),
        ("import { OrbitControls } from './lib/three/jsm/controls/OrbitControls.js';", "import { OrbitControls } from 'orbit';"),
        ("g = (await loader.loadAsync('assets/3d/items-01-17/' + m.file)).scene;",
         "const b = atob(MODELS[m.file]), u = new Uint8Array(b.length); for (let k = 0; k < b.length; k++) u[k] = b.charCodeAt(k);\n"
         "    g = (await loader.parseAsync(u.buffer, '')).scene;"),
        ("try { list = await (await fetch('assets/3d/items-01-17/manifest.json')).json(); }", "try { list = MANIFEST; }"),
        ('<script type="module">', '<script>const MANIFEST=' + json.dumps(man) + ';const MODELS=' + json.dumps(models)
         + ';</script>\n<script type="module">'),
    ]
    for a, b in swaps:
        assert a in h, a[:60]
        h = h.replace(a, b)
    open(out, "w").write(h)
    print(out, round(os.path.getsize(out) / 1e6, 1), "MB")


if __name__ == "__main__":
    main()
