// "Daily Hadith" tab: today's Hadith, with a gentle look back at earlier days.
import { $ } from './ui.js';
import { dayOfYear } from './time.js';
import { copy, share, formatHadith } from './share.js';

let list = [];
let daysAgo = 0;
let current;

/** One Hadith per calendar day. Works for 21 entries or 365+. */
export const hadithFor = (items, date = new Date()) => items[(dayOfYear(date) - 1) % items.length];

export function renderHadith() {
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);
  current = hadithFor(list, date);
  $('h-date').textContent = daysAgo === 0 ? 'Today' : date.toLocaleDateString('en', { weekday: 'long', day: 'numeric', month: 'long' });
  $('h-topic').textContent = current.topic;
  $('h-arabic').textContent = current.arabic;
  $('h-english').textContent = current.english;
  $('h-ref').textContent = `Narrated by ${current.narrator} · ${current.reference}`;
  $('h-next').disabled = daysAgo === 0;
  $('h-prev').disabled = daysAgo >= 6;
}

export function initHadith(data) {
  list = data;
  $('h-prev').onclick = () => { daysAgo += 1; renderHadith(); };
  $('h-next').onclick = () => { daysAgo -= 1; renderHadith(); };
  $('h-copy').onclick = () => copy(formatHadith(current));
  $('h-share').onclick = () => share(formatHadith(current));
  renderHadith();
}
