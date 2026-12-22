  // ---------- Kore refined (Dec 22, 2026): KORE_NEW is off for ?korelook=old, for window.KORE_LOOK = 'old' (set before she is made) and for Coven's own lighter levels ----------
  const KORE_NEW = !opts.lod && opts.look !== 'old' && !(typeof window !== 'undefined' && (window.KORE_LOOK === 'old' || /[?&]korelook=old/.test(typeof location !== 'undefined' ? location.search : '')));
  const KORE_HD = KORE_NEW && !(typeof window !== 'undefined' && ('ontouchstart' in window) && window.ontouchstart !== undefined);      // finer frills and a larger veil picture where the screen is not a phone's
  const KORE_PICS = (KORE_NEW && typeof window !== 'undefined' && window.KORE_PICS) || null, KORE_U = { uKLids: { value: 1 } }, KORE_AO = []; let koreMetal = () => {};
