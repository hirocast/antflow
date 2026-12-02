// File: ranking.js
'use strict';

/* ================= ユーザーランキング（週間コロニー杯・きょうのチャレンジ・総合殿堂） =================
   ・Cloudflare Worker (/ranking, /ranking/submit) + KV と連携
   ・登録不要（自動クラウドアカウント uid + 任意ニックネーム）＆ 非公開（不参加）切替つき
   ・開発モード中は送信完全ブロック（テストデータ混入防止）
   ・毎週月曜0時(JST)リセット＆先週順位報酬・みんなで協力目標報酬をおてがみ箱へ自動配布 */

(function initRankingModule() {
  const WORKER_BASE = (window.AF_POST_API || 'https://antflow.hiroshi-artcast.workers.dev/post')
    .replace(/\/post\/?$/, '')
    .replace(/\/$/, '');
  const RANK_GET_API = WORKER_BASE + '/ranking';
  const RANK_SUBMIT_API = WORKER_BASE + '/ranking/submit';
  const CFG_KEY = 'antflow-rank-cfg-v1';
  const CLAIMED_KEY = 'antflow-rank-claimed-v1';
  const NICK_KEY = 'antflow-nick-v1';

  let rankBuilt = false;
  let rankBackOv = 'title';
  let curTab = 'weekly';
  let rankData = null;
  let rankLoading = false;
  let lastFetchAt = 0;
  let initialSynced = false;

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function loadCfg() {
    try {
      const o = JSON.parse(localStorage.getItem(CFG_KEY) || '{}');
      return {
        nick: typeof o.nick === 'string' ? o.nick : '',
        optOut: !!o.optOut,
        lastNickServer: typeof o.lastNickServer === 'string' ? o.lastNickServer : ''
      };
    } catch (e) {
      return { nick: '', optOut: false, lastNickServer: '' };
    }
  }
  function saveCfg(o) {
    try { localStorage.setItem(CFG_KEY, JSON.stringify(o)); } catch (e) {}
  }
  function getEffectiveNick() {
    const cfg = loadCfg();
    if (cfg.nick) return cfg.nick;
    try {
      const mk = (localStorage.getItem(NICK_KEY) || '').trim();
      if (mk && mk !== '名無しのありんこ') return mk.slice(0, 14);
    } catch (e) {}
    return cfg.lastNickServer || '';
  }
  function loadClaimed() {
    try { return JSON.parse(localStorage.getItem(CLAIMED_KEY) || '{}') || {}; } catch (e) { return {}; }
  }
  function saveClaimed(o) {
    try { localStorage.setItem(CLAIMED_KEY, JSON.stringify(o)); } catch (e) {}
  }
  function skinEmoji(skKey) {
    if (typeof SKINS !== 'undefined' && Array.isArray(SKINS)) {
      const f = SKINS.find(x => x.k === skKey);
      if (f && f.e) return f.e;
    }
    return '🐜';
  }
  function fmtCountdown(targetMs) {
    if (!targetMs) return '';
    const diff = Math.max(0, targetMs - Date.now());
    const totalMin = Math.floor(diff / 60000);
    const d = Math.floor(totalMin / 1440);
    const h = Math.floor((totalMin % 1440) / 60);
    const m = totalMin % 60;
    if (d > 0) return 'あと ' + d + '日 ' + h + '時間';
    if (h > 0) return 'あと ' + h + '時間 ' + m + '分';
    return 'あと ' + Math.max(1, m) + '分';
  }
  function computeOverallPayload() {
    if (typeof save === 'undefined' || !save) return null;
    let s3 = 0, cleared = 0;
    const tot = typeof TOTAL === 'number' ? TOTAL : 131;
    for (let i = 1; i <= tot; i++) {
      if (save.cleared && save.cleared[i]) {
        cleared++;
        if (save.best && save.best[i] && save.best[i].s >= 3) s3++;
      }
    }
    const stars = typeof totalStars === 'function' ? totalStars() : cleared;
    const talks = (typeof seenTalkSet !== 'undefined' && seenTalkSet && seenTalkSet.size)
      ? seenTalkSet.size
      : (Array.isArray(save.seenTalk) ? save.seenTalk.length : 0);
    return {
      qlv: Math.max(1, Math.floor(Number(save.qlv) || 1)),
      stars,
      s3,
      talks,
      cleared
    };
  }
  function isRankingAllowed() {
    if (typeof isDevMode === 'function' && isDevMode()) return false;
    if (typeof save !== 'undefined' && save && save.settings && save.settings.dev) return false;
    return !loadCfg().optOut;
  }

  /* ---- 週間順位報酬＆みんなで協力目標報酬の自動付与 ---- */
  function weeklyTierReward(rank) {
    if (rank === 1) return { label: '🥇 週間1位（コロニー王者）', coins: 10000, tickets: 2 };
    if (rank === 2) return { label: '🥈 週間2位', coins: 6000, tickets: 1 };
    if (rank === 3) return { label: '🥉 週間3位', coins: 4000, tickets: 1 };
    if (rank >= 4 && rank <= 10) return { label: '🏅 週間TOP10（' + rank + '位）', coins: 2000, tickets: 0 };
    if (rank > 10) return { label: '🐜 週間コロニー杯 参加賞（' + rank + '位）', coins: 500, tickets: 0 };
    return null;
  }

  function processRankingRewards(data) {
    if (!data || !data.ok) return;
    if (typeof isDevMode === 'function' && isDevMode()) return;
    if (typeof save === 'undefined' || !save) return;
    const claimed = loadClaimed();
    let changed = false;
    let totalCoins = 0, totalTickets = 0;
    const notices = [];

    // 1) 今週のみんなで協力目標達成ボーナス（自分が今週1個以上運んでいれば受取）
    if (data.weekly && data.weekly.goalReached && data.weekly.me && data.weekly.me.entry && data.weekly.me.entry.c > 0) {
      const gk = 'goal:' + data.weekId;
      if (!claimed[gk]) {
        claimed[gk] = Date.now();
        changed = true;
        totalCoins += 1000;
        totalTickets += 1;
        notices.push('🤝 みんなで目標達成（🪙+1,000・🎟️+1）');
        if (typeof window.AF_pushInboxItem === 'function') {
          window.AF_pushInboxItem({
            id: 'rank_goal_' + data.weekId,
            kind: 'award',
            badge: '🤝 コロニー協力報酬',
            title: '今週のみんなで目標を達成したよ！',
            body: '今週みんなが運んだキャンディが目標の ' + Number(data.weekly.goal || 20000).toLocaleString() + ' 個を突破しました！参加してくれたお礼にプレゼントをお届けします✨',
            rewardText: '🪙+1,000  🎟️+1'
          });
        }
      }
    }

    // 2) 先週の週間コロニー杯 順位報酬＆協力目標（未受取分）
    const pv = data.prevWeekly;
    if (pv && pv.weekId && pv.myRank > 0 && pv.myCandies > 0) {
      const rk = 'week:' + pv.weekId;
      if (!claimed[rk]) {
        const rw = weeklyTierReward(pv.myRank);
        if (rw) {
          claimed[rk] = Date.now();
          changed = true;
          totalCoins += rw.coins;
          totalTickets += rw.tickets;
          const rwStr = '🪙+' + rw.coins.toLocaleString() + (rw.tickets ? ('  🎟️+' + rw.tickets) : '');
          notices.push('🏆 先週 ' + pv.myRank + '位報酬（' + rwStr + '）');
          if (typeof window.AF_pushInboxItem === 'function') {
            window.AF_pushInboxItem({
              id: 'rank_week_' + pv.weekId,
              kind: 'award',
              badge: '🏆 週間コロニー杯',
              title: rw.label + ' おめでとう！',
              body: '先週（' + pv.weekId.replace(/^W-/, '') + '週）の週間コロニー杯で ' + pv.myCandies.toLocaleString() + ' 個のキャンディを運び、' + pv.count + '人中 ' + pv.myRank + '位 に入賞しました！今週も楽しく遊ぼう🐜✨',
              rewardText: rwStr
            });
          }
        }
      }
      if (pv.goalReached) {
        const pgk = 'goal:' + pv.weekId;
        if (!claimed[pgk]) {
          claimed[pgk] = Date.now();
          changed = true;
          totalCoins += 1000;
          totalTickets += 1;
          notices.push('🤝 先週のみんなで目標達成（🪙+1,000・🎟️+1）');
          if (typeof window.AF_pushInboxItem === 'function') {
            window.AF_pushInboxItem({
              id: 'rank_goal_' + pv.weekId,
              kind: 'award',
              badge: '🤝 コロニー協力報酬',
              title: '先週のみんなで目標達成ボーナス！',
              body: '先週のみんなで目標を達成したお礼をお届けします✨',
              rewardText: '🪙+1,000  🎟️+1'
            });
          }
        }
      }
    }

    if (changed) {
      saveClaimed(claimed);
      save.coins += totalCoins;
      save.tickets += totalTickets;
      if (typeof persist === 'function') persist();
      if (typeof updateCoins === 'function') updateCoins(true);
      if (typeof renderTitle === 'function') renderTitle();
      if (typeof toast === 'function') toast('🎁 ' + notices.join(' / '), 4600);
    }
  }

  /* ---- API通信 ---- */
  async function fetchRanking(force) {
    if (rankLoading) return rankData;
    const now = Date.now();
    if (!force && rankData && now - lastFetchAt < 15000) return rankData;
    rankLoading = true;
    try {
      const creds = typeof window.AF_getCloudCreds === 'function' ? await window.AF_getCloudCreds() : null;
      const url = RANK_GET_API + (creds && creds.uid ? ('?uid=' + encodeURIComponent(creds.uid)) : '');
      const res = await fetch(url, { cache: 'no-store' });
      const d = await res.json().catch(() => null);
      if (res.ok && d && d.ok) {
        rankData = d;
        lastFetchAt = Date.now();
        processRankingRewards(d);
        updateHomeRankButton();
      }
    } catch (e) {} finally {
      rankLoading = false;
    }
    return rankData;
  }

  async function submitRanking(payload) {
    if (typeof isDevMode === 'function' && isDevMode()) return null;
    if (typeof window.AF_getCloudCreds !== 'function') return null;
    const creds = await window.AF_getCloudCreds();
    if (!creds || !creds.uid || !creds.token) return null;
    const cfg = loadCfg();
    const body = Object.assign({
      uid: creds.uid,
      token: creds.token,
      nick: getEffectiveNick(),
      skin: (typeof save !== 'undefined' && save && save.skin) ? save.skin : 'none'
    }, payload || {});
    if (!body.optOut && cfg.optOut) return null;
    try {
      const res = await fetch(RANK_SUBMIT_API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });
      const d = await res.json().catch(() => null);
      if (res.ok && d && d.ok) {
        if (d.nick && !cfg.nick) {
          cfg.lastNickServer = d.nick;
          saveCfg(cfg);
        }
        lastFetchAt = 0; // 次回閲覧時に最新を取得
        return d;
      }
      return d || { ok: false, error: '通信エラー' };
    } catch (e) {
      return { ok: false, error: '通信エラー' };
    }
  }

  /* ---- UI構築 ---- */
  function buildRankingUI() {
    if (rankBuilt) return;
    rankBuilt = true;
    const st = document.createElement('style');
    st.textContent =
      '.rank-home-btn{position:relative;width:100%;margin:6px 0 2px;padding:9px 12px;border:2.5px solid #fff;border-radius:16px;background:linear-gradient(135deg,#fff5d6 0%,#ffe5ee 58%,#e8f7ff 100%);box-shadow:0 4px 0 #dfa97a;display:flex;align-items:center;justify-content:space-between;gap:8px;font:900 13px var(--rf);color:#7a3650;cursor:pointer;text-align:left}' +
      '.rank-home-btn:active{transform:translateY(2px);box-shadow:none}' +
      '.rank-home-l{min-width:0;flex:1}' +
      '.rank-home-l b{display:block;font-size:13px;color:#b83862;line-height:1.25}' +
      '.rank-home-l small{display:block;font-size:10.5px;font-weight:800;color:#7a5466;margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
      '.rank-home-pill{flex:0 0 auto;background:linear-gradient(#ff9fc0,#ff6f9f);color:#fff;font:900 11px var(--rf);padding:5px 10px;border-radius:11px;box-shadow:0 2px 0 #d4507c;white-space:nowrap}' +
      '#ov-ranking .card{display:flex;flex-direction:column;overflow:hidden;padding:14px 12px 12px}' +
      '.rk-prof{display:flex;align-items:center;justify-content:space-between;gap:6px;padding:7px 9px;margin:0 0 6px;border-radius:14px;background:#fff;border:2px solid #ffd8e6;text-align:left;flex-wrap:wrap}' +
      '.rk-prof-id{display:flex;align-items:center;gap:6px;min-width:0;flex:1}' +
      '.rk-prof-ico{font-size:21px;line-height:1;flex:0 0 auto}' +
      '.rk-prof-nm{min-width:0;flex:1}' +
      '.rk-prof-nm b{display:block;font-size:12.5px;color:#b83862;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
      '.rk-prof-nm small{display:block;font-size:10px;color:#8a6a7a;font-weight:800}' +
      '.rk-prof-acts{display:flex;gap:5px;flex:0 0 auto}' +
      '.rk-mini-btn{border:2px solid #fff;border-radius:10px;padding:4px 8px;background:#fff1d6;color:var(--ink);font:900 10.5px var(--rf);box-shadow:0 2px 0 #e2c48c;cursor:pointer;white-space:nowrap}' +
      '.rk-mini-btn.on{background:#e6f8ee;color:#1b6d42;box-shadow:0 2px 0 #9ad9b8}' +
      '.rk-mini-btn.off{background:#f0e6ec;color:#7a6070;box-shadow:0 2px 0 #d2c0ca}' +
      '.rk-rename{display:none;gap:5px;align-items:center;margin:0 0 6px;padding:6px 8px;border-radius:12px;background:#fff8fb;border:2px solid #ffb6cd}' +
      '.rk-rename.on{display:flex}' +
      '.rk-rename input{flex:1;min-width:0;border:1.5px solid #f0c6d6;border-radius:10px;padding:6px 8px;font:800 12.5px var(--rf);color:var(--ink);background:#fff;user-select:text;-webkit-user-select:text;touch-action:auto}' +
      '.rk-rename button{flex:0 0 auto;border:none;border-radius:10px;padding:6px 10px;background:linear-gradient(#ff9fc0,#ff6f9f);color:#fff;font:900 11px var(--rf);cursor:pointer}' +
      '.rk-tabs{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:4px;margin:0 0 7px}' +
      '.rk-tab{border:2px solid #fff;border-radius:11px;padding:6px 1px;background:#fff1d6;color:var(--ink);font:900 10px var(--rf);box-shadow:0 2px 0 #e2c48c;cursor:pointer;white-space:nowrap;overflow:hidden}' +
      '.rk-tab.on{background:linear-gradient(#ff9fc0,#ff6f9f);color:#fff;box-shadow:0 2px 0 #d4507c}' +
      '.rk-body{flex:1 1 auto;min-height:0;overflow-y:auto;overflow-x:hidden;overscroll-behavior-x:none;touch-action:pan-y;padding:0 2px 6px;text-align:left}' +
      '.rk-banner{background:linear-gradient(135deg,#fff9dc,#ffeef5);border:2px solid #ffd260;border-radius:14px;padding:8px 10px;margin:0 0 7px;font-size:11px;line-height:1.45;color:#6e3f10}' +
      '.rk-banner-top{display:flex;align-items:center;justify-content:space-between;gap:6px;font-weight:900;font-size:12px;color:#b83862}' +
      '.rk-goal-bar{height:10px;border-radius:999px;background:#fff;border:1.5px solid #ffd260;overflow:hidden;margin:5px 0 3px}' +
      '.rk-goal-bar i{display:block;height:100%;background:linear-gradient(90deg,#ffcf4a,#ff7aa6,#5fcf9f);transition:width .4s}' +
      '.rk-rewards{display:flex;flex-wrap:wrap;gap:4px;margin-top:5px}' +
      '.rk-rw-chip{background:#fff;border:1px solid #f5d293;border-radius:8px;padding:2px 6px;font-size:9.5px;font-weight:900;color:#8a4f00;white-space:nowrap}' +
      '.rk-daily-card{display:flex;align-items:center;gap:10px;background:#fff;border:2px solid #9ad9b8;border-radius:16px;padding:9px 10px;margin:0 0 7px;box-shadow:0 3px 0 #bfe8d1}' +
      '.rk-daily-card canvas{border-radius:10px;background:#fff6e6;flex:0 0 auto;border:2px solid #ffe0ea}' +
      '.rk-daily-info{flex:1;min-width:0}' +
      '.rk-daily-info b{display:block;font-size:13px;color:#1b6d42}' +
      '.rk-daily-info small{display:block;font-size:10.5px;color:#6a5a6e;margin:2px 0 6px;line-height:1.35}' +
      '.rk-play-btn{width:100%;border:2px solid #fff;border-radius:12px;padding:8px 10px;background:linear-gradient(180deg,#7ae0b8,#42c494);color:#fff;font:900 12.5px var(--rf);box-shadow:0 3px 0 #269c70;cursor:pointer}' +
      '.rk-play-btn:active{transform:translateY(2px);box-shadow:none}' +
      '.rk-me-box{background:linear-gradient(135deg,#eef9ff,#fff3f8);border:2px solid #8fc7f5;border-radius:14px;padding:8px 10px;margin:0 0 8px}' +
      '.rk-me-head{display:flex;align-items:center;justify-content:space-between;gap:6px;font-size:11.5px;font-weight:900;color:#205a8a;margin-bottom:4px}' +
      '.rk-gap{font-size:10.5px;font-weight:900;color:#d63c72;margin:3px 0 0}' +
      '.rk-sec-h{font-size:11.5px;font-weight:900;color:#c0507a;margin:6px 2px 4px;display:flex;justify-content:space-between;align-items:center}' +
      '.rk-row{display:flex;align-items:center;gap:7px;padding:6px 8px;border-radius:12px;background:#fff;border:1.5px solid #ffe2ec;margin-bottom:4px;font-size:12px}' +
      '.rk-row.me{background:linear-gradient(90deg,#fff3f8,#fffbe6);border-color:#ff7aa6;box-shadow:0 2px 0 #f2bfd2}' +
      '.rk-row.top1{background:linear-gradient(90deg,#fff9d6,#fff3c4);border-color:#ffcf4a}' +
      '.rk-row.top2{background:linear-gradient(90deg,#f5f8fc,#eef2f7);border-color:#c2cedb}' +
      '.rk-row.top3{background:linear-gradient(90deg,#fff3e6,#fce4cf);border-color:#e4a878}' +
      '.rk-pos{flex:0 0 32px;text-align:center;font-weight:900;font-size:13px;color:#b83862}' +
      '.rk-ico{flex:0 0 auto;font-size:18px;line-height:1}' +
      '.rk-name{flex:1;min-width:0}' +
      '.rk-name b{display:block;font-size:12px;color:var(--ink);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
      '.rk-name small{display:block;font-size:9.5px;color:#8a6a7a;font-weight:700}' +
      '.rk-val{flex:0 0 auto;text-align:right;font-weight:900;font-size:12.5px;color:#c03060;white-space:nowrap}' +
      '.rk-val small{display:block;font-size:9.5px;font-weight:800;color:#8a6a7a}' +
      '.rk-empty{text-align:center;padding:18px 10px;font-size:12px;font-weight:800;color:#8a6a7a;background:#fff;border:2px dashed #ffd8e6;border-radius:14px}' +
      '.rk-dev-note{background:#fff3e0;border:1.5px solid #ffb74d;border-radius:11px;padding:6px 8px;margin:0 0 6px;font-size:10.5px;font-weight:800;color:#8a4f00;text-align:left}' +
      '.resrank{display:none;margin:5px 0;padding:7px 10px;border-radius:14px;background:linear-gradient(135deg,#fff8dc,#ffeef6);border:2px solid #ffd260;text-align:left;font-size:11.5px;font-weight:800;color:#7a3d10;align-items:center;justify-content:space-between;gap:8px}' +
      '.resrank.on{display:flex}' +
      '.resrank button{flex:0 0 auto;border:none;border-radius:10px;padding:5px 10px;background:linear-gradient(#ff9fc0,#ff6f9f);color:#fff;font:900 11px var(--rf);box-shadow:0 2px 0 #d4507c;cursor:pointer;white-space:nowrap}';
    document.head.appendChild(st);

    const ov = document.createElement('div');
    ov.className = 'ov';
    ov.id = 'ov-ranking';
    ov.innerHTML =
      '<div class="card">' +
      '<h2>🏆 ユーザーランキング</h2>' +
      '<div class="rk-prof" id="rkProf"></div>' +
      '<div class="rk-rename" id="rkRenameBox">' +
        '<input type="text" id="rkNickInput" maxlength="14" placeholder="ニックネーム（14文字まで）">' +
        '<button type="button" id="bRkNickSave">保存</button>' +
      '</div>' +
      '<div class="rk-tabs" id="rkTabs">' +
        '<button type="button" class="rk-tab on" data-rktab="weekly">🏆 週間杯</button>' +
        '<button type="button" class="rk-tab" data-rktab="daily">⚡ きょう</button>' +
        '<button type="button" class="rk-tab" data-rktab="queen">👑 女王Lv</button>' +
        '<button type="button" class="rk-tab" data-rktab="stars">⭐ スター</button>' +
        '<button type="button" class="rk-tab" data-rktab="talk">💬 セリフ</button>' +
      '</div>' +
      '<div class="rk-body" id="rkBody"><div class="rk-empty">ランキングを読み込み中…</div></div>' +
      '<button type="button" class="big sec" id="bRankClose" style="margin-top:8px">とじる</button>' +
      '</div>';
    document.body.appendChild(ov);

    $('#bRankClose').addEventListener('click', () => {
      if (typeof Sound !== 'undefined' && Sound.tap) Sound.tap();
      showOv(rankBackOv || 'title');
    });

    $('#rkTabs').addEventListener('click', e => {
      const btn = e.target.closest('[data-rktab]');
      if (!btn) return;
      if (typeof Sound !== 'undefined' && Sound.tap) Sound.tap();
      curTab = btn.dataset.rktab;
      renderRankingBody();
    });

    $('#bRkNickSave').addEventListener('click', async () => {
      if (typeof Sound !== 'undefined' && Sound.tap) Sound.tap();
      const inp = $('#rkNickInput');
      const val = (inp ? inp.value : '').trim().slice(0, 14);
      const cfg = loadCfg();
      cfg.nick = val;
      saveCfg(cfg);
      if (val) {
        try { localStorage.setItem(NICK_KEY, val); } catch (e) {}
      }
      if (!cfg.optOut && !(typeof isDevMode === 'function' && isDevMode())) {
        const res = await submitRanking({ renameOnly: true, strictNick: !!val, overall: computeOverallPayload() });
        if (res && !res.ok && res.error) {
          toast('⚠️ ' + res.error);
          return;
        }
      }
      $('#rkRenameBox').classList.remove('on');
      renderProfileBar();
      await fetchRanking(true);
      renderRankingBody();
      toast('✨ ランキング名を更新したよ！');
    });

    // クリア画面のランキング速報ボックスを追加
    const qBox = $('#resQueenBox');
    if (qBox && !$('#resRankBox')) {
      qBox.insertAdjacentHTML('afterend', '<div class="resrank" id="resRankBox"></div>');
    }

    // ホーム画面の「いろんなあそびかた」へランキング＆きょうの面ボタンを配置
    const playSlot = $('#homePlaySlot');
    const inboxBtn = $('#bMInbox') || $('.mrow');
    if ((playSlot || inboxBtn) && !$('#bMRanking')) {
      const rb = document.createElement('button');
      rb.type = 'button';
      rb.id = 'bMRanking';
      rb.className = 'rank-home-btn';
      rb.innerHTML =
        '<div class="rank-home-l">' +
          '<b>🏆 ランキング・きょうのチャレンジ</b>' +
          '<small id="rankHomeSub">週間コロニー杯・協力目標・きょうの面</small>' +
        '</div>' +
        '<span class="rank-home-pill">あそぶ ▶</span>' +
        '<em class="dot" id="rankDot"></em>';
      rb.addEventListener('click', () => {
        if (typeof Sound !== 'undefined' && Sound.tap) Sound.tap();
        openRanking('weekly', 'title');
      });
      if (playSlot) playSlot.insertBefore(rb, playSlot.firstChild);
      else inboxBtn.insertAdjacentElement('beforebegin', rb);
    }
  }

  function updateHomeRankButton() {
    const sub = $('#rankHomeSub');
    const dot = $('#rankDot');
    if (!rankData || !rankData.ok) return;
    const wk = rankData.weekly;
    const parts = [];
    if (wk && wk.me) parts.push('今週 ' + wk.me.rank + '位');
    if (wk && wk.goal) {
      const pct = Math.min(100, Math.floor(100 * (wk.totalCandies || 0) / wk.goal));
      parts.push('協力目標 ' + pct + '%');
    }
    if (rankData.dailyStagePos) {
      const art = typeof idAt === 'function' && typeof getArt === 'function' ? getArt(idAt(rankData.dailyStagePos)) : null;
      parts.push('⚡きょう: Lv.' + rankData.dailyStagePos + (art ? ' ' + art.n : ''));
    }
    if (sub && parts.length) sub.textContent = parts.join(' ｜ ');
    if (dot) {
      const unplayedDaily = !(rankData.daily && rankData.daily.me);
      dot.classList.toggle('on', unplayedDaily && isRankingAllowed());
    }
  }

  function renderProfileBar() {
    const box = $('#rkProf');
    if (!box) return;
    const cfg = loadCfg();
    const nick = getEffectiveNick() || '自動ニックネーム（初回送信で決定）';
    const ico = skinEmoji(typeof save !== 'undefined' && save ? save.skin : 'none');
    const dev = typeof isDevMode === 'function' && isDevMode();
    box.innerHTML =
      '<div class="rk-prof-id">' +
        '<span class="rk-prof-ico">' + ico + '</span>' +
        '<div class="rk-prof-nm">' +
          '<b>' + esc(nick) + '</b>' +
          '<small>' + (dev ? '🛠️ 開発モード中は送信オフ' : (cfg.optOut ? '🙈 ランキング非公開（閲覧のみ）' : '🟢 ランキング参加中')) + '</small>' +
        '</div>' +
      '</div>' +
      '<div class="rk-prof-acts">' +
        '<button type="button" class="rk-mini-btn" id="bRkEditNick">✏️ 名前</button>' +
        '<button type="button" class="rk-mini-btn ' + (cfg.optOut ? 'off' : 'on') + '" id="bRkOptToggle">' + (cfg.optOut ? '🙈 非公開' : '🟢 参加ON') + '</button>' +
      '</div>';

    $('#bRkEditNick').onclick = () => {
      if (typeof Sound !== 'undefined' && Sound.tap) Sound.tap();
      const rb = $('#rkRenameBox'), inp = $('#rkNickInput');
      if (rb) {
        const show = !rb.classList.contains('on');
        rb.classList.toggle('on', show);
        if (show && inp) { inp.value = cfg.nick || getEffectiveNick(); inp.focus(); }
      }
    };
    $('#bRkOptToggle').onclick = async () => {
      if (typeof Sound !== 'undefined' && Sound.tap) Sound.tap();
      const next = loadCfg();
      next.optOut = !next.optOut;
      saveCfg(next);
      renderProfileBar();
      if (next.optOut) {
        await submitRanking({ optOut: true });
        toast('🙈 ランキングから自分を非公開にしました');
      } else {
        await submitRanking({ overall: computeOverallPayload() });
        toast('🟢 ランキング参加をONにしました！');
      }
      await fetchRanking(true);
      renderRankingBody();
    };
  }

  function rankMedal(pos) {
    if (pos === 1) return '🥇';
    if (pos === 2) return '🥈';
    if (pos === 3) return '🥉';
    return pos + '位';
  }

  function renderRowHtml(row, mode) {
    const cls = 'rk-row' + (row.isMe ? ' me' : '') + (row.rank === 1 ? ' top1' : row.rank === 2 ? ' top2' : row.rank === 3 ? ' top3' : '');
    let valMain = '', valSub = '';
    if (mode === 'weekly') {
      valMain = '🍬 ' + Number(row.c || 0).toLocaleString();
      valSub = (row.cl || 0) + '回クリア';
    } else if (mode === 'daily') {
      valMain = '⏱️ ' + Number(row.t || 0).toFixed(1) + '秒';
      valSub = '★'.repeat(row.st || 1) + ' / ' + (row.mc || 0) + 'コンボ';
    } else if (mode === 'queen') {
      valMain = '👑 Lv.' + (row.qlv || 1);
      valSub = '⭐' + (row.st || 0);
    } else if (mode === 'stars') {
      valMain = '⭐ ' + (row.st || 0);
      valSub = '★★★×' + (row.s3 || 0);
    } else if (mode === 'talk') {
      valMain = '💬 ' + (row.tk || 0) + '種';
      valSub = 'クリア ' + (row.cl || 0) + '面';
    }
    return '<div class="' + cls + '">' +
      '<div class="rk-pos">' + rankMedal(row.rank) + '</div>' +
      '<span class="rk-ico">' + skinEmoji(row.sk) + '</span>' +
      '<div class="rk-name"><b>' + esc(row.n) + (row.isMe ? '（あなた）' : '') + '</b><small>👑 Lv.' + (row.qlv || 1) + '</small></div>' +
      '<div class="rk-val">' + valMain + '<small>' + valSub + '</small></div>' +
      '</div>';
  }

  function renderRivalBox(view, mode) {
    if (!view || !view.me) {
      const hint = mode === 'weekly'
        ? 'ステージを1回クリアすると週間ランキングに参加できます！'
        : mode === 'daily'
          ? 'きょうのチャレンジ面をクリアするとタイムが記録されます！'
          : 'ステージを遊んで記録を更新すると自動で登録されます！';
      return '<div class="rk-me-box"><div class="rk-me-head"><span>📍 あなたの順位</span><span>未参加</span></div><div style="font-size:11px;font-weight:700;color:#5a4a60">' + hint + '</div></div>';
    }
    const me = view.me;
    let gapTxt = '';
    if (me.rank === 1) {
      gapTxt = '👑 いま1位！その調子で防衛しよう！';
    } else if (me.above && me.above.length) {
      const target = me.above[me.above.length - 1];
      if (mode === 'weekly') {
        const diff = Math.max(1, (target.c || 0) - (me.entry.c || 0) + 1);
        gapTxt = '🔥 ' + target.rank + '位まで あとキャンディ ' + diff.toLocaleString() + ' 個！';
      } else if (mode === 'daily') {
        const diff = Math.max(0.1, Math.round(((me.entry.t || 0) - (target.t || 0)) * 10) / 10);
        gapTxt = '🔥 ' + target.rank + '位まで あと ' + diff.toFixed(1) + ' 秒短縮！';
      } else if (mode === 'queen') {
        const diff = Math.max(1, (target.qlv || 1) - (me.entry.qlv || 1));
        gapTxt = '🔥 ' + target.rank + '位まで あと女王 Lv.+' + diff + '！';
      } else if (mode === 'stars') {
        const diff = Math.max(1, (target.st || 0) - (me.entry.st || 0));
        gapTxt = '🔥 ' + target.rank + '位まで あと ★' + diff + '！';
      } else if (mode === 'talk') {
        const diff = Math.max(1, (target.tk || 0) - (me.entry.tk || 0));
        gapTxt = '🔥 ' + target.rank + '位まで あとセリフ ' + diff + '種！';
      }
    }
    const rivalRows = [].concat(me.above || [], [me.entry], me.below || []);
    return '<div class="rk-me-box">' +
      '<div class="rk-me-head"><span>📍 あなたの順位（前後ライバル）</span><span>' + me.rank + '位 / ' + me.total + '人</span></div>' +
      rivalRows.map(r => renderRowHtml(r, mode)).join('') +
      (gapTxt ? '<div class="rk-gap">' + gapTxt + '</div>' : '') +
      '</div>';
  }

  function renderRankingBody() {
    $('#rkTabs').querySelectorAll('.rk-tab').forEach(b => b.classList.toggle('on', b.dataset.rktab === curTab));
    const body = $('#rkBody');
    if (!body) return;
    if (!rankData || !rankData.ok) {
      body.innerHTML = '<div class="rk-empty">' + (rankLoading ? 'ランキングを読み込み中…' : 'ランキングを取得できませんでした（通信状況を確認してね）') + '</div>';
      return;
    }
    const devNote = (typeof isDevMode === 'function' && isDevMode())
      ? '<div class="rk-dev-note">🛠️ 開発モード中のため閲覧専用です（通常モードでプレイするとランキングに反映されます）</div>'
      : '';

    let html = devNote;
    if (curTab === 'weekly') {
      const wk = rankData.weekly;
      const pct = wk.goal ? Math.min(100, Math.round(1000 * (wk.totalCandies || 0) / wk.goal) / 10) : 0;
      const rem = Math.max(0, (wk.goal || 20000) - (wk.totalCandies || 0));
      html +=
        '<div class="rk-banner">' +
          '<div class="rk-banner-top"><span>🤝 みんなで協力目標</span><span>' + fmtCountdown(rankData.nextWeekMs) + '</span></div>' +
          '<div class="rk-goal-bar"><i style="width:' + pct + '%"></i></div>' +
          '<div style="font-weight:900;font-size:11px">' +
            (wk.goalReached
              ? '🎉 達成！今週参加した全員に 🎟️ガチャ券×1＋🪙1,000 プレゼント！'
              : ('今週の合計 <b>' + Number(wk.totalCandies || 0).toLocaleString() + '</b> / ' + Number(wk.goal || 20000).toLocaleString() + ' 個（あと ' + rem.toLocaleString() + ' 個で全員に🎟️＋🪙1,000！）')) +
          '</div>' +
          '<div class="rk-rewards">' +
            '<span class="rk-rw-chip">🥇1位 🪙1万+🎟️2</span>' +
            '<span class="rk-rw-chip">🥈2位 🪙6千+🎟️1</span>' +
            '<span class="rk-rw-chip">🥉3位 🪙4千+🎟️1</span>' +
            '<span class="rk-rw-chip">🏅TOP10 🪙2千</span>' +
            '<span class="rk-rw-chip">🐜参加賞 🪙500</span>' +
          '</div>' +
        '</div>' +
        renderRivalBox(wk, 'weekly') +
        '<div class="rk-sec-h"><span>🏆 今週のTOP25（月曜0時リセット）</span><span>参加 ' + wk.count + '人</span></div>' +
        (wk.top && wk.top.length ? wk.top.map(r => renderRowHtml(r, 'weekly')).join('') : '<div class="rk-empty">まだ今週の記録がありません。最初の1位を目指そう！🐜✨</div>');
    } else if (curTab === 'daily') {
      const day = rankData.daily;
      const pos = day.stagePos || rankData.dailyStagePos || 5;
      const stId = typeof idAt === 'function' ? idAt(pos) : pos;
      const art = typeof getArt === 'function' ? getArt(stId) : null;
      const artName = art ? art.n : ('ステージ Lv.' + pos);
      const artSize = art ? (art.W + '×' + art.H) : '';
      const dRule = typeof getDailyRule === 'function' ? getDailyRule(rankData.dayId || '') : null;
      const ruleHtml = dRule
        ? '<div style="margin:4px 0 2px;padding:4px 8px;border-radius:10px;background:#fff7d6;border:1.5px solid #f4b740;color:#7a3e00;font-size:10.5px;font-weight:900;line-height:1.35">🎲 本日の特別ルール：' + dRule.ico + ' ' + esc(dRule.name) + '<br><span style="font-weight:800;font-size:10px;color:#935516">' + esc(dRule.desc) + '</span></div>'
        : '';
      html +=
        '<div class="rk-daily-card">' +
          '<canvas id="rkDailyCv" width="68" height="68"></canvas>' +
          '<div class="rk-daily-info">' +
            '<b>⚡ きょうのチャレンジ：Lv.' + pos + '「' + esc(artName) + '」</b>' +
            '<small>' + (artSize ? artSize + ' · ' : '') + '全員おなじ盤面で最速クリア競争！（' + fmtCountdown(rankData.nextDayMs) + '）</small>' +
            ruleHtml +
            '<button type="button" class="rk-play-btn" id="bRkPlayDaily">▶ きょうのチャレンジに挑戦！</button>' +
          '</div>' +
        '</div>' +
        renderRivalBox(day, 'daily') +
        '<div class="rk-sec-h"><span>⚡ きょうの最速クリアTOP25</span><span>挑戦 ' + day.count + '人</span></div>' +
        (day.top && day.top.length ? day.top.map(r => renderRowHtml(r, 'daily')).join('') : '<div class="rk-empty">まだ本日の記録がありません。一番乗りでタイムを残そう！⚡</div>');
    } else if (curTab === 'queen' || curTab === 'stars' || curTab === 'talk') {
      const ov = rankData.overall && rankData.overall[curTab];
      const titleMap = {
        queen: '👑 女王さまレベル 総合TOP25',
        stars: '⭐ 総スター数 総合TOP25',
        talk: '💬 発見セリフ数 総合TOP25'
      };
      html +=
        renderRivalBox(ov, curTab) +
        '<div class="rk-sec-h"><span>' + titleMap[curTab] + '</span><span>登録 ' + ((ov && ov.count) || 0) + '人</span></div>' +
        (ov && ov.top && ov.top.length ? ov.top.map(r => renderRowHtml(r, curTab)).join('') : '<div class="rk-empty">まだ記録がありません。</div>');
    }

    body.innerHTML = html;

    // デイリー面サムネイル描画＆挑戦ボタン結線
    if (curTab === 'daily') {
      const pos = (rankData.daily && rankData.daily.stagePos) || rankData.dailyStagePos || 5;
      const stId = typeof idAt === 'function' ? idAt(pos) : pos;
      const art = typeof getArt === 'function' ? getArt(stId) : null;
      const cv = $('#rkDailyCv');
      if (cv && art && typeof drawThumb === 'function') drawThumb(cv, art, 68, false);
      const pb = $('#bRkPlayDaily');
      if (pb) {
        pb.onclick = () => {
          if (typeof Sound !== 'undefined' && Sound.tap) Sound.tap();
          if (typeof window.AF_startDailyChallenge === 'function') {
            window.AF_startDailyChallenge(pos, rankData.dayId || '');
          }
        };
      }
    }
  }

  async function openRanking(tab, fromOv) {
    buildRankingUI();
    if (tab) curTab = tab;
    rankBackOv = fromOv || 'title';
    renderProfileBar();
    showOv('ranking');
    renderRankingBody();
    // 総合記録がまだ未送信ならついでに同期
    if (!initialSynced && isRankingAllowed()) {
      const ov = computeOverallPayload();
      if (ov && (ov.cleared > 0 || ov.qlv > 1)) {
        initialSynced = true;
        await submitRanking({ overall: ov });
      }
    }
    await fetchRanking(true);
    renderProfileBar();
    renderRankingBody();
  }
  window.AF_openRanking = openRanking;

  /* ---- ステージクリア時の自動送信＆結果画面速報 ---- */
  window.AF_onStageClear = async function (info) {
    buildRankingUI();
    const box = $('#resRankBox');
    if (box) { box.classList.remove('on'); box.innerHTML = ''; }
    if (!info || !isRankingAllowed()) return;
    const res = await submitRanking({
      clear: {
        candies: info.candies || 0,
        maxCombo: info.maxCombo || 0,
        timeSec: info.timeSec || 0,
        stars: info.stars || 1,
        cells: info.cells || info.candies || 0,
        isDaily: !!info.isDaily,
        stagePos: info.stagePos || 0
      },
      overall: computeOverallPayload()
    });
    if (!res || !res.ok) return;
    if (box) {
      const msg = info.isDaily && res.dailyRank
        ? ('⚡ きょうのチャレンジ ' + Number(res.dailyBest || info.timeSec).toFixed(1) + '秒（現在 <b>' + res.dailyRank + '位</b>！）')
        : ('🏆 週間キャンディ +' + Number(info.candies || 0).toLocaleString() + (res.weeklyRank ? ('（現在 <b>' + res.weeklyRank + '位</b>！）') : ''));
      box.innerHTML = '<span>' + msg + '</span><button type="button" id="bClearRankOpen">🏆 順位を見る</button>';
      box.classList.add('on');
      const btn = $('#bClearRankOpen');
      if (btn) btn.onclick = () => {
        if (typeof Sound !== 'undefined' && Sound.tap) Sound.tap();
        openRanking(info.isDaily ? 'daily' : 'weekly', 'clear');
      };
    }
    // みんなで目標達成チェックのため少し後に最新を取得
    if (res.goalReached) {
      setTimeout(() => fetchRanking(true), 600);
    }
  };

  /* ---- 起動時の初期同期＆先週報酬チェック ---- */
  window.AF_onCloudReady = function () {
    buildRankingUI();
    setTimeout(async () => {
      if (isRankingAllowed() && !initialSynced) {
        const ov = computeOverallPayload();
        if (ov && (ov.cleared > 0 || ov.qlv > 1)) {
          initialSynced = true;
          await submitRanking({ overall: ov });
        }
      }
      await fetchRanking(false);
    }, 1800);
  };

  buildRankingUI();
})();

AF_LOADED.push('ranking.js');
