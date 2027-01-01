import { SETTINGS, MOVES, DAYS, schedule, swapMove, localDate } from './plan.js';
import * as store from './store.js';
import { parts, stats, addDays, carryProblem, monthCells, readBackup, mergeDays } from './streak.js';
import { draw, view } from './figures.js';
import { emptyState, quoteFor, mergeQuotes } from './daily.js';
import { QUOTES } from './quotes.js';
import { healthParts, shortcutUrl } from './health.js';

const $ = id => document.getElementById(id);
const fmt = s => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
const bell = $('bell');
let screen = 'home', med = null, cal = null, doneDate = null, reloadWhenIdle = false;

function show(name) {
  screen = name;
  for (const s of ['home', 'progress', 'med', 'between', 'cal', 'done']) $(s).hidden = s !== name;
  document.body.classList.toggle('dark', name === 'med');
  $(name).querySelector('h1').focus({ preventScroll: true });
  scrollTo(0, 0);
}
function goHome() {
  if (reloadWhenIdle) return location.reload();
  renderHome(); show('home');
}
// Stopping loses the session, so it takes two taps.
function twoTap(button, act) {
  let armed;
  button.onclick = () => {
    if (armed) { clearTimeout(armed); armed = null; button.textContent = 'Stop'; act(); return; }
    button.textContent = 'Tap again to stop';
    armed = setTimeout(() => { armed = null; button.textContent = 'Stop'; }, 3000);
  };
}

// ---------- home ----------
function renderHome() {
  const now = new Date(), plan = DAYS[now.getDay()];
  $('h-title').textContent = now.toLocaleDateString('en-NZ', { weekday: 'long', day: 'numeric', month: 'long' });
  let today = {}, all = {}, carry = null;
  try { today = store.day(localDate(now)); all = store.days(); carry = store.carry(); $('h-error').textContent = ''; }
  catch { $('h-error').textContent = 'Your saved log could not be read. It has been left untouched.'; }
  const both = today.meditation && today.calisthenics;
  $('h-sub').textContent = both ? 'Both halves done today.'
    : today.meditation ? 'Meditation done. Calisthenics is next.'
    : today.calisthenics ? 'Calisthenics done. Meditation is next.'
    : '14 minutes of meditation, then 10 of calisthenics.';
  $('start').textContent = both ? 'Go again' : today.meditation ? 'Start calisthenics' : today.calisthenics ? 'Start meditation' : 'Start';
  $('start').onclick = () => today.meditation && !both ? startCal() : startMed(!today.calisthenics || both);
  $('halves').hidden = !both && parts(today).length > 0;
  $('h-moves').replaceChildren(...[`${SETTINGS.pushups} pushups`, `${plan.focus}: ${[...new Set(plan.moves)].join(', ').toLowerCase()}`, 'One-minute stretch']
    .map(t => Object.assign(document.createElement('li'), { textContent: t })));
  // The quote is the reward for showing up, so it waits until half the morning is done.
  if (parts(today).length) drawQuote($('h-quote'), localDate(now)); else $('h-quote').hidden = true;
  drawHealth($('h-health'), localDate(now));
  const n = stats(all, localDate(now), carry);
  $('s-now').textContent = n.current; $('s-best').textContent = n.best; $('s-total').textContent = n.total;
}
$('h-progress').onclick = () => { shownMonth = null; pickedDay = localDate(); closeCarry(); $('g-backup').textContent = backupLine(); renderProgress(); show('progress'); };
$('only-med').onclick = () => startMed(false);
$('only-cal').onclick = () => startCal();

// ---------- calendar and backup ----------
let shownMonth = null, pickedDay = null;
const longDate = k => new Date(`${k}T12:00`).toLocaleDateString('en-NZ', { weekday: 'long', day: 'numeric', month: 'long' });
function describe(d) {
  const p = parts(d);
  const what = p.length === 2 ? 'meditation and calisthenics' : p[0] || 'nothing logged';
  return what + (d?.byHand ? ', added by hand' : '') + (d?.note ? `. Note: ${d.note}` : '');
}
function renderProgress() {
  drawFavourites(); drawHealthSetup();
  const today = localDate();
  let all; try { all = store.days(); } catch { $('g-line').textContent = 'Your saved log could not be read. It has been left untouched.'; $('g-missed').hidden = true; return; }
  const carry = store.carry(), n = stats(all, today, carry);
  $('g-line').textContent = `${n.current} in a row, best ${n.best}, ${n.total} in total.`;
  shownMonth ||= { y: Number(today.slice(0, 4)), m: Number(today.slice(5, 7)) - 1 };
  const { y, m } = shownMonth;
  $('g-month').textContent = new Date(y, m, 1).toLocaleDateString('en-NZ', { month: 'long', year: 'numeric' });
  $('g-next').disabled = `${y}-${String(m + 1).padStart(2, '0')}` >= today.slice(0, 7);
  const cells = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'].map(t => Object.assign(document.createElement('span'), { textContent: t }));
  for (const k of monthCells(y, m)) {
    if (!k) { cells.push(document.createElement('span')); continue; }
    const b = document.createElement('button'), size = parts(all[k]).length;
    b.textContent = Number(k.slice(8)); b.disabled = k > today;
    b.className = [size === 2 ? 'two' : size ? 'one' : '', k === today ? 'today' : ''].join(' ').trim();
    b.setAttribute('aria-label', `${longDate(k)}, ${describe(all[k])}`);
    b.setAttribute('aria-pressed', String(k === pickedDay));
    b.onclick = () => { pickedDay = k; renderProgress(); $('g-grid').querySelector('[aria-pressed=true]')?.focus(); };
    cells.push(b);
  }
  $('g-grid').replaceChildren(...cells);
  $('g-day').textContent = pickedDay ? `${longDate(pickedDay)}: ${describe(all[pickedDay])}` : '';
  $('g-missed').hidden = parts(all[addDays(today, -1)]).length > 0 || (carry && carry.through >= addDays(today, -1));
  $('k-line').textContent = carry ? `${carry.streak} in a row and ${carry.total} in total, up to and including ${longDate(carry.through)}. New days add to these.` : 'Already have a streak somewhere else? Carry on from it here.';
  $('k-open').textContent = carry ? 'Change these counts' : 'Add earlier counts';
}
function turnMonth(by) {
  const d = new Date(shownMonth.y, shownMonth.m + by, 1);
  shownMonth = { y: d.getFullYear(), m: d.getMonth() }; pickedDay = null; renderProgress();
}
$('g-prev').onclick = () => turnMonth(-1);
$('g-next').onclick = () => turnMonth(1);
$('g-home').onclick = goHome;
document.querySelectorAll('[data-add]').forEach(b => { b.onclick = () => {
  const date = addDays(localDate(), -1), at = new Date().toISOString(), which = b.dataset.add;
  save(date, { byHand: true, ...(which !== 'calisthenics' && { meditation: at }), ...(which !== 'meditation' && { calisthenics: { at } }) });
  pickedDay = date; renderProgress();
  if (saveFailed) $('g-day').textContent = 'That could not be saved on your phone.';
}; });

$('k-open').onclick = () => {
  const c = store.carry(), first = Object.keys(store.days()).filter(k => parts(store.day(k)).length).sort()[0];
  $('k-streak').value = c?.streak ?? ''; $('k-total').value = c?.total ?? '';
  // The old app most likely covers everything up to the day before the first morning here.
  $('k-through').value = c?.through || addDays(first || localDate(), -1); $('k-through').max = localDate();
  $('k-problem').textContent = ''; $('k-form').hidden = false; $('k-open').hidden = true; $('k-streak').focus();
};
$('k-form').onsubmit = e => {
  e.preventDefault();
  const num = id => $(id).value.trim() === '' ? NaN : Number($(id).value);
  const c = { through: $('k-through').value, streak: num('k-streak'), total: num('k-total') };
  let problem = carryProblem(c, localDate());
  if (!problem) try { store.saveAll({ carry: c.total ? c : null }); } catch { problem = 'That could not be saved on your phone.'; }
  $('k-problem').textContent = problem;
  if (problem) return;
  closeCarry(); renderProgress(); $('k-open').focus();
};
function closeCarry() { $('k-form').hidden = true; $('k-open').hidden = false; }

const BACKUP_KEY = 'good-habits-last-backup';
function backupLine() {
  const last = localStorage.getItem(BACKUP_KEY);
  return `${last ? `Last backup: ${longDate(last)}.` : 'No backup saved yet.'} Your log is only on this phone, so keep a copy in Files or iCloud Drive.`;
}
$('g-export').onclick = async () => {
  try {
    const name = `good-habits-${localDate()}.json`;
    const file = new File([JSON.stringify({ app: 'good-habits', v: 1, days: store.days(), carry: store.carry(), quotes: quoteState() }, null, 1)], name, { type: 'application/json' });
    if (navigator.canShare?.({ files: [file] })) await navigator.share({ files: [file] });
    else {
      const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(file), download: name });
      a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 60000);
    }
    localStorage.setItem(BACKUP_KEY, localDate()); $('g-backup').textContent = backupLine();
  } catch (e) { if (e.name !== 'AbortError') $('g-backup').textContent = `The backup could not be saved (${e.message}).`; }
};
$('g-import').onclick = () => $('g-file').click();
$('g-file').onchange = async () => {
  const f = $('g-file').files[0]; $('g-file').value = '';
  if (!f) return;
  try {
    const backup = readBackup(await f.text()), before = store.days(), added = Object.keys(backup.days).filter(k => !before[k]).length;
    store.saveAll({ days: mergeDays(before, backup.days), carry: store.carry() || backup.carry });
    if (backup.quotes) store.saveQuoteState(mergeQuotes(quoteState(), backup.quotes)); renderProgress();
    $('g-backup').textContent = `Restored. ${added} ${added === 1 ? 'day was' : 'days were'} added, and nothing on this phone was removed.`;
  } catch (e) { $('g-backup').textContent = e.message; }
};

// ---------- quotes ----------
const quoteState = () => store.quoteState(emptyState());
const el = (tag, text, props = {}) => Object.assign(document.createElement(tag), { textContent: text }, props);
const curly = text => `\u201c${text}\u201d`;
function credit([, , , author, work, source]) {
  const p = el('p', `${author}, `, { className: 'quiet' });
  p.append(el('a', work, { href: source, target: '_blank', rel: 'noopener' }));
  return p;
}
function drawQuote(box, date) {
  const before = quoteState(), [q, state] = quoteFor(date, QUOTES, before);
  if (state !== before) store.saveQuoteState(state);
  box.hidden = !q;
  if (!q) return;
  const saved = state.favourites.includes(q[0]), row = el('div', '', { className: 'row' });
  const keep = el('button', saved ? '\u2665 Saved' : '\u2661 Save'), hide = el('button', 'Never show again');
  keep.setAttribute('aria-pressed', String(saved)); keep.dataset.q = 'keep';
  keep.onclick = () => {
    const s = quoteState();
    store.saveQuoteState({ ...s, favourites: saved ? s.favourites.filter(i => i !== q[0]) : [...s.favourites, q[0]] });
    drawQuote(box, date); box.querySelector('[data-q=keep]').focus();
  };
  hide.onclick = () => {
    const s = quoteState();
    store.saveQuoteState({ ...s, favourites: s.favourites.filter(i => i !== q[0]), hidden: [...s.hidden, q[0]] });
    drawQuote(box, date); box.querySelector('[data-q=keep]')?.focus();
  };
  row.append(keep, hide);
  box.replaceChildren(el('blockquote', curly(q[2])), credit(q), row);
}
function drawFavourites() {
  const s = quoteState(), kept = s.favourites.map(id => QUOTES.find(q => q[0] === id)).filter(Boolean).reverse();
  $('q-none').hidden = kept.length > 0;
  $('q-list').replaceChildren(...kept.map(q => { const li = el('li', ''); li.append(el('div', curly(q[2])), credit(q)); return li; }));
  $('q-restore').hidden = !s.hidden.length;
  $('q-restore').textContent = `Bring back ${s.hidden.length} hidden ${s.hidden.length === 1 ? 'quote' : 'quotes'}`;
}
$('q-restore').onclick = () => { store.saveQuoteState({ ...quoteState(), hidden: [] }); drawFavourites(); };

// ---------- Apple Health ----------
// One button that moves on to the next half after each tap.
function drawHealth(box, date) {
  let day = {}; try { day = store.day(date); } catch { /* shown on the home screen */ }
  const state = store.healthState(), { next, sent } = healthParts(day, state.sent[date]);
  box.hidden = !state.on || (!next && !sent.length);
  if (box.hidden) return;
  const mark = changes => {
    const s = store.healthState();
    store.saveHealthState({ ...s, sent: { ...s.sent, [date]: changes } });
  };
  const items = [];
  if (next) {
    const a = el('a', `Add ${next} to Apple Health`, { href: shortcutUrl(next, day) });
    a.onclick = () => {
      if (screen === 'done') saveNote(); // iOS may close the app while Shortcuts is open
      mark({ ...store.healthState().sent[date], [next]: true });
      setTimeout(() => drawHealth(box, date), 300); // after the link has opened
    };
    items.push(a);
  }
  if (sent.length) {
    const p = el('p', `Sent to Shortcuts: ${sent.join(' and ')}.`, { className: 'quiet' }), again = el('button', 'Send again');
    again.onclick = () => { mark({}); drawHealth(box, date); box.querySelector('a')?.focus(); };
    p.append(again); items.push(p);
  }
  box.replaceChildren(...items);
}
function drawHealthSetup() {
  const { on } = store.healthState();
  $('a-line').textContent = on ? 'After each session, tap the Apple Health button to log it.' : 'Log your sessions in Apple Health with one tap for each half. It needs two shortcuts on this phone first.';
  $('a-toggle').textContent = on ? 'Hide the Apple Health button' : 'Show the Apple Health button';
}
$('a-toggle').onclick = () => { const s = store.healthState(); store.saveHealthState({ ...s, on: !s.on }); drawHealthSetup(); };

// ---------- meditation ----------
// The countdown follows the audio track, which holds both bells, so the two cannot disagree.
async function startMed(thenCal) {
  unlockTones();
  med = { date: localDate(), thenCal, saved: false };
  $('m-title').textContent = 'Meditation'; $('m-pause').textContent = 'Pause';
  $('m-guide').textContent = 'Sit comfortably and follow your breath. When your mind wanders, gently come back. You can lock the phone.';
  bell.currentTime = 0; drawMed(); show('med');
  if (navigator.mediaSession && window.MediaMetadata) navigator.mediaSession.metadata = new MediaMetadata({ title: 'Meditation', artist: 'Good Habits' });
  try { await bell.play(); } catch (e) { if (med) $('m-guide').textContent = `The bell could not start (${e.message}). Tap Resume.`; }
}
function drawMed() {
  if (!med) return;
  const left = Math.max(0, Math.ceil(SETTINGS.meditationSeconds - bell.currentTime));
  $('m-clock').textContent = fmt(left);
  if (bell.currentTime > 60 && left) $('m-guide').textContent = '';
  if (!left && !med.saved) {
    med.saved = true;
    save(med.date, { meditation: new Date().toISOString() });
    if (med.thenCal) show('between'); else finish(med.date);
  }
}
bell.addEventListener('timeupdate', drawMed);
bell.addEventListener('ended', drawMed);
bell.addEventListener('play', () => { $('m-pause').textContent = 'Pause'; });
bell.addEventListener('pause', () => { $('m-pause').textContent = 'Resume'; });
$('m-pause').onclick = () => { if (bell.paused) bell.play().catch(() => {}); else bell.pause(); };
twoTap($('m-stop'), () => { med = null; bell.pause(); goHome(); });
$('b-go').onclick = () => startCal(med.date);
$('b-finish').onclick = () => finish(med.date);

// ---------- calisthenics ----------
let tones, lock;
try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch { /* older iOS */ }
function unlockTones() {
  tones ||= new (window.AudioContext || window.webkitAudioContext)();
  if (tones.state !== 'running') tones.resume().catch(() => {});
}
function tone(notes) {
  if (tones?.state !== 'running') return;
  notes.forEach(([hz, at, len]) => {
    const o = tones.createOscillator(), g = tones.createGain(), t = tones.currentTime + at;
    o.frequency.value = hz; g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.5, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(g).connect(tones.destination); o.start(t); o.stop(t + len);
  });
}
const SOUND = { ready: [[440, 0, .35]], work: [[660, 0, .18], [880, .2, .4]], stretch: [[523, 0, .5], [392, .3, .8]], tick: [[550, 0, .09]], end: [[523, 0, .4], [659, .3, .4], [784, .6, 1.2]] };

async function keepAwake() {
  if (!cal || document.hidden || !navigator.wakeLock) return;
  try { const l = await navigator.wakeLock.request('screen'); if (cal) lock = l; else l.release(); } catch { /* the clock stays right anyway */ }
}
function startCal(date = localDate()) {
  unlockTones(); bell.pause(); med = null;
  const plan = DAYS[new Date(`${date}T12:00`).getDay()];
  cal = { date, plan, moves: [...plan.moves], sets: [], parts: null, last: null, tick: null, before: 0, since: Date.now() };
  $('c-pause').textContent = 'Pause'; splitSets(false);
  drawCal(); show('cal'); keepAwake();
  cal.timer = setInterval(drawCal, 200);
  figureLast = performance.now(); requestAnimationFrame(animate);
}
const elapsed = () => (cal.before + (cal.since ? Date.now() - cal.since : 0)) / 1000;
const reps = () => cal.sets.reduce((a, b) => a + b, 0);
function drawCal() {
  if (!cal) return;
  const t = elapsed();
  $('bar').firstElementChild.style.width = `${Math.min(100, t / SETTINGS.limitSeconds * 100)}%`;
  $('c-push').hidden = !!cal.parts;
  $('cal').classList.toggle('go', cal.parts?.find(p => t < p.end)?.kind === 'work');
  if (!cal.parts) {
    if (t >= SETTINGS.limitSeconds) return endCal(false);
    const left = SETTINGS.pushups - reps(), over = t > SETTINGS.pushupSeconds;
    $('c-swap').hidden = true;
    $('c-step').textContent = over ? 'Take the time you need. The circuit gets shorter to fit.' : 'One set of 25, then tap once.';
    $('c-name').textContent = `${left} pushups to go`;
    $('p-all').textContent = cal.sets.length ? `Last ${left} done` : `All ${left} done`;
    $('p-undo').disabled = !cal.sets.length;
    $('c-clock').textContent = fmt(Math.floor(t));
    showFigure('Pushups');
    cues(['Hands under your shoulders. Lower your chest, then press up.', 'Keep one straight line from head to heels.', 'Use your knees, or your hands on a bench.']);
    return;
  }
  const part = cal.parts.find(p => t < p.end);
  if (!part) return endCal(true);
  const id = cal.parts.indexOf(part), left = Math.ceil(part.end - t);
  if (id !== cal.last) { cal.last = id; cal.tick = null; tone(SOUND[part.kind]); }
  else if (left <= 3 && left !== cal.tick) { cal.tick = left; tone(SOUND.tick); }
  $('p-split').hidden = true;
  $('c-clock').textContent = left;
  $('c-swap').hidden = part.kind === 'stretch';
  if (part.kind === 'stretch') {
    $('c-step').textContent = 'Last minute'; $('c-name').textContent = 'Stretch'; showFigure('Stretch');
    return cues(['Reach overhead, then fold forward and let your arms hang.', 'Roll up slowly and open your chest.', 'Breathe out for longer than you breathe in.'], false);
  }
  const rounds = cal.parts.filter(p => p.kind === 'work').length, name = cal.moves[part.round];
  $('c-step').textContent = `${part.kind === 'ready' ? 'Get ready' : 'Go'}, round ${part.round + 1} of ${rounds}`;
  $('c-name').textContent = name;
  showFigure(name);
  cues(MOVES[name]);
}
// The figure keeps its own clock, so it loops smoothly and freezes with Pause.
const still = matchMedia('(prefers-reduced-motion: reduce)');
let figure = null, figureTime = 0, figureLast = 0;
function showFigure(name) {
  if (name === figure) return;
  figure = name; figureTime = 0;
  $('c-fig').setAttribute('viewBox', view(name)); $('c-fig').innerHTML = draw(name, 0);
}
function animate(now) {
  if (!cal) return;
  const step = Math.min(.1, (now - figureLast) / 1000); figureLast = now;
  // With reduced motion the figure changes position every two seconds instead of moving.
  if (cal.since && figure) { figureTime += step; $('c-fig').innerHTML = draw(figure, figureTime, still.matches); }
  requestAnimationFrame(animate);
}
function cues([how, watch, easy], easier = true) {
  $('c-how').textContent = how; $('c-watch').textContent = watch; $('c-easy').textContent = easier ? `Easier: ${easy}` : easy;
}
function addSet(n) {
  if (!cal || cal.parts || !cal.since) return;
  cal.sets.push(Math.min(n, SETTINGS.pushups - reps()));
  if (reps() >= SETTINGS.pushups) cal.parts = schedule(elapsed());
  drawCal();
}
$('p-all').onclick = () => addSet(SETTINGS.pushups);
document.querySelectorAll('[data-reps]').forEach(b => { b.onclick = () => addSet(Number(b.dataset.reps)); });
const splitSets = on => { $('p-sets').hidden = !on; $('p-split').hidden = on; };
$('p-split').onclick = () => splitSets(true);
$('p-undo').onclick = () => { cal.sets.pop(); drawCal(); };
$('c-swap').onclick = () => {
  const part = cal.parts.find(p => elapsed() < p.end);
  if (part?.round === undefined) return;
  cal.moves[part.round] = swapMove(cal.plan.moves, cal.moves[part.round]); drawCal();
};
$('c-pause').onclick = () => {
  if (cal.since) { cal.before += Date.now() - cal.since; cal.since = null; } else { cal.since = Date.now(); unlockTones(); }
  const paused = !cal.since;
  $('c-pause').textContent = paused ? 'Resume' : 'Pause';
  $('c-push').querySelectorAll('button').forEach(b => { b.disabled = paused; });
  drawCal();
};
function closeCal() {
  clearInterval(cal.timer); cal = null; figure = null; lock?.release(); lock = null;
  $('c-push').querySelectorAll('button').forEach(b => { b.disabled = false; });
}
twoTap($('c-stop'), () => { closeCal(); goHome(); });
function endCal(complete) {
  const { date, plan, sets } = cal, seconds = Math.min(SETTINGS.limitSeconds, Math.round(elapsed())), count = reps();
  tone(SOUND.end); closeCal();
  if (complete) save(date, { calisthenics: { at: new Date().toISOString(), circuit: plan.focus, sets, seconds } });
  finish(date, complete ? '' : `Time is up at ${count} pushups. Calisthenics counts once all ${SETTINGS.pushups} are done.`);
}

// ---------- finish ----------
let saveFailed = false;
function save(date, changes) {
  try { store.saveDay(date, changes); saveFailed = false; } catch { saveFailed = true; }
}
function finish(date, message = '') {
  doneDate = date;
  let d = {}; try { d = store.day(date); } catch { /* shown below */ }
  const p = parts(d);
  $('d-title').textContent = message ? 'Good effort' : p.length === 2 ? 'Full morning done' : 'Well done';
  $('d-sub').textContent = saveFailed ? 'This session could not be saved on your phone.' : message || (p.length === 2 ? 'Meditation and calisthenics are both logged.' : `Your ${p[0]} is logged.`);
  let streak = ''; try { const n = stats(store.days(), localDate(), store.carry()); if (p.length) streak = `${n.current} ${n.current === 1 ? 'day' : 'days'} in a row, ${n.total} in total.`; } catch { /* unreadable log */ }
  $('d-streak').textContent = message ? '' : streak;
  drawQuote($('d-quote'), date); drawHealth($('d-health'), date);
  $('d-note').value = d.note || '';
  show('done');
}
function saveNote() {
  const note = $('d-note').value.trim();
  let had = ''; try { had = store.day(doneDate).note || ''; } catch { /* unreadable log */ }
  if (note !== had) save(doneDate, { note });
}
$('d-home').onclick = () => {
  saveNote();
  med = null; bell.pause(); goHome();
};

// ---------- app ----------
document.addEventListener('visibilitychange', () => {
  if (document.hidden) return;
  if (screen === 'home') renderHome();
  if (screen === 'progress') renderProgress();
  drawMed();
  if (cal) { unlockTones(); keepAwake(); drawCal(); }
});
renderHome(); show('home');
$('install').hidden = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
navigator.storage?.persist?.().catch(() => {});
if ('serviceWorker' in navigator) {
  const updating = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!updating) return;
    if (screen === 'home') location.reload(); else reloadWhenIdle = true;
  });
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
// The whole track is held in memory, so playback never waits on the network.
$('start').disabled = $('only-med').disabled = true;
try {
  const r = await fetch('audio/bell-14min.m4a');
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  bell.src = URL.createObjectURL(new Blob([await r.arrayBuffer()], { type: 'audio/mp4' }));
  $('start').disabled = $('only-med').disabled = false;
} catch (e) { $('h-error').textContent = `The bell did not load (${e.message}). Check your connection and reopen the app.`; }
