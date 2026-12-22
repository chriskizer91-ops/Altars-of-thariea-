// The meadow (Dec 22, 2026): soft grass and real little flowers in place of the fat wedge blades and the six-sided plates.
// The three functions below take the place of world.js makeGrass() (their text is put into the class while bundling, so THREE, U, GLSL,
// FINISH and rng are world.js's own). updateTiles(), thinGrass(), the settings per device and the test panel's switches stay as they are.
//
// How it is made:
//   near (within Q.grassR0): tufts, plus thousands of fine blades. A tuft is a bent card of 4 triangles that shows a picture of some 100
//     modelled blades (plants/grass.tex.js, tools/models/places/grass.py). A unit of 5 triangles is one curved blade and two short ones.
//   far: the same tufts, wider the further off they stand. The first tufts of every near patch are exactly the far patch's tufts, and the
//     rest shrink away before grassR0, so nothing changes where near turns to far.
//   the ground's own colour is photographed from above now and then into a small picture (groundPic) with the land's own ground
//     material; the grass takes some of it near by and all of it far off, so it melts into any ground, however that is painted.
//   grassLook (Frostcrown, Red Mesas, Glass Desert) finds its texts here as before; its colours now count (uOwn): the dusk's green covered them.
//   how many units are drawn is still thinGrass's (Q.keepNear, Q.keepFar), worked back below.
function makeGrass() {
  const Q = this.Q, T = this.TILE, TT = T * T;
  const pic = this.meadowPic(GRASS_PIC, false), bloomPic = this.meadowPic(FLOWER_PIC, true), gnd = this.uGnd = { value: null }, gk = this.uGK = { value: 0 };
  const blank = new THREE.DataTexture(new Uint8Array([0, 0, 0, 0]), 1, 1); blank.needsUpdate = true; gnd.value = blank;
  const v4 = a => a.map(p => new THREE.Vector4(...p)), own = { value: this.place && this.place.grassLook ? 1 : 0 };
  // ---------------------------------------------------------------- the shared shader pieces
  const HEAD = GLSL + `
        uniform sampler2D uGnd; uniform float uGK;
        vec3 groundN(vec2 p,float h){ return normalize(vec3(h-texture2D(uH,hmUV(p+vec2(1.6,0.))).r,1.6,h-texture2D(uH,hmUV(p+vec2(0.,1.6))).r)); }
        vec2 turnTo(vec2 a,vec2 to,float k){ float c=dot(a,to), s=to.x*a.y-to.y*a.x; float th=atan(s,c); th-=k*sin(2.*th); float cc=cos(th), ss=sin(th); return vec2(to.x*cc-to.y*ss,to.x*ss+to.y*cc); }   // a card turns away from standing edge-on to the eye, without a jump
        float wave(vec2 p){ return sin(uTime*1.5+p.x*0.11+p.y*0.08); }
        `;
  const mk = (geo, blades, tris, fadeA, fadeB, cap, w) => {
    const g = geo, it = new THREE.InstancedBufferAttribute(new Float32Array(cap * 2), 2); it.setUsage(THREE.DynamicDrawUsage);
    g.setAttribute('iTile', it); g.instanceCount = 0;
    const m = new THREE.ShaderMaterial({
      uniforms: { ...U, uW: { value: 0.055 * w }, uHg: { value: 0.42 }, uFadeA: { value: fadeA }, uFadeB: { value: fadeB }, uR0: { value: Q.grassR0 }, uPic: pic, uGnd: gnd, uGK: gk, uOwn: own, uTuft: { value: v4(GRASS_PIC.meta.place) }, uTop: { value: GRASS_PIC.meta.top } }, side: THREE.DoubleSide,
      vertexShader: HEAD + `attribute vec3 aBlade; attribute vec4 aV; attribute vec2 iTile; uniform float uW,uHg,uFadeA,uFadeB,uR0,uOwn; uniform vec4 uTuft[4]; uniform float uTop[4];
        varying vec3 vR; varying vec3 vP; varying vec3 vL; varying vec3 vW; varying vec4 vU; varying vec4 vG;
        void main(){ vec2 wp=iTile+aBlade.xy; vec2 uv=hmUV(wp); vec4 b=texture2D(uB,uv); float h=texture2D(uH,uv).r;
          float r1=hash12(wp*1.7), r2=hash12(wp*3.1+7.); float d=distance(uCam.xz,wp);
          float keep=step(aBlade.z,mix(1.-pow(1.-min(b.r,1.),5.),b.r,uOwn))*step(0.012,b.r)*(1.-smoothstep(uFadeA,uFadeB,d));   // as dense as the land's map says, thin places a little fuller
          for(int i=0;i<3;i++) keep*=mix(1.,smoothstep(uSites[i].z*0.55,uSites[i].z,distance(wp,uSites[i].xy)),uSites[i].w);
          bool card=aV.z<0.5; float near=fract(aV.z), t=aV.y, thin=r1*0.5;                                          // near: drawn only near by; each goes at its own distance
          keep*=1.-step(0.1,near)*smoothstep(0.42+thin,0.5+thin,d/uR0);
          if(card) keep*=smoothstep(0.55,1.25,distance(uCam,vec3(wp.x,h+0.2,wp.y)));                                 // a picture is not held right before the eye: there the real blades stand alone
          float pt=vnoise(wp*0.03), cl=vnoise(wp*0.8+40.), cl2=vnoise(wp*0.23+11.);
          float hg=uHg*(0.75+r1*0.5)*(0.55+0.8*b.r)*(0.7+0.6*pt)*keep;
          hg*=(0.62+0.76*cl)*(card?1.62*mix(1.22,1.,b.r):aV.z<1.9?1.2:0.62);                                                         // it grows in clumps, higher and lower
          float far=smoothstep(uR0*0.45,uFadeB*0.8,d), melt=smoothstep(max(16.,uR0*0.6),uR0*1.2+24.,d); hg*=1.-0.35*far;
          float ang=r2*6.2831; vec2 dir=vec2(cos(ang),sin(ang)); float ca=cl2*12.5; dir=normalize(dir*0.75+vec2(cos(ca),sin(ca))*0.85+1e-3);
          vec2 toC=uCam.xz-wp; toC/=max(length(toC),0.01); vec2 cp=vec2(-toC.y,toC.x), perp=turnTo(vec2(-sin(ang),cos(ang)),cp,card?0.42:0.36);
          float on=step(0.001,keep), w=card?hg*0.56*(0.9+0.35*r2)*min(1.3,uW*18.2)*mix(mix(0.62,1.,smoothstep(0.05,0.45,b.r)),1.,uOwn)*mix(1.,2.3,far):(uW*(0.085+0.06*r1)*(aV.z<1.9?1.:0.85)+d*0.0007)*(1.-t*(0.35+0.3*t));
          w*=on; int tk=int(min(3.,pt>0.55?floor(r2*4.):floor(r2*3.12))); if(card) hg*=uTop[tk];
          float wind=(sin(uTime*1.5+wp.x*0.11+wp.y*0.08)*0.5+sin(uTime*3.3+wp.x*0.6)*0.12)*uWind.z*edgeK(wp)+0.3*(r2-0.5)+1.4*gustAt(wp);
          vec3 pos=vec3(wp.x,h-(card?0.035:0.015),wp.y); pos.xz+=perp*aV.x*w; if(card) pos.xz+=vec2(-perp.y,perp.x)*(abs(aV.x)-0.45)*w*(r1*1.1-0.55);
          float lean=card?0.55:0.75+0.9*r1; pos.xz+=(normalize(uWind.xy+1e-5)*wind+dir*lean)*t*t*hg*0.5;
          vec2 pd=pos.xz-uPlayer.xz, ad=pos.xz-uAlly.xz;
          float pp=(1.-smoothstep(0.,1.5,length(pd)))*step(abs(uPlayer.y-h),2.5), pa=(1.-smoothstep(0.,1.5,length(ad)))*step(abs(uAlly.y-h),2.5);
          float push=max(pp,pa)*t*hg; vec2 away=normalize(normalize(pd+1e-4)*pp+normalize(ad+1e-4)*pa+1e-4);
          pos.xz+=away*push*0.9; pos.y+=t*hg*(1.-0.55*push/max(hg,0.01))-t*t*hg*0.12*(lean+abs(wind));
          float cu=curseAt(wp);
          vec3 root=vec3(0.015,0.04,0.02);
          vec3 tipA=mix(vec3(0.12,0.32,0.07),vec3(0.28,0.42,0.06),r1);
          vec3 tipB=mix(vec3(0.30,0.16,0.48),vec3(0.42,0.20,0.40),r2);
          vec3 tip=mix(tipA,tipB,smoothstep(0.72,0.92,pt)*0.7+step(0.9,r2)*0.5);
          { float vv=max(vivAt(wp),uOwn), dr=smoothstep(0.35,0.75,vnoise(wp*0.055+70.));                             // the dusk meadow: fresh to olive to straw, in drifts
            vec3 tipC=mix(vec3(0.068,0.150,0.032),vec3(0.115,0.195,0.042),r1); tipC=mix(tipC,vec3(0.158,0.162,0.050),dr*0.6+step(0.88,r2)*0.25); tipC*=0.85+0.3*cl2;
            tip=mix(tipC,tip,vv); root=mix(vec3(0.022,0.040,0.014),root,vv); }
          vec3 gc=texture2D(uGnd,vec2(wp.x/uSize+0.5,0.5-wp.y/uSize)).rgb; float gl=dot(gc,vec3(0.3,0.5,0.2)), tl=dot(tip,vec3(0.3,0.5,0.2)), gm=uGK*step(0.002,gl);
          tip=mix(tip,gc*mix(clamp(tl/max(gl,0.01),0.8,1.6),1.,melt),gm*mix(0.28,1.,melt)); root=mix(root,gc*mix(0.75-0.4*b.r,1.,melt),gm*mix(0.6,1.,melt));   // it belongs to its ground, and far off it is the ground
          tip=mix(tip,vec3(0.05,0.012,0.07),smoothstep(0.,0.6,cu)); root=mix(root,vec3(0.01,0.,0.015),cu);
          vec3 n=groundN(wp,h); float ndl=max(dot(n,uMoonDir),0.); vec3 V=normalize(pos-uCam);
          vL=hemi(n)*2.2+MOON*ndl*1.6;                                                                              // the ground's own light
          float back=pow(max(dot(V,uMoonDir),0.),3.), sheen=(pow(0.5+0.5*wave(wp),4.)*0.35*uWind.z+0.8*gustAt(wp))*(1.-melt)*(1.-cu);
          vP=tip*(1.+0.7*back*(1.-melt)); vR=root; vG=vec4(cu*step(card?0.82:0.96,r1)*0.6,sheen,melt,0.85-0.6*b.r); vW=pos;
          vec4 q=uTuft[tk]; float mir=step(0.5,fract(r2*7.3))*2.-1.;
          vU=card?vec4(mix(q.x,q.z,0.5+0.485*aV.x*mir),mix(q.y,q.w,0.004+t*0.985),1.,t*uTop[tk]*0.96):vec4(aV.x,r1,0.,t);
          gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.); }`,
      fragmentShader: HEAD + `uniform sampler2D uPic; varying vec3 vR; varying vec3 vP; varying vec3 vL; varying vec3 vW; varying vec4 vU; varying vec4 vG;
        void main(){ vec4 a=texture2D(uPic,vU.xy); float t=vU.w, up=t, sh=0.80+0.16*sign(vU.x)*(1.-t)+0.1*t, dry=0., gl=1.;
          if(vU.z>0.5){ if(a.a<0.42) discard; sh=0.14+1.08*a.r; dry=a.g*0.68; gl=smoothstep(0.15,0.19,a.g); up=mix(t,a.b,0.45); }
          float k=smoothstep(0.02,0.85,up); vec3 straw=mix(vP,vec3(dot(vP,vec3(0.42,0.5,0.3))*1.3)*vec3(1.2,1.,0.58),0.85);
          vec3 c=mix(vR,mix(vP,straw,dry),k)*mix(sh,1.,vG.z*0.75);
          vec3 col=c*vL*mix(mix(vG.w,1.12,smoothstep(0.,0.75,t)),1.,vG.z)+vL*vec3(0.075,0.08,0.075)*vG.y*up*up*sh+vec3(1.,0.15,0.85)*vG.x*up*up*gl*1.1;
          gl_FragColor=vec4(fogIt(col,vW),1.); ${FINISH} }`,
    });
    const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; this.scene.add(mesh);
    return { mesh, it, cap, blades, tris };
  };
  // ---------------------------------------------------------------- the patches: base tufts, then (near only) more tufts and blades, mixed
  // what thinGrass draws is blades x keep x a half, in fives of triangles: `blades` is worked back so that this is the whole patch
  const whole = (tris5, keep) => (tris5 + 0.5) / ((keep || 1) * 0.5);
  const patch = (seed, base, more, units) => {
    const R = rng(seed), rows = [], spots = [], nV = (base + more) * 6 + units * 11, ab = new Float32Array(nV * 3), av = new Float32Array(nV * 4), ix = [];
    let v = 0; const put = (x, z, s, a, t, k) => { ab.set([x, z, s], v * 3); av.set([a, t, k, 0], v * 4); return v++; };
    const tuft = (x, z, s, k) => { const o = v; for (const [a, t] of [[-0.55, 0], [0, 0], [0.55, 0], [-1, 0.62], [0, 1], [1, 0.62]]) put(x, z, s, a, t, k);   // narrow at the foot, its empty top corners cut away
      ix.push(o, o + 1, o + 3, o + 3, o + 1, o + 4, o + 1, o + 2, o + 4, o + 4, o + 2, o + 5); };
    for (let i = 0; i < base; i++) { const x = R() * T, z = R() * T, s = (i + R()) / base; spots.push([x, z]); rows.push(() => tuft(x, z, s, 0)); }
    rows.forEach(f => f()); const mix = [], R2 = rng(seed + 90);
    for (let i = 0; i < more; i++) { const x = R2() * T, z = R2() * T, s = R2(); spots.push([x, z]); mix.push([R2(), () => tuft(x, z, s, 0.25)]); }
    for (let i = 0; i < units; i++) {
      const s = R2(), q = [R2(), R2(), R2(), R2()], c = i % 5 < 3 && spots.length ? spots[(i * 7) % spots.length] : null, x = c ? Math.min(T, Math.max(0, c[0] + (q[0] + q[1] - 1) * 0.42)) : R2() * T, z = c ? Math.min(T, Math.max(0, c[1] + (q[2] + q[3] - 1) * 0.42)) : R2() * T;   // most blades gather about the tufts
      mix.push([R2(), () => {
        const o = v; for (const t of [0, 0.52]) for (const a of [-1, 1]) put(x, z, s, a, t, 1.25); put(x, z, s, 0, 1, 1.25); ix.push(o, o + 1, o + 2, o + 2, o + 1, o + 3, o + 2, o + 3, o + 4);
        for (let j = 0; j < 2; j++) { const x2 = Math.min(T, Math.max(0, x + (q[j * 2] - 0.5) * 0.34)), z2 = Math.min(T, Math.max(0, z + (q[j * 2 + 1] - 0.5) * 0.34)), p = v; put(x2, z2, s, -1, 0, 2.25); put(x2, z2, s, 1, 0, 2.25); put(x2, z2, s, 0, 1, 2.25); ix.push(p, p + 1, p + 2); }
      }]);
    }
    mix.sort((a, b) => a[0] - b[0]).forEach(r => r[1]());
    const tris = ix.length / 3, five = Math.ceil(tris / 5); while (ix.length < five * 15) ix.push(0, 0, 0);
    const g = new THREE.InstancedBufferGeometry(); g.setAttribute('aBlade', new THREE.BufferAttribute(ab, 3)); g.setAttribute('aV', new THREE.BufferAttribute(av, 4)); g.setIndex(new THREE.BufferAttribute(new Uint32Array(ix), 1));
    return { g, tris, five };
  };
  const base = Math.round(TT * (1.6 + 0.0014 * Q.grassFar)), five0 = Math.floor(Q.grassNear * (Q.keepNear || 1) * 0.5);        // five0: what the old near patch drew, in blades of 5 triangles
  const tufts = Math.round(TT * Math.min(17, 4.6 + 0.0012 * Q.grassNear)) - base, near = patch(7, base, tufts, Math.max(0, five0 - Math.round((base + tufts) * 0.8))), farP = patch(7, base, 0, 0);
  this.gNear = mk(near.g, whole(near.five, Q.keepNear), near.tris, Q.grassR1 - 25, Q.grassR1, 2500, 1);
  this.gFar = mk(farP.g, whole(farP.five, Q.keepFar), farP.tris, Q.grassR1 - 25, Q.grassR1, 4000, 1);
  this.gNear.mesh.onBeforeRender = r => this.groundPic(r);
  // ---------------------------------------------------------------- the flowers: a bent stem with its leaves and buds (4 triangles) and a cupped bloom (4)
  {
    const count = Q.flowers, R = rng(99), g = new THREE.InstancedBufferGeometry(), per = 11;
    const ab = new Float32Array(count * per * 3), af = new Float32Array(count * per * 4), idx = [];
    const V = [[-1, 0, 0, 0], [1, 0, 0, 0], [-1, 0.5, 0, 0], [1, 0.5, 0, 0], [-1, 1, 0, 0], [1, 1, 0, 0], [0, 0, 1, 1], [-1, -1, 0, 1], [1, -1, 0, 1], [1, 1, 0, 1], [-1, 1, 0, 1]];
    for (let i = 0; i < count; i++) {
      const x = R() * T, z = R() * T, s = R(), o = i * per; V.forEach((v, k) => { ab.set([x, z, s], (o + k) * 3); af.set(v, (o + k) * 4); });
      idx.push(o, o + 1, o + 2, o + 2, o + 1, o + 3, o + 2, o + 3, o + 4, o + 4, o + 3, o + 5); for (let k = 0; k < 4; k++) idx.push(o + 6, o + 7 + k, o + 7 + (k + 1) % 4);
    }
    g.setAttribute('aBlade', new THREE.BufferAttribute(ab, 3)); g.setAttribute('aF', new THREE.BufferAttribute(af, 4)); g.setIndex(idx);
    const it = new THREE.InstancedBufferAttribute(new Float32Array(2500 * 2), 2); it.setUsage(THREE.DynamicDrawUsage); g.setAttribute('iTile', it); g.instanceCount = 0;
    const m = new THREE.ShaderMaterial({
      uniforms: { ...U, uR: { value: Q.flowerR }, uPic: bloomPic, uGnd: gnd, uGK: gk, uBloom: { value: v4(FLOWER_PIC.meta.bloom) }, uStem: { value: v4(FLOWER_PIC.meta.stem) } }, side: THREE.DoubleSide,
      vertexShader: HEAD + `attribute vec3 aBlade; attribute vec4 aF; attribute vec2 iTile; uniform float uR; uniform vec4 uBloom[6]; uniform vec4 uStem[6];
        varying vec3 vL; varying vec3 vW; varying vec4 vU; varying vec4 vC;
        void main(){ vec2 wp=iTile+aBlade.xy; vec2 uv=hmUV(wp); vec4 b=texture2D(uB,uv); float h=texture2D(uH,uv).r;
          float r1=hash12(wp*2.3), r2=hash12(wp*5.7+1.); float d=distance(uCam.xz,wp);
          float drift=smoothstep(0.38,0.70,vnoise(wp*0.19+30.))*1.7+0.28;                                          // they stand in drifts
          float keep=step(aBlade.z,b.b*0.9*drift)*(1.-smoothstep(uR-10.,uR,d));
          for(int i=0;i<3;i++) keep*=mix(1.,smoothstep(uSites[i].z*0.55,uSites[i].z,distance(wp,uSites[i].xy)),uSites[i].w);
          int kd=int(mod(vnoise(wp*0.05+7.)*13.+r2*2.4,6.)); if(kd==2&&r1>0.4) kd=r1>0.7?5:4;                                     // each drift has its own two or three kinds
          vec3 sz=kd==0?vec3(0.050,0.60,0.10):kd==1?vec3(0.042,0.62,0.04):kd==2?vec3(0.062,0.58,-0.34):kd==3?vec3(0.035,0.52,-0.36):kd==4?vec3(0.032,0.43,0.5):vec3(0.068,0.46,0.);   // half a bloom, the stem, how it cups (metres; metres; share)
          bool side=kd>3; float grow=mix(1.,1.5,smoothstep(7.,uR,d)), s=sz.x*(0.8+0.45*r1)*grow*keep, hg=sz.y*(0.72+0.55*r1)*(0.75+0.35*b.r)*keep;
          float sway=sin(uTime*1.7+wp.x*0.3)*0.08*edgeK(wp)+gustAt(wp)*0.25, wind=sin(uTime*1.5+wp.x*0.11+wp.y*0.08)*0.10*uWind.z*edgeK(wp);
          float a=r2*6.283; vec2 lean=vec2(cos(a),sin(a))*0.16+normalize(uWind.xy+1e-5)*(wind+sway);
          vec2 pd=wp-uPlayer.xz, ad=wp-uAlly.xz; float pp=(1.-smoothstep(0.,1.2,length(pd)))*step(abs(uPlayer.y-h),2.5), pa=(1.-smoothstep(0.,1.2,length(ad)))*step(abs(uAlly.y-h),2.5);
          lean+=normalize(pd+1e-4)*pp*0.8+normalize(ad+1e-4)*pa*0.8; float drop=1.-0.4*max(pp,pa);
          vec2 toC=uCam.xz-wp; toC/=max(length(toC),0.01); vec2 cp=vec2(-toC.y,toC.x); vec3 pos, top=vec3(wp.x+lean.x*hg,h-0.01+hg*drop,wp.y+lean.y*hg);
          float cu=curseAt(wp), vv=vivAt(wp), shade=1.;
          if(aF.w<0.5){ float t=aF.y; vec2 pr=turnTo(vec2(-sin(a),cos(a)),cp,0.45);
            pos=vec3(wp.x,h-0.01+t*hg*drop,wp.y); pos.xz+=lean*t*t*hg+pr*aF.x*hg*0.125; vec4 q=uStem[kd]; vU=vec4(mix(q.x,q.z,0.5+0.49*aF.x),mix(q.y,q.w,0.004+t*0.99),0.,t); shade=0.35+0.65*t; }
          else { vec4 q=uBloom[kd]; vec2 e=aF.xy; vU=vec4(mix(q.x,q.z,0.5+0.49*e.x),mix(q.y,q.w,0.5+0.49*e.y),1.,1.);
            if(side){ vec3 rt=vec3(cp.x,0.,cp.y); if(r1>0.5&&kd==5) rt=-rt; vec3 uo=normalize(vec3(lean.x*0.7,1.,lean.y*0.7)-vec3(toC.x,0.,toC.y)*0.12);
              pos=top+(rt*e.x+uo*(e.y+(kd==4?0.72:0.985)))*s+vec3(toC.x,0.25,toC.y)*aF.z*s*sz.z; }
            else { vec3 N=normalize(vec3(uMoonDir.x*0.35+toC.x*0.5+cos(a)*0.3+lean.x,0.8,uMoonDir.z*0.35+toC.y*0.5+sin(a)*0.3+lean.y)); vec3 X=normalize(cross(N,vec3(cos(a),0.12,sin(a)))), Y=cross(X,N);
              float cup=aF.z>0.5?0.:-sz.z; pos=top+(X*e.x+Y*e.y+N*(cup+0.05))*s; } }
          vec3 pal[6]; pal[0]=vec3(0.95,0.9,1.); pal[1]=vec3(0.35,0.9,1.); pal[2]=vec3(1.,0.3,0.6); pal[3]=vec3(1.,0.72,0.2); pal[4]=vec3(1.,0.3,0.6); pal[5]=vec3(0.6,0.35,1.);
          vC=vec4(mix(pal[kd],vec3(0.35,0.0,0.4),cu),max(vv,cu));
          vec3 n=groundN(wp,h); vL=(hemi(n)*2.2+MOON*max(dot(n,uMoonDir),0.)*1.6)*shade;
          vW=pos; gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.); }`,
      fragmentShader: HEAD + `uniform sampler2D uPic; varying vec3 vL; varying vec3 vW; varying vec4 vU; varying vec4 vC;
        void main(){ vec4 a=texture2D(uPic,vU.xy); if(a.a<0.4) discard; vec3 c=a.rgb; float L=dot(c,vec3(0.35,0.45,0.2));
          if(vU.z>0.5){ c=mix(c,vec3(L)*vec3(0.98,0.97,1.12),0.16)*vec3(0.88,0.92,0.95); c=mix(c,vC.rgb*(0.25+1.6*L),vC.a*0.85); }           // the dusk softens them; near the blight they burn in its own colours
          vec3 col=c*vL*1.02+c*vU.z*vC.a*0.3; gl_FragColor=vec4(fogIt(col,vW),1.); ${FINISH} }`,
    });
    const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; this.scene.add(mesh);
    this.fl = { mesh, it, cap: 2500, tris: count * 8 };
  }
}

// a picture kept as two side by side (colours | outline): made into one with its smaller sizes, each keeping as much outline as the full one, so far tufts stay thick
function meadowPic(D, colour) {
  const t0 = new THREE.DataTexture(new Uint8Array(4), 1, 1); t0.needsUpdate = true; const u = { value: t0 };
  if (typeof Image === 'undefined') return u;
  const im = new Image(); im.onload = () => {
    const H = im.height, W = im.width >> 1, c = document.createElement('canvas'); c.width = W * 2; c.height = H; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0); const s = x.getImageData(0, 0, W * 2, H).data;
    let d = new Uint8Array(W * H * 4); for (let y = 0; y < H; y++) for (let i = 0; i < W; i++) { const o = ((H - 1 - y) * W + i) * 4, p = (y * W * 2 + i) * 4; d[o] = s[p]; d[o + 1] = s[p + 1]; d[o + 2] = s[p + 2]; d[o + 3] = s[p + W * 4]; }
    const cover = (a, k) => { let n = 0; for (let i = 3; i < a.length; i += 4) if (a[i] * k > 107) n++; return n / (a.length / 4); }, want = cover(d, 1), mips = [{ data: d, width: W, height: H }];
    let raw = d; for (let w = W, h = H; w > 1 || h > 1;) {
      const w2 = Math.max(1, w >> 1), h2 = Math.max(1, h >> 1), o = new Uint8Array(w2 * h2 * 4);
      for (let y = 0; y < h2; y++) for (let i = 0; i < w2; i++) { const p = [(y * 2 * w + i * 2) * 4, (y * 2 * w + Math.min(w - 1, i * 2 + 1)) * 4, (Math.min(h - 1, y * 2 + 1) * w + i * 2) * 4, (Math.min(h - 1, y * 2 + 1) * w + Math.min(w - 1, i * 2 + 1)) * 4], q = (y * w2 + i) * 4;
        let A = 0; for (const k of p) A += raw[k + 3]; for (let e = 0; e < 3; e++) { let v = 0; for (const k of p) v += raw[k + e] * (raw[k + 3] + 2); o[q + e] = v / (A + 8); } o[q + 3] = A / 4; }
      raw = o; w = w2; h = h2; const lift = o.slice(); let lo = 1, hi = 5; for (let k = 0; k < 7; k++) { const m = (lo + hi) / 2; if (cover(o, m) < want * 0.86) lo = m; else hi = m; } for (let i = 3; i < lift.length; i += 4) lift[i] = Math.min(255, o[i] * lo); mips.push({ data: lift, width: w, height: h });
    }
    const t = new THREE.DataTexture(d, W, H, THREE.RGBAFormat); t.mipmaps = mips; t.generateMipmaps = false; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.anisotropy = 2; if (colour) t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; u.value = t;
  }; im.src = D.pic; return u;
}

// the ground's own colours seen from above, in one small picture of the whole land: its own material, lit evenly, no haze, its coarsest shapes.
// Taken on the first frame, again as the land's photos arrive, and when the blight's edge moves. If anything goes wrong the grass keeps its own colours.
function groundPic(renderer) {
  const S = this._gp || (this._gp = { f: 0, last: -1e9, key: 0 }); if (S.off || S.busy) return; const f = S.f++;
  const c = U.uCorr ? U.uCorr.value : null, key = (c ? c.x + c.y * 3 + c.z * 7 : 0) + U.uRift.value * 11;
  if (!(f === 0 || f === 25 || f === 120 || f === 400 || (Math.abs(key - S.key) > 2 && f - S.last > 90))) return;
  if (!this.chunks || !this.terrain) { S.off = true; return; }
  S.key = key; S.last = f; S.busy = true;
  const H = this.HALF, seen = [], old = {}, keep = renderer.getRenderTarget(), face = renderer.getActiveCubeFace(), mip = renderer.getActiveMipmapLevel(), ac = renderer.autoClear;
  try {
    if (!S.rt) { S.rt = new THREE.WebGLRenderTarget(384, 384, { type: THREE.HalfFloatType, depthBuffer: true, generateMipmaps: false }); S.cam = new THREE.OrthographicCamera(-H, H, H, -H, 1, 20000); S.cam.position.set(0, 9000, 0); S.cam.up.set(0, 0, -1); S.cam.lookAt(0, 0, 0); S.cam.updateMatrixWorld(); }
    this.terrain.traverse(o => { if (o !== this.terrain) { seen.push([o, o.visible]); o.visible = false; } });
    for (const q of this.chunks) { const L = q.lods[3] || q.lods[2]; if (L) L.mesh.visible = true; }
    for (const [k, v] of [['uHemiLo', 1 / 2.2], ['uHemiHi', 1 / 2.2], ['uMoonC', 0]]) if (U[k]) { old[k] = U[k].value.clone(); U[k].value.setScalar(v); }
    old.uCam = U.uCam.value.clone(); U.uCam.value.set(0, 9000, 0); const fog = U.uFogDensity.value; U.uFogDensity.value = 0;
    try { renderer.autoClear = true; renderer.setRenderTarget(S.rt); renderer.render(this.terrain, S.cam); } finally { U.uFogDensity.value = fog; }
    this.uGnd.value = S.rt.texture; this.uGK.value = U.uHemiLo ? 1 : 0;
  } catch (e) { S.off = true; this.uGK.value = 0; console.warn('groundPic', e && e.message); }
  for (const k in old) U[k].value.copy(old[k]); for (const [o, v] of seen) o.visible = v;
  renderer.autoClear = ac; renderer.setRenderTarget(keep, face, mip); S.busy = false;
}

function nearFirst(a, n, cx, cz) {
  const h = this.TILE / 2, D = this._nf || (this._nf = new Float32Array(4096)); for (let i = 0; i < n; i++) { const x = a[i * 2] + h - cx, z = a[i * 2 + 1] + h - cz; D[i] = x * x + z * z; }
  for (let gap = 121; gap > 0; gap = gap / 3 | 0) for (let i = gap; i < n; i++) { const d = D[i], x = a[i * 2], z = a[i * 2 + 1]; let j = i; for (; j >= gap && D[j - gap] > d; j -= gap) { D[j] = D[j - gap]; a[j * 2] = a[(j - gap) * 2]; a[j * 2 + 1] = a[(j - gap) * 2 + 1]; } D[j] = d; a[j * 2] = x; a[j * 2 + 1] = z; }
}

const method = f => f.toString().replace(/^function /, '  ');
export const PATCHES = [
  ['src/world.js', "import * as THREE from 'three';\n", "import * as THREE from 'three';\nimport GRASS_PIC from 'better-plants/grass.tex.js';\nimport FLOWER_PIC from 'better-plants/flowers.tex.js';\n"],
  // the old way stays in the file under another name (nothing calls it): other changes still find their texts in it
  // the patches nearest the eye are drawn first, so the grass behind them is mostly never painted (one short list, sorted in place)
  ['src/regions/region.js', '    this.gNear.mesh.geometry.instanceCount = nN;', '    this.nearFirst(aN, nN, cx, cz); this.nearFirst(aF, nF, cx, cz); this.nearFirst(aL, nFl, cx, cz);\n    this.gNear.mesh.geometry.instanceCount = nN;'],
  ['src/world.js', '  makeGrass() {\n', method(makeGrass) + '\n' + method(meadowPic) + '\n' + method(groundPic) + '\n' + method(nearFirst) + '\n  makeGrassWas() {\n'],
];
