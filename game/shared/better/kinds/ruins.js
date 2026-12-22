// The ruined houses under Frostcrown's ice: the same remade house and roof (kits/ruinhouse, ruinroof), its moss and ivy frozen grey and snow lying on
// everything that faces the sky. Only the paint changes, and only in that land; every other land takes the models as they are.
import * as THREE from 'three';
import { bakedMaterial } from 'ea/edges/bake/baked.js';
import HOUSE from 'ea/kits/bake/ruinhouse.baked.js';
import ROOF from 'ea/kits/bake/ruinroof.baked.js';
const AT = 'float cu=curseAt(vW.xz);', made = new Map();
function snowed(D) {
  if (made.has(D)) return made.get(D);
  const b = bakedMaterial(D); let m = b;
  if (b.fragmentShader && b.fragmentShader.includes(AT)) {
    m = new THREE.ShaderMaterial({ uniforms: b.uniforms, defines: { ...b.defines }, vertexShader: b.vertexShader, fragmentShader: b.fragmentShader.replace(AT, `
        { c=mix(c, vec3(dot(c,vec3(0.3,0.5,0.2)))*vec3(1.5,1.65,1.75)+0.02, moss*0.85);                                  // what grew is frozen
          float br=vnoise(vW.xz*3.1+vW.y*2.3)*0.6+vnoise(vW.xz*9.7+vW.y*5.1)*0.4, sky=normalize(vN).y;
          float lie=smoothstep(0.38,0.72,mix(sky,n.y,0.55)+(br-0.5)*0.55);                                                 // snow lies on tops, ledges, sills
          float blown=smoothstep(0.62,0.95,br+0.35*max(0.,dot(normalize(vN),normalize(vec3(-0.6,0.25,0.75))))-0.18*ao)*0.4; // and is blown into the joints on one side
          float foot=smoothstep(0.75,0.05,vL.y+(br-0.5)*0.9)*0.8;                                          // and drifts at the foot
          c=mix(c, vec3(0.56,0.62,0.74)*(0.88+0.2*br), clamp(max(lie,max(blown,foot)),0.,1.)); }
        ` + AT) });
    m.userData = { ...b.userData };
  }
  made.set(D, m); return m;
}
const frost = w => /frost/i.test([w && w.id, w && w.name, w && w.place && w.place.id, w && w.place && w.place.name].join(' '));
export const KINDS = {
  ruinhouse: (d, Q, w) => (frost(w) ? { material: () => snowed(HOUSE) } : {}),
  ruinroof: (d, Q, w) => (frost(w) ? { material: () => snowed(ROOF) } : {}),
};
