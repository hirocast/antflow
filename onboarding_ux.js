(function () {
  'use strict';

  var STORAGE_KEY = 'af_ux_seen_v1';
  var seen = {};
  try {
    seen = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}') || {};
  } catch (e) {
    seen = {};
  }

  function markSeen(key) {
    seen[key] = 1;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(seen));
    } catch (e) {}
  }

  function ensureCoachEl() {
    var el = document.getElementById('afCoach');
    if (el) return el;
    var host = document.body || document.getElementById('stage');
    if (!host) return null;
    el = document.createElement('div');
    el.id = 'afCoach';
    el.className = 'af-coach';
    el.setAttribute('aria-live', 'polite');
    el.hidden = true;
    host.appendChild(el);
    return el;
  }

  function isTutActive() {
    var tut = document.getElementById('tut');
    return !!(tut && tut.classList.contains('on')) || (typeof Tut !== 'undefined' && Tut && (Tut.cur || (Tut.q && Tut.q.length > 0)));
  }

  var coachTimer = 0;
  var hideTimer = 0;
  function showCoach(text, durationMs, tone) {
    if (isTutActive()) return;
    var el = ensureCoachEl();
    if (!el) return;
    clearTimeout(coachTimer);
    clearTimeout(hideTimer);
    el.textContent = text;
    el.setAttribute('data-tone', tone || 'info');
    el.hidden = false;
    requestAnimationFrame(function () {
      el.classList.add('is-visible');
      if (typeof syncToastSlot === 'function') syncToastSlot();
    });
    if (durationMs > 0) {
      coachTimer = setTimeout(hideCoach, durationMs);
    }
  }

  function hideCoach() {
    var el = document.getElementById('afCoach');
    if (!el) return;
    clearTimeout(coachTimer);
    clearTimeout(hideTimer);
    el.classList.remove('is-visible');
    if (typeof syncToastSlot === 'function') syncToastSlot();
    hideTimer = setTimeout(function () {
      el.hidden = true;
    }, 240);
  }

  function isAnyOverlayOpen() {
    return !!document.querySelector('.ov.show');
  }

  function getCurrentStageNum() {
    var lvEl = document.getElementById('lvNum');
    if (!lvEl) return 1;
    var m = (lvEl.textContent || '').match(/(\d+)/);
    return m ? parseInt(m[1], 10) : 1;
  }

  function getClearedCount() {
    var badge = document.getElementById('albumBadge');
    var n = badge ? parseInt((badge.textContent || '0').replace(/[^\d]/g, ''), 10) : 0;
    return isNaN(n) ? 0 : n;
  }

  function getRemainingCandies() {
    var leftTxt = document.getElementById('leftTxt');
    if (!leftTxt) return 0;
    var m = (leftTxt.textContent || '').match(/(\d+)/);
    return m ? parseInt(m[1], 10) : 0;
  }

  var moveCount = 0;
  var lastBoardStage = 0;
  var wasOverlayOpen = true;

  function syncFooterState() {
    var footer = document.querySelector('#app > footer');
    var bUndo = document.getElementById('bUndo');
    var stageNum = getCurrentStageNum();
    var cleared = getClearedCount();
    if (footer) {
      var shouldFocusBoard = stageNum === 1 && cleared === 0 && moveCount < 2;
      if (footer.classList.contains('af-stage1-focus') !== shouldFocusBoard) {
        footer.classList.toggle('af-stage1-focus', shouldFocusBoard);
      }
    }
    if (bUndo) {
      var isEmpty = moveCount <= 0;
      if (bUndo.classList.contains('is-empty') !== isEmpty) {
        bUndo.classList.toggle('is-empty', isEmpty);
      }
    }
  }

  function syncUIClarity() {
    var lvNum = document.getElementById('lvNum');
    if (lvNum) {
      var lvTxt = (lvNum.textContent || '').trim();
      if (/^Lv\.\s*(\d+)$/i.test(lvTxt)) {
        lvNum.textContent = lvTxt.replace(/^Lv\.\s*/i, 'STAGE ');
      }
    }

    var lvName = document.getElementById('lvName');
    if (lvName) {
      var nameTxt = (lvName.textContent || '').trim();
      if (nameTxt === '-' || nameTxt === '—') {
        lvName.textContent = '❓ なにができるかな？';
      }
    }

    var leftTxt = document.getElementById('leftTxt');
    if (leftTxt) {
      var lTxt = (leftTxt.textContent || '').trim();
      if (/^のこり\s*\d+/.test(lTxt)) {
        leftTxt.textContent = '🍬 ' + lTxt;
      }
    }

    var badge = document.getElementById('albumBadge');
    var cleared = getClearedCount();
    if (badge) {
      var isZero = cleared <= 0;
      if (badge.classList.contains('is-zero') !== isZero) {
        badge.classList.toggle('is-zero', isZero);
      }
    }

    var subBtns = document.getElementById('titleSubBtns');
    if (subBtns) {
      var compact = cleared <= 0 && !seen.firstClear;
      if (subBtns.classList.contains('af-first-run-compact') !== compact) {
        subBtns.classList.toggle('af-first-run-compact', compact);
      }
    }

    syncFooterState();
  }

  var idleTimer = 0;
  function clearHintNudge() {
    var bHint = document.getElementById('bHint');
    if (bHint) bHint.classList.remove('af-nudge');
    clearTimeout(idleTimer);
  }

  function resetIdleHintTimer() {
    clearHintNudge();
    idleTimer = setTimeout(function () {
      if (isAnyOverlayOpen()) return;
      if (getRemainingCandies() <= 0) return;
      var bHint = document.getElementById('bHint');
      if (bHint && getCurrentStageNum() >= 2) {
        bHint.classList.add('af-nudge');
      }
    }, 7000);
  }

  function onBoardReady(stageNum) {
    moveCount = 0;
    syncUIClarity();
    resetIdleHintTimer();

    if (stageNum === 1 && !seen.s1Tap) {
      showCoach('👆 好きな色の「箱」をタップしてみよう！', 0, 'accent');
    } else if (stageNum === 2 && !seen.s2Intro) {
      markSeen('s2Intro');
      showCoach('🧱 外側の色から運ぶと、内側のキャンディへの道があくよ！', 4400, 'info');
    } else if (stageNum === 3 && !seen.s3Intro) {
      markSeen('s3Intro');
      showCoach('💡 迷ったら箱を「長押し」！運ばれるキャンディが光るよ✨', 4600, 'accent');
    } else {
      hideCoach();
    }
  }

  function checkOverlayAndStageState() {
    syncUIClarity();
    var openNow = isAnyOverlayOpen();
    var stageNum = getCurrentStageNum();

    var ovClear = document.getElementById('ov-clear');
    if (ovClear && ovClear.classList.contains('show')) {
      markSeen('firstClear');
      hideCoach();
      clearHintNudge();
    }

    if (openNow) {
      clearHintNudge();
      if (!wasOverlayOpen) {
        hideCoach();
      }
    } else if (wasOverlayOpen || stageNum !== lastBoardStage) {
      lastBoardStage = stageNum;
      onBoardReady(stageNum);
    }
    wasOverlayOpen = openNow;
  }

  function setupSafeRetry() {
    var bRetry = document.getElementById('bRetry');
    if (!bRetry) return;
    var armed = false;
    var armTimer = 0;
    var labelEl = bRetry.querySelector('small');
    var defaultLabel = labelEl ? labelEl.textContent : 'やりなおす';

    function disarm() {
      armed = false;
      clearTimeout(armTimer);
      if (labelEl) labelEl.textContent = defaultLabel;
      bRetry.classList.remove('is-armed');
    }

    bRetry.addEventListener('click', function (e) {
      if (moveCount <= 0 || armed) {
        disarm();
        moveCount = 0;
        syncFooterState();
        return;
      }
      e.stopImmediatePropagation();
      e.preventDefault();
      armed = true;
      bRetry.classList.add('is-armed');
      if (labelEl) labelEl.textContent = 'もう1回で実行';
      showCoach('最初からやりなおす場合は、もう一度「やりなおす」を押してね', 2500, 'warn');
      armTimer = setTimeout(disarm, 2600);
    }, true);
  }

  function setupControlsAndHooks() {
    var bHome = document.getElementById('bHome');
    if (bHome) {
      bHome.addEventListener('click', function () {
        var ovTitle = document.getElementById('ov-title');
        if (ovTitle) ovTitle.classList.add('show');
        checkOverlayAndStageState();
      });
    }

    var bUndo = document.getElementById('bUndo');
    if (bUndo) {
      bUndo.addEventListener('click', function () {
        if (moveCount > 0) moveCount--;
        syncFooterState();
        resetIdleHintTimer();
      });
    }

    var bHint = document.getElementById('bHint');
    if (bHint) {
      bHint.addEventListener('click', function () {
        resetIdleHintTimer();
      });
    }

    ['bReplay', 'bJamRetry', 'bViewPlay'].forEach(function (id) {
      var btn = document.getElementById(id);
      if (btn) {
        btn.addEventListener('click', function () {
          lastBoardStage = 0;
          moveCount = 0;
        });
      }
    });

    var gameCv = document.getElementById('game');
    if (gameCv) {
      gameCv.addEventListener('pointerdown', function () {
        if (isAnyOverlayOpen()) return;
        moveCount++;
        syncFooterState();
        resetIdleHintTimer();
        if (!seen.s1Tap) {
          markSeen('s1Tap');
          showCoach('🐜 ありんこ隊が出動！どんどん箱をタップしよう✨', 3000, 'info');
        }
      });
    }

    // 設定画面の「せってい」見出し5回タップで隠し開発モードトグルを表示
    var setHeading = document.getElementById('setHeading') || document.querySelector('#ov-settings h2');
    var devRow = document.getElementById('devToggleRow');
    if (!devRow) {
      var devInput = document.querySelector('#ov-settings input[data-k="dev"]');
      if (devInput) devRow = devInput.closest('label');
    }
    var tapCount = 0;
    var tapTimer = 0;
    if (setHeading && devRow) {
      setHeading.addEventListener('click', function () {
        tapCount++;
        clearTimeout(tapTimer);
        tapTimer = setTimeout(function () {
          tapCount = 0;
        }, 1600);
        if (tapCount >= 5) {
          devRow.classList.remove('dev-only');
          devRow.classList.remove('owner-dev-row');
          tapCount = 0;
        }
      });
    }

    // トーストやツールチップで待機（z）系メッセージが初めて出た際に優しく補足
    var tipWatchTarget = document.getElementById('stage');
    if (tipWatchTarget && window.MutationObserver) {
      var tipObs = new MutationObserver(function () {
        if (seen.firstWaitTip || isAnyOverlayOpen()) return;
        var toast = document.getElementById('toast');
        var tip = document.getElementById('tip');
        var txt = ((toast && toast.textContent) || '') + ' ' + ((tip && tip.textContent) || '');
        if (/待機|おやすみ|届かない|ふさが/.test(txt)) {
          markSeen('firstWaitTip');
          showCoach('💤 道があくまで待機するよ！外側の色から運ぶと自動で動き出すよ', 4200, 'info');
        }
      });
      tipObs.observe(tipWatchTarget, { childList: true, characterData: true, subtree: true });
    }
  }

  window.AF_UX = {
    showCoach: showCoach,
    hideCoach: hideCoach,
    onBoxSleep: function () {
      if (!seen.firstWaitTip) {
        markSeen('firstWaitTip');
        showCoach('💤 道があくまで待機するよ！外側の色から運ぶと自動で動き出すよ', 4200, 'info');
      }
    },
    onSlotChange: function (used, max) {
      var limit = max || 5;
      if (used === limit - 1) {
        showCoach('⚠️ あと1枠で満員！いま外側に届いている色の箱を選ぼう', 3400, 'warn');
      }
    },
    onCombo: function (comboCount) {
      if (!seen.firstCombo && comboCount >= 3) {
        markSeen('firstCombo');
        showCoach('🔥 連続出動でコンボ！テンポよく箱を出して加速しよう✨', 3600, 'accent');
      }
    }
  };

  function init() {
    ensureCoachEl();
    setupSafeRetry();
    setupControlsAndHooks();
    checkOverlayAndStageState();

    if (window.MutationObserver) {
      var header = document.querySelector('#app > header');
      if (header) {
        var hObs = new MutationObserver(syncUIClarity);
        hObs.observe(header, { childList: true, characterData: true, subtree: true });
      }
      var ovs = document.querySelectorAll('.ov');
      var ovObs = new MutationObserver(checkOverlayAndStageState);
      for (var i = 0; i < ovs.length; i++) {
        ovObs.observe(ovs[i], { attributes: true, attributeFilter: ['class'] });
      }
      var tutEl = document.getElementById('tut');
      if (tutEl) {
        var tutObs = new MutationObserver(function () {
          if (tutEl.classList.contains('on')) hideCoach();
          else resetIdleHintTimer();
        });
        tutObs.observe(tutEl, { attributes: true, attributeFilter: ['class'] });
      }
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  if (Array.isArray(window.AF_LOADED) && Array.isArray(window.AF_FILES) && window.AF_FILES.indexOf('onboarding_ux.js') >= 0) {
    window.AF_LOADED.push('onboarding_ux.js');
  }
})();
