// The log lives only on this phone: { v: 1, days: { 'YYYY-MM-DD': { meditation, calisthenics, note } }, carry }
const KEY = 'good-habits-log';
function load() {
  const raw = localStorage.getItem(KEY);
  if (!raw) return { v: 1, days: {} };
  return JSON.parse(raw); // damaged data throws, so it is never silently overwritten
}
export const days = () => load().days;
export const day = date => load().days[date] || {};
export function saveDay(date, changes) {
  const log = load();
  log.days[date] = { ...log.days[date], ...changes };
  localStorage.setItem(KEY, JSON.stringify(log));
}
export const carry = () => load().carry || null;
export function saveAll(changes) {
  localStorage.setItem(KEY, JSON.stringify({ ...load(), ...changes }));
}
