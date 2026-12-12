/* =====================================================================
   APP: MY COMPUTER (file browser for art/photos/gifs/video/songs/stuff)
   =====================================================================
   This runs the "My Computer" window — the file-browser view. The
   actual files it lists come from content/media-*.js. Edit those
   files to add/remove items; you should not need to touch this file.
   ===================================================================== */
window.AC_APPS = window.AC_APPS || {};
window.AC_APPS.computer = function computer() {
  const { makeWin, esc, fileIcon } = AC;
  const body = `<div class="file-body"><aside class="tree"><h4>My Computer</h4><button class="active" data-cat="all">▣ BLACKBOX (C:)</button><button data-cat="art">▤ ART</button><button data-cat="photos">▤ PHOTOS</button><button data-cat="gifs">▤ ANIMATION</button><button data-cat="video">▶ FILMS & VIDEO</button><button data-cat="songs">♫ MUSIC</button><button data-cat="stuff">▤ STUFF</button><button data-cat="notes">▤ NOTES</button></aside><section class="files-wrap"><div class="addressbar"><span class="address-label">Address</span><div class="address-path" id="path">C:\\BLACKBOX</div></div><section class="files" id="fileList"></section></section></div>`;
  const w = makeWin('computer', 'My Computer', body, { menu: true });
  const list = w.querySelector('#fileList'), path = w.querySelector('#path');
  const all = [
    ...AC_MEDIA.art.map(x => ({ ...x, cat: 'art', type: 'image' })),
    ...AC_MEDIA.photos.map(x => ({ ...x, cat: 'photos', type: 'image' })),
    ...AC_MEDIA.gifs.map(x => ({ ...x, cat: 'gifs', type: 'gif' })),
    ...AC_MEDIA.video.map(x => ({ ...x, cat: 'video', type: 'video' })),
    ...AC_MEDIA.songs.map(x => ({ ...x, cat: 'songs', type: 'audio' })),
    ...AC_MEDIA.stuff.map(x => ({ ...x, cat: 'stuff', type: /\.mp4$/i.test(x.name) ? 'video' : 'image' }))
  ];
  function render(cat = 'all') {
    const arr = cat === 'all' ? all : all.filter(x => x.cat === cat);
    path.textContent = 'C:\\BLACKBOX' + (cat === 'all' ? '' : '\\' + cat.toUpperCase());
    if (cat === 'notes') {
      list.innerHTML = AC_NOTES.map((n, i) => `<button class="file note-file" data-note="${i}"><span class="fileico">▤</span><small>${esc(n.name)}</small><em>TXT</em></button>`).join('');
      list.querySelectorAll('[data-note]').forEach(b => b.onclick = () => AC_APPS.notes());
      return;
    }
    list.innerHTML = arr.map(m => {
      const real = all.indexOf(m);
      const visual = (m.type === 'image' || m.type === 'gif')
        ? `<img class="file-thumb" loading="lazy" decoding="async" src="${m.url}" alt="">`
        : fileIcon(m.type);
      return `<button class="file" data-i="${real}" title="${esc(m.name)}"><span class="fileico">${visual}</span><small>${esc(m.name)}</small><em>${m.type === 'audio' ? 'MP3' : m.type === 'video' ? 'VIDEO' : m.type.toUpperCase()}</em></button>`;
    }).join('');
    list.querySelectorAll('.file').forEach(b => b.onclick = () => {
      const m = all[+b.dataset.i];
      if (m.type === 'audio') { AC_APPS.media(); AC_APPS.mediaSetTrack(AC_MEDIA.songs.findIndex(s => s.url === m.url), true); }
      else if (m.type === 'video') AC.viewer(m.url, m.name, 'video');
      else AC.viewer(m.url, m.name, 'image');
    });
  }
  w.querySelectorAll('[data-cat]').forEach(b => b.onclick = () => {
    w.querySelectorAll('[data-cat]').forEach(x => x.classList.remove('active'));
    b.classList.add('active');
    render(b.dataset.cat);
  });
  render();
  return w;
};
