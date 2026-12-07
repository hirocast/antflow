// File: cinema_fx.js
'use strict';

/* ================= 商用アプリ品質の短い演出アニメーションエンジン =================
   ・ホーム画面（#afHero）: 木漏れ日ゴッドレイ・ランタン灯り・黄金ボケ＆ダイヤ煌めきCanvas、
     登場イージング＆地面コンタクト影、ロゴ＆ボタンのツヤ光沢スウィープ、起動サンライトブルーム
   ・リザルト画面（#ov-clear）: 回転サンバースト後光、登場フラッシュ、3Dメタリック星スタンプ着弾＋
     星座標シンクロ衝撃波＆ダイヤバースト、完成アート額縁＆コーナー煌めき、コイン合計光彩バースト
   ・画面遷移トランジション（playTransition）: 370msの軽快なゴールデン・アイリスワイプ
   ・女王さまLvアップ／進化スポットライト（playRoyalFlash）・ガチャ後光（#ov-gacha）
   ・開発者向け1タップ演出プレビュー（#ov-dev内、オーナー開発モード限定） */

(function initCinemaFx() {
  const reducedMotion = () =>
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const qs = s => document.querySelector(s);

  /* ---------- 1. スタイル注入 ---------- */
  (function injectCinemaCss() {
    if (document.getElementById('afCinemaCss')) return;
    const st = document.createElement('style');
    st.id = 'afCinemaCss';
    st.textContent = `
/* --- 共通：商用光沢スウィープ（メインCTAボタン） --- */
.af-btn-gloss{position:relative;overflow:hidden}
.af-btn-gloss::before{
  content:'';position:absolute;top:-20%;bottom:-20%;left:-55%;width:42%;
  background:linear-gradient(108deg,rgba(255,255,255,0) 0%,rgba(255,255,255,.52) 48%,rgba(255,252,225,.75) 54%,rgba(255,255,255,0) 100%);
  transform:skewX(-22deg) translateX(0);
  pointer-events:none;z-index:2;opacity:0;
  animation:afBtnSheen 4.2s 1.1s ease-in-out infinite;
}
#bNext.af-btn-gloss::before{animation:afBtnSheen 3.4s 1.4s ease-in-out infinite}
@keyframes afBtnSheen{
  0%,66%{transform:skewX(-22deg) translateX(-40%);opacity:0}
  72%{opacity:1}
  88%{transform:skewX(-22deg) translateX(420%);opacity:.95}
  92%,100%{transform:skewX(-22deg) translateX(460%);opacity:0}
}

/* --- 起動時の短いサンライト・ブルーム（初回ホーム表示のみ） --- */
.af-splash-iris{
  position:fixed;inset:0;z-index:60;pointer-events:none;
  display:flex;align-items:center;justify-content:center;
  background:radial-gradient(circle at 50% 34%,rgba(255,253,242,.98) 0%,rgba(255,236,196,.94) 48%,rgba(255,204,222,.9) 100%);
  animation:afSplashOut .68s cubic-bezier(.22,1,.36,1) forwards;
}
.af-splash-iris::before{
  content:'';position:absolute;width:120px;height:120px;border-radius:50%;
  border:4px solid rgba(255,212,71,.9);
  box-shadow:0 0 36px rgba(255,206,74,.75),inset 0 0 24px rgba(255,255,255,.9);
  animation:afSplashRing .64s cubic-bezier(.16,1,.3,1) forwards;
}
.af-splash-iris::after{
  content:'✦';position:relative;font-size:42px;color:#ffbf2e;
  text-shadow:0 0 18px rgba(255,215,90,.95),0 2px 0 #fff;
  animation:afSplashStar .58s cubic-bezier(.22,1,.36,1) forwards;
}
@keyframes afSplashOut{0%{opacity:1}52%{opacity:.92}100%{opacity:0}}
@keyframes afSplashRing{0%{transform:scale(.35);opacity:1}100%{transform:scale(4.6);opacity:0}}
@keyframes afSplashStar{0%{transform:scale(.4) rotate(-45deg);opacity:0}38%{transform:scale(1.18) rotate(8deg);opacity:1}100%{transform:scale(1.8) rotate(45deg);opacity:0}}

/* --- 軽快な画面遷移ワイプ（370ms・非ブロッキング） --- */
.af-trans-wipe{
  position:fixed;inset:0;z-index:58;pointer-events:none;
  display:flex;align-items:center;justify-content:center;
  background:radial-gradient(circle at 50% 48%,rgba(255,252,238,.96) 0%,rgba(255,228,178,.92) 52%,rgba(255,186,214,.88) 100%);
  opacity:0;transform:scale(.92);
  animation:afWipePlay .38s cubic-bezier(.4,0,.2,1) forwards;
}
.af-trans-wipe .af-wipe-emblem{
  width:72px;height:72px;border-radius:50%;
  background:radial-gradient(circle,#fffef7 0%,#ffe599 68%,rgba(255,196,74,0) 100%);
  border:3px solid rgba(255,255,255,.95);
  box-shadow:0 0 28px rgba(255,190,60,.65);
  display:flex;align-items:center;justify-content:center;
  font-size:30px;color:#e08600;
  animation:afWipeEmblem .38s cubic-bezier(.22,1,.36,1) forwards;
}
@keyframes afWipePlay{
  0%{opacity:0;transform:scale(.96)}
  38%{opacity:.96;transform:scale(1)}
  60%{opacity:.94;transform:scale(1.01)}
  100%{opacity:0;transform:scale(1.07)}
}
@keyframes afWipeEmblem{
  0%{transform:scale(.45) rotate(-35deg);opacity:0}
  42%{transform:scale(1.12) rotate(6deg);opacity:1}
  100%{transform:scale(1.65) rotate(32deg);opacity:0}
}

/* --- ステージ開始アイリス暗転→明転トランジション --- */
.af-stage-iris{
  position:fixed;inset:0;z-index:93;pointer-events:none;overflow:hidden;
}
.af-stage-iris svg{
  position:absolute;inset:0;width:100%;height:100%;display:block;
}
.af-stage-iris .af-si-ring{
  filter:drop-shadow(0 0 12px rgba(255,214,102,.9)) drop-shadow(0 0 22px rgba(255,110,168,.7));
}
.af-stage-iris .af-si-star{
  position:absolute;left:50%;top:50%;
  transform:translate(-50%,-50%) scale(.35);
  font-size:40px;line-height:1;color:#ffe680;
  text-shadow:0 0 18px rgba(255,214,102,.98),0 0 32px rgba(255,110,168,.85);
  opacity:0;
}
.af-stage-iris.is-hold .af-si-star{
  opacity:1;transform:translate(-50%,-50%) scale(1.15);
  transition:opacity .08s ease,transform .1s cubic-bezier(.22,1.5,.48,1);
}
.af-stage-iris.is-open .af-si-star{
  opacity:0;transform:translate(-50%,-50%) scale(2.1) rotate(36deg);
  transition:opacity .24s ease-out,transform .26s ease-out;
}
.af-stage-iris.is-reduced{
  background:#090616;opacity:0;transition:opacity .16s ease;
}
.af-stage-iris.is-reduced.on{opacity:.92}

/* --- ホーム画面ヒーロー演出（#afHero） --- */
.af-hero-fx{
  position:absolute;inset:0;width:100%;height:100%;
  pointer-events:none;z-index:1;display:block;
}
.af-hero-sheen{
  position:absolute;inset:0;pointer-events:none;z-index:3;overflow:hidden;border-radius:inherit;
}
.af-hero-sheen::after{
  content:'';position:absolute;top:-20%;bottom:-20%;left:-50%;width:44%;
  background:linear-gradient(110deg,rgba(255,255,255,0) 0%,rgba(255,251,230,.52) 48%,rgba(255,255,255,.72) 53%,rgba(255,255,255,0) 100%);
  transform:skewX(-20deg) translateX(0);opacity:0;
}
.af-hero.af-intro .af-hero-sheen::after{
  animation:afHeroSweep .95s .06s cubic-bezier(.22,1,.36,1) both;
}
@keyframes afHeroSweep{
  0%{transform:skewX(-20deg) translateX(-20%);opacity:0}
  20%{opacity:.95}
  100%{transform:skewX(-20deg) translateX(360%);opacity:0}
}
.af-hero-shadow{
  position:relative;z-index:1;width:82px;height:13px;margin:-10px auto 4px;
  border-radius:50%;pointer-events:none;
  background:radial-gradient(ellipse at center,rgba(110,58,28,.34) 0%,rgba(110,58,28,.12) 56%,rgba(110,58,28,0) 78%);
  animation:afHeroShadowPulse 3.1s ease-in-out infinite;
}
@keyframes afHeroShadowPulse{
  0%,100%{transform:scale(1,.96);opacity:.82}
  50%{transform:scale(.82,.8);opacity:.48}
}
.af-hero.af-intro .af-hero-ant{
  animation:afHeroStageIn .64s cubic-bezier(.22,1.45,.36,1) both,afHeroFloat 3.1s .64s ease-in-out infinite;
}
@keyframes afHeroStageIn{
  0%{opacity:0;transform:translateY(22px) scale(.62,.52) rotate(-6deg)}
  58%{opacity:1;transform:translateY(-9px) scale(1.06,.95) rotate(2.2deg)}
  82%{transform:translateY(2px) scale(.97,1.03) rotate(-1.2deg)}
  100%{opacity:1;transform:translateY(0) scale(1,1) rotate(-1deg)}
}
.af-hero .ttl-sub{position:relative;overflow:hidden}
.af-hero .ttl-sub::after{
  content:'';position:absolute;top:-30%;bottom:-30%;left:-50%;width:45%;
  background:linear-gradient(108deg,rgba(255,255,255,0) 0%,rgba(255,255,255,.78) 50%,rgba(255,255,255,0) 100%);
  transform:skewX(-22deg);opacity:0;pointer-events:none;
  animation:afPillGloss 5.2s 1.2s ease-in-out infinite;
}
@keyframes afPillGloss{
  0%,72%{transform:skewX(-22deg) translateX(-40%);opacity:0}
  78%{opacity:1}
  94%{transform:skewX(-22deg) translateX(390%);opacity:.9}
  100%{transform:skewX(-22deg) translateX(420%);opacity:0}
}
.af-hero.af-intro .ttl-word span{
  animation:ttlPop .55s cubic-bezier(.3,1.5,.5,1) both,ttlBob 2.6s .55s ease-in-out infinite;
}

/* --- リザルト画面（#ov-clear）の商用ゴージャス演出 --- */
#ov-clear .card{position:relative;overflow-x:hidden}
.af-clear-rays-wrap{
  position:absolute;left:0;right:0;top:0;height:256px;
  overflow:hidden;pointer-events:none;z-index:0;border-radius:inherit;
}
.af-clear-rays{
  position:absolute;left:50%;top:72px;width:440px;height:440px;
  margin-left:-220px;margin-top:-220px;border-radius:50%;
  background:repeating-conic-gradient(
    from 0deg,
    var(--af-ray-c,rgba(255,214,96,.34)) 0deg 11deg,
    rgba(255,255,255,0) 11deg 24deg
  );
  -webkit-mask-image:radial-gradient(circle,rgba(0,0,0,1) 0%,rgba(0,0,0,.78) 40%,rgba(0,0,0,0) 70%);
  mask-image:radial-gradient(circle,rgba(0,0,0,1) 0%,rgba(0,0,0,.78) 40%,rgba(0,0,0,0) 70%);
  opacity:.85;
  animation:afClearRaysSpin 18s linear infinite,afClearRaysIn .6s cubic-bezier(.22,1,.36,1) both;
}
#ov-clear.af-perfect .af-clear-rays{
  background:repeating-conic-gradient(
    from 0deg,
    rgba(255,208,64,.48) 0deg 10deg,
    rgba(255,156,196,.24) 10deg 15deg,
    rgba(255,255,255,0) 15deg 22.5deg
  );
  animation:afClearRaysSpin 14s linear infinite,afClearRaysIn .55s cubic-bezier(.22,1,.36,1) both;
}
.af-clear-flash{
  position:absolute;left:50%;top:56px;width:300px;height:300px;
  margin-left:-150px;margin-top:-150px;border-radius:50%;
  background:radial-gradient(circle,rgba(255,253,230,.95) 0%,rgba(255,218,108,.62) 34%,rgba(255,168,202,0) 72%);
  opacity:0;pointer-events:none;
}
#ov-clear.af-cinema-on .af-clear-flash{
  animation:afClearFlashBurst .68s cubic-bezier(.16,1,.3,1) both;
}
@keyframes afClearRaysSpin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}
@keyframes afClearRaysIn{0%{opacity:0;scale:.55}100%{opacity:.9;scale:1}}
@keyframes afClearFlashBurst{
  0%{opacity:0;transform:scale(.25)}
  24%{opacity:.95;transform:scale(.95)}
  100%{opacity:0;transform:scale(1.65)}
}
#ov-clear .af-clear-head,
#ov-clear .af-reveal-frame,
#ov-clear #clearName,
#ov-clear #clearSay,
#ov-clear #clearStars,
#ov-clear #clearTime,
#ov-clear .teaser,
#ov-clear .res,
#ov-clear .restot,
#ov-clear .resqueen,
#ov-clear .restalk,
#ov-clear .resvote,
#ov-clear .chip{position:relative;z-index:1}

#ov-clear.af-perfect .ctitle{
  filter:drop-shadow(0 0 10px rgba(255,198,46,.52));
}

/* 3Dメタリック星スタンプ着弾アニメーション */
#clearStars{position:relative;display:inline-flex;align-items:center;justify-content:center;gap:4px;min-height:42px}
#clearStars span.af-star-slam{
  display:inline-block;position:relative;
  color:#ffca18!important;
  paint-order:stroke fill;
  -webkit-text-stroke:3.2px #fff;
  text-shadow:none!important;
  filter:drop-shadow(0 3px 0 #c97a00) drop-shadow(0 5px 11px rgba(255,190,20,.62));
  animation:afStarSlam .54s cubic-bezier(.2,1.55,.35,1) both;
  transform-origin:50% 55%;
}
#clearStars span.off{
  opacity:.72;
  animation:afStarOffIn .32s ease-out both;
}
#clearStars.af-stars-perfect span.af-star-slam{
  animation:afStarSlam .54s cubic-bezier(.2,1.55,.35,1) both,afStarCrownWave 1.9s .85s ease-in-out infinite;
}
#clearStars.af-stars-perfect span.af-star-slam:nth-child(2){animation-delay:.42s, .98s}
#clearStars.af-stars-perfect span.af-star-slam:nth-child(3){animation-delay:.62s, 1.11s}
@keyframes afStarSlam{
  0%{opacity:0;transform:scale(2.65) translateY(-18px) rotate(-26deg)}
  48%{opacity:1;transform:scale(.84,1.14) translateY(3px) rotate(6deg)}
  74%{transform:scale(1.12,.92) translateY(-3px) rotate(-2deg)}
  100%{opacity:1;transform:scale(1,1) translateY(0) rotate(0deg)}
}
@keyframes afStarOffIn{
  0%{opacity:0;transform:scale(.6)}
  100%{opacity:.72;transform:scale(1)}
}
@keyframes afStarCrownWave{
  0%,100%{transform:translateY(0) scale(1);filter:drop-shadow(0 3px 0 #c97a00) drop-shadow(0 5px 10px rgba(245,158,11,.42))}
  45%{transform:translateY(-4px) scale(1.12);filter:drop-shadow(0 4px 0 #c97a00) drop-shadow(0 0 16px rgba(255,214,64,.95))}
}

/* 完成アート額縁フレーム（#revealCvラッパー） */
.af-reveal-frame{
  position:relative;display:inline-flex;align-items:center;justify-content:center;
  margin:5px auto 2px;padding:6px;border-radius:22px;
  background:linear-gradient(145deg,#fffef8 0%,#ffe9ad 45%,#fff6db 100%);
  border:2.5px solid #ffd56b;
  box-shadow:0 4px 0 #dfaa42,0 8px 20px rgba(170,110,30,.22),inset 0 1px 0 #fff;
  overflow:visible;
}
.af-reveal-frame #revealCv{margin:0!important;border-radius:15px!important;display:block}
.af-reveal-frame::after{
  content:'';position:absolute;inset:0;border-radius:20px;pointer-events:none;
  background:linear-gradient(115deg,rgba(255,255,255,0) 20%,rgba(255,255,255,.68) 49%,rgba(255,255,255,0) 78%);
  background-size:220% 100%;background-position:150% 0;opacity:0;
}
.af-reveal-frame.af-done::after{
  animation:afFrameSheen .95s ease-out both;
}
@keyframes afFrameSheen{
  0%{opacity:0;background-position:140% 0}
  20%{opacity:1}
  100%{opacity:0;background-position:-60% 0}
}
.af-rf-glint{
  position:absolute;pointer-events:none;font-style:normal;line-height:1;
  color:#ffca28;text-shadow:0 0 8px rgba(255,212,64,.9),0 1px 0 #fff;
  opacity:0;transform:scale(.4);
}
.af-reveal-frame.af-done .af-rf-glint{animation:afCornerTwinkle 2.1s ease-in-out infinite}
.af-rf-glint.g1{top:-7px;left:-6px;font-size:14px;animation-delay:0s!important}
.af-rf-glint.g2{top:-8px;right:-6px;font-size:12px;color:#ff8fb3;animation-delay:.55s!important}
.af-rf-glint.g3{bottom:-7px;right:-5px;font-size:14px;animation-delay:1.1s!important}
.af-rf-glint.g4{bottom:-6px;left:-6px;font-size:11px;color:#7cc4ff;animation-delay:1.6s!important}
@keyframes afCornerTwinkle{
  0%,100%{opacity:.25;transform:scale(.68) rotate(-14deg)}
  50%{opacity:1;transform:scale(1.18) rotate(16deg)}
}

/* コイン合計カウントアップ完了時の金光彩 */
.restot{position:relative;overflow:hidden;border-radius:12px;transition:background .3s}
.restot.af-coin-glow{
  animation:afCoinPopGlow .72s cubic-bezier(.22,1,.36,1) both;
}
@keyframes afCoinPopGlow{
  0%{transform:scale(1);background:rgba(255,236,153,0)}
  34%{transform:scale(1.07);background:rgba(255,232,130,.42);text-shadow:0 0 14px rgba(255,196,24,.75)}
  100%{transform:scale(1);background:rgba(255,236,153,0)}
}

/* 女王さまLvUP・進化スポットライトフラッシュ */
.queen-stage.af-royal-flash::after{
  content:'';position:absolute;inset:-20%;pointer-events:none;z-index:5;
  background:linear-gradient(112deg,rgba(255,255,255,0) 28%,rgba(255,250,210,.88) 49%,rgba(255,196,226,.55) 56%,rgba(255,255,255,0) 74%);
  transform:translateX(-110%);
  animation:afRoyalSheen .85s cubic-bezier(.22,1,.36,1) forwards;
}
@keyframes afRoyalSheen{
  0%{transform:translateX(-115%);opacity:0}
  20%{opacity:1}
  100%{transform:translateX(125%);opacity:0}
}

/* ガチャ画面サンバースト後光 */
.af-gacha-rays{
  position:absolute;left:50%;top:96px;width:280px;height:280px;
  margin-left:-140px;margin-top:-140px;border-radius:50%;
  pointer-events:none;z-index:0;
  background:repeating-conic-gradient(from 0deg,rgba(255,209,74,.32) 0deg 12deg,rgba(255,255,255,0) 12deg 24deg);
  -webkit-mask-image:radial-gradient(circle,rgba(0,0,0,1) 0%,rgba(0,0,0,0) 68%);
  mask-image:radial-gradient(circle,rgba(0,0,0,1) 0%,rgba(0,0,0,0) 68%);
  animation:afClearRaysSpin 16s linear infinite;
}
#ov-gacha .card > :not(.af-gacha-rays){position:relative;z-index:1}

/* 開発者用演出プレビュー行（#ov-dev内） */
.af-dev-fx-bar{
  margin:8px 0 4px;padding:7px 8px;border-radius:14px;
  background:#fff6fb;border:2px dashed #ffb8d0;text-align:left;
}
.af-dev-fx-bar small{display:block;font-size:10.5px;font-weight:900;color:#b83868;margin-bottom:5px}
.af-dev-fx-btns{display:flex;flex-wrap:wrap;gap:5px}
.af-dev-fx-btns button{
  flex:1 1 auto;min-width:74px;padding:6px 8px;border:2px solid #fff;border-radius:10px;
  background:linear-gradient(180deg,#fff9e6,#ffe6a8);color:#6e4000;
  font:900 11px var(--rf);box-shadow:0 2px 0 #d8aa54;cursor:pointer;
}
.af-dev-fx-btns button:active{transform:translateY(1px);box-shadow:none}

@media (prefers-reduced-motion:reduce){
  .af-btn-gloss::before,.af-hero-sheen::after,.af-hero-shadow,.af-hero .ttl-sub::after,
  .af-clear-rays,.af-clear-flash,.af-reveal-frame::after,.af-rf-glint,
  .af-gacha-rays,.af-splash-iris,.af-trans-wipe{animation:none!important}
  .af-splash-iris,.af-trans-wipe{display:none!important}
  #clearStars span.af-star-slam{animation:popL .35s ease-out both!important}
}
`;
    document.head.appendChild(st);
  })();

  /* ---------- 2. DOM装飾の組み込み ---------- */
  let heroCv = null, heroCtx = null, heroW = 0, heroH = 0, heroRaf = 0, heroRunning = false;
  let heroParticles = [];
  let heroLastT = 0;
  let splashPlayed = false;
  let clearFrameTimer = 0;

  function setupHomeDom() {
    const hero = qs('#afHero');
    if (hero && !qs('#afHeroFx')) {
      heroCv = document.createElement('canvas');
      heroCv.id = 'afHeroFx';
      heroCv.className = 'af-hero-fx';
      heroCv.setAttribute('aria-hidden', 'true');
      hero.insertBefore(heroCv, hero.firstChild ? hero.firstChild.nextSibling : null);
      heroCtx = heroCv.getContext('2d');

      const sheen = document.createElement('div');
      sheen.className = 'af-hero-sheen';
      sheen.setAttribute('aria-hidden', 'true');
      hero.appendChild(sheen);

      const ant = qs('#afHeroAnt');
      if (ant && !qs('.af-hero-shadow')) {
        const sh = document.createElement('div');
        sh.className = 'af-hero-shadow';
        sh.setAttribute('aria-hidden', 'true');
        ant.insertAdjacentElement('afterend', sh);
      }
    }
    const playBtn = qs('#bPlay');
    if (playBtn) playBtn.classList.add('af-btn-gloss');
  }

  function setupClearDom() {
    const card = qs('#ov-clear .card');
    if (card && !qs('.af-clear-rays-wrap')) {
      const wrap = document.createElement('div');
      wrap.className = 'af-clear-rays-wrap';
      wrap.setAttribute('aria-hidden', 'true');
      wrap.innerHTML = '<div class="af-clear-rays" id="afClearRays"></div><div class="af-clear-flash"></div>';
      card.insertBefore(wrap, card.firstChild);
    }
    const rcv = qs('#revealCv');
    if (rcv && rcv.parentNode && !rcv.parentNode.classList.contains('af-reveal-frame')) {
      const fr = document.createElement('div');
      fr.className = 'af-reveal-frame';
      fr.id = 'afRevealFrame';
      fr.innerHTML = '<i class="af-rf-glint g1">✦</i><i class="af-rf-glint g2">✧</i><i class="af-rf-glint g3">✦</i><i class="af-rf-glint g4">✧</i>';
      rcv.parentNode.insertBefore(fr, rcv);
      fr.insertBefore(rcv, fr.firstChild);
    }
    const nextBtn = qs('#bNext');
    if (nextBtn) nextBtn.classList.add('af-btn-gloss');
    const qBtn = qs('#bClearQueen');
    if (qBtn) qBtn.classList.add('af-btn-gloss');
  }

  function setupGachaDom() {
    const card = qs('#ov-gacha .card');
    if (card && !qs('.af-gacha-rays')) {
      const r = document.createElement('div');
      r.className = 'af-gacha-rays';
      r.setAttribute('aria-hidden', 'true');
      card.insertBefore(r, card.firstChild);
    }
  }

  function setupDevPreviewBar() {
    const devCard = qs('#ov-dev .card');
    const devGrid = qs('#devGrid');
    if (!devCard || !devGrid || qs('#afDevFxBar')) return;
    const bar = document.createElement('div');
    bar.id = 'afDevFxBar';
    bar.className = 'af-dev-fx-bar';
    bar.innerHTML =
      '<small>✨ 商用演出プレビュー（開発用・1タップ確認）</small>' +
      '<div class="af-dev-fx-btns">' +
        '<button type="button" data-fx-prev="home">🏠 ホーム登場</button>' +
        '<button type="button" data-fx-prev="clear3">🌟 リザルト★★★</button>' +
        '<button type="button" data-fx-prev="clear2">⭐ リザルト★★</button>' +
        '<button type="button" data-fx-prev="wipe">✨ 画面遷移</button>' +
        '<button type="button" data-fx-prev="royal">👑 女王進化光</button>' +
      '</div>';
    devCard.insertBefore(bar, devGrid);
    bar.addEventListener('click', e => {
      const b = e.target.closest('button[data-fx-prev]');
      if (!b) return;
      if (typeof Sound !== 'undefined' && Sound.tap) Sound.tap();
      AF_FX.preview(b.dataset.fxPrev);
    });
  }

  /* ---------- 3. ホーム画面ヒーロー：軽量Ambient Canvas（木漏れ日＋ボケ＋煌めき） ---------- */
  function seedHeroParticles(w, h) {
    heroParticles = [];
    const cnt = w < 340 ? 18 : 24;
    const cols = ['#fff6b8', '#ffd86b', '#ffbdd6', '#ffffff', '#b8f2d8'];
    for (let i = 0; i < cnt; i++) {
      const kind = i % 3 === 0 ? 'spark' : 'mote';
      heroParticles.push({
        kind,
        x: Math.random() * w,
        y: Math.random() * h,
        r: kind === 'spark' ? (3.2 + Math.random() * 3.8) : (2.2 + Math.random() * 4.8),
        vy: -(8 + Math.random() * 14),
        vx: (Math.random() - 0.5) * 8,
        ph: Math.random() * Math.PI * 2,
        sp: 1.4 + Math.random() * 2.2,
        c: cols[i % cols.length],
        a: 0.35 + Math.random() * 0.5
      });
    }
  }

  function resizeHeroCanvas() {
    const hero = qs('#afHero');
    if (!hero || !heroCv) return false;
    const rect = hero.getBoundingClientRect();
    if (rect.width < 10 || rect.height < 10) return false;
    const w = Math.round(rect.width), h = Math.round(rect.height);
    const pr = Math.min(2, window.devicePixelRatio || 1);
    if (w !== heroW || h !== heroH || heroCv.width !== Math.round(w * pr)) {
      heroW = w; heroH = h;
      heroCv.width = Math.round(w * pr);
      heroCv.height = Math.round(h * pr);
      if (!heroParticles.length) seedHeroParticles(w, h);
    }
    return true;
  }

  function drawHeroAmbient(now) {
    if (!heroRunning) return;
    const ov = qs('#ov-title');
    if (!ov || !ov.classList.contains('show') || document.hidden || reducedMotion()) {
      heroRunning = false;
      heroRaf = 0;
      return;
    }
    heroRaf = requestAnimationFrame(drawHeroAmbient);
    const dt = Math.min(0.05, Math.max(0.004, (now - (heroLastT || now)) / 1000));
    heroLastT = now;
    if (!resizeHeroCanvas() || !heroCtx) return;

    const g = heroCtx;
    const pr = heroCv.width / Math.max(1, heroW);
    const w = heroW, h = heroH;
    const t = now * 0.001;

    g.setTransform(pr, 0, 0, pr, 0, 0);
    g.clearRect(0, 0, w, h);

    // (A) 左上からの暖かい木漏れ日ゴッドレイ（colony-bg.jpg の太陽光と一致）
    g.save();
    g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 3; i++) {
      const sway = Math.sin(t * (0.55 + i * 0.14) + i * 1.9) * 14;
      const x0 = w * (0.04 + i * 0.14) + sway * 0.35;
      const x1 = w * (0.34 + i * 0.21) + sway;
      const alpha = (0.075 + 0.045 * Math.sin(t * (0.9 + i * 0.25) + i * 2.1));
      const gr = g.createLinearGradient(x0, 0, x1, h * 0.85);
      gr.addColorStop(0, 'rgba(255,244,184,' + (alpha * 1.45).toFixed(3) + ')');
      gr.addColorStop(0.55, 'rgba(255,232,154,' + (alpha * 0.72).toFixed(3) + ')');
      gr.addColorStop(1, 'rgba(255,244,200,0)');
      g.fillStyle = gr;
      g.beginPath();
      g.moveTo(x0 - 18, -8);
      g.lineTo(x0 + 26 + i * 8, -8);
      g.lineTo(x1 + 42, h * 0.88);
      g.lineTo(x1 - 30, h * 0.88);
      g.closePath();
      g.fill();
    }

    // (B) 右上ランタン付近のやわらかい灯りパルス
    const lx = w * 0.74, ly = h * 0.16;
    const lPulse = 0.78 + 0.22 * Math.sin(t * 2.3);
    const lg = g.createRadialGradient(lx, ly, 2, lx, ly, w * 0.2);
    lg.addColorStop(0, 'rgba(255,235,150,' + (0.28 * lPulse).toFixed(3) + ')');
    lg.addColorStop(0.5, 'rgba(255,196,92,' + (0.11 * lPulse).toFixed(3) + ')');
    lg.addColorStop(1, 'rgba(255,196,92,0)');
    g.fillStyle = lg;
    g.beginPath();
    g.arc(lx, ly, w * 0.2, 0, Math.PI * 2);
    g.fill();
    g.restore();

    // (C) 漂う黄金花粉ボケ＆4芒星ダイヤ煌めき
    for (let i = 0; i < heroParticles.length; i++) {
      const p = heroParticles[i];
      p.ph += p.sp * dt;
      p.x += (p.vx + Math.sin(p.ph) * 9) * dt;
      p.y += p.vy * dt;
      if (p.y < -12) { p.y = h + 10; p.x = Math.random() * w; }
      if (p.x < -12) p.x = w + 10;
      else if (p.x > w + 12) p.x = -10;

      const edgeFade = Math.min(1, Math.min(p.y / 26, (h - p.y) / 28));
      const tw = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(p.ph * 1.4));
      const a = Math.max(0, p.a * tw * edgeFade);
      if (a < 0.02) continue;

      g.globalAlpha = a;
      if (p.kind === 'mote') {
        g.fillStyle = p.c;
        g.beginPath();
        g.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        g.fill();
        g.globalAlpha = a * 0.65;
        g.fillStyle = '#ffffff';
        g.beginPath();
        g.arc(p.x - p.r * 0.26, p.y - p.r * 0.26, p.r * 0.36, 0, Math.PI * 2);
        g.fill();
      } else {
        const sz = p.r * (0.72 + 0.45 * tw);
        g.save();
        g.translate(p.x, p.y);
        g.rotate(Math.sin(p.ph * 0.5) * 0.35);
        g.fillStyle = p.c;
        g.beginPath();
        g.moveTo(0, -sz);
        g.quadraticCurveTo(sz * 0.16, -sz * 0.16, sz, 0);
        g.quadraticCurveTo(sz * 0.16, sz * 0.16, 0, sz);
        g.quadraticCurveTo(-sz * 0.16, sz * 0.16, -sz, 0);
        g.quadraticCurveTo(-sz * 0.16, -sz * 0.16, 0, -sz);
        g.closePath();
        g.fill();
        g.fillStyle = '#ffffff';
        g.beginPath();
        g.arc(0, 0, sz * 0.24, 0, Math.PI * 2);
        g.fill();
        g.restore();
      }
    }
    g.globalAlpha = 1;
  }

  function startHeroAmbient() {
    if (reducedMotion()) return;
    setupHomeDom();
    if (!heroRunning) {
      heroRunning = true;
      heroLastT = performance.now();
      heroRaf = requestAnimationFrame(drawHeroAmbient);
    }
  }

  function stopHeroAmbient() {
    heroRunning = false;
    if (heroRaf) { cancelAnimationFrame(heroRaf); heroRaf = 0; }
  }

  /* ---------- 4. 公開演出メソッド（window.AF_FX） ---------- */
  function playLaunchSplash() {
    if (splashPlayed || reducedMotion()) return;
    splashPlayed = true;
    const el = document.createElement('div');
    el.className = 'af-splash-iris';
    el.setAttribute('aria-hidden', 'true');
    document.body.appendChild(el);
    setTimeout(() => { if (el.parentNode) el.parentNode.removeChild(el); }, 760);
  }

  function playHomeIntro(opts) {
    setupHomeDom();
    const o = opts || {};
    if (o.splash && !splashPlayed) playLaunchSplash();
    startHeroAmbient();

    const hero = qs('#afHero');
    if (hero && !reducedMotion()) {
      hero.classList.remove('af-intro');
      void hero.offsetWidth;
      hero.classList.add('af-intro');
      clearTimeout(hero._introT);
      hero._introT = setTimeout(() => hero.classList.remove('af-intro'), 1100);
    }
    if (!reducedMotion() && typeof Fx !== 'undefined' && Fx.sparkBurst) {
      setTimeout(() => {
        const ant = qs('#afHeroAnt');
        const ov = qs('#ov-title');
        if (!ant || !ov || !ov.classList.contains('show')) return;
        const r = ant.getBoundingClientRect();
        if (r.width > 0 && r.height > 0) {
          Fx.sparkBurst(r.left + r.width * 0.5, r.top + r.height * 0.52, {
            n: 12, sp: 165, ringR: 62, ringLw: 3.5,
            ringCol: '#ffd859',
            cols: ['#fff7cc', '#ffd23f', '#ff9ec0', '#ffffff'],
            m: 0.65
          });
        }
      }, 180);
    }
  }

  function playMascotBurst(el) {
    const target = el || qs('#afHeroAnt');
    if (!target || typeof Fx === 'undefined' || !Fx.sparkBurst) return;
    const r = target.getBoundingClientRect();
    if (r.width <= 0) return;
    Fx.sparkBurst(r.left + r.width * 0.5, r.top + r.height * 0.44, {
      n: 18, sp: 215, ringR: 72, ringLw: 4.5,
      ringCol: '#ff94b8',
      cols: ['#fff6b8', '#ffd23f', '#ff7aa6', '#60b6ff', '#5fcf9f', '#ffffff'],
      m: 0.76
    });
  }

  function playClearCinema(opts) {
    setupClearDom();
    const o = opts || {};
    const st = Math.max(0, Math.min(3, Number(o.stars || 0)));
    const tok = o.tok;
    const sc = o.scene || null;
    const isAlive = () => (typeof G === 'undefined' || (tok == null || tok === G.clearTok) && G.overlay === 'clear');

    const ov = qs('#ov-clear');
    const rays = qs('#afClearRays');
    const frame = qs('#afRevealFrame');
    if (rays && sc && sc.aura) {
      rays.style.setProperty('--af-ray-c', sc.aura);
    }
    if (ov) {
      ov.classList.toggle('af-perfect', st >= 3);
      ov.classList.remove('af-cinema-on');
      void ov.offsetWidth;
      ov.classList.add('af-cinema-on');
    }
    if (frame) {
      frame.classList.remove('af-done');
      clearTimeout(clearFrameTimer);
      clearFrameTimer = setTimeout(() => {
        if (!isAlive()) return;
        frame.classList.add('af-done');
        if (!reducedMotion() && typeof Fx !== 'undefined' && Fx.sparkBurst) {
          const r = frame.getBoundingClientRect();
          if (r.width > 0 && r.top > -40 && r.bottom < window.innerHeight + 60) {
            Fx.sparkBurst(r.left + r.width * 0.5, r.top + r.height * 0.5, {
              n: 14, sp: 170, ringR: Math.max(58, r.width * 0.62), ringLw: 3.6,
              ringCol: '#ffd23f',
              cols: ['#fff8d0', '#ffd23f', '#ff9ec0', '#ffffff'],
              m: 0.68
            });
          }
        }
      }, 980);
    }

    // キャラクター背後からの登場フラッシュリング
    if (!reducedMotion() && typeof Fx !== 'undefined' && Fx.ring) {
      setTimeout(() => {
        if (!isAlive()) return;
        const stg = qs('#clearStage');
        if (!stg) return;
        const r = stg.getBoundingClientRect();
        if (r.width > 0) {
          Fx.ring(r.left + r.width * 0.5, r.top + r.height * 0.5, {
            r0: 14, r1: 88, lw: 5.5,
            c: st >= 3 ? '#ffd038' : '#ff98bc',
            c2: '#ffffff', m: 0.52
          });
        }
      }, 90);
    }

    // 3Dメタリック星スタンプ着弾＋座標シンクロ衝撃波＆ダイヤバースト
    const starsEl = qs('#clearStars');
    if (starsEl) {
      starsEl.classList.remove('af-stars-perfect');
      const spans = starsEl.querySelectorAll('span');
      const delays = [0.22, 0.42, 0.62];
      spans.forEach((sp, i) => {
        if (i < st) {
          sp.classList.remove('off');
          sp.classList.add('af-star-slam');
          sp.style.animationDelay = delays[i] + 's';
          if (!reducedMotion()) {
            setTimeout(() => {
              if (!isAlive() || typeof Fx === 'undefined' || !Fx.sparkBurst) return;
              const r = sp.getBoundingClientRect();
              if (r.width > 0 && r.top >= -20 && r.bottom <= window.innerHeight + 20) {
                Fx.sparkBurst(r.left + r.width * 0.5, r.top + r.height * 0.5, {
                  n: i === 2 ? 20 : 13,
                  sp: i === 2 ? 235 : 175,
                  ringR: i === 2 ? 70 : 50,
                  ringLw: i === 2 ? 4.8 : 3.8,
                  ringCol: '#ffcb2b',
                  cols: ['#fff9d6', '#ffd23f', '#ffaa00', '#ffffff', '#ff9ec0'],
                  m: 0.68
                });
              }
            }, Math.round((delays[i] + 0.14) * 1000));
          }
        } else {
          sp.classList.remove('af-star-slam');
          sp.style.animationDelay = (0.28 + i * 0.08) + 's';
        }
      });

      // ★★★パーフェクト時の黄金クラウンウェーブ＆祝砲
      if (st >= 3) {
        setTimeout(() => {
          if (!isAlive()) return;
          starsEl.classList.add('af-stars-perfect');
          if (!reducedMotion() && typeof Fx !== 'undefined' && Fx.cannon) {
            const goldPal = ['#ffd700', '#fff4b8', '#ff9ec0', '#ffffff', '#ffb703'];
            Fx.cannon(Fx.w * 0.06, Fx.h * 0.56, -Math.PI * 0.28, 0.45, 24, 520, ['spark4', 'conf', 'star'], goldPal);
            Fx.cannon(Fx.w * 0.94, Fx.h * 0.56, -Math.PI * 0.72, 0.45, 24, 520, ['spark4', 'conf', 'star'], goldPal);
          }
        }, 820);
      }
    }
  }

  function playCoinTotalSpark() {
    const box = qs('#ov-clear .restot');
    const num = qs('#resTotal');
    if (box && !reducedMotion()) {
      box.classList.remove('af-coin-glow');
      void box.offsetWidth;
      box.classList.add('af-coin-glow');
    }
    if (num && !reducedMotion() && typeof Fx !== 'undefined' && Fx.sparkBurst) {
      const r = num.getBoundingClientRect();
      if (r.width > 0 && r.top >= 0 && r.bottom <= window.innerHeight) {
        Fx.sparkBurst(r.left + r.width * 0.5, r.top + r.height * 0.5, {
          n: 14, sp: 165, ringR: 54, ringLw: 3.4,
          ringCol: '#ffd038',
          cols: ['#fff8c4', '#ffd038', '#ff9f1c', '#ffffff'],
          m: 0.62
        });
      }
    }
  }

  function playRoyalFlash(isEvolve) {
    const stg = qs('.queen-stage');
    if (stg && !reducedMotion()) {
      stg.classList.remove('af-royal-flash');
      void stg.offsetWidth;
      stg.classList.add('af-royal-flash');
      clearTimeout(stg._royalT);
      stg._royalT = setTimeout(() => stg.classList.remove('af-royal-flash'), 920);
    }
    if (!reducedMotion() && typeof Fx !== 'undefined' && Fx.sparkBurst) {
      const r = stg ? stg.getBoundingClientRect() : null;
      const cx = r && r.width > 0 ? r.left + r.width * 0.5 : window.innerWidth * 0.5;
      const cy = r && r.height > 0 ? r.top + r.height * 0.48 : window.innerHeight * 0.3;
      Fx.sparkBurst(cx, cy, {
        n: isEvolve ? 28 : 18,
        sp: isEvolve ? 270 : 210,
        ringR: isEvolve ? 118 : 84,
        ringLw: isEvolve ? 6 : 4.5,
        ringCol: '#ffd23f',
        cols: ['#fff7cc', '#ffd700', '#ff8fb3', '#ffffff', '#ffcf4a'],
        m: isEvolve ? 0.95 : 0.75
      });
      if (isEvolve && Fx.ring) {
        setTimeout(() => {
          Fx.ring(cx, cy, { r0: 18, r1: 145, lw: 4.5, c: '#ff8fb3', c2: '#fff7cc', m: 0.6 });
        }, 140);
      }
    }
  }

  let wipeLock = false;
  function playTransition(onPeak, opts) {
    const o = opts || {};
    const skip = reducedMotion() || (typeof G !== 'undefined' && G.auto) || wipeLock;
    if (skip) {
      if (typeof onPeak === 'function') onPeak();
      return;
    }
    wipeLock = true;
    const el = document.createElement('div');
    el.className = 'af-trans-wipe';
    el.setAttribute('aria-hidden', 'true');
    el.innerHTML = '<div class="af-wipe-emblem">' + (o.icon || '✦') + '</div>';
    document.body.appendChild(el);
    setTimeout(() => {
      try { if (typeof onPeak === 'function') onPeak(); } finally {
        if (typeof Fx !== 'undefined' && Fx.sparkBurst) {
          Fx.sparkBurst(window.innerWidth * 0.5, window.innerHeight * 0.48, {
            n: 10, sp: 190, ring: false,
            cols: ['#fff9d6', '#ffd23f', '#ff9ec0', '#ffffff'],
            m: 0.5
          });
        }
      }
    }, 145);
    setTimeout(() => {
      if (el.parentNode) el.parentNode.removeChild(el);
      wipeLock = false;
    }, 410);
  }

  let stageIrisTok = 0;
  function playStageIris(runSwitch, opts) {
    const o = opts || {};
    const skip = typeof G !== 'undefined' && G.auto;
    if (skip) {
      if (typeof runSwitch === 'function') runSwitch(() => {});
      return;
    }
    const tok = ++stageIrisTok;
    document.querySelectorAll('.af-stage-iris').forEach(node => {
      if (node.parentNode) node.parentNode.removeChild(node);
    });
    if (!o.silent && typeof Sound !== 'undefined' && typeof Sound.stageEnter === 'function') {
      Sound.stageEnter();
    }
    if (reducedMotion()) {
      const el = document.createElement('div');
      el.className = 'af-stage-iris is-reduced';
      el.setAttribute('aria-hidden', 'true');
      document.body.appendChild(el);
      requestAnimationFrame(() => { if (tok === stageIrisTok) el.classList.add('on'); });
      let opened = false;
      const openNow = () => {
        if (opened || tok !== stageIrisTok) return;
        opened = true;
        el.classList.remove('on');
        setTimeout(() => { if (el.parentNode) el.parentNode.removeChild(el); }, 200);
      };
      setTimeout(() => {
        if (tok !== stageIrisTok) return;
        if (typeof runSwitch === 'function') {
          if (runSwitch.length >= 1) runSwitch(openNow);
          else { runSwitch(); setTimeout(openNow, 50); }
        } else {
          openNow();
        }
      }, 170);
      return;
    }

    const w = Math.max(320, window.innerWidth || 390);
    const h = Math.max(480, window.innerHeight || 844);
    const cx = w * 0.5;
    const cy = h * 0.5;
    const maxR = Math.ceil(Math.hypot(cx, cy) * 1.08);

    const el = document.createElement('div');
    el.className = 'af-stage-iris is-close';
    el.setAttribute('aria-hidden', 'true');
    el.innerHTML =
      '<svg viewBox="0 0 ' + w + ' ' + h + '" preserveAspectRatio="none">' +
        '<defs>' +
          '<radialGradient id="afIrisGlow" cx="50%" cy="50%" r="50%">' +
            '<stop offset="0%" stop-color="#fff7cc"/>' +
            '<stop offset="65%" stop-color="#ffd666"/>' +
            '<stop offset="100%" stop-color="#ff6ea8"/>' +
          '</radialGradient>' +
        '</defs>' +
        '<path class="af-si-veil" fill="#090616" fill-rule="evenodd" d="M0 0H' + w + 'V' + h + 'H0Z"/>' +
        '<circle class="af-si-ring" cx="' + cx + '" cy="' + cy + '" r="' + maxR + '" fill="none" stroke="url(#afIrisGlow)" stroke-width="5"/>' +
      '</svg>' +
      '<div class="af-si-star">' + (o.icon || '✦') + '</div>';
    document.body.appendChild(el);

    const veil = el.querySelector('.af-si-veil');
    const ring = el.querySelector('.af-si-ring');
    const outerD = 'M0 0H' + w + 'V' + h + 'H0Z';
    const setR = r => {
      const rr = Math.max(0, r);
      if (veil) {
        if (rr <= 0.5) {
          veil.setAttribute('d', outerD);
        } else {
          const rs = rr.toFixed(1);
          const x0 = (cx - rr).toFixed(1);
          const x1 = (cx + rr).toFixed(1);
          const cyS = cy.toFixed(1);
          veil.setAttribute('d', outerD + 'M' + x0 + ' ' + cyS + 'A' + rs + ' ' + rs + ' 0 1 0 ' + x1 + ' ' + cyS + 'A' + rs + ' ' + rs + ' 0 1 0 ' + x0 + ' ' + cyS + 'Z');
        }
      }
      if (ring) {
        ring.setAttribute('r', rr.toFixed(1));
        ring.setAttribute('stroke-width', rr <= 1.5 ? '0' : '5');
      }
    };
    setR(maxR);

    const closeDur = 370;
    const openDur = 450;
    const t0 = performance.now();
    let opened = false;

    const startOpen = () => {
      if (opened || tok !== stageIrisTok) return;
      opened = true;
      el.classList.remove('is-hold');
      el.classList.add('is-open');
      if (typeof Fx !== 'undefined' && Fx.sparkBurst) {
        Fx.sparkBurst(cx, cy, {
          n: 16, sp: 240, ringR: 92, ringLw: 4.5,
          ringCol: '#ffd666',
          cols: ['#fff8d6', '#ffd666', '#ff8fb3', '#ffffff'],
          m: 0.72
        });
      }
      const ot0 = performance.now();
      const stepOpen = now => {
        if (tok !== stageIrisTok) return;
        const k = Math.min(1, (now - ot0) / openDur);
        const ease = 1 - Math.pow(1 - k, 3);
        setR(maxR * ease);
        if (k < 1) requestAnimationFrame(stepOpen);
        else if (el.parentNode) el.parentNode.removeChild(el);
      };
      requestAnimationFrame(stepOpen);
    };

    const stepClose = now => {
      if (tok !== stageIrisTok) return;
      const k = Math.min(1, (now - t0) / closeDur);
      const ease = k * k * (0.4 + 0.6 * k);
      setR(maxR * (1 - ease));
      if (k < 1) {
        requestAnimationFrame(stepClose);
      } else {
        setR(0);
        el.classList.remove('is-close');
        el.classList.add('is-hold');
        const holdDur = 260;
        if (typeof runSwitch === 'function') {
          if (runSwitch.length >= 1) runSwitch(() => setTimeout(startOpen, holdDur));
          else {
            runSwitch();
            setTimeout(startOpen, holdDur);
          }
        } else {
          setTimeout(startOpen, holdDur);
        }
      }
    };
    requestAnimationFrame(stepClose);
  }

  function preview(kind) {
    if (kind === 'home') {
      if (typeof showOv === 'function') showOv('title');
      splashPlayed = false;
      playHomeIntro({ splash: true });
      return;
    }
    if (kind === 'wipe') {
      playTransition(() => {
        if (typeof toast === 'function') toast('✨ 画面遷移トランジション完了！', 1600);
      }, { icon: '🐜' });
      return;
    }
    if (kind === 'royal') {
      if (typeof openColony === 'function') openColony('title');
      setTimeout(() => {
        if (typeof Sound !== 'undefined' && Sound.fanfare) Sound.fanfare();
        playRoyalFlash(true);
      }, 180);
      return;
    }
    if (kind === 'clear3' || kind === 'clear2') {
      const st = kind === 'clear3' ? 3 : 2;
      if (typeof showOv !== 'function') return;
      const tok = typeof G !== 'undefined' ? ++G.clearTok : 1;
      if (typeof popText === 'function' && qs('#clearTitle')) {
        qs('#clearTitle').classList.remove('af-fullcombo');
        popText(qs('#clearTitle'), 'クリア！');
      }
      if (qs('#clearLv')) qs('#clearLv').textContent = '✨ 演出プレビュー（★' + st + '）';
      if (qs('#clearName')) qs('#clearName').textContent = '「いちご」がかんせい！';
      if (qs('#clearSay')) qs('#clearSay').textContent = '🐜「女王さまも大よろこびだよ！」';
      if (qs('#clearTime')) qs('#clearTime').textContent = '⏱ 18.4秒（★★★ 25秒・★★ 45秒）　🏅自己ベスト！';
      if (typeof getArt === 'function' && typeof drawThumb === 'function') {
        const rcv = qs('#revealCv'), ncv = qs('#nextCv');
        if (rcv) drawThumb(rcv, getArt(1), 132, false);
        if (ncv) { drawThumb(ncv, getArt(2), 52, false); ncv.style.display = ''; }
      }
      if (qs('#nextLabel')) qs('#nextLabel').textContent = '🔥 3れんぞく！つぎはFEVER +45%でスタート！';
      if (qs('#nextName')) qs('#nextName').textContent = 'つぎは「くだもの」の絵！（14×14）';
      if (qs('#resList')) qs('#resList').innerHTML =
        '<div style="animation-delay:.28s"><span>クリア（むずかしさ★★）</span><b>🪙+18</b></div>' +
        '<div style="animation-delay:.34s"><span>タイム ' + '★'.repeat(st) + '☆'.repeat(3 - st) + '</span><b>🪙+' + (st === 3 ? 30 : 15) + '</b></div>' +
        '<div style="animation-delay:.40s"><span>もどす・ヒントなし</span><b>🪙+15</b></div>';
      if (qs('#resFood')) qs('#resFood').textContent = '🍬 食べ物 +48 → 女王さまにお届け！';
      if (qs('#albumTotal') && typeof TOTAL !== 'undefined') qs('#albumTotal').textContent = TOTAL;
      if (qs('#albumCount')) qs('#albumCount').textContent = '12';
      if (qs('#albumBar') && typeof TOTAL !== 'undefined') qs('#albumBar').style.width = Math.min(100, 1200 / TOTAL) + '%';
      const se = qs('#clearStars');
      if (se) {
        se.innerHTML = '';
        for (let i = 0; i < 3; i++) {
          const sp = document.createElement('span');
          sp.textContent = '★';
          if (i >= st) sp.className = 'off';
          se.appendChild(sp);
          if (i < st && typeof Sound !== 'undefined' && Sound.starPing) {
            setTimeout(() => { if (typeof G === 'undefined' || tok === G.clearTok) Sound.starPing(i); }, 220 + i * 200);
          }
        }
      }
      const rt = qs('#resTotal');
      if (rt) {
        rt.textContent = '0';
        setTimeout(() => {
          const t0 = performance.now();
          const tick = () => {
            if (typeof G !== 'undefined' && tok !== G.clearTok) return;
            const k = Math.min(1, (performance.now() - t0) / 420);
            rt.textContent = Math.round(280 * k);
            if (k < 1) requestAnimationFrame(tick);
            else {
              if (typeof Sound !== 'undefined' && Sound.coin) Sound.coin();
              playCoinTotalSpark();
            }
          };
          tick();
        }, 620);
      }
      if (typeof applyClearScene === 'function' && typeof CLEAR_SCENES !== 'undefined') {
        const sc = CLEAR_SCENES[st === 3 ? 4 : 1] || CLEAR_SCENES[0];
        applyClearScene(sc);
        showOv('clear');
        if (typeof Sound !== 'undefined' && Sound.fanfare) Sound.fanfare();
        if (typeof playClearSceneFx === 'function') playClearSceneFx(sc, tok);
        playClearCinema({ stars: st, tok, scene: sc });
      } else {
        showOv('clear');
        playClearCinema({ stars: st, tok });
      }
    }
  }

  window.AF_FX = {
    playHomeIntro,
    playMascotBurst,
    playClearCinema,
    playCoinTotalSpark,
    playRoyalFlash,
    playTransition,
    playStageIris,
    startHeroAmbient,
    stopHeroAmbient,
    preview
  };

  /* ---------- 5. 初期化＆画面可視監視 ---------- */
  function initAll() {
    setupHomeDom();
    setupClearDom();
    setupGachaDom();
    setupDevPreviewBar();

    const ovTitle = qs('#ov-title');
    if (ovTitle && ovTitle.classList.contains('show')) {
      playHomeIntro({ splash: true });
    }
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      stopHeroAmbient();
    } else {
      const ov = qs('#ov-title');
      if (ov && ov.classList.contains('show')) startHeroAmbient();
    }
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAll);
  } else {
    initAll();
  }
})();

AF_LOADED.push('cinema_fx.js');
