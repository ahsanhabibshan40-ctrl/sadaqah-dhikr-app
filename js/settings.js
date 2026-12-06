// Reading and comfort settings, reachable from every tab.
import { $, toast } from './ui.js';
import { state, persist } from './store.js';
import { supported as canVibrate, tapFeedback } from './haptics.js';

const MIN = 0.8, MAX = 1.8, STEP = 0.1;

export function applySettings() {
  const root = document.documentElement;
  root.dataset.theme = state.theme;
  root.dataset.translit = state.translit ? 'on' : 'off';
  root.style.setProperty('--scale', state.arabicScale);
  document.querySelector('meta[name="theme-color"]').content = state.theme === 'dark' ? '#0F172A' : '#F6F0E1';
  $('size').value = state.arabicScale;
  $('size-value').textContent = `${Math.round(state.arabicScale * 100)}%`;
  $('translit-toggle').checked = state.translit;
  $('vibe').checked = state.haptics && canVibrate;
  $('vibe').disabled = !canVibrate;
}

function setSize(value) {
  state.arabicScale = Math.round(Math.min(MAX, Math.max(MIN, value)) * 10) / 10;
  persist(); applySettings();
}

export function initSettings() {
  $('size').oninput = (e) => setSize(Number(e.target.value));
  $('smaller').onclick = () => setSize(state.arabicScale - STEP);
  $('larger').onclick = () => setSize(state.arabicScale + STEP);
  $('translit-toggle').onchange = (e) => { state.translit = e.target.checked; persist(); applySettings(); };
  $('vibe').onchange = (e) => { state.haptics = e.target.checked; persist(); tapFeedback(state.haptics); };
  $('theme').onclick = () => { state.theme = state.theme === 'dark' ? 'light' : 'dark'; persist(); applySettings(); };
  $('aa').onclick = () => {
    const panel = $('panel');
    panel.hidden = !panel.hidden;
    $('aa').setAttribute('aria-expanded', String(!panel.hidden));
    if (!panel.hidden && !canVibrate) toast('This browser does not support vibration.');
  };
  applySettings();
}
