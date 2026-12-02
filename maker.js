// File: maker.js
'use strict';

/* ================= オリジナルステージ作成＆URLシェア＆投稿 ================= */
(function () {
  const MY_KEY = 'antflow-my-stages-v1';
  const DRAFT_KEY = 'antflow-maker-draft-v1';
  const POST_CD_KEY = 'antflow-post-cd-v1';
  const REPORT_KEY = 'antflow-reported-v1';
  const NICK_KEY = 'antflow-nick-v1';
  const POST_API_URL = 'https://antflow.hiroshi-artcast.workers.dev/post';
  function getPostApiUrl() { return (window.AF_POST_API || POST_API_URL || '').trim(); }
  function getWorkerBase() { return getPostApiUrl().replace(/\/post\/?$/, '').replace(/\/$/, ''); }
  const STAGE_LIKES_KEY = 'antflow-stage-likes-v1';
  const STAGE_VOTES_KEY = 'antflow-stage-votes-v1';
  const stageStatsCache = Object.create(null);
  let galSortMode = 'new';
  function loadStageLikes() {
    try { return new Set(JSON.parse(localStorage.getItem(STAGE_LIKES_KEY) || '[]')); } catch (e) { return new Set(); }
  }
  function saveStageLikes(s) {
    try { localStorage.setItem(STAGE_LIKES_KEY, JSON.stringify([...s].slice(-200))); } catch (e) {}
  }
  function loadStageVotes() {
    try { const o = JSON.parse(localStorage.getItem(STAGE_VOTES_KEY) || '{}'); return o && typeof o === 'object' ? o : {}; } catch (e) { return {}; }
  }
  function saveStageVotes(o) {
    try { localStorage.setItem(STAGE_VOTES_KEY, JSON.stringify(o)); } catch (e) {}
  }
  async function fetchStageStats() {
    const base = getWorkerBase();
    if (!base) return stageStatsCache;
    try {
      const res = await fetch(base + '/stage-stats');
      if (res.ok) {
        const d = await res.json();
        if (d && d.ok && d.stats) Object.assign(stageStatsCache, d.stats);
      }
    } catch (e) {}
    return stageStatsCache;
  }
  async function reportStageStat(hash, event, sec, label) {
    const base = getWorkerBase();
    if (!base || !hash || !/^[A-Za-z0-9_-]{6,32}$/.test(hash)) return null;
    try {
      const payload = { hash, event, sec, clientId: getClientUid() };
      if (label && typeof label === 'string') payload.label = label.slice(0, 64);
      const res = await fetch(base + '/stage-stat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (!res.ok) return null;
      const d = await res.json();
      if (d && d.ok && d.stat) {
        stageStatsCache[hash] = d.stat;
        return d.stat;
      }
    } catch (e) {}
    return null;
  }
  window.AF_reportStageStat = reportStageStat;
  window.AF_getStageVote = hash => ({ like: loadStageLikes().has(hash), vote: loadStageVotes()[hash] || '' });
  window.AF_toggleStageLike = async (hash, label) => {
    const s = loadStageLikes(), on = !s.has(hash);
    if (on) s.add(hash); else s.delete(hash);
    saveStageLikes(s);
    const cur = stageStatsCache[hash] || { u: 0, p: 0, c: 0, ts: 0, bt: 0, lk: 0, up: 0, dn: 0 };
    cur.lk = Math.max(0, (Number(cur.lk) || 0) + (on ? 1 : -1));
    stageStatsCache[hash] = cur;
    await reportStageStat(hash, on ? 'like' : 'unlike', undefined, label);
    return { on, stat: stageStatsCache[hash] };
  };
  window.AF_sendStageVote = async (hash, v, label) => {
    if (v !== 'up' && v !== 'down') return null;
    const vs = loadStageVotes();
    if (vs[hash]) return { already: true, vote: vs[hash] };
    vs[hash] = v;
    saveStageVotes(vs);
    const cur = stageStatsCache[hash] || { u: 0, p: 0, c: 0, ts: 0, bt: 0, lk: 0, up: 0, dn: 0 };
    cur[v] = (Number(cur[v]) || 0) + 1;
    stageStatsCache[hash] = cur;
    await reportStageStat(hash, v, undefined, label);
    return { already: false, vote: v, stat: stageStatsCache[hash] };
  };
  const POST_COOLDOWN_MS = 60 * 1000; // 連続投稿制限（60秒）
  const REPO_URL = 'https://github.com/hirocast/antflow';
  const ISSUES_API = 'https://api.github.com/repos/hirocast/antflow/issues?labels=stage-post&state=open&per_page=100';
  const NOTICE_ISSUES_API = 'https://api.github.com/repos/hirocast/antflow/issues?labels=notice&state=open&per_page=20';
  const CLAIMED_KEY = 'antflow-contest-claimed-v1';
  const INBOX_KEY = 'antflow-inbox-v1';
  const CONTEST_MUTE_KEY = 'antflow-contest-remind-mute-v1';
  const CONTEST = {
    id: 'c1',
    round: 1,
    name: '第1回 みんなに投稿ステージコンテスト',
    enabled: true,
    startAt: '2026-11-19T00:00:00+09:00',
    endAt: '2026-11-29T23:59:59+09:00',
    judged: true,
    title: '🏆 第1回 みんなに投稿ステージコンテスト開催中！',
    period: '11/29（日）まで · テーマ自由！',
    note: '参加賞：🪙5,000 ／ 特別賞：🪙30,000 ／ 最優秀賞：🪙60,000',
    awards: {
      'award-gold': {
        key: 'gold', badge: '🏆 最優秀賞', rank: 1, coins: 60000, tickets: 0, hintT: 0, scanT: 0,
        praise: 'とびきりステキな作品をありがとう！色づかいもアイデアもピカイチで、女王さまもありんこ隊も大感動です✨ 次の作品も楽しみにしているよ！'
      },
      'award-silver': {
        key: 'silver', badge: '🥈 特別賞', rank: 2, coins: 30000, tickets: 0, hintT: 0, scanT: 0,
        praise: 'キラリと光るステキな作品でした！遊んだみんながニコニコ笑顔になる工夫がいっぱいだね✨ これからも楽しい作品を作ってね！'
      },
      'award-join': {
        key: 'join', badge: '🎁 参加賞', rank: 3, coins: 5000, tickets: 0, hintT: 0, scanT: 0,
        praise: 'コンテストへの応募ありがとう！あなたが心をこめて作ったステージ、ありんこ隊みんなで楽しく運んだよ✨'
      }
    }
  };
  let contestResultPublished = false;
  let contestIssuesLoaded = false;
  let contestEntriesCache = [];
  function contestStartMs() { return CONTEST.startAt ? (Date.parse(CONTEST.startAt) || 0) : 0; }
  function contestEndMs() { return CONTEST.endAt ? (Date.parse(CONTEST.endAt) || 0) : 0; }
  function isContestOpen(now) {
    if (!CONTEST.enabled || CONTEST.judged || contestResultPublished) return false;
    const t = typeof now === 'number' ? now : Date.now();
    const s = contestStartMs(), e = contestEndMs();
    if (s && t < s) return false;
    if (e && t > e) return false;
    return true;
  }
  function isContestPendingJudge(now) {
    if (!CONTEST.enabled || CONTEST.judged || contestResultPublished) return false;
    const t = typeof now === 'number' ? now : Date.now();
    const e = contestEndMs();
    return e > 0 && t > e;
  }
  function contestRemainingHours(now) {
    const e = contestEndMs();
    if (!e) return Infinity;
    const t = typeof now === 'number' ? now : Date.now();
    return Math.ceil((e - t) / 3600000);
  }
  function contestTodayKey() {
    const d = new Date();
    const p = n => String(n).padStart(2, '0');
    return CONTEST.id + ':' + d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
  }
  function isContestRemindMutedToday() {
    try { return localStorage.getItem(CONTEST_MUTE_KEY) === contestTodayKey(); } catch (e) { return false; }
  }
  function muteContestRemindToday() {
    try { localStorage.setItem(CONTEST_MUTE_KEY, contestTodayKey()); } catch (e) {}
  }
  const OFFICIAL_NEWS = [
    {
      id: 'news_c1_open',
      contestId: 'c1',
      kind: 'news',
      badge: '📢 おしらせ',
      title: '🏆 第1回 みんなに投稿ステージコンテスト開催中！',
      body: '11/29（日）まで第1回みんなに投稿ステージコンテストを開催しています！\nテーマは自由！応募してくれた全員に参加賞（🪙5,000）、優秀作品には豪華報酬をプレゼント！\n\n【参加方法】\n①「🎨 つくる」でステージをかいて名前をつける\n② 下の「📮 投稿・🏆応募」ボタンを押す\n③「🏆 コンテスト応募」ONのまま投稿で完了！',
      at: Date.UTC(2026, 10, 19)
    }
  ];
  function loadClaimedAwards() {
    try { return JSON.parse(localStorage.getItem(CLAIMED_KEY) || '{}'); } catch (e) { return {}; }
  }
  function saveClaimedAward(k) {
    const o = loadClaimedAwards();
    o[String(k)] = Date.now();
    try { localStorage.setItem(CLAIMED_KEY, JSON.stringify(o)); } catch (e) {}
  }
  function loadInbox() {
    try {
      const arr = JSON.parse(localStorage.getItem(INBOX_KEY) || '[]');
      return Array.isArray(arr) ? arr : [];
    } catch (e) { return []; }
  }
  function saveInbox(arr) {
    try { localStorage.setItem(INBOX_KEY, JSON.stringify(arr.slice(0, 50))); } catch (e) {}
  }
  function pushInboxItem(item) {
    const arr = loadInbox();
    if (arr.some(x => x.id === item.id)) return false;
    arr.unshift({ read: false, at: Date.now(), ...item });
    saveInbox(arr);
    updateInboxBadge();
    return true;
  }
  window.AF_pushInboxItem = pushInboxItem;
  function seedOfficialNews() {
    for (const n of OFFICIAL_NEWS) {
      if (n.contestId && n.contestId === CONTEST.id && !isContestOpen()) continue;
      pushInboxItem(n);
    }
  }
  function updateInboxBadge() {
    const dot = $('#inboxDot');
    if (!dot) return;
    const unread = loadInbox().filter(x => !x.read).length;
    dot.classList.toggle('on', unread > 0);
  }

  const NG_WORDS = [
    '死ね', 'しね', '殺す', 'ころす', 'バカ', 'ばか', 'アホ', 'あほ', 'クズ', 'くず',
    'キモ', 'きも', 'うざ', 'ウザ', 'ちん', 'まん', 'せっくす', 'セックス', 'エロ', 'えろ',
    'アダルト', '暴力', '薬物', '大麻', 'fuck', 'shit', 'bitch', 'porn', 'sex', 'nude'
  ];
  function validateStageName(name) {
    const s = String(name || '').normalize('NFKC');
    if (/https?:\/\/|www\.|[a-z0-9-]+\.[a-z]{2,12}(?=[/?#:\s\u3000)）\]」】]|$)|[@＠]/i.test(s)) return 'ステージ名にURLや@は使えません';
    const norm = s.toLowerCase().replace(/[\s\u3000\u200B-\u200D\uFEFF]/g, '');
    for (let i = 0; i < NG_WORDS.length; i++) {
      if (norm.indexOf(NG_WORDS[i]) >= 0) return 'ステージ名に使えない言葉が入っています';
    }
    return '';
  }
  function hasNgCustomTalk(talk) {
    if (!talk || typeof talk !== 'object') return false;
    for (const k of ['hi', 'p', 'c', 'j', 'q']) {
      if (Array.isArray(talk[k]) && talk[k].some(s => validateStageName(s))) return true;
    }
    return false;
  }
  function checkPostLimit(token) {
    try {
      const d = JSON.parse(localStorage.getItem(POST_CD_KEY) || '{}');
      const left = Math.ceil(((d.at || 0) + POST_COOLDOWN_MS - Date.now()) / 1000);
      if (left > 0) return '連続投稿制限：あと ' + left + ' 秒まってね';
      if (d.token && d.token === token) return '同じステージは連続で投稿できません';
    } catch (e) {}
    return '';
  }
  function recordPost(token) {
    try { localStorage.setItem(POST_CD_KEY, JSON.stringify({ at: Date.now(), token })); } catch (e) {}
  }
  function loadReported() {
    try { return new Set(JSON.parse(localStorage.getItem(REPORT_KEY) || '[]')); } catch (e) { return new Set(); }
  }
  function addReported(key) {
    const set = loadReported();
    set.add(String(key));
    try { localStorage.setItem(REPORT_KEY, JSON.stringify([...set].slice(-100))); } catch (e) {}
  }

  let mkW = 16, mkH = 16;
  let mkGrid = new Int8Array(mkW * mkH).fill(-1);
  const mkHistory = [], mkRedo = [];
  let mkCol = -2, mkMirror = false, mkMirrorV = false, mkPanMode = false, mkSelMode = false, mkDrawing = false, mkBuilt = false;
  let mkTool = 'pen', mkBrush = 1, mkLastCell = null, mkShapeFill = false, mkShapeDrag = null;
  function shapeCells(drag) {
    if (!drag) return [];
    const { tool, sx, sy, ex, ey, fill } = drag;
    let ax = ex, ay = ey;
    if (tool === 'square' || tool === 'circle') {
      const dx = ex - sx, dy = ey - sy;
      const side = Math.max(Math.abs(dx), Math.abs(dy));
      ax = sx + (dx >= 0 ? side : -side);
      ay = sy + (dy >= 0 ? side : -side);
    }
    const x0 = Math.min(sx, ax), x1 = Math.max(sx, ax);
    const y0 = Math.min(sy, ay), y1 = Math.max(sy, ay);
    const pts = [];
    if (tool === 'rect' || tool === 'square') {
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          if (fill || x === x0 || x === x1 || y === y0 || y === y1) pts.push(x, y);
        }
      }
    } else {
      const w = x1 - x0 + 1, h = y1 - y0 + 1;
      if (w <= 2 || h <= 2) {
        for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) pts.push(x, y);
      } else {
        const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
        const rx = w / 2, ry = h / 2;
        const inEll = (px, py) => ((px - cx) / rx) ** 2 + ((py - cy) / ry) ** 2 <= 1.0001;
        for (let y = y0; y <= y1; y++) {
          for (let x = x0; x <= x1; x++) {
            if (!inEll(x, y)) continue;
            if (fill || !inEll(x - 1, y) || !inEll(x + 1, y) || !inEll(x, y - 1) || !inEll(x, y + 1)) {
              pts.push(x, y);
            }
          }
        }
      }
    }
    return pts;
  }
  let mkBgmToken = '', mkAllowRemix = false, mkBaseAuthor = '', mkDiff = 2, mkGenIdx = 0;
  const STAGE_DIFFS = {
    1: { label: 'かんたん', short: '🌱 かんたん', stars: 1 },
    2: { label: 'ふつう', short: '⭐ ふつう', stars: 2 },
    3: { label: 'むずかしい', short: '🔥 むずかしい', stars: 4 },
    4: { label: 'げきむず', short: '💀 げきむず', stars: 5 }
  };
  function clampDiff(d) { const n = Number(d) | 0; return (n >= 1 && n <= 4) ? n : 2; }
  const UID_KEY = 'antflow-anon-name-v1';
  const ANON_ADJ = ['Sweet','Star','Sunny','Happy','Fluffy','Cozy','Mint','Choco','Berry','Peach','Lemon','Apple','Melon','Honey','Milk','Sugar','Moon','Sky','Cloud','Rain','Snow','Sakura','Mochi','Magic','Lucky','Cute','Tiny','Bouncy','Dreamy','Spark','Ruby','Pearl'];
  const ANON_NOUN = ['Ant','Cat','Bear','Fox','Bunny','Panda','Koala','Frog','Duck','Owl','Seal','Puppy','Kitty','Candy','Donut','Cake','Cookie','Tart','Waffle','Puff','Macaron','Mochi','Berry','Melon','Cloud','Star','Heart','Ribbon','Bell','Leaf','Drop','Pony'];
  function getClientUid() {
    try {
      let u = localStorage.getItem(UID_KEY);
      if (u && /^[A-Za-z]{4,13}#\d{2}$/.test(u)) return u;
      u = ANON_ADJ[Math.floor(Math.random() * ANON_ADJ.length)] + ANON_NOUN[Math.floor(Math.random() * ANON_NOUN.length)] + '#' + Math.floor(10 + Math.random() * 90);
      localStorage.setItem(UID_KEY, u);
      return u;
    } catch (e) { return 'BerryAnt#42'; }
  }
  function stageContentHash(grid, w, h) {
    let h1 = 2166136261 >>> 0;
    const mix = v => { h1 ^= (v & 255); h1 = Math.imul(h1, 16777619) >>> 0; };
    mix(w); mix(h);
    for (let i = 0; i < grid.length; i++) mix(grid[i] + 2);
    return ('00000000' + h1.toString(16)).slice(-8);
  }
  function makeStageArrangeName(name) {
    const base = String(name || 'オリジナル').trim() || 'オリジナル';
    if (base.endsWith('アレンジ')) return base.slice(0, 14);
    if (base.length + 4 <= 14) return base + 'アレンジ';
    return (base.slice(0, 12) + '改').slice(0, 14);
  }
  let mkZoom = 1, mkPanX = 0, mkPanY = 0;
  const mkPtrs = new Map();
  let mkPinch = null, mkLastPan = null, mkSel = null, mkSelDrag = null, mkClip = null;
  let mkRefUrl = '', mkRefOn = false, mkRefMove = false, mkRefX = 0, mkRefY = 0, mkRefScale = 1, mkRefAlpha = 0.55, mkRefBlobUrl = '';
  function commitSel() {
    if (!mkSel) return;
    if (mkSel.buf) {
      for (let dy = 0; dy < mkSel.h; dy++) for (let dx = 0; dx < mkSel.w; dx++) {
        const v = mkSel.buf[dy * mkSel.w + dx];
        if (v < 0) continue;
        const tx = mkSel.x + dx, ty = mkSel.y + dy;
        if (tx >= 0 && tx < mkW && ty >= 0 && ty < mkH) mkGrid[ty * mkW + tx] = v;
      }
    }
    mkSel = null;
  }

  function refreshUndoBtn() {
    const b = $('#mkUndo'), r = $('#mkRedo');
    if (b) b.disabled = !mkHistory.length;
    if (r) r.disabled = !mkRedo.length;
  }
  let mkDraftId = 'd_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  let mkDraftRestored = false;
  let draftSaveFn = null;
  function scheduleDraftSave() { if (draftSaveFn) draftSaveFn(false); }
  function flushDraftSave() { if (draftSaveFn) draftSaveFn(true); }
  function pushMkUndo(keepRedo) {
    mkHistory.push({ w: mkW, h: mkH, grid: mkGrid.slice() });
    if (mkHistory.length > 40) mkHistory.shift();
    if (!keepRedo) mkRedo.length = 0;
    refreshUndoBtn();
    scheduleDraftSave();
  }

  /* ---- URL エンコード / デコード（サーバー不要） ---- */
  function toB64Url(bytes) {
    let bin = '';
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  function fromB64Url(str) {
    let s = String(str || '').trim().replace(/-/g, '+').replace(/_/g, '/');
    while (s.length % 4) s += '=';
    const bin = atob(s), out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }
  async function deflateRawBytes(bytes) {
    const cs = new CompressionStream('deflate-raw');
    const w = cs.writable.getWriter();
    w.write(bytes);
    w.close();
    return new Uint8Array(await new Response(cs.readable).arrayBuffer());
  }
  async function inflateRawBytes(bytes, maxBytes = 65536) {
    const ds = new DecompressionStream('deflate-raw');
    const w = ds.writable.getWriter();
    w.write(bytes).catch(() => {});
    w.close().catch(() => {});
    const reader = ds.readable.getReader();
    const chunks = [];
    let total = 0;
    try {
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        total += value.byteLength;
        if (total > maxBytes) {
          await reader.cancel().catch(() => {});
          throw new Error('Decompressed stage payload too large');
        }
        chunks.push(value);
      }
    } finally {
      reader.releaseLock();
    }
    const out = new Uint8Array(total);
    let off = 0;
    for (const c of chunks) { out.set(c, off); off += c.byteLength; }
    return out;
  }
  function parseTalkField(str) {
    return String(str || '').split(/[/／\n]+/).map(s => s.trim().slice(0, 28)).filter(Boolean).slice(0, 5);
  }
  function normalizeCustomTalk(t) {
    if (!t || typeof t !== 'object') return null;
    const out = { hi: [], p: [], c: [], j: [], q: [] };
    let cnt = 0;
    for (const k of ['hi', 'p', 'c', 'j', 'q']) {
      if (Array.isArray(t[k])) {
        out[k] = t[k].map(s => String(s || '').trim().slice(0, 28)).filter(Boolean).slice(0, 5);
        cnt += out[k].length;
      }
    }
    return cnt > 0 ? out : null;
  }
  function compactTalkObj(t) {
    const n = normalizeCustomTalk(t);
    if (!n) return null;
    const o = {};
    for (const k of ['hi', 'p', 'c', 'j', 'q']) if (n[k].length) o[k] = n[k];
    return Object.keys(o).length ? o : null;
  }
  function countTalkLines(t) {
    const n = normalizeCustomTalk(t);
    return n ? n.hi.length + n.p.length + n.c.length + n.j.length + n.q.length : 0;
  }
  function encodeStageMeta(talk, bgmToken, allowRemix, diff, genIdx) {
    const o = {};
    const ct = compactTalkObj(talk);
    if (ct) o.t = ct;
    if (bgmToken && typeof bgmToken === 'string') o.b = bgmToken;
    if (allowRemix) o.r = 1;
    const d = clampDiff(diff);
    if (d !== 2) o.d = d;
    const g = Number(genIdx) | 0;
    if (g > 0) o.g = g;
    return Object.keys(o).length ? o : null;
  }
  function decodeStageMeta(obj) {
    if (!obj || typeof obj !== 'object') return { talk: null, bgmToken: '', allowRemix: false, diff: 2, genIdx: 0 };
    if (obj.hi || obj.p || obj.c || obj.j || obj.q) {
      return { talk: normalizeCustomTalk(obj), bgmToken: '', allowRemix: false, diff: 2, genIdx: 0 };
    }
    const talk = normalizeCustomTalk(obj.t);
    const bgmToken = (typeof obj.b === 'string' && /^[A-Za-z0-9_-]+$/.test(obj.b)) ? obj.b : '';
    const allowRemix = !!obj.r;
    const diff = clampDiff(obj.d);
    const genIdx = Math.max(0, Number(obj.g) | 0);
    return { talk, bgmToken, allowRemix, diff, genIdx };
  }
  function encodeCustomStageV1(name, grid, w, h, talk, bgmToken, allowRemix, diff, genIdx) {
    const W = w || mkW, H = h || mkH;
    const nb = new TextEncoder().encode((name || 'オリジナル').slice(0, 20));
    const meta = encodeStageMeta(talk, bgmToken, allowRemix, diff, genIdx);
    const tb = meta ? new TextEncoder().encode(JSON.stringify(meta)) : new Uint8Array(0);
    const runs = [];
    let i = 0;
    while (i < grid.length) {
      const v = grid[i];
      let cnt = 1;
      while (i + cnt < grid.length && grid[i + cnt] === v && cnt < 255) cnt++;
      runs.push(v + 1, cnt);
      i += cnt;
    }
    if (tb.length > 0 && tb.length <= 65535) {
      const bytes = new Uint8Array(6 + nb.length + tb.length + runs.length);
      bytes[0] = 4; // version 4 (RLE + meta)
      bytes[1] = W;
      bytes[2] = H;
      bytes[3] = nb.length;
      bytes.set(nb, 4);
      bytes[4 + nb.length] = tb.length & 255;
      bytes[5 + nb.length] = (tb.length >> 8) & 255;
      bytes.set(tb, 6 + nb.length);
      bytes.set(runs, 6 + nb.length + tb.length);
      return toB64Url(bytes);
    }
    const bytes = new Uint8Array(4 + nb.length + runs.length);
    bytes[0] = 1; // version
    bytes[1] = W;
    bytes[2] = H;
    bytes[3] = nb.length;
    bytes.set(nb, 4);
    bytes.set(runs, 4 + nb.length);
    return toB64Url(bytes);
  }
  async function encodeCustomStage(name, grid, w, h, talk, bgmToken, allowRemix, diff, genIdx) {
    const v1 = encodeCustomStageV1(name, grid, w, h, talk, bgmToken, allowRemix, diff, genIdx);
    if (typeof CompressionStream !== 'function') return v1;
    try {
      const W = w || mkW, H = h || mkH;
      const nb = new TextEncoder().encode((name || 'オリジナル').slice(0, 20));
      const meta = encodeStageMeta(talk, bgmToken, allowRemix, diff, genIdx);
      const tb = meta ? new TextEncoder().encode(JSON.stringify(meta)) : new Uint8Array(0);
      if (tb.length > 0 && tb.length <= 65535) {
        const raw = new Uint8Array(5 + nb.length + tb.length + grid.length);
        raw[0] = W;
        raw[1] = H;
        raw[2] = nb.length;
        raw.set(nb, 3);
        raw[3 + nb.length] = tb.length & 255;
        raw[4 + nb.length] = (tb.length >> 8) & 255;
        raw.set(tb, 5 + nb.length);
        const off = 5 + nb.length + tb.length;
        for (let i = 0; i < grid.length; i++) raw[off + i] = grid[i] + 1;
        const comp = await deflateRawBytes(raw);
        const out = new Uint8Array(1 + comp.length);
        out[0] = 3;
        out.set(comp, 1);
        const v3 = toB64Url(out);
        return v3.length < v1.length ? v3 : v1;
      }
      const raw = new Uint8Array(3 + nb.length + grid.length);
      raw[0] = W;
      raw[1] = H;
      raw[2] = nb.length;
      raw.set(nb, 3);
      for (let i = 0; i < grid.length; i++) raw[3 + nb.length + i] = grid[i] + 1;
      const comp = await deflateRawBytes(raw);
      const out = new Uint8Array(1 + comp.length);
      out[0] = 2;
      out.set(comp, 1);
      const v2 = toB64Url(out);
      return v2.length < v1.length ? v2 : v1;
    } catch (e) {
      return v1;
    }
  }
  async function decodeCustomStage(token) {
    try {
      if (typeof token !== 'string' || token.length < 8 || token.length > 16000) return null;
      const bytes = fromB64Url(token);
      if (bytes.length < 6) return null;
      const ver = bytes[0];
      if (ver === 1) {
        const W = bytes[1], H = bytes[2], nLen = bytes[3];
        if (W < 8 || W > 64 || H < 8 || H > 64 || 4 + nLen >= bytes.length) return null;
        const name = new TextDecoder().decode(bytes.slice(4, 4 + nLen)) || 'オリジナル';
        const grid = new Int8Array(W * H).fill(-1);
        let idx = 0, p = 4 + nLen;
        for (; p + 1 < bytes.length && idx < grid.length; p += 2) {
          const val = bytes[p] - 1, cnt = bytes[p + 1];
          if (val < -1 || val >= HEX.length || cnt < 1) return null;
          for (let k = 0; k < cnt && idx < grid.length; k++) grid[idx++] = val;
        }
        // 途中で切れたトークンを弾くため、全マス分が復元されたことを厳密に検証
        if (idx !== grid.length || p !== bytes.length) return null;
        let total = 0;
        for (let k = 0; k < grid.length; k++) if (grid[k] >= 0) total++;
        if (total < 4) return null;
        return { W, H, grid, name, theme: 'オリジナル', talk: null, bgmToken: '', bgm: null, allowRemix: false, diff: 2, genIdx: 0, token };
      }
      if (ver === 4) {
        const W = bytes[1], H = bytes[2], nLen = bytes[3];
        if (W < 8 || W > 64 || H < 8 || H > 64 || 6 + nLen >= bytes.length) return null;
        const name = new TextDecoder().decode(bytes.slice(4, 4 + nLen)) || 'オリジナル';
        const tLen = bytes[4 + nLen] | (bytes[5 + nLen] << 8);
        const tStart = 6 + nLen, tEnd = tStart + tLen;
        if (tEnd >= bytes.length) return null;
        let meta = { talk: null, bgmToken: '', allowRemix: false, diff: 2, genIdx: 0 };
        if (tLen > 0) {
          try { meta = decodeStageMeta(JSON.parse(new TextDecoder().decode(bytes.slice(tStart, tEnd)))); } catch (e) { return null; }
        }
        const grid = new Int8Array(W * H).fill(-1);
        let idx = 0, p = tEnd;
        for (; p + 1 < bytes.length && idx < grid.length; p += 2) {
          const val = bytes[p] - 1, cnt = bytes[p + 1];
          if (val < -1 || val >= HEX.length || cnt < 1) return null;
          for (let k = 0; k < cnt && idx < grid.length; k++) grid[idx++] = val;
        }
        if (idx !== grid.length || p !== bytes.length) return null;
        let total = 0;
        for (let k = 0; k < grid.length; k++) if (grid[k] >= 0) total++;
        if (total < 4) return null;
        const bgm = (meta.bgmToken && window.AF_bgmTools) ? window.AF_bgmTools.decodeBgm(meta.bgmToken) : null;
        return { W, H, grid, name, theme: 'オリジナル', talk: meta.talk, bgmToken: meta.bgmToken, bgm, allowRemix: meta.allowRemix, diff: meta.diff, genIdx: meta.genIdx || 0, token };
      }
      if (ver === 2) {
        if (typeof DecompressionStream !== 'function') return null;
        const raw = await inflateRawBytes(bytes.slice(1));
        if (raw.length < 4) return null;
        const W = raw[0], H = raw[1], nLen = raw[2];
        if (W < 8 || W > 64 || H < 8 || H > 64 || raw.length !== 3 + nLen + W * H) return null;
        const name = new TextDecoder().decode(raw.slice(3, 3 + nLen)) || 'オリジナル';
        const grid = new Int8Array(W * H);
        let total = 0;
        const off = 3 + nLen;
        for (let i = 0; i < grid.length; i++) {
          const val = raw[off + i] - 1;
          if (val < -1 || val >= HEX.length) return null;
          grid[i] = val;
          if (val >= 0) total++;
        }
        if (total < 4) return null;
        return { W, H, grid, name, theme: 'オリジナル', talk: null, bgmToken: '', bgm: null, allowRemix: false, diff: 2, genIdx: 0, token };
      }
      if (ver === 3) {
        if (typeof DecompressionStream !== 'function') return null;
        const raw = await inflateRawBytes(bytes.slice(1));
        if (raw.length < 6) return null;
        const W = raw[0], H = raw[1], nLen = raw[2];
        if (W < 8 || W > 64 || H < 8 || H > 64 || 5 + nLen >= raw.length) return null;
        const name = new TextDecoder().decode(raw.slice(3, 3 + nLen)) || 'オリジナル';
        const tLen = raw[3 + nLen] | (raw[4 + nLen] << 8);
        const tStart = 5 + nLen, off = tStart + tLen;
        if (raw.length !== off + W * H) return null;
        let meta = { talk: null, bgmToken: '', allowRemix: false, diff: 2, genIdx: 0 };
        if (tLen > 0) {
          try { meta = decodeStageMeta(JSON.parse(new TextDecoder().decode(raw.slice(tStart, off)))); } catch (e) { return null; }
        }
        const grid = new Int8Array(W * H);
        let total = 0;
        for (let i = 0; i < grid.length; i++) {
          const val = raw[off + i] - 1;
          if (val < -1 || val >= HEX.length) return null;
          grid[i] = val;
          if (val >= 0) total++;
        }
        if (total < 4) return null;
        const bgm = (meta.bgmToken && window.AF_bgmTools) ? window.AF_bgmTools.decodeBgm(meta.bgmToken) : null;
        return { W, H, grid, name, theme: 'オリジナル', talk: meta.talk, bgmToken: meta.bgmToken, bgm, allowRemix: meta.allowRemix, diff: meta.diff, genIdx: meta.genIdx || 0, token };
      }
      return null;
    } catch (e) { return null; }
  }
  async function stageShareUrl(name, grid, w, h, preToken, talk, bgmToken, allowRemix, diff, genIdx, issueNum) {
    const num = Number(issueNum) | 0;
    if (num > 0) return location.origin + location.pathname + '?p=' + num;
    const token = preToken || await encodeCustomStage(name, grid, w, h, talk, bgmToken, allowRemix, diff, genIdx);
    return location.origin + location.pathname + '?stage=' + token;
  }
  function extractStageToken(input) {
    const s = String(input || '').trim();
    const m = s.match(/[?&]stage=([A-Za-z0-9_-]+)/);
    if (m) return m[1];
    const compact = s.replace(/\s+/g, '');
    if (/^[A-Za-z0-9_-]{8,}$/.test(compact)) return compact;
    return '';
  }
  function extractStageRef(input) {
    const s = String(input || '').trim();
    const pm = s.match(/[?&]p=(\d{1,7})\b/);
    if (pm) return { kind: 'p', id: pm[1] };
    const tok = extractStageToken(s);
    if (tok) return { kind: 'tok', token: tok };
    return null;
  }
  async function fetchStageByIssueNum(num) {
    if (!/^\d{1,7}$/.test(String(num || ''))) return null;
    try {
      const res = await fetch('https://api.github.com/repos/hirocast/antflow/issues/' + num);
      if (!res.ok) return null;
      const iss = await res.json();
      const body = String((iss && iss.body) || '');
      const m = body.match(/[?&]stage=([A-Za-z0-9_-]+)/);
      if (!m) return null;
      const art = await decodeCustomStage(m[1]);
      if (!art || validateStageName(art.name) || hasNgCustomTalk(art.talk)) return null;
      if (art.bgm && (validateStageName(art.bgm.name) || (Array.isArray(art.bgm.bars) && art.bgm.bars.some(b => b && b.lyric && validateStageName(b.lyric))))) return null;
      const am = body.match(/^- 作者:\s*(.+)$/m);
      const rawAuthor = am ? am[1].trim().slice(0, 16) : '';
      const ghLogin = iss.user && iss.user.login ? String(iss.user.login).slice(0, 15) : '';
      if (rawAuthor ? validateStageName(rawAuthor) : (ghLogin && validateStageName(ghLogin))) return null;
      art.author = rawAuthor || (ghLogin ? '@' + ghLogin : '投稿作品');
      const bm = body.match(/^- 元作者:\s*(.+)$/m);
      const baseAuthor = bm ? bm[1].trim().slice(0, 16) : '';
      if (baseAuthor && validateStageName(baseAuthor.replace(/^@/, ''))) return null;
      art.baseAuthor = baseAuthor;
      art.award = detectIssueAward(iss);
      art.issueNum = Number(num);
      return art;
    } catch (e) { return null; }
  }

  /* ---- パズル生成してプレイ開始 ---- */
  function genCustomConfig(art, genIdx) {
    let total = 0;
    for (const v of art.grid) if (v >= 0) total++;
    if (total < 4) return null;
    const idx = Math.max(0, Number(genIdx) | 0);
    if (idx === 0) {
      const P = params(30, total);
      return { total, idx: 0, P, Q: P, seed: hashInt(total, (art.name || 'オリジナル').length + 77) };
    }
    const baseId = (idx % 2 === 1) ? 15 : 30;
    const P = params(baseId, total);
    const esc = Math.min(idx >> 1, 8) * 0.04;
    const Q = Object.assign({}, P, {
      pPartial: Math.min(0.6, P.pPartial + esc),
      pWait: Math.min(0.55, P.pWait + esc * 0.6),
      pChain: Math.min(0.95, P.pChain + esc)
    });
    const seed = hashInt(total, (art.name || 'オリジナル').length + 77 + idx * 31);
    return { total, idx, P, Q, seed };
  }
  function buildCustomPuzzle(art) {
    const cfg = genCustomConfig(art, art.genIdx || 0);
    if (!cfg) return null;
    const diff = clampDiff(art.diff), di = STAGE_DIFFS[diff];
    const c = construct(art, cfg.Q, mulberry32(cfg.seed));
    return { total: cfg.total, diff, di, P: cfg.P, c, genIdx: cfg.idx };
  }
  const aiBestCache = new Map();
  function findHardestConfigAsync(art) {
    return new Promise(resolve => {
      let total = 0;
      for (const v of art.grid) if (v >= 0) total++;
      if (total < 4) { resolve(null); return; }
      const key = stageContentHash(art.grid, art.W, art.H);
      if (aiBestCache.has(key)) { resolve(aiBestCache.get(key)); return; }
      const t0 = Date.now(), limit = Math.min(1600, 600 + total * 1.2);
      let idx = 0, best = null;
      const step = () => {
        const ts = Date.now();
        for (;;) {
          const cfg = genCustomConfig(art, idx);
          const c = construct(art, cfg.Q, mulberry32(cfg.seed));
          const L = { W: art.W, H: art.H, grid: art.grid, cols: c.cols, total: cfg.total };
          const m = evaluate(L, cfg.P, hashInt(cfg.total, idx + 1007));
          if (!best || m.score < best.m.score) best = { idx, cfg, c, L, m };
          idx++;
          if (idx >= 14 || Date.now() - t0 > limit || (best.m.ok && best.m.outer === 0 && best.m.random === 0)) {
            const runs = cfg.total > 2200 ? 4 : cfg.total > 1200 ? 6 : 10;
            const rng = mulberry32(hashInt(cfg.total, 1007 + best.idx));
            const o = winRate(best.L, polOuter, rng, runs, runs);
            const r = winRate(best.L, polRandom, rng, runs, runs);
            const outerPct = Math.round(o.rate * 100), randPct = Math.round(r.rate * 100);
            let diff = 2;
            if (best.m.naive > 0) diff = 1;
            else if (outerPct === 0 && randPct === 0) diff = 4;
            else if (best.m.ok || (outerPct <= 25 && randPct <= 20)) diff = 3;
            else if (outerPct <= 55) diff = 2;
            else diff = 1;
            const boxCnt = best.c.cols.reduce((a, col) => a + col.length, 0);
            const colsUsed = new Set();
            for (const v of art.grid) if (v >= 0) colsUsed.add(v);
            const res = {
              diff,
              genIdx: best.idx,
              naive: best.m.naive,
              outerPct,
              randPct,
              boxCnt,
              colCnt: best.c.cols.length,
              total: cfg.total,
              colorCnt: colsUsed.size
            };
            aiBestCache.set(key, res);
            resolve(res);
            return;
          }
          if (Date.now() - ts > 25) break;
        }
        setTimeout(step, 0);
      };
      setTimeout(step, 12);
    });
  }
  function loadCustomLevel(art) {
    const built = buildCustomPuzzle(art);
    if (!built) { toast('キャンディを4マス以上おいてね！'); return; }
    const { total, diff, di, c, genIdx } = built;
    const baseUrl = location.origin + location.pathname + '?stage=';
    const talk = normalizeCustomTalk(art.talk);
    const bgmToken = art.bgmToken || '';
    const customBgm = art.bgm || (bgmToken && window.AF_bgmTools ? window.AF_bgmTools.decodeBgm(bgmToken) : null);
    const issueNum = Number(art.issueNum) | 0;
    const shareUrl = issueNum > 0
      ? (location.origin + location.pathname + '?p=' + issueNum)
      : (baseUrl + (art.token || encodeCustomStageV1(art.name, art.grid, art.W, art.H, talk, bgmToken, art.allowRemix, diff, genIdx)));
    const customHash = stageContentHash(art.grid, art.W, art.H);
    const L = {
      id: 0, custom: true, customHash, art: Object.assign({}, art, { diff, genIdx }), shareUrl,
      name: art.name || 'オリジナル', theme: 'オリジナル',
      customTalk: talk, customBgm,
      W: art.W, H: art.H, grid: art.grid, cols: c.cols, solution: c.solution, total,
      metrics: { stars: di.stars }
    };
    if (!art.token && !(issueNum > 0)) {
      stageShareUrl(art.name, art.grid, art.W, art.H, null, talk, bgmToken, art.allowRemix, diff, genIdx).then(u => {
        L.shareUrl = u;
        if (G.lastShare && G.lastShare.custom) G.lastShare.url = u;
      });
    }
    G.customArt = art;
    G.loading = false; G.rewindTok++; G.clearShown = true; G.pendingWin = false; G.pendingJam = false;
    hideOv();
    applyLevel(0, L);
  }
  window.AF_loadCustomLevel = loadCustomLevel;

  /* ---- 広さ変更・ズーム管理 ---- */
  function setMakerSize(newSize) {
    if (newSize === mkW && newSize === mkH) return;
    pushMkUndo();
    const oldW = mkW, oldH = mkH, oldG = mkGrid;
    mkW = newSize; mkH = newSize;
    mkGrid = new Int8Array(mkW * mkH).fill(-1);
    const ox = Math.floor((mkW - oldW) / 2), oy = Math.floor((mkH - oldH) / 2);
    for (let y = 0; y < oldH; y++) for (let x = 0; x < oldW; x++) {
      const nx = x + ox, ny = y + oy;
      if (nx >= 0 && nx < mkW && ny >= 0 && ny < mkH) mkGrid[ny * mkW + nx] = oldG[y * oldW + x];
    }
    resetZoom();
    refreshSizeBtns();
    drawMaker();
  }
  function clampPan() {
    const cv = $('#mkCv');
    const S = Math.round((cv && cv.clientWidth) || 272);
    const minP = S - S * mkZoom;
    mkPanX = clamp(mkPanX, minP, 0);
    mkPanY = clamp(mkPanY, minP, 0);
  }
  function setZoom(z, anchorX, anchorY) {
    const cv = $('#mkCv');
    const S = Math.round((cv && cv.clientWidth) || 272);
    const nz = clamp(z, 1, 16);
    if (nz === mkZoom) return;
    const ax = anchorX == null ? S / 2 : anchorX;
    const ay = anchorY == null ? S / 2 : anchorY;
    const gx = (ax - mkPanX) / mkZoom;
    const gy = (ay - mkPanY) / mkZoom;
    mkZoom = nz;
    mkPanX = ax - gx * mkZoom;
    mkPanY = ay - gy * mkZoom;
    if (mkZoom <= 1.01) { mkZoom = 1; mkPanX = 0; mkPanY = 0; mkPanMode = false; }
    clampPan();
    refreshZoomUI();
    drawMaker();
  }
  function resetZoom() {
    mkZoom = 1; mkPanX = 0; mkPanY = 0; mkPanMode = false;
    refreshZoomUI();
  }
  function isCanvasScrollOnly() {
    return mkCol < -1 && !mkRefMove && !(mkPanMode && mkZoom > 1) && !mkSelMode && mkTool !== 'drop';
  }
  function refreshCanvasTouch() {
    const cv = $('#mkCv');
    if (!cv) return;
    const sc = isCanvasScrollOnly();
    cv.style.touchAction = sc ? 'pan-y' : 'none';
    cv.style.cursor = sc ? 'grab' : 'crosshair';
  }
  function refreshZoomUI() {
    const zl = $('#mkZoomLbl'), pm = $('#mkPanBtn');
    if (zl) zl.textContent = mkZoom.toFixed(mkZoom % 1 ? 1 : 0) + 'x';
    if (pm) { pm.disabled = mkZoom <= 1; pm.classList.toggle('on', mkPanMode && mkZoom > 1); }
    refreshCanvasTouch();
  }
  function refreshSizeBtns() {
    document.querySelectorAll('.mksz').forEach(b => {
      b.classList.toggle('on', Number(b.dataset.sz) === mkW);
    });
  }

  /* ---- おてほんテンプレート ---- */
  const TEMPLATES = {
    heart: {
      name: 'ハートのキャンディ',
      rows: [
        '................',
        '................',
        '...RRR....RRR...',
        '..RRRRR..RRRRR..',
        '.RRRRRRRRRRRRRR.',
        '.RRWRRRRRRRRRRR.',
        '.RRWRRRRRRRRRRR.',
        '.RRRRRRRRRRRRRR.',
        '..RRRRRRRRRRRR..',
        '...RRRRRRRRRR...',
        '....RRRRRRRR....',
        '.....RRRRRR.....',
        '......RRRR......',
        '.......RR.......',
        '................',
        '................'
      ]
    },
    cat: {
      name: 'ピンクのねこ',
      rows: [
        '................',
        '..KK........KK..',
        '..KPK......KPK..',
        '..KKKK....KKKK..',
        '..KKKKKKKKKKKK..',
        '.KKKKKKKKKKKKKK.',
        '.KKKDKKKKKKDKKK.',
        '.KKKDKKKKKKDKKK.',
        '.KKWKKKKKKKKWKK.',
        '.KKKKKKRRKKKKKK.',
        '..KKKKKKKKKKKK..',
        '...KKKKKKKKKK...',
        '....KKKKKKKK....',
        '...KK.KKKK.KK...',
        '................',
        '................'
      ]
    },
    flower: {
      name: 'おひさまおはな',
      rows: [
        '................',
        '......KKKK......',
        '.....KKKKKK.....',
        '....KKKKKKKK....',
        '..KKKYYYYYYKKK..',
        '.KKKKYYYYYYKKKK.',
        '.KKKKYYWWYYKKKK.',
        '.KKKKYYYYYYKKKK.',
        '..KKKYYYYYYKKK..',
        '....KKKKKKKK....',
        '.....KKGGKK.....',
        '.......GG.......',
        '....GG.GG.GG....',
        '.....GGGGGG.....',
        '.......GG.......',
        '................'
      ]
    }
  };
  function applyTemplate(key) {
    const tp = TEMPLATES[key];
    if (!tp) return;
    mkGrid.fill(-1);
    const ox = Math.floor((mkW - 16) / 2), oy = Math.floor((mkH - 16) / 2);
    for (let y = 0; y < 16; y++) {
      const r = tp.rows[y] || '';
      for (let x = 0; x < 16; x++) {
        const ch = r[x];
        if (ch && ch !== '.') mkGrid[(y + oy) * mkW + (x + ox)] = KEYS.indexOf(ch);
      }
    }
    const ni = $('#mkName');
    if (ni) ni.value = tp.name;
    drawMaker();
  }

  /* ---- ローカル保存（マイ作品） ---- */
  function loadMyStages() {
    try { return JSON.parse(localStorage.getItem(MY_KEY) || '[]'); } catch (e) { return []; }
  }
  async function saveMyStage(name, grid, w, h, preToken, talk, bgmToken, allowRemix, diff, genIdx, issueNum, opts) {
    const list = loadMyStages();
    const token = preToken || await encodeCustomStage(name, grid, w, h, talk, bgmToken, allowRemix, diff, genIdx);
    const prev = list.find(x => x.token === token || (opts && opts.draftId && x.draftId === opts.draftId));
    const num = (Number(issueNum) | 0) || (prev && Number(prev.issueNum)) || 0;
    const filtered = list.filter(x => x.token !== token && !(opts && opts.draftId && x.draftId === opts.draftId));
    const entry = { name, w, h, token, at: Date.now() };
    if (num > 0) entry.issueNum = num;
    if (opts && opts.draftId) entry.draftId = opts.draftId;
    if (opts && opts.isDraft) entry.isDraft = true;
    filtered.unshift(entry);
    if (filtered.length > 20) filtered.length = 20;
    try { localStorage.setItem(MY_KEY, JSON.stringify(filtered)); } catch (e) {}
    return token;
  }
  function setStageIssueNum(token, issueNum) {
    const num = Number(issueNum) | 0;
    if (!token || num <= 0) return;
    const list = loadMyStages();
    let changed = false;
    for (const item of list) {
      if (item.token === token && item.issueNum !== num) {
        item.issueNum = num;
        changed = true;
      }
    }
    if (changed) {
      try { localStorage.setItem(MY_KEY, JSON.stringify(list)); } catch (e) {}
    }
  }

  /* ---- みんなのステージ一覧（GitHub Issues + マイ作品） ---- */
  function drawArtToCanvas(cv, art, size) {
    cv.width = cv.height = Math.round(size * dpr);
    cv.style.width = cv.style.height = size + 'px';
    const g = cv.getContext('2d');
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.fillStyle = '#fff3dc';
    g.fillRect(0, 0, size, size);
    const c = (size - 4) / art.W;
    for (let y = 0; y < art.H; y++) for (let x = 0; x < art.W; x++) {
      const v = art.grid[y * art.W + x];
      if (v >= 0) { g.fillStyle = HEX[v]; g.fillRect(2 + x * c, 2 + y * c, c + 0.3, c + 0.3); }
    }
  }
  async function shareStageArt(name, grid, w, h, talk, preToken, bgmToken, allowRemix, diff, genIdx, issueNum) {
    const token = preToken || await encodeCustomStage(name, grid, w, h, talk, bgmToken, allowRemix, diff, genIdx);
    const saved = loadMyStages().find(x => x.token === token);
    const num = (Number(issueNum) | 0) || (saved && Number(saved.issueNum)) || 0;
    if (saved || !issueNum) await saveMyStage(name, grid, w, h, token, talk, bgmToken, allowRemix, diff, genIdx, num);
    const url = await stageShareUrl(name, grid, w, h, token, talk, bgmToken, allowRemix, diff, genIdx, num);
    const text = 'ありんこ王国でオリジナルステージ「' + name + '」を作ったよ！遊んでみてね🐜🍬\n#ありんこ王国';
    if (navigator.share) {
      try {
        await navigator.share({ title: 'ありんこ王国｜' + name, text, url });
        if (url.length > 190) toast('※ URLが長いため、LINEではリンクが途中で切れることがあります（メッセージ全体のコピーで遊べます）', 4500);
        return;
      }
      catch (e) { if (e && e.name === 'AbortError') return; }
    }
    if (navigator.clipboard) {
      navigator.clipboard.writeText(url).then(() => {
        toast(url.length > 190 ? 'URLをコピーしたよ（LINEでは長すぎて切れることがあります）' : 'ステージURLをコピーしたよ！');
      }).catch(() => prompt('このURLをコピーしてシェアしてね：', url));
    } else {
      prompt('このURLをコピーしてシェアしてね：', url);
    }
  }
  function detectIssueAward(iss) {
    const labels = Array.isArray(iss.labels) ? iss.labels : [];
    let best = null;
    for (const lb of labels) {
      const n = String(lb && lb.name ? lb.name : lb || '').toLowerCase();
      const aw = CONTEST.awards[n];
      if (aw && (!best || aw.rank < best.rank)) best = aw;
    }
    return best;
  }
  function fmtAwardItems(aw) {
    const p = [];
    if (aw.coins) p.push('🪙+' + aw.coins);
    if (aw.tickets) p.push('🎟️+' + aw.tickets);
    if (aw.hintT) p.push('💡+' + aw.hintT);
    if (aw.scanT) p.push('🔍+' + aw.scanT);
    return p.join('  ');
  }
  async function fetchOwnerPraise(iss) {
    if (!iss || !iss.comments || !iss.comments_url) return '';
    try {
      const res = await fetch(iss.comments_url);
      if (!res.ok) return '';
      const list = await res.json();
      if (!Array.isArray(list)) return '';
      for (let i = list.length - 1; i >= 0; i--) {
        const c = list[i];
        if (c && c.user && c.user.login === 'hirocast' && c.body && c.body.trim()) {
          return c.body.trim().slice(0, 240);
        }
      }
    } catch (e) {}
    return '';
  }
  function syncNoticeIssues(issues) {
    if (!Array.isArray(issues)) return;
    const resMarker = '<!-- CONTEST_RESULT:' + CONTEST.id + ' -->';
    let hitResult = false;
    for (const iss of issues) {
      const labels = Array.isArray(iss.labels) ? iss.labels : [];
      const isNotice = labels.some(lb => String(lb && lb.name ? lb.name : lb || '').toLowerCase() === 'notice');
      if (!isNotice) continue;
      const rawBody = String(iss.body || '').trim();
      if (!rawBody) continue;
      if (rawBody.includes(resMarker)) hitResult = true;
      const body = rawBody.replace(/<!--[\s\S]*?-->/g, '').trim();
      if (!body) continue;
      pushInboxItem({
        id: 'notice_' + iss.number,
        kind: 'news',
        badge: '📢 運営からのお知らせ',
        title: String(iss.title || 'おしらせ').replace(/^\[お知らせ\]\s*/, ''),
        body: body.slice(0, 600),
        at: iss.created_at ? Date.parse(iss.created_at) : Date.now()
      });
    }
    if (hitResult && !contestResultPublished) {
      contestResultPublished = true;
      if (typeof window.AF_refreshContestUI === 'function') window.AF_refreshContestUI();
    }
  }
  function collectContestEntries(issues) {
    if (!Array.isArray(issues)) return;
    const s = contestStartMs(), e = contestEndMs();
    const out = [];
    for (const iss of issues) {
      const body = String(iss.body || '');
      const createdAt = iss.created_at ? Date.parse(iss.created_at) : 0;
      const nm = body.match(/^- ステージ名:\s*(.+)$/m);
      const am = body.match(/^- 作者:\s*(.+)$/m);
      const sm = body.match(/^- サイズ:\s*(.+)$/m);
      const om = body.match(/^- コンテスト・公式採用:\s*(.+)$/m);
      const hm = body.match(/^- 内容ID:\s*([a-f0-9]+)$/im);
      const allowOfficial = !!(om && /OK/i.test(om[1]));
      const inPeriod = (!s || !createdAt || createdAt >= s - 12 * 3600 * 1000) && (!e || !createdAt || createdAt <= e + 6 * 3600 * 1000);
      const aw = detectIssueAward(iss);
      const isCandidate = allowOfficial && inPeriod;
      if (!isCandidate) continue;
      out.push({
        number: iss.number,
        name: nm ? nm[1].trim() : String(iss.title || '').replace(/^\[作品投稿\]\s*/, ''),
        author: am ? am[1].trim() : '匿名',
        size: sm ? sm[1].trim() : '',
        hash: hm ? hm[1].trim() : '',
        createdAt,
        award: aw
      });
    }
    contestEntriesCache = out;
    contestIssuesLoaded = true;
    if (typeof window.AF_refreshContestUI === 'function') window.AF_refreshContestUI();
  }
  async function checkContestAwards(issues) {
    if (!Array.isArray(issues) || !issues.length) return;
    syncNoticeIssues(issues);
    collectContestEntries(issues);
    const myTokens = new Set(loadMyStages().map(x => x.token));
    if (!myTokens.size) return;
    const claimed = loadClaimedAwards();
    const pending = [];
    for (const iss of issues) {
      const aw = detectIssueAward(iss);
      if (!aw) continue;
      const m = (iss.body || '').match(/[?&]stage=([A-Za-z0-9_-]+)/);
      if (!m || !myTokens.has(m[1])) continue;
      const cKey = iss.number + ':' + aw.key;
      const nm = (iss.body || '').match(/^- ステージ名:\s*(.+)$/m);
      const artName = nm ? nm[1].trim() : 'あなたの作品';
      const customPraise = await fetchOwnerPraise(iss);
      const praise = customPraise || aw.praise;
      const rwTxt = fmtAwardItems(aw);
      // メールボックスへ保存（すでに受け取り済みでも未登録なら補完する）
      pushInboxItem({
        id: 'award_' + cKey,
        kind: 'award',
        badge: aw.badge,
        title: aw.badge + '「' + artName + '」',
        artName,
        body: praise,
        rewardText: rwTxt,
        read: !!claimed[cKey]
      });
      if (claimed[cKey]) continue;
      saveClaimedAward(cKey);
      save.coins += aw.coins || 0;
      save.tickets += aw.tickets || 0;
      save.hintT += aw.hintT || 0;
      save.scanT += aw.scanT || 0;
      pending.push({ artName, aw, praise, rwTxt });
    }
    if (!pending.length) return;
    persist();
    if (typeof updateCoins === 'function') updateCoins(true);
    if (typeof refreshPrices === 'function') refreshPrices();
    if (typeof renderTitle === 'function') renderTitle();
    const first = pending[0];
    const extra = pending.length > 1 ? '（ほか ' + (pending.length - 1) + '件もメールボックスに届いています！）' : '';
    const ttl = $('#awTitle'), desc = $('#awDesc'), pr = $('#awPraise'), rw = $('#awReward');
    if (ttl && desc && rw) {
      ttl.textContent = first.aw.badge + ' おめでとう！';
      desc.textContent = '「' + first.artName + '」がコンテストで受賞したよ！' + extra;
      if (pr) pr.textContent = first.praise;
      rw.textContent = pending.map(p => p.rwTxt).join(' / ');
      Sound.fanfare();
      showOv('award');
    } else {
      toast('🏆 コンテスト受賞！' + first.rwTxt, 4500);
    }
  }
  async function openGallery() {
    showOv('gallery');
    const mine = $('#galMine'), pub = $('#galPub');
    mine.innerHTML = '';
    pub.innerHTML = '<p class="fine">読み込み中…</p>';
    const statsPromise = fetchStageStats();
    const myList = loadMyStages();
    const stats = await statsPromise;
    if (!myList.length) {
      mine.innerHTML = '<p class="fine">まだ保存した作品がありません（「💾 途中保存」「▶ あそぶ」「🔗 シェア」で残るよ）</p>';
    } else {
      for (const item of myList) {
        const art = await decodeCustomStage(item.token);
        if (!art) continue;
        if (item.issueNum) art.issueNum = Number(item.issueNum) || 0;
        if (item.isDraft) art.isDraft = true;
        if (item.draftId) art.draftId = item.draftId;
        const h = stageContentHash(art.grid, art.W, art.H);
        mine.appendChild(makeGalCard(art, item.isDraft ? '📝 途中' : 'マイ作品', null, true, stats[h] || null, h));
      }
    }
    const reported = loadReported();
    try {
      const res = await fetch(ISSUES_API);
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const issues = await res.json();
      checkContestAwards(issues);
      const entries = [];
      for (const iss of issues) {
        const m = (iss.body || '').match(/[?&]stage=([A-Za-z0-9_-]+)/);
        if (!m) continue;
        const id = 'gh_' + iss.number;
        if (reported.has(id) || reported.has(m[1])) continue;
        const art = await decodeCustomStage(m[1]);
        if (!art || validateStageName(art.name) || hasNgCustomTalk(art.talk)) continue;
        if (art.bgm && (validateStageName(art.bgm.name) || (Array.isArray(art.bgm.bars) && art.bgm.bars.some(b => b && b.lyric && validateStageName(b.lyric))))) continue;
        const am = (iss.body || '').match(/^- 作者:\s*(.+)$/m);
        const rawAuthor = am ? am[1].trim().slice(0, 16) : '';
        const ghLogin = iss.user && iss.user.login ? String(iss.user.login).slice(0, 15) : '';
        if (rawAuthor ? validateStageName(rawAuthor) : (ghLogin && validateStageName(ghLogin))) continue;
        const author = rawAuthor || (ghLogin ? '@' + ghLogin : '投稿作品');
        const bm = (iss.body || '').match(/^- 元作者:\s*(.+)$/m);
        const baseAuthor = bm ? bm[1].trim().slice(0, 16) : '';
        if (baseAuthor && validateStageName(baseAuthor.replace(/^@/, ''))) continue;
        const h = stageContentHash(art.grid, art.W, art.H);
        art.author = author;
        art.baseAuthor = baseAuthor;
        art.award = detectIssueAward(iss);
        art.issueNum = iss.number;
        setStageIssueNum(m[1], iss.number);
        entries.push({ art, author, id, hash: h, stat: stats[h] || null });
      }
      const renderPub = () => {
        pub.innerHTML = '';
        const list = entries.slice();
        if (galSortMode === 'pop') {
          list.sort((a, b) => ((b.stat && b.stat.u) || 0) - ((a.stat && a.stat.u) || 0) || ((b.stat && b.stat.p) || 0) - ((a.stat && a.stat.p) || 0));
        } else if (galSortMode === 'like') {
          list.sort((a, b) => ((b.stat && b.stat.lk) || 0) - ((a.stat && a.stat.lk) || 0) || ((b.stat && b.stat.u) || 0) - ((a.stat && a.stat.u) || 0));
        } else {
          list.sort((a, b) => (a.art.award ? a.art.award.rank : 99) - (b.art.award ? b.art.award.rank : 99));
        }
        for (const e of list) pub.appendChild(makeGalCard(e.art, e.author, e.id, false, stats[e.hash] || e.stat, e.hash));
        if (!list.length) pub.innerHTML = '<p class="fine">表示できる投稿作品がありません。最初の1作を投稿してみよう！</p>';
      };
      document.querySelectorAll('.galsort-btn').forEach(sb => {
        sb.classList.toggle('on', sb.dataset.sort === galSortMode);
        sb.onclick = () => {
          Sound.tap();
          galSortMode = sb.dataset.sort || 'new';
          document.querySelectorAll('.galsort-btn').forEach(x => x.classList.toggle('on', x.dataset.sort === galSortMode));
          renderPub();
        };
      });
      renderPub();
    } catch (e) {
      pub.innerHTML = '<p class="fine">投稿一覧を読み込めませんでした（オフラインまたはアクセス集中）</p>';
    }
  }
  function formatGalStatsText(st) {
    if (!st) return { line1: '👥 0人 · 🎮 0回 · ❤️ 0', line2: '✅ - · ⏱ - · ⚡ - · 👍 -' };
    const u = Number(st.u) || 0, p = Number(st.p) || 0, c = Number(st.c) || 0;
    const lk = Number(st.lk) || 0, up = Number(st.up) || 0, dn = Number(st.dn) || 0;
    const clrPct = p > 0 ? Math.min(100, Math.round(c / p * 100)) + '%' : '-';
    const avgTxt = c > 0 && st.ts > 0 ? (st.ts / c).toFixed(1) + 's' : '-';
    const bestTxt = st.bt > 0 ? Number(st.bt).toFixed(1) + 's' : '-';
    const rateTxt = (up + dn) > 0 ? Math.round(up / (up + dn) * 100) + '%' : '-';
    return {
      line1: '👥 ' + u + '人 · 🎮 ' + p + '回 · ❤️ ' + lk,
      line2: '✅ ' + clrPct + ' · ⏱ 平均' + avgTxt + ' · ⚡ 最短' + bestTxt + ' · 👍 ' + rateTxt
    };
  }
  function makeGalCard(art, sub, reportId, isMine, stat, hash) {
    const h = hash || stageContentHash(art.grid, art.W, art.H);
    const btn = document.createElement('button');
    btn.className = 'galcard' + (art.award ? ' awarded' : '');
    if (reportId) {
      const rep = document.createElement('span');
      rep.className = 'galrep';
      rep.textContent = '⚠️';
      rep.title = '不適切な作品を非表示・通報';
      rep.addEventListener('click', e => {
        e.stopPropagation();
        e.preventDefault();
        if (!confirm('「' + art.name + '」を不適切な作品として一覧から非表示にしますか？')) return;
        addReported(reportId);
        addReported(art.token);
        btn.remove();
        toast('一覧から非表示にしました');
      });
      btn.appendChild(rep);
    }
    if (art.award) {
      const aw = document.createElement('span');
      aw.className = 'galaward';
      aw.textContent = art.award.badge;
      btn.appendChild(aw);
    }
    const cv = document.createElement('canvas');
    drawArtToCanvas(cv, art, 68);
    const b = document.createElement('b');
    b.textContent = art.name;
    const sm = document.createElement('small');
    const di = STAGE_DIFFS[clampDiff(art.diff)];
    const diffTag = clampDiff(art.diff) !== 2 ? ' · ' + di.short : '';
    sm.textContent = art.W + '×' + art.H + diffTag + ' · ' + sub + (art.baseAuthor ? ' (元:' + art.baseAuthor + ')' : '') + (art.bgmToken ? ' · 🎵' : '') + (!isMine && art.allowRemix ? ' · ✏️OK' : '');
    const stBox = document.createElement('div');
    stBox.className = 'galstats';
    const stTxt = formatGalStatsText(stat);
    stBox.innerHTML = '<span>' + stTxt.line1 + '</span><span>' + stTxt.line2 + '</span>';
    btn.appendChild(cv); btn.appendChild(b); btn.appendChild(sm); btn.appendChild(stBox);
    const acts = document.createElement('div');
    acts.className = 'galacts';
    const likedSet = loadStageLikes();
    const lkBtn = document.createElement('span');
    lkBtn.className = 'gallike' + (likedSet.has(h) ? ' on' : '');
    lkBtn.textContent = (likedSet.has(h) ? '♥ ' : '♡ ') + ((stat && stat.lk) || 0);
    lkBtn.addEventListener('click', async e => {
      e.stopPropagation();
      e.preventDefault();
      Sound.tap();
      const r = await window.AF_toggleStageLike(h);
      lkBtn.classList.toggle('on', r.on);
      lkBtn.textContent = (r.on ? '♥ ' : '♡ ') + ((r.stat && r.stat.lk) || 0);
      const t2 = formatGalStatsText(r.stat);
      stBox.innerHTML = '<span>' + t2.line1 + '</span><span>' + t2.line2 + '</span>';
    });
    acts.appendChild(lkBtn);
    if (isMine || art.issueNum) {
      const sh = document.createElement('span');
      sh.className = 'galshare';
      sh.textContent = '🔗 シェア';
      sh.addEventListener('click', async e => {
        e.stopPropagation();
        e.preventDefault();
        Sound.tap();
        await shareStageArt(art.name, art.grid, art.W, art.H, art.talk, art.token, art.bgmToken, art.allowRemix, art.diff, art.genIdx, art.issueNum);
      });
      acts.appendChild(sh);
    }
    if (isMine || art.allowRemix) {
      const arrBtn = document.createElement('span');
      arrBtn.className = 'galarr';
      arrBtn.textContent = art.isDraft ? '✏️ 続きを描く' : '✏️ アレンジ';
      arrBtn.addEventListener('click', e => {
        e.stopPropagation();
        e.preventDefault();
        Sound.tap();
        if (window.AF_loadArtIntoMaker) window.AF_loadArtIntoMaker(art, isMine);
      });
      acts.appendChild(arrBtn);
    }
    btn.appendChild(acts);
    btn.addEventListener('click', () => {
      Sound.tap();
      let cnt = 0;
      for (const v of art.grid) if (v >= 0) cnt++;
      if (art.isDraft && cnt < 4 && window.AF_loadArtIntoMaker) {
        window.AF_loadArtIntoMaker(art, isMine);
        return;
      }
      loadCustomLevel(art);
    });
    return btn;
  }

  /* ---- エディタ UI 構築 ---- */
  let contestBackOv = 'title';
  function openContestGuide(fromOv) {
    buildMakerUI();
    contestBackOv = fromOv || 'title';
    showOv('contest');
  }
  function buildMakerUI() {
    if (mkBuilt) return;
    mkBuilt = true;
    const style = document.createElement('style');
    style.textContent =
      '.mrow{grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:6px!important}' +
      '.mrow button{font-size:11px!important;padding:7px 2px!important;min-width:0!important}' +
      '.mktabs{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin:2px 0 8px}' +
      '.mktab{border:2px solid #ffd3e2;border-radius:14px;padding:7px 6px;background:#fff4f8;font:900 12px var(--rf);color:#c0507a;cursor:pointer;box-shadow:0 2px 0 #f0c6d6}' +
      '.mktab.on{background:linear-gradient(#ff9fbf,#ff6f9e);color:#fff;border-color:#fff;box-shadow:0 2px 0 #d64575}' +
      '#ov-maker .card{width:min(97vw,560px);padding:10px 10px 14px}' +
      '#ov-maker .card>h2{display:none}' +
      '#ov-gallery .card{padding:12px 14px}' +
      '#ov-gallery .card>h2{display:none}' +
      '.galtabs{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin:2px 0 8px}' +
      '.galtab{border:2px solid #ffd3e2;border-radius:12px;padding:7px 6px;background:#fff;font:900 12px var(--rf);color:#8c546e;cursor:pointer;box-shadow:0 2px 0 #f0c6d6}' +
      '.galtab.on{background:#ffe0ed;border-color:#ff8fb3;color:#c03060}' +
      '.galpane{display:none}' +
      '.galpane.on{display:block}' +
      '.mktop{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;margin:4px 0 4px}' +
      '.mktop button{border:2px solid #ffd3e2;border-radius:14px;padding:7px 11px;min-height:34px;background:#fff4f8;font:900 11.5px var(--rf);color:#c0507a;cursor:pointer;box-shadow:0 2px 0 #f0c6d6}' +
      '.mktop button.mksave{background:linear-gradient(#7ae0b8,#42c494);border-color:#fff;color:#fff;box-shadow:0 2px 0 #269c70}' +
      '.mktop button:active{transform:translateY(2px);box-shadow:none}' +
      '.mkdraft-stat{font:800 10px var(--rf);color:#8a6578;text-align:center;min-height:13px;margin:0 0 2px}' +
      '.mkcv-wrap{position:relative;width:min(100%,520px,62vh);aspect-ratio:1;margin:6px auto;border-radius:14px;border:3px solid #fff;box-shadow:0 4px 0 #f0c6d6;background:#fff3dc;overflow:hidden}' +
      '.mkref-stage{position:absolute;inset:0;transform-origin:0 0;pointer-events:none;z-index:1;overflow:visible}' +
      '#mkRefImg{position:absolute;left:50%;top:50%;max-width:100%;max-height:100%;transform-origin:center center;display:none;pointer-events:none;user-select:none}' +
      '#mkCv{position:relative;z-index:2;display:block;width:100%;height:100%;background:transparent;touch-action:none;cursor:crosshair}' +
      '.mkref-active-bar{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:5px;background:#fff7fb;border:2px solid #ffd3e2;border-radius:12px;padding:5px 8px;margin:4px 0}' +
      '.mkref-active-bar button{border:2px solid #fff;border-radius:10px;padding:4px 9px;min-height:30px;background:#fff;box-shadow:0 2px 0 #e5c6d3;font:800 11px var(--rf);color:var(--ink);cursor:pointer}' +
      '.mkref-active-bar button.on{background:#ffe0ed;border-color:#ff8fb3;color:#c0507a}' +
      '.mkref-desc{background:#fff7fb;border:2px solid #ffd3e2;border-radius:12px;padding:8px 10px;font:700 11.5px/1.55 var(--rf);color:var(--ink);text-align:left;margin:4px 0 8px}' +
      '.mkref-sec{background:#fff7fb;border:2px solid #ffd3e2;border-radius:14px;padding:10px;margin:6px 0;text-align:left}' +
      '.mkref-sec-h{font:900 12.5px var(--rf);color:#c0507a;margin:0 0 4px}' +
      '.mkref-hint{font:700 10.5px/1.45 var(--rf);color:#8a6578;margin:0 0 6px}' +
      '.mkref-bigbtn{width:100%;border:2px solid #fff;border-radius:12px;padding:10px 12px;background:linear-gradient(#ff9fc0,#ff6f9f);color:#fff;font:900 12.5px var(--rf);cursor:pointer;box-shadow:0 3px 0 #d4507c}' +
      '.mkref-bigbtn.sec{background:#fff;color:var(--ink);border-color:#ffd3e2;box-shadow:0 2px 0 #e5c6d3}' +
      '.mkref-alpha-row{display:grid;grid-template-columns:repeat(3,1fr);gap:5px;margin-top:4px}' +
      '.mkref-alpha-btn{border:2px solid #fff;border-radius:10px;padding:6px 4px;background:#fff;box-shadow:0 2px 0 #e5c6d3;font:800 11px var(--rf);color:var(--ink);cursor:pointer}' +
      '.mkref-alpha-btn.on{background:#ffe0ed;border-color:#ff8fb3;color:#c0507a}' +
      '.mkref-row{display:flex;flex-wrap:wrap;align-items:center;gap:5px;margin:2px 0}' +
      '.mkref-row button{border:2px solid #fff;border-radius:10px;padding:6px 9px;min-height:32px;background:#fff;box-shadow:0 2px 0 #e5c6d3;font:800 11px var(--rf);color:var(--ink);cursor:pointer}' +
      '.mkref-row button.on{background:#ffe0ed;border-color:#ff8fb3;color:#c0507a}' +
      '.mkref-row span{font:900 10.5px var(--rf);color:#c0507a;min-width:30px;text-align:center}' +
      '.mkref-url{display:flex;gap:4px;margin-top:4px}' +
      '.mkref-url input{flex:1;min-width:0;border:1.5px solid #f0c6d6;border-radius:10px;padding:6px 8px;font:700 11px var(--rf);color:var(--ink);background:#fff}' +
      '.mkref-url button{flex:0 0 auto;border:2px solid #fff;border-radius:10px;padding:4px 12px;background:linear-gradient(#ff9fc0,#ff6f9f);color:#fff;font:900 11px var(--rf);cursor:pointer;box-shadow:0 2px 0 #d4507c}' +
      '.mkpal{display:flex;flex-wrap:wrap;justify-content:center;gap:6px;margin:6px 0}' +
      '.mksw{width:30px;height:30px;border-radius:9px;border:2px solid #fff;box-shadow:0 2px 0 rgba(90,61,92,.2);cursor:pointer;padding:0;font-size:14px;line-height:26px;background:#fff;display:inline-flex;align-items:center;justify-content:center;vertical-align:middle}' +
      '.mksw.on{outline:3px solid #5a3d5c;transform:scale(1.12)}' +
      '.mktools{display:flex;flex-wrap:wrap;justify-content:center;gap:5px;margin:5px 0;align-items:center}' +
      '.mktools button{border:2px solid #fff;border-radius:12px;padding:6px 10px;min-height:32px;background:#fff;box-shadow:0 2px 0 #e5c6d3;font:800 11.5px var(--rf);color:var(--ink);cursor:pointer}' +
      '.mktools button:disabled{opacity:.45;cursor:default;box-shadow:none}' +
      '.mktools button.on{background:#ffe0ed;border-color:#ff8fb3}' +
      '.mkz{font:900 11px var(--rf);color:#c0507a;min-width:26px;text-align:center}' +
      '#mkName{width:100%;box-sizing:border-box;border:2px solid #f0c6d6;border-radius:12px;padding:7px 10px;font:800 13px var(--rf);color:var(--ink);margin:4px 0;text-align:center;background:#fff}' +
      '.mktalk{margin:6px 0 4px;background:#fff7fb;border:2px solid #ffd3e2;border-radius:14px;padding:4px 8px;text-align:left}' +
      '.mktalk-btn{width:100%;border:none;background:transparent;display:flex;justify-content:space-between;align-items:center;padding:4px 2px;font:900 12px var(--rf);color:#c0507a;cursor:pointer}' +
      '.mktalk-body{display:none;margin-top:6px;border-top:1.5px dashed #ffd3e2;padding-top:6px}' +
      '.mktalk.open .mktalk-body{display:block}' +
      '.mktalk-hint{font-size:10px;font-weight:700;color:#8c6578;margin:0 0 5px;line-height:1.4}' +
      '.mktalk-row{display:flex;align-items:center;gap:6px;margin:4px 0}' +
      '.mktalk-row span{flex:0 0 64px;font-size:11px;font-weight:900;color:var(--ink)}' +
      '.mktalk-row input{flex:1;min-width:0;border:1.5px solid #f0c6d6;border-radius:10px;padding:5px 8px;font:700 11px var(--rf);color:var(--ink);background:#fff}' +
      '.mktalk-act{display:flex;gap:6px;margin-top:6px}' +
      '.mktalk-act button{flex:1;border:2px solid #fff;border-radius:10px;padding:5px;font:800 11px var(--rf);cursor:pointer;background:#ffeef4;color:#c0507a;box-shadow:0 2px 0 #e6bfd0}' +
      '.galgrid{display:grid;grid-template-columns:repeat(2,1fr);gap:8px;padding:4px 2px 8px}' +
      '.galcard{position:relative;border:2px solid #fff;border-radius:14px;padding:8px 6px;background:#fff;box-shadow:0 3px 0 #f0c6d6;display:flex;flex-direction:column;align-items:center;gap:4px;cursor:pointer;font-family:var(--rf);color:var(--ink)}' +
      '.galcard canvas{border-radius:8px}' +
      '.galcard b{font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}' +
      '.galcard small{font-size:10px;color:#9a7b8c}' +
      '.galrep{position:absolute;top:2px;right:3px;font-size:12px;line-height:1;padding:3px;border-radius:8px;opacity:.75}' +
      '.galrep:hover{opacity:1;background:#ffe0ed}' +
      '.galshare{margin-top:2px;padding:4px 9px;border-radius:10px;background:#e6f9f1;border:1.5px solid #9ee6c7;color:#1b7a53;font:800 10.5px var(--rf);line-height:1.2}' +
      '.galshare:hover{background:#cff3e4}' +
      '.galacts{display:flex;flex-wrap:wrap;justify-content:center;gap:4px;margin-top:2px}' +
      '.galarr{padding:4px 8px;border-radius:10px;background:#fff1d6;border:1.5px solid #f0d39a;color:#8a5a00;font:800 10.5px var(--rf);line-height:1.2}' +
      '.galarr:hover{background:#ffe5b4}' +
      '.galstats{display:flex;flex-direction:column;gap:1px;width:100%;font-size:9.5px;font-weight:800;line-height:1.3;color:#7a5368;background:#fff7fb;border-radius:7px;padding:4px 5px;box-sizing:border-box}' +
      '.gallike{padding:4px 8px;border-radius:10px;background:#fff0f5;border:1.5px solid #ffb8d0;color:#c03060;font:800 10.5px var(--rf);line-height:1.2;cursor:pointer}' +
      '.gallike.on{background:#ff6f9f;border-color:#ff4d88;color:#fff}' +
      '.galsort{display:flex;justify-content:center;gap:5px;margin:2px 0 6px}' +
      '.galsort-btn{border:2px solid #fff;border-radius:10px;padding:4px 9px;background:#ffeef4;color:#8c546e;font:900 10.5px var(--rf);cursor:pointer;box-shadow:0 2px 0 #e6bfd0}' +
      '.galsort-btn.on{background:linear-gradient(#ff9fc0,#ff6f9f);color:#fff;box-shadow:0 2px 0 #d4507c}' +
      '.mkbgm{display:flex;align-items:center;gap:6px;margin:6px 0 4px;padding:6px 10px;background:#fff7fb;border:2px solid #ffd3e2;border-radius:14px;font:800 12px var(--rf)}' +
      '.mkbgm-lbl{color:#c0507a;white-space:nowrap}' +
      '.mkbgm b{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;text-align:left;color:var(--ink)}' +
      '.mkbgm button{border:2px solid #fff;border-radius:10px;padding:4px 10px;background:#ffeef4;color:#c0507a;font:800 11px var(--rf);cursor:pointer;box-shadow:0 2px 0 #e6bfd0}' +
      '.mkperm{display:flex;align-items:center;justify-content:center;gap:6px;margin:4px 0 6px;padding:6px 10px;background:#fff7fb;border:1.5px solid #ffd3e2;border-radius:12px;font:800 11px var(--rf);color:var(--ink);cursor:pointer}' +
      '.mkperm input{accent-color:#ff6f9e;width:15px;height:15px;cursor:pointer}' +
      '.mkdiff{background:#fff7fb;border:2px solid #ffd3e2;border-radius:14px;padding:6px 8px;margin:5px 0;text-align:left}' +
      '.mkdiff-h{display:flex;align-items:center;justify-content:space-between;gap:6px;margin-bottom:4px;font:800 11px var(--rf);color:#c0507a}' +
      '.mkdiff-h small{font-size:9.5px;color:#8a6578;font-weight:700;text-align:right}' +
      '.mkdiff-btns{display:grid;grid-template-columns:repeat(4,1fr);gap:4px}' +
      '.mkd{border:2px solid #fff;border-radius:10px;padding:5px 2px;background:#ffeef4;color:#8c546e;font:900 10.5px var(--rf);cursor:pointer;box-shadow:0 2px 0 #e6bfd0;white-space:nowrap}' +
      '.mkd.on{background:linear-gradient(#ff9fc0,#ff6f9f);color:#fff;box-shadow:0 2px 0 #d4507c}' +
      '.mkai-btn{flex:0 0 auto;border:2px solid #fff;border-radius:10px;padding:3px 9px;background:linear-gradient(#eef8ff,#cbe7ff);color:#2a5c8a;font:900 10.5px var(--rf);cursor:pointer;box-shadow:0 2px 0 #8fbde6;white-space:nowrap}' +
      '.mkai-btn:disabled{opacity:.6;cursor:wait}' +
      '.mkai-res{margin-top:5px;padding:6px 8px;border-radius:10px;background:#fff;border:1.5px solid #cfe6ff;font-size:10.5px;line-height:1.45;color:var(--ink)}' +
      '.mkai-res b{display:block;font-size:11.5px;color:#c0507a;margin-bottom:1px}' +
      '.stbgm-list{max-height:24vh;overflow:auto;text-align:left;margin:4px 0 8px}' +
      '.stbgm-card{display:flex;align-items:center;gap:6px;padding:7px 9px;background:#fff;border:2px solid #ffd3e2;border-radius:12px;margin-bottom:5px}' +
      '.stbgm-card .info{flex:1;min-width:0}' +
      '.stbgm-card .info b{display:block;font-size:12px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}' +
      '.stbgm-card .info small{display:block;font-size:10px;color:#8a6a7a}' +
      '.stbgm-card button{border:none;border-radius:8px;padding:4px 9px;background:#fff1d6;color:var(--ink);font:800 11px var(--rf);cursor:pointer}' +
      '.stbgm-card button.pick{background:var(--mint);color:#fff}' +
      '.poststeps{background:#fff;border-radius:14px;padding:10px 12px;margin:8px 0;text-align:left;font-size:12px;line-height:1.65;border:2px solid #ffd3e2}' +
      '.poststeps b{color:#e46a92}' +
      '#ov-posthelp h2,#ov-bgm-posthelp h2{display:block;background:none;box-shadow:none;border:none;border-bottom:2px dashed #ffd3e2;border-radius:0;text-shadow:none;color:#c0507a;font-size:19px;padding:0 0 8px;margin:0 0 10px}' +
      '.contest-bar{background:linear-gradient(135deg,#fff7d6,#ffe5f0);border:2px solid #ffc966;border-radius:14px;padding:7px 10px;margin:6px 0;text-align:left;font-size:11px;line-height:1.45;color:var(--ink)}' +
      '.contest-bar b{display:block;font-size:12px;color:#b86200}' +
      '.contest-bar small{display:block;font-size:10px;color:#7a5368;margin-top:2px}' +
      '.contest-home{cursor:pointer;display:flex;align-items:center;justify-content:space-between;gap:8px;margin:8px 0 2px}' +
      '.contest-home>div{min-width:0}' +
      '.contest-home span{flex:0 0 auto;background:#ff8fb3;color:#fff;border-radius:10px;padding:5px 9px;font:900 11px var(--rf);box-shadow:0 2px 0 #d4507c;white-space:nowrap}' +
      '.contest-maker{display:flex;align-items:center;justify-content:space-between;gap:8px}' +
      '.contest-q{flex:0 0 auto;border:none;border-radius:10px;padding:4px 8px;background:#fff;color:#b86200;font:900 10.5px var(--rf);box-shadow:0 2px 0 #e8cfa0;cursor:pointer;white-space:nowrap}' +
      '.contest-steps{display:flex;flex-direction:column;gap:6px;margin:8px 0;text-align:left}' +
      '.contest-step{display:flex;align-items:flex-start;gap:8px;background:#fff;border:2px solid #ffd3e2;border-radius:13px;padding:8px 10px;font-size:11.5px;line-height:1.45}' +
      '.contest-step-num{flex:0 0 auto;width:22px;height:22px;border-radius:50%;background:linear-gradient(#ff9fc0,#ff6f9f);color:#fff;font:900 12px/22px var(--rf);text-align:center;box-shadow:0 2px 0 #d4507c}' +
      '.contest-step b{display:block;font-size:12px;color:#c0507a;margin-bottom:1px}' +
      '.contest-prizes{background:#fffdf2;border:2px solid #ffd166;border-radius:13px;padding:8px 10px;margin:6px 0;text-align:left;font-size:11px;line-height:1.6}' +
      '.contest-prizes h3{margin:0 0 3px;font-size:12px;color:#b86200}' +
      '.contest-note{font-size:10.5px;color:#7a5368;line-height:1.5;margin:6px 0 8px;text-align:left;background:#fff7fb;border-radius:11px;padding:7px 9px}' +
      '.galcard.awarded{border-color:#ffc94d;background:linear-gradient(#fffdf2,#fff5d6)}' +
      '.galaward{background:linear-gradient(#ffcf4d,#ff9f1c);color:#fff;font:900 9px var(--rf);padding:2px 6px;border-radius:8px;text-shadow:0 1px 0 rgba(0,0,0,.2)}' +
      '.awbox{background:#fff9e6;border:2px solid #ffd166;border-radius:14px;padding:10px 12px;margin:8px 0;font:900 18px var(--rf);color:#c26a00}' +
      '.awpraise{background:#fff7fb;border:2px solid #ffd3e2;border-radius:14px;padding:9px 11px;margin:6px 0;text-align:left;font:700 12px/1.6 var(--rf);color:var(--ink)}' +
      '#ov-inbox .card{display:flex;flex-direction:column;overflow:hidden}' +
      '.inbox-meta{font-size:11px;font-weight:800;color:#8a6a7a;margin:0 0 6px;display:flex;justify-content:space-between;align-items:center}' +
      '.inbox-list{flex:1 1 auto;min-height:0;overflow-y:auto;overflow-x:hidden;overscroll-behavior-x:none;touch-action:pan-y;text-align:left;margin:0 0 8px;padding-right:2px}' +
      '.inbox-card{background:#fff;border:2px solid #ffd3e2;border-radius:13px;margin-bottom:6px;overflow:hidden}' +
      '.inbox-card.award{border-color:#ffd166;background:#fffdf2}' +
      '.inbox-card.unread{border-color:#ff8fb3;background:#fff7fa}' +
      '.inbox-card.open{border-color:#ff6f9e;box-shadow:0 2px 8px rgba(200,80,120,.12)}' +
      '.inbox-item{display:flex;align-items:center;gap:8px;padding:9px 10px;background:transparent;border:none;cursor:pointer;text-align:left;width:100%;font-family:var(--rf);color:var(--ink)}' +
      '.inbox-item .info{flex:1;min-width:0}' +
      '.inbox-item .info b{display:block;font-size:12.5px;line-height:1.35;word-break:break-word}' +
      '.inbox-item .info small{display:block;font-size:10.5px;color:#8a6a7a;margin-top:2px}' +
      '.inbox-item .arr{flex:0 0 auto;color:#c08aa0;font-size:11px;font-weight:900}' +
      '.inbox-new{flex:0 0 auto;background:#ff4d6d;color:#fff;font:900 9px var(--rf);padding:2px 6px;border-radius:8px}' +
      '.inbox-det{border-top:1.5px dashed #ffd3e2;padding:9px 11px 11px;text-align:left;font-size:12px;line-height:1.6;background:rgba(255,255,255,.72)}' +
      '.inbox-det .rw{margin-top:7px;padding:6px 9px;background:#fff9e6;border:1.5px solid #ffd166;border-radius:10px;font:900 11.5px var(--rf);color:#c26a00}' +
      '.inbox-btn-home{position:relative;width:100%;margin:6px 0 2px;padding:7px 12px;border:2px solid #fff;border-radius:14px;background:linear-gradient(#fff7fb,#ffe5f0);box-shadow:0 3px 0 #e6bfd0;font:900 12px var(--rf);color:#c0507a;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:6px}' +
      '.inbox-cf{position:fixed;inset:0;z-index:20;background:rgba(90,61,92,.45);display:flex;align-items:center;justify-content:center;padding:16px}' +
      '.inbox-cf[hidden]{display:none}' +
      '.inbox-cf-box{width:min(90vw,330px);background:#fffdf8;border:3px solid #ffd3e2;border-radius:20px;padding:16px;text-align:center;box-shadow:0 10px 24px rgba(90,61,92,.26)}' +
      '.dev-judge-bar{margin:0 0 8px;padding:9px 11px;border-radius:16px;border:2.5px solid #ff6b6b;background:linear-gradient(135deg,#fff3e0,#ffe6ec);box-shadow:0 3px 0 #e07b88;text-align:left;color:#6e2438}' +
      '.dev-judge-bar.soon{border-color:#ffb74d;background:linear-gradient(135deg,#fffbe6,#fff2d6);box-shadow:0 3px 0 #dfb160;color:#7a4b00}' +
      '.dev-judge-top{display:flex;align-items:center;justify-content:space-between;gap:6px;font:900 12px/1.35 var(--rf)}' +
      '.dev-judge-pill{flex:0 0 auto;background:#e0315a;color:#fff;font-size:9.5px;font-weight:900;padding:2px 7px;border-radius:999px;white-space:nowrap}' +
      '.dev-judge-bar.soon .dev-judge-pill{background:#e68a00}' +
      '.dev-judge-sub{font-size:10.5px;font-weight:800;line-height:1.45;margin:4px 0 6px;color:#7c3a4d}' +
      '.dev-judge-bar.soon .dev-judge-sub{color:#8a5a18}' +
      '.dev-judge-btns{display:flex;flex-wrap:wrap;gap:6px}' +
      '.dev-judge-btn{border:2px solid #fff;border-radius:11px;padding:5px 10px;background:linear-gradient(#ff8cb4,#ff5a8a);color:#fff;font:900 11px var(--rf);box-shadow:0 2px 0 #c93b68;cursor:pointer}' +
      '.dev-judge-btn.sec{background:#fff;color:#7c3a4d;border-color:#f2c6d4;box-shadow:0 2px 0 #e6bfd0}' +
      '.dev-judge-list{display:flex;flex-direction:column;gap:6px;max-height:38vh;overflow-y:auto;overflow-x:hidden;overscroll-behavior-x:none;touch-action:pan-y;text-align:left;margin:6px 0 8px}' +
      '.dev-judge-item{background:#fff;border:2px solid #ffd8e6;border-radius:12px;padding:7px 9px;font-size:11.5px;line-height:1.45}' +
      '.dev-judge-item b{color:#c03060;font-size:12px}' +
      '.dev-judge-item small{display:block;color:#7a5a6e;font-size:10.5px;margin-top:2px}' +
      '.dev-judge-pid{background:#f5f2ff;border:1.5px solid #d5c8ff;border-radius:12px;padding:7px 9px;margin:6px 0 8px;text-align:left;font-size:10.5px;line-height:1.5;color:#4a3b7a}' +
      '.mk-rule-note{margin:6px 0;padding:7px 9px;border-radius:12px;background:#fff6f0;border:1.5px solid #ffc099;text-align:left;font-size:10.5px;line-height:1.5;color:#8a3d14;font-weight:800}' +
      '.mk-rule-tip{margin:2px 0 5px;padding:5px 9px;border-radius:11px;background:#f2fff8;border:1.5px solid #9fe0be;text-align:left;font-size:10px;line-height:1.45;color:#1d6b44;font-weight:800}';
    document.head.appendChild(style);

    const cov = document.createElement('div');
    cov.className = 'ov';
    cov.id = 'ov-contest';
    cov.innerHTML =
      '<div class="card">' +
      '<h2>🏆 コンテスト参加ガイド</h2>' +
      '<p class="fine" style="margin:2px 0 6px"><b>' + CONTEST.title + '</b><br>' + CONTEST.period + '</p>' +
      '<div class="contest-steps">' +
      '<div class="contest-step"><span class="contest-step-num">1</span><div><b>ステージをつくる</b>「🎨 つくる」で好きなドット絵をかいて、ステージ名をつけよう！（ハートやネコの見本や、他の人の作品のアレンジでもOK）</div></div>' +
      '<div class="contest-step"><span class="contest-step-num">2</span><div><b>「📮 投稿・🏆応募」をおす</b>つくる画面の「📮 投稿・🏆応募」ボタンをおそう！（投稿前のテストクリアは不要・マイ作品からも投稿できるよ）</div></div>' +
      '<div class="contest-step"><span class="contest-step-num">3</span><div><b>応募チェックONで投稿して完了！</b>「🏆 コンテスト応募・公式ステージ採用OK」にチェックが入ったまま投稿すれば応募完了！</div></div>' +
      '</div>' +
      '<div class="contest-prizes">' +
      '<h3>🎁 賞品（もれなく参加賞！）</h3>' +
      '<div>🎁 <b>参加賞</b>（応募者全員）：🪙5,000</div>' +
      '<div>🥈 <b>特別賞</b>：🪙30,000</div>' +
      '<div>🏆 <b>最優秀賞</b>：🪙60,000</div>' +
      '</div>' +
      '<div class="mk-rule-note">⚠️ <b>オリジナル作品＆ありんこ王国のキャラのみ応募・公開OK：</b><br>ご自身のオリジナル作品や、<b>ありんこ王国のキャラクター（ありんこ隊・女王さまなど）</b>は自由に使って応募できます！アニメ・ゲーム・絵本など他作品の既存キャラクターは、著作権保護のため選考・公開の対象外となります。</div>' +
      '<div class="contest-note">📬 <b>結果と賞品の受け取り方：</b><br>発表・賞品はホームの「📬 おしらせ・受賞メール」に届き、コインが自動でもらえます！（ひとり何作品でも応募OK）</div>' +
      '<div class="cfrow">' +
      '<button class="big" id="bCtMake">🎨 さっそくつくる</button>' +
      '<button class="big mint" id="bCtGal">💾 マイ作品から投稿</button>' +
      '</div>' +
      '<button class="big sec" id="bCtClose">もどる</button>' +
      '</div>';
    document.body.appendChild(cov);

    $('#bCtMake').addEventListener('click', () => { Sound.tap(); openMaker(); });
    $('#bCtGal').addEventListener('click', () => { Sound.tap(); openGallery(); });
    $('#bCtClose').addEventListener('click', () => { Sound.tap(); showOv(contestBackOv); });

    const jov = document.createElement('div');
    jov.className = 'ov';
    jov.id = 'ov-contest-judge';
    jov.innerHTML =
      '<div class="card">' +
      '<h2>🛠️ コンテスト選考チェック</h2>' +
      '<p class="fine" id="djMeta" style="margin:2px 0 6px;font-weight:800"></p>' +
      '<div class="dev-judge-list" id="djList"></div>' +
      '<div class="contest-note" style="margin:4px 0 6px">📱 <b>スマホからの選考手順：</b><br>Antigravity に「<b>' + CONTEST.name + 'を選考して</b>」と指示すると、応募一覧・プレイ統計・著作権チェック付きレポートを作成し、承認後すぐに受賞ラベル付与＆結果発表まで完了できます。</div>' +
      '<div class="dev-judge-pid" id="djPidBox"></div>' +
      '<div class="cfrow" style="margin-top:6px">' +
      '<button class="big sec" id="bDjCopyId" style="font-size:13px">📋 自分のIDをコピー</button>' +
      '<button class="big sec" id="bDjMute" style="font-size:13px">🔕 今日だけ隠す</button>' +
      '</div>' +
      '<button class="big" id="bDjClose">とじる</button>' +
      '</div>';
    document.body.appendChild(jov);
    $('#bDjClose').addEventListener('click', () => { Sound.tap(); showOv(contestBackOv || 'title'); });
    $('#bDjMute').addEventListener('click', () => {
      Sound.tap();
      muteContestRemindToday();
      if (typeof window.AF_refreshContestUI === 'function') window.AF_refreshContestUI();
      showOv(contestBackOv || 'title');
      toast('🔕 選考リマインダーを今日だけ隠したよ（明日また表示されます）');
    });
    $('#bDjCopyId').addEventListener('click', () => {
      Sound.tap();
      const pid = typeof window.AF_getPlayerId === 'function' ? window.AF_getPlayerId() : '';
      if (!pid) { toast('ID準備中です。少し待ってね'); return; }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(pid).then(() => toast('📋 ID「' + pid + '」をコピーしたよ！')).catch(() => prompt('あなたのプレイヤーID：', pid));
      } else {
        prompt('あなたのプレイヤーID：', pid);
      }
    });

    const aov = document.createElement('div');
    aov.className = 'ov';
    aov.id = 'ov-award';
    aov.innerHTML =
      '<div class="card">' +
      '<div style="font-size:44px;line-height:1.1">🏆</div>' +
      '<h2 id="awTitle">コンテスト受賞！</h2>' +
      '<p id="awDesc" style="font-weight:800;font-size:13px"></p>' +
      '<div class="awpraise" id="awPraise"></div>' +
      '<div class="awbox" id="awReward"></div>' +
      '<p class="fine">コインとアイテムが自動で追加されたよ！（📬 おしらせからいつでも読み返せます）</p>' +
      '<button class="big" id="bAwInbox">📬 メールボックスで見る</button>' +
      '<button class="big sec" id="bAwClose">やったー！</button>' +
      '</div>';
    document.body.appendChild(aov);

    const mov = document.createElement('div');
    mov.className = 'ov';
    mov.id = 'ov-inbox';
    mov.innerHTML =
      '<div class="card">' +
      '<h2>📬 おしらせ・受賞メール</h2>' +
      '<div class="inbox-meta" id="inboxMeta"></div>' +
      '<div class="inbox-list" id="inboxList"></div>' +
      '<div class="cfrow" style="margin-top:0">' +
        '<button class="big sec" id="bInboxClose" style="margin-top:0">とじる</button>' +
        '<button class="big mint" id="bInboxReadAll" style="margin-top:0">✓ すべて既読</button>' +
      '</div>' +
      '</div>' +
      '<div class="inbox-cf" id="inboxConfirm" hidden><div class="inbox-cf-box">' +
        '<h3 style="margin:0 0 8px;font-size:17px;color:#e46a92">✓ すべて既読にする</h3>' +
        '<p class="fine" id="inboxCfMsg" style="margin:0 0 12px;font-size:13px;line-height:1.5"></p>' +
        '<div class="cfrow"><button class="big sec" id="bInboxCfNo">やめる</button><button class="big mint" id="bInboxCfYes">既読にする</button></div>' +
      '</div></div>';
    document.body.appendChild(mov);

    let selInboxId = null;
    function renderInbox() {
      const metaEl = $('#inboxMeta'), listEl = $('#inboxList'), readAllBtn = $('#bInboxReadAll');
      if (!listEl) return;
      const prevTop = listEl.scrollTop;
      const arr = loadInbox();
      listEl.innerHTML = '';
      if (!arr.length) {
        if (metaEl) metaEl.textContent = '';
        if (readAllBtn) readAllBtn.disabled = true;
        listEl.innerHTML = '<p class="fine" style="text-align:center;margin:20px 0">まだメッセージはありません。<br>運営からのお知らせやコンテスト受賞メールがここに届きます。</p>';
        return;
      }
      const unreadCnt = arr.filter(x => !x.read).length;
      if (readAllBtn) readAllBtn.disabled = unreadCnt === 0;
      if (metaEl) {
        metaEl.innerHTML = '<span>全 ' + arr.length + '件' + (unreadCnt ? '（未読 ' + unreadCnt + '件）' : '') + '</span><span>タップで開閉 ↕</span>';
      }
      for (const item of arr) {
        const isOpen = selInboxId === item.id;
        if (isOpen && !item.read) { item.read = true; saveInbox(arr); updateInboxBadge(); }
        const wrap = document.createElement('div');
        wrap.className = 'inbox-card' + (item.kind === 'award' ? ' award' : '') + (!item.read ? ' unread' : '') + (isOpen ? ' open' : '');
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'inbox-item';
        const dStr = item.at ? new Date(item.at).toLocaleDateString('ja-JP') : '';
        btn.innerHTML =
          '<span style="font-size:20px;flex:0 0 auto">' + (item.kind === 'award' ? '🏆' : item.kind === 'update' ? '🚀' : '💌') + '</span>' +
          '<span class="info"><b></b><small></small></span>' +
          (!item.read ? '<span class="inbox-new">NEW</span>' : '') +
          '<span class="arr">' + (isOpen ? '▲' : '▼') + '</span>';
        btn.querySelector('b').textContent = item.title;
        btn.querySelector('small').textContent = (dStr || '') + (item.badge ? ' · ' + String(item.badge).replace(/^[^\s]+\s/, '') : '');
        btn.addEventListener('click', () => {
          Sound.tap();
          selInboxId = (selInboxId === item.id) ? null : item.id;
          if (selInboxId && !item.read) { item.read = true; saveInbox(arr); updateInboxBadge(); }
          renderInbox();
        });
        wrap.appendChild(btn);
        if (isOpen) {
          const det = document.createElement('div');
          det.className = 'inbox-det';
          det.innerHTML =
            '<div class="body" style="white-space:pre-line;font-weight:700"></div>' +
            (item.rewardText ? '<div class="rw"></div>' : '');
          det.querySelector('.body').textContent = item.body;
          if (item.rewardText) det.querySelector('.rw').textContent = '🎁 うけとった報酬：' + item.rewardText;
          if (item.replyIssue && typeof window.AF_openFeedbackReply === 'function') {
            const rb = document.createElement('button');
            rb.type = 'button';
            rb.className = 'big mint';
            rb.style.cssText = 'margin-top:8px;padding:7px 12px;font-size:12px;width:100%';
            rb.textContent = '💬 この質問に返信する';
            rb.addEventListener('click', () => {
              Sound.tap();
              showOv(null);
              window.AF_openFeedbackReply(item.replyIssue, item.title || '');
            });
            det.appendChild(rb);
          }
          wrap.appendChild(det);
        }
        listEl.appendChild(wrap);
      }
      listEl.scrollTop = prevTop;
    }
    function openInbox() {
      seedOfficialNews();
      selInboxId = null;
      if ($('#inboxConfirm')) $('#inboxConfirm').hidden = true;
      renderInbox();
      showOv('inbox');
    }
    window.AF_openInbox = openInbox;
    $('#bAwClose').addEventListener('click', () => { Sound.tap(); showOv('title'); });
    $('#bAwInbox').addEventListener('click', () => { Sound.tap(); openInbox(); });
    $('#bInboxClose').addEventListener('click', () => { Sound.tap(); showOv('title'); });
    $('#bInboxReadAll').addEventListener('click', () => {
      const unreadCnt = loadInbox().filter(x => !x.read).length;
      if (!unreadCnt) return;
      Sound.tap();
      const msgEl = $('#inboxCfMsg');
      if (msgEl) msgEl.textContent = '未読のメッセージ（' + unreadCnt + '件）をすべて既読にしますか？';
      const cf = $('#inboxConfirm');
      if (cf) cf.hidden = false;
    });
    $('#bInboxCfNo').addEventListener('click', () => {
      Sound.tap();
      const cf = $('#inboxConfirm');
      if (cf) cf.hidden = true;
    });
    $('#bInboxCfYes').addEventListener('click', () => {
      Sound.tap();
      const arr = loadInbox();
      arr.forEach(x => { x.read = true; });
      saveInbox(arr);
      updateInboxBadge();
      const cf = $('#inboxConfirm');
      if (cf) cf.hidden = true;
      renderInbox();
      toast('✓ すべて既読にしたよ！');
    });

    const pov = document.createElement('div');
    pov.className = 'ov';
    pov.id = 'ov-posthelp';
    pov.innerHTML =
      '<div class="card">' +
      '<h2>📮 みんなに投稿する</h2>' +
      '<div id="postApiBox" style="display:none">' +
      '<p class="fine">ニックネームを決めて「🌟 みんなの絵」に公開しよう！</p>' +
      '<input id="postNick" type="text" maxlength="16" placeholder="ニックネーム（空欄なら「名無しのありんこ」）" style="width:100%;box-sizing:border-box;border:2px solid #f0c6d6;border-radius:12px;padding:8px 10px;font:800 13px var(--rf);color:var(--ink);margin:8px 0;text-align:center;background:#fff">' +
      '<label class="mkperm" style="margin:6px 0"><input type="checkbox" id="postAllowOfficial" checked> <span id="postOfficialLbl">' + (isContestOpen() ? '🏆 コンテスト応募・公式ステージ採用OK' : '✨ 公式ステージ採用・今後のコンテスト候補OK') + '</span></label>' +
      '<p class="fine" id="postOfficialHint" style="font-size:10px;margin:0 0 6px;line-height:1.4">' + (isContestOpen() ? '※ ONのまま投稿すると「' + CONTEST.name + '」に応募されます！（応募者全員に参加賞 🪙5,000）' : '※ 許可した作品の中から、素敵なステージが「公式ステージ」や今後のコンテスト受賞作（報酬つき！）に選ばれることがあります。') + '</p>' +
      '<div class="mk-rule-note">⚠️ <b>オリジナル作品＆ありんこ王国のキャラのみ投稿OK：</b><br>ご自身のオリジナル作品や、<b>ありんこ王国のキャラクター（ありんこ隊・女王さまなど）</b>は自由に使って投稿できます！アニメ・ゲーム・絵本など他作品の既存キャラクターは、著作権保護のため公開・コンテスト選考の対象外となります。</div>' +
      '<p class="fine" id="postSummary" style="margin:4px 0 8px"></p>' +
      '</div>' +
      '<div id="postGhBox">' +
      '<p class="fine">※ 投稿には GitHub アカウントが必要です（見る・遊ぶ・URLシェアは不要）</p>' +
      '<div class="poststeps">' +
      '<div><b>①</b> 下のボタンで投稿ページが開きます</div>' +
      '<div><b>②</b> 内容は自動入力されているので、そのまま緑色の <b>「Create」</b>（または「Submit new issue」）ボタンを押すだけ！</div>' +
      '<div><b>③</b> <b>「🟢 Open」</b> の画面が出たら投稿完了！このアプリに戻って「🌟 みんなの絵」を見てね</div>' +
      '</div>' +
      '</div>' +
      '<button class="big" id="bPostGo">📮 投稿する</button>' +
      '<button class="big sec" id="bPostBack">もどる</button>' +
      '</div>';
    document.body.appendChild(pov);

    const ov = document.createElement('div');
    ov.className = 'ov';
    ov.id = 'ov-maker';
    ov.innerHTML =
      '<div class="card">' +
      '<div class="mktabs"><button type="button" class="mktab on">🎨 ステージをつくる</button><button type="button" class="mktab" id="bMkToBgm">🎵 BGMをつくる</button></div>' +
      '<h2>🎨 ステージをつくる</h2>' +
      '<div class="dev-judge-bar" id="mkDevJudgeRemind" style="display:none"></div>' +
      '<div class="contest-bar contest-maker" id="mkContestBar" style="display:' + (isContestOpen() ? 'flex' : 'none') + '"><div><b>' + CONTEST.title + '（' + CONTEST.period + '）</b><small>①絵と名前をつくる → ②下の「📮 投稿・🏆応募」で完了！</small></div><button type="button" class="contest-q" id="bMkContestInfo">参加方法</button></div>' +
      '<div class="mktop"><button id="bMkSaveDraft" class="mksave">💾 途中保存</button><button id="bMkGalTop">💾 マイ作品・みんなの絵</button><button id="bMkCloseTop">✕ とじる</button></div>' +
      '<div id="mkDraftStat" class="mkdraft-stat"></div>' +
      '<div class="mk-rule-tip">🐜 オリジナル作品＆<b>ありんこ王国のキャラクター（ありんこ隊・女王さまなど）</b>は自由に使ってOK！※他作品の既存キャラは投稿NG</div>' +
      '<input id="mkName" type="text" maxlength="14" placeholder="ステージ名（例：わたしのハート）">' +
      '<div class="mktools">' +
      '<button class="mksz on" data-sz="16">16×16</button>' +
      '<button class="mksz" data-sz="24">24×24</button>' +
      '<button class="mksz" data-sz="32">32×32</button>' +
      '<button class="mksz" data-sz="48">48×48</button>' +
      '<button class="mksz" data-sz="64">64×64</button>' +
      '<button id="mkZOut" title="縮小">🔍−</button>' +
      '<span class="mkz" id="mkZoomLbl">1x</span>' +
      '<button id="mkZIn" title="拡大">🔍＋</button>' +
      '<button id="mkPanBtn" disabled>✋ 移動</button>' +
      '</div>' +
      '<div class="mkref-active-bar" id="mkRefBar" style="display:none">' +
      '<span id="mkRefBarMsg" style="font:900 11px var(--rf);color:#c0507a">🖼️ お手本</span>' +
      '<button type="button" id="bRefToggle">👁️ 表示中</button>' +
      '<button type="button" id="bRefMove">✋ 位置を動かす</button>' +
      '<button type="button" id="bRefOpenModal">⚙️ お手本設定</button>' +
      '</div>' +
      '<div class="mkcv-wrap" id="mkCvWrap">' +
      '<div class="mkref-stage" id="mkRefStage"><img id="mkRefImg" alt=""></div>' +
      '<canvas id="mkCv"></canvas>' +
      '</div>' +
      '<div class="mktools">' +
      '<button id="mkUndo" disabled>↶ もどす</button>' +
      '<button id="mkRedo" disabled>↪️ やりなおし</button>' +
      '<button id="mkFill">🪣 ぬりつぶし</button>' +
      '<button id="mkDrop">💉 スポイト</button>' +
      '<button id="mkBrush">🖌️ 1×1</button>' +
      '<button id="mkRect">▭ 長方形</button>' +
      '<button id="mkSquare">⬜ 正方形</button>' +
      '<button id="mkEllipse">⬭ 楕円</button>' +
      '<button id="mkCircle">⭕ 正円</button>' +
      '<button id="mkShapeFill">⬜ フチだけ</button>' +
      '<button id="mkSelBtn">🔲 選択移動</button>' +
      '<button id="mkCopy">📋 コピー</button>' +
      '<button id="mkPaste" disabled>📋 はりつけ</button>' +
      '<button id="mkRefBtn">🖼️ お手本</button>' +
      '<button id="mkMir">🪞 左右対称</button>' +
      '<button id="mkMirV">↕️ 上下対称</button>' +
      '<button id="mkHeart">❤️ ハート</button>' +
      '<button id="mkCat">🐱 ネコ</button>' +
      '<button id="mkFlower">🌸 おはな</button>' +
      '<button id="mkClear">🗑️ ぜんぶ消す</button>' +
      '</div>' +
      '<div class="mkpal" id="mkPal"></div>' +
      '<div class="mkbgm">' +
      '<span class="mkbgm-lbl">🎵 BGM</span>' +
      '<b id="mkBgmName">標準BGM（おまかせ）</b>' +
      '<button type="button" id="mkBgmPick">えらぶ</button>' +
      '<button type="button" id="mkBgmClr" style="display:none" title="標準にもどす">✕</button>' +
      '</div>' +
      '<div class="mktalk" id="mkTalkBox">' +
      '<button type="button" class="mktalk-btn" id="mkTalkToggle"><span>💬 セリフをつくる（任意）</span><i id="mkTalkArr">▼</i></button>' +
      '<div class="mktalk-body">' +
      '<p class="mktalk-hint">「/」で区切ると複数パターン作れるよ（空欄はいつものセリフになるよ）</p>' +
      '<div class="mktalk-row"><span>🚀 開始時</span><input id="mkTalkHi" type="text" maxlength="90" placeholder="例：わたしの作品だ！ / みてみて！"></div>' +
      '<div class="mktalk-row"><span>🐜 プレイ中</span><input id="mkTalkP" type="text" maxlength="120" placeholder="例：かわいいでしょ？ / 運ぶぞー！"></div>' +
      '<div class="mktalk-row"><span>🎉 クリア時</span><input id="mkTalkC" type="text" maxlength="90" placeholder="例：かんせい！ / ありがとう！"></div>' +
      '<div class="mktalk-row"><span>💦 渋滞時</span><input id="mkTalkJ" type="text" maxlength="90" placeholder="例：つまった～！ / もう1回！"></div>' +
      '<div class="mktalk-row"><span>👑 女王さま</span><input id="mkTalkQ" type="text" maxlength="90" placeholder="例：すてきな絵ですわ！"></div>' +
      '<div class="mktalk-act"><button type="button" id="mkTalkAuto">✨ おまかせで作る</button><button type="button" id="mkTalkClr">🗑️ セリフを消す</button></div>' +
      '</div>' +
      '</div>' +
      '<div class="mkdiff">' +
      '<div class="mkdiff-h"><span>🤖 むずかしさ（AI自動設定）</span><button type="button" class="mkai-btn" id="bMkEval">🤖 AIで測定する</button></div>' +
      '<div id="mkDiffHint" style="font-size:10px;color:#8a6578;font-weight:700;line-height:1.45">あそぶ・シェア・投稿のときに、AIがこの絵で作れる一番難しい箱配置を自動で選び、むずかしさ表記をつけます。</div>' +
      '<div class="mkai-res" id="mkAiRes" style="display:none"></div>' +
      '</div>' +
      '<label class="mkperm"><input type="checkbox" id="mkAllowRemix"> ✏️ 他の人がこのステージをアレンジしてOK</label>' +
      '<div class="cfrow">' +
      '<button class="big" id="bMkPlay">▶ あそぶ</button>' +
      '<button class="big mint" id="bMkShare">🔗 URLシェア</button>' +
      '</div>' +
      '<div class="cfrow">' +
      '<button class="big sec" id="bMkPost">' + (isContestOpen() ? '📮 投稿・🏆応募' : '📮 みんなに投稿') + '</button>' +
      '<button class="big sec" id="bMkGal">🌟 みんなの絵</button>' +
      '</div>' +
      '<button type="button" class="mk-fb-cta" id="bMkFeedback">💬「つくる」の要望・不具合を送る<span class="fb-gift-tag">🎁お礼増量中</span></button>' +
      '<button class="big sec" id="bMkClose">とじる</button>' +
      '</div>';
    document.body.appendChild(ov);

    const bov = document.createElement('div');
    bov.className = 'ov';
    bov.id = 'ov-stage-bgm';
    bov.innerHTML =
      '<div class="card">' +
      '<h2>🎵 ステージのBGMをえらぶ</h2>' +
      '<button class="big mint" id="bStBgmDefault" style="margin:4px 0 8px;height:42px;font-size:13px">🎵 標準BGM（ステージにおまかせ）</button>' +
      '<h3>💾 マイBGM</h3>' +
      '<div class="stbgm-list" id="stBgmMine"></div>' +
      '<h3>🎶 みんなのBGM（使用OKのもの）</h3>' +
      '<div class="stbgm-list" id="stBgmPub"></div>' +
      '<button class="big sec" id="bStBgmBack">🎨 つくるにもどる</button>' +
      '</div>';
    document.body.appendChild(bov);

    const rov = document.createElement('div');
    rov.className = 'ov';
    rov.id = 'ov-ref';
    rov.innerHTML =
      '<div class="card">' +
      '<h2>🖼️ お手本（なぞり絵）</h2>' +
      '<div class="mkref-desc">' +
      'キャンバスの下に画像をうっすら表示して、<b>なぞりながらドット絵を描ける</b>機能だよ！<br>' +
      '<small style="color:#8a6578">※ お手本の画像はステージの保存・投稿には含まれません。</small>' +
      '</div>' +
      '<div class="mkref-sec">' +
      '<div class="mkref-sec-h">① 画像をえらぶ</div>' +
      '<div class="mkref-hint">スマホやPCに入っている写真・イラストをなぞり絵にします。</div>' +
      '<button type="button" class="mkref-bigbtn" id="bRefFile">📷 スマホ・PCの写真・画像をえらぶ</button>' +
      '<input id="mkRefFile" type="file" accept="image/*" style="display:none">' +
      '<div class="mkref-hint" style="margin-top:10px">または、ネット上の画像URL（https://...）からも読み込めます。</div>' +
      '<div class="mkref-url" id="mkRefUrlBox">' +
      '<input id="mkRefUrlIn" type="url" placeholder="https://...（画像ファイルのURL）">' +
      '<button type="button" id="bRefUrlGo">読込</button>' +
      '</div>' +
      '</div>' +
      '<div class="mkref-sec" id="mkRefCtrl" style="display:none">' +
      '<div class="mkref-sec-h">② お手本の調整</div>' +
      '<div class="mkref-row" style="justify-content:space-between">' +
      '<button type="button" id="bRefModalToggle" style="flex:1">👁️ キャンバスに表示中</button>' +
      '<button type="button" id="bRefModalMove" style="flex:1">✋ キャンバスで位置を動かす</button>' +
      '</div>' +
      '<div class="mkref-row" style="margin-top:6px">' +
      '<span style="min-width:48px;text-align:left">大きさ</span>' +
      '<button type="button" id="bRefOut">🔍−</button>' +
      '<span id="mkRefZoomLbl">1.0x</span>' +
      '<button type="button" id="bRefIn">🔍＋</button>' +
      '<button type="button" id="bRefReset" style="margin-left:auto">🔄 リセット</button>' +
      '</div>' +
      '<div style="margin-top:6px">' +
      '<div style="font:900 10.5px var(--rf);color:#c0507a;margin-bottom:3px">うすさ（見えやすさ）</div>' +
      '<div class="mkref-alpha-row">' +
      '<button type="button" class="mkref-alpha-btn" data-alpha="0.35">💧 うすい</button>' +
      '<button type="button" class="mkref-alpha-btn" data-alpha="0.55">💧 ふつう</button>' +
      '<button type="button" class="mkref-alpha-btn" data-alpha="0.80">💧 こい</button>' +
      '</div>' +
      '</div>' +
      '<button type="button" class="mkref-bigbtn sec" id="bRefClear" style="margin-top:10px;color:#c03060;padding:8px;font-size:12px">🗑️ お手本をけす</button>' +
      '</div>' +
      '<button class="big sec" id="bRefBack" style="margin-top:8px">🎨 つくるにもどる</button>' +
      '</div>';
    document.body.appendChild(rov);

    const gov = document.createElement('div');
    gov.className = 'ov';
    gov.id = 'ov-gallery';
    gov.innerHTML =
      '<div class="card">' +
      '<div class="mktabs"><button type="button" class="mktab on">🎨 ステージ作品</button><button type="button" class="mktab" id="bGalToBgm">🎵 BGM作品</button></div>' +
      '<h2>💾 マイ作品・みんなの絵</h2>' +
      '<div class="galtabs">' +
      '<button type="button" class="galtab on" data-gal="pub">📮 みんなの絵</button>' +
      '<button type="button" class="galtab" data-gal="mine">💾 マイ作品</button>' +
      '</div>' +
      '<div class="galpane on" id="galPanePub">' +
      '<div class="galsort">' +
      '<button type="button" class="galsort-btn on" data-sort="new">🆕 新着順</button>' +
      '<button type="button" class="galsort-btn" data-sort="pop">🔥 人気順</button>' +
      '<button type="button" class="galsort-btn" data-sort="like">❤️ いいね順</button>' +
      '</div>' +
      '<div class="galgrid" id="galPub"></div>' +
      '</div>' +
      '<div class="galpane" id="galPaneMine">' +
      '<div class="galgrid" id="galMine"></div>' +
      '</div>' +
      '<button class="big" id="bGalBack">🎨 つくるにもどる</button>' +
      '<button class="big sec" id="bGalImport">📥 URL・メッセージから読み込む</button>' +
      '<button type="button" class="mk-fb-cta" id="bGalFeedback">💬「つくる・シェア」の要望・不具合を送る<span class="fb-gift-tag">🎁お礼増量中</span></button>' +
      '<button class="big sec" id="bGalClose">ホームへ</button>' +
      '</div>';
    document.body.appendChild(gov);

    const iov = document.createElement('div');
    iov.className = 'ov';
    iov.id = 'ov-stageerr';
    iov.innerHTML =
      '<div class="card">' +
      '<h2 id="stImpTitle">🔗 ステージURLを読み込む</h2>' +
      '<p class="fine" id="stImpDesc">LINEなどで長いURLが途中で切れたときは、送信された<b>メッセージ全体</b>（またはURL全体）をコピーして下に貼り付けると遊べます。</p>' +
      '<textarea id="stImpTxt" rows="4" style="width:100%;box-sizing:border-box;border:2px solid #f0c6d6;border-radius:12px;padding:8px 10px;font:600 12px var(--rf);color:var(--ink);margin:6px 0;background:#fff;resize:vertical" placeholder="ここにメッセージやURLを貼り付け…"></textarea>' +
      '<button class="big" id="bStImpGo">▶ このステージであそぶ</button>' +
      '<button class="big sec" id="bStImpClose">とじる</button>' +
      '</div>';
    document.body.appendChild(iov);

    const clov = document.createElement('div');
    clov.className = 'ov';
    clov.id = 'ov-mk-clear';
    clov.innerHTML =
      '<div class="card">' +
      '<h2>🗑️ ぜんぶ消す？</h2>' +
      '<p class="mkref-desc" style="text-align:center">' +
      'いま描いているキャンバスの絵を<b>すべて消します</b>。<br>' +
      '<small style="color:#8a6578">（※ 消したあとも「↶ もどす」で戻せます）</small>' +
      '</p>' +
      '<div class="cfrow">' +
      '<button class="big" id="bMkClearOk" style="background:linear-gradient(#ff8a9f,#e84a6f);box-shadow:0 3px 0 #b82d4f">🗑️ ぜんぶ消す</button>' +
      '<button class="big sec" id="bMkClearCancel">やめる</button>' +
      '</div>' +
      '</div>';
    document.body.appendChild(clov);

    const pal = $('#mkPal');
    const er = document.createElement('button');
    er.className = 'mksw';
    er.title = 'けしゴム（1マスずつ消す）';
    er.setAttribute('aria-label', 'けしゴム');
    er.innerHTML =
      '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">' +
      '<path d="M15.5 3.5L20.5 8.5L10.5 18.5H5.5L3.5 16.5L15.5 3.5Z" fill="#ffd1dc" stroke="#5a3d5c" stroke-width="1.6" stroke-linejoin="round"/>' +
      '<path d="M11 8L16 13" stroke="#5a3d5c" stroke-width="1.5"/>' +
      '<path d="M5.5 18.5L3.5 16.5L7.5 12.5L11.5 16.5L9.5 18.5H5.5Z" fill="#fff" stroke="#5a3d5c" stroke-width="1.4" stroke-linejoin="round"/>' +
      '<line x1="12" y1="19.5" x2="20" y2="19.5" stroke="#5a3d5c" stroke-width="1.6" stroke-linecap="round"/>' +
      '</svg>';
    er.addEventListener('click', () => { Sound.tap(); mkCol = -1; refreshPal(); });
    pal.appendChild(er);
    HEX.forEach((hex, idx) => {
      const b = document.createElement('button');
      b.className = 'mksw'; b.style.background = hex; b.dataset.c = String(idx);
      b.addEventListener('click', () => { Sound.tap(); mkCol = idx; refreshPal(); });
      pal.appendChild(b);
    });
    function refreshPal() {
      pal.querySelectorAll('.mksw').forEach(el => {
        const c = el.dataset.c == null ? -1 : Number(el.dataset.c);
        el.classList.toggle('on', c === mkCol);
      });
      refreshCanvasTouch();
    }
    refreshPal();

    const cv = $('#mkCv');
    function cellAt(clientX, clientY, clampEdge) {
      const rect = cv.getBoundingClientRect();
      const S = rect.width || 272;
      const px = (clientX - rect.left) / rect.width * S;
      const py = (clientY - rect.top) / rect.height * S;
      let x = Math.floor((px - mkPanX) / (S * mkZoom) * mkW);
      let y = Math.floor((py - mkPanY) / (S * mkZoom) * mkH);
      if (clampEdge) { x = clamp(x, 0, mkW - 1); y = clamp(y, 0, mkH - 1); }
      return { x, y };
    }
    function stampCell(cx, cy) {
      const r0 = -Math.floor((mkBrush - 1) / 2);
      const r1 = r0 + mkBrush - 1;
      for (let dy = r0; dy <= r1; dy++) {
        for (let dx = r0; dx <= r1; dx++) {
          const x = cx + dx, y = cy + dy;
          if (x < 0 || x >= mkW || y < 0 || y >= mkH) continue;
          const mx = mkW - 1 - x, my = mkH - 1 - y;
          mkGrid[y * mkW + x] = mkCol;
          if (mkMirror) mkGrid[y * mkW + mx] = mkCol;
          if (mkMirrorV) mkGrid[my * mkW + x] = mkCol;
          if (mkMirror && mkMirrorV) mkGrid[my * mkW + mx] = mkCol;
        }
      }
    }
    function drawLineCells(x0, y0, x1, y1) {
      let dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0);
      let sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
      let err = dx - dy, x = x0, y = y0;
      for (;;) {
        stampCell(x, y);
        if (x === x1 && y === y1) break;
        const e2 = 2 * err;
        if (e2 > -dy) { err -= dy; x += sx; }
        if (e2 < dx) { err += dx; y += sy; }
      }
    }
    function floodFillOne(sx, sy, target, fillCol) {
      if (sx < 0 || sx >= mkW || sy < 0 || sy >= mkH || target === fillCol) return;
      if (mkGrid[sy * mkW + sx] !== target) return;
      const seen = new Uint8Array(mkW * mkH);
      const q = [sx, sy];
      seen[sy * mkW + sx] = 1;
      for (let qi = 0; qi < q.length; qi += 2) {
        const x = q[qi], y = q[qi + 1];
        mkGrid[y * mkW + x] = fillCol;
        if (x > 0 && !seen[y * mkW + x - 1] && mkGrid[y * mkW + x - 1] === target) { seen[y * mkW + x - 1] = 1; q.push(x - 1, y); }
        if (x + 1 < mkW && !seen[y * mkW + x + 1] && mkGrid[y * mkW + x + 1] === target) { seen[y * mkW + x + 1] = 1; q.push(x + 1, y); }
        if (y > 0 && !seen[(y - 1) * mkW + x] && mkGrid[(y - 1) * mkW + x] === target) { seen[(y - 1) * mkW + x] = 1; q.push(x, y - 1); }
        if (y + 1 < mkH && !seen[(y + 1) * mkW + x] && mkGrid[(y + 1) * mkW + x] === target) { seen[(y + 1) * mkW + x] = 1; q.push(x, y + 1); }
      }
    }
    function paintAt(clientX, clientY, isStart) {
      const { x, y } = cellAt(clientX, clientY, false);
      if (x < 0 || x >= mkW || y < 0 || y >= mkH) return;
      if (!isStart && mkLastCell) drawLineCells(mkLastCell.x, mkLastCell.y, x, y);
      else stampCell(x, y);
      mkLastCell = { x, y };
      drawMaker();
    }
    const isShapeTool = t => t === 'rect' || t === 'square' || t === 'ellipse' || t === 'circle';
    function applyShapeCells(pts) {
      let changed = false;
      for (let i = 0; i < pts.length; i += 2) {
        const x = pts[i], y = pts[i + 1];
        if (x < 0 || x >= mkW || y < 0 || y >= mkH) continue;
        const mx = mkW - 1 - x, my = mkH - 1 - y;
        const targets = [[x, y]];
        if (mkMirror) targets.push([mx, y]);
        if (mkMirrorV) targets.push([x, my]);
        if (mkMirror && mkMirrorV) targets.push([mx, my]);
        for (const [tx, ty] of targets) {
          if (mkGrid[ty * mkW + tx] !== mkCol) {
            mkGrid[ty * mkW + tx] = mkCol;
            changed = true;
          }
        }
      }
      return changed;
    }
    let mkScrollTap = null;
    cv.addEventListener('pointerdown', e => {
      if (isCanvasScrollOnly()) {
        mkScrollTap = { x: e.clientX, y: e.clientY };
        return;
      }
      mkScrollTap = null;
      e.preventDefault();
      cv.setPointerCapture(e.pointerId);
      mkPtrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (mkPtrs.size === 2) {
        mkDrawing = false; mkSelDrag = null; mkLastCell = null; mkShapeDrag = null;
        const pts = [...mkPtrs.values()];
        mkPinch = {
          dist: Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y) || 1,
          zoom: mkZoom,
          mx: (pts[0].x + pts[1].x) / 2,
          my: (pts[0].y + pts[1].y) / 2
        };
        return;
      }
      if (mkRefMove && mkRefUrl && mkRefOn) {
        mkLastPan = { x: e.clientX, y: e.clientY };
        return;
      }
      if (mkPanMode && mkZoom > 1) {
        mkLastPan = { x: e.clientX, y: e.clientY };
        return;
      }
      if (mkSelMode) {
        const { x, y } = cellAt(e.clientX, e.clientY, true);
        if (mkSel && x >= mkSel.x && x < mkSel.x + mkSel.w && y >= mkSel.y && y < mkSel.y + mkSel.h) {
          if (!mkSel.buf) {
            pushMkUndo();
            const buf = new Int8Array(mkSel.w * mkSel.h).fill(-1);
            for (let dy = 0; dy < mkSel.h; dy++) for (let dx = 0; dx < mkSel.w; dx++) {
              const gx = mkSel.x + dx, gy = mkSel.y + dy;
              if (gx >= 0 && gx < mkW && gy >= 0 && gy < mkH) {
                buf[dy * mkSel.w + dx] = mkGrid[gy * mkW + gx];
                mkGrid[gy * mkW + gx] = -1;
              }
            }
            mkSel.buf = buf;
          }
          mkSelDrag = { type: 'move', sx: x, sy: y, ox: mkSel.x, oy: mkSel.y };
        } else {
          commitSel();
          mkSel = { x, y, w: 1, h: 1, buf: null };
          mkSelDrag = { type: 'select', sx: x, sy: y };
        }
        drawMaker();
        return;
      }
      if (mkTool === 'drop') {
        const { x, y } = cellAt(e.clientX, e.clientY, false);
        if (x >= 0 && x < mkW && y >= 0 && y < mkH) {
          Sound.tap();
          mkCol = mkGrid[y * mkW + x];
          refreshPal();
          setTool('pen');
          toast(mkCol < 0 ? '消しゴムをえらんだよ' : '色をひろったよ！');
        }
        return;
      }
      if (mkTool === 'fill') {
        if (mkCol < -1) { toast('🎨 先に下のパレットから色（または消しゴム）をえらんでね！'); return; }
        const { x, y } = cellAt(e.clientX, e.clientY, false);
        if (x >= 0 && x < mkW && y >= 0 && y < mkH) {
          const target = mkGrid[y * mkW + x];
          if (target !== mkCol) {
            Sound.tap();
            pushMkUndo();
            const mx = mkW - 1 - x, my = mkH - 1 - y;
            floodFillOne(x, y, target, mkCol);
            if (mkMirror) floodFillOne(mx, y, target, mkCol);
            if (mkMirrorV) floodFillOne(x, my, target, mkCol);
            if (mkMirror && mkMirrorV) floodFillOne(mx, my, target, mkCol);
            drawMaker();
          }
        }
        return;
      }
      if (isShapeTool(mkTool)) {
        if (mkCol < -1) { toast('🎨 先に下のパレットから色（または消しゴム）をえらんでね！'); return; }
        const { x, y } = cellAt(e.clientX, e.clientY, true);
        mkShapeDrag = { tool: mkTool, sx: x, sy: y, ex: x, ey: y, fill: mkShapeFill };
        drawMaker();
        return;
      }
      pushMkUndo();
      mkDrawing = true;
      mkLastCell = null;
      paintAt(e.clientX, e.clientY, true);
    });
    cv.addEventListener('pointermove', e => {
      if (!mkPtrs.has(e.pointerId)) return;
      mkPtrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (mkPtrs.size === 2 && mkPinch) {
        e.preventDefault();
        const pts = [...mkPtrs.values()];
        const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y) || 1;
        const mx = (pts[0].x + pts[1].x) / 2, my = (pts[0].y + pts[1].y) / 2;
        if (mkRefMove && mkRefUrl && mkRefOn) {
          mkRefScale = clamp(mkRefScale * (dist / mkPinch.dist), 0.3, 16);
          mkPinch.dist = dist;
          mkRefX += (mx - mkPinch.mx) / mkZoom;
          mkRefY += (my - mkPinch.my) / mkZoom;
          mkPinch.mx = mx; mkPinch.my = my;
          refreshRefUI();
          return;
        }
        const rect = cv.getBoundingClientRect();
        setZoom(mkPinch.zoom * (dist / mkPinch.dist), mx - rect.left, my - rect.top);
        mkPanX += mx - mkPinch.mx;
        mkPanY += my - mkPinch.my;
        mkPinch.mx = mx; mkPinch.my = my;
        clampPan();
        drawMaker();
        return;
      }
      if (mkRefMove && mkRefUrl && mkRefOn && mkLastPan) {
        e.preventDefault();
        mkRefX += (e.clientX - mkLastPan.x) / mkZoom;
        mkRefY += (e.clientY - mkLastPan.y) / mkZoom;
        mkLastPan = { x: e.clientX, y: e.clientY };
        applyRefTransform();
        return;
      }
      if (mkPanMode && mkZoom > 1 && mkLastPan) {
        e.preventDefault();
        mkPanX += e.clientX - mkLastPan.x;
        mkPanY += e.clientY - mkLastPan.y;
        mkLastPan = { x: e.clientX, y: e.clientY };
        clampPan();
        drawMaker();
        return;
      }
      if (mkSelMode && mkSelDrag && mkSel) {
        e.preventDefault();
        const { x, y } = cellAt(e.clientX, e.clientY, true);
        if (mkSelDrag.type === 'select') {
          mkSel.x = Math.min(mkSelDrag.sx, x);
          mkSel.y = Math.min(mkSelDrag.sy, y);
          mkSel.w = Math.abs(x - mkSelDrag.sx) + 1;
          mkSel.h = Math.abs(y - mkSelDrag.sy) + 1;
        } else {
          mkSel.x = mkSelDrag.ox + (x - mkSelDrag.sx);
          mkSel.y = mkSelDrag.oy + (y - mkSelDrag.sy);
        }
        drawMaker();
        return;
      }
      if (mkShapeDrag) {
        e.preventDefault();
        const { x, y } = cellAt(e.clientX, e.clientY, true);
        if (x !== mkShapeDrag.ex || y !== mkShapeDrag.ey) {
          mkShapeDrag.ex = x;
          mkShapeDrag.ey = y;
          drawMaker();
        }
        return;
      }
      if (mkDrawing) { e.preventDefault(); paintAt(e.clientX, e.clientY, false); }
    });
    const stop = e => {
      if (mkScrollTap && e.type === 'pointerup') {
        const d = Math.hypot(e.clientX - mkScrollTap.x, e.clientY - mkScrollTap.y);
        mkScrollTap = null;
        if (d < 8) toast('🎨 下のパレットから色（または消しゴム）をえらぶと描けるよ！');
      } else if (e.type === 'pointercancel') {
        mkScrollTap = null;
      }
      if (mkShapeDrag && e.type === 'pointerup') {
        const pts = shapeCells(mkShapeDrag);
        mkShapeDrag = null;
        if (pts.length) {
          pushMkUndo();
          if (applyShapeCells(pts)) Sound.tap();
          else { mkHistory.pop(); refreshUndoBtn(); }
        }
        drawMaker();
      } else if (e.type === 'pointercancel' && mkShapeDrag) {
        mkShapeDrag = null;
        drawMaker();
      }
      mkPtrs.delete(e.pointerId);
      if (mkPtrs.size < 2) mkPinch = null;
      if (mkPtrs.size === 0) { mkDrawing = false; mkLastPan = null; mkSelDrag = null; mkLastCell = null; mkShapeDrag = null; }
    };
    cv.addEventListener('pointerup', stop);
    cv.addEventListener('pointercancel', stop);
    cv.addEventListener('wheel', e => {
      e.preventDefault();
      if (mkRefMove && mkRefUrl && mkRefOn) {
        mkRefScale = clamp(mkRefScale * (e.deltaY < 0 ? 1.15 : 1 / 1.15), 0.3, 16);
        refreshRefUI();
        return;
      }
      const rect = cv.getBoundingClientRect();
      setZoom(mkZoom + (e.deltaY < 0 ? (mkZoom >= 4 ? 1 : 0.5) : (mkZoom > 4 ? -1 : -0.5)), e.clientX - rect.left, e.clientY - rect.top);
    }, { passive: false });

    document.querySelectorAll('.mksz').forEach(b => {
      b.addEventListener('click', () => { Sound.tap(); commitSel(); setMakerSize(Number(b.dataset.sz)); });
    });
    $('#mkZIn').addEventListener('click', () => { Sound.tap(); setZoom(mkZoom < 2 ? 2 : mkZoom < 4 ? mkZoom + 1 : mkZoom + 2); });
    $('#mkZOut').addEventListener('click', () => { Sound.tap(); setZoom(mkZoom <= 2 ? 1 : mkZoom <= 4 ? mkZoom - 1 : mkZoom - 2); });
    function setTool(t) {
      mkTool = t;
      mkShapeDrag = null;
      if (t !== 'pen') {
        if (mkSelMode) { mkSelMode = false; commitSel(); drawMaker(); $('#mkSelBtn').classList.remove('on'); }
        if (mkPanMode) { mkPanMode = false; refreshZoomUI(); }
      }
      $('#mkFill').classList.toggle('on', mkTool === 'fill');
      $('#mkDrop').classList.toggle('on', mkTool === 'drop');
      $('#mkRect').classList.toggle('on', mkTool === 'rect');
      $('#mkSquare').classList.toggle('on', mkTool === 'square');
      $('#mkEllipse').classList.toggle('on', mkTool === 'ellipse');
      $('#mkCircle').classList.toggle('on', mkTool === 'circle');
      refreshCanvasTouch();
    }
    $('#mkPanBtn').addEventListener('click', () => {
      if (mkZoom <= 1) return;
      Sound.tap(); mkPanMode = !mkPanMode;
      if (mkPanMode) {
        if (mkSelMode) { mkSelMode = false; $('#mkSelBtn').classList.remove('on'); }
        setTool('pen');
      }
      refreshZoomUI();
    });

    $('#mkUndo').addEventListener('click', () => {
      if (!mkHistory.length) return;
      Sound.undo();
      mkSel = null; mkSelDrag = null;
      mkRedo.push({ w: mkW, h: mkH, grid: mkGrid.slice() });
      const prev = mkHistory.pop();
      if (prev.w !== mkW || prev.h !== mkH) {
        mkW = prev.w; mkH = prev.h;
        resetZoom();
        refreshSizeBtns();
      }
      mkGrid = prev.grid;
      refreshUndoBtn();
      drawMaker();
    });
    $('#mkRedo').addEventListener('click', () => {
      if (!mkRedo.length) return;
      Sound.tap();
      mkSel = null; mkSelDrag = null;
      pushMkUndo(true);
      const next = mkRedo.pop();
      if (next.w !== mkW || next.h !== mkH) {
        mkW = next.w; mkH = next.h;
        resetZoom();
        refreshSizeBtns();
      }
      mkGrid = next.grid;
      refreshUndoBtn();
      drawMaker();
    });
    $('#mkFill').addEventListener('click', () => {
      Sound.tap();
      setTool(mkTool === 'fill' ? 'pen' : 'fill');
    });
    $('#mkDrop').addEventListener('click', () => {
      Sound.tap();
      setTool(mkTool === 'drop' ? 'pen' : 'drop');
    });
    $('#mkBrush').addEventListener('click', () => {
      Sound.tap();
      mkBrush = mkBrush === 1 ? 2 : mkBrush === 2 ? 3 : 1;
      $('#mkBrush').textContent = '🖌️ ' + mkBrush + '×' + mkBrush;
      $('#mkBrush').classList.toggle('on', mkBrush > 1);
      setTool('pen');
    });
    for (const [id, tool, label] of [
      ['#mkRect', 'rect', '長方形：キャンバスをなぞって描くよ'],
      ['#mkSquare', 'square', '正方形：キャンバスをなぞって描くよ'],
      ['#mkEllipse', 'ellipse', '楕円：キャンバスをなぞって描くよ'],
      ['#mkCircle', 'circle', '正円：キャンバスをなぞって描くよ']
    ]) {
      $(id).addEventListener('click', () => {
        Sound.tap();
        const next = mkTool === tool ? 'pen' : tool;
        setTool(next);
        if (next === tool) toast(label);
      });
    }
    $('#mkShapeFill').addEventListener('click', () => {
      Sound.tap();
      mkShapeFill = !mkShapeFill;
      const b = $('#mkShapeFill');
      b.textContent = mkShapeFill ? '🎨 中も塗る' : '⬜ フチだけ';
      b.classList.toggle('on', mkShapeFill);
    });
    $('#mkSelBtn').addEventListener('click', () => {
      Sound.tap();
      mkSelMode = !mkSelMode;
      if (!mkSelMode) { commitSel(); drawMaker(); }
      else {
        if (mkPanMode) { mkPanMode = false; refreshZoomUI(); }
        setTool('pen');
      }
      $('#mkSelBtn').classList.toggle('on', mkSelMode);
      refreshCanvasTouch();
    });
    $('#mkCopy').addEventListener('click', () => {
      Sound.tap();
      if (mkSel) {
        let buf;
        if (mkSel.buf) {
          buf = mkSel.buf.slice();
        } else {
          buf = new Int8Array(mkSel.w * mkSel.h).fill(-1);
          for (let dy = 0; dy < mkSel.h; dy++) for (let dx = 0; dx < mkSel.w; dx++) {
            const gx = mkSel.x + dx, gy = mkSel.y + dy;
            if (gx >= 0 && gx < mkW && gy >= 0 && gy < mkH) buf[dy * mkSel.w + dx] = mkGrid[gy * mkW + gx];
          }
        }
        mkClip = { w: mkSel.w, h: mkSel.h, buf };
        $('#mkPaste').disabled = false;
        toast('📋 選択範囲（' + mkSel.w + '×' + mkSel.h + '）をコピーしたよ！');
      } else {
        mkClip = { w: mkW, h: mkH, buf: mkGrid.slice() };
        $('#mkPaste').disabled = false;
        toast('📋 全体をコピーしたよ！（一部だけコピーは「🔲 選択移動」でかこんでね）');
      }
    });
    $('#mkPaste').addEventListener('click', () => {
      if (!mkClip) return;
      Sound.tap();
      commitSel();
      pushMkUndo();
      if (mkPanMode) { mkPanMode = false; refreshZoomUI(); }
      setTool('pen');
      mkSelMode = true;
      $('#mkSelBtn').classList.add('on');
      const px = Math.max(0, Math.floor((mkW - mkClip.w) / 2));
      const py = Math.max(0, Math.floor((mkH - mkClip.h) / 2));
      mkSel = { x: px, y: py, w: mkClip.w, h: mkClip.h, buf: mkClip.buf.slice() };
      drawMaker();
      toast('📋 貼り付けたよ！ドラッグして位置を動かしてね');
    });
    function applyRefTransform() {
      const st = $('#mkRefStage'), im = $('#mkRefImg');
      if (st) st.style.transform = 'translate(' + mkPanX + 'px,' + mkPanY + 'px) scale(' + mkZoom + ')';
      if (im) {
        im.style.display = (mkRefUrl && mkRefOn) ? 'block' : 'none';
        im.style.transform = 'translate(calc(-50% + ' + mkRefX + 'px), calc(-50% + ' + mkRefY + 'px)) scale(' + mkRefScale + ')';
      }
    }
    function refreshRefUI() {
      const has = !!mkRefUrl;
      $('#mkRefBar').style.display = has ? 'flex' : 'none';
      $('#mkRefCtrl').style.display = has ? 'block' : 'none';
      $('#bRefToggle').classList.toggle('on', mkRefOn);
      $('#bRefToggle').textContent = mkRefOn ? '👁️ 表示中' : '👁️ 非表示';
      $('#bRefModalToggle').classList.toggle('on', mkRefOn);
      $('#bRefModalToggle').textContent = mkRefOn ? '👁️ キャンバスに表示中' : '👁️ 非表示中';
      $('#bRefMove').classList.toggle('on', mkRefMove);
      $('#bRefMove').textContent = mkRefMove ? '✅ 位置あわせ完了' : '✋ 位置を動かす';
      $('#bRefModalMove').classList.toggle('on', mkRefMove);
      $('#mkRefBarMsg').textContent = mkRefMove ? '✋ ドラッグで移動・ピンチで拡大' : '🖼️ お手本';
      $('#mkRefZoomLbl').textContent = mkRefScale.toFixed(1) + 'x';
      document.querySelectorAll('.mkref-alpha-btn').forEach(b => {
        b.classList.toggle('on', Math.abs(Number(b.dataset.alpha) - mkRefAlpha) < 0.05);
      });
      $('#mkRefBtn').classList.toggle('on', has && mkRefOn);
      applyRefTransform();
      drawMaker();
      refreshCanvasTouch();
    }
    function openRefModal() {
      refreshRefUI();
      showOv('ref');
    }
    function enableRefMove(on) {
      mkRefMove = on;
      if (mkRefMove) {
        mkRefOn = true;
        if (mkSelMode) { mkSelMode = false; commitSel(); $('#mkSelBtn').classList.remove('on'); }
        if (mkPanMode) { mkPanMode = false; refreshZoomUI(); }
        setTool('pen');
      }
      refreshRefUI();
    }
    function loadRefSource(url, isBlob) {
      const im = $('#mkRefImg');
      if (!im) return;
      im.referrerPolicy = 'no-referrer';
      im.onload = () => {
        if (mkRefBlobUrl && mkRefBlobUrl !== url) { try { URL.revokeObjectURL(mkRefBlobUrl); } catch (e) {} mkRefBlobUrl = ''; }
        if (isBlob) mkRefBlobUrl = url;
        mkRefUrl = url;
        mkRefOn = true;
        mkRefMove = false;
        mkRefX = 0; mkRefY = 0; mkRefScale = 1;
        refreshRefUI();
        showOv('maker');
        toast('🖼️ お手本を表示したよ！なぞって描いてね');
      };
      im.onerror = () => {
        if (isBlob) { try { URL.revokeObjectURL(url); } catch (e) {} }
        toast('画像を読み込めませんでした（URLを確認してね）');
      };
      im.src = url;
    }
    $('#mkRefBtn').addEventListener('click', () => { Sound.tap(); openRefModal(); });
    $('#bRefOpenModal').addEventListener('click', () => { Sound.tap(); openRefModal(); });
    $('#bRefBack').addEventListener('click', () => { Sound.tap(); showOv('maker'); });
    $('#bRefFile').addEventListener('click', () => { Sound.tap(); $('#mkRefFile').click(); });
    $('#mkRefFile').addEventListener('change', e => {
      const f = e.target.files && e.target.files[0];
      e.target.value = '';
      if (!f) return;
      loadRefSource(URL.createObjectURL(f), true);
    });
    $('#bRefUrlGo').addEventListener('click', () => {
      Sound.tap();
      const u = ($('#mkRefUrlIn').value || '').trim();
      if (!/^https:\/\/\S+$/i.test(u)) { toast('https:// で始まる画像URLを入れてね'); return; }
      loadRefSource(u, false);
    });
    const toggleRefVis = () => {
      Sound.tap();
      mkRefOn = !mkRefOn;
      if (!mkRefOn) mkRefMove = false;
      refreshRefUI();
    };
    $('#bRefToggle').addEventListener('click', toggleRefVis);
    $('#bRefModalToggle').addEventListener('click', toggleRefVis);
    $('#bRefMove').addEventListener('click', () => { Sound.tap(); enableRefMove(!mkRefMove); });
    $('#bRefModalMove').addEventListener('click', () => {
      Sound.tap();
      enableRefMove(true);
      showOv('maker');
      toast('✋ キャンバスをドラッグして位置を動かしてね！');
    });
    $('#bRefIn').addEventListener('click', () => {
      Sound.tap();
      mkRefScale = clamp(Number((mkRefScale * 1.25).toFixed(2)), 0.3, 16);
      refreshRefUI();
    });
    $('#bRefOut').addEventListener('click', () => {
      Sound.tap();
      mkRefScale = clamp(Number((mkRefScale / 1.25).toFixed(2)), 0.3, 16);
      refreshRefUI();
    });
    $('#bRefReset').addEventListener('click', () => {
      Sound.tap();
      mkRefX = 0; mkRefY = 0; mkRefScale = 1;
      refreshRefUI();
      toast('🔄 位置と大きさをリセットしたよ');
    });
    document.querySelectorAll('.mkref-alpha-btn').forEach(b => {
      b.addEventListener('click', () => {
        Sound.tap();
        mkRefAlpha = Number(b.dataset.alpha) || 0.55;
        refreshRefUI();
      });
    });
    $('#bRefClear').addEventListener('click', () => {
      Sound.tap();
      if (mkRefBlobUrl) { try { URL.revokeObjectURL(mkRefBlobUrl); } catch (e) {} mkRefBlobUrl = ''; }
      mkRefUrl = ''; mkRefOn = false; mkRefMove = false;
      const im = $('#mkRefImg'); if (im) im.removeAttribute('src');
      refreshRefUI();
      toast('🗑️ お手本をけしたよ');
    });
    $('#mkMir').addEventListener('click', () => { Sound.tap(); mkMirror = !mkMirror; $('#mkMir').classList.toggle('on', mkMirror); drawMaker(); });
    $('#mkMirV').addEventListener('click', () => { Sound.tap(); mkMirrorV = !mkMirrorV; $('#mkMirV').classList.toggle('on', mkMirrorV); drawMaker(); });
    $('#mkHeart').addEventListener('click', () => { Sound.tap(); commitSel(); pushMkUndo(); applyTemplate('heart'); });
    $('#mkCat').addEventListener('click', () => { Sound.tap(); commitSel(); pushMkUndo(); applyTemplate('cat'); });
    $('#mkFlower').addEventListener('click', () => { Sound.tap(); commitSel(); pushMkUndo(); applyTemplate('flower'); });
    $('#mkClear').addEventListener('click', () => {
      Sound.tap();
      let hasAny = !!mkSel;
      if (!hasAny) {
        for (let i = 0; i < mkGrid.length; i++) { if (mkGrid[i] >= 0) { hasAny = true; break; } }
      }
      if (!hasAny) { toast('すでに全部消えているよ'); return; }
      showOv('mk-clear');
    });
    $('#bMkClearOk').addEventListener('click', () => {
      Sound.tap();
      commitSel();
      pushMkUndo();
      mkGrid.fill(-1);
      drawMaker();
      showOv('maker');
      toast('🗑️ キャンバスをぜんぶ消したよ');
    });
    $('#bMkClearCancel').addEventListener('click', () => { Sound.tap(); showOv('maker'); });

    const talkIds = [['hi', '#mkTalkHi'], ['p', '#mkTalkP'], ['c', '#mkTalkC'], ['j', '#mkTalkJ'], ['q', '#mkTalkQ']];
    function readTalkFromUI() {
      const obj = {};
      for (const [k, sel] of talkIds) obj[k] = parseTalkField($(sel).value);
      return normalizeCustomTalk(obj);
    }
    function updateTalkBadge() {
      const cnt = countTalkLines(readTalkFromUI());
      const box = $('#mkTalkBox');
      const sp = $('#mkTalkToggle span');
      const arr = $('#mkTalkArr');
      if (sp) sp.textContent = cnt ? '💬 セリフをつくる（' + cnt + 'こ入力中）' : '💬 セリフをつくる（任意）';
      if (arr && box) arr.textContent = box.classList.contains('open') ? '▲' : '▼';
    }
    $('#mkTalkToggle').addEventListener('click', () => {
      Sound.tap();
      $('#mkTalkBox').classList.toggle('open');
      updateTalkBadge();
    });
    for (const [, sel] of talkIds) $(sel).addEventListener('input', updateTalkBadge);
    $('#mkTalkAuto').addEventListener('click', () => {
      Sound.tap();
      const n = (($('#mkName').value || '').trim() || 'オリジナル').slice(0, 12);
      $('#mkTalkHi').value = n + 'だ！運ぶぞー！ / みてみて、' + n + '！';
      $('#mkTalkP').value = n + '、かわいいでしょ？ / どんな絵になるかな / せっせと運ぼう！';
      $('#mkTalkC').value = n + '、かんせい！大成功！ / 遊んでくれてありがとう！';
      $('#mkTalkJ').value = n + 'の途中でつまっちゃった…';
      $('#mkTalkQ').value = '「' + n + '」、とっても素敵ですわね！';
      updateTalkBadge();
      toast('✨ ステージ名からセリフを作ったよ！');
    });
    $('#mkTalkClr').addEventListener('click', () => {
      Sound.tap();
      for (const [, sel] of talkIds) $(sel).value = '';
      updateTalkBadge();
    });

    function refreshBgmUI() {
      const nmEl = $('#mkBgmName'), clrEl = $('#mkBgmClr');
      let label = '標準BGM（おまかせ）';
      if (mkBgmToken && window.AF_bgmTools) {
        const dec = window.AF_bgmTools.decodeBgm(mkBgmToken);
        if (dec) label = '🎵 ' + dec.name + ' (BPM' + dec.bpm + ')';
        else mkBgmToken = '';
      }
      if (nmEl) nmEl.textContent = label;
      if (clrEl) clrEl.style.display = mkBgmToken ? 'inline-block' : 'none';
    }
    function makeBgmPickerCard(item, sub) {
      const card = document.createElement('div');
      card.className = 'stbgm-card';
      card.innerHTML =
        '<div class="info"><b></b><small></small></div>' +
        '<button type="button" class="stbgm-play">▶</button>' +
        '<button type="button" class="pick">えらぶ</button>';
      card.querySelector('b').textContent = item.song.name;
      card.querySelector('small').textContent = item.instLabel + ' · BPM' + item.song.bpm + ' · ' + item.song.bars.length + '小節' + (sub ? ' · ' + sub : '');
      const pBtn = card.querySelector('.stbgm-play');
      pBtn.addEventListener('click', () => {
        if (window.AF_bgmTools) window.AF_bgmTools.togglePreview(item.song, pBtn);
      });
      card.querySelector('.pick').addEventListener('click', () => {
        Sound.tap();
        if (window.AF_bgmTools) window.AF_bgmTools.stopPreview();
        if (save.settings.bgm) Sound.startBgm();
        mkBgmToken = item.token;
        refreshBgmUI();
        showOv('maker');
        toast('🎵「' + item.song.name + '」をステージのBGMにしたよ！');
      });
      return card;
    }
    async function openStageBgmPicker() {
      if (window.AF_bgmTools) window.AF_bgmTools.stopPreview();
      showOv('stage-bgm');
      const mineBox = $('#stBgmMine'), pubBox = $('#stBgmPub');
      mineBox.innerHTML = '';
      const myBgms = window.AF_bgmTools ? window.AF_bgmTools.getMyBgms() : [];
      if (!myBgms.length) {
        mineBox.innerHTML = '<p class="fine">まだマイBGMがありません（「🎵 BGMをつくる」で保存すると選べるよ）</p>';
      } else {
        for (const item of myBgms) mineBox.appendChild(makeBgmPickerCard(item, 'マイBGM'));
      }
      pubBox.innerHTML = '<p class="fine">読み込み中…</p>';
      try {
        const pubBgms = window.AF_bgmTools ? await window.AF_bgmTools.fetchAllowedPublicBgms() : [];
        pubBox.innerHTML = '';
        if (!pubBgms.length) {
          pubBox.innerHTML = '<p class="fine">使用OKの投稿BGMがまだありません</p>';
        } else {
          for (const item of pubBgms) pubBox.appendChild(makeBgmPickerCard(item, item.author));
        }
      } catch (e) {
        pubBox.innerHTML = '<p class="fine">投稿BGMを読み込めませんでした（オフラインまたはアクセス集中）</p>';
      }
    }
    $('#mkBgmPick').addEventListener('click', () => { Sound.tap(); openStageBgmPicker(); });
    $('#mkBgmClr').addEventListener('click', () => {
      Sound.tap(); mkBgmToken = ''; refreshBgmUI();
      toast('🔄 標準BGMにもどしたよ');
    });
    $('#bStBgmDefault').addEventListener('click', () => {
      Sound.tap();
      if (window.AF_bgmTools) window.AF_bgmTools.stopPreview();
      if (save.settings.bgm) Sound.startBgm();
      mkBgmToken = ''; refreshBgmUI();
      showOv('maker');
      toast('🎵 標準BGM（おまかせ）にしたよ');
    });
    $('#bStBgmBack').addEventListener('click', () => {
      Sound.tap();
      if (window.AF_bgmTools) window.AF_bgmTools.stopPreview();
      if (save.settings.bgm) Sound.startBgm();
      showOv('maker');
    });
    function showAiRes(res) {
      const resEl = $('#mkAiRes');
      if (!resEl || !res) return;
      const di = STAGE_DIFFS[clampDiff(res.diff)];
      let tipText = '';
      if (res.diff <= 2) {
        if (res.colorCnt < 3) tipText = '💡 もっと難しくするには：色を3〜4色以上に増やすと先読みが必要になるよ！（いま ' + res.colorCnt + '色）';
        else if (res.total < 45) tipText = '💡 もっと難しくするには：キャンディの数を増やして、外と内で別の色を混ぜてみてね！';
        else tipText = '💡 もっと難しくするには：外と内で別の色を交互の層にすると、先読みが必要になって難しくなるよ！';
      }
      const tip = tipText ? '<div style="margin-top:4px;padding:4px 6px;border-radius:8px;background:#fff7fb;color:#9b4a6c;font-weight:800">' + tipText + '</div>' : '';
      resEl.style.display = 'block';
      resEl.innerHTML =
        '<b>' + di.short + '（AI自動判定）</b>' +
        '<span>クリア可能 ✅（' + res.boxCnt + '箱・' + res.colCnt + '列）｜外側AI勝率 ' + res.outerPct + '%｜適当AI勝率 ' + res.randPct + '%</span>' + tip;
    }
    async function ensureAiBest(name) {
      const art = { W: mkW, H: mkH, grid: mkGrid.slice(), name: name || 'オリジナル' };
      const res = await findHardestConfigAsync(art);
      if (!res) return null;
      mkDiff = res.diff;
      mkGenIdx = res.genIdx;
      showAiRes(res);
      return res;
    }
    $('#bMkEval').addEventListener('click', async () => {
      Sound.tap(); commitSel(); drawMaker();
      const btn = $('#bMkEval'), resEl = $('#mkAiRes');
      const name = ($('#mkName').value || '').trim() || 'オリジナル';
      btn.disabled = true;
      resEl.style.display = 'block';
      resEl.innerHTML = '<b>🤖 AIが一番難しい配置を探して測定中…</b><span>すこし待ってね</span>';
      const res = await ensureAiBest(name);
      btn.disabled = false;
      if (!res) { resEl.style.display = 'none'; toast('キャンディを4マス以上おいてね！'); }
    });
    $('#mkAllowRemix').addEventListener('change', e => { mkAllowRemix = !!e.target.checked; });

    window.AF_loadArtIntoMaker = function (art, isMine) {
      if (!art || !art.grid) return;
      commitSel();
      mkW = art.W || 16; mkH = art.H || 16;
      mkGrid = art.grid.slice();
      mkHistory.length = 0; refreshUndoBtn();
      resetZoom(); refreshSizeBtns();
      $('#mkName').value = art.isDraft ? (art.name || '') : makeStageArrangeName(art.name);
      mkDraftId = (isMine && art.draftId) ? art.draftId : ('d_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6));
      const t = normalizeCustomTalk(art.talk);
      for (const [k, sel] of talkIds) $(sel).value = (t && t[k] && t[k].length) ? t[k].join(' / ') : '';
      updateTalkBadge();
      mkDiff = clampDiff(art.diff);
      mkGenIdx = Math.max(0, Number(art.genIdx) | 0);
      if ($('#mkAiRes')) $('#mkAiRes').style.display = 'none';
      if (isMine) {
        mkBgmToken = art.bgmToken || '';
        mkAllowRemix = !!art.allowRemix;
        mkBaseAuthor = art.baseAuthor || '';
      } else {
        const bgmAllowed = !!(art.bgmToken && art.bgm && art.bgm.allowUse);
        mkBgmToken = bgmAllowed ? art.bgmToken : '';
        mkAllowRemix = false;
        mkBaseAuthor = art.author || '';
      }
      $('#mkAllowRemix').checked = mkAllowRemix;
      refreshBgmUI();
      flushDraftSave();
      showOv('maker');
      requestAnimationFrame(drawMaker);
      toast(art.isDraft ? '✏️「' + (art.name || '途中保存') + '」の続きを描こう！' : (mkBaseAuthor ? '✏️「' + art.name + '」（' + mkBaseAuthor + ' 作）を土台にアレンジしよう！' : '✏️「' + art.name + '」を土台にアレンジしよう！'));
    };

    $('#bMkPlay').addEventListener('click', async () => {
      Sound.tap(); commitSel(); drawMaker();
      const name = ($('#mkName').value || '').trim() || 'オリジナル';
      const btn = $('#bMkPlay');
      btn.disabled = true;
      const res = await ensureAiBest(name);
      btn.disabled = false;
      if (!res) { toast('キャンディを4マス以上おいてね！'); return; }
      const talk = readTalkFromUI();
      flushDraftSave();
      saveMyStage(name, mkGrid, mkW, mkH, null, talk, mkBgmToken, mkAllowRemix, mkDiff, mkGenIdx, 0, { draftId: mkDraftId, isDraft: false });
      loadCustomLevel({ W: mkW, H: mkH, grid: mkGrid.slice(), name, theme: 'オリジナル', talk, bgmToken: mkBgmToken, allowRemix: mkAllowRemix, diff: mkDiff, genIdx: mkGenIdx });
    });
    $('#bMkShare').addEventListener('click', async () => {
      Sound.tap(); commitSel(); drawMaker();
      let total = 0;
      for (const v of mkGrid) if (v >= 0) total++;
      if (total < 4) { toast('キャンディを4マス以上おいてね！'); return; }
      const name = ($('#mkName').value || '').trim() || 'オリジナル';
      const ng = validateStageName(name);
      if (ng) { toast(ng); return; }
      const talk = readTalkFromUI();
      if (talk) {
        for (const k of ['hi', 'p', 'c', 'j', 'q']) for (const s of talk[k]) {
          const tng = validateStageName(s);
          if (tng) { toast('セリフ：' + tng); return; }
        }
      }
      const btn = $('#bMkShare');
      btn.disabled = true;
      await ensureAiBest(name);
      btn.disabled = false;
      flushDraftSave();
      await saveMyStage(name, mkGrid, mkW, mkH, null, talk, mkBgmToken, mkAllowRemix, mkDiff, mkGenIdx, 0, { draftId: mkDraftId, isDraft: false });
      await shareStageArt(name, mkGrid, mkW, mkH, talk, null, mkBgmToken, mkAllowRemix, mkDiff, mkGenIdx);
    });
    let pendingPost = null;
    $('#bMkPost').addEventListener('click', async () => {
      Sound.tap(); commitSel(); drawMaker();
      let total = 0;
      for (const v of mkGrid) if (v >= 0) total++;
      if (total < 4) { toast('キャンディを4マス以上おいてね！'); return; }
      const name = ($('#mkName').value || '').trim() || 'オリジナル';
      const ng = validateStageName(name);
      if (ng) { toast(ng); return; }
      const talk = readTalkFromUI();
      if (talk) {
        for (const k of ['hi', 'p', 'c', 'j', 'q']) for (const s of talk[k]) {
          const tng = validateStageName(s);
          if (tng) { toast('セリフ：' + tng); return; }
        }
      }
      const btn = $('#bMkPost');
      btn.disabled = true;
      await ensureAiBest(name);
      btn.disabled = false;
      const token = await encodeCustomStage(name, mkGrid, mkW, mkH, talk, mkBgmToken, mkAllowRemix, mkDiff, mkGenIdx);
      const cd = checkPostLimit(token);
      if (cd) { toast(cd); return; }
      flushDraftSave();
      await saveMyStage(name, mkGrid, mkW, mkH, token, talk, mkBgmToken, mkAllowRemix, mkDiff, mkGenIdx, 0, { draftId: mkDraftId, isDraft: false });
      const url = await stageShareUrl(name, mkGrid, mkW, mkH, token, talk, mkBgmToken, mkAllowRemix, mkDiff, mkGenIdx);
      const title = '[作品投稿] ' + name + ' (' + mkW + 'x' + mkH + ')';
      const tCnt = countTalkLines(talk);
      const bgmObj = (mkBgmToken && window.AF_bgmTools) ? window.AF_bgmTools.decodeBgm(mkBgmToken) : null;
      const bgmName = bgmObj ? bgmObj.name : '';
      const di = STAGE_DIFFS[clampDiff(mkDiff)];
      const contentHash = stageContentHash(mkGrid, mkW, mkH);
      const uid = getClientUid();
      const apiUrl = getPostApiUrl();
      if (apiUrl) {
        $('#postApiBox').style.display = 'block';
        $('#postGhBox').style.display = 'none';
        $('#postNick').placeholder = 'ニックネーム（空欄なら「' + uid + '」）';
        try { $('#postNick').value = localStorage.getItem(NICK_KEY) || ''; } catch (e) {}
        $('#postSummary').textContent = '「' + name + '」（' + mkW + '×' + mkH + '・' + di.short + (bgmName ? '・🎵' + bgmName : '') + (mkBaseAuthor ? '・元:' + mkBaseAuthor : '') + '）';
        $('#bPostGo').textContent = '📮 みんなに公開する！';
        $('#bPostGo').disabled = false;
        pendingPost = {
          mode: 'api', apiUrl, token, name, baseAuthor: mkBaseAuthor, contentHash, clientId: uid,
          meta: { w: mkW, h: mkH, diff: clampDiff(mkDiff), talkCount: tCnt, bgmName, allowRemix: mkAllowRemix }
        };
      } else {
        $('#postApiBox').style.display = 'none';
        $('#postGhBox').style.display = 'block';
        $('#bPostGo').textContent = '📮 投稿ページをひらく';
        $('#bPostGo').disabled = false;
        const body =
          '### オリジナルステージ投稿\n' +
          '- ステージ名: ' + name + '\n' +
          (mkBaseAuthor ? '- 元作者: ' + mkBaseAuthor + '\n' : '') +
          '- サイズ: ' + mkW + '×' + mkH + '\n' +
          '- むずかしさ: ' + di.short + '\n' +
          (bgmName ? '- BGM: ' + bgmName + '\n' : '') +
          (tCnt ? '- セリフ: あり（' + tCnt + 'こ）\n' : '') +
          '- アレンジ: ' + (mkAllowRemix ? 'OK' : '不可') + '\n' +
          '- 内容ID: ' + contentHash + '\n' +
          '- プレイURL: ' + url + '\n\n' +
          '（このまま下の緑色の「Create」または「Submit new issue」ボタンを押すと投稿完了！ゲーム内の「🌟 みんなの絵」に表示されます）';
        pendingPost = { mode: 'gh', token, issueUrl: REPO_URL + '/issues/new?title=' + encodeURIComponent(title) + '&body=' + encodeURIComponent(body) };
      }
      showOv('posthelp');
    });
    $('#bPostGo').addEventListener('click', async () => {
      Sound.tap();
      if (!pendingPost) { showOv('maker'); return; }
      if (pendingPost.mode === 'api') {
        const nick = ($('#postNick').value || '').trim().slice(0, 16);
        if (nick && validateStageName(nick)) { toast('ニックネームに使えない言葉・URLが入っています'); return; }
        try { localStorage.setItem(NICK_KEY, nick); } catch (e) {}
        const btn = $('#bPostGo');
        btn.disabled = true; btn.textContent = '投稿中…';
        try {
          const res = await fetch(pendingPost.apiUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              kind: 'stage',
              name: pendingPost.name,
              author: nick,
              clientId: pendingPost.clientId,
              baseAuthor: pendingPost.baseAuthor,
              contentHash: pendingPost.contentHash,
              token: pendingPost.token,
              siteUrl: location.origin + location.pathname,
              meta: { ...pendingPost.meta, allowOfficial: !!($('#postAllowOfficial') && $('#postAllowOfficial').checked) }
            })
          });
          const data = await res.json().catch(() => ({}));
          if (!res.ok || !data.ok) throw new Error(data.error || ('HTTP ' + res.status));
          if (data.number) setStageIssueNum(pendingPost.token, data.number);
          recordPost(pendingPost.token);
          pendingPost = null;
          toast('🎉 みんなに投稿したよ！');
          openGallery();
        } catch (e) {
          btn.disabled = false; btn.textContent = '📮 みんなに公開する！';
          toast('投稿に失敗しました：' + (e && e.message ? e.message : '通信エラー'));
        }
        return;
      }
      recordPost(pendingPost.token);
      window.open(pendingPost.issueUrl, '_blank', 'noopener');
      pendingPost = null;
      showOv('maker');
      toast('投稿ページを開いたよ！緑の「Create」を押してね');
    });
    $('#bPostBack').addEventListener('click', () => { Sound.tap(); showOv('maker'); });
    if ($('#bMkContestInfo')) $('#bMkContestInfo').addEventListener('click', () => { Sound.tap(); openContestGuide('maker'); });
    $('#bMkToBgm').addEventListener('click', () => { Sound.tap(); if (window.AF_openBgmMaker) window.AF_openBgmMaker(); });
    $('#bMkGal').addEventListener('click', () => { Sound.tap(); openGallery(); });
    $('#bMkGalTop').addEventListener('click', () => { Sound.tap(); openGallery(); });
    let mkDraftTimer = 0;
    function updateDraftStat(at, label) {
      const el = $('#mkDraftStat');
      if (!el) return;
      if (!at) { el.textContent = ''; return; }
      const d = new Date(at);
      const hm = String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
      el.textContent = '💾 ' + (label || '自動保存済み') + '（' + hm + '）';
    }
    function writeMakerDraft() {
      let hasCells = false;
      for (let i = 0; i < mkGrid.length; i++) { if (mkGrid[i] >= 0) { hasCells = true; break; } }
      const name = ($('#mkName') ? $('#mkName').value : '') || '';
      if (!hasCells && !name.trim()) {
        try { localStorage.removeItem(DRAFT_KEY); } catch (e) {}
        updateDraftStat(0);
        return;
      }
      const at = Date.now();
      const data = {
        w: mkW, h: mkH, grid: Array.from(mkGrid), name,
        bgmToken: mkBgmToken, allowRemix: mkAllowRemix, baseAuthor: mkBaseAuthor,
        talk: readTalkFromUI(), diff: mkDiff, genIdx: mkGenIdx, draftId: mkDraftId, at
      };
      try { localStorage.setItem(DRAFT_KEY, JSON.stringify(data)); updateDraftStat(at, '自動保存済み'); } catch (e) {}
    }
    draftSaveFn = function (immediate) {
      if (mkDraftTimer) { clearTimeout(mkDraftTimer); mkDraftTimer = 0; }
      if (immediate) { writeMakerDraft(); return; }
      mkDraftTimer = setTimeout(() => { mkDraftTimer = 0; writeMakerDraft(); }, 600);
    };
    $('#mkName').addEventListener('input', () => { scheduleDraftSave(); });
    for (const [, sel] of talkIds) $(sel).addEventListener('input', () => { scheduleDraftSave(); });
    $('#mkAllowRemix').addEventListener('change', () => { scheduleDraftSave(); });
    $('#bMkSaveDraft').addEventListener('click', async () => {
      Sound.tap(); commitSel(); drawMaker();
      let total = 0;
      for (const v of mkGrid) if (v >= 0) total++;
      const rawName = ($('#mkName').value || '').trim();
      if (total === 0 && !rawName) { toast('まずは1マス以上描いてみてね！'); return; }
      const name = rawName || '途中保存';
      const ng = validateStageName(name);
      if (ng) { toast(ng); return; }
      flushDraftSave();
      const talk = readTalkFromUI();
      await saveMyStage(name, mkGrid, mkW, mkH, null, talk, mkBgmToken, mkAllowRemix, mkDiff, mkGenIdx, 0, { draftId: mkDraftId, isDraft: true });
      updateDraftStat(Date.now(), '途中保存済み');
      toast('💾 途中保存したよ！「マイ作品」からも続きを描けるよ');
    });
    document.addEventListener('visibilitychange', () => { if (document.hidden) flushDraftSave(); });
    window.addEventListener('pagehide', () => { flushDraftSave(); });
    $('#bMkClose').addEventListener('click', () => { Sound.tap(); flushDraftSave(); showOv('title'); });
    $('#bMkCloseTop').addEventListener('click', () => { Sound.tap(); flushDraftSave(); showOv('title'); });
    if ($('#bMkFeedback')) $('#bMkFeedback').addEventListener('click', () => { Sound.tap(); if (window.AF_openFeedback) window.AF_openFeedback('maker', { defaultCat: 'maker' }); });
    $('#bGalToBgm').addEventListener('click', () => { Sound.tap(); if (window.AF_openBgmGallery) window.AF_openBgmGallery(); });
    gov.querySelectorAll('.galtab').forEach(btn => btn.addEventListener('click', () => {
      Sound.tap();
      const target = btn.dataset.gal;
      gov.querySelectorAll('.galtab').forEach(b => b.classList.toggle('on', b === btn));
      $('#galPanePub').classList.toggle('on', target === 'pub');
      $('#galPaneMine').classList.toggle('on', target === 'mine');
    }));
    $('#bGalBack').addEventListener('click', () => { Sound.tap(); openMaker(); });
    if ($('#bGalFeedback')) $('#bGalFeedback').addEventListener('click', () => { Sound.tap(); if (window.AF_openFeedback) window.AF_openFeedback('gallery', { defaultCat: 'maker' }); });
    $('#bGalImport').addEventListener('click', () => {
      Sound.tap();
      $('#stImpTitle').textContent = '🔗 ステージURLを読み込む';
      $('#stImpDesc').innerHTML = 'LINEなどで長いURLが途中で切れたときは、送信された<b>メッセージ全体</b>（またはURL全体）をコピーして下に貼り付けると遊べます。';
      $('#stImpTxt').value = '';
      showOv('stageerr');
    });
    $('#bGalClose').addEventListener('click', () => { Sound.tap(); showOv('title'); });
    $('#bStImpGo').addEventListener('click', async () => {
      Sound.tap();
      const ref = extractStageRef($('#stImpTxt').value);
      if (!ref) { toast('ステージURLが見つかりませんでした'); return; }
      const art = ref.kind === 'p' ? await fetchStageByIssueNum(ref.id) : await decodeCustomStage(ref.token);
      if (!art) { toast('ステージデータが途中で切れているか、正しくありません'); return; }
      loadCustomLevel(art);
    });
    $('#bStImpClose').addEventListener('click', () => { Sound.tap(); showOv('title'); });

    // 初期状態は可愛いハートを入れておく（保存済みの途中データがあれば復元）
    applyTemplate('heart');
    try {
      const rawDraft = localStorage.getItem(DRAFT_KEY);
      if (rawDraft) {
        const d = JSON.parse(rawDraft);
        if (d && Array.isArray(d.grid) && d.w >= 8 && d.h >= 8 && d.grid.length === d.w * d.h) {
          mkW = d.w; mkH = d.h;
          mkGrid = new Int8Array(d.grid);
          if (d.draftId) mkDraftId = String(d.draftId);
          $('#mkName').value = String(d.name || '').slice(0, 14);
          mkBgmToken = String(d.bgmToken || '');
          mkAllowRemix = !!d.allowRemix;
          mkBaseAuthor = String(d.baseAuthor || '');
          mkDiff = clampDiff(d.diff);
          mkGenIdx = Math.max(0, Number(d.genIdx) | 0);
          const t = normalizeCustomTalk(d.talk);
          for (const [k, sel] of talkIds) $(sel).value = (t && t[k] && t[k].length) ? t[k].join(' / ') : '';
          updateTalkBadge();
          $('#mkAllowRemix').checked = mkAllowRemix;
          refreshSizeBtns();
          refreshBgmUI();
          mkHistory.length = 0; mkRedo.length = 0; refreshUndoBtn();
          updateDraftStat(d.at || Date.now(), '前回を復元');
          mkDraftRestored = true;
        }
      }
    } catch (e) {}
    refreshZoomUI();
  }

  let mkCvSize = 0, mkLastStTf = '', mkLastImDisp = '', mkLastImTf = '';
  window.addEventListener('resize', () => { mkCvSize = 0; });

  function drawMaker() {
    const cv = $('#mkCv');
    if (!cv) return;
    if (!mkCvSize) {
      const w = Math.round(cv.clientWidth || 0);
      if (w > 0) mkCvSize = w;
    }
    const S = mkCvSize || 272, pw = Math.round(S * dpr);
    if (cv.width !== pw || cv.height !== pw) { cv.width = cv.height = pw; }
    const g = cv.getContext('2d');
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (mkRefUrl && mkRefOn) {
      g.clearRect(0, 0, S, S);
      g.fillStyle = 'rgba(255,243,220,' + (1 - mkRefAlpha).toFixed(2) + ')';
      g.fillRect(0, 0, S, S);
    } else {
      g.fillStyle = '#fff3dc';
      g.fillRect(0, 0, S, S);
    }
    const st = $('#mkRefStage'), im = $('#mkRefImg');
    if (st) {
      const tf = 'translate(' + mkPanX + 'px,' + mkPanY + 'px) scale(' + mkZoom + ')';
      if (tf !== mkLastStTf) { mkLastStTf = tf; st.style.transform = tf; }
    }
    if (im) {
      const disp = (mkRefUrl && mkRefOn) ? 'block' : 'none';
      if (disp !== mkLastImDisp) { mkLastImDisp = disp; im.style.display = disp; }
      if (disp === 'block') {
        const itf = 'translate(calc(-50% + ' + mkRefX + 'px), calc(-50% + ' + mkRefY + 'px)) scale(' + mkRefScale + ')';
        if (itf !== mkLastImTf) { mkLastImTf = itf; im.style.transform = itf; }
      }
    }
    g.save();
    g.translate(mkPanX, mkPanY);
    g.scale(mkZoom, mkZoom);
    const cs = S / mkW, invZ = 1 / mkZoom, pad = 0.35 * invZ, fsz = cs - 0.7 * invZ;
    // 視界カリング：ズーム中は画面に映るセルとグリッド線だけを描く
    const vx0 = -mkPanX * invZ, vy0 = -mkPanY * invZ, vx1 = (S - mkPanX) * invZ, vy1 = (S - mkPanY) * invZ;
    const x0 = Math.max(0, Math.floor(vx0 / cs)), x1 = Math.min(mkW - 1, Math.ceil(vx1 / cs));
    const y0 = Math.max(0, Math.floor(vy0 / cs)), y1 = Math.min(mkH - 1, Math.ceil(vy1 / cs));
    let lastV = -2;
    for (let y = y0; y <= y1; y++) {
      const row = y * mkW, py = y * cs + pad;
      for (let x = x0; x <= x1; x++) {
        const v = mkGrid[row + x];
        if (v >= 0) {
          if (v !== lastV) { g.fillStyle = HEX[v]; lastV = v; }
          g.fillRect(x * cs + pad, py, fsz, fsz);
        }
      }
    }
    g.strokeStyle = 'rgba(90,61,92,.14)';
    g.lineWidth = invZ;
    g.beginPath();
    const gx0 = Math.max(1, x0), gx1 = Math.min(mkW - 1, x1 + 1);
    const gy0 = Math.max(1, y0), gy1 = Math.min(mkH - 1, y1 + 1);
    const ly0 = Math.max(0, vy0), ly1 = Math.min(S, vy1), lx0 = Math.max(0, vx0), lx1 = Math.min(S, vx1);
    for (let i = gx0; i <= gx1; i++) { const p = i * cs; g.moveTo(p, ly0); g.lineTo(p, ly1); }
    for (let i = gy0; i <= gy1; i++) { const p = i * cs; g.moveTo(lx0, p); g.lineTo(lx1, p); }
    g.stroke();
    if (mkMirror) {
      g.strokeStyle = 'rgba(255,90,122,.45)';
      g.lineWidth = 2 * invZ;
      g.beginPath(); g.moveTo(S / 2, ly0); g.lineTo(S / 2, ly1); g.stroke();
    }
    if (mkMirrorV) {
      g.strokeStyle = 'rgba(255,90,122,.45)';
      g.lineWidth = 2 * invZ;
      g.beginPath(); g.moveTo(lx0, S / 2); g.lineTo(lx1, S / 2); g.stroke();
    }
    if (mkSel) {
      if (mkSel.buf) {
        let lastSv = -2;
        for (let dy = 0; dy < mkSel.h; dy++) {
          const gy = mkSel.y + dy;
          if (gy < y0 || gy > y1) continue;
          const row = dy * mkSel.w, py = gy * cs + pad;
          for (let dx = 0; dx < mkSel.w; dx++) {
            const gx = mkSel.x + dx;
            if (gx < x0 || gx > x1) continue;
            const v = mkSel.buf[row + dx];
            if (v >= 0) {
              if (v !== lastSv) { g.fillStyle = HEX[v]; lastSv = v; }
              g.fillRect(gx * cs + pad, py, fsz, fsz);
            }
          }
        }
      }
      g.strokeStyle = '#ff4d6d';
      g.lineWidth = 2 * invZ;
      g.setLineDash([4 * invZ, 3 * invZ]);
      g.strokeRect(mkSel.x * cs, mkSel.y * cs, mkSel.w * cs, mkSel.h * cs);
      g.setLineDash([]);
    }
    if (mkShapeDrag) {
      const pts = shapeCells(mkShapeDrag);
      g.save();
      g.globalAlpha = 0.72;
      g.fillStyle = mkCol >= 0 ? HEX[mkCol] : '#fff';
      for (let i = 0; i < pts.length; i += 2) {
        const x = pts[i], y = pts[i + 1];
        if (x < 0 || x >= mkW || y < 0 || y >= mkH) continue;
        const mx = mkW - 1 - x, my = mkH - 1 - y;
        g.fillRect(x * cs + pad, y * cs + pad, fsz, fsz);
        if (mkMirror) g.fillRect(mx * cs + pad, y * cs + pad, fsz, fsz);
        if (mkMirrorV) g.fillRect(x * cs + pad, my * cs + pad, fsz, fsz);
        if (mkMirror && mkMirrorV) g.fillRect(mx * cs + pad, my * cs + pad, fsz, fsz);
      }
      g.restore();
    }
    g.restore();
  }

  function openMaker() {
    buildMakerUI();
    refreshContestUI();
    mkCvSize = 0; mkLastStTf = ''; mkLastImDisp = ''; mkLastImTf = '';
    showOv('maker');
    requestAnimationFrame(drawMaker);
    if (mkDraftRestored) {
      mkDraftRestored = false;
      toast('💾 前回の途中データを復元したよ！');
    }
  }
  window.AF_openMaker = openMaker;
  window.AF_openGallery = openGallery;

  function openContestJudgeModal(fromOv) {
    buildMakerUI();
    contestBackOv = fromOv || 'title';
    const meta = $('#djMeta'), listEl = $('#djList'), pidBox = $('#djPidBox');
    const pending = isContestPendingJudge();
    const unjudged = contestEntriesCache.filter(x => !x.award);
    if (meta) {
      meta.textContent = CONTEST.name + '（締切: ' + CONTEST.period + '）｜' +
        (pending ? '⚠️ 締切超過・未選考' : '⏳ 締切間近') +
        (contestIssuesLoaded ? '（応募 ' + contestEntriesCache.length + '件／未受賞 ' + unjudged.length + '件）' : '（応募取得中…）');
    }
    if (listEl) {
      listEl.innerHTML = '';
      if (!contestIssuesLoaded) {
        const p = document.createElement('p');
        p.className = 'fine';
        p.textContent = '応募作品を読み込み中です…';
        listEl.appendChild(p);
      } else if (!contestEntriesCache.length) {
        const p = document.createElement('p');
        p.className = 'fine';
        p.textContent = '期間内のコンテスト応募作品（公式採用OK）は 0件 です。';
        listEl.appendChild(p);
      } else {
        for (const e of contestEntriesCache) {
          const item = document.createElement('div');
          item.className = 'dev-judge-item';
          const b = document.createElement('b');
          b.textContent = '#' + e.number + ' ' + e.name + (e.size ? ' (' + e.size + ')' : '');
          const sm = document.createElement('small');
          const st = e.hash && stageStatsCache[e.hash];
          const statTxt = st ? (' ｜ プレイ' + (st.p || 0) + ' / クリア' + (st.c || 0) + ' / ♥' + (st.lk || 0)) : '';
          sm.textContent = '作者: ' + e.author + ' ｜ ' + (e.award ? ('付与済み: ' + e.award.badge) : '未選考') + statTxt;
          item.appendChild(b);
          item.appendChild(sm);
          listEl.appendChild(item);
        }
      }
    }
    if (pidBox) {
      const pid = typeof window.AF_getPlayerId === 'function' ? window.AF_getPlayerId() : '';
      const pinned = typeof window.AF_hasOwnerPin === 'function' && window.AF_hasOwnerPin();
      pidBox.innerHTML = '';
      const strong = document.createElement('b');
      strong.textContent = pinned ? '🔒 運営アカウント限定ロック：有効' : '🔓 表示条件：開発モードON（テスト中）';
      const br = document.createElement('br');
      const sp = document.createElement('span');
      sp.textContent = 'あなたのID: ' + (pid || '取得中…') + (pinned ? '' : '（このIDをAntigravityへ伝えると、あなた1端末だけの完全限定ロックにできます）');
      pidBox.appendChild(strong);
      pidBox.appendChild(br);
      pidBox.appendChild(sp);
    }
    showOv('contest-judge');
  }

  let _contestUiSeq = 0;
  function refreshContestUI() {
    const open = isContestOpen();
    const hBar = $('#homeContestBar');
    if (hBar) hBar.style.display = open ? 'flex' : 'none';
    const mBar = $('#mkContestBar');
    if (mBar) mBar.style.display = open ? 'flex' : 'none';
    const pBtn = $('#bMkPost');
    if (pBtn) pBtn.textContent = open ? '📮 投稿・🏆応募' : '📮 みんなに投稿';
    const pLbl = $('#postOfficialLbl');
    if (pLbl) pLbl.textContent = open ? '🏆 コンテスト応募・公式ステージ採用OK' : '✨ 公式ステージ採用・今後のコンテスト候補OK';
    const pHint = $('#postOfficialHint');
    if (pHint) {
      pHint.textContent = open
        ? '※ ONのまま投稿すると「' + CONTEST.name + '」に応募されます！（応募者全員に参加賞 🪙5,000）'
        : '※ 許可した作品の中から、素敵なステージが「公式ステージ」や今後のコンテスト受賞作（報酬つき！）に選ばれることがあります。';
    }

    const hRem = $('#devContestRemind'), mRem = $('#mkDevJudgeRemind');
    const hideAll = () => {
      if (hRem) hRem.style.display = 'none';
      if (mRem) mRem.style.display = 'none';
    };
    const pending = isContestPendingJudge();
    const remH = contestRemainingHours();
    const soon = open && remH > 0 && remH <= 48;
    if ((!pending && !soon) || isContestRemindMutedToday()) {
      hideAll();
      return;
    }
    const seq = ++_contestUiSeq;
    const checkOwner = typeof window.AF_isOwnerAccount === 'function'
      ? window.AF_isOwnerAccount()
      : Promise.resolve(typeof save !== 'undefined' && !!save && !!save.settings && !!save.settings.dev);
    checkOwner.then(isOwner => {
      if (seq !== _contestUiSeq) return;
      if (!isOwner) { hideAll(); return; }
      const unjudgedCnt = contestEntriesCache.filter(x => !x.award).length;
      const cntTxt = contestIssuesLoaded
        ? (pending ? ('未選考の応募 ' + unjudgedCnt + '件（対象計 ' + contestEntriesCache.length + '件）') : ('現在応募 ' + contestEntriesCache.length + '件'))
        : '応募件数を確認中…';
      const fill = (el, fromOv) => {
        if (!el) return;
        el.className = 'dev-judge-bar' + (pending ? '' : ' soon');
        el.style.display = 'block';
        el.innerHTML =
          '<div class="dev-judge-top"><span>' +
            (pending ? ('⚠️【運営】' + CONTEST.name + 'が未選考です') : ('⏰【運営】' + CONTEST.name + ' 締切まであと約' + remH + '時間')) +
          '</span><span class="dev-judge-pill">' + (pending ? '選考忘れ防止' : '締切間近') + '</span></div>' +
          '<div class="dev-judge-sub">' + cntTxt + ' ｜ Antigravity に「コンテストを選考して」と伝えると選考レポート〜結果発表まで完了できます。</div>' +
          '<div class="dev-judge-btns">' +
            '<button type="button" class="dev-judge-btn" data-dj="open">📋 応募状況・手順</button>' +
            '<button type="button" class="dev-judge-btn sec" data-dj="mute">🔕 今日だけ隠す</button>' +
          '</div>';
        const ob = el.querySelector('[data-dj="open"]');
        const mb = el.querySelector('[data-dj="mute"]');
        if (ob) ob.onclick = () => { Sound.tap(); openContestJudgeModal(fromOv); };
        if (mb) mb.onclick = () => {
          Sound.tap();
          muteContestRemindToday();
          hideAll();
          toast('🔕 選考リマインダーを今日だけ隠したよ');
        };
      };
      fill(hRem, 'title');
      fill(mRem, 'maker');
    }).catch(() => { hideAll(); });
  }
  window.AF_refreshContestUI = refreshContestUI;

  // ホーム画面に「🎨 つくる」「💾 マイ作品」「📬 おしらせ」を整理スロットへ配置
  buildMakerUI();
  const topAlerts = document.querySelector('#homeTopAlerts');
  const updBox = document.querySelector('#homeUpdateBox');
  if (!$('#devContestRemind')) {
    if (topAlerts) topAlerts.insertAdjacentHTML('beforeend', '<div class="dev-judge-bar" id="devContestRemind" style="display:none"></div>');
    else if (updBox) updBox.insertAdjacentHTML('afterend', '<div class="dev-judge-bar" id="devContestRemind" style="display:none"></div>');
  }
  const createRow = document.querySelector('#homeCreateRow') || document.querySelector('.mrow');
  const noticeSlot = document.querySelector('#homeNoticeSlot');
  const mrow = document.querySelector('.mrow');
  if (createRow) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'bMMake';
    btn.innerHTML = '<i>🎨</i>つくる';
    btn.addEventListener('click', () => { Sound.tap(); openMaker(); });
    createRow.appendChild(btn);

    const gbtn = document.createElement('button');
    gbtn.type = 'button';
    gbtn.id = 'bMGal';
    gbtn.innerHTML = '<i>💾</i>マイ作品';
    gbtn.addEventListener('click', () => { Sound.tap(); openGallery(); });
    createRow.appendChild(gbtn);
  }
  if (noticeSlot || mrow) {
    const cb = document.createElement('div');
    cb.id = 'homeContestBar';
    cb.className = 'contest-bar contest-home';
    cb.style.display = isContestOpen() ? 'flex' : 'none';
    cb.innerHTML = '<div><b>' + CONTEST.title + '</b><small>' + CONTEST.period + ' · 参加賞 🪙5,000</small><small>①つくる → ②「📮 投稿・🏆応募」でかんたん応募！</small></div><span>参加方法</span>';
    cb.addEventListener('click', () => { Sound.tap(); openContestGuide('title'); });

    const ib = document.createElement('button');
    ib.type = 'button';
    ib.id = 'bMInbox';
    ib.className = 'inbox-btn-home';
    ib.innerHTML = '📬 おしらせ・受賞メール<em class="dot" id="inboxDot"></em>';
    ib.addEventListener('click', () => { Sound.tap(); if (window.AF_openInbox) window.AF_openInbox(); });

    if (noticeSlot) {
      noticeSlot.appendChild(cb);
      noticeSlot.appendChild(ib);
    } else if (mrow) {
      mrow.insertAdjacentElement('beforebegin', cb);
      mrow.insertAdjacentElement('beforebegin', ib);
    }
  }

  seedOfficialNews();
  updateInboxBadge();
  refreshContestUI();

  // 起動時に運営からのお知らせ・コンテスト受賞チェック
  setTimeout(async () => {
    try {
      const [stRes, ntRes] = await Promise.all([fetch(ISSUES_API), fetch(NOTICE_ISSUES_API)]);
      if (ntRes && ntRes.ok) syncNoticeIssues(await ntRes.json());
      if (stRes && stRes.ok) await checkContestAwards(await stRes.json());
      refreshContestUI();
    } catch (e) {}
  }, 1200);

  // URL に ?stage=... または ?p=... があればそのオリジナルステージを起動
  const sp = new URLSearchParams(location.search);
  const stParam = sp.get('stage');
  const pParam = sp.get('p');
  if (stParam) {
    (async () => {
      const art = await decodeCustomStage(stParam);
      if (art) {
        setTimeout(() => loadCustomLevel(art), 50);
      } else {
        setTimeout(() => {
          $('#stImpTitle').textContent = '⚠️ ステージURLが途中で切れています';
          $('#stImpDesc').innerHTML = 'LINEなどでは長いURLが途中で切れてしまい、ステージを正しく開けないことがあります。<br>送信された<b>メッセージ全体</b>（またはURL全体）をコピーして下に貼り付けると遊べます！';
          $('#stImpTxt').value = '';
          showOv('stageerr');
        }, 80);
      }
    })();
  } else if (pParam && /^\d{1,7}$/.test(pParam)) {
    (async () => {
      const art = await fetchStageByIssueNum(pParam);
      if (art) {
        setTimeout(() => loadCustomLevel(art), 50);
      } else {
        setTimeout(() => { toast('ステージが見つかりませんでした'); }, 120);
      }
    })();
  }
})();

AF_LOADED.push('maker.js');
