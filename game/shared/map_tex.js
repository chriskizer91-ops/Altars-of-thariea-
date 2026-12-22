// The pictures whose brushwork the map's ground is painted with (shared/mapland.js mapTerrain): Coven's meadow grass, forest
// floor, rock and dirt (map_ground.js, as shared/make_tex.py packs them), and Coven's cliff picture (map_cliff.js, 512 x 512).
import * as THREE from 'three';
import TEX from './map_ground.js';
import CLIFF from './map_cliff.js';
// (the node checks build a land with no page to load pictures in: an empty picture there)
const load = (uri) => { try { return new THREE.TextureLoader().load(uri); } catch (e) { return new THREE.Texture(); } };
const tex = (uri) => { const t = load(uri); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
export const mapPictures = () => ({ grass: tex(TEX.grass), forest: tex(TEX.forest), rock: tex(TEX.rock), dirt: tex(TEX.dirt), cliff: tex(CLIFF.cliff) });
