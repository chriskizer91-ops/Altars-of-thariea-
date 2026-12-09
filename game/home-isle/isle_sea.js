// Altars: the open sea round Home Isle (new for Home Isle). Inside the land's frame (2.2 km square) the sea is Eleven
// Altars' region water (region.js levelWater: drawn wherever the land holds still water). Past the frame this sheet carries
// the same water, with the same look (region.js's water shader, unchanged but for the hole where the frame's own water
// is), out to 9 km, where the dusk haze has long since closed over it. It is 2 triangles and moves with the camera.
import * as THREE from 'three';
import { GLSL } from 'ea/world.js';

const FINISH = '\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n';
export function openSea(scene, world, U) {
  const R = 9000, g = new THREE.PlaneGeometry(2 * R, 2 * R, 1, 1); g.rotateX(-Math.PI / 2);
  const level = world.seaLevel;
  const m = new THREE.ShaderMaterial({
    uniforms: { ...U, uLevel: { value: level }, uInner: { value: world.HALF - 0.5 } }, transparent: false, depthWrite: true,
    vertexShader: 'varying vec3 vW; void main(){ vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }',
    fragmentShader: GLSL + `uniform float uLevel, uInner; varying vec3 vW;
      void main(){ if(max(abs(vW.x),abs(vW.z))<uInner) discard;
        vec2 p=vW.xz; float e=0.4;
        float a=vnoise(p*0.35+uTime*0.3)+vnoise(p*0.9-uTime*0.45)*0.5;
        float bx=vnoise((p+vec2(e,0.))*0.35+uTime*0.3)+vnoise((p+vec2(e,0.))*0.9-uTime*0.45)*0.5;
        float bz=vnoise((p+vec2(0.,e))*0.35+uTime*0.3)+vnoise((p+vec2(0.,e))*0.9-uTime*0.45)*0.5;
        vec3 n=normalize(vec3((a-bx)*0.8,1.,(a-bz)*0.8));
        vec3 v=normalize(uCam-vW); float fr=pow(1.-max(dot(n,v),0.),3.);
        vec3 deep=vec3(0.01,0.04,0.06), sky=uFogColor*1.4;
        vec3 col=mix(deep,sky,0.25+0.75*fr);
        float sp=pow(max(dot(reflect(-v,n),uMoonDir),0.),180.); col+=sp*vec3(1.,0.95,1.2)*6.;
        gl_FragColor=vec4(fogIt(col,vW),1.); ${FINISH} }`,
  });
  const mesh = new THREE.Mesh(g, m); mesh.position.y = level; mesh.frustumCulled = false; mesh.renderOrder = 1; scene.add(mesh);
  return { mesh, tris: 2, update(cam) { mesh.position.x = Math.round(cam.position.x / 50) * 50; mesh.position.z = Math.round(cam.position.z / 50) * 50; } };
}
