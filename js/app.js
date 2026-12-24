(function (global) {
  'use strict';

  let DATA = null;
  let state = global.Storage.loadState();
  let questionIndex = [];
  let activeModal = null; // null | 'map' | 'security' | 'admin' | 'trainer' | 'account'
  let activeView = 'course'; // 'course' | 'tools' | 'admin'
  let gateTab = 'login'; // 'login' | 'register'
  let requestedAdminEntry = false;
  let companionOpen = false;
  let toastTimer = null;
  let cloudSyncTimer = null;
  let gateMfaEnrollDraft = null;
  let accessCtx = {
    mode: 'vault', // 'vault' | 'supabase'
    profile: null,
    unlockedSessions: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
    role: 'coach',
    permissions: null,
    hasVerifiedMfa: false,
    aal: 'aal1',
  };

  const DEFAULT_ROLE_PERMS = {
    admin: {
      can_view_coach_mode: true,
      can_view_client_mode: true,
      can_switch_view_mode: true,
      can_view_program_map: true,
      can_view_companion: true,
      can_view_security_backup: true,
      can_view_progress_chart: true,
      can_see_admin_in_progress: true,
      can_export_print: true,
      can_view_tools: true,
      show_watermark: false,
    },
    trainer: {
      can_view_coach_mode: true,
      can_view_client_mode: true,
      can_switch_view_mode: true,
      can_view_program_map: true,
      can_view_companion: true,
      can_view_security_backup: true,
      can_view_progress_chart: true,
      can_see_admin_in_progress: false,
      can_export_print: true,
      can_view_tools: true,
      show_watermark: false,
    },
    coach: {
      can_view_coach_mode: true,
      can_view_client_mode: true,
      can_switch_view_mode: true,
      can_view_program_map: true,
      can_view_companion: true,
      can_view_security_backup: true,
      can_view_progress_chart: false,
      can_see_admin_in_progress: false,
      can_export_print: true,
      can_view_tools: true,
      show_watermark: true,
    },
    client: {
      can_view_coach_mode: false,
      can_view_client_mode: true,
      can_switch_view_mode: false,
      can_view_program_map: true,
      can_view_companion: false,
      can_view_security_backup: false,
      can_view_progress_chart: false,
      can_see_admin_in_progress: false,
      can_export_print: true,
      can_view_tools: false,
      show_watermark: true,
    },
  };

  function getDefaultPermissions(role) {
    return Object.assign({}, DEFAULT_ROLE_PERMS[role] || DEFAULT_ROLE_PERMS.coach);
  }

  function hasPerm(key) {
    if (key === 'can_view_tools' && accessCtx.role === 'client') return false;
    if (accessCtx.mode !== 'supabase') return true;
    const perms = accessCtx.permissions || getDefaultPermissions(accessCtx.role);
    if (key === 'can_see_admin_in_progress' && accessCtx.role !== 'admin') return false;
    return Boolean(perms[key]);
  }

  function enforceViewModeFromPermissions() {
    if (accessCtx.mode !== 'supabase') return;
    const allowCoach = hasPerm('can_view_coach_mode');
    const allowClient = hasPerm('can_view_client_mode');
    if (allowClient && !allowCoach) {
      state.clientMode = true;
    } else if (allowCoach && !allowClient) {
      state.clientMode = false;
    }
    if (!hasPerm('can_view_companion')) {
      companionOpen = false;
    }
    if (!hasPerm('can_view_program_map') && activeModal === 'map') {
      activeModal = null;
    }
    if (!hasPerm('can_view_security_backup') && activeModal === 'security') {
      activeModal = null;
    }
    if (accessCtx.role !== 'admin' && !hasPerm('can_view_progress_chart') && activeModal === 'trainer') {
      activeModal = null;
    }
    if (!hasPerm('can_view_tools') && activeView === 'tools') {
      activeView = 'course';
    }
  }

  function applyWatermarkFromPermissions() {
    if (!global.Security || !global.Security.renderWatermark) return;
    if (accessCtx.mode === 'supabase' && accessCtx.profile && hasPerm('show_watermark')) {
      const p = accessCtx.profile;
      global.Security.renderWatermark(`${p.full_name ? p.full_name + ' • ' : ''}${p.email} • ${new Date().toISOString().slice(0, 16).replace('T', ' ')}`);
    } else {
      global.Security.renderWatermark('');
    }
  }

  function refreshAdminUI() {
    if (activeView === 'admin' && accessCtx.mode === 'supabase' && accessCtx.role === 'admin') {
      renderApp();
    } else {
      renderModalAndDrawer();
    }
  }

  // Leak-free timer handles
  const timers = { triad: null, med: null, breath: null, silence: null, allow: null };

  function clearAllTimers() {
    Object.keys(timers).forEach((k) => {
      if (timers[k]) {
        clearInterval(timers[k]);
        timers[k] = null;
      }
    });
    state.s3TriadRunning = false;
    state.s7MedRunning = false;
    state.s7BreathRunning = false;
    state.s7SilenceRunning = false;
    state.s8LetRunning = false;
  }

  function isSessionUnlocked(sid) {
    if (accessCtx.mode !== 'supabase') return true;
    return accessCtx.unlockedSessions.includes(Number(sid));
  }

  function getActiveLangForGate() {
    return state && state.lang === 'en' ? 'en' : 'ar';
  }

  function buildProgressSummary() {
    if (!DATA || !DATA.sessionModules) {
      return { completed_sessions: [], completion_pct: 0, answers_count: 0, streak_days: 0 };
    }
    const unlocked = accessCtx.unlockedSessions || [1];
    const completedSessions = [];
    let totalMods = 0;
    let doneMods = 0;
    unlocked.forEach((sid) => {
      const mods = (DATA.sessionModules[String(sid)] && DATA.sessionModules[String(sid)].ar) || [];
      if (!mods.length) return;
      totalMods += mods.length;
      let sessDone = 0;
      mods.forEach((m) => {
        if (state.completedModules && state.completedModules[`${sid}-${m.id}`]) {
          doneMods += 1;
          sessDone += 1;
        }
      });
      if (sessDone === mods.length) completedSessions.push(Number(sid));
    });
    const pct = totalMods > 0 ? Math.min(100, Math.round((doneMods / totalMods) * 100)) : 0;
    let answersCount = 0;
    answersCount += Object.keys(state.boundaryAnswers || {}).length;
    answersCount += Object.keys(state.reframingAnswers || {}).length;
    answersCount += Object.keys(state.classifierAnswers || {}).length;
    answersCount += Object.keys(state.s2HatQuiz || {}).length;
    answersCount += Object.keys(state.s10CaseAnswers || {}).length;
    answersCount += (state.pinnedQuestions || []).length;
    if ((state.s7ReflectNote || '').trim()) answersCount += 1;
    if ((state.s9IntentionNote || '').trim()) answersCount += 1;
    const matrixCount = Object.values(state.s9Matrix || {}).filter(Boolean).length;
    answersCount += matrixCount;
    const streakDays = Math.min(7, Math.ceil(matrixCount / 3));
    return {
      completed_sessions: completedSessions,
      completion_pct: pct,
      answers_count: answersCount,
      streak_days: streakDays,
    };
  }

  function showToast(msg) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.add('hidden'), 2400);
  }

  function notifyProtectionBlock(kind) {
    const ar = getActiveLangForGate() === 'ar';
    if (kind === 'screenshot') {
      showToast(ar ? '🛡️ التصوير (Screenshot) غير مسموح لحماية المحتوى' : '🛡️ Screenshots are blocked to protect program IP');
    } else if (kind === 'print') {
      showToast(ar ? '🛡️ الطباعة غير مسموحة لحماية الملكية الفكرية' : '🛡️ Printing is disabled for content protection');
    } else if (kind === 'devtools') {
      showToast(ar ? '🛡️ أدوات المطور مقفولة لحماية المحتوى' : '🛡️ Inspector shortcuts are blocked');
    } else {
      showToast(ar ? '🛡️ نسخ المحتوى غير مسموح لحماية الملكية الفكرية' : '🛡️ Copying content is disabled');
    }
  }

  function copyText(text, allowAdmin) {
    if (!allowAdmin) {
      notifyProtectionBlock('copy');
      return;
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).catch(() => fallbackCopy(text));
    } else {
      fallbackCopy(text);
    }
    if (DATA) showToast(DATA.ui[state.lang].copied);
  }

  function fallbackCopy(text) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); } catch (e) {}
    document.body.removeChild(ta);
  }

  function persist() {
    global.Storage.saveState(state);
    if (accessCtx.mode === 'supabase' && accessCtx.profile && accessCtx.profile.status === 'active') {
      clearTimeout(cloudSyncTimer);
      cloudSyncTimer = setTimeout(() => {
        global.SupabaseClient.saveCloudProgress(state, buildProgressSummary()).catch(() => {});
      }, 900);
    }
  }

  function applyDirectionAndMode() {
    document.documentElement.lang = state.lang;
    document.documentElement.dir = state.lang === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.setAttribute('data-theme', state.theme === 'dark' ? 'dark' : 'light');
    document.documentElement.setAttribute('data-cb', state.colorBlindMode || 'none');
    const scale = Math.min(1.3, Math.max(0.8, Number(state.fontSize || 100) / 100));
    document.documentElement.style.setProperty('--font-scale', scale.toFixed(2));
    document.body.classList.toggle('client-mode', Boolean(state.clientMode));
  }

  function renderA11yControls(ar, isGate) {
    const isDark = state.theme === 'dark';
    const fs = Number(state.fontSize || 100);
    const cb = state.colorBlindMode || 'none';
    return `
      <div class="a11y-group ${isGate ? 'is-gate' : ''}" aria-label="${ar ? 'أدوات العرض وإمكانية الوصول' : 'Display & Accessibility Tools'}">
        <button type="button" data-action="toggleTheme" class="a11y-btn" title="${ar ? (isDark ? 'الوضع النهاري' : 'الوضع الليلي') : (isDark ? 'Light Theme' : 'Dark Theme')}">
          ${isDark ? '☀️' : '🌙'}
        </button>
        <button type="button" data-action="adjustFontSize" data-arg="-10" class="a11y-btn" title="${ar ? 'تصغير الخط' : 'Decrease Font Size'}">A-</button>
        <button type="button" data-action="resetFontSize" class="a11y-btn" title="${ar ? 'إعادة حجم الخط' : 'Reset Font Size'}">${fs}%</button>
        <button type="button" data-action="adjustFontSize" data-arg="10" class="a11y-btn" title="${ar ? 'تكبير الخط' : 'Increase Font Size'}">A+</button>
        <select class="a11y-select" data-change-action="setColorBlindMode" aria-label="${ar ? 'وضع عمى الألوان' : 'Color-Blind Mode'}" title="${ar ? 'أداة عمى الألوان والتباين' : 'Color-Blind & Contrast Tool'}">
          <option value="none" ${cb === 'none' ? 'selected' : ''}>${ar ? '🎨 الألوان: عادي' : '🎨 Normal'}</option>
          <option value="protanopia" ${cb === 'protanopia' ? 'selected' : ''}>${ar ? '👁 عمى الأحمر (Protan)' : '👁 Protanopia'}</option>
          <option value="deuteranopia" ${cb === 'deuteranopia' ? 'selected' : ''}>${ar ? '👁 عمى الأخضر (Deuter)' : '👁 Deuteranopia'}</option>
          <option value="tritanopia" ${cb === 'tritanopia' ? 'selected' : ''}>${ar ? '👁 عمى الأزرق (Tritan)' : '👁 Tritanopia'}</option>
          <option value="high-contrast" ${cb === 'high-contrast' ? 'selected' : ''}>${ar ? '◐ تباين عالٍ' : '◐ High Contrast'}</option>
        </select>
      </div>
    `;
  }

  // -------------------------------------------------------------------------
  // Passphrase Vault Gate & Supabase Auth / Invite / MFA Gates
  // -------------------------------------------------------------------------
  let currentGateScreen = 'vault'; // 'vault' | 'login' | 'set_password' | 'mfa' | 'suspended'
  let gateLastArgs = {};

  function showGateHTML(innerHtml) {
    const gate = document.getElementById('gate-overlay');
    gate.innerHTML = innerHtml;
    gate.classList.remove('hidden');
  }

  function renderSupabaseLoginGate(errorMsg, noticeMsg) {
    currentGateScreen = 'login';
    gateLastArgs = { errorMsg: errorMsg || '', noticeMsg: noticeMsg || '' };
    const isAr = getActiveLangForGate() === 'ar';
    const esc = global.Security.escapeHTML;
    const isReg = gateTab === 'register';
    showGateHTML(`
      <div class="modal-panel stack-md" style="max-width:480px;text-align:center;">
        <div style="width:68px;height:58px;margin:0 auto;">${global.SvgDiagrams.getBrandLogoSVG()}</div>
        <h1 id="gate-title" class="h2">🔐 ${isReg
          ? (isAr ? 'تسجيل متدرب جديد — i Coach' : 'New Trainee Registration — i Coach')
          : (isAr ? 'تسجيل الدخول — i Coach | Ihsan Coach' : 'Sign In — i Coach | Ihsan Coach')}</h1>

        <div class="row-wrap" style="gap:6px;justify-content:center;">
          <button type="button" data-action="switchGateTab" data-arg="login" class="btn ${!isReg ? 'btn-dark' : 'btn-cream'}" style="flex:1;">
            🔓 ${isAr ? 'تسجيل الدخول' : 'Sign In'}
          </button>
          <button type="button" data-action="switchGateTab" data-arg="register" class="btn ${isReg ? 'btn-dark' : 'btn-cream'}" style="flex:1;">
            📝 ${isAr ? 'تسجيل متدرب جديد' : 'Register Trainee'}
          </button>
        </div>

        ${isReg ? `
          <div class="panel-gold small" style="text-align:start;font-weight:700;">
            ⏳ ${isAr
              ? 'التسجيل مخصص للمتدربين فقط (Coach Trainee)، ويخضع لموافقة الإدارة.'
              : 'Registration is for Coach Trainees only and requires Admin approval.'}
          </div>
          <div class="stack-sm" style="text-align:start;">
            <div>
              <label class="small" style="font-weight:700;">${isAr ? 'الاسم الكامل *' : 'Full Name *'}</label>
              <input id="sb-reg-name" class="input" type="text" autocomplete="name" placeholder="${isAr ? 'اكتب اسمك الكامل...' : 'Your full name...'}" />
            </div>
            <div>
              <label class="small" style="font-weight:700;">${isAr ? 'البريد الإلكتروني *' : 'Email *'}</label>
              <input id="sb-reg-email" class="input" type="email" autocomplete="email" dir="ltr" placeholder="name@example.com" />
            </div>
            <div>
              <label class="small" style="font-weight:700;">${isAr ? 'كلمة المرور (10 أحرف على الأقل) *' : 'Password (10+ characters) *'}</label>
              <input id="sb-reg-pass" class="input" type="password" autocomplete="new-password" placeholder="••••••••••••" />
            </div>
            <div>
              <label class="small" style="font-weight:700;">${isAr ? 'تأكيد كلمة المرور *' : 'Confirm Password *'}</label>
              <input id="sb-reg-pass-confirm" class="input" type="password" autocomplete="new-password" placeholder="••••••••••••" />
            </div>
            ${errorMsg ? `<div class="panel-rose small" style="font-weight:700;">✕ ${esc(errorMsg)}</div>` : ''}
            ${noticeMsg ? `<div class="panel-emerald small" style="font-weight:700;">✓ ${esc(noticeMsg)}</div>` : ''}
            <button type="button" data-action="sbRegisterTrainee" class="btn btn-gold" style="padding:12px;font-size:14px;">📝 ${isAr ? 'إرسال طلب التسجيل' : 'Submit Registration Request'}</button>
          </div>
        ` : `
          <p class="muted small" style="margin:0;">${isAr
            ? 'سجّل دخولك للوصول إلى محاضراتك وأدوات الكوتشنج المعتمدة لك.'
            : 'Sign in to access your authorized coaching sessions and tools.'}</p>
          <div class="stack-sm" style="text-align:start;">
            <div>
              <label class="small" style="font-weight:700;">${isAr ? 'البريد الإلكتروني' : 'Email'}</label>
              <input id="sb-login-email" class="input" type="email" autocomplete="email" dir="ltr" placeholder="name@example.com" />
            </div>
            <div>
              <label class="small" style="font-weight:700;">${isAr ? 'كلمة المرور' : 'Password'}</label>
              <input id="sb-login-pass" class="input" type="password" autocomplete="current-password" placeholder="••••••••••••" />
            </div>
            ${errorMsg ? `<div class="panel-rose small" style="font-weight:700;">✕ ${esc(errorMsg)}</div>` : ''}
            ${noticeMsg ? `<div class="panel-emerald small" style="font-weight:700;">✓ ${esc(noticeMsg)}</div>` : ''}
            <button type="button" data-action="sbLogin" class="btn btn-gold" style="padding:12px;font-size:14px;">🔓 ${isAr ? 'دخول للمنصة' : 'Sign In to Platform'}</button>
          </div>
        `}

        <div class="row-between small muted">
          ${!isReg ? `<button type="button" data-action="sbSendReset" class="btn" style="padding:4px 10px;">🔑 ${isAr ? 'نسيت كلمة المرور / إرسال رابط' : 'Reset Password'}</button>` : '<span></span>'}
          <button type="button" data-action="toggleGateLang" class="btn" style="padding:4px 10px;">${isAr ? 'English' : 'العربية'}</button>
        </div>
        ${renderA11yControls(isAr, true)}
      </div>
    `);
    const focusEl = document.getElementById(isReg ? 'sb-reg-name' : 'sb-login-email');
    if (focusEl) focusEl.focus();
  }

  function renderPendingApprovalGate(email, needsEmailConfirm) {
    currentGateScreen = 'pending_approval';
    gateLastArgs = { email: email || '', needsEmailConfirm: Boolean(needsEmailConfirm) };
    const isAr = getActiveLangForGate() === 'ar';
    const esc = global.Security.escapeHTML;
    showGateHTML(`
      <div class="modal-panel stack-md" style="max-width:460px;text-align:center;">
        <div style="width:68px;height:58px;margin:0 auto;">${global.SvgDiagrams.getBrandLogoSVG()}</div>
        <h1 id="gate-title" class="h2">⏳ ${isAr ? 'طلبك بانتظار موافقة الإدارة' : 'Pending Admin Approval'}</h1>
        <p class="muted small" style="margin:0;line-height:1.7;">${isAr
          ? (needsEmailConfirm
            ? 'تم استلام طلب تسجيلك كمتدرب بنجاح. تحقّق من بريدك الإلكتروني (إن لزم)، وسيقوم مدير النظام بمراجعة الطلب والموافقة عليه.'
            : 'تم تسجيل حسابك كمتدرب بنجاح وهو حالياً قيد المراجعة. فور موافقة مدير النظام سيتم تفعيل حسابك.')
          : (needsEmailConfirm
            ? 'Your trainee registration was submitted. Please check your email if required; an administrator will review and approve your request.'
            : 'Your trainee account is registered and awaiting administrator approval. Once approved, your account will be activated.')}</p>
        ${email ? `<div class="gold-card small" dir="ltr" style="font-weight:700;">${esc(email)}</div>` : ''}
        <div class="row-wrap" style="gap:8px;justify-content:center;">
          ${!needsEmailConfirm ? `<button type="button" data-action="sbRefreshApproval" class="btn btn-gold">↻ ${isAr ? 'تحديث الحالة' : 'Refresh Status'}</button>` : ''}
          <button type="button" data-action="signOut" class="btn btn-dark">🚪 ${isAr ? 'تسجيل الخروج / العودة' : 'Sign Out'}</button>
        </div>
        <div><button type="button" data-action="toggleGateLang" class="btn" style="padding:4px 10px;">${isAr ? 'English' : 'العربية'}</button></div>
      </div>
    `);
  }

  function renderSetPasswordGate(flowType, errorMsg) {
    currentGateScreen = 'set_password';
    gateLastArgs = { flowType, errorMsg: errorMsg || '' };
    const isAr = getActiveLangForGate() === 'ar';
    const esc = global.Security.escapeHTML;
    const isInvite = flowType === 'invite';
    showGateHTML(`
      <div class="modal-panel stack-md" style="max-width:460px;text-align:center;">
        <div style="width:68px;height:58px;margin:0 auto;">${global.SvgDiagrams.getBrandLogoSVG()}</div>
        <h1 id="gate-title" class="h2">🔑 ${isInvite
          ? (isAr ? 'تفعيل حسابك وتعيين كلمة المرور' : 'Activate Account & Set Your Password')
          : (isAr ? 'إعادة تعيين كلمة المرور' : 'Set New Password')}</h1>
        <p class="muted small" style="margin:0;">${isAr
          ? 'اختر كلمة مرور قوية (10 أحرف على الأقل) لحماية حسابك وتأملاتك.'
          : 'Choose a strong password (10+ characters) to protect your account and coaching reflections.'}</p>
        <div class="stack-sm" style="text-align:start;">
          <div>
            <label class="small" style="font-weight:700;">${isAr ? 'كلمة المرور الجديدة (10 أحرف+)' : 'New Password (10+ chars)'}</label>
            <input id="sb-new-pass" class="input" type="password" autocomplete="new-password" placeholder="••••••••••••" />
          </div>
          <div>
            <label class="small" style="font-weight:700;">${isAr ? 'تأكيد كلمة المرور' : 'Confirm Password'}</label>
            <input id="sb-new-pass-confirm" class="input" type="password" autocomplete="new-password" placeholder="••••••••••••" />
          </div>
          ${errorMsg ? `<div class="panel-rose small" style="font-weight:700;">✕ ${esc(errorMsg)}</div>` : ''}
          <button type="button" data-action="sbSetPassword" class="btn btn-gold" style="padding:12px;font-size:14px;">✓ ${isAr ? 'حفظ والدخول' : 'Save & Continue'}</button>
        </div>
        <div class="row-between small muted">
          <button type="button" data-action="signOut" class="btn" style="padding:4px 10px;">🚪 ${isAr ? 'خروج' : 'Sign Out'}</button>
          <button type="button" data-action="toggleGateLang" class="btn" style="padding:4px 10px;">${isAr ? 'English' : 'العربية'}</button>
        </div>
      </div>
    `);
  }

  function renderMfaGate(factors, requireMfa, errorMsg) {
    currentGateScreen = 'mfa';
    gateLastArgs = { factors: factors || [], requireMfa: Boolean(requireMfa), errorMsg: errorMsg || '' };
    const isAr = getActiveLangForGate() === 'ar';
    const esc = global.Security.escapeHTML;
    const verified = (factors || []).find((f) => f.status === 'verified');
    showGateHTML(`
      <div class="modal-panel stack-md" style="max-width:480px;text-align:center;">
        <div style="width:68px;height:58px;margin:0 auto;">${global.SvgDiagrams.getBrandLogoSVG()}</div>
        <h1 id="gate-title" class="h2">🛡️ ${isAr ? 'التحقق الثنائي (2FA Required)' : 'Two-Factor Authentication (2FA)'}</h1>
        ${verified ? `
          <p class="muted small" style="margin:0;">${isAr
            ? 'أدخل الرمز المكون من 6 أرقام من تطبيق المصادقة الخاص بك للمتابعة.'
            : 'Enter the 6-digit verification code from your Authenticator app to continue.'}</p>
          <input id="sb-mfa-code" type="text" inputmode="numeric" maxlength="6" class="input" dir="ltr"
            style="max-width:210px;margin:0 auto;text-align:center;font-weight:800;letter-spacing:5px;font-size:18px;" placeholder="000000" />
          ${errorMsg ? `<div class="panel-rose small" style="font-weight:700;">✕ ${esc(errorMsg)}</div>` : ''}
          <button type="button" data-action="sbVerifyMfaGate" data-arg="${esc(verified.id)}" class="btn btn-gold" style="padding:12px;">✓ ${isAr ? 'تحقق ودخول' : 'Verify & Unlock'}</button>
        ` : `
          <p class="muted small" style="margin:0;">${isAr
            ? 'يتطلب حسابك تفعيل المصادقة الثنائية (TOTP) قبل الدخول.'
            : 'Your account policy requires enrolling Two-Factor Authentication (TOTP) before continuing.'}</p>
          ${gateMfaEnrollDraft ? `
            <div class="panel-gold stack-sm">
              <div style="display:flex;justify-content:center;">${global.AdminPanelUI.safeQrImgHTML(gateMfaEnrollDraft.totp && gateMfaEnrollDraft.totp.qr_code)}</div>
              <div class="small muted">${isAr ? 'المفتاح السري:' : 'Setup Key:'} <code dir="ltr" class="badge badge-dark">${esc(gateMfaEnrollDraft.totp && gateMfaEnrollDraft.totp.secret)}</code></div>
              <input id="sb-mfa-enroll-code" type="text" inputmode="numeric" maxlength="6" class="input" dir="ltr"
                style="max-width:210px;margin:0 auto;text-align:center;font-weight:800;letter-spacing:5px;font-size:18px;" placeholder="000000" />
              ${errorMsg ? `<div class="panel-rose small" style="font-weight:700;">✕ ${esc(errorMsg)}</div>` : ''}
              <button type="button" data-action="sbGateVerifyNewMfa" data-arg="${esc(gateMfaEnrollDraft.id)}" class="btn btn-gold">✓ ${isAr ? 'تفعيل ودخول' : 'Activate & Enter'}</button>
            </div>
          ` : `
            ${errorMsg ? `<div class="panel-rose small" style="font-weight:700;">✕ ${esc(errorMsg)}</div>` : ''}
            <button type="button" data-action="sbGateEnrollMfa" class="btn btn-gold" style="padding:12px;">➕ ${isAr ? 'بدء ربط تطبيق المصادقة (QR)' : 'Enroll TOTP Authenticator (QR)'}</button>
          `}
        `}
        <div class="row-between small muted">
          <button type="button" data-action="signOut" class="btn" style="padding:4px 10px;">🚪 ${isAr ? 'تسجيل الخروج' : 'Sign Out'}</button>
          <button type="button" data-action="toggleGateLang" class="btn" style="padding:4px 10px;">${isAr ? 'English' : 'العربية'}</button>
        </div>
      </div>
    `);
  }

  function renderSuspendedGate() {
    currentGateScreen = 'suspended';
    gateLastArgs = {};
    const isAr = getActiveLangForGate() === 'ar';
    showGateHTML(`
      <div class="modal-panel stack-md" style="max-width:440px;text-align:center;">
        <div style="width:68px;height:58px;margin:0 auto;">${global.SvgDiagrams.getBrandLogoSVG()}</div>
        <h1 id="gate-title" class="h2">⛔ ${isAr ? 'الحساب معلّق مؤقتاً' : 'Account Suspended'}</h1>
        <p class="muted small">${isAr ? 'تم تعليق وصول هذا الحساب من قِبل مدير المنصة.' : 'Access for this account has been suspended by an administrator.'}</p>
        <button type="button" data-action="signOut" class="btn btn-dark">🚪 ${isAr ? 'تسجيل الخروج' : 'Sign Out'}</button>
      </div>
    `);
  }

  async function bootstrapSupabaseUser() {
    accessCtx.mode = 'supabase';
    const pendingFlow = global.SupabaseClient.getPendingFlow();
    if (pendingFlow === 'invite' || pendingFlow === 'recovery') {
      renderSetPasswordGate(pendingFlow, '');
      return;
    }

    const profile = await global.SupabaseClient.fetchMyProfile();
    if (!profile) {
      await global.SupabaseClient.signOut();
      renderSupabaseLoginGate(getActiveLangForGate() === 'ar'
        ? 'لم يتم العثور على ملف المستخدم في النظام.'
        : 'User profile record not found.');
      return;
    }

    if (profile.status === 'suspended') {
      accessCtx.profile = profile;
      renderSuspendedGate();
      return;
    }

    if (profile.status === 'pending_approval') {
      accessCtx.profile = profile;
      renderPendingApprovalGate(profile.email, false);
      return;
    }

    const factors = await global.SupabaseClient.listMfaFactors().catch(() => []);
    const verifiedFactors = factors.filter((f) => f.status === 'verified');
    const aal = global.SupabaseClient.getSessionAal();
    accessCtx.profile = profile;
    accessCtx.role = profile.role || 'coach';
    accessCtx.hasVerifiedMfa = verifiedFactors.length > 0;
    accessCtx.aal = aal;

    if ((profile.require_mfa || verifiedFactors.length > 0) && aal !== 'aal2') {
      renderMfaGate(factors, profile.require_mfa, '');
      return;
    }

    const [curriculum, effectiveSessions, cloudProgress, rolePerms] = await Promise.all([
      global.SupabaseClient.fetchCurriculum(),
      global.SupabaseClient.fetchEffectiveSessions(),
      global.SupabaseClient.loadCloudProgress().catch(() => null),
      global.SupabaseClient.fetchMyRolePermissions(accessCtx.role).catch(() => null),
    ]);

    const unlocked = Array.isArray(effectiveSessions) && effectiveSessions.length > 0
      ? effectiveSessions
      : curriculum.fetchedSessionNums;
    accessCtx.unlockedSessions = unlocked;
    accessCtx.permissions = rolePerms || getDefaultPermissions(accessCtx.role);

    // Prevent shared-browser cross-account local state leakage
    const defaults = global.Storage.getDefaultState();
    if (state._sbUserId && state._sbUserId !== profile.id) {
      state = defaults;
    }
    if (cloudProgress && cloudProgress.payload) {
      state = global.Security.sanitizeState(cloudProgress.payload, defaults);
    }
    state._sbUserId = profile.id;

    // Role permissions & Drip-Unlock UX constraints
    enforceViewModeFromPermissions();
    if (!unlocked.includes(Number(state.activeSession))) {
      state.activeSession = unlocked[0] || 1;
      state.activeModule = 1;
    }

    global.Storage.saveState(state);
    DATA = curriculum.data;
    questionIndex = global.CompanionUI.buildQuestionIndex(DATA);
    gateMfaEnrollDraft = null;
    document.getElementById('gate-overlay').classList.add('hidden');
    document.body.classList.add('content-protected');
    applyWatermarkFromPermissions();
    if (requestedAdminEntry && accessCtx.role === 'admin') {
      requestedAdminEntry = false;
      activeView = 'admin';
      renderApp();
      global.AdminPanelUI.loadAdminOverview().then(() => { if (activeView === 'admin') renderApp(); });
      return;
    }
    requestedAdminEntry = false;
    renderApp();
  }

  function renderGate(errorMsg) {
    currentGateScreen = 'vault';
    gateLastArgs = { errorMsg: errorMsg || '' };
    const gate = document.getElementById('gate-overlay');
    const lang = state.lang;
    const isAr = lang === 'ar';
    const labels = isAr ? {
      title: 'بوابة الوصول الآمن — i Coach | Ihsan Coach',
      sub: 'المحتوى مشفّر لحماية الملكية الفكرية للبرنامج. أدخل رمز الدفعة لفتح المنصة محلياً في متصفحك.',
      ph: 'أدخل رمز المرور...',
      btn: 'فتح المنصة',
      hint: 'الرمز الافتراضي للتجربة الأولية: IhsanCoach2026',
      priv: 'يتم فك التشفير في ذاكرة متصفحك فقط ولا يُرسل لأي خادم.',
      langBtn: 'English'
    } : {
      title: 'Secure Access Gate — i Coach | Ihsan Coach',
      sub: 'Curriculum content is AES-256 encrypted. Enter your cohort passphrase to unlock the platform locally in your browser.',
      ph: 'Enter cohort passphrase...',
      btn: 'Unlock Platform',
      hint: 'Initial test passphrase: IhsanCoach2026',
      priv: 'Decryption runs locally in browser memory only—nothing is sent to any server.',
      langBtn: 'العربية'
    };

    gate.innerHTML = `
      <div class="modal-panel stack-md" style="max-width:480px;text-align:center;">
        <div style="width:68px;height:58px;margin:0 auto;">${global.SvgDiagrams.getBrandLogoSVG()}</div>
        <h1 id="gate-title" class="h2">${labels.title}</h1>
        <p class="muted small" style="margin:0;">${labels.sub}</p>
        <div class="stack-sm">
          <input id="gate-input" class="input" type="password" placeholder="${labels.ph}" autocomplete="current-password" />
          ${errorMsg ? `<div class="panel-rose small" style="font-weight:700;">${global.Security.escapeHTML(errorMsg)}</div>` : ''}
          <button id="gate-submit" type="button" data-action="unlockGate" class="btn btn-gold" style="padding:12px;font-size:14px;">🔓 ${labels.btn}</button>
        </div>
        <div class="gold-card small" style="font-weight:700;">${labels.hint}</div>
        <div class="row-between small muted">
          <span>🛡️ ${labels.priv}</span>
          <button type="button" data-action="toggleGateLang" class="btn" style="padding:4px 10px;">${labels.langBtn}</button>
        </div>
      </div>
    `;
    gate.classList.remove('hidden');
    const inp = document.getElementById('gate-input');
    if (inp) inp.focus();
  }

  async function tryUnlock(passphrase) {
    const waitSec = global.Security.checkGateCooldown();
    if (waitSec > 0) {
      const msg = state.lang === 'ar'
        ? `محاولات متعددة؛ انتظر ${waitSec} ثانية قبل المحاولة التالية.`
        : `Too many attempts; please wait ${waitSec}s before trying again.`;
      renderGate(msg);
      return false;
    }
    try {
      const decrypted = await global.Security.decryptVault(global.ICOACH_VAULT, passphrase);
      DATA = decrypted;
      questionIndex = global.CompanionUI.buildQuestionIndex(DATA);
      global.Security.resetGateCooldown();
      global.Storage.setSessionPassphrase(passphrase);
      document.getElementById('gate-overlay').classList.add('hidden');
      renderApp();
      return true;
    } catch (e) {
      global.Security.recordGateFail();
      const msg = state.lang === 'ar'
        ? 'رمز المرور غير صحيح. تأكد من الحروف وحاول مجدداً.'
        : 'Incorrect passphrase. Please check spelling and try again.';
      renderGate(msg);
      return false;
    }
  }

  // -------------------------------------------------------------------------
  // Header, Module Nav, Footer & Bottom Nav
  // -------------------------------------------------------------------------
  function renderHeader() {
    const ui = DATA.ui[state.lang];
    const ar = state.lang === 'ar';
    const esc = global.Security.escapeHTML;
    const sessObj = DATA.sessions.find((s) => s.id === state.activeSession) || DATA.sessions[0];
    const mods = DATA.sessionModules[String(state.activeSession)][state.lang];
    const totalMods = mods.length || 1;
    const pct = Math.round((state.activeModule / totalMods) * 100);
    const sessSub = `${ui.sessionLabel} ${sessObj.id}: ${ar ? sessObj.ar : sessObj.en}`;
    const isSb = accessCtx.mode === 'supabase' && accessCtx.profile;
    const unlockedCount = (accessCtx.unlockedSessions || []).length;
    const isAdminConsole = isSb && accessCtx.role === 'admin' && activeView === 'admin';
    const roleChip = isSb
      ? `<button type="button" data-action="openModal" data-arg="account" class="user-role-chip user-role-btn" title="${esc(accessCtx.profile.email)}">👤 ${esc(accessCtx.profile.full_name || accessCtx.profile.email)} • ${esc(global.AdminPanelUI.roleLabel(accessCtx.role, ar))} (${unlockedCount}/10)</button>`
      : '';

    document.getElementById('top-header').innerHTML = `
      <div class="header-inner">
        <div class="brand-group">
          <button type="button" data-action="selectSession" data-arg="${accessCtx.unlockedSessions[0] || 1}" class="brand-btn" aria-label="i Coach Home">
            ${global.SvgDiagrams.getBrandLogoSVG()}
          </button>
          <div>
            <div dir="ltr" class="brand-title">${ui.brandTitle}</div>
            <div class="brand-sub">${isAdminConsole ? (ar ? 'لوحة إدارة المنصة والمستخدمين (Admin Console)' : 'Admin & RBAC Console') : sessSub}</div>
          </div>
        </div>

        <div class="header-controls">
          ${roleChip}
          ${isSb && accessCtx.role === 'admin' ? `<button type="button" data-action="toggleAdminView" class="hdr-btn-gold">${isAdminConsole ? '📚 ' + (ar ? 'عرض الدورة' : 'Course View') : '🛡️ ' + (ar ? 'لوحة الإدارة' : 'Admin Console')}</button>` : ''}
          ${(hasPerm('can_view_tools') && accessCtx.role !== 'client') ? `<button type="button" data-action="toggleToolsView" class="hdr-btn ${activeView === 'tools' ? 'is-active' : ''}">🧰 ${ar ? 'الأدوات' : 'Tools'}</button>` : ''}
          ${isSb && (accessCtx.role === 'admin' || hasPerm('can_view_progress_chart')) ? `<button type="button" data-action="openModal" data-arg="trainer" class="hdr-btn">📊 ${ar ? 'تقدم الدفعات' : 'Cohorts'}</button>` : ''}

          ${!isAdminConsole && activeView !== 'tools' ? `
          <select class="hdr-select" data-change-action="selectSession" aria-label="Session Switcher">
            ${DATA.sessions.map((s) => {
              const unlocked = isSessionUnlocked(s.id);
              return `<option value="${s.id}" ${state.activeSession === s.id ? 'selected' : ''} ${unlocked ? '' : 'disabled'}>${unlocked ? '' : '🔒 '}${ui.sessionLabel} ${s.id}</option>`;
            }).join('')}
          </select>

          ${hasPerm('can_view_program_map') ? `<button type="button" data-action="openModal" data-arg="map" class="hdr-btn">🗺️ ${ui.programMapBtn}</button>` : ''}
          ${(hasPerm('can_view_coach_mode') && hasPerm('can_view_client_mode') && hasPerm('can_switch_view_mode')) ? `
            <button type="button" data-action="toggleClientMode" title="${ui.clientModeHint}" class="hdr-btn ${state.clientMode ? 'is-active' : ''}">
              ${state.clientMode ? '👁️ ' + ui.clientMode : '🎓 ' + ui.coachMode}
            </button>
          ` : ((hasPerm('can_view_client_mode') && !hasPerm('can_view_coach_mode'))
            ? `<span class="user-role-chip">👁️ ${ui.clientMode}</span>`
            : '')}
          ${hasPerm('can_view_companion') ? `<button type="button" data-action="openCompanion" class="hdr-btn">🧭 ${ui.companionBtn}</button>` : ''}
          ` : ''}
          ${hasPerm('can_view_security_backup') ? `<button type="button" data-action="openModal" data-arg="security" class="hdr-btn">🔐 ${ui.securityBtn}</button>` : ''}
          ${!isAdminConsole ? `<button type="button" data-action="toggleSound" class="hdr-btn">${state.soundEnabled ? '🔔' : '🔕'}</button>

          <div class="progress-pill">
            <span>${ui.moduleOf.replace('{x}', state.activeModule).replace('{y}', totalMods)}</span>
            <div class="progress-track"><div class="progress-fill" style="width:${pct}%;"></div></div>
          </div>` : ''}

          ${renderA11yControls(ar, false)}
          <button type="button" data-action="toggleLang" class="hdr-btn-gold">${ui.langToggle}</button>
          ${isSb ? `<button type="button" data-action="signOut" class="hdr-btn">🚪 ${ar ? 'خروج' : 'Sign Out'}</button>` : ''}
        </div>
      </div>
    `;
  }

  function renderModuleNav() {
    const navEl = document.getElementById('module-nav');
    if ((activeView === 'admin' && accessCtx.mode === 'supabase' && accessCtx.role === 'admin') || activeView === 'tools') {
      navEl.classList.add('hidden');
      navEl.innerHTML = '';
      return;
    }
    navEl.classList.remove('hidden');
    const ui = DATA.ui[state.lang];
    const mods = DATA.sessionModules[String(state.activeSession)][state.lang];
    navEl.innerHTML = `
      <div class="module-nav-inner">
        <div class="session-strip no-scrollbar">
          <span class="small text-gold-lt" style="font-weight:800;white-space:nowrap;">${ui.sessionLabel}:</span>
          ${DATA.sessions.map((s) => {
            const active = state.activeSession === s.id;
            const unlocked = isSessionUnlocked(s.id);
            const sessMods = DATA.sessionModules[String(s.id)][state.lang];
            const allDone = unlocked && sessMods.every((m) => state.completedModules[`${s.id}-${m.id}`]);
            return `
              <button type="button" data-action="selectSession" data-arg="${s.id}" ${unlocked ? '' : 'disabled'}
                title="${state.lang === 'ar' ? s.ar : s.en}"
                class="session-pill ${active ? 'active' : ''} ${allDone ? 'done' : ''} ${unlocked ? '' : 'locked'}">${unlocked ? '' : '🔒 '}${s.id}${allDone ? ' ✓' : ''}</button>
            `;
          }).join('')}
        </div>
        <div class="module-tabs no-scrollbar">
          ${mods.map((m) => `
            <button type="button" data-action="setModule" data-arg="${m.id}"
              class="module-tab ${state.activeModule === m.id ? 'active' : ''}">${m.label}</button>
          `).join('')}
        </div>
      </div>
    `;
  }

  function renderBottomNav() {
    const ui = DATA.ui[state.lang];
    const mods = DATA.sessionModules[String(state.activeSession)][state.lang];
    const totalMods = mods.length || 1;
    const prevDisabled = state.activeModule <= 1;
    const isLastMod = state.activeModule >= totalMods;
    const nextUnlocked = DATA.sessions
      .map((s) => Number(s.id))
      .filter((id) => id > state.activeSession && isSessionUnlocked(id))[0] || null;

    return `
      <div class="row-between no-print" style="margin-top:28px;padding-top:18px;border-top:1px solid var(--card-border);">
        <button type="button" data-action="setModule" data-arg="${state.activeModule - 1}" ${prevDisabled ? 'disabled' : ''} class="btn">
          ${state.lang === 'ar' ? '→ ' : '← '}${ui.prevMod}
        </button>
        <span class="small muted" style="font-weight:700;">${ui.moduleOf.replace('{x}', state.activeModule).replace('{y}', totalMods)}</span>
        ${!isLastMod ? `
          <button type="button" data-action="setModule" data-arg="${state.activeModule + 1}" class="btn btn-dark">
            ${ui.nextMod}${state.lang === 'ar' ? ' ←' : ' →'}
          </button>
        ` : (nextUnlocked ? `
          <button type="button" data-action="selectSession" data-arg="${nextUnlocked}" class="btn btn-gold">
            ${ui.nextSess} (${nextUnlocked})${state.lang === 'ar' ? ' ←' : ' →'}
          </button>
        ` : '<span></span>')}
      </div>
    `;
  }

  function renderFooter() {
    const ui = DATA.ui[state.lang];
    document.getElementById('app-footer').innerHTML = `
      <div class="footer-inner">
        <strong style="color:var(--slate-dark);">${ui.footerBrand}</strong>
        <span>${ui.footerNote} | ${ui.footerCopy}</span>
      </div>
    `;
  }

  function renderModalAndDrawer() {
    const modalRoot = document.getElementById('modal-root');
    if (activeModal === 'map' && hasPerm('can_view_program_map')) {
      modalRoot.innerHTML = global.CompanionUI.renderProgramMapModal(DATA, state, accessCtx);
      modalRoot.classList.remove('hidden');
    } else if (activeModal === 'security' && hasPerm('can_view_security_backup')) {
      modalRoot.innerHTML = global.CompanionUI.renderSecurityModal(DATA, state);
      modalRoot.classList.remove('hidden');
    } else if (activeModal === 'admin' && accessCtx.mode === 'supabase' && accessCtx.role === 'admin') {
      modalRoot.innerHTML = global.AdminPanelUI.renderAdminModal(DATA, state, accessCtx);
      modalRoot.classList.remove('hidden');
    } else if (activeModal === 'trainer' && accessCtx.mode === 'supabase' && (accessCtx.role === 'admin' || hasPerm('can_view_progress_chart'))) {
      modalRoot.innerHTML = global.AdminPanelUI.renderTrainerModal(DATA, state, accessCtx);
      modalRoot.classList.remove('hidden');
    } else if (activeModal === 'account' && accessCtx.mode === 'supabase' && accessCtx.profile) {
      modalRoot.innerHTML = global.AdminPanelUI.renderAccountModal(DATA, state, accessCtx);
      modalRoot.classList.remove('hidden');
    } else {
      modalRoot.classList.add('hidden');
      modalRoot.innerHTML = '';
    }

    const drawer = document.getElementById('companion-drawer');
    if (companionOpen && hasPerm('can_view_companion')) {
      drawer.innerHTML = global.CompanionUI.renderCompanionDrawer(DATA, state, questionIndex);
      drawer.classList.remove('hidden');
    } else {
      drawer.classList.add('hidden');
      drawer.innerHTML = '';
    }
  }

  function drawActiveCanvases() {
    if (activeView === 'tools') {
      if (Number(state.activeToolIdx || 0) === 1) {
        if (state.toolsWheelKind === '6') {
          requestAnimationFrame(() => global.SvgDiagrams.drawConcentricPetalWheel('tools-wheel-6', global.Session2_5View.getS4ValueSpokes(state.lang), state.s4Values, state.lang, null));
        } else {
          requestAnimationFrame(() => global.SvgDiagrams.drawConcentricPetalWheel('tools-wheel-7', global.Session2_5View.getS4StationSpokes(DATA, state.lang), state.s4Stations, state.lang, null));
        }
      }
      return;
    }
    if (state.activeSession === 1 && state.activeModule === 4) {
      requestAnimationFrame(() => global.SvgDiagrams.drawAfiyahWheel(DATA, state));
    } else if (state.activeSession === 3 && state.activeModule === 2 && state.s3GrowStage === 1) {
      requestAnimationFrame(() => global.SvgDiagrams.drawMiniLifeWheel(DATA.s3[state.lang].lifeWheelSpokes, state.s3MiniWheel, state.lang));
    } else if (state.activeSession === 4 && state.activeModule === 1) {
      const snap = (state.s4Snapshots7 || []).find((x) => x.id === state.s4Compare7Id);
      requestAnimationFrame(() => global.SvgDiagrams.drawConcentricPetalWheel('stations7-canvas', global.Session2_5View.getS4StationSpokes(DATA, state.lang), state.s4Stations, state.lang, snap));
    } else if (state.activeSession === 4 && state.activeModule === 2) {
      const snap = (state.s4Snapshots6 || []).find((x) => x.id === state.s4Compare6Id);
      requestAnimationFrame(() => global.SvgDiagrams.drawConcentricPetalWheel('values6-canvas', global.Session2_5View.getS4ValueSpokes(state.lang), state.s4Values, state.lang, snap));
    }
  }

  function renderMain() {
    const main = document.getElementById('main-content');
    if (activeView === 'admin' && accessCtx.mode === 'supabase' && accessCtx.role === 'admin') {
      main.innerHTML = global.AdminPanelUI.renderAdminWorkspace(DATA, state, accessCtx);
      return;
    }
    if (activeView === 'tools' && hasPerm('can_view_tools') && accessCtx.role !== 'client' && global.ToolsView) {
      main.innerHTML = global.ToolsView.render(DATA, state);
      drawActiveCanvases();
      return;
    }
    let html = '';
    const s = state.activeSession;
    if (s === 1) html = global.Session1View.render(DATA, state);
    else if (s === 2) html = global.Session2_5View.renderSession2(DATA, state);
    else if (s === 3) html = global.Session2_5View.renderSession3(DATA, state);
    else if (s === 4) html = global.Session2_5View.renderSession4(DATA, state);
    else if (s === 5) html = global.Session2_5View.renderSession5(DATA, state);
    else if (s === 6) html = global.Session6_10View.renderSession6(DATA, state);
    else if (s === 7) html = global.Session6_10View.renderSession7(DATA, state);
    else if (s === 8) html = global.Session6_10View.renderSession8(DATA, state);
    else if (s === 9) html = global.Session6_10View.renderSession9(DATA, state);
    else if (s === 10) html = global.Session6_10View.renderSession10(DATA, state);

    main.innerHTML = html + renderBottomNav();
    drawActiveCanvases();
  }

  function renderApp() {
    if (!DATA) return;
    applyDirectionAndMode();
    renderHeader();
    renderModuleNav();
    renderMain();
    renderFooter();
    renderModalAndDrawer();
  }

  // -------------------------------------------------------------------------
  // Leak-Free Targeted Timers (No Full-DOM Thrashing)
  // -------------------------------------------------------------------------
  function formatMMSS(sec) {
    return `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;
  }

  function toggleTriadTimer() {
    if (state.s3TriadRunning) {
      clearInterval(timers.triad);
      timers.triad = null;
      state.s3TriadRunning = false;
      renderMain();
      return;
    }
    state.s3TriadRunning = true;
    renderMain();
    timers.triad = setInterval(() => {
      if (state.s3TriadSec > 0) {
        state.s3TriadSec--;
        const el = document.getElementById('triad-clock');
        if (el) el.textContent = formatMMSS(state.s3TriadSec);
      } else {
        clearInterval(timers.triad);
        timers.triad = null;
        state.s3TriadRunning = false;
        global.CoachAudio.playChime(state.soundEnabled);
        renderMain();
      }
    }, 1000);
  }

  function toggleMedTimer() {
    if (state.s7MedRunning) {
      clearInterval(timers.med);
      timers.med = null;
      state.s7MedRunning = false;
      renderMain();
      return;
    }
    state.s7MedRunning = true;
    renderMain();
    timers.med = setInterval(() => {
      if (state.s7MedSec > 0) {
        state.s7MedSec--;
        const clk = document.getElementById('med-clock');
        const cir = document.getElementById('med-circle');
        const prm = document.getElementById('med-prompt');
        if (clk) clk.textContent = `${state.s7MedSec}s`;
        if (cir) cir.setAttribute('r', state.s7MedSec % 8 < 4 ? '48' : '34');
        if (prm && DATA) {
          const idx = Math.floor((60 - state.s7MedSec) / 20) % 3;
          prm.textContent = '✦ ' + DATA.s7[state.lang].medPrompts[idx];
        }
      } else {
        clearInterval(timers.med);
        timers.med = null;
        state.s7MedRunning = false;
        global.CoachAudio.playChime(state.soundEnabled);
        renderMain();
      }
    }, 1000);
  }

  function toggleBreathPacer() {
    if (state.s7BreathRunning) {
      clearInterval(timers.breath);
      timers.breath = null;
      state.s7BreathRunning = false;
      renderMain();
      return;
    }
    state.s7BreathRunning = true;
    state.s7BreathPhase = 0;
    state.s7BreathSec = 4;
    renderMain();
    timers.breath = setInterval(() => {
      state.s7BreathSec--;
      if (state.s7BreathSec <= 0) {
        state.s7BreathPhase = (state.s7BreathPhase + 1) % 3;
        state.s7BreathSec = state.s7BreathPhase === 1 ? 2 : 4;
      }
      const phaseNames = state.lang === 'ar' ? ['شهيق (4ث)', 'حبس (2ث)', 'زفير (4ث)'] : ['Inhale (4s)', 'Hold (2s)', 'Exhale (4s)'];
      const clk = document.getElementById('breath-clock');
      const phs = document.getElementById('breath-phase');
      const cir = document.getElementById('breath-circle');
      if (clk) clk.textContent = `${state.s7BreathSec}s`;
      if (phs) phs.textContent = phaseNames[state.s7BreathPhase];
      if (cir) cir.setAttribute('r', state.s7BreathPhase === 2 ? '34' : '48');
    }, 1000);
  }

  function startSilence5() {
    clearInterval(timers.silence);
    state.s7SilenceSec = 5;
    state.s7SilenceRunning = true;
    renderMain();
    timers.silence = setInterval(() => {
      if (state.s7SilenceSec > 0) {
        state.s7SilenceSec--;
        const clk = document.getElementById('silence-clock');
        const ring = document.getElementById('silence-ring');
        if (clk) clk.textContent = `${state.s7SilenceSec}s`;
        if (ring) ring.setAttribute('stroke-dashoffset', String(176 - (176 * (5 - state.s7SilenceSec)) / 5));
      } else {
        clearInterval(timers.silence);
        timers.silence = null;
        state.s7SilenceRunning = false;
        global.CoachAudio.playChime(state.soundEnabled);
        renderMain();
      }
    }, 1000);
  }

  function startAllowTimer(dur) {
    clearInterval(timers.allow);
    state.s8LetDuration = Number(dur) || 30;
    state.s8LetSec = state.s8LetDuration;
    state.s8LetRunning = true;
    renderMain();
    timers.allow = setInterval(() => {
      if (state.s8LetSec > 0) {
        state.s8LetSec--;
        const clk = document.getElementById('allow-clock');
        const ring = document.getElementById('allow-ring');
        if (clk) clk.textContent = `${state.s8LetSec}s`;
        if (ring) ring.setAttribute('stroke-dashoffset', String(276 - (276 * (state.s8LetDuration - state.s8LetSec)) / state.s8LetDuration));
      } else {
        clearInterval(timers.allow);
        timers.allow = null;
        state.s8LetRunning = false;
        global.CoachAudio.playChime(state.soundEnabled);
        renderMain();
      }
    }, 1000);
  }

  // -------------------------------------------------------------------------
  // Export PNG Helpers
  // -------------------------------------------------------------------------
  function downloadAfiyahPNG() {
    notifyProtectionBlock('print');
  }

  function downloadS4WheelPNG() {
    notifyProtectionBlock('print');
  }

  function _unusedDisabledAfiyahPNG() {
    const exp = document.createElement('canvas');
    exp.width = 720; exp.height = 760;
    const ctx = exp.getContext('2d');
    global.SvgDiagrams.drawAfiyahWheel(DATA, state, exp, true);
    const st = global.ViewHelpers.getWheelStats(DATA, state);
    ctx.fillStyle = '#1E2C32';
    ctx.fillRect(0, 0, 720, 78);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '800 20px Plus Jakarta Sans, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('i Coach | Ihsan Coach — Al-Afiyah (Wellbeing) Wheel', 360, 34);
    ctx.fillStyle = '#E5C985';
    ctx.font = '700 13px Cairo, Plus Jakarta Sans, sans-serif';
    ctx.fillText(`${DATA.m4[state.lang].avgLabel} ${st.avg} / 10  •  ${st.status.text}`, 360, 58);
    triggerPngDownload(exp, 'iCoach-Al-Afiyah-Wheel.png');
  }

  function _unusedDisabledS4WheelPNG(kind) {
    const is7 = String(kind) === '7';
    const spokes = is7 ? global.Session2_5View.getS4StationSpokes(DATA, state.lang) : global.Session2_5View.getS4ValueSpokes(state.lang);
    const scores = is7 ? state.s4Stations : state.s4Values;
    const snap = is7 ? (state.s4Snapshots7 || []).find((x) => x.id === state.s4Compare7Id) : (state.s4Snapshots6 || []).find((x) => x.id === state.s4Compare6Id);
    const title = is7 ? '7 Spiritual Stations Wheel' : '6 Core Values Wheel';
    const exp = document.createElement('canvas');
    exp.width = 720; exp.height = 760;
    const ctx = exp.getContext('2d');
    global.SvgDiagrams.drawConcentricPetalWheel(null, spokes, scores, state.lang, snap, exp, true);
    const avg = (spokes.reduce((a, s) => a + scores[s.key], 0) / spokes.length).toFixed(1);
    ctx.fillStyle = '#1E2C32';
    ctx.fillRect(0, 0, 720, 78);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '800 19px Plus Jakarta Sans, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`i Coach | Ihsan Coach — ${title}`, 360, 34);
    ctx.fillStyle = '#E5C985';
    ctx.font = '700 13px Cairo, Plus Jakarta Sans, sans-serif';
    ctx.fillText(`Average: ${avg} / 10`, 360, 58);
    triggerPngDownload(exp, is7 ? 'iCoach-7-Stations-Wheel.png' : 'iCoach-6-Values-Wheel.png');
  }

  function triggerPngDownload(canvas, filename) {
    const link = document.createElement('a');
    link.download = filename;
    link.href = canvas.toDataURL('image/png');
    link.click();
    showToast(DATA.ui[state.lang].downloaded);
  }

  // -------------------------------------------------------------------------
  // Delegated Event Router (Zero Inline Handlers!)
  // -------------------------------------------------------------------------
  const ACTIONS = {
    unlockGate: () => {
      const inp = document.getElementById('gate-input');
      tryUnlock(inp ? inp.value : '');
    },
    toggleGateLang: () => {
      state.lang = state.lang === 'ar' ? 'en' : 'ar';
      applyDirectionAndMode();
      if (currentGateScreen === 'login') renderSupabaseLoginGate(gateLastArgs.errorMsg, gateLastArgs.noticeMsg);
      else if (currentGateScreen === 'pending_approval') renderPendingApprovalGate(gateLastArgs.email, gateLastArgs.needsEmailConfirm);
      else if (currentGateScreen === 'set_password') renderSetPasswordGate(gateLastArgs.flowType, gateLastArgs.errorMsg);
      else if (currentGateScreen === 'mfa') renderMfaGate(gateLastArgs.factors, gateLastArgs.requireMfa, gateLastArgs.errorMsg);
      else if (currentGateScreen === 'suspended') renderSuspendedGate();
      else renderGate(gateLastArgs.errorMsg);
    },
    sbLogin: async () => {
      const email = (document.getElementById('sb-login-email') || {}).value || '';
      const pass = (document.getElementById('sb-login-pass') || {}).value || '';
      if (!email.trim() || !pass) {
        renderSupabaseLoginGate(state.lang === 'ar' ? 'أدخل البريد وكلمة المرور.' : 'Please enter both email and password.');
        return;
      }
      try {
        await global.SupabaseClient.signInWithPassword(email, pass);
        await bootstrapSupabaseUser();
      } catch (e) {
        renderSupabaseLoginGate(e.message || 'Sign in failed.');
      }
    },
    sbSendReset: async () => {
      const email = (document.getElementById('sb-login-email') || {}).value || '';
      if (!email.trim()) {
        renderSupabaseLoginGate(state.lang === 'ar' ? 'اكتب بريدك الإلكتروني أولاً لإرسال رابط الاستعادة.' : 'Enter your email address first to receive a recovery link.');
        return;
      }
      try {
        await global.SupabaseClient.sendPasswordReset(email);
        renderSupabaseLoginGate('', state.lang === 'ar'
          ? 'تم إرسال رابط تعيين كلمة المرور إلى بريدك الإلكتروني إذا كان مسجلاً.'
          : 'Password reset link sent if that email exists.');
      } catch (e) {
        renderSupabaseLoginGate(e.message || 'Unable to send reset email.');
      }
    },
    sbSetPassword: async () => {
      const p1 = (document.getElementById('sb-new-pass') || {}).value || '';
      const p2 = (document.getElementById('sb-new-pass-confirm') || {}).value || '';
      if (p1.length < 10) {
        renderSetPasswordGate(gateLastArgs.flowType, state.lang === 'ar' ? 'كلمة المرور يجب أن تكون 10 أحرف على الأقل.' : 'Password must be at least 10 characters.');
        return;
      }
      if (p1 !== p2) {
        renderSetPasswordGate(gateLastArgs.flowType, state.lang === 'ar' ? 'كلمتا المرور غير متطابقتين.' : 'Passwords do not match.');
        return;
      }
      try {
        await global.SupabaseClient.updatePassword(p1);
        await bootstrapSupabaseUser();
      } catch (e) {
        renderSetPasswordGate(gateLastArgs.flowType, e.message || 'Password update failed.');
      }
    },
    sbVerifyMfaGate: async (factorId) => {
      const code = (document.getElementById('sb-mfa-code') || {}).value || '';
      if (!/^\d{6}$/.test(code.trim())) {
        renderMfaGate(gateLastArgs.factors, gateLastArgs.requireMfa, state.lang === 'ar' ? 'أدخل 6 أرقام صحيحة.' : 'Enter a valid 6-digit code.');
        return;
      }
      try {
        await global.SupabaseClient.challengeAndVerifyTotp(factorId, code);
        await bootstrapSupabaseUser();
      } catch (e) {
        renderMfaGate(gateLastArgs.factors, gateLastArgs.requireMfa, e.message || 'Invalid verification code.');
      }
    },
    sbGateEnrollMfa: async () => {
      try {
        gateMfaEnrollDraft = await global.SupabaseClient.enrollTotp('Ihsan Coach');
        renderMfaGate(gateLastArgs.factors, gateLastArgs.requireMfa, '');
      } catch (e) {
        renderMfaGate(gateLastArgs.factors, gateLastArgs.requireMfa, e.message || 'Failed to enroll TOTP.');
      }
    },
    sbGateVerifyNewMfa: async (factorId) => {
      const code = (document.getElementById('sb-mfa-enroll-code') || {}).value || '';
      if (!/^\d{6}$/.test(code.trim())) {
        renderMfaGate(gateLastArgs.factors, gateLastArgs.requireMfa, state.lang === 'ar' ? 'أدخل 6 أرقام صحيحة.' : 'Enter a valid 6-digit code.');
        return;
      }
      try {
        await global.SupabaseClient.challengeAndVerifyTotp(factorId, code);
        gateMfaEnrollDraft = null;
        await bootstrapSupabaseUser();
      } catch (e) {
        renderMfaGate(gateLastArgs.factors, gateLastArgs.requireMfa, e.message || 'Verification failed.');
      }
    },
    signOut: async () => {
      clearAllTimers();
      clearTimeout(cloudSyncTimer);
      DATA = null;
      activeModal = null;
      activeView = 'course';
      companionOpen = false;
      gateMfaEnrollDraft = null;
      gateTab = 'login';
      document.body.classList.remove('content-protected');
      document.body.classList.remove('content-shield-active');
      if (global.Security && global.Security.renderWatermark) global.Security.renderWatermark('');
      const curtain = document.getElementById('privacy-curtain');
      if (curtain) curtain.classList.add('hidden');
      accessCtx = { mode: 'supabase', profile: null, unlockedSessions: [1], role: 'coach', permissions: null, hasVerifiedMfa: false, aal: 'aal1' };
      await global.SupabaseClient.signOut();
      renderModalAndDrawer();
      renderSupabaseLoginGate('', state.lang === 'ar' ? 'تم تسجيل الخروج بأمان.' : 'Signed out safely.');
    },
    lockPlatform: () => {
      if (accessCtx.mode === 'supabase') {
        ACTIONS.signOut();
        return;
      }
      clearAllTimers();
      DATA = null;
      activeModal = null;
      activeView = 'course';
      companionOpen = false;
      global.Storage.setSessionPassphrase('');
      renderModalAndDrawer();
      renderGate();
    },
    selectSession: (arg) => {
      const sid = Number(arg);
      if (!isSessionUnlocked(sid)) {
        showToast(state.lang === 'ar' ? '🔒 هذه المحاضرة غير مفتوحة لدفعتك حالياً' : '🔒 This session is currently locked for your cohort');
        return;
      }
      clearAllTimers();
      state.activeSession = sid;
      state.activeModule = 1;
      activeModal = null;
      activeView = 'course';
      persist();
      renderApp();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    setModule: (arg) => {
      clearAllTimers();
      state.activeModule = Number(arg);
      persist();
      renderApp();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    toggleModuleDone: (arg) => {
      state.completedModules[arg] = !state.completedModules[arg];
      persist();
      renderApp();
    },
    toggleLang: () => {
      state.lang = state.lang === 'ar' ? 'en' : 'ar';
      persist();
      renderApp();
    },
    toggleClientMode: () => {
      if (!(hasPerm('can_view_coach_mode') && hasPerm('can_view_client_mode') && hasPerm('can_switch_view_mode'))) {
        showToast(state.lang === 'ar' ? 'التبديل بين الوضعين غير متاح لهذا الدور' : 'Switching view modes is restricted for this role');
        return;
      }
      state.clientMode = !state.clientMode;
      persist();
      renderApp();
    },
    toggleSound: () => {
      state.soundEnabled = !state.soundEnabled;
      persist();
      renderHeader();
      if (state.soundEnabled) global.CoachAudio.playChime(true);
      showToast(DATA.ui[state.lang][state.soundEnabled ? 'soundOn' : 'soundOff']);
    },
    toggleTheme: () => {
      state.theme = state.theme === 'dark' ? 'light' : 'dark';
      applyDirectionAndMode();
      persist();
      if (DATA) renderHeader();
      else if (currentGateScreen === 'login') renderSupabaseLoginGate(gateLastArgs.errorMsg, gateLastArgs.noticeMsg);
    },
    adjustFontSize: (arg) => {
      const next = Math.min(130, Math.max(80, Number(state.fontSize || 100) + Number(arg || 0)));
      state.fontSize = next;
      applyDirectionAndMode();
      persist();
      if (DATA) renderHeader();
      else if (currentGateScreen === 'login') renderSupabaseLoginGate(gateLastArgs.errorMsg, gateLastArgs.noticeMsg);
    },
    resetFontSize: () => {
      state.fontSize = 100;
      applyDirectionAndMode();
      persist();
      if (DATA) renderHeader();
      else if (currentGateScreen === 'login') renderSupabaseLoginGate(gateLastArgs.errorMsg, gateLastArgs.noticeMsg);
    },
    toggleAdminView: () => {
      if (accessCtx.mode !== 'supabase' || accessCtx.role !== 'admin') return;
      clearAllTimers();
      activeModal = null;
      companionOpen = false;
      if (activeView === 'admin') {
        activeView = 'course';
        renderApp();
      } else {
        activeView = 'admin';
        renderApp();
        global.AdminPanelUI.loadAdminOverview().then(() => { if (activeView === 'admin') renderApp(); });
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    openModal: (arg) => {
      if (arg === 'admin') {
        if (accessCtx.mode === 'supabase' && accessCtx.role === 'admin') {
          activeModal = null;
          activeView = 'admin';
          renderApp();
          global.AdminPanelUI.loadAdminOverview().then(() => { if (activeView === 'admin') renderApp(); });
        }
        return;
      }
      if (arg === 'map' && !hasPerm('can_view_program_map')) {
        showToast(state.lang === 'ar' ? 'هذا التبويب مخفي لهذا الدور' : 'This tab is hidden for your role');
        return;
      }
      if (arg === 'security' && !hasPerm('can_view_security_backup')) {
        showToast(state.lang === 'ar' ? 'هذا التبويب مخفي لهذا الدور' : 'This tab is hidden for your role');
        return;
      }
      if (arg === 'trainer' && !(accessCtx.role === 'admin' || hasPerm('can_view_progress_chart'))) {
        showToast(state.lang === 'ar' ? 'مخطط التقدم غير متاح لهذا الدور' : 'Progress chart is hidden for your role');
        return;
      }
      activeModal = arg;
      renderModalAndDrawer();
      if (arg === 'trainer') {
        global.AdminPanelUI.loadTrainerOverview(accessCtx.role).then(() => { if (activeModal === 'trainer') renderModalAndDrawer(); });
      }
    },
    switchGateTab: (arg) => {
      gateTab = arg === 'register' ? 'register' : 'login';
      renderSupabaseLoginGate('', '');
    },
    sbRegisterTrainee: async () => {
      const name = (document.getElementById('sb-reg-name') || {}).value || '';
      const email = (document.getElementById('sb-reg-email') || {}).value || '';
      const pass = (document.getElementById('sb-reg-pass') || {}).value || '';
      const conf = (document.getElementById('sb-reg-pass-confirm') || {}).value || '';
      const isAr = getActiveLangForGate() === 'ar';
      if (!name.trim()) return renderSupabaseLoginGate(isAr ? 'الاسم الكامل مطلوب.' : 'Full name is required.');
      if (!email.trim()) return renderSupabaseLoginGate(isAr ? 'البريد الإلكتروني مطلوب.' : 'Email is required.');
      if (pass.length < 10) return renderSupabaseLoginGate(isAr ? 'كلمة المرور يجب أن تكون 10 أحرف على الأقل.' : 'Password must be at least 10 characters.');
      if (pass !== conf) return renderSupabaseLoginGate(isAr ? 'كلمتا المرور غير متطابقتين.' : 'Passwords do not match.');
      try {
        const res = await global.SupabaseClient.signUpTrainee(email.trim(), pass, name.trim());
        if (res.session) {
          await bootstrapSupabaseUser();
        } else {
          renderPendingApprovalGate(email.trim(), true);
        }
      } catch (e) {
        renderSupabaseLoginGate(e.message || (isAr ? 'تعذّر إرسال طلب التسجيل.' : 'Registration failed.'));
      }
    },
    sbRefreshApproval: async () => {
      try {
        await bootstrapSupabaseUser();
      } catch (e) {
        renderPendingApprovalGate((accessCtx.profile && accessCtx.profile.email) || '', false);
      }
    },
    toggleToolsView: () => {
      if (!hasPerm('can_view_tools') || accessCtx.role === 'client') {
        showToast(state.lang === 'ar' ? 'تبويب الأدوات متاح للمدير والمدرّب والمتدرب فقط' : 'Tools Studio is unavailable for Client accounts');
        return;
      }
      clearAllTimers();
      activeModal = null;
      companionOpen = false;
      activeView = activeView === 'tools' ? 'course' : 'tools';
      renderApp();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    setToolIdx: (arg, arg2) => {
      state.activeToolIdx = Math.max(0, Math.min(7, Number(arg || 0)));
      if (arg2 === '6' || arg2 === '7') state.toolsWheelKind = arg2;
      persist();
      renderMain();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    setToolsWheelKind: (arg) => { state.toolsWheelKind = arg === '6' ? '6' : '7'; persist(); renderMain(); },
    setToolsPermaIdx: (arg) => { state.toolsPermaIdx = Math.max(0, Math.min(4, Number(arg || 0))); persist(); renderMain(); },
    setToolsGratStep: (arg) => { state.toolsGratStep = Math.max(0, Math.min(5, Number(arg || 0))); persist(); renderMain(); },
    setToolsLadderLvl: (arg) => { state.toolsLadderLvl = Math.max(1, Math.min(16, Number(arg || 9))); persist(); renderMain(); },
    toggleToolsLadderStations: () => { state.toolsLadderShowStations = state.toolsLadderShowStations === false; persist(); renderMain(); },
    setToolsPatternTab: (arg) => { state.toolsPatternTab = Math.max(0, Math.min(3, Number(arg || 0))); persist(); renderMain(); },
    setToolsEmotionQTab: (arg) => { state.toolsEmotionQTab = Number(arg) === 1 ? 1 : 0; persist(); renderMain(); },
    toggleToolsGuiltTest: (arg) => {
      if (!state.toolsGuiltTest) state.toolsGuiltTest = { q1: false, q2: false, q3: false };
      state.toolsGuiltTest[arg] = !state.toolsGuiltTest[arg];
      persist();
      renderMain();
    },
    setToolsGuiltStep: (arg) => { state.toolsGuiltStep = Math.max(0, Math.min(4, Number(arg || 0))); persist(); renderMain(); },
    setToolsPresenceQTab: (arg) => { state.toolsPresenceQTab = Number(arg) === 1 ? 1 : 0; persist(); renderMain(); },
    adminApproveUser: async (userId) => {
      const as = global.AdminPanelUI.state;
      as.error = ''; as.notice = ''; as.loading = true;
      refreshAdminUI();
      try {
        await global.SupabaseClient.callAdminApi('approve_user', {
          user_id: userId,
          unlocked_sessions_override: [1, 2, 3, 4, 5, 6, 7, 8],
        });
        as.notice = state.lang === 'ar'
          ? '✓ تمت الموافقة على المتدرب وفتح المحاضرات 1 إلى 8.'
          : '✓ Trainee approved with Sessions 1–8 unlocked.';
        await global.AdminPanelUI.loadAdminOverview();
      } catch (e) {
        as.error = e.message || 'Approval failed.';
      } finally {
        as.loading = false;
        refreshAdminUI();
      }
    },
    adminCopyBookmarkUrl: () => {
      const url = `${window.location.origin}${window.location.pathname}?admin=1`;
      copyText(url, true);
      showToast(state.lang === 'ar' ? '✓ تم نسخ رابط لوحة الإدارة المباشر' : '✓ Copied direct Admin Console URL');
    },
    adminToggleInviteDrawer: () => {
      const as = global.AdminPanelUI.state;
      as.tab = 'users';
      as.inviteOpen = !as.inviteOpen;
      as.error = '';
      refreshAdminUI();
      if (as.inviteOpen) {
        const inp = document.getElementById('admin-inv-email');
        if (inp) inp.focus();
      }
    },
    adminToggleHelp: () => {
      global.AdminPanelUI.state.helpOpen = !global.AdminPanelUI.state.helpOpen;
      refreshAdminUI();
    },
    adminKpiClick: (arg) => {
      const as = global.AdminPanelUI.state;
      as.error = ''; as.notice = '';
      if (arg === 'all_users') {
        as.tab = 'users'; as.roleFilter = 'all'; as.statusFilter = 'all'; as.cohortFilter = 'all';
      } else if (arg === 'pending_approvals') {
        as.tab = 'users'; as.roleFilter = 'all'; as.statusFilter = 'pending_approval'; as.cohortFilter = 'all';
      } else if (arg === 'pending_invites') {
        as.tab = 'users'; as.roleFilter = 'all'; as.statusFilter = 'invited'; as.cohortFilter = 'all';
      } else if (arg === 'cohorts') {
        as.tab = 'cohorts';
      } else if (arg === 'mfa') {
        as.tab = 'mfa';
      }
      refreshAdminUI();
    },
    adminQuickUnlockAll: async (userId) => {
      const as = global.AdminPanelUI.state;
      const fullCohort = as.cohorts.find((c) => Array.isArray(c.unlocked_sessions) && c.unlocked_sessions.length === 10);
      as.error = ''; as.notice = ''; as.loading = true;
      refreshAdminUI();
      try {
        const patch = fullCohort
          ? { user_id: userId, cohort_id: fullCohort.id, unlocked_sessions_override: null }
          : { user_id: userId, unlocked_sessions_override: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] };
        await global.SupabaseClient.callAdminApi('update_user', patch);
        as.notice = state.lang === 'ar' ? 'تم فتح المحاضرات الـ 10 للمستخدم.' : 'All 10 sessions unlocked for user.';
        await global.AdminPanelUI.loadAdminOverview();
      } catch (e) {
        as.error = e.message || 'Failed to unlock all sessions.';
      } finally {
        as.loading = false;
        refreshAdminUI();
      }
    },
    adminQuickResetOverride: async (userId) => {
      const as = global.AdminPanelUI.state;
      as.error = ''; as.notice = ''; as.loading = true;
      refreshAdminUI();
      try {
        await global.SupabaseClient.callAdminApi('update_user', {
          user_id: userId,
          unlocked_sessions_override: null,
        });
        as.notice = state.lang === 'ar' ? 'تمت إعادة المستخدم لإعدادات الدفعة.' : 'User reset to cohort default schedule.';
        await global.AdminPanelUI.loadAdminOverview();
      } catch (e) {
        as.error = e.message || 'Reset failed.';
      } finally {
        as.loading = false;
        refreshAdminUI();
      }
    },
    adminQuickToggleStatus: async (userId) => {
      const as = global.AdminPanelUI.state;
      const u = as.users.find((x) => x.id === userId);
      if (!u) return;
      const nextStatus = u.status === 'suspended' ? 'active' : 'suspended';
      as.error = ''; as.notice = ''; as.loading = true;
      refreshAdminUI();
      try {
        await global.SupabaseClient.callAdminApi('update_user', {
          user_id: userId,
          status: nextStatus,
        });
        as.notice = nextStatus === 'suspended'
          ? (state.lang === 'ar' ? 'تم تعليق الحساب وإبطال جلساته.' : 'Account suspended and sessions revoked.')
          : (state.lang === 'ar' ? 'تم تفعيل الحساب.' : 'Account activated.');
        await global.AdminPanelUI.loadAdminOverview();
      } catch (e) {
        as.error = e.message || 'Status update failed.';
      } finally {
        as.loading = false;
        refreshAdminUI();
      }
    },
    adminCohortUnlockNext: async (cohortId) => {
      const as = global.AdminPanelUI.state;
      const c = as.cohorts.find((x) => x.id === cohortId);
      if (!c) return;
      const unlocked = new Set((c.unlocked_sessions || []).map(Number));
      for (let i = 1; i <= 10; i++) {
        if (!unlocked.has(i)) { unlocked.add(i); break; }
      }
      const nextArr = Array.from(unlocked).sort((a, b) => a - b);
      as.error = ''; as.notice = ''; as.loading = true;
      refreshAdminUI();
      try {
        await global.SupabaseClient.callAdminApi('upsert_cohort', {
          id: c.id,
          name: c.name,
          notes: c.notes || '',
          trainer_name: c.trainer_name || '',
          status: c.status || 'active',
          start_date: c.start_date || null,
          end_date: c.end_date || null,
          unlocked_sessions: nextArr,
        });
        as.notice = state.lang === 'ar' ? `تم تحديث الدفعة: ${nextArr.length}/10 مفتوحة.` : `Cohort updated: ${nextArr.length}/10 sessions unlocked.`;
        await global.AdminPanelUI.loadAdminOverview();
      } catch (e) {
        as.error = e.message || 'Failed to unlock next session.';
      } finally {
        as.loading = false;
        refreshAdminUI();
      }
    },
    adminCohortUnlockAll: async (cohortId) => {
      const as = global.AdminPanelUI.state;
      const c = as.cohorts.find((x) => x.id === cohortId);
      if (!c) return;
      as.error = ''; as.notice = ''; as.loading = true;
      refreshAdminUI();
      try {
        await global.SupabaseClient.callAdminApi('upsert_cohort', {
          id: c.id,
          name: c.name,
          notes: c.notes || '',
          trainer_name: c.trainer_name || '',
          status: c.status || 'active',
          start_date: c.start_date || null,
          end_date: c.end_date || null,
          unlocked_sessions: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
        });
        as.notice = state.lang === 'ar' ? 'تم فتح المحاضرات الـ 10 للدفعة.' : 'All 10 sessions unlocked for cohort.';
        await global.AdminPanelUI.loadAdminOverview();
      } catch (e) {
        as.error = e.message || 'Failed to unlock all sessions.';
      } finally {
        as.loading = false;
        refreshAdminUI();
      }
    },
    adminExportLogsCsv: () => {
      const csv = global.AdminPanelUI.buildAuditLogsCsv(state.lang === 'ar');
      const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `icoach-audit-logs-${new Date().toISOString().slice(0, 10)}.csv`;
      a.click();
      URL.revokeObjectURL(url);
      showToast(state.lang === 'ar' ? '✓ تم تصدير سجل التدقيق (CSV)' : '✓ Audit logs exported (CSV)');
    },
    adminRefresh: () => {
      global.AdminPanelUI.state.notice = '';
      global.AdminPanelUI.loadAdminOverview().then(() => refreshAdminUI());
    },
    trainerRefresh: () => {
      global.AdminPanelUI.loadTrainerOverview(accessCtx.role).then(() => renderModalAndDrawer());
    },
    adminToggleRolePerm: async (role, permKey) => {
      const as = global.AdminPanelUI.state;
      const curRow = global.AdminPanelUI.getRolePermissionRow(role);
      const nextVal = !Boolean(curRow[permKey]);
      const nextCoach = permKey === 'can_view_coach_mode' ? nextVal : Boolean(curRow.can_view_coach_mode);
      const nextClient = permKey === 'can_view_client_mode' ? nextVal : Boolean(curRow.can_view_client_mode);
      if (!nextCoach && !nextClient) {
        as.error = state.lang === 'ar'
          ? 'لا يمكن إخفاء وضع الكوتش ووضع العميل معاً؛ يجب إبقاء وضع واحد على الأقل.'
          : 'At least one view mode (Coach View or Client View) must remain visible.';
        refreshAdminUI();
        return;
      }
      as.error = ''; as.notice = ''; as.loading = true;
      refreshAdminUI();
      try {
        const res = await global.SupabaseClient.callAdminApi('update_role_permissions', {
          role,
          [permKey]: nextVal,
        });
        if (role === accessCtx.role && res && res.rolePermission) {
          accessCtx.permissions = res.rolePermission;
          enforceViewModeFromPermissions();
          applyWatermarkFromPermissions();
        }
        as.notice = state.lang === 'ar' ? 'تم تحديث صلاحية العرض بنجاح.' : 'Tab visibility updated.';
        await global.AdminPanelUI.loadAdminOverview();
      } catch (e) {
        as.error = e.message || 'Permission update failed.';
      } finally {
        as.loading = false;
        refreshAdminUI();
      }
    },
    adminBulkToggleTab: async (permKey, enableFlag) => {
      const as = global.AdminPanelUI.state;
      const enabled = String(enableFlag) === '1';
      as.error = ''; as.notice = ''; as.loading = true;
      refreshAdminUI();
      try {
        const res = await global.SupabaseClient.callAdminApi('bulk_toggle_tab', {
          permission_key: permKey,
          enabled,
          include_admin: false,
        });
        const skipped = (res && Array.isArray(res.skippedRoles)) ? res.skippedRoles : [];
        if (skipped.length > 0) {
          const names = skipped.map((r) => global.AdminPanelUI.roleLabel(r, state.lang === 'ar')).join(', ');
          as.notice = state.lang === 'ar'
            ? `تم التحديث (تم تخطي: ${names} للحفاظ على وضع عرض واحد على الأقل).`
            : `Updated (skipped ${names} to keep at least one view mode enabled).`;
        } else {
          as.notice = state.lang === 'ar' ? 'تم تحديث ظهور التبويب لغير المديرين.' : 'Tab visibility updated for all non-admin roles.';
        }
        await global.AdminPanelUI.loadAdminOverview();
      } catch (e) {
        as.error = e.message || 'Bulk toggle failed.';
      } finally {
        as.loading = false;
        refreshAdminUI();
      }
    },
    adminToggleRoleDefaultSession: (role, sessNum) => {
      const as = global.AdminPanelUI.state;
      if (!as.rolePermDrafts[role]) {
        const row = global.AdminPanelUI.getRolePermissionRow(role);
        as.rolePermDrafts[role] = {
          use_cohort_sessions: Boolean(row.use_cohort_sessions),
          default_sessions: Array.isArray(row.default_sessions) ? [...row.default_sessions].map(Number) : [1],
        };
      }
      as.rolePermDrafts[role].default_sessions = global.AdminPanelUI.toggleInArray(
        as.rolePermDrafts[role].default_sessions,
        sessNum
      );
      refreshAdminUI();
    },
    adminSaveRoleDefaults: async (role) => {
      const as = global.AdminPanelUI.state;
      const dr = as.rolePermDrafts[role];
      if (!dr) return;
      as.error = ''; as.notice = ''; as.loading = true;
      refreshAdminUI();
      try {
        await global.SupabaseClient.callAdminApi('update_role_permissions', {
          role,
          use_cohort_sessions: Boolean(dr.use_cohort_sessions),
          default_sessions: dr.default_sessions,
        });
        as.notice = state.lang === 'ar'
          ? `تم حفظ افتراضيات دور «${global.AdminPanelUI.roleLabel(role, true)}».`
          : `Saved defaults for ${global.AdminPanelUI.roleLabel(role, false)}.`;
        await global.AdminPanelUI.loadAdminOverview();
      } catch (e) {
        as.error = e.message || 'Failed to save role defaults.';
      } finally {
        as.loading = false;
        refreshAdminUI();
      }
    },
    adminSwitchTab: (arg) => {
      global.AdminPanelUI.state.tab = arg;
      global.AdminPanelUI.state.error = '';
      global.AdminPanelUI.state.notice = '';
      refreshAdminUI();
    },
    adminSetRoleFilter: (arg) => {
      global.AdminPanelUI.state.roleFilter = arg;
      refreshAdminUI();
    },
    toggleInviteOverrideSession: (arg) => {
      const d = global.AdminPanelUI.state.inviteDraft;
      d.unlocked_sessions_override = global.AdminPanelUI.toggleInArray(d.unlocked_sessions_override, arg);
      refreshAdminUI();
    },
    toggleEditOverrideSession: (arg) => {
      const d = global.AdminPanelUI.state.editDraft;
      if (!d) return;
      d.unlocked_sessions_override = global.AdminPanelUI.toggleInArray(d.unlocked_sessions_override, arg);
      refreshAdminUI();
    },
    toggleCohortSession: (arg) => {
      const cd = global.AdminPanelUI.state.cohortDraft;
      cd.unlocked_sessions = global.AdminPanelUI.toggleInArray(cd.unlocked_sessions, arg);
      refreshAdminUI();
    },
    adminCohortPreset: (arg) => {
      const map = {
        '1': [1],
        '1-3': [1, 2, 3],
        '1-6': [1, 2, 3, 4, 5, 6],
        '1-10': [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
        'client': [4, 6, 8],
        'clear': [],
      };
      global.AdminPanelUI.state.cohortDraft.unlocked_sessions = map[arg] ? [...map[arg]] : [1];
      refreshAdminUI();
    },
    adminToggleCohortDrawer: () => {
      const as = global.AdminPanelUI.state;
      as.cohortError = '';
      if (as.cohortFormOpen || as.editingCohortId) {
        as.cohortFormOpen = false;
        as.editingCohortId = null;
        as.cohortDraft = global.AdminPanelUI.makeEmptyCohortDraft();
        as.cohortMemberSearch = '';
      } else {
        as.cohortFormOpen = true;
        as.editingCohortId = null;
        as.cohortDraft = global.AdminPanelUI.makeEmptyCohortDraft();
      }
      refreshAdminUI();
    },
    adminSetCohortStatusFilter: (arg) => {
      global.AdminPanelUI.state.cohortFilterStatus = arg || 'active';
      refreshAdminUI();
    },
    adminToggleCohortMember: (userId) => {
      const cd = global.AdminPanelUI.state.cohortDraft;
      cd.member_ids = global.AdminPanelUI.toggleStringInArray(cd.member_ids || [], userId);
      refreshAdminUI();
    },
    adminCohortSelectUnassigned: () => {
      const as = global.AdminPanelUI.state;
      const unassigned = as.users.filter((u) => u.role !== 'admin' && !u.cohort_id).map((u) => u.id);
      const merged = new Set([...(as.cohortDraft.member_ids || []), ...unassigned]);
      as.cohortDraft.member_ids = Array.from(merged);
      refreshAdminUI();
    },
    adminCohortClearMembers: () => {
      global.AdminPanelUI.state.cohortDraft.member_ids = [];
      refreshAdminUI();
    },
    adminDuplicateCohort: (cohortId) => {
      const as = global.AdminPanelUI.state;
      const c = as.cohorts.find((x) => x.id === cohortId);
      if (!c) return;
      as.editingCohortId = null;
      as.cohortFormOpen = true;
      as.cohortError = '';
      as.cohortDraft = {
        name: `${c.name} (${state.lang === 'ar' ? 'نسخة' : 'Copy'})`,
        notes: c.notes || '',
        trainer_name: c.trainer_name || '',
        status: 'active',
        start_date: c.start_date || '',
        end_date: c.end_date || '',
        unlocked_sessions: Array.isArray(c.unlocked_sessions) ? [...c.unlocked_sessions] : [1],
        member_ids: [],
      };
      refreshAdminUI();
    },
    adminToggleCohortArchive: async (cohortId) => {
      const as = global.AdminPanelUI.state;
      const c = as.cohorts.find((x) => x.id === cohortId);
      if (!c) return;
      const nextStatus = c.status === 'archived' ? 'active' : 'archived';
      as.error = ''; as.notice = ''; as.loading = true;
      refreshAdminUI();
      try {
        await global.SupabaseClient.callAdminApi('upsert_cohort', {
          id: c.id,
          name: c.name,
          notes: c.notes || '',
          trainer_name: c.trainer_name || '',
          status: nextStatus,
          start_date: c.start_date || null,
          end_date: c.end_date || null,
          unlocked_sessions: Array.isArray(c.unlocked_sessions) ? c.unlocked_sessions : [1],
        });
        as.notice = nextStatus === 'archived'
          ? (state.lang === 'ar' ? 'تمت أرشفة الدفعة.' : 'Cohort archived.')
          : (state.lang === 'ar' ? 'تمت استعادة الدفعة.' : 'Cohort restored.');
        await global.AdminPanelUI.loadAdminOverview();
      } catch (e) {
        as.error = e.message || 'Archive toggle failed.';
      } finally {
        as.loading = false;
        refreshAdminUI();
      }
    },
    adminSubmitInvite: async () => {
      const as = global.AdminPanelUI.state;
      const d = as.inviteDraft;
      as.error = '';
      as.notice = '';
      as.loading = true;
      refreshAdminUI();
      try {
        await global.SupabaseClient.callAdminApi('invite_user', {
          email: d.email,
          full_name: d.full_name,
          role: d.role,
          cohort_id: d.cohort_id || null,
          require_mfa: Boolean(d.require_mfa),
          unlocked_sessions_override: d.useOverride ? d.unlocked_sessions_override : null,
          redirect_to: `${window.location.origin}${window.location.pathname}`,
        });
        as.inviteDraft = { email: '', full_name: '', role: 'coach', cohort_id: d.cohort_id || '', require_mfa: false, useOverride: false, unlocked_sessions_override: [1] };
        as.inviteOpen = false;
        as.notice = state.lang === 'ar' ? 'تم إرسال دعوة البريد الإلكتروني بنجاح.' : 'Email invite sent successfully.';
        await global.AdminPanelUI.loadAdminOverview();
      } catch (e) {
        as.error = e.message || 'Invite failed.';
      } finally {
        as.loading = false;
        refreshAdminUI();
      }
    },
    adminResendInvite: async (userId) => {
      const as = global.AdminPanelUI.state;
      as.error = ''; as.notice = ''; as.loading = true;
      refreshAdminUI();
      try {
        await global.SupabaseClient.callAdminApi('resend_invite', {
          user_id: userId,
          redirect_to: `${window.location.origin}${window.location.pathname}`,
        });
        as.notice = state.lang === 'ar' ? 'تمت إعادة إرسال الدعوة.' : 'Invite re-sent.';
        await global.AdminPanelUI.loadAdminOverview();
      } catch (e) {
        as.error = e.message || 'Resend failed.';
      } finally {
        as.loading = false;
        refreshAdminUI();
      }
    },
    adminStartEditUser: (userId) => {
      const as = global.AdminPanelUI.state;
      const u = as.users.find((x) => x.id === userId);
      if (!u) return;
      as.editingUserId = userId;
      as.editDraft = {
        full_name: u.full_name || '',
        role: u.role || 'coach',
        status: u.status || 'active',
        cohort_id: u.cohort_id || '',
        require_mfa: Boolean(u.require_mfa),
        useOverride: Array.isArray(u.unlocked_sessions_override),
        unlocked_sessions_override: Array.isArray(u.unlocked_sessions_override) ? [...u.unlocked_sessions_override] : [1],
      };
      refreshAdminUI();
    },
    adminCancelEditUser: () => {
      global.AdminPanelUI.state.editingUserId = null;
      global.AdminPanelUI.state.editDraft = null;
      refreshAdminUI();
    },
    adminSaveEditUser: async () => {
      const as = global.AdminPanelUI.state;
      if (!as.editingUserId || !as.editDraft) return;
      const d = as.editDraft;
      as.error = ''; as.notice = ''; as.loading = true;
      refreshAdminUI();
      try {
        await global.SupabaseClient.callAdminApi('update_user', {
          user_id: as.editingUserId,
          full_name: d.full_name,
          role: d.role,
          status: d.status,
          cohort_id: d.cohort_id || null,
          require_mfa: Boolean(d.require_mfa),
          unlocked_sessions_override: d.useOverride ? d.unlocked_sessions_override : null,
        });
        as.editingUserId = null;
        as.editDraft = null;
        as.notice = state.lang === 'ar' ? 'تم تحديث بيانات المستخدم بنجاح.' : 'User updated successfully.';
        await global.AdminPanelUI.loadAdminOverview();
      } catch (e) {
        as.error = e.message || 'Update failed.';
      } finally {
        as.loading = false;
        refreshAdminUI();
      }
    },
    adminAskDeleteUser: (userId) => { global.AdminPanelUI.state.confirmDeleteUserId = userId; refreshAdminUI(); },
    adminCancelDeleteUser: () => { global.AdminPanelUI.state.confirmDeleteUserId = null; refreshAdminUI(); },
    adminConfirmDeleteUser: async (userId) => {
      const as = global.AdminPanelUI.state;
      as.confirmDeleteUserId = null;
      as.error = ''; as.notice = ''; as.loading = true;
      refreshAdminUI();
      try {
        await global.SupabaseClient.callAdminApi('delete_user', { user_id: userId });
        as.notice = state.lang === 'ar' ? 'تم حذف المستخدم وتسجيل العملية.' : 'User deleted and audited.';
        await global.AdminPanelUI.loadAdminOverview();
      } catch (e) {
        as.error = e.message || 'Delete failed.';
      } finally {
        as.loading = false;
        refreshAdminUI();
      }
    },
    adminEditCohort: (cohortId) => {
      const as = global.AdminPanelUI.state;
      const c = as.cohorts.find((x) => x.id === cohortId);
      if (!c) return;
      as.editingCohortId = c.id;
      as.cohortFormOpen = true;
      as.cohortError = '';
      as.cohortMemberSearch = '';
      const currentMembers = as.users.filter((u) => u.cohort_id === c.id).map((u) => u.id);
      as.cohortDraft = {
        name: c.name || '',
        notes: c.notes || '',
        trainer_name: c.trainer_name || '',
        status: c.status || 'active',
        start_date: c.start_date || '',
        end_date: c.end_date || '',
        unlocked_sessions: Array.isArray(c.unlocked_sessions) ? [...c.unlocked_sessions] : [1],
        member_ids: currentMembers,
      };
      refreshAdminUI();
    },
    adminResetCohortForm: () => {
      const as = global.AdminPanelUI.state;
      as.editingCohortId = null;
      as.cohortFormOpen = false;
      as.cohortError = '';
      as.cohortMemberSearch = '';
      as.cohortDraft = global.AdminPanelUI.makeEmptyCohortDraft();
      refreshAdminUI();
    },
    adminSaveCohort: async () => {
      const as = global.AdminPanelUI.state;
      const cd = as.cohortDraft;
      as.error = ''; as.notice = ''; as.cohortError = '';
      if (!(cd.name || '').trim()) {
        as.cohortError = state.lang === 'ar' ? 'اسم الدفعة مطلوب.' : 'Cohort name is required.';
        refreshAdminUI();
        return;
      }
      if (cd.start_date && cd.end_date && cd.end_date < cd.start_date) {
        as.cohortError = state.lang === 'ar'
          ? 'تاريخ النهاية يجب أن يكون بعد أو يساوي تاريخ البداية.'
          : 'End date cannot be earlier than start date.';
        refreshAdminUI();
        return;
      }
      as.loading = true;
      refreshAdminUI();
      try {
        await global.SupabaseClient.callAdminApi('upsert_cohort', {
          id: as.editingCohortId || undefined,
          name: cd.name.trim(),
          notes: cd.notes || '',
          trainer_name: cd.trainer_name || '',
          status: cd.status || 'active',
          start_date: cd.start_date || null,
          end_date: cd.end_date || null,
          unlocked_sessions: Array.isArray(cd.unlocked_sessions) ? cd.unlocked_sessions : [1],
          member_ids: Array.isArray(cd.member_ids) ? cd.member_ids : [],
        });
        as.editingCohortId = null;
        as.cohortFormOpen = false;
        as.cohortMemberSearch = '';
        as.cohortDraft = global.AdminPanelUI.makeEmptyCohortDraft();
        as.notice = state.lang === 'ar' ? 'تم حفظ الدفعة والأعضاء بنجاح.' : 'Cohort and member assignments saved.';
        await global.AdminPanelUI.loadAdminOverview();
      } catch (e) {
        as.cohortError = e.message || 'Cohort save failed.';
        as.error = as.cohortError;
      } finally {
        as.loading = false;
        refreshAdminUI();
      }
    },
    adminAskDeleteCohort: (id) => { global.AdminPanelUI.state.confirmDeleteCohortId = id; refreshAdminUI(); },
    adminCancelDeleteCohort: () => { global.AdminPanelUI.state.confirmDeleteCohortId = null; refreshAdminUI(); },
    adminConfirmDeleteCohort: async (id) => {
      const as = global.AdminPanelUI.state;
      as.confirmDeleteCohortId = null;
      as.error = ''; as.notice = ''; as.loading = true;
      refreshAdminUI();
      try {
        await global.SupabaseClient.callAdminApi('delete_cohort', { id });
        as.notice = state.lang === 'ar' ? 'تم حذف الدفعة.' : 'Cohort deleted.';
        await global.AdminPanelUI.loadAdminOverview();
      } catch (e) {
        as.error = e.message || 'Delete cohort failed.';
      } finally {
        as.loading = false;
        refreshAdminUI();
      }
    },
    adminStartEnrollMfa: async () => {
      const as = global.AdminPanelUI.state;
      as.error = ''; as.notice = '';
      try {
        as.mfaEnrollDraft = await global.SupabaseClient.enrollTotp('Ihsan Coach Admin');
      } catch (e) {
        as.error = e.message || 'Enroll TOTP failed.';
      }
      refreshAdminUI();
    },
    adminCancelEnrollMfa: () => {
      global.AdminPanelUI.state.mfaEnrollDraft = null;
      refreshAdminUI();
    },
    adminVerifyEnrollMfa: async (factorId) => {
      const as = global.AdminPanelUI.state;
      const code = (document.getElementById('admin-mfa-verify-code') || {}).value || '';
      as.error = ''; as.notice = '';
      try {
        await global.SupabaseClient.challengeAndVerifyTotp(factorId, code);
        as.mfaEnrollDraft = null;
        accessCtx.aal = global.SupabaseClient.getSessionAal();
        accessCtx.hasVerifiedMfa = true;
        as.notice = state.lang === 'ar' ? '✓ تم تفعيل المصادقة الثنائية بنجاح.' : '✓ 2FA TOTP enabled successfully.';
        await global.AdminPanelUI.loadAdminOverview();
      } catch (e) {
        as.error = e.message || 'Invalid verification code.';
      }
      refreshAdminUI();
    },
    adminUnenrollMfa: async (factorId) => {
      const as = global.AdminPanelUI.state;
      as.error = ''; as.notice = '';
      try {
        await global.SupabaseClient.unenrollFactor(factorId);
        as.notice = state.lang === 'ar' ? 'تم إلغاء ربط المصادقة الثنائية.' : '2FA factor removed.';
        await global.AdminPanelUI.loadAdminOverview();
      } catch (e) {
        as.error = e.message || 'Remove 2FA failed.';
      }
      refreshAdminUI();
    },
    closeModal: () => { activeModal = null; renderModalAndDrawer(); },
    openCompanion: () => {
      if (!hasPerm('can_view_companion')) {
        showToast(state.lang === 'ar' ? 'رفيق الجلسة مخفي لهذا الدور' : 'Session Companion is hidden for your role');
        return;
      }
      companionOpen = true;
      renderModalAndDrawer();
    },
    closeCompanion: () => { companionOpen = false; renderModalAndDrawer(); },
    setCompanionTab: (arg) => { state.companionTab = arg; renderModalAndDrawer(); },
    togglePinQuestion: (arg) => {
      const idx = state.pinnedQuestions.findIndex((p) => p.id === arg);
      if (idx >= 0) {
        state.pinnedQuestions.splice(idx, 1);
        showToast(DATA.ui[state.lang].unpinned);
      } else {
        const found = questionIndex.find((q) => q.id === arg);
        if (found) {
          state.pinnedQuestions.push(found);
          showToast(DATA.ui[state.lang].pinned);
        }
      }
      persist();
      renderModalAndDrawer();
    },
    copyPinnedPlan: () => {
      const txt = state.pinnedQuestions.map((p, i) => `${i + 1}. ${state.lang === 'ar' ? p.ar : p.en}`).join('\n');
      copyText(txt || '-');
    },
    clearPinnedPlan: () => { state.pinnedQuestions = []; persist(); renderModalAndDrawer(); },
    printPage: () => {
      notifyProtectionBlock('print');
    },
    copyRawText: (arg) => copyText(arg),

    // Backup & Wipe
    exportBackup: async () => {
      const passEl = document.getElementById('backup-export-pass');
      const pass = passEl ? passEl.value : '';
      if (!pass || pass.length < 6) return showToast(state.lang === 'ar' ? 'أدخل كلمة مرور 6 أحرف على الأقل' : 'Enter a passphrase of 6+ chars');
      const encObj = await global.Security.encryptJSON(state, pass);
      const blob = new Blob([JSON.stringify(encObj, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `icoach-backup-${new Date().toISOString().slice(0, 10)}.icoach.enc.json`;
      a.click();
      URL.revokeObjectURL(url);
    },
    importBackup: async () => {
      const fileEl = document.getElementById('backup-import-file');
      const passEl = document.getElementById('backup-import-pass');
      const f = fileEl && fileEl.files && fileEl.files[0];
      const pass = passEl ? passEl.value : '';
      if (!f || !pass) return showToast(state.lang === 'ar' ? 'اختر الملف وأدخل كلمة المرور' : 'Select file and enter passphrase');
      try {
        const parsed = JSON.parse(await f.text());
        const dec = await global.Security.decryptJSONBackup(parsed, pass);
        state = global.Security.sanitizeState(dec, global.Storage.getDefaultState());
        persist();
        activeModal = null;
        renderApp();
        showToast(state.lang === 'ar' ? '✓ تم استعادة النسخة المشفرة بنجاح' : '✓ Encrypted backup restored');
      } catch (e) {
        showToast(state.lang === 'ar' ? 'فشل فك التشفير: كلمة المرور أو الملف غير صحيح' : 'Decryption failed: wrong passphrase or file');
      }
    },
    wipeLocalData: () => {
      const ok = window.confirm(state.lang === 'ar' ? 'هل أنت متأكد من مسح كافة بياناتك المحلية؟' : 'Erase all saved local browser data?');
      if (!ok) return;
      global.Storage.wipeAll();
      state = global.Storage.getDefaultState();
      activeModal = null;
      renderApp();
      showToast(DATA.ui[state.lang].wiped);
    },

    // Session 1
    setGoal: (arg) => { state.activeGoalIdx = Number(arg); persist(); renderMain(); },
    setPillar: (arg) => { state.activePillarIdx = (Number(arg) + 5) % 5; persist(); renderMain(); },
    answerBoundary: (arg, arg2) => { state.boundaryAnswers[String(arg)] = arg2; persist(); renderMain(); },
    resetBoundary: () => { state.boundaryAnswers = {}; persist(); renderMain(); },
    setReframingCase: (arg) => { state.reframingCaseIdx = Number(arg); persist(); renderMain(); },
    answerReframing: (arg, arg2) => { state.reframingAnswers[arg] = arg2; persist(); renderMain(); },
    toggleQuranCard: (arg) => { state.expandedQuran[String(arg)] = !state.expandedQuran[String(arg)]; persist(); renderMain(); },
    toggleAllQuran: () => {
      const anyClosed = [0, 1, 2, 3, 4, 5].some((i) => !state.expandedQuran[String(i)]);
      [0, 1, 2, 3, 4, 5].forEach((i) => { state.expandedQuran[String(i)] = anyClosed; });
      persist(); renderMain();
    },
    answerClassifier: (arg, arg2) => { state.classifierAnswers[String(arg)] = arg2; persist(); renderMain(); },
    resetClassifier: () => { state.classifierAnswers = {}; persist(); renderMain(); },
    setMaslow: (arg) => { state.activeMaslow = Number(arg); persist(); renderMain(); },
    toggleCore4: () => { state.showCore4 = !state.showCore4; persist(); renderMain(); },
    downloadAfiyahPNG,
    setIcebergCase: (arg) => { state.activeIceberg = Number(arg); persist(); renderMain(); },
    setIcebergLens: (arg) => { state.icebergLens = arg; persist(); renderMain(); },
    setNeuro: (arg) => { state.activeNeuro = Number(arg); persist(); renderMain(); },
    setNeuroMode: (arg) => { state.neuroStateMode = arg === 'stress' ? 'stress' : 'faith'; persist(); renderMain(); },
    setEvidenceFilter: (arg) => { state.evidenceFilter = arg; persist(); renderMain(); },
    toggleEvidence: (arg) => { state.openEvidence[arg] = !state.openEvidence[arg]; persist(); renderMain(); },
    copyEvidence: (arg) => {
      const d = DATA.m5[state.lang];
      const found = [...d.institutions, ...d.thinkers].find((x) => x.id === arg);
      if (found) {
        copyText(`${found.name}: ${found.quote} (${found.ref})`);
        state.copiedId = arg;
        renderMain();
        setTimeout(() => { if (state.copiedId === arg) { state.copiedId = null; renderMain(); } }, 1800);
      }
    },
    setToolkitTab: (arg) => { state.activeToolkitTab = Number(arg); persist(); renderMain(); },
    copyToolkitScript: (arg) => copyText(DATA.m6[state.lang].scripts[Number(arg)].text),
    setShiftTheme: (arg) => { state.shiftTheme = arg; persist(); renderMain(); },

    // Session 2
    setIhsanZone: (arg) => { state.s2IhsanZone = arg; persist(); renderMain(); },
    setS2Role: (arg) => { state.s2RoleIdx = Number(arg); persist(); renderMain(); },
    answerS2Hat: (arg, arg2) => { state.s2HatQuiz[String(arg)] = arg2; persist(); renderMain(); },
    setS2Psyche: (arg) => { state.s2PsycheIdx = Number(arg); persist(); renderMain(); },
    setS2WorkshopGroup: (arg) => { state.s2WorkshopGroup = Number(arg); persist(); renderMain(); },
    toggleS2WorkshopReveal: (arg) => { state.s2WorkshopReveal[String(arg)] = !state.s2WorkshopReveal[String(arg)]; persist(); renderMain(); },
    toggleS2Mistake: (arg) => { state.s2MistakeRevealed[String(arg)] = !state.s2MistakeRevealed[String(arg)]; persist(); renderMain(); },
    setS2DialogueStep: (arg) => { state.s2DialogueStep = Number(arg); persist(); renderMain(); },
    answerS2Dialogue: (arg, arg2) => { state.s2DialogueAnswers[String(arg)] = String(arg2); persist(); renderMain(); },
    setS2Station: (arg) => { state.s2StationIdx = Number(arg); persist(); renderMain(); },
    setS2ValStage: (arg) => { state.s2ValStage = Number(arg); persist(); renderMain(); },

    // Session 3
    setS3GrowStage: (arg) => { state.s3GrowStage = Number(arg); persist(); renderMain(); },
    applyS3BridgePreset: (arg, arg2) => {
      state.s3BridgePreset = Number(arg);
      state.s3GapLevel = Number(arg2) || 7;
      persist(); renderMain();
    },
    toggleS3BridgeAnchor: (arg) => {
      if (!state.s3BridgeAnchors) state.s3BridgeAnchors = {};
      state.s3BridgeAnchors[String(arg)] = !state.s3BridgeAnchors[String(arg)];
      persist(); renderMain();
    },
    toggleS3GapSign: (arg) => { state.s3GapSigns[String(arg)] = !state.s3GapSigns[String(arg)]; persist(); renderMain(); },
    setS3TriadMode: (arg) => { state.s3TriadMode = arg === 'room' ? 'room' : 'sim'; persist(); renderMain(); },
    setS3SimRole: (arg) => { state.s3TriadSimRole = arg; state.s3TriadSimTurn = 0; persist(); renderMain(); },
    setS3SimTurn: (arg) => { state.s3TriadSimTurn = Math.max(0, Math.min(2, Number(arg))); persist(); renderMain(); },
    answerS3Sim: (arg) => {
      if (!state.s3TriadSimAnswers) state.s3TriadSimAnswers = {};
      const stIdx = Number(state.s3AssignedStation || 0) % 7;
      const key = `${stIdx}-${state.s3TriadSimRole || 'coach'}-${Number(state.s3TriadSimTurn || 0)}`;
      state.s3TriadSimAnswers[key] = Number(arg);
      persist(); renderMain();
    },
    resetS3Sim: () => {
      const stIdx = Number(state.s3AssignedStation || 0) % 7;
      const role = state.s3TriadSimRole || 'coach';
      if (state.s3TriadSimAnswers) {
        [0, 1, 2].forEach((ti) => { delete state.s3TriadSimAnswers[`${stIdx}-${role}-${ti}`]; });
      }
      state.s3TriadSimTurn = 0;
      persist(); renderMain();
    },
    setS3StationBtn: (arg) => {
      state.s3AssignedStation = Number(arg) % 7;
      state.s3TriadSimTurn = 0;
      persist(); renderMain();
    },
    spinTriadStation: () => {
      state.s3AssignedStation = Math.floor(Math.random() * 7);
      state.s3TriadSimTurn = 0;
      persist(); renderMain();
    },
    toggleTriadTimer,
    resetTriadTimer: () => { clearInterval(timers.triad); timers.triad = null; state.s3TriadRunning = false; state.s3TriadSec = 1200; renderMain(); },
    toggleS3Obs: (arg) => { state.s3ObsChecks[String(arg)] = !state.s3ObsChecks[String(arg)]; persist(); renderMain(); },
    copyS3ObsNotes: () => {
      const n = state.s3ObsNotes;
      copyText(`Observer Feedback:\n- Best Question: ${n.bestQ || '-'}\n- Gap Moment: ${n.gap || '-'}\n- Client Shift: ${n.shift || '-'}`);
    },

    // Session 4
    downloadS4Wheel: downloadS4WheelPNG,
    saveS4Snapshot: (arg) => {
      const is7 = String(arg) === '7';
      const inp = document.getElementById(is7 ? 'snap7-label' : 'snap6-label');
      const label = (inp && inp.value.trim()) || (state.lang === 'ar' ? 'لقطة تقييم' : 'Snapshot');
      const snap = {
        id: 'sn_' + Date.now(),
        label: label.slice(0, 60),
        date: new Date().toISOString().slice(0, 10),
        scores: Object.assign({}, is7 ? state.s4Stations : state.s4Values)
      };
      if (is7) { state.s4Snapshots7.push(snap); state.s4Compare7Id = snap.id; }
      else { state.s4Snapshots6.push(snap); state.s4Compare6Id = snap.id; }
      persist();
      renderMain();
      showToast(DATA.ui[state.lang].savedSnapshot);
    },
    toggleS4Card: (arg) => { state.s4OpenCards[String(arg)] = !state.s4OpenCards[String(arg)]; persist(); renderMain(); },
    copyMicroStep: () => {
      const stObj = DATA.stationsRef[state.lang].find((s) => s.key === state.s4MicroStation);
      copyText(`i Coach Micro-Step\nStation: ${stObj ? stObj.name : state.s4MicroStation}\nStep: ${state.s4MicroStep || '-'}\nWhen/Where: ${state.s4MicroWhen || '-'}\nAnchor Habit: ${state.s4MicroHabit || '-'}`);
    },

    // Session 5
    setS5Goal: (arg) => { state.s5GoalIdx = Number(arg); persist(); renderMain(); },
    toggleS5Flip: (arg) => { state.s5Flipped[String(arg)] = !state.s5Flipped[String(arg)]; persist(); renderMain(); },
    setS5Suf: (arg) => { state.s5SufferingIdx = Number(arg); persist(); renderMain(); },
    setS5Journey: (arg) => { state.s5JourneyIdx = Number(arg); persist(); renderMain(); },

    // Session 6
    setPerma: (arg) => { state.s6PermaIdx = Number(arg); persist(); renderMain(); },
    toggleS6Demo: (arg) => { state.s6DemoChecks[String(arg)] = !state.s6DemoChecks[String(arg)]; persist(); renderMain(); },
    setS6Case: (arg) => { state.s6CaseIdx = Number(arg); persist(); renderMain(); },
    setS6Step: (arg) => { state.s6StepIdx = Number(arg); persist(); renderMain(); },
    copyGratitude: () => {
      const lines = state.s6Worksheet.map((r, i) => `${i + 1}. ${r.blessing || '-'} | Heart: ${r.heart || '-'} | Tongue: ${r.tongue || '-'} | Limbs: ${r.limbs || '-'} [${r.perma}]`);
      copyText('i Coach | Gratitude Balance:\n' + lines.join('\n'));
    },

    // Session 7
    toggleMedTimer,
    resetMedTimer: () => { clearInterval(timers.med); timers.med = null; state.s7MedRunning = false; state.s7MedSec = 60; renderMain(); },
    setS7Audit: (arg, arg2) => { state.s7Audit[String(arg)] = arg2; persist(); renderMain(); },
    answerS7Case: (arg, arg2) => { state.s7MiniCases[String(arg)] = String(arg2); persist(); renderMain(); },
    setS7ToolkitTab: (arg) => { state.s7ToolkitTab = Number(arg); persist(); renderMain(); },
    toggleS7Check: (arg) => { state.s7Checklist[String(arg)] = !state.s7Checklist[String(arg)]; persist(); renderMain(); },
    toggleBreathPacer,
    startSilence5,
    copyS7Reflect: () => copyText(`Presence Review:\n1. ${state.s7Reflect.q1 || '-'}\n2. ${state.s7Reflect.q2 || '-'}\n3. ${state.s7Reflect.q3 || '-'}`),

    // Session 8
    setS8IceLayer: (arg) => { state.s8IceLayer = Number(arg); persist(); renderMain(); },
    setS8LensDilemma: (arg) => { state.s8LensDilemma = Number(arg); persist(); renderMain(); },
    setS8LensStation: (arg) => { state.s8LensStation = Number(arg); persist(); renderMain(); },
    setNetStation: (arg) => { state.s8NetWeak = arg; state.s8NetPreset = ''; persist(); renderMain(); },
    applyS8NetPreset: (arg) => {
      const presets = {
        control: { weak: 'tawakkul', links: [{ from: 'yaqin', to: 'tawakkul' }, { from: 'taslim', to: 'tawakkul' }, { from: 'yaqin', to: 'rida' }] },
        guilt: { weak: 'rida', links: [{ from: 'mahabbah', to: 'rida' }, { from: 'yaqin', to: 'mahabbah' }, { from: 'mahabbah', to: 'taslim' }] },
        dry: { weak: 'ubudiyyah', links: [{ from: 'taqwa', to: 'ubudiyyah' }, { from: 'mahabbah', to: 'ubudiyyah' }, { from: 'yaqin', to: 'taqwa' }] }
      };
      const pr = presets[arg];
      if (!pr) return;
      state.s8NetPreset = arg;
      state.s8NetWeak = pr.weak;
      state.s8NetLinks = pr.links.map((l) => ({ from: l.from, to: l.to, label: `${l.from} → ${l.to}` }));
      persist(); renderMain();
    },
    toggleNetLink: (arg, arg2) => {
      const idx = state.s8NetLinks.findIndex((l) => l.from === arg && l.to === arg2);
      if (idx >= 0) state.s8NetLinks.splice(idx, 1);
      else state.s8NetLinks.push({ from: arg, to: arg2, label: `${arg} → ${arg2}` });
      state.s8NetPreset = '';
      persist(); renderMain();
    },
    toggleS8Book: (arg) => { state.s8BookOpen[String(arg)] = !state.s8BookOpen[String(arg)]; persist(); renderMain(); },
    setBodyZone: (arg) => { state.s8BodyZone = arg; persist(); renderMain(); },
    setS8LetViewMode: (arg) => { state.s8LetViewMode = arg === 'all' ? 'all' : 'guided'; persist(); renderMain(); },
    setS8LetStep: (arg) => { state.s8LetStep = Math.max(0, Math.min(5, Number(arg))); persist(); renderMain(); },
    setS8LetStepJump: (arg) => { state.s8LetStep = Math.max(0, Math.min(5, Number(arg))); state.s8LetViewMode = 'guided'; persist(); renderMain(); },
    setS8LetEmotionChip: (arg) => { state.s8LetEmotion = arg; persist(); renderMain(); },
    setS8LetSurrenderChip: (arg) => { state.s8LetSurrender = arg; persist(); renderMain(); },
    startAllowTimer,
    setS8Deck: (arg) => { state.s8DeckIdx = Number(arg); persist(); renderMain(); },
    toggleS8Numbers: () => { state.s8ForceNoNumbers = !state.s8ForceNoNumbers; persist(); renderMain(); },
    setS8Emotion: (arg) => { state.s8EmotionLvl = Number(arg); persist(); renderMain(); },
    setS8Pattern: (arg) => { state.s8PatternIdx = Number(arg); persist(); renderMain(); },
    copyS8Homework: () => {
      const h = state.s8Homework;
      copyText(`Daily Emotion Homework:\n1. Situation: ${h.situation || '-'}\n2. Feeling: ${h.feeling || '-'}\n3. Pattern: ${h.pattern}\n4. Surrender: ${h.surrender || '-'}`);
    },
    setS8QCat: (arg) => { state.s8QCat = Number(arg); persist(); renderMain(); },

    // Session 9
    setDiltsLvl: (arg) => { state.s9DiltsLvl = Number(arg); persist(); renderMain(); },
    setS9Cascade: (arg) => { state.s9CascadeIdx = Number(arg); persist(); renderMain(); },
    toggleS9Cell: (arg) => { state.s9Matrix[arg] = !state.s9Matrix[arg]; persist(); renderMain(); },
    resetS9Matrix: () => { state.s9Matrix = {}; persist(); renderMain(); },

    // Session 10
    setS10Stage: (arg) => { state.s10StageIdx = Number(arg); persist(); renderMain(); },
    answerS10: (arg, arg2) => { state.s10CaseAnswers[String(arg)] = String(arg2); persist(); renderMain(); },

    // Copy list helper
    copyList: (arg) => {
      let arr = [];
      if (arg === 's3GapQs') arr = DATA.s3[state.lang].gapQs;
      else if (arg === 's3ValQs') arr = DATA.s3[state.lang].valuesQs;
      else if (arg === 's6PowerfulQs') arr = DATA.s6[state.lang].powerfulQs;
      else if (arg === 's8Deck') arr = DATA.s8[state.lang].decks[state.s8DeckIdx].qs;
      else if (arg === 's8GuiltQs') arr = DATA.s8[state.lang].guiltQs;
      copyText(arr.join('\n'));
    }
  };

  // Delegated Listeners
  document.addEventListener('click', (e) => {
    // Check Canvas Click-to-Paint on Session 4 wheels
    const canvas = e.target.closest('canvas[data-wheel-kind]');
    if (canvas && DATA) {
      const kind = canvas.getAttribute('data-wheel-kind');
      const is7 = kind === '7';
      const spokes = is7 ? global.Session2_5View.getS4StationSpokes(DATA, state.lang) : global.Session2_5View.getS4ValueSpokes(state.lang);
      const hit = global.SvgDiagrams.hitTestConcentricWheel(canvas, e.clientX, e.clientY, spokes);
      if (hit) {
        if (is7) state.s4Stations[hit.key] = hit.val;
        else state.s4Values[hit.key] = hit.val;
        persist();
        renderMain();
      }
      return;
    }

    const el = e.target.closest('[data-action]');
    if (!el) {
      if (e.target.id === 'modal-root') {
        activeModal = null;
        renderModalAndDrawer();
      }
      return;
    }
    const action = el.getAttribute('data-action');
    const arg = el.getAttribute('data-arg');
    const arg2 = el.getAttribute('data-arg2');
    if (ACTIONS[action]) ACTIONS[action](arg, arg2);
  });

  document.addEventListener('input', (e) => {
    const el = e.target.closest('[data-input-action]');
    if (!el) return;
    const act = el.getAttribute('data-input-action');
    const arg = el.getAttribute('data-arg');
    const arg2 = el.getAttribute('data-arg2');
    const val = el.value;

    if (act === 'updateWheelScore') {
      state.wheelScores[arg] = Number(val);
      const vEl = document.getElementById('val-' + arg);
      if (vEl) vEl.textContent = val;
      global.SvgDiagrams.drawAfiyahWheel(DATA, state);
      const box = document.getElementById('wheel-insights-box');
      if (box) box.innerHTML = global.ViewHelpers.buildWheelInsightsHTML(DATA, state);
      const avgEl = document.getElementById('wheel-avg-val');
      if (avgEl) avgEl.textContent = global.ViewHelpers.getWheelStats(DATA, state).avg;
      persist();
    } else if (act === 'updateMiniWheel') {
      state.s3MiniWheel[arg] = Number(val);
      const vEl = document.getElementById('miniw-' + arg);
      if (vEl) vEl.textContent = val;
      const avgEl = document.getElementById('mini-wheel-avg');
      if (avgEl) avgEl.textContent = (Object.values(state.s3MiniWheel).reduce((a, b) => a + b, 0) / 8).toFixed(1);
      global.SvgDiagrams.drawMiniLifeWheel(DATA.s3[state.lang].lifeWheelSpokes, state.s3MiniWheel, state.lang);
      persist();
    } else if (act === 'updateS4Station') {
      state.s4Stations[arg] = Number(val);
      const vEl = document.getElementById('s4st-' + arg);
      if (vEl) vEl.textContent = val;
      const tEl = document.getElementById('twval-7-' + arg);
      if (tEl) tEl.textContent = val;
      const snap = (state.s4Snapshots7 || []).find((x) => x.id === state.s4Compare7Id);
      if (document.getElementById('stations7-canvas')) {
        global.SvgDiagrams.drawConcentricPetalWheel('stations7-canvas', global.Session2_5View.getS4StationSpokes(DATA, state.lang), state.s4Stations, state.lang, snap);
      }
      if (document.getElementById('tools-wheel-7')) {
        global.SvgDiagrams.drawConcentricPetalWheel('tools-wheel-7', global.Session2_5View.getS4StationSpokes(DATA, state.lang), state.s4Stations, state.lang, null);
      }
      persist();
    } else if (act === 'updateS4Value') {
      state.s4Values[arg] = Number(val);
      const vEl = document.getElementById('s4vl-' + arg);
      if (vEl) vEl.textContent = val;
      const tEl = document.getElementById('twval-6-' + arg);
      if (tEl) tEl.textContent = val;
      const snap = (state.s4Snapshots6 || []).find((x) => x.id === state.s4Compare6Id);
      if (document.getElementById('values6-canvas')) {
        global.SvgDiagrams.drawConcentricPetalWheel('values6-canvas', global.Session2_5View.getS4ValueSpokes(state.lang), state.s4Values, state.lang, snap);
      }
      if (document.getElementById('tools-wheel-6')) {
        global.SvgDiagrams.drawConcentricPetalWheel('tools-wheel-6', global.Session2_5View.getS4ValueSpokes(state.lang), state.s4Values, state.lang, null);
      }
      persist();
    } else if (act === 'updateToolsPerma') {
      if (!state.toolsPermaScores) state.toolsPermaScores = { P: 7, E: 6, R: 7, M: 7, A: 6 };
      state.toolsPermaScores[arg] = Number(val);
      const vEl = document.getElementById('tperma-' + arg);
      if (vEl) vEl.textContent = `${val}/10`;
      const bEl = document.getElementById('tperma-bar-' + arg);
      if (bEl) bEl.style.width = `${Number(val) * 10}%`;
      persist();
    } else if (act === 'setToolsGuiltBefore') {
      state.toolsGuiltBefore = Number(val);
      const vEl = document.getElementById('tguilt-before-val');
      if (vEl) vEl.textContent = `${val}/10`;
      persist();
      renderMain();
    } else if (act === 'setToolsGuiltAfter') {
      state.toolsGuiltAfter = Number(val);
      const vEl = document.getElementById('tguilt-after-val');
      if (vEl) vEl.textContent = `${val}/10`;
      persist();
      renderMain();
    } else if (act === 'setToolsPresence') {
      if (!state.toolsPresence) state.toolsPresence = {};
      if (!state.toolsPresence[arg]) state.toolsPresence[arg] = { body: 7, mind: 6, heart: 6 };
      state.toolsPresence[arg][arg2] = Number(val);
      const vEl = document.getElementById(`tpres-${arg}-${arg2}`);
      if (vEl) vEl.textContent = val;
      persist();
    } else if (act === 'setS2WorkshopNote') { state.s2WorkshopNotes[String(arg)] = val; persist(); }
    else if (act === 'setS3Gap') { state.s3GapLevel = Number(val); persist(); renderMain(); }
    else if (act === 'setS3ObsNote') { state.s3ObsNotes[arg] = val; persist(); }
    else if (act === 'setMicroField') { state[arg] = val; persist(); }
    else if (act === 'setS5Xray') { state.s5XrayVal = Number(val); persist(); renderMain(); }
    else if (act === 'setS6Row') {
      state.s6Worksheet[Number(arg)][arg2] = val;
      persist();
    } else if (act === 'setS7ReflectNote') { state.s7ReflectNote = val; persist(); }
    else if (act === 'setS7Reflect') { state.s7Reflect[arg] = val; persist(); }
    else if (act === 'setS8Hw') { state.s8Homework[arg] = val; persist(); }
    else if (act === 'setS8LetBefore') { state.s8LetIntensityBefore = Number(val); persist(); renderMain(); }
    else if (act === 'setS8LetAfter') { state.s8LetIntensityAfter = Number(val); persist(); renderMain(); }
    else if (act === 'setS8LetField') { state[arg] = val; persist(); }
    else if (act === 'setS9Intention') { state.s9IntentionNote = val; persist(); }
    else if (act === 'adminInviteField') { global.AdminPanelUI.state.inviteDraft[arg] = val; }
    else if (act === 'adminEditField' && global.AdminPanelUI.state.editDraft) { global.AdminPanelUI.state.editDraft[arg] = val; }
    else if (act === 'adminCohortField') { global.AdminPanelUI.state.cohortDraft[arg] = val; }
    else if (act === 'adminSearchCohorts') {
      global.AdminPanelUI.state.cohortSearch = val;
      refreshAdminUI();
      const inp = document.querySelector('[data-input-action="adminSearchCohorts"]');
      if (inp) { inp.focus(); inp.setSelectionRange(val.length, val.length); }
    }
    else if (act === 'adminSearchCohortMembers') {
      global.AdminPanelUI.state.cohortMemberSearch = val;
      refreshAdminUI();
      const inp = document.querySelector('[data-input-action="adminSearchCohortMembers"]');
      if (inp) { inp.focus(); inp.setSelectionRange(val.length, val.length); }
    }
    else if (act === 'adminSearchUsers') {
      global.AdminPanelUI.state.searchQuery = val;
      refreshAdminUI();
      const inp = document.querySelector('[data-input-action="adminSearchUsers"]');
      if (inp) { inp.focus(); inp.setSelectionRange(val.length, val.length); }
    }
    else if (act === 'setCompanionQuery') {
      state.companionQuery = val;
      persist();
      const res = global.CompanionUI.renderCompanionResultsHTML(DATA, state, questionIndex);
      const resEl = document.getElementById('companion-results');
      const cntEl = document.getElementById('companion-search-count');
      if (resEl) resEl.innerHTML = res.html;
      if (cntEl) cntEl.textContent = String(res.count);
    }
  });

  document.addEventListener('change', (e) => {
    const el = e.target.closest('[data-change-action]');
    if (!el) return;
    const act = el.getAttribute('data-change-action');
    const arg = el.getAttribute('data-arg');
    const arg2 = el.getAttribute('data-arg2');

    if (act === 'selectSession') ACTIONS.selectSession(el.value);
    else if (act === 'setS3Station') { state.s3AssignedStation = Number(el.value) % 7; state.s3TriadSimTurn = 0; persist(); renderMain(); }
    else if (act === 'setS4Compare') {
      if (arg === '7') state.s4Compare7Id = el.value;
      else state.s4Compare6Id = el.value;
      persist(); renderMain();
    } else if (act === 'setMicroField') { state[arg] = el.value; persist(); }
    else if (act === 'setS6Row') { state.s6Worksheet[Number(arg)][arg2] = el.value; persist(); renderMain(); }
    else if (act === 'setS8Target') { state.s8TargetLvl = Number(el.value); persist(); renderMain(); }
    else if (act === 'setS8Hw') { state.s8Homework[arg] = el.value; persist(); }
    else if (act === 'setCompanionStation') { state.companionStation = el.value; persist(); renderModalAndDrawer(); }
    else if (act === 'adminInviteField') { global.AdminPanelUI.state.inviteDraft[arg] = el.value; }
    else if (act === 'adminInviteCheck') { global.AdminPanelUI.state.inviteDraft[arg] = Boolean(el.checked); refreshAdminUI(); }
    else if (act === 'adminEditField' && global.AdminPanelUI.state.editDraft) { global.AdminPanelUI.state.editDraft[arg] = el.value; }
    else if (act === 'adminEditCheck' && global.AdminPanelUI.state.editDraft) { global.AdminPanelUI.state.editDraft[arg] = Boolean(el.checked); refreshAdminUI(); }
    else if (act === 'adminStatusFilter') { global.AdminPanelUI.state.statusFilter = el.value; refreshAdminUI(); }
    else if (act === 'adminCohortFilter') { global.AdminPanelUI.state.cohortFilter = el.value; refreshAdminUI(); }
    else if (act === 'adminCohortField') { global.AdminPanelUI.state.cohortDraft[arg] = el.value; }
    else if (act === 'adminRolePermCohortToggle') {
      const as = global.AdminPanelUI.state;
      if (!as.rolePermDrafts[arg]) {
        const row = global.AdminPanelUI.getRolePermissionRow(arg);
        as.rolePermDrafts[arg] = {
          use_cohort_sessions: Boolean(row.use_cohort_sessions),
          default_sessions: Array.isArray(row.default_sessions) ? [...row.default_sessions].map(Number) : [1],
        };
      }
      as.rolePermDrafts[arg].use_cohort_sessions = Boolean(el.checked);
      refreshAdminUI();
    }
    else if (act === 'trainerCohortFilter') {
      global.AdminPanelUI.state.trainerCohortFilter = el.value || 'all';
      renderModalAndDrawer();
    }
    else if (act === 'setColorBlindMode') {
      const allowed = ['none', 'protanopia', 'deuteranopia', 'tritanopia', 'high-contrast'];
      state.colorBlindMode = allowed.includes(el.value) ? el.value : 'none';
      applyDirectionAndMode();
      persist();
      if (DATA) renderHeader();
      else if (currentGateScreen === 'login') renderSupabaseLoginGate(gateLastArgs.errorMsg, gateLastArgs.noticeMsg);
      const ar = getActiveLangForGate() === 'ar';
      showToast(state.colorBlindMode === 'none'
        ? (ar ? '🎨 تم إعادة الألوان للوضع الافتراضي' : '🎨 Colors reset to normal')
        : (ar ? '👁 تم تفعيل وضع دعم عمى الألوان والتباين' : '👁 Color-blind accessibility mode enabled'));
    }
    else if (act === 'refreshToolsPresence') {
      renderMain();
    }
    else if (act === 'adminQuickRole') {
      const as = global.AdminPanelUI.state;
      as.error = ''; as.notice = ''; as.loading = true;
      refreshAdminUI();
      global.SupabaseClient.callAdminApi('update_user', { user_id: arg, role: el.value })
        .then(() => {
          as.notice = state.lang === 'ar' ? 'تم تحديث دور المستخدم.' : 'User role updated.';
          return global.AdminPanelUI.loadAdminOverview();
        })
        .catch((err) => { as.error = err.message || 'Role update failed.'; })
        .finally(() => { as.loading = false; refreshAdminUI(); });
    }
    else if (act === 'adminQuickCohort') {
      const as = global.AdminPanelUI.state;
      as.error = ''; as.notice = ''; as.loading = true;
      refreshAdminUI();
      global.SupabaseClient.callAdminApi('update_user', { user_id: arg, cohort_id: el.value || null })
        .then(() => {
          as.notice = state.lang === 'ar' ? 'تم تحديث دفعة المستخدم.' : 'User cohort updated.';
          return global.AdminPanelUI.loadAdminOverview();
        })
        .catch((err) => { as.error = err.message || 'Cohort update failed.'; })
        .finally(() => { as.loading = false; refreshAdminUI(); });
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      activeModal = null;
      companionOpen = false;
      renderModalAndDrawer();
    } else if (e.key === 'Enter' && e.target && e.target.id === 'gate-input') {
      ACTIONS.unlockGate();
    } else if (e.key === 'Enter' && e.target && (e.target.id === 'sb-login-email' || e.target.id === 'sb-login-pass')) {
      ACTIONS.sbLogin();
    } else if (e.key === 'Enter' && e.target && e.target.id === 'sb-mfa-code') {
      const btn = document.querySelector('[data-action="sbVerifyMfaGate"]');
      if (btn) ACTIONS.sbVerifyMfaGate(btn.getAttribute('data-arg'));
    }
  });

  // Boot
  window.addEventListener('DOMContentLoaded', async () => {
    applyDirectionAndMode();

    if (global.Security && global.Security.installContentProtection) {
      global.Security.installContentProtection({
        isProtectedView: () => Boolean(DATA && activeView !== 'admin'),
        onBlock: notifyProtectionBlock,
      });
    }

    const params = new URLSearchParams(window.location.search || '');
    if (params.get('admin') === '1' || window.location.hash === '#admin') {
      requestedAdminEntry = true;
    }

    if (global.ICOACH_SUPABASE && global.ICOACH_SUPABASE.enabled && global.SupabaseClient) {
      accessCtx.mode = 'supabase';
      await global.SupabaseClient.parseUrlAuthTokens();
      const urlErr = global.SupabaseClient.getAuthUrlError();
      const sess = await global.SupabaseClient.ensureFreshSession();
      if (sess) {
        try {
          await bootstrapSupabaseUser();
          return;
        } catch (e) {
          await global.SupabaseClient.signOut();
          renderSupabaseLoginGate(e.message || 'Unable to verify session.');
          return;
        }
      }
      renderSupabaseLoginGate(urlErr || '');
      return;
    }

    const vault = global.ICOACH_VAULT;
    if (!vault) {
      renderGate('Vault data file (data/vault.enc.js) failed to load.');
      return;
    }
    if (vault.mode === 'public') {
      DATA = vault.payload;
      questionIndex = global.CompanionUI.buildQuestionIndex(DATA);
      renderApp();
      return;
    }
    const savedPass = global.Storage.getSessionPassphrase();
    if (savedPass) {
      const ok = await tryUnlock(savedPass);
      if (ok) return;
    }
    renderGate();
  });
})(window);
