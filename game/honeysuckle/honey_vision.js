// The moment on the roof (Dec 22, 2026). Christopher: "the honeysuckle witch is like fighting the gnaw on a higher plane".
// From her seat Io and Kore see her for a moment: a witch made of stars, as tall as a hill, standing in the sky behind
// her empty seat (the other way the great skull hangs), both arms up, holding back the Gnaw's dark threads. No drawing of her exists in the game, so she is only
// light: a hat, a gown, loose hair, honeysuckle round her brim. Then she is gone, and the tower blooms.
//   vision.show(seconds) -> a promise; vision.at: where to look
import * as THREE from 'three';
import { U } from 'ea/world.js';
import { TOWER, SEEN, toWorld } from './honey_layout.js';
const { sin, cos, PI, max, min, hypot } = Math, TAU = PI * 2;
export const HEIGHT = 62, OUT = 104, UP = 68;      // how tall she is, how far out from the tower she stands, her hem over the tower's foot

export class Vision {
  constructor(scene, marks) {
    this.k = 0; this.to = 0; const w = toWorld(sin(SEEN) * OUT, -cos(SEEN) * OUT); this.at = { x: w.x, y: TOWER.y + UP + HEIGHT * 0.6, z: w.z };
    const g = this.grp = new THREE.Group(); g.position.set(w.x, TOWER.y + UP, w.z); g.rotation.y = TOWER.rot - SEEN; g.visible = false; scene.add(g);
    let s = 77123; const R = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296), pos = [], col = [], siz = [], pha = [];
    const small = marks.preset === 'phone', N = small ? 0.8 : 1.5;
    const put = (x, y, z, c, q) => { pos.push(x, y, z); col.push(...c); siz.push(q); pha.push(R() * TAU); };
    const PALE = [0.86, 0.9, 1.0], GOLD = [1.0, 0.74, 0.28], ROSE = [1.0, 0.56, 0.42], LILAC = [0.72, 0.6, 1.0];
    // she stands facing the tower (her own +z), H tall; a part is a turned shape or a limb, starred more thickly at its edges
    const H = HEIGHT, lathe = (prof, n, c, o = {}) => { for (let i = 0; i < n * N; i++) { const t = R(), j = min(prof.length - 2, Math.floor(t * (prof.length - 1))), f = t * (prof.length - 1) - j, r = prof[j][0] * (1 - f) + prof[j + 1][0] * f, y = prof[j][1] * (1 - f) + prof[j + 1][1] * f; let a = R() * TAU; if (R() < 0.45) a = (R() < 0.5 ? 0 : PI) + (R() - 0.5) * 0.5; const fold = 1 + (o.fold || 0) * sin(a * 9 + y * 5); put((sin(a + PI / 2) * r * fold + (o.x || 0)) * H, y * H, (cos(a + PI / 2) * r * fold * 0.7 + (o.z || 0)) * H, R() < (o.gold || 0.08) ? GOLD : c, (0.5 + R() * R() * 1.6)); } };
    const limb = (P, r0, r1, n, c, gold = 0.1) => { const cv = new THREE.CatmullRomCurve3(P.map(p => new THREE.Vector3(...p))); for (let i = 0; i < n * N; i++) { const t = R(), p = cv.getPoint(t), a = R() * TAU, r = (r0 + (r1 - r0) * t) * (R() < 0.6 ? 1 : R()); put((p.x + cos(a) * r) * H, (p.y + sin(a) * r) * H, (p.z + sin(a * 1.7) * r) * H, R() < gold ? GOLD : c, 0.5 + R() * R() * 1.5); } };
    lathe([[0.27, 0.0], [0.235, 0.07], [0.18, 0.2], [0.125, 0.34], [0.078, 0.46], [0.062, 0.5]], 2500, PALE, { fold: 0.06, gold: 0.1 });            // the gown
    lathe([[0.062, 0.5], [0.074, 0.55], [0.082, 0.6], [0.07, 0.645], [0.03, 0.665], [0.026, 0.69]], 520, PALE);                                      // her waist and shoulders
    lathe([[0.004, 0.688], [0.034, 0.705], [0.042, 0.735], [0.036, 0.765], [0.01, 0.785]], 340, [1, 0.93, 0.86], { z: 0.006 });                     // her face
    lathe([[0.155, 0.762], [0.15, 0.772], [0.06, 0.784], [0.052, 0.8], [0.038, 0.87], [0.022, 0.93], [0.004, 0.985]], 1050, LILAC, { gold: 0.12 });  // the hat
    for (let i = 0; i < 420 * N; i++) { const a = R() * TAU, r = 0.150 + R() * 0.012; put(sin(a) * r * H, (0.766 + 0.008 * sin(a * 7) + (R() - 0.5) * 0.008) * H, cos(a) * r * 0.7 * H, R() < 0.65 ? GOLD : ROSE, 0.9 + R() * 1.5); }     // honeysuckle round its brim
    for (const sd of [-1, 1]) {
      limb([[0.07 * sd, 0.635, 0], [0.15 * sd, 0.70, 0.02], [0.215 * sd, 0.80, 0.03], [0.262 * sd, 0.915, 0.02]], 0.022, 0.011, 420, PALE);           // her arms, up
      limb([[0.262 * sd, 0.915, 0.02], [0.275 * sd, 0.94, 0.02]], 0.017, 0.012, 90, [1, 0.93, 0.86], 0.3);                                             // her hands
      limb([[0.15 * sd, 0.69, 0.0], [0.165 * sd, 0.6, -0.01], [0.15 * sd, 0.5, 0.0]], 0.03, 0.062, 260, PALE, 0.14);                                    // her sleeves
      for (let h = 0; h < 5; h++) limb([[0.025 * sd, 0.74, -0.03], [(0.07 + h * 0.012) * sd, 0.66, -0.04], [(0.085 + h * 0.022) * sd, 0.55 - h * 0.012, -0.05], [(0.13 + h * 0.03) * sd, 0.42 - h * 0.02, -0.03]], 0.008, 0.004, 90, [1.0, 0.78, 0.5], 0.4);      // her hair
    }
    const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); G.setAttribute('tint', new THREE.Float32BufferAttribute(col, 3)); G.setAttribute('size', new THREE.Float32BufferAttribute(siz, 1)); G.setAttribute('phase', new THREE.Float32BufferAttribute(pha, 1));
    this.u = { uK: { value: 0 }, uTime: U.uTime, uScale: { value: innerHeight }, uH: { value: H } };
    const pm = new THREE.ShaderMaterial({ uniforms: this.u, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: 'attribute vec3 tint; attribute float size, phase; uniform float uK,uTime,uScale,uH; varying vec3 vC; varying float vA; void main(){ float tw=0.55+0.45*sin(uTime*(1.2+fract(phase)*2.4)+phase*5.); float come=smoothstep(0.,1.,uK*1.7-0.7*position.y/uH); vec3 p=position; p+=vec3(sin(phase*7.+uTime*0.5),cos(phase*5.+uTime*0.37),sin(phase*3.))*(0.10+(1.-come)*7.); vec4 q=modelViewMatrix*vec4(p,1.); vC=tint; vA=come*tw; gl_PointSize=max(1.2,size*uScale*0.36/-q.z*(0.7+0.5*tw)); gl_Position=projectionMatrix*q; }',
      fragmentShader: 'varying vec3 vC; varying float vA; void main(){ vec2 c=gl_PointCoord-0.5; float d=length(c); float a=exp(-d*d*26.)+0.35*exp(-d*7.)*step(d,0.5); gl_FragColor=vec4(vC*a*vA*0.62,1.); }' });
    this.stars = new THREE.Points(G, pm); this.stars.frustumCulled = false; this.stars.renderOrder = 8; g.add(this.stars);
    // the light the stars hang on: gown, shoulders, face, hat and arms, bright only at their edges, so she reads as a figure
    this.bm = new THREE.ShaderMaterial({ uniforms: this.u, transparent: true, depthWrite: false, side: THREE.FrontSide, blending: THREE.AdditiveBlending,
      vertexShader: 'varying vec3 vN,vV; varying float vY; uniform float uH; void main(){ vY=position.y/uH; vN=normalMatrix*normal; vec4 q=modelViewMatrix*vec4(position,1.); vV=-q.xyz; gl_Position=projectionMatrix*q; }',
      fragmentShader: 'uniform float uK,uTime; varying vec3 vN,vV; varying float vY; void main(){ float f=1.-abs(dot(normalize(vN),normalize(vV))); float come=smoothstep(0.,1.,uK*1.7-0.7*vY); vec3 c=mix(vec3(0.50,0.42,0.95),vec3(1.,0.80,0.52),smoothstep(0.72,0.80,vY)*(1.-smoothstep(0.80,0.86,vY))); gl_FragColor=vec4(c*(0.10+0.62*pow(f,2.4))*come*smoothstep(-0.02,0.22,vY),1.); }' });
    { const B = new THREE.Group(), turn = (prof, o = {}) => { const m = new THREE.Mesh(new THREE.LatheGeometry(new THREE.SplineCurve(prof.map(p => new THREE.Vector2(p[0] * H, p[1] * H))).getPoints(26), 36), this.bm); m.scale.z = 0.7; m.position.z = (o.z || 0) * H; B.add(m); }, tube = (P, r) => B.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P.map(p => new THREE.Vector3(p[0] * H, p[1] * H, p[2] * H))), 22, r * H, 9), this.bm));
      turn([[0.27, 0.0], [0.235, 0.07], [0.18, 0.2], [0.125, 0.34], [0.078, 0.46], [0.060, 0.51], [0.074, 0.56], [0.082, 0.605], [0.066, 0.648], [0.028, 0.668], [0.024, 0.69]]); turn([[0.004, 0.688], [0.034, 0.705], [0.042, 0.735], [0.036, 0.765], [0.01, 0.785]], { z: 0.006 }); turn([[0.155, 0.764], [0.15, 0.772], [0.06, 0.784], [0.052, 0.8], [0.038, 0.87], [0.022, 0.93], [0.004, 0.985]]);
      for (const sd of [-1, 1]) { tube([[0.066 * sd, 0.63, 0], [0.15 * sd, 0.70, 0.02], [0.215 * sd, 0.80, 0.03], [0.275 * sd, 0.94, 0.02]], 0.0165); tube([[0.13 * sd, 0.685, 0.0], [0.158 * sd, 0.61, -0.01], [0.15 * sd, 0.52, 0.0]], 0.03); }
      B.traverse(m => { m.renderOrder = 7; m.frustumCulled = false; }); g.add(B); }
    // a soft light behind her, so she stands out from the stars that are only stars
    const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), gr = x.createRadialGradient(64, 64, 2, 64, 64, 63); gr.addColorStop(0, 'rgba(190,160,255,.75)'); gr.addColorStop(0.45, 'rgba(120,90,210,.28)'); gr.addColorStop(1, 'rgba(60,40,120,0)'); x.fillStyle = gr; x.fillRect(0, 0, 128, 128);
    this.glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0, fog: false })); this.glow.scale.set(H * 1.25, H * 1.5, 1); this.glow.position.set(0, H * 0.56, -4); this.glow.renderOrder = 7; g.add(this.glow);
    // the Gnaw's threads, dark, with a red edge, dragging down on her hands from beyond the sky
    this.tm = new THREE.ShaderMaterial({ uniforms: this.u, transparent: true, depthWrite: false, side: THREE.DoubleSide,
      vertexShader: 'uniform float uTime; varying vec2 vU; varying vec3 vN,vV; void main(){ vU=uv; vec3 p=position; float s=uv.x*(1.-uv.x)*4.; p+=vec3(sin(uTime*1.9+uv.x*9.+position.y*.1),cos(uTime*1.5+uv.x*7.),sin(uTime*2.3+uv.x*11.))*s*0.55; vN=normalMatrix*normal; vec4 q=modelViewMatrix*vec4(p,1.); vV=-q.xyz; gl_Position=projectionMatrix*q; }',
      fragmentShader: 'uniform float uK,uTime; varying vec2 vU; varying vec3 vN,vV; void main(){ float f=1.-abs(dot(normalize(vN),normalize(vV))); float run=pow(0.5+0.5*sin(vU.x*46.-uTime*5.),8.); vec3 c=vec3(0.018,0.004,0.02)+vec3(0.62,0.05,0.12)*pow(f,2.6)*0.55+vec3(1.,0.12,0.2)*run*0.16; float a=smoothstep(0.25,1.,uK)*smoothstep(0.,0.18,vU.x)*0.96; gl_FragColor=vec4(c,a); }' });
    const D = new THREE.Group(); g.add(D); for (const sd of [-1, 1]) for (let i = 0; i < 7; i++) { const a = -0.5 + i * 0.42 + R() * 0.2, L = 1.1 + R() * 0.5, h = [0.268 * sd * H, 0.93 * H, 0.02 * H], far = [h[0] + sd * cos(a) * L * H, h[1] + (0.32 + sin(a) * 0.62) * L * H * 0.9, (-0.25 - R() * 0.4) * H], mid = [h[0] * 0.5 + far[0] * 0.5 + (R() - 0.5) * 16, h[1] * 0.45 + far[1] * 0.55 - 9 - R() * 8, (h[2] + far[2]) / 2], mid2 = [far[0] * 0.8 + h[0] * 0.2 + (R() - 0.5) * 10, far[1] * 0.85 + h[1] * 0.15 - 4, far[2] * 0.8];
      const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([far, mid2, mid, h].map(p => new THREE.Vector3(...p))), 60, 0.42 + R() * 0.5, 7), this.tm); m.frustumCulled = false; m.renderOrder = 9; D.add(m); }
    void hypot; void max;
  }
  set(k) { this.k = k; this.grp.visible = k > 0.001; this.u.uK.value = k; this.glow.material.opacity = 0.3 * k * k; }
  update() { if (this.grp.visible) this.u.uScale.value = innerHeight; }
}
