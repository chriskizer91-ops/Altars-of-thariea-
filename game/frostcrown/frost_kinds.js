// Frostcrown Peaks, step 4 (Dec 14, 2026): how the peaks' animals move and fight, in the shape of Eleven Altars' KINDS
// (game/src/chapter/beasts.js; Bogmire's chapter/bogmire/kinds.js is the pattern: a land brings its own kinds, o.kinds).
// Eleven Altars has no Frostcrown chapter, so these numbers are PROPOSALS (calls he can overrule), made from its
// creatures session's own words for each animal (creatures2/catalog.js, the Frostcrown rows) and Bogmire's numbers grown
// for levels 15 and 16 (the peaks have been dark longest of the lands so far, so the curse is deeper and the blows harder):
//   snow hare    'It boxes, up on its hind legs: step back, one or two small spells'
//   snow lynx    'It stalks in the whiteout and pounces: dodge the pounce, then calm it with steady spells'
//   mountain goat 'They come down the ledges in a line, horns low: sidestep the hook, then calm them one by one'
//   Wickstoat    'Stealing small lights ... It pinches and skitters in a darting S, hard to hit' (frost_beasts.js: the
//                lights it steals)
//   Hoarmantle   the great beast: 'it stands in the road and tramples, breathes the cold over everything ... never hurt.
//                Hold off the cold with Ember-in-Hand, dodge the charge, calm it' (calmed in the world, never fought)
// The ptarmigan is left out of this page (a call: the page's size; frost_beasts.json says so).
export const KINDS = {
  snowhare: { name: 'snow hare', R: 0.18, L: 0.4, top: 0.3, walk: 1.4, run: 8.5, sight: 24, fov: 2.8, reach: 1.8, windup: 0.35, dash: 10, dashT: 0.25, dmg: 9, curse: 70, ground: 'land' },
  snowlynx: { name: 'snow lynx', R: 0.3, L: 0.9, top: 0.6, walk: 1.5, run: 8.0, sight: 34, fov: 2.2, reach: 4.2, windup: 0.55, dash: 13, dashT: 0.4, dmg: 16, curse: 150, ground: 'land' },
  snowgoat: { name: 'mountain goat', R: 0.45, L: 1.1, top: 1.2, walk: 1.4, run: 7.0, sight: 30, fov: 2.4, reach: 2.8, windup: 0.6, dash: 12, dashT: 0.45, dmg: 15, curse: 170, ground: 'land' },
  snowstoat: { name: 'Snow Wickstoat', R: 0.2, L: 0.7, top: 0.55, walk: 2.2, run: 9.0, sight: 26, fov: 3.0, reach: 2.0, windup: 0.3, dash: 12, dashT: 0.3, dmg: 10, curse: 110, ground: 'land' },
  hoarmantle: { name: 'The Hoarmantle', great: true, R: 2.2, L: 5.4, top: 6.2, walk: 1.1, run: 4.2, sight: 50, fov: 2.6, reach: 8.5, windup: 1.0, dash: 7.5, dashT: 0.55, dmg: 26, curse: 1400, ground: 'land', leash: 30,
    freedLine: 'The Hoarmantle lowers its great head and horns to the witches, slowly. The cold goes out of its breath.' },
};
// the creatures session's names for these keys (its catalog), for the page's words
export const BEAST_TEXT = {
  snowhare: 'Snow hares wash their faces in the snow. Cursed, they box up on their hind legs: step back, then one or two small spells.',
  snowlynx: 'A snow lynx stalks in the whiteout and pounces: dodge the pounce, then calm it with steady spells.',
  snowgoat: 'Mountain goats come down the ledges in a line, horns low: sidestep the hook, then calm them one by one.',
  snowstoat: 'Snow Wickstoats steal small lights: each spark a stoat takes lights one of its ice spines. Calmed, its stolen sparks drift home.',
  hoarmantle: 'The Hoarmantle, the great ox of the peaks, stands in the road and breathes the cold over everything. It is never hurt: hold off the cold with Ember-in-Hand, dodge the charge, and calm it.',
};
