// Copy and share, formatted for WhatsApp and other messengers (*bold*, _italic_).
import { toast } from './ui.js';

export const formatHadith = (h) =>
  `*Hadith of the day*\n\n${h.arabic}\n\n_“${h.english}”_\n\nNarrated by ${h.narrator}\n📖 ${h.reference}\n${h.url}`;

export const formatDua = (d) =>
  `*${d.title}*\n\n${d.arabic}\n\n${d.transliteration}\n\n_${d.translation}_\n\n🔁 ${d.count}×\n📖 ${d.reference}${d.note ? `\nNote: ${d.note}` : ''}`;

export async function copy(text) {
  try { await navigator.clipboard.writeText(text); toast('Copied, ready to paste'); }
  catch {
    const area = Object.assign(document.createElement('textarea'), { value: text });
    document.body.append(area);
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    toast(ok ? 'Copied, ready to paste' : 'Could not copy on this browser');
  }
}

/** Native share sheet where available, otherwise copy. */
export async function share(text) {
  if (navigator.share) {
    try { await navigator.share({ text }); return; }
    catch (e) { if (e.name === 'AbortError') return; }
  }
  await copy(text);
}
