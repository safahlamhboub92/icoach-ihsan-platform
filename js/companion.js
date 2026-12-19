(function (global) {
  'use strict';

  const esc = (v) => global.Security.escapeHTML(v);

  function buildQuestionIndex(DATA) {
    const items = [];
    if (!DATA) return items;
    let seq = 0;
    const push = (session, station, ar, en) => {
      items.push({ id: `q_${++seq}`, session, station, ar, en });
    };

    // Session 1 scripts, shift cards, Quran prompts
    if (DATA.m6 && DATA.m6.ar && DATA.m6.en) {
      (DATA.m6.ar.scripts || []).forEach((sc, i) => push(1, 'taqwa', sc.text, (DATA.m6.en.scripts[i] || sc).text));
      (DATA.m6.ar.shiftCards || []).forEach((c, i) => push(1, 'tawakkul', c.ihsan, (DATA.m6.en.shiftCards[i] || c).ihsan));
    }
    if (DATA.m3 && DATA.m3.ar && DATA.m3.en) {
      (DATA.m3.ar.quranCards || []).forEach((q, i) => push(1, 'rida', q.prompt, (DATA.m3.en.quranCards[i] || q).prompt));
    }

    // Session 2 mistakes reframes & stations
    if (DATA.s2 && DATA.s2.ar && DATA.s2.en) {
      (DATA.s2.ar.mistakes || []).forEach((m, i) => push(2, 'ubudiyyah', m.good, (DATA.s2.en.mistakes[i] || m).good));
    }

    // Session 3 GROW & Gap & Values Qs
    if (DATA.s3 && DATA.s3.ar && DATA.s3.en) {
      (DATA.s3.ar.growStages || []).forEach((st, si) => (st.qs || []).forEach((q, qi) => push(3, si === 2 ? 'tawakkul' : (si === 1 ? 'rida' : 'taqwa'), q, ((DATA.s3.en.growStages[si] || {}).qs || [])[qi] || q)));
      (DATA.s3.ar.gapQs || []).forEach((q, i) => push(3, 'taqwa', q, DATA.s3.en.gapQs[i] || q));
      (DATA.s3.ar.valuesQs || []).forEach((q, i) => push(3, 'yaqin', q, DATA.s3.en.valuesQs[i] || q));
    }

    // Session 4 wheel debrief Qs
    if (DATA.s4 && DATA.s4.ar && DATA.s4.en) {
      (DATA.s4.ar.extraQs || []).forEach((q, i) => push(4, 'rida', q, DATA.s4.en.extraQs[i] || q));
    }

    // Session 5 Flip questions
    if (DATA.s5 && DATA.s5.ar && DATA.s5.en) {
      (DATA.s5.ar.flipCards || []).forEach((c, i) => push(5, 'ubudiyyah', c.int, (DATA.s5.en.flipCards[i] || c).int));
    }

    // Session 6 gratitude & pillars
    if (DATA.s6 && DATA.s6.ar && DATA.s6.en) {
      (DATA.s6.ar.pillars || []).forEach((p, i) => push(6, 'mahabbah', p.q, (DATA.s6.en.pillars[i] || p).q));
      (DATA.s6.ar.powerfulQs || []).forEach((q, i) => push(6, 'rida', q, DATA.s6.en.powerfulQs[i] || q));
      (DATA.s6.ar.cases || []).forEach((c, i) => push(6, 'mahabbah', c.q, (DATA.s6.en.cases[i] || c).q));
    }

    // Session 8 Lens, Decks, Letting Go, Guilt, Patterns, 49 QBank
    if (DATA.s8 && DATA.s8.ar && DATA.s8.en) {
      (DATA.s8.ar.lensQs || []).forEach((l, i) => push(8, ['tawakkul', 'rida', 'taqwa', 'yaqin', 'mahabbah', 'ubudiyyah'][i] || 'tawakkul', l.q, (DATA.s8.en.lensQs[i] || l).q));
      (DATA.s8.ar.decks || []).forEach((dk, di) => (dk.qs || []).forEach((q, qi) => push(8, di === 0 ? 'taslim' : 'rida', q, ((DATA.s8.en.decks[di] || {}).qs || [])[qi] || q)));
      (DATA.s8.ar.letSteps || []).forEach((st, i) => push(8, 'taslim', st.q, (DATA.s8.en.letSteps[i] || st).q));
      (DATA.s8.ar.guiltQs || []).forEach((q, i) => push(8, 'yaqin', q, DATA.s8.en.guiltQs[i] || q));
      (DATA.s8.ar.patterns || []).forEach((p, pi) => (p.qs || []).forEach((q, qi) => push(8, 'taslim', q, ((DATA.s8.en.patterns[pi] || {}).qs || [])[qi] || q)));
      (DATA.s8.ar.qBankCats || []).forEach((cat, ci) => (cat.qs || []).forEach((q, qi) => push(8, ci === 0 ? 'tawakkul' : (ci === 4 ? 'taslim' : 'yaqin'), q, ((DATA.s8.en.qBankCats[ci] || {}).qs || [])[qi] || q)));
    }

    return items;
  }

  function renderProgramMapModal(DATA, state, accessCtx) {
    const ui = DATA.ui[state.lang];
    const ar = state.lang === 'ar';
    const allowedSet = accessCtx && Array.isArray(accessCtx.unlockedSessions)
      ? new Set(accessCtx.unlockedSessions.map(Number))
      : null;
    return `
      <div class="modal-panel stack-md animate-fade-in">
        <div class="row-between" style="border-bottom:1px solid var(--card-border);padding-bottom:14px;">
          <div>
            <h2 class="h2">${ui.mapTitle}</h2>
            <p class="muted small" style="margin:4px 0 0;">${ui.mapSub}</p>
          </div>
          <button type="button" data-action="closeModal" class="btn btn-cream">${ui.closeBtn}</button>
        </div>
        <div class="grid grid-2 items-stretch">
          ${DATA.sessions.map((s) => {
            const isActive = state.activeSession === s.id;
            const unlocked = !allowedSet || allowedSet.has(Number(s.id));
            return `
              <button type="button" data-action="selectSession" data-arg="${s.id}" ${unlocked ? '' : 'disabled'}
                class="btn ${isActive ? 'btn-dark' : 'btn-cream'} ${unlocked ? '' : 'is-locked'}"
                style="justify-content:space-between;padding:14px;text-align:start;height:100%;">
                <span class="row-wrap" style="gap:10px;flex-wrap:nowrap;">
                  <span class="badge ${isActive ? 'badge-dark' : ''}" style="background:${unlocked ? 'var(--gold-royal)' : '#94A3B8'};color:#FFF;">${unlocked ? s.id : '🔒'}</span>
                  <span>
                    <div style="font-weight:800;font-size:12.5px;">${ui.sessionLabel} ${s.id}</div>
                    <div class="small" style="opacity:0.8;">${ar ? s.ar : s.en}</div>
                  </span>
                </span>
                <span class="badge ${unlocked ? 'badge-emerald' : 'badge-rose'}">${unlocked ? ui.liveTag : (ar ? 'مقفول' : 'Locked')}</span>
              </button>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }

  function renderSecurityModal(DATA, state) {
    const ar = state.lang === 'ar';
    const ui = DATA.ui[state.lang];
    const isEnc = global.ICOACH_VAULT && global.ICOACH_VAULT.mode === 'encrypted';
    return `
      <div class="modal-panel stack-md animate-fade-in">
        <div class="row-between" style="border-bottom:1px solid var(--card-border);padding-bottom:14px;">
          <div>
            <h2 class="h2">🔐 ${ar ? 'الأمان والنسخ الاحتياطي المشفر والخصوصية' : 'Security, Encrypted Backup & Privacy'}</h2>
            <p class="muted small" style="margin:4px 0 0;">${ar ? 'بياناتك محفوظة محلياً في متصفحك فقط.' : 'Your coaching wheels & notes remain strictly local in your browser.'}</p>
          </div>
          <button type="button" data-action="closeModal" class="btn btn-cream">${ui.closeBtn}</button>
        </div>

        <div class="subcard stack-sm">
          <div class="h3">${ar ? '1. تصدير نسخة احتياطية مشفرة (.icoach.enc.json)' : '1. Export Encrypted Backup (.icoach.enc.json)'}</div>
          <p class="muted small" style="margin:0;">${ar ? 'احفظ كل عجلاتك، وملاحظاتك، وخططك في ملف مشفر بـ AES-256-GCM لنقله لجهاز آخر.' : 'Save all your wheels, snapshots, worksheets, and pinned plan in an AES-256-GCM encrypted file.'}</p>
          <div class="row-wrap">
            <input id="backup-export-pass" class="input" type="password" style="flex:1;min-width:180px;" placeholder="${ar ? 'اختر كلمة مرور للنسخة (6 أحرف+)' : 'Choose backup passphrase (6+ chars)'}" />
            <button type="button" data-action="exportBackup" class="btn btn-gold">⬇ ${ar ? 'تصدير مشفر' : 'Export Encrypted'}</button>
          </div>
        </div>

        <div class="subcard stack-sm">
          <div class="h3">${ar ? '2. استيراد نسخة احتياطية مشفرة' : '2. Import Encrypted Backup'}</div>
          <div class="row-wrap">
            <input id="backup-import-file" class="input" type="file" accept=".json" style="flex:1;min-width:180px;" />
            <input id="backup-import-pass" class="input" type="password" style="flex:1;min-width:160px;" placeholder="${ar ? 'كلمة مرور النسخة' : 'Backup passphrase'}" />
            <button type="button" data-action="importBackup" class="btn btn-dark">⬆ ${ar ? 'استيراد وتحقق' : 'Decrypt & Restore'}</button>
          </div>
        </div>

        <div class="grid grid-2">
          ${isEnc ? `
            <button type="button" data-action="lockPlatform" class="btn btn-dark" style="padding:12px;">
              🔒 ${ar ? 'قفل المنصة الآن (العودة لبوابة الرمز)' : 'Lock Platform Now'}
            </button>
          ` : ''}
          <button type="button" data-action="wipeLocalData" class="btn btn-rose" style="padding:12px;">
            🗑️ ${ar ? 'مسح كافة البيانات المحلية (للأجهزة المشتركة)' : 'Wipe Local Browser Data'}
          </button>
        </div>
      </div>
    `;
  }

  function renderCompanionResultsHTML(DATA, state, questionIndex) {
    const ar = state.lang === 'ar';
    const q = (state.companionQuery || '').trim().toLowerCase();
    const stFilter = state.companionStation || 'all';
    const pinned = state.pinnedQuestions || [];
    const filtered = questionIndex.filter((item) => {
      if (stFilter !== 'all' && item.station !== stFilter) return false;
      if (!q) return true;
      return item.ar.toLowerCase().includes(q) || item.en.toLowerCase().includes(q);
    });
    return {
      count: filtered.length,
      html: filtered.slice(0, 60).map((item) => {
        const txt = state.lang === 'ar' ? item.ar : item.en;
        const isPinned = pinned.some((p) => p.id === item.id);
        return `
          <div class="subcard stack-sm" style="padding:12px;">
            <div class="row-between">
              <span class="badge">${ar ? `م${item.session}` : `S${item.session}`} • ${esc(item.station)}</span>
              <div class="row-wrap" style="gap:4px;">
                <button type="button" data-action="copyRawText" data-arg="${esc(txt)}" class="btn" style="padding:4px 8px;">📋</button>
                <button type="button" data-action="togglePinQuestion" data-arg="${item.id}" class="btn ${isPinned ? 'btn-gold' : ''}" style="padding:4px 8px;">${isPinned ? '★' : '☆'}</button>
              </div>
            </div>
            <div class="small" style="font-weight:700;">${esc(txt)}</div>
          </div>
        `;
      }).join('')
    };
  }

  function renderCompanionDrawer(DATA, state, questionIndex) {
    const ar = state.lang === 'ar';
    const stations = DATA.stationsRef[state.lang];
    const stFilter = state.companionStation || 'all';
    const tab = state.companionTab || 'search';
    const pinned = state.pinnedQuestions || [];
    const res = renderCompanionResultsHTML(DATA, state, questionIndex);

    return `
      <div style="padding:16px;background:var(--slate-dark);color:#FFF;border-bottom:1px solid rgba(179,142,68,0.35);" class="row-between">
        <div>
          <div class="small text-gold-lt" style="font-weight:800;">✦ ${ar ? 'رفيق كوتش الإحسان' : 'Ihsan Coach Companion'}</div>
          <div class="small" style="color:rgba(255,255,255,0.78);">${questionIndex.length} ${ar ? 'سؤالاً وعبارة من الجلسات 1–9' : 'indexed prompts & scripts (S1–S9)'}</div>
        </div>
        <button type="button" data-action="closeCompanion" class="btn btn-dark">✕</button>
      </div>

      <div style="padding:12px;border-bottom:1px solid var(--card-border);" class="row-wrap">
        <button type="button" data-action="setCompanionTab" data-arg="search" class="btn ${tab === 'search' ? 'btn-dark' : 'btn-cream'}">
          🔍 ${ar ? 'بنك الأسئلة' : 'Search Bank'} (<span id="companion-search-count">${res.count}</span>)
        </button>
        <button type="button" data-action="setCompanionTab" data-arg="plan" class="btn ${tab === 'plan' ? 'btn-dark' : 'btn-cream'}">
          📌 ${ar ? 'خطة جلستي' : 'My Session Plan'} (${pinned.length})
        </button>
      </div>

      <div style="flex:1;overflow-y:auto;padding:14px;" class="stack-sm">
        ${tab === 'search' ? `
          <input class="input" type="search" value="${esc(state.companionQuery)}" data-input-action="setCompanionQuery"
            placeholder="${ar ? 'ابحث بكلمة: توكل، خوف، ذنب، صمت...' : 'Search keyword: Tawakkul, fear, guilt...'}" />
          <select class="select" data-change-action="setCompanionStation">
            <option value="all">${ar ? 'كل المنازل السبعة' : 'All 7 Stations'}</option>
            ${stations.map((s) => `<option value="${s.key}" ${stFilter === s.key ? 'selected' : ''}>${s.name}</option>`).join('')}
          </select>
          <div id="companion-results" class="stack-sm">
            ${res.html}
          </div>
        ` : `
          <div class="row-between">
            <span class="small muted">${ar ? 'الأسئلة المثبتة لجلستك القادمة:' : 'Pinned questions for your next session:'}</span>
            <div class="row-wrap">
              <button type="button" data-action="copyPinnedPlan" class="btn btn-dark">📋 ${ar ? 'نسخ الخطة' : 'Copy Plan'}</button>
              <button type="button" data-action="clearPinnedPlan" class="btn btn-rose">✕</button>
            </div>
          </div>
          ${pinned.length === 0 ? `<div class="gold-card small">${ar ? 'اضغط ☆ بجانب أي سؤال في تبويب البحث لإضافته لخطتك.' : 'Click ☆ next to any prompt in Search Bank to pin it here.'}</div>` : pinned.map((p) => {
            const txt = state.lang === 'ar' ? p.ar : p.en;
            return `
              <div class="subcard row-between" style="padding:10px 12px;gap:8px;">
                <span class="small" style="font-weight:700;flex:1;">${esc(txt)}</span>
                <button type="button" data-action="togglePinQuestion" data-arg="${esc(p.id)}" class="btn" style="padding:4px 8px;">✕</button>
              </div>
            `;
          }).join('')}
        `}
      </div>
    `;
  }

  global.CompanionUI = {
    buildQuestionIndex,
    renderProgramMapModal,
    renderSecurityModal,
    renderCompanionDrawer,
    renderCompanionResultsHTML
  };
})(window);
