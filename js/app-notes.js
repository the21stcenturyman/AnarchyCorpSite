/* =====================================================================
   APP: NOTES
   =====================================================================
   This runs the "Notes" app window. The actual note text lives in
   content/notes.js — edit that file to add/remove/change notes.
   You should not need to touch this file at all.
   ===================================================================== */
window.AC_APPS = window.AC_APPS || {};
window.AC_APPS.notes = function notes() {
  const { makeWin, esc } = AC;
  const body = `<div class="notes-app"><div class="notes-toolbar"><span>NOTEPAD // PERSONAL RECOVERY FILES</span><button data-new>NEW NOTE</button></div><div class="notes-layout"><aside class="notes-list">${AC_NOTES.map((n, i) => `<button data-note="${i}"><b>${esc(n.name)}</b><small>${esc(n.date || 'ANARCHY CORP')}</small></button>`).join('')}</aside><article class="note-paper" id="notePaper"><div class="paper-meta">SELECT A NOTE</div><div class="paper-text">The folder is waiting.</div></article></div></div>`;
  const w = makeWin('notes', 'Notes', body, { menu: true });
  const paper = w.querySelector('#notePaper');
  const show = i => {
    const n = AC_NOTES[i];
    paper.innerHTML = `<div class="paper-meta">${esc(n.name)}</div><div class="paper-text">${esc(n.body).replace(/\n/g, '<br>')}</div><div class="paper-foot">FILE: ${esc(n.name)} // STATUS: RECOVERED</div>`;
    w.querySelectorAll('[data-note]').forEach(x => x.classList.remove('active'));
    w.querySelector(`[data-note="${i}"]`)?.classList.add('active');
  };
  w.querySelectorAll('[data-note]').forEach(b => b.onclick = () => show(+b.dataset.note));
  w.querySelector('[data-new]').onclick = () => {
    paper.innerHTML = '<div class="paper-meta">NEW NOTE</div><div class="paper-text note-placeholder">Add more notes by editing <b>content/notes.js</b>.</div>';
  };
  if (AC_NOTES.length) show(0);
  return w;
};
