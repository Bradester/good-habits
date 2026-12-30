// Streak rules. Dates are plain 'YYYY-MM-DD' strings, so clock changes and travel cannot shift them.
export const COUNTS_WHEN = 'either'; // 'either' half keeps the streak, or 'both' are needed

export const parts = d => [d?.meditation && 'meditation', d?.calisthenics && 'calisthenics'].filter(Boolean);
export const counts = d => parts(d).length >= (COUNTS_WHEN === 'both' ? 2 : 1);

export function addDays(date, n) {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

export function stats(days, today) {
  const counted = Object.keys(days).filter(k => counts(days[k])).sort();
  let best = 0, run = 0, previous = null;
  for (const k of counted) {
    run = previous && addDays(previous, 1) === k ? run + 1 : 1;
    best = Math.max(best, run); previous = k;
  }
  // Today still has time left, so an unfinished today does not end the streak.
  let current = 0, k = counts(days[today]) ? today : addDays(today, -1);
  while (counts(days[k])) { current++; k = addDays(k, -1); }
  return { total: counted.length, current, best };
}

// Weeks start on Monday. Empty cells before the 1st are null.
export function monthCells(year, month) {
  const lead = (new Date(Date.UTC(year, month, 1)).getUTCDay() + 6) % 7;
  const length = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  return [...Array(lead).fill(null), ...Array.from({ length }, (_, i) =>
    `${year}-${String(month + 1).padStart(2, '0')}-${String(i + 1).padStart(2, '0')}`)];
}

// Reads a backup file's text. Throws a readable message if it is not one of ours.
export function readBackup(text) {
  let file;
  try { file = JSON.parse(text); } catch { throw new Error('That file is not a Good Habits backup.'); }
  if (file?.app !== 'good-habits' || file.v !== 1 || !file.days || typeof file.days !== 'object') throw new Error('That file is not a Good Habits backup.');
  const days = {};
  for (const [date, d] of Object.entries(file.days)) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !d || typeof d !== 'object') throw new Error('That backup is damaged, so nothing was changed.');
    days[date] = d;
  }
  return days;
}
// What is on the phone wins, so restoring can only add.
export function mergeDays(phone, backup) {
  const out = { ...phone };
  for (const [date, d] of Object.entries(backup)) out[date] = { ...d, ...phone[date] };
  return out;
}
