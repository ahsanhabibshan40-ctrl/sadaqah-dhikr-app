// Local persistence. Everything stays on this device; nothing is ever sent anywhere.
const KEY = 'sakinah.v1';   // unchanged from version 1, so existing counts carry over

const defaults = () => ({
  theme: 'dark',
  haptics: true,
  translit: true,
  arabicScale: 1,                            // 0.8 - 1.8
  day: '',                                   // "adhkar day" the counts below belong to
  counts: {},                                // { "fajr:sayyid": 1, "dua:s-sleep": 1 }
  selected: {},                              // { fajr: "sayyid", ... }
  custom: { fajr: [], maghrib: [], istighfar: [] },
  lifetime: { all: 0, istighfar: 0 },
  favorites: [],                             // bookmarked dua ids
  streak: { run: 0, best: 0, total: 0, last: '' },
});

/** Read saved state, filling in anything missing. Never throws. */
export function load() {
  const base = defaults();
  let raw = null;
  try {
    raw = localStorage.getItem(KEY);
    if (!raw) return base;
    const s = JSON.parse(raw);
    return {
      ...base, ...s,
      counts: { ...s.counts },
      selected: { ...s.selected },
      custom: { ...base.custom, ...s.custom },
      lifetime: { ...base.lifetime, ...s.lifetime },
      favorites: Array.isArray(s.favorites) ? s.favorites : [],
      streak: { ...base.streak, ...s.streak },
    };
  } catch {
    // Keep a copy of unreadable data so it can be recovered by hand.
    try { if (raw) localStorage.setItem(KEY + '.corrupt', raw); } catch { /* ignore */ }
    return base;
  }
}

/** Save immediately (a write per tap is tiny). Returns false if storage is unavailable. */
export function save(state) {
  try { localStorage.setItem(KEY, JSON.stringify(state)); return true; }
  catch { return false; }
}

/** Ask the browser not to evict our data when the device runs low on space. */
export function requestPersistence() {
  navigator.storage?.persist?.().catch(() => {});
}

export const STORAGE_KEY = KEY;
