// The ice's and the glass's material: the bake's own (baked.js: the valley's moon and sky light, fog, the curse, the baked
// maps) with light that goes INTO the piece, all on a solid surface (no real transparency: it sorts badly and costs a phone too much).
//   thin     a baked picture of how thin the piece is behind each point (measured inside the high model): thin edges and
//            tips let through what is behind them and glow with the light from behind; thick parts keep the glass's deep colour
//   behind   what a bent look through the piece would meet: the haze and the sky above the horizon, the lit ground below it
//   inside   the crack and flow lines of the piece's own fine grain photo, seen a second time a hand's breadth INSIDE the surface,
//            so they slide against the surface as you walk past
//   skin     the sky's sheen at a glancing look, and the moon's sharp glint
// Snow and sand (the bake's moss mask) stay matt. The piece's numbers are its bake's meta.crystal:
//   clear 0..1 how much is seen through; dens how fast its colour deepens; ior how far a look is bent; gnd the ground's colour;
//   inner, spec, glow strengths; vary 1 = each piece leans to its own hue (the Glass Desert's sea green, amber and smoke)
// A piece without meta.crystal gets the old faint glint, as before.   (Altars of Thariea, Dec 22, 2026)
import * as THREE from 'three';
import { bakedMaterial, bakedPieceMaterial } from './baked.js';

const LIT = 'vec3 col=c*(hemi(n)*2.2*(0.3+0.7*ao)+MOON*lit*1.5*mix(0.45,1.,ao));';
const SHINE = `
        { vec3 V=normalize(uCam-vW); float sp=pow(max(dot(reflect(-uMoonDir,n),V),0.),40.); float fr=pow(1.-max(dot(n,V),0.),4.);
          col+=(MOON*sp*0.3*ao+hemi(n)*fr*0.12*ao)*(1.-moss); }`;
const DECL = `uniform vec4 uCr; uniform vec4 uCi; uniform vec3 uGnd; varying vec3 vLV; varying vec4 vHue;
      // what lies in a direction: the lit ground, the haze at the horizon, the darker sky above, brighter toward the moon
      vec3 crEnv(vec3 d){ vec3 g=uGnd*(hemi(vec3(0.,1.,0.))*2.2+MOON*uMoonDir.y*1.5), s=mix(uFogColor*1.45,uFogColor*vec3(.62,.66,.92),smoothstep(0.02,.75,d.y));
        float m=max(dot(d,uMoonDir),0.); s+=MOON*(m*m*m*.35+pow(m,24.)*.7); return mix(g,s,smoothstep(-.16,.10,d.y)); }
      float crIn(vec3 q, vec3 w){ return texture2D(uDet,q.zy*vec2(1.,-1.)).r*w.x+texture2D(uDet,q.xy*vec2(1.,-1.)).r*w.z+texture2D(uDet,q.xz).r*w.y; }
      `;
const CRYSTAL = `
        { float k=1.-moss, thin=texture2D(uMask,vUv).b; vec3 V=normalize(uCam-vW); float nv=abs(dot(n,V)), up=n.y*.5+.5;
          vec3 T=c/max(max(c.r,max(c.g,c.b)),.02);                                               // its own colour, full strength
          vec3 T0=mix(vec3(1.),T,uCi.w);
          float thick=1.-thin, path=(.40+thick*thick*1.5)*mix(1.35,1.,nv);
          vec3 tr=pow(clamp(mix(c*1.05,T,.25),.012,1.),vec3(uCr.y*path));                            // what the depth lets through
          vec3 R=normalize(-V-n*uCr.z*(.4+.6*thick));                                           // the look, bent
          vec3 see=crEnv(R)*tr;
          vec3 amb=hemi(vec3(0.,1.,0.))*2.2;
          #ifdef DETAIL
          { vec3 w=pow(abs(normalize(vLN)),vec3(4.)); w/=w.x+w.y+w.z; vec3 I=normalize(-normalize(vLV)-normalize(vLN)*.7);
            float far=1.-smoothstep(14.,55.,distance(vW,uCam)); vec3 q=vL*uDetTile*.55;
            float a=crIn(q+I*.13,w);
            #ifndef PHONE
            a=max(a,crIn(q*1.7+.37+I*.42,w)*.92);
            #endif
            float vein=smoothstep(.60,.86,a)*far*uCi.x; see=see*(1.-.25*vein)+vein*(amb+MOON*.6)*mix(T0,vec3(1.),.45)*(.10+.22*thick)*(.35+.65*ao); }
          #endif
          float back=pow(max(dot(-V,uMoonDir),0.),2.)*.9+max(dot(-n,uMoonDir),0.)*.7+.25;         // light from behind comes through the thin parts
          vec3 glow=T0*T0*thin*thin*(amb*.42+MOON*back*.62)*uCi.z;
          float fr=.06+.94*pow(1.-nv,4.5);
          vec3 rf=reflect(-V,n); float hz=max(dot(rf,uMoonDir),0.);
          vec3 skin=crEnv(rf)*fr*(.35+.65*ao)+MOON*(pow(hz,220.)*2.4+pow(hz,26.)*.16)*uCi.y*(.3+.7*ao);
          float cl=uCr.x*mix(.55,1.,ao);
          col=mix(col,mix(col,see,cl)+glow+skin,k*(1.-cu*.6)); }`;
const HUE = `{ vec2 sd=floor(m[3].xz*4.); float h=vnoise(sd*.021+3.)*.75+hash12(sd)*.5; // in drifts across the land, and piece by piece: sea green, amber, smoke
        vHue=vec4(h<.50?mix(vec3(.20,.70,.60),vec3(.34,.82,.62),h*2.):h<.80?vec3(.98,.70,.34):vec3(.46,.50,.64),h<.50||h>=.80?.55:.88); }`;
const CACHE = new WeakMap(), MATS = new WeakMap();
const small = () => typeof matchMedia !== 'undefined' && matchMedia('(pointer: coarse)').matches;

export function crystalMaterial(D, o = {}) {
  let per = MATS.get(D); if (!per) MATS.set(D, per = {}); const key = o.kind || 'grey'; if (per[key]) return per[key];
  const base = bakedMaterial(D, { ...o, plain: true }), C = D.meta.crystal; let fs = base.fragmentShader, vs = base.vertexShader;
  if (!fs.includes(LIT) || !fs.includes('varying vec3 vN;')) { console.warn('crystal: the baked shader changed; plain look for', D.meta.name); return (per[key] = base); }
  fs = fs.replace('varying vec3 vN;', DECL + 'varying vec3 vN;').replace(LIT, LIT + CRYSTAL);
  const gr = (C.grain ?? .5).toFixed(3); fs = fs.replace('(h-0.5)*0.028*fade)', `(h-0.5)*0.028*fade*mix(${gr},.45,moss))`).replace('c*=1.+(h-0.5)*0.55*fade*', `c*=1.+(h-0.5)*0.55*fade*mix(${gr},.35,moss)*`);
  if (C.vary) fs = fs.replace('float cu=curseAt(vW.xz);', '{ float si=vHue.a>.7?1.:smoothstep(.86,.97,dot(normalize(c+.001),normalize(vHue.rgb))); c=mix(c,vHue.rgb*(.50+.60*max(c.r,max(c.g,c.b))),(1.-moss)*vHue.a*si); c.gb=mix(max(c.gb,c.r*vec2(.70,.31)),c.gb,moss); } float cu=curseAt(vW.xz);');      // each piece leans to its own hue (worked out once a corner, below)
  vs = vs.replace('varying vec3 vN;', 'varying vec3 vLV; varying vec4 vHue; varying vec3 vN;').replace('gl_Position=projectionMatrix*viewMatrix*w;', `vLV=(uCam-w.xyz)*mat3(m); ${C.vary ? HUE : ""} gl_Position=projectionMatrix*viewMatrix*w;`);
  const m = new THREE.ShaderMaterial({ uniforms: { ...base.uniforms, uCr: { value: new THREE.Vector4(C.clear, C.dens * 2, C.ior, 0) }, uCi: { value: new THREE.Vector4(C.inner, C.spec, C.glow, C.glowTint ?? .7) }, uGnd: { value: new THREE.Vector3(...C.gnd) } },
    defines: { ...base.defines, ...(small() ? { PHONE: 1 } : {}) }, vertexShader: vs, fragmentShader: fs });
  m.userData = { ...base.userData, crystal: true }; return (per[key] = m);
}
export function icePieceMaterial(P, kind) {
  if (P.useBake && P.baked.meta.crystal) return crystalMaterial(P.baked, { kind });
  const base = bakedPieceMaterial(P, kind); if (!base) return null;
  let m = CACHE.get(base); if (m) return m;
  if (!base.fragmentShader.includes(LIT)) return base;
  m = new THREE.ShaderMaterial({ uniforms: base.uniforms, defines: { ...base.defines }, vertexShader: base.vertexShader, fragmentShader: base.fragmentShader.replace(LIT, LIT + SHINE) });
  m.userData = { ...base.userData }; CACHE.set(base, m);
  return m;
}
