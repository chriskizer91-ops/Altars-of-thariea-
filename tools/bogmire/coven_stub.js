// Bogmire Fen (Dec 14, 2026): a stand-in for game/shared/coven_chars.js in the node check of the page's modules
// (tests/bogmire/headless_test.mjs): the witches are not drawn there, so their models and moves are empty. Never in the page.
export const GLIDE = { old: false };
export function makeWitch(kind) { return { kind, root: null, cast: 0, coven: { busy: false }, veil: null }; }
export function animateWitch() { }
export function setCamera() { }
export function setVeil() { }
export function talk() { }
export function showWitch() { }
export function playMove() { return true; }
export function stopMove() { }
export function moveName() { return ''; }
