"""Draw game models from set views with headless Chrome + three.js (the same engine as the viewer).

Run:  python3 -I render.py out_prefix model.glb [view ...]
Views: front, back, left, right, top, three (three-quarter), pic (front turned to match the picture;
needs --roll=<deg> and optionally --tilt=<deg>). Writes out_prefix_<view>.png (512 px).
Lighting is the viewer's: warm sky light, a key light from front-right-top and a cool rim light.
"""
import base64, json, os, sys
from playwright.sync_api import sync_playwright

LIB = "/home/claude/chriskizer91-ops/the-cast-of-five-on-thariea-/lib/three/"
PAGE = r"""<!DOCTYPE html><html><body style="margin:0;background:#1d1626">
<canvas id=c width=SIZE height=SIZE></canvas>
<script type="importmap">{"imports":{"three":"/lib/three.module.min.js"}}</script>
<script type="module">
import * as THREE from 'three';
import { GLTFLoader } from '/lib/jsm/loaders/GLTFLoader.js';
const r = new THREE.WebGLRenderer({canvas: document.getElementById('c'), antialias: true, preserveDrawingBuffer: true});
r.outputColorSpace = THREE.SRGBColorSpace;
const scene = new THREE.Scene(); scene.background = new THREE.Color('#1d1626');
const hemi = new THREE.HemisphereLight('#fff3e0', '#3a2a4a', 1.6); scene.add(hemi);
const key = new THREE.DirectionalLight('#ffe2b0', 2.2); key.position.set(1.5, 2, 2.5); scene.add(key);
const rim = new THREE.DirectionalLight('#9fb6ff', 1.1); rim.position.set(-2, 1, -2); scene.add(rim);
window.go = async (url, views, opt) => {
  const g = (await new GLTFLoader().loadAsync(url)).scene;
  if (opt.nonormal) g.traverse(o => { if (o.isMesh) { o.material.normalMap = null; o.material.needsUpdate = true; } });
  if (opt.unlit) g.traverse(o => { if (o.isMesh) { o.material = new THREE.MeshBasicMaterial({map: o.material.map}); } });
  scene.add(g);
  const box = new THREE.Box3().setFromObject(g); let c = box.getCenter(new THREE.Vector3());
  let rad = box.getSize(new THREE.Vector3()).length() / 2;
  if (opt.center) { c = new THREE.Vector3(...opt.center); rad = opt.half; }
  const out = {};
  for (const v of views) {
    const cam = new THREE.OrthographicCamera(-rad, rad, rad, -rad, rad * 0.01, rad * 10);
    const d = {front:[0,0,1], back:[0,0,-1], left:[-1,0,0], right:[1,0,0], top:[0,1,0.0001], three:[0.75,0.45,0.85], pic:[0,0,1]}[v] || v;
    let dir = new THREE.Vector3(...d).normalize();
    if (v === 'pic' && opt.tilt) dir = new THREE.Vector3(0, Math.sin(opt.tilt*Math.PI/180), Math.cos(opt.tilt*Math.PI/180));
    cam.position.copy(c).addScaledVector(dir, rad * 4);
    cam.up.set(0, 1, 0); if (v === 'top' || (v === 'pic' && opt.tilt > 80)) cam.up.set(0, 0, -1);
    cam.lookAt(c);
    if (v === 'pic' && opt.roll) cam.rotateZ(opt.roll * Math.PI / 180);
    cam.updateProjectionMatrix();
    if (opt.raking) {   // one light skimming the surface from the side, so relief shows
      hemi.intensity = 0.35; rim.intensity = 0.0;
      const side = new THREE.Vector3().crossVectors(dir, cam.up).normalize();
      key.position.copy(side.multiplyScalar(-1).add(dir.clone().multiplyScalar(0.3)).add(cam.up.clone().multiplyScalar(0.3)));
      key.intensity = 3.2;
    }
    if (v === 'pic' && opt.fit) { /* tighter framing for the picture match */ }
    r.render(scene, cam);
    out[typeof v === 'string' ? v : v.join('_')] = r.domElement.toDataURL('image/png');
  }
  return out;
};
window.ready = true;
</script></body></html>"""


def render(prefix, glb, views, size=512, **opt):
    assert os.path.isfile(glb), glb
    size = int(size)
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path="/usr/bin/google-chrome", headless=True,
                              args=["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"])
        try:
            pg = b.new_page(viewport={"width": size, "height": size})
            pg.set_default_timeout(60000)
            def route(rt):  # noqa
                u = rt.request.url.split("http://x", 1)[1]
                if u == "/":
                    rt.fulfill(body=PAGE.replace("SIZE", str(size)), content_type="text/html")
                elif u.startswith("/lib/"):
                    rt.fulfill(path=LIB + u[5:], content_type="text/javascript")
                elif u.startswith("/model.glb"):
                    rt.fulfill(path=glb, content_type="model/gltf-binary")
                else:
                    rt.fulfill(status=404, body="")
            pg.route("http://x/**", route)
            pg.goto("http://x/")
            pg.wait_for_function("window.ready === true")
            out = pg.evaluate("([v,o]) => window.go('/model.glb', v, o)", [views, opt])
        finally:
            b.close()
    files = []
    for k, d in out.items():
        f = f"{prefix}_{k}.png"
        open(f, "wb").write(base64.b64decode(d.split(",", 1)[1])); files.append(f)
    return files


if __name__ == "__main__":
    a = [x for x in sys.argv[1:] if not x.startswith("--")]
    opt = {}
    for x in sys.argv[1:]:
        if x.startswith("--"):
            k, _, v = x[2:].partition("=")
            opt[k] = float(v) if v else True
    print(render(a[0], a[1], a[2:] or ["pic", "front", "right", "left", "back", "top", "three"], **opt))
