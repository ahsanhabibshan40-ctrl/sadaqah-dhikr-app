// Offline keyword search. Ignores case, punctuation and Arabic vowel marks.
export const normalize = (text) => text
  .toLowerCase()
  .normalize('NFKD')
  .replace(/[̀-ͯؐ-ًؚ-ٰٟۖ-ۭـ]/g, '')
  .replace(/[أإآٱ]/g, 'ا')
  .replace(/['’‘`-]/g, '')
  .replace(/\s+/g, ' ')
  .trim();

export function buildIndex(duas, categoryName) {
  return new Map(duas.map((d) => [d.id, normalize(
    [d.title, d.arabic, d.transliteration, d.translation, d.reference, d.keywords, categoryName(d.category)].join(' '))]));
}

export function matches(haystack, query) {
  return normalize(query).split(' ').every((word) => haystack.includes(word));
}
