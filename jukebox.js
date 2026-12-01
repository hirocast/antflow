// File: jukebox.js
'use strict';

/* ================= BGMを聞くだけのモード（サウンドルーム） ================= */
(() => {
  const st = document.createElement('style');
  st.textContent =
    '.jb-home-btn{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;margin-top:8px;padding:10px 14px;border-radius:16px;border:2px solid #e7d4b3;background:linear-gradient(180deg,#fffdf8,#fff4df);color:#6c4b2f;font:900 14px/1.2 inherit;cursor:pointer;box-shadow:0 3px 0 #e1c48e;transition:transform .12s ease}' +
    '.jb-home-btn:active{transform:translateY(2px);box-shadow:0 1px 0 #e1c48e}' +
    '#ov-jukebox .card{max-width:460px;padding:18px 14px 14px}' +
    '.jb-now{position:relative;border-radius:18px;padding:14px 14px 12px;margin:6px 0 10px;background:linear-gradient(145deg,#fff6e6,#ffeaf2);border:2px solid #f4c6d7;box-shadow:0 4px 14px rgba(180,90,130,.12);text-align:center}' +
    '.jb-badge{display:inline-flex;align-items:center;gap:6px;padding:3px 10px;border-radius:999px;background:#fff;border:1.5px solid #f3b5cb;color:#c74b7a;font:900 11px/1.2 inherit;margin-bottom:6px}' +
    '.jb-title{font:900 18px/1.3 inherit;color:#4f3348;margin:2px 0 4px}' +
    '.jb-meta{font:800 12px/1.3 inherit;color:#8e6b7e;margin-bottom:8px}' +
    '.jb-eq{display:flex;align-items:flex-end;justify-content:center;gap:4px;height:26px;margin:4px auto 8px}' +
    '.jb-eq i{display:block;width:6px;height:6px;border-radius:3px;background:linear-gradient(180deg,#ff6f9f,#ffb347);transition:height .12s ease}' +
    '.jb-lyric{min-height:22px;padding:5px 10px;border-radius:10px;background:rgba(255,255,255,.78);color:#5c3d52;font:800 12.5px/1.4 inherit;margin-bottom:10px}' +
    '.jb-ctrl{display:flex;align-items:center;justify-content:center;gap:8px;flex-wrap:wrap}' +
    '.jb-btn{border:none;border-radius:14px;padding:9px 14px;font:900 13.5px/1 inherit;cursor:pointer;background:#fff;color:#5b3d52;box-shadow:0 3px 0 #dec3cf;transition:transform .1s ease}' +
    '.jb-btn:active{transform:translateY(2px);box-shadow:0 1px 0 #dec3cf}' +
    '.jb-btn.main{background:linear-gradient(180deg,#ff7aa6,#ff588f);color:#fff;box-shadow:0 3px 0 #cc3c6c;padding:10px 20px;font-size:14.5px}' +
    '.jb-btn.main:active{box-shadow:0 1px 0 #cc3c6c}' +
    '.jb-mode{margin-top:8px;display:flex;align-items:center;justify-content:center;gap:6px;flex-wrap:wrap}' +
    '.jb-chip{border:1.5px solid #e6c8d5;border-radius:999px;padding:5px 11px;background:#fff;color:#7a586d;font:800 11.5px/1.2 inherit;cursor:pointer}' +
    '.jb-chip.on{background:#ffebf2;border-color:#ff7aa6;color:#c9396d}' +
    '.jb-vol{display:flex;align-items:center;gap:8px;margin:8px 0 10px;padding:7px 12px;border-radius:12px;background:#fff9f0;border:1.5px solid #eedbc0;font:800 12px/1 inherit;color:#6c4b2f}' +
    '.jb-vol input{flex:1;accent-color:#ff6f9f}' +
    '.jb-list{display:flex;flex-direction:column;gap:6px;max-height:36vh;overflow-y:auto;padding:2px 2px 6px;-webkit-overflow-scrolling:touch}' +
    '.jb-item{display:flex;align-items:center;gap:10px;width:100%;text-align:left;padding:9px 11px;border-radius:14px;border:1.5px solid #eddcc4;background:#fffdf9;color:#4f3828;cursor:pointer;font-family:inherit;transition:background .12s ease,border-color .12s ease}' +
    '.jb-item.on{background:linear-gradient(135deg,#fff0f6,#fff8ea);border-color:#ff7aa6;box-shadow:0 2px 8px rgba(255,111,159,.16)}' +
    '.jb-num{width:24px;height:24px;border-radius:8px;background:#f4e6d2;color:#7b5b3c;display:flex;align-items:center;justify-content:center;font:900 11px/1 inherit;flex-shrink:0}' +
    '.jb-item.on .jb-num{background:#ff6f9f;color:#fff}' +
    '.jb-info{flex:1;min-width:0}' +
    '.jb-info b{display:block;font:900 13.5px/1.25 inherit;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
    '.jb-info small{display:block;font:700 11px/1.2 inherit;color:#937760;margin-top:2px}' +
    '.jb-play-ic{font:900 13px/1 inherit;color:#c9396d;flex-shrink:0}';
  document.head.appendChild(st);

  const ov = document.createElement('div');
  ov.className = 'ov';
  ov.id = 'ov-jukebox';
  ov.innerHTML =
    '<div class="card">' +
    '<h2>🎵 BGMをきく</h2>' +
    '<div class="jb-now">' +
    '<div class="jb-badge" id="jbStateBadge">🎵 さいせいちゅう</div>' +
    '<div class="jb-title" id="jbNowTitle">ありんこサンバ</div>' +
    '<div class="jb-meta" id="jbNowMeta">BPM 108</div>' +
    '<div class="jb-eq" id="jbEq"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>' +
    '<div class="jb-lyric" id="jbLyric">♪ 〜</div>' +
    '<div class="jb-ctrl">' +
    '<button type="button" class="jb-btn" id="jbPrev" aria-label="まえの曲">⏮ まえ</button>' +
    '<button type="button" class="jb-btn main" id="jbToggle">⏸ ていし</button>' +
    '<button type="button" class="jb-btn" id="jbNext" aria-label="つぎの曲">⏭ つぎ</button>' +
    '</div>' +
    '<div class="jb-mode">' +
    '<button type="button" class="jb-chip on" data-jbmode="all">🔁 全曲じゅんばん</button>' +
    '<button type="button" class="jb-chip" data-jbmode="one">🔂 1曲リピート</button>' +
    '<button type="button" class="jb-chip" data-jbmode="shuffle">🔀 シャッフル</button>' +
    '</div>' +
    '</div>' +
    '<div class="jb-vol"><span>🔊 BGMおんりょう</span><input type="range" id="jbVol" min="0" max="100" step="5"><b id="jbVolVal">70</b></div>' +
    '<div class="jb-list" id="jbList"></div>' +
    '<button type="button" class="big" id="bJukeboxClose">とじる</button>' +
    '</div>';
  document.body.appendChild(ov);

  const getTrackKeys = () => Object.keys(Sound.BGM_TITLES || {}).filter(k => k !== 'kakkou');

  let curKey = 'samba';
  let playing = false;
  let loopMode = 'all'; // 'all' | 'one' | 'shuffle'
  let returnTo = 'title';
  let uiTimer = null;

  function updateControls() {
    const keys = getTrackKeys();
    const idx = Math.max(0, keys.indexOf(curKey));
    const title = (Sound.BGM_TITLES && Sound.BGM_TITLES[curKey]) || curKey;
    const info = typeof Sound.songInfo === 'function' ? Sound.songInfo(curKey) : { bpm: 108, hasLyrics: false };
    $('#jbNowTitle').textContent = title;
    $('#jbNowMeta').textContent = 'BPM ' + info.bpm + ' · ' + (idx + 1) + ' / ' + keys.length + '曲目';
    $('#jbStateBadge').textContent = playing ? '🎵 さいせいちゅう' : '⏸ ていしちゅう';
    $('#jbToggle').textContent = playing ? '⏸ ていし' : '▶ さいせい';
    document.querySelectorAll('#ov-jukebox .jb-chip').forEach(ch => {
      ch.classList.toggle('on', ch.dataset.jbmode === loopMode);
    });
    const vol = Number.isFinite(Number(save.settings.bgmVol)) ? Number(save.settings.bgmVol) : 70;
    $('#jbVol').value = String(vol);
    $('#jbVolVal').textContent = String(vol);
    document.querySelectorAll('#jbList .jb-item').forEach(el => {
      const on = el.dataset.key === curKey;
      el.classList.toggle('on', on);
      const ic = el.querySelector('.jb-play-ic');
      if (ic) ic.textContent = on ? (playing ? '🔊' : '⏸') : '▶';
    });
  }

  function renderList() {
    const list = $('#jbList');
    const keys = getTrackKeys();
    list.innerHTML = '';
    keys.forEach((k, i) => {
      const info = typeof Sound.songInfo === 'function' ? Sound.songInfo(k) : { bpm: 108, hasLyrics: false };
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'jb-item' + (k === curKey ? ' on' : '');
      btn.dataset.key = k;
      btn.innerHTML =
        '<span class="jb-num">' + (i + 1) + '</span>' +
        '<span class="jb-info"><b></b><small></small></span>' +
        '<span class="jb-play-ic">' + (k === curKey ? (playing ? '🔊' : '⏸') : '▶') + '</span>';
      btn.querySelector('b').textContent = (Sound.BGM_TITLES && Sound.BGM_TITLES[k]) || k;
      btn.querySelector('small').textContent = 'BPM ' + info.bpm + (info.hasLyrics ? ' · 🎤 うたあり' : '');
      btn.addEventListener('click', () => {
        Sound.tap();
        playTrack(k);
      });
      list.appendChild(btn);
    });
  }

  function playTrack(key) {
    const keys = getTrackKeys();
    if (!keys.length) return;
    curKey = keys.includes(key) ? key : keys[0];
    playing = true;
    if (typeof Sound.playJukebox === 'function') Sound.playJukebox(curKey);
    updateControls();
    const activeEl = $('#jbList .jb-item.on');
    if (activeEl && activeEl.scrollIntoView) {
      activeEl.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
  }

  function stopTrack() {
    playing = false;
    Sound.stopBgm();
    updateControls();
  }

  function stepTrack(dir) {
    const keys = getTrackKeys();
    if (!keys.length) return;
    if (loopMode === 'shuffle' && keys.length > 1) {
      let next = curKey;
      for (let i = 0; i < 6 && next === curKey; i++) next = keys[Math.floor(Math.random() * keys.length)];
      playTrack(next);
      return;
    }
    const idx = Math.max(0, keys.indexOf(curKey));
    const nextIdx = (idx + dir + keys.length) % keys.length;
    playTrack(keys[nextIdx]);
  }

  function tickUi() {
    if (G.overlay !== 'jukebox') {
      stopTicker();
      return;
    }
    const bars = document.querySelectorAll('#jbEq i');
    const lyrEl = $('#jbLyric');
    if (!playing || !Sound.bgmTimer) {
      bars.forEach(b => { b.style.height = '5px'; });
      if (lyrEl) lyrEl.textContent = '⏸ いちじていし中（▶ でさいせい）';
      return;
    }
    const now = Sound.ctx ? Sound.ctx.currentTime : performance.now() / 1000;
    const lyr = typeof Sound.nowLyric === 'function' ? Sound.nowLyric() : null;
    if (lyrEl) {
      lyrEl.textContent = lyr ? lyr.text : '♪ ' + ((Sound.BGM_TITLES && Sound.BGM_TITLES[curKey]) || curKey) + ' ♪';
    }
    const pulse = lyr ? lyr.pulse : 0.35;
    bars.forEach((b, i) => {
      const h = 6 + Math.round((0.45 + 0.55 * Math.abs(Math.sin(now * (5.5 + i * 0.7) + i))) * (12 + pulse * 8));
      b.style.height = h + 'px';
    });
    if (loopMode !== 'one') {
      const info = typeof Sound.songInfo === 'function' ? Sound.songInfo(curKey) : null;
      if (info && info.loopSteps > 0 && Sound.step >= info.loopSteps) {
        stepTrack(1);
      }
    }
  }

  function startTicker() {
    stopTicker();
    uiTimer = setInterval(tickUi, 90);
  }
  function stopTicker() {
    if (uiTimer) { clearInterval(uiTimer); uiTimer = null; }
  }

  function openJukebox(from) {
    returnTo = from || 'title';
    const keys = getTrackKeys();
    const active = Sound.activeKey ? Sound.activeKey() : 'samba';
    if (!keys.includes(curKey)) curKey = keys.includes(active) ? active : 'samba';
    renderList();
    showOv('jukebox');
    playTrack(curKey);
    startTicker();
  }

  function closeJukebox() {
    Sound.tap();
    stopTicker();
    if (typeof Sound.stopJukebox === 'function') Sound.stopJukebox();
    if (returnTo === 'settings') {
      showOv('settings');
      if (!G.level && typeof Sound.setScene === 'function') Sound.setScene('home');
      else if (G.level && typeof Sound.setScene === 'function') Sound.setScene(null);
    } else {
      showOv('title');
    }
  }

  $('#jbPrev').addEventListener('click', () => { Sound.tap(); stepTrack(-1); });
  $('#jbNext').addEventListener('click', () => { Sound.tap(); stepTrack(1); });
  $('#jbToggle').addEventListener('click', () => {
    Sound.tap();
    if (playing) stopTrack();
    else playTrack(curKey);
  });
  ov.querySelectorAll('.jb-chip').forEach(ch => {
    ch.addEventListener('click', () => {
      Sound.tap();
      loopMode = ch.dataset.jbmode || 'all';
      updateControls();
    });
  });
  $('#jbVol').addEventListener('input', e => {
    const v = clamp(Number(e.target.value) || 0, 0, 100);
    save.settings.bgmVol = v;
    $('#jbVolVal').textContent = String(v);
    if (typeof persist === 'function') persist();
    Sound.applyVol(true);
    const setInp = $('#ov-settings input[data-v="bgmVol"]');
    if (setInp) { setInp.value = String(v); const lbl = $('#vBgm'); if (lbl) lbl.textContent = String(v); }
  });
  $('#bJukeboxClose').addEventListener('click', closeJukebox);

  // ホーム画面と設定画面に「🎵 BGMをきく」ボタンを追加
  const helpBtn = $('#bTitleHelp');
  const titleAnchor = (helpBtn && helpBtn.parentNode && helpBtn.parentNode.classList.contains('cfrow')) ? helpBtn.parentNode : helpBtn;
  if (titleAnchor && !$('#bTitleJukebox')) {
    const jbHome = document.createElement('button');
    jbHome.type = 'button';
    jbHome.className = 'jb-home-btn';
    jbHome.id = 'bTitleJukebox';
    jbHome.textContent = '🎵 BGMをきく';
    jbHome.addEventListener('click', () => { Sound.tap(); openJukebox('title'); });
    titleAnchor.insertAdjacentElement('afterend', jbHome);
  }

  const setHelp = $('#bSetHelp');
  if (setHelp && !$('#bSetJukebox')) {
    const jbSet = document.createElement('button');
    jbSet.type = 'button';
    jbSet.className = 'big sec';
    jbSet.id = 'bSetJukebox';
    jbSet.textContent = '🎵 BGMをきく';
    jbSet.addEventListener('click', () => { Sound.tap(); openJukebox('settings'); });
    setHelp.insertAdjacentElement('afterend', jbSet);
  }

  window.AF_openJukebox = openJukebox;
})();

AF_LOADED.push('jukebox.js');
