"""Pictures of the candle models with headless Chrome + three.js (the viewer's engine), for the proof sheet.

Based on tools/items_01_17/render.py (same page, same three.js from his Cast of Five repo, read only), with:
  light='viewer'  the item viewer's light (warm sky, key light front-right-top, cool rim)
  light='page'    the Home Isle page's dusk light (ACES tone mapping 1.15, blue moon light 1.6, purple sky light 1.1)
  pagefix=False   show the model as the page does today: no glow pictures, and the normal map's green upside down
  halo=True       add a soft additive halo at each flame (what a page could add), for the dusk pictures
  fixed=[cx,cy,cz,half]  a fixed orthographic frame in metres (to compare sizes)
  persp=[dist,eye,fov]    a player's view instead: perspective camera dist metres away, eyes at eye metres
Each job: dict(glb, views, out, size, opts). Writes PNGs.
"""
import base64, os, sys, json
from playwright.sync_api import sync_playwright

LIB = "/home/claude/chriskizer91-ops/the-cast-of-five-on-thariea-/lib/three/"
PAGE = r"""<!DOCTYPE html><html><body style="margin:0;background:#000">
<canvas id=c width=1024 height=1024></canvas>
<script type="importmap">{"imports":{"three":"/lib/three.module.min.js"}}</script>
<script type="module">
import * as THREE from 'three';
import { GLTFLoader } from '/lib/jsm/loaders/GLTFLoader.js';
const r = new THREE.WebGLRenderer({canvas: document.getElementById('c'), antialias: true, preserveDrawingBuffer: true});
r.outputColorSpace = THREE.SRGBColorSpace;
function haloTex() {
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, 'rgba(255,220,150,1)'); gr.addColorStop(0.25, 'rgba(255,170,80,0.45)'); gr.addColorStop(1, 'rgba(255,140,60,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
window.go = async (url, views, opt) => {
  const size = opt.size || 512; r.setSize(size, size, false);
  const scene = new THREE.Scene();
  if (opt.light === 'page') {
    r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.15;
    scene.background = new THREE.Color(opt.bg || '#2a2440');
    const moon = new THREE.DirectionalLight('#aab0ff', 1.6); moon.position.set(-1.2, 2.0, 1.4); scene.add(moon);
    scene.add(new THREE.HemisphereLight('#6a58c0', '#203a20', 1.1));
  } else {
    r.toneMapping = THREE.NoToneMapping; r.toneMappingExposure = 1;
    scene.background = new THREE.Color(opt.bg || '#1d1626');
    scene.add(new THREE.HemisphereLight('#fff3e0', '#3a2a4a', 1.6));
    const key = new THREE.DirectionalLight('#ffe2b0', 2.2); key.position.set(1.5, 2, 2.5); scene.add(key);
    const rim = new THREE.DirectionalLight('#9fb6ff', 1.1); rim.position.set(-2, 1, -2); scene.add(rim);
  }
  const root = new THREE.Group(); scene.add(root);
  const gl = await new GLTFLoader().loadAsync(url); const g = gl.scene;
  g.traverse(o => { if (!o.isMesh) return;
    const m = o.material;
    if (opt.pagefix === false) {          // as the page shows it today
      m.emissiveMap = null; m.emissive = new THREE.Color(0, 0, 0);
      if (m.normalMap) m.normalScale.y = -m.normalScale.y;   // undo the loader's flip, as the page does not do it
      m.needsUpdate = true;
    }
    if (opt.nonormal) { m.normalMap = null; m.needsUpdate = true; }
    if (opt.noglow && m.name === 'wax') { m.emissiveMap = null; m.emissive = new THREE.Color(0,0,0); m.needsUpdate = true; }
  });
  root.add(g);
  if (opt.scale) root.scale.setScalar(opt.scale);
  root.updateMatrixWorld(true);
  if (opt.halo) {
    const tex = haloTex();
    g.traverse(o => { if (o.isMesh && o.name.startsWith('flame')) {
      const box = new THREE.Box3().setFromObject(o); const c = box.getCenter(new THREE.Vector3()); const h = box.getSize(new THREE.Vector3()).y;
      const s = new THREE.Sprite(new THREE.SpriteMaterial({map: tex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.9}));
      s.position.copy(c); s.scale.setScalar(h * (opt.haloK || 4.0)); scene.add(s);
    }});
  }
  const box = new THREE.Box3().setFromObject(root); let c = box.getCenter(new THREE.Vector3());
  let rad = box.getSize(new THREE.Vector3()).length() / 2;
  if (opt.fixed) { c = new THREE.Vector3(opt.fixed[0], opt.fixed[1], opt.fixed[2]); rad = opt.fixed[3]; }
  const out = {};
  for (const v of views) {
    if (opt.persp) {          // [distance m, eye height m, field of view deg]: as a player would see it
      const pc = new THREE.PerspectiveCamera(opt.persp[2], 1, 0.05, 100);
      pc.position.set(0, opt.persp[1], opt.persp[0]); pc.lookAt(0, (box.min.y + box.max.y) / 2, 0); pc.updateProjectionMatrix();
      r.render(scene, pc); out[typeof v === 'string' ? v : v.join('_')] = r.domElement.toDataURL('image/png'); continue;
    }
    const cam = new THREE.OrthographicCamera(-rad, rad, rad, -rad, rad * 0.01, rad * 10);
    const d = {front:[0,0,1], back:[0,0,-1], left:[-1,0,0], right:[1,0,0], top:[0,1,0.0001], three:[0.75,0.45,0.85], pic:[0,0,1]}[v] || v;
    let dir = new THREE.Vector3(...d).normalize();
    if (v === 'pic') dir = new THREE.Vector3(0, Math.sin((opt.tilt||13.5)*Math.PI/180), Math.cos((opt.tilt||13.5)*Math.PI/180));
    cam.position.copy(c).addScaledVector(dir, rad * 4);
    cam.up.set(0, 1, 0); if (v === 'top') cam.up.set(0, 0, -1);
    cam.lookAt(c); cam.updateProjectionMatrix();
    r.render(scene, cam);
    out[typeof v === 'string' ? v : v.join('_')] = r.domElement.toDataURL('image/png');
  }
  return out;
};
window.ready = true;
</script></body></html>"""


def run(jobs):
    files = []
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path="/usr/bin/google-chrome", headless=True,
                              args=["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"])
        try:
            for job in jobs:
                pg = b.new_page(viewport={"width": 1024, "height": 1024})
                pg.set_default_timeout(120000)
                glb = job["glb"]
                assert os.path.isfile(glb), glb
                def route(rt, *_a, glb=glb):
                    u = rt.request.url.split("http://x", 1)[1]
                    if u == "/":
                        rt.fulfill(body=PAGE, content_type="text/html")
                    elif u.startswith("/lib/"):
                        rt.fulfill(path=LIB + u[5:], content_type="text/javascript")
                    elif u.startswith("/model.glb"):
                        rt.fulfill(path=glb, content_type="model/gltf-binary")
                    else:
                        rt.fulfill(status=404, body="")
                pg.route("http://x/**", route)
                errs = []
                pg.on("console", lambda m, errs=errs: errs.append(m.text) if m.type == "error" else None)
                pg.goto("http://x/")
                pg.wait_for_function("window.ready === true")
                out = pg.evaluate("([v,o]) => window.go('/model.glb', v, o)", [job["views"], job.get("opts", {})])
                pg.close()
                if errs:
                    print("console errors:", errs[:3])
                for k, d in out.items():
                    f = f"{job['out']}_{k}.png"
                    open(f, "wb").write(base64.b64decode(d.split(",", 1)[1])); files.append(f)
        finally:
            b.close()
    return files


if __name__ == "__main__":
    print(run(json.loads(sys.argv[1])))
