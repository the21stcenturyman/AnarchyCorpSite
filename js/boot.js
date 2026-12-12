/* =====================================================================
   BOOT // wires up icons, taskbar, dragging, clock, start menu
   =====================================================================
   This must load LAST (after core.js and every js/app-*.js file).
   You generally should not need to edit this file — the desktop
   icons themselves are defined in desktop.html, and each app's
   content lives in content/ and js/app-*.js.
   ===================================================================== */
(function () {
  const { $, $$, apps } = AC;

  window.AC_APPS.about = function about() { location.href = 'about.html'; };

  function openApp(id) {
    const fn = AC_APPS[id] || AC_APPS.computer;
    fn();
  }
  window.AC_openApp = openApp;

  $$('.icon[data-app]').forEach(b => {
    b.addEventListener('click', () => {
      $$('.icon').forEach(x => x.classList.remove('selected'));
      b.classList.add('selected');
      if (matchMedia('(max-width:700px)').matches) openApp(b.dataset.app);
    });
    b.addEventListener('dblclick', e => {
      e.preventDefault();
      if (!matchMedia('(max-width:700px)').matches) openApp(b.dataset.app);
    });
  });

  $$('.task-btn[data-app]').forEach(b => b.addEventListener('click', () => {
    const id = b.dataset.app, w = apps[id];
    if (!w) { openApp(id); b.classList.add('active'); return; }
    if (w.classList.contains('minimized')) {
      w.classList.remove('minimized'); w.style.display = 'flex'; w.style.zIndex = ++AC.z; b.classList.add('active');
    } else {
      w.classList.add('minimized'); w.style.display = 'none'; b.classList.remove('active');
    }
  }));

  // Drag windows by their titlebar.
  let down = false, startX, startY, dragEl;
  document.addEventListener('pointerdown', e => {
    const tb = e.target.closest('.titlebar');
    if (!tb || e.target.closest('button')) return;
    dragEl = tb.parentElement;
    if (dragEl.classList.contains('max')) return;
    down = true;
    startX = e.clientX - dragEl.offsetLeft;
    startY = e.clientY - dragEl.offsetTop;
    dragEl.style.zIndex = ++AC.z;
    tb.setPointerCapture?.(e.pointerId);
  });
  document.addEventListener('pointermove', e => {
    if (!down || !dragEl) return;
    dragEl.style.left = Math.max(0, e.clientX - startX) + 'px';
    dragEl.style.top = Math.max(0, e.clientY - startY) + 'px';
  });
  document.addEventListener('pointerup', () => { down = false; dragEl = null; });

  // Taskbar clock.
  function clock() {
    const d = new Date();
    $('#clock').textContent = d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }).replace(/^0/, '');
  }
  setInterval(clock, 1000);
  clock();

  // Start menu.
  $('#startBtn').onclick = () => {
    let m = $('#startMenu');
    if (!m) {
      m = document.createElement('div');
      m.id = 'startMenu';
      m.className = 'start-menu';
      m.innerHTML = '<div class="start-side">ANARCHY CORP</div><div class="start-items"><button data-a="computer">My Computer</button><button data-a="notes">Notes</button><button data-a="about">about.exe</button><button data-a="media">Media Player.exe</button><button data-a="network">Network</button><button data-a="contact">ANARCHY CORP CONTACT</button><button data-a="support">Financial support</button></div>';
      $('.wallpaper').appendChild(m);
      m.querySelectorAll('button').forEach(b => b.onclick = () => { openApp(b.dataset.a); m.classList.remove('open'); });
    }
    m.classList.toggle('open');
  };

  // Force windows full-screen on small/rotated screens.
  window.addEventListener('resize', () => {
    $$('.window').forEach(w => {
      if (innerWidth < 700) { w.classList.add('max'); w.style.left = '2px'; w.style.top = '2px'; }
    });
  });
  if (matchMedia('(max-width:700px)').matches) $$('.window').forEach(w => w.classList.add('max'));
})();
