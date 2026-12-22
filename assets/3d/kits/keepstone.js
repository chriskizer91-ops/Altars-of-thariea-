// bump pictures slimmed (tools/models/slim_pictures.py)
// Hearthstone Keep's stone (Dec 22, 2026): its ten pieces (keep_pieces.js, made by tools/models/places/keep.py on Eleven Altars' own plan) and the one
// material they all wear: four seamless tiles of real masonry (keep_tiles.js) laid by the metre, so a wall 57 m long is as sharp as a doorway. Every point carries
// how open it is to the sky, how mossy it is, its stone's own shade, and what it is made of (dressed courses, one block, flagstones, rubble core).
// Lit as the game's other baked stones are (edges/bake/baked.js: the same moon, sky, curse and fog).
//   keepGeometry(name, lod)   shared, made once; keepMaterial()   one for all the pieces
import * as THREE from 'three';
import { U, GLSL } from 'ea/world.js';
import TILES from './keep_tiles.js';
import PIECES from './keep_pieces.js';
const b64 = s => { const b = atob(s), a = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return a; }, GEO = new Map();
export const KEEP_NAMES = Object.keys(PIECES);
export function keepGeometry(name, lod = 0) {
  const key = name + (lod ? 1 : 0); if (GEO.has(key)) return GEO.get(key); const D = PIECES[name], m = lod ? D.far : D.near, n = m.verts, bb = D.bbox, ub = D.uvbox, P = new Uint16Array(b64(m.pos).buffer), T = new Uint16Array(b64(m.uv).buffer), pos = new Float32Array(n * 3), uv = new Float32Array(n * 2);
  for (let i = 0; i < n; i++) { for (let c = 0; c < 3; c++) pos[i * 3 + c] = bb[c] + (bb[c + 3] - bb[c]) * P[i * 3 + c] / 65535; for (let c = 0; c < 2; c++) uv[i * 2 + c] = ub[c] + (ub[c + 2] - ub[c]) * T[i * 2 + c] / 65535; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Int8Array(b64(m.nrm).buffer), 3, true)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setAttribute('stone', new THREE.BufferAttribute(b64(m.st), 4, true)); g.setIndex(new THREE.BufferAttribute(new Uint16Array(b64(m.idx).buffer), 1));
  g.computeBoundingSphere(); g.computeBoundingBox(); g.userData.tris = m.tris; g.userData.baked = 'keep ' + name; GEO.set(key, g); return g;
}
let TEX = null;
function textures() {
  if (TEX) return TEX; const small = typeof matchMedia !== 'undefined' && matchMedia('(pointer: coarse)').matches, S = small ? 512 : 1024, n = TILES.length;
  const mk = (s, fill) => { const a = new Uint8Array(s * s * n * 4); for (let i = 0; i < a.length; i++) a[i] = fill[i & 3]; const t = new THREE.DataArrayTexture(a, s, s, n); t.format = THREE.RGBAFormat; t.type = THREE.UnsignedByteType; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = small ? 4 : 8; t.needsUpdate = true; return t; };
  TEX = { col: { value: mk(2, [122, 119, 114, 235]) }, nid: { value: mk(2, [128, 128, 128, 255]) }, size: { value: new THREE.Vector4(...TILES.map(t => 1 / t.size)) } };
  const im = b => new Promise((a, r) => { const i = new Image(); i.onload = () => a(i); i.onerror = r; i.src = 'data:image/webp;base64,' + b; });
  TEX.ready = (async () => { const C = mk(S, [0, 0, 0, 0]), N = mk(S, [0, 0, 0, 255]), c = document.createElement('canvas'); c.width = S; c.height = S * 4; const g = c.getContext('2d', { willReadFrequently: true }), q = S * S;
    for (let k = 0; k < n; k++) { const L = TILES[k], [ic, ia] = await Promise.all([im(L.col), im(L.nao)]), o = q * k; g.drawImage(ic, 0, 0, S, S); const A = g.getImageData(0, 0, S, S).data; g.drawImage(ia, 0, 0, S, S * 4); const B = g.getImageData(0, 0, S, S * 4).data;
      for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const s = y * S + x, d = (o + (S - 1 - y) * S + x) * 4; C.image.data[d] = A[s * 4]; C.image.data[d + 1] = A[s * 4 + 1]; C.image.data[d + 2] = A[s * 4 + 2]; C.image.data[d + 3] = B[(s + 2 * q) * 4]; N.image.data[d] = B[s * 4]; N.image.data[d + 1] = B[(s + q) * 4]; N.image.data[d + 2] = B[(s + 3 * q) * 4]; }
      L.col = L.nao = null; }
    const a = TEX.col.value, b = TEX.nid.value; TEX.col.value = C; TEX.nid.value = N; a.dispose(); b.dispose(); })().catch(e => console.warn('the keep\'s stone failed to load', e));
  return TEX;
}
export const keepReady = () => (TEX ? TEX.ready : Promise.resolve());
let MAT = null;
export function keepMaterial() {
  if (MAT) return MAT; const T = textures();
  MAT = new THREE.ShaderMaterial({ uniforms: { ...U, uKC: T.col, uKN: T.nid, uKS: T.size },
    vertexShader: GLSL + `attribute vec4 stone; varying vec3 vN; varying vec3 vW; varying vec2 vT; varying float vY; varying vec3 vS; flat varying float vLay;
      void main(){ mat4 m=modelMatrix;
        #ifdef USE_INSTANCING
        m=m*instanceMatrix;
        #endif
        vec4 w=m*vec4(position,1.); vN=normalize(mat3(m)*normal); vW=w.xyz; vT=uv; vY=position.y; vS=stone.xyz; vLay=floor(stone.w*255./60.); gl_Position=projectionMatrix*viewMatrix*w; }`,
    fragmentShader: `precision highp sampler2DArray;\n` + GLSL + `uniform sampler2DArray uKC; uniform sampler2DArray uKN; uniform vec4 uKS; varying vec3 vN; varying vec3 vW; varying vec2 vT; varying float vY; varying vec3 vS; flat varying float vLay;
      void main(){
        vec3 N=normalize(vN); if(!gl_FrontFacing) N=-N; int L=int(vLay+.5); float S=L==0?uKS.x:L==1?uKS.y:L==2?uKS.z:uKS.w, dist=distance(vW,uCam), up=smoothstep(0.35,0.85,N.y), side=1.-smoothstep(0.35,0.8,abs(N.y));
        vec2 st=vT*S; vec4 ca=texture(uKC,vec3(st,vLay)), nd=texture(uKN,vec3(st,vLay)); vec3 c=pow(ca.rgb,vec3(2.2)); float ta=ca.a; vec2 s=(nd.rg-0.50196)*3.;
        // the same stone in another shade each time the tile comes round, and each block of dressed work in its own
        float rep=floor(st.x)*2.399+floor(st.y)*4.113, q=sin(nd.b*37.+rep*1.7), q2=sin(nd.b*23.+rep*2.9+1.); float own=(L==0||L==2)?1.:0.; c*=1.+own*(0.16*q); c*=mix(vec3(1.),mix(vec3(1.10,0.99,0.84),vec3(0.94,1.,1.07),q2*0.5+0.5),own*0.75);
        c*=mix(1.,0.72+0.56*vS.z,1.-own)*mix(vec3(1.),mix(vec3(0.97,1.,1.04),vec3(1.06,1.,0.90),fract(vS.z*7.3)),1.-own);
        // a finer grain close up, from the block's own face
        { float f=1.-smoothstep(4.,16.,dist); if(f>0.01){ vec2 g=vT*uKS.y*2.6+0.37; vec4 a=texture(uKC,vec3(g,1.)); vec2 b=(texture(uKN,vec3(g,1.)).rg-0.50196)*3.; s+=b*0.55*f*smoothstep(0.35,0.8,ta); c*=mix(1.,clamp(dot(a.rgb,vec3(0.3333))*2.05,0.6,1.5),0.55*f); } }
        s*=1.-0.45*smoothstep(50.,170.,dist);
        // the frame the tile lies in, from the slope of the place on screen
        vec3 p0=dFdx(vW), p1=dFdy(vW); vec2 t0=dFdx(vT), t1=dFdy(vT); vec3 a0=cross(p1,N), a1=cross(N,p0), T=a0*t0.x+a1*t1.x, B=a0*t0.y+a1*t1.y; float md=max(dot(T,T),dot(B,B)), im=md>0.?inversesqrt(md):0.;
        // weather: slow light and dark, rain runs under every ledge, damp and green at the foot, lichen, moss where it lies level
        vec2 pw=vec2(vT.x,vY); float n1=vnoise(vW.xz*0.21+vec2(vY*0.17,vY*0.11)), n2=vnoise(pw*vec2(0.9,0.55)+7.), n3=vnoise(pw*3.1+vW.xz*0.7), n4=vnoise(vT*11.);
        c*=0.74+0.52*n1; c*=1.-0.16*smoothstep(0.35,0.8,n2);
        float run=smoothstep(0.50,0.92,vnoise(vec2(vT.x*2.3+vW.x*0.1,vY*0.13+3.))*0.62+vnoise(vec2(vT.x*8.3,vY*0.26))*0.42)*side*(0.4+0.6*n2); c*=mix(vec3(1.),vec3(0.52,0.51,0.49),run*0.42);
        float lic=smoothstep(0.60,0.72,n3*0.62+n4*0.38)*smoothstep(0.42,0.75,n2); c=mix(c,vec3(0.30,0.305,0.245)*(0.7+0.6*n4),lic*0.24*(1.-run));
        float foot=smoothstep(2.4,0.1,vY+1.4*(n2-0.5))*side; c*=mix(vec3(1.),vec3(0.66,0.72,0.60),foot*0.75);
        float gap=1.-smoothstep(0.45,0.85,ta), mo=vS.y*(0.35+0.65*up)+foot*0.42*gap+0.30*gap*smoothstep(0.55,0.8,n1)*side; mo=smoothstep(0.42,0.66,mo*0.95+(n3-0.5)*0.75+(n4-0.5)*0.35)*step(0.02,mo); c=mix(c,mix(vec3(0.045,0.058,0.020),vec3(0.105,0.115,0.042),n4)*(0.65+0.7*n3),mo*0.88); s*=1.-0.5*mo; ta=mix(ta,1.,mo*0.5);
        vec3 n=normalize(N-(T*s.x+B*s.y)*im);
        float ao=vS.x*vS.x*(0.35+0.65*ta), cu=curseAt(vW.xz); c=mix(c,vec3(dot(c,vec3(0.3,0.4,0.3)))*vec3(0.5,0.25,0.65)*0.5,cu*0.8); c*=0.68+0.32*vS.x;
        float lit=max(dot(n,uMoonDir),0.); c*=1.28; vec3 col=c*(hemi(n)*2.2*(0.30+0.70*ao)+MOON*lit*1.5*mix(0.42,1.,ao)); col+=c*0.10*ao;
        gl_FragColor=vec4(fogIt(col,vW),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` });
  MAT.userData.baked = 'keep stone'; MAT.userData.ready = T.ready; return MAT;
}
