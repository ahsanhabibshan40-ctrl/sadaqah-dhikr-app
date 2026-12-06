// "Counter" tab: Fajr, Maghrib and Istighfar.
import { $, el, toast, confirmBox, ripple } from './ui.js';
import { state, persist, rollOver, record } from './store.js';
import { modeForTime, adhkarDay } from './time.js';
import { describe } from './streak.js';
import { tapFeedback, completeFeedback } from './haptics.js';

const RING = 2 * Math.PI * 54;
let adhkar;
let timeMode = modeForTime();
let mode = timeMode;

const items = () => [...adhkar[mode], ...state.custom[mode]];
const current = () => items().find((d) => d.id === state.selected[mode]) ?? items()[0];
const keyOf = (d) => `${mode}:${d.id}`;
const countOf = (d) => state.counts[keyOf(d)] ?? 0;

export function renderCounter() {
  const d = current();
  const list = items();
  const n = countOf(d);
  const done = n > 0 && n % d.target === 0;
  const inRound = done ? d.target : n % d.target;
  const rounds = Math.floor(n / d.target);

  document.querySelectorAll('[data-mode]').forEach((t) => {
    t.setAttribute('aria-selected', String(t.dataset.mode === mode));
    t.classList.toggle('now', t.dataset.mode === timeMode);
  });
  $('d-title').textContent = d.title;
  $('d-pos').textContent = `${list.indexOf(d) + 1} of ${list.length} · ${d.target}×`;
  $('d-arabic').textContent = d.arabic;
  $('d-translit').textContent = d.transliteration;
  $('d-english').textContent = d.translation;
  $('d-source').textContent = [d.source ?? 'Your custom phrase', d.note].filter(Boolean).join(' · ');
  $('count').textContent = inRound;
  $('target').textContent = `of ${d.target}`;
  $('ring').style.strokeDashoffset = RING * (1 - inRound / d.target);
  $('zone').classList.toggle('done', done);
  $('status').textContent = done ? '✓ Target reached' : rounds ? `Round ${rounds + 1}` : 'Tap anywhere here';
  $('streak').textContent = describe(state.streak, adhkarDay());
  $('totals').textContent = `Lifetime: ${state.lifetime.all.toLocaleString()} dhikr · ${state.lifetime.istighfar.toLocaleString()} istighfar`;
  $('minus').disabled = $('reset').disabled = n === 0;
}

function tap(event) {
  rollOver();
  const d = current();
  record(keyOf(d), 1, d.istighfar);
  renderCounter();
  const zone = $('zone');
  ripple(zone, event);
  if (countOf(d) % d.target === 0) {
    completeFeedback(state.haptics);
    zone.classList.remove('burst');
    void zone.offsetWidth; // restart the glow
    zone.classList.add('burst');
  } else tapFeedback(state.haptics);
}

function select(id) {
  state.selected[mode] = id;
  persist(); renderCounter();
  $('text').scrollTop = 0;
}

function step(direction) {
  const list = items();
  select(list[(list.indexOf(current()) + direction + list.length) % list.length].id);
}

/** Confirm first, then still offer Undo. Only today's count for this dhikr is cleared. */
async function reset() {
  const d = current();
  const key = keyOf(d);
  if (!(await confirmBox(`Reset “${d.title}” to zero? Lifetime totals are kept.`, 'Reset'))) return;
  const previous = state.counts[key] ?? 0;
  const day = state.day;
  state.counts[key] = 0; persist(); renderCounter();
  toast('Count reset', 'Undo', () => {
    if (state.day !== day) return;
    state.counts[key] = previous + (state.counts[key] ?? 0); persist(); renderCounter();
  });
}

function openList() {
  $('list-items').replaceChildren(...items().map((d) => {
    const pick = el('button', { type: 'button', className: 'pick', onclick: () => { select(d.id); $('list').close(); } },
      el('strong', { textContent: d.title }),
      el('small', { textContent: `${countOf(d)} / ${d.target} · ${d.source ?? 'Custom'}` }));
    pick.setAttribute('aria-current', String(d.id === current().id));
    const row = el('li', {}, pick);
    if (d.custom) row.append(el('button', { type: 'button', className: 'ghost', textContent: 'Delete', onclick: async () => {
      if (!(await confirmBox(`Delete your phrase “${d.title}”?`, 'Delete'))) return;
      state.custom[mode] = state.custom[mode].filter((x) => x.id !== d.id);
      delete state.counts[keyOf(d)];
      persist(); renderCounter(); openList();
    } }));
    return row;
  }));
  if (!$('list').open) $('list').showModal();
}

function addCustom(event) {
  event.preventDefault();
  const f = new FormData(event.target);
  const phrase = f.get('phrase').trim();
  const translit = f.get('translit').trim();
  const target = Number(f.get('target'));
  if (!phrase || !Number.isInteger(target) || target < 1 || target > 100000) {
    toast('Enter a phrase and a whole-number target from 1 to 100000.');
    return;
  }
  const arabic = /[؀-ۿ]/.test(phrase);
  const d = {
    id: `custom-${Date.now()}`, custom: true, target,
    title: (translit || phrase).slice(0, 40),
    arabic: arabic ? phrase : '',
    transliteration: translit || (arabic ? '' : phrase),
    translation: f.get('meaning').trim(),
    istighfar: f.get('istighfar') === 'on',
  };
  state.custom[mode].push(d);
  $('add').close();
  event.target.reset();
  select(d.id);
}

/** Follow the clock when the time window changes. */
export function refreshCounter() {
  const now = modeForTime();
  if (now !== timeMode) { timeMode = now; mode = now; }
  renderCounter();
}

export function initCounter(data) {
  adhkar = data;
  $('ring').style.strokeDasharray = RING;
  const zone = $('zone');
  zone.addEventListener('click', tap);
  zone.addEventListener('keydown', (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); tap(); } });
  zone.addEventListener('contextmenu', (e) => e.preventDefault());
  document.querySelectorAll('[data-mode]').forEach((t) => { t.onclick = () => { mode = t.dataset.mode; renderCounter(); $('text').scrollTop = 0; }; });
  $('prev').onclick = () => step(-1);
  $('next').onclick = () => step(1);
  $('choose').onclick = openList;
  $('reset').onclick = reset;
  $('minus').onclick = () => { const d = current(); if (countOf(d)) { record(keyOf(d), -1, d.istighfar); renderCounter(); } };
  $('add-open').onclick = () => { $('list').close(); $('add-form').elements.istighfar.checked = mode === 'istighfar'; $('add').showModal(); };
  $('add-form').addEventListener('submit', addCustom);
  renderCounter();
}
