/* =====================================================================
   APP: MEDIA PLAYER (music)
   =====================================================================
   This runs the Media Player window and all playback logic. The
   actual song list lives in content/media-songs.js — edit that file
   to add/remove/rename songs. You should not need to touch this file.

   NETWORK NOTE: on a slow connection a track can take a moment to
   start. This file shows "LOADING" / "BUFFERING" states and a longer
   grace period before showing an error, so a slow (not broken) link
   doesn't look like a failure.
   ===================================================================== */
window.AC_APPS = window.AC_APPS || {};

(function () {
  const { esc } = AC;
  let audio = null;      // created lazily on first open, not on page load
  let idx = 0;
  let shuffle = localStorage.getItem('ac.shuffle') === '1';
  let repeat = localStorage.getItem('ac.repeat') || 'off';
  if (repeat === '1' || repeat === 'true') repeat = 'all';
  if (!['off', 'all', 'one'].includes(repeat)) repeat = 'off';
  let shuffledOrder = [];
  let currentSource = '';
  let slowLoadTimer = null;

  function ensureAudio() {
    if (audio) return audio;
    audio = document.createElement('audio');
    audio.preload = 'metadata';
    audio.volume = Number(localStorage.getItem('ac.volume') ?? '0.75');
    audio.muted = localStorage.getItem('ac.muted') === '1';
    audio.setAttribute('playsinline', '');
    audio.setAttribute('webkit-playsinline', '');
    audio.setAttribute('aria-hidden', 'true');
    audio.style.display = 'none';
    document.body.appendChild(audio);

    audio.addEventListener('loadedmetadata', () => { clearSlowTimer(); setPlayerState('READY'); syncProgress(); updatePlayer(); });
    audio.addEventListener('canplay', () => { clearSlowTimer(); if (!audio.paused) setPlayerState('PLAYING'); });
    audio.addEventListener('waiting', () => setPlayerState('BUFFERING…'));
    audio.addEventListener('timeupdate', syncProgress);
    audio.addEventListener('play', () => { setPlayerState('PLAYING'); AC.apps.media?.querySelector('[data-play]')?.setAttribute('aria-label', 'Pause'); AC.apps.media?.querySelector('[data-visualizer]')?.classList.add('playing'); });
    audio.addEventListener('pause', () => { if (!audio.ended) setPlayerState(audio.currentTime > 0 ? 'PAUSED' : 'READY'); AC.apps.media?.querySelector('[data-play]')?.setAttribute('aria-label', 'Play'); AC.apps.media?.querySelector('[data-visualizer]')?.classList.remove('playing'); });
    audio.addEventListener('error', () => { clearSlowTimer(); if (currentSource) audioError(); });
    audio.addEventListener('emptied', () => syncProgress());
    audio.addEventListener('ended', () => {
      if (repeat === 'one') { audio.currentTime = 0; audio.play().catch(audioError); return; }
      if (repeat === 'off' && !shuffle && idx === AC_MEDIA.songs.length - 1) { setPlayerState('ENDED'); return; }
      loadTrack(nextIndex(1), true);
    });
    window.addEventListener('pagehide', () => audio.pause());
    return audio;
  }

  function mediaState() { return AC.apps.media?.querySelector('[data-play-state]'); }
  function mediaError() { return AC.apps.media?.querySelector('[data-error]'); }
  function setPlayerState(s) { const p = mediaState(); if (p) p.textContent = s; }
  function fmtTime(v) { if (!Number.isFinite(v)) return '00:00'; v = Math.max(0, Math.floor(v)); return String(Math.floor(v / 60)).padStart(2, '0') + ':' + String(v % 60).padStart(2, '0'); }
  function syncProgress() {
    const p = AC.apps.media; if (!p || !audio) return;
    const bar = p.querySelector('[data-seek]'), cur = p.querySelector('[data-cur]'), dur = p.querySelector('[data-dur]');
    const has = Number.isFinite(audio.duration) && audio.duration > 0;
    const pct = has ? (audio.currentTime / audio.duration) * 100 : 0;
    if (bar) bar.value = pct;
    if (cur) cur.textContent = fmtTime(audio.currentTime);
    if (dur) dur.textContent = has ? fmtTime(audio.duration) : '--:--';
  }
  function rebuildShuffle() {
    shuffledOrder = AC_MEDIA.songs.map((_, i) => i).filter(i => i !== idx);
    for (let i = shuffledOrder.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1));[shuffledOrder[i], shuffledOrder[j]] = [shuffledOrder[j], shuffledOrder[i]]; }
    shuffledOrder.unshift(idx);
  }
  function nextIndex(direction = 1) {
    if (!shuffle) return (idx + direction + AC_MEDIA.songs.length) % AC_MEDIA.songs.length;
    if (!shuffledOrder.length || shuffledOrder.indexOf(idx) < 0) rebuildShuffle();
    const pos = shuffledOrder.indexOf(idx);
    if (direction < 0) return pos > 0 ? shuffledOrder[pos - 1] : shuffledOrder[shuffledOrder.length - 1];
    return pos < shuffledOrder.length - 1 ? shuffledOrder[pos + 1] : shuffledOrder[0];
  }
  function resolveMediaUrl(url) { try { return new URL(url, location.href).href; } catch { return url; } }
  function clearAudioError() { const e = mediaError(); if (e) { e.hidden = true; e.textContent = ''; } }
  function clearSlowTimer() { if (slowLoadTimer) { clearTimeout(slowLoadTimer); slowLoadTimer = null; } }
  function audioError() {
    const e = mediaError(), p = mediaState();
    if (p) p.textContent = 'ERROR';
    if (e) { e.hidden = false; e.textContent = 'Unable to play this track. Check your connection, or the media host may be unreachable. ' + (currentSource || 'No source selected'); }
  }
  function updatePlayer() {
    const p = AC.apps.media; if (!p) return;
    const t = AC_MEDIA.songs[idx];
    p.querySelector('[data-now]').textContent = t.name;
    p.querySelector('[data-count]').textContent = `TRACK ${String(idx + 1).padStart(2, '0')} / ${AC_MEDIA.songs.length}`;
    p.querySelectorAll('.track').forEach(r => r.classList.toggle('active', +r.dataset.track === idx));
    p.querySelector('[data-shuffle]')?.classList.toggle('active', shuffle);
    const rep = p.querySelector('[data-repeat]');
    if (rep) { rep.classList.toggle('active', repeat !== 'off'); rep.textContent = repeat === 'one' ? 'REP 1' : 'REP'; }
    syncProgress();
  }
  function loadTrack(i, autoplay) {
    if (!AC_MEDIA.songs.length) return;
    ensureAudio();
    idx = (i + AC_MEDIA.songs.length) % AC_MEDIA.songs.length;
    if (shuffle) rebuildShuffle();
    const t = AC_MEDIA.songs[idx];
    currentSource = resolveMediaUrl(t.url);
    clearAudioError();
    updatePlayer();
    setPlayerState('LOADING');
    clearSlowTimer();
    // On a slow network the browser may just sit silently — tell the
    // visitor we're still trying rather than leaving them guessing.
    slowLoadTimer = setTimeout(() => { if (mediaState()?.textContent === 'LOADING') setPlayerState('STILL LOADING… (slow connection)'); }, 6000);
    audio.pause();
    audio.src = currentSource;
    audio.load();
    if (autoplay) {
      const p = audio.play();
      if (p && p.catch) p.catch(err => { if (err?.name === 'NotAllowedError') setPlayerState('READY — PRESS PLAY'); else audioError(); });
    }
  }

  window.AC_APPS.mediaSetTrack = function (i, play) { loadTrack(i, play); };

  document.addEventListener('keydown', e => {
    if (!AC.apps.media) return;
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;
    if (e.code === 'Space') { e.preventDefault(); AC.apps.media.querySelector('[data-play]')?.click(); }
    else if (e.code === 'ArrowRight' && e.altKey) { e.preventDefault(); AC.apps.media.querySelector('[data-next]')?.click(); }
    else if (e.code === 'ArrowLeft' && e.altKey) { e.preventDefault(); AC.apps.media.querySelector('[data-prev]')?.click(); }
  });

  window.AC_APPS.media = function media() {
    if (AC.apps.media) { AC.apps.media.style.zIndex = ++AC.z; AC.apps.media.classList.remove('minimized'); AC.apps.media.style.display = 'flex'; return; }
    ensureAudio();
    const body = `<div class="wmp9"><div class="wmp9-menu"><button>File</button><button>View</button><button>Play</button><button>Tools</button><button>Help</button><span class="wmp9-menu-spacer"></span><small>ANARCHY CORP // BLACKBOX AUDIO</small></div><div class="wmp9-top"><div class="wmp9-brand"><div class="wmp9-brand-icon">▶</div><div><span>Windows</span><b>Media Player</b><small>BLACKBOX EDITION</small></div></div><div class="wmp9-now"><small>NOW PLAYING</small><strong data-now>SELECT A TRACK</strong><em>ANARCHY CORP // BLACKBOX AUDIO</em><div class="wmp9-status"><i></i><span data-play-state>READY</span></div><div class="wmp9-host">REMOTE MP3 PLAYBACK</div></div><div class="wmp9-viz" data-visualizer aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div></div><div class="wmp9-main"><aside class="wmp9-sidebar"><b>MEDIA LIBRARY</b><button class="active">Now Playing</button><button>Library</button><button>Music</button><button>Playlist</button><hr><span class="wmp9-side-title">PLAYLIST</span><small>ANARCHY CORP<br>BLACKBOX ARCHIVE<br>${AC_MEDIA.songs.length} TRACKS</small><div class="wmp9-tip">Only the track list scrolls. Playback controls stay fixed.</div></aside><section class="wmp9-content"><div class="wmp9-list-head"><span>Title</span><span>Type</span></div><section class="wmp9-list">${AC_MEDIA.songs.map((t, i) => `<button class="track" data-track="${i}"><span class="track-name"><span class="track-no">${String(i + 1).padStart(2, '0')}</span>${esc(t.name)}</span><span>MP3</span></button>`).join('')}</section></section></div><div class="wmp9-seek"><span data-cur>00:00</span><input data-seek type="range" min="0" max="100" value="0" step="0.1" aria-label="Seek"><span data-dur>--:--</span></div><div class="wmp9-controls"><button data-prev title="Previous">|◀</button><button class="wmp9-play" data-play title="Play / Pause">▶</button><button data-stop title="Stop">■</button><button data-next title="Next">▶|</button><button data-mute title="Mute">🔊</button><button data-shuffle title="Shuffle">SHUF</button><button data-repeat title="Repeat">REP</button><span class="wmp9-spacer"></span><label>VOL <input data-vol type="range" min="0" max="1" step="0.01" value="0.75"></label><span data-count>TRACK 01 / ${AC_MEDIA.songs.length}</span></div><div class="wmp9-error" data-error hidden></div></div>`;
    const w = AC.makeWin('media', 'Windows Media Player', body, { menu: false });
    w.classList.add('media-window');
    w.querySelectorAll('[data-track]').forEach(b => b.onclick = () => loadTrack(+b.dataset.track, true));
    w.querySelector('[data-play]').onclick = () => {
      if (!currentSource || audio.src !== currentSource) { loadTrack(idx, true); return; }
      if (audio.paused) { const p = audio.play(); if (p && p.catch) p.catch(err => { if (err?.name === 'NotAllowedError') setPlayerState('READY — PRESS PLAY'); else audioError(); }); }
      else audio.pause();
    };
    w.querySelector('[data-prev]').onclick = () => loadTrack(nextIndex(-1), true);
    w.querySelector('[data-next]').onclick = () => loadTrack(nextIndex(1), true);
    w.querySelector('[data-stop]').onclick = () => { audio.pause(); audio.currentTime = 0; syncProgress(); setPlayerState('STOPPED'); };
    w.querySelector('[data-mute]').onclick = () => { audio.muted = !audio.muted; localStorage.setItem('ac.muted', audio.muted ? '1' : '0'); w.querySelector('[data-mute]').textContent = audio.muted ? 'MUTE' : 'SOUND'; };
    w.querySelector('[data-shuffle]').onclick = () => { shuffle = !shuffle; localStorage.setItem('ac.shuffle', shuffle ? '1' : '0'); if (shuffle) rebuildShuffle(); updatePlayer(); };
    w.querySelector('[data-repeat]').onclick = () => { repeat = repeat === 'off' ? 'all' : repeat === 'all' ? 'one' : 'off'; localStorage.setItem('ac.repeat', repeat); updatePlayer(); };
    w.querySelector('[data-seek]').oninput = e => { if (Number.isFinite(audio.duration) && audio.duration > 0) audio.currentTime = (+e.target.value / 100) * audio.duration; };
    w.querySelector('[data-vol]').oninput = e => { audio.volume = +e.target.value; audio.muted = false; localStorage.setItem('ac.volume', String(audio.volume)); localStorage.setItem('ac.muted', '0'); w.querySelector('[data-mute]').textContent = 'SOUND'; };
    w.querySelector('[data-vol]').value = String(audio.volume);
    w.querySelector('[data-mute]').textContent = audio.muted ? 'MUTE' : 'SOUND';
    updatePlayer();
    if (!currentSource) loadTrack(0, false);
  };
})();
