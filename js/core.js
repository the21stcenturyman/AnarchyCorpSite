/* =====================================================================
   CORE // window manager + shared helpers
   =====================================================================
   This is plumbing, not content. You should not need to edit this file
   to add media, notes, links, or change what apps say — all of that
   lives in the content/ folder and the one js/app-*.js file for the
   app in question.

   This file must load BEFORE every other js/app-*.js file and BEFORE
   js/boot.js (desktop.html already lists the scripts in the right
   order — just don't reorder them).
   ===================================================================== */
window.AC = (function(){
  const $ = s => document.querySelector(s);
  const $$ = s => [...document.querySelectorAll(s)];
  const windows = $('#windows');
  let z = 30;
  const apps = {};

  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));

  function fileIcon(type) {
    return ({ image: '▧', video: '▶', audio: '♫', text: '▤', gif: '✦', misc: '◆' })[type] || '□';
  }

  // Opens (or focuses) an app window. Every app calls this to build itself.
  function makeWin(id, title, body, opts = {}) {
    if (apps[id]) {
      apps[id].style.zIndex = ++z;
      apps[id].classList.remove('minimized');
      apps[id].style.display = 'flex';
      const existingTask = document.querySelector(`.task-btn[data-app="${id}"]`);
      if (existingTask) existingTask.classList.add('active');
      return apps[id];
    }
    const w = document.createElement('section');
    w.className = 'window' + (opts.max ? ' max' : '');
    w.dataset.id = id;
    w.style.zIndex = ++z;
    w.innerHTML = `<div class="titlebar"><span class="title">${esc(title)}</span><button data-min title="Minimize">_</button><button data-close title="Close">×</button></div>${opts.menu ? '<div class="menubar"><span>File</span><span>Edit</span><span>View</span><span>Help</span></div>' : ''}<div class="window-body">${body}</div><div class="status">ANARCHY CORP // BLACKBOX 02 // ${id.toUpperCase()} <span class="status-live">● LIVE</span></div>`;
    windows.appendChild(w);
    apps[id] = w;
    const tb = document.querySelector(`.task-btn[data-app="${id}"]`);
    if (tb) tb.classList.add('active');
    w.addEventListener('pointerdown', () => w.style.zIndex = ++z);
    w.querySelector('[data-close]').onclick = () => { w.remove(); delete apps[id]; if (tb) tb.classList.remove('active'); };
    w.querySelector('[data-min]').onclick = () => { w.classList.add('minimized'); w.style.display = 'none'; if (tb) tb.classList.remove('active'); };
    return w;
  }

  // Full-screen image/video viewer, used when clicking a file.
  function viewer(url, name, type = 'image') {
    const v = document.createElement('div');
    v.className = 'viewer';
    v.innerHTML = `<div class="viewer-box"><div class="titlebar"><span class="title">${esc(name)}</span><button>×</button></div><div class="viewer-content">${type === 'video' ? `<video src="${url}" controls autoplay playsinline></video>` : `<img src="${url}" alt="${esc(name)}" loading="lazy">`}</div><div class="status">VIEWER // ${type.toUpperCase()}</div></div>`;
    document.body.appendChild(v);
    v.querySelector('button').onclick = () => v.remove();
    v.onclick = e => { if (e.target === v) v.remove(); };
  }

  return { $, $$, windows, apps, esc, fileIcon, makeWin, viewer, get z() { return z; }, set z(v) { z = v; } };
})();
