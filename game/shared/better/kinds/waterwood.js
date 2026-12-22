// Water plants (tools/models/places/waterwood.py): the reed beds, the bulrushes, the shores' reeds, the lily pads.
import * as THREE from 'three';
import { GLSL } from 'ea/world.js';
import { plantGeometry, plantMaterial } from 'altars-plants';
import REEDS from 'better-plants/reeds.plant.js';
import LILIES from 'better-plants/lilies.plant.js';
import WEED from 'better-plants/waterweed.js';

const b64 = s => { const b = atob(s), a = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return a; };
function weedGeometry(l) { const m = WEED.levels[Math.min(l, 1)], n = m.verts, P = new Int16Array(b64(m.pos).buffer), C = b64(m.col), g = new THREE.BufferGeometry(), col = new Float32Array(n * 3), sway = new Float32Array(n);
  for (let i = 0; i < n; i++) { for (let c = 0; c < 3; c++) col[i * 3 + c] = (C[i * 4 + c] / 255) ** 2; sway[i] = C[i * 4 + 3] / 255; }
  g.setAttribute('position', new THREE.BufferAttribute(Float32Array.from(P, v => v / 32767 * WEED.size), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Int8Array(b64(m.nrm).buffer), 3, true));
  g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setAttribute('sway', new THREE.BufferAttribute(sway, 1)); g.setAttribute('glow', new THREE.BufferAttribute(new Float32Array(n), 1));
  g.setIndex(new THREE.BufferAttribute(new Uint16Array(b64(m.idx).buffer), 1)); g.computeBoundingSphere(); g.setIndex = () => g; Object.defineProperty(g, 'userData', { get: () => ({ tris: m.tris }), set() { } }); return g; }      // (its own triangles stay: the bed would lay the reed's list of them over it)
const once = f => { let v; return () => v || (v = f()); };
// one material for all three reeds. The plants' own (altars-plants), and a slow drift over the land from green stands to straw ones, so a fen of
// ten thousand reed beds is not ten thousand times the same bed
const ALB = 'vec3 alb=a.rgb*uGain*uTint*(0.88+0.24*vR); float L=dot(alb,vec3(0.3,0.5,0.2));';
const reedMat = once(() => { const m = plantMaterial(REEDS, { trans: 0.45, wind: 0.8, gain: 1 });
  if (m.fragmentShader.includes(ALB)) m.fragmentShader = m.fragmentShader.replace(ALB, `${ALB}
        { float dr=vnoise(vW.xz*0.035+3.7)*0.75+vR*0.5; float gr=smoothstep(0.0,0.05,alb.g-alb.r*0.9);      // (green parts only: plumes and dry stalks keep their colour)
          alb=mix(alb,L*vec3(1.42,1.05,0.5),smoothstep(0.82,1.2,dr)*0.6*gr); alb*=mix(vec3(0.86,1.02,0.80),vec3(1.),smoothstep(0.2,0.6,dr)); L=dot(alb,vec3(0.3,0.5,0.2)); }`);
  return m; });
const reeds = (v, dist, cap) => ({ lods: [0, 1, 2].map(l => ({ build: () => plantGeometry(REEDS, v, l) })), dist, cap, material: reedMat });

// the lilies' own drawing: pads wet and shining, red-brown underneath, the flowers faintly alight as they always were. Its light line is written as the
// plants' own (region.js propMaterial) because Mirrormere darkens its pads by finding that very line (mere_world.js lookLilies: vG, c, col, n)
const lilyMat = once(() => { const m = plantMaterial(LILIES);
  m.vertexShader = GLSL + `attribute vec4 leafy; varying vec3 vN, vW; varying vec2 vUv; varying float vG, vA, vR;
      void main(){ mat4 m=modelMatrix;
        #ifdef USE_INSTANCING
        m=m*instanceMatrix;
        #endif
        vec4 w=m*vec4(position,1.); w.y+=0.006*sin(uTime*1.1+w.x*1.9+w.z*1.3)+0.01;
        vN=normalize(mat3(m)*normal); vW=w.xyz; vUv=uv; vG=leafy.x; vA=leafy.w; vR=hash12(m[3].xz*0.73); gl_Position=projectionMatrix*viewMatrix*w; }`;
  m.fragmentShader = GLSL + `uniform sampler2D uAtlas; varying vec3 vN, vW; varying vec2 vUv; varying float vG, vA, vR;
      void main(){ vec4 a=texture2D(uAtlas,vUv); if(a.a<0.45) discard; vec3 n=normalize(vN), V=normalize(uCam-vW), c=a.rgb*(0.86+0.28*vR); bool pad=vG<0.01; if(!pad) c*=0.78;
        if(pad&&!gl_FrontFacing){ c=vec3(0.115,0.045,0.035)*(0.6+1.6*dot(a.rgb,vec3(0.33))/0.1*0.5); n=-n; }      // the back of a turned-up rim
        float cu=curseAt(vW.xz); vec3 c0=c; c=mix(c,vec3(dot(c,vec3(0.3,0.4,0.3)))*vec3(0.5,0.25,0.65)*0.5,cu*0.8);
        if(pad){ float e=dot(a.rgb,vec3(0.33)); n=normalize(n+vec3(dFdx(e),0.,dFdy(e))*4.+(vec3(vnoise(vW.xz*9.),0.,vnoise(vW.zx*9.+4.))-vec3(0.5,0.,0.5))*0.22); }
        float ndl=dot(n,uMoonDir), lit=max(ndl,0.)+max(-ndl,0.)*0.35;
        vec3 col=c*(hemi(n)*2.2+MOON*lit*1.5);
        col*=0.45+0.55*vA;
        if(pad){ float f=pow(1.-max(dot(n,V),0.),4.); col+=hemi(vec3(0.,1.,0.))*(0.03+0.42*f)+MOON*pow(max(dot(reflect(-V,n),uMoonDir),0.),40.)*0.5;      // wet
          float b=vnoise(vW.xz*46.+vR*9.); col+=smoothstep(0.89,0.95,b)*(1.-smoothstep(3.,9.,distance(vW,uCam)))*(hemi(vec3(0.,1.,0.))*0.5+MOON*0.25); }      // beads of water, close by
        else { vec3 em=mix(c0*vG*0.22,vec3(1.,0.15,0.85)*vG*0.9,cu); col+=em*(0.9+0.1*sin(uTime*2.+vW.x)); }
        gl_FragColor=vec4(fogIt(col,vW),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`;
  return m; });
const lilies = (v, dist, cap) => ({ lods: [0, 1, 2].map(l => ({ build: () => plantGeometry(LILIES, v, l) })), dist, cap, material: lilyMat });

// The bed under the lakes and the black water (bog_under.js, mere_under.js, hw_under.js, heart_under.js) is sown with this kind's own shapes: it copies
// the reed's geometry, takes the brown triangles (the heads) out by their colours, and draws it with the plants' plain painted material. A picture card
// would show there as a plank, so the copy it is handed is a real water weed (waterweed.js: ribbons, pondweed and milfoil, painted in its corners).
const shore = l => { const g = plantGeometry(REEDS, 2, l); if (g.clone.weed) return g;
  Object.defineProperty(g.attributes, 'color', { enumerable: false, value: { getX: () => 0, getY: () => 1 } });      // (none of it is a brown head; not sent to the graphics card)
  g.clone = () => weedGeometry(l); g.clone.weed = true; return g; };

export const KINDS = {
  reed: (d) => ({ ...reeds(2, [d.dist[0] * 0.6, d.dist[0] * 1.3, d.dist[1]], d.cap), lods: [0, 1, 2].map(l => ({ build: () => shore(l) })) }),
  reedbed: (d, Q) => reeds(0, [Q.smallD * 0.45, Q.smallD * 1.2, d.dist[1]], [1100, 3000, 9000]),
  lily: (d) => lilies(0, [d.dist[0] * 0.45, d.dist[0], d.dist[1]], d.cap),
  lilypads: (d, Q) => lilies(1, [Q.smallD * 0.35, Q.smallD * 0.9, d.dist[1]], [500, 1500, 4000]),
  bulrush: (d, Q) => reeds(1, [Q.smallD * 0.45, Q.smallD * 1.1, d.dist[1]], [700, 2000, 4000]),
};
