// (Dec 21, 2026) The pretend players are one set for every land now (tests/shared/testers.js), and the desert's own one more.
import { TESTERS as ALL, NO_SAND } from '../shared/testers.js';
const { random, runner, ...first } = ALL;
export const TESTERS = { ...first, noSand: NO_SAND, random, runner };
