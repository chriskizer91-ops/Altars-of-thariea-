// The Red Mesas, step 4 (Dec 14, 2026): how each of the land's animals moves and fights, in the shape of Eleven Altars'
// KINDS (game/src/chapter/beasts.js; Bogmire's own in chapter/bogmire/kinds.js is the pattern: a land brings its own kinds
// as o.kinds). Eleven Altars has no chapter for the mesas, so these rows are new here (calls Christopher can overrule).
// What each animal does comes from its catalog row (Eleven Altars' creatures2/catalog.js, "9. The Red Mesas"): what it
// does wild, how it is calmed, its thank-you; the sizes from its row ('size', 'scale') and its model's plan.
//   R, L, top: half its width, its length, its height (m); walk, run: m/s; sight, fov: how far and how wide it sees;
//   reach, windup, dash, dashT: its lunge; dmg: its blow before her Guard; curse: how much calming it takes (the witches'
//   bolts at level 16 are about twice Mirrormere's at level 4, so about twice Mirrormere's curses: three or four bolts
//   each, as there); ground: 'land' walks, 'fly' hovers (Eleven Altars' rule).
export const KINDS = {
  // "Sitting still in the shade of a rock, ears up"; "It zigzags and boxes: wait for it to stop, then a small spell"
  jackrabbit: { name: 'jackrabbit', R: 0.2, L: 0.45, top: 0.45, walk: 1.4, run: 8.5, sight: 26, fov: 2.8, reach: 2.0, windup: 0.32, dash: 11, dashT: 0.28, dmg: 12, curse: 110, ground: 'land' },
  // "Grazing the dry grass on the ledges"; "It backs off, then charges and butts: dodge, and calm it before it turns"
  bighorn: { name: 'bighorn sheep', R: 0.5, L: 1.1, top: 1.4, walk: 1.6, run: 8.0, sight: 36, fov: 2.2, reach: 3.6, windup: 0.7, dash: 15, dashT: 0.5, dmg: 22, curse: 220, ground: 'land' },
  // "Sunning on a ledge, its wings held wide open"; "They circle where the mirror husks flash, then drop on the witches:
  // dodge the lunge, calm it as it lands". The catalog walks it ('land'); here it hovers ('fly', its 'run' is Soar) so
  // that it can circle and drop (a call Christopher can overrule)
  vulture: { name: 'vulture', R: 0.5, L: 0.6, top: 0.7, walk: 2.2, run: 7.5, sight: 40, fov: 3.6, reach: 5, windup: 0.5, dash: 12, dashT: 0.45, dmg: 14, curse: 140, ground: 'fly' },
  // "Basking in a loose coil on the warm rock"; "It rattles first: step back, then calm it before it strikes"
  rattlesnake: { name: 'rattlesnake', R: 0.12, L: 1.0, top: 0.15, walk: 0.8, run: 4.5, sight: 14, fov: 3.0, reach: 2.6, windup: 0.8, dash: 10, dashT: 0.3, dmg: 16, curse: 120, ground: 'land' },
  // "Basking flat on a warm rock, then a run of push-ups"; "It sprints on its hind legs and bites: one small spell as it stops"
  lizard: { name: 'collared lizard', R: 0.1, L: 0.5, top: 0.12, walk: 1.2, run: 7.5, sight: 18, fov: 3.0, reach: 1.6, windup: 0.3, dash: 9, dashT: 0.25, dmg: 10, curse: 90, ground: 'land' },
  // "Drifting along the canyon at dusk, bobbing away and back"; "it darts in to singe and flares white-hot. Tide cools it"
  forgespark: { name: 'Forge-Spark', R: 0.3, L: 0.4, top: 1.0, walk: 1.8, run: 7.0, sight: 28, fov: 3.6, reach: 3.0, windup: 0.45, dash: 12, dashT: 0.4, dmg: 14, curse: 130, ground: 'land' },
  // the great beast: "Grazing the desert flowers on the plain, slow as the shadows"; "it rears and stamps (the ground
  // shakes), and draws into its shell when hit, so it is never hurt. Dodge the stamp ... calm it when it comes out"
  shellback: { name: 'Old Shellback, the mesa tortoise', great: true, R: 3.2, L: 7.6, top: 6.0, walk: 0.7, run: 2.6, sight: 48, fov: 3.0, reach: 9, windup: 1.1, dash: 5, dashT: 0.5, dmg: 26, curse: 1400, ground: 'land', leash: 24,
    freedLine: 'Old Shellback gives a slow nod and a slow blink, its beak lowered to the witches.' },
};
// the catalog's own words for each, for the lesson cards and the test panel
export const BEAST_TEXT = {
  jackrabbit: 'Jackrabbits sit still in the shade of a rock, ears up. Cursed, they zigzag and box: wait for one to stop, then a small spell. The snarl hops out of its back.',
  bighorn: 'Bighorn sheep graze the dry grass on the ledges. Cursed, one backs off, then charges and butts: dodge, and calm it before it turns.',
  vulture: 'Vultures circle where the mirror husks flash, then drop on the witches: dodge the lunge, calm it as it lands.',
  rattlesnake: 'A rattlesnake rattles first: step back, then calm it before it strikes. The snarl slides out of its jaws.',
  lizard: 'Collared lizards sprint on their hind legs and bite: one small spell as one stops.',
  forgespark: 'Forge-Sparks drift along the canyon at dusk. Cursed, one darts in to singe and flares white-hot: small spells calm it.',
  shellback: 'Old Shellback, a tortoise as old as the mesas, grazes the desert flowers on the plain. It rears and stamps, and draws into its shell: dodge the stamp, and calm it when it comes out.',
};
