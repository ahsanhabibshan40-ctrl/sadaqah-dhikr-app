// "Dua Book" tab: categories, search, bookmarks and a mini counter inside every card.
import { $, el, toast, ripple } from './ui.js';
import { state, persist, rollOver, record } from './store.js';
import { buildIndex, matches } from './search.js';
import { copy, share, formatDua } from './share.js';
import { tapFeedback, completeFeedback } from './haptics.js';

let data, index;
let filter = 'all';

const key = (d) => `dua:${d.id}`;
const categoryName = (id) => data.categories.find((c) => c.id === id).name;

function chips() {
  const options = [{ id: 'all', name: 'All' }, { id: 'saved', name: '★ Favorites' }, ...data.categories];
  $('chips').replaceChildren(...options.map((o) => {
    const b = el('button', { type: 'button', className: 'chip', textContent: o.name });
    b.dataset.filter = o.id;
    b.setAttribute('aria-pressed', String(o.id === filter));
    b.onclick = () => { filter = o.id; renderDuas(); $('dua-list').scrollTop = 0; };
    return b;
  }));
}

function card(d) {
  const counter = el('button', { type: 'button', className: 'mini' });
  const undo = el('button', { type: 'button', className: 'icon', textContent: '↺' });
  undo.setAttribute('aria-label', `Reset count for ${d.title}`);
  const star = el('button', { type: 'button', className: 'icon star' });
  const node = el('article', { className: 'card' });
  node.dataset.id = d.id;

  const paint = () => {
    const n = state.counts[key(d)] ?? 0;
    const done = n >= d.count;
    counter.textContent = done ? `✓ ${n} / ${d.count} done` : `Tap to count  ${n} / ${d.count}`;
    counter.style.setProperty('--fill', `${Math.min(100, (n / d.count) * 100)}%`);
    node.classList.toggle('done', done);
    undo.disabled = n === 0;
    const saved = state.favorites.includes(d.id);
    star.textContent = saved ? '★' : '☆';
    star.setAttribute('aria-pressed', String(saved));
    star.setAttribute('aria-label', `${saved ? 'Remove bookmark' : 'Bookmark'}: ${d.title}`);
  };

  counter.onclick = (e) => {
    rollOver();
    if ((state.counts[key(d)] ?? 0) >= d.count) { toast('Completed for today. Use ↺ to start again.'); return; }
    record(key(d), 1, d.istighfar);
    paint();
    ripple(counter, e);
    if (state.counts[key(d)] >= d.count) completeFeedback(state.haptics); else tapFeedback(state.haptics);
  };

  // Clears today's progress on this card only, with Undo.
  undo.onclick = () => {
    const previous = state.counts[key(d)] ?? 0;
    const day = state.day;
    state.counts[key(d)] = 0; persist(); paint();
    toast('Card count reset', 'Undo', () => {
      if (state.day !== day) return;
      state.counts[key(d)] = Math.min(d.count, previous + (state.counts[key(d)] ?? 0)); persist(); renderDuas();
    });
  };

  star.onclick = () => {
    const i = state.favorites.indexOf(d.id);
    if (i < 0) state.favorites.push(d.id); else state.favorites.splice(i, 1);
    persist();
    if (filter === 'saved') renderDuas(); else paint();
  };

  node.append(
    el('header', {}, el('div', {}, el('h3', { textContent: d.title }),
      el('small', { textContent: `${categoryName(d.category)} · recite ${d.count}×` })), star),
    el('p', { className: 'arabic', lang: 'ar', dir: 'rtl', textContent: d.arabic }),
    el('p', { className: 'translit', textContent: d.transliteration }),
    el('p', { textContent: d.translation }),
    el('p', { className: 'src', textContent: `📖 ${d.reference}` }),
    ...(d.note ? [el('p', { className: 'src', textContent: d.note })] : []),
    el('div', { className: 'card-count' }, counter, undo),
    el('div', { className: 'actions' },
      el('button', { type: 'button', className: 'chip', textContent: 'Copy', onclick: () => copy(formatDua(d)) }),
      el('button', { type: 'button', className: 'chip', textContent: 'Share', onclick: () => share(formatDua(d)) })),
  );
  paint();
  return node;
}

export function renderDuas() {
  const query = $('search').value.trim();
  const shown = data.duas.filter((d) =>
    (filter === 'saved' ? state.favorites.includes(d.id) : query || filter === 'all' || d.category === filter)
    && (!query || matches(index.get(d.id), query)));
  chips();
  const empty = filter === 'saved' && !query ? 'No favorites yet. Tap ☆ on any dua to keep it here.' : 'No duas match your search.';
  const scroll = $('dua-list').scrollTop;
  $('dua-list').replaceChildren(...(shown.length ? shown.map(card) : [el('p', { className: 'empty', textContent: empty })]));
  $('dua-list').scrollTop = scroll;
  $('result-count').textContent = query ? `${shown.length} found${filter === 'saved' ? ' in favorites' : ' in all categories'}` : '';
}

export function initDuas(json) {
  data = json;
  index = buildIndex(data.duas, categoryName);
  $('search').addEventListener('input', () => { renderDuas(); $('dua-list').scrollTop = 0; });
  renderDuas();
}
