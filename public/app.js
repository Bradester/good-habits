'use strict';
const $ = id => document.getElementById(id);
const KEY = 'bell-test-results';
const installed = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const urls = {};
const audio = new Audio();
let run = null, lock = null, pending = null;
let results = [];
try { results = JSON.parse(localStorage.getItem(KEY)) || []; } catch { /* start fresh */ }

$('install').hidden = installed;
try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch { /* older iOS */ }

const fmt = s => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
function showLog() {
  $('log').textContent = results.map(r =>
    `${r.when} | ${r.minutes} min | ${r.mode} | ${r.installed ? 'installed' : 'in browser'} | heard: ${r.heard} | ` +
    `drift ${r.drift}s | screen hidden: ${r.hidden ? 'yes' : 'no'} | interruptions: ${r.pauses}`).join('\n') || 'No tests yet.';
}

async function keepAwake() {
  if (!run || run.mode !== 'Screen on' || document.hidden || !navigator.wakeLock) return;
  try {
    const l = await navigator.wakeLock.request('screen');
    if (run) lock = l; else l.release();
  } catch { /* the screen may sleep; audio still plays */ }
}
function tick() {
  if (!run) return;
  // Follow the audio itself, so the countdown and the bell cannot disagree.
  $('clock').textContent = fmt(Math.max(0, Math.ceil(run.seconds - audio.currentTime)));
}
function cleanup() {
  run = null; lock?.release(); lock = null;
  $('stop').hidden = true; $('mode').disabled = false;
}
async function start(minutes) {
  run = { minutes, seconds: minutes * 60, mode: $('mode').value, began: 0, hidden: false, pauses: 0 };
  $('starts').hidden = true; $('stop').hidden = false; $('mode').disabled = true;
  $('status').textContent = run.mode === 'Screen on' ? 'Leave the phone alone until the closing bell.' : 'Lock the phone now. Come back after the closing bell.';
  audio.src = urls[minutes];
  if (navigator.mediaSession && window.MediaMetadata) navigator.mediaSession.metadata = new MediaMetadata({ title: 'Bell test', artist: 'Good Habits' });
  try { await audio.play(); keepAwake(); }
  catch (e) { cleanup(); $('starts').hidden = false; $('status').textContent = `The sound could not start: ${e.message}`; }
}
audio.addEventListener('playing', () => { if (run && !run.began) run.began = Date.now() - audio.currentTime * 1000; });
audio.addEventListener('pause', () => {
  if (run && !audio.ended) { run.pauses++; $('status').textContent = 'The sound was interrupted. Reopen the app to carry on.'; }
});
audio.addEventListener('timeupdate', tick);
audio.addEventListener('ended', () => {
  if (!run) return;
  const { minutes, mode, hidden, pauses, began } = run;
  pending = { when: new Date().toLocaleString(), minutes, mode, hidden, pauses, installed,
    drift: ((Date.now() - began) / 1000 - audio.duration).toFixed(1) };
  cleanup(); $('clock').textContent = '00:00'; $('status').textContent = 'Finished.'; $('ask').hidden = false;
});
document.addEventListener('visibilitychange', () => {
  if (!run) return;
  if (document.hidden) { run.hidden = true; return; }
  keepAwake(); tick();
  if (audio.paused && !audio.ended) audio.play().catch(() => { $('status').textContent = 'The sound was interrupted. Tap Stop and try again.'; });
});
function answer(heard) {
  results.push({ ...pending, heard }); pending = null;
  localStorage.setItem(KEY, JSON.stringify(results));
  $('ask').hidden = true; $('starts').hidden = false; $('status').textContent = 'Saved. Pick the next test.'; $('clock').textContent = '14:00'; showLog();
}
$('yes').onclick = () => answer('yes');
$('no').onclick = () => answer('no');
$('quick').onclick = () => start(1);
$('full').onclick = () => start(14);
$('stop').onclick = () => { cleanup(); audio.pause(); audio.currentTime = 0; $('starts').hidden = false; $('clock').textContent = '14:00'; $('status').textContent = 'Stopped. Nothing was saved.'; };
$('copy').onclick = async () => {
  try { await navigator.clipboard.writeText($('log').textContent); $('copy').textContent = 'Copied'; } catch { $('copy').textContent = 'Select the text above to copy'; }
};

(async () => {
  showLog();
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
  try {
    // Whole files in memory: playback then needs no network and no range requests.
    await Promise.all([1, 14].map(async m => {
      const r = await fetch(`audio/bell-${m}min.m4a`);
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      urls[m] = URL.createObjectURL(new Blob([await r.arrayBuffer()], { type: 'audio/mp4' }));
    }));
    $('quick').disabled = $('full').disabled = false; $('status').textContent = 'Ready. Turn the volume up.';
  } catch (e) { $('status').textContent = `The bells did not load (${e.message}). Check the connection and reopen.`; }
})();
