// The meadow's colours and the shader changes made to copies of Eleven Altars' files while bundling (build.mjs).
// Kept apart from meadow_look.js so the build can read it without three.js. See meadow_look.js for what they do.

// ---------------------------------------------------------------- the two moods (linear colours)
export const MOODS = {
  // Coven: dusk outside Wickhollow (Coven's zone 1: lavender-grey haze, the sky deep blue above, textures painted at dusk)
  coven: {
    fog: [0.15, 0.15, 0.26], fogK: 0.72,           // haze colour; haze thickness against the setting's own
    hemiLo: [0.07, 0.07, 0.07], hemiHi: [0.21, 0.21, 0.29], moon: [0.50, 0.50, 0.60],
    skyTop: [0.075, 0.075, 0.20],
    sceneHemi: ['#9ea4cc', '#3c3c34', 1.5], sceneMoon: ['#e6e2f6', 1.4], bloom: 0.2, exposure: 1.12,
  },
  // Eleven Altars: its own night (game/src/world.js and regions/play.js, unchanged numbers)
  ea: {
    fog: [0.0242, 0.0185, 0.0802], fogK: 1.0,
    hemiLo: [0.05, 0.06, 0.03], hemiHi: [0.16, 0.14, 0.34], moon: [0.62, 0.62, 0.95],
    skyTop: [0.012, 0.008, 0.035],
    sceneHemi: ['#6a58c0', '#203a20', 1.1], sceneMoon: ['#aab0ff', 1.6], bloom: 0.42, exposure: 1.15,
  },
};

// ---------------------------------------------------------------- shader text
// added to Eleven Altars' shared GLSL: the corrupted patch (uCorr: its middle x, z, its radius, and how far out the
// colours start to change), and the mood's light (hemi and MOON become uniforms)
const GLSL_ADD = `
uniform vec4 uCorr; uniform vec3 uHemiLo; uniform vec3 uHemiHi; uniform vec3 uMoonC; uniform float uMood;
// Altars: the test meadow's corrupted patch. corrD: metres from its edge (negative inside), the edge wobbled
float corrD(vec2 p){ return distance(p,uCorr.xy)-uCorr.z+(vnoise(p*0.011)-0.5)*70.+(vnoise(p*0.05+9.)-0.5)*16.; }
// 0: Coven's colours; 1: Eleven Altars' own (from uCorr.w metres out to the edge)
float vivAt(vec2 p){ if(uCorr.z<=0.) return 1.; return 1.-smoothstep(0.,uCorr.w,corrD(p)); }
// Eleven Altars' curse, from the patch's edge to 80 m inside it
// Altars (step 4): one wind for the meadow. uWind: its direction (xy) and strength (z, 1 = today's); uGust: a band of
// stronger wind rolling along it (x: where its front is, metres along the wind; y: how wide; z: how strong, 0 = none)
uniform vec4 uWind; uniform vec4 uGust;
float gustAt(vec2 p){ if(uGust.z<=0.) return 0.; vec2 d=normalize(uWind.xy); return uGust.z*exp(-pow((dot(p,d)-uGust.x)/uGust.y,2.)); }
// Altars (Home Isle, step 3b): the edge where the way out lies (uEdge: its middle xy, how far it reaches z, w: how much
// more (+) or less (-) the plants there move: hard in the sea wind before it eases, standing easy after; z 0 = none)
uniform vec4 uEdge;
float edgeK(vec2 p){ if(uEdge.z<=0.) return 1.; return max(0.,1.+uEdge.w*(1.-smoothstep(uEdge.z*0.45,uEdge.z,distance(p,uEdge.xy)))); }
// Altars (Dec 21): the Tidemark map's colours over the land (shared/mapland.js): uMapC the ground's own colour, uMapM what it
// is (r red rock, b dry sand); a grey stone standing on red rock is red, one on sand is sandy
uniform sampler2D uMapC; uniform sampler2D uMapM; uniform float uMapOn;
vec3 mapStone(vec3 c,vec2 p){ if(uMapOn<0.5) return c; vec2 u=p/uSize+0.5; vec4 m=texture2D(uMapM,u); float L=dot(c,vec3(0.3,0.5,0.2)); float s=max(c.r,max(c.g,c.b))-min(c.r,min(c.g,c.b));
  vec3 t=mix(vec3(0.62,0.25,0.11),texture2D(uMapC,u).rgb,0.35)*L*3.4; return mix(c,t,max(m.r,m.b)*(1.-smoothstep(0.05,0.12,s))); }
vec3 mapGrass(vec3 c,vec2 p){ if(uMapOn<0.5) return c; vec3 g=texture2D(uMapC,p/uSize+0.5).rgb; return mix(c,g*0.42*(0.6+0.8*dot(c,vec3(3.,4.,1.))),0.7); }
float corrAt(vec2 p){ if(uCorr.z<=0.) return 0.; return 1.-smoothstep(-80.,6.,corrD(p)); }
// a plant's or a stone's own colour, made natural: leaves and caps toward a dusk green, wood and stone kept, a little warmer
vec3 covenize(vec3 c){ float L=dot(c,vec3(0.3,0.5,0.2)); float s=max(c.r,max(c.g,c.b))-min(c.r,min(c.g,c.b));
  vec3 g=vec3(0.30,0.42,0.20)*(0.15+1.1*min(L,0.32)); return mix(c*vec3(1.0,0.97,0.9)*0.9,g,smoothstep(0.03,0.14,s)*0.92); }
`;

// [file, from, to]: each "from" must be found exactly once in that file (build.mjs checks)
export const PATCHES = [
  // the shared GLSL: the new uniforms and functions, before the curse
  ['world.js', 'float curseAt(vec2 p){\n', GLSL_ADD + 'float curseAt(vec2 p){\n'],
  // the curse also comes from the meadow's patch
  ['world.js', '  return clamp(c*(0.7+0.6*vnoise(p*0.025)),0.,1.);\n}', '  c=max(c,corrAt(p)); // Altars: the meadow\'s corrupted patch\n  return clamp(c*(0.7+0.6*vnoise(p*0.025)),0.,1.);\n}'],
  // the light follows the mood
  ['world.js', 'vec3 hemi(vec3 n){ return mix(vec3(0.05,0.06,0.03), vec3(0.16,0.14,0.34), n.y*0.5+0.5); }\nconst vec3 MOON = vec3(0.62,0.62,0.95);',
    '// Altars: the light is the mood\'s (meadow_look.js)\nvec3 hemi(vec3 n){ return mix(uHemiLo, uHemiHi, n.y*0.5+0.5); }\n#define MOON uMoonC'],
  // the sky: Coven's dusk (a bluer top, the haze climbing higher, few stars) blending to Eleven Altars' night
  ['world.js', 'vec3 col=mix(uFogColor*1.05, vec3(0.012,0.008,0.035), smoothstep(-0.05,0.55,y));',
    '/* Altars: the sky follows the mood */ vec3 col=mix(uFogColor*1.05, mix(vec3(' + MOODS.coven.skyTop.join(',') + '),vec3(0.012,0.008,0.035),uMood), smoothstep(-0.05,mix(0.85,0.55,uMood),y));'],
  ['world.js', 'col+= band*(vec3(0.16,0.07,0.28)*neb*2.+vec3(0.05,0.08,0.10)*vnoise(d.yz*20.))*smoothstep(-0.05,0.2,y);',
    'col+= band*(vec3(0.16,0.07,0.28)*neb*2.+vec3(0.05,0.08,0.10)*vnoise(d.yz*20.))*smoothstep(-0.05,0.2,y)*(0.15+0.85*uMood); // Altars: the star band fades in Coven\'s dusk'],
  ['world.js', 'col+= star*mix(vec3(1.,0.85,1.),vec3(0.7,0.9,1.),fract(s*13.))*3.;', 'col+= star*mix(vec3(1.,0.85,1.),vec3(0.7,0.9,1.),fract(s*13.))*3.*(0.25+0.75*uMood); // Altars: fewer stars at dusk'],
  // grass: Coven's natural meadow greens and straw far from the patch; Eleven Altars' greens and lavender near it
  ['world.js', 'tip=mix(tip,vec3(0.05,0.012,0.07),smoothstep(0.,0.6,cu)); root=mix(root,vec3(0.01,0.,0.015),cu);',
    '{ float vv=vivAt(wp); vec3 tipC=mix(vec3(0.06,0.11,0.045),vec3(0.12,0.16,0.065),r1); tipC=mix(tipC,vec3(0.19,0.18,0.10),step(0.86,r2)*0.7); // Altars: Coven\'s meadow grass\n' +
    '  tipC=mapGrass(tipC,wp); tip=mix(tipC,tip,vv); root=mix(vec3(0.015,0.025,0.012),root,vv); }\n' +
    '          tip=mix(tip,vec3(0.05,0.012,0.07),smoothstep(0.,0.6,cu)); root=mix(root,vec3(0.01,0.,0.015),cu);'],
  // flowers: Coven's moonpetal, lavender and pale flowers far from the patch
  ['world.js', 'vec3 pc=pal[int(r2*4.99)];', 'vec3 pc=pal[int(r2*4.99)];\n          { vec3 pq[4]; pq[0]=vec3(0.84,0.92,1.); pq[1]=vec3(0.79,0.65,1.); pq[2]=vec3(0.95,0.93,0.8); pq[3]=vec3(0.86,0.72,0.84); pc=mix(pq[int(r2*3.99)]*0.75,pc,vivAt(wp)); } // Altars: Coven\'s herbs'],
  // trees, rocks, bushes, ferns, mushrooms: natural colours far from the patch, their own near it, less glow at dusk
  ['world.js', 'vec3 c=mix(vC,vec3(dot(vC,vec3(0.3,0.4,0.3)))*vec3(0.5,0.25,0.65)*0.5,cu*0.8);',
    'float vv=vivAt(vW.xz); vec3 bc=mapStone(mix(covenize(vC),vC,vv),vW.xz); // Altars: Coven\'s natural colours; the map\'s for stones\n        vec3 c=mix(bc,vec3(dot(bc,vec3(0.3,0.4,0.3)))*vec3(0.5,0.25,0.65)*0.5,cu*0.8);'],
  ['world.js', 'vec3 em=vC*vG*1.6; em=mix(em,vec3(1.,0.15,0.85)*vG*1.5,cu);', 'vec3 em=bc*vG*mix(0.3,1.6,vv); em=mix(em,vec3(1.,0.15,0.85)*vG*1.5,cu); // Altars: less glow at dusk'],
  // fireflies: fewer and dimmer at dusk
  ['world.js', 'float d=distance(w,uCam); vA=(0.5+0.5*sin(uTime*(2.+position.z*3.)+position.x*60.))*(1.-smoothstep(45.,70.,d));',
    'float d=distance(w,uCam); vA=(0.5+0.5*sin(uTime*(2.+position.z*3.)+position.x*60.))*(1.-smoothstep(45.,70.,d))*mix(0.35,1.,vivAt(wp)); // Altars: dimmer at dusk'],
  // Altars (step 4): the gust passes through the grass, the flowers and Eleven Altars' own trees and bushes too
  ['world.js', 'float wind=sin(uTime*1.5+wp.x*0.11+wp.y*0.08)*0.5+sin(uTime*3.3+wp.x*0.6)*0.12+0.3*(r2-0.5);',
    'float wind=(sin(uTime*1.5+wp.x*0.11+wp.y*0.08)*0.5+sin(uTime*3.3+wp.x*0.6)*0.12)*uWind.z*edgeK(wp)+0.3*(r2-0.5)+1.4*gustAt(wp); // Altars (step 4): the gust; (step 3b) the edge'],
  ['world.js', 'float sway=sin(uTime*1.7+wp.x*0.3)*0.08;', 'float sway=sin(uTime*1.7+wp.x*0.3)*0.08*edgeK(wp)+gustAt(wp)*0.25; // Altars (step 4): the gust; (step 3b) the edge'],
  ['world.js', 'float wv=sway*(sin(uTime*1.2+ph)*0.6+sin(uTime*2.9+ph*3.+position.y)*0.25);',
    'float wv=sway*(sin(uTime*1.2+ph)*0.6+sin(uTime*2.9+ph*3.+position.y)*0.25+1.2*gustAt(m[3].xz)); // Altars (step 4): the gust'],
  // Altars (Home Isle, step 2): the landmarks' own pieces are let out, so Home Isle can place them full size at its own
  // spots (game/home-isle/isle_marks.js), as the test meadow let out the Windneedle's
  ['landmarks.js', 'export class Landmarks {', '// Altars: Home Isle places these itself (game/home-isle/isle_marks.js)\nexport { moonstair, needle, well, island, library, elderhollow, cottage, wellstair, observatory, beacon, WIND, WATERFALL, MIST, Col };\nexport class Landmarks {'],
  // Altars (Home Isle, step 2): the Hidden Library's hanging lanterns stay under its lid (on Home Isle the lid sits at the
  // one-third plateau's top, 14 m, not Eleven Altars' 36 m, so the two higher lanterns would hang inside the rock)
  ['landmarks.js', "if (abs(sin(a * 5 + v.y * 0.7 + seed)) > 0.988 && v.y < -0.8) return ['#c8a8ff', -1.3];", "if (abs(sin(a * 5 + v.y * 0.7 + seed)) > (o.veins || 0.988) && v.y < -0.8) return ['#c8a8ff', -1.3]; // Altars (Dec 10): o.veins: wider glowing veins (finds.json driftGlow)"],
  // Altars (Home Isle, step 4): Eleven Altars' home-valley creatures on Home Isle: its water is not one level everywhere,
  // its wall is the island's (the host keeps them in), and its world has no collide (the host may give one)
  ['creatures.js', 'if (S.fly || gh > WL - 0.5) { c.x = nx; c.z = nz; }', 'if (S.fly || gh > (W.wlAt ? W.wlAt(nx, nz) : WL) - 0.5) { c.x = nx; c.z = nz; } /* Altars: the water here, not one level */'],
  ['creatures.js', '{ const ed = edgeD(c.x, c.z); if (ed > 0.95) { c.x *= 0.95 / ed; c.z *= 0.95 / ed; } }', 'if (this.keepIn) this.keepIn(c); else { const ed = edgeD(c.x, c.z); if (ed > 0.95) { c.x *= 0.95 / ed; c.z *= 0.95 / ed; } } /* Altars: the island keeps them in */'],
  ['creatures.js', "(c.hitT > 0 ? 0.4 : 0) + (c.state === 'windup' ? 0.15 : 0)", "(c.hitT > 0 ? (this.auraHit ?? 0.4) : 0) + (c.state === 'windup' ? (this.auraWindup ?? 0.15) : 0) /* Altars (step 4): the host may soften the flash */"],
  ['entity.js', 'function buildWraith() {', 'export function buildWraith() { /* Altars (step 4): Home Isle stages the Blight Wraith itself */'],
  ['creatures.js', 'const act = this.list.filter(c => c.d < 170).sort((a, b) => a.d - b.d).slice(0, ctx.maxCreatures);', "const owes = c => !!(c.thanks && c.thanks.phase !== 'done'), act = this.list.filter(c => c.d < 170).sort((a, b) => (owes(b) - owes(a)) || a.d - b.d).slice(0, ctx.maxCreatures); /* Altars (Dec 11): a calmed animal on its way to say thank-you stays awake until it has (on the Phone only the nearest five are awake; one pushed out of them never came: thanks_awake.py) */"],
  ['creatures.js', 'W.collide(p, S.R * 0.6);', 'if (W.collide) W.collide(p, S.R * 0.6); /* Altars */'],
  ['creatures.js', 'const g = Math.max(W.h(c.x, c.z), S.fly ? WL : -99);', 'const g = Math.max(W.h(c.x, c.z), S.fly ? (W.wlAt ? W.wlAt(c.x, c.z) : WL) : -99); /* Altars */'],
  ['landmarks.js', 'y = floorY + 6 + (k % 3) * 1.5;', 'y = Math.min(floorY + 6 + (k % 3) * 1.5, lidY - 4.6); // Altars: under the lid'],
  // Altars (Home Isle, step 2): two of Eleven Altars' own solid shapes stood in the way of its own stairs, so they could
  // not be walked. Elderhollow: the trunk's wall shape (one radius all the way up) stood across the first twelve
  // shelf-fungus steps, where the trunk flares out at its foot; it now starts 4 m up, where the steps have come inside it
  // (the flared foot keeps its own wall ring, 0 to 4 m). The Wellstair: the shaft's lining stood 1.1 m above the well's
  // rim, an invisible wall across the gap in the low wall where the stair begins; it now stops at the rim.
  ['landmarks.js', 'wallRing(K, ro(12) - 0.5, -0.5, H, 28, 1.1, door, 0.36, 3.5);', 'wallRing(K, ro(12) - 0.5, 4, H, 28, 1.1, door, 0.36, 3.5); // Altars: from 4 m up (see ea_patches.mjs)'],
  ['landmarks.js', 'K.cyl(R + 0.4, R + 0.4, Dp + 1.6, [0, -Dp - 0.5, 0], 32, true);', 'K.cyl(R + 0.4, R + 0.4, Dp + 0.5, [0, -Dp - 0.5, 0], 32, true); // Altars: up to the rim, not above it (see ea_patches.mjs)'],
  // Altars (Home Isle): the Moonwood's heights are worked out from the valley's own code, so its height function is let out
  ['world.js', 'export class World {', '// Altars: Home Isle works out the Moonwood valley\'s heights with this (game/home-isle/isle_world.js)\nexport { heightFn as eaHeightFn };\nexport class World {'],
];

