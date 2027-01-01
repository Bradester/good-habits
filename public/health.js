// A web app cannot write to Apple Health, so it opens one of two shortcuts made on the phone and hands over the start time.
// Nothing comes back: the app only knows that a shortcut was opened, not that Health saved anything.
import { SETTINGS, localDate } from './plan.js';
export const SHORTCUTS = { meditation: 'Log Meditation', calisthenics: 'Log Calisthenics' };

const two = n => String(n).padStart(2, '0');
// Local time on a 24-hour clock, with no am or pm for the phone to misread.
const stamp = d => `${localDate(d)} ${two(d.getHours())}:${two(d.getMinutes())}`;

// When each half started, from the finish time in the log. Days added by hand have no real times, so they give nothing.
export function startOf(half, day) {
  if (!day || day.byHand) return null;
  const at = half === 'meditation' ? day.meditation : day.calisthenics?.at;
  const seconds = half === 'meditation' ? SETTINGS.meditationSeconds : day.calisthenics?.seconds ?? SETTINGS.limitSeconds;
  const end = Date.parse(at);
  return Number.isNaN(end) ? null : stamp(new Date(end - seconds * 1000));
}
export function shortcutUrl(half, day) {
  const start = startOf(half, day);
  return start && `shortcuts://run-shortcut?name=${encodeURIComponent(SHORTCUTS[half])}&input=text&text=${encodeURIComponent(start)}`;
}
// The halves of a day that can go to Health, split by whether their shortcut was already opened.
export function healthParts(day, sent = {}) {
  const ready = Object.keys(SHORTCUTS).filter(h => startOf(h, day));
  return { next: ready.find(h => !sent[h]) || null, sent: ready.filter(h => sent[h]) };
}
