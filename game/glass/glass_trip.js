// The Glass Desert (copied from Mirrormere's mere_trip.js, unchanged but for these words): a short fingerprint of one Noi's-ship
// arrival (what the witches carried in, from game/shared/journey.js), so the desert's save knows which trip it started from.
export const tripOf = c => { const t = JSON.stringify(c || null); let h = 2166136261; for (let i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36) + '.' + t.length; };
