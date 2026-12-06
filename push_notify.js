// File: push_notify.js
// Web Push（PWAプッシュ通知）登録・解除・初回ごほうび・iOSホーム画面誘導・運営一斉送信UI
'use strict';

(function initPushNotify() {
  const WORKER_BASE = (window.AF_POST_API || 'https://antflow.hiroshi-artcast.workers.dev/post')
    .replace(/\/post\/?$/, '')
    .replace(/\/$/, '');
  const SNOOZE_KEY = 'antflow-push-snooze-v1';
  const SYNC_KEY = 'antflow-push-sync-v1';
  const SNOOZE_MS = 3 * 86400 * 1000;
  const REFRESH_MS = 7 * 86400 * 1000;
  const REWARD = { c: 2000, t: 1 };

  const ua = navigator.userAgent || '';
  const isIOS = /iPhone|iPad|iPod/i.test(ua) || (/Macintosh/i.test(ua) && navigator.maxTouchPoints > 1);
  const isAndroid = /Android/i.test(ua);
  const isMobile = isIOS || isAndroid;
  const isInApp = /Line\/|LIFF|Instagram|FBAN|FBAV|Twitter|MicroMessenger/i.test(ua);
  const isStandalone = () =>
    (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) ||
    window.navigator.standalone === true;

  const hasSW = 'serviceWorker' in navigator;
  const hasPush = hasSW && 'PushManager' in window && 'Notification' in window;

  const state = {
    reg: null,
    sub: null,
    vapidKey: '',
    busy: false,
    prevOv: 'title',
    statsCount: null
  };

  function urlB64ToUint8Array(base64String) {
    const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
    const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
    const raw = atob(base64);
    const out = new Uint8Array(raw.length);
    for (let i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
    return out;
  }

  function permState() {
    if (!('Notification' in window)) return 'unsupported';
    return Notification.permission || 'default';
  }

  function isSnoozed() {
    try {
      const until = Number(localStorage.getItem(SNOOZE_KEY) || 0);
      return until > Date.now();
    } catch {
      return false;
    }
  }

  function snoozePushBanner() {
    try { localStorage.setItem(SNOOZE_KEY, String(Date.now() + SNOOZE_MS)); } catch {}
    refreshPushUI();
  }

  function clearSnooze() {
    try { localStorage.removeItem(SNOOZE_KEY); } catch {}
  }

  function hasRewarded() {
    return !!(typeof save !== 'undefined' && save && save.flags && save.flags.pushReward);
  }

  function rewardLabel() {
    return hasRewarded() ? '' : '🎁 初回ONで 🪙2,000＋🎟️1';
  }

  function platformTag() {
    if (isIOS) return isStandalone() ? 'ios-pwa' : 'ios-web';
    if (isAndroid) return isStandalone() ? 'android-pwa' : 'android-web';
    return 'desktop';
  }

  async function ensureSW() {
    if (!hasSW) return null;
    if (state.reg) return state.reg;
    try {
      const reg = await navigator.serviceWorker.register('sw.js', { scope: './' });
      const ready = await navigator.serviceWorker.ready.catch(() => reg);
      state.reg = ready || reg;
      return state.reg;
    } catch {
      return null;
    }
  }

  async function fetchVapidKey() {
    if (state.vapidKey) return state.vapidKey;
    const res = await fetch(WORKER_BASE + '/push/vapid-key', { cache: 'no-store' });
    const d = await res.json().catch(() => ({}));
    if (!res.ok || !d.ok || !d.publicKey) {
      throw new Error((d && d.error) || '通知サーバーが準備中です');
    }
    state.vapidKey = d.publicKey;
    return d.publicKey;
  }

  async function syncSubscriptionToServer(sub) {
    if (!sub) return false;
    let uid = '';
    try {
      if (typeof window.AF_getCloudCreds === 'function') {
        const c = await window.AF_getCloudCreds();
        if (c && c.uid) uid = c.uid;
      }
    } catch {}
    const res = await fetch(WORKER_BASE + '/push/subscribe', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        subscription: sub.toJSON ? sub.toJSON() : sub,
        uid,
        platform: platformTag()
      })
    });
    const d = await res.json().catch(() => ({}));
    if (!res.ok || !d.ok) {
      throw new Error((d && d.error) || '通知の登録に失敗しました');
    }
    try { localStorage.setItem(SYNC_KEY, String(Date.now())); } catch {}
    return true;
  }

  async function checkSubscription(refreshServer) {
    if (!hasPush) {
      state.sub = null;
      refreshPushUI();
      return null;
    }
    const reg = await ensureSW();
    if (!reg || !reg.pushManager) {
      state.sub = null;
      refreshPushUI();
      return null;
    }
    try {
      const sub = await reg.pushManager.getSubscription();
      state.sub = sub || null;
      if (sub && refreshServer) {
        let last = 0;
        try { last = Number(localStorage.getItem(SYNC_KEY) || 0); } catch {}
        if (Date.now() - last > REFRESH_MS) {
          syncSubscriptionToServer(sub).catch(() => {});
        }
      }
    } catch {
      state.sub = null;
    }
    refreshPushUI();
    return state.sub;
  }

  function grantOptInRewardIfFirst() {
    if (typeof save === 'undefined' || !save) return false;
    if (!save.flags || typeof save.flags !== 'object') save.flags = {};
    if (save.flags.pushReward) return false;
    save.flags.pushReward = 1;
    if (typeof grantReward === 'function') grantReward(REWARD);
    else {
      save.coins = (save.coins || 0) + REWARD.c;
      save.tickets = (save.tickets || 0) + REWARD.t;
    }
    if (typeof persist === 'function') persist();
    if (typeof updateCoins === 'function') updateCoins(true);
    if (typeof Sound !== 'undefined' && Sound.albumIn) Sound.albumIn();
    if (typeof Fx !== 'undefined' && Fx.burst) {
      Fx.burst(window.innerWidth / 2, window.innerHeight * 0.4, 34, 260, ['star', 'dot', 'conf']);
    }
    return true;
  }

  async function enablePush() {
    if (state.busy) return false;
    if (!hasPush) {
      openPushGuide(G && G.overlay);
      return false;
    }
    if (permState() === 'denied') {
      openPushGuide(G && G.overlay);
      return false;
    }
    state.busy = true;
    refreshPushUI();
    try {
      const perm = await Notification.requestPermission();
      if (perm !== 'granted') {
        refreshPushUI();
        if (perm === 'denied') {
          toast('通知が拒否されました。ブラウザ設定から変更できます', 3400);
          openPushGuide(G && G.overlay);
        } else {
          toast('通知の許可がキャンセルされました', 2400);
        }
        return false;
      }
      const reg = await ensureSW();
      if (!reg || !reg.pushManager) throw new Error('Service Workerを利用できません');
      let sub = await reg.pushManager.getSubscription();
      if (!sub) {
        const vapidKey = await fetchVapidKey();
        sub = await reg.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: urlB64ToUint8Array(vapidKey)
        });
      }
      await syncSubscriptionToServer(sub);
      state.sub = sub;
      clearSnooze();
      if (typeof window.AF_getHeartFullAt === 'function') {
        syncHeartReminder(window.AF_getHeartFullAt(), true);
      }
      const gotBonus = grantOptInRewardIfFirst();
      refreshPushUI();

      // 初回ON時に「ちゃんと届く」体験のウェルカム通知をローカル表示
      if (reg && typeof reg.showNotification === 'function') {
        reg.showNotification('🐜 ありんこ王国 通知ON完了！', {
          body: '女王さま「イベントや新ステージができたらすぐにお知らせするわね♪」',
          icon: './icon-192.png',
          badge: './icon-192.png',
          tag: 'antflow-welcome',
          data: { url: './' }
        }).catch(() => {});
      }
      if (gotBonus) {
        toast('🔔 通知ONありがとう！🎁 🪙2,000＋🎟️ガチャ券1まい を贈ったよ✨', 4400);
      } else {
        toast('🔔 イベント・新ステージ通知をONにしたよ！', 2800);
      }
      if (G && G.overlay === 'push') {
        showOv(state.prevOv && state.prevOv !== 'push' ? state.prevOv : 'title');
      }
      return true;
    } catch (e) {
      toast('⚠️ ' + (e && e.message ? e.message : '通知の設定に失敗しました'), 3600);
      return false;
    } finally {
      state.busy = false;
      refreshPushUI();
    }
  }

  async function disablePush() {
    if (state.busy) return false;
    state.busy = true;
    refreshPushUI();
    try {
      const reg = await ensureSW();
      const sub = (reg && reg.pushManager) ? await reg.pushManager.getSubscription() : state.sub;
      if (sub) {
        await fetch(WORKER_BASE + '/push/unsubscribe', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ endpoint: sub.endpoint })
        }).catch(() => {});
        await sub.unsubscribe().catch(() => {});
      }
      state.sub = null;
      toast('🔕 プッシュ通知をOFFにしました', 2400);
      return true;
    } catch {
      toast('⚠️ 通知OFFの切り替えに失敗しました', 2800);
      return false;
    } finally {
      state.busy = false;
      refreshPushUI();
    }
  }

  async function sendSelfTestPush() {
    if (state.busy) return;
    if (!state.sub) {
      toast('先に通知をONにしてね！');
      return;
    }
    state.busy = true;
    refreshPushUI();
    try {
      const res = await fetch(WORKER_BASE + '/push/test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ subscription: state.sub.toJSON ? state.sub.toJSON() : state.sub })
      });
      const d = await res.json().catch(() => ({}));
      if (!res.ok || !d.ok) {
        if (d && d.gone) {
          await state.sub.unsubscribe().catch(() => {});
          state.sub = null;
        }
        toast('⚠️ ' + ((d && d.error) || 'テスト通知の送信に失敗しました'), 3400);
      } else {
        toast('📩 サーバーからテスト通知を送信したよ！（数秒以内に届きます）', 3600);
      }
    } catch {
      toast('⚠️ 通信エラー：テスト通知を送れませんでした', 3200);
    } finally {
      state.busy = false;
      refreshPushUI();
    }
  }

  /* ==================== スタイル注入 ==================== */
  const st = document.createElement('style');
  st.textContent =
    '.push-card{position:relative;margin:8px 0 4px;padding:10px 30px 10px 12px;border-radius:16px;background:linear-gradient(135deg,#fff8e6,#fff0f6);border:2.5px solid #ffb6cd;box-shadow:0 3px 0 #f0b0c8;text-align:left;display:flex;align-items:center;gap:10px;cursor:pointer}' +
    '.push-card:active{transform:translateY(2px);box-shadow:0 1px 0 #f0b0c8}' +
    '.push-card .pc-ico{width:36px;height:36px;border-radius:12px;background:linear-gradient(135deg,#ff9fc0,#ffcf4a);display:flex;align-items:center;justify-content:center;font-size:20px;flex:0 0 auto;box-shadow:0 2px 6px rgba(228,106,146,.28)}' +
    '.push-card .pc-tx{flex:1;min-width:0;line-height:1.3}' +
    '.push-card .pc-tx b{display:block;font-size:12.5px;color:#c03060}' +
    '.push-card .pc-tx small{display:block;font-size:10.5px;font-weight:700;color:#6c5064;margin-top:2px}' +
    '.push-card .pc-rw{display:inline-block;margin-top:3px;padding:1px 7px;border-radius:999px;background:#ffe078;color:#7a4500;font:900 10px var(--rf);border:1.5px solid #fff}' +
    '.push-card .pc-x{position:absolute;top:5px;right:6px;width:22px;height:22px;border:none;border-radius:50%;background:rgba(140,90,115,.14);color:#7a5064;font:900 11px var(--rf);cursor:pointer;line-height:22px;padding:0}' +
    '.push-inbox-bar{margin:0 0 8px;padding:8px 10px;border-radius:14px;background:linear-gradient(135deg,#fff7df,#fff0f6);border:2px solid #ffb6cd;display:flex;align-items:center;justify-content:space-between;gap:8px;text-align:left;cursor:pointer}' +
    '.push-inbox-bar b{display:block;font-size:11.5px;color:#c03060;line-height:1.3}' +
    '.push-inbox-bar small{display:block;font-size:10px;font-weight:700;color:#6c5064;margin-top:1px}' +
    '.push-inbox-bar span.pib-btn{flex:0 0 auto;padding:6px 10px;border-radius:11px;background:linear-gradient(180deg,#86e3bb,#5fcf9f);color:#fff;font:900 11px var(--rf);box-shadow:0 2px 0 #3fae7f;white-space:nowrap}' +
    '.push-set-sub{display:block;font-size:10.5px;font-weight:700;color:#8a6a7a;margin-top:2px}' +
    '.push-owner-box{display:none;margin:10px 0 4px;padding:10px;border-radius:14px;background:#f4f9ff;border:2px solid #b8dcff;text-align:left}' +
    'body.af-owner.dev .push-owner-box{display:block}' +
    '.push-owner-box h4{margin:0 0 6px;font-size:12.5px;color:#2c669e}' +
    '.push-owner-box input,.push-owner-box textarea{width:100%;box-sizing:border-box;border:1.5px solid #cfe6ff;border-radius:10px;padding:7px 9px;font:700 12px var(--rf);color:var(--ink);background:#fff;margin-bottom:6px}' +
    '.push-owner-box textarea{min-height:56px;resize:vertical}';
  document.head.appendChild(st);

  /* ==================== 各画面への導線配置 ==================== */
  // 1) ホーム画面バナー (#homePushCard)
  const homePushSlot = document.querySelector('#homePushSlot');
  const homeDaily = document.querySelector('#homeDailyChip');
  const homeCard = document.createElement('div');
  homeCard.id = 'homePushCard';
  homeCard.className = 'push-card';
  homeCard.style.display = 'none';
  homeCard.innerHTML =
    '<div class="pc-ico">🔔</div>' +
    '<div class="pc-tx">' +
      '<b id="homePushTitle">イベント・新ステージ通知をONにしよう！</b>' +
      '<small id="homePushSub">新しいステージやコンテスト開始をお知らせするよ</small>' +
      '<span class="pc-rw" id="homePushRw">🎁 初回ONで 🪙2,000＋🎟️1</span>' +
    '</div>' +
    '<button type="button" class="pc-x" id="bHomePushSnooze" aria-label="あとで">✕</button>';
  if (homePushSlot) {
    homePushSlot.appendChild(homeCard);
  } else if (homeDaily && homeDaily.parentNode) {
    homeDaily.insertAdjacentElement('afterend', homeCard);
  }
  const homeMainCta = document.querySelector('#homeMainCta');
  const homeNextGoal = document.querySelector('#homeNextGoal');
  let homeMainNudge = null;
  if (homeMainCta && homeNextGoal) {
    homeMainNudge = document.createElement('div');
    homeMainNudge.id = 'homeMainPushNudge';
    homeMainNudge.className = 'af-push-nudge';
    homeMainNudge.style.display = 'none';
    homeMainNudge.innerHTML =
      '<button type="button" class="af-push-nudge-btn" id="bHomeMainPush">🔔 満タン通知ONで <b>🎁🪙2,000＋🎟️1</b></button>' +
      '<button type="button" class="af-push-nudge-x" id="bHomeMainPushX" aria-label="あとで">✕</button>';
    homeNextGoal.insertAdjacentElement('afterend', homeMainNudge);
    homeMainNudge.addEventListener('click', (e) => {
      if (e.target.closest('#bHomeMainPushX')) {
        e.stopPropagation();
        if (typeof Sound !== 'undefined') Sound.tap();
        snoozePushBanner();
        toast('3日後にまた案内するね（⚙️せってい からもONにできるよ）', 3000);
        return;
      }
      if (typeof Sound !== 'undefined') Sound.tap();
      if (canDirectSubscribe()) enablePush();
      else openPushGuide('title');
    });
  }
  homeCard.addEventListener('click', (e) => {
    if (e.target.closest('#bHomePushSnooze')) {
      e.stopPropagation();
      if (typeof Sound !== 'undefined') Sound.tap();
      snoozePushBanner();
      toast('3日後にまた案内するね（いつでも ⚙️せってい からONにできるよ）', 3000);
      return;
    }
    if (typeof Sound !== 'undefined') Sound.tap();
    if (canDirectSubscribe()) enablePush();
    else openPushGuide('title');
  });

  // 2) クリア画面ボタン (#bClearPush)
  const clearPromoSlot = document.querySelector('#clearPromoSlot');
  const clearA2hs = document.querySelector('#bClearA2hs');
  const clearPushBtn = document.createElement('button');
  clearPushBtn.type = 'button';
  clearPushBtn.className = 'big mint';
  clearPushBtn.id = 'bClearPush';
  clearPushBtn.style.display = 'none';
  clearPushBtn.textContent = '🔔 通知ONで 🎁🪙2,000＋🎟️1！';
  if (clearPromoSlot) {
    clearPromoSlot.insertBefore(clearPushBtn, clearPromoSlot.firstChild);
  } else if (clearA2hs && clearA2hs.parentNode) {
    clearA2hs.insertAdjacentElement('beforebegin', clearPushBtn);
  }
  clearPushBtn.addEventListener('click', () => {
    if (typeof Sound !== 'undefined') Sound.tap();
    if (canDirectSubscribe()) enablePush();
    else openPushGuide('clear');
  });

  // 3) おてがみ箱トップバナー (#inboxPushBar)
  const inboxList = document.querySelector('#inboxList');
  const inboxBar = document.createElement('div');
  inboxBar.id = 'inboxPushBar';
  inboxBar.className = 'push-inbox-bar';
  inboxBar.style.display = 'none';
  inboxBar.innerHTML =
    '<div><b id="inboxPushTitle">🔔 おしらせをスマホ通知で受け取る</b><small id="inboxPushSub">イベント・新ステージを逃さずキャッチ！</small></div>' +
    '<span class="pib-btn" id="inboxPushBtn">通知ON 🎁</span>';
  if (inboxList && inboxList.parentNode) {
    inboxList.insertAdjacentElement('beforebegin', inboxBar);
  }
  inboxBar.addEventListener('click', () => {
    if (typeof Sound !== 'undefined') Sound.tap();
    if (canDirectSubscribe()) enablePush();
    else openPushGuide('inbox');
  });

  // 4) 「ホーム画面に追加」モーダル内にも通知特典を追加
  const a2hsBody = document.querySelector('#a2hsBody');
  if (a2hsBody && a2hsBody.parentNode) {
    const bonus = document.createElement('div');
    bonus.id = 'a2hsPushBonus';
    bonus.style.cssText = 'background:linear-gradient(135deg,#fff8de,#fff0f6);border:2px solid #ffd166;border-radius:12px;padding:7px 10px;margin:0 0 6px;text-align:left;font-size:11.5px;line-height:1.5';
    bonus.innerHTML = '<b>🔔 さらに！通知も受け取れるようになるよ</b><br>ホーム画面アイコンから開いて通知をONにすると <b style="color:#c03060">🎁 🪙2,000＋🎟️ガチャ券1まい</b> プレゼント！';
    a2hsBody.insertAdjacentElement('beforebegin', bonus);
  }

  // 5) 設定画面に「🔔 通知」セクション＆運営送信パネルを追加
  const setPushSlot = document.querySelector('#setPushSlot');
  const setTransferBtn = document.querySelector('#bSetTransfer');
  const pushSetHtml =
    '<label class="row" id="pushSetRow">' +
      '<span>🔔 イベント・新ステージ通知<small class="push-set-sub" id="pushSetSub"></small></span>' +
      '<input type="checkbox" id="pushToggleChk"><i></i>' +
    '</label>' +
    '<button type="button" class="big sec" id="bPushTest" style="display:none;margin-top:8px">📩 テスト通知を自分へ送る</button>' +
    '<button type="button" class="big mint" id="bPushGuide" style="display:none;margin-top:8px">🔔 通知の受け取り方（🎁 🪙2,000＋🎟️1）</button>' +
    '<div class="push-owner-box" id="pushOwnerBox">' +
      '<h4>📣 運営プッシュ一斉送信（オーナー専用）</h4>' +
      '<div style="display:flex;align-items:center;justify-content:space-between;gap:6px;margin-bottom:6px;font-size:11px;font-weight:800;color:#2c669e">' +
        '<span id="pushAdmCount">登録端末数：未確認</span>' +
        '<button type="button" id="bPushAdmStat" style="border:1.5px solid #9cc8f5;border-radius:8px;background:#fff;color:#2c669e;font:900 10.5px var(--rf);padding:3px 8px;cursor:pointer">🔄 端末数確認</button>' +
      '</div>' +
      '<input type="text" id="pushAdmTitle" maxlength="80" placeholder="タイトル（例：🎉 新ステージ追加！）">' +
      '<textarea id="pushAdmBody" maxlength="220" placeholder="本文（例：新しいステージが登場したよ！さっそくあそぼう♪）"></textarea>' +
      '<input type="text" id="pushAdmUrl" maxlength="160" value="./" placeholder="遷移先（通常は ./ のままでOK）">' +
      '<button type="button" class="big" id="bPushAdmSend" style="margin-top:4px;height:44px;font-size:14px">📣 全員にプッシュ通知を送る</button>' +
    '</div>';
  if (setPushSlot) {
    setPushSlot.insertAdjacentHTML('beforeend', pushSetHtml);
  } else if (setTransferBtn && setTransferBtn.parentNode) {
    setTransferBtn.insertAdjacentHTML('beforebegin', pushSetHtml);
  }

  const pushChk = document.querySelector('#pushToggleChk');
  if (pushChk) {
    pushChk.addEventListener('change', async () => {
      const wantOn = pushChk.checked;
      if (wantOn) {
        if (!canDirectSubscribe()) {
          pushChk.checked = false;
          openPushGuide('settings');
          return;
        }
        const ok = await enablePush();
        pushChk.checked = !!ok;
      } else {
        if (state.sub && confirm('イベントや新ステージのスマホ通知をOFFにしますか？')) {
          await disablePush();
        }
        pushChk.checked = !!state.sub;
      }
    });
  }
  const btnPushTest = document.querySelector('#bPushTest');
  if (btnPushTest) btnPushTest.addEventListener('click', () => { if (typeof Sound !== 'undefined') Sound.tap(); sendSelfTestPush(); });
  const btnPushGuide = document.querySelector('#bPushGuide');
  if (btnPushGuide) btnPushGuide.addEventListener('click', () => { if (typeof Sound !== 'undefined') Sound.tap(); openPushGuide('settings'); });

  // 運営者用コマンドイベント
  const btnAdmStat = document.querySelector('#bPushAdmStat');
  if (btnAdmStat) {
    btnAdmStat.addEventListener('click', async () => {
      if (typeof Sound !== 'undefined') Sound.tap();
      const lbl = document.querySelector('#pushAdmCount');
      btnAdmStat.disabled = true;
      try {
        const creds = typeof window.AF_getCloudCreds === 'function' ? await window.AF_getCloudCreds() : null;
        if (!creds) throw new Error('認証情報を取得できません');
        const res = await fetch(WORKER_BASE + '/push/stats', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ownerUid: creds.uid, ownerToken: creds.token })
        });
        const d = await res.json().catch(() => ({}));
        if (!res.ok || !d.ok) throw new Error((d && d.error) || '取得失敗');
        state.statsCount = d.count;
        if (lbl) lbl.textContent = '登録端末数：' + d.count + '台';
      } catch (e) {
        toast('⚠️ ' + (e && e.message ? e.message : '取得失敗'), 3000);
      } finally {
        btnAdmStat.disabled = false;
      }
    });
  }

  const btnAdmSend = document.querySelector('#bPushAdmSend');
  if (btnAdmSend) {
    btnAdmSend.addEventListener('click', async () => {
      if (typeof Sound !== 'undefined') Sound.tap();
      const title = (document.querySelector('#pushAdmTitle').value || '').trim();
      const msg = (document.querySelector('#pushAdmBody').value || '').trim();
      const url = (document.querySelector('#pushAdmUrl').value || './').trim() || './';
      if (!title || !msg) {
        toast('タイトルと本文を入力してね！');
        return;
      }
      if (!confirm('登録中の全端末へプッシュ通知を送信しますか？\n\nタイトル：' + title + '\n本文：' + msg)) return;
      btnAdmSend.disabled = true;
      btnAdmSend.textContent = '送信中…';
      try {
        const creds = typeof window.AF_getCloudCreds === 'function' ? await window.AF_getCloudCreds() : null;
        if (!creds) throw new Error('認証情報を取得できません');
        let cursor = '', totalSent = 0, totalFailed = 0, totalRemoved = 0;
        for (let i = 0; i < 200; i++) {
          const res = await fetch(WORKER_BASE + '/push/broadcast', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              ownerUid: creds.uid,
              ownerToken: creds.token,
              mode: 'manual',
              title,
              body: msg,
              url,
              tag: 'owner-' + Date.now(),
              cursor
            })
          });
          const d = await res.json().catch(() => ({}));
          if (!res.ok || !d.ok) throw new Error((d && d.error) || '送信エラー');
          totalSent += Number(d.sent) || 0;
          totalFailed += Number(d.failed) || 0;
          totalRemoved += Number(d.removed) || 0;
          if (d.done || !d.nextCursor) break;
          cursor = d.nextCursor;
        }
        toast('📣 送信完了！成功 ' + totalSent + '台（失敗 ' + totalFailed + ' / 無効削除 ' + totalRemoved + '）', 4800);
        document.querySelector('#pushAdmTitle').value = '';
        document.querySelector('#pushAdmBody').value = '';
      } catch (e) {
        toast('⚠️ ' + (e && e.message ? e.message : '送信に失敗しました'), 3600);
      } finally {
        btnAdmSend.disabled = false;
        btnAdmSend.textContent = '📣 全員にプッシュ通知を送る';
      }
    });
  }

  /* ==================== 専用案内モーダル (#ov-push) ==================== */
  const pov = document.createElement('div');
  pov.className = 'ov';
  pov.id = 'ov-push';
  pov.innerHTML =
    '<div class="card">' +
      '<img src="assets/ant-mascot.png?v=20261124b" alt="ありんこ隊" style="width:76px;height:auto;margin:0 auto 4px;display:block">' +
      '<h2>🔔 イベント・新ステージ通知</h2>' +
      '<p style="font-size:12.5px;line-height:1.55;margin:4px 0">女王さま「新しいステージや楽しいイベントが始まったら、お城からすぐにお知らせを届けるわね♪」</p>' +
      '<div id="pushModalRw" style="background:linear-gradient(135deg,#fff8d6,#fff0f6);border:2px solid #ffd166;border-radius:14px;padding:8px 10px;margin:6px 0;font:900 12px var(--rf);color:#c03060">🎁 初回通知ONごほうび：🪙 2,000コイン ＋ 🎟️ ガチャ券 1まい</div>' +
      '<div id="pushModalBody" style="background:#fff;border:2px solid #ffd3e2;border-radius:14px;padding:10px 12px;margin:6px 0;text-align:left;font-size:12px;line-height:1.65"></div>' +
      '<button type="button" class="big pulse" id="bPushModalGo" style="display:none">🔔 通知をONにする！</button>' +
      '<button type="button" class="big mint" id="bPushModalTransfer" style="display:none">☁️ セーブデータの引継ぎ方法</button>' +
      '<button type="button" class="big sec" id="bPushModalCopy" style="display:none">📋 URLをコピーする</button>' +
      '<button type="button" class="big sec" id="bPushClose">とじる</button>' +
      '<button type="button" class="link" id="bPushSnooze">いまはしない（3日間非表示）</button>' +
    '</div>';
  document.body.appendChild(pov);

  function canDirectSubscribe() {
    if (!hasPush) return false;
    if (isIOS && !isStandalone()) return false;
    if (permState() === 'denied') return false;
    return true;
  }

  function renderPushModal() {
    const body = document.querySelector('#pushModalBody');
    const go = document.querySelector('#bPushModalGo');
    const tr = document.querySelector('#bPushModalTransfer');
    const cp = document.querySelector('#bPushModalCopy');
    const rw = document.querySelector('#pushModalRw');
    const snz = document.querySelector('#bPushSnooze');
    if (!body) return;
    if (rw) rw.style.display = hasRewarded() ? 'none' : '';
    if (snz) snz.style.display = state.sub ? 'none' : '';

    if (state.sub) {
      body.innerHTML = '<div><b>✅ 通知はすでにONになっています！</b></div><div>イベントや新ステージが追加されたときにお届けするよ。</div>';
      go.style.display = 'none';
      tr.style.display = 'none';
      cp.style.display = 'none';
      return;
    }

    if (isInApp) {
      body.innerHTML =
        '<div><b style="color:#e46a92">いまアプリ内ブラウザ（LINE等）で開いています！</b></div>' +
        '<div>通知を受け取るには、下のURLコピーから <b>' + (isIOS ? 'Safari' : 'Chrome') + '</b> で開いてね。</div>' +
        (isIOS ? '<div>開いたあと <b>「□↑（共有）」＞「ホーム画面に追加」</b> をすると通知をONにできます！</div>' : '');
      go.style.display = 'none';
      tr.style.display = 'none';
      cp.style.display = '';
      return;
    }

    if (isIOS && !isStandalone()) {
      body.innerHTML =
        '<div><b style="color:#c03060">📱 iPhone / iPad で通知を受け取る手順</b></div>' +
        '<div><b>①</b> 画面下の共有ボタン <b>「□↑」</b> をタップ</div>' +
        '<div><b>②</b> 下にスクロールして <b>「ホーム画面に追加」</b> をタップ</div>' +
        '<div><b>③</b> ホーム画面にできたアイコンから開いて <b>「🔔 通知ON」</b>！</div>' +
        '<div style="margin-top:5px;color:#8a6a7a;font-size:11px">※ ホーム画面アプリにすると画面も広くなって遊びやすいよ！（セーブ引き継ぎも設定からかんたん）</div>';
      go.style.display = 'none';
      tr.style.display = (typeof gotCount === 'function' && gotCount() > 0) ? '' : 'none';
      cp.style.display = 'none';
      return;
    }

    if (permState() === 'denied') {
      body.innerHTML =
        '<div><b style="color:#c03060">⚠️ ブラウザの通知がブロックされています</b></div>' +
        '<div>端末またはブラウザの「設定」＞「通知」または「サイトの設定」から、このサイトの通知を <b>許可</b> に変更してから、もう一度ONにしてね。</div>';
      go.style.display = 'none';
      tr.style.display = 'none';
      cp.style.display = 'none';
      return;
    }

    if (!hasPush) {
      body.innerHTML =
        '<div>お使いのブラウザではWebプッシュ通知に対応していません。</div>' +
        (isIOS ? '<div>※ iPhone / iPad は iOS 16.4以降のホーム画面アプリで対応しています。</div>' : '<div>Chrome / Edge / Safari などの最新ブラウザでお試しください。</div>');
      go.style.display = 'none';
      tr.style.display = 'none';
      cp.style.display = 'none';
      return;
    }

    body.innerHTML =
      '<div>下のボタンを押して、ブラウザの確認ポップアップで <b>「許可」</b> を選ぶだけ！</div>' +
      '<div style="margin-top:4px;color:#8a6a7a;font-size:11px">※ いつでも「⚙️ せってい」からOFFにできます。うるさい広告通知は送りません。</div>';
    go.style.display = '';
    go.disabled = state.busy;
    go.textContent = state.busy ? '登録中…' : (hasRewarded() ? '🔔 通知をONにする！' : '🔔 通知をONにして 🪙2,000＋🎟️1 もらう！');
    tr.style.display = 'none';
    cp.style.display = 'none';
  }

  function openPushGuide(from) {
    state.prevOv = from || (typeof G !== 'undefined' && G.overlay) || 'title';
    renderPushModal();
    if (typeof showOv === 'function') showOv('push');
  }

  document.querySelector('#bPushModalGo').addEventListener('click', () => {
    if (typeof Sound !== 'undefined') Sound.tap();
    enablePush();
  });
  document.querySelector('#bPushModalTransfer').addEventListener('click', () => {
    if (typeof Sound !== 'undefined') Sound.tap();
    if (typeof window.AF_openTransfer === 'function') window.AF_openTransfer('push');
  });
  document.querySelector('#bPushModalCopy').addEventListener('click', () => {
    const url = 'https://hirocast.github.io/antflow/';
    if (navigator.clipboard) {
      navigator.clipboard.writeText(url).then(
        () => toast('URLをコピーしたよ！SafariやChromeに貼ってね'),
        () => prompt('このURLをコピーしてね：', url)
      );
    } else {
      prompt('このURLをコピーしてね：', url);
    }
  });
  document.querySelector('#bPushClose').addEventListener('click', () => {
    if (typeof Sound !== 'undefined') Sound.tap();
    const back = state.prevOv && state.prevOv !== 'push' ? state.prevOv : 'title';
    if (typeof showOv === 'function') showOv(back);
  });
  document.querySelector('#bPushSnooze').addEventListener('click', () => {
    if (typeof Sound !== 'undefined') Sound.tap();
    snoozePushBanner();
    const back = state.prevOv && state.prevOv !== 'push' ? state.prevOv : 'title';
    if (typeof showOv === 'function') showOv(back);
    toast('3日後にまた案内するね（いつでも ⚙️せってい からONにできるよ）', 3000);
  });

  // 共通「◀ もどる」ボタンの #ov-push 対応
  const qbk = document.querySelector('#bQuickBack');
  if (qbk) {
    qbk.addEventListener('click', (e) => {
      if (typeof G !== 'undefined' && G && G.overlay === 'push') {
        e.stopImmediatePropagation();
        document.querySelector('#bPushClose').click();
      }
    }, true);
  }

  function refreshPushUI() {
    const subscribed = !!state.sub;
    const perm = permState();
    const snoozed = isSnoozed();
    const canOfferBanner = !subscribed && perm !== 'denied' && (hasPush || isIOS || isAndroid);
    const rwStr = rewardLabel();

    // ホーム画面カード（first-run時はCSSで自動非表示）
    if (homeCard) {
      const showHome = canOfferBanner && !snoozed;
      homeCard.style.display = showHome ? 'flex' : 'none';
      const ht = document.querySelector('#homePushTitle');
      const hs = document.querySelector('#homePushSub');
      const hr = document.querySelector('#homePushRw');
      if (ht && hs) {
        if (isIOS && !isStandalone()) {
          ht.textContent = '新ステージ＆イベント通知を受け取ろう！';
          hs.textContent = 'iPhoneはホーム画面に追加すると通知が届くよ';
        } else {
          ht.textContent = '新ステージ＆イベント通知をONにする';
          hs.textContent = '1タップでON！忘れずに最新ステージを遊べるよ';
        }
      }
      if (hr) {
        hr.style.display = rwStr ? 'inline-block' : 'none';
        if (rwStr) hr.textContent = rwStr;
      }
    }
    if (homeMainNudge) {
      const clearedN = typeof gotCount === 'function' ? gotCount() : 0;
      const showNudge = canOfferBanner && !snoozed && clearedN >= 3;
      homeMainNudge.style.display = showNudge ? 'flex' : 'none';
    }

    // クリア画面ボタン（2面以上クリア後から案内）
    if (clearPushBtn) {
      const cleared = typeof gotCount === 'function' ? gotCount() : 0;
      const showClr = canOfferBanner && !snoozed && cleared >= 2;
      clearPushBtn.style.display = showClr ? '' : 'none';
      clearPushBtn.textContent = (isIOS && !isStandalone())
        ? ('🔔 アプリ追加＆通知ON' + (rwStr ? '（🎁🪙2,000＋🎟️1）' : ''))
        : ('🔔 通知ON' + (rwStr ? '（🎁初回 🪙2,000＋🎟️1）' : 'で新ステージを受け取る'));
    }

    // おてがみ箱バナー
    if (inboxBar) {
      inboxBar.style.display = canOfferBanner ? 'flex' : 'none';
      const it = document.querySelector('#inboxPushTitle');
      const is = document.querySelector('#inboxPushSub');
      const ib = document.querySelector('#inboxPushBtn');
      if (it) it.textContent = rwStr ? ('🔔 スマホ通知をON（' + rwStr + '）') : '🔔 お知らせをスマホ通知で受け取る';
      if (is) is.textContent = (isIOS && !isStandalone()) ? 'ホーム画面に追加するとすぐ受け取れるよ' : '新ステージやコンテスト結果をすぐお届け！';
      if (ib) ib.textContent = (isIOS && !isStandalone()) ? 'やり方を見る' : '通知ON！';
    }

    // 設定画面
    if (pushChk) {
      pushChk.checked = subscribed;
      pushChk.disabled = state.busy;
    }
    const setSub = document.querySelector('#pushSetSub');
    if (setSub) {
      if (subscribed) setSub.textContent = '受信ON ✓（イベント・新ステージをお届け）';
      else if (isIOS && !isStandalone()) setSub.textContent = 'iPhoneは「ホーム画面に追加」したアプリからONにできます';
      else if (perm === 'denied') setSub.textContent = 'ブラウザ設定でブロック中（許可すると受信できます）';
      else if (!hasPush) setSub.textContent = 'このブラウザではWeb通知非対応';
      else setSub.textContent = rwStr ? ('未設定（' + rwStr + '）') : '未設定（タップでONにできます）';
    }
    if (btnPushTest) {
      btnPushTest.style.display = subscribed ? '' : 'none';
      btnPushTest.disabled = state.busy;
    }
    if (btnPushGuide) {
      btnPushGuide.style.display = (!subscribed && (isIOS || perm === 'denied')) ? '' : 'none';
      btnPushGuide.textContent = rwStr ? ('🔔 通知の受け取り方（' + rwStr + '）') : '📲 通知の受け取り方を見る';
    }

    if (typeof G !== 'undefined' && G && G.overlay === 'push') {
      renderPushModal();
    }
    if (typeof G !== 'undefined' && G && G.overlay === 'heart' && typeof renderHeartModal === 'function') {
      renderHeartModal();
    }
  }

  let _lastHeartFullAt = -1;
  let _heartSyncTimer = null;
  let _pendingHeartFullAt = null;
  async function sendHeartScheduleNow(fullAtMs) {
    if (!state.sub || !state.sub.endpoint) return false;
    const normalized = fullAtMs > Date.now() + 30000 ? Math.floor(fullAtMs) : 0;
    if (_lastHeartFullAt === normalized) return true;
    _lastHeartFullAt = normalized;
    try {
      const res = await fetch(WORKER_BASE + '/push/heart-schedule', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ endpoint: state.sub.endpoint, fullAt: normalized })
      });
      if (!res.ok) _lastHeartFullAt = -1;
      return res.ok;
    } catch {
      _lastHeartFullAt = -1;
      return false;
    }
  }

  function syncHeartReminder(fullAtMs, immediate) {
    const val = Math.max(0, Math.floor(Number(fullAtMs) || 0));
    _pendingHeartFullAt = val;
    if (!state.sub) return;
    if (immediate) {
      if (_heartSyncTimer) { clearTimeout(_heartSyncTimer); _heartSyncTimer = null; }
      sendHeartScheduleNow(val);
      return;
    }
    if (_heartSyncTimer) clearTimeout(_heartSyncTimer);
    _heartSyncTimer = setTimeout(() => {
      _heartSyncTimer = null;
      sendHeartScheduleNow(_pendingHeartFullAt);
    }, 1200);
  }

  function getPushState() {
    return {
      subscribed: !!state.sub,
      busy: !!state.busy,
      perm: permState(),
      hasPush,
      isIOS,
      isStandalone: isStandalone(),
      rewardLabel: rewardLabel()
    };
  }

  // おてがみ箱・クリア画面表示時に状態を再同期
  if (typeof window.AF_openInbox === 'function') {
    const origInbox = window.AF_openInbox;
    window.AF_openInbox = function () {
      refreshPushUI();
      return origInbox.apply(this, arguments);
    };
  }
  const origShowOv = typeof showOv === 'function' ? showOv : null;
  if (origShowOv) {
    window.showOv = function (name) {
      const r = origShowOv.apply(this, arguments);
      if (name === 'title' || name === 'clear' || name === 'settings' || name === 'inbox' || name === 'a2hs' || name === 'heart') {
        refreshPushUI();
      }
      return r;
    };
  }

  window.AF_pushNotify = {
    enable: enablePush,
    disable: disablePush,
    test: sendSelfTestPush,
    openGuide: openPushGuide,
    syncHeartReminder,
    getState: getPushState,
    refresh: () => checkSubscription(false)
  };

  refreshPushUI();
  checkSubscription(true).then(sub => {
    if (sub && typeof window.AF_getHeartFullAt === 'function') {
      syncHeartReminder(window.AF_getHeartFullAt(), true);
    }
  });
})();

AF_LOADED.push('push_notify.js');
