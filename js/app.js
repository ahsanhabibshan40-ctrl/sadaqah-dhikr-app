// Boot: load the bundled data, start each tab and handle navigation.
import { $ } from './ui.js';
import { rollOver, watchOtherTabs } from './store.js';
import { requestPersistence } from './storage.js';
import { initSettings, applySettings } from './settings.js';
import { initCounter, refreshCounter } from './counter.js';
import { initDuas, renderDuas } from './duas.js';
import { initHadith, renderHadith } from './hadith.js';

const TITLES = { counter: 'Sakinah', book: 'Dua Book', hadith: 'Daily Hadith' };

function show(view) {
  document.querySelectorAll('.view').forEach((v) => { v.hidden = v.id !== `view-${view}`; });
  document.querySelectorAll('[data-view]').forEach((b) => {
    if (b.dataset.view === view) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
  });
  $('title').textContent = TITLES[view];
  $('toast').hidden = true;
  if (view === 'counter') refreshCounter();   // totals may have changed in the Dua Book
}

function refresh() {
  if (document.hidden) return;
  const before = document.body.dataset.day;
  rollOver();
  refreshCounter();
  const today = new Date().toDateString();
  if (before !== today) { document.body.dataset.day = today; renderHadith(); renderDuas(); }
}

async function start() {
  initSettings();
  let adhkar, duas, hadiths;
  try {
    const get = (url) => fetch(url).then((r) => { if (!r.ok) throw new Error(url); return r.json(); });
    [adhkar, duas, hadiths] = await Promise.all(['adhkar', 'duas', 'hadiths'].map((n) => get(`data/${n}.json`)));
  } catch {
    $('status').textContent = 'Could not load data. Open the app through a web server (see README).';
    return;
  }
  rollOver();
  initCounter(adhkar);
  initDuas(duas);
  initHadith(hadiths);
  document.body.dataset.day = new Date().toDateString();
  document.querySelectorAll('[data-view]').forEach((b) => { b.onclick = () => show(b.dataset.view); });
  document.querySelectorAll('[data-close]').forEach((b) => { b.onclick = () => b.closest('dialog').close(); });
  document.addEventListener('visibilitychange', refresh);
  setInterval(refresh, 60000);
  watchOtherTabs(() => { applySettings(); refreshCounter(); renderDuas(); });
  document.body.dataset.ready = 'true';
  requestPersistence();
}

start();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
