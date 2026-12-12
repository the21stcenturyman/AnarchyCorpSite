/* =====================================================================
   APP: RECYCLE BIN (blinkies + stamps)
   =====================================================================
   The actual images live in content/media-blinkies.js and
   content/media-stamps.js — edit those to add/remove/rename items.
   You should not need to touch this file.
   ===================================================================== */
window.AC_APPS = window.AC_APPS || {};
window.AC_APPS.recycle = function recycle() {
  const { makeWin, esc, viewer } = AC;
  const body = `<div class="file-body"><aside class="tree"><h4>Recycle Bin</h4><button class="active" data-cat="all">▣ ALL DELETED</button><button data-cat="blinkies">▤ BLINKIES</button><button data-cat="stamps">▤ STAMPS</button></aside><section class="files-wrap"><div class="addressbar"><span class="address-label">Address</span><div class="address-path" id="rpath">C:\\RECYCLED</div></div><section class="wall" id="rList"></section></section></div>`;
  const w = makeWin('recycle', 'Recycle Bin', body, { menu: true });
  const list = w.querySelector('#rList'), path = w.querySelector('#rpath');
  const all = [
    ...AC_MEDIA.blinkies.map(x => ({ ...x, cat: 'blinkies' })),
    ...AC_MEDIA.stamps.map(x => ({ ...x, cat: 'stamps' }))
  ];
  function render(cat = 'all') {
    const arr = cat === 'all' ? all : all.filter(x => x.cat === cat);
    path.textContent = 'C:\\RECYCLED' + (cat === 'all' ? '' : '\\' + cat.toUpperCase());
    list.innerHTML = arr.map(m => `<button class="wall-item" data-i="${all.indexOf(m)}" title="${esc(m.name)}"><img loading="lazy" decoding="async" src="${m.url}" alt="${esc(m.name)}"></button>`).join('');
    list.querySelectorAll('.wall-item').forEach(b => b.onclick = () => { const m = all[+b.dataset.i]; viewer(m.url, m.name, 'image'); });
  }
  w.querySelectorAll('[data-cat]').forEach(b => b.onclick = () => {
    w.querySelectorAll('[data-cat]').forEach(x => x.classList.remove('active'));
    b.classList.add('active');
    render(b.dataset.cat);
  });
  render();
  return w;
};
