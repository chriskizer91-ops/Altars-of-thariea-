// Gate bosses' settings (Dec 11, 2026): which settings she may pick, and what a setting does to a boss. Plain rules, no
// drawing; used by the page and the virtual play testers. Numbers and words: game/shared/rules/bosses.json.
import B from './rules/bosses.json';
export const BOSSES = B;
const rank = s => B.settings.indexOf(s);
// beaten: the settings earlier gate bosses were beaten at (in any order). The cap is the lowest of them; at the first gate
// boss (none beaten) all four are open. Returns, for each setting, whether she may pick it and, if not, why.
export function bossChoices(beaten = []) {
  const done = beaten.filter(s => rank(s) >= 0), cap = done.length ? Math.min(...done.map(rank)) : B.settings.length - 1, low = done.length ? B.settings[cap] : null;
  return B.settings.map((s, i) => ({ id: s, name: B.names[s], line: B.lines[s], ok: i <= cap, why: i <= cap ? null : `You beat a gate boss on ${B.names[low]}: from then on, ${B.names[low]}${cap === 0 ? ' only' : ' or easier'}.` }));      // (the easiest has nothing easier: 'Easy only')
}
export const canPick = (s, beaten = []) => !!(bossChoices(beaten).find(c => c.id === s) || {}).ok;
// what a setting changes for a boss (null if the boss has no settings)
export function bossSetting(boss, s) { const g = B.gateBosses[boss]; return g && g[s] ? { setting: s, ...g[s] } : null; }
