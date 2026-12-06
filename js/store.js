// The single shared state object plus the helpers every tab uses.
import { load, save, STORAGE_KEY } from './storage.js';
import { adhkarDay } from './time.js';
import { markActive } from './streak.js';
import { toast } from './ui.js';

export let state = load();
let warned = false;

export function persist() {
  if (!save(state) && !warned) { warned = true; toast('This browser is blocking storage, so progress will not be saved.'); }
}

/** Start fresh daily counts on a new day. Lifetime totals, streak and bookmarks stay. */
export function rollOver() {
  const day = adhkarDay();
  if (state.day !== day) { state.day = day; state.counts = {}; persist(); }
}

/** Every recitation, from the counter or a dua card, goes through here. */
export function record(key, delta, istighfar) {
  const before = state.counts[key] ?? 0;
  state.counts[key] = Math.max(0, before + delta);
  state.lifetime.all = Math.max(0, state.lifetime.all + delta);
  if (istighfar) state.lifetime.istighfar = Math.max(0, state.lifetime.istighfar + delta);
  if (delta > 0) markActive(state.streak, adhkarDay());
  persist();
}

/** Reload when another open tab changes the data. */
export function watchOtherTabs(onChange) {
  window.addEventListener('storage', (e) => { if (e.key === STORAGE_KEY) { state = load(); onChange(); } });
}
