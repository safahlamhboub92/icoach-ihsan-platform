(function (global) {
  'use strict';

  const HTML_ESC = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
    '`': '&#96;'
  };

  function escapeHTML(val) {
    if (val === null || val === undefined) return '';
    return String(val).replace(/[&<>\x22\x27\x60]/g, (ch) => HTML_ESC[ch]);
  }

  function isPlainObject(v) {
    return v !== null && typeof v === 'object' && !Array.isArray(v);
  }

  function cleanString(v, maxLen) {
    if (typeof v !== 'string') return '';
    return v.slice(0, maxLen || 600);
  }

  function clampNum(v, min, max, fallback) {
    const n = Number(v);
    if (!Number.isFinite(n)) return fallback;
    return Math.min(max, Math.max(min, Math.round(n)));
  }

  const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

  function sanitizeMap(src, allowedKeys, valRule, fallbackObj) {
    const out = Object.assign({}, fallbackObj || {});
    if (!isPlainObject(src)) return out;
    const keys = allowedKeys || Object.keys(src);
    for (const k of keys) {
      if (FORBIDDEN_KEYS.has(k) || !Object.prototype.hasOwnProperty.call(src, k)) continue;
      if (valRule === 'score10') {
        out[k] = clampNum(src[k], 1, 10, out[k] || 5);
      } else if (valRule === 'bool') {
        out[k] = Boolean(src[k]);
      } else if (valRule === 'str') {
        out[k] = cleanString(src[k], 500);
      }
    }
    return out;
  }

  function sanitizeState(raw, defaults) {
    const clean = JSON.parse(JSON.stringify(defaults));
    if (!isPlainObject(raw)) return clean;

    if (raw.lang === 'ar' || raw.lang === 'en') clean.lang = raw.lang;
    if (raw.theme === 'dark' || raw.theme === 'light') clean.theme = raw.theme;
    if ('fontSize' in raw) clean.fontSize = clampNum(raw.fontSize, 80, 130, 100);
    if (['none', 'protanopia', 'deuteranopia', 'tritanopia', 'high-contrast'].includes(raw.colorBlindMode)) {
      clean.colorBlindMode = raw.colorBlindMode;
    }
    clean.activeSession = clampNum(raw.activeSession, 1, 10, 1);
    clean.activeModule = clampNum(raw.activeModule, 1, 6, 1);
    clean.clientMode = Boolean(raw.clientMode);
    clean.soundEnabled = Boolean(raw.soundEnabled);

    // Numeric selections
    const numFields = [
      ['activeGoalIdx', 0, 5], ['activePillarIdx', 0, 4], ['reframingCaseIdx', 0, 2],
      ['activeMaslow', 1, 6], ['activeIceberg', 0, 3], ['activeNeuro', 0, 4],
      ['activeToolkitTab', 0, 2], ['s2IhsanPillar', 0, 6], ['s2RoleIdx', 0, 5],
      ['s2PsycheIdx', 0, 5], ['s2WorkshopGroup', 0, 4], ['s2DialogueStep', 0, 3],
      ['s2StationIdx', 0, 6], ['s3GrowStage', 0, 3], ['s3GapLevel', 1, 10],
      ['s3AssignedStation', 0, 6], ['s5GoalIdx', 0, 2], ['s5XrayVal', 0, 100],
      ['s5SufferingIdx', 0, 2], ['s5JourneyIdx', 0, 6], ['s6PermaIdx', 0, 4],
      ['s6PillarIdx', 0, 2], ['s6CaseIdx', 0, 5], ['s6StepIdx', 0, 5],
      ['s7ToolkitTab', 0, 2], ['s8IceLayer', 0, 3], ['s8LensDilemma', 0, 4],
      ['s8LensStation', 0, 5], ['s8LetStep', 0, 5], ['s8DeckIdx', 0, 2],
      ['s8EmotionLvl', 1, 16], ['s8TargetLvl', 1, 16], ['s8PatternIdx', 0, 3],
      ['s8QCat', 0, 4], ['s9DiltsLvl', 0, 5], ['s9CascadeIdx', 0, 1],
      ['s10StageIdx', 0, 4]
    ];
    for (const [k, mn, mx] of numFields) {
      if (k in raw) clean[k] = clampNum(raw[k], mn, mx, clean[k]);
    }

    if (typeof raw.icebergLens === 'string' && (raw.icebergLens === 'ihsan' || raw.icebergLens === 'surface')) {
      clean.icebergLens = raw.icebergLens;
    }
    if (typeof raw.evidenceFilter === 'string') clean.evidenceFilter = cleanString(raw.evidenceFilter, 20);
    if (typeof raw.shiftTheme === 'string') clean.shiftTheme = cleanString(raw.shiftTheme, 20);
    if (typeof raw.s4MicroStation === 'string') clean.s4MicroStation = cleanString(raw.s4MicroStation, 24);
    clean.s4MicroStep = cleanString(raw.s4MicroStep, 300);
    clean.s4MicroHabit = cleanString(raw.s4MicroHabit, 300);
    clean.s4MicroWhen = cleanString(raw.s4MicroWhen, 200);
    clean.s7ReflectNote = cleanString(raw.s7ReflectNote, 1200);
    clean.s8BodyZone = cleanString(raw.s8BodyZone, 24);
    clean.s8NetWeak = cleanString(raw.s8NetWeak, 24) || 'rida';
    clean.s9IntentionNote = cleanString(raw.s9IntentionNote, 500);

    // Score wheels
    clean.wheelScores = sanitizeMap(raw.wheelScores, Object.keys(defaults.wheelScores), 'score10', defaults.wheelScores);
    clean.s3MiniWheel = sanitizeMap(raw.s3MiniWheel, Object.keys(defaults.s3MiniWheel), 'score10', defaults.s3MiniWheel);
    clean.s4Stations = sanitizeMap(raw.s4Stations, Object.keys(defaults.s4Stations), 'score10', defaults.s4Stations);
    clean.s4Values = sanitizeMap(raw.s4Values, Object.keys(defaults.s4Values), 'score10', defaults.s4Values);

    // Boolean & string maps
    for (const mk of ['expandedQuran', 'openEvidence', 's2MistakeRevealed', 's2WorkshopReveal', 's3ObsChecks', 's3GapSigns', 's4OpenCards', 's5Flipped', 's6DemoChecks', 's7Checklist', 's8BookOpen', 's9Matrix', 'completedModules']) {
      if (isPlainObject(raw[mk])) {
        const dst = {};
        for (const key of Object.keys(raw[mk]).slice(0, 120)) {
          if (!FORBIDDEN_KEYS.has(key)) dst[cleanString(key, 32)] = Boolean(raw[mk][key]);
        }
        clean[mk] = dst;
      }
    }

    for (const sk of ['boundaryAnswers', 'reframingAnswers', 'classifierAnswers', 's2HatQuiz', 's2DialogueAnswers', 's2WorkshopNotes', 's3ObsNotes', 's7Audit', 's7MiniCases', 's10CaseAnswers']) {
      if (isPlainObject(raw[sk])) {
        const dst = {};
        for (const key of Object.keys(raw[sk]).slice(0, 60)) {
          if (!FORBIDDEN_KEYS.has(key)) dst[cleanString(key, 32)] = cleanString(raw[sk][key], 400);
        }
        clean[sk] = dst;
      }
    }

    if (isPlainObject(raw.s7Reflect)) {
      clean.s7Reflect = {
        q1: cleanString(raw.s7Reflect.q1, 500),
        q2: cleanString(raw.s7Reflect.q2, 500),
        q3: cleanString(raw.s7Reflect.q3, 500)
      };
    }

    if (isPlainObject(raw.s8Homework)) {
      clean.s8Homework = {
        situation: cleanString(raw.s8Homework.situation, 400),
        feeling: cleanString(raw.s8Homework.feeling, 300),
        pattern: cleanString(raw.s8Homework.pattern, 40),
        surrender: cleanString(raw.s8Homework.surrender, 400)
      };
    }

    if (Array.isArray(raw.s6Worksheet)) {
      clean.s6Worksheet = raw.s6Worksheet.slice(0, 3).map((r) => ({
        blessing: cleanString(r && r.blessing, 240),
        heart: cleanString(r && r.heart, 240),
        tongue: cleanString(r && r.tongue, 240),
        limbs: cleanString(r && r.limbs, 240),
        perma: ['P', 'E', 'R', 'M', 'A'].includes(r && r.perma) ? r.perma : 'P'
      }));
      while (clean.s6Worksheet.length < 3) {
        clean.s6Worksheet.push({ blessing: '', heart: '', tongue: '', limbs: '', perma: 'P' });
      }
    }

    if (Array.isArray(raw.s8NetLinks)) {
      clean.s8NetLinks = raw.s8NetLinks.slice(0, 12).map((l) => ({
        from: cleanString(l && l.from, 24),
        to: cleanString(l && l.to, 24),
        label: cleanString(l && l.label, 180)
      }));
    }

    for (const snapKey of ['s4Snapshots7', 's4Snapshots6']) {
      if (Array.isArray(raw[snapKey])) {
        const expected = snapKey === 's4Snapshots7' ? defaults.s4Stations : defaults.s4Values;
        clean[snapKey] = raw[snapKey].slice(0, 12).map((s) => ({
          id: cleanString(s && s.id, 40),
          label: cleanString(s && s.label, 80),
          date: cleanString(s && s.date, 20),
          scores: sanitizeMap(s && s.scores, Object.keys(expected), 'score10', expected)
        }));
      }
    }

    if (Array.isArray(raw.pinnedQuestions)) {
      clean.pinnedQuestions = raw.pinnedQuestions.slice(0, 40).map((q) => ({
        id: cleanString(q && q.id, 48),
        session: clampNum(q && q.session, 1, 10, 1),
        station: cleanString(q && q.station, 32),
        ar: cleanString(q && q.ar, 400),
        en: cleanString(q && q.en, 400)
      }));
    }

    // Tools Studio sanitization
    if ('activeToolIdx' in raw) clean.activeToolIdx = clampNum(raw.activeToolIdx, 0, 7, 0);
    if (raw.toolsWheelKind === '6' || raw.toolsWheelKind === '7') clean.toolsWheelKind = raw.toolsWheelKind;
    if ('toolsPermaIdx' in raw) clean.toolsPermaIdx = clampNum(raw.toolsPermaIdx, 0, 4, 0);
    if ('toolsGratStep' in raw) clean.toolsGratStep = clampNum(raw.toolsGratStep, 0, 5, 0);
    if ('toolsLadderLvl' in raw) clean.toolsLadderLvl = clampNum(raw.toolsLadderLvl, 1, 16, 9);
    if ('toolsLadderShowStations' in raw) clean.toolsLadderShowStations = Boolean(raw.toolsLadderShowStations);
    if ('toolsPatternTab' in raw) clean.toolsPatternTab = clampNum(raw.toolsPatternTab, 0, 3, 0);
    if ('toolsEmotionQTab' in raw) clean.toolsEmotionQTab = clampNum(raw.toolsEmotionQTab, 0, 1, 0);
    if ('toolsGuiltBefore' in raw) clean.toolsGuiltBefore = clampNum(raw.toolsGuiltBefore, 1, 10, 7);
    if ('toolsGuiltAfter' in raw) clean.toolsGuiltAfter = clampNum(raw.toolsGuiltAfter, 1, 10, 4);
    if ('toolsGuiltStep' in raw) clean.toolsGuiltStep = clampNum(raw.toolsGuiltStep, 0, 4, 0);
    if ('toolsPresenceQTab' in raw) clean.toolsPresenceQTab = clampNum(raw.toolsPresenceQTab, 0, 1, 0);
    if (isPlainObject(raw.toolsPermaScores)) {
      clean.toolsPermaScores = sanitizeMap(raw.toolsPermaScores, ['P', 'E', 'R', 'M', 'A'], 'score10', defaults.toolsPermaScores);
    }
    if (isPlainObject(raw.toolsGuiltTest)) {
      clean.toolsGuiltTest = sanitizeMap(raw.toolsGuiltTest, ['q1', 'q2', 'q3'], 'bool', defaults.toolsGuiltTest);
    }
    if (isPlainObject(raw.toolsPresence)) {
      const pOut = {};
      ['allah', 'family', 'self', 'work', 'people'].forEach((ak) => {
        const srcRow = isPlainObject(raw.toolsPresence[ak]) ? raw.toolsPresence[ak] : {};
        const fbRow = defaults.toolsPresence[ak];
        pOut[ak] = {
          body: clampNum(srcRow.body, 1, 10, fbRow.body),
          mind: clampNum(srcRow.mind, 1, 10, fbRow.mind),
          heart: clampNum(srcRow.heart, 1, 10, fbRow.heart),
        };
      });
      clean.toolsPresence = pOut;
    }

    return clean;
  }

  // Web Crypto API AES-256-GCM + PBKDF2-SHA256
  function b64ToBytes(b64) {
    const bin = atob(b64);
    const arr = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
    return arr;
  }

  function bytesToB64(bytes) {
    let bin = '';
    const chunk = 0x8000;
    for (let i = 0; i < bytes.length; i += chunk) {
      bin += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
    }
    return btoa(bin);
  }

  async function deriveAesKey(passphrase, saltBytes, iterations) {
    const enc = new TextEncoder();
    const keyMat = await crypto.subtle.importKey('raw', enc.encode(passphrase), 'PBKDF2', false, ['deriveKey']);
    return crypto.subtle.deriveKey(
      { name: 'PBKDF2', salt: saltBytes, iterations: iterations, hash: 'SHA-256' },
      keyMat,
      { name: 'AES-GCM', length: 256 },
      false,
      ['encrypt', 'decrypt']
    );
  }

  async function decryptVault(vaultObj, passphrase) {
    if (!vaultObj) throw new Error('Vault missing');
    if (vaultObj.mode === 'public' && vaultObj.payload) {
      return vaultObj.payload;
    }
    const salt = b64ToBytes(vaultObj.salt);
    const iv = b64ToBytes(vaultObj.iv);
    const ct = b64ToBytes(vaultObj.ciphertext);
    const key = await deriveAesKey(passphrase, salt, vaultObj.iterations || 300000);
    const plainBuf = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: iv }, key, ct);
    return JSON.parse(new TextDecoder().decode(plainBuf));
  }

  async function encryptJSON(obj, passphrase) {
    const salt = crypto.getRandomValues(new Uint8Array(16));
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const iterations = 200000;
    const key = await deriveAesKey(passphrase, salt, iterations);
    const plainBytes = new TextEncoder().encode(JSON.stringify(obj));
    const encBuf = await crypto.subtle.encrypt({ name: 'AES-GCM', iv: iv }, key, plainBytes);
    return {
      format: 'icoach-ihsan-backup',
      version: 2,
      kdf: 'PBKDF2-SHA256',
      iterations: iterations,
      salt: bytesToB64(salt),
      iv: bytesToB64(iv),
      ciphertext: bytesToB64(new Uint8Array(encBuf))
    };
  }

  async function decryptJSONBackup(backupObj, passphrase) {
    if (!isPlainObject(backupObj) || backupObj.format !== 'icoach-ihsan-backup') {
      throw new Error('Invalid backup format');
    }
    return decryptVault(backupObj, passphrase);
  }

  // Brute-force progressive backoff in memory
  let failCount = 0;
  let lockedUntil = 0;

  function checkGateCooldown() {
    const now = Date.now();
    if (now < lockedUntil) {
      return Math.ceil((lockedUntil - now) / 1000);
    }
    return 0;
  }

  function recordGateFail() {
    failCount++;
    if (failCount >= 3) {
      const waitSec = Math.min(60, 5 * Math.pow(2, failCount - 3));
      lockedUntil = Date.now() + waitSec * 1000;
    }
  }

  function resetGateCooldown() {
    failCount = 0;
    lockedUntil = 0;
  }

  // Content Protection: Anti-Copy, Anti-Print, Anti-Screenshot Deterrent & Watermark
  let protectionInstalled = false;
  let shieldTimer = null;

  function isEditableTarget(el) {
    if (!el || !el.tagName) return false;
    const tag = el.tagName.toUpperCase();
    return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || Boolean(el.isContentEditable);
  }

  function showPrivacyCurtain(durationMs) {
    const curtain = document.getElementById('privacy-curtain');
    if (curtain) curtain.classList.remove('hidden');
    document.body.classList.add('content-shield-active');
    clearTimeout(shieldTimer);
    if (durationMs && durationMs > 0) {
      shieldTimer = setTimeout(() => {
        if (document.hasFocus()) hidePrivacyCurtain();
      }, durationMs);
    }
  }

  function hidePrivacyCurtain() {
    const curtain = document.getElementById('privacy-curtain');
    if (curtain) curtain.classList.add('hidden');
    document.body.classList.remove('content-shield-active');
  }

  function clearClipboardBestEffort() {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText('').catch(() => {});
      }
    } catch (e) {}
  }

  function renderWatermark(labelText) {
    const layer = document.getElementById('watermark-layer');
    if (!layer) return;
    const text = String(labelText || '').trim();
    if (!text) {
      layer.classList.add('hidden');
      layer.innerHTML = '';
      return;
    }
    const safeTxt = escapeHTML(text);
    const items = [];
    for (let i = 0; i < 24; i++) {
      items.push(`<span class="wm-stamp">${safeTxt}</span>`);
    }
    layer.innerHTML = items.join('');
    layer.classList.remove('hidden');
  }

  function installContentProtection(opts) {
    if (protectionInstalled) return;
    protectionInstalled = true;
    const options = opts || {};
    const isProtected = () => (typeof options.isProtectedView === 'function' ? Boolean(options.isProtectedView()) : false);
    const notify = (kind) => {
      if (typeof options.onBlock === 'function') options.onBlock(kind);
    };

    ['copy', 'cut', 'contextmenu', 'dragstart'].forEach((evtName) => {
      document.addEventListener(evtName, (e) => {
        if (!isProtected()) return;
        if (evtName !== 'dragstart' && isEditableTarget(e.target)) return;
        e.preventDefault();
        if (evtName === 'copy' || evtName === 'cut') {
          clearClipboardBestEffort();
          notify('copy');
        }
      }, true);
    });

    document.addEventListener('selectstart', (e) => {
      if (!isProtected()) return;
      if (isEditableTarget(e.target)) return;
      e.preventDefault();
    }, true);

    const handleScreenshotTrigger = (e) => {
      if (!isProtected()) return;
      if (e && typeof e.preventDefault === 'function') e.preventDefault();
      clearClipboardBestEffort();
      showPrivacyCurtain(2500);
      notify('screenshot');
    };

    document.addEventListener('keydown', (e) => {
      if (!isProtected()) return;
      const key = String(e.key || '').toLowerCase();
      const ctrlOrMeta = e.ctrlKey || e.metaKey;
      const editable = isEditableTarget(e.target);

      // PrintScreen key
      if (e.key === 'PrintScreen' || e.keyCode === 44) {
        handleScreenshotTrigger(e);
        return;
      }
      // macOS screenshot shortcuts (Cmd+Shift+3/4/5) or Windows Snip (Ctrl+Shift+S / Meta+Shift+S)
      if ((e.metaKey && e.shiftKey && (key === '3' || key === '4' || key === '5' || key === 's'))
          || (e.ctrlKey && e.shiftKey && key === 's')) {
        handleScreenshotTrigger(e);
        return;
      }
      // DevTools & source inspection shortcuts
      if (e.key === 'F12' || (ctrlOrMeta && e.shiftKey && (key === 'i' || key === 'j' || key === 'c'))) {
        e.preventDefault();
        notify('devtools');
        return;
      }
      // Print / Save / View Source
      if (ctrlOrMeta && (key === 'p' || key === 's' || key === 'u')) {
        e.preventDefault();
        notify(key === 'p' ? 'print' : 'copy');
        return;
      }
      // Copy / Cut / Select All outside editable fields
      if (!editable && ctrlOrMeta && (key === 'c' || key === 'x' || key === 'a')) {
        e.preventDefault();
        clearClipboardBestEffort();
        notify('copy');
      }
    }, true);

    document.addEventListener('keyup', (e) => {
      if (!isProtected()) return;
      if (e.key === 'PrintScreen' || e.keyCode === 44) {
        handleScreenshotTrigger(e);
      }
    }, true);

    window.addEventListener('blur', () => {
      if (isProtected()) showPrivacyCurtain(0);
    });
    window.addEventListener('focus', () => {
      hidePrivacyCurtain();
    });
    document.addEventListener('visibilitychange', () => {
      if (!isProtected()) return;
      if (document.hidden) showPrivacyCurtain(0);
      else hidePrivacyCurtain();
    });
    window.addEventListener('beforeprint', () => {
      if (isProtected()) {
        showPrivacyCurtain(0);
        notify('print');
      }
    });
    window.addEventListener('afterprint', () => {
      if (document.hasFocus()) hidePrivacyCurtain();
    });

    // Mobile screenshot deterrents: Android 3-finger screenshot gesture & app-switcher transitions
    document.addEventListener('touchstart', (e) => {
      if (!isProtected()) return;
      if (e.touches && e.touches.length >= 3) {
        clearClipboardBestEffort();
        showPrivacyCurtain(2500);
        notify('screenshot');
      }
    }, { passive: true, capture: true });

    window.addEventListener('pagehide', () => {
      if (isProtected()) showPrivacyCurtain(0);
    });
    window.addEventListener('pageshow', () => {
      if (document.hasFocus()) hidePrivacyCurtain();
    });
    document.addEventListener('freeze', () => {
      if (isProtected()) showPrivacyCurtain(0);
    });
    document.addEventListener('resume', () => {
      if (document.hasFocus()) hidePrivacyCurtain();
    });
  }

  global.Security = {
    escapeHTML,
    sanitizeState,
    decryptVault,
    encryptJSON,
    decryptJSONBackup,
    checkGateCooldown,
    recordGateFail,
    resetGateCooldown,
    installContentProtection,
    renderWatermark
  };
})(window);
