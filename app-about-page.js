/* =====================================================================
   APP: about.html standalone terminal
   =====================================================================
   The Q&A and log lines shown here live in content/about-content.js.
   You should not need to touch this file — just that one.
   ===================================================================== */
var logEl, choicesEl;
function esc(s) { var d = document.createElement('div'); d.textContent = String(s); return d.innerHTML; }
function printLines(lines, onDone) {
  var i = 0;
  function next() {
    if (i >= lines.length) { if (onDone) onDone(); return; }
    var item = lines[i++], div = document.createElement('div');
    div.className = 'term-line' + (item.cls ? ' ' + item.cls : '');
    div.textContent = item.t === '' ? '\u00A0' : item.t;
    logEl.appendChild(div);
    scrollToBottom();
    setTimeout(next, item.t === '' ? 120 : 180);
  }
  next();
}
function scrollToBottom() { var t = document.getElementById('terminal'); t.scrollTop = t.scrollHeight; }
function renderChoices(list) {
  choicesEl.innerHTML = '';
  list.forEach(function (c, i) {
    var b = document.createElement('button');
    b.className = 'choice-btn';
    b.innerHTML = '<span class="num">' + (i + 1) + '></span>' + esc(c.label);
    b.onclick = function () { handlePick(c); };
    choicesEl.appendChild(b);
  });
}
function handlePick(choice) {
  var div = document.createElement('div');
  div.className = 'term-line dim';
  div.textContent = '> ' + choice.label;
  logEl.appendChild(div);
  scrollToBottom();
  goTo(choice.next);
}
function answer(q) {
  var a = AC_ABOUT.start.find(function (x) { return x.q === q; }) || AC_ABOUT.start[0];
  printLines([{ t: a.q, cls: 'system' }, { t: a.a, cls: '' }], function () { renderChoices(mainChoices); });
}
var mainChoices = AC_ABOUT.start.map(function (x) { return { label: x.q, next: 'answer:' + x.q }; }).concat([
  { label: 'read internal logs', next: 'logs' },
  { label: 'return to BLACKBOX desktop', next: 'desktop' }
]);
function goTo(key) {
  choicesEl.innerHTML = '';
  if (key.indexOf('answer:') === 0) { answer(key.slice(7)); return; }
  if (key === 'desktop') { location.href = 'desktop.html'; return; }
  if (key === 'logs') {
    printLines(AC_ABOUT.log.map(function (line, i) {
      var cls = 'dim';
      if (line.indexOf('[entry corrupted]') >= 0) cls = 'warn';
      if (i === AC_ABOUT.log.length - 1) cls = 'chaos';
      return { t: line, cls: cls };
    }), function () { renderChoices(mainChoices); });
    return;
  }
  printLines([{ t: 'unknown terminal state.', cls: 'warn' }], function () { renderChoices(mainChoices); });
}
var soundEnabled = false, audioCtx;
function toggleSound() {
  soundEnabled = !soundEnabled;
  var b = document.getElementById('sound-toggle'), i = document.getElementById('sound-icon');
  b.setAttribute('aria-pressed', String(soundEnabled));
  i.textContent = soundEnabled ? 'on' : 'off';
  try {
    if (soundEnabled) {
      if (!audioCtx) {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        var o = audioCtx.createOscillator(), g = audioCtx.createGain();
        o.frequency.value = 60; g.gain.value = .015;
        o.connect(g).connect(audioCtx.destination);
        o.start();
      } else audioCtx.resume();
    } else if (audioCtx) audioCtx.suspend();
  } catch (e) {}
}
var glitches = ['someone else was here before you.', '[connection held. do not close this.]', 'still there?', 're-checking session integrity...', 'that folder was not there yesterday.'];
function fireGlitch() {
  var d = document.createElement('div');
  d.className = 'term-line chaos';
  d.textContent = glitches[Math.floor(Math.random() * glitches.length)];
  logEl.appendChild(d);
  scrollToBottom();
  document.body.classList.add('glitch-hit');
  setTimeout(function () { document.body.classList.remove('glitch-hit'); }, 220);
  setTimeout(fireGlitch, 52000);
}
function boot() {
  logEl = document.getElementById('term-log');
  choicesEl = document.getElementById('term-choices');
  document.getElementById('sound-toggle').onclick = toggleSound;
  printLines([
    { t: 'ANARCHY CORP // ABOUT.EXE', cls: 'system' },
    { t: 'standalone recovery terminal.', cls: 'dim' },
    { t: 'this page is running outside the BLACKBOX desktop shell.', cls: 'dim' },
    { t: '' }
  ], function () { renderChoices(mainChoices); });
  setTimeout(fireGlitch, 45000);
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
else boot();
