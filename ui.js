// File: ui.js
'use strict';

/* ================= ステージの並び順（ORDER は base.js） =================
   G.levelId や save.cleared は「元の番号」。画面に出す「Lv.」は遊ぶ順番（posOf で変換） */
(function checkOrder() {
  const ok = ORDER.length === TOTAL && new Set(ORDER).size === TOTAL && ORDER.every(id => id >= 1 && id <= TOTAL);
  if (ok) return;
  AF_bootErr('base.js の ORDER（ステージの並び順）に誤りがあるため、元の順番で遊びます');
  ORDER.length = 0;
  for (let i = 1; i <= TOTAL; i++) ORDER.push(i);
})();
function isOpen(id) { return posOf(id) <= save.maxLevel || !!save.cleared[id] || !!save.settings.dev; }
function nextOf(id) {
  const p = posOf(id);
  if (p >= TOTAL) return 0;
  const n = idAt(p + 1);
  return isOpen(n) ? n : idAt(save.maxLevel);
}

/* ================= 見た目（style.css の上書き。ここで追加するので style.css は変更不要） ================= */
(function injectStyle() {
  const st = document.createElement('style');
  st.textContent = `
body{background:linear-gradient(180deg,#bfe9ff 0%,#e5f6d4 36%,#d4eea6 66%,#9ad162 100%)}
body::before{content:'';position:fixed;inset:0;pointer-events:none;opacity:.64;transform:translateZ(0);background:url('assets/play-bg.jpg?v=20261124b') center bottom/cover no-repeat;filter:saturate(1.06) brightness(1.03)}
body::after{content:'';position:fixed;inset:0;pointer-events:none;background:linear-gradient(180deg,rgba(255,252,238,.52) 0%,rgba(255,252,238,.12) 26%,rgba(255,248,224,.06) 72%,rgba(120,76,34,.14) 100%)}
#app{z-index:1}
header{flex:0 0 auto;flex-wrap:wrap;padding:3px 6px 2px;row-gap:3px;gap:4px}
.lv{display:grid!important;grid-template-columns:auto minmax(0,1fr);align-items:center;column-gap:5px;row-gap:0;flex:1 1 0;min-width:0;margin-right:auto;padding:2px 8px;border:2px solid #fff7e2;border-radius:14px;background:linear-gradient(180deg,#fffef9 0%,#fff1d2 100%);box-shadow:0 3px 0 #c58c48,0 4px 10px rgba(84,48,20,.18)}
.lv #lvNum{grid-column:1;grid-row:1;font-size:13.5px;line-height:1.1;white-space:nowrap;color:#d6486e}
.lv #lvStars{grid-column:1;grid-row:2;font-size:9.5px;line-height:1.05;white-space:nowrap;color:#f59e0b}
.lv #lvName{grid-column:2;grid-row:1;font-size:10.5px;font-weight:900;color:#5c3720;max-width:none!important;overflow:hidden!important;text-overflow:ellipsis!important;white-space:nowrap!important;line-height:1.15;text-align:left}
.lv #lvTalkSub{grid-column:2;grid-row:2;font-size:9px;font-weight:900;color:#b85a2a;letter-spacing:-0.02em;white-space:nowrap;text-align:left;line-height:1.05}
.al span{white-space:normal!important;overflow:visible!important;text-overflow:clip!important;line-height:1.2;font-size:10.5px;text-align:center;word-break:keep-all;overflow-wrap:anywhere;width:100%}
.dv b,.galcard b{white-space:normal!important;overflow:visible!important;text-overflow:clip!important;line-height:1.18;text-align:center;overflow-wrap:anywhere}
.ib{width:35px;height:35px;border:2px solid #fff7e2;border-radius:12px;font-size:16px;background:linear-gradient(180deg,#fffef8 0%,#ffebc2 100%);color:#5c3720;box-shadow:0 3px 0 #c58c48,0 4px 8px rgba(84,48,20,.18);transition:transform .08s,box-shadow .08s}
.badge{top:-4px;right:-4px;min-width:16px;height:16px;padding:0 4px;font-size:9.5px;line-height:16px;border:1.5px solid #fff7e2}
.prog{order:10;flex:1 0 100%;flex-direction:row;align-items:center;gap:6px;padding-top:0}
.bar{flex:1;min-width:44px;height:10px;border:2px solid #fff7e2;border-radius:999px;background:linear-gradient(180deg,#edd4a6,#f8e7c6);box-shadow:inset 0 1.5px 3px rgba(110,64,22,.22),0 2px 0 #c58c48}
.bar i{background:repeating-linear-gradient(-45deg,#ffbe33 0 8px,#ffdc6b 8px 16px);box-shadow:inset 0 2px 0 rgba(255,255,255,.55);transition:width .9s linear}
.bar i.s2{background:repeating-linear-gradient(-45deg,#5cc96e 0 8px,#8ae082 8px 16px)}
#leftTxt{flex:0 0 auto;font-size:10px;font-weight:900;color:#5c3720;white-space:nowrap;text-shadow:0 1px 0 rgba(255,252,240,.92);line-height:1.1}
#timeTxt{flex:0 0 auto;font-size:10px;font-weight:900;color:#5c3720;white-space:nowrap;text-shadow:0 1px 0 rgba(255,252,240,.92),0 0 4px rgba(255,252,240,.85);line-height:1.1}
#timeTxt b{color:#d97706}
#timeTxt b.s1{color:#8c6b52}
.coin{display:flex;align-items:center;gap:2px;height:33px;padding:0 7px 0 5px;border-radius:16px;background:linear-gradient(180deg,#fffbe0 0%,#ffd966 100%);border:2px solid #fff7e2;box-shadow:0 3px 0 #c48418,0 4px 8px rgba(100,60,12,.2);font-weight:900;font-size:13px;color:#7a4500;flex:0 0 auto;cursor:pointer}
.coin i{font-style:normal;font-size:15px}
.coin.bump{animation:cbump .45s}
@keyframes cbump{40%{transform:scale(1.25)}}
footer{padding:0 10px 6px}
.fb{position:relative;border:3px solid #fff7e2;border-radius:20px;box-shadow:0 5px 0 rgba(84,48,20,.28),0 7px 14px rgba(72,42,18,.22);text-shadow:0 1.5px 0 rgba(60,30,15,.26);transition:transform .08s,box-shadow .08s}
.fb::after,.big::after{content:'';position:absolute;left:7%;right:7%;top:3px;height:40%;border-radius:14px;background:linear-gradient(rgba(255,255,255,.62),rgba(255,255,255,0));pointer-events:none}
.fb::before{content:'';position:absolute;inset:0;border-radius:17px;box-shadow:inset 0 -3px 0 rgba(60,25,10,.16);pointer-events:none}
#bUndo{background:linear-gradient(180deg,#82d0ff 0%,#49a3f2 62%,#3686da 100%);box-shadow:0 5px 0 #2362ad,0 7px 14px rgba(40,68,110,.24)}
#bRetry{background:linear-gradient(180deg,#ffa1b5 0%,#f56888 62%,#df4c70 100%);box-shadow:0 5px 0 #b03152,0 7px 14px rgba(120,40,65,.24)}
#bHint{background:linear-gradient(180deg,#8be8a4 0%,#48c277 62%,#32a560 100%);box-shadow:0 5px 0 #207a44,0 7px 14px rgba(34,92,52,.24)}
#bScan{background:linear-gradient(180deg,#c59bff 0%,#9362e4 62%,#7b49cc 100%);box-shadow:0 5px 0 #572e9c,0 7px 14px rgba(72,40,120,.24)}
#bScan.on{background:linear-gradient(180deg,#8be8a4 0%,#48c277 62%,#32a560 100%);box-shadow:0 5px 0 #207a44,0 7px 14px rgba(34,92,52,.24)}
#bScan.on em.price{background:linear-gradient(180deg,#dcffea,#5fd18e);color:#145a38;box-shadow:0 2px 0 #2d8a55}
.big{position:relative;border:3px solid #fff7e2;box-shadow:0 5px 0 var(--pinkd),0 8px 14px rgba(180,70,100,.22)}
.big.sec{box-shadow:0 5px 0 #cfa365}
.big.mint{box-shadow:0 5px 0 var(--mintd)}
.fb em.price{position:absolute;top:-12px;right:2px;font-style:normal;font-size:9.5px;font-weight:900;padding:1px 6px;border-radius:10px;background:linear-gradient(180deg,#fff7c4,#ffd03b);color:#754200;border:2px solid #fff7e2;box-shadow:0 2px 0 #c48418;text-shadow:none;white-space:nowrap}
#tip{position:fixed!important;left:var(--toast-x,50%);top:var(--toast-y,96px)!important;bottom:auto!important;transform:translate(-50%,-50%);z-index:25;max-width:min(94vw,380px);background:rgba(255,252,242,.95);border:2px solid #e6b873;color:#5c3720;font-size:11px;padding:4px 11px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;box-shadow:0 3px 10px rgba(84,48,20,.16)}
#tip.fold{left:auto!important;right:10px;transform:translateY(-50%);padding:3px 9px}
#tip.suppressed{opacity:0!important;pointer-events:none!important}
.ov{background:rgba(50,30,80,.56);-webkit-backdrop-filter:none;backdrop-filter:none}
.card{border:4px solid #ffb6cd;background:linear-gradient(#fffdf6,#fff3df);box-shadow:0 0 0 3px #fff,0 10px 24px rgba(60,30,70,.28)}
.card h2{display:inline-block;padding:6px 24px;border-radius:16px;background:linear-gradient(#ff9fc0,#ff6f9f);color:#fff;box-shadow:0 4px 0 #d4507c;text-shadow:0 2px 0 rgba(0,0,0,.15);margin:0 0 10px}
.card h3{margin:14px 0 6px;font-size:14.5px;color:#c0507a;padding-bottom:3px;border-bottom:2px dashed #ffd3e2;text-align:left}
#toast{position:fixed;left:var(--toast-x,50%);top:var(--toast-y,96px);bottom:auto;transform:translate(-50%,calc(-50% - 8px));z-index:90;background:rgba(86,50,24,.94);border:2px solid #f0c987;color:#fffaf0;font-size:11.5px;padding:5px 12px;max-width:min(94vw,410px);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#toast.show{transform:translate(-50%,-50%)}
#toast.ov-top{left:50%;top:max(38px,calc(env(safe-area-inset-top,0px) + 28px));bottom:auto;transform:translate(-50%,-14px);box-shadow:0 6px 18px rgba(50,25,10,.32);white-space:normal}
#toast.ov-top.show{transform:translate(-50%,0)}
body.fever #stage::after{content:'';position:absolute;top:0;left:0;right:0;bottom:0;pointer-events:none;border-radius:22px;box-shadow:inset 0 0 42px rgba(255,178,92,.82);animation:fvg .45s ease-in-out infinite alternate}
@keyframes fvg{from{opacity:.5}to{opacity:1}}
.tinfo{display:flex;flex-wrap:wrap;justify-content:center;gap:5px 6px;margin:4px 0}
#ov-title{background:radial-gradient(circle at 50% 25%,rgba(255,248,235,.45),rgba(42,30,64,.66));overflow:hidden;overscroll-behavior:none}
#ov-title::before{content:'';position:fixed;inset:0;transform:scale(1.08);background:url('assets/colony-bg.jpg?v=20261124b') center/cover no-repeat;filter:blur(12px) saturate(1.1);opacity:.38;pointer-events:none;z-index:-1}
#ov-title .card{border:4px solid #fff;box-shadow:0 0 0 3px rgba(255,182,205,.7),0 14px 34px rgba(50,25,65,.34);overflow-x:hidden;overflow-y:auto;overscroll-behavior-x:none;overscroll-behavior-y:contain;touch-action:pan-y}
#ov-title .home-h2{display:none}
#ov-title .card p{margin:4px 0;font-size:13px;line-height:1.5}
#ov-title .cfrow .big{font-size:13.5px;padding:0 6px;line-height:1.15;min-width:0;overflow:hidden}
#mascot,#loadCv,#qCv{display:none!important}
.af-hero{position:relative;border-radius:22px;overflow:hidden;margin:-4px -4px 8px;padding:12px 10px 8px;background:linear-gradient(180deg,#d8f4c4 0%,#fff8ea 100%);border:3px solid #fff;box-shadow:0 5px 14px rgba(90,61,92,.16),0 2px 0 #f2c8d8;text-align:center}
.af-hero-bg{position:absolute;inset:0;background:url('assets/colony-bg.jpg?v=20261124b') center 46%/cover no-repeat;opacity:.96;pointer-events:none}
.af-hero-bg::after{content:'';position:absolute;inset:0;background:linear-gradient(180deg,rgba(255,255,255,0) 36%,rgba(255,251,242,.66) 76%,rgba(255,253,246,.97) 100%)}
.af-hero-sparkles{position:absolute;inset:0;pointer-events:none;z-index:1}
.af-hero-sparkles span{position:absolute;color:#fff6a8;font-size:15px;text-shadow:0 0 8px rgba(255,180,60,.85);animation:afSpark 2.4s ease-in-out infinite alternate}
.af-hero-sparkles span:nth-child(1){top:14px;left:16%;animation-delay:0s}
.af-hero-sparkles span:nth-child(2){top:24px;right:15%;font-size:13px;animation-delay:.8s}
.af-hero-sparkles span:nth-child(3){top:68px;left:10%;font-size:11px;animation-delay:1.4s}
@keyframes afSpark{0%{transform:scale(.8) rotate(-10deg);opacity:.55}100%{transform:scale(1.2) rotate(14deg);opacity:1}}
.af-hero-ant{position:relative;z-index:2;display:block;width:136px;height:auto;margin:0 auto -8px;filter:drop-shadow(0 8px 10px rgba(80,45,30,.28));animation:afHeroFloat 3.1s ease-in-out infinite;cursor:pointer;transition:transform .16s}
.af-hero-ant.hop{animation:afHeroHop .42s cubic-bezier(.25,1.6,.5,1)!important}
@keyframes afHeroFloat{0%,100%{transform:translateY(0) rotate(-1deg)}50%{transform:translateY(-6px) rotate(1.5deg)}}
@keyframes afHeroHop{0%{transform:scale(1) translateY(0)}40%{transform:scale(1.08,.93) translateY(-16px)}100%{transform:scale(1) translateY(0)}}
.af-hero-bubble{position:absolute;top:92px;left:50%;z-index:3;width:max-content;max-width:min(210px,calc(100% - 190px));text-align:center;padding:4px 9px;border-radius:14px;background:rgba(255,255,255,.95);border:2px solid #ffb6cd;box-shadow:0 3px 8px rgba(90,61,92,.18);font-size:10.5px;font-weight:900;color:#b83862;line-height:1.3;opacity:0;transform:translate(-50%,4px) scale(.92);transition:opacity .2s,transform .2s;pointer-events:none}
.af-hero-bubble.on{opacity:1;transform:translate(-50%,0) scale(1)}
.af-hero #ttl{position:relative;z-index:2;margin:0}
.af-load-ant{display:block;width:112px;height:auto;margin:0 auto 4px;filter:drop-shadow(0 8px 10px rgba(90,61,92,.2));animation:afLoadBounce .75s ease-in-out infinite alternate}
@keyframes afLoadBounce{0%{transform:translateY(0) scale(1)}100%{transform:translateY(-9px) scale(1.03)}}
.af-jam-ant{display:block;width:104px;height:auto;margin:0 auto 4px;filter:drop-shadow(0 6px 8px rgba(90,61,92,.22));animation:afJamWobble 1.6s ease-in-out infinite}
@keyframes afJamWobble{0%,100%{transform:rotate(-2deg)}50%{transform:rotate(2deg)}}
.af-clear-head{display:flex;align-items:center;justify-content:center;gap:10px;margin-bottom:2px}
.af-clear-stage{position:relative;flex:0 0 auto;width:92px;height:92px;display:flex;align-items:center;justify-content:center;cursor:pointer;user-select:none;-webkit-tap-highlight-color:transparent}
.af-clear-stage.wide{width:104px}
.af-clear-aura{position:absolute;inset:4px;border-radius:50%;background:radial-gradient(circle,var(--sc-aura,rgba(255,207,74,.38)) 0%,rgba(255,255,255,0) 72%);animation:afClearAura 2.2s ease-in-out infinite alternate;pointer-events:none}
.af-clear-deco{position:absolute;inset:-4px;pointer-events:none}
.af-clear-deco span{position:absolute;font-size:13px;line-height:1;filter:drop-shadow(0 1px 2px rgba(90,61,92,.2));animation:afClearDeco 1.9s ease-in-out infinite alternate}
.af-clear-deco span:nth-child(1){top:2px;left:0;animation-delay:0s}
.af-clear-deco span:nth-child(2){top:0;right:-2px;font-size:12px;animation-delay:.55s}
.af-clear-deco span:nth-child(3){bottom:4px;right:2px;font-size:11px;animation-delay:1.1s}
.af-clear-ant{position:relative;z-index:2;max-width:94px;max-height:94px;width:auto;height:auto;object-fit:contain;filter:drop-shadow(0 6px 8px rgba(90,61,92,.24));transform-origin:50% 82%}
.af-clear-stage.wide{width:108px}
.af-clear-stage.wide .af-clear-ant{max-width:110px;max-height:96px}
.af-clear-stage.sc-jump .af-clear-ant{animation:afClearIn .45s cubic-bezier(.22,1.5,.45,1) both,afClearJump 1.55s .45s ease-in-out infinite}
.af-clear-stage.sc-cracker .af-clear-ant{animation:afClearIn .45s cubic-bezier(.22,1.5,.45,1) both,afClearCracker 1.75s .45s ease-in-out infinite}
.af-clear-stage.sc-candy .af-clear-ant{animation:afClearIn .45s cubic-bezier(.22,1.4,.45,1) both,afClearCandy 2.2s .45s ease-in-out infinite}
.af-clear-stage.sc-dance .af-clear-ant{animation:afClearIn .45s cubic-bezier(.22,1.5,.45,1) both,afClearDance 1.35s .45s ease-in-out infinite}
.af-clear-stage.sc-trophy .af-clear-ant{animation:afClearIn .48s cubic-bezier(.22,1.55,.45,1) both,afClearTrophy 2s .48s ease-in-out infinite}
.af-clear-stage.sc-queen .af-clear-ant{animation:afClearIn .48s cubic-bezier(.22,1.4,.45,1) both,afClearQueen 2.4s .48s ease-in-out infinite}
.af-clear-stage.sc-feast .af-clear-ant{animation:afClearIn .48s cubic-bezier(.22,1.4,.45,1) both,afClearFeast 2.1s .48s ease-in-out infinite}
.af-clear-stage.sc-picnic .af-clear-ant{animation:afClearIn .45s cubic-bezier(.22,1.45,.45,1) both,afClearPicnic 1.7s .45s ease-in-out infinite}
.af-clear-stage.sc-tea .af-clear-ant{animation:afClearIn .48s cubic-bezier(.22,1.35,.45,1) both,afClearTea 2.6s .48s ease-in-out infinite}
.af-clear-stage.sc-pyramid .af-clear-ant{animation:afClearIn .45s cubic-bezier(.22,1.55,.45,1) both,afClearPyramid 1.5s .45s ease-in-out infinite}
.af-clear-stage.sc-parade .af-clear-ant{animation:afClearIn .45s cubic-bezier(.22,1.5,.45,1) both,afClearParade 1.25s .45s ease-in-out infinite}
.af-clear-stage.sc-balloon .af-clear-ant{animation:afClearIn .5s cubic-bezier(.22,1.4,.45,1) both,afClearBalloon 2.7s .5s ease-in-out infinite}
.af-clear-stage.hop .af-clear-ant{animation:afClearTapHop .44s cubic-bezier(.25,1.65,.45,1)!important}
@keyframes afClearIn{0%{opacity:0;transform:scale(.45) translateY(18px) rotate(-8deg)}65%{opacity:1;transform:scale(1.08,.94) translateY(-6px) rotate(3deg)}100%{opacity:1;transform:scale(1) translateY(0) rotate(0)}}
@keyframes afClearJump{0%,100%{transform:translateY(0) scale(1,1) rotate(-1.5deg)}32%{transform:translateY(-10px) scale(.96,1.05) rotate(2deg)}58%{transform:translateY(1px) scale(1.05,.94) rotate(-1deg)}}
@keyframes afClearCracker{0%,100%{transform:translateY(0) rotate(-3deg) scale(1)}25%{transform:translateY(-7px) rotate(4deg) scale(1.05)}45%{transform:translateY(-2px) rotate(-5deg) scale(.98,1.03)}70%{transform:translateY(-5px) rotate(2.5deg) scale(1.03)}}
@keyframes afClearCandy{0%,100%{transform:translateY(0) rotate(-2deg) scale(1,1)}50%{transform:translateY(-4px) rotate(2.5deg) scale(1.04,.97)}}
@keyframes afClearDance{0%,100%{transform:translateY(0) rotate(-4deg) scale(1.02,.97)}25%{transform:translateY(-8px) rotate(0deg) scale(.97,1.04)}50%{transform:translateY(0) rotate(4deg) scale(1.02,.97)}75%{transform:translateY(-8px) rotate(0deg) scale(.97,1.04)}}
@keyframes afClearTrophy{0%,100%{transform:translateY(0) scale(1);filter:drop-shadow(0 6px 8px rgba(180,120,20,.32))}50%{transform:translateY(-7px) scale(1.04);filter:drop-shadow(0 8px 14px rgba(255,196,20,.55))}}
@keyframes afClearQueen{0%,100%{transform:translateY(0) rotate(-1deg) scale(1)}50%{transform:translateY(-5px) rotate(1.2deg) scale(1.03)}}
@keyframes afClearFeast{0%,100%{transform:translateY(0) scale(1,1) rotate(-.8deg)}35%{transform:translateY(-3px) scale(1.04,.96) rotate(1.2deg)}70%{transform:translateY(-5px) scale(.99,1.03) rotate(-.5deg)}}
@keyframes afClearPicnic{0%,100%{transform:translateY(0) scale(1,1) rotate(-1.5deg)}25%{transform:translateY(-3px) scale(1.04,.95) rotate(1deg)}50%{transform:translateY(0) scale(.98,1.03) rotate(1.8deg)}75%{transform:translateY(-4px) scale(1.03,.96) rotate(-.8deg)}}
@keyframes afClearTea{0%,100%{transform:translateY(0) rotate(-1.2deg) scale(1)}50%{transform:translateY(-5px) rotate(1.2deg) scale(1.025)}}
@keyframes afClearPyramid{0%,100%{transform:translateY(0) scale(1,1)}30%{transform:translateY(2px) scale(1.06,.92)}60%{transform:translateY(-10px) scale(.96,1.06)}82%{transform:translateY(0) scale(1.02,.98)}}
@keyframes afClearParade{0%,100%{transform:translateY(0) translateX(-2px) rotate(-3deg)}25%{transform:translateY(-6px) translateX(0) rotate(0deg)}50%{transform:translateY(0) translateX(2px) rotate(3deg)}75%{transform:translateY(-6px) translateX(0) rotate(0deg)}}
@keyframes afClearBalloon{0%,100%{transform:translateY(2px) rotate(-2.5deg)}50%{transform:translateY(-11px) rotate(3deg)}}
@keyframes afClearTapHop{0%{transform:scale(1,1) translateY(0)}28%{transform:scale(1.12,.88) translateY(3px)}62%{transform:scale(.93,1.09) translateY(-15px) rotate(4deg)}100%{transform:scale(1,1) translateY(0)}}
@keyframes afClearAura{0%{transform:scale(.88);opacity:.65}100%{transform:scale(1.12);opacity:1}}
@keyframes afClearDeco{0%{transform:translateY(2px) scale(.84) rotate(-10deg);opacity:.65}100%{transform:translateY(-5px) scale(1.15) rotate(12deg);opacity:1}}
.af-clear-titles{text-align:left;min-width:0;display:flex;flex-direction:column;align-items:flex-start;gap:2px}
.af-clear-tag{display:inline-flex;align-items:center;gap:3px;margin-top:2px;padding:2px 8px;border-radius:999px;background:var(--sc-tag-bg,#fff2f7);border:1.5px solid var(--sc-tag-bd,#ffc2d8);color:var(--sc-tag-fg,#b83868);font-size:10px;font-weight:900;line-height:1.25;white-space:nowrap}
@media (max-width:375px){.af-clear-head{gap:7px}.af-clear-stage{width:82px;height:82px}.af-clear-stage.wide{width:95px}.af-clear-ant{max-width:84px;max-height:84px}.af-clear-stage.wide .af-clear-ant{max-width:97px;max-height:86px}}
@media (prefers-reduced-motion:reduce){.af-clear-stage .af-clear-ant,.af-clear-aura,.af-clear-deco span{animation:none!important}}
.af-gacha-img{display:block;width:118px;height:auto;margin:0 auto 2px;filter:drop-shadow(0 6px 10px rgba(217,119,6,.28));animation:afHeroFloat 2.8s ease-in-out infinite}
.queen-stage{position:relative;width:100%;max-width:296px;aspect-ratio:1/0.76;margin:0 auto 6px;border-radius:20px;overflow:hidden;border:3px solid #fff;box-shadow:0 5px 0 #d9b07a,0 8px 18px rgba(90,61,92,.18);cursor:pointer;background:#f8e8c8}
.queen-stage img{width:100%;height:100%;object-fit:cover;object-position:center 42%;display:block;transition:transform .2s}
.queen-stage.bounce{animation:afQueenBounce .45s cubic-bezier(.25,1.6,.5,1)}
.queen-stage.evolve{animation:afQueenEvolve 1s cubic-bezier(.22,1.35,.4,1)}
@keyframes afQueenBounce{0%{transform:scale(1)}40%{transform:scale(1.04) translateY(-5px)}100%{transform:scale(1)}}
@keyframes afQueenEvolve{0%{transform:scale(1);box-shadow:0 5px 0 #d9b07a,0 8px 18px rgba(90,61,92,.18)}35%{transform:scale(1.07) translateY(-6px);box-shadow:0 0 0 6px rgba(255,220,90,.75),0 0 28px rgba(255,140,190,.85)}100%{transform:scale(1);box-shadow:0 5px 0 #d9b07a,0 8px 18px rgba(90,61,92,.18)}}
.queen-badge{position:absolute;left:8px;bottom:8px;z-index:3;padding:3px 10px;border-radius:999px;background:rgba(255,252,240,.92);border:2px solid #ffcf4a;color:#7a4b00;font-size:11px;font-weight:900;box-shadow:0 2px 6px rgba(0,0,0,.18);max-width:calc(100% - 56px);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.queen-state-badge{position:absolute;right:8px;top:8px;z-index:3;padding:3px 9px;border-radius:999px;background:rgba(255,244,250,.94);border:2px solid #ff8fb3;color:#b83062;font-size:10.5px;font-weight:900;box-shadow:0 2px 6px rgba(0,0,0,.15)}
.queen-state-badge.preg{background:linear-gradient(90deg,#fff0f6,#fff8dc);border-color:#ff7aa8;color:#c2255c;animation:afSpark 1.8s ease-in-out infinite alternate}
.queen-state-badge.mem{background:linear-gradient(90deg,#eef3ff,#fff2fa);border-color:#8fa4ff;color:#3d4fa6}
.queen-zoom-btn{position:absolute;right:8px;bottom:8px;z-index:4;width:32px;height:32px;padding:0;border-radius:999px;border:2px solid #ffcf4a;background:rgba(255,252,242,.95);box-shadow:0 2px 6px rgba(0,0,0,.22);font-size:15px;line-height:1;display:flex;align-items:center;justify-content:center;cursor:pointer}
.queen-zoom-btn:active{transform:scale(.92)}
.queen-mem-bar{display:none;align-items:center;justify-content:space-between;gap:6px;width:100%;max-width:296px;margin:0 auto 6px;padding:5px 9px;border-radius:13px;background:linear-gradient(90deg,#eef3ff,#fff3fa);border:2px solid #a9b8ff;color:#3e4fa3;font-size:10.5px;font-weight:900;text-align:left}
.queen-mem-bar span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.queen-mem-bar button{flex:0 0 auto;padding:4px 9px;border:none;border-radius:999px;background:linear-gradient(135deg,#ff7aa8,#ff9ec0);color:#fff;font:900 10.5px var(--rf);box-shadow:0 2px 0 #d45584;cursor:pointer;white-space:nowrap}
.queen-mem-bar button:active{transform:translateY(1px);box-shadow:none}
.queen-gal-wrap{width:100%;max-width:296px;margin:0 auto 8px;padding:6px 7px 7px;border-radius:15px;background:#fffaf0;border:2px solid #f4deb8}
.queen-gal-head{display:flex;align-items:center;justify-content:space-between;margin-bottom:5px;font-size:10.5px;font-weight:900;color:#8a5a2b}
.queen-gal-head small{font-size:10px;color:#b83868;background:#fff0f6;padding:1px 7px;border-radius:999px;border:1.5px solid #ffc7da}
.queen-gal{display:grid;grid-template-columns:repeat(4,1fr);gap:5px}
.qgal-item{position:relative;aspect-ratio:1/1;padding:0;border-radius:10px;overflow:hidden;border:2px solid #f0d7b8;background:#fff;cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center;transition:transform .12s,border-color .15s,box-shadow .15s}
.qgal-item:active{transform:scale(.94)}
.qgal-item img{width:100%;height:100%;object-fit:cover;display:block}
.qgal-item.on{border-color:#ff5c93;box-shadow:0 0 0 2px rgba(255,92,147,.32);transform:translateY(-1px)}
.qgal-item.now:not(.on){border-color:#ffbf3c}
.qgal-now{position:absolute;left:3px;top:3px;padding:0 5px;border-radius:999px;background:#ffb703;color:#fff;font-style:normal;font-size:8.5px;font-weight:900;line-height:1.45;box-shadow:0 1px 3px rgba(0,0,0,.22)}
.qgal-lv{position:absolute;left:0;right:0;bottom:0;padding:1px 2px;background:rgba(58,34,54,.68);color:#fff;font-size:9px;font-weight:900;text-align:center;line-height:1.25}
.qgal-item.lock{background:linear-gradient(180deg,#f6eff3,#ece2e8);border-color:#dfd1da;color:#8e7588;gap:1px}
.qgal-item.lock i{font-style:normal;font-size:15px;line-height:1.1}
.qgal-item.lock b{font-size:9.5px;font-weight:900}
.qzoom-modal{position:fixed;inset:0;z-index:45;display:none;align-items:center;justify-content:center;padding:max(14px,env(safe-area-inset-top,14px)) 14px max(14px,env(safe-area-inset-bottom,14px));background:rgba(52,30,54,.78);backdrop-filter:blur(4px);-webkit-backdrop-filter:blur(4px)}
.qzoom-modal.show{display:flex;animation:ovFade .18s ease-out}
.qzoom-box{width:100%;max-width:380px;max-height:92vh;overflow:auto;padding:12px 13px 13px;border-radius:22px;background:linear-gradient(180deg,#fffef9,#fff4f8);border:3px solid #fff;box-shadow:0 12px 32px rgba(30,10,36,.42);text-align:center}
.qzoom-top{display:flex;align-items:center;gap:6px;margin-bottom:8px}
.qzoom-pill{padding:3px 10px;border-radius:999px;font-size:11px;font-weight:900;background:#fff4d4;color:#8a5600;border:2px solid #ffd04d}
.qzoom-pill.mem{background:#eef3ff;color:#3d4fa6;border-color:#9cb0ff}
.qzoom-cnt{margin-left:auto;font-size:11px;font-weight:800;color:#8a6b82}
.qzoom-x{width:30px;height:30px;padding:0;border-radius:999px;border:2px solid #f0cde0;background:#fff;color:#8b4d70;font:900 14px var(--rf);cursor:pointer;line-height:1}
.qzoom-imgwrap{width:100%;aspect-ratio:1/1;border-radius:16px;overflow:hidden;border:3px solid #fff;box-shadow:0 4px 14px rgba(90,50,80,.2);background:#f8e8c8;margin-bottom:9px}
.qzoom-imgwrap img{width:100%;height:100%;object-fit:cover;display:block}
.qzoom-title{margin:0 0 3px;font-size:15px;font-weight:900;color:#9e2a5c}
.qzoom-desc{margin:0 0 6px;font-size:11.5px;font-weight:700;color:#785b70;line-height:1.4}
.qzoom-say{margin:0 0 10px;padding:7px 10px;border-radius:13px;background:#fff;border:2px solid #ffd8e8;font-size:11.5px;font-weight:800;color:#5a3d5c;line-height:1.45}
.qzoom-nav{display:flex;gap:8px;justify-content:center}
.qzoom-nav button{flex:1;padding:9px 10px;border-radius:14px;border:2px solid #ffd0e0;background:#fff;color:#9e2a5c;font:900 12.5px var(--rf);box-shadow:0 2px 0 #ecc2d2;cursor:pointer}
.qzoom-nav button:active:not(:disabled){transform:translateY(1px);box-shadow:none}
.qzoom-nav button:disabled{opacity:.42;cursor:default;box-shadow:none}
.qstory-alert{display:block;width:100%;margin:6px 0;padding:9px 12px;border:2.5px solid #ff7aa8;border-radius:16px;background:linear-gradient(135deg,#fff0f6,#fff7d6);color:#b02058;font:900 12.5px var(--rf);box-shadow:0 3px 0 #e483a4;cursor:pointer;text-align:center}
.qstory-alert:active{transform:translateY(2px);box-shadow:none}
.qkids{display:grid;grid-template-columns:repeat(2,1fr);gap:6px;margin-top:4px}
.qkid{background:#fff;border:2px solid #ffd8e6;border-radius:13px;padding:6px 8px;text-align:left;cursor:pointer;box-shadow:0 2px 0 #f2cbd9;font-size:11px;line-height:1.35;color:var(--ink)}
.qkid:active{transform:translateY(1px);box-shadow:none}
.qkid.lock{opacity:.52;cursor:default;background:#f7f2f5;border-color:#e5d9e0;box-shadow:none}
.qkid-h{display:flex;align-items:center;gap:4px;font-weight:900;color:#b83868;font-size:11.5px}
.qkid-h small{margin-left:auto;font-size:9.5px;color:#9a7b8c;font-weight:800}
.qkid p{margin:2px 0 0!important;font-size:10px!important;opacity:.82;line-height:1.3!important}
.qstories{display:flex;flex-direction:column;gap:5px;max-height:210px;overflow:auto;padding:2px 1px;text-align:left}
.qst{display:flex;align-items:center;gap:7px;width:100%;padding:6px 9px;border-radius:12px;border:2px solid #ffe0ea;background:#fff;color:var(--ink);font:800 11px var(--rf);cursor:pointer;text-align:left}
.qst.new{background:linear-gradient(90deg,#fff2f7,#fffbe6);border-color:#ff7aa8}
.qst.lock{opacity:.48;cursor:default;background:#f5f0f3;border-color:#e6dce2}
.qst b{color:#c04074;min-width:44px;font-size:10.5px}
.qst span{flex:1;min-width:0}
.qst em{font-style:normal;font-size:9.5px;font-weight:900;padding:1px 6px;border-radius:999px;background:#ff5a8a;color:#fff;white-space:nowrap}
.qst em.done{background:#e8f8ee;color:#1f7a4d}
.resqueen-story{display:block;width:100%;margin-top:6px;padding:7px 10px;border:2px solid #ff7aa8;border-radius:12px;background:linear-gradient(90deg,#fff0f6,#fff8d6);color:#b02058;font:900 11.5px var(--rf);cursor:pointer;box-shadow:0 2px 0 #e483a4}
.resqueen-story:active{transform:translateY(1px);box-shadow:none}
#ov-story .card{border-color:#ff94b8;background:linear-gradient(180deg,#fffdf8,#fff1f7)}
.story-badge{display:inline-block;padding:3px 12px;border-radius:999px;background:linear-gradient(90deg,#ff7aa8,#ffb347);color:#fff;font-size:11px;font-weight:900;margin-bottom:6px;box-shadow:0 2px 0 rgba(180,60,100,.25)}
.story-title{margin:0 0 8px;font-size:16px;font-weight:900;color:#a82458}
#storyCv{display:block;width:100%;max-width:300px;aspect-ratio:300/165;margin:0 auto 8px;border-radius:18px;border:3px solid #fff;box-shadow:0 4px 0 #e9b6c9,0 6px 14px rgba(120,40,80,.15);background:#fff5e8}
.story-log{display:flex;flex-direction:column;gap:6px;max-height:34vh;overflow:auto;padding:2px;margin:4px 0 8px;text-align:left}
.story-line{display:flex;align-items:flex-start;gap:7px;padding:7px 9px;border-radius:14px;background:#fff;border:2px solid #ffd9e6;box-shadow:0 2px 0 #f4d2df;animation:storyIn .28s ease-out}
.story-line.queen{background:#fff8fb;border-color:#ff9ec0}
.story-line.kid{background:#fffdf0;border-color:#ffd24c}
.story-line i{flex:0 0 auto;font-style:normal;font-size:20px;line-height:1.1}
.story-line b{display:block;font-size:10.5px;color:#b83868;margin-bottom:1px}
.story-line p{margin:0!important;font-size:12px!important;line-height:1.45!important;color:var(--ink)}
.story-note{margin:4px 0 6px;padding:6px 10px;border-radius:12px;background:#eafaf0;border:1.5px solid #9fe0b8;color:#1c6e42;font-size:11px;font-weight:800;line-height:1.45}
@keyframes storyIn{from{opacity:0;transform:translateY(8px) scale(.97)}to{opacity:1;transform:none}}
@keyframes afBreathe{0%,100%{transform:scale(1);box-shadow:0 6px 0 #d4507c,0 0 0 0 rgba(255,140,180,.55)}50%{transform:scale(1.06);box-shadow:0 6px 0 #d4507c,0 0 0 14px rgba(255,140,180,0)}}
.upd-bar{background:#fff8fb;border:2px solid #ffd3e2;border-radius:16px;padding:6px 9px;margin:0 0 6px;text-align:left;box-shadow:0 2px 0 #f3d5e0}
.upd-bar.has-new{background:linear-gradient(180deg,#fff3f8,#ffe4ef);border-color:#ff7aa6;box-shadow:0 3px 0 #e46a92}
.upd-top{display:flex;align-items:center;justify-content:space-between;gap:5px;flex-wrap:wrap}
.upd-left{display:flex;align-items:center;gap:4px;flex-wrap:wrap;min-width:0}
.upd-badge{display:inline-flex;align-items:center;gap:2px;font-size:10px;font-weight:900;padding:2px 6px;border-radius:9px;background:#e8f8f0;color:#1f7a4d;border:1.5px solid #9fe0be;white-space:nowrap}
.upd-bar.has-new .upd-badge{background:#ff4d6d;color:#fff;border-color:#fff}
.upd-hist-btn{border:none;background:none;padding:5px 7px;margin:-3px 0;border-radius:9px;font:800 10.5px var(--rf);color:#c0507a;cursor:pointer;white-space:nowrap;touch-action:pan-y;-webkit-tap-highlight-color:transparent;user-select:none}
.upd-btn{position:relative;border:2px solid #fff;border-radius:12px;padding:4px 8px;background:#fff1d6;color:var(--ink);font:900 10.5px var(--rf);box-shadow:0 2px 0 #e2c48c;cursor:pointer;white-space:nowrap;flex:0 0 auto;margin-left:auto}
.upd-btn:active{transform:translateY(2px);box-shadow:none}
.upd-btn:disabled{opacity:.6}
.upd-bar.has-new .upd-btn{background:linear-gradient(180deg,#ff8cb4,#ff5a8a);color:#fff;box-shadow:0 3px 0 #d43f6b}
.upd-notes{margin-top:6px;padding-top:6px;border-top:1.5px dashed #f5b8cd;font-size:11px;line-height:1.5;color:var(--ink)}
.upd-hl{font-weight:900;color:#c03060;margin-bottom:3px;font-size:11.5px}
.upd-ul{margin:0;padding-left:16px}
.upd-ul li{margin:1px 0;font-weight:700}
.upd-sub{font-size:10px;color:#8a6a7a;margin-top:4px;font-weight:700}
.upd-hitem{background:#fff;border:1.5px solid #ffe0ea;border-radius:11px;padding:6px 8px;margin-top:5px}
.upd-hitem b{font-size:11px;color:#c0507a;display:block;margin-bottom:2px}
.upd-ok{border:none;border-radius:9px;padding:2px 8px;background:#ffd8e6;color:#a02854;font:900 10px var(--rf);cursor:pointer;margin-left:6px}
.fb-cats{display:grid;grid-template-columns:repeat(2,1fr);gap:6px;margin:4px 0 8px}
.fb-cat-hint{font-size:10.5px;font-weight:800;color:#8a5a6e;text-align:left;margin:6px 0 0}
.fb-cat{border:2px solid #ffd3e2;border-radius:12px;padding:7px 6px;background:#fff;color:var(--ink);font:800 11.5px var(--rf);cursor:pointer;box-shadow:0 2px 0 #f2c8d8}
.fb-cat.on{background:linear-gradient(#ff9fbf,#ff6f9e);color:#fff;border-color:#fff;box-shadow:0 2px 0 #d64575}
.fb-ta,.fb-in{width:100%;box-sizing:border-box;border:2px solid #f0c6d6;border-radius:14px;padding:9px 11px;font:700 13px/1.5 var(--rf);color:var(--ink);background:#fff;user-select:text;-webkit-user-select:text;touch-action:auto}
.fb-ta{min-height:78px;resize:vertical}
.fb-in{margin-top:6px}
.fb-cnt{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:10.5px;color:#9a7a8a;font-weight:700;margin:4px 2px 4px}
.fb-qsend{border:none;border-radius:999px;padding:5px 12px;background:linear-gradient(#ff8cb4,#ff5a8a);color:#fff;font:900 11.5px var(--rf);box-shadow:0 2px 0 #d43f6b;cursor:pointer}
.fb-qsend:active{transform:translateY(1px);box-shadow:none}
.fb-qsend:disabled{opacity:.6}
.fb-hist{margin-top:10px;padding-top:8px;border-top:2px dotted #ffd3e2;text-align:left}
.fb-hitem{background:#fff;border:1.5px solid #ffe0ea;border-radius:11px;padding:6px 8px;margin-top:5px;font-size:11px;line-height:1.45}
.fb-hitem b{color:#c0507a;font-size:10.5px;display:block;margin-bottom:2px}
#ov-feedback .card{display:flex;flex-direction:column;overflow:hidden;padding:14px 12px 12px}
@media (max-width:600px){#ov-feedback{padding:0!important;background:#fffdf8}#ov-feedback .card{width:100%;max-width:100%;height:100%;max-height:100%;border:none;border-radius:0;box-shadow:none;padding:calc(env(safe-area-inset-top,0px) + 12px) 14px max(4px,calc(env(safe-area-inset-bottom,0px) - 12px))}}
.fb-body{flex:1 1 auto;min-height:0;overflow-y:auto;overflow-x:hidden;overscroll-behavior-x:none;touch-action:pan-y;padding:0 2px}
.fb-foot{flex:0 0 auto;margin-top:6px;padding-top:6px;border-top:2px dashed #ffd3e2}
.fb-scroll-hint{font-size:10px;font-weight:800;color:#b8406e;margin-bottom:5px;opacity:.85}
.fb-foot .cfrow{margin-top:0}
.fb-foot #bFbSend{flex:2}
.fb-foot #bFbClose{flex:1}
.fb-note-det{margin:7px 0 4px;text-align:left}
.fb-note-det summary{font-size:11px;font-weight:800;color:#8a5a6e;cursor:pointer;padding:5px 8px;background:#fff8fb;border:1.5px solid #ffd8e6;border-radius:10px;list-style:none}
.fb-note-det[open] summary{border-radius:10px 10px 0 0;border-bottom:none}
.fb-note-det[open] .fb-note{margin-top:0;border-radius:0 0 10px 10px}
.fb-imgrow{display:flex;align-items:center;gap:6px;margin-top:7px}
.fb-imgbtn{flex:1;border:2px dashed #f0a8c4;border-radius:12px;padding:8px 7px;background:#fff8fb;color:#b8406e;font:800 11.5px var(--rf);cursor:pointer;text-align:center;line-height:1.3}
.fb-imgbtn.snap{border-color:#74c79a;background:#f2fff8;color:#1b7346}
.fb-imgbtn:active{background:#ffeaf3}
.fb-imgbtn.snap:active{background:#dff9eb}
.fb-bugbox{display:none;margin:6px 0 8px;padding:8px 9px;background:#fff7fa;border:1.5px solid #ffd1e1;border-radius:14px;text-align:left}
.fb-bugbox.on{display:block}
.fb-blbl{font-size:11px;font-weight:900;color:#b83862;margin:0 0 5px}
.fb-blbl+.fb-chips{margin-bottom:8px}
.fb-chips{display:grid;grid-template-columns:repeat(2,1fr);gap:5px}
.fb-chip{border:1.5px solid #f0bfd2;border-radius:10px;padding:6px 5px;background:#fff;color:var(--ink);font:800 10.5px var(--rf);cursor:pointer;text-align:center}
.fb-chip.on{background:linear-gradient(#ff8fb3,#ff5e92);color:#fff;border-color:#ff5e92}
.fb-auto-hint{margin-top:7px;padding:5px 8px;border-radius:9px;background:#eef9ff;border:1px solid #bde3fa;color:#20638a;font-size:10px;font-weight:800;line-height:1.45}
.fb-prev{display:none;align-items:center;gap:8px;margin-top:7px;padding:6px 8px;background:#fff;border:2px solid #ffd3e2;border-radius:12px;text-align:left}
.fb-prev.on{display:flex}
.fb-prev img{width:52px;height:52px;object-fit:cover;border-radius:8px;border:1.5px solid #ffd3e2;flex:0 0 auto}
.fb-prev .meta{flex:1;min-width:0;font-size:11px;font-weight:800;color:var(--ink)}
.fb-del{border:none;border-radius:9px;padding:5px 9px;background:#ffe4ee;color:#c03060;font:900 11px var(--rf);cursor:pointer;flex:0 0 auto}
.fb-note{margin:8px 0 4px;padding:7px 9px;background:#fff8fb;border:1.5px solid #ffd8e6;border-radius:12px;text-align:left;font-size:10.5px;line-height:1.55;color:#7a5a6a;font-weight:700}
.fb-note div+div{margin-top:2px}
.fb-camp{margin:4px 0 8px;padding:8px 10px;background:linear-gradient(135deg,#fff9dc,#ffeaf3);border:2px solid #ffc95e;border-radius:14px;text-align:left;font-size:11px;line-height:1.5;color:#6e4214;box-shadow:0 2px 0 #f2cc7e}
.fb-camp.done{background:#fff8fb;border-color:#ffd8e6;color:#7a5a6a;box-shadow:none}
.fb-camp-hd{display:flex;align-items:center;gap:5px;font-size:12px;font-weight:900;color:#b83862;margin-bottom:3px;flex-wrap:wrap}
.fb-camp-pill{background:linear-gradient(#ff6f9e,#ff4d7e);color:#fff;font-size:10px;font-weight:900;padding:1px 7px;border-radius:999px;white-space:nowrap}
.fb-camp-r{font-weight:900;color:#8a4a00;font-size:11.5px}
.fb-camp-sub{font-size:10.5px;color:#8a5a42;font-weight:700;margin-top:2px}
.fb-thanks{display:none;margin:6px 0 2px;padding:9px 10px;background:linear-gradient(135deg,#ecfff4,#fffbe6);border:2px solid #59c988;border-radius:14px;text-align:center;font-size:12px;font-weight:900;line-height:1.5;color:#1b6d42}
.fb-thanks.on{display:block}
.fb-gift-tag{display:inline-block;margin-left:5px;padding:1px 7px;border-radius:999px;background:linear-gradient(#ffe36e,#ffb830);color:#6e3a00;font-size:10.5px;font-weight:900;vertical-align:1px;box-shadow:0 1px 0 #d98d12}
.hud-fb{flex:0 0 auto;border:1.5px solid #fff7e2;border-radius:999px;padding:2px 7px;min-height:19px;background:linear-gradient(180deg,#fff9ec,#ffe3bc);color:#8a4518;font:900 9.5px/1.15 var(--rf);box-shadow:0 2px 0 #c58c48;cursor:pointer;white-space:nowrap;display:inline-flex;align-items:center;gap:3px}
.hud-fb:active{transform:translateY(1px);box-shadow:none}
.hud-fb b{display:inline-flex;align-items:center;justify-content:center;width:12px;height:12px;border-radius:50%;background:#e46248;color:#fff;font-size:9px;line-height:1}
.quick-fb{position:fixed;top:max(1px,calc(env(safe-area-inset-top,0px) - 34px));right:2px;z-index:25;border:2px solid #fff;border-radius:999px;padding:3px 8px 3px 5px;background:linear-gradient(#fff7fa,#ffdbe9);color:#b83060;font:900 10.5px/1 var(--rf);box-shadow:0 2px 0 rgba(90,61,92,.22),0 3px 8px rgba(90,61,92,.14);cursor:pointer;display:none;align-items:center;gap:4px;white-space:nowrap}
.quick-fb.on{display:inline-flex}
.quick-fb:active,.quick-back:active{transform:translateY(1px);box-shadow:0 1px 0 rgba(90,61,92,.22)}
.quick-fb b{display:inline-flex;align-items:center;justify-content:center;width:15px;height:15px;border-radius:50%;background:#ff5c93;color:#fff;font-size:10px;line-height:1}
.quick-fb .qdot{width:7px;height:7px;border-radius:50%;background:#ffb800;border:1.5px solid #fff;display:none;margin-left:-1px}
.quick-fb.gift .qdot,.hud-fb.gift .qdot{display:inline-block}
.hud-fb .qdot{width:6px;height:6px;border-radius:50%;background:#ffb800;border:1px solid #fff;display:none}
.quick-back{position:fixed;top:max(1px,calc(env(safe-area-inset-top,0px) - 34px));left:2px;z-index:25;border:2px solid #fff;border-radius:999px;padding:4px 9px 4px 7px;background:linear-gradient(#fffdf8,#fff1d6);color:var(--ink);font:900 10.5px/1 var(--rf);box-shadow:0 2px 0 rgba(90,61,92,.22),0 3px 8px rgba(90,61,92,.14);cursor:pointer;display:none;align-items:center;gap:3px;white-space:nowrap}
.quick-back.on{display:inline-flex}
@media (max-width:600px){
 #bQClose,#bMisClose,#bBingoClose,#bHelpClose,#bAlbumClose,#bViewBack,#bDevClose,#bMkClose,#bGalClose,#bgmCloseBtn,#bBgmGalClose,#bStBgmBack,#bBgmBuiltinBack,#bJukeboxClose,#bCtClose,#bA2hsClose,#bTrClose,#bInboxClose,#bShopClose,#bRankClose,#ov-settings .set-foot,#ov-clear .clear-foot,#ov-skins .sk-foot{position:sticky;bottom:0;z-index:6;box-shadow:0 4px 0 #e1c48e,0 0 0 4px #fffdf8}
 #ov-settings .set-foot,#ov-clear .clear-foot,#ov-skins .sk-foot{background:#fffdf8;box-shadow:0 -6px 12px #fffdf8;padding-top:6px;margin-top:10px}
 #ov-settings .set-foot .big,#ov-clear .clear-foot .big{margin-top:0}
 #ov-skins .sk-foot .gacha-row{margin-top:0}
 #ov-skins .sk-foot #bSkClose{margin-top:8px}
}
.fb-ctx{margin:2px 0 6px;padding:6px 9px;background:#eef9ff;border:1.5px solid #bde3fa;border-radius:11px;text-align:left;font-size:10.5px;font-weight:800;line-height:1.45;color:#1b5b82}
.mk-fb-cta{width:100%;margin-top:8px;padding:9px 10px;border:2px solid #ffc95e;border-radius:15px;background:linear-gradient(135deg,#fff9dc,#ffeaf3);color:#8a3a58;font:900 12.5px/1.3 var(--rf);cursor:pointer;box-shadow:0 3px 0 #eab962;text-align:center}
.mk-fb-cta:active{transform:translateY(2px);box-shadow:0 1px 0 #eab962}
.tinfo span,.tinfo-btn{background:#fff;border-radius:12px;padding:3px 10px;font-weight:900;font-size:13px;box-shadow:0 2px 0 #f0d3df;white-space:nowrap}
.tinfo-btn{border:none;font-family:var(--rf);color:var(--ink);cursor:pointer}
.tinfo-btn:active{transform:translateY(2px);box-shadow:none}
.hub{background:#fff;border:2px solid #ffd3e2;border-radius:18px;padding:10px;margin:8px 0 4px;text-align:left;box-shadow:0 3px 0 #f3d5e0;overflow:hidden}
.hub-qbtn{width:100%;display:block;background:none;border:none;padding:0;text-align:left;font-family:var(--rf);color:var(--ink);cursor:pointer;border-radius:12px}
.hub-qbtn:active{opacity:.75;transform:scale(.99)}
.hub-q{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:4px 6px;font-size:12px;font-weight:900}
.hub-q b{color:var(--pinkd);min-width:0}
.hub-q .hq-food{background:#fff4c9;border:1.5px solid #ffe08a;border-radius:10px;padding:1px 7px;font-size:11px;color:#8a5a00;white-space:nowrap}
.hub-q .hq-food.ready{background:#ffe0ec;border-color:#ff8fb3;color:#c03060;animation:bump .7s ease infinite alternate}
.hub .abar{margin:5px 0 3px;height:9px}
.hub-sub{font-size:11px;font-weight:700;opacity:.78;margin-bottom:7px}
.hub-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:5px}
.hub-chip{background:#fff8fb;border:1.5px solid #ffe4ee;border-radius:11px;padding:5px 8px;font:800 11px var(--rf);color:var(--ink);display:flex;align-items:center;justify-content:space-between;gap:4px;min-width:0;cursor:pointer;text-align:left}
.hub-chip:active{transform:translateY(1px);background:#ffeef6}
.hub-chip span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.hub-chip b{color:var(--pinkd);white-space:nowrap;font-size:11px}
.hub-toggle{width:100%;margin-top:7px;padding:6px 10px;border:none;border-radius:12px;background:#fff1d6;color:var(--ink);font:900 12px var(--rf);cursor:pointer;display:flex;align-items:center;justify-content:center;gap:6px;box-shadow:0 2px 0 #e8cfa0}
.hub-toggle:active{transform:translateY(2px);box-shadow:none}
.hub-arr{font-style:normal;font-size:10px;transition:transform .2s}
.hub.open .hub-arr{transform:rotate(180deg)}
.hub-detail{display:none;margin-top:8px;padding-top:8px;border-top:2px dotted #ffd3e2}
.hub.open .hub-detail{display:block}
.hub-sec{background:#fffaf3;border:1.5px solid #f5dfc0;border-radius:13px;padding:8px 10px;margin-bottom:7px}
.hub-sec:last-child{margin-bottom:0}
.hub-sec-h{display:flex;justify-content:space-between;align-items:center;font-size:12px;font-weight:900;color:#c0507a;margin-bottom:4px}
.hub-go{border:none;border-radius:9px;padding:3px 9px;background:#ff8fb3;color:#fff;font:900 11px var(--rf);cursor:pointer;box-shadow:0 2px 0 var(--pinkd)}
.hub-go:active{transform:translateY(1px);box-shadow:none}
.hub-line{font-size:11px;font-weight:700;line-height:1.55;color:var(--ink)}
.hub-mis{display:flex;justify-content:space-between;align-items:center;gap:6px;font-size:11px;font-weight:800;padding:2px 0}
.hub-mis.done{color:#2f8f5b}
.mrow{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;margin-top:12px}
.mrow button{position:relative;min-width:0;border:3px solid #fff;border-radius:16px;padding:7px 2px;background:linear-gradient(#eef8ff,#cbe7ff);box-shadow:0 4px 0 #8fbde6;font:900 11px var(--rf);color:var(--ink);cursor:pointer}
.mrow button:active{transform:translateY(3px);box-shadow:none}
.mrow button i{display:block;font-style:normal;font-size:22px}
.dot{position:absolute;top:-5px;right:-5px;width:14px;height:14px;border-radius:50%;background:#ff4d6d;border:2px solid #fff;display:none}
.dot.on{display:block;animation:bump .7s ease infinite alternate}
.bg-sum{font-size:11px;font-weight:800;margin:2px 0 6px;color:var(--ink)}
.bg-tabs{display:grid;grid-template-columns:repeat(10,1fr);gap:4px;padding:4px 0 6px}
.bg-tab{position:relative;min-width:0;height:28px;border:2px solid #fff;border-radius:9px;background:#ffeef4;color:var(--ink);font:900 11px var(--rf);cursor:pointer;box-shadow:0 2px 0 #e6bfd0;padding:0}
.bg-tab.on{background:linear-gradient(#ff9fbf,#ff6f9e);color:#fff;box-shadow:0 2px 0 #d64575}
.bg-tab.done{background:linear-gradient(#fff6cc,#ffe074);border-color:#fff}
.bg-tab.on.done{background:linear-gradient(#ffb74d,#ff8f00);color:#fff}
.bg-tab i{position:absolute;top:-4px;right:-4px;width:10px;height:10px;border-radius:50%;background:#ff4d6d;border:1.5px solid #fff}
.bg-head{background:#fff6fa;border:2px solid #ffe0ea;border-radius:14px;padding:6px 10px;margin:4px 0 6px;text-align:left}
.bg-head-t{display:flex;justify-content:space-between;align-items:center;gap:6px;font-size:13px;font-weight:900;color:var(--pinkd)}
.bg-head-d{font-size:10px;font-weight:700;opacity:.8;margin-top:1px}
.bg-head-r{font-size:10px;font-weight:800;color:#b87600;margin-top:2px}
.bg-grid{display:grid;grid-template-columns:repeat(5,1fr);gap:4px;margin:4px 0}
.bg-c{position:relative;border:2px solid #ffd8e6;border-radius:10px;background:#fff;padding:4px 2px;min-height:50px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;font:800 9px/1.15 var(--rf);color:var(--ink);cursor:pointer;box-shadow:0 2px 0 #f2c8d8;overflow:hidden}
.bg-c b{font-size:9px;color:var(--pinkd);display:block;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.bg-c span{font-size:8.5px;opacity:.75}
.bg-c.done{background:linear-gradient(#fff7fb,#ffe2ee);border-color:#ff9fbf}
.bg-c.bingo{background:linear-gradient(#fff9db,#ffe58f);border-color:#ffb703;box-shadow:0 2px 0 #e09900}
.bg-c.free{background:linear-gradient(#eafff3,#c7f5dc);border-color:#7ad8a8}
.bg-c.bingo.free{background:linear-gradient(#fff9db,#ffe58f);border-color:#ffb703}
.bg-c.sel{outline:2.5px solid #ff4d6d;outline-offset:-1px}
.bg-c em{position:absolute;top:1px;right:2px;font-style:normal;font-size:9px}
.bg-det{background:#fff;border:2px solid #cfe6ff;border-radius:12px;padding:6px 10px;margin:6px 0;text-align:left;font-size:11px;font-weight:800;min-height:38px}
.bg-det .abar{margin:4px 0 0;height:7px}
#bBingoClaim{margin-top:4px;height:auto;min-height:48px;padding:8px 10px;font-size:15px;line-height:1.25;animation:bump .75s ease infinite alternate}
#ov-clear .card{padding:12px 14px}
#ov-clear .ctitle{font-size:clamp(22px,6.6vw,28px);margin:0;white-space:nowrap}
#ov-clear .ctitle.af-fullcombo{font-size:clamp(16px,4.6vw,22px);white-space:nowrap;line-height:1.15;text-align:left}
#ov-clear .fine{font-size:11px;margin:0}
#ov-clear p{margin:2px 0}
#clearName{font-size:14px!important}
.csay{font-size:12px!important;font-weight:800;color:#a0507a}
#clearStars span{font-size:32px;margin:0 2px;-webkit-text-stroke:1.5px #fff;text-shadow:0 2px 0 #d08a00}
#clearStars span.off{color:#e2d6dc;text-shadow:0 2px 0 #c9b8c0}
.ctime{font-size:11px!important;font-weight:800}
.res{background:#fff;border-radius:14px;padding:4px 10px;margin:4px 0;border:2px solid #ffe3a0;text-align:left}
.res div{display:flex;justify-content:space-between;gap:8px;font-size:11px;font-weight:800;padding:2px 0;border-bottom:1px dashed #f3e2b8;animation:rin .3s both}
.res div:last-child{border:none}
.res div b{color:#d08a00;white-space:nowrap}
@keyframes rin{from{opacity:0;transform:translateX(-12px)}to{opacity:1;transform:none}}
.restot{border-top:2px solid #ffe3a0;margin-top:2px;padding-top:2px;font-size:22px;font-weight:900;color:#d08a00;line-height:1.2}
.restot small{display:block;font-size:11px;color:var(--ink)}
.resqueen{background:linear-gradient(180deg,#fff9fb,#fff2f7);border:2px solid #ffc2d8;border-radius:14px;padding:7px 10px;margin:5px 0;text-align:left;cursor:pointer;transition:transform .08s}
.resqueen:active{transform:scale(.98)}
.resqueen-top{display:flex;align-items:center;justify-content:space-between;gap:6px;font-size:12px;font-weight:900;color:#c03060}
.resqueen-up{display:inline-block;padding:1px 7px;border-radius:999px;background:linear-gradient(180deg,#ffd23f,#ff9a3c);color:#fff;font-size:10px;font-weight:900;text-shadow:0 1px 0 rgba(0,0,0,.2);animation:bump .7s ease infinite alternate}
.resqueen-bar{height:8px;border-radius:5px;background:#ffe0ec;overflow:hidden;margin:4px 0 3px}
.resqueen-bar i{display:block;height:100%;width:0;border-radius:5px;background:linear-gradient(90deg,#ff8fb3,#ffb300);transition:width .55s cubic-bezier(.22,1,.36,1)}
.resqueen-sub{display:flex;justify-content:space-between;gap:6px;font-size:10.5px;font-weight:800;color:var(--ink)}
.resqueen-gain{margin-top:4px;padding:3px 7px;border-radius:9px;background:#fff4d4;border:1.5px solid #ffd23f;font-size:10.5px;font-weight:900;color:#8a5200}
.resqueen-say{margin-top:4px;font-size:10.5px;font-weight:800;color:#a0507a}
#ov-clear .chip,#ov-clear .teaser{margin:4px 0;padding:5px 10px}
#ov-clear .chip{cursor:pointer;transition:transform .08s}
#ov-clear .chip:active{transform:scale(.98)}
#ov-clear .cfrow{margin-top:6px}
#ov-clear .big{padding:9px 10px;font-size:14px;margin-top:6px}
.restalk{display:none;background:#fff7fb;border:2px solid #ffd3e2;border-radius:14px;padding:6px 10px;margin:5px 0;text-align:left;font-size:11px;font-weight:800;color:var(--ink)}
.restalk.on{display:block}
.restalk-h{display:flex;justify-content:space-between;align-items:center;gap:6px;color:#c0507a;font-weight:900;margin-bottom:4px}
.restalk-sub{display:flex;justify-content:space-between;align-items:center;gap:6px;font-size:10.5px;font-weight:900;color:#9a5072;margin:5px 0 3px;padding-top:4px;border-top:1.5px dashed #ffd3e2}
.restalk-list{display:flex;flex-wrap:wrap;gap:4px;margin-bottom:5px}
.resvote{display:none;background:#fff7fb;border:2px solid #ffd3e2;border-radius:14px;padding:6px 10px;margin:5px 0;text-align:center;font-size:11px;font-weight:800;color:var(--ink)}
.resvote.on{display:block}
.resvote-btns{display:flex;justify-content:center;gap:6px;margin-top:4px}
.resvote-btn{border:2px solid #fff;border-radius:11px;padding:4px 10px;background:#fff;box-shadow:0 2px 0 #e6bfd0;font:900 11px var(--rf);color:var(--ink);cursor:pointer}
.resvote-btn.like.on{background:#ff6f9f;color:#fff;box-shadow:0 2px 0 #d4507c}
.resvote-btn.up.on{background:#4ec98f;color:#fff;box-shadow:0 2px 0 #2e9e69}
.resvote-btn.dn.on{background:#b8a0ad;color:#fff;box-shadow:0 2px 0 #8d7582}
.restalk-chip{display:inline-flex;align-items:center;gap:4px;background:#fff;border:1.5px solid #ffd3e2;border-radius:10px;padding:2px 6px 2px 7px;font-size:10px;font-weight:800;color:var(--ink)}
.restalk-like{border:none;background:#ffeef4;color:#d65b88;border-radius:8px;padding:1px 5px;font:900 10px var(--rf);cursor:pointer;line-height:1.2}
.restalk-like.on{background:#ff6f9e;color:#fff}
.restalk-bg-top{padding:0 0 4px;margin-bottom:5px;border-top:none;border-bottom:1.5px dashed #ffd3e2}
.restalk-bg{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:5px;padding-top:4px;border-top:1.5px dashed #ffd3e2;font-size:11px}
.restalk-bg b{color:#d08a00}
.restalk-bg .hit{color:#e46a92;font-weight:900}
.restalk-btn{border:none;border-radius:9px;padding:3px 9px;background:linear-gradient(#ff9fc0,#ff6f9f);color:#fff;font:900 10px var(--rf);cursor:pointer;box-shadow:0 2px 0 #d4507c}
.al small.bs{color:#ffa000;font-size:11px;font-weight:900}
.qsay{background:#fff;border-radius:14px;padding:8px 12px;border:2px solid #ffd3e2;font-weight:800;font-size:13px!important}
#qCv{display:block;width:100%;max-width:300px;aspect-ratio:300/170;margin:0 auto;border-radius:18px;border:3px solid #fff;box-shadow:0 4px 0 #d9b07a;cursor:pointer}
.qlv{display:grid;grid-template-columns:auto 1fr;gap:2px 10px;align-items:center;text-align:left;margin:8px 0}
.qlv b{font-size:22px;color:var(--pinkd);grid-row:span 2}
.qlv span{font-weight:900;font-size:13px}
.qlv .abar{margin:0}
.qlv small{grid-column:2;font-size:11px;opacity:.7}
.rooms{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}
.room{background:#fff;border-radius:12px;padding:6px 2px;font-size:10px;font-weight:800;box-shadow:0 2px 0 #ecd3a8}
.room i{display:block;font-style:normal;font-size:22px}
.room.lock{opacity:.45}
.perks{text-align:left;font-size:12px}
.pk{padding:4px 8px;border-radius:10px;margin:3px 0;background:#f3eef1;opacity:.6}
.pk.on{background:#e6f8ec;opacity:1}
.pk b{display:inline-block;min-width:54px;color:var(--pinkd)}
.mis{background:#fff;border-radius:14px;padding:8px 10px;margin:6px 0;text-align:left;border:2px solid #ffe0ea}
.mis.done{background:#eafaf0;border-color:#a8e6c0}
.mis p{margin:0!important;font-weight:800;display:flex;justify-content:space-between;gap:6px}
.mis .abar{margin:4px 0 0}
.mis small{font-size:10px;opacity:.7}
.skgrid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;max-height:36vh;overflow-y:auto;overflow-x:hidden;overscroll-behavior-x:none;touch-action:pan-y;padding:4px}
.sk{position:relative;border:3px solid #fff;border-radius:14px;background:#fff1d6;padding:6px 2px 5px;font:800 11px var(--rf);color:var(--ink);cursor:pointer;box-shadow:0 3px 0 #ecd3a8}
.sk i{display:block;font-style:normal;font-size:25px;line-height:1.1}
.sk small{display:block;font-size:9px;opacity:.75;font-weight:700;line-height:1.2}
.sk.on{background:#ffe0ec;border-color:var(--pink)}
.sk.lock{opacity:.5;cursor:default}
.sk-lv{position:absolute;top:3px;right:4px;background:#fff;border-radius:8px;padding:1px 5px;font-size:9px;font-weight:900;color:#c0507a;box-shadow:0 1px 0 rgba(90,61,92,.15)}
.sk-lv.max{background:linear-gradient(90deg,#ffd23f,#ff9a3c);color:#5a2d00}
.sk-bar{height:5px;border-radius:4px;background:rgba(255,255,255,.8);margin:4px 6px 1px;overflow:hidden}
.sk-bar i{display:block;height:100%;background:linear-gradient(90deg,#ff8fb3,#ffb347);border-radius:4px}
.sk-detail{background:#fff;border:2px solid #ffd3e2;border-radius:14px;padding:8px 10px;margin:4px 0 6px;text-align:left;font-size:11px;line-height:1.45}
.sk-detail b{color:var(--pinkd);font-size:12px}
.sk-detail .sk-tag{display:inline-block;background:#fff1d6;color:#9a5b13;border-radius:8px;padding:1px 6px;font-size:10px;font-weight:900;margin-left:4px}
#skCv{display:block;width:104px;height:104px;margin:0 auto}
.sk-wallet{display:flex;justify-content:center;gap:8px;margin:4px 0 6px;flex-wrap:wrap}
.sk-pill{display:inline-flex;align-items:center;gap:4px;background:#fff;border:2px solid #ffd3e2;border-radius:999px;padding:3px 11px;font-size:12px;font-weight:900;color:var(--ink);box-shadow:0 2px 0 #f0d7e3}
.sk-pill.coin{background:#fffbe6;border-color:#ffe082;color:#7a4b00;box-shadow:0 2px 0 #eed68a}
.sk-pill b{color:var(--pinkd);font-size:13px}
.sk-pill.coin b{color:#b45309}
#bSkill{position:relative;flex:1.15;max-width:120px;height:58px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;padding:4px 4px 2px;border:2.5px solid #fff;border-radius:20px;background:#fffdf8;color:var(--ink);font:900 10.5px var(--rf);box-shadow:0 4px 0 #e6cbd8;cursor:pointer;overflow:hidden;transition:transform .15s,box-shadow .15s}
#bSkill:active{transform:translateY(3px);box-shadow:none!important}
#bSkill .sk-fill{position:absolute;left:0;bottom:0;top:0;width:0%;background:linear-gradient(90deg,rgba(255,143,179,.28),rgba(255,207,74,.38));transition:width .2s;pointer-events:none}
#bSkill .sk-ico{position:relative;font-size:20px;line-height:1}
#bSkill .sk-txt{position:relative;display:flex;flex-direction:column;align-items:center;line-height:1.05}
#bSkill .sk-txt b{font-size:9.5px;white-space:nowrap}
#bSkill .sk-txt small{font-size:9px;opacity:.8;font-weight:800;white-space:nowrap}
#bSkill.ready{background:linear-gradient(135deg,#fff0f6,#fff8d6);border-color:#ff8fb3;box-shadow:0 4px 0 #e46a92,0 0 0 2px rgba(255,143,179,.35);animation:skPulse 1s ease-in-out infinite alternate}
@keyframes skPulse{from{transform:scale(1)}to{transform:scale(1.04)}}
.gacha-row{display:flex;gap:8px;margin-top:10px}
.gacha-row .big{margin-top:0;flex:1;font-size:14px;padding:0 6px;line-height:1.15;height:54px}
.gacha-row .big small{display:block;font-size:11px;font-weight:800;opacity:.92;margin-top:2px}
.gacha-row .big.gold{background:linear-gradient(180deg,#ffe066,#ff9f43);color:#5a2d00;box-shadow:0 4px 0 #d97706}
#ov-gacha .card{position:relative;overflow:hidden;border-color:#ffcf4a;background:linear-gradient(180deg,#fffdf8 0%,#fff4fb 100%)}
.gacha-stage{position:relative;margin:8px 0 10px;max-height:52vh;overflow-y:auto;overflow-x:hidden;overscroll-behavior-x:none;padding:6px 2px;touch-action:pan-y}
.gacha-hero{position:relative;padding:16px 12px;border-radius:20px;background:radial-gradient(circle at 50% 35%,#fff9d6,#ffe3ef 72%);border:3px solid #ffcf4a;box-shadow:0 6px 20px rgba(255,159,67,.28);animation:gachaPop .45s cubic-bezier(.25,1.5,.5,1) both}
.gacha-hero.up,.gacha-hero.new{border-color:#ff6b9d;box-shadow:0 0 0 4px rgba(255,207,74,.35),0 8px 24px rgba(228,106,146,.38)}
.gacha-hero .gh-ico{font-size:56px;line-height:1.1;display:block;animation:gachaBounce 1.1s ease-in-out infinite alternate}
.gacha-hero .gh-name{font-size:19px;font-weight:900;color:var(--pinkd);margin-top:4px}
.gacha-hero .gh-sk{font-size:13px;font-weight:800;color:var(--ink);margin-top:4px}
.gacha-hero .gh-desc{font-size:11.5px;opacity:.85;margin-top:4px;line-height:1.45}
.gacha-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:8px}
.gacha-item{position:relative;display:flex;align-items:center;gap:7px;padding:8px 8px;border-radius:14px;background:#fff;border:2.5px solid #f3d5e2;box-shadow:0 3px 0 #ecd3a8;text-align:left;opacity:0;animation:gachaPop .36s cubic-bezier(.25,1.5,.5,1) forwards;animation-delay:calc(var(--i,0) * 70ms)}
.gacha-item.new{background:linear-gradient(135deg,#fff9d6,#fff0f6);border-color:#ffcf4a;box-shadow:0 3px 0 #e0ab2a,0 0 12px rgba(255,207,74,.45)}
.gacha-item.up{background:linear-gradient(135deg,#ffeaf3,#fff7d6);border-color:#ff7aa6;box-shadow:0 3px 0 #e46a92,0 0 12px rgba(255,122,166,.4)}
.gacha-item .gi-e{font-size:28px;line-height:1;flex:0 0 auto}
.gacha-item .gi-b{min-width:0;flex:1}
.gacha-item .gi-n{font-size:11.5px;font-weight:900;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.gacha-item .gi-s{font-size:10px;font-weight:800;color:#9a5b13;margin-top:1px}
.gacha-badge{display:inline-block;padding:1px 6px;border-radius:8px;font-size:9.5px;font-weight:900;color:#fff;background:#a66be0;margin-right:4px}
.gacha-badge.new{background:linear-gradient(90deg,#ff9a3c,#ffcf4a);color:#5a2d00}
.gacha-badge.up{background:linear-gradient(90deg,#ff5a9a,#ff8fb3)}
.gacha-badge.ref{background:#5fcf9f;color:#0e4a2f}
.gacha-sum{background:#fff;border:2px solid #ffd3e2;border-radius:12px;padding:7px 10px;font-size:12px;font-weight:800;margin:0 0 10px;line-height:1.4}
.gacha-actions{display:flex;flex-direction:column;gap:8px;position:relative;z-index:2}
@keyframes gachaPop{0%{opacity:0;transform:scale(.55) rotate(-6deg)}70%{opacity:1;transform:scale(1.05) rotate(1deg)}100%{opacity:1;transform:none}}
@keyframes gachaBounce{from{transform:translateY(0) scale(1)}to{transform:translateY(-6px) scale(1.08)}}
.dayrow{display:grid;grid-template-columns:repeat(7,1fr);gap:4px;margin:10px 0}
.day{background:#fff;border-radius:10px;padding:6px 0;font-size:10px;font-weight:800;box-shadow:0 2px 0 #ecd3a8}
.day b{display:block;font-size:11px}
.day.got{opacity:.45}
.day.today{background:#fff4c9;outline:3px solid #ffcf3a}
.cfdesc{background:#fff;border-radius:14px;padding:10px 12px;border:2px solid #ffd3e2;font-size:13px;font-weight:800;line-height:1.5;text-align:left;margin:8px 0;white-space:pre-line}
.cfcost{background:#fffbe6;border-radius:12px;padding:8px 12px;border:2px solid #ffe39a;font-size:13px;font-weight:900;color:#8a5a00;margin:8px 0;line-height:1.45;white-space:pre-line}
.cfrow{display:flex;gap:8px;margin-top:12px}
.cfrow .big{flex:1;margin:0}
#ov-confirm .cfrow .big{font-size:14.5px;white-space:nowrap;padding:0 8px}
#ov-help .help{max-height:none;overflow:visible;text-align:center}
.hpic{position:relative;margin:2px auto 6px;max-width:300px;cursor:pointer}
#hCv{display:block;width:100%;aspect-ratio:300/140;border-radius:18px;background:linear-gradient(#e6f6ff,#fff6e6);border:3px solid #fff;box-shadow:0 4px 0 #ecd3a8}
.hnum{position:absolute;top:7px;left:9px;font-size:11px;font-weight:900;background:#fff;border-radius:10px;padding:1px 8px;color:var(--pinkd);box-shadow:0 2px 0 #f0d3df}
#hTitle{margin:8px 0 4px;font-size:17px;color:#c0507a}
#hText{margin:0 4px;font-size:14px;line-height:1.65;font-weight:700;min-height:4.95em;text-align:left}
.hdots{display:flex;justify-content:center;gap:6px;margin:10px 0 8px}
.hdots i{width:9px;height:9px;border-radius:5px;background:#f0d3df;transition:all .2s;cursor:pointer}
.hdots i.on{width:22px;background:var(--pink)}
.hnav{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.hnav button{height:44px;border:3px solid #fff;border-radius:16px;background:#fff1d6;box-shadow:0 4px 0 #e1c48e;font:900 14px var(--rf);color:var(--ink);cursor:pointer}
.hnav button.go{background:linear-gradient(#ffb3cc,#ff7fae);color:#fff;box-shadow:0 4px 0 var(--pinkd)}
.hnav button:disabled{opacity:.4}
.hnav button:active{transform:translateY(3px);box-shadow:none}
#tut{position:fixed;top:0;left:0;right:0;bottom:0;z-index:30;pointer-events:none;display:none}
#tut.on{display:block}
#tut .tblk{position:fixed;pointer-events:auto;display:none}
#tut .tblk.all{left:0;top:0;right:0;bottom:0}
#tut .thole{position:fixed;left:50%;top:45%;width:0;height:0;border-radius:18px;pointer-events:none;box-shadow:0 0 0 110vmax rgba(40,20,70,.56);transition:left .25s,top .25s,width .25s,height .25s,opacity .2s}
#tut.act .thole{box-shadow:0 0 0 110vmax rgba(40,20,70,.4)}
#tut .thole::after{content:'';position:absolute;left:-5px;top:-5px;right:-5px;bottom:-5px;border:3px solid #ffd23f;border-radius:22px;box-shadow:0 0 14px rgba(255,210,63,.85);animation:tring .8s ease-in-out infinite alternate}
#tut .thole.none::after{display:none}
@keyframes tring{to{transform:scale(1.04);opacity:.55}}
#tut .tbub{position:fixed;left:0;top:0;width:min(92vw,370px);display:flex;gap:8px;align-items:flex-start;padding:10px 12px 10px 8px;background:linear-gradient(#fffdf6,#fff3df);border-radius:20px;box-shadow:0 0 0 3px #fff,0 0 0 6px #ffb6cd,0 10px 26px rgba(40,20,70,.4);pointer-events:auto;visibility:hidden;cursor:pointer}
#tut .tbub.show{visibility:visible;animation:tpop .3s cubic-bezier(.3,1.6,.5,1)}
#tut .tbub.shake{animation:tshake .4s}
@keyframes tpop{from{transform:scale(.8);opacity:0}}
@keyframes tshake{20%,60%{transform:translateX(-7px)}40%,80%{transform:translateX(7px)}}
#tut .tbub::before{content:'';position:absolute;left:var(--ax,50%);margin-left:-11px;border:11px solid transparent;display:none}
#tut .tbub.up::before{display:block;top:-28px;border-bottom-color:#ffb6cd}
#tut .tbub.down::before{display:block;bottom:-28px;border-top-color:#ffb6cd}
#tut .tcv{flex:0 0 56px;width:56px;height:56px}
#tut .tbody{flex:1;min-width:0;text-align:left}
#tut .ttxt{margin:0;font-size:13.5px;font-weight:800;line-height:1.52;color:var(--ink)}
#tut .ttxt b{color:#e0487a;font-size:14.5px;font-weight:900}
#tut .tfoot{display:flex;align-items:center;gap:6px;margin-top:6px}
#tut .tcnt{font-size:10.5px;font-weight:900;color:#b85880;background:#ffeef4;border-radius:999px;padding:2px 8px;white-space:nowrap}
#tut .tcnt:empty{display:none}
#tut .tdo{font-size:12px;font-weight:900;color:#e46a92;animation:bump .6s ease infinite alternate}
#tut .tsp{flex:1}
#tut .tskip{background:none;border:none;font:700 11px var(--rf);color:#b08aa0;text-decoration:underline;cursor:pointer;padding:4px}
#tut .tnext{border:3px solid #fff;border-radius:16px;padding:5px 14px;background:linear-gradient(#ff9fc0,#ff6f9f);color:#fff;font:900 13px var(--rf);box-shadow:0 3px 0 #d4507c;cursor:pointer;white-space:nowrap}
#tut .tnext:active{transform:translateY(2px);box-shadow:none}
#tut .thand{position:fixed;font-size:42px;line-height:1;pointer-events:none;display:none;filter:drop-shadow(0 3px 2px rgba(0,0,0,.3));animation:thand .9s ease-in-out infinite}
#tut .thand.hold{animation:thold 1.4s ease-in-out infinite}
@keyframes thand{50%{transform:translateY(10px)}}
@keyframes thold{0%{transform:translateY(12px)}20%,80%{transform:translateY(0) scale(.9)}100%{transform:translateY(12px)}}
#mguide{position:fixed;left:var(--toast-x,50%);top:var(--toast-y,96px);bottom:auto;transform:translate(-50%,calc(-50% - 6px)) scale(.96);opacity:0;pointer-events:none;z-index:26;max-width:min(94vw,380px);display:flex;align-items:center;gap:6px;padding:4px 10px;border-radius:14px;background:linear-gradient(135deg,#fffef8,#fff1dc);border:2px solid #ffd260;box-shadow:0 4px 12px rgba(45,20,65,.2);transition:opacity .22s ease,transform .22s cubic-bezier(.3,1.5,.5,1)}
#mguide.on{opacity:1;transform:translate(-50%,-50%) scale(1);pointer-events:auto;cursor:pointer}
#mguide.suppressed{opacity:0!important;pointer-events:none!important}
#mguide .mg-ico{font-size:20px;line-height:1;flex:0 0 auto}
#mguide .mg-body{text-align:left;min-width:0;flex:1}
#mguide .mg-t{font-size:12.5px;font-weight:900;color:#d63c72;line-height:1.22}
#mguide .mg-s{font-size:11px;font-weight:800;color:var(--ink);line-height:1.3;margin-top:1px}
#mguide .mg-x{flex:0 0 auto;font-size:12px;font-weight:900;color:#b07c8e;padding:2px 4px;line-height:1;opacity:.75}
.ngoal{display:none;margin:6px 0 4px;padding:7px 11px;border-radius:14px;background:linear-gradient(135deg,#fff8e2,#ffecf2);border:2px solid #ffd37a;text-align:left;cursor:pointer;transition:transform .08s}
.ngoal.on{display:block}
.ngoal:active{transform:scale(.98)}
.ngoal-top{display:flex;align-items:center;justify-content:space-between;gap:6px;font-size:11.5px;font-weight:900;color:#8a3a58;line-height:1.35}
.ngoal-top b{color:#d93b70}
.ngoal-bar{height:6px;border-radius:999px;background:rgba(217,59,112,.14);overflow:hidden;margin-top:4px}
.ngoal-bar i{display:block;height:100%;border-radius:999px;background:linear-gradient(90deg,#ffb84d,#ff5f98);transition:width .35s ease}
.daily-chip{display:none;margin:5px 0 2px;padding:4px 10px;border-radius:999px;background:#fff4d9;border:1.5px solid #f7cf78;font-size:11px;font-weight:800;color:#935516;text-align:center}
.daily-chip.on{display:inline-block}
.day-next{margin:8px 0 4px;padding:5px 10px;border-radius:12px;background:#fff5dd;font-size:12px;font-weight:900;color:#a05712}
.coin .coin-plus{display:inline-flex;align-items:center;justify-content:center;width:15px;height:15px;margin-left:1px;border-radius:50%;background:#ff9a3c;color:#fff;font-size:11px;font-weight:900;line-height:1;box-shadow:0 1px 0 #c96a10}
.shop-home-btn{width:100%;margin-top:8px;padding:9px 12px;border:3px solid #fff;border-radius:16px;background:linear-gradient(135deg,#fff8d6,#ffe49e);box-shadow:0 4px 0 #d9a520;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:4px 8px;font:900 13.5px var(--rf);color:#6e3f00;cursor:pointer;text-align:left}
.shop-home-btn:active{transform:translateY(2px);box-shadow:none}
.shop-home-btn small{font-size:11px;font-weight:800;opacity:.82;margin-right:auto;min-width:0}
.shop-dev-tag{font-style:normal;background:#5fcf9f;color:#fff;font-size:10px;font-weight:900;padding:2px 7px;border-radius:999px;white-space:nowrap}
body.dev .shop-dev-tag.dev-only{display:inline-block!important}
.big.gold-soft{background:linear-gradient(180deg,#fff3c4,#ffd978);color:#6e3f00;box-shadow:0 4px 0 #d9a520}
.sk-pill-btn{cursor:pointer;font-family:var(--rf);transition:transform .08s}
.sk-pill-btn:active{transform:translateY(2px);box-shadow:none}
.sk-pill-btn span{display:inline-flex;align-items:center;justify-content:center;width:16px;height:16px;border-radius:50%;background:#ff9a3c;color:#fff;font-size:11px;line-height:1}
.clear-shop-tip{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:6px;padding:6px 10px;border-radius:13px;background:#fff8dc;border:2px solid #ffe082;font-size:11px;font-weight:800;color:#7a4b00;text-align:left}
.clear-shop-tip button{flex:0 0 auto;border:none;border-radius:10px;padding:4px 10px;background:linear-gradient(180deg,#ffe066,#ff9f43);color:#5a2d00;font:900 11px var(--rf);box-shadow:0 2px 0 #d97706;cursor:pointer;white-space:nowrap}
.clear-shop-tip button:active{transform:translateY(1px);box-shadow:none}
.shop-wallet{display:flex;justify-content:center;gap:6px;flex-wrap:wrap;margin:2px 0 8px}
.shop-banner{margin:0 0 8px;padding:7px 10px;border-radius:13px;background:#eef9ff;border:2px solid #bde3fa;font-size:11px;font-weight:800;color:#1b5b82;line-height:1.45;text-align:left}
.shop-banner.dev{background:linear-gradient(135deg,#eafff4,#fff9dc);border-color:#68d39a;color:#16643c}
.shop-banner.live{background:linear-gradient(135deg,#fff8e2,#ffecf2);border-color:#ffcf6e;color:#7a4400}
#shopTitle{font-size:clamp(15.5px,4.3vw,20px);white-space:nowrap}
.shop-mode-tabs{display:grid;grid-template-columns:repeat(2,1fr);gap:6px;margin:0 0 8px}
.shop-mode-btn{display:flex;align-items:center;justify-content:center;text-align:center;border:2.5px solid #fff;border-radius:14px;padding:7px 6px;background:#f5efe6;color:#6b5244;font:900 11.5px/1.25 var(--rf);box-shadow:0 2px 0 #dfd2c0;cursor:pointer;transition:transform .08s}
.shop-mode-btn:active{transform:translateY(1px);box-shadow:none}
.shop-mode-btn.coin.on{background:linear-gradient(135deg,#ffcf4a,#ff9a3c);color:#4a2300;box-shadow:0 3px 0 #d97706}
.shop-mode-btn.cash.on{background:linear-gradient(135deg,#a855f7,#ec4899);color:#fff;box-shadow:0 3px 0 #9333ea}
.sk-pill.jewel{background:linear-gradient(135deg,#faf5ff,#fdf2f8);border-color:#d8b4fe;color:#6b21a8}
.sk-pill.royal{background:linear-gradient(135deg,#fff8dc,#fde68a);border-color:#f59e0b;color:#78350f}
.shop-tabs{display:grid;grid-template-columns:repeat(3,1fr);gap:5px;margin:0 0 7px}
.shop-tab{border:2px solid #fff;border-radius:12px;padding:6px 2px;background:#fff1d6;color:var(--ink);font:900 11px var(--rf);box-shadow:0 2px 0 #e2c48c;cursor:pointer;white-space:nowrap}
.shop-tab.on{background:linear-gradient(#c084fc,#ec4899);color:#fff;box-shadow:0 2px 0 #9d174d}
.shop-qty-bar{display:flex;align-items:center;gap:5px;margin:0 0 8px;padding:5px 8px;border-radius:13px;background:#fff8eb;border:2px solid #f5ddb5}
.shop-qty-bar span{font-size:11px;font-weight:900;color:#8a5600;white-space:nowrap;margin-right:auto}
.shop-qty{min-width:44px;padding:4px 8px;border-radius:10px;border:2px solid #f0d2a8;background:#fff;color:#7a4b00;font:900 11.5px var(--rf);cursor:pointer;box-shadow:0 2px 0 #e6c695}
.shop-qty:active{transform:translateY(1px);box-shadow:none}
.shop-qty.on{background:linear-gradient(135deg,#ff8e47,#ff5a8a);border-color:#fff;color:#fff;box-shadow:0 2px 0 #c93b68}
.shop-list{display:flex;flex-direction:column;gap:8px;max-height:46vh;overflow-y:auto;overflow-x:hidden;overscroll-behavior-x:none;touch-action:pan-y;padding:2px 2px 6px}
.shop-sec-h{font-size:12px;font-weight:900;color:#c0507a;text-align:left;margin:4px 2px 0;padding-left:4px;border-left:4px solid #ff8fb3}
.shop-card{display:flex;align-items:center;gap:8px;padding:9px 9px;border-radius:16px;background:#fff;border:2.5px solid #ffd8e6;box-shadow:0 3px 0 #f2c8d8;text-align:left}
.shop-card.featured{background:linear-gradient(135deg,#fffdf2,#fff0f7);border-color:#ffcf4a;box-shadow:0 3px 0 #e0ab2a}
.shop-card.coin-use{background:linear-gradient(135deg,#fffdf4,#fff4d9);border-color:#ffd15c;box-shadow:0 3px 0 #dfb036}
.shop-card.jewel-use{background:linear-gradient(135deg,#faf5ff,#fdf2f8);border-color:#d8b4fe;box-shadow:0 3px 0 #c084fc}
.shop-card.royal-pass{background:linear-gradient(135deg,#fffbeb,#fef3c7 52%,#fce7f3);border-color:#f59e0b;box-shadow:0 3px 0 #d97706,0 0 14px rgba(245,158,11,.28)}
.shop-card.vip{background:linear-gradient(135deg,#fff7d6,#ffeef9 55%,#eef3ff);border-color:#ff9e2c;box-shadow:0 3px 0 #d47916,0 0 12px rgba(255,190,70,.32)}
.shop-card.bought{opacity:.65}
.shop-ico{flex:0 0 40px;height:40px;border-radius:13px;background:#fff6fa;border:2px solid #ffe0ea;display:flex;align-items:center;justify-content:center;font-size:23px}
.shop-card.featured .shop-ico,.shop-card.coin-use .shop-ico,.shop-card.royal-pass .shop-ico{background:#fff8d6;border-color:#ffe082}
.shop-card.jewel-use .shop-ico{background:#f3e8ff;border-color:#d8b4fe}
.shop-card.vip .shop-ico{background:linear-gradient(135deg,#fff0a6,#ffd6ee);border-color:#ffba3b}
.shop-mid{flex:1;min-width:0}
.shop-top{display:flex;align-items:center;gap:4px;flex-wrap:wrap}
.shop-name{font-size:12.5px;font-weight:900;color:var(--ink)}
.shop-tag{display:inline-block;padding:1px 6px;border-radius:8px;background:#ffeef4;color:#c03060;font-size:9.5px;font-weight:900;white-space:nowrap}
.shop-card.featured .shop-tag,.shop-card.coin-use .shop-tag{background:linear-gradient(90deg,#ff9a3c,#ffcf4a);color:#5a2d00}
.shop-card.royal-pass .shop-tag{background:linear-gradient(90deg,#f59e0b,#ec4899);color:#fff}
.shop-card.jewel-use .shop-tag{background:linear-gradient(90deg,#a855f7,#ec4899);color:#fff}
.shop-card.vip .shop-tag{background:linear-gradient(90deg,#ff5a8a,#ffae34,#7b68ee);color:#fff}
.shop-qty-badge{display:inline-block;padding:1px 6px;border-radius:999px;background:#ff5a8a;color:#fff;font-size:9.5px;font-weight:900;white-space:nowrap}
.shop-items{display:flex;flex-wrap:wrap;gap:4px;margin:4px 0 3px}
.shop-chip{display:inline-flex;align-items:center;gap:2px;padding:1px 6px;border-radius:8px;background:#fff7e6;border:1px solid #ffe09a;font-size:10.5px;font-weight:900;color:#7a4b00}
.shop-desc{font-size:10.5px;font-weight:700;color:#6e5068;line-height:1.35}
.shop-calc{margin:3px 0;padding:3px 6px;border-radius:8px;background:#fff0f6;border:1.5px solid #ffc2d8;font-size:10px;font-weight:800;color:#a82458;line-height:1.35}
.shop-calc b{font-weight:900;color:#c2185b}
.shop-buy{flex:0 0 auto;min-width:86px;min-height:42px;padding:4px 8px;border:2px solid #fff;border-radius:13px;background:linear-gradient(180deg,#ffcf4a,#ff9a3c);color:#5a2d00;font:900 11.5px/1.15 var(--rf);box-shadow:0 3px 0 #d97706;cursor:pointer;white-space:nowrap;display:flex;flex-direction:column;align-items:center;justify-content:center}
.shop-buy.coin-btn{background:linear-gradient(180deg,#4ade80,#16a34a);color:#fff;box-shadow:0 3px 0 #15803d}
.shop-buy.jewel-btn{background:linear-gradient(180deg,#c084fc,#9333ea);color:#fff;box-shadow:0 3px 0 #6b21a8}
.shop-buy.pass-btn{background:linear-gradient(180deg,#fbbf24,#f59e0b);color:#451a03;box-shadow:0 3px 0 #b45309}
.shop-buy.pass-btn.active{background:linear-gradient(180deg,#86efac,#22c55e);color:#052e16;box-shadow:0 3px 0 #15803d}
.shop-buy.coin-btn.short,.shop-buy.jewel-btn.short{background:#f3edf0;color:#8a6d7b;box-shadow:0 2px 0 #d5c5ce}
.shop-buy b{font-size:12px;font-weight:900}
.shop-buy.multi{background:linear-gradient(180deg,#ff92c2,#ff5a8a);color:#fff;box-shadow:0 3px 0 #c93b68}
.shop-buy small{display:block;font-size:9px;font-weight:900;opacity:.95;line-height:1.2}
.shop-buy:active{transform:translateY(2px);box-shadow:none}
.shop-buy:disabled{background:#e9e2e6;color:#8a7882;box-shadow:none;cursor:default}
.shop-use-guide{padding:7px 10px;border-radius:12px;background:#f4fbf7;border:1.5px dashed #8ad9ae;color:#1e6b44;font-size:10.5px;font-weight:800;line-height:1.45;text-align:left}
.shop-note{font-size:10.5px;font-weight:700;color:#8a6a7a;margin:6px 0 2px;line-height:1.45;text-align:left}
`;
  document.head.appendChild(st);
})();

/* ================= 絵を大きく見せるための画面の調整 =================
   ・画面の高さが低いときは、ヘッダーとフッターを低くする
   ・画面幅が700px以上なら、アプリの幅を最大1400pxまで広げる（横長なら絵を左・操作を右にならべる）
   ・body.wide（render.js の layout が付ける）のときは、下のボタンを右の操作エリアの下に寄せる */
(function injectLayoutStyle() {
  const st = document.createElement('style');
  st.textContent = `
#app{padding-left:env(safe-area-inset-left);padding-right:env(safe-area-inset-right)}
@media (min-width:700px){#app{max-width:min(1400px,100vw)}}
 @media (max-height:820px){
  header{flex-basis:auto}
  .lv{padding:2px 6px;min-width:0}
  .lv #lvNum{font-size:13px}
  .lv .st{font-size:9.5px}
  footer{flex-basis:54px;padding-bottom:2px}
  .fb,#bSkill{height:48px;border-radius:18px}
  .fb span,#bSkill .sk-ico{font-size:18px}
  .fb small{font-size:10px}
 }
 @media (max-height:480px){
  header{flex-basis:44px;flex-wrap:nowrap;padding:0 8px}
  .lv{flex-direction:row;align-items:baseline;gap:6px;margin-right:0}
  .prog{order:0;flex:1;flex-direction:column;align-items:stretch;gap:3px;padding-top:0}
  .lv .st{display:none}
  .ib{width:32px;height:32px;font-size:15px;border-radius:11px}
  .coin{height:30px;font-size:12.5px}
  footer{flex-basis:46px;padding-bottom:2px}
  .fb,#bSkill{height:40px;flex-direction:row;gap:4px}
  .fb span,#bSkill .sk-ico{font-size:16px}
 }
 @media (max-width:420px){
  header{gap:3px;padding:2px 5px 1px;row-gap:2px}
  .lv{padding:2px 6px;column-gap:4px}
  .lv #lvNum{font-size:12.5px}
  .lv #lvName{font-size:10px}
  .lv #lvTalkSub{font-size:8.5px}
  .ib{width:30px;height:30px;font-size:14.5px;border-radius:10px}
  .coin{height:29px;padding:0 6px 0 4px;font-size:12px}
  .coin i{font-size:14px}
  .coin .coin-plus{width:13px;height:13px;font-size:9.5px}
  footer{gap:5px;padding:0 6px 4px}
  .fb small,#bSkill .sk-txt b,#bSkill .sk-txt small{font-size:8.5px}
 }
 body.wide footer{align-self:flex-end;width:var(--pw);max-width:100%;padding-left:6px}
 body.wide .fb,body.wide #bSkill{max-width:none}
 .arcade-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin:10px 0 12px;text-align:left}
 .arcade-item{display:flex;flex-direction:column;gap:3px;padding:10px 9px;border-radius:16px;border:2px solid #cbeed9;background:linear-gradient(180deg,#ffffff,#eefbf3);color:var(--ink);font-family:var(--rf);cursor:pointer;text-align:left;box-shadow:0 3px 0 #bfe6ce;transition:transform .12s}
 .arcade-item:active{transform:translateY(2px);box-shadow:none}
 .arcade-item .ai-ico{font-size:24px;line-height:1.1}
 .arcade-item b{font-size:12px;color:#1b6a44;line-height:1.25}
 .arcade-item small{font-size:10px;color:#5d7267;font-weight:700;line-height:1.3}
 .res-chal{display:none;margin:8px 0;padding:9px 11px;border-radius:16px;border:2px solid #ffcf4a;background:linear-gradient(135deg,#fff9dc,#fff0f6);text-align:center;box-shadow:0 3px 0 #e6b84c}
 .res-chal.on{display:block}
 .res-chal.win{border-color:#44c47a;background:linear-gradient(135deg,#eafff2,#fffad8);box-shadow:0 3px 0 #5bc48a}
 .res-chal b{display:block;font-size:13px;color:#8a2e52;margin-bottom:3px}
 .res-chal.win b{color:#15703e}
 .res-chal p{margin:0 0 6px;font-size:11px;font-weight:800;color:#6e4b5c}
 #ov-challenge .card{border-color:#ffcf4a;background:linear-gradient(180deg,#fffef6,#fff3f8)}
 #chalCv{display:block;width:96px;height:96px;margin:6px auto 8px;border-radius:16px;border:3px solid #fff;box-shadow:0 4px 12px rgba(120,60,90,.18);background:#fff9eb}
 .chal-meta{background:#fff;border:2px solid #ffe0a3;border-radius:14px;padding:8px 10px;margin:6px 0 10px;font-size:12px;font-weight:800;color:#6e3f18;line-height:1.55}
 .chal-meta b{color:#c03060}
 .exp-cards{display:flex;flex-direction:column;gap:8px;margin:10px 0 12px}
 .exp-card{display:flex;align-items:center;gap:10px;padding:11px 12px;border-radius:16px;border:2.5px solid #ffd57e;background:linear-gradient(135deg,#fffef5,#fff3d6);color:var(--ink);font-family:var(--rf);text-align:left;cursor:pointer;box-shadow:0 3px 0 #e6b852;transition:transform .12s}
 .exp-card:active{transform:translateY(2px);box-shadow:none}
 .exp-card .ec-ico{font-size:28px;line-height:1;flex:0 0 auto}
 .exp-card .ec-body{min-width:0;flex:1}
 .exp-card .ec-body b{display:block;font-size:13px;color:#8a3d00}
 .exp-card .ec-body small{display:block;font-size:11px;font-weight:800;color:#6e5038;margin-top:2px;line-height:1.35}
 .qart-wrap{margin:8px 0 10px;padding:8px 9px;border-radius:16px;background:linear-gradient(180deg,#fffdf6,#fff4e4);border:2px solid #f0cfa0;text-align:left}
 .qart-head{display:flex;justify-content:space-between;align-items:center;gap:6px;font-size:11.5px;font-weight:900;color:#8a4d1a;margin-bottom:6px}
 .qart-head small{font-size:10px;color:#b85a22;font-weight:800}
 .qart-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px}
 .qart-slot{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;min-height:74px;padding:6px 4px;border-radius:12px;border:2px solid #e6b86a;background:#fff;cursor:pointer;font-family:var(--rf);box-shadow:0 2px 0 #d9a75a}
 .qart-slot.empty{border-style:dashed;border-color:#d8b88c;background:rgba(255,255,255,.6);box-shadow:none;color:#9a7750;font-size:10.5px;font-weight:800}
 .qart-slot canvas{display:block;width:48px;height:48px;border-radius:8px;background:#fffaf0}
 .qart-slot span{font-size:9.5px;font-weight:900;color:#6e4020;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}

 /* === ネイティブゲーム型 1画面ホーム＋固定トップHUD＋下部5タブナビ === */
 #ov-title:not(.first-run) .card{display:flex;flex-direction:column;padding:0!important;overflow:hidden!important;height:min(92dvh,800px);max-height:min(92dvh,800px);background:linear-gradient(180deg,#fffaf5 0%,#fff2f8 100%)}
 #ov-title:not(.first-run) .home-catch,#ov-title:not(.first-run) .home-fine{display:none!important}
 /* 初回チュートリアル（first-run）は従来のシンプル画面を維持 */
 #ov-title.first-run .card{padding:20px 16px 22px!important;display:block;overflow-y:auto}
 #ov-title.first-run .home-hud,#ov-title.first-run #homeTabBar,#ov-title.first-run .home-side,#ov-title.first-run .home-cta-side,#ov-title.first-run #homeNextGoal,#ov-title.first-run #homeDailyChip,#ov-title.first-run #homeTopAlerts{display:none!important}
 #ov-title.first-run .home-body{display:block;overflow:visible;height:auto}
 #ov-title.first-run .home-pane{display:none!important;padding:0;height:auto;overflow:visible}
 #ov-title.first-run .home-pane[data-tab="home"]{display:block!important}
 #ov-title.first-run .home-pane[data-tab="more"]{display:block!important;margin-top:14px}
 #ov-title.first-run .home-pane[data-tab="more"] > :not(#homeSecUtil){display:none!important}
 #ov-title.first-run .home-stage{display:block;min-height:0}
 #ov-title.first-run .af-hero{padding:16px 12px 10px!important;margin:0 0 10px!important;min-height:0}
 #ov-title.first-run .af-hero-ant{width:146px}
 #ov-title.first-run .home-main-cta{margin:12px 0 8px;padding:0;background:none;border:none;box-shadow:none}
 #ov-title.first-run .home-cta-row{display:block;margin:0}
 #ov-title.first-run .home-main-cta #bPlay{width:88%!important;max-width:300px;height:58px;font-size:19px;margin:6px auto 4px!important;animation:afBreathe 1.4s ease-in-out infinite}
 #ov-title.first-run #homeSecUtil{margin:0;padding:0;background:none;border:none;box-shadow:none}
 #ov-title.first-run #homeSecUtil > :not(#homeUtilRow){display:none!important}
 /* 1) 固定トップHUD（全タブ共通） */
 .home-hud{flex:0 0 auto;padding:max(6px,env(safe-area-inset-top,0px)) 11px 6px;background:linear-gradient(180deg,#fffdf9 0%,#fff3f8 100%);border-bottom:2px solid #f7d5e4;box-shadow:0 3px 10px rgba(120,55,95,.07);z-index:3}
 .home-hud-top{display:flex;align-items:center;justify-content:space-between;gap:5px;margin-bottom:5px}
 .tinfo{flex:1 1 auto;min-width:0;display:flex;flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none;justify-content:flex-start;gap:4px;margin:0;padding:1px 0}
 .tinfo::-webkit-scrollbar{display:none}
 .tinfo span,.tinfo-btn{padding:3px 7px;font-size:11.5px;border-radius:11px;flex:0 0 auto}
 .hud-set-btn{position:relative;flex:0 0 auto;width:30px;height:30px;border-radius:50%;border:2px solid #fff;background:linear-gradient(180deg,#fff,#f5e4ee);box-shadow:0 2px 0 #e0bdd0;font-size:15px;line-height:1;display:grid;place-items:center;cursor:pointer;padding:0}
 .hud-set-btn:active{transform:translateY(2px);box-shadow:none}
 .home-hud .heart-bar{margin:0!important;padding:5px 9px 5px 10px}
 /* 2) タブ切替ステージ本体 */
 .home-body{flex:1 1 auto;min-height:0;position:relative;overflow:hidden}
 .home-pane{display:none;height:100%;overflow-y:auto;overflow-x:hidden;padding:10px 12px 14px;-webkit-overflow-scrolling:touch;overscroll-behavior-y:contain}
 .home-pane.on{display:block}
 .home-pane[data-tab="home"].on{display:flex;flex-direction:column;justify-content:space-between;gap:6px;overflow:hidden;padding:7px 11px 9px}
 #homeTopAlerts:empty{display:none}
 .upd-mini-bar{display:flex;align-items:center;justify-content:space-between;gap:6px;padding:4px 8px;border-radius:12px;background:linear-gradient(90deg,#fff0f6,#ffe0ee);border:2px solid #ff8ab5;box-shadow:0 2px 0 #e89ab8;font:900 11px/1.1 var(--rf);color:#b02058}
 .upd-mini-bar span{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
 .upd-mini-acts{display:flex;align-items:center;gap:4px;flex:0 0 auto}
 .upd-mini-btn{border:none;border-radius:999px;padding:3px 9px;background:linear-gradient(180deg,#ff6da5,#e23878);color:#fff;font:900 10.5px var(--rf);cursor:pointer;white-space:nowrap;box-shadow:0 2px 0 #b8245a}
 .upd-mini-btn.sec{background:#fff;color:#9a3660;border:1.5px solid #f0b0ca;box-shadow:none}
 /* ホーム（Tab1）：中央ヒーロー＋左右クイック丸アイコン */
 .home-stage{position:relative;flex:1 1 auto;min-height:175px;display:flex;flex-direction:column}
 .home-stage .af-hero{flex:1 1 auto;margin:0;padding:10px 8px 8px;display:flex;flex-direction:column;align-items:center;justify-content:center;border-radius:22px;min-height:170px}
 .af-hero-ant{width:min(36vw,136px);max-height:148px;object-fit:contain;margin:0 auto -8px}
 .home-side{position:absolute;top:10px;z-index:4;display:flex;flex-direction:column;gap:8px;pointer-events:auto}
 .home-side.left{left:8px}
 .home-side.right{right:8px}
 .home-qbtn{position:relative;width:54px;padding:5px 2px 4px;border-radius:15px;border:2px solid #fff;background:rgba(255,255,255,.94);box-shadow:0 3px 0 rgba(175,115,148,.34),0 4px 10px rgba(55,25,65,.18);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;cursor:pointer;font-family:var(--rf);color:var(--ink);transition:transform .1s}
 .home-qbtn:active{transform:translateY(2px);box-shadow:0 1px 0 rgba(175,115,148,.3)}
 .home-qbtn i{font-style:normal;font-size:20px;line-height:1.1}
 .home-qbtn span{font-size:9px;font-weight:900;line-height:1.1;white-space:nowrap;color:#6e3a56}
 .home-qbtn.shop{background:linear-gradient(180deg,#fffbe8,#ffe69a);color:#6e3f00}
 .home-qbtn.shop span{color:#7a4400}
 .home-qbtn.queen{background:linear-gradient(180deg,#fff7fb,#ffe0f0)}
 .qbadge{position:absolute;top:-5px;right:-5px;min-width:18px;height:18px;padding:0 4px;border-radius:999px;background:#ff2d55;border:2px solid #fff;color:#fff;font:900 9.5px/14px var(--rf);display:none;align-items:center;justify-content:center;box-shadow:0 2px 5px rgba(255,45,85,.42)}
 .qbadge.on{display:inline-flex}
 .daily-chip{position:absolute;left:50%;bottom:8px;transform:translateX(-50%);z-index:4;margin:0;padding:2px 9px;font-size:10px;background:rgba(255,248,225,.94);border:1.5px solid #ffd06b;box-shadow:0 2px 6px rgba(90,50,20,.14);white-space:nowrap;max-width:92%;overflow:hidden;text-overflow:ellipsis}
 /* 親指ゾーン主CTA（[きせかえ] [▶ あそぶ ❤️1] [ランキング]） */
 .home-main-cta{flex:0 0 auto;margin:0}
 .ngoal{margin:0 0 6px;padding:6px 10px;border-radius:13px;background:linear-gradient(135deg,#fff9e6,#fff0f6);border:2px solid #ffd37a;box-shadow:0 2px 0 #f0cf88}
 .ngoal-top{display:flex;align-items:center;justify-content:space-between;gap:6px}
 .ngoal-top span{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:11.5px}
 .ngoal-top b{flex:0 0 auto;white-space:nowrap;font-size:11.5px}
 .ngoal-kicker{display:inline-block;margin-right:4px;padding:1px 6px;border-radius:999px;background:#ff7aa6;color:#fff;font-size:9.5px;font-weight:900;vertical-align:1px}
 .home-cta-row{display:flex;align-items:stretch;gap:7px}
 .home-cta-side{position:relative;flex:0 0 60px;height:58px;border-radius:17px;border:2.5px solid #fff;background:linear-gradient(180deg,#fff8e2,#ffdf85);box-shadow:0 4px 0 #d99d24,0 5px 12px rgba(190,130,20,.22);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;cursor:pointer;font-family:var(--rf);color:#6e3f00;padding:0 2px;transition:transform .1s}
 .home-cta-side:active{transform:translateY(2px);box-shadow:0 1px 0 #d99d24}
 .home-cta-side i{font-style:normal;font-size:21px;line-height:1.1}
 .home-cta-side span{font-size:9.5px;font-weight:900;line-height:1.1;white-space:nowrap}
 .home-cta-side.rank{background:linear-gradient(180deg,#eaf9ff,#9ee2ff);box-shadow:0 4px 0 #3ea4d4,0 5px 12px rgba(40,140,195,.22);color:#0f4f73}
 .home-cta-side.rank:active{box-shadow:0 1px 0 #3ea4d4}
 .home-main-cta #bPlay{flex:1 1 auto;width:auto!important;min-width:0;margin:0!important;height:58px;padding:0 8px;border-radius:19px;font-size:15.5px;display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:1.15;gap:2px;box-shadow:0 5px 0 var(--pinkd),0 8px 16px rgba(235,60,130,.28)}
 .home-main-cta #bPlay:active{transform:translateY(3px);box-shadow:0 2px 0 var(--pinkd)}
 .play-top-line{display:inline-flex;align-items:center;justify-content:center;gap:5px;max-width:100%;white-space:nowrap}
 .play-hcost{display:inline-flex;align-items:center;gap:2px;padding:1px 6px;border-radius:999px;background:rgba(120,16,58,.32);border:1.5px solid rgba(255,255,255,.78);font-size:10.5px;font-weight:900;color:#fff;white-space:nowrap;flex:0 0 auto}
 .play-hcost.free{background:rgba(20,140,85,.65)}
 .play-hcost.zero{background:rgba(180,20,55,.85)}
 .home-main-cta #bPlay small{display:block;font-size:10.5px;font-weight:800;opacity:.94;letter-spacing:0;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
 /* 3) 下部5タブ固定ナビバー */
 #homeTabBar{flex:0 0 auto;display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:3px;padding:5px 7px max(7px,env(safe-area-inset-bottom,0px));background:linear-gradient(180deg,#ffffff 0%,#fff4f9 100%);border-top:2px solid #f4cfe0;box-shadow:0 -4px 14px rgba(120,55,95,.09);z-index:5}
 .htab{position:relative;border:none;background:transparent;border-radius:14px;padding:4px 2px 3px;min-height:50px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;font:900 10px/1.15 var(--rf);color:#8f697c;cursor:pointer;transition:background .15s,color .15s}
 .htab i{font-style:normal;font-size:21px;line-height:1.1;transition:transform .18s cubic-bezier(.34,1.56,.64,1)}
 .htab span{white-space:nowrap}
 .htab.on{background:linear-gradient(180deg,#ffe8f3,#ffd5e8);color:#c81e5c;box-shadow:inset 0 0 0 1.5px #ff9ec4}
 .htab.on i{transform:translateY(-2px) scale(1.12)}
 .tbadge{position:absolute;top:1px;right:calc(50% - 21px);min-width:17px;height:17px;padding:0 4px;border-radius:999px;background:#ff2d55;border:2px solid #fff;color:#fff;font:900 9.5px/13px var(--rf);display:none;align-items:center;justify-content:center;box-shadow:0 2px 5px rgba(255,45,85,.4)}
 .tbadge.on{display:inline-flex}
 /* タブ2〜5の専用ショーケースカード */
 .tab-hero-card{display:flex;align-items:center;justify-content:space-between;gap:10px;width:100%;padding:11px 12px;margin-bottom:10px;border-radius:18px;border:2.5px solid #fff;font-family:var(--rf);text-align:left;cursor:pointer;transition:transform .1s}
 .tab-hero-card:active{transform:translateY(2px);box-shadow:none!important}
 .tab-hero-card.party{background:linear-gradient(135deg,#fff6fa,#e8f4ff);border-color:#ffbcd6;box-shadow:0 4px 0 #e5b8ce;display:block}
 .tab-hero-card.album{background:linear-gradient(135deg,#fff5fb,#ffe0ee);box-shadow:0 4px 0 #e0a6be;color:#7a2e52}
 .tab-hero-card.shop{background:linear-gradient(135deg,#fffbe3,#ffe085);box-shadow:0 4px 0 #d99d20;color:#6e3f00}
 .thc-head{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px}
 .thc-head b{font-size:13.5px;color:#6a284c}
 .thc-go{padding:3px 10px;border-radius:999px;background:linear-gradient(180deg,#ff6da5,#e83c7e);color:#fff;font-size:11px;font-weight:900;white-space:nowrap}
 .thc-bars{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
 .thc-bar{background:rgba(255,255,255,.88);border:1.5px solid #f2d5e3;border-radius:12px;padding:6px 8px}
 .thc-bar-t{display:flex;justify-content:space-between;align-items:center;font-size:11px;font-weight:900;color:#5a2844;margin-bottom:4px}
 .thc-track{height:7px;border-radius:999px;background:#f2dce7;overflow:hidden}
 .thc-fill{height:100%;border-radius:999px;background:linear-gradient(90deg,#ff6da5,#ffb347)}
 .thc-fill.party{background:linear-gradient(90deg,#38bdf8,#34d399)}
 .thc-bar small{display:block;font-size:9.5px;font-weight:800;color:#8c6378;margin-top:3px}
 .thc-title{font-size:14.5px;font-weight:900;line-height:1.25}
 .thc-sub{font-size:11px;font-weight:800;opacity:.85;margin-top:2px}
 /* 各タブ内のセクションカード */
 .home-sec{margin-top:0;margin-bottom:10px;padding:10px;border-radius:18px;background:rgba(255,255,255,.86);border:2px solid #f6dce6;box-shadow:0 2px 0 rgba(210,165,185,.28);text-align:left}
 .home-sec:last-child{margin-bottom:0}
 .home-sec-h{display:flex;align-items:center;justify-content:space-between;gap:6px;margin:0 0 7px;padding:0 2px;font-size:12px;font-weight:900;color:#b8426f}
 .home-sec-h small{font-size:10px;font-weight:800;color:#8e6b7c}
 .home-sec .rank-home-btn{margin-top:0;margin-bottom:7px}
 .home-mode-row{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px}
 .home-mode-btn{display:flex;flex-direction:column;align-items:flex-start;justify-content:center;gap:1px;min-height:54px;padding:8px 10px;border:2.5px solid #fff;border-radius:15px;font-family:var(--rf);cursor:pointer;text-align:left;transition:transform .08s}
 .home-mode-btn:active{transform:translateY(2px);box-shadow:none}
 .home-mode-btn b{font-size:13px;font-weight:900;line-height:1.2;white-space:nowrap}
 .home-mode-btn small{font-size:10px;font-weight:800;opacity:.82;line-height:1.25}
 #bTitleExp{background:linear-gradient(135deg,#fff6cf,#ffd978);color:#6e3f00;box-shadow:0 3px 0 #d9a520}
 #bTitleArcade{background:linear-gradient(135deg,#e4fff2,#8ae3ba);color:#145c3c;box-shadow:0 3px 0 #3fae7f}
 .mrow{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px;margin-top:0}
 .mrow button{position:relative;min-width:0;border:2.5px solid #fff;border-radius:15px;padding:9px 3px 8px;background:linear-gradient(180deg,#f5fbff,#d6ecff);box-shadow:0 3px 0 #95c0e6;font:900 11px/1.2 var(--rf);color:var(--ink);cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px}
 .mrow button i{display:block;font-style:normal;font-size:22px;line-height:1.1}
 .mrow button.tile-shop{background:linear-gradient(180deg,#fff9db,#ffe28e);box-shadow:0 3px 0 #d9a520;color:#6e3f00}
 .mrow button.tile-album{background:linear-gradient(180deg,#fff5fa,#ffdceb);box-shadow:0 3px 0 #e0a6be;color:#7a3052}
 .mrow button .tile-tag{position:absolute;top:-5px;left:50%;transform:translateX(-50%);padding:0 5px;border-radius:999px;background:#5fcf9f;color:#fff;font-size:8.5px;font-weight:900;white-space:nowrap;border:1.5px solid #fff}
 .mrow-sub{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px}
 .mrow-sub button{position:relative;min-width:0;margin:0!important;width:auto!important;height:auto!important;border:2.5px solid #fff;border-radius:15px;padding:9px 3px 8px;background:linear-gradient(180deg,#fff9f0,#ffe6c7);box-shadow:0 3px 0 #dfba8a;font:900 11px/1.2 var(--rf);color:#6b3e1e;cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px}
 .mrow-sub button:active{transform:translateY(2px);box-shadow:none}
 .mrow-sub button i{display:block;font-style:normal;font-size:21px;line-height:1.1}
 .mrow-sub #bTitleJukebox{background:linear-gradient(180deg,#f5f0ff,#e1d4ff);box-shadow:0 3px 0 #b29ce6;color:#4a337a}
 #homeNoticeSlot{display:flex;flex-direction:column;gap:6px;margin-top:7px}
 #homeNoticeSlot:empty{display:none}
 #homeNoticeSlot .contest-home,#homeNoticeSlot .inbox-btn-home{margin:0!important}
 #homePushSlot{margin-bottom:10px}
 #homePushSlot:empty{display:none}
 #homePushSlot .push-card{margin:0}
 .hub{margin:0;padding:0;border:none;background:none;box-shadow:none}
 .hub-toggle{margin-top:0;padding:8px 10px;border-radius:13px;background:#fff5e0;border:1.5px solid #f0d7a8;box-shadow:0 2px 0 #e2c58f;font-size:11.5px;justify-content:space-between;text-align:left}
 .hub-toggle span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
 .hub-detail{margin-top:8px;padding-top:8px}
 .home-util-row{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}
 .home-util-btn{position:relative;min-width:0;height:44px;margin:0!important;padding:0 4px!important;border:2px solid #fff!important;border-radius:13px!important;background:#fff4df!important;color:var(--ink)!important;font:900 11px/1.15 var(--rf)!important;box-shadow:0 3px 0 #e0c38e!important;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;cursor:pointer}
 .home-util-btn:active{transform:translateY(2px);box-shadow:none!important}
 .home-util-btn .fb-gift-tag{margin:0!important;font-size:8.5px!important;padding:0 5px!important;line-height:1.35}
 #homeFooterVer{margin-top:8px}
 #homeFooterVer .upd-bar{margin:0;background:rgba(255,255,255,.78);border-color:#eed4df;box-shadow:none;padding:6px 8px}
 #ov-title #bTitleA2hs,#ov-title #bTitleDev{margin-top:7px;height:42px;font-size:12.5px}
 @media (max-height:700px){
  .home-hud{padding:max(6px,env(safe-area-inset-top,0px)) 10px 5px}
  .af-hero-ant{width:104px}
  .home-qbtn{width:48px;padding:4px 2px}
  .home-qbtn i{font-size:18px}
  .home-main-cta #bPlay,.home-cta-side{height:52px}
  .htab{min-height:46px}
 }

 /* === リザルト画面整理（最小表示＋タップで詳細展開） === */
 #ov-clear .card{padding:12px 13px 10px}
 #ov-clear .res-reward-card,#ov-clear .clear-sub-actions,#ov-clear .clear-foot,#ov-clear .resrank,#ov-clear .res-chal,#ov-clear .ngoal,#ov-clear .clear-shop-tip,#ov-clear #resPills,#ov-clear #resDrawer{position:relative;z-index:1}
 #ov-clear #clearSceneTag,#ov-clear #clearSay{display:none!important}
 #ov-clear #clearTime{display:inline-flex;align-items:center;justify-content:center;gap:4px;margin:2px auto 0;padding:3px 10px;border-radius:999px;font-size:12px;font-weight:900;color:#7a5468;background:rgba(255,255,255,.72);border:1.5px solid #f2d8e4}
 #ov-clear #clearTime.tap-info{cursor:pointer}
 #ov-clear #clearTime.tap-info:active{transform:scale(.97)}
 #ov-clear #clearTime .ct-arr{font-size:9px;opacity:.65;margin-left:2px}
 #clearTimeDetail{display:none;margin:3px auto 0;font-size:10.5px;font-weight:800;color:#946b80}
 #clearTimeDetail.open{display:block}
 #clearEarlyNext{display:none;margin:8px 0 2px;padding:7px 10px;border-radius:14px;background:#fff8eb;border:2px solid #f6d79c;font-size:12px;font-weight:900;color:#8a5210}
 #ov-clear.early-focus #clearEarlyNext.on{display:block}
 #resPills{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;margin:8px 0 0;position:relative;z-index:1}
 .res-pill{position:relative;min-width:0;text-align:left;padding:7px 9px;border-radius:15px;border:2px solid #f0d7e3;background:#fff;box-shadow:0 2px 0 rgba(210,165,185,.28);cursor:pointer;font-family:var(--rf);transition:transform .08s,border-color .15s,background .15s;display:flex;flex-direction:column;gap:2px}
 .res-pill:active{transform:translateY(1px)}
 .res-pill.reward{border-color:#f5d58b;background:linear-gradient(180deg,#fffef7,#fff7e1);box-shadow:0 2px 0 #e6c67c}
 .res-pill.on{border-color:#ff7aa8;background:#fff4f8;box-shadow:0 0 0 2px rgba(255,122,168,.22)}
 .res-pill.hot{border-color:#ff7aa8;background:linear-gradient(180deg,#fff6fa,#ffe8f1)}
 .res-pill-top{display:flex;align-items:center;justify-content:space-between;gap:4px;font-size:12.5px;font-weight:900;color:var(--ink);line-height:1.2;white-space:nowrap}
 .res-pill-top .rp-main{min-width:0;overflow:hidden;text-overflow:ellipsis}
 .res-pill-top b{color:#d96200;font-size:13.5px}
 .res-pill-arr{flex:0 0 auto;font-size:9.5px;color:#b08098;font-style:normal}
 .res-pill.on .res-pill-arr{color:#e0487a}
 .res-pill-sub{font-size:10px;font-weight:800;color:#8f6d80;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;line-height:1.2}
 .res-pill-badge{display:inline-block;padding:0 5px;border-radius:999px;background:#ff5c93;color:#fff;font-size:9px;font-weight:900;line-height:1.5;margin-left:3px;vertical-align:1px}
 .res-pill-badge:empty{display:none}
 #resDrawer{margin-top:6px;display:none}
 #resDrawer.open{display:block;animation:resPop .2s ease}
 @keyframes resPop{from{opacity:0;transform:translateY(-4px)}to{opacity:1;transform:none}}
 .res-panel{display:none;background:#fff;border:2px solid #f5d4e2;border-radius:16px;padding:8px 10px;text-align:left;box-shadow:0 3px 0 rgba(210,165,185,.22)}
 .res-panel.open{display:block}
 .res-panel-h{display:flex;align-items:center;justify-content:space-between;margin:0 0 6px;padding-bottom:4px;border-bottom:1.5px dashed #f5d4e2;font-size:11.5px;font-weight:900;color:#c04878}
 .res-panel-x{border:none;background:#fff0f6;color:#c04878;font:900 10.5px var(--rf);border-radius:999px;padding:2px 8px;cursor:pointer}
 .res-reward-card{background:transparent;border:none;border-radius:0;padding:0;margin:0;box-shadow:none}
 .res-reward-card .res-food-line{margin:0 0 6px;font-size:11.5px;font-weight:800;color:#8a5600;background:#fff8e6;border-radius:10px;padding:5px 8px}
 .res-reward-card .res{margin:0;border:none;padding:0;background:transparent}
 #resPanelGrowth .resqueen{margin:0;border:none;padding:0;box-shadow:none;background:transparent}
 #resPanelGrowth .resrank{margin:8px 0 0}
 #resPanelTalk .restalk{margin:0;border:none;padding:0;box-shadow:none;background:transparent}
 #resPanelMore .teaser,#resPanelMore .chip,#resPanelMore .resvote,#resPanelMore .ngoal{margin:0 0 7px}
 #resPanelMore .clear-sub-actions{margin-top:4px}
 .restalk-more-btn{display:none!important}
 .restalk-more-body{display:block!important;margin-top:5px}
 .clear-sub-actions{margin-top:6px;display:flex;flex-direction:column;gap:6px}
 .clear-util-row{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}
 .clear-util-btn{min-width:0;height:38px;margin:0!important;padding:0 4px!important;border:2px solid #fff!important;border-radius:13px!important;font:900 11px/1.15 var(--rf)!important;display:flex;align-items:center;justify-content:center;gap:3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;cursor:pointer}
 .clear-util-btn.queen{background:linear-gradient(180deg,#86e3bb,#5fcf9f)!important;color:#fff!important;box-shadow:0 3px 0 var(--mintd)!important}
 .clear-util-btn.queen.hot{background:linear-gradient(180deg,#ff9fbf,#ff6f9e)!important;box-shadow:0 3px 0 var(--pinkd)!important}
 .clear-util-btn.chal{background:linear-gradient(180deg,#fff3c4,#ffd978)!important;color:#6e3f00!important;box-shadow:0 3px 0 #d9a520!important}
 .clear-util-btn.share{background:#fff1d6!important;color:var(--ink)!important;box-shadow:0 3px 0 #cfa365!important}
 .clear-util-btn:active{transform:translateY(2px);box-shadow:none!important}
 #clearPromoSlot{display:flex;flex-direction:column;gap:6px}
 #clearPromoSlot:empty{display:none}
 #clearPromoSlot .big{margin-top:0!important;height:38px!important;padding:0 10px!important;font-size:12px!important;line-height:1.15!important;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
 #ov-clear .clear-foot{display:flex;gap:6px;margin-top:10px;padding:7px 0 2px;background:linear-gradient(180deg,rgba(255,248,236,0),#fff5e4 24%,#fff5e4 100%)}
 #ov-clear .clear-foot .big{margin-top:0!important;height:48px!important;padding:0 8px!important;border-radius:16px!important;font-size:14px!important;display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:1.15}
 #ov-clear .clear-foot #bClearHome{flex:0 0 62px;font-size:10px!important;gap:1px;padding:0 4px!important}
 #ov-clear .clear-foot #bClearHome i{font-style:normal;font-size:17px;line-height:1}
 #ov-clear .clear-foot #bClearHome span{white-space:nowrap;line-height:1.1}
 #ov-clear .clear-foot #bReplay{flex:0 0 92px;font-size:12.5px!important;white-space:nowrap}
 #ov-clear .clear-foot #bNext{flex:1 1 auto;font-size:15.5px!important}
 #ov-clear .clear-foot #bNext small{display:block;font-size:10px;font-weight:900;opacity:.95}
 @media (max-width:600px){
  #ov-clear .clear-foot{position:sticky;bottom:0;z-index:8;background:#fffdf8;box-shadow:0 -6px 12px #fffdf8;padding:6px 0 2px;margin-top:10px}
 }
 /* 序盤1〜3面クリア時は詳細チップも隠してパズル体験に集中する */
 #ov-clear.early-focus #resPills,
 #ov-clear.early-focus #resDrawer,
 #ov-clear.early-focus #clearTimeDetail,
 #ov-clear.early-focus #bClearHome{display:none!important}
 #ov-clear.early-focus .clear-foot{margin-top:12px}
 #ov-clear.early-focus .clear-foot #bNext{height:52px!important;font-size:17px!important}

 /* === 設定画面整理 === */
 #ov-settings .card{text-align:left}
 #ov-settings .card > h2{display:block;width:fit-content;margin:0 auto 10px}
 .set-card{background:#fff;border:2px solid #f7d9e4;border-radius:18px;padding:8px 11px 10px;margin:0 0 10px;box-shadow:0 2px 0 rgba(210,165,185,.25)}
 .set-card-h{margin:0 0 4px!important;padding:0 0 4px!important;font-size:13px!important;color:#c04072!important;border-bottom:2px dashed #ffe0ec!important;display:flex;align-items:center;gap:5px}
 .set-card .row{padding:9px 2px;font-size:13px}
 .set-card .row:last-of-type{border-bottom:none}
 .set-card .vrow{padding:6px 2px 10px;font-size:12.5px}
 .set-btn-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px;margin-top:8px}
 .set-btn-grid .big,.set-card .set-full-btn{margin-top:0!important;height:42px!important;padding:0 8px!important;border-radius:14px!important;font-size:12px!important;line-height:1.18!important;display:flex;align-items:center;justify-content:center;gap:4px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
 .set-card .set-full-btn{margin-top:7px!important;width:100%}
 .set-card .set-full-btn .fb-gift-tag{font-size:9.5px!important}
 #setPushSlot .row{border-bottom:none;padding-bottom:4px}
 #setPushSlot .big{margin-top:6px!important;height:40px!important;font-size:12px!important}
 .set-danger{text-align:center;margin:2px 0 6px}
 .set-danger .link{margin-top:4px;font-size:12px;opacity:.78}
 #ov-settings .set-foot{margin-top:6px;padding-top:6px}
 #ov-settings .set-foot .big{height:46px;font-size:14.5px}

 /* === 渋滞画面整理 === */
 .jam-rec-tag{display:inline-block;margin-bottom:4px;padding:2px 10px;border-radius:999px;background:#e8f8f0;border:1.5px solid #8bd9b2;color:#1b7044;font-size:10.5px;font-weight:900}
 .jam-sub-row{display:flex;justify-content:center;gap:14px;margin-top:10px}
 .jam-sub-row .link{margin:0}

 /* === ドラクエ風レベルアップ＆ステータス可視化 === */
 #ov-lvup{z-index:46;background:rgba(12,8,28,.72)!important;padding:max(14px,env(safe-area-inset-top,14px)) 12px max(14px,env(safe-area-inset-bottom,14px))!important;backdrop-filter:blur(3px);-webkit-backdrop-filter:blur(3px)}
 #ov-lvup .card{width:min(94vw,390px)!important;max-width:390px!important;height:auto!important;max-height:min(92dvh,760px)!important;background:linear-gradient(180deg,#1a1636 0%,#0f0c24 100%)!important;color:#fff!important;border:3.5px solid #fff!important;border-radius:16px!important;box-shadow:0 0 0 3px #14102b,0 0 0 5px rgba(255,214,102,.85),0 16px 38px rgba(0,0,0,.62)!important;padding:13px 13px 12px!important;text-align:left!important;position:relative}
 #ov-lvup .card::before{content:'';position:absolute;inset:5px;border:1.5px solid rgba(255,255,255,.22);border-radius:11px;pointer-events:none}
 .lvup-head{display:flex;align-items:center;gap:10px;padding:2px 4px 10px;border-bottom:2px dashed rgba(255,255,255,.26);margin-bottom:10px}
 .lvup-av{width:54px;height:54px;border-radius:12px;border:2.5px solid #ffd666;overflow:hidden;flex:0 0 54px;background:#2a2048;box-shadow:0 0 14px rgba(255,214,102,.45)}
 .lvup-av img{width:100%;height:100%;object-fit:cover;display:block}
 .lvup-htxt{min-width:0;flex:1}
 .lvup-kicker{display:inline-flex;align-items:center;gap:5px;font-size:11px;font-weight:900;letter-spacing:.12em;color:#ffd666;text-shadow:0 0 10px rgba(255,214,102,.55)}
 .lvup-lvrow{display:flex;align-items:baseline;gap:6px;margin-top:2px;flex-wrap:wrap}
 .lvup-old{font-size:14px;font-weight:900;color:#b8b2d8}
 .lvup-arr{font-size:13px;font-weight:900;color:#ffd666}
 .lvup-new{font-size:24px;font-weight:900;color:#fff;text-shadow:0 2px 0 #b87300,0 0 14px rgba(255,214,102,.7);animation:lvPop .48s cubic-bezier(.25,1.6,.5,1)}
 .lvup-delta{padding:1px 7px;border-radius:999px;background:linear-gradient(90deg,#ff9a3c,#ffd666);color:#3a1d00;font-size:10.5px;font-weight:900}
 .lvup-banner{font-size:13.5px;font-weight:900;color:#fff7cc;margin:0 0 8px;padding:0 2px;line-height:1.45;text-shadow:0 1px 0 rgba(0,0,0,.5)}
 .lvup-log{background:rgba(0,0,0,.34);border:1.5px solid rgba(255,255,255,.22);border-radius:10px;padding:8px 9px;margin-bottom:9px;display:flex;flex-direction:column;gap:5px;max-height:36vh;overflow-y:auto}
 .lvup-line{display:flex;align-items:center;justify-content:space-between;gap:5px;font-size:11.5px;font-weight:800;line-height:1.38;color:#f4f2ff;opacity:0;transform:translateX(-8px);transition:opacity .2s ease,transform .22s ease}
 .lvup-line.on{opacity:1;transform:none}
 .lvup-line .ll-txt{min-width:0;flex:1}
 .lvup-line .ll-txt b{color:#ffe066}
 .lvup-line.special .ll-txt b{color:#7ef7be}
 .lvup-line.evolve .ll-txt b{color:#ff9fd0}
 .lvup-pill{flex:0 0 auto;padding:1px 6px;border-radius:7px;background:rgba(255,214,102,.16);border:1px solid rgba(255,214,102,.55);color:#ffe47a;font-size:10px;font-weight:900;white-space:nowrap;font-variant-numeric:tabular-nums}
 .lvup-more-btn{display:flex;align-items:center;justify-content:space-between;width:100%;padding:7px 10px;margin-bottom:9px;border:1.5px solid rgba(255,214,102,.42);border-radius:10px;background:rgba(255,255,255,.07);color:#e6e0ff;font:800 11.5px var(--rf);cursor:pointer}
 .lvup-more-btn:active{background:rgba(255,255,255,.13)}
 .lvup-more-btn i{font-style:normal;color:#ffd666;font-size:11px}
 .lvup-more-wrap{display:none}
 .lvup-more-wrap.open{display:block}
 .lvup-sec-t{font-size:11px;font-weight:900;color:#c9c4e6;letter-spacing:.04em;margin:0 0 5px;display:flex;align-items:center;justify-content:space-between;gap:8px;white-space:nowrap}
 .lvup-sec-t #lvUpTitleSub{min-width:0;overflow:hidden;text-overflow:ellipsis;text-align:right}
 .lvup-sheet{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:5px;margin-bottom:8px}
 .lvup-cell{background:rgba(255,255,255,.07);border:1.5px solid rgba(255,255,255,.16);border-radius:9px;padding:5px 7px;display:flex;flex-direction:column;gap:1px;min-width:0}
 .lvup-cell.is-up{background:linear-gradient(135deg,rgba(255,214,102,.22),rgba(255,130,180,.14));border-color:#ffd666;box-shadow:0 0 10px rgba(255,214,102,.28)}
 .lvup-cell .lc-k{font-size:10px;font-weight:800;color:#cfcbe6;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
 .lvup-cell .lc-v{display:flex;align-items:baseline;justify-content:space-between;gap:4px}
 .lvup-cell .lc-v b{font-size:13px;font-weight:900;color:#fff;font-variant-numeric:tabular-nums}
 .lvup-cell.is-up .lc-v b{color:#ffe885}
 .lvup-cell .lc-up{font-size:10px;font-weight:900;color:#7ef7be;white-space:nowrap}
 .lvup-next{font-size:10.5px;font-weight:800;color:#bdb6df;background:rgba(255,255,255,.06);border-radius:8px;padding:5px 8px;margin-bottom:9px;line-height:1.4}
 .lvup-next b{color:#ffe066}
 .lvup-ok{position:sticky;bottom:0;z-index:2;display:flex;align-items:center;justify-content:center;gap:6px;width:100%;height:42px;border:2.5px solid #fff;border-radius:12px;background:linear-gradient(180deg,#ffcf4a,#f59e0b);color:#3a1d00;font:900 14.5px var(--rf);box-shadow:0 3px 0 #b45309,0 -6px 12px rgba(15,12,36,.85);cursor:pointer}
 .lvup-ok:active{transform:translateY(2px);box-shadow:none}
 .lvup-ok .tri{display:inline-block;animation:lvBlink .85s ease-in-out infinite}
 @keyframes lvPop{0%{transform:scale(.5);opacity:0}65%{transform:scale(1.18)}100%{transform:scale(1);opacity:1}}
 @keyframes lvBlink{0%,100%{opacity:1;transform:translateY(0)}50%{opacity:.35;transform:translateY(2px)}}

 /* レベルアップ時：ハート回復ヒーロー枠＆画面全体演出 */
 .lvup-heart-hero{position:relative;overflow:hidden;margin:0 0 9px;padding:9px 10px 8px;border-radius:13px;background:linear-gradient(135deg,#fff0f6 0%,#ffe0ee 54%,#fff3d1 100%);border:2.5px solid #ff5c93;box-shadow:0 3px 0 #e682a6,0 0 18px rgba(255,78,136,.32)}
 .lvup-heart-hero::before{content:'';position:absolute;inset:-40% -30%;background:linear-gradient(110deg,transparent 38%,rgba(255,255,255,.55) 50%,transparent 62%);transform:translateX(-100%);animation:hrfSheen 1.6s ease-out .25s forwards;pointer-events:none}
 @keyframes hrfSheen{0%{transform:translateX(-100%)}100%{transform:translateX(115%)}}
 .lvup-heart-top{display:flex;align-items:center;justify-content:space-between;gap:6px;margin-bottom:7px;position:relative;z-index:1}
 .lvup-heart-ttl{font-size:13px;font-weight:900;color:#9d174d;text-shadow:0 1px 0 rgba(255,255,255,.9);display:flex;align-items:center;gap:4px}
 .lvup-heart-badge{flex:0 0 auto;padding:2px 8px;border-radius:999px;background:linear-gradient(90deg,#ff4b82,#ff7eb3);border:1.5px solid #fff;color:#fff;font-size:11px;font-weight:900;box-shadow:0 2px 8px rgba(255,50,120,.45);font-variant-numeric:tabular-nums;white-space:nowrap}
 .lvup-heart-slots{display:flex;align-items:center;justify-content:center;gap:4px;position:relative;z-index:1;flex-wrap:wrap}
 .lvup-heart-slots .hb-slot,.lvup-heart-slots .hb-slot svg{width:28px;height:26px}
 .lvup-heart-slots .hb-slot.refilled{animation:lvHeartGain .52s cubic-bezier(.22,1.65,.48,1) both}
 .lvup-heart-slots .hb-slot.refilled svg{filter:drop-shadow(0 0 8px rgba(255,95,160,.95)) drop-shadow(0 0 14px rgba(255,220,120,.75))}
 .lvup-heart-extra{padding:2px 8px;border-radius:999px;background:linear-gradient(180deg,#a855f7,#7e22ce);border:1.5px solid #fff;color:#fef08a;font-size:11.5px;font-weight:900;box-shadow:0 2px 8px rgba(126,34,206,.45);animation:lvHeartGain .52s cubic-bezier(.22,1.65,.48,1) both}
 @keyframes lvHeartGain{0%{transform:scale(.35) translateY(8px);opacity:.2;filter:brightness(2)}55%{transform:scale(1.38) translateY(-4px);opacity:1;filter:brightness(1.5)}100%{transform:scale(1) translateY(0);opacity:1;filter:brightness(1)}}
 @media (max-width:360px){
  .lvup-heart-slots{gap:3px}
  .lvup-heart-slots .hb-slot,.lvup-heart-slots .hb-slot svg{width:24px;height:22px}
 }
 #heartRefillFxLayer{position:fixed;inset:0;pointer-events:none;z-index:95;overflow:hidden}
 .hrf-backdrop{position:absolute;inset:0;background:radial-gradient(circle at 50% 42%,rgba(255,140,190,.42) 0%,rgba(255,90,150,.24) 42%,rgba(255,214,102,.18) 72%,rgba(255,60,130,.32) 100%);animation:hrfBackdrop 1.95s ease-out forwards}
 @keyframes hrfBackdrop{0%{opacity:0}14%{opacity:1}62%{opacity:.78}100%{opacity:0}}
 .hrf-vignette{position:absolute;inset:0;box-shadow:inset 0 0 70px 16px rgba(255,95,162,.65),inset 0 0 28px 6px rgba(255,230,130,.6);animation:hrfBackdrop 1.85s ease-out forwards}
 .hrf-wave{position:absolute;left:50%;top:46%;width:120px;height:120px;margin:-60px 0 0 -60px;border-radius:50%;border:4px solid rgba(255,145,195,.9);box-shadow:0 0 26px rgba(255,90,155,.75),inset 0 0 18px rgba(255,230,140,.55);animation:hrfWave 1.15s cubic-bezier(.16,1,.3,1) var(--wd,0s) both}
 @keyframes hrfWave{0%{transform:scale(.25);opacity:.95}100%{transform:scale(9.5);opacity:0}}
 .hrf-p{position:absolute;left:var(--x,50%);top:var(--y,102%);width:var(--sz,28px);height:var(--sz,28px);animation:hrfFloat var(--dur,1.7s) cubic-bezier(.22,.85,.36,1) var(--del,0s) both}
 .hrf-p svg{width:100%;height:100%;display:block;overflow:visible;filter:drop-shadow(0 0 8px rgba(255,255,255,.92)) drop-shadow(0 3px 10px rgba(255,65,140,.65))}
 .hrf-p.star{display:grid;place-items:center;font-weight:900;font-size:var(--sz,24px);line-height:1;color:#ffe66d;text-shadow:0 0 10px rgba(255,255,255,.95),0 0 14px rgba(255,105,175,.8)}
 @keyframes hrfFloat{0%{transform:translate(-50%,0) scale(.3) rotate(var(--r0,-12deg));opacity:0}16%{opacity:1;transform:translate(calc(-50% + var(--dx,0px) * .22),calc(var(--dy,-65vh) * .18)) scale(1.18) rotate(var(--r1,10deg))}75%{opacity:.95}100%{transform:translate(calc(-50% + var(--dx,0px)),var(--dy,-75vh)) scale(.75) rotate(var(--r2,-14deg));opacity:0}}
 .hrf-top-banner{position:fixed;left:50%;top:max(14px,env(safe-area-inset-top,14px));transform:translateX(-50%);width:min(94vw,420px);padding:11px 16px;border-radius:16px;background:linear-gradient(135deg,#ff4b82 0%,#ff7aa8 55%,#ffb703 100%);border:3px solid #fff;box-shadow:0 6px 24px rgba(255,50,120,.55),0 0 0 3px rgba(255,214,102,.7);color:#fff;text-align:center;animation:hrfBanner 2.2s cubic-bezier(.22,1.35,.48,1) forwards}
 .hrf-top-banner b{display:block;font:900 16px/1.3 var(--rf);text-shadow:0 2px 4px rgba(120,0,50,.45)}
 .hrf-top-banner span{display:block;font:800 12px/1.35 var(--rf);color:#fff9db;margin-top:2px}
 @keyframes hrfBanner{0%{transform:translate(-50%,-24px) scale(.82);opacity:0}14%{transform:translate(-50%,0) scale(1.04);opacity:1}22%{transform:translate(-50%,0) scale(1);opacity:1}82%{transform:translate(-50%,0) scale(1);opacity:1}100%{transform:translate(-50%,-14px) scale(.95);opacity:0}}

 /* 女王さまのへや：現在の王国ステータスシート */
 .qstat-wrap{margin:10px 0;padding:9px 10px;border-radius:16px;background:linear-gradient(180deg,#1e193b,#141129);border:2.5px solid #ffd666;box-shadow:0 3px 0 #b88424;color:#fff;text-align:left}
 .qstat-head{display:flex;align-items:center;justify-content:space-between;gap:6px;margin-bottom:7px;font-size:12px;font-weight:900;color:#ffe066}
 .qstat-head small{font-size:10px;font-weight:800;color:#cfc9ec}
 .qstat-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:5px}
 .qstat-item{background:rgba(255,255,255,.08);border:1.5px solid rgba(255,255,255,.15);border-radius:10px;padding:5px 7px;display:flex;align-items:center;justify-content:space-between;gap:4px;min-width:0}
 .qstat-item.is-up{background:linear-gradient(135deg,rgba(255,214,102,.24),rgba(126,247,190,.14));border-color:#ffd666}
 .qstat-item span{font-size:10px;font-weight:800;color:#d6d0f0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
 .qstat-item b{font-size:12px;font-weight:900;color:#fff;white-space:nowrap;font-variant-numeric:tabular-nums}
 .qstat-item.is-up b{color:#ffe47a}
 .qstat-up-tag{display:inline-block;margin-left:3px;padding:0 4px;border-radius:5px;background:#5fcf9f;color:#0e3822;font-size:8.5px;font-weight:900;vertical-align:1px}

 /* リザルト画面内のステータス上昇チップ */
 .resqueen-stats{display:flex;flex-wrap:wrap;gap:4px;margin-top:5px}
 .resqueen-stat{display:inline-flex;align-items:center;gap:3px;padding:2px 7px;border-radius:8px;background:#1d1838;border:1.5px solid #ffd666;color:#fff;font-size:10px;font-weight:900;font-variant-numeric:tabular-nums}
 .resqueen-stat em{font-style:normal;color:#7ef7be}
 .resqueen-lvbtn{display:block;width:100%;margin-top:5px;padding:5px 8px;border:1.5px solid #ffd666;border-radius:10px;background:linear-gradient(90deg,#1e193b,#2c2454);color:#ffe47a;font:900 11px var(--rf);cursor:pointer;text-align:center}
 .resqueen-lvbtn:active{transform:translateY(1px)}
 .resqueen-next{margin-top:5px;padding:4px 7px;border-radius:8px;background:rgba(30,25,59,.08);border:1px dashed rgba(154,82,126,.35);color:#744060;font-size:10px;font-weight:800;line-height:1.4;text-align:left}
 .resqueen-next b{color:#b83862}

 /* 女王さまのへや：次のLvメリット予告＆直近マイルストーン */
 .qnext-box{margin-top:8px;padding:7px 8px;border-radius:11px;background:rgba(255,214,102,.12);border:1.5px dashed rgba(255,214,102,.65)}
 .qnext-head{display:flex;align-items:center;justify-content:space-between;gap:6px;margin-bottom:5px;font-size:11px;font-weight:900;color:#ffe47a}
 .qnext-head em{font-style:normal;padding:1px 7px;border-radius:999px;background:rgba(255,255,255,.14);color:#fff;font-size:9.5px;font-weight:900}
 .qnext-head em.ready{background:linear-gradient(90deg,#ff9a3c,#ffd666);color:#3a1d00}
 .qnext-chips{display:flex;flex-wrap:wrap;gap:4px}
 .qnext-chip{display:inline-flex;align-items:center;gap:2px;padding:2px 6px;border-radius:7px;background:rgba(255,255,255,.11);border:1px solid rgba(255,255,255,.2);color:#f3f0ff;font-size:10px;font-weight:800;font-variant-numeric:tabular-nums}
 .qnext-chip b{color:#7ef7be}
 .qnext-chip.spec{background:linear-gradient(90deg,rgba(255,214,102,.28),rgba(255,130,180,.24));border-color:#ffd666;color:#fff7cc}
 .qroad-wrap{margin-top:7px;padding-top:7px;border-top:1px dashed rgba(255,255,255,.18)}
 .qroad-title{font-size:10.5px;font-weight:900;color:#cfc9ec;margin-bottom:4px}
 .qroad-list{display:flex;flex-direction:column;gap:3px}
 .qroad-item{display:flex;align-items:center;gap:6px;padding:4px 7px;border-radius:8px;background:rgba(255,255,255,.06);font-size:10.5px;font-weight:800;color:#e7e3fa}
 .qroad-lv{flex:0 0 auto;padding:1px 6px;border-radius:6px;background:rgba(255,214,102,.2);color:#ffe47a;font-size:10px;font-weight:900}
 .qroad-txt{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
 .qroad-rem{flex:0 0 auto;font-size:9.5px;font-weight:900;color:#9cf2c8;white-space:nowrap}
 .qparty-row{display:flex;align-items:center;gap:8px;padding:7px 8px;margin-bottom:8px;border-radius:11px;background:linear-gradient(135deg,rgba(99,179,237,.18),rgba(126,247,190,.12));border:1.5px solid rgba(126,247,190,.5)}
 .qparty-ico{flex:0 0 34px;height:34px;border-radius:10px;background:rgba(15,12,36,.75);border:1.5px solid #7ef7be;display:flex;align-items:center;justify-content:center;font-size:18px}
 .qparty-info{flex:1;min-width:0}
 .qparty-top{display:flex;align-items:baseline;justify-content:space-between;gap:6px;font-size:11.5px;font-weight:900;color:#fff}
 .qparty-top b{color:#7ef7be}
 .qparty-top small{font-size:9.5px;font-weight:800;color:#c9c4e6}
 .qparty-bar{height:6px;margin:4px 0 3px;border-radius:999px;background:rgba(255,255,255,.15);overflow:hidden}
 .qparty-bar i{display:block;height:100%;border-radius:999px;background:linear-gradient(90deg,#38bdf8,#4ade80)}
 .qparty-sub{display:flex;align-items:center;justify-content:space-between;gap:6px;font-size:9.5px;font-weight:800;color:#d6f5e6}
 /* === 絵本風（あたたかい紙・茶色インク・ステッチ枠）に上書き === */
 .qstat-wrap{background:linear-gradient(180deg,#fffaf0,#fff1d9);border:3px solid #e9b872;box-shadow:0 0 0 3px #fffdf6,0 0 0 5px #f3d3a0,0 5px 0 #d9a35c;color:#6b4226;border-radius:20px;padding:11px 12px}
 .qstat-head{color:#a8581f;font-size:13px;padding-bottom:6px;border-bottom:2px dashed #e9c48c}
 .qstat-head small{color:#a07a52}
 .qstat-item{background:#fffdf6;border:2px solid #f0d3a6;border-radius:12px;box-shadow:0 2px 0 #ecd0a0}
 .qstat-item.is-up{background:linear-gradient(135deg,#fff3c4,#e3f6d2);border-color:#f0b24a}
 .qstat-item span{color:#8a6440}
 .qstat-item b{color:#5b3418}
 .qstat-item.is-up b{color:#c2570a}
 .qstat-up-tag{background:#7bc47f;color:#fff}
 .qparty-row{background:linear-gradient(135deg,#fff0e0,#ffe7ee);border:2px solid #f3b9a0;box-shadow:0 2px 0 #eec4a8}
 .qparty-ico{background:#fffdf6;border:2px solid #f0a37f}
 .qparty-top{color:#6b4226}
 .qparty-top b{color:#d9573a}
 .qparty-top small{color:#a07a52}
 .qparty-bar{background:#f3e2c8;box-shadow:inset 0 1px 2px rgba(120,80,40,.2)}
 .qparty-bar i{background:linear-gradient(90deg,#ffb067,#ff8a5c)}
 .qparty-sub{color:#8a6440}
 .qnext-box{background:#fff8e6;border:2px dashed #e9b872}
 .qnext-head{color:#a8581f}
 .qnext-head em{background:#f7e3c0;color:#8a5a25}
 .qnext-head em.ready{background:linear-gradient(90deg,#ffb067,#ffd666);color:#5a2d00}
 .qnext-chip{background:#fffdf6;border:1.5px solid #efd2a4;color:#6b4226}
 .qnext-chip b{color:#4c9a5a}
 .qnext-chip.spec{background:linear-gradient(90deg,#fff0b8,#ffdfe6);border-color:#f0b24a;color:#7a3f10}
 .qroad-wrap{border-top:2px dashed #e9c48c}
 .qroad-title{color:#a8581f}
 .qroad-item{background:#fffdf6;color:#6b4226;border:1.5px solid #f3e0bd}
 .qroad-lv{background:#ffe3a8;color:#8a4a10}
 .qroad-rem{color:#4c9a5a}
 .resparty-sec{padding-bottom:6px;margin-bottom:6px;border-bottom:1.5px dashed rgba(255,150,185,.45)}
 .resparty-bar{height:7px;border-radius:999px;background:#e0f2fe;overflow:hidden;margin:3px 0}
 .resparty-bar i{display:block;height:100%;border-radius:999px;background:linear-gradient(90deg,#38bdf8,#34d399);transition:width .55s cubic-bezier(.22,1,.36,1)}
 .resparty-up{display:inline-block;padding:1px 7px;border-radius:999px;background:linear-gradient(90deg,#0ea5e9,#10b981);color:#fff;font-size:10px;font-weight:900;font-style:normal}
 .lvup-line.sec{margin-top:3px;padding:2px 6px;border-radius:6px;background:rgba(255,255,255,.1);color:#ffe885;font-size:10.5px;font-weight:900;letter-spacing:.04em}
 .lvup-line.sec.party{background:rgba(56,189,248,.18);color:#7ef7be}
 .lvup-dual-row{display:flex;flex-wrap:wrap;gap:5px;margin-top:3px}
 .lvup-dual-badge{display:inline-flex;align-items:center;gap:4px;padding:2px 8px;border-radius:999px;background:rgba(255,255,255,.12);border:1.5px solid rgba(255,214,102,.65);font-size:11px;font-weight:900;color:#fff}
 .lvup-dual-badge.party{border-color:#7ef7be;color:#d6f5e6}
 /* === レベルアップ画面：絵本風 === */
 #ov-lvup{background:rgba(120,70,40,.5)!important}
 #ov-lvup .card{background:linear-gradient(180deg,#fffaf0 0%,#fff0d6 100%)!important;color:#6b4226!important;border:3.5px solid #e9b872!important;border-radius:22px!important;box-shadow:0 0 0 3px #fffdf6,0 0 0 5px #f3d3a0,0 14px 30px rgba(110,60,20,.4)!important}
 #ov-lvup .card::before{border:2px dashed #ebc994;border-radius:17px}
 .lvup-head{border-bottom:2px dashed #e9c48c}
 .lvup-av{border:3px solid #f0b24a;background:#fff3d6;box-shadow:0 3px 0 #d9a35c;border-radius:16px}
 .lvup-kicker{color:#d9573a;text-shadow:none}
 .lvup-old{color:#b39370}
 .lvup-arr{color:#e59a3a}
 .lvup-new{color:#c2570a;text-shadow:0 2px 0 #fff,0 0 12px rgba(255,200,110,.8)}
 .lvup-delta{background:linear-gradient(90deg,#ffb067,#ffd666);color:#5a2d00}
 .lvup-banner{color:#8a4a1c;text-shadow:none}
 .lvup-log{background:#fffdf6;border:2px solid #f0d3a6;border-radius:14px}
 .lvup-line{color:#6b4226}
 .lvup-line .ll-txt b{color:#c2570a}
 .lvup-line.special .ll-txt b{color:#3f9150}
 .lvup-line.evolve .ll-txt b{color:#d6477f}
 .lvup-pill{background:#fff0c4;border:1.5px solid #f0b24a;color:#8a4a10}
 .lvup-more-btn{background:#fffdf6;border:2px solid #efd2a4;color:#6b4226;border-radius:12px}
 .lvup-more-btn:active{background:#fff0d0}
 .lvup-more-btn i{color:#d9573a}
 .lvup-sec-t{color:#a8581f}
 .lvup-cell{background:#fffdf6;border:2px solid #f0d3a6;border-radius:12px;box-shadow:0 2px 0 #ecd0a0}
 .lvup-cell.is-up{background:linear-gradient(135deg,#fff3c4,#e3f6d2);border-color:#f0b24a;box-shadow:0 2px 0 #e0a850}
 .lvup-cell .lc-k{color:#8a6440}
 .lvup-cell .lc-v b{color:#5b3418}
 .lvup-cell.is-up .lc-v b{color:#c2570a}
 .lvup-cell .lc-up{color:#3f9150}
 .lvup-next{color:#7a5430;background:#fff4dc;border:1.5px dashed #e9c48c}
 .lvup-next b{color:#c2570a}
 .lvup-ok{border:3px solid #fffdf6;background:linear-gradient(180deg,#ffb067,#ff8a5c);color:#fff;text-shadow:0 1px 0 rgba(150,60,20,.5);box-shadow:0 3px 0 #c9602f,0 -6px 12px #fff3dc;border-radius:16px}
 .lvup-line.sec{background:#ffe9bf;color:#8a4a10}
 .lvup-line.sec.party{background:#ffe0d2;color:#c2461f}
 .lvup-dual-badge{background:#fffdf6;border:2px solid #f0b24a;color:#6b4226}
 .lvup-dual-badge.party{border-color:#f3a082;color:#b8431f}

 /* === ハート（スタミナ）バー＆虹の魔法消費アニメーション＆回復モーダル === */
 .heart-bar{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:2px 0 8px;padding:7px 10px 7px 11px;border-radius:18px;background:linear-gradient(180deg,#fff9fc 0%,#ffe5f1 55%,#ffd3e8 100%);border:2.5px solid #ff82b2;box-shadow:0 4px 0 #eb9ec0,inset 0 2px 0 rgba(255,255,255,.95),0 6px 14px rgba(255,90,150,.18);cursor:pointer;position:relative;user-select:none;-webkit-tap-highlight-color:transparent;transition:transform .12s,box-shadow .12s}
 .heart-bar:active{transform:translateY(2px);box-shadow:0 2px 0 #eb9ec0,inset 0 2px 0 rgba(255,255,255,.95)}
 .heart-bar.low{background:linear-gradient(180deg,#fff2f5 0%,#ffd4e0 55%,#ffb8cc 100%);border-color:#ff3d74;box-shadow:0 4px 0 #d96488,inset 0 2px 0 rgba(255,255,255,.95),0 0 14px rgba(255,61,116,.32);animation:hbLowPulse 1.15s ease-in-out infinite alternate}
 .heart-bar.full{background:linear-gradient(180deg,#fffef5 0%,#ffe9f3 55%,#ffd8ec 100%);border-color:#ff6ba3;box-shadow:0 4px 0 #e58eb6,inset 0 2px 0 rgba(255,255,255,.98),0 0 14px rgba(255,150,190,.36);animation:hbFullGlow 1.9s ease-in-out infinite alternate}
 .heart-bar.inf{background:linear-gradient(135deg,#fff7d6 0%,#ffe3f4 50%,#e2f0ff 100%);border-color:#a855f7;box-shadow:0 4px 0 #9333ea,inset 0 2px 0 rgba(255,255,255,.98),0 0 16px rgba(168,85,247,.34)}
 @keyframes hbLowPulse{0%{transform:scale(1)}100%{transform:scale(1.015)}}
 @keyframes hbFullGlow{0%{box-shadow:0 4px 0 #e58eb6,inset 0 2px 0 rgba(255,255,255,.98),0 0 8px rgba(255,130,180,.28)}100%{box-shadow:0 4px 0 #e58eb6,inset 0 2px 0 rgba(255,255,255,.98),0 0 18px rgba(255,190,70,.52)}}
 .hb-hearts{display:flex;align-items:center;gap:4px;flex:1 1 auto;min-width:0}
 .hb-slot{position:relative;width:30px;height:28px;flex:0 0 auto;display:grid;place-items:center;transition:transform .24s cubic-bezier(.34,1.56,.64,1)}
 .hb-slot svg{width:30px;height:28px;display:block;overflow:visible}
 .hb-slot.on svg{filter:drop-shadow(0 2px 3px rgba(215,24,96,.38))}
 .hb-slot.off svg{opacity:.42;filter:drop-shadow(0 1px 0 rgba(255,255,255,.65))}
 .hb-slot.pop{animation:hbSlotPop .34s cubic-bezier(.34,1.56,.64,1)}
 @keyframes hbSlotPop{0%{transform:scale(1.26)}60%{transform:scale(.82)}100%{transform:scale(1)}}
 .hb-meta{display:flex;align-items:center;gap:6px;flex:0 0 auto}
 .hb-pill{min-width:58px;height:28px;padding:0 10px;border-radius:999px;background:linear-gradient(180deg,#7a2650,#521536);border:2px solid rgba(255,255,255,.88);box-shadow:inset 0 2px 4px rgba(0,0,0,.28),0 2px 0 rgba(255,255,255,.75);color:#fff;font:900 12.5px var(--rf);display:inline-flex;align-items:center;justify-content:center;gap:3px;font-variant-numeric:tabular-nums;white-space:nowrap}
 .hb-pill.max{background:linear-gradient(180deg,#ff5e9c,#d91e6b);color:#fffbe0}
 .hb-pill.over{background:linear-gradient(180deg,#8b5cf6,#5b21b6);color:#fef08a}
 .hb-pill.inf{background:linear-gradient(135deg,#ec4899,#8b5cf6);color:#fff7cc}
 .hb-pill.bump{animation:hbPillBump .36s cubic-bezier(.34,1.56,.64,1)}
 @keyframes hbPillBump{0%{transform:scale(1)}45%{transform:scale(1.22)}100%{transform:scale(1)}}
 .hb-plus{position:relative;width:30px;height:30px;border-radius:50%;background:linear-gradient(180deg,#ffe866 0%,#ffb703 70%,#e08e00 100%);border:2.2px solid #fff;box-shadow:0 3px 0 #c97800,0 4px 8px rgba(200,120,0,.28);color:#7a3800;font:900 18px/1 var(--rf);display:grid;place-items:center;flex:0 0 auto}
 .hb-dot{position:absolute;top:-3px;right:-3px;width:10px;height:10px;border-radius:50%;background:#ff2d55;border:2px solid #fff;display:none}
 .hb-dot.on{display:block;animation:hbLowPulse .85s ease-in-out infinite alternate}
 @media (max-width:360px){
  .heart-bar{padding:6px 8px;gap:5px}
  .hb-slot,.hb-slot svg{width:26px;height:24px}
  .hb-hearts{gap:3px}
  .hb-pill{min-width:50px;padding:0 8px;font-size:11.5px;height:26px}
  .hb-plus{width:27px;height:27px;font-size:16px}
 }
 .heart-bar.wide10 .hb-hearts{gap:2px}
 .heart-bar.wide10 .hb-slot,.heart-bar.wide10 .hb-slot svg{width:22px;height:20px}
 @media (max-width:360px){
  .heart-bar.wide10 .hb-slot,.heart-bar.wide10 .hb-slot svg{width:18px;height:17px}
 }
 /* 非ホーム画面用フローティング消費バー＆虹の魔法エフェクト層 */
 #heartConsumeFx{position:fixed;left:50%;top:max(62px,10.5vh);transform:translateX(-50%) scale(.88);opacity:0;z-index:94;pointer-events:none;width:min(90vw,336px);transition:opacity .16s ease,transform .22s cubic-bezier(.34,1.56,.64,1)}
 #heartConsumeFx.show{opacity:1;transform:translateX(-50%) scale(1)}
 #heartConsumeFx .heart-bar{margin:0;box-shadow:0 4px 0 #eb9ec0,inset 0 2px 0 rgba(255,255,255,.95),0 12px 28px rgba(45,12,56,.34)}
 #heartMagicLayer{position:fixed;inset:0;pointer-events:none;z-index:96;overflow:visible}
 .hm-anchor{position:fixed;left:0;top:0;width:0;height:0;pointer-events:none}
 .hm-aura{position:absolute;left:-50px;top:-50px;width:100px;height:100px;border-radius:50%;background:radial-gradient(circle,rgba(255,255,255,.98) 0%,rgba(110,234,255,.78) 32%,rgba(255,120,200,.46) 58%,rgba(255,255,255,0) 75%);animation:hmAura .84s cubic-bezier(.16,1,.3,1) forwards}
 @keyframes hmAura{0%{transform:scale(.22);opacity:0}20%{transform:scale(1.3);opacity:1}65%{transform:scale(2.05);opacity:.65}100%{transform:scale(2.7);opacity:0}}
 .hm-ring{position:absolute;left:-34px;top:-34px;width:68px;height:68px;border-radius:50%;border:3.5px solid rgba(255,255,255,.96);box-shadow:0 0 14px rgba(80,224,255,.95),0 0 22px rgba(255,110,195,.65);animation:hmRing .76s cubic-bezier(.16,1,.3,1) forwards}
 @keyframes hmRing{0%{transform:scale(.3);opacity:1}100%{transform:scale(2.3);opacity:0}}
 .hm-rainbow{position:absolute;left:-76px;top:-68px;width:152px;height:88px;overflow:visible;filter:drop-shadow(0 0 5px rgba(255,255,255,.98)) drop-shadow(0 3px 10px rgba(255,95,180,.48));animation:hmRbFade .92s ease-out forwards}
 .hm-rainbow path{fill:none;stroke-linecap:round;stroke-dasharray:200;stroke-dashoffset:200;animation:hmRbDraw .44s cubic-bezier(.22,1,.36,1) var(--rd,0s) forwards}
 @keyframes hmRbDraw{0%{stroke-dashoffset:200;opacity:.35}30%{opacity:1}100%{stroke-dashoffset:0;opacity:1}}
 @keyframes hmRbFade{0%{opacity:0;transform:scale(.8) translateY(8px)}16%{opacity:1;transform:scale(1) translateY(0)}74%{opacity:1;transform:scale(1.05) translateY(-5px)}100%{opacity:0;transform:scale(1.12) translateY(-12px)}}
 .hm-fly-heart{position:absolute;left:-18px;top:-17px;width:36px;height:34px;animation:hmFlyHeart .74s cubic-bezier(.22,1,.36,1) forwards}
 .hm-fly-heart svg{width:36px;height:34px;display:block;overflow:visible;filter:drop-shadow(0 0 8px rgba(255,255,255,.98)) drop-shadow(0 0 14px rgba(255,70,155,.85))}
 @keyframes hmFlyHeart{0%{transform:scale(1) translateY(0);opacity:1;filter:brightness(1)}36%{transform:scale(1.52) translateY(-16px);opacity:1;filter:brightness(1.65)}100%{transform:scale(.45) translateY(-44px);opacity:0;filter:brightness(2.1)}}
 .hm-spark{position:absolute;left:0;top:0;font-weight:900;line-height:1;color:var(--sc,#fff);-webkit-text-stroke:1.2px rgba(255,255,255,.9);paint-order:stroke fill;text-shadow:0 0 8px rgba(255,255,255,.98),0 0 12px var(--sc,#ff85c0);animation:hmSpark .84s cubic-bezier(.16,1,.3,1) var(--sd,0s) both}
 @keyframes hmSpark{0%{transform:translate(-50%,-50%) scale(.2) rotate(0deg);opacity:0}20%{opacity:1}72%{opacity:1}100%{transform:translate(calc(-50% + var(--dx,0px)),calc(-50% + var(--dy,-34px))) scale(1.2) rotate(var(--sr,90deg));opacity:0}}
 .hm-minus{position:absolute;left:0;top:-16px;transform:translateX(-50%);font:900 18px var(--rf);color:#ff226e;-webkit-text-stroke:4px #fff;paint-order:stroke fill;text-shadow:0 2px 10px rgba(255,50,125,.58);white-space:nowrap;animation:hmMinus .84s cubic-bezier(.22,1,.36,1) forwards}
 @keyframes hmMinus{0%{transform:translate(-50%,6px) scale(.6);opacity:0}26%{transform:translate(-50%,-20px) scale(1.2);opacity:1}74%{transform:translate(-50%,-42px) scale(1.04);opacity:1}100%{transform:translate(-50%,-54px) scale(.96);opacity:0}}
 #ov-heart{z-index:48;background:rgba(40,18,48,.66)!important;padding:14px!important;backdrop-filter:blur(3px);-webkit-backdrop-filter:blur(3px)}
 #ov-heart .card{width:min(92vw,360px)!important;max-width:360px!important;height:auto!important;max-height:min(88dvh,680px)!important;overflow-y:auto;border:3.5px solid #ff8fb3!important;border-radius:22px!important;box-shadow:0 0 0 3px #fff,0 14px 32px rgba(50,20,60,.4)!important;padding:15px 14px 13px!important;background:linear-gradient(180deg,#fffdf8,#fff1f6)!important}
 .heart-row{display:flex;justify-content:center;align-items:center;gap:6px;margin:6px 0 5px;line-height:1}
 .heart-row .hb-slot,.heart-row .hb-slot svg{width:34px;height:32px}
 .heart-row .h-extra{font-size:13.5px;font-weight:900;color:#fff;background:linear-gradient(180deg,#8b5cf6,#6d28d9);border:2px solid #fff;box-shadow:0 2px 6px rgba(109,40,217,.35);border-radius:999px;padding:3px 9px}
 .heart-stat{font-size:11.8px;font-weight:900;color:#7a3e58;margin:3px 0 8px;line-height:1.45}
 .heart-stat em{font-style:normal;color:#d82860;font-variant-numeric:tabular-nums}
 .heart-sec-lbl{font-size:10.5px;font-weight:900;color:#a84870;text-align:left;margin:2px 2px 5px;letter-spacing:.03em}
 .heart-opts{display:flex;flex-direction:column;gap:6px;margin-bottom:9px}
 .heart-opt{display:flex;align-items:center;justify-content:space-between;gap:8px;width:100%;padding:9px 11px;border-radius:14px;border:2px solid #ffd0df;background:#fff;color:var(--ink);font:800 12px var(--rf);cursor:pointer;text-align:left;box-shadow:0 3px 0 #f2c2d4}
 .heart-opt:active{transform:translateY(2px);box-shadow:none}
 .heart-opt:disabled{opacity:.48;cursor:default;transform:none}
 .heart-opt.free{background:linear-gradient(180deg,#f0fff7,#d8fae8);border-color:#78d9a8;box-shadow:0 3px 0 #5ec290}
 .heart-opt.best{background:linear-gradient(180deg,#fff9e6,#ffefc2);border-color:#ffbe44;box-shadow:0 3px 0 #d99520}
 .heart-opt.shop{background:linear-gradient(135deg,#fff5fb,#ffe2f2 55%,#fff4cc);border-color:#ff78b0;box-shadow:0 3px 0 #d85a90}
 .heart-opt.short{background:#fff8fb;border-style:dashed;border-color:#e5a8c0;box-shadow:0 2px 0 #e5c6d4}
 .heart-opt b{display:block;font-size:12.5px;color:#5a2844}
 .heart-opt small{display:block;font-size:10px;font-weight:700;color:#8a5d74;margin-top:1px}
 .heart-opt .hp-cost{flex:0 0 auto;padding:4px 9px;border-radius:999px;background:#fff1d6;border:1.5px solid #e6b873;color:#7a4400;font-size:11px;font-weight:900;white-space:nowrap}
 .heart-opt.free .hp-cost{background:#22a06b;border-color:#15803d;color:#fff}
 .heart-opt.shop .hp-cost{background:linear-gradient(180deg,#ff6fa5,#e03e7c);border-color:#fff;color:#fff}
 .heart-opt.short .hp-cost{background:linear-gradient(180deg,#ffe082,#ffab40);border-color:#fff;color:#5a2d00}
 .heart-rest-box{text-align:left;padding:9px 11px;margin:0 0 9px;border-radius:14px;background:linear-gradient(180deg,#f4fbff,#eaf5ff);border:2px solid #b5dcfa;box-shadow:0 2px 0 #c9e4fa}
 .heart-rest-head{font-size:12px;font-weight:900;color:#1d5c8c;margin-bottom:3px;display:flex;align-items:center;justify-content:space-between;gap:6px}
 .heart-rest-desc{font-size:10.5px;font-weight:700;color:#3d6888;line-height:1.45;margin-bottom:7px}
 .heart-notify-btn{display:flex;align-items:center;justify-content:center;gap:6px;width:100%;padding:8px 10px;border-radius:12px;border:2px solid #fff;background:linear-gradient(180deg,#4eb5ff,#2684e5);color:#fff;font:900 12px var(--rf);box-shadow:0 3px 0 #1b60b0;cursor:pointer}
 .heart-notify-btn:active{transform:translateY(2px);box-shadow:none}
 .heart-notify-btn.done{background:linear-gradient(180deg,#eefbf3,#d6f5e3);border-color:#7fd4a4;color:#14683b;box-shadow:none;cursor:default}
 .heart-tip{font-size:10.2px;font-weight:800;color:#9a5876;background:#fff7fa;border:1.5px dashed #ffc4d8;border-radius:10px;padding:6px 8px;margin-bottom:9px;line-height:1.45}
 /* 渋滞画面：残り個数バナー＆ショップ導線 */
 .jam-left-banner{margin:4px 0 7px;padding:7px 10px;border-radius:13px;background:linear-gradient(135deg,#fff6e0,#ffe8f0);border:2px solid #ffb347;color:#7a3800;font:900 12.5px/1.35 var(--rf);text-align:center;box-shadow:0 2px 6px rgba(255,140,60,.16)}
 .jam-left-banner b{font-size:15px;color:#d6225a}
 .jam-left-banner.hot{background:linear-gradient(135deg,#ffe9ef,#fff4cc);border-color:#ff4d7d;color:#a0143c;animation:hbLowPulse .95s ease-in-out infinite alternate}
 .jam-shop-cta{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:7px 0 4px;padding:7px 10px;border-radius:13px;background:linear-gradient(135deg,#fff9dc,#ffeff7);border:2px solid #ffcf5c;text-align:left}
 .jam-shop-cta div{min-width:0;flex:1;font-size:10.5px;font-weight:800;color:#7a4400;line-height:1.35}
 .jam-shop-cta div b{display:block;font-size:11.5px;color:#a83400}
 .jam-shop-cta button{flex:0 0 auto;padding:6px 10px;border:2px solid #fff;border-radius:11px;background:linear-gradient(180deg,#ffcf4a,#ff9632);color:#5a2a00;font:900 11px var(--rf);box-shadow:0 2px 0 #c97010;cursor:pointer;white-space:nowrap}
 .jam-shop-cta button:active{transform:translateY(1px);box-shadow:none}

 /* === Phase 3: サブ画面共通HUD・報酬フライ演出・出撃じゅんびシート === */
 #subResHud{position:fixed;left:46%;top:max(1px,calc(env(safe-area-inset-top,0px) - 34px));transform:translateX(-50%);z-index:25;display:none;align-items:center;gap:4px;pointer-events:auto}
 #subResHud.on{display:inline-flex}
 .subres-btn{display:inline-flex;align-items:center;gap:3px;padding:3px 8px;border-radius:999px;border:2px solid #fff;background:linear-gradient(180deg,#fffef8,#fff1d4);box-shadow:0 2px 0 rgba(160,110,70,.24),0 3px 8px rgba(70,40,65,.14);color:#6e3f00;font:900 11px/1.1 var(--rf);cursor:pointer;white-space:nowrap;font-variant-numeric:tabular-nums;transition:transform .12s}
 .subres-btn:active{transform:translateY(1px)}
 .subres-btn.heart{background:linear-gradient(180deg,#fff5f9,#ffd9e9);color:#b82058}
 .subres-btn.heart.low{border-color:#ff4d7d;color:#a0143c}
 @media (max-width:365px){
  .subres-btn{padding:3px 6px;font-size:10px}
 }
 /* 報酬フライ粒子＆HUDバウンス */
 .fly-tok{position:fixed;left:0;top:0;z-index:98;pointer-events:none;font-size:22px;line-height:1;filter:drop-shadow(0 3px 6px rgba(60,20,50,.35));will-change:transform,opacity}
 .fly-tok svg{width:24px;height:22px;display:block;overflow:visible}
 .hud-bump{animation:hudBumpPop .36s cubic-bezier(.34,1.56,.64,1)!important}
 @keyframes hudBumpPop{0%{transform:scale(1)}45%{transform:scale(1.18);filter:brightness(1.15)}100%{transform:scale(1);filter:brightness(1)}}
 /* 出撃じゅんびシート（高難度・遠征・きょうのチャレンジ） */
 #ov-prep{z-index:47;background:rgba(40,18,48,.66)!important;padding:14px!important;backdrop-filter:blur(3px);-webkit-backdrop-filter:blur(3px)}
 #ov-prep .card{width:min(92vw,356px)!important;max-width:356px!important;height:auto!important;max-height:min(86dvh,560px)!important;border:3.5px solid #ff9ec4!important;border-radius:22px!important;box-shadow:0 0 0 3px #fff,0 14px 32px rgba(50,20,60,.4)!important;padding:16px 14px 14px!important;background:linear-gradient(180deg,#fffdf8,#fff2f7)!important;text-align:center}
 #ov-prep .cfrow .big{height:50px;padding:0 8px;display:flex;align-items:center;justify-content:center;gap:5px;white-space:nowrap;font-size:15px}
 .prep-badge{display:inline-flex;align-items:center;gap:4px;padding:3px 11px;border-radius:999px;background:linear-gradient(180deg,#ff6da5,#e23878);color:#fff;font:900 11px var(--rf);margin-bottom:5px;box-shadow:0 2px 0 #b8245a}
 .prep-badge.exp{background:linear-gradient(180deg,#ffb830,#e08600);box-shadow:0 2px 0 #a86000}
 .prep-badge.daily{background:linear-gradient(180deg,#38bdf8,#0284c7);box-shadow:0 2px 0 #0369a1}
 .prep-title{font:900 17px/1.25 var(--rf);color:#5c2444;margin:2px 0 3px}
 .prep-sub{font:800 11.5px/1.35 var(--rf);color:#8d5a74;margin:0 0 10px}
 .prep-stats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin-bottom:10px}
 .prep-stat{background:#fff;border:2px solid #f5d2e2;border-radius:13px;padding:7px 4px;box-shadow:0 2px 0 #efd0df}
 .prep-stat small{display:block;font-size:9.5px;font-weight:800;color:#96647d;margin-bottom:2px}
 .prep-stat b{display:block;font-size:13px;font-weight:900;color:#5a2442;white-space:nowrap}
 .prep-hearts{display:flex;align-items:center;justify-content:center;gap:5px;padding:6px 10px;border-radius:14px;background:#fff5f9;border:1.5px solid #ffd0e2;margin-bottom:11px}
 .prep-hearts .hb-slot,.prep-hearts .hb-slot svg{width:24px;height:22px}
 .heart-bar .hb-slot,.heart-bar .hb-slot svg{width:22px;height:21px}
 .heart-row .hb-slot,.heart-row .hb-slot svg{width:30px;height:28px}
 .prep-hearts .ph-cost{margin-left:4px;padding:2px 8px;border-radius:999px;background:#7a2650;color:#fff;font:900 11px var(--rf);white-space:nowrap}
 .prep-hearts .ph-cost.zero{background:#dc2626}
 .prep-skip{display:inline-flex;align-items:center;justify-content:center;gap:6px;margin-top:9px;font:800 11px var(--rf);color:#8a5d74;cursor:pointer;user-select:none}
 .prep-skip input{width:15px;height:15px;accent-color:#ff5c93;margin:0}
 /* インフォメーション・アップデート通知モーダル（一目で閉じる場所がわかる設計） */
 #ov-info{z-index:49;background:rgba(36,16,46,.72)!important;padding:14px!important;backdrop-filter:blur(4px);-webkit-backdrop-filter:blur(4px)}
 #ov-info .card{position:relative;display:flex;flex-direction:column;width:min(92vw,372px)!important;max-width:372px!important;height:auto!important;max-height:min(82dvh,600px)!important;border:3.5px solid #ff8cb8!important;border-radius:22px!important;box-shadow:0 0 0 3px #fff,0 16px 36px rgba(40,14,52,.48)!important;padding:14px 14px 14px!important;background:linear-gradient(180deg,#fffef9,#fff2f8)!important;text-align:left;overflow:hidden!important}
 .info-head{display:flex;align-items:center;justify-content:space-between;gap:8px;padding-bottom:8px;border-bottom:2px dashed #f5cde0;flex:0 0 auto}
 .info-badge{display:inline-flex;align-items:center;gap:5px;padding:4px 11px;border-radius:999px;background:linear-gradient(180deg,#ff5e9c,#d91e6b);color:#fff;font:900 11.5px var(--rf);box-shadow:0 2px 0 #a81450}
 .info-badge.done{background:linear-gradient(180deg,#34d399,#059669);box-shadow:0 2px 0 #047857}
 .info-x{flex:0 0 auto;width:34px;height:34px;border-radius:50%;border:2.5px solid #fff;background:linear-gradient(180deg,#ffe6f0,#ffc4dc);color:#a81c54;font:900 17px/1 var(--rf);display:grid;place-items:center;cursor:pointer;box-shadow:0 2px 0 #e09ab8}
 .info-x:active{transform:translateY(2px);box-shadow:none}
 .info-body{flex:1 1 auto;min-height:0;overflow-y:auto;-webkit-overflow-scrolling:touch;padding:10px 2px 8px}
 .info-hl{font:900 14.5px/1.38 var(--rf);color:#6e1f44;margin:0 0 8px}
 .info-ul{margin:0;padding-left:18px;font:700 12px/1.55 var(--rf);color:#4f2e42}
 .info-ul li{margin-bottom:6px}
 .info-note{margin-top:8px;padding:6px 9px;border-radius:10px;background:#fff8e6;border:1.5px dashed #f0c978;font:800 10.5px/1.4 var(--rf);color:#8a5600}
 .info-foot{flex:0 0 auto;display:flex;flex-direction:column;gap:7px;padding-top:8px;border-top:2px solid #f7d6e6}
 .info-foot .big{margin:0!important;height:48px;font-size:15px}
 .info-foot .big.sec{height:42px;font-size:13.5px}
`;
  document.head.appendChild(st);
})();

/* ================= 画面の部品を追加（index.html は変更不要） ================= */
const TALK_LIKE_KEY = 'antflow-talk-likes-v1';
const TALK_LIKE_API = 'https://antflow.hiroshi-artcast.workers.dev/like-talk';
function loadTalkLikes() {
  try { return new Set(JSON.parse(localStorage.getItem(TALK_LIKE_KEY) || '[]')); } catch (e) { return new Set(); }
}
function toggleTalkLike(text) {
  const s = loadTalkLikes();
  let liked = false;
  if (s.has(text)) {
    s.delete(text);
    liked = false;
  } else {
    s.add(text);
    liked = true;
  }
  try { localStorage.setItem(TALK_LIKE_KEY, JSON.stringify([...s].slice(-500))); } catch (e) {}
  return liked;
}
function handleTalkLikeClick(e) {
  const lb = e.target.closest('.restalk-like');
  if (!lb || !lb.dataset.talk) return false;
  Sound.tap();
  const t = lb.dataset.talk;
  const liked = toggleTalkLike(t);
  lb.classList.toggle('on', liked);
  lb.textContent = liked ? '♥ いいね' : '♡';
  toast(liked ? '♥ セリフにいいね！したよ' : 'いいねを取り消したよ');
  fetch(TALK_LIKE_API, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ talk: t, delta: liked ? 1 : -1 })
  }).catch(() => {});
  return true;
}
(function buildMetaUI() {
  $('header').insertBefore((() => { const d = document.createElement('div'); d.className = 'coin'; d.id = 'coinPill'; d.innerHTML = '<i>🪙</i><b id="coinTxt">0</b><em class="coin-plus" aria-hidden="true">＋</em>'; return d; })(), $('#bAlbum'));
  $('header').insertBefore((() => { const b = document.createElement('button'); b.className = 'ib'; b.id = 'bHome'; b.setAttribute('aria-label', 'ホーム'); b.textContent = '🏠'; return b; })(), $('#bAlbum'));
  const tt = document.createElement('span'); tt.id = 'timeTxt'; $('.prog').appendChild(tt);
  const hfb = document.createElement('button'); hfb.type = 'button'; hfb.className = 'hud-fb'; hfb.id = 'bHudFb'; hfb.setAttribute('aria-label', '要望・不具合報告'); hfb.innerHTML = '<b>!</b>報告<i class="qdot"></i>'; $('.prog').appendChild(hfb);
  const lts = document.createElement('small'); lts.id = 'lvTalkSub'; $('.lv').appendChild(lts);
  document.body.appendChild($('#toast'));
  $('#bUndo').insertAdjacentHTML('beforeend', '<em class="price" id="pUndo"></em>');
  $('#bHint').insertAdjacentHTML('beforeend', '<em class="price" id="pHint"></em>');
  $('footer').insertAdjacentHTML('beforeend', '<button class="fb" id="bScan"><span>🔍</span><small>✓全部みる</small><em class="price" id="pScan"></em></button>');
  // === ホーム画面の1画面完結＋下部5タブ固定レイアウト構築 ===
  const titleCard = $('#ov-title .card');
  const titlePs = [...titleCard.querySelectorAll(':scope > p')];
  if (titlePs[0]) titlePs[0].classList.add('home-catch');
  if (titlePs[1]) {
    titlePs[1].classList.add('home-fine');
    titlePs[1].textContent = '★はクリアタイムで決まるよ・ゆっくりでもOK・何手でも戻せる';
  }
  const bPlayEl = $('#bPlay');
  const bTitleHelpEl = $('#bTitleHelp');
  const bTitleAlbumEl = $('#bTitleAlbum');
  const bTitleDevEl = $('#bTitleDev');
  const ttlEl = $('#ttl');
  if ($('#loadCv')) $('#loadCv').insertAdjacentHTML('beforebegin', '<img class="af-load-ant" src="assets/ant-jelly.png?v=20261124b" alt="ありんこ隊が準備中">');
  const setBtn = $('#bSet');
  if (setBtn && !$('#setUpdDot')) setBtn.insertAdjacentHTML('beforeend', '<em class="dot" id="setUpdDot"></em>');

  // Zone 1: 固定トップHUD（全タブ共通）
  const homeHud = document.createElement('div');
  homeHud.className = 'home-hud';
  homeHud.innerHTML =
    '<div class="home-hud-top">' +
      '<div class="tinfo" id="titleInfo"></div>' +
      '<button type="button" class="hud-set-btn" id="bHudSet" aria-label="せってい">⚙️<em class="dot" id="hudSetDot"></em></button>' +
    '</div>' +
    '<div class="heart-bar" id="homeHeartBar" role="button" tabindex="0" aria-label="ハート（スタミナ）を開く">' +
      '<div class="hb-hearts" id="homeHeartSlots"></div>' +
      '<div class="hb-meta">' +
        '<span class="hb-pill max" id="homeHeartPill">✨ MAX</span>' +
        '<span class="hb-plus" aria-hidden="true">＋<em class="hb-dot" id="homeHeartDot"></em></span>' +
      '</div>' +
    '</div>';

  // Zone 2: 5タブ切替ボディ
  const homeBody = document.createElement('div');
  homeBody.className = 'home-body';
  homeBody.innerHTML =
    '<div class="home-pane on" data-tab="home" id="homePaneHome">' +
      '<div id="homeTopAlerts"></div>' +
      '<div class="home-stage">' +
        '<div class="af-hero" id="afHero"><div class="af-hero-bg"></div><div class="af-hero-sparkles"><span>✦</span><span>✧</span><span>✦</span></div><img class="af-hero-ant" id="afHeroAnt" src="assets/ant-mascot.png?v=20261124b" alt="ありんこ隊"><div class="af-hero-bubble" id="afHeroBubble"></div></div>' +
        '<div class="home-side left">' +
          '<button type="button" class="home-qbtn" id="bQMis"><i>📋</i><span>ミッション</span><em class="qbadge" id="qMisBadge"></em></button>' +
          '<button type="button" class="home-qbtn" id="bQBingo"><i>🎯</i><span>ビンゴ</span><em class="qbadge" id="qBingoBadge"></em></button>' +
        '</div>' +
        '<div class="home-side right">' +
          '<button type="button" class="home-qbtn queen" id="bQQueen"><i>👑</i><span>女王さま</span><em class="qbadge" id="qQueenBadge"></em></button>' +
          '<button type="button" class="home-qbtn shop" id="bQShop"><i>🛒</i><span>おみせ</span></button>' +
        '</div>' +
        '<div id="homeDailyChip" class="daily-chip"></div>' +
      '</div>' +
      '<div class="home-main-cta" id="homeMainCta">' +
        '<div id="homeNextGoal" class="ngoal"></div>' +
        '<div class="home-cta-row" id="homeCtaRow">' +
          '<button type="button" class="home-cta-side" id="bCtaSkin"><i>🎀</i><span>きせかえ</span><em class="qbadge" id="ctaSkinBadge"></em></button>' +
          '<button type="button" class="home-cta-side rank" id="bCtaRank"><i>🏆</i><span>ランキング</span></button>' +
        '</div>' +
      '</div>' +
    '</div>' +
    '<div class="home-pane" data-tab="colony" id="homePaneColony">' +
      '<button type="button" class="tab-hero-card party" id="bTabQueenOpen"></button>' +
      '<div class="home-sec" id="homeSecColony">' +
        '<div class="home-sec-h"><span>👑 育成・ごほうび</span><small>コロニー</small></div>' +
        '<div class="mrow">' +
          '<button type="button" id="bMQueen"><i>👑</i>女王さま<em class="dot" id="queenDot"></em></button>' +
          '<button type="button" id="bMMis"><i>📋</i>ミッション<em class="dot" id="misDot"></em></button>' +
          '<button type="button" id="bMBingo"><i>🎯</i>ビンゴ<em class="dot" id="bingoDot"></em></button>' +
          '<button type="button" id="bMSkin"><i>🎀</i>きせかえ</button>' +
        '</div>' +
      '</div>' +
      '<div class="home-sec" id="homeSecStatus">' +
        '<div class="hub" id="homeHub"></div>' +
      '</div>' +
    '</div>' +
    '<div class="home-pane" data-tab="play" id="homePanePlay">' +
      '<div class="home-sec" id="homeSecPlay">' +
        '<div class="home-sec-h"><span>🎮 いろんなあそび</span><small>ランキング・遠征・ミニゲーム</small></div>' +
        '<div id="homePlaySlot">' +
          '<div class="home-mode-row">' +
            '<button type="button" class="home-mode-btn" id="bTitleExp"><b>🏕️ ひだまり遠征</b><small>バフを重ねて3連戦！</small></button>' +
            '<button type="button" class="home-mode-btn" id="bTitleArcade"><b>🎮 ミニゲーム集</b><small>6種類の息抜きあそび</small></button>' +
          '</div>' +
        '</div>' +
      '</div>' +
    '</div>' +
    '<div class="home-pane" data-tab="create" id="homePaneCreate">' +
      '<button type="button" class="tab-hero-card album" id="bTabAlbumOpen">' +
        '<div><div class="thc-title">📒 完成アルバム</div><div class="thc-sub" id="tabAlbumSub">あつめた絵を見る</div></div>' +
        '<span class="thc-go">ひらく ▶</span>' +
      '</button>' +
      '<div class="home-sec" id="homeSecCreate">' +
        '<div class="home-sec-h"><span>🎨 つくる・おんがく</span><small>投稿・BGM</small></div>' +
        '<div class="mrow-sub" id="homeCreateRow"></div>' +
        '<div id="homeNoticeSlot"></div>' +
      '</div>' +
    '</div>' +
    '<div class="home-pane" data-tab="more" id="homePaneMore">' +
      '<button type="button" class="tab-hero-card shop" id="bTabShopOpen">' +
        '<div><div class="thc-title">🛒 コインショップ</div><div class="thc-sub" id="tabShopSub">お得なパック・アイテム</div></div>' +
        '<span class="thc-go">ひらく ▶</span>' +
      '</button>' +
      '<div id="homePushSlot"></div>' +
      '<div class="home-sec" id="homeSecUtil">' +
        '<div class="home-sec-h"><span>⚙️ ガイド・せってい</span><small>ヘルプ・ご意見</small></div>' +
        '<div class="home-util-row" id="homeUtilRow"></div>' +
        '<button class="big mint" id="bTitleA2hs" style="display:none">📲 ホーム画面に追加して広く遊ぶ</button>' +
      '</div>' +
      '<div id="homeFooterVer"><div class="upd-bar" id="homeUpdateBox"></div></div>' +
    '</div>';

  // Zone 3: 下部5タブ固定ナビバー
  const homeTabBar = document.createElement('nav');
  homeTabBar.id = 'homeTabBar';
  homeTabBar.setAttribute('aria-label', 'メインメニュー');
  homeTabBar.innerHTML =
    '<button type="button" class="htab on" data-tab="home"><i>🏠</i><span>ホーム</span></button>' +
    '<button type="button" class="htab" data-tab="colony"><i>👑</i><span>育成</span><em class="tbadge" id="tabBadgeColony"></em></button>' +
    '<button type="button" class="htab" data-tab="play"><i>🎮</i><span>あそび</span><em class="tbadge" id="tabBadgePlay"></em></button>' +
    '<button type="button" class="htab" data-tab="create"><i>🎨</i><span>ずかん</span></button>' +
    '<button type="button" class="htab" data-tab="more"><i>⚙️</i><span>その他</span><em class="tbadge" id="tabBadgeMore"></em></button>';

  titleCard.innerHTML = '<h2 class="home-h2">🏠 ホーム</h2>';
  titleCard.appendChild(homeHud);
  titleCard.appendChild(homeBody);
  titleCard.appendChild(homeTabBar);

  if (ttlEl && $('#afHero')) $('#afHero').appendChild(ttlEl);
  if (titlePs[0] && $('#homePaneHome')) $('#homePaneHome').insertBefore(titlePs[0], $('#homeMainCta'));
  if (titlePs[1] && $('#homePaneHome')) $('#homePaneHome').appendChild(titlePs[1]);
  if (bPlayEl && $('#homeCtaRow')) $('#homeCtaRow').insertBefore(bPlayEl, $('#bCtaRank'));

  // アルバム・ショップを育成タブの3×2グリッドへ統合
  const mrowEl = $('.mrow');
  if (mrowEl) {
    if (bTitleAlbumEl) {
      bTitleAlbumEl.className = 'tile-album';
      bTitleAlbumEl.innerHTML = '<i>📒</i>アルバム';
      mrowEl.appendChild(bTitleAlbumEl);
    }
    mrowEl.insertAdjacentHTML('beforeend', '<button type="button" class="tile-shop" id="bMShop"><i>🛒</i>ショップ<em class="tile-tag dev-only">テスト可</em></button>');
  }
  const utilRow = $('#homeUtilRow');
  if (utilRow) {
    if (bTitleHelpEl) {
      bTitleHelpEl.className = 'home-util-btn';
      bTitleHelpEl.innerHTML = '📖 あそびかた';
      utilRow.appendChild(bTitleHelpEl);
    }
    utilRow.insertAdjacentHTML('beforeend',
      '<button type="button" class="home-util-btn" id="bTitleSet">⚙️ せってい</button>' +
      '<button type="button" class="home-util-btn" id="bTitleFeedback">💬 要望・不具合</button>'
    );
  }
  if (bTitleDevEl && $('#homeSecUtil')) $('#homeSecUtil').appendChild(bTitleDevEl);

  // 下部5タブ切替＆ホームクイック導線
  window.AF_switchHomeTab = function (tab) {
    const t = tab || 'home';
    document.querySelectorAll('#homeTabBar .htab').forEach(b => b.classList.toggle('on', b.dataset.tab === t));
    document.querySelectorAll('#ov-title .home-pane').forEach(p => p.classList.toggle('on', p.dataset.tab === t));
  };
  homeTabBar.addEventListener('click', e => {
    const b = e.target.closest('.htab[data-tab]');
    if (!b) return;
    Sound.init(); Sound.tap();
    window.AF_switchHomeTab(b.dataset.tab);
  });
  const wireClick = (sel, fn) => { const el = $(sel); if (el) el.addEventListener('click', fn); };
  wireClick('#bHudSet', () => { Sound.init(); Sound.tap(); G.fromTitle = true; showOv('settings'); });
  wireClick('#bQMis', () => { Sound.init(); Sound.tap(); openMissions('title'); });
  wireClick('#bQBingo', () => { Sound.init(); Sound.tap(); openBingo('title'); });
  wireClick('#bQQueen', () => { Sound.init(); Sound.tap(); openColony('title'); });
  wireClick('#bQShop', () => { Sound.init(); Sound.tap(); openShop('title'); });
  wireClick('#bCtaSkin', () => { Sound.init(); Sound.tap(); openSkins('title'); });
  wireClick('#bCtaRank', () => { Sound.init(); Sound.tap(); if (typeof window.AF_openRanking === 'function') window.AF_openRanking('weekly', 'title'); else window.AF_switchHomeTab('play'); });
  wireClick('#bTabQueenOpen', () => { Sound.init(); Sound.tap(); openColony('title'); });
  wireClick('#bTabAlbumOpen', () => { Sound.init(); Sound.tap(); openAlbum(true); });
  wireClick('#bTabShopOpen', () => { Sound.init(); Sound.tap(); openShop('title'); });

  $('#titleInfo').addEventListener('click', e => {
    const t = e.target.closest('button[data-hub]');
    if (!t) return;
    Sound.tap();
    if (t.dataset.hub === 'queen') openColony('title');
    else if (t.dataset.hub === 'mis') openMissions('title');
    else if (t.dataset.hub === 'bingo') openBingo('title');
    else if (t.dataset.hub === 'shop') openShop('title');
    else if (t.dataset.hub === 'skin') openSkins('title');
    else if (t.dataset.hub === 'heart') openHeartModal({ retOv: 'title' });
  });
  $('#homeHub').addEventListener('click', e => {
    const t = e.target.closest('button[data-hub]');
    if (!t) return;
    Sound.tap();
    const act = t.dataset.hub;
    if (act === 'toggle') {
      const hub = $('#homeHub');
      hub.classList.toggle('open');
      const lbl = t.querySelector('span');
      if (lbl) lbl.textContent = hub.classList.contains('open') ? '📊 くわしい進行状況をとじる' : (hub.dataset.summary || '📊 コロニー・進行状況をもっと見る');
    } else if (act === 'queen') openColony('title');
    else if (act === 'mis') openMissions('title');
    else if (act === 'album') openAlbum(true);
    else if (act === 'skin') openSkins('title');
    else if (act === 'bingo') openBingo('title');
    else if (act === 'shop') openShop('title');
  });

  // === リザルト画面の整理レイアウト構築 ===
  const clearCard = $('#ov-clear .card');
  if (clearCard && $('#clearTitle') && $('#clearLv')) {
    const ch = document.createElement('div'); ch.className = 'af-clear-head';
    ch.innerHTML = '<div class="af-clear-stage sc-jump" id="clearStage" role="button" tabindex="0" aria-label="よろこぶアリさん"><div class="af-clear-aura"></div><div class="af-clear-deco" id="clearDeco"><span>⭐</span><span>✦</span><span>🍬</span></div><img class="af-clear-ant" id="clearAntImg" src="assets/ant-clear.png?v=20261128o" alt="クリア！"></div><div class="af-clear-titles"></div>';
    clearCard.insertBefore(ch, $('#clearTitle'));
    const ct = ch.querySelector('.af-clear-titles');
    ct.appendChild($('#clearTitle')); ct.appendChild($('#clearLv'));
    ct.insertAdjacentHTML('beforeend', '<span class="af-clear-tag" id="clearSceneTag">🌟 ばんざいジャンプ！</span>');
    const stg = $('#clearStage');
    const cheerTap = () => {
      if (!stg) return;
      stg.classList.remove('hop'); void stg.offsetWidth; stg.classList.add('hop');
      clearTimeout(stg._hopT);
      stg._hopT = setTimeout(() => stg.classList.remove('hop'), 460);
      const sc = G.curClearScene || CLEAR_SCENES[0];
      if (sc && (sc.id === 'cracker' || sc.id === 'parade')) Sound.boom();
      else if (sc && (sc.id === 'trophy' || sc.id === 'pyramid')) Sound.starPing(2);
      else if (sc && (sc.id === 'queen' || sc.id === 'feast' || sc.id === 'tea')) Sound.albumIn();
      else Sound.starPing(Math.floor(Math.random() * 5));
      haptic(12);
      const r = stg.getBoundingClientRect();
      Fx.burst(r.left + r.width / 2, r.top + r.height * 0.45, 22, 240, ['star', 'dot', 'conf'], sc && sc.cols);
    };
    if (stg) {
      stg.addEventListener('click', cheerTap);
      stg.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); cheerTap(); } });
    }
  }
  $('#clearName').insertAdjacentHTML('afterend', '<p class="csay" id="clearSay"></p>');
  $('#clearStars').insertAdjacentHTML('afterend',
    '<p class="ctime" id="clearTime"></p>' +
    '<div id="clearTimeDetail"></div>' +
    '<div class="res-chal" id="resChallengeBox"></div>' +
    '<div id="clearEarlyNext"></div>' +
    '<div id="resMissionBar" class="res-mis-bar" style="display:none"></div>' +
    '<div id="resPills">' +
      '<button type="button" class="res-pill reward restot" id="resPillReward" data-rp="reward">' +
        '<div class="res-pill-top"><span class="rp-main">🪙 +<b id="resTotal">0</b></span><i class="res-pill-arr">▾</i></div>' +
        '<div class="res-pill-sub" id="resPillRewardSub">🍬 +0 · 内訳</div>' +
      '</button>' +
      '<button type="button" class="res-pill" id="resPillGrowth" data-rp="growth">' +
        '<div class="res-pill-top"><span class="rp-main">👑 <span id="resPillGrowthTxt">成長</span><em class="res-pill-badge" id="resPillGrowthBadge"></em></span><i class="res-pill-arr">▾</i></div>' +
        '<div class="res-pill-sub" id="resPillGrowthSub">タップで詳細</div>' +
      '</button>' +
      '<button type="button" class="res-pill" id="resPillTalk" data-rp="talk">' +
        '<div class="res-pill-top"><span class="rp-main">💬 セリフ<em class="res-pill-badge" id="resPillTalkBadge"></em></span><i class="res-pill-arr">▾</i></div>' +
        '<div class="res-pill-sub" id="resPillTalkSub">ビンゴ・セリフ</div>' +
      '</button>' +
      '<button type="button" class="res-pill" id="resPillMore" data-rp="more">' +
        '<div class="res-pill-top"><span class="rp-main">📒 <span id="resPillMoreTxt">アルバム</span><em class="res-pill-badge" id="resPillMoreBadge"></em></span><i class="res-pill-arr">▾</i></div>' +
        '<div class="res-pill-sub" id="resPillMoreSub">評価・シェア</div>' +
      '</button>' +
    '</div>' +
    '<div id="resDrawer">' +
      '<div class="res-panel" id="resPanelReward" data-rpanel="reward">' +
        '<div class="res-panel-h"><span>🪙 コイン・食べ物の内訳</span><button type="button" class="res-panel-x" data-rp-close="1">とじる ✕</button></div>' +
        '<div class="res-reward-card">' +
          '<div class="res-food-line" id="resFood"></div>' +
          '<div class="res" id="resList"></div>' +
        '</div>' +
      '</div>' +
      '<div class="res-panel" id="resPanelGrowth" data-rpanel="growth">' +
        '<div class="res-panel-h"><span>👑 ありんこ隊・女王さまの成長</span><button type="button" class="res-panel-x" data-rp-close="1">とじる ✕</button></div>' +
        '<div class="resqueen" id="resQueenBox"></div>' +
      '</div>' +
      '<div class="res-panel" id="resPanelTalk" data-rpanel="talk">' +
        '<div class="res-panel-h"><span>💬 セリフ・ビンゴ進捗</span><button type="button" class="res-panel-x" data-rp-close="1">とじる ✕</button></div>' +
        '<div class="restalk" id="resTalkBox"></div>' +
      '</div>' +
      '<div class="res-panel" id="resPanelMore" data-rpanel="more">' +
        '<div class="res-panel-h"><span>📒 アルバム・評価・シェア</span><button type="button" class="res-panel-x" data-rp-close="1">とじる ✕</button></div>' +
        '<div id="resMoreBody"></div>' +
      '</div>' +
    '</div>'
  );
  window._resOpenPanel = '';
  window._closeClearPanels = function() {
    window._resOpenPanel = '';
    const dr = $('#resDrawer');
    if (dr) dr.classList.remove('open');
    document.querySelectorAll('#resPills .res-pill').forEach(p => {
      p.classList.remove('on');
      const a = p.querySelector('.res-pill-arr');
      if (a) a.textContent = '▾';
    });
    document.querySelectorAll('#resDrawer .res-panel').forEach(p => p.classList.remove('open'));
  };
  window._toggleClearPanel = function(key) {
    const next = window._resOpenPanel === key ? '' : key;
    window._closeClearPanels();
    if (!next) return;
    window._resOpenPanel = next;
    const dr = $('#resDrawer');
    const pill = document.querySelector('#resPills .res-pill[data-rp="' + next + '"]');
    const panel = document.querySelector('#resDrawer .res-panel[data-rpanel="' + next + '"]');
    if (dr) dr.classList.add('open');
    if (pill) {
      pill.classList.add('on');
      const a = pill.querySelector('.res-pill-arr');
      if (a) a.textContent = '▴';
    }
    if (panel) {
      panel.classList.add('open');
      if (next === 'growth') {
        setTimeout(() => {
          const bq = $('#resQBar'), bp = $('#resPBar');
          if (bq && bq.dataset.to) bq.style.width = bq.dataset.to;
          if (bp && bp.dataset.to) bp.style.width = bp.dataset.to;
        }, 40);
      }
      setTimeout(() => {
        try { panel.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); } catch (e) {}
      }, 40);
    }
  };
  $('#resPills').addEventListener('click', e => {
    const p = e.target.closest('.res-pill[data-rp]');
    if (!p) return;
    Sound.tap();
    window._toggleClearPanel(p.dataset.rp);
  });
  $('#resDrawer').addEventListener('click', e => {
    if (e.target.closest('[data-rp-close]')) {
      Sound.tap();
      window._closeClearPanels();
    }
  });
  $('#clearTime').addEventListener('click', () => {
    const dt = $('#clearTimeDetail');
    if (!dt || !dt.textContent) return;
    Sound.tap();
    const op = dt.classList.toggle('open');
    const arr = $('#clearTime .ct-arr');
    if (arr) arr.textContent = op ? '▴' : '▾';
  });
  $('#resQueenBox').addEventListener('click', e => {
    const lb = e.target.closest('[data-qlvup]');
    if (lb && G.lastClearLvUp) {
      e.stopPropagation();
      Sound.tap();
      openPartyLvUpModal({ ...G.lastClearLvUp, retOv: 'clear', storyLvs: [], replay: true });
      return;
    }
    const sb = e.target.closest('[data-qstory]');
    if (sb) {
      e.stopPropagation();
      Sound.tap();
      openQueenStory(Number(sb.dataset.qstory), 'clear');
      return;
    }
    Sound.tap(); openColony('clear');
  });
  // アルバム・つぎの絵詳細・評価・目標・サブアクションは「記録・シェア」展開パネルへ格納
  const clearTeaser = $('#ov-clear .teaser');
  const clearChip = $('#ov-clear .chip');
  const bNextEl = $('#bNext');
  const bReplayEl = $('#bReplay');
  const moreBody = $('#resMoreBody');
  if (moreBody) {
    if (clearChip) moreBody.appendChild(clearChip);
    if (clearTeaser) moreBody.appendChild(clearTeaser);
    moreBody.insertAdjacentHTML('beforeend',
      '<div class="resvote" id="resCustomVote"></div>' +
      '<div id="clearNextGoal" class="ngoal"></div>' +
      '<div class="clear-sub-actions">' +
        '<div class="clear-util-row">' +
          '<button type="button" class="clear-util-btn queen" id="bClearQueen">👑 女王のへや</button>' +
          '<button type="button" class="clear-util-btn chal" id="bClearChallenge">⚔️ 挑戦状URL</button>' +
          '<button type="button" class="clear-util-btn share" id="bClearShare">📣 シェア</button>' +
        '</div>' +
        '<div class="clear-shop-tip" id="clearShopTip" style="display:none"><span>💡 ★★★には女王育成やスキン強化が効果的！</span><button type="button" id="bClearShop">🛒 ショップ</button></div>' +
        '<div id="clearPromoSlot"><button class="big mint" id="bClearA2hs" style="display:none">📲 ホーム画面に追加して広く遊ぶ</button></div>' +
      '</div>'
    );
  }
  const cr = document.createElement('div'); cr.className = 'clear-foot';
  const chBtnFoot = document.createElement('button');
  chBtnFoot.type = 'button'; chBtnFoot.className = 'big sec'; chBtnFoot.id = 'bClearHome'; chBtnFoot.innerHTML = '<i>🏠</i><span>ホーム</span>';
  cr.appendChild(chBtnFoot);
  if (bReplayEl) { bReplayEl.textContent = '⟳ もう一度'; cr.appendChild(bReplayEl); }
  if (bNextEl) cr.appendChild(bNextEl);
  clearCard.appendChild(cr);

  $('#resCustomVote').addEventListener('click', async e => {
    const btn = e.target.closest('[data-cv]');
    if (!btn || !G.level) return;
    const isC = !!G.level.custom;
    const h = isC ? G.level.customHash : (G.levelId ? 'official_' + G.levelId : '');
    if (!h) return;
    const label = !isC && G.levelId ? ('Lv.' + posOf(G.levelId) + ' ' + G.level.name) : undefined;
    Sound.tap();
    const act = btn.dataset.cv;
    if (act === 'like' && window.AF_toggleStageLike) {
      const r = await window.AF_toggleStageLike(h, label);
      btn.classList.toggle('on', r.on);
      btn.textContent = r.on ? '♥ いいね済み' : '♡ いいね！';
      toast(r.on ? (isC ? '❤️ 作者にいいねを送ったよ！' : '❤️ いいねを送ったよ！') : 'いいねを取り消しました');
    } else if ((act === 'up' || act === 'down') && window.AF_sendStageVote) {
      const r = await window.AF_sendStageVote(h, act, label);
      if (!r || r.already) { toast('すでに評価済みだよ！'); return; }
      $('#resCustomVote').querySelectorAll('[data-cv="up"],[data-cv="down"]').forEach(x => {
        x.classList.toggle('on', x.dataset.cv === r.vote);
        x.disabled = true;
      });
      toast(isC ? '評価ありがとう！作者に届くよ✨' : '評価ありがとう！今後のステージづくりに活かすよ✨');
    }
  });
  $('#resTalkBox').addEventListener('click', e => {
    if (e.target.closest('[data-bingo-go]')) { Sound.tap(); openBingo('clear'); return; }
    const mt = e.target.closest('[data-talk-more]');
    if (mt) {
      Sound.tap();
      const body = $('#resTalkBox .restalk-more-body');
      if (body) {
        const op = body.classList.toggle('open');
        const arr = mt.querySelector('i');
        if (arr) arr.textContent = op ? '▲' : '▼';
      }
      return;
    }
    handleTalkLikeClick(e);
  });
  $('#viewInfo').insertAdjacentHTML('afterend', '<div class="restalk" id="viewTalkBox" style="max-height:26vh;overflow:auto"></div>');
  $('#viewTalkBox').addEventListener('click', handleTalkLikeClick);

  // === 設定画面の4カテゴリカード整理 ===
  const setCard = $('#ov-settings .card');
  if (setCard) {
    const h2 = setCard.querySelector('h2');
    if (h2) h2.textContent = '⚙️ せってい';
    const rSfx = $('#ov-settings input[data-k="sfx"]')?.closest('.row');
    const vSfx = $('#ov-settings input[data-v="sfxVol"]')?.closest('.vrow');
    const rBgm = $('#ov-settings input[data-k="bgm"]')?.closest('.row');
    const vBgm = $('#ov-settings input[data-v="bgmVol"]')?.closest('.vrow');
    const rVib = $('#ov-settings input[data-k="vib"]')?.closest('.row');
    const rSteps = $('#ov-settings input[data-k="steps"]')?.closest('.row');
    const rTalk = $('#ov-settings input[data-k="talk"]')?.closest('.row');
    const rCb = $('#ov-settings input[data-k="cb"]')?.closest('.row');
    const rWash = $('#ov-settings input[data-k="wash"]')?.closest('.row');
    const rInfo = $('#ov-settings input[data-k="info"]')?.closest('.row');
    const rDev = $('#ov-settings input[data-k="dev"]')?.closest('.row');
    const bHelp = $('#bSetHelp');
    const bUpd = $('#bAppUpdate');
    const bClose = $('#bSetClose');
    const bReset = $('#bReset');

    const mkCard = title => {
      const d = document.createElement('div');
      d.className = 'set-card';
      d.innerHTML = '<h3 class="set-card-h">' + title + '</h3>';
      return d;
    };

    // グループ1: みやすさ・サポート
    const cDisp = mkCard('🎨 みやすさ・サポート');
    [rCb, rWash, rInfo].forEach(x => { if (x) cDisp.appendChild(x); });

    // グループ2: おと・演出
    const cSound = mkCard('🔊 おと・演出');
    [rSfx, vSfx, rSteps, rBgm, vBgm, rVib, rTalk].forEach(x => { if (x) cSound.appendChild(x); });
    const soundBtns = document.createElement('div');
    soundBtns.className = 'set-btn-grid';
    soundBtns.id = 'setSoundBtns';
    cSound.appendChild(soundBtns);

    // グループ3: ヘルプ・データ管理
    const cData = mkCard('📖 ヘルプ・データ管理');
    cData.insertAdjacentHTML('beforeend',
      '<div id="setPushSlot"></div>' +
      '<div class="set-btn-grid" id="setDataBtns">' +
        '<button type="button" class="big sec" id="bSetA2hs">📲 ホーム画面に追加</button>' +
      '</div>'
    );
    if (bUpd) { bUpd.classList.add('set-full-btn'); cData.appendChild(bUpd); }
    const guideBtns = document.createElement('div');
    guideBtns.className = 'set-btn-grid';
    guideBtns.id = 'setGuideBtns';
    if (bHelp) { bHelp.className = 'big mint'; bHelp.textContent = '📖 あそびかた'; guideBtns.appendChild(bHelp); }
    guideBtns.insertAdjacentHTML('beforeend', '<button type="button" class="big sec" id="bSetTut">🎓 チュートリアル</button>');
    cData.appendChild(guideBtns);
    cData.insertAdjacentHTML('beforeend', '<button type="button" class="big sec set-full-btn" id="bSetFeedback">💬 要望・不具合を送る</button>');
    if (rDev) {
      rDev.classList.add('owner-dev-row');
      if (typeof AF_IS_DEV !== 'undefined' && AF_IS_DEV) {
        rDev.classList.remove('dev-only');
        rDev.classList.remove('owner-dev-row');
      }
      cData.appendChild(rDev);
    }

    const dangerBox = document.createElement('div');
    dangerBox.className = 'set-danger';
    if (bReset) dangerBox.appendChild(bReset);

    const sf = document.createElement('div');
    sf.className = 'cfrow set-foot';
    const hb = document.createElement('button');
    hb.type = 'button'; hb.className = 'big sec'; hb.id = 'bSetHome'; hb.textContent = '🏠 ホームへ';
    sf.appendChild(hb);
    if (bClose) sf.appendChild(bClose);

    setCard.appendChild(cDisp);
    setCard.appendChild(cSound);
    setCard.appendChild(cData);
    setCard.appendChild(dangerBox);
    setCard.appendChild(sf);
  }

  // === 渋滞画面の整理 ===
  const jamMsgEl = $('#jamMsg');
  if (jamMsgEl && !$('#jamLeftBanner')) {
    jamMsgEl.insertAdjacentHTML('beforebegin', '<div class="jam-left-banner" id="jamLeftBanner" style="display:none"></div>');
  }
  const jamRewind = $('#bJamRewind');
  if (jamRewind) jamRewind.insertAdjacentHTML('beforebegin', '<span class="jam-rec-tag" id="jamRecTag">✨ おすすめ：解ける地点まで戻せます</span>');
  const jamRetry = $('#bJamRetry');
  if (jamRetry && !$('#jamShopCta')) {
    jamRetry.insertAdjacentHTML('afterend',
      '<div class="jam-shop-cta" id="jamShopCta" style="display:none">' +
        '<div id="jamShopTxt"><b>♾️ もどす使い放題パス（¥500/月）</b>何度も試せる安心パス・もどす券はこちら</div>' +
        '<button type="button" id="bJamShop">🛍️ ショップ</button>' +
      '</div>');
  }
  const jamClose = $('#bJamClose');
  if (jamClose && jamClose.parentNode) {
    const jrow = document.createElement('div');
    jrow.className = 'jam-sub-row';
    jamClose.parentNode.insertBefore(jrow, jamClose);
    jrow.appendChild(jamClose);
    jrow.insertAdjacentHTML('beforeend', '<button class="link" id="bJamHome">🏠 ホームへもどる</button>');
  }
  $('#bAlbumClose').insertAdjacentHTML('afterend', '<button class="link" id="bAlbumHome" style="display:none;margin:10px auto 0">🏠 ホームへもどる</button>');
  if ($('#bViewPlay')) $('#bViewPlay').insertAdjacentHTML('beforebegin', '<button class="big gold-soft" id="bViewDecor" style="margin-bottom:4px">🖼️ 女王さまのお部屋に飾る</button>');
  // あそびかた：3ステップ要約＋折りたたみでページめくり図解
  $('#ov-help .help').innerHTML =
    '<div class="af-steps3">' +
      '<div class="hs af-step-card"><div class="e">👆</div><div><b>① 箱をタップ</b>同じ色のアリさんが出動して、キャンディを巣穴へ運ぶよ！</div></div>' +
      '<div class="hs af-step-card"><div class="e">🧱</div><div><b>② 外側の色からほどく</b>外から通れるキャンディだけ運べるよ。外があくと内側にも届く！</div></div>' +
      '<div class="hs af-step-card"><div class="e">💤</div><div><b>③ 待機枠は5つまで</b>届かない箱は「z」で待機。5つ満員になる前に外側の色を出そう！</div></div>' +
    '</div>' +
    '<details class="af-help-more">' +
      '<summary>くわしいルール・図解を見る（全10ページ）</summary>' +
      '<div class="hpic" id="hPic"><canvas id="hCv"></canvas><b class="hnum" id="hNum"></b></div>' +
      '<h3 id="hTitle"></h3><p id="hText"></p>' +
      '<div class="hdots" id="hDots"></div>' +
      '<div class="hnav"><button id="bHPrev">◀ まえ</button><button class="go" id="bHNext">つぎ ▶</button></div>' +
      '<button class="big mint" id="bHPractice">🎓 れんしゅうステージで教えてもらう</button>' +
    '</details>';
  $('#fx').insertAdjacentHTML('beforebegin',
    '<div class="qzoom-modal" id="queenZoomModal" role="dialog" aria-modal="true" aria-label="女王さまイラスト拡大表示">' +
      '<div class="qzoom-box">' +
        '<div class="qzoom-top"><span class="qzoom-pill" id="qZoomBadge">👑 いまの姿</span><span class="qzoom-cnt" id="qZoomCount">1 / 1</span><button type="button" class="qzoom-x" id="bQZoomClose" aria-label="とじる">✕</button></div>' +
        '<div class="qzoom-imgwrap"><img id="qZoomImg" src="assets/queen-room.jpg" alt="女王さまイラスト"></div>' +
        '<h3 class="qzoom-title" id="qZoomTitle"></h3>' +
        '<p class="qzoom-desc" id="qZoomDesc"></p>' +
        '<p class="qzoom-say" id="qZoomSay"></p>' +
        '<div class="qzoom-nav"><button type="button" id="bQZoomPrev">◀ まえ</button><button type="button" id="bQZoomNext">つぎ ▶</button></div>' +
      '</div>' +
    '</div>' +
    '<div class="ov" id="ov-colony"><div class="card">' +
      '<h2>👑 女王さまのへや</h2>' +
      '<div class="queen-stage" id="queenStage"><img id="queenStageImg" src="assets/queen-room.jpg" alt="女王さまのへや"><span class="queen-badge" id="queenStageLv">👑 Lv.1</span><span class="queen-state-badge" id="queenStateBadge"></span><button type="button" class="queen-zoom-btn" id="bQueenZoom" title="大きくみる" aria-label="イラストを拡大表示">🔍</button></div>' +
      '<div class="queen-mem-bar" id="queenMemBar" style="display:none"><span id="queenMemTxt">📷 思い出表示中</span><button type="button" id="bQueenBackNow">いまの姿へもどす</button></div>' +
      '<canvas id="qCv"></canvas><p class="qsay" id="qSay"></p>' +
      '<button type="button" class="qstory-alert" id="bQueenStoryAlert" style="display:none"></button>' +
      '<div class="qlv"><b id="qLv"></b><span id="qTitle"></span><div class="abar"><i id="qBar"></i></div><small id="qExp"></small></div>' +
      '<p class="fine" id="qFood"></p><div class="feedrow"><button class="big" id="bFeed">🍬 ごはんをあげる</button><button class="big sec" id="bFeedAll">ぜんぶ</button></div>' +
      '<button type="button" class="big gold-soft" id="bQueenShop">💎 ジュエルショップで食べ物を増やす</button>' +
      '<div class="qstat-wrap" id="qStatBoard"></div>' +
      '<div class="qart-wrap"><div class="qart-head"><span>🎨 飾っているアルバム作品</span><small id="qRoomArtBonus">食べ物 +0%（最大3つ）</small></div><div class="qart-grid" id="qRoomArts"></div></div>' +
      '<div class="queen-gal-wrap"><div class="queen-gal-head"><span>🖼️ 女王さまの成長アルバム</span><small id="queenGalCount">1/8 解放</small></div><div class="queen-gal" id="queenGallery"></div></div>' +
      '<h3 id="qKidsHead">👶 王国の特別な子供アリ（0/10）</h3><div class="qkids" id="qKids"></div>' +
      '<h3>📖 王国ストーリー（50Lvごと）</h3><div class="qstories" id="qStories"></div>' +
      '<h3>コロニーのおへや</h3><div class="rooms" id="qRooms"></div>' +
      '<h3>女王さまの力</h3><div class="perks" id="qPerks"></div>' +
      '<button class="big sec" id="bQClose">とじる</button></div></div>' +
    '<div class="ov" id="ov-missions"><div class="card">' +
      '<h2>📋 きょうのミッション</h2><div id="misList"></div><p class="fine" id="misBonus"></p>' +
      '<h3>⭐ スターロード</h3><div id="roadBox"></div>' +
      '<button class="big sec" id="bMisClose">とじる</button></div></div>' +
    '<div class="ov" id="ov-bingo"><div class="card">' +
      '<h2>🎯 セリフビンゴ</h2><p class="bg-sum" id="bgSum"></p><div class="bg-tabs" id="bgTabs"></div>' +
      '<div class="bg-head" id="bgHead"></div><div class="bg-grid" id="bgGrid"></div>' +
      '<div class="bg-det" id="bgDet"></div><button class="big mint" id="bBingoClaim" style="display:none"></button>' +
      '<button class="big sec" id="bBingoClose">とじる</button></div></div>' +
    '<div class="ov" id="ov-skins"><div class="card">' +
      '<h2>🎀 きせかえ</h2><div class="sk-wallet" id="skWallet"></div><canvas id="skCv"></canvas><div class="sk-detail" id="skDetail"></div><p class="fine" id="skSum"></p><div class="skgrid" id="skGrid"></div>' +
      '<div class="sk-foot"><div class="gacha-row"><button class="big" id="bGacha"></button><button class="big gold" id="bGacha10"></button></div><button class="big sec" id="bSkClose">とじる</button></div></div></div>' +
    '<div class="ov" id="ov-gacha"><div class="card">' +
      '<h2 id="gachaTitle">🎁 おたからばこ</h2>' +
      '<img class="af-gacha-img" src="assets/gacha-box.png?v=20261124b" alt="おたからばこ">' +
      '<div class="gacha-stage" id="gachaStage"></div>' +
      '<div class="gacha-sum" id="gachaSum"></div>' +
      '<div class="gacha-actions">' +
        '<div class="gacha-row"><button class="big" id="bGachaAgain1"></button><button class="big gold" id="bGachaAgain10"></button></div>' +
        '<button class="big sec" id="bGachaClose">きせかえにもどる</button>' +
      '</div></div></div>' +
    '<div class="ov" id="ov-shop"><div class="card">' +
      '<h2 id="shopTitle">🛒 ショップ</h2>' +
      '<div class="shop-wallet" id="shopWallet"></div>' +
      '<div class="shop-mode-tabs" id="shopModeTabs">' +
        '<button type="button" class="shop-mode-btn coin on" data-mode="coin-shop">🪙 貯めたコインを<br>使えるショップ</button>' +
        '<button type="button" class="shop-mode-btn cash" data-mode="cash-shop">💎 ジュエル<br>ショップ</button>' +
      '</div>' +
      '<div class="shop-banner" id="shopBanner"></div>' +
      '<div class="shop-tabs" id="shopTabs">' +
        '<button type="button" class="shop-tab on" data-cat="all">すべて</button>' +
        '<button type="button" class="shop-tab" data-cat="j_pass">👑 月額パス</button>' +
        '<button type="button" class="shop-tab" data-cat="jewel_use">💎 ジュエル交換</button>' +
        '<button type="button" class="shop-tab" data-cat="j_play">❤️ ハート・↶</button>' +
        '<button type="button" class="shop-tab" data-cat="j_boost">🍬 食べ物・🪙</button>' +
        '<button type="button" class="shop-tab" data-cat="jewel_buy">💳 💎購入</button>' +
      '</div>' +
      '<div class="shop-qty-bar" id="shopQtyBar">' +
        '<span>⚡ まとめ買い</span>' +
        '<button type="button" class="shop-qty on" data-qty="1">×1</button>' +
        '<button type="button" class="shop-qty" data-qty="3">×3</button>' +
        '<button type="button" class="shop-qty" data-qty="5">×5</button>' +
        '<button type="button" class="shop-qty" data-qty="10">×10</button>' +
      '</div>' +
      '<div class="shop-list" id="shopList"></div>' +
      '<p class="shop-note" id="shopNote"></p>' +
      '<button type="button" class="link dev-only" id="bShopResetTest" style="display:none;margin:4px auto 0">🛠️ 購入履歴をリセット（テスト用）</button>' +
      '<button class="big sec" id="bShopClose">とじる</button></div></div>' +
    '<div class="ov" id="ov-daily"><div class="card">' +
      '<h2>🎁 ログインボーナス</h2><p id="dayMsg"></p><div class="dayrow" id="dayRow"></div><p class="day-next" id="dayNext"></p>' +
      '<button class="big pulse" id="bDayOk">🎁 うけとって あそぶ！</button>' +
      '<button class="link" id="bDayHome" style="display:block;margin:8px auto 0">🏠 ホームを見る</button></div></div>' +
    '<div class="ov" id="ov-confirm"><div class="card">' +
      '<h2 id="cfTitle"></h2><p class="cfdesc" id="cfDesc"></p><div class="cfcost" id="cfCost"></div>' +
      '<div class="cfrow"><button class="big sec" id="bCfCancel">やめる</button><button class="big mint" id="bCfOk">つかう！</button></div></div></div>' +
    '<div class="ov" id="ov-story"><div class="card">' +
      '<div class="story-badge" id="storyBadge"></div>' +
      '<h3 class="story-title" id="storyTitle"></h3>' +
      '<canvas id="storyCv"></canvas>' +
      '<div class="story-log" id="storyLog"></div>' +
      '<div class="story-note" id="storyNote" style="display:none"></div>' +
      '<div class="cfrow"><button class="big pulse" id="bStoryNext">つぎへ ▶</button><button class="big sec" id="bStoryAll">ぜんぶ見る</button></div>' +
    '</div></div>' +
    '<div class="ov" id="ov-arcade"><div class="card">' +
      '<h2>🎮 ミニゲームあそび場</h2>' +
      '<p class="fine">ひだまりコロニーの息抜きあそび！好きなミニゲームをえらんでね🐜✨</p>' +
      '<div class="arcade-grid">' +
        '<button type="button" class="arcade-item" id="bTitleDrop"><span class="ai-ico">🎨</span><b>ドロップぬりえ</b><small>色を落としてドット絵を完成！</small></button>' +
        '<button type="button" class="arcade-item" id="bTitleDrop2"><span class="ai-ico">🖌️</span><b>ドロップぬりえDX</b><small>大盤面＆コンボの豪華版！</small></button>' +
        '<button type="button" class="arcade-item" id="bTitleTsum"><span class="ai-ico">🎮</span><b>ありんこチェイン</b><small>同じ色をなぞって大連鎖！</small></button>' +
        '<button type="button" class="arcade-item" id="bTitleTsum2"><span class="ai-ico">🐜</span><b>ありんこチェインDX</b><small>スキル＆爽快コンボ強化版！</small></button>' +
        '<button type="button" class="arcade-item" id="bTitleSnipe"><span class="ai-ico">🎯</span><b>ピクセルスナイプ</b><small>ねらって撃ち抜く射的パズル！</small></button>' +
        '<button type="button" class="arcade-item" id="bTitleBounce"><span class="ai-ico">🏓</span><b>ピクセルアート崩し</b><small>ボールでブロックを爽快ブレイク！</small></button>' +
      '</div>' +
      '<button class="big sec" id="bArcadeClose">🏠 ホームへもどる</button>' +
    '</div></div>' +
    '<div class="ov" id="ov-challenge"><div class="card">' +
      '<h2>⚔️ 挑戦状が届いたよ！</h2>' +
      '<canvas id="chalCv" width="96" height="96"></canvas>' +
      '<div class="chal-meta" id="chalMeta"></div>' +
      '<button class="big pulse" id="bChalStart">⚔️ この記録に挑戦する！</button>' +
      '<button class="big sec" id="bChalCancel">あとで（ホームへ）</button>' +
    '</div></div>' +
    '<div class="ov" id="ov-exp-buff"><div class="card">' +
      '<h2 id="expBuffTitle">🏕️ ひだまり遠征｜バフ選択</h2>' +
      '<p class="fine" id="expBuffSub">つぎのステージに持ち込む特別な力を1つ選んでね✨</p>' +
      '<div class="exp-cards" id="expBuffList"></div>' +
      '<button class="link" id="bExpQuit" style="display:block;margin:6px auto 0">🏠 ここで遠征を終える</button>' +
    '</div></div>' +
    '<div class="ov" id="ov-lvup" role="dialog" aria-modal="true" aria-label="レベルアップ">' +
      '<div class="card" id="lvUpCard">' +
        '<div class="lvup-head">' +
          '<div class="lvup-av"><img id="lvUpImg" src="assets/queen-room.jpg" alt="女王さま"></div>' +
          '<div class="lvup-htxt">' +
            '<div class="lvup-kicker">✦ LEVEL UP! ✦</div>' +
            '<div class="lvup-lvrow">' +
              '<span class="lvup-old" id="lvUpOld">Lv.1</span>' +
              '<span class="lvup-arr">▶</span>' +
              '<span class="lvup-new" id="lvUpNew">Lv.2</span>' +
              '<span class="lvup-delta" id="lvUpDelta">+1</span>' +
            '</div>' +
          '</div>' +
        '</div>' +
        '<div class="lvup-banner" id="lvUpBanner"></div>' +
        '<div class="lvup-heart-hero" id="lvUpHeartBox" style="display:none"></div>' +
        '<div class="lvup-log" id="lvUpLog"></div>' +
        '<button type="button" class="lvup-more-btn" id="bLvUpMore"><span id="lvUpMoreTxt">⚔️ 全ステータス・次の目標を見る</span><i id="lvUpMoreArr">▼</i></button>' +
        '<div class="lvup-more-wrap" id="lvUpMoreWrap">' +
          '<div class="lvup-sec-t"><span>📖 いまの王国のようす</span><span id="lvUpTitleSub"></span></div>' +
          '<div class="lvup-sheet" id="lvUpSheet"></div>' +
          '<div class="lvup-next" id="lvUpNext"></div>' +
        '</div>' +
        '<button type="button" class="lvup-ok" id="bLvUpOk"><span id="lvUpOkTxt">すべて表示</span><span class="tri">▼</span></button>' +
      '</div>' +
    '</div>' +
    '<div class="ov" id="ov-heart" role="dialog" aria-modal="true" aria-label="ハート回復">' +
      '<div class="card">' +
        '<h2 id="heartTitle">❤️ ハート（スタミナ）</h2>' +
        '<div class="heart-row" id="heartIcons"></div>' +
        '<div class="heart-stat" id="heartStat"></div>' +
        '<div class="heart-sec-lbl">🎁 無料で回復（1日1回のおうえん）</div>' +
        '<div class="heart-opts">' +
          '<button type="button" class="heart-opt free" id="bHeartFree"><div><b>🎁 1日1回 おうえん補給（❤️+3）</b><small id="heartFreeSub">ありんこ隊からの差し入れ！毎日1回無料</small></div><span class="hp-cost" id="heartFreeCost">🆓 無料</span></button>' +
        '</div>' +
        '<div class="heart-sec-lbl paid">💎 ジュエルで回復する</div>' +
        '<div class="heart-opts">' +
          '<button type="button" class="heart-opt shop" id="bHeartShop"><div><b>💎 ジュエルでハート回復・使い放題</b><small>💎10〜 で ❤️+5 や 使い放題と交換</small></div><span class="hp-cost paid">💎10〜 ▶</span></button>' +
        '</div>' +
        '<div class="heart-rest-box" id="heartRestBox">' +
          '<div class="heart-rest-head"><span>☕ すこしひと休みしませんか？</span><span id="heartFullEta"></span></div>' +
          '<div class="heart-rest-desc" id="heartRestDesc">ありんこ隊も休憩中♪ 10分ごとに1こ自動回復するよ。満タンになったらお知らせを受け取ってね！</div>' +
          '<button type="button" class="heart-notify-btn" id="bHeartNotify">🔔 満タンになったら通知でお知らせ</button>' +
        '</div>' +
        '<div class="heart-tip">💡 ハートは <b>10分ごとに1こ自動回復</b>（最大8こ）！<br>さらに <b>レベルアップでまんたん全回復</b> ＆ 毎日ログインでも回復するよ✨</div>' +
        '<button type="button" class="big sec" id="bHeartClose">とじる</button>' +
      '</div>' +
    '</div>' +
    '<svg width="0" height="0" style="position:absolute;width:0;height:0;overflow:hidden;pointer-events:none" aria-hidden="true">' +
      '<defs>' +
        '<radialGradient id="afHeartGradOn" cx="34%" cy="26%" r="74%">' +
          '<stop offset="0%" stop-color="#ffc2df"/>' +
          '<stop offset="34%" stop-color="#ff4d94"/>' +
          '<stop offset="76%" stop-color="#e31662"/>' +
          '<stop offset="100%" stop-color="#ad0747"/>' +
        '</radialGradient>' +
        '<radialGradient id="afHeartGradOff" cx="40%" cy="34%" r="72%">' +
          '<stop offset="0%" stop-color="#cfa3b6"/>' +
          '<stop offset="100%" stop-color="#7d4f66"/>' +
        '</radialGradient>' +
      '</defs>' +
    '</svg>' +
    '<div id="heartConsumeFx" aria-hidden="true">' +
      '<div class="heart-bar">' +
        '<div class="hb-hearts" id="fxHeartSlots"></div>' +
        '<div class="hb-meta"><span class="hb-pill max" id="fxHeartPill">✨ MAX</span></div>' +
      '</div>' +
    '</div>' +
    '<div id="heartMagicLayer" aria-hidden="true"></div>' +
    '<div id="heartRefillFxLayer" aria-hidden="true"></div>' +
    '<div id="subResHud" aria-label="所持コイン・ハート">' +
      '<button type="button" class="subres-btn" id="subResCoinBtn">🪙 <b id="subResCoins">0</b> ＋</button>' +
      '<button type="button" class="subres-btn heart" id="subResHeartBtn">❤️ <b id="subResHearts">5/5</b></button>' +
    '</div>' +
    '<div class="ov" id="ov-prep" role="dialog" aria-modal="true" aria-label="出撃じゅんび">' +
      '<div class="card">' +
        '<div class="prep-badge" id="prepBadge">⚡ ステージ確認</div>' +
        '<div class="prep-title" id="prepTitle">Lv.15 ステージ</div>' +
        '<div class="prep-sub" id="prepSub"></div>' +
        '<div class="prep-stats" id="prepStats"></div>' +
        '<div class="prep-hearts" id="prepHearts"></div>' +
        '<div class="cfrow"><button type="button" class="big sec" id="bPrepCancel">もどる</button><button type="button" class="big pulse" id="bPrepGo">▶ スタート！</button></div>' +
        '<label class="prep-skip"><input type="checkbox" id="chkPrepSkip"><span>次回から確認せずすぐ遊ぶ</span></label>' +
      '</div>' +
    '</div>' +
    '<div class="ov" id="ov-info" role="dialog" aria-modal="true" aria-label="おしらせ・アップデート">' +
      '<div class="card">' +
        '<div class="info-head">' +
          '<span class="info-badge" id="infoBadge">📢 おしらせ</span>' +
          '<button type="button" class="info-x" id="bInfoX" aria-label="とじる">✕</button>' +
        '</div>' +
        '<div class="info-body" id="infoBody"></div>' +
        '<div class="info-foot" id="infoFoot"></div>' +
      '</div>' +
    '</div>');
})();

/* ================= 効果音の追加（sound.js は変更不要） ================= */
Sound.levelUp = function () {
  if (!this.ok()) return;
  // オリジナルRPG風レベルアップ・ファンファーレ（上昇3連＋明るい長和音）
  const notes = [
    [523.25, 0.00, 0.09], [659.25, 0.09, 0.09], [783.99, 0.18, 0.09],
    [1046.5, 0.28, 0.14], [987.77, 0.42, 0.10], [1046.5, 0.54, 0.55]
  ];
  notes.forEach(([f, w, d]) => {
    this.brass(f, w, d, 0.065);
    this.mallet(f * 2, w, 0.04);
  });
  [523.25, 659.25, 783.99, 1046.5].forEach(f => this.bell(f, 0.54, 0.032, 1.1));
};
// 虹が出る魔法のような明るいハート消費SE（上昇クリスタルハープ＋フェアリーシマー＋星鐘）
Sound.heartSpend = function () {
  if (!this.ctx && typeof this.init === 'function') this.init();
  if (!this.ok() || !this.ctx || !this.sfx) return;
  try {
    if (this.ctx.state === 'suspended') this.ctx.resume();
    const c = this.ctx, t0 = c.currentTime;
    // 1) ハートが弾ける明るいポップ音
    this.tone(523.25, 0.11, { vol: 0.12, glide: 1.55, attack: 0.003, type: 'sine' });
    // 2) 虹が描かれるような上昇フェアリーシマー（帯域スイープノイズ）
    const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = this.noiseBuf();
    f.type = 'bandpass'; f.Q.value = 2.0;
    f.frequency.setValueAtTime(1400, t0);
    f.frequency.exponentialRampToValueAtTime(4300, t0 + 0.36);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(0.048, t0 + 0.14);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.42);
    s.connect(f); f.connect(g); g.connect(this.sfx);
    s.start(t0); s.stop(t0 + 0.46);
    // 3) 虹色の明るいCリディアン上昇クリスタルハープ（C5→E5→G5→B5→D6→F#6→G6→C7）
    const gliss = [523.25, 659.25, 783.99, 987.77, 1174.66, 1479.98, 1567.98, 2093.0];
    gliss.forEach((freq, i) => {
      const w = 0.015 + i * 0.036;
      this.tone(freq, 0.36, { vol: 0.095, when: w, attack: 0.004, type: 'sine' });
      if (freq < 1800) this.tone(freq * 2, 0.22, { vol: 0.032, when: w + 0.006, attack: 0.003, type: 'triangle' });
    });
    // 4) 虹の頂点でキラキラ降る星鐘チャイム＆やさしい長7和音の余韻
    [[1567.98, 0.28, 0.055, 0.56], [2093.0, 0.33, 0.068, 0.68], [2637.02, 0.39, 0.048, 0.60], [3135.96, 0.45, 0.034, 0.52]].forEach(([fr, w, v, d]) => {
      this.bell(fr, w, v, d);
    });
    [1046.5, 1318.51, 1567.98, 1975.53].forEach(fr => {
      this.tone(fr, 0.48, { vol: 0.024, when: 0.26, attack: 0.035, type: 'sine' });
    });
  } catch (e) {}
};
// レベルアップ時ハート回復のきらめきSE（上昇アルペジオ＋あたたかい和音チャイム）
Sound.heartRefill = function () {
  if (!this.ctx && typeof this.init === 'function') this.init();
  if (!this.ok() || !this.ctx || !this.sfx) return;
  try {
    if (this.ctx.state === 'suspended') this.ctx.resume();
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98];
    notes.forEach((f, i) => {
      const w = i * 0.055;
      this.tone(f, 0.28, { vol: 0.085, when: w, attack: 0.005, type: 'sine' });
      this.tone(f * 2, 0.16, { vol: 0.028, when: w + 0.01, attack: 0.004, type: 'triangle' });
    });
    [[1046.5, 0.30, 0.055, 0.72], [1318.51, 0.34, 0.055, 0.72], [1567.98, 0.38, 0.065, 0.85], [2093.0, 0.42, 0.048, 0.9]].forEach(([f, w, v, d]) => {
      this.bell(f, w, v, d);
    });
  } catch (e) {}
};
// ステージ開始前の暗転→明転に同期する豪華な開幕SE（収束スイープ＋スターチャイム＋開幕ファンファーレ）
Sound.stageEnter = function () {
  if (!this.ctx && typeof this.init === 'function') this.init();
  if (!this.ok() || !this.ctx || !this.sfx) return;
  try {
    if (this.ctx.state === 'suspended') this.ctx.resume();
    const c = this.ctx, t0 = c.currentTime;
    // 1) 外→中央へ暗転する間の収束シマー＆期待感の上昇トリル
    const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = this.noiseBuf();
    f.type = 'bandpass'; f.Q.value = 2.4;
    f.frequency.setValueAtTime(3200, t0);
    f.frequency.exponentialRampToValueAtTime(520, t0 + 0.36);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(0.042, t0 + 0.14);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.38);
    s.connect(f); f.connect(g); g.connect(this.sfx);
    s.start(t0); s.stop(t0 + 0.4);
    this.tone(130.81, 0.24, { vol: 0.08, when: 0.0, attack: 0.01, type: 'sine' });
    [392.0, 440.0, 493.88, 587.33].forEach((fr, i) => {
      this.mallet(fr, 0.04 + i * 0.075, 0.055);
    });
    // 2) 中央暗転ピークのきらめきアクセント
    this.bell(1174.66, 0.37, 0.05, 0.45);
    this.bell(1567.98, 0.39, 0.055, 0.55);
    // 3) 中央→外へ明転する瞬間の豪華ファンファーレ和音＆星鐘
    const fanfare = [
      [523.25, 0.62, 0.10], [659.25, 0.68, 0.10], [783.99, 0.74, 0.10],
      [1046.5, 0.81, 0.46]
    ];
    fanfare.forEach(([fr, w, d]) => {
      this.brass(fr, w, d, 0.068);
      this.mallet(fr * 2, w, 0.042);
    });
    [[1046.5, 0.81, 0.045, 0.85], [1318.51, 0.84, 0.048, 0.85], [1567.98, 0.87, 0.052, 0.95], [2093.0, 0.91, 0.042, 0.95]].forEach(([fr, w, v, d]) => {
      this.bell(fr, w, v, d);
    });
  } catch (e) {}
};
Sound.statTick = function (i) {
  if (!this.ok()) return;
  const scale = [587.33, 659.25, 783.99, 880, 1046.5, 1174.66];
  const f = scale[(i || 0) % scale.length];
  this.tone(f, 0.09, { vol: 0.075, type: 'triangle', attack: 0.004 });
  this.tone(f * 2, 0.07, { vol: 0.03, type: 'sine', when: 0.01 });
};
Sound.fever = function () {
  if (!this.ok()) return;
  [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => this.mallet(f, i * 0.06, 0.1));
  this.noise(0, 0.5, 0.04, 3200, 'bandpass', 0.6);
};
Sound.poyon = function () {
  if (!this.ctx && typeof this.init === 'function') this.init();
  if (!this.ok() || !this.ctx || !this.sfx) return;
  try {
    if (this.ctx.state === 'suspended') this.ctx.resume();
    const t0 = this.ctx.currentTime;
    const osc = this.ctx.createOscillator(), g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(240, t0);
    osc.frequency.exponentialRampToValueAtTime(660, t0 + 0.11);
    osc.frequency.exponentialRampToValueAtTime(490, t0 + 0.19);
    osc.frequency.exponentialRampToValueAtTime(620, t0 + 0.27);
    g.gain.setValueAtTime(0.001, t0);
    g.gain.linearRampToValueAtTime(0.24, t0 + 0.025);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.29);
    osc.connect(g); g.connect(this.sfx);
    osc.start(t0); osc.stop(t0 + 0.3);
    const o2 = this.ctx.createOscillator(), g2 = this.ctx.createGain();
    o2.type = 'triangle';
    o2.frequency.setValueAtTime(480, t0);
    o2.frequency.exponentialRampToValueAtTime(1320, t0 + 0.11);
    o2.frequency.exponentialRampToValueAtTime(980, t0 + 0.19);
    o2.frequency.exponentialRampToValueAtTime(1240, t0 + 0.26);
    g2.gain.setValueAtTime(0.001, t0);
    g2.gain.linearRampToValueAtTime(0.08, t0 + 0.025);
    g2.gain.exponentialRampToValueAtTime(0.001, t0 + 0.27);
    o2.connect(g2); g2.connect(this.sfx);
    o2.start(t0); o2.stop(t0 + 0.28);
  } catch (e) {}
};
Sound.gold = function () {
  if (!this.ok()) return;
  [1318.5, 1760, 2093].forEach((f, i) => this.bell(f, i * 0.07, 0.035, 0.6));
};
Sound.coin = function () {
  if (!this.ok()) return;
  this.tone(1568, 0.08, { vol: 0.05, type: 'square' });
  this.tone(2093, 0.22, { vol: 0.045, type: 'square', when: 0.07 });
};
Sound.nice = function () { if (this.ok()) [659.25, 987.77].forEach((f, i) => this.mallet(f, i * 0.08, 0.1)); };
Sound.perfectBox = function () { if (this.ok()) [523.25, 659.25, 783.99].forEach((f, i) => this.mallet(f, i * 0.045, 0.085)); };
Sound.chain = function (n) { if (this.ok()) [587.33, 739.99, 880, 1174.66].slice(0, Math.min(4, 2 + (n || 1))).forEach((f, i) => this.mallet(f, i * 0.055, 0.1)); };
Sound.lastSpurt = function () { if (this.ok()) [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => this.bell(f, i * 0.05, 0.045, 0.45)); };

function appBaseUrl() {
  try {
    if (typeof location !== 'undefined' && location.origin && location.origin !== 'null' && /^https?:/.test(location.origin)) {
      return location.origin + location.pathname.replace(/[^/]*$/, '');
    }
  } catch (e) {}
  return 'https://hirocast.github.io/antflow/';
}
/* ================= 育成・経済（セーブに項目を足す。古いセーブもそのまま使える） ================= */
// tut：見おわったチュートリアルの記録
const META_DEF = { coins: 150, jewels: 0, food: 0, qlv: 1, qexp: 0, plv: 0, pexp: 0, hearts: HEART_MAX, heartAt: 0, heartFreeDay: '', feverG: 0, tickets: 0, hintT: 0, scanT: 0, undoT: 0, undoSubUntil: 0, royalPass: { tier: '', until: 0, joinAt: 0, lastClaimDay: '', months: 0 }, road: 0, best: {}, skins: ['none'], skinCnt: { none: 1 }, skin: 'none', daily: { day: '', streak: 0 }, mis: { day: '', list: [], bonus: 0 }, tut: {}, seenTalk: [], seenStories: [], bingo: { card: 0, claimed: {} }, shopBought: {}, shopReceipts: [], roomArts: [], expTicketDay: '' };
let seenTalkSet = new Set();
/* ================= ハート（スタミナ）システム ================= */
const _heartUI = { retOv: 'title', pendingAction: null, pendingCancel: null, consuming: false, fxTok: 0 };
function heartSvgHtml(filled) {
  return '<svg viewBox="0 0 36 34" aria-hidden="true">' +
    '<path d="M18 31.2 C17.3 31.2 3.8 22.8 3.8 12.6 C3.8 7.2 8 3.2 13 3.2 C15.8 3.2 17.5 4.8 18 6.4 C18.5 4.8 20.2 3.2 23 3.2 C28 3.2 32.2 7.2 32.2 12.6 C32.2 22.8 18.7 31.2 18 31.2 Z" fill="url(#' + (filled ? 'afHeartGradOn' : 'afHeartGradOff') + ')" stroke="' + (filled ? '#fff' : 'rgba(255,255,255,.55)') + '" stroke-width="' + (filled ? '2.2' : '1.8') + '" stroke-linejoin="round"/>' +
    (filled
      ? '<ellipse cx="11.4" cy="10.4" rx="3.9" ry="2.2" transform="rotate(-28 11.4 10.4)" fill="rgba(255,255,255,.82)"/>' +
        '<circle cx="15.2" cy="8.2" r="1.15" fill="rgba(255,255,255,.9)"/>' +
        '<path d="M26.5 17.8 C25 21.8 21.6 25.2 18.8 27.3" fill="none" stroke="rgba(255,215,235,.5)" stroke-width="1.6" stroke-linecap="round"/>'
      : '') +
  '</svg>';
}
function hasHeartInf() {
  return !!(save && save.heartInfUntil && save.heartInfUntil > Date.now());
}
function heartInfRemainText() {
  if (!hasHeartInf()) return '';
  const ms = Math.max(0, save.heartInfUntil - Date.now());
  const totalMin = Math.ceil(ms / 60000);
  if (totalMin >= 60) {
    const h = Math.floor(totalMin / 60), m = totalMin % 60;
    return h + '時間' + (m > 0 ? m + '分' : '');
  }
  return totalMin + '分';
}
function heartFullAtMs() {
  if (!save) return 0;
  syncHearts(false);
  const hMax = typeof heartMax === 'function' ? heartMax() : HEART_MAX;
  if (hasHeartInf() || save.hearts >= hMax || !save.heartAt) return 0;
  const missing = hMax - save.hearts;
  return save.heartAt + missing * HEART_MS;
}
function fmtClockHM(ms) {
  if (!ms) return '';
  const d = new Date(ms);
  return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
}
function notifyHeartSchedule(immediate) {
  if (window.AF_pushNotify && typeof window.AF_pushNotify.syncHeartReminder === 'function') {
    window.AF_pushNotify.syncHeartReminder(heartFullAtMs(), !!immediate);
  }
}
window.AF_getHeartFullAt = heartFullAtMs;

function renderHeartBarDOM(slotsEl, pillEl, barEl, dotEl, h, sec) {
  const inf = hasHeartInf();
  const hMax = typeof heartMax === 'function' ? heartMax() : HEART_MAX;
  if (slotsEl) {
    let html = '';
    for (let i = 0; i < hMax; i++) {
      const on = inf || i < h;
      html += '<span class="hb-slot ' + (on ? 'on' : 'off') + '" data-hi="' + i + '">' + heartSvgHtml(on) + '</span>';
    }
    slotsEl.innerHTML = html;
  }
  if (pillEl) {
    pillEl.classList.remove('max', 'over', 'inf');
    if (inf) {
      pillEl.classList.add('inf');
      pillEl.textContent = '♾️ ' + heartInfRemainText();
    } else if (h > hMax) {
      pillEl.classList.add('over');
      pillEl.textContent = '+' + (h - hMax);
    } else if (h === hMax) {
      pillEl.classList.add('max');
      pillEl.textContent = '✨ まんたん！';
    } else {
      pillEl.textContent = fmtHeartTime(sec);
    }
  }
  if (barEl) {
    barEl.classList.toggle('low', !inf && h <= 1);
    barEl.classList.toggle('full', !inf && h === hMax);
    barEl.classList.toggle('inf', inf);
    barEl.classList.toggle('wide10', hMax > HEART_MAX);
  }
  if (dotEl && save) {
    const today = typeof dayKey === 'function' ? dayKey() : '';
    dotEl.classList.toggle('on', !inf && h < hMax && !!(today && save.heartFreeDay !== today));
  }
}
function syncHearts(doPersist) {
  if (!save) return 0;
  const hMax = typeof heartMax === 'function' ? heartMax() : HEART_MAX;
  let h = typeof save.hearts === 'number' && !isNaN(save.hearts) ? Math.floor(save.hearts) : hMax;
  h = clamp(h, 0, HEART_CAP);
  const prevH = h;
  let at = Math.max(0, Math.floor(Number(save.heartAt) || 0));
  const now = Date.now();
  let changed = (h !== save.hearts || at !== save.heartAt);
  if (h >= hMax) {
    if (at !== 0) { at = 0; changed = true; }
  } else {
    if (!at || at > now) { at = now; changed = true; }
    else {
      const gained = Math.floor((now - at) / HEART_MS);
      if (gained > 0) {
        h = Math.min(hMax, h + gained);
        at = h >= hMax ? 0 : (at + gained * HEART_MS);
        changed = true;
      }
    }
  }
  save.hearts = h;
  save.heartAt = at;
  if (changed && doPersist) {
    persist();
    notifyHeartSchedule(false);
    if (prevH < hMax && h >= hMax && typeof toast === 'function' && !document.hidden) {
      toast('❤️ ハートがまんたんになったよ！いま遊ばなきゃもったいない♪', 3200);
    }
  }
  return h;
}
function heartNextSec() {
  syncHearts(false);
  const hMax = typeof heartMax === 'function' ? heartMax() : HEART_MAX;
  if (save.hearts >= hMax || !save.heartAt) return 0;
  return Math.max(1, Math.ceil((save.heartAt + HEART_MS - Date.now()) / 1000));
}
function fmtHeartTime(sec) {
  const s = Math.max(0, Math.floor(sec || 0));
  const m = Math.floor(s / 60), r = s % 60;
  return String(m).padStart(2, '0') + ':' + String(r).padStart(2, '0');
}
function grantHearts(addN, fillToMax) {
  syncHearts(false);
  const hMax = typeof heartMax === 'function' ? heartMax() : HEART_MAX;
  const before = save.hearts;
  if (fillToMax) {
    save.hearts = before < hMax ? hMax : Math.min(HEART_CAP, before + 2);
  }
  if (addN > 0) save.hearts = Math.min(HEART_CAP, save.hearts + Math.floor(addN));
  if (save.hearts >= hMax) save.heartAt = 0;
  persist();
  notifyHeartSchedule(false);
  updateHeartUI();
  return { before, after: save.hearts, delta: save.hearts - before, refilledToMax: !!(fillToMax && before < hMax) };
}
function updateHeartUI() {
  if (!save || _heartUI.consuming) return;
  syncHearts(true);
  const h = save.hearts, sec = heartNextSec();
  renderHeartBarDOM($('#homeHeartSlots'), $('#homeHeartPill'), $('#homeHeartBar'), $('#homeHeartDot'), h, sec);
  if (typeof updateSubResHud === 'function') updateSubResHud();
  if (G.overlay === 'title' && typeof renderHomePlayBtn === 'function') renderHomePlayBtn();
  if (G.overlay === 'heart') renderHeartModal();
}
function renderHeartModal() {
  syncHearts(true);
  const h = save.hearts, sec = heartNextSec(), inf = hasHeartInf();
  const hMax = typeof heartMax === 'function' ? heartMax() : HEART_MAX;
  const iconsEl = $('#heartIcons');
  if (iconsEl) {
    let html = '';
    for (let i = 0; i < hMax; i++) {
      const on = inf || i < h;
      html += '<span class="hb-slot ' + (on ? 'on' : 'off') + '">' + heartSvgHtml(on) + '</span>';
    }
    if (inf) html += '<span class="h-extra">♾️</span>';
    else if (h > hMax) html += '<span class="h-extra">+' + (h - hMax) + '</span>';
    iconsEl.innerHTML = html;
  }
  const titleEl = $('#heartTitle');
  if (titleEl) {
    titleEl.textContent = inf
      ? '💖 ハート使い放題 発動中！'
      : (_heartUI.pendingAction && h <= 0 ? '💔 ハートがたりないよ！' : '❤️ ハート（スタミナ）');
  }
  const statEl = $('#heartStat');
  if (statEl) {
    if (inf) {
      statEl.innerHTML = '♾️ 使い放題 あと <em>' + heartInfRemainText() + '</em>！ハート消費なしで遊べるよ✨';
    } else if (h >= hMax) {
      statEl.innerHTML = 'いま <em>' + h + ' こ</em> まんたん！<br>✨ 回復タイマー停止中 — いま遊ばなきゃもったいないよ♪';
    } else {
      const fullMs = heartFullAtMs();
      const fullMin = fullMs ? Math.max(1, Math.ceil((fullMs - Date.now()) / 60000)) : 0;
      statEl.innerHTML = 'いま <em>' + h + ' / ' + hMax + ' こ</em>　｜　つぎの回復まで <em>' + fmtHeartTime(sec) + '</em>' +
        (fullMin > 0 ? '<br><small style="color:#9a5876">まんたんまで あと約' + fullMin + '分（' + fmtClockHM(fullMs) + 'ごろ）</small>' : '');
    }
  }
  const today = typeof dayKey === 'function' ? dayKey() : '';
  const freeUsed = !!(today && save.heartFreeDay === today);
  const bFree = $('#bHeartFree'), fSub = $('#heartFreeSub'), fCost = $('#heartFreeCost');
  if (bFree) bFree.disabled = freeUsed;
  if (fSub) fSub.textContent = freeUsed ? 'きょうのおうえん補給は受け取り済み（またあした！）' : 'ありんこ隊からの差し入れ！毎日1回無料';
  if (fCost) fCost.textContent = freeUsed ? '受取済' : '無料';

  // セクション②：ひと休み＆満タン通知予約ボックス
  const restBox = $('#heartRestBox'), etaEl = $('#heartFullEta'), restDesc = $('#heartRestDesc'), nBtn = $('#bHeartNotify');
  if (restBox) {
    const showRest = !inf && h < hMax;
    restBox.style.display = showRest ? '' : 'none';
    if (showRest) {
      const fullMs = heartFullAtMs();
      const hm = fmtClockHM(fullMs);
      if (etaEl) etaEl.textContent = hm ? (hm + 'ごろ満タン') : '';
      const ps = window.AF_pushNotify && typeof window.AF_pushNotify.getState === 'function' ? window.AF_pushNotify.getState() : null;
      if (ps && ps.subscribed) {
        if (restDesc) restDesc.textContent = 'ありんこ隊も甘いお菓子で休憩中♪ 満タンになったらスマホ通知でお呼びするね！';
        if (nBtn) {
          nBtn.classList.add('done');
          nBtn.disabled = true;
          nBtn.textContent = '🔔 満タン通知 予約ずみ ✓' + (hm ? '（' + hm + 'ごろ）' : '');
        }
      } else {
        const rw = ps && ps.rewardLabel ? ('（' + ps.rewardLabel + '）') : '';
        const needA2hs = !!(ps && ps.isIOS && !ps.isStandalone);
        if (restDesc) {
          restDesc.textContent = needA2hs
            ? 'ありんこ隊もひと休み中♪ ホーム画面に追加すると「❤️満タン通知」を受け取れるよ！'
            : 'ありんこ隊もひと休み中♪ 通知をONにしておくと、満タンになった瞬間にすぐお知らせするよ！';
        }
        if (nBtn) {
          nBtn.classList.remove('done');
          nBtn.disabled = !!(ps && ps.busy);
          nBtn.textContent = needA2hs
            ? ('📲 ホーム画面に追加して満タン通知ON' + rw)
            : ('🔔 満タンになったら通知でお知らせ' + rw);
        }
      }
    }
  }
}
function spawnHeartRainbowMagic(cx, cy) {
  const layer = $('#heartMagicLayer');
  if (!layer) return;
  const cols = ['#ff4b82', '#ff942e', '#ffe033', '#3ee082', '#2ec8ff', '#6c7dff', '#cc6bff'];
  let rbPaths = '';
  for (let i = 0; i < cols.length; i++) {
    const r = 60 - i * 4.7;
    const x1 = (76 - r).toFixed(1), x2 = (76 + r).toFixed(1);
    rbPaths += '<path d="M ' + x1 + ' 72 A ' + r.toFixed(1) + ' ' + r.toFixed(1) + ' 0 0 1 ' + x2 + ' 72" stroke="' + cols[i] + '" stroke-width="4.6" style="--rd:' + (i * 0.018).toFixed(3) + 's"/>';
  }
  const glyphs = ['✦', '★', '✧', '✦', '★', '✦', '✧', '★', '✦', '✧', '★', '✦', '✧', '✦'];
  let sparks = '';
  for (let i = 0; i < glyphs.length; i++) {
    const ang = -Math.PI * 1.12 + (i / (glyphs.length - 1)) * Math.PI * 1.24 + (Math.random() - 0.5) * 0.16;
    const dist = 38 + (i % 3) * 20 + Math.random() * 14;
    const dx = (Math.cos(ang) * dist).toFixed(1);
    const dy = (Math.sin(ang) * dist - 10).toFixed(1);
    const sz = 12 + (i % 3) * 4;
    const rot = ((i % 2 ? 1 : -1) * (80 + i * 14)) + 'deg';
    const sd = (0.04 + (i % 5) * 0.035).toFixed(2) + 's';
    sparks += '<span class="hm-spark" style="font-size:' + sz + 'px;--sc:' + cols[i % cols.length] + ';--dx:' + dx + 'px;--dy:' + dy + 'px;--sr:' + rot + ';--sd:' + sd + '">' + glyphs[i] + '</span>';
  }
  layer.innerHTML =
    '<div class="hm-anchor" style="left:' + cx.toFixed(1) + 'px;top:' + cy.toFixed(1) + 'px">' +
      '<div class="hm-aura"></div>' +
      '<div class="hm-ring"></div>' +
      '<svg class="hm-rainbow" viewBox="0 0 152 88" aria-hidden="true">' + rbPaths + '</svg>' +
      '<div class="hm-fly-heart">' + heartSvgHtml(true) + '</div>' +
      sparks +
      '<span class="hm-minus">−1</span>' +
    '</div>';
}
function playHeartConsumeFx(before, after, secAfter, onDone) {
  const tok = ++_heartUI.fxTok;
  _heartUI.consuming = true;
  if (typeof Sound !== 'undefined' && Sound.heartSpend) Sound.heartSpend();
  haptic(14);
  const homeBar = $('#homeHeartBar');
  let useHome = false;
  if (G.overlay === 'title' && homeBar) {
    const r = homeBar.getBoundingClientRect();
    if (r.width > 0 && r.height > 0 && r.top >= -8 && r.bottom <= window.innerHeight + 8) useHome = true;
  }
  const hMax = typeof heartMax === 'function' ? heartMax() : HEART_MAX;
  const slotIdx = Math.min(hMax - 1, Math.max(0, before - 1));
  const secBefore = before >= hMax ? 0 : secAfter;
  let slotsEl, pillEl, barEl, dotEl, fxBox = null;
  if (useHome) {
    slotsEl = $('#homeHeartSlots'); pillEl = $('#homeHeartPill'); barEl = homeBar; dotEl = $('#homeHeartDot');
    renderHeartBarDOM(slotsEl, pillEl, barEl, dotEl, before, secBefore);
  } else {
    fxBox = $('#heartConsumeFx');
    slotsEl = $('#fxHeartSlots'); pillEl = $('#fxHeartPill'); barEl = fxBox ? fxBox.querySelector('.heart-bar') : null; dotEl = null;
    renderHeartBarDOM(slotsEl, pillEl, barEl, null, before, secBefore);
    if (fxBox) fxBox.classList.add('show');
  }
  const startBurst = () => {
    if (tok !== _heartUI.fxTok) return;
    const targetSlot = slotsEl ? slotsEl.querySelector('.hb-slot[data-hi="' + slotIdx + '"]') : null;
    let cx = innerWidth * 0.5, cy = Math.max(82, innerHeight * 0.14);
    if (targetSlot) {
      const tr = targetSlot.getBoundingClientRect();
      if (tr.width > 0 && tr.height > 0) { cx = tr.left + tr.width * 0.5; cy = tr.top + tr.height * 0.5; }
    }
    spawnHeartRainbowMagic(cx, cy);
    setTimeout(() => {
      if (tok !== _heartUI.fxTok) return;
      renderHeartBarDOM(slotsEl, pillEl, barEl, dotEl, after, secAfter);
      const afterSlot = slotsEl ? slotsEl.querySelector('.hb-slot[data-hi="' + slotIdx + '"]') : null;
      if (afterSlot) afterSlot.classList.add('pop');
      if (pillEl) pillEl.classList.add('bump');
    }, 160);
    setTimeout(() => {
      if (tok !== _heartUI.fxTok) return;
      if (fxBox) fxBox.classList.remove('show');
      _heartUI.consuming = false;
      updateHeartUI();
      if (typeof onDone === 'function') onDone();
    }, 860);
    setTimeout(() => {
      if (tok !== _heartUI.fxTok) return;
      const layer = $('#heartMagicLayer');
      if (layer) layer.innerHTML = '';
    }, 1060);
  };
  if (useHome) startBurst();
  else requestAnimationFrame(() => requestAnimationFrame(startBurst));
}
function playHeartRefillScreenFx(hr, opts) {
  if (!hr || !(hr.delta > 0)) return;
  opts = opts || {};
  const layer = $('#heartRefillFxLayer');
  if (!layer) return;
  const tok = (_heartUI.refillFxTok = (_heartUI.refillFxTok || 0) + 1);
  const reduced = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const titleTxt = hr.refilledToMax
    ? '❤️ ハートがまんたんに回復！'
    : ('💖 ボーナスハート +' + hr.delta + ' ゲット！');
  const subTxt = '❤️ ' + hr.before + ' → ' + hr.after + (hr.refilledToMax ? '（+' + hr.delta + 'こ・MAX！）' : '（ボーナス！）');
  if (reduced) {
    layer.innerHTML = opts.showBanner
      ? '<div class="hrf-top-banner"><b>' + titleTxt + '</b><span>' + subTxt + '</span></div>'
      : '<div class="hrf-vignette"></div>';
    setTimeout(() => { if (tok === _heartUI.refillFxTok) layer.innerHTML = ''; }, 1800);
    return;
  }
  let html = '<div class="hrf-backdrop"></div><div class="hrf-vignette"></div>';
  html += '<div class="hrf-wave" style="--wd:0s"></div><div class="hrf-wave" style="--wd:.2s"></div>';
  const heartSvg = heartSvgHtml(true);
  for (let i = 0; i < 22; i++) {
    const x = (6 + (i / 21) * 88 + (Math.random() - 0.5) * 6).toFixed(1) + '%';
    const y = (22 + Math.random() * 76).toFixed(1) + '%';
    const dx = ((Math.random() - 0.5) * 140).toFixed(1) + 'px';
    const dy = (-(28 + Math.random() * 34)).toFixed(1) + 'vh';
    const sz = Math.round(22 + Math.random() * 20) + 'px';
    const dur = (1.35 + Math.random() * 0.65).toFixed(2) + 's';
    const del = (i * 0.032 + Math.random() * 0.08).toFixed(2) + 's';
    const r0 = Math.round((Math.random() - 0.5) * 32) + 'deg';
    const r1 = Math.round((Math.random() - 0.5) * 26) + 'deg';
    const r2 = Math.round((Math.random() - 0.5) * 38) + 'deg';
    html += '<div class="hrf-p" style="--x:' + x + ';--y:' + y + ';--dx:' + dx + ';--dy:' + dy + ';--sz:' + sz + ';--dur:' + dur + ';--del:' + del + ';--r0:' + r0 + ';--r1:' + r1 + ';--r2:' + r2 + '">' + heartSvg + '</div>';
  }
  const stars = ['✦', '★', '✧', '✦'];
  for (let i = 0; i < 10; i++) {
    const x = (10 + (i / 9) * 80 + (Math.random() - 0.5) * 8).toFixed(1) + '%';
    const y = (65 + Math.random() * 32).toFixed(1) + '%';
    const dx = ((Math.random() - 0.5) * 120).toFixed(1) + 'px';
    const dy = (-(48 + Math.random() * 36)).toFixed(1) + 'vh';
    const sz = Math.round(16 + Math.random() * 14) + 'px';
    const dur = (1.15 + Math.random() * 0.55).toFixed(2) + 's';
    const del = (0.06 + i * 0.045).toFixed(2) + 's';
    html += '<div class="hrf-p star" style="--x:' + x + ';--y:' + y + ';--dx:' + dx + ';--dy:' + dy + ';--sz:' + sz + ';--dur:' + dur + ';--del:' + del + '">' + stars[i % stars.length] + '</div>';
  }
  if (opts.showBanner) {
    html += '<div class="hrf-top-banner"><b>' + titleTxt + '</b><span>' + subTxt + '</span></div>';
  }
  layer.innerHTML = html;
  if (typeof Fx !== 'undefined' && Fx.burst) {
    const hCols = ['#ff4b82', '#ff8fb3', '#ffd666', '#ffffff'];
    Fx.burst(innerWidth * 0.22, innerHeight * 0.42, 26, 300, ['star', 'dot'], hCols);
    Fx.burst(innerWidth * 0.78, innerHeight * 0.42, 26, 300, ['star', 'dot'], hCols);
    setTimeout(() => {
      if (tok === _heartUI.refillFxTok && typeof Fx !== 'undefined' && Fx.burst) {
        Fx.burst(innerWidth * 0.5, innerHeight * 0.22, 34, 340, ['star', 'conf', 'dot'], hCols);
      }
    }, 180);
  }
  setTimeout(() => {
    if (tok !== _heartUI.refillFxTok) return;
    layer.innerHTML = '';
  }, 2400);
}
function openHeartModal(opts) {
  opts = opts || {};
  _heartUI.retOv = opts.retOv != null ? opts.retOv : (G.overlay || 'title');
  _heartUI.pendingAction = typeof opts.pendingAction === 'function' ? opts.pendingAction : null;
  _heartUI.pendingCancel = typeof opts.pendingCancel === 'function' ? opts.pendingCancel : null;
  renderHeartModal();
  showOv('heart');
}
function closeHeartModal(fromRefill) {
  const act = _heartUI.pendingAction, cancel = _heartUI.pendingCancel, ret = _heartUI.retOv;
  _heartUI.pendingAction = null; _heartUI.pendingCancel = null;
  if (fromRefill && act && (hasHeartInf() || syncHearts(false) >= 1)) {
    if (ret) showOv(ret); else hideOv();
    spendHeartForPlay({ free: false }, act);
    return;
  }
  if (!fromRefill && cancel) cancel();
  if (ret) showOv(ret); else hideOv();
}
function spendHeartForPlay(opts, onOk) {
  opts = opts || {};
  if (_heartUI.consuming) return false;
  const isFirstSt1 = !!(save && save.cleared && !save.cleared[idAt(1)] && (!opts.id || posOf(opts.id) === 1));
  const exempt = !!(opts.free || G.firstSim || G.auto || isFirstSt1 || hasHeartInf() || (typeof isDevMode === 'function' && isDevMode()));
  if (exempt) { onOk(); return true; }
  syncHearts(true);
  if (save.hearts >= 1) {
    const before = save.hearts;
    save.hearts--;
    const hMax = typeof heartMax === 'function' ? heartMax() : HEART_MAX;
    if (save.hearts < hMax && !save.heartAt) save.heartAt = Date.now();
    persist();
    notifyHeartSchedule(false);
    const after = save.hearts, secAfter = heartNextSec();
    playHeartConsumeFx(before, after, secAfter, onOk);
    return true;
  }
  Sound.tap();
  openHeartModal({ retOv: G.overlay || 'title', pendingAction: onOk, pendingCancel: opts.onCancel });
  return false;
}
(function bindHeartEvents() {
  const homeBar = $('#homeHeartBar');
  if (homeBar) {
    const openH = () => { if (_heartUI.consuming) return; Sound.tap(); openHeartModal({ retOv: 'title' }); };
    homeBar.addEventListener('click', openH);
    homeBar.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openH(); } });
  }
  const bClose = $('#bHeartClose');
  if (bClose) bClose.addEventListener('click', () => { Sound.tap(); closeHeartModal(false); });
  const bFree = $('#bHeartFree');
  if (bFree) bFree.addEventListener('click', () => {
    const today = dayKey();
    if (save.heartFreeDay === today) return;
    save.heartFreeDay = today;
    grantHearts(3, false);
    Sound.nice(); haptic(16);
    flyRewardToHud('heart', 3, bFree);
    Fx.burst(innerWidth / 2, innerHeight * 0.35, 36, 260, ['star', 'dot']);
    toast('❤️ おうえん補給でハート +3 ゲット！', 2600);
    if (_heartUI.pendingAction) closeHeartModal(true);
    else renderHeartModal();
  });
  const bShop = $('#bHeartShop'), bNotify = $('#bHeartNotify');
  if (bShop) bShop.addEventListener('click', () => { Sound.tap(); openShop('heart', 'j_heart'); });
  if (bNotify) bNotify.addEventListener('click', async () => {
    Sound.tap();
    if (!window.AF_pushNotify) { toast('通知機能を読み込み中だよ', 2200); return; }
    const ps = typeof window.AF_pushNotify.getState === 'function' ? window.AF_pushNotify.getState() : null;
    if (ps && ps.subscribed) return;
    if (ps && ((ps.isIOS && !ps.isStandalone) || !ps.hasPush || ps.perm === 'denied')) {
      window.AF_pushNotify.openGuide('heart');
      return;
    }
    const ok = await window.AF_pushNotify.enable();
    if (ok) {
      notifyHeartSchedule(true);
      renderHeartModal();
    }
  });
  setInterval(() => {
    if (!save || _heartUI.consuming) return;
    const hMax = typeof heartMax === 'function' ? heartMax() : HEART_MAX;
    if (save.hearts < hMax || hasHeartInf()) updateHeartUI();
  }, 1000);
})();

/* ================= Phase 3: サブ画面共通HUD・報酬フライ演出・出撃じゅんび ================= */
function updateSubResHud() {
  if (!save) return;
  const cEl = $('#subResCoins'), hEl = $('#subResHearts'), hb = $('#subResHeartBtn');
  if (cEl) cEl.textContent = (save.coins || 0).toLocaleString();
  const h = syncHearts(false), inf = hasHeartInf();
  const hMax = typeof heartMax === 'function' ? heartMax() : HEART_MAX;
  if (hEl) hEl.textContent = inf ? '♾️' : (h > hMax ? (hMax + '+' + (h - hMax)) : (h + '/' + hMax));
  if (hb) hb.classList.toggle('low', !inf && h <= 1);
}
function flyRewardToHud(type, count, originEl) {
  try {
    const n = clamp(Math.round(count || 5), 3, 7);
    let sx = innerWidth * 0.5, sy = innerHeight * 0.46;
    if (originEl && typeof originEl.getBoundingClientRect === 'function') {
      const or = originEl.getBoundingClientRect();
      if (or.width > 0 && or.height > 0) { sx = or.left + or.width * 0.5; sy = or.top + or.height * 0.5; }
    }
    let targetEl = null;
    if (type === 'heart') {
      const cands = G.overlay === 'heart'
        ? ['#heartIcons', '#homeHeartBar']
        : (G.overlay === 'title' ? ['#homeHeartBar'] : ['#subResHeartBtn', '#homeHeartBar']);
      for (const s of cands) { const e = $(s); if (e && e.getBoundingClientRect().width > 0) { targetEl = e; break; } }
    } else {
      const cands = G.overlay === 'title'
        ? ['#titleInfo [data-hub="shop"]', '#coinPill']
        : ['#subResCoinBtn', '#coinPill', '#titleInfo [data-hub="shop"]'];
      for (const s of cands) { const e = $(s); if (e && e.getBoundingClientRect().width > 0) { targetEl = e; break; } }
    }
    let tx = innerWidth * 0.5, ty = 26;
    if (targetEl) {
      const tr = targetEl.getBoundingClientRect();
      if (tr.width > 0 && tr.height > 0) { tx = tr.left + tr.width * 0.5; ty = tr.top + tr.height * 0.5; }
    }
    const bumpTarget = () => {
      if (!targetEl) return;
      targetEl.classList.remove('hud-bump');
      void targetEl.offsetWidth;
      targetEl.classList.add('hud-bump');
      setTimeout(() => targetEl.classList.remove('hud-bump'), 400);
    };
    for (let i = 0; i < n; i++) {
      const tok = document.createElement('div');
      tok.className = 'fly-tok';
      tok.innerHTML = type === 'heart' ? heartSvgHtml(true) : (type === 'ticket' ? '🎟️' : '🪙');
      document.body.appendChild(tok);
      const spreadX = (Math.random() - 0.5) * 68;
      const spreadY = (Math.random() - 0.5) * 34;
      const mx = (sx + tx) * 0.5 + spreadX * 1.15;
      const my = Math.min(sy, ty) - 24 + spreadY;
      const delay = i * 48;
      if (typeof tok.animate === 'function') {
        const anim = tok.animate([
          { transform: 'translate(' + (sx - 12).toFixed(1) + 'px,' + (sy - 12).toFixed(1) + 'px) scale(.4)', opacity: 0 },
          { transform: 'translate(' + (sx + spreadX * 0.6 - 12).toFixed(1) + 'px,' + (sy + spreadY * 0.6 - 16).toFixed(1) + 'px) scale(1.18)', opacity: 1, offset: 0.22 },
          { transform: 'translate(' + (mx - 12).toFixed(1) + 'px,' + (my - 12).toFixed(1) + 'px) scale(1.02)', opacity: 1, offset: 0.62 },
          { transform: 'translate(' + (tx - 12).toFixed(1) + 'px,' + (ty - 12).toFixed(1) + 'px) scale(.55)', opacity: 0.2 }
        ], { duration: 540, delay, easing: 'cubic-bezier(.22,.85,.35,1)', fill: 'both' });
        anim.onfinish = () => {
          tok.remove();
          if (i === 0 || i === n - 1) bumpTarget();
        };
      } else {
        setTimeout(() => { tok.remove(); if (i === n - 1) bumpTarget(); }, 300 + delay);
      }
    }
  } catch (e) {}
}
const _prepUI = { retOv: 'title', onStart: null };
function openPrepSheet(cfg, onStart) {
  cfg = cfg || {};
  const skip = !!(save && save.settings && save.settings.skipPrep);
  if (skip || G.auto || G.firstSim || (typeof isDevMode === 'function' && isDevMode())) {
    onStart();
    return;
  }
  _prepUI.retOv = cfg.retOv != null ? cfg.retOv : (G.overlay || 'title');
  _prepUI.onStart = onStart;
  const badgeEl = $('#prepBadge'), titleEl = $('#prepTitle'), subEl = $('#prepSub'), statsEl = $('#prepStats'), hEl = $('#prepHearts'), goEl = $('#bPrepGo'), chk = $('#chkPrepSkip');
  if (badgeEl) {
    badgeEl.className = 'prep-badge' + (cfg.kind ? ' ' + cfg.kind : '');
    badgeEl.textContent = cfg.badge || '⚡ 出撃じゅんび';
  }
  if (titleEl) titleEl.textContent = cfg.title || 'ステージ挑戦';
  if (subEl) subEl.textContent = cfg.sub || '';
  if (statsEl) {
    const items = cfg.stats || [];
    statsEl.innerHTML = items.map(it => '<div class="prep-stat"><small>' + it[0] + '</small><b>' + it[1] + '</b></div>').join('');
  }
  const h = syncHearts(true);
  const hMax = typeof heartMax === 'function' ? heartMax() : HEART_MAX;
  if (hEl) {
    let html = '';
    for (let i = 0; i < hMax; i++) {
      const on = i < h;
      html += '<span class="hb-slot ' + (on ? 'on' : 'off') + '">' + heartSvgHtml(on) + '</span>';
    }
    html += h >= 1 ? '<span class="ph-cost">消費 ❤️1</span>' : '<span class="ph-cost zero">💔 不足</span>';
    hEl.innerHTML = html;
  }
  if (goEl) goEl.innerHTML = h >= 1 ? '▶ スタート！ <span class="play-hcost">❤️1</span>' : '❤️ 回復してスタート';
  if (chk) chk.checked = !!(save && save.settings && save.settings.skipPrep);
  showOv('prep');
}
(function bindPhase3Events() {
  const cBtn = $('#subResCoinBtn'), hBtn = $('#subResHeartBtn');
  if (cBtn) cBtn.addEventListener('click', () => { Sound.tap(); if (G.overlay !== 'shop') openShop(G.overlay || 'title'); });
  if (hBtn) hBtn.addEventListener('click', () => { Sound.tap(); openHeartModal({ retOv: G.overlay || 'title' }); });
  const bCancel = $('#bPrepCancel'), bGo = $('#bPrepGo'), chk = $('#chkPrepSkip');
  if (chk) chk.addEventListener('change', () => {
    if (!save.settings) save.settings = {};
    save.settings.skipPrep = !!chk.checked;
    persist();
  });
  if (bCancel) bCancel.addEventListener('click', () => {
    Sound.tap();
    const ret = _prepUI.retOv;
    _prepUI.onStart = null;
    if (ret) showOv(ret); else hideOv();
  });
  if (bGo) bGo.addEventListener('click', () => {
    const fn = _prepUI.onStart, ret = _prepUI.retOv;
    _prepUI.onStart = null;
    if (ret) showOv(ret); else hideOv();
    if (typeof fn === 'function') fn();
  });
})();
function metaInit(force) {
  for (const k in META_DEF) {
    const d = META_DEF[k], v = save[k];
    if (force || v == null || typeof v !== typeof d || Array.isArray(v) !== Array.isArray(d)) save[k] = JSON.parse(JSON.stringify(d));
  }
  if (!save.flags || typeof save.flags !== 'object') save.flags = { help: 0, lp: 0 };
  if (!save.flags.uxV2) {
    save.settings.wash = true;
    save.flags.uxV2 = 1;
  }
  if (save.skins.indexOf('none') < 0) save.skins.unshift('none');
  save.skins = save.skins.filter(k => SKINS.some(s => s.k === k));
  if (!save.skinCnt || typeof save.skinCnt !== 'object') save.skinCnt = { none: 1 };
  for (const k of save.skins) if (!(save.skinCnt[k] > 0)) save.skinCnt[k] = 1;
  for (const k in save.skinCnt) {
    if (!SKINS.some(s => s.k === k) || !(save.skinCnt[k] > 0)) { delete save.skinCnt[k]; continue; }
    save.skinCnt[k] = Math.floor(save.skinCnt[k]);
    if (save.skins.indexOf(k) < 0) save.skins.push(k);
  }
  save.skinCnt.none = 1;
  if (save.skins.indexOf(save.skin) < 0) save.skin = 'none';
  save.qlv = clamp(Math.floor(save.qlv) || 1, 1, Q_MAX);
  save.qexp = Math.max(0, Math.floor(save.qexp) || 0);
  while (save.qlv < Q_MAX && save.qexp >= qNeed(save.qlv)) { save.qexp -= qNeed(save.qlv); save.qlv++; }
  if (save.qlv >= Q_MAX) save.qexp = 0;
  // ありんこ隊Lv（既存セーブはクリア面数・女王Lvから損しない初期Lvを自動引き継ぎ）
  if (!save.plv || save.plv < 1) {
    const clearedN = save.cleared ? Object.keys(save.cleared).length : 0;
    save.plv = (clearedN > 0 || save.qlv > 1) ? clamp(Math.max(save.qlv, clearedN + 1), 1, P_MAX) : 1;
    save.pexp = 0;
  }
  save.plv = clamp(Math.floor(save.plv) || 1, 1, P_MAX);
  save.pexp = Math.max(0, Math.floor(save.pexp) || 0);
  while (save.plv < P_MAX && save.pexp >= pNeed(save.plv)) { save.pexp -= pNeed(save.plv); save.plv++; }
  if (save.plv >= P_MAX) save.pexp = 0;
  if (typeof save.heartFreeDay !== 'string') save.heartFreeDay = '';
  save.heartInfUntil = Math.max(0, Math.floor(Number(save.heartInfUntil) || 0));
  syncHearts(false);
  save.feverG = clamp(Number(save.feverG) || 0, 0, 0.85);
  save.coins = Math.max(0, Math.floor(save.coins) || 0);
  save.food = Math.max(0, Math.floor(save.food) || 0);
  save.tickets = Math.max(0, Math.floor(save.tickets) || 0);
  save.hintT = Math.max(0, Math.floor(save.hintT) || 0);
  save.scanT = Math.max(0, Math.floor(save.scanT) || 0);
  save.undoT = Math.max(0, Math.floor(save.undoT) || 0);
  save.undoSubUntil = Math.max(0, Math.floor(save.undoSubUntil) || 0);
  if (!save.flags.undoGift1) {
    save.undoT += 10;
    save.flags.undoGift1 = 1;
  }
  for (const k in save.best) if (!(+k >= 1 && +k <= TOTAL) || !save.best[k] || typeof save.best[k].t !== 'number') delete save.best[k];
  if (!Array.isArray(save.mis.list)) save.mis = JSON.parse(JSON.stringify(META_DEF.mis));
  if (!Array.isArray(save.seenTalk)) save.seenTalk = [];
  if (!Array.isArray(save.seenStories)) save.seenStories = [];
  if (!save.bingo || typeof save.bingo !== 'object') save.bingo = { card: 0, claimed: {} };
  if (!save.bingo.claimed || typeof save.bingo.claimed !== 'object') save.bingo.claimed = {};
  save.bingo.card = clamp(Math.floor(save.bingo.card) || 0, 0, BINGO_CARDS.length - 1);
  if (!save.shopBought || typeof save.shopBought !== 'object' || Array.isArray(save.shopBought)) save.shopBought = {};
  save.jewels = Math.max(0, Math.floor(Number(save.jewels) || 0));
  if (!save.royalPass || typeof save.royalPass !== 'object') save.royalPass = { tier: '', until: 0, joinAt: 0, lastClaimDay: '', months: 0 };
  if (typeof save.royalPass.tier !== 'string') save.royalPass.tier = '';
  save.royalPass.until = Math.max(0, Math.floor(Number(save.royalPass.until) || 0));
  save.royalPass.joinAt = Math.max(0, Math.floor(Number(save.royalPass.joinAt) || 0));
  if (typeof save.royalPass.lastClaimDay !== 'string') save.royalPass.lastClaimDay = '';
  save.royalPass.months = Math.max(0, Math.floor(Number(save.royalPass.months) || 0));
  if (!Array.isArray(save.shopReceipts)) save.shopReceipts = [];
  if (!Array.isArray(save.roomArts)) save.roomArts = [];
  save.roomArts = [...new Set(save.roomArts.map(x => Math.floor(Number(x) || 0)).filter(x => x >= 1 && x <= TOTAL && save.cleared[x]))].slice(0, 3);
  if (typeof save.expTicketDay !== 'string') save.expTicketDay = '';
  seenTalkSet = new Set(save.seenTalk);
  persist();
}
metaInit(false);
G.waitIds = new Set();
G.perk = perks(); G.spdMul = G.perk.speed;

/* ================= セリフビンゴ：集計・判定・UI ================= */
const BINGO_IDX = (() => {
  const colorSet = new Set();
  for (const t of TALK_COLOR) for (const cn of COLOR_NAME) colorSet.add(t.replace('{c}', cn));
  const themeSets = {};
  for (const k in TALK_THEME) themeSets[k] = new Set(TALK_THEME[k]);
  for (const a of ARTS) {
    const S = TALK_STAGE[a.n];
    if (!S || !themeSets[a.t]) continue;
    for (const grp of ['hi', 'p', 'c', 'j', 'q']) for (const s of S[grp]) themeSets[a.t].add(s);
  }
  const stageAll = {}, stageC = {}, stageQ = {}, stageJ = {};
  const allC = new Set(), allQ = new Set(), allJ = new Set();
  for (const k in TALK_STAGE) {
    const S = TALK_STAGE[k];
    stageAll[k] = new Set([...S.hi, ...S.p, ...S.c, ...S.j, ...S.q]);
    stageC[k] = new Set(S.c);
    stageQ[k] = new Set(S.q);
    stageJ[k] = new Set(S.j);
    S.c.forEach(s => allC.add(s));
    S.q.forEach(s => allQ.add(s));
    S.j.forEach(s => allJ.add(s));
  }
  const kindSets = {};
  for (const k in TALK) kindSets[k] = new Set(TALK[k]);
  const allTalk = new Set([...colorSet]);
  Object.values(themeSets).forEach(st => st.forEach(s => allTalk.add(s)));
  Object.values(stageAll).forEach(st => st.forEach(s => allTalk.add(s)));
  Object.values(kindSets).forEach(st => st.forEach(s => allTalk.add(s)));
  return { colorSet, themeSets, stageAll, stageC, stageQ, stageJ, allC, allQ, allJ, kindSets, totalTalk: allTalk.size };
})();
const KIND_LABEL = {
  go: 'しゅつどう', pick: 'ひろった', lift: 'もちあげ', carry: 'はこび中', home: 'とうちゃく',
  combo: 'コンボ', fever: 'フィーバー', gold: '金キャンディ', clear: 'クリア', star3: '★3クリア', jam: '渋滞', queen: '女王さま'
};
function countSetSeen(set) {
  if (!set) return 0;
  let n = 0;
  for (const s of set) if (seenTalkSet.has(s)) n++;
  return n;
}
function bingoCellInfo(cell) {
  const tp = cell[0];
  if (tp === 'F') return { label: 'FREE', sub: '🐜', detail: 'ボーナスFREEマス！最初から達成ずみだよ', cur: 1, max: 1, done: true, free: true };
  if (tp === 'T') {
    const max = cell[1], cur = Math.min(seenTalkSet.size, max);
    return { label: 'セリフ計', sub: max + '種', detail: '表示されたセリフを合計 ' + max + '種類 見る（いま ' + seenTalkSet.size + ' / ' + max + '）', cur, max, done: seenTalkSet.size >= max };
  }
  if (tp === 'C') {
    const max = cell[1], raw = countSetSeen(BINGO_IDX.colorSet), cur = Math.min(raw, max);
    return { label: '色セリフ', sub: max + '種', detail: '色名入りのセリフを ' + max + '種類 見る（いま ' + raw + ' / ' + max + '）', cur, max, done: raw >= max };
  }
  if (tp === 'S') {
    const k = cell[1], max = cell[2], raw = countSetSeen(BINGO_IDX.stageAll[k]), cur = Math.min(raw, max);
    return { label: k, sub: cur + '/' + max, detail: '「' + k + '」の専用セリフを ' + max + '種類 見る（いま ' + raw + ' / ' + max + '）', cur, max, done: raw >= max };
  }
  if (tp === 'Sc') {
    const k = cell[1], max = cell[2], raw = countSetSeen(BINGO_IDX.stageC[k]), cur = Math.min(raw, max);
    return { label: k + '🎉', sub: cur + '/' + max, detail: '「' + k + '」のクリア時セリフを ' + max + '種類 見る（いま ' + raw + ' / ' + max + '）', cur, max, done: raw >= max };
  }
  if (tp === 'Sq') {
    const k = cell[1], max = cell[2], raw = countSetSeen(BINGO_IDX.stageQ[k]), cur = Math.min(raw, max);
    return { label: k + '👑', sub: cur + '/' + max, detail: '「' + k + '」選択中・クリア後の女王さまセリフを ' + max + '種類 見る（いま ' + raw + ' / ' + max + '）', cur, max, done: raw >= max };
  }
  if (tp === 'Sj') {
    const k = cell[1], max = cell[2], raw = countSetSeen(BINGO_IDX.stageJ[k]), cur = Math.min(raw, max);
    return { label: k + '💦', sub: cur + '/' + max, detail: '「' + k + '」の渋滞時セリフを ' + max + '種類 見る（いま ' + raw + ' / ' + max + '）', cur, max, done: raw >= max };
  }
  if (tp === 'G') {
    const k = cell[1], max = cell[2], raw = countSetSeen(BINGO_IDX.themeSets[k]), cur = Math.min(raw, max);
    return { label: k, sub: cur + '/' + max, detail: '「' + k + '」ジャンルのセリフを ' + max + '種類 見る（いま ' + raw + ' / ' + max + '）', cur, max, done: raw >= max };
  }
  if (tp === 'K') {
    const k = cell[1], max = cell[2], raw = countSetSeen(BINGO_IDX.kindSets[k]), cur = Math.min(raw, max);
    const lbl = KIND_LABEL[k] || k;
    return { label: lbl, sub: cur + '/' + max, detail: '「' + lbl + '」の場面セリフを ' + max + '種類 見る（いま ' + raw + ' / ' + max + '）', cur, max, done: raw >= max };
  }
  if (tp === 'AC') {
    const max = cell[1], raw = countSetSeen(BINGO_IDX.allC), cur = Math.min(raw, max);
    return { label: '専用🎉', sub: cur + '/' + max, detail: '各ステージ専用のクリア時セリフを合計 ' + max + '種類 見る（いま ' + raw + ' / ' + max + '）', cur, max, done: raw >= max };
  }
  if (tp === 'AQ') {
    const max = cell[1], raw = countSetSeen(BINGO_IDX.allQ), cur = Math.min(raw, max);
    return { label: '専用👑', sub: cur + '/' + max, detail: '各ステージ専用の女王さまセリフを合計 ' + max + '種類 見る（いま ' + raw + ' / ' + max + '）', cur, max, done: raw >= max };
  }
  if (tp === 'AJ') {
    const max = cell[1], raw = countSetSeen(BINGO_IDX.allJ), cur = Math.min(raw, max);
    return { label: '専用💦', sub: cur + '/' + max, detail: '各ステージ専用の渋滞時セリフを合計 ' + max + '種類 見る（いま ' + raw + ' / ' + max + '）', cur, max, done: raw >= max };
  }
  return { label: '?', sub: '', detail: '', cur: 0, max: 1, done: false };
}
function bingoCardStatus(card) {
  const cells = card.cells.map(bingoCellInfo);
  const cl = save.bingo.claimed[card.id] || { lines: [], comp: false };
  const claimedSet = new Set(Array.isArray(cl.lines) ? cl.lines : []);
  const lineDone = BINGO_LINES.map(ln => ln.every(idx => cells[idx].done));
  const lineCount = lineDone.filter(Boolean).length;
  const allDone = lineCount === BINGO_LINES.length;
  const unclaimedLines = [];
  for (let i = 0; i < BINGO_LINES.length; i++) if (lineDone[i] && !claimedSet.has(i)) unclaimedLines.push(i);
  const unclaimedComp = allDone && !cl.comp;
  const inBingo = new Array(25).fill(false);
  lineDone.forEach((ok, li) => { if (ok) BINGO_LINES[li].forEach(idx => { inBingo[idx] = true; }); });
  return { cells, lineDone, lineCount, allDone, unclaimedLines, unclaimedComp, hasReward: unclaimedLines.length > 0 || unclaimedComp, inBingo, compClaimed: !!cl.comp };
}
function bingoSummary() {
  let lines = 0, comp = 0, ready = 0;
  for (const card of BINGO_CARDS) {
    const st = bingoCardStatus(card);
    lines += st.lineCount;
    if (st.allDone) comp++;
    if (st.hasReward) ready++;
  }
  return { lines, totalLines: BINGO_CARDS.length * 12, comp, totalCards: BINGO_CARDS.length, ready };
}
function fmtReward(r) {
  const p = [];
  if (r.c) p.push('🪙' + r.c);
  if (r.f) p.push('🍬' + r.f);
  if (r.h) p.push('💡' + r.h);
  if (r.s) p.push('🔍' + r.s);
  if (r.t) p.push('🎟️' + r.t);
  return p.join('＋');
}
function grantReward(r) {
  if (r.c) save.coins += r.c;
  if (r.f) save.food += r.f;
  if (r.h) save.hintT += r.h;
  if (r.s) save.scanT += r.s;
  if (r.t) save.tickets += r.t;
}
function bingoSnapshot() {
  return BINGO_CARDS.map(card => {
    const st = bingoCardStatus(card);
    let filled = 0, reach = 0;
    for (let i = 0; i < 25; i++) if (st.cells[i].done) filled++;
    for (const line of BINGO_LINES) {
      let d = 0;
      for (const idx of line) if (st.cells[idx].done) d++;
      if (d === 4) reach++;
    }
    return { filled, lines: st.lineCount, reach, ready: st.unclaimedLines.length + (st.unclaimedComp ? 1 : 0) };
  });
}
function calcBingoImpact(before) {
  const after = bingoSnapshot();
  let newCells = 0, newLines = 0, newReach = 0, readyCards = 0;
  for (let i = 0; i < after.length; i++) {
    const b = before && before[i] ? before[i] : { filled: 0, lines: 0, reach: 0 };
    newCells += Math.max(0, after[i].filled - b.filled);
    newLines += Math.max(0, after[i].lines - b.lines);
    newReach += Math.max(0, after[i].reach - b.reach);
    if (after[i].ready > 0) readyCards++;
  }
  const curIdx = clamp(save.bingo.card || 0, 0, after.length - 1);
  const curBefore = before && before[curIdx] ? before[curIdx] : { filled: 0, lines: 0 };
  const curAfter = after[curIdx] || { filled: 0, lines: 0 };
  return {
    newCells, newLines, newReach, readyCards, curIdx,
    curFilled: curAfter.filled,
    curCellDiff: Math.max(0, curAfter.filled - curBefore.filled),
    curLineDiff: Math.max(0, curAfter.lines - curBefore.lines)
  };
}
let lastBingoToast = 0;
window.isTalkSeen = text => seenTalkSet.has(text);
window.onTalkShown = text => {
  if (typeof G !== 'undefined' && G && G.level && G.level.custom) return;
  if (!text || seenTalkSet.has(text)) return;
  seenTalkSet.add(text);
  save.seenTalk.push(text);
  if (G.run && Array.isArray(G.run.newTalks) && G.run.newTalks.indexOf(text) < 0) {
    G.run.newTalks.push(text);
  }
  const dot = $('#bingoDot');
  let hasAny = false;
  for (const card of BINGO_CARDS) if (bingoCardStatus(card).hasReward) { hasAny = true; break; }
  if (dot) dot.classList.toggle('on', hasAny);
  updateStageTalkHud();
  persist();
};
let bingoSelCell = null;
function openBingo(from) {
  G.metaFrom = from;
  bingoSelCell = null;
  renderBingo();
  showOv('bingo');
}
function renderBingo() {
  const sum = bingoSummary(), totT = BINGO_IDX.totalTalk, pct = totT ? (Math.floor(1000 * seenTalkSet.size / totT) / 10).toFixed(1) : '0.0';
  $('#bgSum').innerHTML = 'みたセリフ：<b>' + seenTalkSet.size + '</b>/' + totT + '（' + pct + '%） ／ 達成：<b>' + sum.lines + '</b>/' + sum.totalLines + ' ライン ／ コンプ：<b>' + sum.comp + '</b>/' + sum.totalCards + ' 枚';
  const tabs = $('#bgTabs');
  tabs.innerHTML = '';
  BINGO_CARDS.forEach((c, idx) => {
    const st = bingoCardStatus(c);
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'bg-tab' + (idx === save.bingo.card ? ' on' : '') + (st.allDone ? ' done' : '');
    b.innerHTML = (st.allDone ? '★' : '') + c.num + (st.hasReward ? '<i></i>' : '');
    b.addEventListener('click', () => {
      save.bingo.card = idx;
      bingoSelCell = null;
      persist();
      Sound.tap();
      renderBingo();
    });
    tabs.appendChild(b);
  });
  const card = BINGO_CARDS[save.bingo.card] || BINGO_CARDS[0];
  const st = bingoCardStatus(card);
  $('#bgHead').innerHTML =
    '<div class="bg-head-t"><span>No.' + card.num + ' ' + card.title + '</span><span>' + (st.allDone ? '👑 コンプリート！' : st.lineCount + ' / 12 ライン') + '</span></div>' +
    '<div class="bg-head-d">' + card.desc + '</div>' +
    '<div class="bg-head-r">1ライン：' + fmtReward(card.lineR) + ' ｜ 全達成：' + fmtReward(card.compR) + '</div>';
  const grid = $('#bgGrid');
  grid.innerHTML = '';
  st.cells.forEach((ci, idx) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'bg-c' + (ci.done ? ' done' : '') + (st.inBingo[idx] ? ' bingo' : '') + (ci.free ? ' free' : '') + (bingoSelCell === idx ? ' sel' : '');
    b.innerHTML = (ci.done ? '<em>✅</em>' : '') + '<b>' + ci.label + '</b><span>' + ci.sub + '</span>';
    b.addEventListener('click', () => {
      bingoSelCell = idx;
      Sound.tap();
      renderBingo();
    });
    grid.appendChild(b);
  });
  const det = $('#bgDet');
  if (bingoSelCell != null && st.cells[bingoSelCell]) {
    const ci = st.cells[bingoSelCell];
    det.innerHTML = '<div>' + (ci.done ? '✅ ' : '▫️ ') + ci.detail + '</div><div class="abar"><i style="width:' + clamp(100 * ci.cur / ci.max, 0, 100) + '%"></i></div>';
  } else {
    det.innerHTML = '<div>マスをタップすると達成条件が見られるよ！いろいろなステージや女王さまのセリフを集めよう</div>';
  }
  const btn = $('#bBingoClaim');
  if (st.hasReward) {
    const tot = { c: 0, f: 0, h: 0, s: 0, t: 0 };
    const addR = r => { tot.c += r.c || 0; tot.f += r.f || 0; tot.h += r.h || 0; tot.s += r.s || 0; tot.t += r.t || 0; };
    st.unclaimedLines.forEach(() => addR(card.lineR));
    if (st.unclaimedComp) addR(card.compR);
    btn.style.display = 'block';
    btn.textContent = '🎁 ' + (st.unclaimedLines.length ? st.unclaimedLines.length + 'ライン' : '') + (st.unclaimedComp ? (st.unclaimedLines.length ? '＋' : '') + 'コンプリート' : '') + '報酬をうけとる！（' + fmtReward(tot) + '）';
  } else {
    btn.style.display = 'none';
  }
  const dot = $('#bingoDot');
  if (dot) dot.classList.toggle('on', sum.ready > 0);
}
function claimBingo() {
  const card = BINGO_CARDS[save.bingo.card] || BINGO_CARDS[0];
  const st = bingoCardStatus(card);
  if (!st.hasReward) return;
  const cl = save.bingo.claimed[card.id] || { lines: [], comp: false };
  if (!Array.isArray(cl.lines)) cl.lines = [];
  const tot = { c: 0, f: 0, h: 0, s: 0, t: 0 };
  const addR = r => { tot.c += r.c || 0; tot.f += r.f || 0; tot.h += r.h || 0; tot.s += r.s || 0; tot.t += r.t || 0; };
  st.unclaimedLines.forEach(li => { if (cl.lines.indexOf(li) < 0) cl.lines.push(li); grantReward(card.lineR); addR(card.lineR); });
  if (st.unclaimedComp) { cl.comp = true; grantReward(card.compR); addR(card.compR); }
  save.bingo.claimed[card.id] = cl;
  persist();
  Sound.fanfare();
  haptic(20);
  Fx.burst(innerWidth / 2, innerHeight * 0.35, 70, 420, ['star', 'conf', 'dot']);
  if (tot.c > 0) flyRewardToHud('coin', Math.min(7, Math.max(4, Math.ceil(tot.c / 150))), $('#bBingoClaim'));
  if (tot.t > 0) flyRewardToHud('ticket', Math.min(5, tot.t + 2), $('#bBingoClaim'));
  toast('🎯 ビンゴ報酬ゲット！ ' + fmtReward(tot), 3200);
  updateCoins(true);
  renderBingo();
}

function dayKey(off) { const d = new Date(); d.setDate(d.getDate() + (off || 0)); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
function strHash(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function totalStars() { let n = 0; for (let i = 1; i <= TOTAL; i++) if (save.cleared[i]) n += save.best[i] ? save.best[i].s : 1; return n; }
function hasUndoSub() { return !!((save && save.undoSubUntil > Date.now()) || (typeof hasRoyalPass === 'function' && hasRoyalPass())); }
function undoSubDaysLeft() {
  if (!hasUndoSub()) return 0;
  const uLeft = save && save.undoSubUntil > Date.now() ? Math.max(1, Math.ceil((save.undoSubUntil - Date.now()) / 86400000)) : 0;
  const rLeft = typeof royalPassDaysLeft === 'function' ? royalPassDaysLeft() : 0;
  return Math.max(uLeft, rLeft);
}
function priceOf(k) { return k === 'hint' ? Math.round(PRICE.hint * (1 - perks().hintCut)) : PRICE[k]; }
function priceLabel(k) {
  const R = G.run;
  if (k === 'undo') {
    if (hasUndoSub()) return '♾️パス';
    if (R && R.freeU > 0) return 'むりょう×' + R.freeU;
    if (save.undoT > 0) return '🎟️×' + save.undoT;
    return '🛒補充';
  }
  if (k === 'hint') {
    if (R && R.freeH > 0) return 'むりょう';
    if (save.hintT > 0) return '🎟️×' + save.hintT;
  }
  if (k === 'scan' && save.scanT > 0) return '🎟️×' + save.scanT;
  return '🪙' + priceOf(k);
}
function refreshPrices() {
  const a = $('#pUndo'), b = $('#pHint'), c = $('#pScan'), sc = $('#bScan'), on = !!(G.levelId && G.scanId === G.levelId);
  if (a) a.textContent = priceLabel('undo');
  if (b) b.textContent = priceLabel('hint');
  if (c) c.textContent = on ? 'ON' : priceLabel('scan');
  if (sc) sc.classList.toggle('on', on);
}
function runEarnedCoins(R = G.run) {
  if (!R) return 0;
  let c = 0;
  if (R.maxCombo >= 5) c += Math.floor(R.maxCombo / 5);
  if (R.fevers) c += R.fevers * 10 + R.fcoin;
  if (R.gold) c += R.gold * 15;
  if (R.nice) c += R.nice * 8;
  return c;
}
function showRunCoins() {
  return !!G.run && G.overlay !== 'title' && G.overlay !== 'clear' && G.overlay !== 'daily';
}
function updateCoins(bump) {
  $('#coinTxt').textContent = showRunCoins() ? runEarnedCoins(G.run) : save.coins;
  if (bump) { const p = $('#coinPill'); p.classList.remove('bump'); void p.offsetWidth; p.classList.add('bump'); }
  refreshPrices();
  if (typeof updateSubResHud === 'function') updateSubResHud();
  if (G.overlay === 'title') renderTitle();
}
// 支払い：使い放題パス・むりょう回数・無料チケット → コインの順に使う（もどすはコイン購入不可）
function payInfo(k) {
  const R = G.run;
  if (k === 'undo') {
    if (hasUndoSub()) return { ok: true, cost: '♾️ もどす使い放題パス有効中（あと' + undoSubDaysLeft() + '日）' };
    if (R && R.freeU > 0) return { ok: true, cost: 'このステージのむりょう回数 1かい（のこり ' + R.freeU + ' → ' + (R.freeU - 1) + '）' };
    if (save.undoT > 0) return { ok: true, cost: '🎟️ もどすチケット 1かい（のこり ' + save.undoT + ' → ' + (save.undoT - 1) + '）' };
    return { ok: false, needShop: 'undo' };
  }
  if (k === 'rewind' && hasUndoSub()) return { ok: true, cost: '♾️ もどす使い放題パス有効中' };
  if (k === 'hint') {
    if (R && R.freeH > 0) return { ok: true, cost: 'このステージのむりょう回数 1かい（のこり ' + R.freeH + ' → 0）' };
    if (save.hintT > 0) return { ok: true, cost: '🎟️ ヒント無料チケット 1まい（のこり ' + save.hintT + ' → ' + (save.hintT - 1) + '）' };
  }
  if (k === 'scan' && save.scanT > 0) return { ok: true, cost: '🎟️ 全部運べる無料チケット 1まい（のこり ' + save.scanT + ' → ' + (save.scanT - 1) + '）' };
  const p = priceOf(k);
  if (save.coins < p) return { ok: false, p };
  return { ok: true, cost: '🪙 ' + p + 'コイン（もちコイン ' + save.coins + ' → ' + (save.coins - p) + '）' };
}
function confirmSpend(opts, onOk) {
  const prev = G.overlay;
  $('#cfTitle').textContent = opts.title;
  $('#cfDesc').textContent = opts.desc;
  $('#cfCost').textContent = opts.costText || ('消費：' + opts.cost);
  $('#bCfOk').textContent = opts.okLabel || 'つかう！';
  $('#bCfCancel').style.display = opts.okOnly ? 'none' : '';
  G.cf = { prev, onOk };
  Sound.tap();
  showOv('confirm');
  // 直前のオーバーレイを背面に残す（裏のステージが透けて見えるのを防ぐ）
  if (prev && prev !== 'confirm') {
    const po = document.getElementById('ov-' + prev);
    if (po) po.classList.add('show');
  }
}
function pay(k) {
  const R = G.run;
  if (k === 'undo') {
    if (hasUndoSub()) return true;
    if (R && R.freeU > 0) { R.freeU--; refreshPrices(); return true; }
    if (save.undoT > 0) { save.undoT--; persist(); refreshPrices(); return true; }
    Sound.deny();
    confirmSpend({
      title: '↶ もどす回数がなくなりました',
      desc: '「もどす」を使うにはチケット（5回¥100 / 10回¥200）または「使い放題パス（月¥500）」が必要です。\n※「⟳ さいしょからやりなおし」はいつでも無料です！',
      costText: 'のこり：むりょう 0回 · 🎟️もどす券 0回',
      okLabel: '🛒 ショップで補充する'
    }, () => openShop(null, 'j_undo'));
    return false;
  }
  if (k === 'rewind' && hasUndoSub()) return true;
  if (k === 'hint') {
    if (R && R.freeH > 0) { R.freeH--; refreshPrices(); return true; }
    if (save.hintT > 0) { save.hintT--; persist(); refreshPrices(); return true; }
  }
  if (k === 'scan' && save.scanT > 0) { save.scanT--; persist(); refreshPrices(); return true; }
  const p = priceOf(k);
  if (save.coins < p) {
    Sound.deny();
    const msg = '🪙 コインが足りないよ（' + p + 'こ必要）。⟳やりなおしは無料！';
    if (G.overlay === 'jam') $('#jamMsg').textContent = msg; else toast(msg, 2600);
    return false;
  }
  save.coins -= p; persist(); updateCoins(true);
  return true;
}

/* ---- ミッション（毎日3つ。日付から決まる） ---- */
function misCheck() {
  const d = dayKey();
  if (save.mis.day === d && save.mis.list.length) return;
  const rng = mulberry32(strHash(d)), idx = [], kinds = new Set();
  for (let g = 0; g < 200 && idx.length < 3; g++) {
    const i = Math.floor(rng() * MISSION_POOL.length), k = MISSION_POOL[i].k;
    if (kinds.has(k)) continue;
    kinds.add(k); idx.push(i);
  }
  save.mis = { day: d, list: idx.map(i => ({ i, p: 0, done: false })), bonus: 0 };
  persist();
}
// out があればリザルトの行に追加（コインは呼び出し側でまとめて足す）。なければその場で足す
function misAdd(k, v, out) {
  misCheck();
  const lines = [];
  for (const m of save.mis.list) {
    const d = MISSION_POOL[m.i];
    if (!d || d.k !== k || m.done) continue;
    m.p = d.max ? Math.max(m.p, v) : m.p + v;
    if (m.p >= d.n) { m.done = true; lines.push(['📋 ミッション「' + d.t + '」', d.r]); }
  }
  if (!save.mis.bonus && save.mis.list.length && save.mis.list.every(m => m.done)) {
    save.mis.bonus = 1; save.tickets++;
    lines.push(['📋 ミッションぜんぶ達成！（🎟️+1）', 500]);
  }
  if (out) out.push(...lines);
  else if (lines.length) {
    save.coins += lines.reduce((a, l) => a + l[1], 0);
    toast(lines.map(l => l[0] + ' 🪙' + l[1]).join(' / '), 3000);
    Sound.coin(); updateCoins(true);
  }
  persist();
}

/* ---- ログインボーナス ---- */
function dailyMilestoneBonus(totalDays) {
  if (totalDays === 10) return { coins: 500, tickets: 1, jewels: 5, label: '🎉 通算10日ボーナス！' };
  if (totalDays === 20) return { coins: 1000, tickets: 1, jewels: 10, label: '🎉 通算20日ボーナス！' };
  if (totalDays >= 30 && totalDays % 30 === 0) return { coins: 3000, tickets: 3, jewels: 20, label: '🏆 通算' + totalDays + '日達成記念！' };
  return null;
}
function nextDailyMilestone(totalDays) {
  if (totalDays < 10) return { day: 10, reward: '🪙500＋🎟️1＋💎5' };
  if (totalDays < 20) return { day: 20, reward: '🪙1,000＋🎟️1＋💎10' };
  const next30 = Math.floor(totalDays / 30) * 30 + 30;
  return { day: next30, reward: '🪙3,000＋🎟️3＋💎20' };
}
function dailyCheck() {
  const d = dayKey();
  if (save.daily.day === d) return false;
  const ymNow = d.slice(0, 6);
  const prevTotal = Math.max(save.daily.total | 0, save.daily.streak | 0);
  let st = 1;
  let guarded = false;
  if (save.daily.day === dayKey(-1)) {
    st = (save.daily.streak | 0) + 1;
  } else if (save.daily.day === dayKey(-2) && save.daily.streak > 0 && save.daily.guardYm !== ymNow) {
    st = (save.daily.streak | 0) + 1;
    guarded = true;
  }
  const total = prevTotal + 1;
  const ms = dailyMilestoneBonus(total);
  G.dailyP = {
    st,
    total,
    guarded,
    ymNow,
    ms,
    coins: LOGIN_REWARD[(st - 1) % 7] + (ms ? ms.coins : 0),
    ticket: ((st - 1) % 7 === 6 ? 1 : 0) + (ms ? ms.tickets : 0),
    jewel: ms && ms.jewels ? ms.jewels : 0
  };
  return true;
}
function showDaily() {
  const P = G.dailyP, cur = (P.st - 1) % 7, nxt = (cur + 1) % 7;
  const guardTxt = P.guarded ? '🛡️ おやすみガード発動！連続記録をつないだよ！\n' : '';
  const msTxt = P.ms ? ' ✨' + P.ms.label : '';
  $('#dayMsg').textContent = guardTxt + '🔥 ' + P.st + '日れんぞく（通算' + P.total + '日）！ 🪙' + P.coins + ' ＋ 💡無料券×1 ＋ 🔍無料券×1' + (P.ticket ? ' ＋ 🎟️ガチャ券×' + P.ticket : '') + (P.jewel ? ' ＋ 💎ジュエル×' + P.jewel : '') + msTxt;
  $('#dayRow').innerHTML = LOGIN_REWARD.map((r, i) => '<div class="day' + (i < cur ? ' got' : i === cur ? ' today' : '') + '"><b>' + (i + 1) + '日</b>' + (i === 6 ? '🎟️' : '🪙') + '<br>' + r + '</div>').join('');
  const dn = $('#dayNext');
  if (dn) {
    const nm = nextDailyMilestone(P.total);
    const rem = Math.max(1, nm.day - P.total);
    dn.textContent = '✨ あした：' + (nxt === 6 ? '🎟️ガチャ券＋🪙' + LOGIN_REWARD[nxt] : '🪙' + LOGIN_REWARD[nxt]) + ' ｜ 通算' + nm.day + '日(' + nm.reward + ')まであと' + rem + '日';
  }
  showOv('daily');
}

/* ================= 進行制御 ================= */
function loadLevel(id, opts) {
  id = clamp(id, 1, TOTAL);
  if (!(opts && opts.daily)) G.dailyChallenge = null;
  if (!(opts && opts.rival)) G.rivalChallenge = null;
  if (!(opts && opts.exp)) G.expedition = null;
  if (typeof stopDevDancePreview === 'function') stopDevDancePreview(true);
  G.loading = true; G.rewindTok++; G.clearShown = true; G.pendingWin = false; G.triumphOn = false; G.sambaDance = null; G.triumphDanceDone = false; G.pendingJam = false;
  if (typeof Sound.setScene === 'function' && Sound.sceneKey === 'triumph') Sound.setScene(null);
  G.heartPaid = !(opts && opts.boot);
  const tok = ++G.loadTok;
  const useIris = !(opts && (opts.boot || opts.noIris)) && !G.auto && window.AF_FX && typeof window.AF_FX.playStageIris === 'function';
  if (useIris) {
    let loadedL = null, irisClosed = false, openCb = null, applied = false;
    const tryCommit = () => {
      if (applied || tok !== G.loadTok || !loadedL || !irisClosed) return;
      applied = true;
      hideOv();
      applyLevel(id, loadedL);
      if (openCb) openCb();
    };
    window.AF_FX.playStageIris(openNow => {
      irisClosed = true;
      openCb = openNow;
      tryCommit();
    }, { icon: (opts && opts.icon) || '✦' });
    ensureLevel(id, L => {
      if (tok !== G.loadTok) return;
      loadedL = L;
      tryCommit();
    });
    return;
  }
  const tm = setTimeout(() => { if (tok === G.loadTok && G.loading && !G.overlay) showOv('load'); }, 150);
  ensureLevel(id, L => {
    if (tok !== G.loadTok) return;
    clearTimeout(tm);
    applyLevel(id, L);
    if (G.overlay === 'load') hideOv();
  });
}
function startExpedition() {
  const stages = typeof pickExpeditionStages === 'function' ? pickExpeditionStages() : [idAt(5), idAt(25), idAt(60)];
  const a1 = getArt(stages[0]);
  const pk = perks();
  const freeU = hasUndoSub() ? '♾️パス' : ((pk.freeUndo || 1) + '回');
  openPrepSheet({
    kind: 'exp',
    badge: '🏕️ ひだまり遠征',
    title: '全3戦バフ連戦チャレンジ',
    sub: '第1戦：Lv.' + posOf(stages[0]) + (a1 ? '「' + a1.theme + '」' : '') + '（第2・3戦はハート消費なし！）',
    stats: [['⚔️ ラウンド', '全3戦'], ['↶ 無料もどす', freeU], ['✨ 遠征特典', '毎回バフ3択']]
  }, () => {
    spendHeartForPlay({ id: stages[0] }, () => {
      G.expedition = { active: true, stages, round: 0, buffs: {}, buffList: [] };
      G.dailyChallenge = null; G.rivalChallenge = null;
      G.reveal = null; G.clearTok++;
      loadLevel(stages[0], { exp: true, icon: '🏕️' });
      toast('🏕️ ひだまり遠征 スタート！全3戦を制覇して豪華報酬をゲットしよう！', 3400);
    });
  });
}
function openExpBuffModal() {
  const exp = G.expedition;
  if (!exp || !exp.active) { showOv('title'); return; }
  const nextR = exp.round + 1;
  const nextId = exp.stages[nextR];
  const nextArt = getArt(nextId);
  $('#expBuffTitle').textContent = '🏕️ 第' + (nextR + 1) + '戦へ！遠征バフを選ぼう';
  $('#expBuffSub').textContent = 'つぎは Lv.' + posOf(nextId) + (nextArt ? '「' + nextArt.n + '」' : '') + '！好きな力を1つ選んでね✨';
  const pool = (typeof EXPEDITION_BUFFS !== 'undefined' ? EXPEDITION_BUFFS : []).slice();
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  const choices = pool.slice(0, 3);
  const box = $('#expBuffList');
  box.innerHTML = choices.map((b, i) =>
    '<button type="button" class="exp-card" data-bi="' + i + '">' +
      '<span class="ec-ico">' + b.ico + '</span>' +
      '<div class="ec-body"><b>' + b.name + '</b><small>' + b.desc + '</small></div>' +
    '</button>'
  ).join('');
  box.querySelectorAll('.exp-card').forEach(btn => {
    btn.onclick = () => {
      const b = choices[+btn.dataset.bi];
      if (!b || !G.expedition) return;
      Sound.nice(); haptic(14);
      G.expedition.buffs[b.id] = (G.expedition.buffs[b.id] || 0) + 1;
      G.expedition.buffList.push(b);
      G.expedition.round = nextR;
      loadLevel(nextId, { exp: true, icon: '🏕️' });
      toast(b.ico + '「' + b.name + '」を装備！第' + (nextR + 1) + '戦スタート！', 2800);
    };
  });
  showOv('exp-buff');
}
window.AF_startDailyChallenge = function (stagePos, dayId) {
  const pos = clamp(Math.floor(Number(stagePos) || 5), 1, TOTAL);
  const id = idAt(pos);
  const dId = String(dayId || dayKey(0));
  const rule = typeof getDailyRule === 'function' ? getDailyRule(dId) : null;
  const art = getArt(id);
  const pk = perks();
  const freeU = hasUndoSub() ? '♾️パス' : ((pk.freeUndo || 1) + '回');
  openPrepSheet({
    kind: 'daily',
    badge: '⚡ きょうのチャレンジ',
    title: 'Lv.' + pos + (art ? '「' + art.theme + '」の絵' : ''),
    sub: rule ? (rule.ico + ' 特別ルール：' + rule.name) : '本日の特別ステージに挑戦しよう！',
    stats: [['📐 盤面', art ? (art.W + '×' + art.H) : '特別'], ['↶ 無料もどす', freeU], ['🏆 記録', '日間順位']]
  }, () => {
    spendHeartForPlay({ id }, () => {
      G.dailyChallenge = { dayId: dId, stagePos: pos, levelId: id, rule };
      G.rivalChallenge = null;
      G.expedition = null;
      G.reveal = null; G.clearTok++;
      hideOv();
      loadLevel(id, { daily: true });
      toast(rule ? ('⚡ きょうのチャレンジ（Lv.' + pos + '）｜' + rule.ico + ' ' + rule.name + '！') : ('⚡ きょうのチャレンジ（Lv.' + pos + '）スタート！'), 3200);
    });
  });
};
function pickGold(L) {
  const set = new Set(), cells = [];
  const dRule = G.dailyChallenge && G.dailyChallenge.levelId === L.id ? G.dailyChallenge.rule : null;
  const gold2x = !!(dRule && dRule.id === 'gold2x');
  const expGold = (G.expedition && G.expedition.active && G.expedition.buffs.gold) ? G.expedition.buffs.gold * 3 : 0;
  if (!gold2x && !expGold && (posOf(L.id) <= 2 || Math.random() > (G.perk.gold >= 2 ? 0.9 : 0.6))) return set;
  for (let i = 0; i < L.grid.length; i++) if (L.grid[i] >= 0) cells.push(i);
  if (!cells.length) return set;
  const baseN = Math.min(8 + Math.max(0, G.perk.gold - 2) * 2, Math.max(1, Math.round(cells.length / 220)) * G.perk.gold);
  const n = Math.min(cells.length, (gold2x ? Math.max(4, baseN * 2) : baseN) + expGold);
  for (let k = 0; k < n * 4 && set.size < n; k++) set.add(cells[Math.floor(Math.random() * cells.length)]);
  return set;
}
function completeRoyalRequest() {
  const req = G.royalReq;
  if (!req || req.done || req.failed) return;
  req.done = true;
  if (typeof Sound.gold === 'function') Sound.gold();
  popup('👑 おねだり達成！ +🪙' + req.coins, bcx(), oy + (G.s ? G.s.H * cs * 0.25 : 60), '#ffd23f');
  for (let p = 0; p < 10; p++) {
    G.parts.push({ x: bcx(), y: oy + 26, vx: (Math.random() - 0.5) * 220, vy: -Math.random() * 140 - 30, life: 0, max: 0.6, col: p % 2 ? '#ffd23f' : '#ff8fb3', s: 4, star: true });
  }
}
function failRoyalRequest() {
  const req = G.royalReq;
  if (!req || req.done || req.failed) return;
  req.failed = true;
  req.failT = G.rt;
}
function checkRoyalRequestAfterMove(wokenCount) {
  const req = G.royalReq;
  if (!req || req.done || req.failed || !G.s) return;
  if (req.type === 'slotmax') {
    if (G.s.boxes.length > req.maxSlots) failRoyalRequest();
  } else if (req.type === 'chain') {
    if (wokenCount > 0) {
      req.cur = (req.cur || 0) + 1;
      if (req.cur >= req.need) completeRoyalRequest();
    }
  } else if (req.type === 'firstcolor') {
    const rem = new Set();
    for (let i = 0; i < G.s.grid.length; i++) if (G.s.grid[i] >= 0) rem.add(G.s.grid[i]);
    if (!rem.has(req.color)) {
      completeRoyalRequest();
    } else if (Array.isArray(req.initColors)) {
      for (const c of req.initColors) {
        if (c !== req.color && !rem.has(c)) { failRoyalRequest(); break; }
      }
    }
  }
}
function applyLevel(id, L) {
  if (G.scanId !== id) G.scanId = 0;
  G.levelId = id; G.level = L; G.s = makeState(L);
  G.undo = []; G.moves = []; G.queued = null; G.solDirty = false; G.autoPath = null; G.autoAt = -1;
  // アリの歩く速さ。ANT_RATE を変えると全体の速さが変わる（1＝前の速さ、0.5＝半分）
  const ANT_RATE = 0.43;
  G.antSpeed = clamp((L.W + L.H) * 0.36, 8, 42) * ANT_RATE;
  G.run = { started: false, done: false, time: 0, candies: 0, food: 0, maxCombo: 0, maxChain: 0, chainCoins: 0, chainCount: 0, fevers: 0, fcoin: 0, gold: 0, nice: 0, undos: 0, hints: 0, freeU: G.perk.freeUndo, freeH: G.perk.freeHint, newTalks: [], bingoSnap: bingoSnapshot() };
  G.par = parTimes(L); G.waitIds = new Set(); G.timerShown = -9;
  endFever();
  const isRival = !!(G.rivalChallenge && G.rivalChallenge.levelId === id);
  const isExp = !!(G.expedition && G.expedition.active);
  const dRule = G.dailyChallenge && G.dailyChallenge.levelId === id ? G.dailyChallenge.rule : null;
  const carryFever = (!L.custom && !G.firstSim && !G.dailyChallenge && !isRival && !isExp) ? clamp(save.feverG || 0, 0, 0.85) : 0;
  const streakCharge = (!G.firstSim && !G.dailyChallenge && !isRival && !isExp && (G.streak || 0) >= 1) ? Math.min(0.25, (G.streak || 0) * 0.05) : 0;
  const expFever = (isExp && G.expedition.buffs.fever) ? Math.min(0.85, 0.45 * G.expedition.buffs.fever) : 0;
  G.fever.g = (dRule && dRule.id === 'fever50') ? 0.5 : isExp ? expFever : Math.min(0.85, carryFever + streakCharge);
  G.skill = null;
  G.gold = pickGold(L);
  if (posOf(id) !== 1) G.firstSim = false;
  if (!L.custom && !G.firstSim && !G.dailyChallenge && !isRival && !isExp) { save.level = id; persist(); }
  G.royalReq = (!L.custom && !G.firstSim && !G.dailyChallenge && !isRival && !isExp && typeof makeRoyalRequest === 'function')
    ? makeRoyalRequest(id, L, G.rc)
    : null;
  layout(); resetVisual();
  G.clearShown = false; G.loading = false;
  G.oneColNotified = false; G.oneColT = 0; G.lpNotified = false; G.almostNotified = false; G.lastTapT = G.rt;
  if (typeof hideMicroGuide === 'function') hideMicroGuide(true);
  if (typeof tipState !== 'undefined') tipState.lockUntil = 0;
  G.recCol = -1; G.maskAlpha = 0; G.pickFlashes = []; G.newReachFlashes = []; G.assignFlashes = []; G.prevVisReach = null; G.tapFlash = null;
  if (G.fever.g > 0 && !G.overlay && posOf(id) >= 4) {
    const pctStr = Math.round(G.fever.g * 100) + '%';
    const msg = (dRule && dRule.id === 'fever50')
      ? '🔥 特別ルール！FEVER ' + pctStr + ' スタート！'
      : isExp
        ? '🔥 遠征バフ！FEVER ' + pctStr + ' スタート！'
        : carryFever > 0 && streakCharge > 0
          ? '🔥 もちこし＋' + G.streak + '連続! FEVER ' + pctStr
          : carryFever > 0
            ? '🔥 ゲージもちこし! FEVER ' + pctStr
            : '🔥 ' + G.streak + '連続! FEVER+' + pctStr;
    popup(msg, bcx(), oy + L.H * cs * 0.38, '#ffd23f');
  }
  Sound.setBgm(L.name, L.theme, L.custom ? 0 : posOf(id));
  if (!G.overlay) G.bgmBanner = save.settings.bgm !== false ? { title: Sound.bgmTitle(), t0: null } : null;
  if (!L.custom) Tut.levelStart(id);
  updateTip(); refreshPrices(); updateStageTalkHud();
  hudCache.coin = 0; updateCoins();
  if (!L.custom && typeof renderHomePlayBtn === 'function') renderHomePlayBtn();
}
function headCounts(s) {
  const out = new Array(s.cols.length).fill(0);
  for (let j = 0; j < s.cols.length; j++) {
    if (s.heads[j] >= s.cols[j].length) continue;
    const t = cloneState(s), b = place(t, j, null);
    out[j] = b.n - b.rem;
  }
  return out;
}
function resetVisual() {
  G.vgrid = G.s.grid.slice(); G.vver++; G.boardDirty = true;
  G.pgrid = G.vgrid.slice(); G.pver++;
  G.ants = []; G.parts = []; G.bubbles = []; G.popups = []; G.vboxes = []; G.assignFlashes = []; G.skillFx = []; G.skillBanner = null; G.storedCandies = [];
  G.parades = []; G.lastOut = new Array(SLOT_COUNT).fill(null);
  G.vslots = new Array(SLOT_COUNT).fill(null);
  G.s.boxes.forEach((b, i) => {
    const vb = { id: b.id, c: b.c, total: b.rem, dispatched: 0, picked: 0, queue: [], slot: i, state: 'slot', t: 1, logicalDone: false, nextT: 0 };
    G.vboxes.push(vb); G.vslots[i] = vb;
  });
  G.waitIds = new Set([...G.waitIds].filter(id => G.s.boxes.some(b => b.id === id)));
  G.trayOff = new Array(G.s.cols.length).fill(0);
  if (typeof stopDevDancePreview === 'function') stopDevDancePreview(true);
  G.vleft = G.s.left; G.pendingWin = false; G.triumphOn = false; G.sambaDance = null; G.triumphDanceDone = false; G.pendingJam = isJam(G.s); G.jamDismissed = false; G.endT = 0;
  if (typeof Sound.setScene === 'function' && Sound.sceneKey === 'triumph') Sound.setScene(null);
  G.hintCol = -1; G.preview = null; G.combo = 0; G.comboGrace = 0; G.slowmo = 0; G.clearBoostT = 0; G.allBoxesOut = false; G.saidOnce = false;
  G.rc = reachableCounts(G.s);
  G.hc = null;
  Sound.muffle(false);
  G.hudDirty = true;
}
function niceRead() {
  if (!G.run) return;
  G.run.nice++;
  G.hudDirty = true;
  popup('✨ ナイス先読み！ +🪙8', slotCX, slotY - slotSize * 0.95, '#7cffb0');
  Sound.nice();
  showMicroGuide('nice', '✨', 'ナイス先読み！', 'クリア時にボーナスコイン +🪙', 3.2);
}
function onTapCol(j) {
  if (G.overlay || !G.s || G.pendingWin || G.loading) return;
  const s = G.s;
  if (s.heads[j] >= s.cols[j].length) return;
  if (s.boxes.length >= SLOT_COUNT) { G.shake = { j, t: 0.24 }; G.slotFlash = 0.4; Sound.deny(); haptic(20); return; }
  // 序盤（Lv.1〜3）でスロット残り1つのとき、置くと即渋滞する箱をタップしたら優しくガイドして守る
  if (posOf(G.levelId) <= 3 && G.fever.t <= 0 && s.boxes.length === SLOT_COUNT - 1) {
    const tCheck = cloneState(s);
    place(tCheck, j, null);
    if (isJam(tCheck)) {
      const safeJ = headsOf(s).find(k => { const tk = cloneState(s); place(tk, k, null); return !isJam(tk); });
      if (safeJ != null) {
        G.shake = { j, t: 0.24 }; G.slotFlash = 0.4; G.hintCol = safeJ;
        Sound.deny(); haptic(18);
        toast('🐜 そこは今とどかないよ！光っている箱から置こう✨', 2800);
        return;
      }
    }
  }
  const free = G.vslots.indexOf(null);
  if (free < 0) { G.queued = { j, until: G.rt + 2.5 }; return; }
  if (G.run && !G.run.started) {
    G.run.started = true; G.timerShown = -9;
    if (G.level && G.level.custom && G.level.customHash && window.AF_reportStageStat) {
      window.AF_reportStageStat(G.level.customHash, 'play');
    }
  }
  const beforeBoxes = s.boxes.length;
  G.undo.push(cloneState(s)); G.moves.push(j);
  const ev = [];
  place(s, j, ev);
  let newId = -1, newC = 0, newN = 0, got = 0, assignOrd = 0;
  const wokenSlots = [];
  if (!G.assignFlashes) G.assignFlashes = [];
  for (const e of ev) {
    if (e.type === 'place') {
      const vb = { id: e.id, c: e.c, total: e.n, dispatched: 0, picked: 0, queue: [], slot: free, state: 'fly', t: 0, logicalDone: false, nextT: 0, fx: trayX(j), fy: trayHeadY, fs: headSize };
      G.vboxes.push(vb); G.vslots[free] = vb;
      newId = e.id; newC = e.c; newN = e.n; G.waitIds.delete(e.id);
    } else {
      const vb = G.vboxes.find(v => v.id === e.id);
      if (!vb) continue;
      if (e.type === 'assign') {
        vb.queue.push(...e.cells);
        for (let ci = 0; ci < e.cells.length; ci++) {
          G.assignFlashes.push({ idx: e.cells[ci], c: vb.c, t0: G.rt + Math.min(0.18, assignOrd * 0.015), dur: 0.36 });
          assignOrd++;
        }
        if (e.id === newId) got += e.cells.length;
        else if (wokenSlots.indexOf(vb) < 0) {
          wokenSlots.push(vb);
          vb.wakeT = G.rt;
          const sx = slotX(vb.slot), sy = slotY;
          for (let p = 0; p < 6; p++) G.parts.push({ x: sx, y: sy, vx: (Math.random() - 0.5) * 160, vy: -Math.random() * 130 - 30, life: 0, max: 0.42, col: p % 2 ? '#ffd23f' : HEX[vb.c], s: Math.max(2.5, slotSize * 0.12), star: true });
        }
      } else {
        vb.logicalDone = true;
        if (e.id !== newId && G.waitIds.has(e.id)) { G.waitIds.delete(e.id); niceRead(); }
      }
    }
  }
  if (wokenSlots.length > 0) {
    const chainLen = wokenSlots.length + 1;
    const dRule = G.dailyChallenge && G.dailyChallenge.levelId === G.levelId ? G.dailyChallenge.rule : null;
    const expChain = (G.expedition && G.expedition.active && G.expedition.buffs.chain) ? Math.pow(2, G.expedition.buffs.chain) : 1;
    const chainMul = ((dRule && dRule.id === 'chain2x') ? 2 : 1) * expChain;
    const baseCoin = chainLen === 2 ? 15 : chainLen === 3 ? 45 : chainLen === 4 ? 90 : 150;
    const cBonus = baseCoin * chainMul;
    if (G.run) {
      G.run.chainCoins = (G.run.chainCoins || 0) + cBonus;
      G.run.chainCount = (G.run.chainCount || 0) + 1;
      if (chainLen > (G.run.maxChain || 0)) G.run.maxChain = chainLen;
    }
    if (typeof Sound.chain === 'function') Sound.chain(wokenSlots.length);
    if (G.fever.t <= 0) {
      G.fever.g = Math.min(1, G.fever.g + 0.075 * wokenSlots.length * chainMul);
      if (G.fever.g >= 1) startFever();
    }
    // 新しく置いたスロットから目覚めたスロットへ黄金の連鎖ビーム！
    const fx0 = slotX(free), fy0 = slotY;
    for (let wi = 0; wi < wokenSlots.length; wi++) {
      const ws = wokenSlots[wi], fx1 = slotX(ws.slot), fy1 = slotY;
      if (typeof addSkillFx === 'function') {
        addSkillFx({ kind: 'beam', x0: fx0, y0: fy0, x1: fx1, y1: fy1, col: '#ffd23f', lw: 5, dur: 0.36, delay: wi * 0.04 });
        addSkillFx({ kind: 'ring', x: fx1, y: fy1, r0: slotSize * 0.25, r1: slotSize * 1.15, col: '#ffd23f', fill: '#ffe88a', lw: 4, dur: 0.45, delay: wi * 0.04 });
      }
    }
    if (chainLen === 2) {
      popup('⚡ 2れんさ！ +🪙' + cBonus, bcx(), slotY - slotSize * 1.18, '#ffd23f');
    } else if (chainLen === 3) {
      G.slowmo = Math.max(G.slowmo || 0, 0.2);
      popup('⚡ 3れんさ 大行進！ +🪙' + cBonus, bcx(), slotY - slotSize * 1.32, '#ffd23f', true);
      G.skillBanner = {
        title: '⚡ 3れんさ 大行進！ +🪙' + cBonus,
        sub: '👑「' + (typeof CHAIN_QUEEN_LINES !== 'undefined' ? pick(CHAIN_QUEEN_LINES[3]) : '見事な采配ですわ！') + '」',
        col: '#ffd23f', t0: G.rt, dur: 2.1
      };
      if (typeof Fx !== 'undefined' && Fx.burst) {
        const cr = canvas.getBoundingClientRect();
        Fx.burst(cr.left + slotCX, cr.top + slotY, 26, 280, ['star', 'dot']);
      }
    } else {
      G.slowmo = Math.max(G.slowmo || 0, 0.3);
      popup('🌟 ' + chainLen + 'れんさ ミラクル！ +🪙' + cBonus, bcx(), slotY - slotSize * 1.35, '#ff9ec8', true);
      G.skillBanner = {
        title: '🌟 ' + chainLen + 'れんさ ミラクル采配！ +🪙' + cBonus,
        sub: '👑「' + (typeof CHAIN_QUEEN_LINES !== 'undefined' ? pick(CHAIN_QUEEN_LINES[4]) : '王国の名軍師ですわ！！') + '」',
        col: '#ff7eb3', t0: G.rt, dur: 2.5
      };
      if (typeof Fx !== 'undefined' && Fx.burst) {
        const cr = canvas.getBoundingClientRect();
        Fx.burst(cr.left + slotCX, cr.top + slotY, 45, 360, ['star', 'conf', 'dot']);
      }
      if (typeof Sound.gold === 'function') Sound.gold();
    }
  } else if (got === newN && newN >= 2) {
    if (typeof Sound.perfectBox === 'function') Sound.perfectBox();
    const tx = trayX(j), ty = trayHeadY;
    for (let p = 0; p < 6; p++) G.parts.push({ x: tx, y: ty, vx: (Math.random() - 0.5) * 150, vy: -Math.random() * 120 - 30, life: 0, max: 0.38, col: p === 0 ? '#ffd23f' : HEX[newC], s: Math.max(2.5, headSize * 0.11), star: p <= 2 });
  }
  if (newId >= 0 && got === 0) G.waitIds.add(newId);
  G.trayOff[j] = trayGap;
  G.rc = reachableCounts(s);
  G.hc = null;
  G.hintCol = -1; G.boardDirty = true; G.lastTapT = G.rt;
  Sound.tap(); haptic(8);
  checkRoyalRequestAfterMove(wokenSlots.length);
  if (posOf(G.levelId) === 1 && (!save.cleared[G.levelId] || G.firstSim) && G.moves.length === 1 && got > 0) {
    popup('🐜 ゴー！', bcx(), oy + G.s.H * cs * 0.42, '#ffd23f');
  }
  if (s.left === 0) {
    G.pendingWin = true;
    if (G.run) G.run.done = true;
    if (typeof hideMicroGuide === 'function') hideMicroGuide(true);
    if (typeof Sound.lastSpurt === 'function') Sound.lastSpurt();
    popup('🎉 CLEAR! ラストスパート！', bcx(), oy + G.s.H * cs * 0.45, '#ffd23f', true);
  } else if (isJam(s)) {
    G.pendingJam = true;
  } else {
    if (beforeBoxes >= 3 && s.boxes.length <= 1 && wokenSlots.length >= 1) {
      G.clearBoostT = 2.0;
      popup('✨ スッキリ解放！', slotCX, slotY - slotSize * 1.45, '#6ee7b7');
      if (typeof Sound.nice === 'function') Sound.nice();
    }
    if (!G.allBoxesOut && s.heads.every((h, idx) => h >= s.cols[idx].length)) {
      G.allBoxesOut = true;
      if (typeof Sound.lastSpurt === 'function') Sound.lastSpurt();
      popup('⚡ ラストスパート！', bcx(), oy + G.s.H * cs * 0.45, '#ffd23f');
    }
  }
  // はじめて起きたことを、操作を止めずに1回だけ伝える
  const curPos = posOf(G.levelId);
  if (newId >= 0 && !G.pendingWin && !Tut.gameBusy()) {
    if (got === 0 && window.AF_UX && window.AF_UX.onBoxSleep) window.AF_UX.onBoxSleep();
    if (curPos >= 4) {
      if (got === 0) showMicroGuide('sleep', '💤', 'いま届かない箱', '外があくと自動で動くよ（置きすぎ注意）', 3.4);
      else if (got < newN) showMicroGuide('partial', '📦', '届く分だけ運んだよ', '残りは道があくまでスロットで待機', 3.4);
      if (hasHoldPreview() && !save.flags.lp && !G.lpNotified && (got === 0 || got < newN)) {
        G.lpNotified = true;
        toast('💡 迷ったら箱を「長押し」！届く数がわかるよ', 3000);
      }
    }
  }
  if (!G.pendingWin && !G.pendingJam && s.boxes.length === SLOT_COUNT - 1) {
    if (window.AF_UX && window.AF_UX.onSlotChange) window.AF_UX.onSlotChange(s.boxes.length, SLOT_COUNT);
    if (curPos >= 4) showMicroGuide('slot4', '⚠️', 'スロットあと1つ！', '届く色の箱を置いて空けよう', 3.4);
  }
  G.hudDirty = true;
  updateTip();
}
function showPreview(j) {
  if (!hasHoldPreview()) return;
  if (G.s.heads[j] >= G.s.cols[j].length || G.s.boxes.length >= SLOT_COUNT) return;
  const t = cloneState(G.s), ev = [], b = place(t, j, ev), cells = [], wakeIds = new Set();
  for (const e of ev) {
    if (e.type === 'assign') {
      if (e.id === b.id) cells.push(...e.cells);
      else wakeIds.add(e.id);
    }
  }
  G.preview = { cells, c: b.c, n: b.n, wake: wakeIds.size, wakeIds };
  if (!save.flags.lp) { save.flags.lp = 1; persist(); updateTip(); }
  haptic(10);
}

/* ================= オーバーレイ・クリア演出 ================= */
const AF_BREADCRUMBS = [];
function pushCrumb(tag) {
  if (!tag || AF_BREADCRUMBS[AF_BREADCRUMBS.length - 1] === tag) return;
  AF_BREADCRUMBS.push(tag);
  if (AF_BREADCRUMBS.length > 10) AF_BREADCRUMBS.shift();
}
function syncQuickFbVis() {
  const b = $('#bQuickFb');
  const ov = G.overlay;
  if (b) {
    const hideFb = !ov || ov === 'title' || ov === 'feedback' || ov === 'confirm' || ov === 'load' || ov === 'daily' || ov === 'lvup' || ov === 'heart' || ov === 'prep' || ov === 'info';
    b.classList.toggle('on', !hideFb);
  }
  const bk = $('#bQuickBack');
  if (bk) {
    const hideBk = !ov || ov === 'title' || ov === 'load' || ov === 'confirm' || ov === 'daily' || ov === 'award' || ov === 'jam' || ov === 'lvup' || ov === 'heart' || ov === 'prep' || ov === 'info';
    bk.classList.toggle('on', !hideBk);
  }
  const sr = $('#subResHud');
  if (sr) {
    const showSubRes = ov === 'colony' || ov === 'missions' || ov === 'mis' || ov === 'bingo' || ov === 'skins' || ov === 'shop' || ov === 'album' || ov === 'arcade' || ov === 'ranking' || ov === 'rank';
    sr.classList.toggle('on', showSubRes);
    if (showSubRes && typeof updateSubResHud === 'function') updateSubResHud();
  }
}
function resetRootScroll() {
  if (window.scrollX || window.scrollY) window.scrollTo(0, 0);
  if (document.documentElement.scrollTop) document.documentElement.scrollTop = 0;
  if (document.documentElement.scrollLeft) document.documentElement.scrollLeft = 0;
  if (document.body && document.body.scrollTop) document.body.scrollTop = 0;
  if (document.body && document.body.scrollLeft) document.body.scrollLeft = 0;
}
window.addEventListener('scroll', resetRootScroll, { passive: true });
(function lockTitleHorizontalScroll() {
  const ov = $('#ov-title'), card = $('#ov-title .card');
  if (card) {
    card.addEventListener('scroll', () => {
      if (card.scrollLeft !== 0) card.scrollLeft = 0;
    }, { passive: true });
  }
  if (ov) {
    ov.addEventListener('gesturestart', e => e.preventDefault(), { passive: false });
    ov.addEventListener('gesturechange', e => e.preventDefault(), { passive: false });
  }
})();
function collapseHomeHist() {
  if (typeof appUpd !== 'undefined' && (appUpd.openHist || appUpd.showAllHist)) {
    appUpd.openHist = false;
    appUpd.showAllHist = false;
    if (typeof renderUpdateBox === 'function') renderUpdateBox();
  }
}
function abandonRunOnHome() {
  const hasProgress = !!(G.run && !G.run.done && (G.run.started || (G.moves && G.moves.length > 0) || (G.ants && G.ants.length > 0) || G.pendingJam || (G.level && G.level.custom)));
  if (hasProgress) {
    G.run.done = true;
    G.ants = []; G.parts = []; G.bubbles = []; G.popups = []; G.parades = []; G.storedCandies = [];
    G.assignFlashes = []; G.skillFx = []; G.skillBanner = null;
    G.queued = null; G.auto = false; G.autoPath = null;
    G.pendingWin = false; G.triumphOn = false; G.sambaDance = null; G.triumphDanceDone = false; G.pendingJam = false; G.jamDismissed = false;
    if (typeof Sound.setScene === 'function' && Sound.sceneKey === 'triumph') Sound.setScene(null);
    G.skill = null; G.combo = 0; G.comboGrace = 0; G.slowmo = 0;
    endFever();
  }
  if (typeof hideMicroGuide === 'function') hideMicroGuide(true);
  if (typeof Sound !== 'undefined' && Sound.walk) Sound.walk(0);
  if (typeof Sound !== 'undefined' && Sound.muffle) Sound.muffle(false);
  if (typeof Sound !== 'undefined' && Sound.unduck) Sound.unduck(false);
}
function showOv(name) {
  resetRootScroll();
  if (typeof closeQueenZoom === 'function') closeQueenZoom();
  const prevOv = G.overlay;
  G.overlay = name;
  pushCrumb(name);
  if (name && name !== 'title' && name !== 'load' && name !== prevOv && typeof Sound !== 'undefined' && Sound.poyon) {
    Sound.poyon();
  }
  if (name === 'title') {
    abandonRunOnHome();
    renderTitle();
    if (typeof checkAppUpdate === 'function') checkAppUpdate(false);
    if (typeof maybeAutoOpenInfo === 'function') setTimeout(maybeAutoOpenInfo, 220);
  } else {
    collapseHomeHist();
  }
  document.querySelectorAll('.ov').forEach(o => {
    const on = o.id === 'ov-' + name;
    if (!on) { const oc = o.querySelector('.card'); if (oc) { oc.scrollTop = 0; oc.scrollLeft = 0; } }
    o.classList.toggle('show', on);
  });
  const card = document.querySelector('#ov-' + name + ' .card');
  if (card) {
    card.scrollTop = 0;
    card.scrollLeft = 0;
    requestAnimationFrame(() => { resetRootScroll(); if (G.overlay === name && card) { card.scrollTop = 0; card.scrollLeft = 0; } });
  }
  if (name === 'title' || name === 'daily') {
    if (Sound.stageBgm) { Sound.stageBgm = null; Sound.step = 0; Sound.lyricQ = []; }
    if (typeof Sound.setScene === 'function') Sound.setScene('home');
  } else if (name === 'colony' || name === 'story') {
    if (typeof Sound.setScene === 'function') Sound.setScene('queen');
  } else if (name === 'clear') {
    if (typeof Sound.setScene === 'function') Sound.setScene('result');
  } else if (name === 'load' || name === 'bgm') {
    if (typeof Sound.setScene === 'function') Sound.setScene(null);
  }
  if (name === 'title') {
    if (window.AF_FX && window.AF_FX.playHomeIntro) window.AF_FX.playHomeIntro({ splash: !prevOv });
  } else {
    if (window.AF_FX && window.AF_FX.stopHeroAmbient) window.AF_FX.stopHeroAmbient();
  }
  syncQuickFbVis();
  if (typeof syncToastSlot === 'function') syncToastSlot();
  updateCoins();
}
function hideOv() {
  resetRootScroll();
  collapseHomeHist();
  G.overlay = null;
  if (window.AF_FX && window.AF_FX.stopHeroAmbient) window.AF_FX.stopHeroAmbient();
  if (typeof Sound.muffle === 'function') Sound.muffle(false);
  if (typeof Sound.setScene === 'function') Sound.setScene(G.triumphOn && !(typeof isSambaStage === 'function' && isSambaStage()) ? 'triumph' : null);
  if (G.level) G.bgmBanner = save.settings.bgm !== false ? { title: Sound.bgmTitle(), t0: null } : null;
  pushCrumb('play' + (G.level ? '(Lv.' + posOf(G.levelId) + (G.level.custom ? '/自作' : '') + ')' : ''));
  document.querySelectorAll('.ov').forEach(o => {
    const oc = o.querySelector('.card'); if (oc) { oc.scrollTop = 0; oc.scrollLeft = 0; }
    o.classList.remove('show');
  });
  syncQuickFbVis();
  if (typeof syncToastSlot === 'function') syncToastSlot();
  updateCoins();
}
function popText(el, text) {
  el.innerHTML = '';
  let idx = 0;
  [...text].forEach(ch => {
    if (ch === '\n') { el.appendChild(document.createElement('br')); return; }
    const s = document.createElement('span');
    s.textContent = ch; s.style.color = POP[idx % POP.length]; s.style.animationDelay = (idx * 0.06) + 's';
    el.appendChild(s);
    idx++;
  });
}
const thumbCache = new WeakMap();
function getThumbCached(art, size, shadow) {
  const key = size + '|' + (shadow ? 1 : 0) + '|' + dpr;
  let m = thumbCache.get(art.grid);
  if (!m) { m = new Map(); thumbCache.set(art.grid, m); }
  let off = m.get(key);
  if (!off) {
    off = document.createElement('canvas');
    off.width = off.height = Math.round(size * dpr);
    const g = off.getContext('2d');
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const W = art.W, c = (size - 6) / W, x0 = 3;
    let lastCol = '';
    for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) {
      const v = art.grid[y * W + x];
      if (v < 0) continue;
      const col = shadow ? 'rgba(120,80,110,.3)' : HEX[v];
      if (col !== lastCol) { g.fillStyle = col; lastCol = col; }
      g.fillRect(x0 + x * c, x0 + y * c, c + 0.4, c + 0.4);
    }
    m.set(key, off);
  }
  return off;
}
function hasThumbCached(art, size, shadow) {
  const m = thumbCache.get(art.grid);
  return !!(m && m.has(size + '|' + (shadow ? 1 : 0) + '|' + dpr));
}
function drawThumb(cv, art, size, shadow) {
  const pw = Math.round(size * dpr);
  if (cv.width !== pw || cv.height !== pw) cv.width = cv.height = pw;
  cv.style.width = cv.style.height = size + 'px';
  const g = cv.getContext('2d');
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.clearRect(0, 0, pw, pw);
  g.drawImage(getThumbCached(art, size, shadow), 0, 0);
}
function updateBadge() {
  const b = $('#albumBadge'), n = save.newArts.length;
  b.textContent = n; b.classList.toggle('on', n > 0); b.classList.toggle('is-zero', n <= 0);
}
const CLEAR_SCENES = [
  { id: 'jump', img: 'assets/ant-clear.png', tag: '🌟 ばんざいジャンプ！', deco: ['⭐', '✦', '🍬'], aura: 'rgba(255,196,92,.44)', tagBg: '#fff6e0', tagBd: '#ffd27a', tagFg: '#b46500', wide: false, cols: null },
  { id: 'cracker', img: 'assets/ant-clear-cracker.png', tag: '🎉 パーティークラッカー！', deco: ['🎉', '✨', '🎊'], aura: 'rgba(255,130,175,.42)', tagBg: '#fff0f6', tagBd: '#ffadc9', tagFg: '#c2255c', wide: false, cols: ['#ff5c8a', '#ffd23f', '#5fcf9f', '#60b6ff', '#c084fc', '#ff9a3c'] },
  { id: 'candy', img: 'assets/ant-clear-candy.png', tag: '🍬 キャンディ山盛り！', deco: ['🍬', '💖', '✨'], aura: 'rgba(255,168,210,.46)', tagBg: '#fff2fa', tagBd: '#ffb8e0', tagFg: '#b52e78', wide: false, cols: ['#ff85b3', '#ffd166', '#72efdd', '#9bf6ff', '#cdb4db', '#ffadad'] },
  { id: 'dance', img: 'assets/ant-clear-dance.png', tag: '🎵 なかよしハイタッチ！', deco: ['🎵', '🎶', '⭐'], aura: 'rgba(114,225,186,.42)', tagBg: '#ecfdf5', tagBd: '#8ee6c2', tagFg: '#157f58', wide: true, cols: ['#5fcf9f', '#60b6ff', '#ffd23f', '#ff7aa6', '#b388ff'] },
  { id: 'trophy', img: 'assets/ant-clear-trophy.png', tag: '🏆 きらめきトロフィー！', deco: ['🏆', '✨', '⭐'], aura: 'rgba(255,212,59,.52)', tagBg: '#fff9db', tagBd: '#ffcf4a', tagFg: '#9e6300', wide: false, cols: ['#ffd700', '#ffe66d', '#ffb703', '#fff3b0', '#ff9f1c'] },
  { id: 'queen', img: 'assets/ant-clear-queen.png', tag: '👑 女王さまのお祝い！', deco: ['👑', '🌸', '✨'], aura: 'rgba(255,160,192,.50)', tagBg: '#fff0f5', tagBd: '#ff9ec0', tagFg: '#ad235a', wide: true, cols: ['#ff8fab', '#ffb3c6', '#ffd700', '#ffe5ec', '#ff5c8a', '#ffe66d'] },
  { id: 'feast', img: 'assets/ant-clear-feast.png', tag: '🍰 女王さまとみんなでごはん！', deco: ['🍰', '💖', '🍓'], aura: 'rgba(255,154,180,.50)', tagBg: '#fff1f5', tagBd: '#ffa8c4', tagFg: '#b8255f', wide: true, cols: ['#ff7aa6', '#ffb3c6', '#ffd166', '#80ed99', '#ff5d8f', '#fff0f3'] },
  { id: 'picnic', img: 'assets/ant-clear-picnic.png', tag: '🍓 ありんこ隊もぐもぐタイム！', deco: ['🍓', '😋', '✨'], aura: 'rgba(255,176,140,.46)', tagBg: '#fff5ec', tagBd: '#ffc49b', tagFg: '#b84b18', wide: true, cols: ['#ff6b6b', '#ffd166', '#72efdd', '#ff99c8', '#a9def9', '#caffbf'] },
  { id: 'tea', img: 'assets/ant-clear-tea.png', tag: '☕ 女王さまのお茶会！', deco: ['☕', '🌸', '✨'], aura: 'rgba(255,204,132,.48)', tagBg: '#fff8ec', tagBd: '#ffd599', tagFg: '#9e5a10', wide: true, cols: ['#ffd700', '#ffb3c6', '#ffe5b4', '#ff8fab', '#fff3b0'] },
  { id: 'pyramid', img: 'assets/ant-clear-pyramid.png', tag: '🙌 わいわい組体操！', deco: ['🙌', '⭐', '🔥'], aura: 'rgba(255,184,77,.46)', tagBg: '#fff7e0', tagBd: '#ffca66', tagFg: '#b85c00', wide: true, cols: ['#ff9f1c', '#ffd23f', '#ff5c8a', '#5fcf9f', '#60b6ff'] },
  { id: 'parade', img: 'assets/ant-clear-parade.png', tag: '🎺 ありんこ祝賀パレード！', deco: ['🎺', '🎵', '🚩'], aura: 'rgba(116,192,252,.44)', tagBg: '#eef7ff', tagBd: '#9cd0ff', tagFg: '#1b64b0', wide: true, cols: ['#4dabf7', '#ffd43b', '#ff6b6b', '#51cf66', '#cc5de8'] },
  { id: 'balloon', img: 'assets/ant-clear-balloon.png', tag: '🎈 ふわふわ風船フライト！', deco: ['🎈', '✨', '💫'], aura: 'rgba(165,216,255,.46)', tagBg: '#f2f7ff', tagBd: '#b3d4ff', tagFg: '#2c5ca8', wide: false, cols: ['#ff85b3', '#74c0fc', '#ffe066', '#63e6be', '#d0bfff'] }
];
let _clearScenesPreloaded = false;
function preloadClearScenes() {
  if (_clearScenesPreloaded) return;
  _clearScenesPreloaded = true;
  if (navigator.connection && navigator.connection.saveData) return;
  const v = window.AF_APP_VER || '20261128o';
  CLEAR_SCENES.forEach((sc, i) => setTimeout(() => { const im = new Image(); im.src = sc.img + '?v=' + v; }, i * 180));
}
function pickClearScene(ctx) {
  const byId = id => CLEAR_SCENES.find(s => s.id === id) || CLEAR_SCENES[0];
  const recent = Array.isArray(G.recentClearScenes) ? G.recentClearScenes : [];
  const last = G.lastClearScene || '';
  if (ctx.leveled || ctx.queenStory) {
    const royal = ['feast', 'queen', 'tea'].filter(id => id !== last);
    const freshRoyal = royal.filter(id => recent.indexOf(id) < 0);
    const pool = freshRoyal.length ? freshRoyal : royal;
    return byId(pool[Math.floor(Math.random() * pool.length)]);
  }
  if (ctx.firstS3 && last !== 'trophy') return byId('trophy');
  const weights = CLEAR_SCENES.map(sc => {
    let w = (sc.id === 'queen' || sc.id === 'tea') ? 0.65 : (sc.id === 'trophy' ? 0.65 : (sc.id === 'feast' || sc.id === 'picnic' ? 1.25 : 1.0));
    if (sc.id === 'feast' && (ctx.fedFood > 0 || ctx.food >= 40 || ctx.stars === 3)) w += 1.9;
    if (sc.id === 'picnic' && (ctx.fedFood > 0 || ctx.food >= 30)) w += 1.8;
    if (sc.id === 'tea' && (ctx.gold > 0 || ctx.stars === 3)) w += 1.8;
    if (sc.id === 'trophy' && (ctx.stars === 3 || ctx.newBest)) w += 2.2;
    if (sc.id === 'queen' && ctx.stars === 3) w += 0.9;
    if (sc.id === 'cracker' && (ctx.streak >= 2 || ctx.first)) w += 1.9;
    if (sc.id === 'candy' && (ctx.gold > 0 || ctx.food >= 60)) w += 1.9;
    if (sc.id === 'dance' && (ctx.fevers > 0 || ctx.maxCombo >= 8)) w += 1.9;
    if (sc.id === 'pyramid' && (ctx.maxCombo >= 8 || ctx.noAssist)) w += 1.8;
    if (sc.id === 'parade' && (ctx.streak >= 2 || ctx.fevers > 0)) w += 1.9;
    if (sc.id === 'balloon' && (ctx.first || ctx.stars === 3 || ctx.newBest)) w += 1.8;
    if (recent.indexOf(sc.id) >= 0) w = 0;
    return { sc, w };
  });
  let sum = weights.reduce((a, x) => a + x.w, 0);
  if (sum <= 0) {
    weights.forEach(x => { x.w = x.sc.id === last ? 0 : 1; });
    sum = weights.reduce((a, x) => a + x.w, 0);
  }
  let r = Math.random() * sum;
  for (let i = 0; i < weights.length; i++) {
    r -= weights[i].w;
    if (r <= 0) return weights[i].sc;
  }
  return weights[weights.length - 1].sc;
}
function applyClearScene(sc) {
  G.curClearScene = sc;
  G.lastClearScene = sc.id;
  if (!Array.isArray(G.recentClearScenes)) G.recentClearScenes = [];
  G.recentClearScenes.push(sc.id);
  if (G.recentClearScenes.length > 4) G.recentClearScenes.shift();
  const stg = $('#clearStage'), img = $('#clearAntImg'), deco = $('#clearDeco'), tag = $('#clearSceneTag');
  const v = window.AF_APP_VER || '20261128o';
  if (img) { img.src = sc.img + '?v=' + v; img.alt = sc.tag; }
  if (stg) {
    stg.className = 'af-clear-stage sc-' + sc.id + (sc.wide ? ' wide' : '');
    stg.style.setProperty('--sc-aura', sc.aura);
    // Re-trigger entry animation cleanly each time
    void stg.offsetWidth;
  }
  if (deco) deco.innerHTML = sc.deco.map(e => '<span>' + e + '</span>').join('');
  if (tag) {
    tag.textContent = sc.tag;
    tag.style.setProperty('--sc-tag-bg', sc.tagBg);
    tag.style.setProperty('--sc-tag-bd', sc.tagBd);
    tag.style.setProperty('--sc-tag-fg', sc.tagFg);
  }
}
function playClearSceneFx(sc, tok) {
  const ok = () => tok === G.clearTok && G.overlay === 'clear';
  const c = sc.cols;
  if (sc.id === 'cracker') {
    Fx.rain(115, c);
    Fx.cannon(Fx.w * 0.08, Fx.h * 0.72, -Math.PI * 0.34, 0.55, 52, 620, ['conf', 'star', 'dot'], c);
    Fx.cannon(Fx.w * 0.92, Fx.h * 0.72, -Math.PI * 0.66, 0.55, 52, 620, ['conf', 'star', 'dot'], c);
    [0.32, 0.78, 1.28].forEach((dd, i) => setTimeout(() => {
      if (!ok()) return;
      if (i === 1) {
        Fx.cannon(Fx.w * 0.1, Fx.h * 0.68, -Math.PI * 0.32, 0.5, 42, 580, ['conf', 'star'], c);
        Fx.cannon(Fx.w * 0.9, Fx.h * 0.68, -Math.PI * 0.68, 0.5, 42, 580, ['conf', 'star'], c);
      } else {
        Fx.burst(Fx.w * (0.25 + Math.random() * 0.5), Fx.h * (0.16 + Math.random() * 0.24), 44, 390, ['conf', 'star', 'dot'], c);
      }
      Sound.boom();
    }, dd * 1000));
  } else if (sc.id === 'candy' || sc.id === 'picnic') {
    Fx.rain(110, c);
    [0.18, 0.52, 0.92, 1.36].forEach((dd, i) => setTimeout(() => {
      if (!ok()) return;
      Fx.burst(Fx.w * [0.28, 0.72, 0.5, 0.36][i], Fx.h * [0.24, 0.22, 0.18, 0.32][i], 42, 340, ['dot', 'star', 'conf'], c);
      if (i === 2) Sound.boom();
    }, dd * 1000));
  } else if (sc.id === 'feast') {
    Fx.rain(140, c);
    [0.2, 0.55, 0.95, 1.4].forEach((dd, i) => setTimeout(() => {
      if (!ok()) return;
      const pts = [[0.5, 0.2], [0.24, 0.28], [0.76, 0.28], [0.5, 0.16]][i];
      Fx.burst(Fx.w * pts[0], Fx.h * pts[1], i === 0 ? 54 : 42, 370, ['star', 'dot', 'conf'], c);
      if (i === 0 || i === 3) Sound.boom();
    }, dd * 1000));
  } else if (sc.id === 'tea') {
    Fx.rain(125, c);
    [0.24, 0.68, 1.15].forEach((dd, i) => setTimeout(() => {
      if (!ok()) return;
      if (i === 1) {
        Fx.burst(Fx.w * 0.26, Fx.h * 0.24, 36, 330, ['star', 'dot'], c);
        Fx.burst(Fx.w * 0.74, Fx.h * 0.24, 36, 330, ['star', 'dot'], c);
      } else {
        Fx.burst(Fx.w * 0.5, Fx.h * 0.2, 48, 350, ['star', 'conf', 'dot'], c);
      }
      if (i === 2) Sound.boom();
    }, dd * 1000));
  } else if (sc.id === 'dance') {
    Fx.rain(115, c);
    [0.18, 0.48, 0.78, 1.08, 1.38].forEach((dd, i) => setTimeout(() => {
      if (!ok()) return;
      const x = Fx.w * (i % 2 === 0 ? 0.24 : 0.76);
      Fx.burst(i === 4 ? Fx.w * 0.5 : x, Fx.h * (0.18 + (i % 3) * 0.08), 38, 360, ['star', 'dot', 'conf'], c);
      if (i === 2 || i === 4) Sound.boom();
    }, dd * 1000));
  } else if (sc.id === 'pyramid') {
    Fx.rain(120, c);
    [0.18, 0.52, 0.9, 1.32].forEach((dd, i) => setTimeout(() => {
      if (!ok()) return;
      if (i === 0) {
        Fx.burst(Fx.w * 0.3, Fx.h * 0.38, 34, 320, ['star', 'dot'], c);
        Fx.burst(Fx.w * 0.7, Fx.h * 0.38, 34, 320, ['star', 'dot'], c);
      } else if (i === 1) {
        Fx.burst(Fx.w * 0.5, Fx.h * 0.26, 46, 380, ['star', 'conf'], c);
      } else if (i === 2) {
        Fx.burst(Fx.w * 0.5, Fx.h * 0.14, 62, 440, ['star', 'conf', 'dot'], c);
        Sound.boom();
      } else {
        Fx.burst(Fx.w * 0.25, Fx.h * 0.2, 36, 360, ['star', 'conf'], c);
        Fx.burst(Fx.w * 0.75, Fx.h * 0.2, 36, 360, ['star', 'conf'], c);
      }
    }, dd * 1000));
  } else if (sc.id === 'parade') {
    Fx.rain(125, c);
    [0.16, 0.42, 0.68, 0.94, 1.24].forEach((dd, i) => setTimeout(() => {
      if (!ok()) return;
      Fx.burst(Fx.w * (0.16 + i * 0.17), Fx.h * (0.24 - (i % 2) * 0.06), 36, 360, ['conf', 'star', 'dot'], c);
      if (i === 2 || i === 4) Sound.boom();
    }, dd * 1000));
  } else if (sc.id === 'balloon') {
    Fx.rain(105, c);
    Fx.cannon(Fx.w * 0.2, Fx.h * 0.78, -Math.PI * 0.45, 0.4, 36, 560, ['dot', 'star', 'conf'], c);
    Fx.cannon(Fx.w * 0.8, Fx.h * 0.78, -Math.PI * 0.55, 0.4, 36, 560, ['dot', 'star', 'conf'], c);
    [0.35, 0.85, 1.35].forEach((dd, i) => setTimeout(() => {
      if (!ok()) return;
      Fx.burst(Fx.w * [0.35, 0.65, 0.5][i], Fx.h * [0.18, 0.16, 0.14][i], 44, 370, ['dot', 'star', 'conf'], c);
      if (i === 2) Sound.boom();
    }, dd * 1000));
  } else if (sc.id === 'trophy') {
    Fx.rain(145, c);
    [0.2, 0.58, 0.96, 1.38].forEach((dd, i) => setTimeout(() => {
      if (!ok()) return;
      if (i === 1) {
        Fx.burst(Fx.w * 0.24, Fx.h * 0.22, 42, 400, ['star', 'dot'], c);
        Fx.burst(Fx.w * 0.76, Fx.h * 0.22, 42, 400, ['star', 'dot'], c);
      } else {
        Fx.burst(Fx.w * (0.3 + Math.random() * 0.4), Fx.h * (0.14 + Math.random() * 0.2), 52, 420, ['star', 'conf', 'dot'], c);
      }
      if (i % 2) Sound.boom();
    }, dd * 1000));
  } else if (sc.id === 'queen') {
    Fx.rain(150, c);
    [0.22, 0.62, 1.02, 1.46].forEach((dd, i) => setTimeout(() => {
      if (!ok()) return;
      const xs = [0.5, 0.24, 0.76, 0.5];
      Fx.burst(Fx.w * xs[i], Fx.h * (i % 3 === 0 ? 0.18 : 0.26), i === 0 ? 58 : 44, 400, ['star', 'conf', 'dot'], c);
      if (i % 2) Sound.boom();
    }, dd * 1000));
  } else {
    Fx.rain(130);
    [0.25, 0.65, 1.05, 1.5].forEach((dd, i) => setTimeout(() => {
      if (!ok()) return;
      Fx.burst(Fx.w * (0.2 + Math.random() * 0.6), Fx.h * (0.15 + Math.random() * 0.3), 45, 380, ['star', 'dot', 'conf']);
      if (i % 2) Sound.boom();
    }, dd * 1000));
  }
}
setTimeout(preloadClearScenes, 2200);
function showClear() {
  const isCustom = !!(G.level && G.level.custom);
  const id = G.levelId, isDaily = !!(G.dailyChallenge && !isCustom && G.dailyChallenge.levelId === id);
  const isRival = !!(G.rivalChallenge && !isCustom && G.rivalChallenge.levelId === id);
  const isExp = !!(G.expedition && G.expedition.active && !isCustom);
  const expFinal = isExp && G.expedition.round >= G.expedition.stages.length - 1;
  const dRule = isDaily ? G.dailyChallenge.rule : null;
  const pos = isCustom ? 1 : posOf(id), first = !isCustom && !isDaily && !isRival && !isExp && !save.cleared[id], tok = ++G.clearTok, P = G.perk;
  const R = G.run || { time: 0, candies: 0, food: 0, maxCombo: 0, maxChain: 0, chainCoins: 0, chainCount: 0, fevers: 0, fcoin: 0, gold: 0, nice: 0, undos: 0, hints: 0 };
  G.clearShown = true; G.sambaDance = null; G.nextBusy = false; G.scanId = 0; refreshPrices();
  endFever();
  if (!isCustom && !isDaily && !isRival && !isExp && !G.firstSim) save.feverG = clamp(G.fever.g || 0, 0, 0.85);
  G.streak = (G.streak || 0) + 1;
  const t = Math.max(0.1, Math.round(R.time * 10) / 10), par = G.par || parTimes(G.level), st = timeStars(t, par);
  const prev = !isCustom && save.best[id], firstS3 = !isCustom && !isDaily && !isRival && !isExp && st === 3 && !(prev && prev.s >= 3), newBest = !!prev && t < prev.t;
  if (!isCustom && ((!isDaily && !isRival && !isExp) || save.cleared[id])) {
    save.best[id] = { s: Math.max(st, prev ? prev.s : 0), t: prev ? Math.min(prev.t, t) : t };
    if (!isDaily && !isRival && !isExp) {
      save.cleared[id] = 1;
      if (first && save.newArts.indexOf(id) < 0) save.newArts.push(id);
      if (pos <= save.maxLevel) save.maxLevel = Math.max(save.maxLevel, Math.min(TOTAL, pos + 1));
    }
  }
  const nx = (isCustom || isDaily || isRival || isExp) ? 0 : nextOf(id);
  if (!isCustom && !isDaily && !isRival && !isExp) save.level = nx || id;

  // ---- 女王さまのおねだり（クリア時達成判定） ----
  let reqWon = null;
  if (G.royalReq && !G.royalReq.failed) {
    if (G.royalReq.done || G.royalReq.type === 'noassist' || G.royalReq.type === 'slotmax') {
      G.royalReq.done = true;
      reqWon = G.royalReq;
    }
  }

  // ---- コインの計算（上手なほど増える） ----
  const lines = [], d = starsAt(pos);
  lines.push(['クリア（むずかしさ' + '★'.repeat(d) + '）', 10 + d * 4]);
  lines.push(['タイム ' + '★'.repeat(st) + '☆'.repeat(3 - st), [0, 5, 15, 30][st]]);
  if (G.streak >= 2) lines.push(['🔥 ' + G.streak + 'れんぞくクリア！', Math.min(50, G.streak * 10)]);
  if (R.chainCoins > 0) lines.push(['⚡ 先読み連鎖（最大' + (R.maxChain || 2) + 'れんさ）', R.chainCoins]);
  if (R.maxCombo >= 5) lines.push(['さいだい ' + R.maxCombo + ' コンボ', Math.floor(R.maxCombo / 5)]);
  if (R.fevers) lines.push(['フィーバー ×' + R.fevers, R.fevers * 10 + R.fcoin]);
  if (R.gold) lines.push(['金のキャンディ ×' + R.gold, R.gold * 15]);
  if (R.nice) lines.push(['ナイス先読み ×' + R.nice, R.nice * 8]);
  if (!R.undos && !R.hints) lines.push(['もどす・ヒントなし', 15]);
  if (reqWon) lines.push(['👑 女王さまのおねだり達成！（🍬+' + reqWon.food + '）', reqWon.coins]);
  if (isRival) {
    if (t < G.rivalChallenge.targetSec) lines.push(['⚔️ 挑戦状クリア勝利！', 50]);
    else if (t === G.rivalChallenge.targetSec) lines.push(['⚔️ 挑戦状ドロー！', 30]);
  }
  let expBonusFood = 0, gotExpTicket = false;
  if (expFinal) {
    expBonusFood = 80;
    const todayK = dayKey();
    if (save.expTicketDay !== todayK) {
      save.expTicketDay = todayK;
      save.tickets++;
      gotExpTicket = true;
    }
    lines.push(['🏆 ひだまり遠征 全3戦制覇！（🍬+80' + (gotExpTicket ? '・🎟️+1' : '') + '）', 300]);
  }
  if (first) lines.push(['はじめてのクリア', 30]);
  if (firstS3) lines.push(['はじめての★★★', 40]);
  const sub = lines.reduce((a, l) => a + l[1], 0);
  if (dRule && dRule.id === 'nohint') lines.push(['🧠 純パズル道場ボーナス（+40%）', Math.round(sub * 0.4)]);
  if (isExp && G.expedition.buffs.coin) lines.push(['🪙 遠征バフ（コイン+' + (40 * G.expedition.buffs.coin) + '%）', Math.round(sub * 0.4 * G.expedition.buffs.coin)]);
  const extra = Math.round(sub * (P.coin - 1)) + P.bonus;
  if (extra > 0) lines.push(['女王さま・きせかえボーナス', extra]);
  const qBeforeLv = save.qlv, qBeforeExp = save.qexp, qBeforeNeed = qNeed(qBeforeLv);
  const pBeforeLv = save.plv, pBeforeExp = save.pexp, pBeforeNeed = pNeed(pBeforeLv);
  const pExpCombo = Math.min(10, Math.floor((R.maxCombo || 0) / 2));
  const pExpFev = (R.fevers || 0) * 3;
  const pExpChain = Math.min(8, (R.chainCount || 0) * 2);
  const pExpMode = (isDaily || isRival || isExp) ? 10 : 0;
  const pExpGain = 14 + d * 4 + st * 4 + (first ? 6 : 0) + pExpCombo + pExpFev + pExpChain + pExpMode;
  const pExpTags = [];
  if (st >= 3) pExpTags.push('★3');
  if (pExpCombo >= 3) pExpTags.push('コンボ');
  if (pExpFev > 0) pExpTags.push('FEVER');
  if (pExpChain > 0) pExpTags.push('連鎖');
  if (pExpMode > 0) pExpTags.push('特別');
  const pGains = [];
  if (save.plv < P_MAX) {
    save.pexp += pExpGain;
    while (save.plv < P_MAX && save.pexp >= pNeed(save.plv)) { save.pexp -= pNeed(save.plv); save.plv++; }
    if (save.plv >= P_MAX) save.pexp = 0;
    if (save.plv > pBeforeLv) {
      P_PERKS.forEach(p => { if (p[0] > pBeforeLv && p[0] <= save.plv) pGains.push(p[1]); });
      G.perk = perks(); G.spdMul = G.perk.speed;
    }
  }
  const dFoodMul = dRule && dRule.id === 'queen' ? 1.5 : dRule && dRule.id === 'nohint' ? 1.4 : 1;
  const expFoodMul = (isExp && G.expedition.buffs.food) ? (1 + 0.4 * G.expedition.buffs.food) : 1;
  const roomArtMul = 1 + (Array.isArray(save.roomArts) ? Math.min(3, save.roomArts.length) * 0.02 : 0);
  const food = Math.round(R.food * P.food * dFoodMul * expFoodMul * roomArtMul) + (reqWon ? reqWon.food : 0) + expBonusFood;
  save.food += food;
  let fedFood = 0;
  const qGains = [], qNewStories = [];
  if (save.qlv < Q_MAX && save.food > 0) {
    fedFood = save.food;
    save.qexp += fedFood;
    save.food = 0;
    while (save.qlv < Q_MAX && save.qexp >= qNeed(save.qlv)) { save.qexp -= qNeed(save.qlv); save.qlv++; }
    if (save.qlv >= Q_MAX) {
      save.food = save.qexp;
      save.qexp = 0;
      fedFood = Math.max(0, fedFood - save.food);
    }
    if (save.qlv > qBeforeLv) {
      const qUpJ = save.qlv - qBeforeLv;
      save.jewels = (save.jewels || 0) + qUpJ;
      qGains.push('💎 ジュエル +' + qUpJ + '個');
      ROOMS.forEach(r => { if (r[0] > qBeforeLv && r[0] <= save.qlv) qGains.push(r[1] + r[2]); });
      Q_PERKS.forEach(p => { if (p[0] > qBeforeLv && p[0] <= save.qlv) qGains.push(p[1]); });
      if (typeof QUEEN_STORY_LVS !== 'undefined') {
        QUEEN_STORY_LVS.forEach(slv => {
          if (slv > qBeforeLv && slv <= save.qlv) {
            const ev = queenStoryEvent(slv);
            if (ev) { qNewStories.push(ev); qGains.push(ev.kind === 'birth' ? (ev.kid.e + ' ' + ev.kid.name + '誕生！') : ('🤰 ' + ev.title)); }
          }
        });
      }
      G.perk = perks(); G.spdMul = G.perk.speed;
    }
  }
  misAdd('clear', 1, lines);
  if (fedFood > 0) misAdd('feed', 1, lines);
  if (st === 3) misAdd('star3', 1, lines);
  misAdd('candy', R.candies, lines);
  misAdd('combo', R.maxCombo, lines);
  if (R.fevers) misAdd('fever', R.fevers, lines);
  if (R.gold) misAdd('gold', R.gold, lines);
  if (R.nice) misAdd('nice', R.nice, lines);
  if (!R.undos && !R.hints) misAdd('noassist', 1, lines);
  const ts = totalStars();
  while (Math.floor(ts / 10) > save.road) {
    save.road++;
    const sr = starRoadReward(save.road);
    if (sr.tk) save.tickets++;
    lines.push(['⭐ スターロード ' + save.road * 10 + '★' + (sr.tk ? '（🎟️+1）' : ''), sr.coins]);
  }
  const total = lines.reduce((a, l) => a + l[1], 0);
  const LINE_ORDER = ['クリア', 'はじめてのクリア', 'タイム', 'はじめての★★★', '🏆', '⚔️', '👑', '⚡', '🔥', '🧠', '🪙', 'もどす', 'さいだい', 'フィーバー', '金の', 'ナイス', '⭐', '女王'];
  const lineRank = l => { const k = LINE_ORDER.findIndex(p => l[0].indexOf(p) === 0); return k < 0 ? 99 : k; };
  const shown = lines.map((l, i) => [l, i]).sort((a, b) => lineRank(a[0]) - lineRank(b[0]) || a[1] - b[1]).map(x => x[0]);
  save.coins += total;
  persist();
  if (nx) setTimeout(() => { if (tok === G.clearTok && G.overlay === 'clear') ensureLevel(nx, () => {}); }, 180);

  const earlyFocus = !isCustom && !isDaily && !isRival && !isExp && pos <= 3 && (gotCount() <= 3 || !!G.firstSim);
  const ovClearEl = $('#ov-clear');
  if (ovClearEl) ovClearEl.classList.toggle('early-focus', earlyFocus);
  if (typeof window._closeClearPanels === 'function') window._closeClearPanels();
  Sound.fanfare(); haptic(30); Sound.duck(1.25);
  const totalBlocks = (G.level && G.level.total) || 0;
  const isFullCombo = totalBlocks > 0 && (R.maxCombo || 0) === totalBlocks;
  const clearTitleEl = $('#clearTitle');
  if (clearTitleEl) clearTitleEl.classList.toggle('af-fullcombo', isFullCombo && !expFinal && !(isRival && t < G.rivalChallenge.targetSec));
  popText(clearTitleEl, expFinal ? '遠征 制覇！！' : (isRival && t < G.rivalChallenge.targetSec ? '挑戦状 勝利！' : (isFullCombo ? 'フルコンボクリア！' : 'クリア！')));
  $('#clearLv').textContent = isCustom
    ? 'オリジナルステージ'
    : isDaily
      ? '⚡ きょうのチャレンジ（STAGE ' + pos + (dRule ? '・' + dRule.ico + dRule.name : '') + '）'
      : isExp
        ? '🏕️ ひだまり遠征 第' + (G.expedition.round + 1) + '戦（STAGE ' + pos + '）'
        : isRival
          ? '⚔️ 挑戦状バトル（STAGE ' + pos + '）'
          : 'STAGE ' + pos;
  $('#clearName').textContent = '「' + G.level.name + '」がかんせい！';
  G.lastShare = { pos, name: G.level.name, stars: st, sec: t, maxChain: R.maxChain || 0, custom: isCustom, daily: isDaily, url: isCustom && G.level.shareUrl ? G.level.shareUrl : appBaseUrl() };
  const chBtn = $('#bClearChallenge');
  if (chBtn) chBtn.style.display = isCustom ? 'none' : '';
  const chBox = $('#resChallengeBox');
  if (chBox) {
    if (isRival) {
      const rc = G.rivalChallenge;
      const escC = s => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
      const win = t < rc.targetSec, tie = t === rc.targetSec;
      const diff = Math.abs(rc.targetSec - t).toFixed(1);
      chBox.className = 'res-chal on' + (win ? ' win' : '');
      chBox.innerHTML =
        '<b>' + (win ? '🏆 勝利！' + escC(rc.name) + 'さんの記録を ' + diff + '秒 更新！'
          : tie ? '🤝 引き分け！' + escC(rc.name) + 'さんとピッタリ ' + t + '秒！'
            : '🔥 惜しい！' + escC(rc.name) + 'さんまで あと ' + diff + '秒！') + '</b>' +
        '<p>あなた：' + t + '秒' + ((R.maxChain || 0) >= 2 ? '（最大' + R.maxChain + 'れんさ）' : '') + ' ／ 目標：' + rc.targetSec + '秒' + (rc.maxChain >= 2 ? '（最大' + rc.maxChain + 'れんさ）' : '') + '</p>';
    } else {
      chBox.className = 'res-chal';
      chBox.innerHTML = '';
    }
  }
  if (typeof window.AF_onStageClear === 'function') {
    window.AF_onStageClear({
      candies: R.candies || 0,
      maxCombo: R.maxCombo || 0,
      timeSec: t,
      stars: st,
      cells: (G.level && G.level.total) || R.candies || 0,
      isCustom,
      isDaily,
      stagePos: isDaily ? G.dailyChallenge.stagePos : pos,
      dayId: isDaily ? G.dailyChallenge.dayId : ''
    });
  }
  $('#clearSay').textContent = '🐜「' + talkLine(st === 3 ? 'star3' : 'clear') + '」';
  const voteBox = $('#resCustomVote');
  if (voteBox) {
    const vHash = isCustom ? G.level.customHash : (id ? 'official_' + id : '');
    const vLabel = !isCustom && id ? ('Lv.' + pos + ' ' + G.level.name) : '';
    if (vHash) {
      if (window.AF_reportStageStat) window.AF_reportStageStat(vHash, 'clear', t, vLabel || undefined);
      const stV = window.AF_getStageVote ? window.AF_getStageVote(vHash) : { like: false, vote: '' };
      voteBox.classList.add('on');
      voteBox.innerHTML =
        '<div>' + (isCustom ? 'このオリジナルステージはどうだった？（作者に届くよ！）' : 'このステージはどうだった？（今後のステージづくりに届くよ！）') + '</div>' +
        '<div class="resvote-btns">' +
        '<button type="button" class="resvote-btn like' + (stV.like ? ' on' : '') + '" data-cv="like">' + (stV.like ? '♥ いいね済み' : '♡ いいね！') + '</button>' +
        '<button type="button" class="resvote-btn up' + (stV.vote === 'up' ? ' on' : '') + '" data-cv="up"' + (stV.vote ? ' disabled' : '') + '>👍 よかった！</button>' +
        '<button type="button" class="resvote-btn dn' + (stV.vote === 'down' ? ' on' : '') + '" data-cv="down"' + (stV.vote ? ' disabled' : '') + '>👎 もうちょっと</button>' +
        '</div>';
    } else {
      voteBox.classList.remove('on');
      voteBox.innerHTML = '';
    }
  }
  const talkBox = $('#resTalkBox');
  let _talkPillBadge = '', _talkPillSub = 'ビンゴ・セリフ', _talkPillHot = false;
  if (talkBox) {
    const newTalks = Array.isArray(R.newTalks) ? R.newTalks : [];
    const imp = calcBingoImpact(R.bingoSnap);
    const stAll = !isCustom ? stageTalkList(G.level.name) : [];
    const stSeen = stAll.length ? stAll.filter(s => seenTalkSet.has(s)).length : 0;
    if (newTalks.length || imp.newCells > 0 || imp.newLines > 0 || imp.newReach > 0 || stAll.length > 0) {
      const liked = loadTalkLikes();
      const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
      const mkChips = list => list.map(s => {
        const isOn = liked.has(s);
        return '<span class="restalk-chip"><span>「' + esc(s) + '」</span><button type="button" class="restalk-like' + (isOn ? ' on' : '') + '" data-talk="' + esc(s) + '">' + (isOn ? '♥ いいね' : '♡') + '</button></span>';
      }).join('');
      const stSet = new Set(stAll);
      const stNew = stAll.length ? newTalks.filter(s => stSet.has(s)) : [];
      const otherNew = stAll.length ? newTalks.filter(s => !stSet.has(s)) : newTalks;
      const bgParts = [];
      if (imp.newLines > 0) bgParts.push('<span class="hit">🎉 ビンゴ達成 +' + imp.newLines + 'ライン！</span>');
      else if (imp.newReach > 0) bgParts.push('<span class="hit">🔥 リーチ +' + imp.newReach + '！</span>');
      if (imp.newCells > 0) bgParts.push('マス <b>+' + imp.newCells + '</b>（カード' + (imp.curIdx + 1) + ': ' + imp.curFilled + '/25）');
      else if (imp.newLines > 0 || imp.newReach > 0) bgParts.push('カード' + (imp.curIdx + 1) + ': ' + imp.curFilled + '/25');
      const btnHtml = (imp.readyCards > 0 || imp.newCells > 0) ? '<button type="button" class="restalk-btn" data-bingo-go="1">' + (imp.readyCards > 0 ? '🎁 報酬をうけとる' : '🎯 ビンゴを見る') + '</button>' : '';
      const showBg = newTalks.length || imp.newCells > 0 || imp.newLines > 0 || imp.newReach > 0;
      let html = '';
      if (showBg) html += '<div class="restalk-bg restalk-bg-top"><span>🎯 ' + (bgParts.length ? bgParts.join(' ／ ') : 'ビンゴ進捗：カード' + (imp.curIdx + 1) + ' ' + imp.curFilled + '/25') + '</span>' + btnHtml + '</div>';
      const newTotal = stNew.length + otherNew.length;
      if (newTotal > 0) {
        let inner = '';
        if (stAll.length > 0) {
          const stHead = '✨ このステージ専用セリフ' + (stNew.length ? ' NEW +' + stNew.length + 'こ' : '');
          const stProg = stSeen + '/' + stAll.length + (stSeen === stAll.length ? ' 🎉コンプ！' : '');
          inner += '<div class="restalk-h"><span>' + stHead + '</span><span>' + stProg + '</span></div>';
          if (stNew.length) inner += '<div class="restalk-list">' + mkChips(stNew) + '</div>';
        }
        if (otherNew.length > 0) {
          const cls = stAll.length > 0 ? 'restalk-sub' : 'restalk-h';
          inner += '<div class="' + cls + '"><span>💬 その他のセリフ NEW +' + otherNew.length + 'こ</span><span>累計 ' + seenTalkSet.size + '/' + BINGO_IDX.totalTalk + '</span></div>';
          inner += '<div class="restalk-list">' + mkChips(otherNew) + '</div>';
        }
        html += '<button type="button" class="restalk-more-btn" data-talk-more="1"><span>💬 NEWセリフ +' + newTotal + 'こを見る（♡いいね可）</span><i style="font-style:normal">▼</i></button>';
        html += '<div class="restalk-more-body">' + inner + '</div>';
      } else if (stAll.length > 0) {
        const stProg = stSeen + '/' + stAll.length + (stSeen === stAll.length ? ' 🎉コンプ！' : '');
        html += '<div class="restalk-h" style="margin-bottom:0"><span>✨ このステージ専用セリフ</span><span>' + stProg + ' · 累計 ' + seenTalkSet.size + '/' + BINGO_IDX.totalTalk + '</span></div>';
      } else {
        html += '<div class="restalk-h" style="margin-bottom:0"><span>💬 セリフ進捗</span><span>累計 ' + seenTalkSet.size + '/' + BINGO_IDX.totalTalk + '</span></div>';
      }
      talkBox.innerHTML = html;
      talkBox.classList.add('on');
      if (imp.newLines > 0) { _talkPillBadge = 'ビンゴ!'; _talkPillSub = '🎉 ' + imp.newLines + 'ライン達成'; _talkPillHot = true; }
      else if (imp.readyCards > 0) { _talkPillBadge = '報酬!'; _talkPillSub = '🎁 報酬うけとり可'; _talkPillHot = true; }
      else if (newTotal > 0) { _talkPillBadge = '+' + newTotal; _talkPillSub = imp.newCells > 0 ? ('ビンゴ +' + imp.newCells + 'マス') : ('NEWセリフ +' + newTotal + 'こ'); }
      else { _talkPillSub = 'カード' + (imp.curIdx + 1) + ' ' + imp.curFilled + '/25'; }
    } else {
      talkBox.classList.add('on');
      talkBox.innerHTML = '<div class="restalk-h" style="margin-bottom:0"><span>💬 セリフ進捗</span><span>累計 ' + seenTalkSet.size + '/' + BINGO_IDX.totalTalk + '</span></div>';
      _talkPillSub = '累計 ' + seenTalkSet.size + '/' + BINGO_IDX.totalTalk;
    }
  }
  const tpPill = $('#resPillTalk'), tpB = $('#resPillTalkBadge'), tpS = $('#resPillTalkSub');
  if (tpPill) tpPill.classList.toggle('hot', _talkPillHot);
  if (tpB) tpB.textContent = _talkPillBadge;
  if (tpS) tpS.textContent = _talkPillSub;

  const cv = $('#revealCv'), S = Math.round(Math.min(innerWidth * 0.36, innerHeight * 0.21, 144)), pw = Math.round(S * dpr);
  cv.style.width = cv.style.height = S + 'px'; cv.width = cv.height = pw;
  const rArt = isCustom ? G.level.art : getArt(id), rW = rArt.W, rc = (S - 20) / rW, rx0 = 10, rcx = (rW - 1) / 2, rmd = Math.hypot(rcx, rcx) || 1;
  const doneCv = document.createElement('canvas'); doneCv.width = doneCv.height = pw;
  const doneG = doneCv.getContext('2d'); doneG.setTransform(dpr, 0, 0, dpr, 0, 0);
  const rCells = [];
  for (let y = 0; y < rW; y++) for (let x = 0; x < rW; x++) {
    const v = rArt.grid[y * rW + x];
    if (v >= 0) rCells.push({ v, px: rx0 + (x + 0.5) * rc, py: rx0 + (y + 0.5) * rc, d: Math.hypot(x - rcx, y - rcx) / rmd * 0.55 });
  }
  G.reveal = { t: 0, g: cv.getContext('2d'), S, pw, c: rc, doneCv, doneG, cells: rCells, settled: false };
  const se = $('#clearStars');
  se.innerHTML = '';
  for (let i = 0; i < 3; i++) {
    const sp = document.createElement('span');
    sp.textContent = '★'; sp.style.animationDelay = (0.22 + i * 0.2) + 's';
    if (i >= st) sp.className = 'off';
    se.appendChild(sp);
    if (i < st) setTimeout(() => { if (tok === G.clearTok) Sound.starPing(i); }, 220 + i * 200);
  }
  const ctEl = $('#clearTime'), ctDet = $('#clearTimeDetail');
  if (earlyFocus) {
    ctEl.textContent = '⏱ ' + t + '秒';
    ctEl.classList.remove('tap-info');
    if (ctDet) { ctDet.textContent = ''; ctDet.classList.remove('open'); }
  } else {
    ctEl.innerHTML = '⏱ ' + t + '秒' + (newBest ? ' 🏅ベスト!' : '') + '<span class="ct-arr">▾</span>';
    ctEl.classList.add('tap-info');
    if (ctDet) { ctDet.textContent = '★★★ ' + par[0] + '秒以内 ／ ★★ ' + par[1] + '秒以内'; ctDet.classList.remove('open'); }
  }
  $('#resList').innerHTML = shown.map((l, i) => '<div style="animation-delay:' + (0.04 + i * 0.03).toFixed(2) + 's"><span>' + l[0] + '</span><b>🪙+' + l[1] + '</b></div>').join('');
  const rpSub = $('#resPillRewardSub');
  if (rpSub) rpSub.textContent = '🍬 +' + food + ' · 内訳(' + shown.length + ')';
  $('#resFood').textContent = fedFood > 0
    ? '🍬 食べ物 +' + food + ' → 女王さまにお届け！（+' + fedFood + '）'
    : '🍬 食べ物 +' + food + (save.qlv >= Q_MAX ? '（さいだいLv到達！）' : '');
  const qb = $('#resQueenBox');
  G.lastClearLvUp = null;
  if (qb) {
    const qMax = save.qlv >= Q_MAX, qAfterNeed = qNeed(save.qlv);
    const beforePct = qBeforeLv >= Q_MAX ? 100 : clamp(100 * qBeforeExp / Math.max(1, qBeforeNeed), 0, 100);
    const afterPct = qMax ? 100 : clamp(100 * save.qexp / Math.max(1, qAfterNeed), 0, 100);
    const qLeveled = save.qlv > qBeforeLv;
    const toNext = qMax ? 0 : Math.max(0, qAfterNeed - save.qexp);

    const pMax = save.plv >= P_MAX, pAfterNeed = pNeed(save.plv);
    const pBeforePct = pBeforeLv >= P_MAX ? 100 : clamp(100 * pBeforeExp / Math.max(1, pBeforeNeed), 0, 100);
    const pAfterPct = pMax ? 100 : clamp(100 * save.pexp / Math.max(1, pAfterNeed), 0, 100);
    const pLeveled = save.plv > pBeforeLv;
    const pToNext = pMax ? 0 : Math.max(0, pAfterNeed - save.pexp);
    const anyLeveled = pLeveled || qLeveled;
    const allGains = pGains.concat(qGains);

    const qEsc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const storyEv = qNewStories.length ? qNewStories[0] : (unseenQueenStories().length ? queenStoryEvent(unseenQueenStories()[0]) : null);
    let statChipsHtml = '';
    if (anyLeveled && typeof diffPartyStats === 'function') {
      const diff = diffPartyStats({ pBefore: pBeforeLv, pAfter: save.plv, qBefore: qBeforeLv, qAfter: save.qlv });
      G.lastClearLvUp = { pBefore: pBeforeLv, pAfter: save.plv, qBefore: qBeforeLv, qAfter: save.qlv };
      G.lastLvUpKeys = new Set(diff.changes.map(c => c.key));
      if (diff.changes.length || diff.pPerks.length || diff.qPerks.length) {
        statChipsHtml =
          '<div class="resqueen-stats">' +
            diff.changes.slice(0, 5).map(c => '<span class="resqueen-stat">' + qEsc(c.ico + ' ' + c.short) + ' ' + qEsc(c.beforeStr) + '→' + qEsc(c.afterStr) + ' <em>(' + qEsc(c.deltaStr) + ')</em></span>').join('') +
          '</div>' +
          '<button type="button" class="resqueen-lvbtn" data-qlvup="1">⚔️ レベルアップ詳細・ステータス変化を見る ▶</button>';
      }
    } else if (!anyLeveled && typeof diffPartyStats === 'function') {
      const nextParts = [];
      if (!pMax) {
        const pn = diffPartyStats({ pBefore: save.plv, pAfter: save.plv + 1, qBefore: save.qlv, qAfter: save.qlv });
        const ps = pn.changes.slice(0, 2).map(c => qEsc(c.ico + c.short + c.deltaStr));
        if (pn.pPerks.length) ps.push('<b>✨' + qEsc(pn.pPerks[0]) + '</b>');
        nextParts.push('🎖️隊<b>Lv.' + (save.plv + 1) + '</b>：' + ps.join('・'));
      }
      if (!qMax) {
        const qn = diffPartyStats({ pBefore: save.plv, pAfter: save.plv, qBefore: save.qlv, qAfter: save.qlv + 1 });
        const qs2 = qn.changes.slice(0, 2).map(c => qEsc(c.ico + c.short + c.deltaStr));
        if (qn.qPerks.length) qs2.push('<b>✨特技解放</b>');
        nextParts.push('👑女王<b>Lv.' + (save.qlv + 1) + '</b>：' + qs2.join('・'));
      }
      if (nextParts.length) {
        statChipsHtml = '<div class="resqueen-next">📈 つぎの成長　' + nextParts.join(' ／ ') + '</div>';
      }
    }
    qb.innerHTML =
      '<div class="resparty-sec">' +
        '<div class="resqueen-top">' +
          '<span>🎖️ ' + (pLeveled ? 'ありんこ隊 ランク' + pBeforeLv + ' → <b>ランク' + save.plv + '</b>' : 'ありんこ隊 ランク' + save.plv) + ' · ' + qEsc(pTitle(save.plv)) + '</span>' +
          (pLeveled ? '<em class="resparty-up">🎉 ランクUP!</em>' : '<span>+' + pExpGain + ' EXP' + (pExpTags.length ? '（' + pExpTags.slice(0, 2).join('・') + '）' : '') + '</span>') +
        '</div>' +
        '<div class="resparty-bar"><i id="resPBar" data-to="' + pAfterPct.toFixed(1) + '%" style="width:' + (pLeveled ? 0 : pBeforePct).toFixed(1) + '%"></i></div>' +
        '<div class="resqueen-sub"><span>' + (pMax ? 'さいだいランク！' : 'つぎのランクまで あと ' + pToNext + ' EXP') + (!hasHoldPreview() ? '（ランク' + P_HOLD_LV + 'で✋長押し解放）' : '') + '</span><span>' + (pMax ? 'MAX' : save.pexp + ' / ' + pAfterNeed) + '</span></div>' +
      '</div>' +
      '<div class="resqueen-top">' +
        '<span>👑 ' + (qLeveled ? '女王さま Lv.' + qBeforeLv + ' → <b>Lv.' + save.qlv + '</b>' : '女王さま Lv.' + save.qlv) + ' · ' + qEsc(qTitle(save.qlv)) + '</span>' +
        (qLeveled ? '<em class="resqueen-up">🎉 Lv UP!</em>' : '<span>おへや ›</span>') +
      '</div>' +
      '<div class="resqueen-bar"><i id="resQBar" data-to="' + afterPct.toFixed(1) + '%" style="width:' + (qLeveled ? 0 : beforePct).toFixed(1) + '%"></i></div>' +
      '<div class="resqueen-sub"><span>' + (qMax ? 'さいだいレベル！' : 'つぎのLvまで あと ' + toNext + 'こ') + '</span><span>' + (qMax ? 'MAX' : save.qexp + ' / ' + qAfterNeed) + '</span></div>' +
      statChipsHtml +
      (allGains.length ? '<div class="resqueen-gain">✨ 新解放：' + qEsc(allGains.join('・')) + '</div>' : '') +
      (storyEv ? '<button type="button" class="resqueen-story" data-qstory="' + storyEv.lv + '">🎀 特別イベント「' + qEsc(storyEv.title) + '」を見る ▶</button>' : '') +
      (qLeveled ? '<div class="resqueen-say">👑「' + qEsc(talkLine('queen')) + '」</div>' : '');
    const gpPill = $('#resPillGrowth'), gpTxt = $('#resPillGrowthTxt'), gpB = $('#resPillGrowthBadge'), gpS = $('#resPillGrowthSub');
    if (gpPill) gpPill.classList.toggle('hot', anyLeveled || !!storyEv);
    if (gpTxt) gpTxt.textContent = '成長';
    if (gpB) gpB.textContent = anyLeveled ? 'Lv UP!' : (storyEv ? 'イベント' : '');
    if (gpS) gpS.textContent = anyLeveled
      ? ('🎉 隊ランク' + save.plv + ' · 女王Lv.' + save.qlv)
      : ('隊ランク' + save.plv + ' · 女王Lv.' + save.qlv);
    const misBar = $('#resMissionBar');
    if (misBar) {
      if (!earlyFocus && save.mis && Array.isArray(save.mis.list) && save.mis.list.length) {
        const mDone = save.mis.list.filter(m => m.done).length;
        const mTot = save.mis.list.length;
        misBar.style.display = '';
        misBar.classList.toggle('done', mDone >= mTot);
        misBar.innerHTML = mDone >= mTot
          ? '<span>🎉 きょうの目標 <b>' + mDone + '/' + mTot + '</b> ぜんぶ達成！（報酬ゲット済）</span>'
          : '<span>📋 きょうの目標：<b>' + mDone + '/' + mTot + '</b> 達成（あと' + (mTot - mDone) + 'つで 🪙100＋🎟️1）</span>';
      } else {
        misBar.style.display = 'none';
      }
    }
    setTimeout(() => {
      if (tok !== G.clearTok) return;
      const bar = $('#resQBar'); if (bar) bar.style.width = afterPct.toFixed(1) + '%';
      const pbar = $('#resPBar'); if (pbar) pbar.style.width = pAfterPct.toFixed(1) + '%';
    }, 360);
    if (anyLeveled && !G.auto && !earlyFocus && typeof openPartyLvUpModal === 'function') {
      const heartGain = grantHearts(0, true);
      if (G.lastClearLvUp) G.lastClearLvUp.heartRefill = heartGain;
      const qStoryLvs = qNewStories.map(ev => ev.lv);
      setTimeout(() => {
        if (tok !== G.clearTok || G.overlay !== 'clear' || Tut.blocking()) return;
        openPartyLvUpModal({ pBefore: pBeforeLv, pAfter: save.plv, qBefore: qBeforeLv, qAfter: save.qlv, retOv: 'clear', storyLvs: qStoryLvs, heartRefill: heartGain });
      }, 1050);
    } else if (anyLeveled) {
      const heartGain = grantHearts(0, true);
      if (!G.auto && heartGain && heartGain.delta > 0 && typeof playHeartRefillScreenFx === 'function') {
        setTimeout(() => {
          if (tok !== G.clearTok) return;
          if (typeof Sound.heartRefill === 'function') Sound.heartRefill();
          playHeartRefillScreenFx(heartGain, { showBanner: true });
        }, 520);
      }
    }
  }
  updateClearQueenBtn();
  const rt = $('#resTotal');
  rt.textContent = '0';
  setTimeout(() => {
    if (tok !== G.clearTok) return;
    const t0 = performance.now();
    const tick = () => {
      if (tok !== G.clearTok) return;
      const k = Math.min(1, (performance.now() - t0) / 450);
      rt.textContent = Math.round(total * k);
      if (k < 1) requestAnimationFrame(tick); else { Sound.coin(); updateCoins(true); if (window.AF_FX && window.AF_FX.playCoinTotalSpark) window.AF_FX.playCoinTotalSpark(); }
    };
    tick();
  }, 420);
  const got = gotCount();
  $('#albumTotal').textContent = TOTAL;
  $('#albumCount').textContent = first ? got - 1 : got;
  $('#albumBar').style.width = (100 * (first ? got - 1 : got) / TOTAL) + '%';
  $('#albumNew').classList.remove('on');
  setTimeout(() => {
    if (tok !== G.clearTok) return;
    $('#albumCount').textContent = got;
    $('#albumBar').style.width = (100 * got / TOTAL) + '%';
    if (first) { $('#albumNew').classList.add('on'); Sound.albumIn(); }
  }, 850);
  const mpTxt = $('#resPillMoreTxt'), mpB = $('#resPillMoreBadge'), mpS = $('#resPillMoreSub');
  if (mpTxt) mpTxt.textContent = isCustom ? '評価・シェア' : 'アルバム';
  if (mpB) mpB.textContent = first && !isCustom ? 'NEW!' : '';
  if (mpS) mpS.textContent = isCustom ? 'いいね・評価・シェア' : (got + '/' + TOTAL + ' 収集 · 評価');
  const nc = $('#nextCv'), bn = $('#bNext'), earlyNext = $('#clearEarlyNext');
  if (earlyNext) { earlyNext.classList.remove('on'); earlyNext.textContent = ''; }
  const nxtCarry = Math.round((save.feverG || 0) * 100), nxtStreak = Math.min(25, G.streak * 5), nxtFev = Math.min(85, nxtCarry + nxtStreak);
  if (isCustom) {
    nc.style.display = 'none';
    $('#nextLabel').textContent = 'オリジナルステージ';
    $('#nextName').textContent = 'シェアボタンで友達にも遊んでもらおう！';
    bn.textContent = '🎨 つくるへ';
  } else if (isDaily) {
    nc.style.display = 'none';
    $('#nextLabel').textContent = '⚡ きょうのチャレンジ記録';
    $('#nextName').textContent = 'タイム ' + t.toFixed(1) + '秒 · ランキングで確認しよう！';
    bn.textContent = '🏆 ランキングへ';
  } else if (isExp) {
    nc.style.display = 'none';
    if (expFinal) {
      $('#nextLabel').textContent = '🏆 ひだまり遠征 全3戦制覇おめでとう！';
      $('#nextName').textContent = '別のステージ＆バフの組み合わせでまた挑戦しよう！';
      bn.textContent = '🏕️ もう一度遠征 ▶';
    } else {
      const nextR = G.expedition.round + 1;
      $('#nextLabel').textContent = '🏕️ ひだまり遠征 ' + nextR + ' / ' + G.expedition.stages.length + ' 突破！';
      $('#nextName').textContent = '3択の遠征バフを選んで第' + (nextR + 1) + '戦へ進もう！';
      bn.innerHTML = '✨ バフを選ぶ ▶<small>第' + (nextR + 1) + '戦へ</small>';
    }
  } else if (isRival) {
    nc.style.display = 'none';
    $('#nextLabel').textContent = '⚔️ 挑戦状バトルおつかれさま！';
    $('#nextName').textContent = '「挑戦状URL」でリベンジ勝負を送れるよ！';
    bn.textContent = '🏠 ホームへ';
  } else if (nx) {
    const na = getArt(nx);
    drawThumb(nc, na, 52, !save.cleared[nx]); nc.style.display = '';
    const hLeft = syncHearts(false);
    const nxCost = (typeof isDevMode === 'function' && isDevMode()) ? '' : (hLeft >= 1 ? ' <span class="play-hcost">❤️1</span>' : ' <span class="play-hcost zero">💔回復</span>');
    if (earlyFocus) {
      $('#nextLabel').textContent = 'つぎのステージ（Lv.' + posOf(nx) + '）';
      $('#nextName').textContent = 'つぎは「' + na.theme + '」の絵だよ！';
      if (earlyNext) { earlyNext.textContent = 'つぎは Lv.' + posOf(nx) + '「' + na.theme + '」の絵だよ！'; earlyNext.classList.add('on'); }
      bn.innerHTML = 'つぎのステージへ ▶' + nxCost;
    } else {
      $('#nextLabel').textContent = nxtCarry > 0
        ? '🔥 もちこし' + nxtCarry + '%＋' + G.streak + 'れんぞく！つぎはFEVER ' + nxtFev + '%スタート！'
        : '🔥 ' + G.streak + 'れんぞく！つぎはFEVER +' + nxtFev + '%でスタート！';
      $('#nextName').textContent = 'つぎは「' + na.theme + '」の絵！（' + na.W + '×' + na.H + '）';
      bn.innerHTML = 'つぎへ ▶' + nxCost;
    }
  } else {
    nc.style.display = 'none';
    $('#nextLabel').textContent = 'おめでとう！';
    $('#nextName').textContent = 'ぜんぶの絵をあつめたよ！';
    bn.textContent = '📒 アルバムを見る';
  }
  bn.disabled = false;
  const cst = $('#clearShopTip');
  if (cst) {
    if (isCustom) {
      cst.style.display = 'none';
    } else {
      cst.style.display = '';
      const tipSpan = cst.querySelector('span');
      const tipBtn = $('#bClearShop');
      if (pos >= 66 && st < 3) {
        if (tipSpan) tipSpan.textContent = '💡 ★★★には女王育成やコイン交換が効果的！';
        if (tipBtn) tipBtn.textContent = '🪙 交換・ショップ ▶';
      } else if ((save.coins || 0) >= PRICE.box) {
        if (tipSpan) tipSpan.textContent = '🎁 コインがたくさん貯まったよ！おたからばこが引けるよ';
        if (tipBtn) tipBtn.textContent = '🪙 使い道・交換 ▶';
      } else {
        if (tipSpan) tipSpan.textContent = '🪙 貯めたコインは 💡ヒント・🔍全部みる・🎁おたからばこ に使えるよ';
        if (tipBtn) tipBtn.textContent = '🪙 コインショップ ▶';
      }
    }
  }
  if (typeof renderNextGoal === 'function') renderNextGoal('#clearNextGoal', 'clear');
  const clearSc = pickClearScene({
    stars: st, first, firstS3, newBest, streak: G.streak || 1,
    gold: R.gold || 0, food, fedFood, fevers: R.fevers || 0, maxCombo: R.maxCombo || 0,
    noAssist: !R.undos && !R.hints,
    leveled: save.qlv > qBeforeLv, queenStory: qNewStories.length > 0
  });
  applyClearScene(clearSc);
  showOv('clear');
  playClearSceneFx(clearSc, tok);
  if (window.AF_FX && window.AF_FX.playClearCinema) window.AF_FX.playClearCinema({ stars: st, tok, scene: clearSc });
}
function drawReveal(dt) {
  const R = G.reveal, g = R.g, S = R.S, cells = R.cells, c = R.c, doneG = R.doneG;
  R.t += dt;
  if (cells.length) {
    for (let i = cells.length - 1; i >= 0; i--) {
      const cell = cells[i], k = (R.t - cell.d) / 0.3;
      if (k >= 1) {
        const s = c * 0.98, half = s / 2;
        doneG.fillStyle = SHADE[cell.v].d; doneG.fillRect(cell.px - half, cell.py - half, s, s);
        doneG.fillStyle = HEX[cell.v]; doneG.fillRect(cell.px - half, cell.py - half, s, s * 0.84);
        const last = cells.pop();
        if (i < cells.length) cells[i] = last;
      }
    }
  }
  const phase = R.t > 1.1 ? (R.t - 1.1) % 2.2 : -1;
  const shimmerOn = phase >= 0 && phase <= 1.2;
  if (!cells.length && !shimmerOn && R.settled) return;
  R.settled = !cells.length && !shimmerOn;
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, R.pw, R.pw);
  g.drawImage(R.doneCv, 0, 0);
  if (cells.length) {
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    for (let i = 0; i < cells.length; i++) {
      const cell = cells[i], k = (R.t - cell.d) / 0.3;
      if (k <= 0) continue;
      const s = c * 0.98 * easeOutBack(k), half = s / 2;
      g.fillStyle = SHADE[cell.v].d; g.fillRect(cell.px - half, cell.py - half, s, s);
      g.fillStyle = HEX[cell.v]; g.fillRect(cell.px - half, cell.py - half, s, s * 0.84);
    }
  }
  if (shimmerOn) {
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const sx = phase / 1.2 * (S + 80) - 40;
    const gr = g.createLinearGradient(sx - 30, 0, sx + 30, 0);
    gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.5, 'rgba(255,255,255,.45)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.fillRect(0, 0, S, S);
  }
}
function flyToAlbum(id) {
  const src = $('#revealCv').getBoundingClientRect(), dst = $('#bAlbum').getBoundingClientRect(), d = document.createElement('div'), cv = document.createElement('canvas');
  d.className = 'fly';
  drawThumb(cv, getArt(id), 84, false);
  d.appendChild(cv);
  d.style.left = (src.left + src.width / 2 - 48) + 'px'; d.style.top = (src.top + src.height / 2 - 53) + 'px';
  document.body.appendChild(d);
  Sound.whoosh();
  requestAnimationFrame(() => requestAnimationFrame(() => {
    d.style.transform = 'translate(' + (dst.left + dst.width / 2 - src.left - src.width / 2) + 'px,' + (dst.top + dst.height / 2 - src.top - src.height / 2) + 'px) scale(.18) rotate(-20deg)';
    d.style.opacity = '0.3';
  }));
  setTimeout(() => {
    d.remove(); Sound.albumIn(); updateBadge();
    const b = $('#bAlbum');
    b.classList.remove('flash'); void b.offsetWidth; b.classList.add('flash');
    Fx.burst(dst.left + dst.width / 2, dst.top + dst.height / 2, 18, 220, ['star', 'dot']);
  }, 900);
}
function refreshJamShopCta() {
  const cta = $('#jamShopCta'), txt = $('#jamShopTxt');
  if (!cta) return;
  const sub = hasUndoSub();
  const show = !sub && !(G.level && G.level.custom && gotCount() === 0);
  cta.style.display = show ? '' : 'none';
  if (show && txt) {
    const lowCoins = (save.coins || 0) < PRICE.rewind;
    const uT = save.undoT || 0;
    if (lowCoins && uT <= 0) {
      txt.innerHTML = '<b>🪙 コイン・もどす券を補充しよう！</b>もどす券（💎15〜）・ロイヤルパス（¥480/月〜）で安心攻略';
    } else {
      txt.innerHTML = '<b>👑 ロイヤルパス（¥480/月〜）</b>もどす使い放題＋毎日💎＋報酬UPで難関ステージも安心！';
    }
  }
  const ub = $('#bJamUndo'), btn = $('#bJamRewind');
  if (ub) ub.style.display = 'none';
  if (btn && btn.style.display !== 'none' && !btn.disabled && G.rewindTo >= 0) {
    const cnt = G.undo.length - G.rewindTo;
    const rLbl = hasUndoSub() ? '♾️パス' : save.coins >= PRICE.rewind ? ('🪙' + PRICE.rewind) : '🐜応援むりょう！';
    btn.textContent = '⏪ 解ける盤面までもどす（' + cnt + '手・' + rLbl + '）';
  }
}
function showJam() {
  Sound.jam(); Sound.muffle(true); G.jamShake = 0.4; haptic(40);
  const leftCnt = G.s ? Math.max(0, G.s.left | 0) : 0;
  const totalCnt = (G.level && G.level.total) ? G.level.total : 0;
  const pct = totalCnt > 0 ? clamp(Math.round((totalCnt - leftCnt) * 100 / totalCnt), 0, 99) : 0;
  const hot = leftCnt > 0 && leftCnt <= 10;
  const leftEl = $('#jamLeftBanner');
  if (leftEl) {
    if (leftCnt > 0) {
      leftEl.style.display = '';
      leftEl.classList.toggle('hot', hot);
      leftEl.innerHTML = hot
        ? ('🔥 あと <b>' + leftCnt + 'こ</b> でクリアだった！' + (pct ? '（達成率 ' + pct + '%）' : ''))
        : (leftCnt <= 25
          ? ('🍬 あと <b>' + leftCnt + 'こ</b> で完成だった！' + (pct ? '（達成率 ' + pct + '%）' : ''))
          : ('🍬 のこり <b>' + leftCnt + 'こ</b>' + (pct ? '（達成率 ' + pct + '%）' : '')));
    } else {
      leftEl.style.display = 'none';
    }
  }
  const say = hot
    ? '🐜「あと' + leftCnt + 'こで女王さまにお届けできたのに〜！もどして決めよう！」'
    : '🐜「' + talkLine('jam') + '」';
  const btn = $('#bJamRewind'), ub = $('#bJamUndo');
  $('#jamMsg').textContent = say + ' 戻り先を探してるよ…';
  $('#bJamRetry').textContent = '⟳ 最初から（むりょう）';
  btn.style.display = ''; btn.disabled = true; btn.textContent = '⏪ 解ける盤面を調べています…';
  if (ub) ub.style.display = 'none';
  refreshJamShopCta();
  showOv('jam');
  const tok = ++G.rewindTok, n = G.undo.length, sol = G.level.solution, t0 = Date.now();
  G.rewindTo = -1;
  const jamTag = $('#jamRecTag');
  if (jamTag) jamTag.style.display = 'none';
  if (!n) {
    btn.style.display = 'none';
    $('#jamMsg').textContent = say + ' 最初からもう一度いこう！';
    return;
  }
  let k = 0;
  while (k < n && k < sol.length && G.moves[k] === sol[k]) k++;
  k = Math.min(k, n - 1);
  let i = n - 1;
  const finish = t => {
    if (tok !== G.rewindTok) return;
    const cnt = n - t;
    G.rewindTo = t; btn.disabled = false;
    const rLbl = hasUndoSub() ? '♾️パス' : save.coins >= PRICE.rewind ? ('🪙' + PRICE.rewind) : '🐜応援むりょう！';
    if (jamTag) { jamTag.textContent = '✨ おすすめ：解ける盤面まで戻して続けられます'; jamTag.style.display = ''; }
    btn.textContent = '⏪ 解ける盤面までもどす（' + cnt + '手・' + rLbl + '）';
    $('#jamMsg').textContent = say + (hot ? ' ⏪で解ける盤面までもどして一気に決めよう！' : ' あとちょっと！⏪で解ける盤面まで戻れるよ');
  };
  const step = () => {
    if (tok !== G.rewindTok) return;
    if (i <= k || Date.now() - t0 > 2500) { finish(k); return; }
    if (solve(G.undo[i], 160, 30000).path) { finish(i); return; }
    i--;
    setTimeout(step, 0);
  };
  setTimeout(step, 30);
}
// タイトル画面と読み込み画面のアリさん
let mascotCache = null;
function ensureMascotCache() {
  const key = save.skin + '|' + dpr;
  if (mascotCache && mascotCache.key === key) return mascotCache;
  const u = 30, aw = Math.ceil(u * 2.8), ah = Math.ceil(u * 3.4), aox = u * 1.35, aoy = u * 2.1;
  const ants = [];
  for (let fr = 0; fr < 4; fr++) {
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.ceil(aw * dpr)); c.height = Math.max(1, Math.ceil(ah * dpr));
    const g = c.getContext('2d');
    g.setTransform(dpr, 0, 0, dpr, aox * dpr, aoy * dpr);
    drawAntShape(g, u, 10, 1, fr, save.skin);
    ants.push(c);
  }
  const cz = u * 1.3, ccw = Math.ceil(cz + 4);
  const candy = document.createElement('canvas');
  candy.width = candy.height = Math.max(1, Math.ceil(ccw * dpr));
  const cg = candy.getContext('2d');
  cg.setTransform(dpr, 0, 0, dpr, ccw * dpr / 2, ccw * dpr / 2);
  paintCandy(cg, -cz / 2, -cz / 2, cz, 2);
  mascotCache = { key, ants, aw, ah, aox, aoy, candy, ccw, u, cz };
  return mascotCache;
}
function drawMascot(cv, t) {
  const W = Math.round(170 * dpr), H = Math.round(130 * dpr);
  if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
  const mc = ensureMascotCache(), g = cv.getContext('2d'), u = mc.u, bob = -Math.abs(Math.sin(t * 4)) * 5;
  g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, 170, 130);
  g.fillStyle = 'rgba(120,60,90,.15)'; ell(g, 85, 120, 46, 6); g.fill();
  g.save(); g.translate(80, 120 - 0.8 * u + bob); g.rotate(Math.sin(t * 4) * 0.06);
  g.drawImage(mc.ants[Math.floor(t * 8) & 3], -mc.aox, -mc.aoy, mc.aw, mc.ah);
  g.translate(0.36 * u, -1.02 * u - mc.cz / 2); g.rotate(Math.sin(t * 3) * 0.08);
  g.drawImage(mc.candy, -mc.ccw / 2, -mc.ccw / 2, mc.ccw, mc.ccw);
  g.restore();
}

/* ================= ホーム画面・女王さま・ミッション・きせかえ ================= */
function queenStatus() {
  const max = save.qlv >= Q_MAX;
  if (max) return { max: true, toNext: 0, afterLv: Q_MAX, canLvUp: false, unlocks: [], canUnlock: false, nextUnlock: null, toUnlock: 0 };
  const toNext = Math.max(0, qNeed(save.qlv) - save.qexp);
  let lv = save.qlv, exp = save.qexp + save.food;
  while (lv < Q_MAX && exp >= qNeed(lv)) { exp -= qNeed(lv); lv++; }
  const unlocks = [];
  ROOMS.forEach(r => { if (r[0] > save.qlv && r[0] <= lv) unlocks.push(r[1] + r[2]); });
  Q_PERKS.forEach(p => { if (p[0] > save.qlv && p[0] <= lv) unlocks.push(p[1]); });
  if (typeof QUEEN_STAGES !== 'undefined') {
    QUEEN_STAGES.forEach(st => { if (st.lv > 1 && st.lv > save.qlv && st.lv <= lv) unlocks.push('🎨すがた「' + st.short + '」'); });
  }
  if (typeof QUEEN_STORY_LVS !== 'undefined') {
    QUEEN_STORY_LVS.forEach(slv => {
      if (slv > save.qlv && slv <= lv) {
        const ev = queenStoryEvent(slv);
        if (ev) unlocks.push(ev.kind === 'birth' ? (ev.kid.e + ev.kid.name + '誕生') : ('🤰第' + ev.kid.id + '子ご懐妊'));
      }
    });
  }
  let nextLv = Q_MAX + 1;
  const nextLabels = [];
  ROOMS.forEach(r => { if (r[0] > save.qlv && r[0] < nextLv) nextLv = r[0]; });
  Q_PERKS.forEach(p => { if (p[0] > save.qlv && p[0] < nextLv) nextLv = p[0]; });
  if (typeof QUEEN_STAGES !== 'undefined') {
    QUEEN_STAGES.forEach(st => { if (st.lv > 1 && st.lv > save.qlv && st.lv < nextLv) nextLv = st.lv; });
  }
  if (typeof QUEEN_STORY_LVS !== 'undefined') {
    QUEEN_STORY_LVS.forEach(slv => { if (slv > save.qlv && slv < nextLv) nextLv = slv; });
  }
  let nextUnlock = null, toUnlock = 0;
  if (nextLv <= Q_MAX) {
    ROOMS.forEach(r => { if (r[0] === nextLv) nextLabels.push(r[1] + r[2]); });
    Q_PERKS.forEach(p => { if (p[0] === nextLv) nextLabels.push(p[1]); });
    if (typeof QUEEN_STAGES !== 'undefined') {
      QUEEN_STAGES.forEach(st => { if (st.lv > 1 && st.lv === nextLv) nextLabels.push('🎨すがた「' + st.short + '」'); });
    }
    if (typeof queenStoryEvent === 'function') {
      const ev = queenStoryEvent(nextLv);
      if (ev) nextLabels.push(ev.kind === 'birth' ? (ev.kid.e + ev.kid.name + '誕生') : ('🤰第' + ev.kid.id + '子ご懐妊'));
    }
    let sum = -save.qexp;
    for (let l = save.qlv; l < nextLv; l++) sum += qNeed(l);
    nextUnlock = { lv: nextLv, label: nextLabels.join('・') };
    toUnlock = Math.max(0, sum - save.food);
  }
  return { max: false, toNext, afterLv: lv, canLvUp: lv > save.qlv, unlocks, canUnlock: unlocks.length > 0, nextUnlock, toUnlock };
}
function updateClearQueenBtn() {
  const btn = $('#bClearQueen'), qs = queenStatus();
  if (!btn) return;
  const hot = qs.canUnlock || qs.canLvUp || unseenQueenStories().length > 0;
  btn.classList.toggle('hot', hot);
  btn.classList.toggle('pulse', qs.canUnlock);
  if (qs.canUnlock) btn.textContent = '👑 新要素解放！';
  else if (qs.canLvUp) btn.textContent = '👑 LvUPできる！';
  else if (unseenQueenStories().length > 0) btn.textContent = '👑 特別イベント';
  else btn.textContent = '👑 女王のへや';
}
function pickNextGoal() {
  misCheck();
  const qs = queenStatus(), bg = bingoSummary(), ts = totalStars();
  if (bg.ready > 0) return { ico: '🎁', left: 'ビンゴ報酬がうけとれるよ！', right: 'タップで受取 ▶', pct: 100, go: 'bingo' };
  if (qs.canUnlock) return { ico: '👑', left: '女王さまの新要素が解放できる！', right: '🍬' + save.food, pct: 100, go: 'queen' };
  let bestMis = null, bestPct = -1;
  for (const m of save.mis.list) {
    if (m.done) continue;
    const d = MISSION_POOL[m.i];
    if (!d) continue;
    const p = Math.min(m.p, d.n), pct = p / Math.max(1, d.n);
    if (pct > bestPct) { bestPct = pct; bestMis = { d, p, rem: Math.max(1, d.n - p), pct }; }
  }
  const starNeed = (save.road + 1) * 10 - ts;
  if (starNeed > 0 && starNeed <= 3) {
    const curS = ts - save.road * 10;
    const sr = starRoadReward(save.road + 1);
    return { ico: '⭐', left: 'スターロードまで あと' + starNeed + '★！', right: '🪙' + sr.coins + (sr.tk ? '＋🎟️' : ''), pct: Math.round(curS / 10 * 100), go: 'mis' };
  }
  if (bestMis) {
    return { ico: '📋', left: bestMis.d.t + '（あと' + bestMis.rem + '）', right: '🪙' + bestMis.d.r, pct: Math.round(bestMis.pct * 100), go: 'mis' };
  }
  if (!qs.max && qs.canLvUp) return { ico: '👑', left: '女王さま Lv.' + qs.afterLv + ' にアップ可能！', right: '🍬' + save.food, pct: 100, go: 'queen' };
  if (!qs.max && qs.toNext > 0) {
    const need = qNeed(save.qlv);
    return { ico: '👑', left: '女王さまLvアップまで あと🍬' + qs.toNext, right: save.qexp + '/' + need, pct: Math.round(save.qexp / Math.max(1, need) * 100), go: 'queen' };
  }
  const got = gotCount();
  return { ico: '📒', left: 'アルバム完成まで あと' + Math.max(0, TOTAL - got) + '枚', right: got + '/' + TOTAL, pct: Math.round(got / Math.max(1, TOTAL) * 100), go: 'album' };
}
function renderNextGoal(sel, from) {
  const el = $(sel);
  if (!el) return;
  const isFirst = (gotCount() === 0 && !save.settings.dev) || !!G.firstSim;
  if (from === 'title' && isFirst) { el.classList.remove('on'); el.innerHTML = ''; return; }
  const g = pickNextGoal();
  if (!g) { el.classList.remove('on'); return; }
  el.classList.add('on');
  const kicker = from === 'title' ? '<em class="ngoal-kicker" style="font-style:normal">つぎの目標</em>' : '';
  el.innerHTML = '<div class="ngoal-top"><span>' + kicker + g.ico + ' ' + g.left + '</span><b>' + g.right + '</b></div><div class="ngoal-bar"><i style="width:' + clamp(g.pct, 4, 100) + '%"></i></div>';
  el.onclick = () => {
    Sound.tap();
    if (g.go === 'bingo') openBingo(from);
    else if (g.go === 'queen') openColony(from);
    else if (g.go === 'mis') openMissions(from);
    else if (g.go === 'album') openAlbum(from === 'title' ? true : from);
  };
}
function setNumBadge(sel, n, labelOverride) {
  const el = $(sel);
  if (!el) return;
  const show = n > 0 || !!labelOverride;
  el.classList.toggle('on', show);
  if (show) el.textContent = labelOverride || (n > 99 ? '99+' : String(n));
}
function renderHomePlayBtn() {
  const playBtn = $('#bPlay');
  if (!playBtn || !save) return;
  const isFirst = (gotCount() === 0 && !save.settings.dev) || !!G.firstSim;
  if (isFirst) { playBtn.textContent = '▶ さっそくあそぶ'; return; }
  const willLoadNext = G.clearShown || !G.level || (G.run && G.run.done);
  const resuming = !willLoadNext && !!(G.heartPaid || (G.level && G.level.custom));
  const targetId = willLoadNext ? save.level : (G.level && !G.level.custom ? G.levelId : save.level);
  const targetArt = getArt(targetId);
  const targetTheme = targetArt ? (save.cleared[targetId] ? '「' + targetArt.n + '」' : '「' + targetArt.theme + '」の絵') : '';
  const inf = hasHeartInf();
  const isFree = resuming || inf || (typeof isDevMode === 'function' && isDevMode()) || (!save.cleared[idAt(1)] && posOf(targetId) === 1);
  const hNow = syncHearts(false);
  const costChip = resuming
    ? '<span class="play-hcost free">つづき</span>'
    : (inf
      ? '<span class="play-hcost free">♾️使い放題</span>'
      : (isFree
        ? '<span class="play-hcost free">無料</span>'
        : (hNow >= 1 ? '<span class="play-hcost">❤️1</span>' : '<span class="play-hcost zero">💔回復</span>')));
  playBtn.innerHTML = '<span class="play-top-line">▶ ' + (resuming ? 'つづき' : 'あそぶ') + ' Lv.' + posOf(targetId) + costChip + '</span>' + (targetTheme ? '<small>' + targetTheme + '</small>' : '');
}
let _lastFullHeartNudgeAt = 0;
function showHeroBubble(text, ms) {
  const bbl = $('#afHeroBubble');
  if (!bbl || !text) return;
  bbl.textContent = text;
  bbl.classList.add('on');
  clearTimeout(heroBubbleTimer);
  heroBubbleTimer = setTimeout(() => bbl.classList.remove('on'), ms || 2600);
}
function renderTitle() {
  const isFirst = (gotCount() === 0 && !save.settings.dev) || !!G.firstSim;
  const ovT = $('#ov-title');
  if (ovT) ovT.classList.toggle('first-run', isFirst);
  if (typeof window.AF_refreshContestUI === 'function') window.AF_refreshContestUI();
  const el = $('#titleInfo');
  if (!el) return;
  if (!isFirst && typeof claimRoyalPassDaily === 'function') claimRoyalPassDaily(true);
  renderHomePlayBtn();
  renderNextGoal('#homeNextGoal', 'title');
  const dc = $('#homeDailyChip');
  if (dc) {
    if (!isFirst && save.daily && save.daily.streak > 0) {
      const nxt = save.daily.streak % 7;
      const totD = Math.max(save.daily.total | 0, save.daily.streak | 0);
      const nm = nextDailyMilestone(totD);
      dc.textContent = '🔥 ' + save.daily.streak + '日連続(通算' + totD + '日)｜あした ' + (nxt === 6 ? '🎟️＋🪙' + LOGIN_REWARD[nxt] : '🪙' + LOGIN_REWARD[nxt]) + '｜' + nm.day + '日(' + nm.reward + ')';
      dc.classList.add('on');
    } else {
      dc.classList.remove('on');
    }
  }
  misCheck();
  const qs = queenStatus(), ts = totalStars(), got = gotCount(), lv = save.qlv, maxQ = lv >= Q_MAX, bg = bingoSummary();
  const talkCur = seenTalkSet.size, talkTot = BINGO_IDX.totalTalk;
  const talkPct = talkTot ? clamp(100 * talkCur / talkTot, 0, 100) : 0;
  const talkPctStr = (Math.floor(talkPct * 10) / 10).toFixed(1);
  const need = qNeed(lv), qPct = maxQ ? 100 : clamp(100 * save.qexp / need, 0, 100);
  const plv = save.plv || 1, maxP = plv >= P_MAX, pNeedV = pNeed(plv), pPct = maxP ? 100 : clamp(100 * (save.pexp || 0) / pNeedV, 0, 100);
  const curPerks = perks(lv, plv);
  el.innerHTML =
    '<button type="button" class="tinfo-btn" data-hub="shop">🪙 ' + save.coins.toLocaleString() + ' ＋</button>' +
    '<button type="button" class="tinfo-btn" data-hub="mis">⭐ ' + ts + '</button>' +
    '<button type="button" class="tinfo-btn" data-hub="queen">🎖️ 隊ランク' + plv + '</button>' +
    '<button type="button" class="tinfo-btn" data-hub="queen">👑 Lv.' + lv + '</button>';
  updateHeartUI();
  const hMax = typeof heartMax === 'function' ? heartMax() : HEART_MAX;
  if (!isFirst && !hasHeartInf() && save.hearts >= hMax && Date.now() - _lastFullHeartNudgeAt > 45000) {
    _lastFullHeartNudgeAt = Date.now();
    const fullLines = [
      '❤️ ハートまんたん！いま遊ばなきゃもったいないよ♪',
      '❤️ まんたん充電OK！女王さまにおみやげ運ぼう👑',
      '❤️ ハートいっぱい！ひと勝負いっくぞー！✨'
    ];
    showHeroBubble(fullLines[Math.floor(Math.random() * fullLines.length)], 3200);
  }
  const misLeft = save.mis.list.filter(m => !m.done).length;
  const queenStoryN = unseenQueenStories().length;
  const queenBadgeN = (qs.canLvUp || qs.canUnlock ? 1 : 0) + queenStoryN;
  $('#misDot').classList.toggle('on', misLeft > 0);
  $('#queenDot').classList.toggle('on', queenBadgeN > 0);
  const bDot = $('#bingoDot');
  if (bDot) bDot.classList.toggle('on', bg.ready > 0);

  // ホーム左右アイコン＆下部5タブの件数バッジ更新
  setNumBadge('#qMisBadge', misLeft);
  setNumBadge('#qBingoBadge', bg.ready);
  setNumBadge('#qQueenBadge', queenBadgeN, (qs.canLvUp || qs.canUnlock) && !queenStoryN ? 'UP' : '');
  setNumBadge('#ctaSkinBadge', save.tickets || 0);
  const colonyTotal = bg.ready + queenBadgeN + (save.tickets || 0);
  setNumBadge('#tabBadgeColony', colonyTotal, !colonyTotal && misLeft > 0 ? String(misLeft) : '');
  const updReady = typeof appUpd !== 'undefined' && (appUpd.hasUpdate || appUpd.justUpdated);
  setNumBadge('#tabBadgeMore', updReady ? 1 : 0, updReady ? '!' : '');
  const hudDot = $('#hudSetDot');
  if (hudDot) hudDot.classList.toggle('on', !!updReady);

  // Tab2（育成）パーティカード・Tab4（ずかん）・Tab5（その他）ショーケース更新
  const partyCard = $('#bTabQueenOpen');
  if (partyCard) {
    const qNote = qs.canLvUp ? '✨ いま Lv.' + qs.afterLv + ' にできるよ！' : (maxQ ? 'さいだいLv達成！' : 'あと ' + qs.toNext + ' 🍬（手持ち ' + save.food + '）');
    const pNote = maxP ? 'さいだいLv達成！' : 'あと ' + Math.max(1, pNeedV - (save.pexp || 0)) + ' EXP';
    partyCard.innerHTML =
      '<div class="thc-head"><b>👑 女王さまのへや・パーティ状況</b><span class="thc-go">おへやへ ▶</span></div>' +
      '<div class="thc-bars">' +
        '<div class="thc-bar"><div class="thc-bar-t"><span>🎖️ ありんこ隊</span><span>Lv.' + plv + '</span></div><div class="thc-track"><div class="thc-fill party" style="width:' + Math.round(pPct) + '%"></div></div><small>' + pNote + '</small></div>' +
        '<div class="thc-bar"><div class="thc-bar-t"><span>👑 女王さま</span><span>Lv.' + lv + '</span></div><div class="thc-track"><div class="thc-fill" style="width:' + Math.round(qPct) + '%"></div></div><small>' + qNote + '</small></div>' +
      '</div>';
  }
  const albSub = $('#tabAlbumSub');
  if (albSub) albSub.textContent = 'あつめた絵 ' + got + ' / ' + TOTAL + ' まい（' + Math.round(100 * got / TOTAL) + '%）';
  const shopSub = $('#tabShopSub');
  if (shopSub) shopSub.textContent = 'いま ' + save.coins.toLocaleString() + ' 🪙・コイン交換＆お得パック';

  const hub = $('#homeHub');
  if (!hub) return;
  const isOpen = hub.classList.contains('open');
  const misDone = save.mis.list.filter(m => m.done).length;
  const sk = SKINS.find(s => s.k === save.skin) || SKINS[0];
  const baseStar = save.road * 10, nxtStar = baseStar + 10;
  const roomsOn = ROOMS.filter(r => lv >= r[0]).length, perksOn = Q_PERKS.filter(p => lv >= p[0]).length;
  let s3 = 0;
  for (let i = 1; i <= TOTAL; i++) if (save.cleared[i] && save.best[i] && save.best[i].s >= 3) s3++;
  const curArt = getArt(save.level);
  const curName = curArt ? curArt.n : '';

  let qSub = maxQ ? 'さいだいレベル達成！' : 'つぎのLvまで あと ' + qs.toNext + ' こ（' + save.qexp + '/' + need + '）';
  if (!maxQ && qs.canUnlock) qSub = '✨ いま食べ物をあげると「' + qs.unlocks.join('・') + '」が解放！';
  else if (!maxQ && qs.canLvUp) qSub = '✨ いま食べ物をあげると Lv.' + qs.afterLv + ' にアップ！';
  else if (!maxQ && qs.nextUnlock) qSub += ' ｜ 次の解放 Lv.' + qs.nextUnlock.lv + ' まであと' + qs.toUnlock;

  const foodBadge = (qs.canLvUp || qs.canUnlock)
    ? '<span class="hq-food ready">🍬 ' + save.food + ' ✨育成可</span>'
    : '<span class="hq-food">🍬 食べ物 ' + save.food + '</span>';

  const misRows = save.mis.list.map(m => {
    const d = MISSION_POOL[m.i], p = Math.min(m.p, d.n);
    return '<div class="hub-mis' + (m.done ? ' done' : '') + '"><span>' + (m.done ? '✅ ' : '▫️ ') + d.t + '</span><span>' + p + '/' + d.n + ' (🪙' + d.r + ')</span></div>';
  }).join('');

  const sumTxt = '📊 進行状況：隊ランク' + plv + '・女王Lv.' + lv + '・図鑑 ' + got + '/' + TOTAL;
  hub.dataset.summary = sumTxt;
  hub.innerHTML =
    '<button type="button" class="hub-toggle" data-hub="toggle"><span>' + (isOpen ? '📊 くわしい進行状況をとじる' : sumTxt) + '</span><i class="hub-arr">▼</i></button>' +
    '<div class="hub-detail">' +
      '<button type="button" class="hub-qbtn" data-hub="queen">' +
        '<div class="hub-q"><b>👑 女王さま Lv.' + lv + '（' + qTitle(lv) + '）</b>' + foodBadge + '</div>' +
        '<div class="abar"><i style="width:' + qPct + '%"></i></div>' +
        '<div class="hub-sub">' + qSub + '</div>' +
      '</button>' +
      '<button type="button" class="hub-qbtn" data-hub="bingo" style="margin:6px 0 8px">' +
        '<div class="hub-q"><b>💬 表示セリフ達成度</b><span class="hq-food' + (bg.ready > 0 ? ' ready' : '') + '">' + talkCur + ' / ' + talkTot + '（' + talkPctStr + '%）</span></div>' +
        '<div class="abar"><i style="width:' + talkPct + '%"></i></div>' +
        '<div class="hub-sub">🎯 ビンゴ：' + bg.lines + ' / ' + bg.totalLines + ' ライン（コンプ ' + bg.comp + '/' + bg.totalCards + ' 枚）' + (bg.ready > 0 ? ' ✨ 報酬うけとり可！' : '') + '</div>' +
      '</button>' +
      '<div class="hub-grid" style="margin-bottom:7px">' +
        '<button type="button" class="hub-chip" data-hub="mis"><span>📋 ミッション</span><b>' + misDone + ' / 3</b></button>' +
        '<button type="button" class="hub-chip" data-hub="bingo"><span>🎯 セリフビンゴ</span><b>' + bg.lines + ' / ' + bg.totalLines + '</b></button>' +
        '<button type="button" class="hub-chip" data-hub="album"><span>📒 アルバム</span><b>' + got + ' / ' + TOTAL + '</b></button>' +
        '<button type="button" class="hub-chip" data-hub="skin"><span>' + sk.e + ' ' + sk.n + '</span><b>' + save.skins.length + '/' + SKINS.length + '</b></button>' +
      '</div>' +
      '<div class="hub-sec">' +
        '<div class="hub-sec-h"><span>⚔️ ありんこ隊＆女王さまの育成</span><button type="button" class="hub-go" data-hub="queen">へやへ ▶</button></div>' +
        '<div class="hub-line">🎖️ありんこ隊 <b>ランク' + plv + '</b>（' + pTitle(plv) + (maxP ? '' : '・あと' + Math.max(0, pNeedV - save.pexp) + 'EXP') + '）' + (!hasHoldPreview() ? ' ｜ <b>ランク' + P_HOLD_LV + 'で✋長押し解放</b>' : '') + '</div>' +
        '<div class="hub-line">🪙コイン：<b>' + (Math.round(curPerks.coin * 1000) / 10).toFixed(1) + '%</b> ／ 🐜速度：<b>' + (Math.round(curPerks.speed * 1000) / 10).toFixed(1) + '%</b> ／ 🍬食べ物：<b>' + (Math.round(curPerks.food * 1000) / 10).toFixed(1) + '%</b></div>' +
        (qs.nextUnlock ? '<div class="hub-line">🏆 女王さま次の解放：Lv.' + qs.nextUnlock.lv + '「' + qs.nextUnlock.label + '」（あと🍬' + qs.toUnlock + '）</div>' : '') +
      '</div>' +
      '<div class="hub-sec">' +
        '<div class="hub-sec-h"><span>🎯 セリフビンゴ</span><button type="button" class="hub-go" data-hub="bingo">カードへ ▶</button></div>' +
        '<div class="hub-line">みたセリフ：<b>' + talkCur + ' / ' + talkTot + ' 種類（' + talkPctStr + '%）</b> ／ 達成ライン：<b>' + bg.lines + ' / ' + bg.totalLines + '</b>（コンプ ' + bg.comp + '/' + bg.totalCards + ' 枚）</div>' +
      '</div>' +
      '<div class="hub-sec">' +
        '<div class="hub-sec-h"><span>📋 きょうのミッション</span><button type="button" class="hub-go" data-hub="mis">くわしく ▶</button></div>' +
        misRows +
        '<div class="hub-line" style="margin-top:3px">全達成ボーナス：🪙100＋🎟️1' + (save.mis.bonus ? '（✅ うけとりずみ）' : '') + ' ｜ ⭐ロード ' + ts + '/' + nxtStar + '★</div>' +
      '</div>' +
      '<div class="hub-sec">' +
        '<div class="hub-sec-h"><span>📒 ステージ・アルバム</span><button type="button" class="hub-go" data-hub="album">アルバム ▶</button></div>' +
        '<div class="hub-line">挑戦中：<b>Lv.' + posOf(save.level) + (curName ? '「' + curName + '」' : '') + '</b></div>' +
        '<div class="hub-line">クリア：<b>' + got + ' / ' + TOTAL + '</b> ｜ 獲得★：<b>' + ts + ' / ' + (TOTAL * 3) + '</b>（★★★ × ' + s3 + '）</div>' +
      '</div>' +
      '<div class="hub-sec">' +
        '<div class="hub-sec-h"><span>🎀 きせかえ・もちもの</span><button type="button" class="hub-go" data-hub="skin">きせかえ ▶</button></div>' +
        '<div class="hub-line">そうび中：<b>' + sk.e + ' ' + sk.n + '</b>（' + sk.d + '）</div>' +
        '<div class="hub-line">所持：きせかえ <b>' + save.skins.length + '/' + SKINS.length + '</b> ｜ 🪙 <b>' + save.coins + '</b> ｜ 🎟️ <b>' + save.tickets + '</b> ｜ 🍬 <b>' + save.food + '</b></div>' +
      '</div>' +
    '</div>';
}
// metaFrom：とじたときに戻る画面（'title' / 'clear' / それ以外はゲーム画面）
function closeMeta() {
  const f = G.metaFrom;
  if (f === 'title') showOv('title'); else if (f === 'clear') showOv('clear'); else hideOv();
}
function unseenQueenStories() {
  if (typeof QUEEN_STORY_LVS === 'undefined' || !save) return [];
  const seen = Array.isArray(save.seenStories) ? save.seenStories : [];
  return QUEEN_STORY_LVS.filter(lv => save.qlv >= lv && seen.indexOf(lv) < 0);
}
function queenGreeting() {
  const vst = typeof queenVisualState === 'function' ? queenVisualState(save.qlv) : null;
  if (Array.isArray(save.roomArts) && save.roomArts.length > 0 && Math.random() < 0.35) {
    const rid = pick(save.roomArts);
    const art = getArt(rid);
    if (art) {
      const aLines = [
        'お部屋に飾ってくれた「' + art.n + '」、とっても素敵ですわ♪ 毎日眺めていますのよ',
        '「' + art.n + '」のピクセルアート、お部屋がぱっと明るくなりますわね✨',
        'ありんこ隊のみんなも「' + art.n + '」の絵を見てうっとりしていますの♪'
      ];
      return '👑「' + pick(aLines) + '」';
    }
  }
  if (vst && vst.pregnant && vst.expectingKid && Math.random() < 0.65) {
    const pLines = [
      'お腹の中で元気な気配がしますわ💗 Lv.' + vst.expectingKid.birthLv + ' が待ち遠しいですの♪',
      '指揮官どののおかげで、お腹の赤ちゃんもすくすく育っていますわ✨',
      '第' + vst.expectingKid.id + '子に会える日まで、みんなで力を合わせましょうね💗',
      'おいしい食べ物のおかげで、お腹がぽかぽかですわ♪'
    ];
    return '👑「' + pick(pLines) + '」';
  }
  if (vst && vst.bornCount > 0 && Math.random() < 0.45) {
    const k = pick(vst.bornKids);
    return k.e + ' ' + k.name + '「' + pick(k.lines) + '」';
  }
  return '👑「' + talkLine('queen') + '」';
}
function renderRoomArts() {
  const grid = $('#qRoomArts'), bonusEl = $('#qRoomArtBonus');
  if (!grid) return;
  const list = Array.isArray(save.roomArts) ? save.roomArts.filter(x => save.cleared[x]).slice(0, 3) : [];
  if (bonusEl) bonusEl.textContent = '食べ物 +' + (list.length * 2) + '%（' + list.length + '/3）';
  grid.innerHTML = '';
  for (let i = 0; i < 3; i++) {
    const aid = list[i];
    const btn = document.createElement('button');
    btn.type = 'button';
    if (aid) {
      const art = getArt(aid);
      btn.className = 'qart-slot';
      const cv = document.createElement('canvas');
      cv.width = 48; cv.height = 48;
      if (art) drawThumb(cv, art, 48, false);
      const sp = document.createElement('span');
      sp.textContent = art ? art.n : ('Lv.' + posOf(aid));
      btn.appendChild(cv); btn.appendChild(sp);
      btn.onclick = () => { Sound.tap(); openView(aid); };
    } else {
      btn.className = 'qart-slot empty';
      btn.innerHTML = '<div style="font-size:18px;line-height:1">＋</div><div>アルバムから飾る</div>';
      btn.onclick = () => { Sound.tap(); openAlbum(true); };
    }
    grid.appendChild(btn);
  }
}
function queenImgUrl(st) {
  const path = st && st.img ? st.img : 'assets/queen-room.jpg';
  const ver = (typeof window !== 'undefined' && window.AF_APP_VER) ? window.AF_APP_VER : '20261129a';
  return path + '?v=' + encodeURIComponent(ver);
}
function openColony(from) {
  G.metaFrom = from;
  G.queenViewStage = null;
  closeQueenZoom();
  renderColony();
  $('#qSay').textContent = queenGreeting();
  showOv('colony');
}
function renderColony() {
  renderRoomArts();
  const lv = save.qlv, max = lv >= Q_MAX, need = qNeed(lv), chunk = Math.min(save.food, 100), qs = queenStatus();
  const vst = typeof queenVisualState === 'function' ? queenVisualState(lv) : null;
  const stages = typeof QUEEN_STAGES !== 'undefined' ? QUEEN_STAGES : [];
  const curIdx = vst && typeof vst.stageIdx === 'number' ? vst.stageIdx : 0;
  if (G.queenViewStage != null && (G.queenViewStage < 0 || G.queenViewStage > curIdx || !stages[G.queenViewStage])) {
    G.queenViewStage = null;
  }
  const viewIdx = G.queenViewStage != null ? G.queenViewStage : curIdx;
  const viewSt = stages[viewIdx] || (vst && vst.stage) || null;
  const isMemory = viewIdx !== curIdx;

  const qImg = $('#queenStageImg');
  if (qImg && viewSt) {
    const url = queenImgUrl(viewSt);
    if (qImg.dataset.qsrc !== url) {
      qImg.dataset.qsrc = url;
      qImg.src = url;
    }
    qImg.alt = viewSt.name;
  }
  $('#qLv').textContent = 'Lv.' + lv;
  const qsl = $('#queenStageLv');
  if (qsl) {
    qsl.textContent = isMemory && viewSt
      ? ('📷 Lv.' + viewSt.lv + '〜 · ' + viewSt.name)
      : ('👑 Lv.' + lv + (vst ? ' · ' + vst.tierName : ''));
  }
  const qsb = $('#queenStateBadge');
  if (qsb && vst) {
    if (isMemory) {
      qsb.className = 'queen-state-badge mem';
      qsb.textContent = '✨ 思い出表示中';
    } else if (vst.pregnant && vst.expectingKid) {
      qsb.className = 'queen-state-badge preg';
      qsb.textContent = '🤰 第' + vst.expectingKid.id + '子ご懐妊中（Lv.' + vst.expectingKid.birthLv + 'で誕生）';
    } else if (vst.bornCount > 0) {
      qsb.className = 'queen-state-badge';
      qsb.textContent = '👶 特別アリ ' + vst.bornCount + '/' + QUEEN_KIDS.length + '人';
    } else if (vst.nextStage) {
      qsb.className = 'queen-state-badge';
      qsb.textContent = '✨ Lv.' + vst.nextStage.lv + 'で「' + vst.nextStage.short + '」へ！';
    } else {
      qsb.className = 'queen-state-badge';
      qsb.textContent = '💗 Lv.50で初イベント！';
    }
  }
  const memBar = $('#queenMemBar'), memTxt = $('#queenMemTxt');
  if (memBar) {
    memBar.style.display = isMemory && viewSt ? 'flex' : 'none';
    if (isMemory && viewSt && memTxt) {
      memTxt.textContent = '📷 思い出表示中：' + viewSt.name + '（Lv.' + viewSt.lv + '〜）';
    }
  }
  const galCnt = $('#queenGalCount'), gal = $('#queenGallery');
  if (galCnt && stages.length) {
    galCnt.textContent = (curIdx + 1) + '/' + stages.length + ' 解放';
  }
  if (gal && stages.length) {
    gal.innerHTML = stages.map(st => {
      const open = lv >= st.lv;
      const isCur = st.idx === curIdx;
      const isSel = st.idx === viewIdx;
      if (open) {
        return '<button type="button" class="qgal-item' + (isSel ? ' on' : '') + (isCur ? ' now' : '') + '" data-qstage="' + st.idx + '" title="' + st.name + '（Lv.' + st.lv + '〜）">' +
          '<img src="' + queenImgUrl(st) + '" alt="' + st.name + '" loading="lazy">' +
          (isCur ? '<em class="qgal-now">いま</em>' : '') +
          '<span class="qgal-lv">Lv.' + st.lv + '</span>' +
        '</button>';
      }
      return '<button type="button" class="qgal-item lock" data-qstage="' + st.idx + '" title="Lv.' + st.lv + 'で解放">' +
        '<i>🔒</i><b>Lv.' + st.lv + '</b>' +
      '</button>';
    }).join('');
  }
  const unseen = unseenQueenStories();
  const alertBtn = $('#bQueenStoryAlert');
  if (alertBtn) {
    if (unseen.length) {
      const ev = queenStoryEvent(unseen[0]);
      alertBtn.style.display = 'block';
      alertBtn.dataset.lv = String(unseen[0]);
      alertBtn.textContent = '🎀 未視聴の特別イベント「' + (ev ? ev.title : 'Lv.' + unseen[0]) + '」を見る ▶' + (unseen.length > 1 ? '（ほか' + (unseen.length - 1) + '話）' : '');
    } else {
      alertBtn.style.display = 'none';
    }
  }
  $('#qTitle').textContent = qTitle(lv);
  $('#qBar').style.width = (max ? 100 : clamp(100 * save.qexp / need, 0, 100)) + '%';
  $('#qExp').textContent = max ? 'さいだいレベル！' : 'つぎのレベルまで あと ' + qs.toNext + ' こ（' + save.qexp + ' / ' + need + '）';
  let foodMsg = '🍬 しょくりょうこの食べ物：' + save.food + ' こ';
  if (qs.canUnlock) foodMsg += ' ✨ いまあげると「' + qs.unlocks.join('・') + '」が解放されるよ！';
  else if (qs.canLvUp) foodMsg += ' ✨ いまあげると Lv.' + qs.afterLv + ' にあがるよ！';
  else if (qs.nextUnlock) foodMsg += ' ｜ 次の解放（Lv.' + qs.nextUnlock.lv + ' ' + qs.nextUnlock.label + '）まで あと ' + qs.toUnlock + ' こ';
  $('#qFood').textContent = foodMsg;
  $('#bFeed').disabled = !save.food || max;
  $('#bFeed').textContent = save.food && !max ? '🍬 ごはん（+' + chunk + '）' : '🍬 ごはんをあげる';
  $('#bFeedAll').disabled = !save.food || max;
  $('#bFeedAll').style.display = save.food > 100 && !max ? '' : 'none';
  if (typeof QUEEN_KIDS !== 'undefined') {
    const kh = $('#qKidsHead'), kg = $('#qKids');
    const bornN = vst ? vst.bornCount : 0;
    if (kh) kh.textContent = '👶 王国の特別な子供アリ（' + bornN + '/' + QUEEN_KIDS.length + '人・ステージに登場！）';
    if (kg) {
      kg.innerHTML = QUEEN_KIDS.map(k => {
        const born = lv >= k.birthLv, preg = !born && lv >= k.pregLv;
        return '<button type="button" class="qkid' + (born ? '' : ' lock') + '" data-kid="' + k.id + '">' +
          '<div class="qkid-h"><span>' + (born ? k.e + ' ' + k.name : preg ? '🤰 お腹の中…' : '🔒 ???') + '</span><small>Lv.' + k.birthLv + '</small></div>' +
          '<p>' + (born ? k.role + '｜' + k.trait : preg ? 'Lv.' + k.birthLv + 'でご誕生予定💗' : 'Lv.' + k.pregLv + 'ご懐妊→Lv.' + k.birthLv + '誕生') + '</p>' +
        '</button>';
      }).join('');
    }
    const sg = $('#qStories'), seenSet = new Set(save.seenStories || []);
    if (sg) {
      sg.innerHTML = QUEEN_STORY_LVS.map(slv => {
        const ev = queenStoryEvent(slv), open = lv >= slv, isNew = open && !seenSet.has(slv);
        const ico = ev.kind === 'preg' ? '🤰' : ev.kid.e;
        return '<button type="button" class="qst' + (open ? (isNew ? ' new' : '') : ' lock') + '" data-qstory="' + slv + '"' + (open ? '' : ' disabled') + '>' +
          '<b>Lv.' + slv + '</b><span>' + (open ? ico + ' ' + ev.title : (ev.kind === 'preg' ? '🔒 第' + ev.kid.id + '子 ご懐妊イベント' : '🔒 第' + ev.kid.id + '子 ご誕生イベント')) + '</span>' +
          (open ? (isNew ? '<em>NEW</em>' : '<em class="done">みる</em>') : '') +
        '</button>';
      }).join('');
    }
  }
  $('#qRooms').innerHTML = ROOMS.map(r => '<div class="room' + (lv >= r[0] ? '' : ' lock') + '"><i>' + (lv >= r[0] ? r[1] : '🔒') + '</i>' + (lv >= r[0] ? r[2] : 'Lv.' + r[0]) + '</div>').join('');
  const plvNow = save.plv || 1;
  $('#qPerks').innerHTML =
    '<div class="pk on"><b>🎖️ ありんこ隊</b>パズルを遊ぶほど成長！最初から<b>✋長押しプレビュー</b>が使え、序盤は毎ランクで足が速くなり、<b>ランク' + P_HOLD_PLUS_LV + 'で✋長押し強化</b>を解放！（いま ランク' + plvNow + '）</div>' +
    P_PERKS.map(p => '<div class="pk' + (plvNow >= p[0] ? ' on' : '') + '"><b>隊ランク' + p[0] + '</b>' + (plvNow >= p[0] ? '✅ ' : '') + p[1] + '</div>').join('') +
    '<div class="pk on"><b>👑 女王さま</b>ごはんをあげて成長！毎Lv 🪙コイン+0.6%・🍬食べ物+0.2%・🐜速度+0.1%（交互でFEVER/コンボUP、5Lv毎に💰+1🪙）</div>' +
    Q_PERKS.map(p => '<div class="pk' + (lv >= p[0] ? ' on' : '') + '"><b>女王Lv.' + p[0] + '</b>' + (lv >= p[0] ? '✅ ' : '') + p[1] + '</div>').join('');
  renderQueenStatBoard(lv, plvNow);
}
function fmtDec1(v) {
  const r = Math.round(v * 10) / 10;
  return Number.isInteger(r) ? String(r) : r.toFixed(1);
}
function queenStatRows(qLv, pLv) {
  const p = perks(qLv, typeof pLv === 'number' ? pLv : ((save && save.plv) || 1));
  return [
    { key: 'speed', ico: '🐜', name: 'アリの速さ', short: 'アリ速度', core: true, val: Math.round(p.speed * 1000) / 10, fmt: v => fmtDec1(v) + '%', diffFmt: d => '+' + fmtDec1(d) + '%', dqUnit: '%' },
    { key: 'coin', ico: '🪙', name: 'コイン倍率', short: 'コイン', core: true, val: Math.round(p.coin * 1000) / 10, fmt: v => fmtDec1(v) + '%', diffFmt: d => '+' + fmtDec1(d) + '%', dqUnit: '%' },
    { key: 'food', ico: '🍬', name: '食べ物倍率', short: '食べ物', core: true, val: Math.round(p.food * 1000) / 10, fmt: v => fmtDec1(v) + '%', diffFmt: d => '+' + fmtDec1(d) + '%', dqUnit: '%' },
    { key: 'freeUndo', ico: '↶', name: '無料もどす', short: '無料もどす', core: true, val: p.freeUndo, fmt: v => v + '回/面', diffFmt: d => '+' + d + '回', dqUnit: '回' },
    { key: 'fever', ico: '🔥', name: 'FEVER効率', short: 'FEVER効率', core: true, val: Math.round(p.fever * 1000) / 10, fmt: v => fmtDec1(v) + '%', diffFmt: d => '+' + fmtDec1(d) + '%', dqUnit: '%' },
    { key: 'feverT', ico: '⏱️', name: 'FEVER時間', short: 'FEVER時間', core: true, val: Math.round(p.feverT * 10) / 10, fmt: v => v.toFixed(1) + '秒', diffFmt: d => '+' + d.toFixed(1) + '秒', dqUnit: '秒' },
    { key: 'hintCut', ico: '💡', name: 'ヒント割引', short: 'ヒント割引', core: true, val: Math.round(p.hintCut * 100), fmt: v => v + '%OFF', diffFmt: d => '+' + d + '%', dqUnit: '%' },
    { key: 'gold', ico: '✨', name: '金キャンディ', short: '金キャンディ', core: true, val: p.gold, fmt: v => '×' + v, diffFmt: d => '+' + d, dqUnit: '個' },
    { key: 'combo', ico: '⚡', name: 'コンボ加速', short: 'コンボ加速', core: false, val: Math.round(p.combo * 1000) / 10, fmt: v => '+' + fmtDec1(v) + '%', diffFmt: d => '+' + fmtDec1(d) + '%', dqUnit: '%' },
    { key: 'par', ico: '⭐', name: '★タイム余裕', short: '★タイム余裕', core: false, val: Math.round((p.par - 1) * 100), fmt: v => '+' + v + '%', diffFmt: d => '+' + d + '%', dqUnit: '%' },
    { key: 'freeHint', ico: '🎁', name: '無料ヒント', short: '無料ヒント', core: false, val: p.freeHint, fmt: v => v + '回/面', diffFmt: d => '+' + d + '回', dqUnit: '回' },
    { key: 'bonus', ico: '💰', name: 'クリア固定報酬', short: '固定報酬', core: false, val: p.bonus, fmt: v => '+' + v + '🪙', diffFmt: d => '+' + d + '🪙', dqUnit: 'コイン' }
  ];
}
function _diffStatRows(bRows, aRows) {
  const changes = [], changeMap = new Map();
  for (let i = 0; i < aRows.length; i++) {
    const b = bRows[i], a = aRows[i];
    const d = Math.round((a.val - b.val) * 10) / 10;
    if (d > 0) {
      const item = {
        key: a.key, ico: a.ico, name: a.name, short: a.short,
        beforeVal: b.val, afterVal: a.val, delta: d,
        beforeStr: b.fmt(b.val), afterStr: a.fmt(a.val),
        deltaStr: a.diffFmt(d),
        dqDelta: (Number.isInteger(d) ? String(d) : d.toFixed(1)) + a.dqUnit
      };
      changes.push(item);
      changeMap.set(a.key, item);
    }
  }
  return { changes, changeMap };
}
function diffPartyStats(args) {
  const pBefore = args.pBefore || (save && save.plv) || 1;
  const pAfter = args.pAfter || pBefore;
  const qBefore = args.qBefore || (save && save.qlv) || 1;
  const qAfter = args.qAfter || qBefore;
  const pUp = pAfter > pBefore, qUp = qAfter > qBefore, bothUp = pUp && qUp;

  const bTotal = queenStatRows(qBefore, pBefore);
  const aTotal = queenStatRows(qAfter, pAfter);
  const tot = _diffStatRows(bTotal, aTotal);
  const sheet = aTotal.filter(r => r.core || r.val > 0 || tot.changeMap.has(r.key)).map(r => ({
    ...r, valStr: r.fmt(r.val), change: tot.changeMap.get(r.key) || null
  }));

  const pTitleBefore = pTitle(pBefore), pTitleAfter = pTitle(pAfter);
  const pPerks = pUp ? P_PERKS.filter(p => p[0] > pBefore && p[0] <= pAfter).map(p => p[1]) : [];
  const qTitleBefore = qTitle(qBefore), qTitleAfter = qTitle(qAfter);
  const bStage = typeof queenVisualState === 'function' ? queenVisualState(qBefore) : null;
  const aStage = typeof queenVisualState === 'function' ? queenVisualState(qAfter) : null;
  const evolved = qUp && bStage && aStage && aStage.stageIdx > bStage.stageIdx ? aStage.stage : null;
  const rooms = qUp ? ROOMS.filter(r => r[0] > qBefore && r[0] <= qAfter).map(r => r[1] + ' ' + r[2]) : [];
  const qPerks = qUp ? Q_PERKS.filter(p => p[0] > qBefore && p[0] <= qAfter).map(p => p[1]) : [];
  const stories = qUp && typeof QUEEN_STORY_LVS !== 'undefined'
    ? QUEEN_STORY_LVS.filter(slv => slv > qBefore && slv <= qAfter).map(slv => queenStoryEvent(slv)).filter(Boolean)
    : [];

  const logLines = [];
  if (pUp) {
    if (bothUp) logLines.push({ kind: 'sec party', html: '🎖️ ありんこ隊　Lv.' + pBefore + ' → Lv.' + pAfter + '！', pill: '+' + (pAfter - pBefore) + 'Lv' });
    const pOnly = _diffStatRows(queenStatRows(qBefore, pBefore), queenStatRows(qBefore, pAfter));
    pOnly.changes.forEach(c => {
      logLines.push({ kind: 'stat', html: '▶ ' + c.ico + ' ' + c.name + 'が <b>' + c.dqDelta + '</b> あがった！', pill: c.beforeStr + '→' + c.afterStr });
    });
    if (pTitleAfter !== pTitleBefore) {
      logLines.push({ kind: 'special', html: '▶ 🎖️ 隊称号が<b>「' + pTitleAfter + '」</b>になった！', pill: 'NEW称号' });
    }
    pPerks.forEach(pk => {
      const isHold = pk.indexOf('長押し') >= 0;
      logLines.push({ kind: isHold ? 'evolve' : 'special', html: '▶ ✨ <b>' + pk + '</b>', pill: isHold ? '新機能解放' : '隊スキル' });
    });
  }
  if (qUp) {
    if (bothUp) logLines.push({ kind: 'sec', html: '👑 女王さま　Lv.' + qBefore + ' → Lv.' + qAfter + '！', pill: '+' + (qAfter - qBefore) + 'Lv' });
    const qOnly = _diffStatRows(queenStatRows(qBefore, pAfter), queenStatRows(qAfter, pAfter));
    qOnly.changes.forEach(c => {
      logLines.push({ kind: 'stat', html: '▶ ' + c.ico + ' ' + c.name + 'が <b>' + c.dqDelta + '</b> あがった！', pill: c.beforeStr + '→' + c.afterStr });
    });
    if (qTitleAfter !== qTitleBefore) {
      logLines.push({ kind: 'special', html: '▶ 👑 称号が<b>「' + qTitleAfter + '」</b>になった！', pill: 'NEW称号' });
    }
    if (evolved) {
      logLines.push({ kind: 'evolve', html: '▶ 🎨 すがたが<b>「' + evolved.name + '」</b>に進化した！', pill: 'すがた進化' });
    }
    rooms.forEach(rm => {
      logLines.push({ kind: 'special', html: '▶ 🏠 新おへや<b>「' + rm + '」</b>が解放された！', pill: 'おへや解放' });
    });
    qPerks.forEach(pk => {
      logLines.push({ kind: 'special', html: '▶ ✨ 特技<b>「' + pk + '」</b>をおぼえた！', pill: '特技習得' });
    });
    stories.forEach(ev => {
      logLines.push({ kind: 'evolve', html: '▶ 🎀 特別イベント<b>「' + ev.title + '」</b>解放！', pill: 'ストーリー' });
    });
  }
  return {
    pBefore, pAfter, qBefore, qAfter, pUp, qUp, bothUp,
    pTitleBefore, pTitleAfter, qTitleBefore, qTitleAfter,
    titleBefore: qTitleBefore, titleAfter: qTitleAfter,
    evolved, rooms, pPerks, qPerks, newPerks: pPerks.concat(qPerks), stories,
    changes: tot.changes, sheet, logLines
  };
}
function diffQueenStats(beforeLv, afterLv) {
  const plv = (save && save.plv) || 1;
  return diffPartyStats({ pBefore: plv, pAfter: plv, qBefore: beforeLv, qAfter: afterLv });
}
function upcomingPartyMilestones(qLv, pLv, maxCount) {
  const list = [];
  P_PERKS.forEach(p => { if (p[0] > pLv) list.push({ who: '🎖️隊ランク' + p[0], rem: p[0] - pLv, label: p[1], prio: p[0] === P_HOLD_LV ? -1 : (p[0] - pLv) }); });
  const byQ = new Map();
  const pushQ = (mlv, txt) => {
    if (mlv <= qLv || mlv > Q_MAX) return;
    if (!byQ.has(mlv)) byQ.set(mlv, []);
    byQ.get(mlv).push(txt);
  };
  ROOMS.forEach(r => pushQ(r[0], r[1] + ' ' + r[2]));
  Q_PERKS.forEach(p => pushQ(p[0], '✨ ' + p[1]));
  if (typeof QUEEN_STAGES !== 'undefined') QUEEN_STAGES.forEach(st => pushQ(st.lv, '🎨 すがた進化「' + st.name + '」'));
  if (typeof QUEEN_STORY_LVS !== 'undefined') {
    QUEEN_STORY_LVS.forEach(slv => {
      const ev = queenStoryEvent(slv);
      if (ev) pushQ(slv, (ev.kind === 'preg' ? '🤰 ' : ev.kid.e + ' ') + ev.title);
    });
  }
  for (const [mlv, txts] of byQ.entries()) {
    list.push({ who: '👑女王Lv.' + mlv, rem: mlv - qLv, label: txts.join('・'), prio: mlv - qLv + 0.1 });
  }
  return list.sort((a, b) => a.prio - b.prio).slice(0, maxCount || 3);
}
function renderQueenStatBoard(lv, pLv) {
  const el = $('#qStatBoard');
  if (!el) return;
  const plv = typeof pLv === 'number' ? pLv : ((save && save.plv) || 1);
  const rows = queenStatRows(lv, plv);
  const shown = rows.filter(r => r.core || r.val > 0);
  const upKeys = G.lastLvUpKeys instanceof Set ? G.lastLvUpKeys : null;
  const sk = SKINS.find(s => s.k === save.skin) || SKINS[0];
  const pMax = plv >= P_MAX, pN = pNeed(plv), pPct = pMax ? 100 : clamp(100 * (save.pexp || 0) / Math.max(1, pN), 0, 100);
  const holdBadge = hasHoldPlus(plv) ? '✋長押し強化済' : hasHoldPreview(plv) ? '✋長押し解放済（ランク' + P_HOLD_PLUS_LV + 'で強化）' : '🔒 隊ランク' + P_HOLD_LV + 'で✋長押し解放';
  const partyRowHtml =
    '<div class="qparty-row">' +
      '<div class="qparty-ico">🎖️</div>' +
      '<div class="qparty-info">' +
        '<div class="qparty-top"><span>ありんこ隊 <b>Lv.' + plv + '</b> · ' + pTitle(plv) + '</span><small>' + (pMax ? 'MAX' : (save.pexp || 0) + '/' + pN + ' EXP') + '</small></div>' +
        '<div class="qparty-bar"><i style="width:' + pPct.toFixed(1) + '%"></i></div>' +
        '<div class="qparty-sub"><span>' + holdBadge + '</span><span>' + (pMax ? 'さいだいLv' : '次まであと' + Math.max(0, pN - (save.pexp || 0))) + '</span></div>' +
      '</div>' +
    '</div>';
  let nextHtml = '';
  if (lv < Q_MAX || !pMax) {
    const chips = [];
    if (!pMax) {
      const pn = diffPartyStats({ pBefore: plv, pAfter: plv + 1, qBefore: lv, qAfter: lv });
      pn.changes.forEach(c => chips.push('<span class="qnext-chip">🎖️' + c.ico + c.short + ' <b>' + c.deltaStr + '</b></span>'));
      pn.pPerks.forEach(pk => chips.push('<span class="qnext-chip spec">🎖️✨ ' + pk + '</span>'));
    }
    if (lv < Q_MAX) {
      const qn = diffPartyStats({ pBefore: plv, pAfter: plv, qBefore: lv, qAfter: lv + 1 });
      qn.changes.forEach(c => chips.push('<span class="qnext-chip">👑' + c.ico + c.short + ' <b>' + c.deltaStr + '</b></span>'));
      if (qn.evolved) chips.push('<span class="qnext-chip spec">🎨 すがた進化！</span>');
      qn.rooms.forEach(rm => chips.push('<span class="qnext-chip spec">🏠 ' + rm + '</span>'));
      qn.qPerks.forEach(pk => chips.push('<span class="qnext-chip spec">👑✨ ' + pk + '</span>'));
    }
    const needFood = lv < Q_MAX ? Math.max(0, qNeed(lv) - save.qexp) : 0;
    const canNow = lv < Q_MAX && save.food >= needFood;
    const road = upcomingPartyMilestones(lv, plv, 3);
    nextHtml =
      '<div class="qnext-box">' +
        '<div class="qnext-head">' +
          '<span>📈 つぎのLvUPで上がること</span>' +
          '<em class="' + (canNow ? 'ready' : '') + '">' + (canNow ? '✨ 女王さまLvUP可！' : (lv < Q_MAX ? '女王あと 🍬' + needFood : 'パズルで隊EXP獲得')) + '</em>' +
        '</div>' +
        '<div class="qnext-chips">' + chips.join('') + '</div>' +
        (road.length ? (
          '<div class="qroad-wrap">' +
            '<div class="qroad-title">🏆 もうすぐ解放される大きなごほうび</div>' +
            '<div class="qroad-list">' +
              road.map(m => '<div class="qroad-item"><span class="qroad-lv">' + m.who + '</span><span class="qroad-txt">' + m.label + '</span><span class="qroad-rem">あと' + m.rem + 'Lv</span></div>').join('') +
            '</div>' +
          '</div>'
        ) : '') +
      '</div>';
  }
  el.innerHTML =
    '<div class="qstat-head"><span>📖 いまのパーティと王国のようす</span><small>' + sk.e + ' ' + sk.n + ' 補正込み</small></div>' +
    partyRowHtml +
    '<div class="qstat-grid">' +
      shown.map(r => {
        const isUp = !!(upKeys && upKeys.has(r.key));
        return '<div class="qstat-item' + (isUp ? ' is-up' : '') + '">' +
          '<span>' + r.ico + ' ' + r.short + '</span>' +
          '<b>' + r.fmt(r.val) + (isUp ? '<em class="qstat-up-tag" style="font-style:normal">UP</em>' : '') + '</b>' +
        '</div>';
      }).join('') +
    '</div>' +
    nextHtml;
}
const _lvUpState = { timers: [], heartTimers: [], revealed: false, retOv: 'colony', storyLvs: [], finishHeart: null };
function finishLvUpHeartSlots() {
  _lvUpState.heartTimers.forEach(id => clearTimeout(id));
  _lvUpState.heartTimers = [];
  if (typeof _lvUpState.finishHeart === 'function') {
    const fn = _lvUpState.finishHeart;
    _lvUpState.finishHeart = null;
    fn();
  }
}
function revealAllLvUpLines() {
  _lvUpState.timers.forEach(id => clearTimeout(id));
  _lvUpState.timers = [];
  _lvUpState.revealed = true;
  document.querySelectorAll('#lvUpLog .lvup-line').forEach(el => el.classList.add('on'));
  finishLvUpHeartSlots();
  const txt = $('#lvUpOkTxt');
  if (txt) txt.textContent = _lvUpState.storyLvs.length ? '🎀 特別イベントを見る' : 'OK！';
}
function closeQueenLvUpModal() {
  if (!_lvUpState.revealed) {
    Sound.tap();
    revealAllLvUpLines();
    return;
  }
  Sound.tap();
  _lvUpState.timers.forEach(id => clearTimeout(id));
  _lvUpState.timers = [];
  finishLvUpHeartSlots();
  const stories = _lvUpState.storyLvs.slice();
  const ret = _lvUpState.retOv || 'colony';
  _lvUpState.storyLvs = [];
  if (stories.length) {
    G.storyQueue = stories.slice(1);
    openQueenStory(stories[0], ret);
  } else {
    showOv(ret);
  }
}
function openPartyLvUpModal(opts) {
  opts = opts || {};
  const pBefore = opts.pBefore || save.plv || 1;
  const pAfter = opts.pAfter || pBefore;
  const qBefore = opts.qBefore || save.qlv || 1;
  const qAfter = opts.qAfter || qBefore;
  if (pAfter <= pBefore && qAfter <= qBefore) return;
  _lvUpState.timers.forEach(id => clearTimeout(id));
  _lvUpState.timers = [];
  _lvUpState.heartTimers.forEach(id => clearTimeout(id));
  _lvUpState.heartTimers = [];
  _lvUpState.finishHeart = null;
  _lvUpState.revealed = false;
  _lvUpState.retOv = opts.retOv || (G.overlay === 'clear' ? 'clear' : 'colony');
  _lvUpState.storyLvs = Array.isArray(opts.storyLvs) ? opts.storyLvs.slice() : [];

  const diff = diffPartyStats({ pBefore, pAfter, qBefore, qAfter });
  G.lastLvUpKeys = new Set(diff.changes.map(c => c.key));
  renderQueenStatBoard(qAfter, pAfter);

  const vst = typeof queenVisualState === 'function' ? queenVisualState(qAfter) : null;
  const img = $('#lvUpImg');
  if (img) {
    if (diff.pUp && !diff.qUp) img.src = 'assets/ant-mascot.png?v=20261124b';
    else if (vst && typeof queenImgUrl === 'function') img.src = queenImgUrl(vst.stage);
  }
  if (diff.bothUp) {
    $('#lvUpOld').textContent = '隊ランク' + pBefore + '・女王Lv.' + qBefore;
    $('#lvUpNew').textContent = 'ランク' + pAfter + ' / Lv.' + qAfter;
    $('#lvUpDelta').textContent = 'W UP!';
    $('#lvUpBanner').textContent = '🎉 ありんこ隊(ランク' + pAfter + ') ＆ 女王さま(Lv.' + qAfter + ') が パワーアップ！';
    $('#lvUpTitleSub').textContent = pTitle(pAfter) + ' ／ ' + qTitle(qAfter);
  } else if (diff.pUp) {
    $('#lvUpOld').textContent = '隊ランク' + pBefore;
    $('#lvUpNew').textContent = 'ランク' + pAfter;
    $('#lvUpDelta').textContent = '+' + (pAfter - pBefore) + ' ランクUP!';
    $('#lvUpBanner').textContent = '🎖️ ありんこ隊は ランク ' + pAfter + ' に あがった！';
    $('#lvUpTitleSub').textContent = pTitle(pAfter);
  } else {
    $('#lvUpOld').textContent = '女王Lv.' + qBefore;
    $('#lvUpNew').textContent = 'Lv.' + qAfter;
    $('#lvUpDelta').textContent = '+' + (qAfter - qBefore) + ' LvUP!';
    $('#lvUpBanner').textContent = '👑 女王さまは レベル ' + qAfter + ' に あがった！';
    $('#lvUpTitleSub').textContent = qTitle(qAfter);
  }

  const hr = opts.heartRefill && opts.heartRefill.delta > 0 ? opts.heartRefill : null;
  const heartBox = $('#lvUpHeartBox');
  if (heartBox) {
    if (hr) {
      heartBox.style.display = '';
      const ttl = hr.refilledToMax
        ? '❤️ ハートがまんたんに回復！'
        : ('💖 ボーナスハート +' + hr.delta + ' ゲット！');
      const badge = '❤️ ' + hr.before + ' → ' + hr.after + ' (+' + hr.delta + ')';
      const showAll = !!opts.replay;
      const hMax = typeof heartMax === 'function' ? heartMax() : HEART_MAX;
      let slotsHtml = '';
      for (let i = 0; i < hMax; i++) {
        const on = showAll ? i < hr.after : i < hr.before;
        const refilledCls = showAll && i >= hr.before && i < hr.after ? ' refilled' : '';
        slotsHtml += '<span class="hb-slot ' + (on ? 'on' : 'off') + refilledCls + '" data-lvh="' + i + '">' + heartSvgHtml(on) + '</span>';
      }
      if (hr.after > hMax) {
        slotsHtml += '<span class="lvup-heart-extra" id="lvUpHeartExtra" style="' + (showAll ? '' : 'display:none') + '">+' + (hr.after - hMax) + '</span>';
      }
      heartBox.innerHTML =
        '<div class="lvup-heart-top"><span class="lvup-heart-ttl">' + ttl + '</span><span class="lvup-heart-badge">' + badge + '</span></div>' +
        '<div class="lvup-heart-slots" id="lvUpHeartSlots">' + slotsHtml + '</div>';
      _lvUpState.finishHeart = () => {
        for (let i = hr.before; i < Math.min(hMax, hr.after); i++) {
          const sl = heartBox.querySelector('.hb-slot[data-lvh="' + i + '"]');
          if (sl && !sl.classList.contains('on')) {
            sl.classList.remove('off');
            sl.classList.add('on', 'refilled');
            sl.innerHTML = heartSvgHtml(true);
          }
        }
        const ex = $('#lvUpHeartExtra');
        if (ex) ex.style.display = '';
      };
    } else {
      heartBox.style.display = 'none';
      heartBox.innerHTML = '';
    }
  }

  const allLogLines = diff.logLines.slice();
  if (qAfter > qBefore) {
    const qUpJ = qAfter - qBefore;
    allLogLines.unshift({ kind: 'jewel', html: '💎 女王LvUPボーナス：<b>ジュエル +' + qUpJ + '個</b>', pill: '💎+' + qUpJ });
  }
  const logEl = $('#lvUpLog');
  logEl.style.display = allLogLines.length ? '' : 'none';
  logEl.innerHTML = allLogLines.map(ln =>
    '<div class="lvup-line ' + ln.kind + '"><span class="ll-txt">' + ln.html + '</span><span class="lvup-pill">' + ln.pill + '</span></div>'
  ).join('');

  const sheetEl = $('#lvUpSheet');
  sheetEl.innerHTML = diff.sheet.map(s =>
    '<div class="lvup-cell' + (s.change ? ' is-up' : '') + '">' +
      '<span class="lc-k">' + s.ico + ' ' + s.short + '</span>' +
      '<div class="lc-v"><b>' + s.valStr + '</b>' + (s.change ? '<span class="lc-up">' + s.change.deltaStr + '</span>' : '') + '</div>' +
    '</div>'
  ).join('');

  const nextEl = $('#lvUpNext');
  if (nextEl) {
    const upList = upcomingPartyMilestones(qAfter, pAfter, 1);
    if (upList.length) {
      const m = upList[0];
      nextEl.style.display = '';
      nextEl.innerHTML = '▶ つぎの大きな成長：<b>' + m.who + '「' + m.label + '」</b>（あと ' + m.rem + ' Lv）';
    } else {
      nextEl.style.display = 'none';
    }
  }
  const okTxt = $('#lvUpOkTxt');
  if (okTxt) okTxt.textContent = allLogLines.length > 1 ? 'すべて表示' : (_lvUpState.storyLvs.length ? '🎀 特別イベントを見る' : 'OK！');
  const moreWrap = $('#lvUpMoreWrap'), moreTxt = $('#lvUpMoreTxt'), moreArr = $('#lvUpMoreArr');
  const openMore = !!opts.replay;
  if (moreWrap) moreWrap.classList.toggle('open', openMore);
  if (moreTxt) moreTxt.textContent = openMore ? '⚔️ 全ステータスをとじる' : '⚔️ 全ステータス・次の目標を見る';
  if (moreArr) moreArr.textContent = openMore ? '▲' : '▼';

  showOv('lvup');
  if (!opts.replay) {
    if (typeof Sound.levelUp === 'function') Sound.levelUp();
    else Sound.fanfare();
    haptic(25);
    Fx.burst(innerWidth / 2, innerHeight * 0.25, (diff.evolved || diff.bothUp) ? 95 : 55, (diff.evolved || diff.bothUp) ? 420 : 320, ['star', 'conf', 'dot']);
    if (hr) {
      const startDelay = 300;
      const fxTid = setTimeout(() => {
        if (G.overlay !== 'lvup') return;
        if (typeof Sound.heartRefill === 'function') Sound.heartRefill();
        if (typeof playHeartRefillScreenFx === 'function') playHeartRefillScreenFx(hr);
      }, startDelay);
      _lvUpState.heartTimers.push(fxTid);
      const hMax = typeof heartMax === 'function' ? heartMax() : HEART_MAX;
      const maxSlot = Math.min(hMax, hr.after);
      let stepIdx = 0;
      for (let i = hr.before; i < maxSlot; i++) {
        const slotIdx = i;
        const tid = setTimeout(() => {
          const sl = heartBox ? heartBox.querySelector('.hb-slot[data-lvh="' + slotIdx + '"]') : null;
          if (sl) {
            sl.classList.remove('off');
            sl.classList.add('on', 'refilled');
            sl.innerHTML = heartSvgHtml(true);
          }
        }, startDelay + 80 + stepIdx * 95);
        _lvUpState.heartTimers.push(tid);
        stepIdx++;
      }
      if (hr.after > hMax) {
        const exTid = setTimeout(() => {
          const ex = $('#lvUpHeartExtra');
          if (ex) ex.style.display = '';
        }, startDelay + 80 + stepIdx * 95);
        _lvUpState.heartTimers.push(exTid);
      }
    }
  }
  const lines = [...logEl.querySelectorAll('.lvup-line')];
  if (lines.length <= 1) {
    if (lines[0]) lines[0].classList.add('on');
    _lvUpState.revealed = true;
    if (okTxt) okTxt.textContent = _lvUpState.storyLvs.length ? '🎀 特別イベントを見る' : 'OK！';
  } else {
    lines.forEach((el, idx) => {
      const tid = setTimeout(() => {
        el.classList.add('on');
        if (!opts.replay && typeof Sound.statTick === 'function') Sound.statTick(idx);
        if (idx === lines.length - 1) {
          _lvUpState.revealed = true;
          if (okTxt) okTxt.textContent = _lvUpState.storyLvs.length ? '🎀 特別イベントを見る' : 'OK！';
        }
      }, 220 + idx * 260);
      _lvUpState.timers.push(tid);
    });
  }
}
function openQueenLvUpModal(beforeLv, afterLv, opts) {
  openPartyLvUpModal({ ...(opts || {}), pBefore: save.plv || 1, pAfter: save.plv || 1, qBefore: beforeLv, qAfter: afterLv });
}
(function bindLvUpEvents() {
  const okBtn = $('#bLvUpOk');
  if (okBtn) okBtn.addEventListener('click', e => { e.stopPropagation(); closeQueenLvUpModal(); });
  const moreBtn = $('#bLvUpMore');
  if (moreBtn) {
    moreBtn.addEventListener('click', e => {
      e.stopPropagation();
      Sound.tap();
      if (!_lvUpState.revealed) revealAllLvUpLines();
      const w = $('#lvUpMoreWrap');
      const open = w ? w.classList.toggle('open') : false;
      const t = $('#lvUpMoreTxt'), a = $('#lvUpMoreArr');
      if (t) t.textContent = open ? '⚔️ 全ステータスをとじる' : '⚔️ 全ステータス・次の目標を見る';
      if (a) a.textContent = open ? '▲' : '▼';
    });
  }
  const card = $('#lvUpCard');
  if (card) card.addEventListener('click', () => { if (!_lvUpState.revealed) { Sound.tap(); revealAllLvUpLines(); } });
})();
function bounceQueenStage() {
  const qs = $('#queenStage');
  if (!qs) return;
  qs.classList.remove('bounce');
  void qs.offsetWidth;
  qs.classList.add('bounce');
}
function evolveQueenStage() {
  const qs = $('#queenStage');
  if (!qs) return;
  qs.classList.remove('evolve');
  void qs.offsetWidth;
  qs.classList.add('evolve');
  setTimeout(() => qs.classList.remove('evolve'), 1100);
}
function openQueenZoom(idx) {
  if (typeof QUEEN_STAGES === 'undefined') return;
  const vst = queenVisualState(save.qlv);
  const curIdx = vst.stageIdx;
  let target = typeof idx === 'number' ? idx : (G.queenViewStage != null ? G.queenViewStage : curIdx);
  target = Math.max(0, Math.min(curIdx, target));
  G.queenZoomIdx = target;
  const m = $('#queenZoomModal');
  if (!m) return;
  renderQueenZoom();
  m.classList.add('show');
}
function closeQueenZoom() {
  const m = $('#queenZoomModal');
  if (m) m.classList.remove('show');
}
function stepQueenZoom(delta) {
  if (typeof QUEEN_STAGES === 'undefined') return;
  const curIdx = queenVisualState(save.qlv).stageIdx;
  const count = curIdx + 1;
  if (count <= 1) return;
  G.queenZoomIdx = ((G.queenZoomIdx || 0) + delta + count) % count;
  renderQueenZoom();
}
function renderQueenZoom() {
  if (typeof QUEEN_STAGES === 'undefined') return;
  const curIdx = queenVisualState(save.qlv).stageIdx;
  const count = curIdx + 1;
  const idx = Math.max(0, Math.min(curIdx, G.queenZoomIdx || 0));
  G.queenZoomIdx = idx;
  const st = QUEEN_STAGES[idx];
  if (!st) return;
  const img = $('#qZoomImg');
  if (img) { img.src = queenImgUrl(st); img.alt = st.name; }
  const badge = $('#qZoomBadge');
  if (badge) {
    badge.textContent = idx === curIdx ? '👑 いまの姿' : '📷 思い出イラスト';
    badge.className = 'qzoom-pill' + (idx === curIdx ? ' now' : ' mem');
  }
  const ttl = $('#qZoomTitle'); if (ttl) ttl.textContent = 'Lv.' + st.lv + '〜 · ' + st.name;
  const desc = $('#qZoomDesc'); if (desc) desc.textContent = st.desc;
  const say = $('#qZoomSay'); if (say) say.textContent = '👑「' + st.say + '」';
  const cnt = $('#qZoomCount'); if (cnt) cnt.textContent = (idx + 1) + ' / ' + count + '（全' + QUEEN_STAGES.length + '段階）';
  const prev = $('#bQZoomPrev'), next = $('#bQZoomNext');
  if (prev) prev.disabled = count <= 1;
  if (next) next.disabled = count <= 1;
}
function doFeed(all) {
  if (!save.food || save.qlv >= Q_MAX) return;
  const before = save.qlv, amt = all ? save.food : Math.min(save.food, 100);
  const beforeStageIdx = typeof queenVisualState === 'function' ? queenVisualState(before).stageIdx : 0;
  save.qexp += amt; save.food -= amt;
  while (save.qlv < Q_MAX && save.qexp >= qNeed(save.qlv)) { save.qexp -= qNeed(save.qlv); save.qlv++; }
  if (save.qlv >= Q_MAX) save.qexp = 0;
  if (save.qlv > before) save.jewels = (save.jewels || 0) + (save.qlv - before);
  persist();
  G.qBounce = 1; bounceQueenStage(); Sound.albumIn(); haptic(15);
  const newStoryLvs = [];
  let evolvedStage = null;
  if (save.qlv > before) {
    const lv = save.qlv;
    const afterVst = typeof queenVisualState === 'function' ? queenVisualState(lv) : null;
    if (afterVst && afterVst.stageIdx > beforeStageIdx) {
      evolvedStage = afterVst.stage;
      G.queenViewStage = null;
    }
    if (typeof QUEEN_STORY_LVS !== 'undefined') {
      QUEEN_STORY_LVS.forEach(slv => {
        if (slv > before && slv <= lv) newStoryLvs.push(slv);
      });
    }
    if (evolvedStage) evolveQueenStage();
    if (window.AF_FX && window.AF_FX.playRoyalFlash) window.AF_FX.playRoyalFlash(!!evolvedStage);
  }
  $('#qSay').textContent = evolvedStage ? ('👑「' + evolvedStage.say + '」') : queenGreeting();
  G.perk = perks(); G.spdMul = G.perk.speed;
  misAdd('feed', 1, null);
  renderColony(); updateCoins();
  updateClearQueenBtn();
  if (save.qlv > before) {
    const heartGain = grantHearts(0, true);
    openQueenLvUpModal(before, save.qlv, { retOv: 'colony', storyLvs: newStoryLvs, heartRefill: heartGain });
  }
}
function openQueenStory(lv, retOv) {
  const ev = typeof queenStoryEvent === 'function' ? queenStoryEvent(lv) : null;
  if (!ev) return;
  G.storyCur = { ev, step: 1, ret: retOv || 'colony' };
  if (!Array.isArray(save.seenStories)) save.seenStories = [];
  if (save.seenStories.indexOf(lv) < 0) { save.seenStories.push(lv); persist(); }
  $('#storyBadge').textContent = ev.badge;
  $('#storyTitle').textContent = ev.title;
  renderStoryStep();
  showOv('story');
  if ($('#storyCv')) drawStoryScene($('#storyCv'), G.rt);
  Sound.fanfare();
  Fx.burst(innerWidth / 2, innerHeight * 0.28, ev.kind === 'birth' ? 95 : 65, 420, ['star', 'conf', 'dot']);
}
function renderStoryStep() {
  const st = G.storyCur;
  if (!st) return;
  const ev = st.ev, total = ev.dialog.length, shown = Math.min(total, st.step);
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const log = $('#storyLog');
  if (log) {
    log.innerHTML = ev.dialog.slice(0, shown).map(d => {
      const cls = d.who.indexOf('女王') >= 0 ? ' queen' : (d.who === ev.kid.name || d.who.indexOf(ev.kid.name) >= 0 ? ' kid' : '');
      return '<div class="story-line' + cls + '"><i>' + esc(d.ico) + '</i><div><b>' + esc(d.who) + '</b><p>' + esc(d.text) + '</p></div></div>';
    }).join('');
    log.scrollTop = log.scrollHeight;
  }
  const done = shown >= total;
  const note = $('#storyNote');
  if (note) {
    if (done) {
      note.style.display = 'block';
      note.textContent = ev.kind === 'birth'
        ? '✨ これからは特別な子供アリ「' + ev.kid.e + ' ' + ev.kid.name + '」が各ステージにときどき登場し、専用セリフを話してくれるよ！'
        : '💗 女王さまのお腹がすくすく育っていくよ！ Lv.' + ev.kid.birthLv + ' で第' + ev.kid.id + '子のご誕生イベントが発生します！';
    } else {
      note.style.display = 'none';
    }
  }
  const bn = $('#bStoryNext'), ba = $('#bStoryAll');
  if (bn) bn.textContent = done ? (G.storyQueue && G.storyQueue.length ? 'つぎのイベントへ ▶' : '✨ よろこびを分かち合う！') : 'つぎへ ▶（' + shown + '/' + total + '）';
  if (ba) ba.style.display = done ? 'none' : '';
}
function advanceQueenStory(showAll) {
  const st = G.storyCur;
  if (!st) return;
  const total = st.ev.dialog.length;
  if (showAll) {
    Sound.tap(); st.step = total; renderStoryStep();
    Fx.burst(innerWidth / 2, innerHeight * 0.3, 55, 340, ['star', 'conf']);
    return;
  }
  if (st.step < total) {
    Sound.squeak(); st.step++; renderStoryStep();
    if (st.step === total) Fx.burst(innerWidth / 2, innerHeight * 0.28, 70, 380, ['star', 'conf', 'dot']);
    return;
  }
  Sound.tap();
  if (G.storyQueue && G.storyQueue.length) {
    const nxt = G.storyQueue.shift();
    openQueenStory(nxt, st.ret);
    return;
  }
  const ret = st.ret;
  G.storyCur = null;
  if (ret === 'colony') { renderColony(); showOv('colony'); }
  else if (ret === 'clear') { updateClearQueenBtn(); showOv('clear'); }
  else showOv('title');
}
// 女王さま本体（Lvによる成長・衣装/王冠の進化・妊娠中のふっくらお腹＆ハート演出）
function drawQueenCharacter(g, cx, cy, u, t, vst, bounce) {
  const tier = vst ? vst.tier : 0;
  const b = bounce || 0, bob = -Math.abs(Math.sin(t * 2.2)) * 2.8;
  g.save();
  g.translate(cx, cy + bob);
  g.scale(1 + 0.14 * b, 1 - 0.09 * b);
  // 背後オーラ（Lvが上がるほど華やかに）
  if (tier >= 1) {
    const auraR = u * (1.45 + tier * 0.16);
    const ag = g.createRadialGradient(0, -0.1 * u, u * 0.2, 0, -0.1 * u, auraR);
    if (tier >= 5) {
      ag.addColorStop(0, 'rgba(255,245,160,.62)'); ag.addColorStop(0.55, 'rgba(255,150,210,.34)'); ag.addColorStop(1, 'rgba(130,210,255,0)');
    } else if (tier >= 3) {
      ag.addColorStop(0, 'rgba(255,232,120,.52)'); ag.addColorStop(0.6, 'rgba(255,140,185,.24)'); ag.addColorStop(1, 'rgba(255,180,220,0)');
    } else {
      ag.addColorStop(0, 'rgba(255,205,225,.48)'); ag.addColorStop(1, 'rgba(255,205,225,0)');
    }
    g.fillStyle = ag;
    ell(g, 0, -0.1 * u, auraR, auraR * 0.85); g.fill();
  }
  // ロイヤルマント / ドレス（tier >= 2）
  if (tier >= 2) {
    const robeCol = tier >= 5 ? '#ff9be0' : tier >= 4 ? '#ffd24c' : tier >= 3 ? '#b388ff' : '#ff8fb8';
    const trimCol = tier >= 4 ? '#fff8cc' : '#ffd23f';
    g.fillStyle = robeCol; g.strokeStyle = '#6c3858'; g.lineWidth = Math.max(1.4, u * 0.09);
    g.beginPath();
    g.moveTo(-1.12 * u, 0.56 * u);
    g.quadraticCurveTo(-0.75 * u, -0.25 * u, 0.25 * u, 0.02 * u);
    g.lineTo(0.28 * u, 0.62 * u);
    g.quadraticCurveTo(-0.42 * u, 0.78 * u, -1.12 * u, 0.56 * u);
    g.closePath();
    g.fill(); g.stroke();
    g.strokeStyle = trimCol; g.lineWidth = Math.max(1.2, u * 0.08);
    g.beginPath(); g.moveTo(-1.05 * u, 0.52 * u); g.quadraticCurveTo(-0.4 * u, 0.7 * u, 0.22 * u, 0.56 * u); g.stroke();
  }
  // 女王さま本体
  const qSkin = tier >= 5 ? 'rainbow' : tier >= 4 ? 'tiara' : 'crown';
  const qCol = tier >= 4 ? 18 : tier >= 3 ? 9 : 10;
  drawAntShape(g, u, qCol, 0, Math.floor(t * 3) & 3, qSkin);
  // 妊娠中：お腹が愛らしくふっくら＋やさしいピンクゴールドの光輪＋浮かぶハート
  if (vst && vst.pregnant) {
    const p = clamp(vst.pregProg || 0, 0, 1);
    const rx = u * (0.56 + 0.2 * p), ry = u * (0.5 + 0.18 * p);
    const bx = -0.62 * u, by = 0.14 * u;
    const glow = 0.55 + 0.35 * Math.sin(t * 4);
    g.fillStyle = 'rgba(255,205,230,' + (0.35 * glow) + ')';
    ell(g, bx, by, rx * 1.28, ry * 1.28); g.fill();
    g.fillStyle = '#ff9bc4'; g.strokeStyle = '#8b3a62'; g.lineWidth = Math.max(1.2, u * 0.09);
    ell(g, bx, by, rx, ry); g.fill(); g.stroke();
    g.fillStyle = 'rgba(255,255,255,.58)';
    ell(g, bx - rx * 0.25, by - ry * 0.3, rx * 0.34, ry * 0.18, -0.35); g.fill();
    // お腹の中央に小さなピンクゴールドハート
    g.fillStyle = '#fff5fa';
    g.font = Math.round(u * (0.44 + 0.1 * p)) + 'px sans-serif';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('💗', bx, by + u * 0.04);
    // ふわふわ上昇するハート＆星
    for (let k = 0; k < 3; k++) {
      const ph = (t * 0.55 + k / 3) % 1;
      g.globalAlpha = Math.sin(ph * Math.PI) * 0.9;
      g.font = Math.round(u * 0.38) + 'px sans-serif';
      g.fillText(k === 1 ? '✨' : '💗', bx + Math.sin(ph * 5 + k * 2) * u * 0.45, by - u * 0.5 - ph * u * 1.25);
    }
    g.globalAlpha = 1;
  }
  // 高レベル女王のきらめき星（tier >= 3）
  if (tier >= 3) {
    const cnt = tier >= 5 ? 5 : 3;
    for (let k = 0; k < cnt; k++) {
      const a = t * 1.6 + k * (Math.PI * 2 / cnt);
      g.fillStyle = k % 2 ? '#fff' : '#ffd23f';
      starPath(g, Math.cos(a) * u * 1.35, -0.25 * u + Math.sin(a) * u * 0.72, u * 0.17, u * 0.07, 4);
      g.fill();
    }
  }
  g.restore();
}
function drawStoryScene(cv, t) {
  if (!cv || !G.storyCur) return;
  const Wc = 300, Hc = 165;
  if (cv.width !== Math.round(Wc * dpr) || cv.height !== Math.round(Hc * dpr)) {
    cv.width = Math.round(Wc * dpr); cv.height = Math.round(Hc * dpr);
  }
  const g = cv.getContext('2d');
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  g.clearRect(0, 0, Wc, Hc);
  const ev = G.storyCur.ev;
  // お祝い背景グラデ
  const bg = g.createLinearGradient(0, 0, 0, Hc);
  if (ev.kind === 'birth') {
    bg.addColorStop(0, '#fff4cf'); bg.addColorStop(0.6, '#ffe5f0'); bg.addColorStop(1, '#f7d8a8');
  } else {
    bg.addColorStop(0, '#ffeef7'); bg.addColorStop(0.6, '#fff6de'); bg.addColorStop(1, '#f4d6ad');
  }
  g.fillStyle = bg; g.fillRect(0, 0, Wc, Hc);
  // キラキラ紙吹雪／ハート背景
  for (let i = 0; i < 14; i++) {
    const px = ((i * 57 + t * (16 + (i % 4) * 5)) % (Wc + 20)) - 10;
    const py = ((i * 39 + t * (22 + (i % 3) * 8)) % (Hc + 16)) - 8;
    g.fillStyle = POP[i % POP.length];
    g.globalAlpha = 0.55;
    if (ev.kind === 'preg' && i % 3 === 0) {
      g.font = '12px sans-serif'; g.textAlign = 'center'; g.fillText('💗', px, py);
    } else {
      starPath(g, px, py, 4.5, 2, 5); g.fill();
    }
  }
  g.globalAlpha = 1;
  // 絨毯
  g.fillStyle = '#ffd1dc'; g.strokeStyle = '#ffcf4a'; g.lineWidth = 2;
  ell(g, Wc * 0.5, 134, 118, 22); g.fill(); g.stroke();
  // 王国の祝福アリたち（左右で飛び跳ねる）
  const cheerSpots = [[36, 128, 1, 0], [66, 138, 1, 7], [264, 128, -1, 2], [234, 138, -1, 3]];
  cheerSpots.forEach((s, i) => {
    const hop = -Math.abs(Math.sin(t * 6.5 + i * 1.1)) * 9;
    g.save(); g.translate(s[0], s[1] + hop); g.scale(s[2], 1);
    drawAntShape(g, 11, s[3], 1, Math.floor(t * 10 + i) & 3, i === 0 ? 'party' : null);
    g.restore();
  });
  // 女王さま
  const vst = queenVisualState(ev.lv);
  if (ev.kind === 'preg') {
    const pVst = Object.assign({}, vst, { pregnant: true, pregProg: 0.45 + 0.15 * Math.sin(t * 2) });
    drawQueenCharacter(g, Wc * 0.5, 108, 28, t, pVst, 0);
  } else {
    drawQueenCharacter(g, Wc * 0.42, 108, 27, t, vst, 0);
    // 生まれた特別な子供アリ（キラキラオーラ付きで中央右にぴょんぴょん！）
    const kx = Wc * 0.66, ky = 118 - Math.abs(Math.sin(t * 5.2)) * 8;
    g.fillStyle = 'rgba(255,220,90,.48)';
    ell(g, kx, ky - 4, 24, 20); g.fill();
    g.save(); g.translate(kx, ky); g.scale(-1, 1);
    drawAntShape(g, 16, ev.kid.col, 0, Math.floor(t * 8) & 3, ev.kid.skin);
    g.restore();
    g.fillStyle = '#fff8e6'; g.strokeStyle = '#ff9a3c'; g.lineWidth = 1.6;
    roundRect(g, kx - 30, 56, 60, 19, 9.5); g.fill(); g.stroke();
    g.fillStyle = '#b02858'; g.font = fnt(900, 10.5); g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(ev.kid.e + ' ' + ev.kid.name, kx, 66);
  }
}
function openMissions(from) { G.metaFrom = from; renderMissions(); showOv('missions'); }
function renderMissions() {
  misCheck();
  $('#misList').innerHTML = save.mis.list.map(m => {
    const d = MISSION_POOL[m.i], p = Math.min(m.p, d.n);
    return '<div class="mis' + (m.done ? ' done' : '') + '"><p><span>' + (m.done ? '✅ ' : '') + d.t + '</span><b>🪙' + d.r + '</b></p>' +
      '<div class="abar"><i style="width:' + (100 * p / d.n) + '%"></i></div><small>' + p + ' / ' + d.n + '</small></div>';
  }).join('');
  $('#misBonus').textContent = '3つぜんぶ達成で 🪙500＋🎟️1' + (save.mis.bonus ? '（うけとりずみ！）' : '') + '　ミッションは毎日かわるよ';
  const ts = totalStars(), base = save.road * 10, nxt = base + 10, sr = starRoadReward(save.road + 1);
  $('#roadBox').innerHTML = '<p>いまの★ <b>' + ts + '</b> こ ／ つぎのごほうび ' + nxt + '★（🪙' + sr.coins + (sr.tk ? '＋🎟️' : '') + '）</p>' +
    '<div class="abar"><i style="width:' + clamp(100 * (ts - base) / 10, 0, 100) + '%"></i></div><p class="fine">ステージごとの最高★の合計</p>';
}
function starRoadReward(step) {
  const s = Math.max(1, step | 0);
  const tk = s % 3 === 0;
  const coins = Math.min(1500, 500 + Math.floor((s - 1) / 3) * 100) + (tk ? 300 : 0);
  return { coins, tk };
}
function openSkins(from) { G.metaFrom = from; G.skPrev = null; renderSkins(); showOv('skins'); }
function renderSkins() {
  const grid = $('#skGrid');
  grid.innerHTML = '';
  for (const s of SKINS) {
    const lv = skinLv(s.k), own = lv > 0, p = skinProgress(s.k), b = document.createElement('button');
    b.className = 'sk' + (save.skin === s.k ? ' on' : '') + (own ? '' : ' lock');
    const lvTag = own ? (s.k === 'none' ? '<span class="sk-lv">基本</span>' : '<span class="sk-lv' + (p.isMax ? ' max' : '') + '">' + (p.isMax ? 'MAX' : 'SLv.' + lv) + '</span>') : '';
    const bar = (own && s.k !== 'none') ? '<div class="sk-bar"><i style="width:' + (p.isMax ? 100 : Math.round(100 * p.cur / p.need)) + '%"></i></div>' : '';
    b.innerHTML = lvTag + '<i>' + (own ? s.e : '❔') + '</i>' + (own ? s.n : '？？？') + '<small>' + (own ? s.d : 'おたからばこで出るよ') + '</small>' + bar;
    if (own) b.addEventListener('click', () => {
      save.skin = s.k; G.skPrev = null; persist();
      antCache.clear(); G.perk = perks(); G.spdMul = G.perk.speed;
      Sound.tap(); renderSkins(); refreshPrices();
      toast(s.e + ' ' + s.n + (s.k === 'none' ? '' : '（SLv.' + lv + '）') + '：' + s.d);
    });
    grid.appendChild(b);
  }
  const curKey = G.skPrev || save.skin;
  const curS = SKINS.find(s => s.k === curKey) || SKINS[0];
  const curLv = Math.max(1, skinLv(curKey)), curP = skinProgress(curKey);
  const progTxt = curKey === 'none' ? '基本きせかえ' : curP.isMax ? 'SLv.MAX（最大強化！）' : 'SLv.' + curLv + '（あと' + (curP.need - curP.cur) + 'こでUP）';
  const det = $('#skDetail');
  if (det) {
    det.innerHTML = '<div><b>' + curS.e + ' ' + curS.n + '</b><span class="sk-tag">' + progTxt + '</span></div>' +
      '<div style="margin-top:3px">✨ <b>パッシブ効果</b>：' + curS.d + (curLv > 1 && curKey !== 'none' ? '（SLv.' + curLv + '強化中！）' : '') + '</div>';
  }
  const maxCnt = SKINS.filter(s => s.k !== 'none' && skinLv(s.k) >= SKIN_MAX_LV).length;
  const walletEl = $('#skWallet');
  if (walletEl) {
    walletEl.innerHTML =
      '<span class="sk-pill">🎟️ チケット <b>' + save.tickets.toLocaleString() + '</b> まい</span>' +
      '<button type="button" class="sk-pill coin sk-pill-btn" id="bSkShop">🪙 コイン <b>' + save.coins.toLocaleString() + '</b><span>＋</span></button>';
    const skShopBtn = $('#bSkShop');
    if (skShopBtn) skShopBtn.addEventListener('click', () => { Sound.init(); openShop('skins', 'j_boost'); });
  }
  $('#skSum').textContent = '所持 ' + save.skins.length + '/' + SKINS.length + '（MAX ' + maxCnt + '）';
  const g1 = gachaCost(1), g10 = gachaCost(10);
  $('#bGacha').innerHTML = '🎁 1回あける<small>' + g1.short + '</small>';
  $('#bGacha10').innerHTML = '✨ 10連あける<small>' + g10.short + '</small>';
}
function gachaCost(n) {
  const t = Math.min(save.tickets, n);
  const c = (n - t) * PRICE.box;
  const ok = save.coins >= c;
  const parts = [];
  if (t > 0) parts.push('🎟️' + t + 'まい');
  if (c > 0) parts.push('🪙' + c.toLocaleString());
  const short = parts.join('＋') || '🪙0';
  const detail = (t > 0 ? '🎟️ チケット ' + t + 'まい（のこり ' + save.tickets + ' → ' + (save.tickets - t) + '）' : '') +
    (t > 0 && c > 0 ? '\n' : '') +
    (c > 0 ? '🪙 ' + c.toLocaleString() + 'コイン（もちコイン ' + save.coins.toLocaleString() + ' → ' + (save.coins - c).toLocaleString() + '）' : '');
  return { t, c, ok, short, detail };
}
function showGachaResult(results, count) {
  const stage = $('#gachaStage'), sumEl = $('#gachaSum');
  let newCnt = 0, upCnt = 0, refCoins = 0;
  for (const r of results) {
    if (r.kind === 'new') newCnt++;
    else if (r.kind === 'up') upCnt++;
    else if (r.kind === 'refund') refCoins += r.coins;
  }
  $('#gachaTitle').textContent = count > 1 ? '🎉 10連おたからばこ結果！' : (newCnt ? '✨ 新しいきせかえゲット！' : upCnt ? '🔥 スキルレベルアップ！' : '🎁 おたからばこ結果');
  if (results.length === 1) {
    const r = results[0];
    if (r.kind === 'refund') {
      stage.innerHTML = '<div class="gacha-hero"><span class="gh-ico">🪙</span><div class="gh-name">ぜんぶスキルMAX！</div><div class="gh-sk">🪙 ' + r.coins.toLocaleString() + ' コイン おかえし</div></div>';
    } else {
      const badge = r.kind === 'new'
        ? '<span class="gacha-badge new">NEW!</span> SLv.1'
        : r.kind === 'up'
          ? '<span class="gacha-badge up">SLv.UP!</span> SLv.' + r.oldLv + ' → SLv.' + r.newLv
          : '<span class="gacha-badge">＋1</span> SLv.' + r.newLv + '（あと' + (r.p.need - r.p.cur) + 'こ）';
      stage.innerHTML = '<div class="gacha-hero ' + r.kind + '">' +
        '<span class="gh-ico">' + r.s.e + '</span>' +
        '<div class="gh-name">' + r.s.n + '</div>' +
        '<div style="margin-top:4px">' + badge + '</div>' +
        '<div class="gh-sk">✨ パッシブ効果</div>' +
        '<div class="gh-desc">' + r.s.d + '</div>' +
      '</div>';
    }
  } else {
    stage.innerHTML = '<div class="gacha-grid">' + results.map((r, i) => {
      if (r.kind === 'refund') {
        return '<div class="gacha-item" style="--i:' + i + '"><span class="gi-e">🪙</span><div class="gi-b"><div class="gi-n">MAXおかえし</div><div class="gi-s"><span class="gacha-badge ref">+' + r.coins.toLocaleString() + '🪙</span></div></div></div>';
      }
      const badge = r.kind === 'new'
        ? '<span class="gacha-badge new">NEW!</span>SLv.1'
        : r.kind === 'up'
          ? '<span class="gacha-badge up">UP!</span>SLv.' + r.oldLv + '→' + r.newLv
          : '<span class="gacha-badge">＋1</span>SLv.' + r.newLv;
      return '<div class="gacha-item ' + r.kind + '" style="--i:' + i + '"><span class="gi-e">' + r.s.e + '</span><div class="gi-b"><div class="gi-n">' + r.s.n + '</div><div class="gi-s">' + badge + '</div></div></div>';
    }).join('') + '</div>';
  }
  const sumParts = [];
  if (newCnt) sumParts.push('✨ NEW ×' + newCnt);
  if (upCnt) sumParts.push('🔥 SLv.UP ×' + upCnt);
  const dupOnly = results.length - newCnt - upCnt - (refCoins ? results.filter(x => x.kind === 'refund').length : 0);
  if (dupOnly > 0) sumParts.push('🎀 きせかえ ×' + dupOnly);
  if (refCoins > 0) sumParts.push('🪙 おかえし +' + refCoins.toLocaleString());
  sumEl.textContent = (sumParts.join(' ／ ') || 'きせかえをゲット！') + '　（所持 🎟️' + save.tickets.toLocaleString() + ' / 🪙' + save.coins.toLocaleString() + '）';
  const g1 = gachaCost(1), g10 = gachaCost(10);
  $('#bGachaAgain1').innerHTML = '🎁 もう1回<small>' + g1.short + '</small>';
  $('#bGachaAgain10').innerHTML = '✨ もう10連<small>' + g10.short + '</small>';
  stage.scrollTop = 0;
  showOv('gacha');
}
function doGacha(count) {
  const n = count === 10 ? 10 : 1;
  const info = gachaCost(n);
  if (!info.ok) {
    Sound.deny();
    const fromOv = G.overlay || 'skins';
    confirmSpend({
      title: '🪙 コインが足りません',
      desc: (n === 10 ? '10連おたからばこ' : 'おたからばこ') + 'を開けるには、あと 🪙' + (info.c - save.coins).toLocaleString() + ' コイン必要です。\nショップでコインを補充するか、ステージをクリアして貯めよう！',
      costText: '必要：🪙 ' + info.c.toLocaleString() + '（所持：🪙 ' + save.coins.toLocaleString() + '）',
      okLabel: '🛒 ショップを見る'
    }, () => openShop(fromOv, 'j_boost'));
    return;
  }
  confirmSpend({
    title: n === 10 ? '✨ 10連おたからばこ' : '🎁 おたからばこ',
    desc: '「きせかえ」がランダムで' + n + 'つ手に入ります。同じきせかえを集めるとスキルレベル（SLv.1〜5）が上がり、パッシブ効果がパワーアップ！（すべてSLv.MAX時は🪙' + PRICE.box.toLocaleString() + 'かえってきます）',
    cost: info.detail,
    okLabel: n === 10 ? '10連を開ける！' : '開ける！'
  }, () => {
    const now = gachaCost(n);
    if (!now.ok) { toast('🪙 コインが足りないよ（' + now.c.toLocaleString() + 'こ必要）'); Sound.deny(); return; }
    save.tickets -= now.t;
    save.coins -= now.c;
    const results = [];
    let equipChanged = false;
    for (let i = 0; i < n; i++) {
      const pool = SKINS.filter(s => s.k !== 'none' && skinLv(s.k) < SKIN_MAX_LV);
      if (!pool.length) {
        save.coins += PRICE.box;
        results.push({ kind: 'refund', coins: PRICE.box });
        continue;
      }
      const s = pick(pool);
      const oldLv = skinLv(s.k);
      save.skinCnt[s.k] = (save.skinCnt[s.k] || 0) + 1;
      if (save.skins.indexOf(s.k) < 0) save.skins.push(s.k);
      const newLv = skinLv(s.k), p = skinProgress(s.k);
      G.skPrev = s.k;
      if (save.skin === s.k) equipChanged = true;
      results.push({ kind: oldLv === 0 ? 'new' : newLv > oldLv ? 'up' : 'dup', s, oldLv, newLv, p });
    }
    if (equipChanged) { G.perk = perks(); G.spdMul = G.perk.speed; refreshPrices(); }
    persist(); updateCoins(true); renderSkins();
    showGachaResult(results, n);
    Sound.fanfare();
    if (n === 10 || results.some(r => r.kind === 'new' || r.kind === 'up')) Sound.gold();
    Fx.burst(innerWidth / 2, innerHeight * 0.3, n === 10 ? 110 : 75, n === 10 ? 460 : 380, ['star', 'conf', 'dot']);
    if (n === 10) setTimeout(() => Fx.burst(innerWidth * 0.3, innerHeight * 0.4, 55, 360, ['star', 'conf']), 220);
    if (n === 10) setTimeout(() => Fx.burst(innerWidth * 0.7, innerHeight * 0.4, 55, 360, ['star', 'conf']), 400);
  });
}

/* ================= ショップ（ステップ2：UI・パック構成・開発モードテスト購入基盤） ================= */
const SHOP_CHECKOUT_URL = '';
function isLiveShopReady() { return !!SHOP_CHECKOUT_URL; }
function shopQtyFor(p, qty) {
  if (!p || p.once) return 1;
  return Math.max(1, Math.min(99, Math.floor(qty) || 1));
}
function formatJpyJa(yen) {
  const v = Math.max(0, Math.round(Number(yen) || 0));
  if (v >= 100000000) {
    const oku = Math.floor(v / 100000000);
    const man = Math.floor((v % 100000000) / 10000);
    return man > 0 ? (oku.toLocaleString() + '億' + man.toLocaleString() + '万円') : (oku.toLocaleString() + '億円');
  }
  if (v >= 10000) {
    const man = Math.floor(v / 10000);
    const rem = v % 10000;
    return rem > 0 ? (man.toLocaleString() + '万' + rem.toLocaleString() + '円') : (man.toLocaleString() + '万円');
  }
  return v.toLocaleString() + '円';
}
function formatJpyFull(yen) {
  const v = Math.max(0, Math.round(Number(yen) || 0));
  const base = '¥' + v.toLocaleString();
  return v >= 10000 ? (base + '（' + formatJpyJa(v) + '）') : base;
}
function packRewardsText(p, qty) {
  const n = shopQtyFor(p, qty);
  const parts = [];
  if (p.jewels > 0) parts.push('💎 ジュエル +' + (p.jewels * n).toLocaleString() + '個');
  if (p.heartInfMin > 0) {
    const mins = p.heartInfMin * n;
    parts.push('💖 ハート使い放題（' + (mins >= 60 && mins % 60 === 0 ? (mins / 60) + '時間' : mins + '分') + '）');
  }
  if (p.hearts > 0) parts.push('❤️ ハート +' + (p.hearts * n).toLocaleString());
  if (p.undoSubDays > 0) parts.push('♾️ もどす使い放題パス（' + (p.undoSubDays * n).toLocaleString() + '日間）');
  if (p.undoT > 0) parts.push('↶ もどす券 +' + (p.undoT * n).toLocaleString() + '回');
  if (p.food > 0) parts.push('🍬 食べ物 +' + (p.food * n).toLocaleString());
  if (p.coins > 0) parts.push('🪙 コイン +' + (p.coins * n).toLocaleString());
  if (p.tickets > 0) parts.push('🎟️ ガチャ券 +' + (p.tickets * n).toLocaleString() + 'まい');
  return parts.join(' ／ ');
}
function openShop(from, cat) {
  G.shopFrom = from === undefined ? null : from;
  G.shopCat = cat || 'use';
  if (!G.shopQty) G.shopQty = 1;
  renderShop();
  showOv('shop');
}
function buyCoinUseItem(kind) {
  if (!save) return;
  const shortToast = (need) => {
    Sound.deny(); haptic(14);
    toast('🪙 コインがあと ' + Math.max(1, need - (save.coins || 0)).toLocaleString() + ' 足りないよ（ステージクリアで貯まるよ）', 2800);
  };
  if (kind === 'hint') {
    const cost = priceOf('hint');
    const curC = save.coins || 0;
    if (curC < cost) { shortToast(cost); return; }
    confirmSpend({
      title: '🪙 コイン交換：💡 ヒント券 ×1',
      desc: 'パズル中に迷ったとき、1回無料でヒントが使えます。\n（所持：💡 ' + (save.hintT || 0) + '枚 → ' + ((save.hintT || 0) + 1) + '枚）',
      costText: '🪙 ' + cost.toLocaleString() + ' コイン（所持：🪙' + curC.toLocaleString() + ' → ' + (curC - cost).toLocaleString() + '）',
      okLabel: '🪙 交換する'
    }, () => {
      if ((save.coins || 0) < cost) { shortToast(cost); return; }
      save.coins -= cost;
      save.hintT = (save.hintT || 0) + 1;
      persist();
      Sound.coin(); haptic(12);
      updateCoins(true); updateTip();
      renderShop();
      toast('💡 ヒント券 ×1 をゲット！（所持：' + save.hintT + '枚）', 2400);
    });
    return;
  }
  if (kind === 'scan') {
    const cost = PRICE.scan;
    const curC = save.coins || 0;
    if (curC < cost) { shortToast(cost); return; }
    confirmSpend({
      title: '🪙 コイン交換：🔍 全部みる券 ×1',
      desc: 'パズル中に隠れた色をぜんぶ見通せます。\n（所持：🔍 ' + (save.scanT || 0) + '枚 → ' + ((save.scanT || 0) + 1) + '枚）',
      costText: '🪙 ' + cost.toLocaleString() + ' コイン（所持：🪙' + curC.toLocaleString() + ' → ' + (curC - cost).toLocaleString() + '）',
      okLabel: '🪙 交換する'
    }, () => {
      if ((save.coins || 0) < cost) { shortToast(cost); return; }
      save.coins -= cost;
      save.scanT = (save.scanT || 0) + 1;
      persist();
      Sound.coin(); haptic(12);
      updateCoins(true); updateTip();
      renderShop();
      toast('🔍 全部みる券 ×1 をゲット！（所持：' + save.scanT + '枚）', 2400);
    });
    return;
  }
  if (kind === 'assistSet') {
    const reg = priceOf('hint') * 3 + PRICE.scan * 2;
    const cost = Math.round(reg * 0.85 / 10) * 10;
    const curC = save.coins || 0;
    if (curC < cost) { shortToast(cost); return; }
    confirmSpend({
      title: '🪙 コイン交換：✨ お助けお得セット',
      desc: '内容：💡 ヒント券 ×3 ／ 🔍 全部みる券 ×2',
      costText: '🪙 ' + cost.toLocaleString() + ' コイン（所持：🪙' + curC.toLocaleString() + ' → ' + (curC - cost).toLocaleString() + '）',
      okLabel: '🪙 交換する'
    }, () => {
      if ((save.coins || 0) < cost) { shortToast(cost); return; }
      save.coins -= cost;
      save.hintT = (save.hintT || 0) + 3;
      save.scanT = (save.scanT || 0) + 2;
      persist();
      Sound.coin(); haptic(14);
      updateCoins(true); updateTip();
      renderShop();
      toast('✨ お助けセット交換！（💡×3・🔍×2 をゲット！）', 2600);
    });
    return;
  }
  if (kind === 'box') {
    Sound.tap();
    openSkins(G.shopFrom || 'title');
  }
}
function renderCoinUseSectionHtml() {
  const c = save.coins || 0;
  const hintCost = priceOf('hint');
  const scanCost = PRICE.scan;
  const setReg = hintCost * 3 + scanCost * 2;
  const setCost = Math.round(setReg * 0.85 / 10) * 10;
  const boxCost = PRICE.box;
  const cards = [
    {
      k: 'hint', ico: '💡', name: 'ヒント券 ×1', tag: 'お助け',
      chips: ['💡 次の一手を教える', '所持 ' + (save.hintT || 0) + '枚'],
      desc: 'パズル中に迷ったとき、1回無料でヒントが使えます。',
      cost: hintCost, can: c >= hintCost,
      btnLbl: c >= hintCost ? ('🪙 ' + hintCost) : ('🪙 ' + hintCost + '<small>不足</small>')
    },
    {
      k: 'scan', ico: '🔍', name: '全部みる券 ×1', tag: 'お助け',
      chips: ['🔍 奥のキャンディも透視', '所持 ' + (save.scanT || 0) + '枚'],
      desc: 'パズル中に隠れた色をぜんぶ見通せます。',
      cost: scanCost, can: c >= scanCost,
      btnLbl: c >= scanCost ? ('🪙 ' + scanCost) : ('🪙 ' + scanCost + '<small>不足</small>')
    },
    {
      k: 'assistSet', ico: '✨', name: 'お助けお得セット', tag: '15%おとく',
      chips: ['💡 ヒント券 ×3', '🔍 全部みる券 ×2'],
      desc: 'むずかしいステージ攻略にぴったり！（通常 🪙' + setReg + '）',
      cost: setCost, can: c >= setCost,
      btnLbl: c >= setCost ? ('🪙 ' + setCost) : ('🪙 ' + setCost + '<small>不足</small>')
    },
    {
      k: 'box', ico: '🎁', name: 'おたからばこ（きせかえ）', tag: '見た目＋特技',
      chips: ['🎀 新しいアリさん', '🎟️ 券 ' + (save.tickets || 0) + '枚'],
      desc: 'きせかえ＋パッシブ特技をゲット！（きせかえ画面へ）',
      cost: boxCost, can: true,
      btnLbl: (save.tickets || 0) >= 1 ? '🎟️ 券あり▶' : ('🪙 ' + boxCost.toLocaleString() + '<small>画面へ▶</small>')
    }
  ];
  let out = '';
  for (const it of cards) {
    const short = it.k !== 'box' && !it.can;
    out +=
      '<div class="shop-card coin-use">' +
        '<div class="shop-ico">' + it.ico + '</div>' +
        '<div class="shop-mid">' +
          '<div class="shop-top"><span class="shop-name">' + it.name + '</span><span class="shop-tag">' + it.tag + '</span></div>' +
          '<div class="shop-items">' + it.chips.map(ch => '<span class="shop-chip">' + ch + '</span>').join('') + '</div>' +
          '<div class="shop-desc">' + it.desc + '</div>' +
        '</div>' +
        '<button type="button" class="shop-buy coin-btn' + (short ? ' short' : '') + '" data-coin-use="' + it.k + '">' + it.btnLbl + '</button>' +
      '</div>';
  }
  out += '<div class="shop-use-guide">💡 このほか、パズル中に渋滞したときの<b>「⏪ 解ける盤面までもどす（🪙' + PRICE.rewind + '）」</b>にもコインをそのまま使えます！（❤️ハートは時間回復・レベルアップ・現金ショップで増やせます）</div>';
  return out;
}
function closeShop() {
  Sound.tap();
  const f = G.shopFrom;
  if (f === 'colony') { renderColony(); showOv('colony'); }
  else if (f === 'skins') { renderSkins(); showOv('skins'); }
  else if (f === 'heart') {
    if (_heartUI.pendingAction && (hasHeartInf() || syncHearts(false) >= 1)) {
      closeHeartModal(true);
    } else {
      renderHeartModal(); showOv('heart');
    }
  } else if (f === 'jam') {
    refreshJamShopCta(); showOv('jam');
  } else if (f === 'gacha') {
    const g1 = gachaCost(1), g10 = gachaCost(10);
    $('#bGachaAgain1').innerHTML = '🎁 もう1回<small>' + g1.short + '</small>';
    $('#bGachaAgain10').innerHTML = '✨ もう10連<small>' + g10.short + '</small>';
    showOv('gacha');
  } else if (f === 'clear') { updateClearQueenBtn(); showOv('clear'); }
  else if (f === 'title') showOv('title');
  else hideOv();
}
function grantShopPack(packId, receiptId, qty) {
  const p = SHOP_PACKS.find(x => x.id === packId);
  if (!p) return { ok: false, reason: 'not_found' };
  const n = shopQtyFor(p, qty);
  const rid = String(receiptId || ('rcpt_' + Date.now()));
  if (!Array.isArray(save.shopReceipts)) save.shopReceipts = [];
  if (save.shopReceipts.indexOf(rid) >= 0) return { ok: false, reason: 'duplicate' };
  if (!save.shopBought || typeof save.shopBought !== 'object') save.shopBought = {};
  if (p.once && save.shopBought[p.id]) return { ok: false, reason: 'already_bought' };
  if (p.jewels > 0) save.jewels = (save.jewels || 0) + p.jewels * n;
  if (p.food > 0) save.food += p.food * n;
  if (p.coins > 0) save.coins += p.coins * n;
  if (p.tickets > 0) save.tickets += p.tickets * n;
  if (p.undoT > 0) save.undoT = (save.undoT || 0) + p.undoT * n;
  if (p.undoSubDays > 0) {
    const base = Math.max(Date.now(), save.undoSubUntil || 0);
    save.undoSubUntil = base + p.undoSubDays * n * 86400000;
  }
  if (p.heartInfMin > 0) {
    const baseH = Math.max(Date.now(), save.heartInfUntil || 0);
    save.heartInfUntil = baseH + p.heartInfMin * n * 60000;
  }
  if (p.hearts > 0) {
    const hMax = typeof heartMax === 'function' ? heartMax() : HEART_MAX;
    save.hearts = Math.min(HEART_CAP, (save.hearts || 0) + p.hearts * n);
    if (save.hearts >= hMax) save.heartAt = 0;
  }
  save.shopBought[p.id] = (save.shopBought[p.id] || 0) + n;
  save.shopReceipts.push(rid);
  if (save.shopReceipts.length > 100) save.shopReceipts = save.shopReceipts.slice(-100);
  persist();
  notifyHeartSchedule(false);
  updateHeartUI();
  updateCoins(true);
  Sound.fanfare();
  haptic(18);
  Fx.burst(innerWidth / 2, innerHeight * 0.35, n > 1 || p.vip ? 110 : 70, 420, ['star', 'conf', 'dot']);
  if (G.overlay === 'shop') renderShop();
  if (G.overlay === 'colony') renderColony();
  if (G.overlay === 'skins') renderSkins();
  updateClearQueenBtn();
  return { ok: true, pack: p, qty: n };
}
function buyJewelExchange(itemId) {
  if (typeof JEWEL_EXCHANGE === 'undefined') return;
  const p = JEWEL_EXCHANGE.find(x => x.id === itemId);
  if (!p) return;
  if (p.once && save.shopBought && save.shopBought[p.id]) {
    toast('このパックは1回限定のため交換済みだよ！'); Sound.deny(); return;
  }
  const curJ = save.jewels || 0;
  if (curJ < p.costJ) {
    Sound.deny(); haptic(14);
    toast('💎 ジュエルがあと ' + (p.costJ - curJ).toLocaleString() + '個 足りないよ！（「💳 💎購入」タブから補充できます）', 3000);
    return;
  }
  const rewards = packRewardsText(p, 1);
  confirmSpend({
    title: '💎 ジュエル交換：' + p.e + ' ' + p.n,
    desc: '内容：' + rewards,
    costText: '💎 ' + p.costJ.toLocaleString() + '個（所持：💎' + curJ.toLocaleString() + ' → ' + (curJ - p.costJ).toLocaleString() + '）',
    okLabel: '💎 交換する'
  }, () => {
    if ((save.jewels || 0) < p.costJ) return;
    save.jewels -= p.costJ;
    if (!save.shopBought || typeof save.shopBought !== 'object') save.shopBought = {};
    if (p.food > 0) save.food += p.food;
    if (p.coins > 0) save.coins += p.coins;
    if (p.tickets > 0) save.tickets += p.tickets;
    if (p.undoT > 0) save.undoT = (save.undoT || 0) + p.undoT;
    if (p.undoSubDays > 0) {
      const base = Math.max(Date.now(), save.undoSubUntil || 0);
      save.undoSubUntil = base + p.undoSubDays * 86400000;
    }
    if (p.heartInfMin > 0) {
      const baseH = Math.max(Date.now(), save.heartInfUntil || 0);
      save.heartInfUntil = baseH + p.heartInfMin * 60000;
    }
    if (p.hearts > 0) {
      const hMax = typeof heartMax === 'function' ? heartMax() : HEART_MAX;
      save.hearts = Math.min(HEART_CAP, (save.hearts || 0) + p.hearts);
      if (save.hearts >= hMax) save.heartAt = 0;
    }
    save.shopBought[p.id] = (save.shopBought[p.id] || 0) + 1;
    persist();
    notifyHeartSchedule(false);
    updateHeartUI();
    updateCoins(true);
    Sound.fanfare(); haptic(18);
    Fx.burst(innerWidth / 2, innerHeight * 0.35, 70, 400, ['star', 'conf', 'dot']);
    if (G.overlay === 'shop') renderShop();
    if (G.overlay === 'colony') renderColony();
    if (G.overlay === 'skins') renderSkins();
    updateClearQueenBtn();
    toast('💎 交換完了！' + rewards, 2800);
  });
}
function buyShopPack(packId, qty) {
  const p = SHOP_PACKS.find(x => x.id === packId);
  if (!p) return;
  if (p.once && save.shopBought && save.shopBought[p.id]) {
    toast('このパックは1回限定のため購入済みだよ！'); Sound.deny(); return;
  }
  const n = shopQtyFor(p, qty == null ? (G.shopQty || 1) : qty);
  const totalJpy = p.priceJpy * n;
  const qtyTag = n > 1 ? (' ×' + n) : '';
  const unitTxt = formatJpyFull(p.priceJpy);
  const totalTxt = formatJpyFull(totalJpy);
  const calcLine = n > 1 ? ('単価 ' + unitTxt + ' × ' + n + '個 ＝ 総額 ' + totalTxt) : ('価格：' + totalTxt);
  const rewards = packRewardsText(p, n);
  if (save.settings.dev) {
    confirmSpend({
      title: '🛠️ テスト購入：' + p.e + ' ' + p.n + qtyTag,
      desc: '【開発モード専用】実際の決済は行われず、開発用セーブデータにアイテムが付与されます。\n\n' + calcLine + '\n付与内容：' + rewards,
      costText: n > 1
        ? ('総額：' + totalTxt + '\n（単価 ' + unitTxt + ' × ' + n + '個・無料テスト）')
        : ('総額：' + totalTxt + '（無料テスト）'),
      okLabel: '🧪 テスト購入'
    }, () => {
      const rid = 'dev_' + Date.now() + '_' + Math.random().toString(36).slice(2, 8);
      const r = grantShopPack(p.id, rid, n);
      if (r.ok) toast('✨ テスト購入完了！' + rewards, 3200);
    });
    return;
  }
  if (!isLiveShopReady()) {
    Sound.tap();
    const isOwn = typeof window.AF_isVerifiedOwner === 'function' && window.AF_isVerifiedOwner();
    confirmSpend({
      title: '🛍️ ' + p.e + ' ' + p.n + qtyTag,
      desc: '現在ショップの決済連携を準備中です。本決済が有効になると、ここからアイテムやパスを直接購入できるようになります。\n\n' + calcLine + '\n内容：' + rewards + (isOwn ? '\n※ 開発モードONでテスト購入の動きをお試しいただけます。' : ''),
      costText: n > 1
        ? ('お支払い総額：' + totalTxt + '\n（単価 ' + unitTxt + ' × ' + n + '個・現在準備中）')
        : ('予定総額：' + totalTxt + '（現在準備中）'),
      okLabel: 'とじる',
      okOnly: true
    }, () => {});
    return;
  }
}
function royalPassDaysLeft() {
  if (typeof hasRoyalPass !== 'function' || !hasRoyalPass() || !save || !save.royalPass) return 0;
  return Math.max(1, Math.ceil((save.royalPass.until - Date.now()) / 86400000));
}
function claimRoyalPassDaily(silent) {
  if (typeof hasRoyalPass !== 'function' || !hasRoyalPass()) return 0;
  const p = typeof royalPassPlan === 'function' ? royalPassPlan() : null;
  if (!p || !(p.dailyJewels > 0)) return 0;
  const today = typeof dayKey === 'function' ? dayKey() : '';
  if (!today) return 0;
  if (!save.royalPass || typeof save.royalPass !== 'object') {
    save.royalPass = { tier: '', until: 0, joinAt: 0, lastClaimDay: '', months: 0 };
  }
  if (save.royalPass.lastClaimDay === today) return 0;
  save.royalPass.lastClaimDay = today;
  save.jewels = (save.jewels || 0) + p.dailyJewels;
  persist();
  updateCoins(true);
  if (G.overlay === 'shop') renderShop();
  if (!silent && typeof toast === 'function') {
    toast('👑 ロイヤルパス特典：💎ジュエル +' + p.dailyJewels + '個 ゲット！', 3000);
  } else if (silent && typeof toast === 'function') {
    setTimeout(() => {
      if (typeof toast === 'function') toast('👑 ロイヤルパス特典：💎ジュエル +' + p.dailyJewels + '個 受け取ったよ！', 3000);
    }, 350);
  }
  return p.dailyJewels;
}
function grantRoyalPass(planId, receiptId) {
  if (typeof ROYAL_PASS_PLANS === 'undefined') return { ok: false };
  const p = ROYAL_PASS_PLANS.find(x => x.id === planId);
  if (!p) return { ok: false };
  if (!save.shopReceipts) save.shopReceipts = [];
  const rid = String(receiptId || ('rp_' + Date.now() + '_' + Math.random().toString(36).slice(2, 8)));
  if (save.shopReceipts.indexOf(rid) >= 0) return { ok: false, duplicate: true };
  if (!save.royalPass || typeof save.royalPass !== 'object') {
    save.royalPass = { tier: '', until: 0, joinAt: 0, lastClaimDay: '', months: 0 };
  }
  const now = Date.now();
  const active = hasRoyalPass();
  const base = active ? Math.max(now, save.royalPass.until || 0) : now;
  save.royalPass.tier = p.id;
  save.royalPass.until = base + (p.days || 30) * 86400000;
  if (!save.royalPass.joinAt) save.royalPass.joinAt = now;
  save.royalPass.months = (save.royalPass.months || 0) + 1;
  if (p.joinJewels > 0) save.jewels = (save.jewels || 0) + p.joinJewels;
  const today = typeof dayKey === 'function' ? dayKey() : '';
  if (today && save.royalPass.lastClaimDay !== today && p.dailyJewels > 0) {
    save.royalPass.lastClaimDay = today;
    save.jewels = (save.jewels || 0) + p.dailyJewels;
  }
  const hMax = typeof heartMax === 'function' ? heartMax() : HEART_MAX;
  if (save.hearts < hMax) {
    save.hearts = hMax;
    save.heartAt = 0;
  }
  if (!save.shopBought || typeof save.shopBought !== 'object') save.shopBought = {};
  save.shopBought[p.id] = (save.shopBought[p.id] || 0) + 1;
  save.shopReceipts.push(rid);
  if (save.shopReceipts.length > 100) save.shopReceipts = save.shopReceipts.slice(-100);
  persist();
  notifyHeartSchedule(false);
  updateHeartUI();
  updateCoins(true);
  Sound.fanfare();
  haptic(20);
  Fx.burst(innerWidth / 2, innerHeight * 0.35, 110, 420, ['star', 'conf', 'dot']);
  if (G.overlay === 'shop') renderShop();
  if (G.overlay === 'colony') renderColony();
  if (G.overlay === 'skins') renderSkins();
  updateClearQueenBtn();
  return { ok: true, plan: p };
}
function buyRoyalPass(planId) {
  if (typeof ROYAL_PASS_PLANS === 'undefined') return;
  const p = ROYAL_PASS_PLANS.find(x => x.id === planId);
  if (!p) return;
  const unitTxt = formatJpyFull(p.priceJpy) + ' / ' + (p.days || 30) + '日';
  const perksList = [
    '↶ もどす 30日間 使い放題',
    '💎 加入ボーナス +' + (p.joinJewels || 0) + '個',
    '💎 毎日ログイン +' + (p.dailyJewels || 0) + '個',
    '🪙🍬 クリア報酬 +' + Math.round((p.bonusMul || 0) * 100) + '%',
    p.heartExtra > 0 ? ('❤️ ハート上限 +' + p.heartExtra + '（最大' + (HEART_MAX + p.heartExtra) + '）') : ''
  ].filter(Boolean).join(' ／ ');
  if (save.settings.dev) {
    confirmSpend({
      title: '🛠️ テスト加入：' + p.e + ' ' + p.n,
      desc: '【開発モード専用】実際の月額課金は行われず、開発用セーブデータに30日分のパス特典が付与されます。\n\n価格：' + unitTxt + '\n特典：' + perksList,
      costText: '月額：' + unitTxt + '（無料テスト）',
      okLabel: '🧪 テスト加入'
    }, () => {
      const rid = 'dev_rp_' + Date.now() + '_' + Math.random().toString(36).slice(2, 8);
      const r = grantRoyalPass(p.id, rid);
      if (r.ok) toast('👑 ' + p.n + ' をテスト有効化したよ！（30日間）', 3200);
    });
    return;
  }
  if (!isLiveShopReady()) {
    Sound.tap();
    const isOwn = typeof window.AF_isVerifiedOwner === 'function' && window.AF_isVerifiedOwner();
    confirmSpend({
      title: '👑 ' + p.e + ' ' + p.n,
      desc: '現在月額パスの決済連携を準備中です。本決済が有効になると、ここからご加入いただけるようになります。\n\n予定価格：' + unitTxt + '\n特典：' + perksList + (isOwn ? '\n※ 開発モードONでテスト加入の動きをお試しいただけます。' : ''),
      costText: '予定月額：' + unitTxt + '（現在準備中）',
      okLabel: 'とじる',
      okOnly: true
    }, () => {});
    return;
  }
}
function renderRoyalPassSectionHtml() {
  if (typeof ROYAL_PASS_PLANS === 'undefined') return '';
  const dev = !!(save && save.settings && save.settings.dev);
  const active = typeof hasRoyalPass === 'function' && hasRoyalPass();
  const curTier = typeof royalPassTier === 'function' ? royalPassTier() : '';
  const leftDays = royalPassDaysLeft();
  let html = '<div class="shop-sec-h">👑 ロイヤルパス（30日間サブスク・いつでも解約OK）</div>';
  for (const p of ROYAL_PASS_PLANS) {
    const isCur = active && curTier === p.id;
    const chips = [
      '<span class="shop-chip">↶ もどす♾️ 30日</span>',
      '<span class="shop-chip">💎 初回 +' + (p.joinJewels || 0) + '</span>',
      '<span class="shop-chip">💎 毎日 +' + (p.dailyJewels || 0) + '</span>',
      '<span class="shop-chip">🪙🍬 +' + Math.round((p.bonusMul || 0) * 100) + '%</span>'
    ];
    if (p.heartExtra > 0) {
      chips.push('<span class="shop-chip">❤️ 上限 +' + p.heartExtra + '（最大' + (HEART_MAX + p.heartExtra) + '）</span>');
    }
    const priceStr = '¥' + p.priceJpy.toLocaleString();
    const btnLbl = isCur
      ? ('👑 加入中<small>残' + leftDays + '日（延長）</small>')
      : ('<b>' + (dev ? '🧪 ' : '') + priceStr + '</b><small>/ 30日</small>');
    html +=
      '<div class="shop-card royal-pass' + (p.vip ? ' vip' : '') + '">' +
        '<div class="shop-ico">' + p.e + '</div>' +
        '<div class="shop-mid">' +
          '<div class="shop-top"><span class="shop-name">' + p.n + '</span><span class="shop-tag">' + (isCur ? '加入中 残' + leftDays + '日' : p.tag) + '</span></div>' +
          '<div class="shop-items">' + chips.join('') + '</div>' +
          '<div class="shop-desc">' + p.desc + '</div>' +
        '</div>' +
        '<button type="button" class="shop-buy pass-btn' + (isCur ? ' active' : '') + '" data-royal-pass="' + p.id + '">' + btnLbl + '</button>' +
      '</div>';
  }
  return html;
}
function renderJewelExchangeHtml(subCat) {
  if (typeof JEWEL_EXCHANGE === 'undefined' || subCat === 'j_pass') return '';
  const curJ = save.jewels || 0;
  const groups = (subCat === 'all' || subCat === 'jewel_use')
    ? [['j_heart', '❤️ ハート回復・使い放題'], ['j_undo', '↶ もどす・使い放題パス'], ['j_boost', '🍬 食べ物・🪙 コイン・🎟️ ガチャ券']]
    : subCat === 'j_play'
      ? [['j_heart', '❤️ ハート回復・使い放題'], ['j_undo', '↶ もどす・使い放題パス']]
      : [[subCat, subCat === 'j_heart' ? '❤️ ハート回復・使い放題' : subCat === 'j_undo' ? '↶ もどす・使い放題パス' : '🍬 食べ物・🪙 コイン・🎟️ ガチャ券']];
  let html = '';
  for (const [gCat, gTitle] of groups) {
    const items = JEWEL_EXCHANGE.filter(x => x.cat === gCat);
    if (!items.length) continue;
    if (subCat === 'all' || subCat === 'jewel_use' || subCat === 'j_play') html += '<div class="shop-sec-h">' + gTitle + '</div>';
    for (const p of items) {
      const boughtOnce = !!(p.once && save.shopBought && save.shopBought[p.id]);
      const short = !boughtOnce && curJ < p.costJ;
      const chips = [];
      if (p.heartInfMin > 0) {
        const mins = p.heartInfMin;
        chips.push('<span class="shop-chip">💖 使い放題 ' + (mins >= 60 && mins % 60 === 0 ? (mins / 60) + '時間' : mins + '分') + '</span>');
      }
      if (p.hearts > 0) chips.push('<span class="shop-chip">❤️ ハート +' + p.hearts.toLocaleString() + '</span>');
      if (p.undoSubDays > 0) chips.push('<span class="shop-chip">♾️ 使い放題 ' + p.undoSubDays.toLocaleString() + '日間</span>');
      if (p.undoT > 0) chips.push('<span class="shop-chip">↶ もどす ' + p.undoT.toLocaleString() + '回</span>');
      if (p.food > 0) chips.push('<span class="shop-chip">🍬 ' + p.food.toLocaleString() + '</span>');
      if (p.coins > 0) chips.push('<span class="shop-chip">🪙 ' + p.coins.toLocaleString() + '</span>');
      if (p.tickets > 0) chips.push('<span class="shop-chip">🎟️ ' + p.tickets.toLocaleString() + 'まい</span>');
      const btnLbl = boughtOnce
        ? '交換ずみ'
        : ('💎 ' + p.costJ.toLocaleString() + (short ? '<small>不足</small>' : ''));
      html +=
        '<div class="shop-card jewel-use' + (boughtOnce ? ' bought' : '') + '">' +
          '<div class="shop-ico">' + p.e + '</div>' +
          '<div class="shop-mid">' +
            '<div class="shop-top"><span class="shop-name">' + p.n + '</span><span class="shop-tag">' + p.tag + '</span></div>' +
            '<div class="shop-items">' + chips.join('') + '</div>' +
            '<div class="shop-desc">' + p.desc + '</div>' +
          '</div>' +
          '<button type="button" class="shop-buy jewel-btn' + (short ? ' short' : '') + '" data-jewel-ex="' + p.id + '"' + (boughtOnce ? ' disabled' : '') + '>' + btnLbl + '</button>' +
        '</div>';
    }
  }
  return html;
}
function renderShop() {
  const cat = G.shopCat || 'use';
  const isCoinShop = cat === 'use';
  const qty = Math.max(1, Math.min(99, G.shopQty || 1));
  const dev = !!save.settings.dev;
  const titleEl = $('#shopTitle');
  if (titleEl) titleEl.textContent = isCoinShop ? '🪙 貯めたコインを使えるショップ' : '💎 ジュエルショップ';
  $('#shopModeTabs')?.querySelectorAll('.shop-mode-btn').forEach(btn => {
    btn.classList.toggle('on', btn.dataset.mode === (isCoinShop ? 'coin-shop' : 'cash-shop'));
  });
  const wallet = $('#shopWallet');
  if (wallet) {
    const hMax = typeof heartMax === 'function' ? heartMax() : HEART_MAX;
    const royalBadge = typeof hasRoyalPass === 'function' && hasRoyalPass()
      ? '<span class="sk-pill royal">👑 ' + (royalPassTier() === 'pass_prem' ? 'プレミアム' : 'ライト') + ' <b>残' + royalPassDaysLeft() + '日</b></span>'
      : '';
    const heartBadge = hasHeartInf()
      ? '<span class="sk-pill">💖 ハート <b>♾️残' + heartInfRemainText() + '</b></span>'
      : '<span class="sk-pill">❤️ ハート <b>' + syncHearts(false) + '/' + hMax + '</b></span>';
    const undoBadge = hasUndoSub()
      ? '<span class="sk-pill">♾️ もどす <b>残' + undoSubDaysLeft() + '日</b></span>'
      : '<span class="sk-pill">↶ もどす <b>' + (save.undoT || 0) + '回</b></span>';
    wallet.innerHTML =
      royalBadge +
      '<span class="sk-pill jewel">💎 ジュエル <b>' + (save.jewels || 0).toLocaleString() + '</b></span>' +
      heartBadge +
      undoBadge +
      '<span class="sk-pill">🍬 食べ物 <b>' + save.food.toLocaleString() + '</b></span>' +
      '<span class="sk-pill coin">🪙 コイン <b>' + save.coins.toLocaleString() + '</b></span>' +
      '<span class="sk-pill">🎟️ 券 <b>' + save.tickets.toLocaleString() + '</b></span>';
  }
  const banner = $('#shopBanner');
  if (banner) {
    if (isCoinShop) {
      banner.className = 'shop-banner live';
      banner.textContent = '🪙 貯めたゲーム内コインで 💡お助け券・🎁きせかえ と交換できます（現金不要）';
    } else if (cat === 'j_pass') {
      banner.className = 'shop-banner ' + (dev ? 'dev' : isLiveShopReady() ? 'live' : '');
      banner.textContent = dev
        ? '🛠️ 開発モード中：👑 ロイヤルパス（30日間サブスク）を無料テスト有効化できます'
        : '👑 月額ロイヤルパスで「もどす使い放題＋毎日💎＋クリア報酬UP」！（いつでも解約OK）';
    } else if (cat === 'jewel_use' || cat === 'j_play' || cat === 'j_heart' || cat === 'j_undo' || cat === 'j_boost') {
      banner.className = 'shop-banner live';
      banner.textContent = '💎 ジュエルを使って ❤️ハート回復・↶もどす・🍬食べ物・🪙コイン と交換できます！';
    } else {
      const isOwn = typeof window.AF_isVerifiedOwner === 'function' && window.AF_isVerifiedOwner();
      banner.className = 'shop-banner ' + (dev ? 'dev' : isLiveShopReady() ? 'live' : '');
      banner.textContent = dev
        ? '🛠️ 開発モード中：💎ジュエルパック・👑ロイヤルパスを無料テスト購入できます'
        : isLiveShopReady()
          ? '✨ 👑ロイヤルパスや💎ジュエルで、ありんこ王国をもっと快適に楽しめます！'
          : (isOwn
            ? '🛍️ ジュエル・パス購入の決済機能は準備中です（開発モードONでテスト購入可）'
            : '🛍️ ジュエル・パス購入の決済機能は準備中です（ログイン記念で無償💎も獲得できます）');
    }
  }
  const tabsEl = $('#shopTabs');
  if (tabsEl) {
    tabsEl.style.display = isCoinShop ? 'none' : '';
    tabsEl.querySelectorAll('.shop-tab').forEach(btn => btn.classList.toggle('on', btn.dataset.cat === cat));
  }
  const showQty = !isCoinShop && (cat === 'jewel_buy' || cat === 'all');
  const qBar = $('#shopQtyBar');
  if (qBar) {
    qBar.style.display = showQty ? '' : 'none';
    qBar.querySelectorAll('.shop-qty').forEach(btn => btn.classList.toggle('on', Number(btn.dataset.qty) === qty));
  }
  const noteEl = $('#shopNote');
  if (noteEl) {
    noteEl.innerHTML = isCoinShop
      ? '※ こちらは<b>ゲーム内で貯めたコイン（🪙）</b>を使えるショップです（現金不要）。通常プレイだけでも全アイテム獲得できます。'
      : '※ <b>👑 ロイヤルパス</b>は30日間の月額特典（もどす♾️・毎日💎・報酬UP）、<b>💎ジュエル</b>は単発交換に使えます。';
  }
  const listEl = $('#shopList');
  if (!listEl) return;
  if (isCoinShop) {
    listEl.innerHTML = renderCoinUseSectionHtml();
    const resetBtn = $('#bShopResetTest');
    if (resetBtn) resetBtn.style.display = 'none';
    return;
  }
  let html = '';
  if (cat === 'all' || cat === 'j_pass') {
    html += renderRoyalPassSectionHtml();
  }
  if (cat !== 'jewel_buy' && cat !== 'j_pass') {
    html += renderJewelExchangeHtml(cat);
  }
  if (cat === 'all' || cat === 'jewel_buy') {
    if (cat === 'all') html += '<div class="shop-sec-h">💳 現金で 💎ジュエル を購入</div>';
    for (const p of SHOP_PACKS) {
      const boughtOnce = !!(p.once && save.shopBought && save.shopBought[p.id]);
      const n = shopQtyFor(p, qty);
      const totalJpy = p.priceJpy * n;
      const featured = p.id === 'j_100' || p.id === 'j_350' || p.id === 'j_1200';
      const chips = ['<span class="shop-chip">💎 ジュエル +' + (p.jewels * n).toLocaleString() + '個</span>'];
      const btnPrice = '¥' + totalJpy.toLocaleString();
      const totalJa = totalJpy >= 10000 ? formatJpyJa(totalJpy) : '';
      let btnLbl = '購入ずみ';
      if (!boughtOnce) {
        if (n > 1) {
          btnLbl = '<small>総額（×' + n + '）</small><b>' + (dev ? '🧪 ' : '') + btnPrice + '</b>' + (totalJa ? '<small>' + totalJa + '</small>' : '');
        } else {
          btnLbl = '<b>' + (dev ? '🧪 ' : '') + btnPrice + '</b>' + (totalJa ? '<small>' + totalJa + '</small>' : '');
        }
      }
      const calcHtml = n > 1
        ? '<div class="shop-calc">単価 ' + formatJpyFull(p.priceJpy) + ' × ' + n + '個 ＝ <b>総額 ' + formatJpyFull(totalJpy) + '</b></div>'
        : '';
      html +=
        '<div class="shop-card' + (p.vip ? ' vip' : featured ? ' featured' : '') + (boughtOnce ? ' bought' : '') + '">' +
          '<div class="shop-ico">' + p.e + '</div>' +
          '<div class="shop-mid">' +
            '<div class="shop-top"><span class="shop-name">' + p.n + '</span><span class="shop-tag">' + p.tag + '</span>' + (n > 1 ? '<span class="shop-qty-badge">×' + n + '</span>' : '') + '</div>' +
            '<div class="shop-items">' + chips.join('') + '</div>' +
            calcHtml +
            '<div class="shop-desc">' + p.desc + '</div>' +
          '</div>' +
          '<button type="button" class="shop-buy' + (n > 1 ? ' multi' : '') + '" data-pack="' + p.id + '"' + (boughtOnce ? ' disabled' : '') + '>' + btnLbl + '</button>' +
        '</div>';
    }
  }
  listEl.innerHTML = html;
  const resetBtn = $('#bShopResetTest');
  if (resetBtn) {
    const hasBought = dev && ((save.shopBought && Object.keys(save.shopBought).length > 0) || (typeof hasRoyalPass === 'function' && hasRoyalPass()));
    resetBtn.style.display = hasBought ? 'block' : 'none';
  }
}
function drawSkinPrev(cv, t) {
  const S = 120;
  if (cv.width !== Math.round(S * dpr)) { cv.width = cv.height = Math.round(S * dpr); }
  const g = cv.getContext('2d'), bob = -Math.abs(Math.sin(t * 4)) * 4;
  g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, S, S);
  g.fillStyle = 'rgba(120,60,90,.15)'; ell(g, 60, 112, 34, 5); g.fill();
  g.save(); g.translate(56, 88 + bob);
  drawAntShape(g, 28, 10, 0, Math.floor(t * 8) & 3, G.skPrev || save.skin);
  g.restore();
}

/* ================= UI ================= */
// 上に出るひとことヒント：[何手目から, 何手目まで, 文]。チュートリアル中は出さない
const TIPS = {
  1: [[3, 9, '🌸 外側から運んで、まんなかのきいろも運ぼう！']],
  2: [[3, 9, '🐥 外側をあけると、スロットの「z」箱が自動で動くよ！']],
  3: [[1, 9, '🐟 3列から外側の箱を選んで運ぼう！']],
  4: [[0, 4, '🍓 ここから本格パズル！奥の箱の先置きも使えるよ']],
  5: [[0, 4, '💤 のおやすみ箱が5つたまると渋滞ストップ！']],
  6: [[0, 3, '⏪ 渋滞しても「もどす」で一気に戻れるよ']]
};
const hudCache = { lv: '', st: '', name: '', left: '', w: '', dis: null, coin: -1 };
function updateHUD() {
  G.hudDirty = false;
  if (!G.level) return;
  const isCustom = !!(G.level && G.level.custom);
  const pos = isCustom ? 1 : posOf(G.levelId), st = starsAt(pos);
  const lv = isCustom ? 'オリジナル' : 'STAGE ' + pos, stars = isCustom ? '🎨' : '★'.repeat(st) + '☆'.repeat(5 - st);
  const name = (!G.level.name || G.level.name === '-' || G.level.name === '—') ? '❓ なにができるかな？' : G.level.name;
  const left = '🍬 のこり ' + G.vleft;
  const dis = !G.undo.length;
  const coin = runEarnedCoins(G.run);
  if (hudCache.lv !== lv) { hudCache.lv = lv; $('#lvNum').textContent = lv; }
  if (hudCache.st !== stars) { hudCache.st = stars; $('#lvStars').textContent = stars; }
  if (hudCache.name !== name) { hudCache.name = name; $('#lvName').textContent = name; }
  if (hudCache.left !== left) { hudCache.left = left; $('#leftTxt').textContent = left; }
  if (hudCache.dis !== dis) { hudCache.dis = dis; $('#bUndo').disabled = dis; }
  if (hudCache.coin !== coin) { const up = hudCache.coin >= 0 && coin > hudCache.coin; hudCache.coin = coin; updateCoins(up); }
}
function updateTimer() {
  const R = G.run, el = $('#timeTxt'), bar = $('#progBar');
  if (!R || !G.par) return;
  const frozen = !!(G.skill && G.skill.freezeT > 0);
  const sec = Math.floor(R.time), key = (R.started ? sec : -2) * 2 + (frozen ? 1 : 0);
  if (key === G.timerShown) return;
  G.timerShown = key;
  if (!R.started) {
    el.innerHTML = '⏱ タップでスタート　<b>★★★</b> ' + G.par[0] + '秒以内';
    if (bar) { bar.className = 's3'; bar.style.width = '100%'; }
    return;
  }
  const st = timeStars(R.time, G.par), lim = st === 3 ? G.par[0] : st === 2 ? G.par[1] : 0;
  el.innerHTML = (frozen ? '<b style="color:#1b9ce2">❄️ STOP</b> ' : '⏱ ') + sec + '秒　<b class="s' + st + '">' + '★'.repeat(st) + '</b>' + (lim ? ' あと' + Math.max(0, lim - sec) + '秒' : ' ゆっくりでOK');
  if (bar) {
    const pct = st === 3 ? Math.max(0, (G.par[0] - sec) / Math.max(1, G.par[0])) * 100
      : st === 2 ? Math.max(0, (G.par[1] - sec) / Math.max(1, G.par[1] - G.par[0])) * 100 : 0;
    bar.className = 's' + st;
    bar.style.width = pct.toFixed(1) + '%';
  }
}
const tipState = { msg: '', timer: 0, lockUntil: 0, deferTimer: 0, bound: false };
// プレイ中のトースト・マイクロガイド・ヒント・コーチは同時に1つだけ表示（2重重なりを防止）
function syncToastSlot() {
  const tEl = $('#toast'), tipEl = $('#tip'), coachEl = $('#afCoach');
  const mgEl = (typeof _mgState !== 'undefined' && _mgState) ? _mgState.el : null;
  const mgActive = !!(typeof _mgState !== 'undefined' && _mgState && _mgState.active && mgEl && mgEl.classList.contains('on'));
  const toastOn = !!(tEl && tEl.classList.contains('show') && !tEl.classList.contains('ov-top'));
  const coachOn = !!(coachEl && !coachEl.hidden && coachEl.classList.contains('is-visible'));
  if (coachEl) coachEl.classList.toggle('suppressed', toastOn || !!G.overlay || !!G.pendingWin);
  if (mgEl) mgEl.classList.toggle('suppressed', toastOn || coachOn || !!G.overlay || !!G.pendingWin);
  if (tipEl) tipEl.classList.toggle('suppressed', toastOn || coachOn || mgActive || !!G.overlay || !!G.pendingWin || !!G.pendingJam || (typeof Tut !== 'undefined' && Tut.blocking && Tut.blocking()));
}
function foldTip(fold) {
  const el = $('#tip');
  clearTimeout(tipState.timer); tipState.timer = 0;
  if (!tipState.msg) { el.classList.remove('show', 'fold'); el.textContent = ''; syncToastSlot(); return; }
  el.classList.add('show');
  el.classList.toggle('fold', fold);
  el.textContent = fold ? '💡' : tipState.msg;
  if (!fold && !G.overlay) {
    tipState.timer = setTimeout(() => foldTip(true), 5000);
  }
  syncToastSlot();
}
function updateTip() {
  const el = $('#tip'), pos = posOf(G.levelId), list = TIPS[pos] || [], m = G.moves.length;
  if (!tipState.bound) {
    tipState.bound = true;
    el.addEventListener('click', () => {
      if (!tipState.msg) return;
      tipState.lockUntil = 0;
      foldTip(!el.classList.contains('fold'));
    });
  }
  let msg = '';
  if (!Tut.gameBusy() && !G.pendingWin && !G.pendingJam) {
    for (const [a, b, s] of list) if (m >= a && m < b) { msg = s; break; }
    if (!msg && hasHoldPreview() && !save.flags.lp && pos >= 3 && m >= 1 && m < 5) {
      msg = '💡 箱を「長押し」すると、届くキャンディが光って数がわかるよ！';
    }
  }
  const changed = msg !== tipState.msg;
  // 読み終わる前に手数進行で即切り替わらないよう、最低4.0秒は現在のヒントを維持（クリア確定時は即消去）
  if (changed && msg && tipState.msg && !el.classList.contains('fold') && !Tut.gameBusy() && G.rt < tipState.lockUntil) {
    clearTimeout(tipState.deferTimer);
    tipState.deferTimer = setTimeout(() => { tipState.deferTimer = 0; updateTip(); }, Math.max(200, Math.ceil((tipState.lockUntil - G.rt) * 1000) + 60));
    return;
  }
  clearTimeout(tipState.deferTimer); tipState.deferTimer = 0;
  tipState.msg = msg;
  if (!msg) { tipState.lockUntil = 0; foldTip(false); return; }
  if (changed) {
    tipState.lockUntil = G.rt + 4.0;
    foldTip(false);
  } else if (!el.classList.contains('fold') && !tipState.timer && !G.overlay) {
    tipState.timer = setTimeout(() => foldTip(true), 5000);
  }
  syncToastSlot();
}
let toastTimer = 0;
function toast(msg, ms) {
  const t = $('#toast');
  t.classList.toggle('ov-top', !!G.overlay);
  t.textContent = msg; t.classList.add('show');
  syncToastSlot();
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    t.classList.remove('show');
    syncToastSlot();
  }, ms || 2200);
}
function startPlay() {
  if (typeof Sound !== 'undefined' && Sound.unlock) Sound.unlock();
  if (G.loading) { showOv('load'); return; }
  const runWithPrep = (targetId, launch) => {
    const pos = posOf(targetId);
    if (pos >= 15 && !G.firstSim) {
      const art = getArt(targetId);
      const pk = perks();
      const freeU = hasUndoSub() ? '♾️パス' : ((pk.freeUndo || 1) + '回');
      const fevPct = Math.min(85, Math.round((save.feverG || 0) * 100) + Math.min(25, (G.streak || 0) * 5));
      const starLbl = pos >= 24 ? '★5 むずかしい' : '★4 ちょいむず';
      openPrepSheet({
        badge: '🔥 ' + starLbl,
        title: 'Lv.' + pos + (art ? (save.cleared[targetId] ? '「' + art.n + '」' : '「' + art.theme + '」の絵') : ''),
        sub: art ? ('盤面 ' + art.W + '×' + art.H + ' ｜ じっくり先読みして挑もう！') : 'じっくり先読みして挑もう！',
        stats: [['📐 盤面', art ? (art.W + '×' + art.H) : '特大'], ['↶ 無料もどす', freeU], ['🔥 開始FEVER', fevPct + '%']]
      }, launch);
      return;
    }
    launch();
  };
  if (G.clearShown || !G.level || (G.run && G.run.done)) {
    const targetId = G.firstSim ? idAt(1) : save.level;
    runWithPrep(targetId, () => {
      spendHeartForPlay({ id: targetId }, () => {
        G.reveal = null; G.clearTok++;
        loadLevel(targetId, { icon: '🐜' });
      });
    });
    return;
  }
  const resumeStage = () => {
    const finish = () => { G.lastTapT = G.rt; hideOv(); updateTip(); };
    if (G.overlay && !G.auto && window.AF_FX && typeof window.AF_FX.playStageIris === 'function') {
      window.AF_FX.playStageIris(finish, { icon: '🐜' });
    } else {
      finish();
    }
  };
  if (!G.heartPaid && !(G.level && G.level.custom)) {
    runWithPrep(G.levelId, () => {
      spendHeartForPlay({ id: G.levelId }, () => {
        G.heartPaid = true;
        resumeStage();
      });
    });
    return;
  }
  resumeStage();
}
function findSolvableUndo() {
  const n = G.undo.length, sol = G.level.solution;
  if (!n) return -1;
  let k = 0;
  while (k < n && k < sol.length && G.moves[k] === sol[k]) k++;
  k = Math.min(k, n - 1);
  const t0 = Date.now();
  for (let i = n - 1; i > k; i--) {
    if (Date.now() - t0 > 500) break;
    if (solve(G.undo[i], 80, 15000).path) return i;
  }
  return k;
}
function doUndo() {
  if (G.loading || (G.overlay && G.overlay !== 'jam') || !G.undo.length) return;
  const n = G.undo.length;
  const t = G.overlay === 'jam' && G.rewindTo >= 0 && G.rewindTo < n ? G.rewindTo : findSolvableUndo();
  if (t < 0 || t >= n) return;
  const cnt = n - t;
  const info = payInfo('undo');
  let rescued = false;
  if (!info.ok && G.overlay === 'jam') {
    rescued = true;
  } else if (!pay('undo')) {
    return;
  }
  G.rewindTok++;
  G.s = G.undo[t]; G.undo.length = t; G.moves.length = t; G.queued = null;
  if (G.run) G.run.undos++;
  if (G.royalReq && !G.royalReq.done && !G.royalReq.failed && G.royalReq.type === 'noassist') failRoyalRequest();
  resetVisual(); hideOv(); Sound.undo(); haptic(10); updateTip();
  toast(rescued ? '🐜 ありんこ応援レスキュー！解ける盤面までもどしたよ✨' : cnt > 1 ? '⏪ 解ける盤面（' + cnt + '手まえ）までもどしたよ！' : '⏪ 解ける盤面までもどしたよ！', 2400);
}
function doRetry() {
  if (G.loading || (G.overlay && G.overlay !== 'jam')) return;
  const isCustom = !!(G.level && G.level.custom && G.customArt && window.AF_loadCustomLevel);
  const retryOpts = {
    daily: !!(G.dailyChallenge && G.dailyChallenge.levelId === G.levelId),
    rival: !!(G.rivalChallenge && G.rivalChallenge.levelId === G.levelId),
    exp: !!(G.expedition && G.expedition.active)
  };
  const freeRetry = isCustom || !G.moves || G.moves.length <= 1;
  const runRetry = () => {
    spendHeartForPlay({ id: G.levelId, free: freeRetry }, () => {
      hideOv();
      if (isCustom) window.AF_loadCustomLevel(G.customArt);
      else loadLevel(G.levelId, retryOpts);
      Sound.undo();
    });
  };
  if (G.overlay === 'jam' || !G.moves || G.moves.length <= 2) {
    runRetry();
    return;
  }
  confirmSpend({
    title: '⟳ やりなおし',
    desc: 'このステージを最初からやり直します。いままでの手数はリセットされます。',
    costText: freeRetry ? '消費：なし（むりょう）' : '消費：❤️ ハート1こ',
    okLabel: 'やりなおす！'
  }, () => {
    if (G.loading || (G.overlay && G.overlay !== 'jam')) return;
    runRetry();
  });
}
function doHint() {
  if (G.overlay || G.pendingWin || G.loading || !G.s) return;
  const dRule = G.dailyChallenge && G.dailyChallenge.levelId === G.levelId ? G.dailyChallenge.rule : null;
  if (dRule && dRule.id === 'nohint') {
    Sound.deny(); haptic(18);
    toast('🧠 本日は「純パズル道場」ルールのためヒント封印中！自力クリアで報酬+40%✨', 3000);
    return;
  }
  if (G.hintCol >= 0) {
    if (G.s.heads[G.hintCol] < G.s.cols[G.hintCol].length) G.tapFlash = { c: headBox(G.s, G.hintCol).c, t0: G.rt };
    toast('💡 光っている箱がおすすめだよ');
    return;
  }
  const sol = G.level.solution;
  let j = -1;
  if (followsSolution() && G.moves.length < sol.length) j = sol[G.moves.length];
  else {
    const r = solve(G.s, 400, 40000);
    if (r.path && r.path.length) j = r.path[0];
    else if (!r.aborted) {
      toast('この局面からはクリアできないよ。↶で戻そう（コインは使ってないよ）', 2800);
      const b = $('#bUndo'); b.classList.remove('flash'); void b.offsetWidth; b.classList.add('flash');
      return;
    } else { toast('読み切れなかったよ。少し戻して別の順番を試そう（コインは使ってないよ）', 2600); return; }
  }
  if (!pay('hint')) return;
  G.hintCol = j;
  if (G.s.heads[j] < G.s.cols[j].length) G.tapFlash = { c: headBox(G.s, j).c, t0: G.rt };
  if (G.run) G.run.hints++;
  if (G.royalReq && !G.royalReq.done && !G.royalReq.failed && G.royalReq.type === 'noassist') failRoyalRequest();
  Sound.nice(); haptic(10);
  toast('💡 光っている箱がおすすめだよ！');
}
function doScan() {
  if (G.overlay || G.pendingWin || G.loading || !G.s) return;
  if (G.scanId === G.levelId) { toast('🔍 このステージでは解放済みだよ！'); return; }
  const info = payInfo('scan');
  if (!info.ok) { pay('scan'); return; }
  const activate = () => {
    if (G.overlay || G.pendingWin || G.loading || !G.s) return;
    if (!pay('scan')) return;
    G.scanId = G.levelId;
    G.hc = null;
    Sound.nice(); haptic(12);
    refreshPrices();
    toast('🔍 全部運べる箱が光るよ！（このステージ中）', 2600);
  };
  if (save.scanT > 0) { activate(); return; }
  confirmSpend({
    title: '🔍 全部運べる',
    desc: 'いま1列まるごと全部のアリを運べる箱が光ってわかるようになります。（このステージ中ずっと有効）',
    cost: info.cost,
    okLabel: '解放する！'
  }, activate);
}
function updateSkillBtn() {
  const b = $('#bSkill');
  if (!b || !G.skill) return;
  const s = SKINS.find(x => x.k === save.skin) || SKINS[0];
  const lv = Math.max(1, skinLv(s.k));
  const pct = G.skill.max > 0 ? Math.min(100, Math.round(100 * G.skill.g / G.skill.max)) : 0;
  const ready = G.skill.g >= G.skill.max;
  $('#skBtnIco').textContent = s.e;
  $('#skBtnLv').textContent = s.k === 'none' ? 'スキル' : 'SLv.' + lv;
  $('#skBtnPct').textContent = ready ? 'OK!' : pct + '%';
  $('#skFill').style.width = pct + '%';
  b.classList.toggle('ready', ready);
}
function calcSkillMax(pNeed, total) {
  return total ? Math.min(pNeed, Math.max(10, Math.round(total * 0.35))) : pNeed;
}
function addSkillCharge(n) {
  if (!G.skill || G.skill.g >= G.skill.max) return;
  if (G.skill.boostT > 0 || G.skill.freezeT > 0) return;
  G.skill.g = Math.min(G.skill.max, G.skill.g + (n || 1));
  updateSkillBtn();
}
function skillAutoPlace(count) {
  let placed = 0;
  for (let k = 0; k < count; k++) {
    if (!G.s || G.pendingWin || G.s.boxes.length >= SLOT_COUNT) break;
    let j = -1;
    const sol = G.level && G.level.solution;
    if (sol && followsSolution() && G.moves.length < sol.length) j = sol[G.moves.length];
    else {
      const r = solve(G.s, 220, 20000);
      if (r.path && r.path.length) j = r.path[0];
      else {
        const hs = headsOf(G.s);
        if (hs.length) j = hs[0];
      }
    }
    if (j >= 0) {
      const tx = trayX(j), ty = trayHeadY;
      addSkillFx({ kind: 'ring', x: tx, y: ty, r0: headSize * 0.25, r1: headSize * 1.15, col: '#ff7eb3', fill: '#ff7eb3', lw: 5, dur: 0.52, delay: k * 0.1 });
      onTapCol(j);
      placed++;
    } else break;
  }
  return placed;
}
function skillDeliverFromSlots(maxCount) {
  if (!G.s || !G.s.boxes.length) return 0;
  let delivered = 0;
  const W = G.s.W, H = G.s.H;
  const hitSlots = new Set();
  for (let bi = G.s.boxes.length - 1; bi >= 0 && delivered < maxCount; bi--) {
    const b = G.s.boxes[bi];
    const vb = G.vboxes.find(v => v.id === b.id);
    const sIdx = vb ? vb.slot : bi;
    const sx = slotX(sIdx), sy = slotY;
    for (let i = 0; i < G.s.grid.length && b.rem > 0 && delivered < maxCount; i++) {
      if (G.s.grid[i] !== b.c) continue;
      G.s.grid[i] = -1; G.s.left--; b.rem--;
      if (G.vgrid[i] >= 0) { G.vgrid[i] = -1; G.vver++; G.vleft--; eraseCell(i); G.boardSoft = true; }
      if (G.pgrid && G.pgrid[i] >= 0) { G.pgrid[i] = -1; G.pver++; }
      if (vb) { vb.picked++; vb.dispatched++; }
      const x = i % W, y = (i - x) / W, w = toW(x + 1, y + 1);
      hitSlots.add(sIdx);
      const dly = Math.min(0.28, delivered * 0.035);
      addSkillFx({ kind: 'beam', x0: sx, y0: sy, x1: w.x, y1: w.y, col: HEX[b.c], lw: 5, dur: 0.34, delay: dly });
      addSkillFx({ kind: 'fly', x0: w.x, y0: w.y, x1: nestX, y1: nestY, ci: b.c, col: HEX[b.c], sz: Math.max(15, cs * 1.05), arc: -42, dur: 0.56, delay: dly });
      for (let p = 0; p < 5; p++) G.parts.push({ x: w.x, y: w.y, vx: (Math.random() - 0.5) * 180, vy: -Math.random() * 140 - 30, life: 0, max: 0.45, col: HEX[b.c], s: Math.max(2.5, antPx * 0.18), star: p === 0 });
      if (G.run) {
        G.run.candies++; G.run.food += G.fever.t > 0 ? 2 : 1;
        if (G.gold.has(i)) { G.gold.delete(i); G.run.gold++; }
      }
      delivered++;
    }
    if (b.rem <= 0) {
      if (vb) vb.logicalDone = true;
      G.waitIds.delete(b.id);
      G.s.boxes.splice(bi, 1);
    }
  }
  hitSlots.forEach(si => addSkillFx({ kind: 'ring', x: slotX(si), y: slotY, r0: slotSize * 0.3, r1: slotSize * 1.15, col: '#ffd23f', fill: '#ffd23f', lw: 4.5, dur: 0.5 }));
  if (delivered > 0) {
    G.solDirty = true;
    G.nestBounce = 1;
    const ev = [];
    resolve(G.s, ev);
    for (const e of ev) {
      const vb = G.vboxes.find(v => v.id === e.id);
      if (!vb) continue;
      if (e.type === 'assign') vb.queue.push(...e.cells);
      else if (e.type === 'done') vb.logicalDone = true;
    }
    G.rc = reachableCounts(G.s); G.hc = null; G.boardDirty = true; G.hudDirty = true;
    if (G.s.left === 0) { G.pendingWin = true; if (G.run) G.run.done = true; }
    else G.pendingJam = isJam(G.s);
  }
  return delivered;
}
function skillAddGold(count) {
  if (!G.s) return 0;
  const W = G.s.W, cand = [];
  for (let i = 0; i < G.s.grid.length; i++) if (G.s.grid[i] >= 0 && !G.gold.has(i)) cand.push(i);
  let added = 0;
  while (cand.length && added < count) {
    const idx = Math.floor(Math.random() * cand.length);
    const cell = cand.splice(idx, 1)[0];
    G.gold.add(cell);
    const x = cell % W, y = (cell - x) / W, w = toW(x + 1, y + 1);
    const dly = added * 0.06;
    addSkillFx({ kind: 'fly', x0: w.x, y0: Math.max(8, oy - 24), x1: w.x, y1: w.y, ico: '✨', col: '#ffd23f', sz: 18, arc: 0, dur: 0.36, delay: dly });
    addSkillFx({ kind: 'ring', x: w.x, y: w.y, r0: cs * 0.3, r1: cs * 2.1, col: '#ffd23f', fill: '#ffd23f', lw: 4, dur: 0.55, delay: dly + 0.28 });
    added++;
  }
  if (added > 0) G.boardDirty = true;
  return added;
}
function doMainSkill() {
  if (G.overlay || G.pendingWin || G.loading || !G.s || !G.skill) return;
  const s = SKINS.find(x => x.k === save.skin) || SKINS[0];
  const sk = getSkinSkill(s.k);
  if (G.skill.g < G.skill.max) {
    toast(s.e + ' ' + sk.name + '（SLv.' + sk.lv + '）：' + sk.puzzleDesc + ' [' + G.skill.g + '/' + G.skill.max + ']', 2400);
    return;
  }
  G.skill.g = 0;
  updateSkillBtn();
  if (G.run && !G.run.started) { G.run.started = true; G.timerShown = -9; }
  const lv = sk.lv, cx = bcx(), cy = oy + G.s.H * cs * 0.5;
  Sound.fever(); haptic(22);
  const r = canvas.getBoundingClientRect();
  Fx.burst(r.left + cx, r.top + cy, 45, 340, ['star', 'conf', 'dot']);
  const effs = [];
  let bCol = '#ffd23f';
  const fxFeverOrb = (txt) => {
    for (let k = 0; k < 3; k++) addSkillFx({ kind: 'fly', x0: cx + (k - 1) * 24, y0: cy, x1: cx, y1: Math.max(8, oy - cs - 4), ico: '🔥', col: '#ff7a3d', sz: 18, arc: -18, dur: 0.52, delay: k * 0.06 });
    popup(txt, cx, Math.max(26, oy - cs + 14), '#ff9a3c', true);
  };
  const fxFoodOrb = (n) => {
    for (let k = 0; k < 3; k++) addSkillFx({ kind: 'fly', x0: cx + (k - 1) * 20, y0: cy, x1: nestX, y1: nestY, ico: '🍬', col: '#ff85b3', sz: 16, arc: -30, dur: 0.54, delay: k * 0.07 });
    popup('🍬 食べ物 +' + n, nestX, nestY - nestR * 1.4, '#ff85b3');
  };
  switch (sk.type) {
    case 'sweepH': {
      bCol = '#ff7eb3';
      addSkillFx({ kind: 'sweepH', col: 'rgba(255,140,200,0.88)', dur: 0.58 });
      const del = skillDeliverFromSlots(2 + lv);
      if (del > 0) effs.push('📦 ' + del + 'こ即おとどけ');
      else { const pl = skillAutoPlace(1); if (pl > 0) effs.push('✨ 箱' + pl + 'つ自動セット'); }
      const bSec = 3 + Math.floor(lv * 0.6);
      G.skill.boostT = Math.max(G.skill.boostT, bSec);
      effs.push('⚡ 加速 ' + bSec + '秒');
      break;
    }
    case 'burst': {
      bCol = '#ff9a3c';
      addSkillFx({ kind: 'ring', x: cx, y: cy, r0: 14, r1: Math.max(G.s.W, G.s.H) * cs * 0.72, col: '#ff9a3c', fill: '#ffd23f', lw: 7, dur: 0.55 });
      const del = skillDeliverFromSlots(3 + lv * 2);
      if (del > 0) effs.push('📦 ' + del + 'こ即おとどけ');
      else { const pl = skillAutoPlace(1); if (pl > 0) effs.push('✨ 箱1つ自動セット'); }
      if (G.fever.t <= 0) {
        const addG = 0.25 + lv * 0.08;
        G.fever.g += addG;
        if (G.fever.g >= 1) { startFever(); fxFeverOrb('🔥 FEVER突入！'); effs.push('🔥 FEVER突入'); }
        else { fxFeverOrb('🔥 FEVER +' + Math.round(addG * 100) + '%'); effs.push('🔥 FEVER +' + Math.round(addG * 100) + '%'); }
      }
      break;
    }
    case 'cross': {
      bCol = '#ffd23f';
      addSkillFx({ kind: 'cross', col: '#ffd23f', dur: 0.58 });
      const ga = skillAddGold(1 + lv);
      if (ga > 0) effs.push('✨ 金キャンディ +' + ga);
      const del = skillDeliverFromSlots(2 + lv * 2);
      if (del > 0) effs.push('📦 ' + del + 'こ即おとどけ');
      else { const pl = skillAutoPlace(1); if (pl > 0) effs.push('✨ 箱1つ自動セット'); }
      break;
    }
    case 'color': {
      bCol = '#38d8ff';
      addSkillFx({ kind: 'ring', x: cx, y: cy, r0: 12, r1: Math.max(G.s.W, G.s.H) * cs * 0.7, col: '#38d8ff', lw: 6, dur: 0.55 });
      const pl = skillAutoPlace(lv >= 4 ? 2 : 1);
      if (pl > 0) effs.push('✨ 箱' + pl + 'つ自動セット');
      if (lv >= 3 && G.scanId !== G.levelId) {
        G.scanId = G.levelId; G.hc = null; refreshPrices();
        addSkillFx({ kind: 'scanSweep', dur: 0.75 });
        effs.push('🔍 全スキャン解放');
      }
      break;
    }
    case 'bomb': {
      bCol = '#ff6b6b';
      addSkillFx({ kind: 'ring', x: cx, y: cy, r0: 10, r1: Math.max(G.s.W, G.s.H) * cs * 0.75, col: '#ff6b6b', fill: '#ff9a3c', lw: 8, dur: 0.52 });
      const pl = skillAutoPlace(lv >= 3 ? 2 : 1);
      if (pl > 0) effs.push('✨ 箱' + pl + 'つ自動セット');
      if (G.fever.t <= 0) {
        const addG = 0.2 + lv * 0.1;
        G.fever.g += addG;
        if (G.fever.g >= 1) { startFever(); fxFeverOrb('🔥 FEVER突入！'); effs.push('🔥 FEVER突入'); }
        else { fxFeverOrb('🔥 FEVER +' + Math.round(addG * 100) + '%'); effs.push('🔥 FEVER +' + Math.round(addG * 100) + '%'); }
      }
      break;
    }
    case 'transform': {
      bCol = '#ff85b3';
      addSkillFx({ kind: 'ring', x: cx, y: cy, r0: 10, r1: Math.max(G.s.W, G.s.H) * cs * 0.65, col: '#ff85b3', fill: '#ffe0ef', lw: 6, dur: 0.52 });
      const del = skillDeliverFromSlots(3 + lv * 2);
      if (del > 0) effs.push('📦 ' + del + 'こ即おとどけ');
      else { const pl = skillAutoPlace(1); if (pl > 0) effs.push('✨ 箱1つ自動セット'); }
      const fAdd = lv * 4;
      if (G.run) { G.run.food += fAdd; fxFoodOrb(fAdd); effs.push('🍬 食べ物 +' + fAdd); }
      break;
    }
    case 'freeze': {
      bCol = '#48d0ff';
      const fSec = 4 + lv * 2;
      G.skill.freezeT = Math.max(G.skill.freezeT, fSec);
      G.skill.boostT = Math.max(G.skill.boostT, fSec);
      G.timerShown = -9;
      addSkillFx({ kind: 'ring', x: cx, y: cy, r0: 12, r1: Math.max(G.s.W, G.s.H) * cs * 0.85, col: '#48d0ff', fill: '#a6ecff', lw: 7, dur: 0.65 });
      popup('❄️ 時間ストップ＆加速 ' + fSec + '秒！', cx, cy - cs * 1.2, '#48d0ff', true);
      effs.push('❄️ 時間ストップ ' + fSec + '秒', '⚡ 加速 ' + fSec + '秒');
      break;
    }
    case 'timePlus': {
      bCol = '#3cd6a8';
      const tCut = 2 + lv, fAdd = lv * 5;
      if (G.run) { G.run.time = Math.max(0, G.run.time - tCut); G.run.food += fAdd; G.timerShown = -9; }
      for (let k = 0; k < 2; k++) addSkillFx({ kind: 'fly', x0: cx + (k ? 18 : -18), y0: cy, x1: cx, y1: 6, ico: '⏱️', col: '#3cd6a8', sz: 18, arc: -20, dur: 0.55, delay: k * 0.08 });
      popup('⏱ -' + tCut + '秒！', cx, Math.max(30, oy + cs), '#3cd6a8', true);
      fxFoodOrb(fAdd);
      effs.push('⏱ タイム -' + tCut + '秒', '🍬 食べ物 +' + fAdd);
      break;
    }
    case 'fever': {
      bCol = '#ff6f3c';
      addSkillFx({ kind: 'ring', x: cx, y: cy, r0: 14, r1: Math.max(G.s.W, G.s.H) * cs * 0.8, col: '#ff6f3c', fill: '#ffd23f', lw: 7, dur: 0.58 });
      if (G.fever.t > 0) {
        const ext = lv + 1;
        G.fever.t += ext;
        fxFeverOrb('🔥 FEVER +' + ext + '秒！');
        effs.push('🔥 FEVER延長 +' + ext + '秒');
      } else {
        startFever(); G.fever.t += Math.max(0, lv - 1);
        fxFeverOrb('🔥 FEVER 突入！');
        effs.push('🔥 FEVER即突入！');
      }
      break;
    }
    case 'goldRush': {
      bCol = '#ffd23f';
      const ga = skillAddGold(2 + lv);
      const bonus = 15 + lv * 10;
      save.coins += bonus; persist(); updateCoins(true);
      for (let k = 0; k < 4; k++) addSkillFx({ kind: 'fly', x0: cx + (k - 1.5) * 18, y0: cy, x1: CW - 36, y1: 12, ico: '🪙', col: '#ffd23f', sz: 17, arc: -26, dur: 0.58, delay: k * 0.06 });
      popup('🪙 +' + bonus + ' コイン！', cx, cy - cs * 1.1, '#ffd23f', true);
      if (ga > 0) effs.push('✨ 金キャンディ +' + ga);
      effs.push('🪙 コイン +' + bonus);
      break;
    }
    default: {
      bCol = '#ff8fb3';
      addSkillFx({ kind: 'ring', x: cx, y: cy, r0: 12, r1: Math.max(G.s.W, G.s.H) * cs * 0.68, col: '#ff8fb3', lw: 6, dur: 0.5 });
      const pl = skillAutoPlace(lv >= 4 ? 2 : 1);
      if (pl > 0) effs.push('✨ 箱' + pl + 'つ自動セット');
      const fAdd = lv * 4;
      if (G.run) { G.run.food += fAdd; fxFoodOrb(fAdd); effs.push('🍬 食べ物 +' + fAdd); }
      break;
    }
  }
  const effTxt = effs.join(' ／ ');
  G.skillBanner = { title: s.e + ' ' + sk.name + '！', sub: effTxt, col: bCol, t0: G.rt, dur: 2.0 };
  toast('⚡ ' + s.e + ' ' + sk.name + (effTxt ? '：' + effTxt : ' 発動！'), 2400);
}
let albumRenderTok = 0;
const albumCvCache = new Map();
function openAlbum(fromTitle) {
  G.fromTitle = fromTitle;
  const ah = $('#bAlbumHome'); if (ah) ah.style.display = fromTitle ? 'none' : 'block';
  const grid = $('#albumGrid'), fresh = new Set(save.newArts), tok = ++albumRenderTok;
  const frag = document.createDocumentFragment(), deferred = [];
  let drawnUncached = 0;
  for (let pos = 1; pos <= TOTAL; pos++) {
    const id = idAt(pos), btn = document.createElement('button'), cleared = !!save.cleared[id], open = isOpen(id);
    btn.className = 'al' + (open ? '' : ' locked');
    if (open) {
      const ck = id + '|' + (cleared ? 1 : 0) + '|' + dpr;
      let cv = albumCvCache.get(ck);
      const art = getArt(id);
      if (!cv) {
        cv = document.createElement('canvas');
        cv.style.width = cv.style.height = '64px';
        if (hasThumbCached(art, 64, !cleared) || drawnUncached < 16) {
          if (!hasThumbCached(art, 64, !cleared)) drawnUncached++;
          drawThumb(cv, art, 64, !cleared);
          albumCvCache.set(ck, cv);
        } else {
          deferred.push([cv, art, !cleared, ck]);
        }
      }
      btn.appendChild(cv);
      const sp = document.createElement('span');
      sp.textContent = pos + '. ' + art.name;
      btn.appendChild(sp);
      if (cleared) {
        const b = save.best[id], s = b ? b.s : 1, bs = document.createElement('small');
        bs.className = 'bs'; bs.textContent = '★'.repeat(s) + '☆'.repeat(3 - s);
        btn.appendChild(bs);
      }
      if (fresh.has(id)) { const n = document.createElement('i'); n.className = 'new'; n.textContent = 'NEW'; btn.appendChild(n); }
      btn.addEventListener('click', () => cleared ? openView(id) : spendHeartForPlay({ id }, () => { loadLevel(id); }));
    } else btn.innerHTML = '<div class="q">🔒</div><span>' + pos + '</span>';
    frag.appendChild(btn);
  }
  grid.innerHTML = '';
  grid.appendChild(frag);
  if (deferred.length) {
    let idx = 0;
    const step = () => {
      if (tok !== albumRenderTok || G.overlay !== 'album') return;
      const t0 = performance.now();
      while (idx < deferred.length && (performance.now() - t0 < 8 || idx % 6 !== 0)) {
        const d = deferred[idx++];
        drawThumb(d[0], d[1], 64, d[2]);
        albumCvCache.set(d[3], d[0]);
      }
      if (idx < deferred.length) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
  const got = gotCount();
  $('#albumSum').textContent = 'あつめた絵：' + got + ' / ' + TOTAL + ' 枚　⭐' + totalStars() + ' / ' + TOTAL * 3;
  $('#albumSumBar').style.width = (100 * got / TOTAL) + '%';
  save.newArts = []; persist(); updateBadge();
  showOv('album');
}
function updateStageTalkHud() {
  const el = $('#lvTalkSub');
  if (!el) return;
  if (!G.level || G.level.custom) { el.style.display = 'none'; return; }
  const all = stageTalkList(G.level.name);
  if (!all.length) { el.style.display = 'none'; return; }
  let seen = 0;
  for (const s of all) if (seenTalkSet.has(s)) seen++;
  const pct = Math.round(100 * seen / all.length);
  el.style.display = '';
  el.textContent = '💬' + seen + '/' + all.length + '(' + pct + '%)' + (seen === all.length ? '🎉' : '');
}
function stageTalkList(name) {
  const o = (typeof TALK_STAGE !== 'undefined' && TALK_STAGE[name]) || null;
  if (!o) return [];
  const out = [], seen = new Set();
  for (const k of ['hi', 'p', 'c', 'j', 'q']) {
    const arr = o[k];
    if (!Array.isArray(arr)) continue;
    for (const s of arr) {
      if (s && !seen.has(s)) { seen.add(s); out.push(s); }
    }
  }
  return out;
}
function openView(id) {
  const art = getArt(id), cv = $('#viewCv'), S = Math.round(Math.min(innerWidth * 0.72, 300)), b = save.best[id];
  $('#viewName').textContent = art.name;
  drawThumb(cv, art, S, false);
  $('#viewInfo').textContent = 'Lv.' + posOf(id) + '・' + art.theme + '・' + art.W + '×' + art.H + (b ? '・ベスト ' + b.t + '秒 ' + '★'.repeat(b.s) : '');
  const vb = $('#viewTalkBox');
  if (vb) {
    const allTalks = stageTalkList(art.name);
    if (allTalks.length) {
      const seenList = allTalks.filter(s => seenTalkSet.has(s));
      const liked = loadTalkLikes();
      const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
      const chips = seenList.map(s => {
        const isOn = liked.has(s);
        return '<span class="restalk-chip"><span>「' + esc(s) + '」</span><button type="button" class="restalk-like' + (isOn ? ' on' : '') + '" data-talk="' + esc(s) + '">' + (isOn ? '♥ いいね' : '♡') + '</button></span>';
      }).join('');
      const left = allTalks.length - seenList.length;
      vb.innerHTML =
        '<div class="restalk-h"><span>💬 このステージのセリフ（' + seenList.length + '/' + allTalks.length + '）</span><span>' + (left ? 'あと ' + left + 'こ' : '🎉 コンプ！') + '</span></div>' +
        (chips ? '<div class="restalk-list">' + chips + '</div>' : '<p class="fine" style="margin:2px 0">このステージを遊んでセリフを見つけよう！</p>');
      vb.classList.add('on');
    } else {
      vb.classList.remove('on');
      vb.innerHTML = '';
    }
  }
  G.viewId = id;
  updateViewDecorBtn(id);
  showOv('view');
}
function updateViewDecorBtn(id) {
  const btn = $('#bViewDecor');
  if (!btn) return;
  if (!save.cleared[id]) { btn.style.display = 'none'; return; }
  btn.style.display = '';
  const list = Array.isArray(save.roomArts) ? save.roomArts : [];
  const on = list.indexOf(id) >= 0;
  btn.textContent = on ? '✅ 女王さまのお部屋に飾り中（はずす）' : '🖼️ 女王さまのお部屋に飾る（' + list.length + '/3）';
}

/* ================= チュートリアル（説明する場所だけを照らし、アリさんの吹き出しで教える） =================
   レッスン：LESSONS に「ステップ」を並べる。ステップの mode
     'next'  … 読んだら「つぎへ」（画面のどこをタップしても進む）
     'tap'   … 光っている箱をタップしたら進む（ほかの場所は押せない）
     'hold'  … 光っている箱を長押ししたら進む
     'until' … until() が true になったら進む
   at：照らす場所（関数 か CSSセレクタ）。delay：表示までの秒数。ready()：表示してよいか
   ov：そのレッスンを出す画面（なし＝ゲーム画面）。lv：ステージが変わったら取り消すレッスン */
function cvRect(x, y, w, h) { const r = canvas.getBoundingClientRect(); return { x: r.left + x, y: r.top + y, w, h }; }
function elRect(sel, pad) {
  const e = $(sel);
  if (!e) return null;
  const r = e.getBoundingClientRect();
  if (!r.width || !r.height) return null;
  const p = pad == null ? 6 : pad;
  return { x: r.left - p, y: r.top - p, w: r.width + p * 2, h: r.height + p * 2 };
}
function joinRect(a, b) {
  if (!a) return b;
  if (!b) return a;
  const x = Math.min(a.x, b.x), y = Math.min(a.y, b.y);
  return { x, y, w: Math.max(a.x + a.w, b.x + b.w) - x, h: Math.max(a.y + a.h, b.y + b.h) - y };
}
// ゲーム画面の中で照らす場所
const TR = {
  board: () => G.s ? cvRect(ox - cs - 8, oy - cs - 8, (G.s.W + 2) * cs + 16, (G.s.H + 2) * cs + 16) : null,
  nest: () => cvRect(nestX - nestR * 2.3, nestY - nestR * 1.8, nestR * 4.6, nestR * 3.1),
  tray: () => cvRect(panelL - 2, trayTop - 2, panelR - panelL + 4, CH - trayTop - 4),
  col: j => j >= 0 && G.s ? cvRect(trayX(j) - headSize * 0.64, trayHeadY - headSize * 0.50, headSize * 1.28, headSize * 1.00) : null,
  slots: () => cvRect(slotX(0) - slotSize * 0.8, slotY - slotSize * 0.74, slotX(SLOT_COUNT - 1) - slotX(0) + slotSize * 1.6, slotSize * 1.48),
  slot: i => cvRect(slotX(i) - slotSize * 0.72, slotY - slotSize * 0.95, slotSize * 1.44, slotSize * 1.7),
  waitSlot: () => {
    const vb = G.vslots && G.vslots.find(v => v && !v.logicalDone);
    return vb ? TR.slot(vb.slot) : TR.slots();
  },
  gold: () => {
    if (!G.s) return null;
    const W = G.s.W;
    for (const i of G.gold) {
      if (G.vgrid[i] < 0) continue;
      const s = Math.max(cs * 3, 46), x = ox + (i % W + 0.5) * cs, y = oy + (Math.floor(i / W) + 0.5) * cs;
      return cvRect(x - s / 2, y - s / 2, s, s);
    }
    return null;
  }
};
// チュートリアルで押してほしい箱の列（想定の解き方の次の1手）
function tutCol() {
  if (!G.s || G.pendingWin) return -1;
  const sol = G.level.solution;
  if (followsSolution() && G.moves.length < sol.length) return sol[G.moves.length];
  const h = headsOf(G.s);
  return h.length ? h[0] : -1;
}
function tutHeadBox() {
  const j = tutCol();
  return (j >= 0 && G.s && G.s.heads[j] < G.s.cols[j].length) ? headBox(G.s, j) : null;
}
function tutColName() {
  const b = tutHeadBox();
  return b && COLOR_NAME[b.c] ? COLOR_NAME[b.c] : 'おなじ色';
}
function tutColNum() {
  const b = tutHeadBox();
  return b ? b.n : 0;
}
const tcol = () => TR.col(tutCol());
// ---- プレイを止めない短文マイクロガイド（1回だけ表示・キューで順番表示・タップで次へ/閉じる） ----
const _mgState = { el: null, timer: 0, queue: [], active: false };
function _mgPresentNext() {
  clearTimeout(_mgState.timer); _mgState.timer = 0;
  const tEl = $('#toast');
  const toastBusy = !!(tEl && tEl.classList.contains('show') && !tEl.classList.contains('ov-top'));
  if (!_mgState.queue.length || G.overlay || G.pendingWin || Tut.blocking() || toastBusy) {
    _mgState.active = false;
    if (_mgState.el) _mgState.el.classList.remove('on');
    if (typeof syncToastSlot === 'function') syncToastSlot();
    if (_mgState.queue.length && !G.overlay && !G.pendingWin) {
      _mgState.timer = setTimeout(_mgPresentNext, 450);
    }
    return;
  }
  const item = _mgState.queue.shift();
  if (!_mgState.el) {
    const el = document.createElement('div');
    el.id = 'mguide';
    el.innerHTML = '<span class="mg-ico"></span><div class="mg-body"><div class="mg-t"></div><div class="mg-s"></div></div><span class="mg-x" aria-hidden="true">✕</span>';
    el.addEventListener('click', () => hideMicroGuide(false));
    document.body.appendChild(el);
    _mgState.el = el;
  }
  const el = _mgState.el;
  el.querySelector('.mg-ico').textContent = item.ico || '💡';
  el.querySelector('.mg-t').textContent = item.title || '';
  const subEl = el.querySelector('.mg-s');
  subEl.textContent = item.sub || '';
  subEl.style.display = item.sub ? '' : 'none';
  el.classList.remove('on'); void el.offsetWidth; el.classList.add('on');
  _mgState.active = true;
  if (typeof syncToastSlot === 'function') syncToastSlot();
  const textLen = (item.title || '').length + (item.sub || '').length;
  const durSec = Math.min(6.4, Math.max(4.4, item.sec || 4.4, 3.2 + textLen * 0.075));
  _mgState.timer = setTimeout(() => hideMicroGuide(false), Math.round(durSec * 1000));
}
function hideMicroGuide(clearAll) {
  clearTimeout(_mgState.timer); _mgState.timer = 0;
  if (clearAll) _mgState.queue.length = 0;
  _mgState.active = false;
  if (_mgState.el) _mgState.el.classList.remove('on');
  if (typeof syncToastSlot === 'function') syncToastSlot();
  if (!clearAll && _mgState.queue.length) {
    _mgState.timer = setTimeout(_mgPresentNext, 260);
  }
}
function showMicroGuide(key, ico, title, sub, sec) {
  if (G.auto || !key || save.tut[key] || G.pendingWin) return;
  if (G.level && !G.level.custom && posOf(G.levelId) <= 3) return;
  save.tut[key] = 1; persist();
  _mgState.queue.push({ key, ico, title, sub, sec });
  if (!_mgState.active) _mgPresentNext();
}
const LESSONS = {
  // ---- Lv.1 おはな（10×10）：ゴール・色と数・巣穴・外から中への基本操作を短文ステップで体験 ----
  basic: { lv: 1, steps: () => [
    { at: TR.board, queen: true, t: '<b>🌸 キャンディをぜんぶ運ぼう！</b><br>ぜんぶ運びきればクリアよ♪' },
    { mode: 'tap', col: tutCol, at: tcol, t: () => '<b>① 「' + tutColName() + '」の箱をタップ！</b><br>同じ色のアリが<b>' + tutColNum() + 'こ</b>運ぶよ' },
    { delay: 1.2, at: TR.nest, t: '<b>🏠 巣穴へお届け！</b><br>ぜんぶ巣穴に運べばクリアだよ' },
    { mode: 'tap', col: tutCol, at: tcol, t: '<b>② 外側から順番に運ぼう！</b><br>外から通れる場所だけ運べるよ' },
    { mode: 'tap', col: tutCol, at: tcol, delay: 0.85, t: '<b>③ まんなかへ道を開こう！</b><br>外側を運ぶと中の<b>きいろ</b>にも届くよ' },
    { delay: 0.95, at: TR.board, t: '<b>🎉 あとは自由に運ぼう！</b><br>残りをぜんぶ運んでクリアしてね' }
  ] },
  // ---- Lv.2 あひる（12×12）：5つのスロット・届かない箱の「z」待機・道が開くと自動で目覚める連鎖を体験 ----
  slots: { lv: 1, steps: () => [
    { at: TR.slots, t: '<b>📦 スロットは5つまで！</b><br>タップした箱はここに入って出動するよ' },
    { mode: 'tap', col: tutCol, at: tcol, t: () => '<b>① 外側の「' + tutColName() + '」をタップ！</b><br>ぜんぶ運ぶとスロットが空くよ' },
    { mode: 'tap', col: tutCol, at: tcol, delay: 0.85, t: () => '<b>② 奥の「' + tutColName() + '」をタップ！</b><br>届かない箱はどうなるかな？' },
    { delay: 0.75, at: TR.waitSlot, t: '<b>💤 届かないと「z」で待機！</b><br><b>5つ全部うまると渋滞</b>だから注意' },
    { mode: 'tap', col: tutCol, at: tcol, t: () => '<b>③ 「' + tutColName() + '」で道を開こう！</b><br>道が開くと待機箱が自動で飛び出すよ' },
    { delay: 1.25, at: TR.board, t: '<b>⚡ ナイス連携！</b><br>あとは自由にクリアしてみよう！' }
  ] },
  // ---- Lv.3 さかな（12×12）：3列パズル＆もどすの安心ガイド（超コンパクト） ----
  star: { lv: 1, steps: () => [
    { at: TR.tray, t: '<b>🐟 箱が3列になったよ！</b><br>外から届く箱を選んで運ぼう' },
    { mode: 'tap', col: tutCol, at: tcol, t: () => '<b>① まずは「' + tutColName() + '」をタップ！</b><br>迷ったら<b>↶もどす</b>も使えるよ' }
  ] },
  // ---- Lv.4 いちご（18×18）：チュートリアル卒業＆本格ステージ突入 ----
  read: { lv: 1, steps: () => [
    { at: TR.board, queen: true, t: '<b>👑 チュートリアル完了ですわ！</b><br>ここからは本格的な絵に挑戦よ♪' }
  ] },
  hold: { lv: 1, steps: () => [
    { mode: 'hold', col: tutCol, at: tcol, t: '<b>✋ 長押しプレビュー！</b><br>箱を<b>長押し</b>すると、運べるキャンディが光るよ' },
    { delay: 0.25, at: TR.board, t: '<b>光った分だけ運べるよ！</b><br>迷ったら長押しで確認しよう' }
  ] },
  // ---- はじめて開いた画面の説明（1ステップ超短文） ----
  jam: { ov: 'jam', steps: () => [
    { delay: 0.35, at: () => elRect('#ov-jam .card', 2), t: '<b>だいじょうぶ！</b><br><b>⏪ボタン</b>で解ける所まで一気に戻れるよ' }
  ] },
  coins: { ov: 'clear', steps: () => [
    { delay: 1.0, scroll: '#resPills', at: () => elRect('#clearShopTip', 4), t: '<b>🪙 コインをゲット！</b><br>貯めたコインは<b>💡ヒント・🔍全部みる・🎁おたからばこ</b>に使えるよ' }
  ] },
  home: { ov: 'title', steps: () => [
    { delay: 0.35, onEnter: () => { if (window.AF_switchHomeTab) window.AF_switchHomeTab('home'); }, at: () => elRect('#homeTabBar', 4), t: '<b>🏠 ホームへようこそ！</b><br>下のタブから<b>育成・あそび・ずかん</b>を切り替えられるよ' },
    { at: () => elRect('#bQQueen', 6), queen: true, t: '<b>👑 女王さま＆ごほうび！</b><br>食べ物で<b>女王さま育成</b>や<b>ミッション</b>も楽しめるわ♪' },
    { at: () => elRect('#bPlay', 6), t: '<b>🎮 さあつぎのパズルへ！</b><br>準備ができたら<b>「あそぶ」</b>から出発しよう！' }
  ] },
  queen: { ov: 'colony', steps: () => [
    { delay: 0.3, at: '#bFeed', queen: true, t: '<b>🍬ごはんをあげよう！</b><br>Lvアップで便利な特技がふえるわ' }
  ] },
  missions: { ov: 'missions', steps: () => [
    { delay: 0.25, at: '#misList', t: '<b>📋 毎日3つの目標！</b><br>ぜんぶ達成で<b>🪙500＋🎟️ガチャ券</b>' }
  ] },
  skins: { ov: 'skins', steps: () => [
    { delay: 0.25, at: '#skGrid', t: '<b>🎀 見た目＋特技つき！</b><br>おたからばこで新しいアリを集めよう' }
  ] }
};
const Tut = {
  q: [], cur: null, st: 'off', el: null, shownAt: -1, key: '', queen: false,
  done(n) { return !G.firstSim && !!save.tut[n]; },
  has(n) { return (!!this.cur && this.cur.n === n) || this.q.some(l => l.n === n); },
  add(n, arg) {
    const L = LESSONS[n];
    if (!L || G.auto || this.done(n) || this.has(n)) return;
    this.q.push({ n, lv: !!L.lv, ov: L.ov || null, steps: L.steps(arg), i: 0, t0: 0, m0: 0 });
  },
  levelStart(id) {
    this.levelReset();
    const n = { 1: 'basic', 2: 'slots', 3: 'star', 4: 'read' }[posOf(id)];
    if (n && (!save.cleared[id] || save.tut.replay || G.firstSim)) this.add(n);
    if (hasHoldPreview() && posOf(id) >= 3 && !this.done('hold')) this.add('hold');
  },
  // ステージが変わったら、そのステージ用の説明は取り消す（見ていない扱いのまま）
  levelReset() {
    this.q = this.q.filter(l => !l.lv);
    if (this.cur && this.cur.lv) { this.cur = null; this.hide(); }
  },
  step() { return this.cur ? this.cur.steps[this.cur.i] : null; },
  mode() { const s = this.step(); return s ? s.mode || 'next' : ''; },
  enter() {
    const c = this.cur, s = this.step();
    c.t0 = G.rt; c.m0 = G.moves.length; this.shownAt = -1; this.key = '';
    if (s && s.onEnter) s.onEnter();
    if (s && s.scroll) {
      const e = $(s.scroll), card = e && e.closest ? e.closest('.card') : null;
      if (card) {
        const cr = card.getBoundingClientRect(), er = e.getBoundingClientRect();
        card.scrollTo({ top: Math.max(0, card.scrollTop + (er.top - cr.top) - cr.height * 0.5 + er.height * 0.5), behavior: 'smooth' });
      } else if (e && e.scrollIntoView) e.scrollIntoView({ block: 'center', behavior: 'smooth' });
    }
  },
  next() {
    if (!this.cur) return;
    this.cur.i++;
    if (this.cur.i >= this.cur.steps.length) this.finish(true); else this.enter();
  },
  finish(mark) {
    const c = this.cur;
    this.cur = null; this.hide();
    if (c && mark && !G.firstSim) {
      save.tut[c.n] = 1;
      if (c.n === 'slots') save.tut.sleep = 1;
      persist();
    }
    if (G.level) updateTip();
  },
  skip() { if (!this.cur) return; Sound.tap(); this.finish(true); },
  // ゲーム画面の説明を出している（時計とフィーバーを止める）
  busy() { return this.st !== 'off' && !!this.cur && !this.cur.ov; },
  // 入力をふさいでいる
  blocking() { return this.st !== 'off'; },
  // ゲーム画面の説明が残っている（上のひとことヒントを出さない）
  gameBusy() { return (!!this.cur && !this.cur.ov) || this.q.some(l => !l.ov); },
  wantCol() {
    const m = this.mode();
    return this.st === 'show' && (m === 'tap' || m === 'hold') ? this.step().col() : -1;
  },
  holdMode() { return this.st === 'show' && this.mode() === 'hold'; },
  tapAny(fromBtn) {
    const minWait = fromBtn ? 0.45 : 0.9;
    if (this.st !== 'show' || this.mode() !== 'next' || G.rt - this.shownAt < minWait) return;
    Sound.tap(); this.next();
  },
  nudge() {
    if (!this.el) return;
    const b = this.el.bub;
    b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake');
    Sound.deny(); haptic(15);
  },
  hide() { this.st = 'off'; if (this.el) this.el.root.classList.remove('on', 'act'); },
  // はじめての場面を見つけたら、説明を予約する（序盤1〜3面はパズル集中を優先し、Lv.4以降で解放案内）
  poll() {
    const ov = G.overlay || null;
    const pos = G.levelId ? posOf(G.levelId) : 0;
    if (!ov && G.s && !G.loading && !this.gameBusy() && G.combo >= 3) {
      if (window.AF_UX && window.AF_UX.onCombo) window.AF_UX.onCombo(G.combo);
    }
    if (!ov && G.s && !G.loading && pos >= 4) {
      if (G.fever.t > 0) showMicroGuide('fever', '🔥', 'FEVER 突入！', '速さUP＆食べ物2倍！', 5.5);
      if (G.gold.size && TR.gold()) showMicroGuide('gold', '✨', '金のキャンディ発見！', '運ぶとクリア時に🪙+15ボーナス', 5.5);
      const mgBusy = _mgState.active || _mgState.queue.length > 0;
      if (!mgBusy && !this.gameBusy()) {
        if (!save.tut.combo && G.combo >= 5) {
          showMicroGuide('combo', '🔥', 'コンボ継続のコツ', '動ける箱がスロットにある間続くよ（おやすみ箱だけでも2秒以内ならOK）', 6.5);
        }
      }
    }
    if (ov === 'jam') this.add('jam');
    else if (ov === 'clear' && pos >= 4) this.add('coins');
    else if (ov === 'title' && gotCount() >= 3) this.add('home');
    else if (ov === 'colony') this.add('queen');
    else if (ov === 'missions') this.add('missions');
    else if (ov === 'skins') this.add('skins');
  },
  update(t) {
    if (!this.el) return;
    if (G.auto) { this.q = []; this.cur = null; this.hide(); return; }
    this.poll();
    const ov = G.overlay || null;
    if (this.cur && this.cur.ov !== ov) {
      // メニューの説明は、その画面を出たら取り消し（次に開いたときにまた出る）。ゲームの説明は一時停止
      if (!this.cur.ov) this.q.unshift(this.cur);
      this.cur = null; this.hide();
    }
    if (!this.cur) {
      const k = this.q.findIndex(l => l.ov === ov);
      if (k < 0) { this.hide(); return; }
      this.cur = this.q.splice(k, 1)[0];
      this.enter();
    }
    if (!this.cur.ov && (G.loading || !G.s)) { this.hide(); return; }
    const s = this.step(), m = s.mode || 'next';
    if (m === 'tap' || m === 'hold') {
      if (s.col() < 0 || (m === 'tap' && G.moves.length > this.cur.m0) || (m === 'hold' && G.preview)) { this.next(); return; }
    } else if (m === 'until' && s.until()) { this.next(); return; }
    const wait = G.rt - this.cur.t0 < (s.delay || 0) || (!!s.ready && !s.ready());
    if (wait && this.cur.ov) { this.st = 'off'; this.el.root.classList.remove('on', 'act'); return; }
    this.render(s, m, wait, t);
  },
  render(s, m, wait, t) {
    const E = this.el, vw = innerWidth, vh = innerHeight;
    E.root.classList.add('on');
    if (wait) {
      // 表示前の待ち時間：画面はそのまま、入力だけふさぐ
      this.st = 'wait';
      E.root.classList.remove('act');
      E.hole.style.opacity = '0'; E.bub.classList.remove('show'); E.hand.style.display = 'none';
      this.block(null);
      return;
    }
    this.st = 'show';
    const key = this.cur.n + ':' + this.cur.i, n = this.cur.steps.length;
    if (this.key !== key) {
      this.key = key; this.shownAt = G.rt;
      E.txt.innerHTML = typeof s.t === 'function' ? s.t() : s.t;
      E.cnt.textContent = n > 1 ? 'STEP ' + (this.cur.i + 1) + ' / ' + n : '';
      E.next.style.display = m === 'next' ? '' : 'none';
      E.next.textContent = this.cur.i >= n - 1 ? 'OK！' : 'つぎへ ▶';
      E.doing.textContent = m === 'tap' ? '👆 光る箱をタップ！' : m === 'hold' ? '✋ 長押ししてね' : '';
      E.bub.classList.remove('shake', 'show'); void E.bub.offsetWidth; E.bub.classList.add('show');
      this.queen = !!s.queen;
      Sound.squeak();
    }
    // 照らす場所
    const r = typeof s.at === 'string' ? elRect(s.at) : s.at ? s.at() : null, H = E.hole;
    H.style.opacity = '1';
    if (r) {
      H.classList.remove('none');
      H.style.left = r.x + 'px'; H.style.top = r.y + 'px'; H.style.width = r.w + 'px'; H.style.height = r.h + 'px';
      H.style.borderRadius = Math.min(22, r.h / 2, r.w / 2) + 'px';
    } else {
      H.classList.add('none');
      H.style.left = vw / 2 + 'px'; H.style.top = vh * 0.45 + 'px'; H.style.width = '0px'; H.style.height = '0px';
    }
    const act = (m === 'tap' || m === 'hold') && !!r;
    E.root.classList.toggle('act', act);
    this.block(act ? r : null);
    // 指のマーク
    E.hand.style.display = act ? 'block' : 'none';
    if (act) {
      E.hand.classList.toggle('hold', m === 'hold');
      E.hand.style.left = (r.x + r.w / 2 - 12) + 'px'; E.hand.style.top = (r.y + r.h * 0.55) + 'px';
    }
    // 吹き出し：照らした場所の上か下の、広いほうに出す
    const B = E.bub, bw = B.offsetWidth, bh = B.offsetHeight;
    let x = (vw - bw) / 2, y = vh * 0.42 - bh / 2, dir = 'mid';
    if (r) {
      const gap = act ? 56 : 18, below = vh - (r.y + r.h), above = r.y;
      if (below >= bh + gap + 8 && (below >= above || above < bh + 30)) { y = r.y + r.h + gap; dir = 'up'; }
      else if (above >= bh + 30) {
        y = r.y - bh - 22; dir = 'down';
        if (act && typeof TR !== 'undefined' && TR.slots) {
          const sr = TR.slots();
          if (sr && y < sr.y + sr.h && y + bh > sr.y && sr.y - bh - 12 >= 8) y = sr.y - bh - 12;
        }
      }
      else y = above > below ? 8 : vh - bh - 8;
      x = r.x + r.w / 2 - bw / 2;
    }
    x = clamp(x, 8, Math.max(8, vw - bw - 8)); y = clamp(y, 8, Math.max(8, vh - bh - 8));
    B.style.left = Math.round(x) + 'px'; B.style.top = Math.round(y) + 'px';
    B.style.setProperty('--ax', clamp((r ? r.x + r.w / 2 : vw / 2) - x, 26, Math.max(26, bw - 26)) + 'px');
    ['up', 'down', 'mid'].forEach(c => B.classList.toggle(c, c === dir));
    drawTutAnt(E.cv, t, this.queen);
  },
  // 入力のふさぎかた：r があれば、その場所だけ押せるように周りの4枚でふさぐ
  block(r) {
    const E = this.el, vw = innerWidth, vh = innerHeight, S = E.side;
    if (!r) { E.all.style.display = 'block'; S.forEach(b => { b.style.display = 'none'; }); return; }
    E.all.style.display = 'none';
    const x1 = Math.max(0, r.x), y1 = Math.max(0, r.y), x2 = Math.min(vw, r.x + r.w), y2 = Math.min(vh, r.y + r.h);
    const set = (b, x, y, w, h) => { b.style.display = 'block'; b.style.left = x + 'px'; b.style.top = y + 'px'; b.style.width = Math.max(0, w) + 'px'; b.style.height = Math.max(0, h) + 'px'; };
    set(S[0], 0, 0, vw, y1); set(S[1], 0, y2, vw, vh - y2); set(S[2], 0, y1, x1, y2 - y1); set(S[3], x2, y1, vw - x2, y2 - y1);
  }
};
(function buildTutUI() {
  const d = document.createElement('div');
  d.id = 'tut';
  d.innerHTML = '<div class="thole none"></div><div class="tblk all"></div><div class="tblk"></div><div class="tblk"></div><div class="tblk"></div><div class="tblk"></div>' +
    '<div class="thand">👆</div>' +
    '<div class="tbub"><canvas class="tcv"></canvas><div class="tbody"><p class="ttxt"></p>' +
    '<div class="tfoot"><span class="tcnt"></span><b class="tdo"></b><span class="tsp"></span><button class="tskip">スキップ</button><button class="tnext">つぎへ ▶</button></div></div></div>';
  document.body.appendChild(d);
  const bl = d.querySelectorAll('.tblk');
  Tut.el = {
    root: d, hole: d.querySelector('.thole'), all: bl[0], side: [bl[1], bl[2], bl[3], bl[4]], hand: d.querySelector('.thand'),
    bub: d.querySelector('.tbub'), cv: d.querySelector('.tcv'), txt: d.querySelector('.ttxt'), cnt: d.querySelector('.tcnt'),
    doing: d.querySelector('.tdo'), next: d.querySelector('.tnext')
  };
  // 背景暗幕の誤タップで読み飛ばさないよう、背景タップは吹き出しを揺らして案内するだけ
  bl[0].addEventListener('click', () => { if (Tut.st === 'show' && Tut.mode() === 'next') Tut.nudge(); });
  for (let k = 1; k < 5; k++) bl[k].addEventListener('pointerdown', () => Tut.nudge());
  Tut.el.bub.addEventListener('click', () => Tut.tapAny(false));
  d.querySelector('.tskip').addEventListener('click', e => { e.stopPropagation(); Tut.skip(); });
  Tut.el.next.addEventListener('click', e => { e.stopPropagation(); Tut.tapAny(true); });
})();
// 吹き出しのアリさん（女王さまの説明では王冠をつける）
function drawTutAnt(cv, t, queen) {
  const S = 56;
  if (cv.width !== Math.round(S * dpr)) { cv.width = cv.height = Math.round(S * dpr); }
  const g = cv.getContext('2d'), u = 14, bob = -Math.abs(Math.sin(t * 5)) * 2.5;
  g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, S, S);
  g.fillStyle = 'rgba(120,60,90,.15)'; ell(g, 27, 52, 17, 3); g.fill();
  g.save(); g.translate(26, 52 - 0.8 * u + bob); g.rotate(Math.sin(t * 5) * 0.05);
  drawAntShape(g, u, 10, 0, Math.floor(t * 6) & 3, queen ? 'crown' : save.skin);
  g.restore();
}
// チュートリアルをはじめから見る（Lv.1 から）
function tutReplay() {
  save.tut = { replay: 1 }; persist();
  Tut.q = []; Tut.cur = null; Tut.hide(); hideMicroGuide(true);
  G.reveal = null; G.clearTok++;
  hideOv(); loadLevel(idAt(1));
  toast('🎓 Lv.1 から、もう一度教えるね！', 2400);
}

/* ================= あそびかた（ページめくり式。各ページに動く絵をつける） ================= */
const HELP_PAGES = [
  { k: 'tap', h: '👆 箱をタップ', t: '下の箱をタップすると同じ色のアリが出動！キャンディをぜんぶ運べばクリア！' },
  { k: 'outer', h: '🧱 外側からほどこう', t: '運べるのは外から通れるキャンディだけ。外があくと内側にも道ができるよ。' },
  { k: 'hold', h: '✋ 長押しで確認（最初から使えるよ！）', t: 'Stage 1から使えるよ！箱を長押しすると運べるキャンディが光ってわかるよ。隊ランク' + P_HOLD_PLUS_LV + 'で「✓全部運べる」表示も追加！' },
  { k: 'slots', h: '💤 スロットは5つ', t: '届かない箱は「z」で待機。スロットが5つ全部うまると渋滞ストップ！' },
  { k: 'partial', h: '📦 のこりは待機', t: '届く分だけ先に運んで、残りは道があくまでスロットで待つよ。' },
  { k: 'read', h: '🧠 先読みボーナス', t: '奥の色の箱を先に置いて、あとで全部運べたら「ナイス先読み」で🪙ボーナス！' },
  { k: 'time', h: '⏱️ タイムで★★★', t: 'クリアタイムで★1〜3。コンボやフィーバー・スキルで速くなるよ！ゆっくりでもクリアOK！' },
  { k: 'rewind', h: '⏪ 何手でももどせる', t: '渋滞しても解ける所まで一気に戻れるよ。毎面1回目の「もどす」と「最初から」は無料！' },
  { k: 'fever', h: '🔥 フィーバー＆金キャンディ', t: 'テンポよく運ぶとFEVER！速さUP＆食べ物2倍。金のキャンディは🪙+15！' },
  { k: 'queen', h: '👑 女王さま育成', t: '集めた食べ物で女王さまがLvアップ！おへやと便利な特技がどんどん増えるよ。' }
];
function openHelp(from) {
  G.helpFrom = from; G.helpPage = 0; G.helpT = G.rt;
  $('#bHelpClose').textContent = from === 'play' ? 'はじめる！' : 'とじる';
  renderHelp(); showOv('help');
}
function renderHelp() {
  const n = HELP_PAGES.length, i = G.helpPage || 0, P = HELP_PAGES[i];
  $('#hTitle').textContent = P.h; $('#hText').textContent = P.t;
  $('#hNum').textContent = (i + 1) + ' / ' + n;
  $('#hDots').innerHTML = HELP_PAGES.map((p, k) => '<i class="' + (k === i ? 'on' : '') + '" data-p="' + k + '"></i>').join('');
  $('#bHPrev').disabled = i === 0;
  $('#bHNext').textContent = i === n - 1 ? 'さいしょへ ↺' : 'つぎ ▶';
}
function helpGo(d) {
  const n = HELP_PAGES.length;
  G.helpPage = ((G.helpPage || 0) + d + n) % n; G.helpT = G.rt;
  Sound.tap(); renderHelp();
}
// ---- あそびかたの絵（300×140） ----
function hEmoji(g, s, x, y, px) { g.font = Math.round(px) + 'px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, x, y); }
function hText(g, s, x, y, px, col) {
  g.font = fnt(900, px); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  g.lineWidth = Math.max(3, px * 0.28); g.strokeStyle = '#fff'; g.strokeText(s, x, y);
  g.fillStyle = col || '#5a3d5c'; g.fillText(s, x, y);
}
function hCandy(g, x, y, s, c) { paintCandy(g, x - s / 2, y - s / 2, s, c); }
// (x, y) は足もと
function hAnt(g, x, y, u, c, fr, dir, carry) {
  g.save(); g.translate(x, y - 0.8 * u); g.scale(dir || 1, 1);
  drawAntShape(g, u, c, carry == null ? 0 : 1, fr & 3, null);
  if (carry != null) paintCandy(g, -0.29 * u, -2.32 * u, 1.3 * u, carry);
  g.restore();
}
function hBox(g, x, y, s, c, num, zz) {
  const sh = SHADE[c], w = s, h = s * 0.82, r = s * 0.24;
  g.fillStyle = 'rgba(120,60,90,.16)'; ell(g, x, y + h * 0.55, w * 0.45, s * 0.07); g.fill();
  g.fillStyle = sh.d; roundRect(g, x - w / 2, y - h / 2, w, h, r); g.fill();
  const gr = g.createLinearGradient(0, y - h / 2, 0, y + h * 0.35);
  gr.addColorStop(0, sh.l2); gr.addColorStop(1, HEX[c]);
  g.fillStyle = gr; roundRect(g, x - w / 2, y - h / 2, w, h * 0.88, r); g.fill();
  g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = Math.max(1.5, s * 0.04);
  roundRect(g, x - w / 2 + 1, y - h / 2 + 1, w - 2, h - 2, r); g.stroke();
  if (num != null) {
    const fs = s * 0.4;
    g.font = fnt(900, fs); g.textAlign = 'center'; g.textBaseline = 'middle';
    g.lineWidth = Math.max(2.5, fs * 0.2); g.strokeStyle = sh.ol; g.strokeText(String(num), x, y + h * 0.06);
    g.fillStyle = '#fff'; g.fillText(String(num), x, y + h * 0.06);
  }
  if (zz) {
    const zr = Math.max(7, s * 0.17), bob = Math.sin(G.rt * 3) * 2;
    g.fillStyle = '#fff'; ell(g, x + s * 0.45, y - s * 0.45 + bob, zr, zr); g.fill();
    g.fillStyle = '#a08ab0'; g.font = fnt(900, zr * 1.1); g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('z', x + s * 0.45, y - s * 0.45 + bob);
  }
}
function hSlot(g, x, y, s, warn) {
  g.fillStyle = '#eefbe6'; roundRect(g, x - s * 0.54, y - s * 0.49, s * 1.08, s * 0.98, s * 0.3); g.fill();
  g.strokeStyle = warn ? 'rgba(255,90,110,.95)' : 'rgba(110,190,95,.7)'; g.lineWidth = 2; g.setLineDash([5, 4]); g.stroke(); g.setLineDash([]);
}
function hNest(g, x, y, r) {
  g.fillStyle = 'rgba(90,50,30,.2)'; ell(g, x, y + 2, r * 1.6, r * 0.3); g.fill();
  g.fillStyle = '#e4a868'; g.beginPath(); g.ellipse(x, y, r * 1.4, r * 0.95, 0, Math.PI, 0); g.closePath(); g.fill();
  g.strokeStyle = '#8a5530'; g.lineWidth = 2; g.stroke();
  g.fillStyle = '#3a2219'; ell(g, x, y - r * 0.42, r * 0.55, r * 0.3); g.fill();
}
function hSoil(g, x, y, w, h) {
  g.fillStyle = SOIL; roundRect(g, x, y, w, h, 10); g.fill();
  g.strokeStyle = '#e8c48e'; g.lineWidth = 3; g.stroke();
}
function drawHelp(cv, k, t) {
  const W = 300, H = 140;
  if (cv.width !== Math.round(W * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
  const g = cv.getContext('2d');
  g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
  g.lineJoin = 'round'; g.lineCap = 'round';
  switch (k) {
    case 'tap': {
      g.fillStyle = '#f6e2b8'; g.fillRect(0, 114, W, 26);
      hSoil(g, 96, 8, 152, 36);
      const gone = Math.floor((t % 6) / 0.8);
      for (let i = 0; i < 6; i++) if (i >= gone) hCandy(g, 112 + i * 24, 26, 20, 0);
      hNest(g, 266, 114, 17);
      const press = (t % 1.6) < 0.2;
      hBox(g, 44, 88, press ? 36 : 40, 0, Math.max(0, 6 - gone));
      hEmoji(g, '👆', 56, 118 + (press ? -4 : Math.sin(t * 6) * 2), 26);
      for (let a = 0; a < 3; a++) hAnt(g, 84 + ((t * 40 + a * 55) % 160), 114, 9, 0, Math.floor(t * 10 + a), 1, 0);
      break;
    }
    case 'outer': {
      const x0 = 100, y0 = 14, c = 22, ph = t % 5.2, col = [2, 7, 0];
      hSoil(g, x0 - 6, y0 - 6, c * 5 + 12, c * 5 + 12);
      for (let y = 0; y < 5; y++) for (let x = 0; x < 5; x++) {
        const d = Math.max(Math.abs(x - 2), Math.abs(y - 2)), Td = 1.2 + (2 - d) * 1.2, a = clamp((Td - ph) / 0.3, 0, 1);
        if (a <= 0) continue;
        const s = c * (0.4 + 0.6 * a);
        paintCandy(g, x0 + x * c + (c - s) / 2, y0 + y * c + (c - s) / 2, s, col[d]);
        if (ph > Td - 1.2) { g.strokeStyle = '#ffd23f'; g.lineWidth = 2.5; g.strokeRect(x0 + x * c + 1.5, y0 + y * c + 1.5, c - 3, c - 3); }
      }
      const act = Math.floor(ph / 1.2);
      if (act < 3) {
        const cc = col[2 - act];
        hAnt(g, 50, 122, 12, cc, Math.floor(t * 10), 1, cc);
        hText(g, act === 0 ? 'そとがわから' : 'つぎは内側！', 50, 30, 13);
        hEmoji(g, '➡️', 80, 70, 18);
      } else hText(g, 'ぜんぶ運べた！', 155, 70, 18, '#e46a92');
      hNest(g, 262, 122, 15);
      break;
    }
    case 'hold': {
      const x0 = 24, y0 = 16, c = 26, ph = t % 3.6, cells = [1, 6, 6, 1, 6, 9, 9, 6, 1, 9, 9, 1, 6, 1, 6, 6], order = [0, 3, 8, 11, 13];
      hSoil(g, x0 - 6, y0 - 6, c * 4 + 12, c * 4 + 12);
      cells.forEach((v, i) => paintCandy(g, x0 + (i % 4) * c, y0 + Math.floor(i / 4) * c, c, v));
      const prog = clamp((ph - 0.4) / 0.6, 0, 1), lit = ph > 1.0 && ph < 3.2;
      if (lit) {
        g.fillStyle = 'rgba(70,40,70,.45)'; g.fillRect(x0 - 2, y0 - 2, c * 4 + 4, c * 4 + 4);
        order.forEach((i, n) => {
          const x = x0 + (i % 4) * c, y = y0 + Math.floor(i / 4) * c;
          paintCandy(g, x, y, c, 1);
          g.strokeStyle = '#fff'; g.lineWidth = 2; g.strokeRect(x + 1, y + 1, c - 2, c - 2);
          hText(g, String(n + 1), x + c / 2, y + c / 2, 13);
        });
        hText(g, '5 / 5 個を運ぶよ', 222, 20, 13, '#e46a92');
      }
      hBox(g, 222, 78, 48, 1, 5);
      if (prog > 0 && ph < 3.2) {
        g.strokeStyle = '#ff8fb3'; g.lineWidth = 4;
        g.beginPath(); g.arc(222, 78, 34, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * prog); g.stroke();
      }
      const fy = ph < 0.4 ? 126 - ph * 30 : ph > 3.2 ? 114 + (ph - 3.2) * 30 : 114;
      hEmoji(g, '👆', 232, fy, 28);
      break;
    }
    case 'slots': {
      const n = Math.min(5, Math.floor(t * 1.1) % 8), full = n >= 5, cols = [0, 7, 3, 9, 2], nums = [4, 6, 3, 5, 2];
      for (let i = 0; i < 5; i++) {
        const x = 50 + i * 50, y = 56;
        hSlot(g, x, y, 40, full && Math.sin(t * 12) > 0);
        if (i < n) hBox(g, x, y, 38, cols[i], nums[i], i === 1 || i === 3);
        else { g.fillStyle = 'rgba(110,170,95,.45)'; g.font = fnt(900, 14); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(i + 1), x, y); }
      }
      if (full) { hText(g, '渋滞！', 150 + Math.sin(t * 30) * 2, 112, 24, '#ff4d6d'); hEmoji(g, '🐜💦', 226, 112, 20); }
      else hText(g, 'スロットのこり ' + (5 - n), 150, 112, 16);
      break;
    }
    case 'partial': {
      const x0 = 22, y0 = 12, c = 22, ph = t % 5, greens = [2, 9, 22], got = clamp(Math.floor((ph - 0.6) / 0.5) + 1, 0, 3);
      hSoil(g, x0 - 6, y0 - 6, c * 5 + 12, c * 5 + 12);
      for (let y = 0; y < 5; y++) for (let x = 0; x < 5; x++) {
        const i = y * 5 + x, d = Math.max(Math.abs(x - 2), Math.abs(y - 2)), gi = greens.indexOf(i);
        if (gi >= 0 && gi < got) continue;
        paintCandy(g, x0 + x * c, y0 + y * c, c, i === 12 || gi >= 0 ? 4 : d === 2 ? 7 : 0);
      }
      if (ph > 2.2) {
        g.strokeStyle = '#ffd23f'; g.lineWidth = 3; g.strokeRect(x0 + 2 * c + 1, y0 + 2 * c + 1, c - 2, c - 2);
        hText(g, 'のこり1こは待つよ', 210, 114, 14, '#e46a92');
      }
      hText(g, '4こ運びたい箱', 210, 22, 13);
      hSlot(g, 210, 64, 50, false);
      hBox(g, 210, 64, 48, 4, 4 - got);
      break;
    }
    case 'read': {
      const x0 = 18, y0 = 14, c = 22, ph = t % 6, col = [2, 7, 0];
      const rk = Math.round(clamp((ph - 1.6) / 1.0, 0, 1) * 16), bk = Math.round(clamp((ph - 2.8) / 1.0, 0, 1) * 8);
      hSoil(g, x0 - 6, y0 - 6, c * 5 + 12, c * 5 + 12);
      let nr = 0, nb = 0;
      for (let y = 0; y < 5; y++) for (let x = 0; x < 5; x++) {
        const d = Math.max(Math.abs(x - 2), Math.abs(y - 2));
        if (d === 2 && ++nr <= rk) continue;
        if (d === 1 && ++nb <= bk) continue;
        paintCandy(g, x0 + x * c, y0 + y * c, c, col[d]);
      }
      hSlot(g, 190, 62, 46, false); hSlot(g, 252, 62, 46, false);
      if (ph < 3.9) hBox(g, 190, 62, 44, 7, 8 - bk, ph < 2.8);
      if (ph > 0.9 && ph < 2.7) hBox(g, 252, 62, 44, 0, 16 - rk);
      hText(g, ph < 1.6 ? '先に置いておく' : ph < 2.8 ? '外があいた！' : ph < 3.9 ? '運び出す！' : 'ナイス先読み！', 221, 114, 15, ph >= 3.9 ? '#2e8f55' : '#5a3d5c');
      break;
    }
    case 'time': {
      const ph = t % 4.4, sec = Math.min(18, Math.floor(ph * 6));
      hEmoji(g, '⏱️', 64, 60, 54);
      hText(g, sec + '秒', 64, 116, 18);
      for (let i = 0; i < 3; i++) {
        const a = clamp((ph - 3.0 - i * 0.25) / 0.25, 0, 1), x = 162 + i * 50, r = a > 0 ? 20 * easeOutBack(a) : 20;
        g.fillStyle = a > 0 ? '#ffd23f' : '#e9dde3'; starPath(g, x, 58, r, r * 0.45, 5); g.fill();
        g.strokeStyle = '#fff'; g.lineWidth = 3; g.stroke();
      }
      hText(g, '★★★ 20秒以内', 212, 112, 14, '#d08a00');
      break;
    }
    case 'rewind': {
      const ph = t % 4.8, cols = [3, 7, 0, 9, 2];
      let n = Math.min(5, Math.floor(ph / 0.3) + 1);
      if (ph > 2.6) n = 5 - Math.min(2, Math.floor((ph - 2.6) / 0.35) + 1);
      for (let i = 0; i < 5; i++) {
        const x = 50 + i * 50;
        hSlot(g, x, 48, 38, n >= 5 && ph < 2.6 && Math.sin(t * 12) > 0);
        if (i < n) hBox(g, x, 48, 36, cols[i], 3 + i, i >= 3);
      }
      if (ph > 1.5 && ph < 2.6) hText(g, '渋滞…', 150, 100, 20, '#ff4d6d');
      else if (ph >= 2.6 && ph < 3.4) hEmoji(g, '⏪', 260 - (ph - 2.6) * 140, 100, 34);
      else if (ph >= 3.4) hText(g, 'ここからなら解ける！', 150, 100, 17, '#2e8f55');
      hText(g, '↶ 🪙20 ・ ⏪ 🪙40 ・ ⟳ むりょう', 150, 128, 12);
      break;
    }
    case 'fever': {
      const hue = (t * 240) % 360;
      g.lineWidth = 5; g.strokeStyle = 'hsl(' + hue + ',95%,62%)'; roundRect(g, 14, 16, 176, 110, 18); g.stroke();
      for (let y = 0; y < 2; y++) for (let x = 0; x < 6; x++) hCandy(g, 47 + x * 22, 42 + y * 22, 20, [0, 1, 2, 3, 7, 9][(x + y * 2) % 6]);
      hText(g, 'FEVER!!', 102, 16, 16, 'hsl(' + ((hue + 180) % 360) + ',90%,55%)');
      hText(g, 'はやい！ 食べ物×2', 102, 88, 13, '#e46a92');
      for (let a = 0; a < 3; a++) hAnt(g, 26 + ((t * 120 + a * 55) % 150), 122, 8, [0, 7, 2][a], Math.floor(t * 20 + a), 1, [0, 7, 2][a]);
      const p = 0.5 + 0.5 * Math.sin(t * 6);
      hCandy(g, 246, 56, 34, 2);
      g.fillStyle = 'rgba(255,215,64,' + (0.3 + 0.3 * p) + ')'; g.fillRect(229, 39, 34, 34);
      g.fillStyle = '#fff'; starPath(g, 246, 56, 14 * (0.7 + 0.3 * p), 5, 4); g.fill();
      hText(g, '金のキャンディ', 246, 94, 13, '#d08a00');
      hText(g, '🪙ボーナス', 246, 114, 13);
      break;
    }
    case 'queen': {
      const ph = t % 4, fill = clamp(ph / 3, 0, 1), up = ph > 3;
      g.fillStyle = '#f6e2b8'; g.fillRect(0, 118, W, 22);
      g.fillStyle = '#fff'; roundRect(g, 70, 10, 160, 14, 7); g.fill();
      g.fillStyle = '#ff8fb3'; roundRect(g, 70, 10, Math.max(14, 160 * fill), 14, 7); g.fill();
      hText(g, up ? 'Lv.UP!' : 'Lv.3', 40, 17, 13, up ? '#e46a92' : '#5a3d5c');
      if (!up) for (let a = 0; a < 3; a++) {
        const q = (t * 0.9 + a / 3) % 1, x = lerp(20, 150, q), y = 100 - Math.sin(q * Math.PI) * 60;
        hCandy(g, x, y, 14, [0, 2, 10][a]);
      }
      const b = up ? Math.sin((ph - 3) * Math.PI) : 0, bob = -Math.abs(Math.sin(t * 2.2)) * 3;
      g.save(); g.translate(170, 118 - 0.8 * 24 + bob); g.scale(1 + 0.15 * b, 1 - 0.1 * b);
      drawAntShape(g, 24, 10, 0, Math.floor(t * 3) & 3, 'crown');
      g.restore();
      if (up) for (let a = 0; a < 6; a++) {
        const ang = a / 6 * Math.PI * 2 + t * 3;
        g.fillStyle = '#ffd23f'; starPath(g, 175 + Math.cos(ang) * 46, 80 + Math.sin(ang) * 26, 6, 2.6, 5); g.fill();
      }
      hEmoji(g, '🥚', 248, 104, 20); hEmoji(g, '🍬', 276, 104, 20); hEmoji(g, '🧸', 262, 78, 20);
      break;
    }
  }
}

/* ================= 開発モード ================= */
function syncSettingsUI() {
  document.querySelectorAll('[data-k]').forEach(inp => {
    inp.checked = !!save.settings[inp.dataset.k];
  });
  document.querySelectorAll('[data-v]').forEach(inp => {
    const k = inp.dataset.v, lab = $('#' + inp.dataset.l);
    inp.value = save.settings[k];
    if (lab) lab.textContent = inp.value;
    inp.style.setProperty('--p', inp.value + '%');
  });
}
function applyDev() {
  const allow = typeof window.AF_isVerifiedOwner === 'function' ? (window.AF_getOwnerStatus && window.AF_getOwnerStatus() === 'denied' ? false : true) : true;
  const on = allow && !!save.settings.dev;
  document.body.classList.toggle('dev', on);
  const devChk = $('[data-k="dev"]');
  if (devChk) devChk.checked = on;
  if (!on) setAuto(false);
  G.hudDirty = true;
  if (typeof window.AF_refreshContestUI === 'function') window.AF_refreshContestUI();
}
function toggleDevMode(nextDev, force) {
  nextDev = !!nextDev;
  if (nextDev && !force && !(typeof window.AF_isVerifiedOwner === 'function' && window.AF_isVerifiedOwner())) {
    applyDev();
    return false;
  }
  if (!switchSaveMode(nextDev)) {
    applyDev();
    return false;
  }
  G.genBusy = false;
  G.firstSim = false;
  G.reveal = null;
  G.clearTok++;
  G.streak = 0;
  metaInit(false);
  Tut.q = []; Tut.cur = null; Tut.hide();
  G.perk = perks();
  G.spdMul = G.perk.speed;
  antCache.clear();
  mascotCache = null;
  albumCvCache.clear();
  buildSprites();
  Sound.applyVol();
  if (Sound.ctx) {
    if (save.settings.bgm) Sound.startBgm();
    else Sound.stopBgm();
  }
  syncSettingsUI();
  applyDev();
  hudCache.coin = -1;
  updateBadge();
  updateCoins();
  refreshPrices();
  loadLevel(save.level, { boot: true });
  if (G.overlay === 'title') renderTitle();
  if (G.overlay === 'dev' && !nextDev) hideOv();
  return true;
}
function setAuto(on) {
  G.auto = on; G.autoPath = null; G.autoClearT = 0;
  const txt = on ? '■ 自動解答を止める' : '▶ 自動解答';
  for (const b of [$('#bDevAuto'), $('#bStageDevAuto')]) {
    if (!b) continue;
    b.classList.toggle('on', on);
    b.textContent = txt;
  }
}
function devGo(id) { if (id < 1 || id > TOTAL || G.loading) return; G.reveal = null; hideOv(); loadLevel(id); }
function devStep(d) { const p = posOf(G.levelId) + d; if (p >= 1 && p <= TOTAL) devGo(idAt(p)); }
let _devDanceKey = '';
function syncDevDanceUI() {
  const bar = $('#devStageBar');
  if (!bar) return;
  const sd = G.sambaDance;
  const k = sd ? ((sd.grand ? 'G' : 'S') + (sd.preview ? 'P' : 'R')) : '';
  if (_devDanceKey === k) return;
  _devDanceKey = k;
  bar.classList.toggle('dancing', !!sd);
  const bS = $('#bStageDevDanceShort'), bG = $('#bStageDevDanceGrand'), bA = $('#bStageDevAct');
  if (bS) bS.classList.toggle('on', !!(sd && sd.preview && !sd.grand));
  if (bG) bG.classList.toggle('on', !!(sd && sd.preview && sd.grand));
  if (bA) bA.textContent = (sd && sd.grand) ? '⏭ 次の幕' : '⟳ リプレイ';
}
function stopDevDancePreview(silent) {
  const sd = G.sambaDance;
  if (!sd) { syncDevDanceUI(); return; }
  const wasPreview = !!sd.preview, prevScene = sd.prevScene;
  G.sambaDance = null;
  if (wasPreview && typeof Sound.setScene === 'function') {
    if (Sound.sceneKey === 'carnival_samba' || Sound.sceneKey === 'triumph') Sound.setScene(prevScene || null);
  }
  syncDevDanceUI();
  if (!silent && wasPreview) toast('ダンスプレビューを終了しました', 1200);
}
function devJumpSamba() {
  if (G.loading) return;
  const curPos = (G.level && !G.level.custom) ? posOf(G.levelId) : 0;
  let nextPos = (Math.floor(curPos / 20) + 1) * 20;
  if (nextPos > TOTAL) nextPos = Math.min(20, TOTAL);
  devGo(idAt(nextPos));
  toast('🎪 20面サンバステージ Lv.' + nextPos + ' へ移動しました', 1600);
}
function devPreviewDance(isGrand) {
  if (G.loading) return;
  const grand = !!isGrand;
  if (G.sambaDance && G.sambaDance.preview && G.sambaDance.grand === grand) {
    stopDevDancePreview();
    return;
  }
  if (G.overlay) hideOv();
  setAuto(false);
  const prevScene = (G.sambaDance && G.sambaDance.preview) ? G.sambaDance.prevScene : (Sound.sceneKey || null);
  Sound.init();
  if (typeof Sound.setScene === 'function') Sound.setScene(grand ? 'carnival_samba' : 'triumph');
  if (save.settings.bgm !== false && !Sound.bgmTimer && typeof Sound.startBgm === 'function') Sound.startBgm();
  startSambaDance(grand, { preview: true, prevScene });
  syncDevDanceUI();
  toast(grand ? '💃 20面特別ショー(10秒) プレビュー再生' : '🎉 お祝いダンス(3秒) プレビュー再生', 1600);
}
function devInstantClear() {
  if (G.loading || !G.s) return;
  if (G.overlay) hideOv();
  setAuto(false);
  stopDevDancePreview(true);
  Sound.init();
  G.s.grid.fill(0); G.s.left = 0;
  if (G.vgrid) { G.vgrid.fill(0); G.vver++; }
  if (G.pgrid) { G.pgrid.fill(0); G.pver++; }
  G.boardDirty = true;
  G.ants = []; G.vboxes = [];
  G.vslots = new Array(SLOT_COUNT).fill(null);
  G.vleft = 0; G.pendingWin = true; G.triumphOn = true; G.clearShown = false; G.sambaDance = null; G.triumphDanceDone = false; G.endT = 0; G.hudDirty = true;
  const isSmb = typeof isSambaStage === 'function' && isSambaStage();
  if (typeof Sound.setScene === 'function') Sound.setScene(isSmb ? null : 'triumph');
  if (save.settings.bgm !== false && !Sound.bgmTimer && typeof Sound.startBgm === 'function') Sound.startBgm();
  toast(isSmb ? '🏁 即クリア（20面10秒ショー → クリア画面）' : '🏁 即クリア（3秒お祝いダンス → クリア画面）', 1800);
}
function renderDev() {
  const grid = $('#devGrid'), top = grid.scrollTop;
  grid.innerHTML = '';
  let ready = 0;
  for (let pos = 1; pos <= TOTAL; pos++) {
    const id = idAt(pos), art = getArt(id), L = cachedLevel(id), m = L && L.metrics, btn = document.createElement('button');
    if (L) ready++;
    const isSmb = typeof isSambaPos === 'function' && isSambaPos(pos);
    btn.className = 'dv' + (id === G.levelId ? ' cur' : '') + (isSmb ? ' samba' : '');
    const cv = document.createElement('canvas');
    drawThumb(cv, art, 72, false);
    btn.appendChild(cv);
    const info = [pos + '. ' + (isSmb ? '💃' : '') + art.name + (save.cleared[id] ? ' ✅' : ''), art.W + '×' + art.H + '（元' + id + '）', L ? '★' + starsAt(pos) + '・箱' + L.cols.reduce((a, c) => a + c.length, 0) + '・★3=' + parTimes(L)[0] + '秒' : '未生成', m && m.naive >= 0 ? '外' + Math.round(m.outer * 100) + '% 工夫' + Math.round(m.mix * 100) + '%' : ''];
    info.forEach((t, i) => { const e = document.createElement(i ? 'span' : 'b'); e.textContent = t; btn.appendChild(e); });
    btn.addEventListener('click', () => devGo(id));
    grid.appendChild(btn);
  }
  grid.scrollTop = top;
  $('#devSum').textContent = '全 ' + TOTAL + ' 面／生成済み ' + ready + '／クリア済み ' + gotCount() + '（開発用セーブ）';
}
function devPregen() {
  const btn = $('#bDevGen');
  if (G.genBusy) { G.genBusy = false; return; }
  G.genBusy = true;
  let id = 1;
  const step = () => {
    while (id <= TOTAL && cachedLevel(id)) id++;
    if (!G.genBusy || id > TOTAL) { G.genBusy = false; btn.textContent = '全ステージ事前生成'; if (G.overlay === 'dev') renderDev(); toast(id > TOTAL ? '✅ 全面生成済み' : '中止しました'); return; }
    btn.textContent = '生成中 元' + id + '…（タップで中止）';
    ensureLevel(id, () => { if (G.overlay === 'dev') renderDev(); setTimeout(step, 20); });
  };
  step();
}
function devTick() {
  if (!G.auto || G.loading || !G.s) return;
  if (G.overlay === 'clear') {
    if (!G.autoClearT) G.autoClearT = G.rt;
    else if (G.rt - G.autoClearT > 2.5) { G.autoClearT = 0; $('#bNext').click(); }
    return;
  }
  G.autoClearT = 0;
  if (G.overlay === 'jam') { setAuto(false); toast('自動解答：詰まったため停止しました'); return; }
  if (G.overlay || G.pendingWin || G.pendingJam || G.rt < G.autoNext || G.vslots.indexOf(null) < 0 || G.s.boxes.length >= SLOT_COUNT) return;
  let j = -1;
  const sol = G.level.solution;
  if (followsSolution() && G.moves.length < sol.length) j = sol[G.moves.length];
  else {
    if (!G.autoPath || !G.autoPath.length || G.autoAt !== G.moves.length) {
      const r = solve(G.s, 2000, 200000);
      G.autoPath = r.path ? r.path.slice() : null;
      G.autoAt = G.moves.length;
      if (!G.autoPath && r.aborted) {
        let bestJ = -1, bestScore = -1e9;
        for (const k of headsOf(G.s)) {
          const t = cloneState(G.s);
          place(t, k, null);
          if (t.left === 0) { bestJ = k; break; }
          if (isJam(t)) continue;
          const sc = (G.s.boxes.length - t.boxes.length) * 1000 + (G.s.left - t.left);
          if (sc > bestScore) { bestScore = sc; bestJ = k; }
        }
        if (bestJ >= 0) j = bestJ;
      }
    }
    if (j < 0 && G.autoPath && G.autoPath.length) j = G.autoPath.shift();
  }
  if (j < 0) { setAuto(false); toast('自動解答：この局面からは解けません'); return; }
  onTapCol(j);
  G.autoAt = G.moves.length; G.autoNext = G.rt + 0.2;
}

/* ================= 入力・ボタン ================= */
window.addEventListener('pointerdown', () => { if (!Sound.ctx || Sound.ctx.state === 'suspended') Sound.init(); }, { passive: true });
function evPos(e) { const r = canvas.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
canvas.addEventListener('pointerdown', e => {
  if (G.overlay || G.loading || !G.s) return;
  Sound.init();
  const p = evPos(e);
  if (p.y < trayTop) return;
  let j = -1;
  for (let k = 0; k < G.s.cols.length; k++) if (Math.abs(p.x - trayX(k)) <= colW / 2) j = k;
  if (j < 0) return;
  // チュートリアル中は、光っている箱だけ押せる
  if (Tut.blocking()) {
    const w = Tut.wantCol();
    if (w < 0) return;
    if (j !== w) { Tut.nudge(); return; }
  }
  try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* 無視 */ }
  const press = { j, id: e.pointerId, x: p.x, y: p.y, previewed: false, timer: 0 };
  if (hasHoldPreview()) {
    press.timer = setTimeout(() => { if (G.press === press) { showPreview(j); press.previewed = true; } }, 320);
  }
  G.press = press;
  if (G.s && G.s.heads[j] < G.s.cols[j].length) G.tapFlash = { c: headBox(G.s, j).c, t0: G.rt };
});
canvas.addEventListener('pointermove', e => {
  if (!G.press || e.pointerId !== G.press.id || G.press.previewed) return;
  const p = evPos(e);
  if (Math.hypot(p.x - G.press.x, p.y - G.press.y) > 18) { clearTimeout(G.press.timer); G.press = null; }
});
canvas.addEventListener('pointerup', e => {
  if (!G.press || e.pointerId !== G.press.id) return;
  clearTimeout(G.press.timer);
  const pr = G.press;
  G.press = null;
  if (pr.previewed) G.preview = null;
  else if (Tut.holdMode()) Tut.nudge();
  else onTapCol(pr.j);
});
canvas.addEventListener('pointercancel', () => { if (G.press) clearTimeout(G.press.timer); G.press = null; G.preview = null; });
window.addEventListener('keydown', e => {
  if (Tut.blocking()) return;
  const k = e.key.toLowerCase();
  if (G.overlay) {
    if (G.overlay === 'lvup' && (k === 'escape' || k === 'enter' || k === ' ')) {
      e.preventDefault();
      closeQueenLvUpModal();
      return;
    }
    if (G.overlay === 'heart' && k === 'escape') {
      e.preventDefault();
      closeHeartModal(false);
      return;
    }
    if (G.overlay === 'prep' && k === 'escape') {
      e.preventDefault();
      if ($('#bPrepCancel')) $('#bPrepCancel').click();
      return;
    }
    if (G.overlay === 'info' && k === 'escape') {
      e.preventDefault();
      if (typeof closeInfoModal === 'function') closeInfoModal();
      return;
    }
    if (k === 'escape') {
      if (['settings', 'album', 'dev', 'view'].includes(G.overlay)) back();
      else if (['colony', 'missions', 'skins', 'bingo'].includes(G.overlay)) closeMeta();
    }
    return;
  }
  if (k >= '1' && k <= '9') { const j = +k - 1; if (G.s && j < G.s.cols.length) { Sound.init(); onTapCol(j); } }
  else if (k === 'z' || k === 'backspace') doUndo();
  else if (k === 'r') doRetry();
  else if (k === 'h') doHint();
  else if (save.settings.dev && k === '[') devStep(-1);
  else if (save.settings.dev && k === ']') devStep(1);
});
const on = (id, f) => $(id).addEventListener('click', f);
const back = () => { if (G.fromTitle === 'clear') showOv('clear'); else if (G.fromTitle) showOv('title'); else hideOv(); };
// はじめての「あそぶ」は、文字の説明ではなく、遊びながら教えるチュートリアルから始める
on('#bPlay', () => {
  Sound.init();
  if (!save.flags.help) { save.flags.help = 1; persist(); }
  startPlay();
});
on('#bTitleHelp', () => { Sound.init(); openHelp('title'); });
on('#bSetHelp', () => openHelp('settings'));
on('#bHelpClose', () => { if (G.helpFrom === 'title') showOv('title'); else if (G.helpFrom === 'settings') showOv('settings'); else startPlay(); });
on('#bHPrev', () => helpGo(-1));
on('#bHNext', () => helpGo(1));
on('#bHPractice', tutReplay);
on('#hDots', e => { const p = e.target && e.target.dataset ? e.target.dataset.p : null; if (p != null) { G.helpPage = +p; G.helpT = G.rt; Sound.tap(); renderHelp(); } });
(function helpSwipe() {
  const p = $('#hPic');
  let sx = null;
  p.addEventListener('pointerdown', e => { sx = e.clientX; });
  p.addEventListener('pointerup', e => {
    if (sx == null) return;
    const dx = e.clientX - sx;
    sx = null;
    helpGo(Math.abs(dx) > 40 && dx > 0 ? -1 : 1);
  });
})();
on('#bSetTut', tutReplay);
on('#bTitleAlbum', () => openAlbum(true));
on('#bAlbum', () => openAlbum(false));
on('#ov-clear .chip', () => { Sound.tap(); openAlbum('clear'); });
on('#bAlbumClose', back);
on('#bViewBack', () => openAlbum(G.fromTitle));
on('#bViewDecor', () => {
  const id = G.viewId;
  if (!id || !save.cleared[id]) return;
  if (!Array.isArray(save.roomArts)) save.roomArts = [];
  const idx = save.roomArts.indexOf(id);
  const art = getArt(id);
  if (idx >= 0) {
    save.roomArts.splice(idx, 1);
    persist();
    Sound.tap();
    updateViewDecorBtn(id);
    toast('🖼️ お部屋からはずしたよ');
  } else {
    let swapped = false;
    if (save.roomArts.length >= 3) { save.roomArts.shift(); swapped = true; }
    save.roomArts.push(id);
    persist();
    Sound.nice(); haptic(12);
    updateViewDecorBtn(id);
    toast(swapped ? ('🖼️ いちばん古い絵と入れ替えて「' + (art ? art.n : '') + '」を飾ったよ✨') : ('🖼️ 女王さまのお部屋に「' + (art ? art.n : '') + '」を飾ったよ！（食べ物+' + (save.roomArts.length * 2) + '%）'), 3200);
  }
});
on('#bViewPlay', () => { spendHeartForPlay({ id: G.viewId }, () => { loadLevel(G.viewId); }); });
on('#bUndo', doUndo);
on('#bRetry', doRetry);
on('#bHint', () => { Sound.init(); doHint(); });
on('#bScan', () => { Sound.init(); doScan(); });
on('#bSet', () => { G.fromTitle = false; showOv('settings'); });
on('#bTitleSet', () => { Sound.init(); Sound.tap(); G.fromTitle = true; showOv('settings'); });
on('#bTitleExp', () => { Sound.init(); Sound.tap(); startExpedition(); });
on('#bExpQuit', () => { Sound.tap(); G.expedition = null; showOv('title'); });
on('#bTitleArcade', () => { Sound.init(); Sound.tap(); showOv('arcade'); });
on('#bArcadeClose', () => { Sound.tap(); showOv('title'); });
on('#bTitleDrop', () => { Sound.init(); Sound.tap(); if (typeof window.openMiniDrop === 'function') window.openMiniDrop(); });
on('#bTitleDrop2', () => { Sound.init(); Sound.tap(); if (typeof window.openMiniDrop2 === 'function') window.openMiniDrop2(); });
on('#bTitleTsum', () => { Sound.init(); Sound.tap(); if (typeof window.openMiniTsum === 'function') window.openMiniTsum(); });
on('#bTitleTsum2', () => { Sound.init(); Sound.tap(); if (typeof window.openMiniTsum2 === 'function') window.openMiniTsum2(); });
on('#bTitleSnipe', () => { Sound.init(); Sound.tap(); if (typeof window.openMiniSnipe === 'function') window.openMiniSnipe(); });
on('#bTitleBounce', () => { Sound.init(); Sound.tap(); if (typeof window.openMiniBounce === 'function') window.openMiniBounce(); });
on('#bSetClose', back);
const goHomeMain = () => { Sound.init(); if (window.AF_switchHomeTab) window.AF_switchHomeTab('home'); showOv('title'); };
on('#bSetHome', goHomeMain);
on('#bHome', goHomeMain);
on('#bClearHome', goHomeMain);
on('#bJamHome', goHomeMain);
on('#bAlbumHome', goHomeMain);
on('#coinPill', () => { if (!G.overlay) { Sound.init(); openShop(null); } });
on('#bMQueen', () => { Sound.init(); openColony('title'); });
on('#bMMis', () => { Sound.init(); openMissions('title'); });
on('#bMBingo', () => { Sound.init(); openBingo('title'); });
on('#bMSkin', () => { Sound.init(); openSkins('title'); });
on('#bMShop', () => { Sound.init(); openShop('title'); });
on('#bQueenShop', () => { Sound.init(); openShop('colony', 'j_boost'); });
on('#bClearShop', () => { Sound.init(); openShop('clear'); });
on('#bClearQueen', () => openColony('clear'));
on('#bFeed', () => doFeed(false));
on('#bFeedAll', () => doFeed(true));
const onQueenTap = e => {
  if (e && e.target && e.target.closest('#bQueenZoom')) return;
  G.qBounce = 1; bounceQueenStage(); Sound.squeak();
  const curVst = typeof queenVisualState === 'function' ? queenVisualState(save.qlv) : null;
  if (curVst && G.queenViewStage != null && G.queenViewStage !== curVst.stageIdx && typeof QUEEN_STAGES !== 'undefined' && QUEEN_STAGES[G.queenViewStage]) {
    $('#qSay').textContent = '👑「' + QUEEN_STAGES[G.queenViewStage].say + '」';
  } else {
    $('#qSay').textContent = queenGreeting();
  }
};
on('#qCv', onQueenTap);
on('#queenStage', onQueenTap);
on('#bQueenZoom', e => {
  if (e && e.stopPropagation) e.stopPropagation();
  Sound.tap();
  openQueenZoom();
});
on('#bQueenBackNow', () => {
  G.queenViewStage = null;
  Sound.tap();
  renderColony();
  bounceQueenStage();
  $('#qSay').textContent = queenGreeting();
});
$('#queenGallery')?.addEventListener('click', e => {
  const b = e.target.closest('[data-qstage]');
  if (!b || typeof QUEEN_STAGES === 'undefined') return;
  const idx = Number(b.dataset.qstage);
  const st = QUEEN_STAGES[idx];
  if (!st) return;
  if (save.qlv < st.lv) {
    Sound.tap();
    toast('🔒 女王さま Lv.' + st.lv + ' で「' + st.name + '」のすがたが解放されるよ！', 2600);
    return;
  }
  const curVst = queenVisualState(save.qlv);
  G.queenViewStage = (idx === curVst.stageIdx) ? null : idx;
  Sound.tap();
  renderColony();
  bounceQueenStage();
  $('#qSay').textContent = idx === curVst.stageIdx ? queenGreeting() : ('👑「' + st.say + '」');
});
on('#bQZoomPrev', () => { Sound.tap(); stepQueenZoom(-1); });
on('#bQZoomNext', () => { Sound.tap(); stepQueenZoom(1); });
on('#bQZoomClose', () => { Sound.tap(); closeQueenZoom(); });
$('#queenZoomModal')?.addEventListener('click', e => {
  if (e.target && e.target.id === 'queenZoomModal') { Sound.tap(); closeQueenZoom(); }
});
on('#bQueenStoryAlert', () => {
  const b = $('#bQueenStoryAlert'), lv = b && Number(b.dataset.lv);
  if (lv) { Sound.tap(); openQueenStory(lv, 'colony'); }
});
$('#qKids')?.addEventListener('click', e => {
  const b = e.target.closest('[data-kid]');
  if (!b || b.classList.contains('lock') || typeof QUEEN_KIDS === 'undefined') return;
  const kid = QUEEN_KIDS.find(k => k.id === Number(b.dataset.kid));
  if (!kid) return;
  Sound.squeak();
  $('#qSay').textContent = kid.e + ' ' + kid.name + '「' + pick(kid.lines) + '」';
  bounceQueenStage();
});
$('#qStories')?.addEventListener('click', e => {
  const b = e.target.closest('[data-qstory]');
  if (!b || b.disabled) return;
  Sound.tap();
  openQueenStory(Number(b.dataset.qstory), 'colony');
});
on('#bStoryNext', () => advanceQueenStory(false));
on('#bStoryAll', () => advanceQueenStory(true));
$('#storyCv')?.addEventListener('click', () => advanceQueenStory(false));
on('#bQClose', closeMeta);
on('#bMisClose', closeMeta);
on('#bBingoClose', closeMeta);
on('#bBingoClaim', () => { Sound.init(); claimBingo(); });
on('#bSkClose', closeMeta);
on('#bGacha', () => { Sound.init(); doGacha(1); });
on('#bGacha10', () => { Sound.init(); doGacha(10); });
on('#bGachaAgain1', () => { Sound.init(); doGacha(1); });
on('#bGachaAgain10', () => { Sound.init(); doGacha(10); });
on('#bGachaClose', () => { Sound.tap(); showOv('skins'); });
on('#bShopClose', closeShop);
on('#bShopResetTest', () => {
  if (!save.settings.dev) return;
  save.shopBought = {};
  save.shopReceipts = [];
  save.royalPass = { tier: '', until: 0, joinAt: 0, lastClaimDay: '', months: 0 };
  persist();
  Sound.undo();
  updateHeartUI();
  renderShop();
  toast('🛠️ テスト用の購入履歴をリセットしたよ');
});
$('#shopModeTabs')?.addEventListener('click', e => {
  const btn = e.target.closest('.shop-mode-btn');
  if (!btn || !btn.dataset.mode) return;
  Sound.tap();
  if (btn.dataset.mode === 'coin-shop') G.shopCat = 'use';
  else if (G.shopCat === 'use') G.shopCat = 'all';
  renderShop();
});
$('#shopTabs').addEventListener('click', e => {
  const btn = e.target.closest('.shop-tab');
  if (!btn || !btn.dataset.cat) return;
  Sound.tap();
  G.shopCat = btn.dataset.cat;
  renderShop();
});
$('#shopQtyBar')?.addEventListener('click', e => {
  const btn = e.target.closest('.shop-qty');
  if (!btn || !btn.dataset.qty) return;
  Sound.tap();
  G.shopQty = Math.max(1, Math.min(99, Number(btn.dataset.qty) || 1));
  renderShop();
});
$('#shopList').addEventListener('click', e => {
  const rpBtn = e.target.closest('.shop-buy[data-royal-pass]');
  if (rpBtn && !rpBtn.disabled) {
    Sound.init();
    buyRoyalPass(rpBtn.dataset.royalPass);
    return;
  }
  const coinBtn = e.target.closest('.shop-buy[data-coin-use]');
  if (coinBtn && !coinBtn.disabled) {
    Sound.init();
    buyCoinUseItem(coinBtn.dataset.coinUse);
    return;
  }
  const jxBtn = e.target.closest('.shop-buy[data-jewel-ex]');
  if (jxBtn && !jxBtn.disabled) {
    Sound.init();
    buyJewelExchange(jxBtn.dataset.jewelEx);
    return;
  }
  const btn = e.target.closest('.shop-buy[data-pack]');
  if (!btn || btn.disabled) return;
  Sound.init();
  buyShopPack(btn.dataset.pack, G.shopQty || 1);
});
function claimDailyReward() {
  Sound.init();
  const P = G.dailyP;
  if (P) {
    save.daily = {
      day: dayKey(),
      streak: P.st,
      total: P.total,
      guardYm: P.guarded ? P.ymNow : (save.daily && save.daily.guardYm) || ''
    };
    save.coins += P.coins;
    if (P.jewel) save.jewels = (save.jewels || 0) + P.jewel;
    save.hintT++;
    save.scanT++;
    if (P.ticket) save.tickets += P.ticket;
    grantHearts(0, true);
    if (typeof claimRoyalPassDaily === 'function') claimRoyalPassDaily(true);
    persist(); G.dailyP = null;
    Sound.coin(); updateCoins(true);
    Fx.burst(innerWidth / 2, innerHeight * 0.4, 40, 320, ['star', 'dot']);
  }
}
on('#bDayOk', () => { claimDailyReward(); startPlay(); });
on('#bDayHome', () => { claimDailyReward(); showOv('title'); setTimeout(() => { flyRewardToHud('coin', 6); flyRewardToHud('heart', 4); }, 80); });
on('#bNext', () => {
  if (G.nextBusy) return;
  G.nextBusy = true; $('#bNext').disabled = true;
  const resetNext = () => { G.nextBusy = false; $('#bNext').disabled = false; };
  if (G.level && G.level.custom) {
    G.reveal = null; G.clearTok++;
    if (window.AF_openMaker) window.AF_openMaker(); else showOv('title');
    return;
  }
  if (G.dailyChallenge && G.dailyChallenge.levelId === G.levelId) {
    G.reveal = null; G.clearTok++;
    if (window.AF_openRanking) window.AF_openRanking('daily', 'title'); else showOv('title');
    return;
  }
  if (G.expedition && G.expedition.active) {
    G.reveal = null; G.clearTok++;
    if (G.expedition.round < G.expedition.stages.length - 1) openExpBuffModal();
    else { resetNext(); startExpedition(); }
    return;
  }
  if (G.rivalChallenge && G.rivalChallenge.levelId === G.levelId) {
    G.reveal = null; G.clearTok++; G.rivalChallenge = null;
    showOv('title');
    return;
  }
  const id = G.levelId, nx = nextOf(id);
  if (!nx) {
    if (save.newArts.indexOf(id) >= 0) flyToAlbum(id);
    G.reveal = null; G.clearTok++;
    hideOv();
    openAlbum(false);
    return;
  }
  spendHeartForPlay({ id: nx, onCancel: resetNext }, () => {
    if (save.newArts.indexOf(id) >= 0) flyToAlbum(id);
    G.reveal = null; G.clearTok++;
    loadLevel(nx);
  });
});
on('#bReplay', () => {
  const isCustom = !!(G.level && G.level.custom && G.customArt && window.AF_loadCustomLevel);
  spendHeartForPlay({ id: G.levelId, free: isCustom }, () => {
    G.reveal = null; G.clearTok++; updateBadge();
    if (isCustom) {
      const goCustom = () => { hideOv(); window.AF_loadCustomLevel(G.customArt); };
      if (!G.auto && window.AF_FX && typeof window.AF_FX.playStageIris === 'function') window.AF_FX.playStageIris(goCustom, { icon: '🎨' });
      else goCustom();
    }
    else if (G.dailyChallenge && G.dailyChallenge.levelId === G.levelId) loadLevel(G.levelId, { daily: true });
    else if (G.expedition && G.expedition.active) loadLevel(G.levelId, { exp: true });
    else if (G.rivalChallenge && G.rivalChallenge.levelId === G.levelId) loadLevel(G.levelId, { rival: true });
    else loadLevel(G.levelId);
  });
});
function getMyChallengeNick() {
  try {
    const o = JSON.parse(localStorage.getItem('antflow-rank-cfg-v1') || '{}');
    if (o && typeof o.nick === 'string' && o.nick.trim()) return o.nick.trim().slice(0, 14);
  } catch (e) {}
  try {
    const mk = (localStorage.getItem('antflow-nick-v1') || '').trim();
    if (mk && mk !== '名無しのありんこ') return mk.slice(0, 14);
  } catch (e) {}
  return '名軍師ありんこ';
}
on('#bClearChallenge', async () => {
  Sound.tap();
  const s = G.lastShare || { pos: 1, name: '', stars: 3, sec: 10, maxChain: 0, custom: false };
  if (s.custom) return;
  const nick = getMyChallengeNick();
  const base = appBaseUrl();
  const params = new URLSearchParams();
  params.set('ch', String(s.pos || 1));
  params.set('t', String(s.sec || 10));
  if (s.maxChain >= 2) params.set('mc', String(s.maxChain));
  params.set('n', nick);
  const url = base + '?' + params.toString();
  const chainPart = s.maxChain >= 2 ? '・最大' + s.maxChain + 'れんさ' : '';
  const text = '⚔️【ありんこ王国 挑戦状】\n' + nick + 'さんの記録（Lv.' + s.pos + (s.name ? '「' + s.name + '」' : '') + '：' + s.sec + '秒' + chainPart + '）を超えられるか！？🐜🔥\nURLからすぐゴースト対戦！\n#ありんこ王国';
  if (navigator.share) {
    try { await navigator.share({ title: '⚔️ ありんこ王国 挑戦状！', text, url }); return; }
    catch (e) { if (e && e.name === 'AbortError') return; }
  }
  if (navigator.clipboard && navigator.clipboard.writeText) {
    try {
      await navigator.clipboard.writeText(text + '\n' + url);
      toast('⚔️ 挑戦状URLをコピーしたよ！友達に送って勝負しよう🔥', 3400);
      return;
    } catch (e) {}
  }
  window.open('https://twitter.com/intent/tweet?text=' + encodeURIComponent(text) + '&url=' + encodeURIComponent(url), '_blank', 'noopener');
});
on('#bChalStart', () => {
  Sound.init(); Sound.tap();
  const rc = G.pendingChallenge;
  if (!rc) { showOv('title'); return; }
  G.rivalChallenge = rc;
  G.pendingChallenge = null;
  G.reveal = null; G.clearTok++;
  hideOv();
  loadLevel(rc.levelId, { rival: true });
  toast('⚔️ ' + rc.name + 'さんの記録（' + rc.targetSec + '秒）に挑戦スタート！', 3200);
});
on('#bChalCancel', () => {
  Sound.tap();
  G.pendingChallenge = null;
  showOv('title');
});
(function checkIncomingChallengeUrl() {
  try {
    const sp = new URLSearchParams(location.search);
    const chRaw = sp.get('ch'), tRaw = sp.get('t');
    if (!chRaw || !tRaw) return;
    const pos = clamp(parseInt(chRaw, 10) || 0, 1, TOTAL);
    const targetSec = Math.round(parseFloat(tRaw) * 10) / 10;
    if (!(pos >= 1 && targetSec >= 0.5 && targetSec <= 9999)) return;
    const maxChain = clamp(parseInt(sp.get('mc') || '0', 10) || 0, 0, 9);
    const name = String(sp.get('n') || 'ライバルありんこ').trim().slice(0, 14) || 'ライバルありんこ';
    const levelId = idAt(pos);
    const art = getArt(levelId);
    const escC = s => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    G.pendingChallenge = { pos, levelId, targetSec, maxChain, name };
    setTimeout(() => {
      if (!G.pendingChallenge) return;
      const cv = $('#chalCv');
      if (cv && art && typeof drawThumb === 'function') drawThumb(cv, art, 96, false);
      const meta = $('#chalMeta');
      if (meta) {
        meta.innerHTML =
          '挑戦者：<b>' + escC(name) + '</b><br>' +
          'ステージ：<b>Lv.' + pos + (art ? '「' + escC(art.n) + '」' : '') + '</b><br>' +
          '目標タイム：<b>' + targetSec + '秒</b>' + (maxChain >= 2 ? '（最大<b>' + maxChain + 'れんさ</b>）' : '') + '<br>' +
          '<small style="color:#8a6274">※ プレイ中は相手のゴースト進捗バーとリアルタイム競争！</small>';
      }
      showOv('challenge');
    }, 260);
  } catch (e) {}
})();
on('#bClearShare', async () => {
  Sound.tap();
  const s = G.lastShare || { pos: 1, name: '', stars: 3, sec: 0, custom: false, url: appBaseUrl() };
  const stars = '★'.repeat(s.stars) + '☆'.repeat(3 - s.stars);
  const text = s.custom
    ? 'ありんこ王国のオリジナルステージ「' + (s.name || 'オリジナル') + '」を ' + stars + '（' + s.sec + '秒）でクリア！🐜🍬\n#ありんこ王国'
    : 'ありんこ王国 レベル' + s.pos + (s.name ? '「' + s.name + '」' : '') + 'を ' + stars + '（' + s.sec + '秒）でクリア！🐜🍬\n#ありんこ王国 #ピクセルアートパズル';
  const url = s.url || appBaseUrl();
  if (navigator.share) {
    try { await navigator.share({ title: 'ありんこ王国｜ピクセルアートパズル', text, url }); return; }
    catch (e) { if (e && e.name === 'AbortError') return; }
  }
  const xUrl = 'https://twitter.com/intent/tweet?text=' + encodeURIComponent(text) + '&url=' + encodeURIComponent(url);
  const w = window.open(xUrl, '_blank', 'noopener');
  if (!w && navigator.clipboard) {
    navigator.clipboard.writeText(text + '\n' + url).then(() => toast('シェア文をコピーしたよ！')).catch(() => {});
  }
});
on('#bCfCancel', () => {
  Sound.tap();
  const cf = G.cf; G.cf = null;
  if (cf && cf.prev) showOv(cf.prev); else hideOv();
});
on('#bCfOk', () => {
  Sound.init();
  const cf = G.cf; G.cf = null;
  if (!cf) { hideOv(); return; }
  if (cf.prev) showOv(cf.prev); else hideOv();
  cf.onOk();
});
on('#bJamUndo', doUndo);
on('#bJamRetry', doRetry);
on('#bJamClose', () => { G.jamDismissed = true; G.rewindTok++; hideOv(); });
on('#bJamRewind', () => {
  const t = G.rewindTo;
  if (t < 0 || t >= G.undo.length) return;
  const n = G.undo.length - t;
  const info = payInfo('rewind');
  let rescued = false;
  if (!info.ok) {
    rescued = true;
  } else if (!pay('rewind')) {
    return;
  }
  G.rewindTok++;
  G.s = G.undo[t]; G.undo.length = t; G.moves.length = t; G.queued = null;
  if (G.run) G.run.undos++;
  resetVisual(); hideOv(); Sound.undo(); haptic(12); updateTip();
  toast(rescued ? '🐜 ありんこ応援レスキュー！' + n + '手もどしたよ✨' : '⏪ ' + n + '手もどしたよ。ここからなら解ける！', 2600);
});
const SEEN_VER_KEY = 'antflow-seen-ver';
const appUpd = { checked: false, lastCheck: 0, hasUpdate: false, data: null, openHist: false, showAllHist: false, justUpdated: false, busy: false };
function escUpd(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
async function execAppUpdateNow() {
  if (appUpd.busy) return;
  appUpd.busy = true;
  const b = $('#bAppUpdate'), bt = $('#bTitleUpdate');
  if (b) { b.disabled = true; b.textContent = '🔄 更新中…'; }
  if (bt) { bt.disabled = true; bt.textContent = '🔄 更新中…'; }
  toast('🔄 最新版を取得しています…', 5000);
  const files = [location.pathname, 'index.html', 'version.json', 'style.css', 'boot.js', 'boot_check.js', ...(window.AF_FILES || [])];
  await Promise.all(files.map(f => fetch(f, { cache: 'reload' }).catch(() => {})));
  const u = new URL(location.href);
  u.searchParams.set('u', String(Date.now()));
  location.replace(u.toString());
}
function runAppUpdate() {
  const d = appUpd.data;
  const noteHint = appUpd.hasUpdate && d && d.headline ? '【新機能】' + d.headline + ' ／ ' : '';
  confirmSpend({
    title: appUpd.hasUpdate ? '🔴 新しいバージョンに更新' : '🔄 アプリを最新に更新',
    desc: noteHint + 'サーバーから最新のプログラムやステージデータを取得しなおして、アプリを再読み込みします。プレイ中の盤面はリセットされますが、クリア状況・コイン・アルバム・女王さまなどのセーブデータは消えません。',
    costText: 'セーブデータはそのまま保持されます（通信が発生します）',
    okLabel: '更新する！'
  }, execAppUpdateNow);
}
function parseUpdDate(dateStr, fallbackDate, timeStr) {
  const s = String(dateStr || fallbackDate || '').trim();
  let ms = 0;
  const mFull = s.match(/^(\d{4})[\/\-](\d{1,2})[\/\-](\d{1,2})/);
  if (mFull) ms = Date.UTC(+mFull[1], +mFull[2] - 1, +mFull[3]);
  else {
    const mMd = s.match(/^(\d{1,2})[\/\-](\d{1,2})/);
    if (mMd) {
      const fb = String(fallbackDate || '').match(/^(\d{4})/);
      const y = fb ? +fb[1] : new Date().getFullYear();
      ms = Date.UTC(y, +mMd[1] - 1, +mMd[2]);
    } else return Date.now();
  }
  const tm = String(timeStr || '').match(/^(\d{1,2}):(\d{2})$/);
  if (tm) ms += ((+tm[1]) * 60 + (+tm[2])) * 60000 - 9 * 3600000;
  return ms;
}
function syncUpdatesToInbox(data) {
  if (!data) return;
  if (typeof window.AF_pushInboxItem !== 'function') {
    setTimeout(() => syncUpdatesToInbox(data), 400);
    return;
  }
  const hist = Array.isArray(data.history) && data.history.length
    ? data.history.slice(0, 30)
    : [{ version: data.version, date: data.date, time: data.time, title: data.headline || '最新アップデート', notes: data.notes || [] }];
  // 古い順に unshift して、おてがみ箱の上から新しい順に並べる（最新1件のみ未読、過去履歴は既読アーカイブ）
  for (let i = hist.length - 1; i >= 0; i--) {
    const h = hist[i];
    if (!h || !h.version) continue;
    const notes = Array.isArray(h.notes) ? h.notes : [];
    const tag = [h.date ? String(h.date).replace(/^\d{4}\//, '') : '', h.time || ''].filter(Boolean).join(' ');
    const body = (notes.length ? notes.map(n => '・' + n).join('\n') : (data.headline || 'アプリがアップデートされました！')) +
      '\n\n※ ありんこ王国はこれからもどんどん新機能を追加していくよ！';
    window.AF_pushInboxItem({
      id: 'upd-' + h.version,
      kind: 'update',
      badge: '🚀 アップデート',
      title: '【更新】' + (h.title || data.headline || '最新アップデート') + (tag ? '（' + tag + '）' : ''),
      body,
      at: parseUpdDate(h.date, data.date, h.time) + (hist.length - i) * 1000,
      read: i > 0
    });
  }
}
function openInfoModal(forceMode) {
  const d = appUpd.data;
  if (!d) return;
  const isUpd = forceMode ? (forceMode === 'update') : !!appUpd.hasUpdate;
  const shortDate = d.date ? d.date.replace(/^\d{4}\//, '') : '';
  const verLabel = [shortDate, d.time ? d.time : ''].filter(Boolean).join(' ');
  const badgeEl = $('#infoBadge'), bodyEl = $('#infoBody'), footEl = $('#infoFoot');
  if (badgeEl) {
    badgeEl.className = 'info-badge' + (isUpd ? '' : ' done');
    badgeEl.textContent = isUpd
      ? ('🔴 NEW! 更新があります' + (verLabel ? '（' + verLabel + '）' : ''))
      : ('🎉 アップデート完了！' + (verLabel ? '（' + verLabel + '）' : ''));
  }
  const notes = Array.isArray(d.notes) ? d.notes : [];
  if (bodyEl) {
    let bHtml = '';
    if (d.headline) bHtml += '<div class="info-hl">✨ ' + escUpd(d.headline) + '</div>';
    if (notes.length) bHtml += '<ul class="info-ul">' + notes.map(n => '<li>' + escUpd(n) + '</li>').join('') + '</ul>';
    if (isUpd) bHtml += '<div class="info-note">💡「今すぐ更新する！」で最新版になります（セーブデータは消えません）</div>';
    bodyEl.innerHTML = bHtml;
    bodyEl.scrollTop = 0;
  }
  if (footEl) {
    footEl.innerHTML = isUpd
      ? '<button type="button" class="big pulse" id="bInfoUpdate">🔄 今すぐ更新する！</button><button type="button" class="big sec" id="bInfoClose">あとで（とじる）</button>'
      : '<button type="button" class="big" id="bInfoClose">OK（とじる）</button>';
  }
  const prevOv = G.overlay;
  showOv('info');
  // 背面に直前の画面（ホーム）を残し、裏のステージが透けないようにする
  if (prevOv && prevOv !== 'info') { const po = document.getElementById('ov-' + prevOv); if (po) po.classList.add('show'); }
}
function closeInfoModal() {
  Sound.tap();
  appUpd.modalDismissed = true;
  if (appUpd.justUpdated) {
    appUpd.justUpdated = false;
    try { if (window.AF_APP_VER) localStorage.setItem(SEEN_VER_KEY, window.AF_APP_VER); } catch (e) {}
  }
  renderUpdateBox();
  showOv('title');
}
function maybeAutoOpenInfo() {
  if (appUpd.modalDismissed || !appUpd.data) return;
  if (!appUpd.hasUpdate && !appUpd.justUpdated) return;
  if (G.overlay !== 'title') return;
  const ovT = $('#ov-title');
  if (ovT && ovT.classList.contains('first-run')) return;
  openInfoModal(appUpd.hasUpdate ? 'update' : 'done');
}
function renderUpdateBox() {
  const box = $('#homeUpdateBox');
  const setDot = $('#setUpdDot');
  const setBtn = $('#bAppUpdate');
  if (setDot) setDot.classList.toggle('on', appUpd.hasUpdate);
  if (setBtn && !appUpd.busy) {
    setBtn.textContent = appUpd.hasUpdate ? '🔴 NEW! アプリを最新に更新（新機能あり）' : '🔄 アプリを最新に更新';
  }
  // ホーム上部の #homeTopAlerts には1行のスリムバーのみ表示（下部の▶あそぶボタンを絶対に隠さない）
  const topSlot = $('#homeTopAlerts'), footSlot = $('#homeFooterVer');
  if (box && footSlot && box.parentNode !== footSlot) footSlot.appendChild(box);
  if (topSlot) {
    let mini = $('#homeUpdMini');
    if (appUpd.hasUpdate) {
      if (!mini) {
        mini = document.createElement('div');
        mini.id = 'homeUpdMini';
        mini.className = 'upd-mini-bar';
        topSlot.insertBefore(mini, topSlot.firstChild);
      }
      mini.innerHTML =
        '<span>🔴 新しいバージョンがあります！</span>' +
        '<div class="upd-mini-acts">' +
          '<button type="button" class="upd-mini-btn sec" data-upd-mini="detail">内容</button>' +
          '<button type="button" class="upd-mini-btn" data-upd-mini="go">🔄 更新</button>' +
        '</div>';
    } else if (mini) {
      mini.remove();
    }
  }
  if (!box) return;
  const d = appUpd.data, curVer = window.AF_APP_VER || '';
  const shortDate = d && d.date ? d.date.replace(/^\d{4}\//, '') : '';
  const verLabel = [shortDate, d && d.time ? d.time : ''].filter(Boolean).join(' ');
  box.classList.toggle('has-new', appUpd.hasUpdate);
  let html = '<div class="upd-top"><div class="upd-left">';
  if (appUpd.hasUpdate) {
    html += '<span class="upd-badge">🔴 NEW! 更新あり</span>';
    if (verLabel) html += '<span style="font-size:10.5px;font-weight:900;color:#c03060">' + escUpd(verLabel) + '</span>';
    html += '</div><button type="button" class="upd-btn" id="bTitleUpdate">🔄 今すぐ更新！</button></div>';
  } else if (appUpd.checked && d) {
    html += '<span class="upd-badge">✨ 最新版' + (verLabel ? ' ' + escUpd(verLabel) : '') + '</span>';
    html += '</div><div style="display:flex;gap:4px;flex:0 0 auto">' +
      '<button type="button" class="upd-hist-btn" data-upd="recheck">🔄 更新確認</button>' +
      '<button type="button" class="upd-hist-btn" data-upd="hist">📜 履歴 ' + (appUpd.openHist ? '▲' : '▼') + '</button>' +
      '</div></div>';
  } else {
    html += '<span class="upd-badge">✨ 更新を確認中…</span></div>' +
      '<button type="button" class="upd-hist-btn" data-upd="recheck">🔄 更新確認</button></div>';
  }
  if (appUpd.hasUpdate && d) {
    const notes = Array.isArray(d.notes) ? d.notes : [];
    html += '<div class="upd-notes">';
    if (d.headline) html += '<div class="upd-hl">✨ ' + escUpd(d.headline) + '</div>';
    if (notes.length) html += '<ul class="upd-ul">' + notes.map(n => '<li>' + escUpd(n) + '</li>').join('') + '</ul>';
    html += '<div class="upd-sub">※「今すぐ更新！」で最新版になります（セーブデータは消えません）</div></div>';
  } else if (d && appUpd.openHist) {
    html += '<div class="upd-notes">';
    const hist = Array.isArray(d.history) && d.history.length ? d.history : [{ version: d.version, date: shortDate, time: d.time, title: d.headline || '最新アップデート', notes: d.notes || [] }];
    const shown = appUpd.showAllHist ? hist : hist.slice(0, 5);
    html += '<div class="upd-hl">🚀 どんどん進化中！' + (appUpd.showAllHist ? 'すべてのアップデート履歴' : '最近のアップデート') + '</div>';
    html += shown.map(h => {
      const tag = [h.date, h.time].filter(Boolean).join(' ');
      return '<div class="upd-hitem"><b>' + (tag ? '[' + escUpd(tag) + '] ' : '') + escUpd(h.title || '') + '</b>' +
        (Array.isArray(h.notes) && h.notes.length ? '<ul class="upd-ul">' + h.notes.map(n => '<li>' + escUpd(n) + '</li>').join('') + '</ul>' : '') +
        '</div>';
    }).join('');
    if (hist.length > 5) {
      html += '<div style="margin-top:6px;text-align:center"><button type="button" class="upd-hist-btn" data-upd="more">' +
        (appUpd.showAllHist ? '▲ 最新の5件だけ表示' : '📜 古い履歴もすべて見る（あと' + (hist.length - 5) + '件）') + '</button></div>';
    }
    html += '<div class="upd-sub" style="display:flex;justify-content:space-between;align-items:center;margin-top:6px"><span>💌 おてがみ箱にも残るよ</span><button type="button" class="upd-hist-btn" data-upd="recheck">🔄 更新を確認</button></div>';
    html += '</div>';
  }
  box.innerHTML = html;
  if (typeof setNumBadge === 'function') {
    const updReady = !!(appUpd.hasUpdate || appUpd.justUpdated);
    setNumBadge('#tabBadgeMore', updReady ? 1 : 0, updReady ? '!' : '');
    const hudDot = $('#hudSetDot');
    if (hudDot) hudDot.classList.toggle('on', updReady);
  }
}
async function checkAppUpdate(force) {
  const now = Date.now();
  if (!force && now - appUpd.lastCheck < 60000) return appUpd.hasUpdate;
  appUpd.lastCheck = now;
  try {
    const res = await fetch('version.json?_=' + now, { cache: 'no-store' });
    if (!res.ok) return false;
    const data = await res.json();
    if (!data || !data.version) return false;
    appUpd.data = data;
    appUpd.checked = true;
    const curVer = window.AF_APP_VER || '';
    appUpd.hasUpdate = !curVer || data.version !== curVer;
    if (!appUpd.hasUpdate && curVer) {
      let seen = '';
      try { seen = localStorage.getItem(SEEN_VER_KEY) || ''; } catch (e) {}
      if (seen && seen !== curVer) appUpd.justUpdated = true;
      else if (!seen) { try { localStorage.setItem(SEEN_VER_KEY, curVer); } catch (e) {} }
    }
    syncUpdatesToInbox(data);
    renderUpdateBox();
    maybeAutoOpenInfo();
    return appUpd.hasUpdate;
  } catch (e) {
    renderUpdateBox();
    return false;
  }
}
(function bindInfoModalEvents() {
  const bX = $('#bInfoX');
  if (bX) bX.addEventListener('click', closeInfoModal);
  const ovInfo = $('#ov-info');
  if (ovInfo) {
    ovInfo.addEventListener('click', e => {
      if (e.target === ovInfo) { closeInfoModal(); return; }
      if (e.target.closest('#bInfoClose')) { closeInfoModal(); return; }
      if (e.target.closest('#bInfoUpdate')) { Sound.tap(); execAppUpdateNow(); }
    });
  }
  const topSlot = $('#homeTopAlerts');
  if (topSlot) {
    topSlot.addEventListener('click', e => {
      const btn = e.target.closest('[data-upd-mini]');
      if (!btn) return;
      Sound.tap();
      if (btn.dataset.updMini === 'detail') openInfoModal('update');
      else if (btn.dataset.updMini === 'go') execAppUpdateNow();
    });
  }
})();
const homeUpdEl = $('#homeUpdateBox');
if (homeUpdEl) {
  homeUpdEl.addEventListener('click', async e => {
    const histBtn = e.target.closest('[data-upd="hist"]');
    if (histBtn) {
      Sound.tap();
      if (appUpd.justUpdated) {
        appUpd.justUpdated = false;
        try { if (window.AF_APP_VER) localStorage.setItem(SEEN_VER_KEY, window.AF_APP_VER); } catch (er) {}
      }
      appUpd.openHist = !appUpd.openHist;
      renderUpdateBox();
      return;
    }
    const moreBtn = e.target.closest('[data-upd="more"]');
    if (moreBtn) { Sound.tap(); appUpd.showAllHist = !appUpd.showAllHist; renderUpdateBox(); return; }
    const okBtn = e.target.closest('[data-upd="ok"]');
    if (okBtn) {
      Sound.tap();
      appUpd.justUpdated = false;
      try { if (window.AF_APP_VER) localStorage.setItem(SEEN_VER_KEY, window.AF_APP_VER); } catch (er) {}
      renderUpdateBox();
      return;
    }
    const recheckBtn = e.target.closest('[data-upd="recheck"]');
    if (recheckBtn) {
      Sound.tap();
      recheckBtn.textContent = '確認中…';
      appUpd.modalDismissed = false;
      const found = await checkAppUpdate(true);
      if (!found) toast('✨ すでに最新版です！');
      return;
    }
    if (e.target.closest('#bTitleUpdate')) {
      Sound.tap();
      execAppUpdateNow();
    }
  });
}
renderUpdateBox();
checkAppUpdate(true);
on('#bAppUpdate', runAppUpdate);
on('#bReset', () => {
  const msg = isDevMode()
    ? '開発モード用のセーブデータ（クリア状況・アルバム・コイン・女王さま・きせかえ）をリセットしますか？\n※通常セーブはそのまま残ります'
    : 'クリア状況・アルバム・コイン・女王さま・きせかえをすべてリセットしますか？';
  if (!confirm(msg)) return;
  save.level = idAt(1); save.maxLevel = 1; save.cleared = {}; save.newArts = [];
  metaInit(true);
  Tut.q = []; Tut.cur = null; Tut.hide();
  G.perk = perks(); G.spdMul = G.perk.speed; G.streak = 0;
  antCache.clear(); mascotCache = null; albumCvCache.clear();
  persist(); updateBadge(); updateCoins();
  hideOv(); loadLevel(idAt(1));
});
on('#bDev', () => { G.fromTitle = false; showOv('dev'); renderDev(); });
on('#bTitleDev', () => { G.fromTitle = true; showOv('dev'); renderDev(); });
on('#bDevPrev', () => devStep(-1));
on('#bDevNext', () => devStep(1));
on('#bDevClose', back);
on('#bDevGen', devPregen);
on('#bDevAuto', () => { const v = !G.auto; setAuto(v); if (v) hideOv(); });
on('#bStageDevAuto', () => { Sound.init(); Sound.tap(); setAuto(!G.auto); });
on('#bStageDevSamba', () => { Sound.init(); Sound.tap(); devJumpSamba(); });
on('#bStageDevDanceShort', () => { Sound.init(); Sound.tap(); devPreviewDance(false); });
on('#bStageDevDanceGrand', () => { Sound.init(); Sound.tap(); devPreviewDance(true); });
on('#bStageDevWin', () => { Sound.init(); Sound.tap(); devInstantClear(); });
on('#bStageDevAct', () => { Sound.init(); Sound.tap(); if (typeof seekSambaAct === 'function') seekSambaAct(); });
on('#bStageDevStop', () => {
  Sound.init(); Sound.tap();
  if (!G.sambaDance) return;
  if (G.sambaDance.preview) stopDevDancePreview();
  else { G.sambaDance = null; syncDevDanceUI(); if (G.pendingWin && !G.clearShown) showClear(); }
});
on('#bDevSamba', () => { Sound.init(); Sound.tap(); devJumpSamba(); });
on('#bDevDanceShort', () => { Sound.init(); Sound.tap(); devPreviewDance(false); });
on('#bDevDanceGrand', () => { Sound.init(); Sound.tap(); devPreviewDance(true); });
on('#bDevWin', () => { Sound.init(); Sound.tap(); devInstantClear(); });
on('#bDevFirstRun', () => {
  G.firstSim = true;
  Tut.q = []; Tut.cur = null; Tut.hide(); hideMicroGuide(true);
  loadLevel(idAt(1));
  showOv('title');
  renderTitle();
  toast('🌱 初回起動テストを開始します（セーブは変更されません）', 2200);
});
on('#bDevClear', () => {
  if (!confirm('生成済みステージのデータを削除しますか？')) return;
  G.genBusy = false;
  const del = [];
  for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && k.indexOf(LV_KEY) === 0) del.push(k); }
  del.forEach(k => localStorage.removeItem(k));
  levelCache.clear(); renderDev(); toast('生成キャッシュを削除しました');
});
document.querySelectorAll('[data-k]').forEach(inp => {
  const k = inp.dataset.k;
  inp.checked = !!save.settings[k];
  inp.addEventListener('change', () => {
    if (k === 'dev') {
      if (!toggleDevMode(inp.checked)) {
        inp.checked = isDevMode();
        return;
      }
      toast(isDevMode() ? '🛠️ 開発モード ON（開発用セーブ）' : '開発モード OFF（通常セーブ）');
      return;
    }
    save.settings[k] = inp.checked; persist();
    if (k === 'cb') { buildSprites(); G.boardDirty = true; }
    if (k === 'wash') G.boardDirty = true;
    if (k === 'bgm') { Sound.init(); if (inp.checked) Sound.startBgm(); else Sound.stopBgm(); }
    G.hudDirty = true;
  });
});
document.querySelectorAll('[data-v]').forEach(inp => {
  const k = inp.dataset.v, lab = $('#' + inp.dataset.l);
  const show = () => { lab.textContent = inp.value; inp.style.setProperty('--p', inp.value + '%'); };
  inp.value = save.settings[k];
  show();
  inp.addEventListener('input', () => { save.settings[k] = +inp.value; show(); Sound.applyVol(); });
  inp.addEventListener('change', () => {
    persist(); Sound.init();
    if (k === 'sfxVol') { Sound.lastPop = 0; Sound.pop(); }
  });
});
if ($('#bJamShop')) $('#bJamShop').addEventListener('click', () => { Sound.tap(); openShop('jam', 'j_undo'); });
let heroBubbleTimer = 0;
const HERO_CHATS = ['キャンディ運ぶよ！🍬', 'きょうもいっしょに遊ぼう！✨', '女王さまも応援してるよ👑', '指揮官どの、まかせて！', 'みんな仲良しひだまりコロニー♪', 'おみやげたくさん見つけよう！'];
function onMascotTap() {
  const ant = $('#afHeroAnt'), bbl = $('#afHeroBubble');
  if (ant) { ant.classList.remove('hop'); void ant.offsetWidth; ant.classList.add('hop'); }
  if (window.AF_FX && window.AF_FX.playMascotBurst) window.AF_FX.playMascotBurst(ant);
  if (Sound && Sound.squeak) Sound.squeak();
  if (bbl) {
    const sk = save.skin && save.skin !== 'none' ? SKINS.find(x => x.k === save.skin) : null;
    let pool = sk ? HERO_CHATS.concat(['「' + sk.n + '」女王さまのお見立てなんだ♪', sk.e + ' おそろいのユニフォームどう？']) : HERO_CHATS.slice();
    const hMax = typeof heartMax === 'function' ? heartMax() : HEART_MAX;
    if (!hasHeartInf() && syncHearts(false) >= hMax) {
      pool = pool.concat(['❤️ ハートまんたん！いま遊ばなきゃもったいないよ♪', '❤️ 回復タイマー止まってるよ！1面あそぼう✨']);
    }
    showHeroBubble(pool[Math.floor(Math.random() * pool.length)], 2400);
  }
}
if ($('#mascot')) $('#mascot').addEventListener('click', onMascotTap);
if ($('#afHeroAnt')) $('#afHeroAnt').addEventListener('click', onMascotTap);
document.addEventListener('visibilitychange', () => {
  lastT = performance.now();
  if (Sound.ctx) {
    if (document.hidden) Sound.ctx.suspend();
    else if (typeof Sound.restoreAudio === 'function') Sound.restoreAudio();
    else Sound.ctx.resume();
  }
  if (document.hidden) {
    notifyHeartSchedule(true);
  } else {
    updateHeartUI();
    checkAppUpdate(false);
  }
});
if (window.ResizeObserver) new ResizeObserver(() => layout()).observe(stage); else window.addEventListener('resize', layout);

/* ================= メインループ ================= */
let lastT = performance.now(), lastDrawT = 0, lastOvDrawT = 0;
const afPerf = { avgMs: 0, slowCnt: 0, maxMs: 0 };
function frame(now) {
  const rawMs = now - lastT;
  if (rawMs > 0 && rawMs < 2000) {
    afPerf.avgMs = afPerf.avgMs ? afPerf.avgMs * 0.96 + rawMs * 0.04 : rawMs;
    if (rawMs > 80) afPerf.slowCnt++;
    if (rawMs > afPerf.maxMs) afPerf.maxMs = rawMs;
  }
  const rdt = Math.min(0.05, Math.max(0, rawMs / 1000));
  lastT = now;
  G.rt += rdt;
  let dt = rdt;
  const h = G.s && !G.pendingJam ? headsOf(G.s) : null;
  if (G.s && !G.pendingJam && G.fever.t <= 0) {
    if (G.s.left === 0) dt *= 1.25;
    else if ((h && h.length === 1) || (G.level && G.s.left <= Math.max(12, Math.floor(G.level.total * 0.15)) && h && !h.length)) dt *= 1.15;
  }
  if (G.slowmo > 0) { G.slowmo -= rdt; dt *= 0.3; }
  if (h && h.length === 1 && !G.overlay && !G.loading && !G.pendingWin && !G.pendingJam && !G.auto && !G.press && !Tut.blocking()) {
    if (!G.oneColNotified) { G.oneColNotified = true; G.oneColT = G.rt + 0.25; toast('⚡ のこり1列！自動でおかたづけするよ', 2000); }
    else if (G.rt >= G.oneColT && !G.queued && G.s.boxes.length < SLOT_COUNT) { onTapCol(h[0]); G.oneColT = G.rt + 0.2; }
  }
  try {
    if (G.s && CW > 0) {
      if (!G.overlay && !G.loading) {
        G.time += dt;
        const R = G.run;
        // タイム：最初のタップから全部運び終わる（論理的に）まで。メニューやチュートリアルの説明中・スキル停止中は止まる
        if (G.skill && !Tut.busy()) {
          if (G.skill.freezeT > 0) G.skill.freezeT = Math.max(0, G.skill.freezeT - rdt);
          if (G.skill.boostT > 0) G.skill.boostT = Math.max(0, G.skill.boostT - rdt);
        }
        if (R && R.started && !R.done && !Tut.busy() && !(G.skill && G.skill.freezeT > 0)) R.time += rdt;
        if (G.fever.t > 0 && !Tut.busy()) { G.fever.t -= rdt; if (G.fever.t <= 0) endFever(); }
        updateBoxes(dt); updateAnts(dt, rdt); updateParts(dt);
        Sound.walk(G.ants.length);
        for (let j = 0; j < G.trayOff.length; j++) { G.trayOff[j] *= Math.exp(-rdt * 16); if (G.trayOff[j] < 0.3) G.trayOff[j] = 0; }
        G.nestBounce = Math.max(0, G.nestBounce - rdt * 5);
        G.slotFlash = Math.max(0, G.slotFlash - rdt);
        G.jamShake = Math.max(0, G.jamShake - rdt);
        if (G.shake) { G.shake.t -= rdt; if (G.shake.t <= 0) G.shake = null; }
        checkEnd(rdt);
      } else {
        Sound.walk(0);
      }
      if (G.hudDirty) updateHUD();
      updateTimer();
      if ((!G.overlay || G.boardDirty) && now - lastDrawT >= 14.5) {
        lastDrawT = now;
        draw();
      }
    }
    if (G.reveal && G.overlay === 'clear') drawReveal(rdt);
    if (G.overlay && now - lastOvDrawT >= 32) {
      lastOvDrawT = now;
      if (G.overlay === 'skins') drawSkinPrev($('#skCv'), G.rt);
      else if (G.overlay === 'story') drawStoryScene($('#storyCv'), G.rt);
      else if (G.overlay === 'help') drawHelp($('#hCv'), HELP_PAGES[G.helpPage || 0].k, G.rt - (G.helpT || 0));
    }
    // 女王さまをタップ・ごはんをあげたときの「はずみ」を少しずつ戻す
    if (G.qBounce > 0) G.qBounce = Math.max(0, G.qBounce - rdt * 3);
    Fx.update(rdt); Fx.draw();
    Tut.update(G.rt);
    devTick();
  } catch (e) {
    // 毎フレーム同じエラーを出し続けないよう、最初の1回だけ表示する
    if (!G.frameErr) {
      G.frameErr = true;
      console.error(e);
      AF_bootErr('エラー：' + (e && e.message ? e.message : e) + '（ui.js のメインループ）');
    }
  }
  requestAnimationFrame(frame);
}

/* ================= 起動 ================= */
(function buildTitleLogo() {
  const el = $('#ttl');
  if (!el) return;
  el.innerHTML = '';
  const word = document.createElement('div');
  word.className = 'ttl-word';
  const rots = [-4, 3, -2.5, 3, -3.5, 2.5];
  [...'ありんこ王国'].forEach((ch, i) => {
    const s = document.createElement('span');
    s.textContent = ch;
    s.style.color = POP[i % POP.length];
    s.style.setProperty('--r', rots[i % rots.length] + 'deg');
    s.style.animationDelay = (i * 0.06) + 's, ' + (0.6 + i * 0.14) + 's';
    word.appendChild(s);
  });
  const sub = document.createElement('div');
  sub.className = 'ttl-sub';
  sub.textContent = 'ピクセルアートパズル';
  el.appendChild(word);
  el.appendChild(sub);
})();
updateBadge(); updateCoins(); applyDev(); refreshPrices();
loadLevel(save.level, { boot: true });
if (!isDevMode() && gotCount() === 0 && !save.daily.day) startPlay(); else if (dailyCheck()) showDaily(); else showOv('title');
layout();
/* ================= ホーム画面追加（アプリ化）ガイド ================= */
(function initA2HS() {
  const isStandalone = () => window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
  const ua = navigator.userAgent || '';
  const isInApp = /Line\/|LIFF|Instagram|FBAN|FBAV|Twitter|MicroMessenger/i.test(ua);
  const isIOS = /iPhone|iPad|iPod/i.test(ua);
  const isAndroid = /Android/i.test(ua);
  const isMobile = isIOS || isAndroid;
  let deferredPrompt = null, prevOv = 'title';

  window.addEventListener('beforeinstallprompt', e => {
    e.preventDefault();
    deferredPrompt = e;
    refreshA2hsBtns();
  });

  const ov = document.createElement('div');
  ov.className = 'ov';
  ov.id = 'ov-a2hs';
  ov.innerHTML =
    '<div class="card">' +
    '<img src="apple-touch-icon.png" alt="ありんこ王国" style="width:68px;height:68px;border-radius:16px;box-shadow:0 4px 10px rgba(90,61,92,.2);margin:0 auto 6px;display:block">' +
    '<h2>📲 アプリとして保存しよう</h2>' +
    '<p class="fine" style="margin-bottom:8px">ホーム画面に追加すると、ツールバーが消えて<b>広い画面</b>で遊べるよ！</p>' +
    '<div id="a2hsBody" style="background:#fff;border-radius:14px;padding:10px 12px;margin:6px 0;text-align:left;font-size:12px;line-height:1.7;border:2px solid #ffd3e2"></div>' +
    '<div id="a2hsTransferBox" style="background:#fff7fb;border-radius:14px;padding:10px 12px;margin:8px 0 4px;text-align:left;font-size:11.5px;line-height:1.65;border:2px solid #ffb6cd">' +
      '<div style="font:900 12px var(--rf);color:#c03060;margin-bottom:3px">💾 セーブデータの引継ぎについて</div>' +
      '<div id="a2hsTransferDesc"></div>' +
      '<button class="big mint" id="bA2hsTransfer" style="margin-top:8px">🔑 引継ぎコードを発行する（データ移行）</button>' +
    '</div>' +
    '<button class="big" id="bA2hsInstall" style="display:none">📲 ワンタップでアプリ化</button>' +
    '<button class="big sec" id="bA2hsCopy" style="display:none">📋 URLをコピーする</button>' +
    '<button class="big sec" id="bA2hsClose">とじる</button>' +
    '</div>';
  document.body.appendChild(ov);

  function renderA2hsBody() {
    const body = $('#a2hsBody'), inst = $('#bA2hsInstall'), cp = $('#bA2hsCopy');
    const trDesc = $('#a2hsTransferDesc'), trBtn = $('#bA2hsTransfer');
    inst.style.display = deferredPrompt ? '' : 'none';
    cp.style.display = isInApp ? '' : 'none';
    const clearedCnt = gotCount();
    const hasProgress = clearedCnt > 0 || save.coins !== 150 || save.qlv > 1 || save.skins.length > 1;
    if (trDesc) {
      trDesc.innerHTML =
        '<div>ブラウザ版とアプリ版はデータの保存場所が別になります。</div>' +
        (hasProgress
          ? '<div style="margin-top:3px">いまの記録（<b>クリア ' + clearedCnt + '面 · 🪙' + save.coins + '</b>）を残すには：<br><b>①</b> 下のボタンで<b>引継ぎコード</b>を発行してメモ<br><b>②</b> アプリ版を開いたら <b>⚙️ せってい ＞ 💾 セーブデータの引継ぎ</b> で復元！</div>'
          : '<div style="margin-top:3px">まだ始めたばかりなら、そのままアプリ化してOK！（記録を引き継ぎたいときは下のボタンからコードを発行できます）</div>');
    }
    if (trBtn) trBtn.style.display = hasProgress ? '' : 'none';
    if (isInApp) {
      body.innerHTML = (isIOS
        ? '<div><b style="color:#e46a92">いまアプリ内ブラウザで開いています！</b></div>' +
          '<div><b>①</b> 画面下の <b>「⋯」「⋮」</b>（または共有）＞<b>「Safari / ブラウザで開く」</b></div>' +
          '<div><b>②</b> Safariで開いたら、下の <b>「□↑（共有）」</b>＞<b>「ホーム画面に追加」</b></div>'
        : '<div><b style="color:#e46a92">いまアプリ内ブラウザで開いています！</b></div>' +
          '<div><b>①</b> 右上・右下の <b>「⋮」「⋯」</b>＞<b>「他のアプリで開く（Chrome）」</b></div>' +
          '<div><b>②</b> Chromeで開いたら、右上の <b>「⋮」</b>＞<b>「ホーム画面に追加」</b></div>') +
        '<div style="margin-top:4px;color:#8a6a7a;font-size:11px">※「ブラウザで開く」が見つからないときは、下の<b>「📋 URLをコピーする」</b>を押して Safari / Chrome のアドレス欄に貼り付けて開いてね！</div>';
    } else if (isIOS) {
      body.innerHTML =
        '<div><b>①</b> 画面下の共有ボタン <b>「□↑」</b> をタップ</div>' +
        '<div><b>②</b> 下にスクロールして <b>「ホーム画面に追加」</b> をタップ</div>' +
        '<div><b>③</b> 右上の <b>「追加」</b> を押すと、可愛いアイコンがホームにできるよ！</div>';
    } else if (isAndroid) {
      body.innerHTML = deferredPrompt
        ? '<div>下の <b>「📲 ワンタップでアプリ化」</b> を押すだけでホーム画面に追加できるよ！</div>'
        : '<div><b>①</b> ブラウザ右上の <b>「⋮」</b> メニューをタップ</div>' +
          '<div><b>②</b> <b>「ホーム画面に追加」</b>（または「アプリをインストール」）をタップ</div>';
    } else {
      body.innerHTML = '<div>スマホの Safari / Chrome から開いて「ホーム画面に追加」すると、アプリのように遊べます！</div>';
    }
  }

  function openA2hs(from) {
    prevOv = from || G.overlay || 'title';
    renderA2hsBody();
    showOv('a2hs');
  }
  function refreshA2hsBtns() {
    const show = !isStandalone() && (isMobile || !!deferredPrompt);
    const bt = $('#bTitleA2hs'), bc = $('#bClearA2hs');
    if (bt) {
      bt.style.display = show ? '' : 'none';
      bt.textContent = isInApp ? '⚠️ Safari/Chromeで開いてアプリ化しよう' : '📲 ホーム画面に追加して広く遊ぶ';
    }
    if (bc) bc.style.display = show ? '' : 'none';
  }
  refreshA2hsBtns();

  on('#bTitleA2hs', () => openA2hs('title'));
  on('#bClearA2hs', () => openA2hs('clear'));
  on('#bSetA2hs', () => openA2hs('settings'));
  on('#bA2hsTransfer', () => { Sound.tap(); if (typeof window.AF_openTransfer === 'function') window.AF_openTransfer('a2hs'); });
  on('#bA2hsClose', () => { if (prevOv && prevOv !== 'a2hs') showOv(prevOv); else hideOv(); });
  on('#bA2hsCopy', () => {
    const url = appBaseUrl();
    if (navigator.clipboard) navigator.clipboard.writeText(url).then(() => toast('URLをコピーしたよ！SafariやChromeに貼ってね')).catch(() => prompt('このURLをコピーしてね：', url));
    else prompt('このURLをコピーしてね：', url);
  });
  on('#bA2hsInstall', async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const res = await deferredPrompt.userChoice;
    deferredPrompt = null;
    refreshA2hsBtns();
    if (res && res.outcome === 'accepted') {
      toast(gotCount() > 0 ? 'ホーム画面に追加したよ！記録の移行は「設定＞引継ぎ」からできるよ' : 'ホーム画面に追加したよ！', 3800);
      hideOv();
    } else renderA2hsBody();
  });
})();

/* ================= ユーザー要望・不具合ポスト ================= */
(function initFeedback() {
  const FB_API = (window.AF_FEEDBACK_API || 'https://antflow.hiroshi-artcast.workers.dev/feedback').trim();
  const FB_REPLIES_API = FB_API.replace(/\/feedback\/?$/, '/feedback/replies');
  const FB_REPLY_API = FB_API.replace(/\/feedback\/?$/, '/feedback/reply');
  const FB_SENT_KEY = 'antflow-fb-sent-v1';
  const FB_NICK_KEY = 'antflow-fb-nick-v1';
  const FB_CAMP_KEY = 'antflow-fb-camp-v1';
  const FB_TOKENS_KEY = 'antflow-fb-tokens-v1';
  const FB_CLAIMED_KEY = 'antflow-fb-reply-claimed-v1';
  // 当面の要望・不具合報告 お礼キャンペーン設定（終了時は active: false にするだけ）
  const FB_CAMPAIGN = {
    active: true,
    id: 'open-thanks-v1',
    maxDaily: 10,
    maxTotal: 0,
    minChars: 15,
    base: { c: 1000, t: 0, h: 1, s: 0 },
    imgBonus: { c: 200 },
    makerBonus: { c: 300, t: 0 }
  };
  const CATS = [
    ['maker', '🎨 つくる要望・不具合'],
    ['bug', '🐛 不具合・重い報告'],
    ['idea', '💡 新機能アイデア'],
    ['other', '💌 ステージ希望・感想']
  ];
  const MAKER_CHIPS = [
    ['draw', '🖌️ 描きやすさ・ツール'],
    ['bgm', '🎵 BGM作成の改善'],
    ['share', '🔗 シェア・友達招待'],
    ['post', '📮 投稿・みんなの絵'],
    ['viral', '✨ もっと楽しくなる案'],
    ['mbug', '🐛 つくる画面の不具合']
  ];
  const BUG_SYMPTOMS = [
    ['layout', '🖼️ 画面の崩れ・切れ'],
    ['tap', '👆 押せない・無反応'],
    ['lag', '🐢 重い・カクつく'],
    ['audio', '🔇 音・BGMがおかしい'],
    ['freeze', '❄️ 固まった・進めない'],
    ['save', '💾 記録・報酬の異常']
  ];
  const BUG_SCENES = [
    ['title', '🏠 ホーム画面'],
    ['play', '🎮 パズルプレイ中'],
    ['maker', '🎨 メーカー・投稿'],
    ['other', '🎵 BGM・きせかえ他']
  ];
  const MAKER_OVS = new Set(['maker', 'gallery', 'bgm', 'bgm-gal', 'bgm-builtin', 'stage-bgm', 'contest', 'award', 'posthelp', 'bgm-posthelp']);
  const OV_NAMES = {
    play: '🎮 パズルプレイ中',
    title: '🏠 ホーム画面',
    settings: '⚙️ 設定',
    album: '📒 アルバム',
    view: '🖼️ アルバム拡大表示',
    clear: '🎉 クリア画面',
    jam: '💦 渋滞画面',
    colony: '👑 女王さまのへや',
    missions: '📋 きょうのミッション',
    bingo: '🎯 セリフビンゴ',
    skins: '🎀 きせかえ',
    help: '📖 あそびかた',
    maker: '🎨 ステージメーカー',
    gallery: '🖼️ みんなの絵・マイ作品',
    contest: '🏆 コンテスト',
    award: '🏆 コンテスト表彰',
    inbox: '📬 おてがみ箱',
    bgm: '🎵 BGMメーカー',
    'bgm-gal': '🎶 みんなのBGM',
    'bgm-builtin': '🎼 公式BGM一覧',
    'stage-bgm': '🎵 ステージBGM選択',
    jukebox: '🎵 BGMプレイヤー',
    posthelp: '📤 ステージ投稿案内',
    'bgm-posthelp': '📤 BGM投稿案内',
    a2hs: '📲 ホーム画面に追加'
  };
  const PLACEHOLDERS = {
    none: '気になったことやアイデア・応援メッセージなどを自由に書いてね（カテゴリーを選ばなくてもそのまま送れます！）',
    maker: '例：こんな描き方ツールが欲しい／友達にシェアするときここが分かりにくい／こんな演出があったら自慢したくなる！（上の項目を選べば空欄でもOK）',
    idea: '例：こんな新機能があったら楽しそう！／ここがもっと使いやすいと嬉しい',
    bug: 'くわしい状況があればひとこと（上の症状を選べば、書かずにそのまま送ってもOK！）',
    other: '例：〇〇のステージを作ってほしい！／ありんこ隊への応援メッセージなど'
  };
  let selCat = '', selScene = 'title', prevOv = 'title', sending = false, attachedImg = null, liveCtx = null;
  const selSyms = new Set(), selMaker = new Set();

  // 直近の操作ログ（ボタンID等の技術タグのみ・入力文字や個人情報は一切記録しない）
  const AF_ACT_LOG = [];
  function pushAct(tag) {
    if (!tag) return;
    const last = AF_ACT_LOG[AF_ACT_LOG.length - 1];
    const now = Date.now();
    if (last && last.tag === tag && now - last.t < 800) return;
    AF_ACT_LOG.push({ t: now, tag: String(tag).slice(0, 32) });
    if (AF_ACT_LOG.length > 12) AF_ACT_LOG.shift();
  }
  document.addEventListener('click', e => {
    const el = e.target && e.target.closest ? e.target.closest('button,[data-hub],[data-cat],[data-tab],[data-cv]') : null;
    if (!el || el.id === 'bQuickFb' || el.id === 'bHudFb' || el.closest('#ov-feedback')) return;
    const tag = el.id ? ('#' + el.id)
      : el.dataset.hub ? ('hub:' + el.dataset.hub)
      : el.dataset.tab ? ('tab:' + el.dataset.tab)
      : el.dataset.cv ? ('vote:' + el.dataset.cv)
      : el.dataset.cat ? ('cat:' + el.dataset.cat)
      : (el.className && typeof el.className === 'string' ? ('.' + el.className.trim().split(/\s+/)[0].slice(0, 20)) : el.tagName.toLowerCase());
    if (tag) pushAct(tag);
  }, { capture: true, passive: true });

  // どのオーバーレイ画面からも1タップで開ける常設「! 報告」ボタン
  const qfb = document.createElement('button');
  qfb.type = 'button';
  qfb.className = 'quick-fb';
  qfb.id = 'bQuickFb';
  qfb.setAttribute('aria-label', '要望・不具合報告');
  qfb.innerHTML = '<b>!</b><span>要望・不具合</span><i class="qdot"></i>';
  document.body.appendChild(qfb);

  const qbk = document.createElement('button');
  qbk.type = 'button';
  qbk.className = 'quick-back';
  qbk.id = 'bQuickBack';
  qbk.setAttribute('aria-label', 'もどる');
  qbk.textContent = '◀ もどる';
  const BACK_MAP = {
    settings: '#bSetClose', album: '#bAlbumClose', view: '#bViewBack',
    colony: '#bQClose', missions: '#bMisClose', bingo: '#bBingoClose',
    skins: '#bSkClose', gacha: '#bGachaClose', shop: '#bShopClose', maker: '#bMkClose', gallery: '#bGalClose',
    bgm: '#bgmCloseBtn', 'bgm-gal': '#bBgmGalClose', 'stage-bgm': '#bStBgmBack',
    'bgm-builtin': '#bBgmBuiltinBack', jukebox: '#bJukeboxClose', inbox: '#bInboxClose', clear: '#bClearHome',
    help: '#bHelpClose', dev: '#bDevClose', feedback: '#bFbClose',
    contest: '#bCtClose', 'contest-judge': '#bDjClose', ranking: '#bRankClose', a2hs: '#bA2hsClose', transfer: '#bTrClose',
    arcade: '#bArcadeClose', challenge: '#bChalCancel', 'exp-buff': '#bExpQuit', lvup: '#bLvUpOk', heart: '#bHeartClose', prep: '#bPrepCancel', info: '#bInfoX',
    posthelp: '#bPostBack', 'bgm-posthelp': '#bBgmPostBack', stageerr: '#bStImpClose'
  };
  qbk.addEventListener('click', () => {
    const sel = BACK_MAP[G.overlay];
    const btn = sel ? $(sel) : null;
    if (btn) btn.click();
    else { Sound.tap(); showOv('title'); }
  });
  document.body.appendChild(qbk);

  const ov = document.createElement('div');
  ov.className = 'ov';
  ov.id = 'ov-feedback';
  ov.innerHTML =
    '<div class="card">' +
    '<h2 style="font-size:18px;padding:6px 18px;margin-bottom:6px">💬 要望・不具合ポスト</h2>' +
    '<div class="fb-body" id="fbBody">' +
    '<div class="fb-ctx" id="fbCtxBadge" style="display:none"></div>' +
    '<div class="fb-camp" id="fbCamp" style="display:none"></div>' +
    '<div class="fb-thanks" id="fbThanks"></div>' +
    '<div class="fb-cat-hint" id="fbCatHint">カテゴリー（選ばなくてもそのまま送れます）</div>' +
    '<div class="fb-cats" id="fbCats">' +
    CATS.map(([k, lbl]) => '<button type="button" class="fb-cat" data-cat="' + k + '">' + lbl + '</button>').join('') +
    '</div>' +
    '<div class="fb-bugbox" id="fbMakerBox">' +
      '<div class="fb-blbl">🎨「つくる・シェア」で気になること（1タップ複数選択OK）</div>' +
      '<div class="fb-chips" id="fbMakerChips">' +
        MAKER_CHIPS.map(([k, lbl]) => '<button type="button" class="fb-chip" data-mk="' + k + '">' + lbl + '</button>').join('') +
      '</div>' +
      '<div class="fb-auto-hint">🌟「こうしたら友達に送りたくなる！」「ここが描きにくい」など大歓迎！お礼も <b>🪙+' + FB_CAMPAIGN.makerBonus.c + (FB_CAMPAIGN.makerBonus.t ? '＆🎟️+' + FB_CAMPAIGN.makerBonus.t : '') + '</b> 増量中✨</div>' +
    '</div>' +
    '<div class="fb-bugbox" id="fbBugBox">' +
      '<div class="fb-blbl">① 何が起きましたか？（選ぶだけで送信可）</div>' +
      '<div class="fb-chips" id="fbSyms">' +
        BUG_SYMPTOMS.map(([k, lbl]) => '<button type="button" class="fb-chip" data-sym="' + k + '">' + lbl + '</button>').join('') +
      '</div>' +
      '<div class="fb-blbl">② どこで起きましたか？（自動選択済み）</div>' +
      '<div class="fb-chips" id="fbScenes">' +
        BUG_SCENES.map(([k, lbl]) => '<button type="button" class="fb-chip" data-scene="' + k + '">' + lbl + '</button>').join('') +
      '</div>' +
    '</div>' +
    '<textarea id="fbText" class="fb-ta" maxlength="500" placeholder="' + PLACEHOLDERS.none + '"></textarea>' +
    '<div class="fb-cnt"><span><span id="fbCnt">0</span> / 500</span><button type="button" class="fb-qsend" id="bFbQuickSend">📮 送る！</button></div>' +
    '<input type="file" id="fbFile" accept="image/*" style="display:none">' +
    '<div class="fb-imgrow">' +
      '<button type="button" class="fb-imgbtn" id="bFbPick">📷 スクショを選ぶ</button>' +
      '<button type="button" class="fb-imgbtn snap" id="bFbSnap" style="display:none">🎮 プレイ盤面を自動撮影</button>' +
    '</div>' +
    '<div class="fb-prev" id="fbPrev">' +
      '<img id="fbPrevImg" alt="添付画像プレビュー">' +
      '<div class="meta"><div id="fbPrevName">スクショ添付済み</div><div id="fbPrevInfo" style="font-size:10px;color:#8a6a7a;font-weight:700"></div></div>' +
      '<button type="button" class="fb-del" id="bFbDel">✕ 外す</button>' +
    '</div>' +
    '<input id="fbNick" class="fb-in" type="text" maxlength="16" placeholder="ニックネーム（空欄でもOK）">' +
    '<details class="fb-note-det"><summary>📋 送信される情報とご注意（タップで確認）</summary><div class="fb-note">' +
      '<div>・アカウント不要で送れます。<b>送信内容と添付スクショは開発者のみ閲覧できる非公開の管理ページに記録されます</b>が、本名・連絡先・スクショ内の通知など個人情報が映り込まないようご注意ください。</div>' +
      '<div>・原因調査のため、直前の画面・端末種別・画面サイズ・プレイ中の面・操作/エラー履歴などの技術情報のみ自動で添えられます（個人情報は送信されません）。</div>' +
      '<div>・不具合は確認のうえ改善に努めますが、<b>端末や環境によっては改善できない場合もあります</b>。</div>' +
      '<div>・お礼やより詳しい確認のご質問をお送りする場合は、ホームの「📬 おしらせ・受賞メール」に届きます（そこから返信もできます）。</div>' +
    '</div></details>' +
    '<div class="fb-hist" id="fbHist" style="display:none"></div>' +
    '</div>' +
    '<div class="fb-foot">' +
      '<div class="fb-scroll-hint">↕ 中身をスクロールして入力・スクショ添付できます</div>' +
      '<div class="cfrow"><button class="big" id="bFbSend">📮 送る！</button><button class="big sec" id="bFbClose">とじる</button></div>' +
    '</div>' +
    '</div>';
  document.body.appendChild(ov);

  function loadCamp() {
    try {
      const o = JSON.parse(localStorage.getItem(FB_CAMP_KEY) || 'null');
      if (o && o.id === FB_CAMPAIGN.id) {
        return {
          id: o.id,
          count: Math.max(0, o.count | 0),
          todayCount: Math.max(0, o.todayCount | 0),
          lastDay: String(o.lastDay || '')
        };
      }
    } catch (e) {}
    return { id: FB_CAMPAIGN.id, count: 0, todayCount: 0, lastDay: '' };
  }
  function saveCamp(st) {
    try { localStorage.setItem(FB_CAMP_KEY, JSON.stringify(st)); } catch (e) {}
  }
  function campStatus() {
    const st = loadCamp(), today = dayKey();
    const isSameDay = st.lastDay === today;
    const todayCount = isSameDay ? (st.todayCount > 0 ? st.todayCount : (st.count > 0 ? 1 : 0)) : 0;
    const maxDaily = FB_CAMPAIGN.maxDaily || 10;
    const todayRem = Math.max(0, maxDaily - todayCount);
    const totalRem = FB_CAMPAIGN.maxTotal > 0 ? Math.max(0, FB_CAMPAIGN.maxTotal - st.count) : Infinity;
    const rem = Math.min(todayRem, totalRem);
    const todayDone = todayRem <= 0;
    return { st, today, todayCount, todayRem, rem, todayDone, eligible: FB_CAMPAIGN.active && rem > 0 };
  }
  function refreshFbCampaignUI() {
    const cs = campStatus();
    const bTitle = $('#bTitleFeedback'), bSet = $('#bSetFeedback');
    const tag = cs.eligible ? '<span class="fb-gift-tag">🎁お礼あり</span>' : '';
    if (bTitle) bTitle.innerHTML = '<span>💬 要望・不具合</span>' + tag;
    if (bSet) bSet.innerHTML = '💬 要望・不具合を送る' + tag;
    const hfb = $('#bHudFb'), q = $('#bQuickFb');
    if (hfb) hfb.classList.toggle('gift', cs.eligible);
    if (q) q.classList.toggle('gift', cs.eligible);
    const box = $('#fbCamp');
    if (!box) return;
    if (!FB_CAMPAIGN.active) { box.style.display = 'none'; return; }
    box.style.display = 'block';
    box.classList.toggle('done', !cs.eligible);
    if (cs.eligible) {
      const baseParts = [];
      if (FB_CAMPAIGN.base.c) baseParts.push('<span style="white-space:nowrap">🪙' + FB_CAMPAIGN.base.c + '</span>');
      if (FB_CAMPAIGN.base.t) baseParts.push('<span style="white-space:nowrap">🎟️おたからばこ×' + FB_CAMPAIGN.base.t + '</span>');
      if (FB_CAMPAIGN.base.h) baseParts.push('<span style="white-space:nowrap">💡ヒント×' + FB_CAMPAIGN.base.h + '</span>');
      if (FB_CAMPAIGN.base.s) baseParts.push('<span style="white-space:nowrap">🔍全部運べる×' + FB_CAMPAIGN.base.s + '</span>');
      const mkBonusTxt = '🪙+' + FB_CAMPAIGN.makerBonus.c + (FB_CAMPAIGN.makerBonus.t ? '＆🎟️+' + FB_CAMPAIGN.makerBonus.t : '');
      box.innerHTML =
        '<div class="fb-camp-hd"><span class="fb-camp-pill">🎁 期間限定</span><span>お礼キャンペーン開催中！</span></div>' +
        '<div class="fb-camp-r">お礼：' + baseParts.join('＋') + '</div>' +
        '<div class="fb-camp-sub">🎨 <b>「つくる」要望・不具合はさらに ' + mkBonusTxt + '！</b><br>📷 スクショ添付でさらに <b>🪙+' + FB_CAMPAIGN.imgBonus.c + '</b>（' + FB_CAMPAIGN.minChars + '文字以上／1日' + (FB_CAMPAIGN.maxDaily || 10) + '回まで／本日あと<b>' + cs.rem + '回</b>）</div>';
    } else if (cs.todayDone && (FB_CAMPAIGN.maxTotal <= 0 || cs.st.count < FB_CAMPAIGN.maxTotal)) {
      box.innerHTML =
        '<div class="fb-camp-hd"><span>🎁 お礼キャンペーン（本日分 ' + cs.todayCount + '/' + (FB_CAMPAIGN.maxDaily || 10) + '回 受取済み ✅）</span></div>' +
        '<div class="fb-camp-sub">また明日送るとお礼がもらえます。要望・不具合の投稿はいつでもOK！</div>';
    } else {
      box.innerHTML =
        '<div class="fb-camp-hd"><span>🎉 お礼キャンペーン（' + FB_CAMPAIGN.maxTotal + '/' + FB_CAMPAIGN.maxTotal + '回）ぜんぶ受取済み！</span></div>' +
        '<div class="fb-camp-sub">たくさんの声をありがとう！引き続きご要望・不具合はいつでも送れます✨</div>';
    }
  }
  function loadSent() {
    try { const a = JSON.parse(localStorage.getItem(FB_SENT_KEY) || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; }
  }
  function saveSent(item) {
    const a = loadSent();
    a.unshift(item);
    try { localStorage.setItem(FB_SENT_KEY, JSON.stringify(a.slice(0, 5))); } catch (e) {}
  }
  function renderHist() {
    const el = $('#fbHist'), list = loadSent();
    if (!el) return;
    if (!list.length) { el.style.display = 'none'; el.innerHTML = ''; return; }
    el.style.display = 'block';
    el.innerHTML = '<div class="upd-hl">📝 あなたが送った要望・報告（最近の5件）</div>' + list.map(x => {
      const cat = (CATS.find(c => c[0] === x.cat) || CATS[0])[1];
      const dt = x.at ? new Date(x.at).toLocaleDateString('ja-JP') : '';
      const imgTag = x.hasImg ? ' · 📷画像あり' : '';
      const giftTag = x.gift ? ' · 🎁お礼済' : '';
      return '<div class="fb-hitem"><b>' + escUpd(cat) + (dt ? ' · ' + escUpd(dt) : '') + imgTag + giftTag + '</b>' + escUpd(x.msg) + '</div>';
    }).join('');
  }
  function sceneFromOv(ovId) {
    if (!ovId || ovId === 'play' || ovId === 'clear' || ovId === 'jam' || ovId === 'load') return 'play';
    if (MAKER_OVS.has(ovId)) return 'maker';
    if (ovId === 'title') return 'title';
    return 'other';
  }
  function guessScene(originOv) {
    if (originOv && originOv !== 'settings' && originOv !== 'feedback') return sceneFromOv(originOv);
    for (let i = AF_BREADCRUMBS.length - 1; i >= 0; i--) {
      const c = AF_BREADCRUMBS[i];
      if (c === 'feedback' || c === 'settings') continue;
      if (c.startsWith('play')) return 'play';
      return sceneFromOv(c);
    }
    return prevOv === 'title' ? 'title' : 'play';
  }
  // 報告ボタンを押した瞬間の画面・盤面・メーカー状態を裏側で丸ごとスナップショット取得
  function captureLiveContext(originOv) {
    const key = originOv || 'play';
    const baseName = OV_NAMES[key] || ('画面:' + key);
    let sub = '';
    if (key === 'maker') {
      const sz = ($('#ov-maker .mksz.on')?.textContent || '').trim();
      const zm = ($('#mkZoomLbl')?.textContent || '').trim();
      const tools = [...document.querySelectorAll('#ov-maker .mktools button.on')].map(b => (b.textContent || '').trim()).filter(t => t && t !== sz).slice(0, 3);
      const refOn = $('#mkRefBar') && $('#mkRefBar').style.display !== 'none';
      const aiOn = $('#mkAiRes') && $('#mkAiRes').style.display !== 'none';
      const parts = [];
      if (sz) parts.push(sz);
      if (zm && zm !== '1x') parts.push('ズーム' + zm);
      if (tools.length) parts.push(tools.join('/'));
      if (refOn) parts.push('お手本ON');
      if (aiOn) parts.push('AI測定済');
      sub = parts.join(' · ');
    } else if (key === 'bgm') {
      const inst = $('#bgmInst') ? ($('#bgmInst').options[$('#bgmInst').selectedIndex]?.textContent || '') : '';
      const bpm = $('#bgmBpmVal') ? ('BPM' + $('#bgmBpmVal').textContent) : '';
      const md = ($('#bgmMode .on')?.textContent || '').trim();
      sub = [inst, bpm, md].filter(Boolean).join(' · ');
    } else if (key !== 'play') {
      const ovEl = $('#ov-' + key);
      if (ovEl) {
        const tabs = [...ovEl.querySelectorAll('.on')].map(el => (el.textContent || '').trim().replace(/\s+/g, ' ')).filter(t => t && t.length <= 18).slice(0, 3);
        if (tabs.length) sub = '選択中:' + tabs.join(' / ');
      }
    }
    let stageNote = '';
    if (G.level && G.s) {
      const slots = (G.s.boxes || []).map(b => (KEYS[b.c] || b.c) + ':' + b.rem).join(',');
      const stFlags = [];
      if (G.loading) stFlags.push('読込中');
      if (G.pendingWin) stFlags.push('クリア演出待ち');
      if (G.pendingJam) stFlags.push('渋滞中');
      stageNote = 'Lv.' + posOf(G.levelId) + ' ' + (G.level.name || '') +
        ' (id:' + G.levelId + (G.level.custom ? '/自作' : '') +
        ', ' + (G.level.W || G.s.W || '?') + 'x' + (G.level.H || G.s.H || '?') +
        ', のこり:' + G.s.left + '/' + G.level.total +
        ', スロット:' + G.s.boxes.length + '/' + SLOT_COUNT + (slots ? '[' + slots + ']' : '') +
        ', アリ:' + (G.ants ? G.ants.length : 0) +
        ', undo:' + (G.undo ? G.undo.length : 0) +
        (stFlags.length ? ', 状態:' + stFlags.join('/') : '') + ')';
    }
    if ((key === 'maker' || key === 'bgm') && sub) {
      stageNote = baseName + '[' + sub + ']' + (stageNote ? ' / ' + stageNote : '');
    }
    let originFull = baseName;
    if ((key === 'play' || key === 'clear' || key === 'jam') && G.level) {
      originFull += '（Lv.' + posOf(G.levelId) + ' ' + (G.level.name || '') + (G.s ? '・のこり' + G.s.left : '') + '）';
    } else if (sub) {
      originFull += '（' + sub + '）';
    }
    const snapKind = (key === 'maker' && $('#mkCv') && $('#mkCv').width > 0)
      ? 'maker'
      : ((G.s && CW > 0 && $('#game') && $('#game').width > 0) ? 'game' : '');
    return { key, originFull, stageNote, snapKind, isMakerOrigin: MAKER_OVS.has(key) };
  }
  function syncBugPanelUI() {
    const isBug = selCat === 'bug', isMaker = selCat === 'maker';
    const bBox = $('#fbBugBox'), mBox = $('#fbMakerBox');
    if (bBox) bBox.classList.toggle('on', isBug);
    if (mBox) mBox.classList.toggle('on', isMaker);
    $('#fbCats').querySelectorAll('.fb-cat').forEach(x => x.classList.toggle('on', x.dataset.cat === selCat));
    $('#fbSyms').querySelectorAll('.fb-chip').forEach(x => x.classList.toggle('on', selSyms.has(x.dataset.sym)));
    $('#fbMakerChips').querySelectorAll('.fb-chip').forEach(x => x.classList.toggle('on', selMaker.has(x.dataset.mk)));
    $('#fbScenes').querySelectorAll('.fb-chip').forEach(x => x.classList.toggle('on', x.dataset.scene === selScene));
    const ta = $('#fbText');
    if (ta) ta.placeholder = PLACEHOLDERS[selCat] || PLACEHOLDERS.none;
    const snap = $('#bFbSnap');
    if (snap) {
      const kind = liveCtx ? liveCtx.snapKind : '';
      snap.style.display = kind ? '' : 'none';
      if (kind === 'maker') snap.textContent = '🎨 作成中の絵を自動撮影';
      else if (kind === 'game') snap.textContent = '🎮 プレイ盤面を自動撮影';
    }
  }
  function parseUaEnv() {
    const ua = navigator.userAgent || '';
    let os = 'PC';
    const mAnd = ua.match(/Android\s*([0-9.]+)/i);
    const mIos = ua.match(/(?:iPhone OS|CPU OS)\s*([0-9_]+)/i);
    if (mAnd) os = 'Android ' + mAnd[1];
    else if (mIos) os = 'iOS ' + mIos[1].replace(/_/g, '.');
    else if (/iPad|iPhone|iPod/i.test(ua)) os = 'iOS';
    else if (/Windows NT/i.test(ua)) os = 'Windows';
    else if (/Mac OS X/i.test(ua)) os = 'macOS';

    let br = 'Browser';
    const mLine = ua.match(/Line\/([0-9.]+)/i);
    const mIg = /Instagram/i.test(ua);
    const mFb = /FBAN|FBAV/i.test(ua);
    const mSam = ua.match(/SamsungBrowser\/([0-9.]+)/i);
    const mEdg = ua.match(/EdgA?\/([0-9.]+)/i);
    const mFx = ua.match(/(?:Firefox|FxiOS)\/([0-9.]+)/i);
    const mCr = ua.match(/(?:Chrome|CriOS)\/([0-9.]+)/i);
    const mSf = ua.match(/Version\/([0-9.]+).*Safari/i);
    if (mLine) br = 'LINE ' + mLine[1] + ' (アプリ内)';
    else if (mIg) br = 'Instagram (アプリ内)';
    else if (mFb) br = 'Facebook (アプリ内)';
    else if (mSam) br = 'Samsung ' + mSam[1];
    else if (mEdg) br = 'Edge ' + mEdg[1];
    else if (mFx) br = 'Firefox ' + mFx[1];
    else if (mCr) br = 'Chrome ' + mCr[1];
    else if (mSf) br = 'Safari ' + mSf[1];

    let model = '';
    if (mAnd) {
      const mm = ua.match(/Android[^;]*;\s*([^;)]+?)(?:\s+Build\/|[;)])/i);
      if (mm && mm[1] && !/^(?:K|wv|Mobile|Linux|U)$/i.test(mm[1].trim())) {
        model = mm[1].trim().slice(0, 40);
      }
    }
    return { os, br, model };
  }
  function detectDevice() {
    const { os, br, model } = parseUaEnv();
    return os + ' / ' + br + (model ? ' / ' + model : '') + ' / ' + innerWidth + 'x' + innerHeight + ' (DPR ' + (window.devicePixelRatio || 1).toFixed(1) + ')';
  }
  function collectDiagnostics() {
    const { os, br, model } = parseUaEnv();
    const standalone = (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || navigator.standalone;
    const orient = innerWidth > innerHeight ? '横' : '縦';
    const display = innerWidth + 'x' + innerHeight + ' (DPR ' + (window.devicePixelRatio || 1).toFixed(1) + ' / ' + orient + ' / ' + (standalone ? 'PWA' : 'ブラウザ') + ')';

    const hwParts = [];
    if (navigator.hardwareConcurrency) hwParts.push('CPU:' + navigator.hardwareConcurrency + 'コア');
    if (navigator.deviceMemory) hwParts.push('RAM:' + navigator.deviceMemory + 'GB');
    if (navigator.onLine === false) hwParts.push('オフライン');
    else if (navigator.connection && navigator.connection.effectiveType) hwParts.push('ネット:' + navigator.connection.effectiveType);

    const avg = afPerf.avgMs ? afPerf.avgMs.toFixed(1) : '-';
    const fps = afPerf.avgMs ? Math.min(120, Math.round(1000 / afPerf.avgMs)) : '-';
    const perf = '平均' + avg + 'ms (約' + fps + 'fps) / 80ms超:' + afPerf.slowCnt + '回 / 最大' + Math.round(afPerf.maxMs) + 'ms';

    const stage = (liveCtx && liveCtx.stageNote) ? liveCtx.stageNote : ('直前画面:' + (prevOv || 'title'));

    const audio = 'BGM:' + (save.settings.bgm ? 'ON' : 'OFF') +
      ' / SE:' + (save.settings.sfx ? 'ON' : 'OFF') +
      ' / AudioCtx:' + (Sound && Sound.ctx ? Sound.ctx.state : '未起動');

    const loaded = (window.AF_LOADED ? window.AF_LOADED.length : 0) + '/' + (window.AF_FILES ? window.AF_FILES.length : 0);
    const miss = (window.AF_FILES || []).filter(f => (window.AF_LOADED || []).indexOf(f) < 0);
    let lsInfo = 'OK';
    try {
      const raw = localStorage.getItem(activeSaveKey()) || '';
      lsInfo = 'OK (' + Math.max(1, Math.round(raw.length / 1024)) + 'KB' + (isDevMode() ? '/開発' : '') + ')';
    } catch (e) { lsInfo = '利用不可'; }
    const health = 'JS:' + loaded + (miss.length ? ' (欠損:' + miss.join(',') + ')' : '') + ' / 保存:' + lsInfo;

    const now = Date.now();
    const errors = (window.AF_ERR_LOG || []).slice(-6).map(x => {
      const ago = Math.max(0, Math.round((now - (x.t || now)) / 1000));
      return '[-' + ago + 's] ' + x.m;
    });
    const actions = AF_ACT_LOG.slice(-10).map(x => {
      const ago = Math.max(0, Math.round((now - x.t) / 1000));
      return x.tag + '(-' + ago + 's)';
    }).join(' → ');

    return {
      origin: liveCtx ? liveCtx.originFull : (OV_NAMES[prevOv] || prevOv || 'unknown'),
      env: os + ' / ' + br,
      model,
      display,
      hw: hwParts.join(' / '),
      perf,
      stage,
      audio,
      health,
      trail: AF_BREADCRUMBS.join(' → '),
      actions,
      errors
    };
  }
  function clearAttachment() {
    attachedImg = null;
    const f = $('#fbFile'), pv = $('#fbPrev'), im = $('#fbPrevImg'), btn = $('#bFbPick');
    if (f) f.value = '';
    if (pv) pv.classList.remove('on');
    if (im) im.removeAttribute('src');
    if (btn) btn.textContent = '📷 スクショを選ぶ';
  }
  function compressSourceToJpeg(src, w, h) {
    if (!w || !h) throw new Error('画像サイズを取得できませんでした');
    const cv = document.createElement('canvas');
    const ctx = cv.getContext('2d');
    const attempts = [[720, 0.72], [720, 0.58], [600, 0.55], [480, 0.50], [380, 0.45], [320, 0.40]];
    for (const [maxSide, q] of attempts) {
      const scale = Math.min(1, maxSide / Math.max(w, h));
      const nw = Math.max(1, Math.round(w * scale));
      const nh = Math.max(1, Math.round(h * scale));
      cv.width = nw; cv.height = nh;
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, nw, nh);
      ctx.drawImage(src, 0, 0, nw, nh);
      const dataUrl = cv.toDataURL('image/jpeg', q);
      if (dataUrl && dataUrl.length <= 48000) {
        const kb = Math.max(1, Math.round(dataUrl.length * 0.75 / 1024));
        return { dataUrl, info: nw + 'x' + nh + ' / 約' + kb + 'KB' };
      }
    }
    throw new Error('画像サイズが大きすぎました。別の画像でお試しください');
  }
  function compressFeedbackImage(file) {
    return new Promise((resolve, reject) => {
      if (!file || (file.type && !file.type.startsWith('image/'))) {
        reject(new Error('画像ファイルを選んでね'));
        return;
      }
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('画像の読み込みに失敗しました'));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error('この画像は読み込めませんでした（PNG/JPEGでお試しください）'));
        img.onload = () => {
          try {
            resolve(compressSourceToJpeg(img, img.naturalWidth || img.width, img.naturalHeight || img.height));
          } catch (err) { reject(err); }
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }
  function showAttachedPreview(res, label) {
    attachedImg = res;
    const im = $('#fbPrevImg'), nm = $('#fbPrevName'), inf = $('#fbPrevInfo'), pv = $('#fbPrev'), btn = $('#bFbPick');
    if (im) im.src = res.dataUrl;
    if (nm) nm.textContent = label || 'スクショ添付済み';
    if (inf) inf.textContent = res.info + '（自動圧縮）';
    if (pv) pv.classList.add('on');
    if (btn) btn.textContent = '📷 別の画像に変更';
  }
  let replyTarget = null;
  function loadFbTokens() {
    try {
      const a = JSON.parse(localStorage.getItem(FB_TOKENS_KEY) || '[]');
      return Array.isArray(a) ? a.filter(x => x && x.number && x.token) : [];
    } catch (e) { return []; }
  }
  function saveFbToken(number, token, title) {
    if (!number || !token) return;
    const arr = loadFbTokens().filter(x => x.number !== number);
    arr.unshift({ number, token, title: String(title || '').slice(0, 40), at: Date.now() });
    try { localStorage.setItem(FB_TOKENS_KEY, JSON.stringify(arr.slice(0, 20))); } catch (e) {}
  }
  function findFbToken(number) {
    return loadFbTokens().find(x => Number(x.number) === Number(number)) || null;
  }
  function syncReplyModeUI() {
    const isReply = !!replyTarget;
    if ($('#fbCatHint')) $('#fbCatHint').style.display = isReply ? 'none' : '';
    if ($('#fbCats')) $('#fbCats').style.display = isReply ? 'none' : '';
    if ($('#fbCamp')) $('#fbCamp').style.display = isReply ? 'none' : '';
    if ($('#fbNick')) $('#fbNick').style.display = isReply ? 'none' : '';
    if ($('#fbBugBox') && isReply) $('#fbBugBox').classList.remove('on');
    if ($('#fbMakerBox') && isReply) $('#fbMakerBox').classList.remove('on');
    if ($('#fbHist')) $('#fbHist').style.display = isReply ? 'none' : '';
    const ta = $('#fbText');
    if (ta) ta.placeholder = isReply ? '運営からの質問への詳しい状況・お返事を書いてね（スクショ添付もOK！）' : (PLACEHOLDERS[selCat] || PLACEHOLDERS.none);
  }
  function fitFbViewport() {
    if (!ov.classList.contains('on')) return;
    const vv = window.visualViewport;
    if (vv && vv.height > 0 && vv.height < window.innerHeight - 40) {
      ov.style.top = Math.max(0, vv.offsetTop) + 'px';
      ov.style.bottom = 'auto';
      ov.style.height = vv.height + 'px';
    } else {
      ov.style.top = '';
      ov.style.bottom = '';
      ov.style.height = '';
    }
  }
  function resetFbViewport() {
    ov.style.top = '';
    ov.style.bottom = '';
    ov.style.height = '';
  }
  if (window.visualViewport) {
    window.visualViewport.addEventListener('resize', fitFbViewport);
    window.visualViewport.addEventListener('scroll', fitFbViewport);
  }
  function openFeedback(from, opts) {
    replyTarget = null;
    const curOv = from !== undefined ? from : (G.overlay || 'play');
    prevOv = curOv || 'play';
    liveCtx = captureLiveContext(prevOv);
    selScene = guessScene(prevOv);
    selCat = (opts && opts.defaultCat !== undefined) ? opts.defaultCat : '';
    const ni = $('#fbNick');
    if (ni && !ni.value) {
      try { ni.value = localStorage.getItem(FB_NICK_KEY) || ''; } catch (e) {}
    }
    const th = $('#fbThanks');
    if (th) { th.classList.remove('on'); th.innerHTML = ''; }
    const ctxEl = $('#fbCtxBadge');
    if (ctxEl && liveCtx) {
      ctxEl.textContent = '📍 いまの画面を自動取得済み：' + liveCtx.originFull;
      ctxEl.style.display = 'block';
    }
    syncBugPanelUI();
    syncReplyModeUI();
    refreshFbCampaignUI();
    renderHist();
    showOv('feedback');
    fitFbViewport();
    if ($('#fbBody')) $('#fbBody').scrollTop = 0;
  }
  window.AF_openFeedback = openFeedback;
  function openFeedbackReply(issueNumber, title) {
    const tok = findFbToken(issueNumber);
    if (!tok) { toast('この報告の受付情報が見つかりませんでした'); return; }
    prevOv = 'title';
    liveCtx = null;
    replyTarget = { number: tok.number, token: tok.token, title: title || tok.title || ('#' + tok.number) };
    const th = $('#fbThanks');
    if (th) { th.classList.remove('on'); th.innerHTML = ''; }
    const ctxEl = $('#fbCtxBadge');
    if (ctxEl) {
      ctxEl.textContent = '💬 運営からの質問への返信：' + replyTarget.title;
      ctxEl.style.display = 'block';
    }
    syncReplyModeUI();
    showOv('feedback');
    fitFbViewport();
    if ($('#fbBody')) $('#fbBody').scrollTop = 0;
    if ($('#fbText')) $('#fbText').focus();
  }
  window.AF_openFeedbackReply = openFeedbackReply;

  $('#fbCats').addEventListener('click', e => {
    const b = e.target.closest('[data-cat]');
    if (!b) return;
    Sound.tap();
    const cat = b.dataset.cat;
    selCat = (selCat === cat) ? '' : cat;
    syncBugPanelUI();
  });
  $('#fbSyms').addEventListener('click', e => {
    const b = e.target.closest('[data-sym]');
    if (!b) return;
    Sound.tap();
    const k = b.dataset.sym;
    if (selSyms.has(k)) selSyms.delete(k); else selSyms.add(k);
    b.classList.toggle('on', selSyms.has(k));
  });
  $('#fbMakerChips').addEventListener('click', e => {
    const b = e.target.closest('[data-mk]');
    if (!b) return;
    Sound.tap();
    const k = b.dataset.mk;
    if (selMaker.has(k)) selMaker.delete(k); else selMaker.add(k);
    b.classList.toggle('on', selMaker.has(k));
  });
  $('#fbScenes').addEventListener('click', e => {
    const b = e.target.closest('[data-scene]');
    if (!b) return;
    Sound.tap();
    selScene = b.dataset.scene;
    $('#fbScenes').querySelectorAll('.fb-chip').forEach(x => x.classList.toggle('on', x.dataset.scene === selScene));
  });
  $('#fbText').addEventListener('input', () => {
    const el = $('#fbCnt');
    if (el) el.textContent = String($('#fbText').value.length);
  });
  $('#fbText').addEventListener('focus', () => {
    setTimeout(() => {
      fitFbViewport();
      const ta = $('#fbText');
      if (ta && ta.scrollIntoView) ta.scrollIntoView({ block: 'center', behavior: 'smooth' });
    }, 220);
  });
  $('#fbText').addEventListener('keydown', e => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      const btn = $('#bFbSend');
      if (btn) btn.click();
    }
  });
  on('#bFbQuickSend', () => {
    const btn = $('#bFbSend');
    if (btn) btn.click();
  });
  on('#bFbPick', () => { const f = $('#fbFile'); if (f) f.click(); });
  on('#bFbSnap', () => {
    const isMaker = liveCtx && liveCtx.snapKind === 'maker';
    const cv = isMaker ? $('#mkCv') : $('#game');
    if (!cv || !cv.width || !cv.height) { toast('撮影できる盤面がまだ表示されていません'); return; }
    try {
      const res = compressSourceToJpeg(cv, cv.width, cv.height);
      res.info += isMaker ? ' (メーカー自動撮影)' : ' (盤面自動撮影)';
      showAttachedPreview(res, isMaker ? '作成中の絵を自動撮影' : 'プレイ盤面を自動撮影');
      toast(isMaker ? '🎨 作成中の絵を自動撮影したよ！' : '🎮 いまのプレイ盤面を自動撮影したよ！');
    } catch (err) {
      toast('⚠️ ' + (err && err.message ? err.message : '撮影できませんでした'), 3000);
    }
  });
  on('#bFbDel', () => { clearAttachment(); toast('画像をはずしたよ'); });
  $('#fbFile').addEventListener('change', async e => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const btn = $('#bFbPick');
    if (btn) btn.textContent = '📷 圧縮中…';
    try {
      const res = await compressFeedbackImage(file);
      showAttachedPreview(res, 'スクショ添付済み');
      toast('📷 スクショを添付したよ！');
    } catch (err) {
      clearAttachment();
      toast('⚠️ ' + (err && err.message ? err.message : '画像を添付できませんでした'), 3400);
    }
  });
  on('#bTitleFeedback', () => openFeedback('title'));
  on('#bSetFeedback', () => openFeedback('settings'));
  on('#bHudFb', () => openFeedback('play', { defaultCat: 'bug' }));
  on('#bQuickFb', () => {
    const cur = G.overlay || 'play';
    const defCat = MAKER_OVS.has(cur) ? 'maker' : (cur === 'title' ? '' : 'bug');
    openFeedback(cur, { defaultCat: defCat });
  });
  on('#bFbClose', () => {
    resetFbViewport();
    if (prevOv && prevOv !== 'feedback' && prevOv !== 'play') showOv(prevOv);
    else hideOv();
  });
  on('#bFbSend', async () => {
    if (sending) return;
    const ta = $('#fbText'), ni = $('#fbNick'), btn = $('#bFbSend'), qbtn = $('#bFbQuickSend');
    const msg = (ta ? ta.value : '').trim();
    const symptoms = selCat === 'bug'
      ? BUG_SYMPTOMS.filter(([k]) => selSyms.has(k)).map(([, lbl]) => lbl)
      : selCat === 'maker'
        ? MAKER_CHIPS.filter(([k]) => selMaker.has(k)).map(([, lbl]) => lbl)
        : [];
    const sceneLabel = selCat === 'bug'
      ? ((BUG_SCENES.find(([k]) => k === selScene) || BUG_SCENES[0])[1])
      : selCat === 'maker'
        ? (liveCtx && liveCtx.isMakerOrigin ? liveCtx.originFull : '🎨 つくる・シェア機能')
        : '';
    if (selCat === 'bug' || selCat === 'maker') {
      if (!symptoms.length && msg.length < 2) {
        toast('項目を1つタップするか、内容を2文字以上で書いてね！');
        return;
      }
    } else if (msg.length < 2) {
      toast('内容を2文字以上で書いてね！');
      if (ta) ta.focus();
      return;
    }
    const nick = (ni ? ni.value : '').trim();
    try { if (nick) localStorage.setItem(FB_NICK_KEY, nick); } catch (e) {}
    sending = true;
    btn.disabled = true; btn.textContent = '📮 送信中…';
    if (qbtn) { qbtn.disabled = true; qbtn.textContent = '送信中…'; }
    try {
      if (replyTarget) {
        const rPayload = {
          number: replyTarget.number,
          token: replyTarget.token,
          message: msg,
          version: window.AF_APP_VER || ''
        };
        if (attachedImg) {
          rPayload.image = attachedImg.dataUrl;
          rPayload.imageInfo = attachedImg.info;
        }
        const rRes = await fetch(FB_REPLY_API, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(rPayload)
        });
        const rData = await rRes.json().catch(() => ({}));
        if (!rRes.ok || !rData.ok) {
          toast('⚠️ ' + (rData.error || '送信に失敗しました。少し待って試してね'), 3400);
          return;
        }
        Sound.albumIn();
        toast('💬 お返事を送ったよ！ありがとう✨', 3800);
        if (ta) ta.value = '';
        if ($('#fbCnt')) $('#fbCnt').textContent = '0';
        clearAttachment();
        replyTarget = null;
        syncReplyModeUI();
        showOv('title');
        return;
      }

      const progress = 'クリア ' + gotCount() + '/' + TOTAL + '面' + (G.level && G.level.name ? '（現在:' + G.level.name + '）' : '');
      const hasImg = !!attachedImg;
      const isMakerPost = selCat === 'maker' || !!(liveCtx && liveCtx.isMakerOrigin) || (selCat === 'bug' && selScene === 'maker');
      const payload = {
        category: selCat,
        message: msg,
        nick,
        version: window.AF_APP_VER || '',
        progress,
        device: detectDevice(),
        isMaker: isMakerPost,
        diag: collectDiagnostics()
      };
      if (symptoms.length) payload.symptoms = symptoms;
      if (sceneLabel) payload.scene = sceneLabel;
      if (attachedImg) {
        payload.image = attachedImg.dataUrl;
        payload.imageInfo = attachedImg.info;
      }
      const res = await fetch(FB_API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) {
        toast('⚠️ ' + (data.error || '送信に失敗しました。少し待って試してね'), 3400);
        return;
      }

      // お礼キャンペーンの付与判定（送信成功時のみ・15文字以上 or 症状/項目選択＋スクショ/ひとこと・1日10回まで）
      const cs = campStatus();
      const qualifies = msg.length >= FB_CAMPAIGN.minChars || ((selCat === 'bug' || selCat === 'maker') && symptoms.length > 0 && (hasImg || msg.length >= 2));
      let rewarded = null;
      if (cs.eligible && qualifies) {
        rewarded = {
          c: (FB_CAMPAIGN.base.c || 0) + (hasImg ? (FB_CAMPAIGN.imgBonus.c || 0) : 0) + (isMakerPost ? (FB_CAMPAIGN.makerBonus.c || 0) : 0),
          t: (FB_CAMPAIGN.base.t || 0) + (isMakerPost ? (FB_CAMPAIGN.makerBonus.t || 0) : 0),
          h: FB_CAMPAIGN.base.h || 0,
          s: FB_CAMPAIGN.base.s || 0
        };
        grantReward(rewarded);
        persist();
        saveCamp({ id: FB_CAMPAIGN.id, count: cs.st.count + 1, todayCount: cs.todayCount + 1, lastDay: cs.today });
        updateCoins(true);
        renderTitle();
        Sound.fanfare();
        haptic(20);
        Fx.burst(innerWidth / 2, innerHeight * 0.35, 70, 420, ['star', 'conf', 'dot']);
        const rTxt = fmtReward(rewarded);
        const bonusNotes = [];
        if (isMakerPost) bonusNotes.push('🎨つくるボーナス🪙+' + FB_CAMPAIGN.makerBonus.c + (FB_CAMPAIGN.makerBonus.t ? '＆🎟️+' + FB_CAMPAIGN.makerBonus.t : ''));
        if (hasImg) bonusNotes.push('📷スクショ🪙+' + FB_CAMPAIGN.imgBonus.c);
        const th = $('#fbThanks');
        if (th) {
          th.innerHTML = '🎁 ありがとう！お礼をプレゼントしたよ！<br>' + escUpd(rTxt) + (bonusNotes.length ? '<br><small style="font-size:10.5px;font-weight:800">（' + escUpd(bonusNotes.join(' / ')) + '込み！）</small>' : '');
          th.classList.add('on');
        }
        if (typeof window.AF_pushInboxItem === 'function') {
          window.AF_pushInboxItem({
            id: 'fb-thanks-' + cs.today + '-' + (cs.todayCount + 1),
            kind: 'update',
            badge: '🎁 お礼プレゼント',
            title: (isMakerPost ? '「つくる」へのご意見のお礼を届けたよ！' : '要望・不具合報告のお礼を届けたよ！'),
            body: 'ご報告・ご要望ありがとう！\nお礼として ' + rTxt + ' をお渡ししました✨' +
              (bonusNotes.length ? '\n（' + bonusNotes.join('・') + ' を含むよ！）' : '') +
              '\n\nいただいた声は確認のうえ、今後のアップデートに活かしていくね！',
            at: Date.now(),
            read: true
          });
        }
        toast('🎁 お礼ゲット！ ' + rTxt, 4400);
      } else {
        Sound.albumIn();
        if (cs.eligible && !qualifies) {
          toast('🎉 届いたよ！ありがとう✨（お礼は' + FB_CAMPAIGN.minChars + '文字以上の記入、または項目選択＋スクショ/ひとことで受け取れるよ）', 4400);
        } else {
          toast('🎉 届いたよ！確認して今後の改善に活かすね✨', 3800);
        }
      }

      const histMsg = msg || (symptoms.join('／') + (sceneLabel ? '（' + sceneLabel + '）' : ''));
      if (data.number && data.fbToken) saveFbToken(data.number, data.fbToken, histMsg.slice(0, 32));
      saveSent({ cat: selCat, msg: histMsg, hasImg, gift: !!rewarded, at: Date.now() });
      if (ta) ta.value = '';
      if ($('#fbCnt')) $('#fbCnt').textContent = '0';
      selSyms.clear();
      selMaker.clear();
      clearAttachment();
      syncBugPanelUI();
      refreshFbCampaignUI();
      renderHist();
    } catch (e) {
      toast('⚠️ 通信エラー：ネット環境を確認してもう一度試してね', 3400);
    } finally {
      sending = false;
      btn.disabled = false; btn.textContent = '📮 送る！';
      if (qbtn) { qbtn.disabled = false; qbtn.textContent = '📮 送る！'; }
    }
  });

  function loadClaimedReplies() {
    try { return JSON.parse(localStorage.getItem(FB_CLAIMED_KEY) || '{}') || {}; } catch (e) { return {}; }
  }
  function saveClaimedReplies(o) {
    try { localStorage.setItem(FB_CLAIMED_KEY, JSON.stringify(o)); } catch (e) {}
  }
  async function checkFeedbackReplies() {
    const tokens = loadFbTokens();
    if (!tokens.length || typeof window.AF_pushInboxItem !== 'function') return;
    try {
      const res = await fetch(FB_REPLIES_API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items: tokens.slice(0, 15).map(x => ({ number: x.number, token: x.token })) })
      });
      if (!res.ok) return;
      const data = await res.json().catch(() => ({}));
      if (!data || !data.ok || !Array.isArray(data.replies) || !data.replies.length) return;
      const claimed = loadClaimedReplies();
      let newInbox = 0, newReward = false;
      for (const r of data.replies) {
        const entry = findFbToken(r.issue);
        const rw = { c: r.coins | 0, t: r.tickets | 0, h: r.hintT | 0, s: r.scanT | 0 };
        const hasRw = rw.c || rw.t || rw.h || rw.s;
        const rwTxt = hasRw ? fmtReward(rw) : '';
        const cKey = r.issue + ':' + r.commentId;
        if (hasRw && !claimed[cKey]) {
          claimed[cKey] = 1;
          grantReward(rw);
          newReward = true;
        }
        const added = window.AF_pushInboxItem({
          id: 'fb_reply_' + r.issue + '_' + r.commentId,
          kind: r.ask ? 'update' : 'news',
          badge: r.ask ? '💬 運営からの質問' : '💌 運営からのお返事',
          title: (r.ask ? '【ご確認】' : '【お礼・お返事】') + ((entry && entry.title) || ('ご報告 #' + r.issue)),
          body: r.body,
          rewardText: rwTxt,
          replyIssue: r.ask ? r.issue : 0,
          at: r.at ? Date.parse(r.at) : Date.now()
        });
        if (added) newInbox++;
      }
      if (newReward) {
        saveClaimedReplies(claimed);
        persist();
        updateCoins(true);
        renderTitle();
        toast('🎁 運営からのお返事＆お礼がメールに届いたよ！', 4400);
      } else if (newInbox > 0) {
        toast('📬 おしらせ・受賞メールにお返事が届いたよ！', 3800);
      }
    } catch (e) {}
  }

  refreshFbCampaignUI();
  syncQuickFbVis();
  setTimeout(checkFeedbackReplies, 1800);
})();

/* ================= セーブデータ引継ぎ（1回限りコード方式） ================= */
(function initSaveTransfer() {
  const TRANSFER_KEYS = [
    SAVE_KEY,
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
  ];
  const ALLOW_SET = new Set(TRANSFER_KEYS);
  const WORKER_BASE = (window.AF_POST_API || 'https://antflow.hiroshi-artcast.workers.dev/post').replace(/\/post\/?$/, '').replace(/\/$/, '');

  const CLOUD_ACC_KEY = 'antflow-cloud-acc-v1';
  const CLOUD_SYNC_META_KEY = 'antflow-cloud-sync-meta-v1';
  const IDB_NAME = 'antflow-vault-v1', IDB_STORE = 'kv';

  const dataBtns = $('#setDataBtns');
  if (dataBtns && !$('#bSetTransfer')) {
    dataBtns.insertAdjacentHTML('afterbegin', '<button type="button" class="big sec" id="bSetTransfer">☁️ セーブ引継ぎ</button>');
  } else {
    const updBtn = $('#bAppUpdate');
    if (updBtn && !$('#bSetTransfer')) {
      updBtn.insertAdjacentHTML('beforebegin', '<button class="big sec" id="bSetTransfer">☁️ 自動ログイン・セーブ引継ぎ</button>');
    }
  }

  // Game Center風の自動ログインお知らせピルバナー（起動時に上部からスッと表示）
  const banStyle = document.createElement('style');
  banStyle.textContent =
    '#afLoginBanner{position:fixed;left:50%;top:calc(env(safe-area-inset-top,0px) + 10px);transform:translate(-50%,-140%);z-index:85;display:flex;align-items:center;gap:8px;max-width:min(92vw,340px);padding:8px 14px;border-radius:999px;background:rgba(255,253,248,.96);border:2.5px solid #9ad9b8;box-shadow:0 8px 22px rgba(45,28,60,.22),0 2px 0 #7ac6a0;color:var(--ink);font:800 11.5px var(--rf);cursor:pointer;opacity:0;pointer-events:none;transition:transform .38s cubic-bezier(.2,1.25,.4,1),opacity .28s ease}' +
    '#afLoginBanner.on{transform:translate(-50%,0);opacity:1;pointer-events:auto}' +
    '#afLoginBanner .alb-ico{width:26px;height:26px;border-radius:50%;background:linear-gradient(135deg,#66d6a3,#45a8e6);color:#fff;display:flex;align-items:center;justify-content:center;font-size:14px;flex:0 0 auto;box-shadow:0 2px 6px rgba(69,168,230,.35)}' +
    '#afLoginBanner .alb-tx{text-align:left;line-height:1.25;min-width:0}' +
    '#afLoginBanner .alb-tx b{display:block;font-size:12px;color:#1b6e4a;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
    '#afLoginBanner .alb-tx small{display:block;font-size:10px;font-weight:700;color:#6c5a70;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}';
  document.head.appendChild(banStyle);
  const loginBanner = document.createElement('div');
  loginBanner.id = 'afLoginBanner';
  loginBanner.innerHTML = '<span class="alb-ico">☁️</span><div class="alb-tx"><b id="albTitle">自動ログイン完了</b><small id="albSub">クラウド保護ON</small></div>';
  document.body.appendChild(loginBanner);
  let albTimer = 0;
  function showLoginBanner(icon, title, sub, ms) {
    const ic = loginBanner.querySelector('.alb-ico');
    if (ic) ic.textContent = icon || '☁️';
    $('#albTitle').textContent = title;
    $('#albSub').textContent = sub || '';
    loginBanner.classList.add('on');
    clearTimeout(albTimer);
    albTimer = setTimeout(() => loginBanner.classList.remove('on'), ms || 1900);
  }
  loginBanner.addEventListener('click', () => {
    loginBanner.classList.remove('on');
    Sound.tap();
    openTransfer(G.overlay || 'settings');
  });

  const ov = document.createElement('div');
  ov.className = 'ov';
  ov.id = 'ov-transfer';
  ov.innerHTML =
    '<div class="card">' +
    '<h2>☁️ 自動ログイン・セーブ引継ぎ</h2>' +
    '<p class="fine" id="trSum" style="margin-bottom:8px"></p>' +
    '<div style="background:linear-gradient(180deg,#f1fcf6,#ffffff);border:2px solid #9fe0be;border-radius:14px;padding:10px;margin:6px 0;text-align:left">' +
      '<div style="display:flex;align-items:center;justify-content:space-between;gap:6px;margin-bottom:4px">' +
        '<span style="font:900 12px var(--rf);color:#1b6e4a">☁️ 登録不要の自動ログイン・クラウド保護</span>' +
        '<span id="trCloudPill" style="font:900 10px var(--rf);padding:2px 7px;border-radius:999px;background:#dff7ea;color:#1b6e4a">保護ON</span>' +
      '</div>' +
      '<p class="fine" id="trCloudStat" style="margin:0 0 6px;line-height:1.45"></p>' +
      '<div class="cfrow" style="margin:4px 0">' +
        '<button type="button" class="big mint" id="bCloudSyncNow" style="height:40px;font-size:12px">☁️ いまクラウド保存</button>' +
        '<button type="button" class="big sec" id="bCloudCopyKey" style="height:40px;font-size:12px">🔑 永久復元キーをコピー</button>' +
      '</div>' +
      '<details style="margin-top:6px"><summary style="font:800 11px var(--rf);color:#2a5c8a;cursor:pointer">🔑 永久復元キーからクラウド再ログインする</summary>' +
        '<div style="margin-top:6px">' +
          '<input id="trCloudKeyIn" type="text" maxlength="140" style="width:100%;box-sizing:border-box;border:1.5px solid #9fe0be;border-radius:10px;padding:7px 9px;font:800 12px monospace;color:var(--ink)" placeholder="AF1.から始まる復元キーを貼り付け">' +
          '<button type="button" class="big" id="bCloudRestoreKey" style="margin-top:5px;height:38px;font-size:12px">☁️ このアカウントで復元・ログイン</button>' +
        '</div>' +
      '</details>' +
      '<p class="fine" style="margin:6px 0 0;font-size:10px;opacity:.78;line-height:1.4">※ 登録不要で自動発行されたアカウントにより、端末内の二重保存（IndexedDB）＋クラウドへ自動バックアップしてセーブや購入履歴を保護します（App Storeネイティブ版ではGame Center連携に対応予定）。</p>' +
    '</div>' +
    '<div style="background:#fff7fb;border:2px solid #ffd3e2;border-radius:14px;padding:10px;margin:8px 0;text-align:left">' +
      '<div style="font:900 12px var(--rf);color:#c0507a;margin-bottom:4px">① 引継ぎコードを発行する（1回限り・24時間有効）</div>' +
      '<p class="fine" style="margin:0 0 6px;line-height:1.45">機種変更や別のブラウザ・ホーム画面アプリへの移動用です。<br>※ 不正配布を防ぐため、<b>1回使うと無効になり、発行は1日1回まで</b>です。</p>' +
      '<button type="button" class="big mint" id="bTrCopy" style="margin-top:2px">🎫 引継ぎコードを発行する</button>' +
      '<div id="trOutBox" style="display:none;margin-top:8px;padding:8px;background:#fff;border:2px dashed #ff8fb3;border-radius:10px;text-align:center">' +
        '<div style="font:700 10px var(--rf);color:#8a6a7a">このコードを移動先で入力してね（24時間有効）</div>' +
        '<div id="trOutCode" style="font:900 20px monospace;letter-spacing:2px;color:#c03060;margin-top:2px;user-select:text;-webkit-user-select:text"></div>' +
      '</div>' +
    '</div>' +
    '<div style="background:#fff;border:2px solid #cfe6ff;border-radius:14px;padding:10px;margin:8px 0;text-align:left">' +
      '<div style="font:900 12px var(--rf);color:#2a5c8a;margin-bottom:4px">② 発行したコードで復元する</div>' +
      '<input id="trInput" type="text" maxlength="16" style="width:100%;box-sizing:border-box;border:1.5px solid #cfe6ff;border-radius:10px;padding:8px 10px;font:900 16px monospace;text-align:center;letter-spacing:2px;color:var(--ink)" placeholder="例：ABCD-EFGH">' +
      '<button type="button" class="big" id="bTrLoad" style="margin-top:6px">📥 このコードで復元する</button>' +
    '</div>' +
    '<button type="button" class="big sec" id="bTrClose">とじる</button>' +
    '</div>';
  document.body.appendChild(ov);

  // ---- IndexedDB 二重保存ヘルパー ----
  function openVaultDb() {
    return new Promise(resolve => {
      try {
        if (!window.indexedDB) { resolve(null); return; }
        const req = indexedDB.open(IDB_NAME, 1);
        req.onupgradeneeded = () => {
          const db = req.result;
          if (!db.objectStoreNames.contains(IDB_STORE)) db.createObjectStore(IDB_STORE);
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => resolve(null);
      } catch (e) { resolve(null); }
    });
  }
  async function vaultGet(key) {
    const db = await openVaultDb();
    if (!db) return null;
    return new Promise(resolve => {
      try {
        const tx = db.transaction(IDB_STORE, 'readonly');
        const req = tx.objectStore(IDB_STORE).get(key);
        req.onsuccess = () => { db.close(); resolve(req.result || null); };
        req.onerror = () => { db.close(); resolve(null); };
      } catch (e) { try { db.close(); } catch (_) {} resolve(null); }
    });
  }
  async function vaultSet(key, val) {
    const db = await openVaultDb();
    if (!db) return false;
    return new Promise(resolve => {
      try {
        const tx = db.transaction(IDB_STORE, 'readwrite');
        tx.objectStore(IDB_STORE).put(val, key);
        tx.oncomplete = () => { db.close(); resolve(true); };
        tx.onerror = () => { db.close(); resolve(false); };
      } catch (e) { try { db.close(); } catch (_) {} resolve(false); }
    });
  }

  function randStr(len) {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789';
    const b = new Uint8Array(len);
    if (window.crypto && crypto.getRandomValues) crypto.getRandomValues(b);
    else for (let i = 0; i < len; i++) b[i] = Math.floor(Math.random() * 256);
    let out = '';
    for (let i = 0; i < len; i++) out += chars[b[i] % chars.length];
    return out;
  }
  function shortPlayerId(uid) {
    const clean = String(uid || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
    return 'AF-' + (clean.slice(0, 4) || '0000') + '-' + (clean.slice(-4) || '0000');
  }
  function collectTransferData() {
    const data = Object.create(null);
    for (const k of TRANSFER_KEYS) {
      try {
        const v = localStorage.getItem(k);
        if (v !== null) data[k] = v;
      } catch (e) {}
    }
    return data;
  }
  function extractMetaFromData(data) {
    let cleared = 0, qlv = 1, coins = 0, receipts = 0;
    try {
      const raw = data && data[SAVE_KEY] ? JSON.parse(data[SAVE_KEY]) : null;
      if (raw && typeof raw === 'object') {
        if (raw.cleared && typeof raw.cleared === 'object') {
          for (const k of Object.keys(raw.cleared)) if (raw.cleared[k]) cleared++;
        }
        qlv = Math.max(1, Math.floor(Number(raw.qlv) || 1));
        coins = Math.max(0, Math.floor(Number(raw.coins) || 0));
        receipts = Array.isArray(raw.shopReceipts) ? raw.shopReceipts.length : 0;
      }
    } catch (e) {}
    return { cleared, qlv, coins, receipts };
  }
  function applyRestoredData(data) {
    let applied = 0;
    for (const [k, v] of Object.entries(data || {})) {
      if (ALLOW_SET.has(k) && typeof v === 'string') {
        try { localStorage.setItem(k, v); applied++; } catch (e) {}
      }
    }
    return applied;
  }

  let cloudAcc = null;
  let cloudState = { persisted: false, lastSyncAt: 0, syncing: false, dirty: false, lastReceipts: 0, provider: 'auto', displayName: '' };
  try {
    const m = JSON.parse(localStorage.getItem(CLOUD_SYNC_META_KEY) || '{}');
    if (m && m.lastSyncAt) cloudState.lastSyncAt = Number(m.lastSyncAt) || 0;
  } catch (e) {}

  function saveCloudAccLocal(acc) {
    cloudAcc = acc;
    try { localStorage.setItem(CLOUD_ACC_KEY, JSON.stringify(acc)); } catch (e) {}
    vaultSet('account', acc);
  }
  function readCloudAccLS() {
    try {
      const a = JSON.parse(localStorage.getItem(CLOUD_ACC_KEY) || 'null');
      if (a && typeof a.uid === 'string' && a.uid.length >= 12 && typeof a.token === 'string' && a.token.length >= 24) return a;
    } catch (e) {}
    return null;
  }
  async function ensureCloudAccount() {
    let acc = readCloudAccLS();
    const idbAcc = await vaultGet('account');
    if (!acc && idbAcc && idbAcc.uid && idbAcc.token) {
      acc = idbAcc;
      try { localStorage.setItem(CLOUD_ACC_KEY, JSON.stringify(acc)); } catch (e) {}
    } else if (acc && (!idbAcc || idbAcc.uid !== acc.uid)) {
      vaultSet('account', acc);
    }
    if (!acc) {
      acc = { uid: 'af_' + randStr(18), token: randStr(36), createdAt: Date.now(), provider: 'auto' };
      saveCloudAccLocal(acc);
    }
    cloudAcc = acc;
    return acc;
  }

  async function syncCloudNow(opts) {
    opts = opts || {};
    if (!cloudAcc) await ensureCloudAccount();
    if (!cloudAcc || cloudState.syncing) return { ok: false, busy: true };
    const data = collectTransferData();
    if (!data[SAVE_KEY]) return { ok: false, empty: true };
    const meta = extractMetaFromData(data);
    // まずローカルIndexedDBにも必ず二重保存
    vaultSet('backup', { d: data, meta, updatedAt: Date.now() });
    cloudState.syncing = true;
    try {
      const res = await fetch(WORKER_BASE + '/cloud/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ uid: cloudAcc.uid, token: cloudAcc.token, data, meta, force: !!opts.force })
      });
      const d = await res.json().catch(() => ({}));
      if (res.ok && d && d.ok) {
        if (d.conflict) return { ok: true, conflict: true, cloudMeta: d.cloudMeta };
        cloudState.lastSyncAt = d.updatedAt || Date.now();
        cloudState.dirty = false;
        cloudState.lastReceipts = meta.receipts;
        try { localStorage.setItem(CLOUD_SYNC_META_KEY, JSON.stringify({ lastSyncAt: cloudState.lastSyncAt })); } catch (e) {}
        renderCloudStatus();
        return { ok: true, updatedAt: cloudState.lastSyncAt };
      }
      return { ok: false, error: (d && d.error) || '同期エラー' };
    } catch (e) {
      return { ok: false, error: '通信エラー' };
    } finally {
      cloudState.syncing = false;
    }
  }

  async function restoreFromCloud(acc) {
    try {
      const res = await fetch(WORKER_BASE + '/cloud/restore', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ uid: acc.uid, token: acc.token })
      });
      const d = await res.json().catch(() => ({}));
      if (!res.ok || !d || !d.ok) return { ok: false, error: (d && d.error) || '復元に失敗しました' };
      return d;
    } catch (e) {
      return { ok: false, error: '通信エラー' };
    }
  }

  function fmtSyncTime(ts) {
    if (!ts) return '未同期（次回自動で保存）';
    const d = new Date(ts), p = n => String(n).padStart(2, '0');
    return (d.getMonth() + 1) + '/' + d.getDate() + ' ' + p(d.getHours()) + ':' + p(d.getMinutes());
  }
  function renderCloudStatus() {
    const el = $('#trCloudStat'), pill = $('#trCloudPill');
    if (!el) return;
    const idTxt = cloudAcc ? shortPlayerId(cloudAcc.uid) : '準備中…';
    const provTxt = cloudState.provider === 'gamecenter'
      ? ('🎮 Game Center連携' + (cloudState.displayName ? '（' + cloudState.displayName + '）' : ''))
      : '☁️ 自動クラウドアカウント';
    const permTxt = cloudState.persisted ? '永続ストレージ保護ON' : 'IndexedDB二重保護ON';
    const curMeta = extractMetaFromData(collectTransferData());
    el.innerHTML =
      '<b>' + provTxt + '</b>（ID: <code>' + idTxt + '</code>）<br>' +
      '保護状態：<b>' + permTxt + '</b> ／ 最終クラウド保存：<b>' + fmtSyncTime(cloudState.lastSyncAt) + '</b>' +
      (curMeta.receipts > 0 ? '<br>🛍️ 保護中の購入履歴：<b>' + curMeta.receipts + '件</b>' : '');
    if (pill) pill.textContent = cloudState.lastSyncAt ? '同期済み ✓' : '保護ON';
  }

  // セーブ更新時の自動バックアップフック（IndexedDB即時＋クラウドデバウンス）
  let syncTimer = 0;
  window.AF_onSavePersist = function () {
    const data = collectTransferData();
    const meta = extractMetaFromData(data);
    vaultSet('backup', { d: data, meta, updatedAt: Date.now() });
    cloudState.dirty = true;
    const urgent = meta.receipts > cloudState.lastReceipts;
    clearTimeout(syncTimer);
    syncTimer = setTimeout(() => {
      if (cloudState.dirty) syncCloudNow();
    }, urgent ? 2500 : 18000);
  };
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden' && cloudState.dirty && cloudAcc) syncCloudNow();
  });

  // 将来のネイティブアプリ（iOS Game Center / Android Play Games）からの自動ログイン受け口
  window.AF_onNativeLogin = async function (info) {
    if (!info || !info.playerId) return;
    const cleanId = 'gc_' + String(info.playerId).replace(/[^A-Za-z0-9_-]/g, '').slice(0, 24);
    const token = String(info.token || ('gc_tok_' + cleanId + '_antflow_v1')).slice(0, 64);
    if (cleanId.length < 12 || token.length < 24) return;
    cloudState.provider = info.provider || 'gamecenter';
    cloudState.displayName = String(info.displayName || '').slice(0, 24);
    saveCloudAccLocal({ uid: cleanId, token, provider: cloudState.provider, displayName: cloudState.displayName, updatedAt: Date.now() });
    await verifyOwnerAccess();
    showLoginBanner('🎮', 'Game Center 自動ログイン', (cloudState.displayName || shortPlayerId(cleanId)) + ' · クラウド保護ON', 2100);
    await syncCloudNow();
  };

  // 運営者アカウント識別（開発モード＆テスト作業中の選考忘れ防止リマインダー専用）
  // プレイヤーID（例: AF-XXXX-XXXX）の SHA-256('af-owner:' + ID) を登録する。
  const OWNER_PLAYER_ID_HASHES = [
    '51b41d0e9b39e9357cf5b7c734c6b1146e6a939c1b318f35ad265134a5a4ea8d'
  ];
  let ownerStatus = 'pending'; // 'pending' | 'owner' | 'denied'
  window.AF_getPlayerId = () => (cloudAcc && cloudAcc.uid) ? shortPlayerId(cloudAcc.uid) : '';
  window.AF_getCloudCreds = async function () {
    const acc = cloudAcc || await ensureCloudAccount();
    return acc && acc.uid && acc.token ? { uid: acc.uid, token: acc.token } : null;
  };
  window.AF_getOwnerHash = async function () {
    const pid = window.AF_getPlayerId();
    if (!pid || !window.crypto || !crypto.subtle) return '';
    try {
      const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('af-owner:' + pid));
      return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
    } catch (e) {
      return '';
    }
  };
  window.AF_hasOwnerPin = () => OWNER_PLAYER_ID_HASHES.length > 0;
  window.AF_getOwnerStatus = () => ownerStatus;
  window.AF_isVerifiedOwner = () => ownerStatus === 'owner';
  async function verifyOwnerAccess() {
    if (!cloudAcc) await ensureCloudAccount();
    let ok = false;
    if (!OWNER_PLAYER_ID_HASHES.length) {
      ok = true;
    } else {
      const h = await window.AF_getOwnerHash();
      ok = !!h && OWNER_PLAYER_ID_HASHES.includes(h);
    }
    ownerStatus = ok ? 'owner' : 'denied';
    document.body.classList.toggle('af-owner', ok);
    if (!ok && typeof isDevMode === 'function' && isDevMode()) {
      toggleDevMode(false, true);
    } else if (typeof applyDev === 'function') {
      applyDev();
    }
    if (G.overlay === 'shop' && typeof renderShop === 'function') renderShop();
    if (typeof window.AF_refreshContestUI === 'function') window.AF_refreshContestUI();
    return ok;
  }
  window.AF_verifyOwnerAccess = verifyOwnerAccess;
  window.AF_isOwnerAccount = async function () {
    if (typeof save === 'undefined' || !save || !save.settings || !save.settings.dev) return false;
    if (ownerStatus === 'pending') await verifyOwnerAccess();
    return ownerStatus === 'owner';
  };

  // 起動時：永続ストレージ要求 → アカウント自動ログイン → 消失時自動復元 → Game Center風バナー表示
  (async function bootAutoCloudLogin() {
    try {
      if (navigator.storage && navigator.storage.persist) {
        cloudState.persisted = !!(await navigator.storage.persist().catch(() => false));
      }
    } catch (e) {}
    const acc = await ensureCloudAccount();
    await verifyOwnerAccess();
    if (typeof window.AF_onCloudReady === 'function') window.AF_onCloudReady();
    const localData = collectTransferData();
    const localMeta = extractMetaFromData(localData);
    const looksFresh = localMeta.cleared === 0 && localMeta.receipts === 0 && localMeta.qlv <= 1;
    let restored = false;

    if (looksFresh && !sessionStorage.getItem('af-auto-restored')) {
      // 1) まず IndexedDB 二重バックアップを確認
      const idbBak = await vaultGet('backup');
      if (idbBak && idbBak.d && idbBak.meta && (idbBak.meta.cleared > 0 || idbBak.meta.receipts > 0 || idbBak.meta.qlv > 1)) {
        if (applyRestoredData(idbBak.d) > 0) {
          sessionStorage.setItem('af-auto-restored', 'idb');
          restored = true;
          toast('☁️ 端末バックアップからセーブを自動復元しました！', 2600);
          setTimeout(() => location.reload(), 500);
          return;
        }
      }
      // 2) クラウドから自動復元を試みる
      const cr = await restoreFromCloud(acc);
      if (cr && cr.ok && cr.found && cr.data && cr.meta && (cr.meta.cleared > 0 || cr.meta.receipts > 0 || cr.meta.qlv > 1)) {
        if (applyRestoredData(cr.data) > 0) {
          sessionStorage.setItem('af-auto-restored', 'cloud');
          restored = true;
          toast('☁️ クラウドからセーブデータを自動復元しました！', 2600);
          setTimeout(() => location.reload(), 500);
          return;
        }
      }
    }

    if (!restored) {
      const restFlag = sessionStorage.getItem('af-auto-restored');
      setTimeout(() => {
        if (restFlag) {
          showLoginBanner('☁️', 'セーブデータを自動復元しました！', 'ID: ' + shortPlayerId(acc.uid) + ' · クラウド保護ON', 2200);
        } else {
          showLoginBanner('☁️', '自動ログイン完了 · クラウド保護ON', 'ID: ' + shortPlayerId(acc.uid) + ' · セーブ＆履歴を自動保護中', 1800);
        }
      }, 750);
      // 進捗があれば起動時にサイレント同期（最終同期から60秒以上経っていれば）
      if ((localMeta.cleared > 0 || localMeta.receipts > 0 || localMeta.qlv > 1) && Date.now() - cloudState.lastSyncAt > 60000) {
        setTimeout(() => syncCloudNow(), 2200);
      } else {
        vaultSet('backup', { d: localData, meta: localMeta, updatedAt: Date.now() });
      }
    }
  })();

  let trReturnOv = 'settings';
  function openTransfer(from) {
    trReturnOv = from || 'settings';
    let myStagesCnt = 0;
    try { myStagesCnt = (JSON.parse(localStorage.getItem('antflow-my-stages-v1') || '[]') || []).length; } catch (e) {}
    let clearedCnt = 0, coinsCnt = 0;
    if (isDevMode()) {
      const normal = readRawSave(SAVE_KEY);
      if (normal && normal.cleared) {
        for (let i = 1; i <= TOTAL; i++) if (normal.cleared[i]) clearedCnt++;
      }
      coinsCnt = normal && typeof normal.coins === 'number' ? normal.coins : 0;
    } else {
      clearedCnt = gotCount();
      coinsCnt = save.coins;
    }
    $('#trSum').textContent = (isDevMode() ? '通常セーブの記録（開発用は対象外）：' : '現在の記録：') + 'クリア ' + clearedCnt + '面 · 🪙' + coinsCnt + ' · マイ作品 ' + myStagesCnt + '件';
    renderCloudStatus();
    showOv('transfer');
  }
  window.AF_openTransfer = openTransfer;
  on('#bSetTransfer', () => { Sound.tap(); openTransfer('settings'); });
  on('#bTrClose', () => { Sound.tap(); showOv(trReturnOv || 'settings'); });

  on('#bCloudSyncNow', async () => {
    Sound.tap();
    const btn = $('#bCloudSyncNow');
    btn.disabled = true; btn.textContent = '保存中…';
    const r = await syncCloudNow({ force: false });
    btn.disabled = false; btn.textContent = '☁️ いまクラウド保存';
    if (r.ok && r.conflict) {
      if (confirm('クラウドにより進んだデータがあります。現在のデータで上書きしますか？')) {
        const r2 = await syncCloudNow({ force: true });
        toast(r2.ok ? '☁️ クラウドへ最新データを保存したよ！' : ('⚠️ ' + (r2.error || '保存に失敗しました')), 3000);
      }
    } else if (r.ok) {
      toast('☁️ クラウドへ保存したよ！（365日間自動延長）', 3000);
    } else {
      toast('⚠️ ' + (r.error || 'クラウド保存に失敗しました'), 3200);
    }
  });

  on('#bCloudCopyKey', async () => {
    Sound.tap();
    const acc = await ensureCloudAccount();
    const keyStr = 'AF1.' + acc.uid + '.' + acc.token;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(keyStr).then(
        () => toast('🔑 永久復元キーをコピーしたよ！メモ帳に控えると安心です', 4000),
        () => prompt('この永久復元キーをコピーして控えてね：', keyStr)
      );
    } else {
      prompt('この永久復元キーをコピーして控えてね：', keyStr);
    }
  });

  on('#bCloudRestoreKey', async () => {
    Sound.tap();
    const raw = ($('#trCloudKeyIn').value || '').trim();
    const parts = raw.split('.');
    if (parts.length !== 3 || parts[0] !== 'AF1' || !/^[A-Za-z0-9_-]{12,32}$/.test(parts[1]) || parts[2].length < 24) {
      toast('⚠️ AF1. から始まる正しい永久復元キーを入力してね', 3200);
      return;
    }
    if (!confirm('このクラウドアカウントで自動ログインし、保存されているセーブデータを復元しますか？')) return;
    const btn = $('#bCloudRestoreKey');
    btn.disabled = true; btn.textContent = '復元中…';
    const targetAcc = { uid: parts[1], token: parts[2], provider: 'auto', restoredAt: Date.now() };
    const r = await restoreFromCloud(targetAcc);
    btn.disabled = false; btn.textContent = '☁️ このアカウントで復元・ログイン';
    if (!r || !r.ok) { toast('⚠️ ' + ((r && r.error) || '復元に失敗しました'), 3400); return; }
    if (!r.found || !r.data) { toast('⚠️ このキーのクラウドデータが見つかりませんでした', 3400); return; }
    saveCloudAccLocal(targetAcc);
    applyRestoredData(r.data);
    await vaultSet('backup', { d: r.data, meta: r.meta || extractMetaFromData(r.data), updatedAt: Date.now() });
    sessionStorage.setItem('af-auto-restored', 'cloud-key');
    toast('✅ クラウドアカウントへ再ログインしました！再読み込みします…', 2200);
    setTimeout(() => location.reload(), 650);
  });

  let trBusy = false;
  on('#bTrCopy', async () => {
    if (trBusy) return;
    Sound.tap();
    const btn = $('#bTrCopy');
    const data = collectTransferData();
    trBusy = true;
    btn.disabled = true; btn.textContent = '発行中…';
    try {
      const res = await fetch(WORKER_BASE + '/transfer/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ data })
      });
      const d = await res.json().catch(() => ({}));
      if (!res.ok || !d.ok || !d.code) {
        toast('⚠️ ' + (d.error || 'コードの発行に失敗しました'), 3400);
        return;
      }
      $('#trOutCode').textContent = d.code;
      $('#trOutBox').style.display = 'block';
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(d.code).then(
          () => toast('🎫 引継ぎコード「' + d.code + '」をコピーしたよ！', 3800),
          () => toast('🎫 引継ぎコード「' + d.code + '」を発行したよ！', 3800)
        );
      } else {
        toast('🎫 引継ぎコード「' + d.code + '」を発行したよ！', 3800);
      }
    } catch (e) {
      toast('⚠️ 通信エラー：ネット環境を確認してね', 3200);
    } finally {
      trBusy = false;
      btn.disabled = false; btn.textContent = '🎫 引継ぎコードを発行する';
    }
  });
  on('#bTrLoad', async () => {
    if (trBusy) return;
    Sound.tap();
    const code = ($('#trInput').value || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (!/^[23456789ABCDEFGHJKLMNPQRSTUVWXYZ]{8}$/.test(code)) {
      toast('8文字の引継ぎコードを入力してね');
      return;
    }
    if (!confirm('現在のセーブデータを上書きして復元しますか？（コードは1回使うと無効になります）')) return;
    const btn = $('#bTrLoad');
    trBusy = true;
    btn.disabled = true; btn.textContent = '復元中…';
    try {
      const res = await fetch(WORKER_BASE + '/transfer/claim', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code })
      });
      const d = await res.json().catch(() => ({}));
      if (!res.ok || !d.ok || !d.data || typeof d.data !== 'object') {
        toast('⚠️ ' + (d.error || '復元に失敗しました'), 3400);
        return;
      }
      applyRestoredData(d.data);
      await vaultSet('backup', { d: d.data, meta: extractMetaFromData(d.data), updatedAt: Date.now() });
      await syncCloudNow({ force: true });
      toast('✅ 復元しました！再読み込みします…', 2000);
      setTimeout(() => location.reload(), 600);
    } catch (e) {
      toast('⚠️ 通信エラー：ネット環境を確認してね', 3200);
    } finally {
      trBusy = false;
      btn.disabled = false; btn.textContent = '📥 このコードで復元する';
    }
  });
})();

requestAnimationFrame(frame);

AF_LOADED.push('ui.js');