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

// Quotes have their own entry, so nothing here can touch the log.
const QUOTE_KEY = 'good-habits-quotes';
export function quoteState(empty) {
  try { return { ...empty, ...JSON.parse(localStorage.getItem(QUOTE_KEY)) }; } catch { return empty; }
}
// Apple Health: { on, sent: { 'YYYY-MM-DD': { meditation, calisthenics } } }, also apart from the log.
const HEALTH_KEY = 'good-habits-health';
export function healthState() {
  try { return { on: false, sent: {}, ...JSON.parse(localStorage.getItem(HEALTH_KEY)) }; } catch { return { on: false, sent: {} }; }
}
export function saveHealthState(state) {
  try { localStorage.setItem(HEALTH_KEY, JSON.stringify(state)); return true; } catch { return false; }
}
export function saveQuoteState(state) {
  try { localStorage.setItem(QUOTE_KEY, JSON.stringify(state)); return true; } catch { return false; }
}
