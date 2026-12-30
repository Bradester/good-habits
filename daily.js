// Which quote belongs to which day. The state is { shown: {date: id}, used, favourites, hidden } with lists of ids.
export const THEMES = ['wisdom', 'parenting', 'kindness', 'humour', 'humility'];
export const emptyState = () => ({ shown: {}, used: [], favourites: [], hidden: [] });

// One theme a day, so any five days in a row cover all five.
export const themeFor = date => THEMES[Math.round(Date.parse(`${date}T00:00:00Z`) / 864e5) % 5];

// Returns [quote or null, new state]. The same day always gives the same quote.
export function quoteFor(date, quotes, state) {
  const shown = quotes.find(q => q[0] === state.shown[date]);
  if (shown && !state.hidden.includes(shown[0])) return [shown, state];
  const pool = quotes.filter(q => q[1] === themeFor(date) && !state.hidden.includes(q[0]));
  if (!pool.length) return [null, state];
  let used = state.used, next = pool.find(q => !used.includes(q[0]));
  if (!next) { // the theme has run out, so it starts again
    const ids = new Set(pool.map(q => q[0]));
    used = used.filter(id => !ids.has(id)); next = pool[0];
  }
  return [next, { ...state, shown: { [date]: next[0] }, used: [...used, next[0]] }];
}
const list = x => Array.isArray(x) ? x.filter(i => typeof i === 'string') : [];
export function mergeQuotes(state, backup) {
  const join = k => [...new Set([...state[k], ...list(backup?.[k])])];
  return { ...state, favourites: join('favourites'), hidden: join('hidden'), used: join('used') };
}
