// Flat walls and the cool edge light that some lands (Northwood, the Glass Desert, ...) lay over every baked thing: that light is meant for rounded stones; on a wall
// it turns whole door jambs, sills and roofs pale and draws a white line round every stone that stands proud. For the ruins (their files say `walls` in meta) the edge
// light is worked out from a normal turned toward the eye, so only a soft trace of it is left. Everything else keeps it.
export const PATCHES = [
  ['src/edges/bake/baked.js', '...(T.det ? { DETAIL: 1 } : {}),', '...(T.det ? { DETAIL: 1 } : {}), ...(D.meta.walls ? { WALLS: 1 } : {}),'],
  ['src/edges/bake/baked.js', '        gl_FragColor=vec4(fogIt(col,vW),1.);\n', '        #ifdef WALLS\n        vec3 vN=normalize(n+normalize(uCam-vW)*0.55);\n        #endif\n        gl_FragColor=vec4(fogIt(col,vW),1.);\n'],
];
