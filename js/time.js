// All time logic uses the device's local clock. Change the hours here if you wish.
export const WINDOWS = {
  fajrStart: 3,      // 03:00 - 11:59  morning adhkar
  middayStart: 12,   // 12:00 - 14:59  Istighfar
  eveningStart: 15,  // 15:00 - 02:59  evening adhkar
};

export function modeForTime(date = new Date()) {
  const h = date.getHours();
  if (h >= WINDOWS.fajrStart && h < WINDOWS.middayStart) return 'fajr';
  if (h >= WINDOWS.middayStart && h < WINDOWS.eveningStart) return 'istighfar';
  return 'maghrib';
}

const pad = (n) => String(n).padStart(2, '0');

/** Daily counts roll over at 03:00, so a late-night session is not wiped at midnight. */
export function adhkarDay(date = new Date()) {
  const d = new Date(date);
  d.setHours(d.getHours() - WINDOWS.fajrStart);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/** 1 on 1 January. Uses UTC arithmetic on local date parts, so DST cannot shift it. */
export function dayOfYear(date = new Date()) {
  const today = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
  return (today - Date.UTC(date.getFullYear(), 0, 0)) / 86400000;
}
