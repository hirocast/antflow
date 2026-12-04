// File: worker/index.js
// Cloudflare Workers: アントフロー 無登録1タップ投稿中継API

const REPO_OWNER = 'hirocast';
const REPO_NAME = 'antflow';
const SITE_URL = 'https://hirocast.github.io/antflow/';
const RATE_LIMIT_SEC = 60;
const BURST_WINDOW_MS = 60 * 1000;
const BURST_MAX_REQ = 24;

const FORBIDDEN_KEYS = new Set([
  '__proto__', 'constructor', 'prototype', 'toString', 'valueOf', 'hasOwnProperty'
]);

const NG_WORDS = [
  '死ね', 'しね', '殺す', 'ころす', 'バカ', 'ばか', 'アホ', 'あほ', 'クズ', 'くず',
  'キモ', 'きも', 'うざ', 'ウザ', 'ちん', 'まん', 'せっくす', 'セックス', 'エロ', 'えろ',
  'アダルト', '暴力', '薬物', '大麻', 'fuck', 'shit', 'bitch', 'porn', 'sex', 'nude'
];

// Isolate内インメモリレート制限ストア（*.workers.dev では caches.default が no-op になるため）
// env.RATE_LIMIT_KV がバインドされている場合は KV も併用する
const MEM_RL = new Map();
const MEM_BURST = new Map();
const MEM_RL_MAX = 4000;
let STATS_CACHE = { stats: null, exp: 0 };
let STAGE_HASH_CACHE = { set: null, exp: 0 };
const STAGE_HASH_TTL_MS = 5 * 60 * 1000;
const STATS_MEM_TTL_MS = 15 * 1000;
const STATS_KV_TTL_SEC = 60;

function sweepMap(map, now) {
  if (map.size < MEM_RL_MAX) return;
  for (const [k, exp] of map) {
    const t = typeof exp === 'number' ? exp : (exp && exp.resetAt) || 0;
    if (t <= now) map.delete(k);
  }
  while (map.size >= MEM_RL_MAX) {
    const first = map.keys().next().value;
    if (first === undefined) break;
    map.delete(first);
  }
}

async function rlHas(env, key) {
  const now = Date.now();
  const exp = MEM_RL.get(key);
  if (exp !== undefined) {
    if (exp > now) return true;
    MEM_RL.delete(key);
  }
  if (env && env.RATE_LIMIT_KV) {
    try {
      const v = await env.RATE_LIMIT_KV.get(key);
      if (v !== null) return true;
    } catch {}
  }
  return false;
}

async function rlSet(env, key, ttlSec) {
  const now = Date.now();
  sweepMap(MEM_RL, now);
  MEM_RL.set(key, now + ttlSec * 1000);
  if (env && env.RATE_LIMIT_KV) {
    try {
      await env.RATE_LIMIT_KV.put(key, '1', { expirationTtl: Math.max(60, ttlSec) });
    } catch {}
  }
}

async function rlDel(env, key) {
  MEM_RL.delete(key);
  if (env && env.RATE_LIMIT_KV) {
    try {
      await env.RATE_LIMIT_KV.delete(key);
    } catch {}
  }
}

function checkBurstLimit(ip) {
  const now = Date.now();
  sweepMap(MEM_BURST, now);
  const key = String(ip || 'unknown');
  const cur = MEM_BURST.get(key);
  if (!cur || cur.resetAt <= now) {
    MEM_BURST.set(key, { count: 1, resetAt: now + BURST_WINDOW_MS });
    return false;
  }
  cur.count += 1;
  return cur.count > BURST_MAX_REQ;
}

function safeDict(raw) {
  const out = Object.create(null);
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out;
  for (const [k, v] of Object.entries(raw)) {
    if (!FORBIDDEN_KEYS.has(k)) out[k] = v;
  }
  return out;
}

function hasNgWord(str) {
  const raw = String(str || '');
  const s = raw.normalize('NFKC');
  if (/https?:\/\/|www\.|[a-z0-9-]+\.[a-z]{2,12}(?=[/?#:\s\u3000)）\]」】]|$)|[@＠]/i.test(s)) return true;
  const norm = s.toLowerCase().replace(/[\s\u3000\u200B-\u200D\uFEFF]/g, '');
  return NG_WORDS.some(w => norm.includes(w));
}

function isReservedAuthor(str) {
  const norm = String(str || '').normalize('NFKC').toLowerCase().replace(/[\s\u3000\u200B-\u200D\uFEFF]/g, '');
  return /(hirocast|antflow|公式|運営|管理者|admin|official|moderator|staff)/.test(norm);
}

function cleanMdLine(v, max) {
  let s = String(v || '')
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '')
    .replace(/[\r\n]+/g, ' ')
    .replace(/```+/g, "'''")
    .replace(/@(?=[A-Za-z0-9_-])/g, '＠')
    .replace(/\]\s*\(/g, '] (')
    .replace(/[<>`\[\]]/g, '');
  let prev;
  do {
    prev = s;
    s = s.replace(/<!--|-->|<\/?details\b[^>]*>/gi, '');
  } while (s !== prev);
  return s.trim().slice(0, max);
}

function cleanMdBlock(v, max) {
  let s = String(v || '')
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '')
    .replace(/\r\n?/g, '\n')
    .replace(/```+/g, "'''")
    .replace(/@(?=[A-Za-z0-9_-])/g, '＠')
    .replace(/\]\s*\(/g, '] (')
    .replace(/</g, '＜')
    .replace(/>/g, '＞');
  let prev;
  do {
    prev = s;
    s = s.replace(/<!--|-->|<\/?details\b[^>]*>/gi, '');
  } while (s !== prev);
  return s.trim().slice(0, max);
}

function clampInt(val, min, max, fallback) {
  const n = Math.round(Number(val));
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, n));
}

function getAllowedOrigins(env) {
  return (env.ALLOWED_ORIGINS || 'https://hirocast.github.io')
    .split(',')
    .map(s => s.trim())
    .filter(Boolean);
}

function isAllowedOrigin(origin, env) {
  if (!origin) return false;
  const allowed = getAllowedOrigins(env);
  if (allowed.includes('*')) return true;
  return allowed.some(a => {
    if (origin === a) return true;
    if ((a === 'http://localhost' || a === 'http://127.0.0.1') && origin.startsWith(a + ':')) {
      const port = origin.slice(a.length + 1);
      return /^\d{1,5}$/.test(port);
    }
    return false;
  });
}

function corsHeaders(request, env) {
  const origin = request.headers.get('Origin') || '';
  const headers = {
    'Vary': 'Origin',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Max-Age': '86400'
  };
  if (isAllowedOrigin(origin, env)) {
    headers['Access-Control-Allow-Origin'] = origin;
  }
  return headers;
}

function jsonRes(data, status, headers) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'X-Content-Type-Options': 'nosniff',
      'Cache-Control': 'no-store',
      ...headers
    }
  });
}

async function parseJsonPost(request, env, cors, maxBytes) {
  const origin = request.headers.get('Origin') || '';
  if (!isAllowedOrigin(origin, env)) {
    return { errorRes: jsonRes({ ok: false, error: '許可されていない送信元です' }, 403, cors) };
  }
  const ct = (request.headers.get('Content-Type') || '').toLowerCase();
  if (!ct.startsWith('application/json')) {
    return { errorRes: jsonRes({ ok: false, error: 'Content-Type must be application/json' }, 415, cors) };
  }
  const cl = Number(request.headers.get('Content-Length'));
  if (Number.isFinite(cl) && cl > maxBytes) {
    return { errorRes: jsonRes({ ok: false, error: '送信データが大きすぎます' }, 413, cors) };
  }
  let text;
  try {
    text = await request.text();
  } catch {
    return { errorRes: jsonRes({ ok: false, error: 'Invalid body' }, 400, cors) };
  }
  if (new TextEncoder().encode(text).length > maxBytes) {
    return { errorRes: jsonRes({ ok: false, error: '送信データが大きすぎます' }, 413, cors) };
  }
  try {
    const body = JSON.parse(text);
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      return { errorRes: jsonRes({ ok: false, error: 'Invalid JSON' }, 400, cors) };
    }
    return { body };
  } catch {
    return { errorRes: jsonRes({ ok: false, error: 'Invalid JSON' }, 400, cors) };
  }
}

function validateImageDataUrl(rawImg) {
  const m = /^data:image\/(jpeg|jpg|png|webp);base64,([A-Za-z0-9+/=]+)$/.exec(rawImg);
  if (!m) return false;
  const fmt = m[1];
  const b64 = m[2];
  if (b64.length < 16) return false;
  let head;
  try {
    // 先頭16バイト相当の Base64（24文字）をデコードしてマジックバイトを検証
    const bin = atob(b64.slice(0, 24));
    head = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) head[i] = bin.charCodeAt(i);
  } catch {
    return false;
  }
  if (head.length < 12) return false;
  if (fmt === 'jpeg' || fmt === 'jpg') {
    return head[0] === 0xFF && head[1] === 0xD8 && head[2] === 0xFF;
  }
  if (fmt === 'png') {
    return head[0] === 0x89 && head[1] === 0x50 && head[2] === 0x4E && head[3] === 0x47 &&
      head[4] === 0x0D && head[5] === 0x0A && head[6] === 0x1A && head[7] === 0x0A;
  }
  if (fmt === 'webp') {
    return head[0] === 0x52 && head[1] === 0x49 && head[2] === 0x46 && head[3] === 0x46 &&
      head[8] === 0x57 && head[9] === 0x45 && head[10] === 0x42 && head[11] === 0x50;
  }
  return false;
}

async function checkRateLimit(env, ip, token) {
  if (await rlHas(env, 'post:ip:' + (ip || 'unknown'))) {
    return '連続投稿制限：少し待ってから投稿してね';
  }
  if (await rlHas(env, 'post:tok:' + token.slice(0, 64))) {
    return '同じ作品は連続で投稿できません';
  }
  return '';
}

async function recordRateLimit(env, ip, token) {
  await rlSet(env, 'post:ip:' + (ip || 'unknown'), RATE_LIMIT_SEC);
  await rlSet(env, 'post:tok:' + token.slice(0, 64), 600);
}

const ANON_ADJ = ['Sweet','Star','Sunny','Happy','Fluffy','Cozy','Mint','Choco','Berry','Peach','Lemon','Apple','Melon','Honey','Milk','Sugar','Moon','Sky','Cloud','Rain','Snow','Sakura','Mochi','Magic','Lucky','Cute','Tiny','Bouncy','Dreamy','Spark','Ruby','Pearl'];
const ANON_NOUN = ['Ant','Cat','Bear','Fox','Bunny','Panda','Koala','Frog','Duck','Owl','Seal','Puppy','Kitty','Candy','Donut','Cake','Cookie','Tart','Waffle','Puff','Macaron','Mochi','Berry','Melon','Cloud','Star','Heart','Ribbon','Bell','Leaf','Drop','Pony'];
async function makeAnonName(env, ip, clientAnon) {
  const ca = String(clientAnon || '').trim().slice(0, 16);
  if (/^[A-Za-z]{4,13}#\d{2}$/.test(ca) && !hasNgWord(ca)) return ca;
  const enc = new TextEncoder();
  let arr;
  if (env && env.ANON_SECRET) {
    const key = await crypto.subtle.importKey(
      'raw', enc.encode(String(env.ANON_SECRET)),
      { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']
    );
    const sig = await crypto.subtle.sign('HMAC', key, enc.encode(String(ip || 'unknown')));
    arr = new Uint8Array(sig);
  } else {
    const digest = await crypto.subtle.digest('SHA-256', enc.encode('antflow-anon:' + String(ip || 'unknown')));
    arr = new Uint8Array(digest);
  }
  const a = ANON_ADJ[arr[0] % ANON_ADJ.length];
  const n = ANON_NOUN[arr[1] % ANON_NOUN.length];
  const num = ((arr[2] << 8) | arr[3]) % 90 + 10;
  return a + n + '#' + num;
}

function fromB64UrlBytes(str) {
  let s = String(str || '').trim().replace(/-/g, '+').replace(/_/g, '/');
  while (s.length % 4) s += '=';
  const bin = atob(s);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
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
        throw new Error('Decompressed payload too large');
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

function calcStageContentHash(grid, w, h) {
  let h1 = 2166136261 >>> 0;
  const mix = v => { h1 ^= (v & 255); h1 = Math.imul(h1, 16777619) >>> 0; };
  mix(w); mix(h);
  for (let i = 0; i < grid.length; i++) mix(grid[i] + 2);
  return ('00000000' + h1.toString(16)).slice(-8);
}

function checkStageMetaNg(meta) {
  if (!meta || typeof meta !== 'object') return false;
  const t = meta.t || (meta.hi || meta.p || meta.c || meta.j || meta.q ? meta : null);
  if (t && typeof t === 'object') {
    for (const k of ['hi', 'p', 'c', 'j', 'q']) {
      if (Array.isArray(t[k]) && t[k].some(s => hasNgWord(String(s || '')))) return true;
    }
  }
  return false;
}

async function verifyStageToken(token) {
  try {
    const bytes = fromB64UrlBytes(token);
    if (bytes.length < 6) return { ok: false, error: '作品データが短すぎます' };
    const ver = bytes[0];
    let W = 0, H = 0, name = '', grid = null, meta = null;
    if (ver === 1 || ver === 4) {
      W = bytes[1]; H = bytes[2];
      const nLen = bytes[3];
      if (W < 8 || W > 64 || H < 8 || H > 64) return { ok: false, error: '盤面サイズが不正です' };
      const hdrMin = ver === 4 ? 6 + nLen : 4 + nLen;
      if (hdrMin >= bytes.length) return { ok: false, error: '作品データが壊れています' };
      name = new TextDecoder().decode(bytes.slice(4, 4 + nLen));
      let p = 4 + nLen;
      if (ver === 4) {
        const tLen = bytes[4 + nLen] | (bytes[5 + nLen] << 8);
        const tStart = 6 + nLen, tEnd = tStart + tLen;
        if (tEnd >= bytes.length) return { ok: false, error: '作品メタデータが壊れています' };
        if (tLen > 0) meta = JSON.parse(new TextDecoder().decode(bytes.slice(tStart, tEnd)));
        p = tEnd;
      }
      grid = new Int8Array(W * H).fill(-1);
      let idx = 0;
      for (; p + 1 < bytes.length && idx < grid.length; p += 2) {
        const val = bytes[p] - 1, cnt = bytes[p + 1];
        if (val < -1 || val >= 21 || cnt < 1) return { ok: false, error: '作品データが不正です' };
        for (let k = 0; k < cnt && idx < grid.length; k++) grid[idx++] = val;
      }
      if (idx !== grid.length || p !== bytes.length) return { ok: false, error: '作品データが途中で切れています' };
    } else if (ver === 2 || ver === 3) {
      if (typeof DecompressionStream !== 'function') return { ok: false, error: '未対応のデータ形式です' };
      const raw = await inflateRawBytes(bytes.slice(1));
      if (raw.length < (ver === 3 ? 6 : 4)) return { ok: false, error: '作品データが壊れています' };
      W = raw[0]; H = raw[1];
      const nLen = raw[2];
      if (W < 8 || W > 64 || H < 8 || H > 64) return { ok: false, error: '盤面サイズが不正です' };
      let off = 3 + nLen;
      if (off >= raw.length) return { ok: false, error: '作品データが壊れています' };
      name = new TextDecoder().decode(raw.slice(3, 3 + nLen));
      if (ver === 3) {
        if (5 + nLen >= raw.length) return { ok: false, error: '作品データが壊れています' };
        const tLen = raw[3 + nLen] | (raw[4 + nLen] << 8);
        const tStart = 5 + nLen;
        off = tStart + tLen;
        if (off >= raw.length) return { ok: false, error: '作品メタデータが壊れています' };
        if (tLen > 0) meta = JSON.parse(new TextDecoder().decode(raw.slice(tStart, off)));
      }
      if (raw.length !== off + W * H) return { ok: false, error: '作品データのサイズが一致しません' };
      grid = new Int8Array(W * H);
      for (let i = 0; i < grid.length; i++) {
        const val = raw[off + i] - 1;
        if (val < -1 || val >= 21) return { ok: false, error: '作品データが不正です' };
        grid[i] = val;
      }
    } else {
      return { ok: false, error: '未対応の作品データ形式です' };
    }
    let total = 0;
    for (let k = 0; k < grid.length; k++) if (grid[k] >= 0) total++;
    if (total < 4) return { ok: false, error: 'キャンディは4マス以上必要です' };
    if (hasNgWord(name) || checkStageMetaNg(meta)) {
      return { ok: false, error: '作品名やセリフに使えない言葉やURLが入っています' };
    }
    return { ok: true, w: W, h: H, contentHash: calcStageContentHash(grid, W, H) };
  } catch {
    return { ok: false, error: '作品データを読み取れませんでした' };
  }
}

function verifyBgmToken(token) {
  try {
    const bytes = fromB64UrlBytes(token);
    if (bytes.length < 4 || bytes.length > 16000) return { ok: false, error: 'BGMデータが不正です' };
    const min = JSON.parse(new TextDecoder().decode(bytes));
    if (!min || typeof min !== 'object' || !Array.isArray(min.r) || !min.r.length || min.r.length > 8) {
      return { ok: false, error: 'BGMデータ形式が正しくありません' };
    }
    if (hasNgWord(min.n || '')) {
      return { ok: false, error: '曲名に使えない言葉やURLが入っています' };
    }
    for (const rb of min.r) {
      if (rb && rb.l && hasNgWord(String(rb.l))) {
        return { ok: false, error: '歌詞に使えない言葉やURLが入っています' };
      }
    }
    return {
      ok: true,
      bpm: clampInt(min.b, 70, 170, 116),
      bars: clampInt(min.r.length, 1, 8, 2)
    };
  } catch {
    return { ok: false, error: 'BGMデータを読み取れませんでした' };
  }
}

async function checkDuplicateIssue(env, kind, token, contentHash) {
  try {
    const lbl = kind === 'bgm' ? 'bgm-post' : 'stage-post';
    const res = await fetch(`https://api.github.com/repos/${REPO_OWNER}/${REPO_NAME}/issues?labels=${lbl}&state=open&per_page=100`, {
      headers: {
        'Authorization': `Bearer ${env.GITHUB_TOKEN}`,
        'Accept': 'application/vnd.github+json',
        'User-Agent': 'antflow-post-worker'
      }
    });
    if (!res.ok) return '';
    const issues = await res.json();
    if (!Array.isArray(issues)) return '';
    const pat = kind === 'bgm' ? /[?&]bgm=([A-Za-z0-9_-]+)/ : /[?&]stage=([A-Za-z0-9_-]+)/;
    const kindHeader = kind === 'bgm' ? '### オリジナルBGM投稿' : '### オリジナルステージ投稿';
    for (const iss of issues) {
      const b = iss.body || '';
      const tm = b.match(pat);
      if (tm && tm[1] === token) {
        return 'すでに同じ作品が投稿されています';
      }
      if (contentHash && b.includes(kindHeader)) {
        const hm = b.match(/^- 内容ID:\s*([A-Za-z0-9_-]+)/m);
        if (hm && hm[1] === contentHash) {
          return 'まったく同じ内容の作品がすでに投稿されています（少しアレンジしてみてね！）';
        }
      }
    }
  } catch {}
  return '';
}

async function handleTalkLike(request, env, cors) {
  const { body, errorRes } = await parseJsonPost(request, env, cors, 4096);
  if (errorRes) return errorRes;

  const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
  if (checkBurstLimit(ip)) {
    return jsonRes({ ok: false, error: 'アクセスが集中しています。少し待ってね' }, 429, cors);
  }

  const talk = cleanMdLine(body.talk, 60).replace(/[|\\[\]]/g, '').trim();
  const delta = body.delta === -1 ? -1 : 1;
  if (!talk || talk.length < 2 || FORBIDDEN_KEYS.has(talk) || hasNgWord(talk)) {
    return jsonRes({ ok: false, error: 'Invalid talk' }, 400, cors);
  }

  const lkKey = 'like:' + ip + ':' + talk;
  if (delta === 1) {
    if (await rlHas(env, lkKey)) {
      return jsonRes({ ok: true, skipped: true }, 200, cors);
    }
    await rlSet(env, lkKey, 86400);
  } else {
    // いいね記録がないIPからの不正減算を拒否
    if (!(await rlHas(env, lkKey))) {
      return jsonRes({ ok: true, skipped: true }, 200, cors);
    }
    const ulKey = 'unlike:' + ip + ':' + talk;
    if (await rlHas(env, ulKey)) {
      return jsonRes({ ok: true, skipped: true }, 200, cors);
    }
    await rlDel(env, lkKey);
    await rlSet(env, ulKey, 60);
  }

  const ghHeaders = {
    'Authorization': `Bearer ${env.GITHUB_TOKEN}`,
    'Accept': 'application/vnd.github+json',
    'User-Agent': 'antflow-post-worker',
    'Content-Type': 'application/json'
  };
  const listRes = await fetch(`https://api.github.com/repos/${REPO_OWNER}/${REPO_NAME}/issues?labels=talk-likes&state=open&per_page=1`, { headers: ghHeaders });
  if (!listRes.ok) return jsonRes({ ok: false, error: 'GitHub read failed' }, 502, cors);
  const existing = await listRes.json();
  const iss = Array.isArray(existing) && existing[0] ? existing[0] : null;

  let counts = Object.create(null);
  if (iss && iss.body) {
    const m = iss.body.match(/<!--\s*LIKES_JSON:([\s\S]*?)-->/);
    if (m) {
      try { counts = safeDict(JSON.parse(m[1])); } catch {}
    }
  }
  const isNewKey = !Object.prototype.hasOwnProperty.call(counts, talk);
  if (delta > 0 && isNewKey) {
    const newTalkCd = 'talk-new:ip:' + ip;
    if (await rlHas(env, newTalkCd)) {
      return jsonRes({ ok: true, skipped: true }, 200, cors);
    }
    await rlSet(env, newTalkCd, 15);
  }
  const next = Math.max(0, (Number(counts[talk]) || 0) + delta);
  if (next > 0) counts[talk] = next;
  else delete counts[talk];

  const sorted = Object.entries(counts).filter(([k, c]) => !FORBIDDEN_KEYS.has(k) && Number(c) > 0).sort((a, b) => b[1] - a[1]).slice(0, 500);
  const compact = Object.fromEntries(sorted);

  let md = '### 💬 人気のセリフ ランキング（自動集計）\n';
  md += '<!-- LIKES_JSON:' + JSON.stringify(compact) + ' -->\n\n';
  md += '| 順位 | いいね | セリフ |\n| --- | ---: | --- |\n';
  sorted.slice(0, 100).forEach(([t, c], i) => { md += `| ${i + 1} | ${c} | ${cleanMdLine(t, 60).replace(/\|/g, '')} |\n`; });

  let wRes = null;
  if (iss) {
    wRes = await fetch(`https://api.github.com/repos/${REPO_OWNER}/${REPO_NAME}/issues/${iss.number}`, {
      method: 'PATCH',
      headers: ghHeaders,
      body: JSON.stringify({ body: md })
    });
  } else if (delta > 0) {
    wRes = await fetch(`https://api.github.com/repos/${REPO_OWNER}/${REPO_NAME}/issues`, {
      method: 'POST',
      headers: ghHeaders,
      body: JSON.stringify({ title: '[集計] 人気のセリフ ランキング', labels: ['talk-likes'], body: md })
    });
  }
  if (wRes && !wRes.ok) return jsonRes({ ok: false, error: 'GitHub write failed' }, 502, cors);
  return jsonRes({ ok: true, count: next }, 200, cors);
}

async function readStageStatsIssue(ghHeaders) {
  const listRes = await fetch(`https://api.github.com/repos/${REPO_OWNER}/${REPO_NAME}/issues?labels=stage-stats&state=open&per_page=1`, { headers: ghHeaders });
  if (!listRes.ok) return { ok: false, iss: null, stats: Object.create(null) };
  const existing = await listRes.json();
  const iss = Array.isArray(existing) && existing[0] ? existing[0] : null;
  let stats = Object.create(null);
  if (iss && iss.body) {
    const m = iss.body.match(/<!--\s*STAGE_STATS_JSON:([\s\S]*?)-->/);
    if (m) {
      try { stats = safeDict(JSON.parse(m[1])); } catch {}
    }
  }
  return { ok: true, iss, stats };
}

async function readOfficialStatsIssue(ghHeaders) {
  const listRes = await fetch(`https://api.github.com/repos/${REPO_OWNER}/${REPO_NAME}/issues?labels=official-stage-stats&state=open&per_page=1`, { headers: ghHeaders });
  if (!listRes.ok) return { ok: false, iss: null, stats: Object.create(null) };
  const existing = await listRes.json();
  const iss = Array.isArray(existing) && existing[0] ? existing[0] : null;
  let stats = Object.create(null);
  if (iss && iss.body) {
    const m = iss.body.match(/<!--\s*OFFICIAL_STATS_JSON:([\s\S]*?)-->/);
    if (m) {
      try { stats = safeDict(JSON.parse(m[1])); } catch {}
    }
  }
  return { ok: true, iss, stats };
}

async function saveStatsCache(env, stats) {
  STATS_CACHE = { stats, exp: Date.now() + STATS_MEM_TTL_MS };
  if (env && env.RATE_LIMIT_KV) {
    try {
      await env.RATE_LIMIT_KV.put('cache:stage-stats', JSON.stringify(stats), { expirationTtl: STATS_KV_TTL_SEC });
    } catch {}
  }
}

async function getValidStageHashes(env) {
  const now = Date.now();
  if (STAGE_HASH_CACHE.set && STAGE_HASH_CACHE.exp > now) return STAGE_HASH_CACHE.set;
  if (env && env.RATE_LIMIT_KV) {
    try {
      const kvRaw = await env.RATE_LIMIT_KV.get('cache:stage-hashes', 'json');
      if (Array.isArray(kvRaw)) {
        const s = new Set(kvRaw);
        STAGE_HASH_CACHE = { set: s, exp: now + STAGE_HASH_TTL_MS };
        return s;
      }
    } catch {}
  }
  try {
    const res = await fetch(`https://api.github.com/repos/${REPO_OWNER}/${REPO_NAME}/issues?labels=stage-post&state=open&per_page=100`, {
      headers: {
        'Authorization': `Bearer ${env.GITHUB_TOKEN}`,
        'Accept': 'application/vnd.github+json',
        'User-Agent': 'antflow-post-worker'
      }
    });
    if (!res.ok) return null;
    const issues = await res.json();
    if (!Array.isArray(issues)) return null;
    const s = new Set();
    for (const iss of issues) {
      const hm = String(iss.body || '').match(/^- 内容ID:\s*([A-Za-z0-9_-]+)/m);
      if (hm) s.add(hm[1]);
    }
    STAGE_HASH_CACHE = { set: s, exp: now + STAGE_HASH_TTL_MS };
    if (env && env.RATE_LIMIT_KV) {
      try {
        await env.RATE_LIMIT_KV.put('cache:stage-hashes', JSON.stringify([...s]), { expirationTtl: 300 });
      } catch {}
    }
    return s;
  } catch {
    return null;
  }
}

async function addValidStageHash(env, hash) {
  if (!hash) return;
  if (STAGE_HASH_CACHE.set) STAGE_HASH_CACHE.set.add(hash);
  if (env && env.RATE_LIMIT_KV) {
    try { await env.RATE_LIMIT_KV.delete('cache:stage-hashes'); } catch {}
  }
}

async function handleStageStatsGet(request, env, cors) {
  const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
  if (checkBurstLimit(ip)) {
    return jsonRes({ ok: false, error: 'アクセスが集中しています。少し待ってね' }, 429, cors);
  }
  const now = Date.now();
  if (STATS_CACHE.stats && STATS_CACHE.exp > now) {
    return jsonRes({ ok: true, stats: STATS_CACHE.stats }, 200, { ...cors, 'Cache-Control': 'public, max-age=15' });
  }
  if (env && env.RATE_LIMIT_KV) {
    try {
      const kvStats = await env.RATE_LIMIT_KV.get('cache:stage-stats', 'json');
      if (kvStats && typeof kvStats === 'object') {
        const clean = safeDict(kvStats);
        STATS_CACHE = { stats: clean, exp: now + STATS_MEM_TTL_MS };
        return jsonRes({ ok: true, stats: clean }, 200, { ...cors, 'Cache-Control': 'public, max-age=15' });
      }
    } catch {}
  }
  const ghHeaders = {
    'Authorization': `Bearer ${env.GITHUB_TOKEN}`,
    'Accept': 'application/vnd.github+json',
    'User-Agent': 'antflow-post-worker'
  };
  const { ok, stats } = await readStageStatsIssue(ghHeaders);
  if (!ok) return jsonRes({ ok: false, error: 'GitHub read failed' }, 502, cors);
  await saveStatsCache(env, stats);
  return jsonRes({ ok: true, stats }, 200, { ...cors, 'Cache-Control': 'public, max-age=15' });
}

async function handleStageStatPost(request, env, cors) {
  const { body, errorRes } = await parseJsonPost(request, env, cors, 4096);
  if (errorRes) return errorRes;

  const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
  if (checkBurstLimit(ip)) {
    return jsonRes({ ok: false, error: 'アクセスが集中しています。少し待ってね' }, 429, cors);
  }

  const hash = String(body.hash || '').trim();
  const event = String(body.event || '').trim();
  const sec = Number(body.sec);
  const label = cleanMdLine(String(body.label || ''), 40).replace(/\|/g, '');
  if (!/^[A-Za-z0-9_-]{6,32}$/.test(hash) || FORBIDDEN_KEYS.has(hash)) {
    return jsonRes({ ok: false, error: 'Invalid hash' }, 400, cors);
  }
  if (!['play', 'clear', 'like', 'unlike', 'up', 'down'].includes(event)) {
    return jsonRes({ ok: false, error: 'Invalid event' }, 400, cors);
  }

  const isOfficial = /^official_[1-9]\d{0,3}$/.test(hash);
  if (isOfficial && !['like', 'unlike', 'up', 'down'].includes(event)) {
    return jsonRes({ ok: false, error: 'Invalid official event' }, 400, cors);
  }
  if (!isOfficial) {
    const validHashes = await getValidStageHashes(env);
    if (validHashes && !validHashes.has(hash)) {
      return jsonRes({ ok: false, error: 'Unknown stage hash' }, 404, cors);
    }
  }

  // クライアント自己申告の clientId ではなく IP ベースでレート制限・重複防止を行う
  const actor = ip;
  if (event === 'play') {
    const cdKey = 'st-play-cd:' + actor + ':' + hash;
    if (await rlHas(env, cdKey)) return jsonRes({ ok: true, skipped: true }, 200, cors);
    await rlSet(env, cdKey, 10);
  } else if (event === 'clear') {
    const cdKey = 'st-clr-cd:' + actor + ':' + hash;
    if (await rlHas(env, cdKey)) return jsonRes({ ok: true, skipped: true }, 200, cors);
    await rlSet(env, cdKey, 10);
  } else if (event === 'like') {
    const lkKey = 'st-like:' + actor + ':' + hash;
    if (await rlHas(env, lkKey)) return jsonRes({ ok: true, skipped: true }, 200, cors);
    await rlSet(env, lkKey, 86400);
  } else if (event === 'unlike') {
    const lkKey = 'st-like:' + actor + ':' + hash;
    if (!(await rlHas(env, lkKey))) return jsonRes({ ok: true, skipped: true }, 200, cors);
    const ulKey = 'st-unlike-cd:' + actor + ':' + hash;
    if (await rlHas(env, ulKey)) return jsonRes({ ok: true, skipped: true }, 200, cors);
    await rlDel(env, lkKey);
    await rlSet(env, ulKey, 60);
  } else if (event === 'up' || event === 'down') {
    const vKey = 'st-vote:' + actor + ':' + hash;
    if (await rlHas(env, vKey)) return jsonRes({ ok: true, skipped: true }, 200, cors);
    await rlSet(env, vKey, 86400);
  }

  let isUniquePlay = false;
  if (event === 'play') {
    const uKey = 'st-uniq:' + actor + ':' + hash;
    if (!(await rlHas(env, uKey))) {
      isUniquePlay = true;
      await rlSet(env, uKey, 86400);
    }
  }

  const ghHeaders = {
    'Authorization': `Bearer ${env.GITHUB_TOKEN}`,
    'Accept': 'application/vnd.github+json',
    'User-Agent': 'antflow-post-worker',
    'Content-Type': 'application/json'
  };

  if (isOfficial) {
    const { ok, iss, stats } = await readOfficialStatsIssue(ghHeaders);
    if (!ok) return jsonRes({ ok: false, error: 'GitHub read failed' }, 502, cors);
    const prev = (stats[hash] && typeof stats[hash] === 'object') ? stats[hash] : {};
    const cur = {
      l: label || String(prev.l || ''),
      lk: Number(prev.lk) || 0,
      up: Number(prev.up) || 0,
      dn: Number(prev.dn) || 0
    };
    if (event === 'like') cur.lk += 1;
    else if (event === 'unlike') cur.lk = Math.max(0, cur.lk - 1);
    else if (event === 'up') cur.up += 1;
    else if (event === 'down') cur.dn += 1;
    stats[hash] = cur;

    const entries = Object.entries(stats)
      .filter(([k]) => /^official_[1-9]\d{0,3}$/.test(k))
      .sort((a, b) => ((b[1].up || 0) + (b[1].dn || 0) + (b[1].lk || 0)) - ((a[1].up || 0) + (a[1].dn || 0) + (a[1].lk || 0)))
      .slice(0, 300);
    const compact = Object.fromEntries(entries);
    let md = '### 📊 公式ステージ評価（自動集計）\n';
    md += '<!-- OFFICIAL_STATS_JSON:' + JSON.stringify(compact) + ' -->\n\n';
    md += '| ステージ | ID | いいね | 👍 | 👎 | 好評価率 |\n| --- | --- | ---: | ---: | ---: | ---: |\n';
    entries.slice(0, 200).forEach(([h, s]) => {
      const totV = (s.up || 0) + (s.dn || 0);
      const rate = totV > 0 ? Math.round(100 * (s.up || 0) / totV) + '%' : '-';
      md += `| ${cleanMdLine(s.l || h, 40).replace(/\|/g, '')} | ${h} | ${s.lk || 0} | ${s.up || 0} | ${s.dn || 0} | ${rate} |\n`;
    });

    let wRes;
    if (iss) {
      wRes = await fetch(`https://api.github.com/repos/${REPO_OWNER}/${REPO_NAME}/issues/${iss.number}`, {
        method: 'PATCH',
        headers: ghHeaders,
        body: JSON.stringify({ body: md })
      });
    } else {
      wRes = await fetch(`https://api.github.com/repos/${REPO_OWNER}/${REPO_NAME}/issues`, {
        method: 'POST',
        headers: ghHeaders,
        body: JSON.stringify({ title: '[集計] 公式ステージ評価', labels: ['official-stage-stats'], body: md })
      });
    }
    if (!wRes.ok) return jsonRes({ ok: false, error: 'GitHub write failed' }, 502, cors);
    return jsonRes({ ok: true, stat: cur }, 200, cors);
  }

  const { ok, iss, stats } = await readStageStatsIssue(ghHeaders);
  if (!ok) return jsonRes({ ok: false, error: 'GitHub read failed' }, 502, cors);

  const prev = (stats[hash] && typeof stats[hash] === 'object') ? stats[hash] : {};
  const cur = {
    u: Number(prev.u) || 0,
    p: Number(prev.p) || 0,
    c: Number(prev.c) || 0,
    ts: Number(prev.ts) || 0,
    bt: Number(prev.bt) || 0,
    lk: Number(prev.lk) || 0,
    up: Number(prev.up) || 0,
    dn: Number(prev.dn) || 0
  };
  if (event === 'play') {
    cur.p += 1;
    if (isUniquePlay) cur.u += 1;
  } else if (event === 'clear') {
    cur.c += 1;
    if (Number.isFinite(sec) && sec >= 1.0 && sec <= 36000) {
      const s1 = Math.round(sec * 10) / 10;
      cur.ts = Math.round((cur.ts + s1) * 10) / 10;
      cur.bt = cur.bt > 0 ? Math.round(Math.min(cur.bt, s1) * 10) / 10 : s1;
    }
  } else if (event === 'like') {
    cur.lk += 1;
  } else if (event === 'unlike') {
    cur.lk = Math.max(0, cur.lk - 1);
  } else if (event === 'up') {
    cur.up += 1;
  } else if (event === 'down') {
    cur.dn += 1;
  }
  stats[hash] = cur;

  const entries = Object.entries(stats)
    .filter(([k]) => !FORBIDDEN_KEYS.has(k) && /^[A-Za-z0-9_-]{6,32}$/.test(k))
    .sort((a, b) => (b[1].p || 0) - (a[1].p || 0))
    .slice(0, 500);
  const compact = Object.fromEntries(entries);
  let md = '### 📊 投稿ステージ統計（自動集計）\n';
  md += '<!-- STAGE_STATS_JSON:' + JSON.stringify(compact) + ' -->\n\n';
  md += '| 内容ID | 人数 | プレイ | クリア | いいね | 👍 | 👎 | 最短 |\n| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |\n';
  entries.slice(0, 50).forEach(([h, s]) => {
    md += `| ${h} | ${s.u || 0} | ${s.p || 0} | ${s.c || 0} | ${s.lk || 0} | ${s.up || 0} | ${s.dn || 0} | ${s.bt ? s.bt + 's' : '-'} |\n`;
  });

  let wRes;
  if (iss) {
    wRes = await fetch(`https://api.github.com/repos/${REPO_OWNER}/${REPO_NAME}/issues/${iss.number}`, {
      method: 'PATCH',
      headers: ghHeaders,
      body: JSON.stringify({ body: md })
    });
  } else {
    wRes = await fetch(`https://api.github.com/repos/${REPO_OWNER}/${REPO_NAME}/issues`, {
      method: 'POST',
      headers: ghHeaders,
      body: JSON.stringify({ title: '[集計] 投稿ステージ統計', labels: ['stage-stats'], body: md })
    });
  }
  if (!wRes.ok) return jsonRes({ ok: false, error: 'GitHub write failed' }, 502, cors);
  await saveStatsCache(env, compact);
  return jsonRes({ ok: true, stat: cur }, 200, cors);
}

const APP_KANJI = 'kanji-flow';
function getAppId(body) {
  return body && body.app === APP_KANJI ? APP_KANJI : 'antflow';
}

const FEEDBACK_CATS = {
  maker: '🎨 つくる要望・不具合',
  idea: '💡 新機能アイデア',
  stage: '🎨 ステージ・曲の希望',
  bug: '🐛 不具合・重い報告',
  other: '💌 感想・応援'
};

const KANJI_FEEDBACK_CATS = {
  kanji: '📖 漢字・読み・例文の指摘',
  bug: '🐛 不具合・表示崩れ',
  idea: '💡 新機能・改善アイデア',
  other: '💌 感想・応援'
};

async function handleFeedback(request, env, cors) {
  const { body, errorRes } = await parseJsonPost(request, env, cors, 100000);
  if (errorRes) return errorRes;

  const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
  if (checkBurstLimit(ip)) {
    return jsonRes({ ok: false, error: '連続送信制限：少し待ってから送ってね' }, 429, cors);
  }

  const isKanji = getAppId(body) === APP_KANJI;
  const catMap = isKanji ? KANJI_FEEDBACK_CATS : FEEDBACK_CATS;
  const catKey = Object.prototype.hasOwnProperty.call(catMap, body.category) ? body.category : 'idea';
  const catLabel = catMap[catKey];

  const symptoms = Array.isArray(body.symptoms)
    ? body.symptoms.map(s => cleanMdLine(s, 36)).filter(Boolean).slice(0, 6)
    : [];
  const scene = cleanMdLine(body.scene, 40);

  if (symptoms.some(s => hasNgWord(s)) || (scene && hasNgWord(scene))) {
    return jsonRes({ ok: false, error: '入力内容に使えない言葉やURLが含まれています' }, 400, cors);
  }

  const message = cleanMdBlock(body.message, 500);
  const canSkipMsg = (catKey === 'bug' || catKey === 'maker' || catKey === 'kanji') && symptoms.length > 0;
  if (!canSkipMsg && message.length < 2) {
    return jsonRes({ ok: false, error: '内容を入力してね（2文字以上）' }, 400, cors);
  }
  if (message && hasNgWord(message)) {
    return jsonRes({ ok: false, error: '使えない言葉やURL・メールアドレスが入っています' }, 400, cors);
  }

  let nick = cleanMdLine(body.nick, 16);
  if (!nick || nick === '名無しのありんこ' || nick === '名無し' || nick === '名無しの漢字マスター') {
    nick = await makeAnonName(env, ip, body.clientId);
  } else if (hasNgWord(nick) || isReservedAuthor(nick)) {
    return jsonRes({ ok: false, error: 'ニックネームに使えない言葉やURLが入っています' }, 400, cors);
  }

  const fbKey = (isKanji ? 'kf-fb:ip:' : 'fb:ip:') + ip;
  if (await rlHas(env, fbKey)) {
    return jsonRes({ ok: false, error: '連続送信制限：少し待ってから送ってね（60秒）' }, 429, cors);
  }

  const appVer = cleanMdLine(body.version, 24) || 'unknown';
  const device = cleanMdLine(body.device, 120) || 'unknown';
  const progress = cleanMdLine(body.progress, 80) || '-';

  let imageData = '';
  let imageInfo = '';
  if (body.image) {
    const rawImg = String(body.image).trim();
    if (rawImg.length > 52000) {
      return jsonRes({ ok: false, error: '画像サイズが大きすぎます（自動で圧縮されますが別の画像でお試しください）' }, 400, cors);
    }
    if (!validateImageDataUrl(rawImg)) {
      return jsonRes({ ok: false, error: '画像の形式が正しくありません（JPEG/PNG/WebPのみ）' }, 400, cors);
    }
    imageData = rawImg;
    imageInfo = cleanMdLine(body.imageInfo, 48) || Math.round(rawImg.length * 0.75 / 1024) + 'KB';
  }

  // 自動収集された診断情報（任意・個人情報なし）
  let diagSection = '';
  if (body.diag && typeof body.diag === 'object' && !Array.isArray(body.diag)) {
    const d = body.diag;
    const rows = [];
    const addRow = (k, v, max = 140) => {
      const s = cleanMdLine(v, max);
      if (s) rows.push(`- ${k}: ${s}`);
    };
    addRow('報告元の画面', d.origin, 140);
    addRow('表示中の問題・選択肢', d.question, 260);
    addRow('OS / ブラウザ', d.env, 140);
    addRow('機種ヒント', d.model, 60);
    addRow('画面・表示モード', d.display, 100);
    addRow('端末性能・通信', d.hw, 100);
    addRow('描画パフォーマンス', d.perf, 100);
    addRow('直前の盤面・状態', d.stage, 220);
    addRow('サウンド・設定', d.audio, 100);
    addRow('読込済みJS / 保存領域', d.health, 120);
    addRow('直近の画面遷移', d.trail, 220);
    addRow('直近の操作ログ', d.actions, 240);
    const errs = Array.isArray(d.errors) ? d.errors.map(e => cleanMdLine(e, 180)).filter(Boolean).slice(0, 6) : [];
    rows.push(`- JSエラー記録: ${errs.length ? errs.length + '件' : 'なし'}`);
    if (rows.length) {
      diagSection =
        '\n<details>\n<summary>🔍 自動収集した診断情報（環境・状態・エラー履歴）</summary>\n\n' +
        rows.join('\n') + '\n' +
        (errs.length ? '\n```text\n' + errs.join('\n') + '\n```\n' : '') +
        '\n</details>\n';
    }
  }

  const firstLine = message ? message.split('\n')[0].trim().slice(0, 32) : '';
  const symTag = symptoms.length ? symptoms[0].replace(/^[^\s]+\s*/, '').slice(0, 16) : catLabel.replace(/^[^\s]+\s*/, '');
  const titleBody = firstLine ? `${firstLine}${message.length > 32 ? '…' : ''}` : (scene ? scene.replace(/^[^\s]+\s*/, '') : '状況報告');
  const titlePrefix = catKey === 'bug' ? '不具合' : catKey === 'maker' ? 'つくる' : catKey === 'kanji' ? '漢字データ' : '要望';
  const title = isKanji
    ? `[カンジフロー][${titlePrefix}][${symTag}] ${titleBody}`
    : `[${titlePrefix}][${symTag}] ${titleBody}`;

  const fbToken = env.FEEDBACK_GITHUB_TOKEN;
  const rawFbRepo = String(env.FEEDBACK_REPO || '').trim();
  const fbRepo = /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(rawFbRepo)
    ? rawFbRepo
    : `${REPO_OWNER}/antflow-feedback`;
  if (!fbToken || fbRepo === `${REPO_OWNER}/${REPO_NAME}`) {
    return jsonRes({ ok: false, error: '現在フィードバック受付を一時停止しています' }, 503, cors);
  }
  const extractHint = `\`node scripts/extract_feedback_img.mjs <Issue番号> --repo ${fbRepo}\``;

  const replyToken = makeFbToken();
  const issueBody =
    (isKanji ? '### 💌 カンジフロー ユーザーからの要望・不具合連絡\n' : '### 💌 ユーザーからの要望・不具合連絡\n') +
    `- カテゴリ: ${catLabel}\n` +
    (symptoms.length ? `- 項目・症状: ${symptoms.join(' / ')}\n` : '') +
    (scene ? `- 発生場所: ${scene}\n` : '') +
    `- 投稿者: ${nick}\n` +
    `- アプリ版: ${appVer}\n` +
    `- 進行度: ${progress}\n` +
    `- 端末情報: ${device}\n` +
    (imageData ? `- スクショ添付: あり（${imageInfo}）※ ${extractHint} で画像表示可\n` : '') +
    '\n#### 内容\n' +
    (message || '（クイック選択・自動診断情報のみでの報告）') + '\n' +
    diagSection +
    `\n<!-- FB_TOKEN:${replyToken} -->\n` +
    (imageData ? `\n<!-- FEEDBACK_IMG:${imageData} -->\n` : '');

  const labels = ['feedback'];
  if (isKanji) {
    labels.push('kanji-flow');
    if (catKey === 'kanji') labels.push('kanji-data');
    if (catKey === 'bug' || symptoms.some(s => s.includes('不具合'))) labels.push('bug');
  } else {
    const isMakerRelated = catKey === 'maker' || !!body.isMaker || /メーカー|みんなの絵|みんなのBGM/.test(scene);
    if (isMakerRelated) labels.push('maker-feedback');
    if (catKey === 'bug' || symptoms.some(s => s.includes('不具合'))) labels.push('bug');
  }

  await rlSet(env, fbKey, RATE_LIMIT_SEC);
  let ghRes;
  try {
    ghRes = await fetch(`https://api.github.com/repos/${fbRepo}/issues`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${fbToken}`,
        'Accept': 'application/vnd.github+json',
        'User-Agent': 'antflow-post-worker',
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ title, labels, body: issueBody })
    });
  } catch (err) {
    await rlDel(env, fbKey);
    return jsonRes({ ok: false, error: '送信に失敗しました' }, 502, cors);
  }

  if (!ghRes.ok) {
    await rlDel(env, fbKey);
    console.error('GitHub feedback error:', ghRes.status);
    return jsonRes({ ok: false, error: '送信に失敗しました (' + ghRes.status + ')' }, 502, cors);
  }

  const created = await ghRes.json();
  if (env.RATE_LIMIT_KV && created && created.number) {
    try {
      await env.RATE_LIMIT_KV.put('fb:tok:' + replyToken, String(created.number), { expirationTtl: 15552000 });
    } catch {}
  }
  return jsonRes({ ok: true, number: created.number, fbToken: replyToken, author: nick, hasImage: !!imageData }, 201, cors);
}

const FB_TOKEN_ALPHABET = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
function makeFbToken() {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  let out = '';
  for (let i = 0; i < bytes.length; i++) out += FB_TOKEN_ALPHABET[bytes[i] % FB_TOKEN_ALPHABET.length];
  return out;
}

function getFbRepo(env) {
  const raw = String(env.FEEDBACK_REPO || '').trim();
  return /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(raw) ? raw : `${REPO_OWNER}/antflow-feedback`;
}

async function verifyFbToken(env, fbToken, fbRepo, number, token) {
  if (!Number.isInteger(number) || number <= 0 || number > 10000000) return false;
  if (typeof token !== 'string' || !/^[A-Za-z0-9]{12,32}$/.test(token)) return false;
  if (env.RATE_LIMIT_KV) {
    try {
      const cached = await env.RATE_LIMIT_KV.get('fb:tok:' + token);
      if (cached !== null) return cached === String(number);
    } catch {}
  }
  try {
    const res = await fetch(`https://api.github.com/repos/${fbRepo}/issues/${number}`, {
      headers: {
        'Authorization': `Bearer ${fbToken}`,
        'Accept': 'application/vnd.github+json',
        'User-Agent': 'antflow-post-worker'
      }
    });
    if (!res.ok) return false;
    const iss = await res.json();
    const m = String(iss.body || '').match(/<!--\s*FB_TOKEN:([A-Za-z0-9]{12,32})\s*-->/);
    if (!m || m[1] !== token) return false;
    if (env.RATE_LIMIT_KV) {
      try {
        await env.RATE_LIMIT_KV.put('fb:tok:' + token, String(number), { expirationTtl: 15552000 });
      } catch {}
    }
    return true;
  } catch {
    return false;
  }
}

function parseReplyComment(comment) {
  if (!comment || !comment.user || comment.user.login !== REPO_OWNER) return null;
  const raw = String(comment.body || '').replace(/\r\n?/g, '\n').trim();
  const m = raw.match(/^\[REPLY([^\]]*)\]\s*\n?([\s\S]*)$/);
  if (!m) return null;
  const opts = m[1] || '';
  const body = (m[2] || '').trim().slice(0, 800);
  if (!body) return null;
  const numOpt = (key, max) => {
    const r = opts.match(new RegExp(`\\b${key}=(\\d+)\\b`));
    return r ? Math.min(max, Math.max(0, parseInt(r[1], 10) || 0)) : 0;
  };
  return {
    commentId: comment.id,
    body,
    ask: /\bask=(1|true)\b/i.test(opts),
    coins: numOpt('coins', 2000),
    tickets: numOpt('tickets', 10),
    hintT: numOpt('hintT', 10),
    scanT: numOpt('scanT', 10),
    at: comment.created_at || ''
  };
}

async function handleFeedbackReplies(request, env, cors) {
  const { body, errorRes } = await parseJsonPost(request, env, cors, 8192);
  if (errorRes) return errorRes;
  const fbToken = env.FEEDBACK_GITHUB_TOKEN;
  const fbRepo = getFbRepo(env);
  if (!fbToken || fbRepo === `${REPO_OWNER}/${REPO_NAME}`) {
    return jsonRes({ ok: true, replies: [] }, 200, cors);
  }
  const items = Array.isArray(body.items) ? body.items.slice(0, 15) : [];
  const replies = [];
  for (const it of items) {
    if (!it || typeof it !== 'object') continue;
    const number = Number(it.number);
    const token = String(it.token || '').trim();
    if (!(await verifyFbToken(env, fbToken, fbRepo, number, token))) continue;
    try {
      const res = await fetch(`https://api.github.com/repos/${fbRepo}/issues/${number}/comments?per_page=30`, {
        headers: {
          'Authorization': `Bearer ${fbToken}`,
          'Accept': 'application/vnd.github+json',
          'User-Agent': 'antflow-post-worker'
        }
      });
      if (!res.ok) continue;
      const list = await res.json();
      if (!Array.isArray(list)) continue;
      for (const c of list) {
        const parsed = parseReplyComment(c);
        if (parsed) replies.push({ issue: number, ...parsed });
      }
    } catch {}
  }
  return jsonRes({ ok: true, replies }, 200, cors);
}

async function handleFeedbackUserReply(request, env, cors) {
  const { body, errorRes } = await parseJsonPost(request, env, cors, 76000);
  if (errorRes) return errorRes;
  const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
  if (checkBurstLimit(ip)) {
    return jsonRes({ ok: false, error: '連続送信制限：少し待ってから送ってね' }, 429, cors);
  }
  const fbToken = env.FEEDBACK_GITHUB_TOKEN;
  const fbRepo = getFbRepo(env);
  if (!fbToken || fbRepo === `${REPO_OWNER}/${REPO_NAME}`) {
    return jsonRes({ ok: false, error: '現在返信受付を一時停止しています' }, 503, cors);
  }
  const number = Number(body.number);
  const token = String(body.token || '').trim();
  if (!(await verifyFbToken(env, fbToken, fbRepo, number, token))) {
    return jsonRes({ ok: false, error: '受付情報の確認に失敗しました' }, 403, cors);
  }
  const isKanjiReply = getAppId(body) === APP_KANJI;
  const rlKey = (isKanjiReply ? 'kf-fb:reply:ip:' : 'fb:reply:ip:') + ip;
  if (await rlHas(env, rlKey)) {
    return jsonRes({ ok: false, error: '連続送信制限：少し待ってから送ってね（30秒）' }, 429, cors);
  }
  const message = cleanMdBlock(body.message, 500);
  if (message.length < 2) {
    return jsonRes({ ok: false, error: '内容を2文字以上で書いてね' }, 400, cors);
  }
  if (hasNgWord(message)) {
    return jsonRes({ ok: false, error: '送信できない言葉やURLが含まれています' }, 400, cors);
  }
  let imageData = '';
  let imageInfo = '';
  if (body.image) {
    const rawImg = String(body.image).trim();
    if (rawImg.length > 52000) {
      return jsonRes({ ok: false, error: '画像サイズが大きすぎます' }, 400, cors);
    }
    if (!validateImageDataUrl(rawImg)) {
      return jsonRes({ ok: false, error: '画像の形式が正しくありません' }, 400, cors);
    }
    imageData = rawImg;
    imageInfo = cleanMdLine(body.imageInfo, 48) || Math.round(rawImg.length * 0.75 / 1024) + 'KB';
  }
  const appVer = cleanMdLine(body.version, 24) || 'unknown';
  const commentBody =
    '### 💬 ユーザーからの追加回答\n' +
    `- アプリ版: ${appVer}\n` +
    (imageData ? `- スクショ添付: あり（${imageInfo}）\n` : '') +
    '\n' + message + '\n' +
    (imageData ? `\n<!-- FEEDBACK_IMG:${imageData} -->\n` : '');

  await rlSet(env, rlKey, 30);
  try {
    const ghRes = await fetch(`https://api.github.com/repos/${fbRepo}/issues/${number}/comments`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${fbToken}`,
        'Accept': 'application/vnd.github+json',
        'User-Agent': 'antflow-post-worker',
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ body: commentBody })
    });
    if (!ghRes.ok) {
      await rlDel(env, rlKey);
      return jsonRes({ ok: false, error: '送信に失敗しました (' + ghRes.status + ')' }, 502, cors);
    }
    const created = await ghRes.json();
    return jsonRes({ ok: true, commentId: created.id }, 201, cors);
  } catch {
    await rlDel(env, rlKey);
    return jsonRes({ ok: false, error: '送信に失敗しました' }, 502, cors);
  }
}

const TRANSFER_ALLOW_KEYS = new Set([
  'antflow-save-v2',
  'antflow-my-stages-v1',
  'antflow-my-bgms-v1',
  'antflow-active-bgm-v1',
  'antflow-inbox-v1',
  'antflow-contest-claimed-v1',
  'antflow-talk-likes-v1',
  'antflow-stage-likes-v1',
  'antflow-stage-votes-v1',
  'antflow-fb-camp-v1',
  'antflow-fb-tokens-v1',
  'antflow-fb-reply-claimed-v1',
  'antflow-nick-v1',
  'antflow-fb-nick-v1',
  'antflow-anon-name-v1',
  'antflow-seen-ver',
  'antflow-rank-claimed-v1',
  'antflow-rank-cfg-v1'
]);
const KANJI_TRANSFER_ALLOW_KEYS = new Set([
  'kanji_flow_v1',
  'kanji-flow-fb-tokens-v1',
  'kanji-flow-fb-sent-v1',
  'kanji-flow-fb-nick-v1',
  'kanji-flow-fb-replies-read-v1',
  'kanji-flow-seen-ver'
]);
function getTransferAllowKeys(appId) {
  return appId === APP_KANJI ? KANJI_TRANSFER_ALLOW_KEYS : TRANSFER_ALLOW_KEYS;
}
const TRANSFER_ALPHABET = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';

function genTransferCode() {
  const bytes = new Uint8Array(8);
  crypto.getRandomValues(bytes);
  let out = '';
  for (let i = 0; i < 8; i++) {
    out += TRANSFER_ALPHABET[bytes[i] % TRANSFER_ALPHABET.length];
  }
  return out;
}

async function handleTransferCreate(request, env, cors) {
  const { body, errorRes } = await parseJsonPost(request, env, cors, 131072);
  if (errorRes) return errorRes;

  if (!env || !env.RATE_LIMIT_KV) {
    return jsonRes({ ok: false, error: '引継ぎ機能が利用できません（KV未設定）' }, 503, cors);
  }
  const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
  if (checkBurstLimit(ip)) {
    return jsonRes({ ok: false, error: 'アクセスが集中しています。少し待ってね' }, 429, cors);
  }
  const appId = getAppId(body);
  const isKanji = appId === APP_KANJI;
  const allowKeys = getTransferAllowKeys(appId);
  const codePrefix = isKanji ? 'kf-tr-code:' : 'tr-code:';
  const cdKey = (isKanji ? 'kf-tr-create:' : 'tr-create:') + ip;
  if (await rlHas(env, cdKey)) {
    return jsonRes({ ok: false, error: '引継ぎコードの発行は1日に1回までです（不正配布防止）' }, 429, cors);
  }
  if (!body.data || typeof body.data !== 'object' || Array.isArray(body.data)) {
    return jsonRes({ ok: false, error: 'セーブデータが正しくありません' }, 400, cors);
  }
  const cleanData = Object.create(null);
  let totalBytes = 0;
  let keyCount = 0;
  for (const [k, v] of Object.entries(body.data)) {
    if (!allowKeys.has(k) || typeof v !== 'string') continue;
    totalBytes += v.length;
    if (totalBytes > 110000) {
      return jsonRes({ ok: false, error: 'セーブデータが大きすぎます' }, 413, cors);
    }
    cleanData[k] = v;
    keyCount++;
  }
  if (!keyCount) {
    return jsonRes({ ok: false, error: '引き継ぐセーブデータがありません' }, 400, cors);
  }

  let code = '';
  for (let i = 0; i < 5; i++) {
    const cand = genTransferCode();
    const exists = await env.RATE_LIMIT_KV.get(codePrefix + cand);
    if (exists === null) { code = cand; break; }
  }
  if (!code) {
    return jsonRes({ ok: false, error: 'コード発行に失敗しました。もう一度お試しください' }, 503, cors);
  }

  await rlSet(env, cdKey, 86400);
  try {
    await env.RATE_LIMIT_KV.put(
      codePrefix + code,
      JSON.stringify({ d: cleanData, createdAt: Date.now() }),
      { expirationTtl: 86400 }
    );
  } catch {
    await rlDel(env, cdKey);
    return jsonRes({ ok: false, error: '保存に失敗しました' }, 502, cors);
  }
  const displayCode = code.slice(0, 4) + '-' + code.slice(4);
  return jsonRes({ ok: true, code: displayCode, expiresHours: 24 }, 201, cors);
}

async function handleTransferClaim(request, env, cors) {
  const { body, errorRes } = await parseJsonPost(request, env, cors, 4096);
  if (errorRes) return errorRes;

  if (!env || !env.RATE_LIMIT_KV) {
    return jsonRes({ ok: false, error: '引継ぎ機能が利用できません（KV未設定）' }, 503, cors);
  }
  const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
  if (checkBurstLimit(ip)) {
    return jsonRes({ ok: false, error: 'アクセスが集中しています。少し待ってね' }, 429, cors);
  }
  const isKanji = getAppId(body) === APP_KANJI;
  const lockKey = (isKanji ? 'kf-tr-lock:' : 'tr-lock:') + ip;
  if (await rlHas(env, lockKey)) {
    return jsonRes({ ok: false, error: '失敗が続いたため一時制限中です。10分後に試してね' }, 429, cors);
  }

  const code = String(body.code || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (!/^[23456789ABCDEFGHJKLMNPQRSTUVWXYZ]{8}$/.test(code)) {
    return jsonRes({ ok: false, error: '引継ぎコードの形式が正しくありません（8文字）' }, 400, cors);
  }

  const kvKey = (isKanji ? 'kf-tr-code:' : 'tr-code:') + code;
  const stored = await env.RATE_LIMIT_KV.get(kvKey, 'json');
  if (!stored || !stored.d || typeof stored.d !== 'object') {
    const failKey = (isKanji ? 'kf-tr-fail:' : 'tr-fail:') + ip;
    const fails = (Number(await env.RATE_LIMIT_KV.get(failKey)) || 0) + 1;
    if (fails >= 5) {
      await rlSet(env, lockKey, 600);
      await env.RATE_LIMIT_KV.delete(failKey).catch(() => {});
    } else {
      await env.RATE_LIMIT_KV.put(failKey, String(fails), { expirationTtl: 600 }).catch(() => {});
    }
    return jsonRes({ ok: false, error: 'コードが見つからないか、期限切れ・使用済みです' }, 404, cors);
  }

  // ワンタイム消費（1回限りでサーバーから即時削除）
  await env.RATE_LIMIT_KV.delete(kvKey);
  return jsonRes({ ok: true, data: safeDict(stored.d) }, 200, cors);
}

const CLOUD_TTL_SEC = 365 * 86400; // 365日間保持（同期ごとに延長）
async function cloudTokenHash(uid, token, env) {
  const salt = (env && env.ANON_SECRET) ? String(env.ANON_SECRET) : 'antflow-cloud-v1';
  const enc = new TextEncoder();
  const buf = await crypto.subtle.digest('SHA-256', enc.encode(salt + ':' + uid + ':' + token));
  return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
}

async function handleCloudSync(request, env, cors) {
  const { body, errorRes } = await parseJsonPost(request, env, cors, 131072);
  if (errorRes) return errorRes;
  if (!env || !env.RATE_LIMIT_KV) {
    return jsonRes({ ok: false, error: 'クラウド保存が利用できません（KV未設定）' }, 503, cors);
  }
  const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
  if (checkBurstLimit(ip)) {
    return jsonRes({ ok: false, error: 'アクセスが集中しています。少し待ってね' }, 429, cors);
  }
  const uid = String(body.uid || '').trim();
  const token = String(body.token || '').trim();
  if (!/^[A-Za-z0-9_-]{12,32}$/.test(uid) || token.length < 24 || token.length > 96) {
    return jsonRes({ ok: false, error: 'クラウドIDまたは鍵の形式が正しくありません' }, 400, cors);
  }
  if (!body.data || typeof body.data !== 'object' || Array.isArray(body.data)) {
    return jsonRes({ ok: false, error: '保存データが正しくありません' }, 400, cors);
  }
  const appId = getAppId(body);
  const isKanji = appId === APP_KANJI;
  const allowKeys = getTransferAllowKeys(appId);
  const cleanData = Object.create(null);
  let totalBytes = 0, keyCount = 0;
  for (const [k, v] of Object.entries(body.data)) {
    if (!allowKeys.has(k) || typeof v !== 'string') continue;
    totalBytes += v.length;
    if (totalBytes > 110000) return jsonRes({ ok: false, error: 'データが大きすぎます' }, 413, cors);
    cleanData[k] = v;
    keyCount++;
  }
  if (!keyCount) return jsonRes({ ok: false, error: '保存するデータがありません' }, 400, cors);

  const kvKey = (isKanji ? 'kf-cloud-save:' : 'cloud-save:') + uid;
  const tokHash = await cloudTokenHash(isKanji ? 'kf:' + uid : uid, token, env);
  const existing = await env.RATE_LIMIT_KV.get(kvKey, 'json');
  if (existing && existing.th && existing.th !== tokHash) {
    return jsonRes({ ok: false, error: '認証に失敗しました' }, 403, cors);
  }
  const metaIn = (body.meta && typeof body.meta === 'object') ? body.meta : {};
  const meta = isKanji
    ? {
        mastered: Math.max(0, Math.floor(Number(metaIn.mastered) || 0)),
        answered: Math.max(0, Math.floor(Number(metaIn.answered) || 0)),
        bestCombo: Math.max(0, Math.floor(Number(metaIn.bestCombo) || 0)),
        streak: Math.max(0, Math.floor(Number(metaIn.streak) || 0))
      }
    : {
        cleared: Math.max(0, Math.floor(Number(metaIn.cleared) || 0)),
        qlv: Math.max(1, Math.floor(Number(metaIn.qlv) || 1)),
        coins: Math.max(0, Math.floor(Number(metaIn.coins) || 0)),
        receipts: Math.max(0, Math.floor(Number(metaIn.receipts) || 0))
      };
  // 誤って初期セーブで進んだクラウドデータを上書きしないよう保護（force=true で上書き許可）
  if (existing && existing.meta && !body.force) {
    const em = existing.meta;
    const cloudAhead = isKanji
      ? ((Number(em.mastered) || 0) > meta.mastered && meta.mastered === 0) ||
        ((Number(em.answered) || 0) > meta.answered)
      : (em.cleared > meta.cleared && meta.cleared === 0) || (em.receipts > meta.receipts);
    if (cloudAhead) {
      return jsonRes({ ok: true, conflict: true, cloudMeta: em, updatedAt: existing.updatedAt || 0 }, 200, cors);
    }
  }
  const now = Date.now();
  const rev = ((existing && Number(existing.rev)) || 0) + 1;
  try {
    await env.RATE_LIMIT_KV.put(
      kvKey,
      JSON.stringify({ th: tokHash, d: cleanData, meta, rev, updatedAt: now }),
      { expirationTtl: CLOUD_TTL_SEC }
    );
  } catch {
    return jsonRes({ ok: false, error: 'クラウド保存に失敗しました' }, 502, cors);
  }
  return jsonRes({ ok: true, rev, updatedAt: now, meta }, 200, cors);
}

async function handleCloudRestore(request, env, cors) {
  const { body, errorRes } = await parseJsonPost(request, env, cors, 4096);
  if (errorRes) return errorRes;
  if (!env || !env.RATE_LIMIT_KV) {
    return jsonRes({ ok: false, error: 'クラウド復元が利用できません（KV未設定）' }, 503, cors);
  }
  const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
  if (checkBurstLimit(ip)) {
    return jsonRes({ ok: false, error: 'アクセスが集中しています。少し待ってね' }, 429, cors);
  }
  const uid = String(body.uid || '').trim();
  const token = String(body.token || '').trim();
  if (!/^[A-Za-z0-9_-]{12,32}$/.test(uid) || token.length < 24 || token.length > 96) {
    return jsonRes({ ok: false, error: 'クラウドIDまたは鍵の形式が正しくありません' }, 400, cors);
  }
  const isKanji = getAppId(body) === APP_KANJI;
  const kvKey = (isKanji ? 'kf-cloud-save:' : 'cloud-save:') + uid;
  const existing = await env.RATE_LIMIT_KV.get(kvKey, 'json');
  if (!existing || !existing.d || typeof existing.d !== 'object') {
    return jsonRes({ ok: true, found: false }, 200, cors);
  }
  const tokHash = await cloudTokenHash(isKanji ? 'kf:' + uid : uid, token, env);
  if (!existing.th || existing.th !== tokHash) {
    return jsonRes({ ok: false, error: '認証に失敗しました（キーを確認してください）' }, 403, cors);
  }
  return jsonRes({
    ok: true,
    found: true,
    data: safeDict(existing.d),
    meta: existing.meta || null,
    rev: existing.rev || 1,
    updatedAt: existing.updatedAt || 0
  }, 200, cors);
}

/* ================= ユーザーランキング（週間コロニー杯・きょうのチャレンジ・総合殿堂） ================= */
const RANK_WEEKLY_TTL_SEC = 60 * 60 * 24 * 35; // 35日保持（先週報酬の受取猶予込み）
const RANK_DAILY_TTL_SEC = 60 * 60 * 24 * 14;  // 14日保持
const RANK_MAX_PLAYERS = 300;
const RANK_TOP_LIMIT = 25;
const WEEKLY_COLONY_GOAL = 20000;
const RANK_CLEAR_COOLDOWN_MS = 4000;
const rankClearMem = new Map();

function jstDateStr(ms) {
  const d = new Date(ms + 9 * 3600 * 1000);
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, '0');
  const day = String(d.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function getJstPeriods(nowMs) {
  const now = typeof nowMs === 'number' ? nowMs : Date.now();
  const jst = new Date(now + 9 * 3600 * 1000);
  const y = jst.getUTCFullYear();
  const m = jst.getUTCMonth();
  const d = jst.getUTCDate();
  const dow = jst.getUTCDay(); // 0=Sun, 1=Mon...
  const daysFromMon = (dow + 6) % 7;
  const todayStartUtc = Date.UTC(y, m, d) - 9 * 3600 * 1000;
  const weekStartUtc = todayStartUtc - daysFromMon * 86400 * 1000;
  const prevWeekStartUtc = weekStartUtc - 7 * 86400 * 1000;
  const nextWeekUtc = weekStartUtc + 7 * 86400 * 1000;
  const nextDayUtc = todayStartUtc + 86400 * 1000;
  return {
    dayId: jstDateStr(todayStartUtc),
    weekId: 'W-' + jstDateStr(weekStartUtc),
    prevWeekId: 'W-' + jstDateStr(prevWeekStartUtc),
    nextWeekMs: nextWeekUtc,
    nextDayMs: nextDayUtc
  };
}

function dailyStagePosFor(dayId) {
  // 公式ステージ Lv.5〜Lv.50（46ステージ）から日付ごとに決定論的に1面を選出
  let h = 2166136261;
  const s = 'af-daily-v1:' + String(dayId || '');
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return 5 + ((h >>> 0) % 46);
}

function shortRankPlayerId(uid) {
  const clean = String(uid || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  return 'AF-' + (clean.slice(0, 4) || '0000') + '-' + (clean.slice(-4) || '0000');
}

async function rankPlayerKey(uid, env) {
  const secret = String((env && env.ANON_SECRET) || 'antflow-rank-v1');
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(secret + ':rk:' + String(uid || '')));
  return Array.from(new Uint8Array(buf)).slice(0, 8).map(b => b.toString(16).padStart(2, '0')).join('');
}

async function verifyRankAuth(uid, token, pidKey, env) {
  const tokHash = await cloudTokenHash(uid, token, env);
  const cloudRec = await env.RATE_LIMIT_KV.get('cloud-save:' + uid, 'json');
  if (cloudRec && cloudRec.th) {
    return cloudRec.th === tokHash;
  }
  const authKey = 'rank:auth:' + pidKey;
  const authRec = await env.RATE_LIMIT_KV.get(authKey, 'json');
  if (authRec && authRec.th) {
    return authRec.th === tokHash;
  }
  try {
    await env.RATE_LIMIT_KV.put(authKey, JSON.stringify({ th: tokHash, at: Date.now() }), { expirationTtl: CLOUD_TTL_SEC });
  } catch {}
  return true;
}

function pruneMapEntries(playersObj, sortFn, limit) {
  const entries = Object.entries(playersObj || {});
  if (entries.length <= limit) return playersObj || {};
  entries.sort((a, b) => sortFn(a[1], b[1]));
  const next = Object.create(null);
  for (let i = 0; i < limit; i++) next[entries[i][0]] = entries[i][1];
  return next;
}

function buildRankedView(playersObj, sortFn, myKey, formatFn) {
  const arr = Object.entries(playersObj || {}).map(([k, v]) => ({ k, v }));
  arr.sort((a, b) => sortFn(a.v, b.v));
  const total = arr.length;
  const top = arr.slice(0, RANK_TOP_LIMIT).map((item, idx) => formatFn(item.v, idx + 1, item.k === myKey));
  let me = null;
  if (myKey) {
    const myIdx = arr.findIndex(item => item.k === myKey);
    if (myIdx >= 0) {
      const above = [];
      for (let i = Math.max(0, myIdx - 2); i < myIdx; i++) {
        above.push(formatFn(arr[i].v, i + 1, false));
      }
      const below = [];
      for (let i = myIdx + 1; i <= Math.min(total - 1, myIdx + 2); i++) {
        below.push(formatFn(arr[i].v, i + 1, false));
      }
      me = {
        rank: myIdx + 1,
        total,
        entry: formatFn(arr[myIdx].v, myIdx + 1, true),
        above,
        below
      };
    }
  }
  return { count: total, top, me };
}

function sortWeekly(a, b) {
  return (b.c || 0) - (a.c || 0) || (b.cl || 0) - (a.cl || 0) || (a.at || 0) - (b.at || 0);
}
function sortDaily(a, b) {
  return (a.t || 9999) - (b.t || 9999) || (b.mc || 0) - (a.mc || 0) || (a.at || 0) - (b.at || 0);
}
function sortQueen(a, b) {
  return (b.qlv || 1) - (a.qlv || 1) || (b.st || 0) - (a.st || 0) || (a.at || 0) - (b.at || 0);
}
function sortStars(a, b) {
  return (b.st || 0) - (a.st || 0) || (b.s3 || 0) - (a.s3 || 0) || (a.at || 0) - (b.at || 0);
}
function sortTalk(a, b) {
  return (b.tk || 0) - (a.tk || 0) || (b.cl || 0) - (a.cl || 0) || (a.at || 0) - (b.at || 0);
}

function fmtWeeklyRow(v, rank, isMe) {
  return { rank, isMe, id: v.id || '', n: v.n || 'ありんこ', sk: v.sk || 'none', c: v.c || 0, cl: v.cl || 0, mc: v.mc || 0, qlv: v.qlv || 1 };
}
function fmtDailyRow(v, rank, isMe) {
  return { rank, isMe, id: v.id || '', n: v.n || 'ありんこ', sk: v.sk || 'none', t: v.t || 0, mc: v.mc || 0, st: v.st || 1, qlv: v.qlv || 1 };
}
function fmtOverallRow(v, rank, isMe) {
  return { rank, isMe, id: v.id || '', n: v.n || 'ありんこ', sk: v.sk || 'none', qlv: v.qlv || 1, st: v.st || 0, s3: v.s3 || 0, tk: v.tk || 0, cl: v.cl || 0 };
}

async function handleRankingGet(request, env, cors) {
  if (!env || !env.RATE_LIMIT_KV) {
    return jsonRes({ ok: false, error: 'ランキング機能が利用できません（KV未設定）' }, 503, cors);
  }
  const url = new URL(request.url);
  const rawUid = String(url.searchParams.get('uid') || '').trim();
  const myKey = /^[A-Za-z0-9_-]{12,32}$/.test(rawUid) ? await rankPlayerKey(rawUid, env) : '';
  const p = getJstPeriods();
  const stagePos = dailyStagePosFor(p.dayId);

  const [wkRaw, prevWkRaw, dayRaw, ovRaw] = await Promise.all([
    env.RATE_LIMIT_KV.get('rank:weekly:' + p.weekId, 'json'),
    env.RATE_LIMIT_KV.get('rank:weekly:' + p.prevWeekId, 'json'),
    env.RATE_LIMIT_KV.get('rank:daily:' + p.dayId, 'json'),
    env.RATE_LIMIT_KV.get('rank:overall', 'json')
  ]);

  const wk = (wkRaw && typeof wkRaw === 'object') ? wkRaw : { weekId: p.weekId, totalCandies: 0, totalClears: 0, goal: WEEKLY_COLONY_GOAL, players: {} };
  const day = (dayRaw && typeof dayRaw === 'object') ? dayRaw : { dayId: p.dayId, stagePos, players: {} };
  const ov = (ovRaw && typeof ovRaw === 'object') ? ovRaw : { players: {} };

  const weeklyView = buildRankedView(wk.players, sortWeekly, myKey, fmtWeeklyRow);
  const dailyView = buildRankedView(day.players, sortDaily, myKey, fmtDailyRow);
  const queenView = buildRankedView(ov.players, sortQueen, myKey, fmtOverallRow);
  const starsView = buildRankedView(ov.players, sortStars, myKey, fmtOverallRow);
  const talkView = buildRankedView(ov.players, sortTalk, myKey, fmtOverallRow);

  let prevWeekly = null;
  if (prevWkRaw && typeof prevWkRaw === 'object' && prevWkRaw.players) {
    const prevArr = Object.entries(prevWkRaw.players).map(([k, v]) => ({ k, v })).sort((a, b) => sortWeekly(a.v, b.v));
    const prevIdx = myKey ? prevArr.findIndex(x => x.k === myKey) : -1;
    const prevGoal = Number(prevWkRaw.goal) || WEEKLY_COLONY_GOAL;
    const prevTotal = Number(prevWkRaw.totalCandies) || 0;
    prevWeekly = {
      weekId: p.prevWeekId,
      count: prevArr.length,
      totalCandies: prevTotal,
      goal: prevGoal,
      goalReached: prevTotal >= prevGoal,
      myRank: prevIdx >= 0 ? prevIdx + 1 : 0,
      myCandies: prevIdx >= 0 ? (prevArr[prevIdx].v.c || 0) : 0,
      top3: prevArr.slice(0, 3).map((x, idx) => fmtWeeklyRow(x.v, idx + 1, x.k === myKey))
    };
  }

  const goal = Number(wk.goal) || WEEKLY_COLONY_GOAL;
  const totalCandies = Number(wk.totalCandies) || 0;

  return jsonRes({
    ok: true,
    now: Date.now(),
    weekId: p.weekId,
    nextWeekMs: p.nextWeekMs,
    dayId: p.dayId,
    nextDayMs: p.nextDayMs,
    dailyStagePos: stagePos,
    weekly: {
      totalCandies,
      totalClears: Number(wk.totalClears) || 0,
      goal,
      goalReached: totalCandies >= goal,
      ...weeklyView
    },
    prevWeekly,
    daily: {
      dayId: p.dayId,
      stagePos,
      ...dailyView
    },
    overall: {
      queen: queenView,
      stars: starsView,
      talk: talkView
    }
  }, 200, cors);
}

async function handleRankingSubmit(request, env, cors) {
  const { body, errorRes } = await parseJsonPost(request, env, cors, 16384);
  if (errorRes) return errorRes;
  if (!env || !env.RATE_LIMIT_KV) {
    return jsonRes({ ok: false, error: 'ランキング機能が利用できません（KV未設定）' }, 503, cors);
  }
  if (body.dev === true) {
    return jsonRes({ ok: false, error: '開発モード中はランキング送信できません' }, 403, cors);
  }
  const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
  if (checkBurstLimit(ip)) {
    return jsonRes({ ok: false, error: '送信が集中しています。少し待ってね' }, 429, cors);
  }
  const uid = String(body.uid || '').trim();
  const token = String(body.token || '').trim();
  if (!/^[A-Za-z0-9_-]{12,32}$/.test(uid) || token.length < 24 || token.length > 96) {
    return jsonRes({ ok: false, error: 'アカウント認証情報が正しくありません' }, 400, cors);
  }

  const pidKey = await rankPlayerKey(uid, env);
  const authed = await verifyRankAuth(uid, token, pidKey, env);
  if (!authed) {
    return jsonRes({ ok: false, error: 'アカウント認証に失敗しました' }, 403, cors);
  }

  const p = getJstPeriods();
  const stagePos = dailyStagePosFor(p.dayId);
  const pubId = shortRankPlayerId(uid);

  // 非公開（ランキング不参加）設定：既存ボードから自分を除外
  if (body.optOut === true) {
    const [wkRaw, dayRaw, ovRaw] = await Promise.all([
      env.RATE_LIMIT_KV.get('rank:weekly:' + p.weekId, 'json'),
      env.RATE_LIMIT_KV.get('rank:daily:' + p.dayId, 'json'),
      env.RATE_LIMIT_KV.get('rank:overall', 'json')
    ]);
    const puts = [];
    if (wkRaw && wkRaw.players && wkRaw.players[pidKey]) {
      delete wkRaw.players[pidKey];
      puts.push(env.RATE_LIMIT_KV.put('rank:weekly:' + p.weekId, JSON.stringify(wkRaw), { expirationTtl: RANK_WEEKLY_TTL_SEC }));
    }
    if (dayRaw && dayRaw.players && dayRaw.players[pidKey]) {
      delete dayRaw.players[pidKey];
      puts.push(env.RATE_LIMIT_KV.put('rank:daily:' + p.dayId, JSON.stringify(dayRaw), { expirationTtl: RANK_DAILY_TTL_SEC }));
    }
    if (ovRaw && ovRaw.players && ovRaw.players[pidKey]) {
      delete ovRaw.players[pidKey];
      puts.push(env.RATE_LIMIT_KV.put('rank:overall', JSON.stringify(ovRaw)));
    }
    if (puts.length) await Promise.all(puts).catch(() => {});
    return jsonRes({ ok: true, optOut: true }, 200, cors);
  }

  let nick = cleanMdLine(body.nick, 14);
  if (nick && (hasNgWord(nick) || isReservedAuthor(nick))) {
    if (body.strictNick) {
      return jsonRes({ ok: false, error: 'そのニックネームは使用できません（別の名前にしてね）' }, 400, cors);
    }
    nick = '';
  }
  if (!nick || nick === '名無しのありんこ' || nick === '名無し') {
    nick = await makeAnonName(env, ip, uid);
  }
  const skin = /^[a-z0-9_-]{1,20}$/i.test(String(body.skin || '')) ? String(body.skin) : 'none';
  const now = Date.now();

  const clearIn = (body.clear && typeof body.clear === 'object') ? body.clear : null;
  const ovIn = (body.overall && typeof body.overall === 'object') ? body.overall : null;
  const renameOnly = !!body.renameOnly;

  // クリア加算の連投防止
  let acceptClear = false;
  let addCandies = 0, addMaxCombo = 0;
  let acceptDaily = false, dailyTime = 0, dailyStars = 1;
  if (clearIn) {
    const lastT = rankClearMem.get(pidKey) || 0;
    if (now - lastT >= RANK_CLEAR_COOLDOWN_MS) {
      const cVal = Math.floor(Number(clearIn.candies) || 0);
      const mcVal = Math.floor(Number(clearIn.maxCombo) || 0);
      const cells = Math.floor(Number(clearIn.cells) || 0);
      const tVal = Math.round((Number(clearIn.timeSec) || 0) * 10) / 10;
      const stVal = Math.max(1, Math.min(3, Math.floor(Number(clearIn.stars) || 1)));
      if (cVal > 0 && cVal <= 5000 && tVal >= 1.5 && tVal <= 7200) {
        acceptClear = true;
        addCandies = cVal;
        addMaxCombo = Math.max(0, Math.min(2500, mcVal));
        rankClearMem.set(pidKey, now);
        if (rankClearMem.size > 4000) {
          for (const [k, ts] of rankClearMem) { if (now - ts > 30000) rankClearMem.delete(k); }
        }
        const minPlausibleTime = Math.max(2.0, Math.min(25, Math.floor(cells * 0.005 * 10) / 10));
        if (clearIn.isDaily && Number(clearIn.stagePos) === stagePos && tVal >= minPlausibleTime && tVal <= 3600) {
          acceptDaily = true;
          dailyTime = tVal;
          dailyStars = stVal;
        }
      }
    }
  }

  const needWk = acceptClear || renameOnly;
  const needDay = acceptDaily || renameOnly;
  const needOv = !!ovIn || renameOnly;

  const [wkRaw, dayRaw, ovRaw] = await Promise.all([
    needWk ? env.RATE_LIMIT_KV.get('rank:weekly:' + p.weekId, 'json') : Promise.resolve(null),
    needDay ? env.RATE_LIMIT_KV.get('rank:daily:' + p.dayId, 'json') : Promise.resolve(null),
    needOv ? env.RATE_LIMIT_KV.get('rank:overall', 'json') : Promise.resolve(null)
  ]);

  const puts = [];
  let weeklyRank = 0, weeklyCandies = 0, totalCandies = 0, goal = WEEKLY_COLONY_GOAL;
  let dailyRank = 0, dailyBest = 0;

  const qlvClean = ovIn ? Math.max(1, Math.min(1000, Math.floor(Number(ovIn.qlv) || 1))) : 0;

  if (needWk) {
    const wk = (wkRaw && typeof wkRaw === 'object') ? wkRaw : { weekId: p.weekId, totalCandies: 0, totalClears: 0, goal: WEEKLY_COLONY_GOAL, players: {} };
    if (!wk.players || typeof wk.players !== 'object') wk.players = {};
    const cur = wk.players[pidKey];
    if (acceptClear) {
      const nextC = Math.min(5000000, ((cur && cur.c) || 0) + addCandies);
      const nextCl = Math.min(10000, ((cur && cur.cl) || 0) + 1);
      const nextMc = Math.max((cur && cur.mc) || 0, addMaxCombo);
      wk.players[pidKey] = {
        id: pubId, n: nick, sk: skin,
        c: nextC, cl: nextCl, mc: nextMc,
        qlv: qlvClean || (cur && cur.qlv) || 1,
        at: now
      };
      wk.totalCandies = (Number(wk.totalCandies) || 0) + addCandies;
      wk.totalClears = (Number(wk.totalClears) || 0) + 1;
      wk.players = pruneMapEntries(wk.players, sortWeekly, RANK_MAX_PLAYERS);
      puts.push(env.RATE_LIMIT_KV.put('rank:weekly:' + p.weekId, JSON.stringify(wk), { expirationTtl: RANK_WEEKLY_TTL_SEC }));
    } else if (renameOnly && cur) {
      cur.n = nick; cur.sk = skin; cur.id = pubId;
      puts.push(env.RATE_LIMIT_KV.put('rank:weekly:' + p.weekId, JSON.stringify(wk), { expirationTtl: RANK_WEEKLY_TTL_SEC }));
    }
    goal = Number(wk.goal) || WEEKLY_COLONY_GOAL;
    totalCandies = Number(wk.totalCandies) || 0;
    if (wk.players[pidKey]) {
      weeklyCandies = wk.players[pidKey].c || 0;
      const arr = Object.entries(wk.players).sort((a, b) => sortWeekly(a[1], b[1]));
      const idx = arr.findIndex(([k]) => k === pidKey);
      if (idx >= 0) weeklyRank = idx + 1;
    }
  }

  if (needDay) {
    const day = (dayRaw && typeof dayRaw === 'object') ? dayRaw : { dayId: p.dayId, stagePos, players: {} };
    if (!day.players || typeof day.players !== 'object') day.players = {};
    const cur = day.players[pidKey];
    let dirty = false;
    if (acceptDaily) {
      if (!cur || dailyTime < cur.t || (dailyTime === cur.t && addMaxCombo > (cur.mc || 0))) {
        day.players[pidKey] = {
          id: pubId, n: nick, sk: skin,
          t: dailyTime, mc: Math.max((cur && cur.mc) || 0, addMaxCombo),
          st: Math.max((cur && cur.st) || 1, dailyStars),
          qlv: qlvClean || (cur && cur.qlv) || 1,
          at: now
        };
        day.players = pruneMapEntries(day.players, sortDaily, RANK_MAX_PLAYERS);
        dirty = true;
      } else if (cur && (cur.n !== nick || cur.sk !== skin)) {
        cur.n = nick; cur.sk = skin; dirty = true;
      }
    } else if (renameOnly && cur) {
      cur.n = nick; cur.sk = skin; cur.id = pubId; dirty = true;
    }
    if (dirty) {
      puts.push(env.RATE_LIMIT_KV.put('rank:daily:' + p.dayId, JSON.stringify(day), { expirationTtl: RANK_DAILY_TTL_SEC }));
    }
    if (day.players[pidKey]) {
      dailyBest = day.players[pidKey].t || 0;
      const arr = Object.entries(day.players).sort((a, b) => sortDaily(a[1], b[1]));
      const idx = arr.findIndex(([k]) => k === pidKey);
      if (idx >= 0) dailyRank = idx + 1;
    }
  }

  if (needOv) {
    const ov = (ovRaw && typeof ovRaw === 'object') ? ovRaw : { players: {} };
    if (!ov.players || typeof ov.players !== 'object') ov.players = {};
    const cur = ov.players[pidKey];
    let dirty = false;
    if (ovIn) {
      const st = Math.max(0, Math.min(450, Math.floor(Number(ovIn.stars) || 0)));
      const s3 = Math.max(0, Math.min(150, Math.floor(Number(ovIn.s3) || 0)));
      const tk = Math.max(0, Math.min(6000, Math.floor(Number(ovIn.talks) || 0)));
      const cl = Math.max(0, Math.min(150, Math.floor(Number(ovIn.cleared) || 0)));
      const qlv = Math.max(1, Math.min(1000, Math.floor(Number(ovIn.qlv) || 1)));
      if (cl > 0 || qlv > 1 || tk > 0) {
        const changed = !cur || cur.n !== nick || cur.sk !== skin || cur.qlv !== qlv || cur.st !== st || cur.s3 !== s3 || cur.tk !== tk || cur.cl !== cl;
        if (changed) {
          ov.players[pidKey] = { id: pubId, n: nick, sk: skin, qlv, st, s3, tk, cl, at: now };
          if (Object.keys(ov.players).length > RANK_MAX_PLAYERS) {
            // 3部門の上位者をすべて残してプルーニング
            const keep = new Set();
            for (const fn of [sortQueen, sortStars, sortTalk]) {
              Object.entries(ov.players).sort((a, b) => fn(a[1], b[1])).slice(0, 120).forEach(([k]) => keep.add(k));
            }
            const next = Object.create(null);
            for (const k of keep) if (ov.players[k]) next[k] = ov.players[k];
            ov.players = next;
          }
          dirty = true;
        }
      }
    } else if (renameOnly && cur) {
      cur.n = nick; cur.sk = skin; cur.id = pubId; dirty = true;
    }
    if (dirty) {
      puts.push(env.RATE_LIMIT_KV.put('rank:overall', JSON.stringify(ov)));
    }
  }

  if (puts.length) {
    try { await Promise.all(puts); } catch {
      return jsonRes({ ok: false, error: 'ランキング保存に失敗しました' }, 502, cors);
    }
  }

  return jsonRes({
    ok: true,
    nick,
    weekId: p.weekId,
    dayId: p.dayId,
    dailyStagePos: stagePos,
    weeklyRank,
    weeklyCandies,
    totalCandies,
    goal,
    goalReached: totalCandies >= goal,
    dailyRank,
    dailyBest
  }, 200, cors);
}

/* ==================== Web Push (RFC 8291 aes128gcm + RFC 8292 VAPID) ==================== */
const OWNER_PLAYER_ID_HASHES = [
  '51b41d0e9b39e9357cf5b7c734c6b1146e6a939c1b318f35ad265134a5a4ea8d'
];
const PUSH_SUB_PREFIX = 'push:sub:';
const PUSH_HEART_PREFIX = 'push:heart:';
const PUSH_SUB_TTL_SEC = 180 * 86400; // 180日（起動時リフレッシュで延長）
const PUSH_HEART_TTL_SEC = 4 * 3600; // ハート満タン予約は最大4時間で自動失効
const PUSH_BATCH_DEFAULT = 15;
const GH_OIDC_AUD = 'https://antflow.hiroshi-artcast.workers.dev';
const GH_JWKS_URL = 'https://token.actions.githubusercontent.com/.well-known/jwks';
let VAPID_KEY_CACHE = { rawJwk: '', key: null };
let GH_JWKS_CACHE = { keys: null, exp: 0 };

function b64uEncode(bytes) {
  const arr = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  let bin = '';
  for (let i = 0; i < arr.length; i++) bin += String.fromCharCode(arr[i]);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function b64uDecode(str) {
  const s = String(str || '').replace(/-/g, '+').replace(/_/g, '/');
  const pad = s.length % 4 ? '='.repeat(4 - (s.length % 4)) : '';
  const bin = atob(s + pad);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

function concatBytes(...parts) {
  let total = 0;
  for (const p of parts) total += p.length;
  const out = new Uint8Array(total);
  let off = 0;
  for (const p of parts) {
    out.set(p, off);
    off += p.length;
  }
  return out;
}

function isAllowedPushEndpoint(rawUrl) {
  try {
    const s = String(rawUrl || '').trim();
    if (!s || s.length > 1024) return false;
    const u = new URL(s);
    if (u.protocol !== 'https:' || u.username || u.password) return false;
    const h = u.hostname.toLowerCase();
    if (!h || h.length > 160) return false;
    return (
      h === 'fcm.googleapis.com' ||
      h === 'android.googleapis.com' ||
      h === 'push.api.opera.com' ||
      h === 'web.push.apple.com' ||
      h.endsWith('.push.apple.com') ||
      h.endsWith('.push.services.mozilla.com') ||
      h.endsWith('.notify.windows.com') ||
      h.endsWith('.push.samsungosp.com')
    );
  } catch {
    return false;
  }
}

function validatePushSubscription(sub) {
  if (!sub || typeof sub !== 'object' || Array.isArray(sub)) return null;
  const endpoint = String(sub.endpoint || '').trim();
  if (!isAllowedPushEndpoint(endpoint)) return null;
  const keys = sub.keys && typeof sub.keys === 'object' ? sub.keys : null;
  if (!keys) return null;
  const p256dh = String(keys.p256dh || '').trim();
  const auth = String(keys.auth || '').trim();
  if (!/^[A-Za-z0-9_-]{80,100}$/.test(p256dh) || !/^[A-Za-z0-9_-]{20,30}$/.test(auth)) return null;
  let p256dhBytes, authBytes;
  try {
    p256dhBytes = b64uDecode(p256dh);
    authBytes = b64uDecode(auth);
  } catch {
    return null;
  }
  if (p256dhBytes.length !== 65 || p256dhBytes[0] !== 0x04 || authBytes.length !== 16) return null;
  return { endpoint, keys: { p256dh, auth }, p256dhBytes, authBytes };
}

async function pushSubId(endpoint) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(endpoint));
  const arr = new Uint8Array(buf);
  let hex = '';
  for (let i = 0; i < 16; i++) hex += arr[i].toString(16).padStart(2, '0');
  return hex;
}

async function getVapidSigningKey(env) {
  const raw = String(env.VAPID_PRIVATE_JWK || '').trim();
  if (!raw) return null;
  if (VAPID_KEY_CACHE.key && VAPID_KEY_CACHE.rawJwk === raw) return VAPID_KEY_CACHE.key;
  try {
    const jwk = JSON.parse(raw);
    const key = await crypto.subtle.importKey(
      'jwk',
      jwk,
      { name: 'ECDSA', namedCurve: 'P-256' },
      false,
      ['sign']
    );
    VAPID_KEY_CACHE = { rawJwk: raw, key };
    return key;
  } catch {
    return null;
  }
}

async function signVapidJwt(endpoint, env) {
  const privKey = await getVapidSigningKey(env);
  if (!privKey) throw new Error('VAPID_PRIVATE_JWK invalid');
  const enc = new TextEncoder();
  const aud = new URL(endpoint).origin;
  const exp = Math.floor(Date.now() / 1000) + 43200; // 12h
  const sub = String(env.VAPID_SUBJECT || 'mailto:antflow@hirocast.github.io').trim();
  const hdr = b64uEncode(enc.encode(JSON.stringify({ typ: 'JWT', alg: 'ES256' })));
  const pld = b64uEncode(enc.encode(JSON.stringify({ aud, exp, sub })));
  const unsigned = hdr + '.' + pld;
  const sig = new Uint8Array(
    await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, privKey, enc.encode(unsigned))
  );
  if (sig.length !== 64) throw new Error('Unexpected ECDSA signature length');
  return unsigned + '.' + b64uEncode(sig);
}

async function hkdfDerive(ikmBytes, saltBytes, infoBytes, lenBits) {
  const ikmKey = await crypto.subtle.importKey('raw', ikmBytes, 'HKDF', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits(
    { name: 'HKDF', hash: 'SHA-256', salt: saltBytes, info: infoBytes },
    ikmKey,
    lenBits
  );
  return new Uint8Array(bits);
}

async function encryptWebPushPayload(uaPubBytes, authBytes, payloadObj) {
  const enc = new TextEncoder();
  const asKeyPair = await crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits']);
  const asPubBytes = new Uint8Array(await crypto.subtle.exportKey('raw', asKeyPair.publicKey));
  const uaPubKey = await crypto.subtle.importKey(
    'raw',
    uaPubBytes,
    { name: 'ECDH', namedCurve: 'P-256' },
    false,
    []
  );
  const ecdhSecret = new Uint8Array(
    await crypto.subtle.deriveBits({ name: 'ECDH', public: uaPubKey }, asKeyPair.privateKey, 256)
  );
  const keyInfo = concatBytes(enc.encode('WebPush: info\0'), uaPubBytes, asPubBytes);
  const ikm = await hkdfDerive(ecdhSecret, authBytes, keyInfo, 256);
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const cekBytes = await hkdfDerive(ikm, salt, enc.encode('Content-Encoding: aes128gcm\0'), 128);
  const nonce = await hkdfDerive(ikm, salt, enc.encode('Content-Encoding: nonce\0'), 96);
  const cekKey = await crypto.subtle.importKey('raw', cekBytes, 'AES-GCM', false, ['encrypt']);
  const plaintext = enc.encode(JSON.stringify(payloadObj));
  const padded = concatBytes(plaintext, new Uint8Array([0x02]));
  const ciphertext = new Uint8Array(
    await crypto.subtle.encrypt({ name: 'AES-GCM', iv: nonce, tagLength: 128 }, cekKey, padded)
  );
  const header = concatBytes(
    salt,
    new Uint8Array([0x00, 0x00, 0x10, 0x00, asPubBytes.length]),
    asPubBytes
  );
  return concatBytes(header, ciphertext);
}

async function sendOneWebPush(sub, payloadObj, env) {
  const valid = validatePushSubscription(sub);
  if (!valid) return { ok: false, status: 400, gone: true };
  const body = await encryptWebPushPayload(valid.p256dhBytes, valid.authBytes, payloadObj);
  const jwt = await signVapidJwt(valid.endpoint, env);
  const headers = {
    'Authorization': `vapid t=${jwt}, k=${String(env.VAPID_PUBLIC_KEY || '').trim()}`,
    'Content-Encoding': 'aes128gcm',
    'Content-Type': 'application/octet-stream',
    'TTL': '259200',
    'Urgency': 'normal'
  };
  if (payloadObj && payloadObj.tag && /^[A-Za-z0-9_.-]{1,32}$/.test(payloadObj.tag)) {
    headers['Topic'] = payloadObj.tag;
  }
  const res = await fetch(valid.endpoint, { method: 'POST', headers, body });
  return {
    ok: res.ok || res.status === 201,
    status: res.status,
    gone: res.status === 404 || res.status === 410
  };
}

function cleanPushText(v, max) {
  return String(v || '').replace(/[\x00-\x1F\x7F]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max);
}

function cleanPushUrl(v) {
  const s = String(v || './').trim();
  if (!s) return './';
  if (s.startsWith('./') || s.startsWith('?')) return s.slice(0, 200);
  try {
    const u = new URL(s, SITE_URL);
    if (u.origin === new URL(SITE_URL).origin && u.pathname.startsWith('/antflow/')) {
      return u.href.slice(0, 240);
    }
  } catch {}
  return './';
}

function parsePushPayload(body) {
  const title = cleanPushText(body.title, 80) || '🐜 アントフロー';
  const msg = cleanPushText(body.body, 220) || 'イベントや新ステージのお知らせが届いたよ！';
  const rawTag = String(body.tag || '').trim();
  const tag = /^[A-Za-z0-9_.-]{1,48}$/.test(rawTag) ? rawTag : 'antflow-news';
  const url = cleanPushUrl(body.url);
  return { title, body: msg, url, tag, icon: './icon-192.png', badge: './icon-192.png' };
}

async function getGithubJwks() {
  const now = Date.now();
  if (GH_JWKS_CACHE.keys && GH_JWKS_CACHE.exp > now) return GH_JWKS_CACHE.keys;
  const res = await fetch(GH_JWKS_URL, { headers: { 'User-Agent': 'antflow-post-worker' } });
  if (!res.ok) return null;
  const data = await res.json().catch(() => null);
  const keys = data && Array.isArray(data.keys) ? data.keys : null;
  if (keys) GH_JWKS_CACHE = { keys, exp: now + 3600 * 1000 };
  return keys;
}

async function verifyGithubOidc(jwt) {
  const parts = String(jwt || '').split('.');
  if (parts.length !== 3) return false;
  let hdr, pld;
  try {
    hdr = JSON.parse(new TextDecoder().decode(b64uDecode(parts[0])));
    pld = JSON.parse(new TextDecoder().decode(b64uDecode(parts[1])));
  } catch {
    return false;
  }
  if (!hdr || hdr.alg !== 'RS256' || !hdr.kid) return false;
  const nowSec = Math.floor(Date.now() / 1000);
  if (
    !pld ||
    pld.iss !== 'https://token.actions.githubusercontent.com' ||
    pld.aud !== GH_OIDC_AUD ||
    pld.repository !== `${REPO_OWNER}/${REPO_NAME}` ||
    pld.ref !== 'refs/heads/main' ||
    typeof pld.exp !== 'number' ||
    pld.exp < nowSec - 30 ||
    (typeof pld.nbf === 'number' && pld.nbf > nowSec + 30)
  ) {
    return false;
  }
  const jwks = await getGithubJwks();
  if (!jwks) return false;
  const jwk = jwks.find(k => k && k.kid === hdr.kid && k.kty === 'RSA');
  if (!jwk) return false;
  try {
    const key = await crypto.subtle.importKey(
      'jwk',
      jwk,
      { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' },
      false,
      ['verify']
    );
    const sigBytes = b64uDecode(parts[2]);
    const dataBytes = new TextEncoder().encode(parts[0] + '.' + parts[1]);
    return await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, sigBytes, dataBytes);
  } catch {
    return false;
  }
}

function shortPlayerIdWorker(uid) {
  const clean = String(uid || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  return 'AF-' + (clean.slice(0, 4) || '0000') + '-' + (clean.slice(-4) || '0000');
}

async function verifyOwnerCreds(uid, token, env) {
  if (!env || !env.RATE_LIMIT_KV) return false;
  const u = String(uid || '').trim();
  const t = String(token || '').trim();
  if (!/^[A-Za-z0-9_-]{12,32}$/.test(u) || t.length < 24 || t.length > 96) return false;
  const pid = shortPlayerIdWorker(u);
  const hashBuf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('af-owner:' + pid));
  const hashHex = Array.from(new Uint8Array(hashBuf)).map(b => b.toString(16).padStart(2, '0')).join('');
  if (!OWNER_PLAYER_ID_HASHES.includes(hashHex)) return false;
  const existing = await env.RATE_LIMIT_KV.get('cloud-save:' + u, 'json');
  if (!existing || !existing.th) return false;
  const tokHash = await cloudTokenHash(u, t, env);
  return existing.th === tokHash;
}

async function parseRawJsonPost(request, maxBytes) {
  const ct = (request.headers.get('Content-Type') || '').toLowerCase();
  if (!ct.startsWith('application/json')) {
    return { errorStatus: 415, errorMsg: 'Content-Type must be application/json' };
  }
  const cl = Number(request.headers.get('Content-Length'));
  if (Number.isFinite(cl) && cl > maxBytes) {
    return { errorStatus: 413, errorMsg: '送信データが大きすぎます' };
  }
  let text;
  try {
    text = await request.text();
  } catch {
    return { errorStatus: 400, errorMsg: 'Invalid body' };
  }
  if (new TextEncoder().encode(text).length > maxBytes) {
    return { errorStatus: 413, errorMsg: '送信データが大きすぎます' };
  }
  try {
    const body = JSON.parse(text);
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      return { errorStatus: 400, errorMsg: 'Invalid JSON' };
    }
    return { body };
  } catch {
    return { errorStatus: 400, errorMsg: 'Invalid JSON' };
  }
}

async function authorizePushAdmin(request, body, env) {
  const authHdr = String(request.headers.get('Authorization') || '').trim();
  const m = /^Bearer\s+(.+)$/i.exec(authHdr);
  if (m) {
    const tok = m[1].trim();
    if (env.PUSH_ADMIN_SECRET && tok === env.PUSH_ADMIN_SECRET) {
      return { ok: true, via: 'secret' };
    }
    if (await verifyGithubOidc(tok)) {
      return { ok: true, via: 'oidc' };
    }
    return { ok: false };
  }
  const origin = request.headers.get('Origin') || '';
  if (isAllowedOrigin(origin, env) && body && body.ownerUid && body.ownerToken) {
    if (await verifyOwnerCreds(body.ownerUid, body.ownerToken, env)) {
      return { ok: true, via: 'owner' };
    }
  }
  return { ok: false };
}

function handlePushVapidKey(env, cors) {
  const pub = String(env.VAPID_PUBLIC_KEY || '').trim();
  if (!pub || !env.VAPID_PRIVATE_JWK) {
    return jsonRes({ ok: false, error: 'プッシュ通知は現在準備中です' }, 503, cors);
  }
  return jsonRes({ ok: true, publicKey: pub }, 200, cors);
}

async function handlePushSubscribe(request, env, cors) {
  const { body, errorRes } = await parseJsonPost(request, env, cors, 8192);
  if (errorRes) return errorRes;
  if (!env || !env.RATE_LIMIT_KV) {
    return jsonRes({ ok: false, error: '通知ストアが利用できません' }, 503, cors);
  }
  const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
  if (checkBurstLimit(ip)) {
    return jsonRes({ ok: false, error: 'アクセスが集中しています。少し待ってね' }, 429, cors);
  }
  const sub = validatePushSubscription(body.subscription || body);
  if (!sub) {
    return jsonRes({ ok: false, error: '通知購読データの形式が正しくありません' }, 400, cors);
  }
  const id = await pushSubId(sub.endpoint);
  const kvKey = PUSH_SUB_PREFIX + id;
  const existing = await env.RATE_LIMIT_KV.get(kvKey, 'json').catch(() => null);
  const now = Date.now();
  const uid = /^[A-Za-z0-9_-]{8,32}$/.test(String(body.uid || '')) ? String(body.uid) : '';
  const platform = cleanPushText(body.platform || '', 24);
  const rec = {
    id,
    endpoint: sub.endpoint,
    keys: sub.keys,
    uid,
    platform,
    createdAt: (existing && existing.createdAt) || now,
    updatedAt: now
  };
  try {
    await env.RATE_LIMIT_KV.put(kvKey, JSON.stringify(rec), { expirationTtl: PUSH_SUB_TTL_SEC });
  } catch {
    return jsonRes({ ok: false, error: '通知の登録保存に失敗しました' }, 502, cors);
  }
  return jsonRes({ ok: true, id }, 200, cors);
}

async function handlePushUnsubscribe(request, env, cors) {
  const { body, errorRes } = await parseJsonPost(request, env, cors, 4096);
  if (errorRes) return errorRes;
  if (!env || !env.RATE_LIMIT_KV) {
    return jsonRes({ ok: false, error: '通知ストアが利用できません' }, 503, cors);
  }
  const endpoint = String(body.endpoint || (body.subscription && body.subscription.endpoint) || '').trim();
  if (!isAllowedPushEndpoint(endpoint)) {
    return jsonRes({ ok: false, error: '購読URLが正しくありません' }, 400, cors);
  }
  const id = await pushSubId(endpoint);
  try {
    await env.RATE_LIMIT_KV.delete(PUSH_SUB_PREFIX + id);
    await env.RATE_LIMIT_KV.delete(PUSH_HEART_PREFIX + id);
  } catch {}
  return jsonRes({ ok: true, id }, 200, cors);
}

async function handlePushHeartSchedule(request, env, cors) {
  const { body, errorRes } = await parseJsonPost(request, env, cors, 4096);
  if (errorRes) return errorRes;
  if (!env || !env.RATE_LIMIT_KV) {
    return jsonRes({ ok: false, error: '通知ストアが利用できません' }, 503, cors);
  }
  const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
  if (checkBurstLimit(ip)) {
    return jsonRes({ ok: false, error: 'アクセスが集中しています。少し待ってね' }, 429, cors);
  }
  const endpoint = String(body.endpoint || (body.subscription && body.subscription.endpoint) || '').trim();
  if (!isAllowedPushEndpoint(endpoint)) {
    return jsonRes({ ok: false, error: '購読URLが正しくありません' }, 400, cors);
  }
  const id = await pushSubId(endpoint);
  const heartKey = PUSH_HEART_PREFIX + id;
  const now = Date.now();
  const fullAt = Math.floor(Number(body.fullAt) || 0);

  if (!fullAt || fullAt <= now + 30000) {
    await env.RATE_LIMIT_KV.delete(heartKey).catch(() => {});
    return jsonRes({ ok: true, scheduled: false }, 200, cors);
  }

  // 最大3時間先まで（通常5ハート満タンは最大75分）
  const maxAhead = 3 * 3600 * 1000;
  const clampedFullAt = Math.min(fullAt, now + maxAhead);

  // 登録済み購読がある場合のみ予約を受け付ける
  const subRec = await env.RATE_LIMIT_KV.get(PUSH_SUB_PREFIX + id, 'json').catch(() => null);
  if (!subRec || !subRec.endpoint) {
    return jsonRes({ ok: false, error: '通知購読が見つかりません' }, 404, cors);
  }

  const ttlSec = Math.max(600, Math.min(PUSH_HEART_TTL_SEC, Math.ceil((clampedFullAt - now) / 1000) + 1800));
  try {
    await env.RATE_LIMIT_KV.put(
      heartKey,
      JSON.stringify({ id, fullAt: clampedFullAt, updatedAt: now }),
      { expirationTtl: ttlSec, metadata: { fullAt: clampedFullAt } }
    );
  } catch {
    return jsonRes({ ok: false, error: '満タン通知の予約に失敗しました' }, 502, cors);
  }
  return jsonRes({ ok: true, scheduled: true, fullAt: clampedFullAt }, 200, cors);
}

async function processDueHeartReminders(env) {
  if (!env || !env.RATE_LIMIT_KV || !env.VAPID_PUBLIC_KEY || !env.VAPID_PRIVATE_JWK) return;
  const now = Date.now();
  const listed = await env.RATE_LIMIT_KV.list({ prefix: PUSH_HEART_PREFIX, limit: 100 }).catch(() => null);
  if (!listed || !Array.isArray(listed.keys) || !listed.keys.length) return;

  const due = [];
  for (const k of listed.keys) {
    const metaFullAt = Number(k.metadata && k.metadata.fullAt) || 0;
    if (metaFullAt > 0 && metaFullAt > now) continue;
    due.push(k.name);
    if (due.length >= 25) break;
  }
  if (!due.length) return;

  const payload = {
    title: '❤️ ハートがまんたんになったよ！',
    body: 'ありんこ隊が元気いっぱい！女王さまのお茶会へキャンディを運ぼう♪',
    url: './',
    tag: 'antflow-heart-full',
    icon: './icon-192.png',
    badge: './icon-192.png'
  };

  for (const heartKey of due) {
    try {
      const rec = await env.RATE_LIMIT_KV.get(heartKey, 'json').catch(() => null);
      if (!rec || !rec.id) {
        await env.RATE_LIMIT_KV.delete(heartKey).catch(() => {});
        continue;
      }
      if (rec.fullAt && rec.fullAt > now) continue;

      const subKey = PUSH_SUB_PREFIX + rec.id;
      const sub = await env.RATE_LIMIT_KV.get(subKey, 'json').catch(() => null);
      if (sub && sub.endpoint && sub.keys) {
        const res = await sendOneWebPush(sub, payload, env).catch(() => ({ ok: false, gone: false }));
        if (res && res.gone) {
          await env.RATE_LIMIT_KV.delete(subKey).catch(() => {});
        }
      }
      await env.RATE_LIMIT_KV.delete(heartKey).catch(() => {});
    } catch {
      await env.RATE_LIMIT_KV.delete(heartKey).catch(() => {});
    }
  }
}

async function handlePushTest(request, env, cors) {
  const { body, errorRes } = await parseJsonPost(request, env, cors, 8192);
  if (errorRes) return errorRes;
  if (!env.VAPID_PUBLIC_KEY || !env.VAPID_PRIVATE_JWK) {
    return jsonRes({ ok: false, error: 'プッシュ通知が未設定です' }, 503, cors);
  }
  const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
  const sub = validatePushSubscription(body.subscription || body);
  if (!sub) {
    return jsonRes({ ok: false, error: '通知購読データが正しくありません' }, 400, cors);
  }
  const rlKey = 'push:test:' + ip;
  if (await rlHas(env, rlKey)) {
    return jsonRes({ ok: false, error: 'テスト通知は15秒ほど待ってからもう一度試してね' }, 429, cors);
  }
  await rlSet(env, rlKey, 15);
  const payload = {
    title: '🐜 アントフロー テスト通知',
    body: '通知がばっちり届いてるよ！イベントや新ステージもお知らせするね♪',
    url: './',
    tag: 'antflow-test',
    icon: './icon-192.png',
    badge: './icon-192.png'
  };
  try {
    const res = await sendOneWebPush(sub, payload, env);
    if (!res.ok) {
      if (res.gone && env.RATE_LIMIT_KV) {
        const id = await pushSubId(sub.endpoint);
        await env.RATE_LIMIT_KV.delete(PUSH_SUB_PREFIX + id).catch(() => {});
      }
      return jsonRes({ ok: false, error: 'プッシュ配信先エラー (' + res.status + ')', status: res.status, gone: res.gone }, 502, cors);
    }
    return jsonRes({ ok: true, status: res.status }, 200, cors);
  } catch {
    return jsonRes({ ok: false, error: 'プッシュ送信処理に失敗しました' }, 502, cors);
  }
}

async function handlePushStats(request, env, cors) {
  const parsed = await parseRawJsonPost(request, 4096);
  if (parsed.errorMsg) return jsonRes({ ok: false, error: parsed.errorMsg }, parsed.errorStatus, cors);
  const auth = await authorizePushAdmin(request, parsed.body, env);
  if (!auth.ok) return jsonRes({ ok: false, error: '認証エラー' }, 403, cors);
  if (!env || !env.RATE_LIMIT_KV) return jsonRes({ ok: false, error: 'KV未設定' }, 503, cors);

  let count = 0, cursor;
  for (let page = 0; page < 10; page++) {
    const list = await env.RATE_LIMIT_KV.list({ prefix: PUSH_SUB_PREFIX, limit: 1000, cursor });
    count += (list.keys || []).length;
    if (list.list_complete || !list.cursor) break;
    cursor = list.cursor;
  }
  return jsonRes({ ok: true, count }, 200, cors);
}

async function handlePushBroadcast(request, env, cors) {
  const parsed = await parseRawJsonPost(request, 8192);
  if (parsed.errorMsg) return jsonRes({ ok: false, error: parsed.errorMsg }, parsed.errorStatus, cors);
  const body = parsed.body;
  const auth = await authorizePushAdmin(request, body, env);
  if (!auth.ok) return jsonRes({ ok: false, error: '認証エラー' }, 403, cors);
  if (!env || !env.RATE_LIMIT_KV || !env.VAPID_PUBLIC_KEY || !env.VAPID_PRIVATE_JWK) {
    return jsonRes({ ok: false, error: 'プッシュ配信の設定が不足しています' }, 503, cors);
  }

  const cursor = typeof body.cursor === 'string' && body.cursor ? body.cursor : undefined;
  const version = cleanPushText(body.version || '', 32);
  const isVersionFirstBatch = body.mode === 'version' && version && !cursor && !body.force;
  if (isVersionFirstBatch) {
    const sentKey = 'push:sent:ver:' + version;
    const already = await env.RATE_LIMIT_KV.get(sentKey);
    if (already) {
      return jsonRes({ ok: true, skipped: true, reason: 'already_sent', sent: 0, failed: 0, removed: 0, done: true }, 200, cors);
    }
    await env.RATE_LIMIT_KV.put(sentKey, String(Date.now()), { expirationTtl: 90 * 86400 });
  }

  const payload = parsePushPayload(body);
  const batchSize = clampInt(body.batchSize, 1, PUSH_BATCH_DEFAULT, PUSH_BATCH_DEFAULT);
  const listed = await env.RATE_LIMIT_KV.list({ prefix: PUSH_SUB_PREFIX, limit: batchSize, cursor });
  const keys = Array.isArray(listed.keys) ? listed.keys : [];

  let sent = 0, failed = 0, removed = 0;
  await Promise.all(keys.map(async (k) => {
    try {
      const sub = await env.RATE_LIMIT_KV.get(k.name, 'json');
      if (!sub || !sub.endpoint) {
        await env.RATE_LIMIT_KV.delete(k.name).catch(() => {});
        removed++;
        return;
      }
      const res = await sendOneWebPush(sub, payload, env);
      if (res.ok) {
        sent++;
      } else if (res.gone) {
        await env.RATE_LIMIT_KV.delete(k.name).catch(() => {});
        removed++;
      } else {
        failed++;
      }
    } catch {
      failed++;
    }
  }));

  const done = !!listed.list_complete || !listed.cursor;
  return jsonRes({
    ok: true,
    totalInBatch: keys.length,
    sent,
    failed,
    removed,
    nextCursor: done ? '' : listed.cursor,
    done
  }, 200, cors);
}

export default {
  async fetch(request, env) {
    const cors = corsHeaders(request, env);
    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: cors });
    }

    const url = new URL(request.url);
    if (request.method === 'GET' && url.pathname === '/health') {
      return jsonRes({
        ok: true,
        service: 'antflow-post-worker',
        pushConfigured: !!(env.VAPID_PUBLIC_KEY && env.VAPID_PRIVATE_JWK)
      }, 200, cors);
    }

    if (!env.GITHUB_TOKEN) {
      return jsonRes({ ok: false, error: 'Server not configured' }, 500, cors);
    }

    if (request.method === 'GET' && url.pathname === '/stage-stats') {
      return handleStageStatsGet(request, env, cors);
    }
    if (request.method === 'POST' && url.pathname === '/stage-stat') {
      return handleStageStatPost(request, env, cors);
    }
    if (request.method === 'POST' && url.pathname === '/like-talk') {
      return handleTalkLike(request, env, cors);
    }
    if (request.method === 'POST' && url.pathname === '/feedback') {
      return handleFeedback(request, env, cors);
    }
    if (request.method === 'POST' && url.pathname === '/feedback/replies') {
      return handleFeedbackReplies(request, env, cors);
    }
    if (request.method === 'POST' && url.pathname === '/feedback/reply') {
      return handleFeedbackUserReply(request, env, cors);
    }
    if (request.method === 'POST' && url.pathname === '/transfer/create') {
      return handleTransferCreate(request, env, cors);
    }
    if (request.method === 'POST' && url.pathname === '/transfer/claim') {
      return handleTransferClaim(request, env, cors);
    }
    if (request.method === 'POST' && url.pathname === '/cloud/sync') {
      return handleCloudSync(request, env, cors);
    }
    if (request.method === 'POST' && url.pathname === '/cloud/restore') {
      return handleCloudRestore(request, env, cors);
    }
    if (request.method === 'GET' && url.pathname === '/ranking') {
      return handleRankingGet(request, env, cors);
    }
    if (request.method === 'POST' && url.pathname === '/ranking/submit') {
      return handleRankingSubmit(request, env, cors);
    }
    if (request.method === 'GET' && url.pathname === '/push/vapid-key') {
      return handlePushVapidKey(env, cors);
    }
    if (request.method === 'POST' && url.pathname === '/push/subscribe') {
      return handlePushSubscribe(request, env, cors);
    }
    if (request.method === 'POST' && url.pathname === '/push/unsubscribe') {
      return handlePushUnsubscribe(request, env, cors);
    }
    if (request.method === 'POST' && url.pathname === '/push/heart-schedule') {
      return handlePushHeartSchedule(request, env, cors);
    }
    if (request.method === 'POST' && url.pathname === '/push/test') {
      return handlePushTest(request, env, cors);
    }
    if (request.method === 'POST' && url.pathname === '/push/stats') {
      return handlePushStats(request, env, cors);
    }
    if (request.method === 'POST' && url.pathname === '/push/broadcast') {
      return handlePushBroadcast(request, env, cors);
    }

    if (request.method !== 'POST' || (url.pathname !== '/post' && url.pathname !== '/')) {
      return jsonRes({ ok: false, error: 'Not Found' }, 404, cors);
    }

    const { body, errorRes } = await parseJsonPost(request, env, cors, 32768);
    if (errorRes) return errorRes;

    const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
    if (checkBurstLimit(ip)) {
      return jsonRes({ ok: false, error: '連続投稿制限：少し待ってから投稿してね' }, 429, cors);
    }

    const kind = body.kind === 'bgm' ? 'bgm' : (body.kind === 'stage' ? 'stage' : '');
    const name = cleanMdLine(body.name, 20);
    let rawAuthor = cleanMdLine(body.author, 16);
    if (!rawAuthor || rawAuthor === '名無しのありんこ' || rawAuthor === '名無し') {
      rawAuthor = await makeAnonName(env, ip, body.clientId);
    }
    const author = rawAuthor;
    const baseAuthor = cleanMdLine(body.baseAuthor, 16);
    const rawContentHash = /^[A-Za-z0-9_-]{6,32}$/.test(String(body.contentHash || '')) ? String(body.contentHash) : '';
    const token = String(body.token || '').trim();
    const meta = body.meta && typeof body.meta === 'object' && !Array.isArray(body.meta) ? body.meta : {};
    const bgmName = meta.bgmName ? cleanMdLine(meta.bgmName, 20) : '';

    if (!kind) return jsonRes({ ok: false, error: '投稿の種類が正しくありません' }, 400, cors);
    if (!name) return jsonRes({ ok: false, error: '作品名を入力してね' }, 400, cors);
    if (!/^[A-Za-z0-9_-]{8,12000}$/.test(token)) {
      return jsonRes({ ok: false, error: '作品データが正しくありません' }, 400, cors);
    }
    if (hasNgWord(name) || hasNgWord(author) || isReservedAuthor(author) || (baseAuthor && hasNgWord(baseAuthor)) || (bgmName && hasNgWord(bgmName))) {
      return jsonRes({ ok: false, error: '名前・作者名に使えない言葉やURLが入っています' }, 400, cors);
    }

    let verified = null;
    if (kind === 'stage') {
      verified = await verifyStageToken(token);
      if (!verified.ok) return jsonRes({ ok: false, error: verified.error || '作品データが正しくありません' }, 400, cors);
    } else {
      verified = verifyBgmToken(token);
      if (!verified.ok) return jsonRes({ ok: false, error: verified.error || 'BGMデータが正しくありません' }, 400, cors);
    }
    const contentHash = (kind === 'stage' && verified.contentHash) ? verified.contentHash : rawContentHash;

    const rlErr = await checkRateLimit(env, ip, token);
    if (rlErr) return jsonRes({ ok: false, error: rlErr }, 429, cors);
    await recordRateLimit(env, ip, token);

    const dupErr = await checkDuplicateIssue(env, kind, token, contentHash);
    if (dupErr) return jsonRes({ ok: false, error: dupErr }, 409, cors);

    let title = '';
    let issueBody = '';
    let postLabel = '';
    if (kind === 'stage') {
      const w = verified.w || clampInt(meta.w, 8, 64, 16);
      const h = verified.h || clampInt(meta.h, 8, 64, 16);
      const talkCount = clampInt(meta.talkCount, 0, 25, 0);
      const allowRemix = !!meta.allowRemix;
      const allowOfficial = !!meta.allowOfficial;
      const playUrl = SITE_URL + '?stage=' + token;
      postLabel = 'stage-post';
      title = `[作品投稿] ${name} (${w}x${h})`;
      issueBody =
        '### オリジナルステージ投稿\n' +
        `- ステージ名: ${name}\n` +
        `- 作者: ${author}\n` +
        (baseAuthor ? `- 元作者: ${baseAuthor}\n` : '') +
        `- サイズ: ${w}×${h}\n` +
        (bgmName ? `- BGM: ${bgmName}\n` : '') +
        (talkCount ? `- セリフ: あり（${talkCount}こ）\n` : '') +
        `- アレンジ: ${allowRemix ? 'OK' : '不可'}\n` +
        `- コンテスト・公式採用: ${allowOfficial ? 'OK' : '不可'}\n` +
        (contentHash ? `- 内容ID: ${contentHash}\n` : '') +
        `- プレイURL: ${playUrl}\n`;
    } else {
      const bpm = verified.bpm || clampInt(meta.bpm, 70, 170, 116);
      const bars = verified.bars || clampInt(meta.bars, 1, 8, 2);
      const allowUse = !!meta.allowUse;
      const allowRemix = !!meta.allowRemix;
      const playUrl = SITE_URL + '?bgm=' + token;
      postLabel = 'bgm-post';
      title = `[BGM投稿] ${name} (BPM${bpm})`;
      issueBody =
        '### オリジナルBGM投稿\n' +
        `- 曲名: ${name}\n` +
        `- 作者: ${author}\n` +
        (baseAuthor ? `- 元作者: ${baseAuthor}\n` : '') +
        `- BPM: ${bpm} / ${bars}小節\n` +
        `- ステージ利用: ${allowUse ? 'OK' : '不可'}\n` +
        `- アレンジ: ${allowRemix ? 'OK' : '不可'}\n` +
        (contentHash ? `- 内容ID: ${contentHash}\n` : '') +
        `- 試聴・プレイURL: ${playUrl}\n`;
    }

    let ghRes;
    try {
      ghRes = await fetch(`https://api.github.com/repos/${REPO_OWNER}/${REPO_NAME}/issues`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${env.GITHUB_TOKEN}`,
          'Accept': 'application/vnd.github+json',
          'User-Agent': 'antflow-post-worker',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ title, labels: [postLabel], body: issueBody })
      });
    } catch {
      await rlDel(env, 'post:ip:' + (ip || 'unknown'));
      await rlDel(env, 'post:tok:' + token.slice(0, 64));
      return jsonRes({ ok: false, error: 'GitHub投稿に失敗しました' }, 502, cors);
    }

    if (!ghRes.ok) {
      await rlDel(env, 'post:ip:' + (ip || 'unknown'));
      await rlDel(env, 'post:tok:' + token.slice(0, 64));
      console.error('GitHub post error:', ghRes.status);
      return jsonRes({ ok: false, error: 'GitHub投稿に失敗しました (' + ghRes.status + ')' }, 502, cors);
    }

    const created = await ghRes.json();
    if (kind === 'stage' && contentHash) {
      await addValidStageHash(env, contentHash);
    }

    return jsonRes({ ok: true, number: created.number, url: created.html_url, author }, 201, cors);
  },
  async scheduled(event, env, ctx) {
    ctx.waitUntil(processDueHeartReminders(env));
  }
};
