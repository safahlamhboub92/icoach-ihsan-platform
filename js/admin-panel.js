(function (global) {
  'use strict';

  const esc = (v) => global.Security.escapeHTML(v);

  const PERMISSION_KEYS = [
    {
      key: 'can_view_coach_mode',
      arLabel: 'وضع الكوتش (Coach View)',
      enLabel: 'Coach View',
      arDesc: 'إظهار المحتوى والإرشادات التدريبية الخاصة بالكوتش والمتدربين.',
      enDesc: 'Show coaching frameworks, facilitator prompts, and trainer guidance.',
    },
    {
      key: 'can_view_client_mode',
      arLabel: 'وضع العميل (Client View)',
      enLabel: 'Client View',
      arDesc: 'إظهار الواجهة المبسّطة والآمنة للاستخدام مع العملاء أثناء الجلسة.',
      enDesc: 'Show the simplified client-safe interface during live sessions.',
    },
    {
      key: 'can_switch_view_mode',
      arLabel: 'زر التبديل بين وضع الكوتش والعميل',
      enLabel: 'Coach/Client View Switcher',
      arDesc: 'السماح بالتبديل بين العرضين من الشريط العلوي (يتطلب تفعيل الوضعين معاً).',
      enDesc: 'Allow toggling between Coach View and Client View in the header.',
    },
    {
      key: 'can_view_program_map',
      arLabel: 'خريطة البرنامج (Program Map)',
      enLabel: 'Program Map',
      arDesc: 'إظهار زر ونافذة خريطة المحاضرات الـ 10 في الشريط العلوي.',
      enDesc: 'Show the 10-session Program Map button and modal.',
    },
    {
      key: 'can_view_companion',
      arLabel: 'رفيق الجلسة (Session Companion)',
      enLabel: 'Session Companion',
      arDesc: 'إظهار الدرج الجانبي للأسئلة السريعة والخطط المثبتة.',
      enDesc: 'Show the side drawer for quick coaching prompts and pinned plan.',
    },
    {
      key: 'can_view_progress_chart',
      arLabel: 'مخطط تقدم الدفعات (Progress Chart)',
      enLabel: 'Cohort Progress Chart',
      arDesc: 'إظهار إحصاءات الإنجاز (المديرون مخفيون دائماً عن غير المديرين عبر RLS).',
      enDesc: 'Show cohort completion stats (admins stay hidden from non-admins via RLS).',
    },
    {
      key: 'can_view_security_backup',
      arLabel: 'الأمان والنسخ الاحتياطي المشفر',
      enLabel: 'Security & Backup',
      arDesc: 'إظهار زر تصدير/استعادة النسخة الاحتياطية المشفرة ومسح البيانات.',
      enDesc: 'Show encrypted backup export/import and local wipe controls.',
    },
    {
      key: 'can_export_print',
      arLabel: 'الطباعة والتصدير (Print / Export)',
      enLabel: 'Print / Export',
      arDesc: 'السماح بطباعة الصفحات أو تنزيل العجلات والملخصات.',
      enDesc: 'Allow printing pages and exporting wheels/summaries.',
    },
    {
      key: 'can_view_tools',
      arLabel: 'تبويب الأدوات التفاعلية (Tools Studio)',
      enLabel: 'Tools Studio Tab',
      arDesc: 'مكتبة الأدوات الـ 7 — متاحة للمدير والمدرّب والمتدرب فقط (مقفولة دائماً عن العميل).',
      enDesc: '7 practical coaching tools — available to Admin, Trainer, and Trainee only (locked off for Client).',
    },
    {
      key: 'show_watermark',
      arLabel: 'العلامة المائية الشفافة (Watermark)',
      enLabel: 'Forensic Watermark',
      arDesc: 'إظهار علامة مائية خفيفة جداً باسم وبريد المستخدم (يمكن إيقافها للأدوار الموثوقة).',
      enDesc: 'Show an ultra-faint user watermark (toggleable per role).',
    },
  ];

  const DEFAULT_ROLE_PERMS_CLIENT = {
    admin: {
      role: 'admin',
      default_sessions: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
      use_cohort_sessions: false,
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
      role: 'trainer',
      default_sessions: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
      use_cohort_sessions: false,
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
      role: 'coach',
      default_sessions: [1],
      use_cohort_sessions: true,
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
      role: 'client',
      default_sessions: [4, 6, 8],
      use_cohort_sessions: false,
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

  const ROLE_ORDER = ['admin', 'trainer', 'coach', 'client'];

  function makeEmptyCohortDraft() {
    return {
      name: '',
      notes: '',
      trainer_name: '',
      status: 'active',
      start_date: '',
      end_date: '',
      unlocked_sessions: [1],
      member_ids: [],
    };
  }

  const adminUiState = {
    tab: 'users', // 'users' | 'permissions' | 'cohorts' | 'logs' | 'mfa'
    inviteOpen: false,
    helpOpen: false,
    loading: false,
    error: '',
    notice: '',
    users: [],
    cohorts: [],
    auditLogs: [],
    summaries: [],
    rolePermissions: [],
    rolePermDrafts: {},
    factors: [],
    searchQuery: '',
    roleFilter: 'all',
    statusFilter: 'all',
    cohortFilter: 'all',
    editingUserId: null,
    editDraft: null,
    confirmDeleteUserId: null,
    confirmDeleteCohortId: null,
    editingCohortId: null,
    cohortFormOpen: false,
    cohortFilterStatus: 'active', // 'active' | 'archived' | 'all'
    cohortSearch: '',
    cohortMemberSearch: '',
    cohortError: '',
    cohortDraft: makeEmptyCohortDraft(),
    inviteDraft: {
      email: '',
      full_name: '',
      role: 'coach',
      cohort_id: '',
      require_mfa: false,
      useOverride: false,
      unlocked_sessions_override: [1],
    },
    mfaEnrollDraft: null,
    trainerData: null,
    trainerLoading: false,
    trainerError: '',
    trainerCohortFilter: 'all',
  };

  function roleLabel(role, ar) {
    const map = ar
      ? { admin: 'مدير النظام', trainer: 'مدرّب', coach: 'كوتش متدرب', client: 'عميل' }
      : { admin: 'Admin', trainer: 'Trainer', coach: 'Coach Trainee', client: 'Client' };
    return map[role] || role;
  }

  function statusLabel(status, ar) {
    const map = ar
      ? { pending_approval: 'بانتظار الموافقة', active: 'نشط', invited: 'بانتظار القبول', suspended: 'معلّق' }
      : { pending_approval: 'Pending Approval', active: 'Active', invited: 'Invited', suspended: 'Suspended' };
    return map[status] || status;
  }

  function cohortStatusLabel(status, ar) {
    if (status === 'archived') return ar ? 'مؤرشفة' : 'Archived';
    return ar ? 'نشطة' : 'Active';
  }

  function statusBadgeClass(status) {
    if (status === 'active') return 'badge-emerald';
    if (status === 'suspended') return 'badge-rose';
    if (status === 'pending_approval') return 'badge-amber';
    return 'badge-gold';
  }

  function roleBadgeClass(role) {
    if (role === 'admin') return 'badge-dark';
    if (role === 'trainer') return 'badge-emerald';
    if (role === 'client') return 'badge-rose';
    return 'badge-gold';
  }

  function getRolePermissionRow(role) {
    const found = (adminUiState.rolePermissions || []).find((r) => r.role === role);
    if (found) return found;
    return DEFAULT_ROLE_PERMS_CLIENT[role] || DEFAULT_ROLE_PERMS_CLIENT.coach;
  }

  function syncRolePermDrafts() {
    const nextDrafts = {};
    ROLE_ORDER.forEach((role) => {
      const row = getRolePermissionRow(role);
      nextDrafts[role] = {
        use_cohort_sessions: Boolean(row.use_cohort_sessions),
        default_sessions: Array.isArray(row.default_sessions) ? [...row.default_sessions].map(Number) : [1],
      };
    });
    adminUiState.rolePermDrafts = nextDrafts;
  }

  function safeQrImgHTML(qrCode) {
    const raw = String(qrCode || '').trim();
    if (/^data:image\/(svg\+xml|png)[;,]/i.test(raw)) {
      return `<img src="${esc(raw)}" alt="TOTP QR Code" class="mfa-qr-img" />`;
    }
    if (raw.startsWith('<svg')) {
      const dataUrl = 'data:image/svg+xml;utf8,' + encodeURIComponent(raw);
      return `<img src="${esc(dataUrl)}" alt="TOTP QR Code" class="mfa-qr-img" />`;
    }
    return '';
  }

  function getCohortMap() {
    const map = {};
    adminUiState.cohorts.forEach((c) => { map[c.id] = c; });
    return map;
  }

  function getEffectiveSessionsForUser(u, cohortMap) {
    if (!u) return [1];
    if (u.status === 'suspended') return [];
    if (u.role === 'admin') return [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
    // Explicit per-user override takes precedence for all non-admin roles (trainer, coach, client)
    if (Array.isArray(u.unlocked_sessions_override)) return u.unlocked_sessions_override;
    const rp = getRolePermissionRow(u.role);
    const useCohort = rp ? Boolean(rp.use_cohort_sessions) : (u.role === 'coach');
    const c = u.cohort_id && cohortMap[u.cohort_id];
    if (useCohort && c && Array.isArray(c.unlocked_sessions)) return c.unlocked_sessions;
    if (rp && Array.isArray(rp.default_sessions)) return rp.default_sessions;
    if (u.role === 'trainer') return [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
    if (u.role === 'client') return [4, 6, 8];
    return [1];
  }

  function formatSessionsShort(arr) {
    const sorted = Array.from(new Set((arr || []).map(Number))).filter((n) => n >= 1 && n <= 10).sort((a, b) => a - b);
    if (!sorted.length) return '0/10';
    if (sorted.length === 10) return '1–10';
    return sorted.join(', ');
  }

  function renderSessionCheckboxes(selectedArr, actionName, argPrefix) {
    const set = new Set((selectedArr || []).map(Number));
    let html = '<div class="row-wrap" style="gap:6px;">';
    for (let i = 1; i <= 10; i++) {
      const on = set.has(i);
      html += `
        <button type="button" data-action="${esc(actionName)}" data-arg="${esc(argPrefix ? argPrefix : String(i))}" data-arg2="${esc(argPrefix ? String(i) : '')}"
          class="sess-check-pill ${on ? 'active' : ''}">${i}</button>
      `;
    }
    html += '</div>';
    return html;
  }

  function formatAuditSummary(log, ar) {
    const d = (log && log.details && typeof log.details === 'object') ? log.details : {};
    const cohortMap = getCohortMap();
    const cohortName = (id) => {
      if (!id) return ar ? 'بدون دفعة' : 'No cohort';
      return cohortMap[id] ? cohortMap[id].name : String(id).slice(0, 8);
    };
    const act = String(log.action || '');

    if (act === 'invite_user') {
      const parts = [ar ? `دعوة بدور ${roleLabel(d.role || 'coach', true)}` : `Invited as ${roleLabel(d.role || 'coach', false)}`];
      if (d.cohort_id) parts.push(`${ar ? 'الدفعة' : 'Cohort'}: ${cohortName(d.cohort_id)}`);
      if (d.require_mfa) parts.push('2FA');
      if (Array.isArray(d.unlocked_sessions_override)) {
        parts.push(`${ar ? 'تخصيص' : 'Override'}: [${formatSessionsShort(d.unlocked_sessions_override)}]`);
      }
      return parts.join(' • ');
    }
    if (act === 'resend_invite') {
      return ar ? 'إعادة إرسال رابط الدعوة بالبريد' : 'Re-sent email invite link';
    }
    if (act === 'approve_user') {
      return ar
        ? `الموافقة على متدرب (${roleLabel(d.role || 'coach', true)}) بمحاضرات [${formatSessionsShort(d.unlocked_sessions_override)}]`
        : `Approved trainee (${roleLabel(d.role || 'coach', false)}) with sessions [${formatSessionsShort(d.unlocked_sessions_override)}]`;
    }
    if (act === 'delete_user') {
      return ar
        ? `حذف حساب المستخدم (${roleLabel(d.previous_role || 'coach', true)})`
        : `Deleted user account (${roleLabel(d.previous_role || 'coach', false)})`;
    }
    if (act === 'create_cohort' || act === 'update_cohort') {
      const verb = act === 'create_cohort' ? (ar ? 'إنشاء دفعة' : 'Created cohort') : (ar ? 'تحديث دفعة' : 'Updated cohort');
      const parts = [`${verb}: [${formatSessionsShort(d.unlocked_sessions)}]`];
      if (d.status) parts.push(cohortStatusLabel(d.status, ar));
      if (d.trainer_name) parts.push(`${ar ? 'المدرّب' : 'Trainer'}: ${d.trainer_name}`);
      if (typeof d.member_count === 'number') parts.push(`${d.member_count} ${ar ? 'أعضاء' : 'members'}`);
      return parts.join(' • ');
    }
    if (act === 'delete_cohort') {
      return ar ? 'حذف الدفعة' : 'Deleted cohort';
    }
    if (act === 'update_role_permissions') {
      const r = d.role || log.target_email || '';
      const before = d.before || {};
      const after = d.after || {};
      const changes = [];
      PERMISSION_KEYS.forEach((pk) => {
        if (before[pk.key] !== undefined && after[pk.key] !== undefined && Boolean(before[pk.key]) !== Boolean(after[pk.key])) {
          changes.push(`${ar ? pk.arLabel : pk.enLabel}: ${after[pk.key] ? (ar ? 'ظاهر' : 'ON') : (ar ? 'مخفي' : 'OFF')}`);
        }
      });
      if (before.use_cohort_sessions !== undefined && Boolean(before.use_cohort_sessions) !== Boolean(after.use_cohort_sessions)) {
        changes.push(ar
          ? `اعتماد محاضرات الدفعة: ${after.use_cohort_sessions ? 'نعم' : 'لا'}`
          : `Inherit cohort sessions: ${after.use_cohort_sessions ? 'Yes' : 'No'}`);
      }
      if (JSON.stringify(before.default_sessions || []) !== JSON.stringify(after.default_sessions || [])) {
        changes.push(ar
          ? `المحاضرات الافتراضية: [${formatSessionsShort(after.default_sessions)}]`
          : `Default sessions: [${formatSessionsShort(after.default_sessions)}]`);
      }
      return `${roleLabel(r, ar)} — ${changes.length ? changes.join(' • ') : (ar ? 'تحديث الصلاحيات' : 'Permissions updated')}`;
    }
    if (act === 'update_tab_visibility') {
      const pk = PERMISSION_KEYS.find((x) => x.key === d.permission_key);
      const label = pk ? (ar ? pk.arLabel : pk.enLabel) : String(d.permission_key || '');
      const stateTxt = d.enabled ? (ar ? 'إظهار' : 'Shown') : (ar ? 'إخفاء' : 'Hidden');
      const roles = Array.isArray(d.updated_roles) ? d.updated_roles.map((r) => roleLabel(r, ar)).join(', ') : '';
      return `${label}: ${stateTxt}${roles ? ` (${roles})` : ''}`;
    }
    if (act === 'bootstrap_first_admin') {
      return ar ? 'ترقية أول مدير نظام عبر محرر SQL' : 'Bootstrapped initial super admin via SQL Editor';
    }
    if (act === 'update_user' && d.before && d.after) {
      const changes = [];
      if (d.before.role !== d.after.role) {
        changes.push(ar
          ? `الدور: ${roleLabel(d.before.role, true)} ← ${roleLabel(d.after.role, true)}`
          : `Role: ${roleLabel(d.before.role, false)} → ${roleLabel(d.after.role, false)}`);
      }
      if (d.before.status !== d.after.status) {
        changes.push(ar
          ? `الحالة: ${statusLabel(d.before.status, true)} ← ${statusLabel(d.after.status, true)}`
          : `Status: ${statusLabel(d.before.status, false)} → ${statusLabel(d.after.status, false)}`);
      }
      if (d.before.cohort_id !== d.after.cohort_id) {
        changes.push(ar
          ? `الدفعة: ${cohortName(d.before.cohort_id)} ← ${cohortName(d.after.cohort_id)}`
          : `Cohort: ${cohortName(d.before.cohort_id)} → ${cohortName(d.after.cohort_id)}`);
      }
      if (Boolean(d.before.require_mfa) !== Boolean(d.after.require_mfa)) {
        changes.push(d.after.require_mfa
          ? (ar ? 'تفعيل إلزام 2FA' : 'Enabled required 2FA')
          : (ar ? 'إلغاء إلزام 2FA' : 'Disabled required 2FA'));
      }
      const bOv = JSON.stringify(d.before.unlocked_sessions_override || null);
      const aOv = JSON.stringify(d.after.unlocked_sessions_override || null);
      if (bOv !== aOv) {
        changes.push(d.after.unlocked_sessions_override === null
          ? (ar ? 'إعادة التخصيص إلى افتراضي الدفعة/الدور' : 'Reset sessions to cohort/role default')
          : (ar
            ? `تخصيص المحاضرات: [${formatSessionsShort(d.after.unlocked_sessions_override)}]`
            : `Custom sessions: [${formatSessionsShort(d.after.unlocked_sessions_override)}]`));
      }
      return changes.length ? changes.join(' • ') : (ar ? 'تحديث بيانات المستخدم' : 'Updated user profile');
    }
    return JSON.stringify(d);
  }

  function sanitizeCsvCell(val) {
    let str = String(val === null || val === undefined ? '' : val);
    if (/^[=+\-@\t\r]/.test(str)) str = "'" + str;
    return `"${str.split('"').join('""')}"`;
  }

  function buildAuditLogsCsv(ar) {
    const header = ['timestamp', 'actor_email', 'action', 'target_email', 'summary', 'raw_details'];
    const rows = [header.map(sanitizeCsvCell).join(',')];
    adminUiState.auditLogs.forEach((l) => {
      rows.push([
        String(l.created_at || ''),
        String(l.actor_email || ''),
        String(l.action || ''),
        String(l.target_email || ''),
        formatAuditSummary(l, ar),
        JSON.stringify(l.details || {}),
      ].map(sanitizeCsvCell).join(','));
    });
    return rows.join('\r\n');
  }

  function renderInviteCard(ar) {
    const d = adminUiState.inviteDraft;
    const cohortOpts = [
      `<option value="">${ar ? '— بدون دفعة (جلسة 1 فقط) —' : '— No Cohort (Session 1 only) —'}</option>`,
      ...adminUiState.cohorts.map((c) => {
        const sessTxt = Array.isArray(c.unlocked_sessions) ? ` (${c.unlocked_sessions.length}/10)` : '';
        const archTxt = c.status === 'archived' ? (ar ? ' [مؤرشفة]' : ' [Archived]') : '';
        return `<option value="${esc(c.id)}" ${d.cohort_id === c.id ? 'selected' : ''}>${esc(c.name)}${esc(sessTxt)}${esc(archTxt)}</option>`;
      }),
    ].join('');

    return `
      <div class="panel-gold stack-sm animate-fade-in">
        <div class="row-between">
          <div>
            <h3 class="h3">✉️ ${ar ? 'دعوة مستخدم جديد وتعيين دوره (عبر رابط البريد فقط)' : 'Invite New User & Assign Role (Email Link Only)'}</h3>
            <p class="small muted" style="margin:2px 0 0;">${ar
              ? 'لا يقوم المدير بتعيين كلمات مرور؛ يستلم المستخدم رابط دعوة آمن لتعيين كلمة مروره بنفسه.'
              : 'Administrators never set or view passwords. Invited users set their own password via a signed email link.'}</p>
          </div>
          <button type="button" data-action="adminToggleInviteDrawer" class="btn" style="padding:4px 10px;">✕</button>
        </div>

        <div class="grid grid-3" style="gap:10px;">
          <div>
            <label class="small" style="font-weight:700;">${ar ? 'البريد الإلكتروني *' : 'Email Address *'}</label>
            <input id="admin-inv-email" type="email" class="input" data-input-action="adminInviteField" data-arg="email"
              value="${esc(d.email)}" placeholder="coach@example.com" dir="ltr" />
          </div>
          <div>
            <label class="small" style="font-weight:700;">${ar ? 'الاسم الكامل' : 'Full Name'}</label>
            <input id="admin-inv-name" type="text" class="input" data-input-action="adminInviteField" data-arg="full_name"
              value="${esc(d.full_name)}" placeholder="${ar ? 'الاسم الكامل...' : 'Full name...'}" />
          </div>
          <div>
            <label class="small" style="font-weight:700;">${ar ? 'الدور (الصلاحية)' : 'Role (RBAC)'}</label>
            <select class="input" data-change-action="adminInviteField" data-arg="role">
              <option value="coach" ${d.role === 'coach' ? 'selected' : ''}>${roleLabel('coach', ar)}</option>
              <option value="trainer" ${d.role === 'trainer' ? 'selected' : ''}>${roleLabel('trainer', ar)}</option>
              <option value="client" ${d.role === 'client' ? 'selected' : ''}>${roleLabel('client', ar)} (S4,6,8)</option>
              <option value="admin" ${d.role === 'admin' ? 'selected' : ''}>${roleLabel('admin', ar)}</option>
            </select>
          </div>
        </div>

        <div class="grid grid-2" style="gap:10px;align-items:end;">
          <div>
            <label class="small" style="font-weight:700;">${ar ? 'الدفعة (للفتح التدريجي للمحاضرات)' : 'Cohort (Drip-Unlock Group)'}</label>
            <select class="input" data-change-action="adminInviteField" data-arg="cohort_id">${cohortOpts}</select>
          </div>
          <div class="row-wrap" style="gap:12px;">
            <label class="small row-wrap" style="gap:6px;cursor:pointer;font-weight:700;">
              <input type="checkbox" data-change-action="adminInviteCheck" data-arg="require_mfa" ${d.require_mfa ? 'checked' : ''} />
              <span>🔐 ${ar ? 'إلزام 2FA' : 'Require 2FA'}</span>
            </label>
            <label class="small row-wrap" style="gap:6px;cursor:pointer;font-weight:700;">
              <input type="checkbox" data-change-action="adminInviteCheck" data-arg="useOverride" ${d.useOverride ? 'checked' : ''} />
              <span>🎛️ ${ar ? 'تخصيص المحاضرات' : 'Custom Session Override'}</span>
            </label>
          </div>
        </div>

        ${d.useOverride ? `
          <div class="panel-soft stack-sm" style="padding:10px 12px;">
            <div class="small" style="font-weight:700;">${ar ? 'المحاضرات المفتوحة لهذا المستخدم تحديداً (يتجاوز افتراضي الدفعة والدور):' : 'Per-user unlocked sessions (overrides cohort and role defaults):'}</div>
            ${renderSessionCheckboxes(d.unlocked_sessions_override, 'toggleInviteOverrideSession', '')}
          </div>
        ` : ''}

        <div class="row-between">
          <span class="small muted">${ar
            ? 'افتراضياً يتم اختيار دفعة الوصول الكامل إن وُجدت لتفادي قفل المحاضرات بالخطأ.'
            : 'Defaults to Full Access cohort when available so new coaches are not accidentally stuck on Session 1.'}</span>
          <button type="button" data-action="adminSubmitInvite" ${adminUiState.loading ? 'disabled' : ''} class="btn btn-dark">
            ✉️ ${ar ? 'إرسال رابط الدعوة' : 'Send Email Invite'}
          </button>
        </div>
      </div>
    `;
  }

  function renderUsersTab(state, accessCtx) {
    const ar = state.lang === 'ar';
    const currentUserId = accessCtx && accessCtx.profile ? accessCtx.profile.id : '';
    const cohortById = getCohortMap();
    const q = adminUiState.searchQuery.trim().toLowerCase();
    const rf = adminUiState.roleFilter;
    const sf = adminUiState.statusFilter;
    const cf = adminUiState.cohortFilter;

    const filteredUsers = adminUiState.users.filter((u) => {
      if (rf !== 'all' && u.role !== rf) return false;
      if (sf !== 'all' && u.status !== sf) return false;
      if (cf === '__none__' && u.cohort_id) return false;
      if (cf !== 'all' && cf !== '__none__' && u.cohort_id !== cf) return false;
      if (!q) return true;
      return (u.email || '').toLowerCase().includes(q) || (u.full_name || '').toLowerCase().includes(q);
    });

    return `
      <div class="stack-md">
        ${adminUiState.inviteOpen ? renderInviteCard(ar) : ''}

        <div class="admin-toolbar">
          <input type="search" class="input" style="flex:1;min-width:210px;" data-input-action="adminSearchUsers"
            value="${esc(adminUiState.searchQuery)}" placeholder="${ar ? '🔍 ابحث بالاسم أو البريد...' : '🔍 Search by name or email...'}" />

          <select class="select admin-quick-select" data-change-action="adminStatusFilter" aria-label="Status Filter">
            <option value="all" ${sf === 'all' ? 'selected' : ''}>${ar ? 'كل الحالات' : 'All Statuses'}</option>
            <option value="pending_approval" ${sf === 'pending_approval' ? 'selected' : ''}>${statusLabel('pending_approval', ar)}</option>
            <option value="active" ${sf === 'active' ? 'selected' : ''}>${statusLabel('active', ar)}</option>
            <option value="invited" ${sf === 'invited' ? 'selected' : ''}>${statusLabel('invited', ar)}</option>
            <option value="suspended" ${sf === 'suspended' ? 'selected' : ''}>${statusLabel('suspended', ar)}</option>
          </select>

          <select class="select admin-quick-select" data-change-action="adminCohortFilter" aria-label="Cohort Filter">
            <option value="all" ${cf === 'all' ? 'selected' : ''}>${ar ? 'كل الدفعات' : 'All Cohorts'}</option>
            <option value="__none__" ${cf === '__none__' ? 'selected' : ''}>${ar ? 'بدون دفعة' : 'No Cohort'}</option>
            ${adminUiState.cohorts.map((c) => (
              `<option value="${esc(c.id)}" ${cf === c.id ? 'selected' : ''}>${esc(c.name)}</option>`
            )).join('')}
          </select>

          <div class="row-wrap" style="gap:5px;">
            ${['all', 'admin', 'trainer', 'coach', 'client'].map((r) => `
              <button type="button" data-action="adminSetRoleFilter" data-arg="${r}"
                class="btn ${rf === r ? 'btn-dark' : ''}" style="padding:5px 10px;">
                ${r === 'all' ? (ar ? `الكل (${adminUiState.users.length})` : `All (${adminUiState.users.length})`) : roleLabel(r, ar)}
              </button>
            `).join('')}
          </div>
        </div>

        <div class="stack-sm">
          ${filteredUsers.length === 0 ? `<div class="panel-soft small muted">${ar ? 'لا يوجد مستخدمون مطابقون لخيارات التصفية.' : 'No matching users for the current filters.'}</div>` : ''}
          ${filteredUsers.map((u) => {
            const isSelf = u.id === currentUserId;
            const effSessions = getEffectiveSessionsForUser(u, cohortById);
            const hasOverride = Array.isArray(u.unlocked_sessions_override);
            const isEditing = adminUiState.editingUserId === u.id && adminUiState.editDraft;
            const isConfirmDel = adminUiState.confirmDeleteUserId === u.id;
            const ed = adminUiState.editDraft;
            const canQuickUnlockAll = u.role !== 'admin' && u.status !== 'suspended' && effSessions.length < 10;

            return `
              <div class="admin-user-card">
                <div class="row-between" style="gap:12px;flex-wrap:wrap;align-items:flex-start;">
                  <div class="stack-sm" style="gap:4px;min-width:240px;flex:1;">
                    <div class="row-wrap" style="gap:8px;">
                      <strong>${esc(u.full_name || u.email)}</strong>
                      ${isSelf ? `<span class="badge badge-dark">${ar ? 'أنت' : 'You'}</span>` : ''}
                      <span class="badge ${statusBadgeClass(u.status)}">${esc(statusLabel(u.status, ar))}</span>
                      <span class="badge ${effSessions.length === 10 ? 'badge-emerald' : 'badge-gold'}">${effSessions.length}/10 ${ar ? 'محاضرات' : 'sessions'}</span>
                      ${hasOverride && u.role !== 'admin' ? `<span class="badge badge-amber">${ar ? 'تخصيص فردي' : 'Override'}</span>` : ''}
                      ${u.require_mfa ? `<span class="badge badge-gold">🔐 2FA</span>` : ''}
                    </div>
                    <div class="small muted" dir="ltr" style="text-align:start;">${esc(u.email)}</div>
                    <div class="small muted">
                      ${ar ? 'المفتوح:' : 'Unlocked:'} <strong>${esc(formatSessionsShort(effSessions))}</strong>
                      ${u.last_sign_in_at ? ` • ${ar ? 'آخر دخول:' : 'Last sign-in:'} ${esc(String(u.last_sign_in_at).slice(0, 10))}` : ''}
                    </div>
                  </div>

                  <div class="row-wrap" style="gap:6px;align-items:center;">
                    <select class="select admin-quick-select" data-change-action="adminQuickRole" data-arg="${esc(u.id)}"
                      ${isSelf ? 'disabled title="' + esc(ar ? 'لا يمكنك تغيير دور حسابك الحالي' : 'Cannot change your own role') + '"' : ''} aria-label="Role">
                      <option value="coach" ${u.role === 'coach' ? 'selected' : ''}>${roleLabel('coach', ar)}</option>
                      <option value="trainer" ${u.role === 'trainer' ? 'selected' : ''}>${roleLabel('trainer', ar)}</option>
                      <option value="client" ${u.role === 'client' ? 'selected' : ''}>${roleLabel('client', ar)}</option>
                      <option value="admin" ${u.role === 'admin' ? 'selected' : ''}>${roleLabel('admin', ar)}</option>
                    </select>

                    <select class="select admin-quick-select" data-change-action="adminQuickCohort" data-arg="${esc(u.id)}" aria-label="Cohort">
                      <option value="">${ar ? '— بدون دفعة —' : '— No Cohort —'}</option>
                      ${adminUiState.cohorts.map((c) => (
                        `<option value="${esc(c.id)}" ${u.cohort_id === c.id ? 'selected' : ''}>${esc(c.name)}</option>`
                      )).join('')}
                    </select>

                    ${u.status === 'pending_approval' ? `
                      <button type="button" data-action="adminApproveUser" data-arg="${esc(u.id)}" class="btn btn-emerald" style="padding:5px 10px;">
                        ✓ ${ar ? 'موافقة (S1–8)' : 'Approve (S1–8)'}
                      </button>
                    ` : ''}

                    ${canQuickUnlockAll && u.status !== 'pending_approval' ? `
                      <button type="button" data-action="adminQuickUnlockAll" data-arg="${esc(u.id)}" class="btn btn-emerald" style="padding:5px 10px;">
                        🔓 ${ar ? 'فتح الـ 10' : 'Unlock All 10'}
                      </button>
                    ` : ''}

                    ${hasOverride && u.role !== 'admin' ? `
                      <button type="button" data-action="adminQuickResetOverride" data-arg="${esc(u.id)}" class="btn btn-cream" style="padding:5px 10px;">
                        ↻ ${ar ? 'افتراضي الدفعة/الدور' : 'Reset Default'}
                      </button>
                    ` : ''}

                    ${!isSelf ? `
                      <button type="button" data-action="adminQuickToggleStatus" data-arg="${esc(u.id)}"
                        class="btn ${u.status === 'suspended' ? 'btn-emerald' : 'btn-amber'}" style="padding:5px 10px;">
                        ${u.status === 'suspended' ? (ar ? '▶ تفعيل' : '▶ Activate') : (ar ? '⏸ تعليق' : '⏸ Suspend')}
                      </button>
                    ` : ''}

                    ${u.status === 'invited' ? `<button type="button" data-action="adminResendInvite" data-arg="${esc(u.id)}" class="btn" style="padding:5px 10px;">↻ ${ar ? 'إعادة' : 'Resend'}</button>` : ''}
                    <button type="button" data-action="adminStartEditUser" data-arg="${esc(u.id)}" class="btn btn-cream" style="padding:5px 10px;">⚙️ ${ar ? 'خيارات' : 'Edit'}</button>

                    ${!isSelf ? (isConfirmDel ? `
                      <button type="button" data-action="adminConfirmDeleteUser" data-arg="${esc(u.id)}" class="btn btn-rose" style="padding:5px 10px;">${ar ? 'تأكيد الحذف' : 'Confirm Delete'}</button>
                      <button type="button" data-action="adminCancelDeleteUser" class="btn" style="padding:5px 8px;">${ar ? 'إلغاء' : 'Cancel'}</button>
                    ` : `
                      <button type="button" data-action="adminAskDeleteUser" data-arg="${esc(u.id)}" class="btn" style="padding:5px 9px;color:#991B1B;" title="${esc(ar ? 'حذف المستخدم' : 'Delete user')}">🗑️</button>
                    `) : ''}
                  </div>
                </div>

                ${isEditing ? `
                  <div class="panel-gold stack-sm" style="margin-top:12px;padding:12px;">
                    <div class="grid grid-3" style="gap:8px;">
                      <div>
                        <label class="small" style="font-weight:700;">${ar ? 'الاسم الكامل' : 'Full Name'}</label>
                        <input type="text" class="input" data-input-action="adminEditField" data-arg="full_name" value="${esc(ed.full_name)}" />
                      </div>
                      <div>
                        <label class="small" style="font-weight:700;">${ar ? 'الدور' : 'Role'}</label>
                        <select class="input" data-change-action="adminEditField" data-arg="role">
                          <option value="coach" ${ed.role === 'coach' ? 'selected' : ''}>${roleLabel('coach', ar)}</option>
                          <option value="trainer" ${ed.role === 'trainer' ? 'selected' : ''}>${roleLabel('trainer', ar)}</option>
                          <option value="client" ${ed.role === 'client' ? 'selected' : ''}>${roleLabel('client', ar)}</option>
                          <option value="admin" ${ed.role === 'admin' ? 'selected' : ''}>${roleLabel('admin', ar)}</option>
                        </select>
                      </div>
                      <div>
                        <label class="small" style="font-weight:700;">${ar ? 'الحالة' : 'Status'}</label>
                        <select class="input" data-change-action="adminEditField" data-arg="status">
                          <option value="active" ${ed.status === 'active' ? 'selected' : ''}>${statusLabel('active', ar)}</option>
                          <option value="invited" ${ed.status === 'invited' ? 'selected' : ''}>${statusLabel('invited', ar)}</option>
                          <option value="suspended" ${ed.status === 'suspended' ? 'selected' : ''}>${statusLabel('suspended', ar)}</option>
                        </select>
                      </div>
                    </div>
                    <div class="grid grid-2" style="gap:8px;align-items:end;">
                      <div>
                        <label class="small" style="font-weight:700;">${ar ? 'الدفعة' : 'Cohort'}</label>
                        <select class="input" data-change-action="adminEditField" data-arg="cohort_id">
                          <option value="">${ar ? '— بدون دفعة —' : '— No Cohort —'}</option>
                          ${adminUiState.cohorts.map((c) => (
                            `<option value="${esc(c.id)}" ${ed.cohort_id === c.id ? 'selected' : ''}>${esc(c.name)}</option>`
                          )).join('')}
                        </select>
                      </div>
                      <div class="row-wrap" style="gap:10px;">
                        <label class="small row-wrap" style="gap:6px;cursor:pointer;font-weight:700;">
                          <input type="checkbox" data-change-action="adminEditCheck" data-arg="require_mfa" ${ed.require_mfa ? 'checked' : ''} />
                          <span>🔐 ${ar ? 'إلزام 2FA' : 'Require 2FA'}</span>
                        </label>
                        <label class="small row-wrap" style="gap:6px;cursor:pointer;font-weight:700;">
                          <input type="checkbox" data-change-action="adminEditCheck" data-arg="useOverride" ${ed.useOverride ? 'checked' : ''} />
                          <span>🎛️ ${ar ? 'تخصيص المحاضرات' : 'Custom Override'}</span>
                        </label>
                      </div>
                    </div>
                    ${ed.useOverride ? `
                      <div class="panel-soft stack-sm" style="padding:10px 12px;">
                        <div class="small muted">${ar
                          ? 'ℹ️ عند تفعيل التخصيص الفردي تُطبّق هذه المحاضرات مباشرة لهذا المستخدم (بدلاً من افتراضي الدفعة والدور) لجميع الأدوار غير المدير.'
                          : 'ℹ️ When enabled, these custom sessions override both cohort and role defaults for any non-admin role (Trainer, Coach, Client).'}</div>
                        ${renderSessionCheckboxes(ed.unlocked_sessions_override, 'toggleEditOverrideSession', '')}
                      </div>
                    ` : ''}
                    <div class="row-wrap" style="gap:8px;justify-content:flex-end;">
                      <button type="button" data-action="adminCancelEditUser" class="btn">${ar ? 'إلغاء' : 'Cancel'}</button>
                      <button type="button" data-action="adminSaveEditUser" class="btn btn-dark">💾 ${ar ? 'حفظ التعديلات' : 'Save Changes'}</button>
                    </div>
                  </div>
                ` : ''}
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }

  function renderPermissionsTab(DATA, state) {
    const ar = state.lang === 'ar';
    const nonAdminRoles = ['trainer', 'coach', 'client'];

    return `
      <div class="stack-md">
        <div class="panel-emerald small" style="font-weight:700;">
          🛡️ ${ar
            ? 'حماية الخادم (Postgres RLS): المستخدمون من غير المديرين (مدرّب، كوتش متدرب، عميل) ممنوعون نهائياً من رؤية حسابات المديرين داخل مخطط التقدم أو قائمة المشاركين.'
            : 'Server-side security (Postgres RLS): Non-admin roles (Trainer, Coach Trainee, Client) are permanently blocked from seeing Admin accounts in the Progress Chart or participant lists.'}
        </div>

        <div class="panel-soft stack-sm">
          <div>
            <h3 class="h3">🎛️ ${ar ? 'مصفوفة إظهار وإخفاء التبويبات والأوضاع حسب الدور' : 'Platform Tabs & Views Visibility Matrix'}</h3>
            <p class="small muted" style="margin:2px 0 0;">${ar
              ? 'اضغط على أي زر لإظهار أو إخفاء التبويب فوراً، أو استخدم زر الإجراء السريع للتحكم بجميع الأدوار غير المدير دفعة واحدة.'
              : 'Click any cell to toggle visibility immediately, or use the quick row action to toggle all non-admin roles at once.'}</p>
          </div>

          <div class="admin-table-wrap">
            <table class="admin-table perm-matrix-table">
              <thead>
                <tr>
                  <th>${ar ? 'التبويب / الميزة' : 'Tab / Feature'}</th>
                  ${ROLE_ORDER.map((r) => `<th style="text-align:center;">${esc(roleLabel(r, ar))}</th>`).join('')}
                  <th style="text-align:center;">${ar ? 'غير المديرين' : 'All Non-Admin'}</th>
                </tr>
              </thead>
              <tbody>
                ${PERMISSION_KEYS.map((pk) => {
                  const effRoles = pk.key === 'can_view_tools' ? ['trainer', 'coach'] : nonAdminRoles;
                  const allNonAdminOn = effRoles.every((r) => Boolean(getRolePermissionRow(r)[pk.key]));
                  return `
                    <tr>
                      <td style="min-width:220px;">
                        <div style="font-weight:800;color:var(--slate-dark);">${esc(ar ? pk.arLabel : pk.enLabel)}</div>
                        <div class="small muted">${esc(ar ? pk.arDesc : pk.enDesc)}</div>
                      </td>
                      ${ROLE_ORDER.map((r) => {
                        const row = getRolePermissionRow(r);
                        const lockedClientTools = pk.key === 'can_view_tools' && r === 'client';
                        const on = lockedClientTools ? false : Boolean(row[pk.key]);
                        const switchDisabled = pk.key === 'can_switch_view_mode' && !(row.can_view_coach_mode && row.can_view_client_mode);
                        return `
                          <td style="text-align:center;">
                            <button type="button"
                              data-action="adminToggleRolePerm"
                              data-arg="${esc(r)}"
                              data-arg2="${esc(pk.key)}"
                              ${switchDisabled || lockedClientTools || adminUiState.loading ? 'disabled' : ''}
                              class="perm-toggle-btn ${on ? 'is-on' : 'is-off'}">
                              ${lockedClientTools ? (ar ? '🔒 مقفول' : '🔒 Locked') : (on ? (ar ? '✓ ظاهر' : '✓ Shown') : (ar ? '✕ مخفي' : '✕ Hidden'))}
                            </button>
                          </td>
                        `;
                      }).join('')}
                      <td style="text-align:center;">
                        <button type="button"
                          data-action="adminBulkToggleTab"
                          data-arg="${esc(pk.key)}"
                          data-arg2="${allNonAdminOn ? '0' : '1'}"
                          ${adminUiState.loading ? 'disabled' : ''}
                          class="btn ${allNonAdminOn ? 'btn-cream' : 'btn-gold'}"
                          style="padding:5px 10px;font-size:11.5px;white-space:nowrap;">
                          ${allNonAdminOn ? (ar ? 'إخفاء للكل' : 'Hide All') : (ar ? 'إظهار للكل' : 'Show All')}
                        </button>
                      </td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>
        </div>

        <div class="panel-soft stack-sm">
          <div>
            <h3 class="h3">📚 ${ar ? 'المحاضرات الافتراضية ووراثة الدفعة لكل دور' : 'Default Sessions & Cohort Inheritance per Role'}</h3>
            <p class="small muted" style="margin:2px 0 0;">${ar
              ? 'إذا تم تفعيل «تخصيص فردي» لمستخدم محدد فإنه يتجاوز هذه الإعدادات الافتراضية.'
              : 'Individual per-user session overrides always take precedence over role defaults and cohort schedules.'}</p>
          </div>
          <div class="grid grid-2" style="gap:12px;">
            ${ROLE_ORDER.map((r) => {
              const isAdmin = r === 'admin';
              const draft = adminUiState.rolePermDrafts[r] || {
                use_cohort_sessions: Boolean(getRolePermissionRow(r).use_cohort_sessions),
                default_sessions: Array.isArray(getRolePermissionRow(r).default_sessions)
                  ? getRolePermissionRow(r).default_sessions
                  : [1],
              };
              return `
                <div class="admin-user-card stack-sm">
                  <div class="row-between">
                    <span class="badge ${roleBadgeClass(r)}">${esc(roleLabel(r, ar))}</span>
                    <span class="small muted">${isAdmin ? (ar ? 'وصول كامل دائماً' : 'Always Full Access') : `${draft.default_sessions.length}/10`}</span>
                  </div>
                  ${isAdmin ? `
                    <div class="small muted">${ar
                      ? 'مدير النظام يملك دائماً جميع المحاضرات (1–10) ورؤية كاملة لمخطط التقدم لحماية النظام.'
                      : 'Admin always retains access to Sessions 1–10 and full progress visibility.'}</div>
                    <div class="row-wrap" style="gap:4px;">
                      ${[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((i) => `<span class="badge badge-dark">${i}</span>`).join('')}
                    </div>
                  ` : `
                    <label class="small row-wrap" style="gap:6px;cursor:pointer;font-weight:700;">
                      <input type="checkbox" data-change-action="adminRolePermCohortToggle" data-arg="${esc(r)}" ${draft.use_cohort_sessions ? 'checked' : ''} />
                      <span>${ar ? 'يرث المحاضرات المفتوحة من الدفعة (Cohort) إن كان منضماً إليها' : 'Inherit unlocked sessions from assigned Cohort'}</span>
                    </label>
                    <div class="small muted">${ar ? 'المحاضرات الافتراضية (تُستخدم عند عدم وجود دفعة أو إيقاف الوراثة):' : 'Fallback default sessions:'}</div>
                    ${renderSessionCheckboxes(draft.default_sessions, 'adminToggleRoleDefaultSession', r)}
                    <div class="row-wrap" style="justify-content:flex-end;">
                      <button type="button" data-action="adminSaveRoleDefaults" data-arg="${esc(r)}" ${adminUiState.loading ? 'disabled' : ''} class="btn btn-dark" style="padding:6px 12px;">
                        💾 ${ar ? 'حفظ افتراضيات الدور' : 'Save Role Defaults'}
                      </button>
                    </div>
                  `}
                </div>
              `;
            }).join('')}
          </div>
        </div>
      </div>
    `;
  }

  function renderCohortsTab(DATA, state) {
    const ar = state.lang === 'ar';
    const cd = adminUiState.cohortDraft;
    const membersByCohort = {};
    adminUiState.users.forEach((u) => {
      if (u.cohort_id) {
        if (!membersByCohort[u.cohort_id]) membersByCohort[u.cohort_id] = [];
        membersByCohort[u.cohort_id].push(u);
      }
    });
    const summaryByUser = {};
    (adminUiState.summaries || []).forEach((s) => { summaryByUser[s.user_id] = s; });

    const q = adminUiState.cohortSearch.trim().toLowerCase();
    const sf = adminUiState.cohortFilterStatus || 'active';
    const visibleCohorts = adminUiState.cohorts.filter((c) => {
      const cStatus = c.status || 'active';
      if (sf !== 'all' && cStatus !== sf) return false;
      if (!q) return true;
      return String(c.name || '').toLowerCase().includes(q)
        || String(c.trainer_name || '').toLowerCase().includes(q)
        || String(c.notes || '').toLowerCase().includes(q);
    });

    const mq = adminUiState.cohortMemberSearch.trim().toLowerCase();
    const selectedMemberSet = new Set(Array.isArray(cd.member_ids) ? cd.member_ids : []);
    const selectableUsers = adminUiState.users.filter((u) => {
      if (u.role === 'admin' && !selectedMemberSet.has(u.id)) return false;
      if (!mq) return true;
      return String(u.full_name || '').toLowerCase().includes(mq)
        || String(u.email || '').toLowerCase().includes(mq);
    });

    const trainerSuggestions = Array.from(new Set(
      adminUiState.users
        .filter((u) => u.role === 'trainer' || u.role === 'admin')
        .map((u) => (u.full_name || u.email || '').trim())
        .filter(Boolean)
    ));

    const cohortMap = getCohortMap();
    const sessionsMeta = (DATA && Array.isArray(DATA.sessions)) ? DATA.sessions : [];
    const formVisible = Boolean(adminUiState.cohortFormOpen || adminUiState.editingCohortId);
    const unlockedSetDraft = new Set((cd.unlocked_sessions || []).map(Number));

    return `
      <div class="stack-md">
        <div class="admin-toolbar">
          <button type="button" data-action="adminToggleCohortDrawer" class="btn btn-gold">
            ${formVisible ? (ar ? '✕ إغلاق النموذج' : '✕ Close Form') : (ar ? '+ إنشاء دفعة جديدة' : '+ Create New Cohort')}
          </button>
          <input type="search" class="input" style="flex:1;min-width:190px;" data-input-action="adminSearchCohorts"
            value="${esc(adminUiState.cohortSearch)}" placeholder="${ar ? '🔍 ابحث باسم الدفعة أو المدرّب...' : '🔍 Search cohort name or trainer...'}" />
          <div class="row-wrap" style="gap:5px;">
            ${[
              { k: 'active', ar: 'النشطة', en: 'Active' },
              { k: 'archived', ar: 'المؤرشفة', en: 'Archived' },
              { k: 'all', ar: 'الكل', en: 'All' },
            ].map((f) => `
              <button type="button" data-action="adminSetCohortStatusFilter" data-arg="${f.k}"
                class="btn ${sf === f.k ? 'btn-dark' : ''}" style="padding:5px 10px;">
                ${ar ? f.ar : f.en}
              </button>
            `).join('')}
          </div>
        </div>

        ${formVisible ? `
          <div class="panel-gold stack-md animate-fade-in">
            <div class="row-between">
              <div>
                <h3 class="h3">${adminUiState.editingCohortId
                  ? (ar ? '✏️ تعديل الدفعة وتعيين الأعضاء' : '✏️ Edit Cohort & Assign Members')
                  : (ar ? '➕ إنشاء دفعة جديدة (التفاصيل + المحاضرات + الأعضاء)' : '➕ Create New Cohort (Details + Sessions + Members)')}</h3>
                <p class="small muted" style="margin:2px 0 0;">${ar
                  ? 'اضبط بيانات الدفعة والمحاضرات المفتوحة وعيّن المشاركين مباشرة من مكان واحد.'
                  : 'Configure schedule metadata, unlocked sessions, and enroll participants in one step.'}</p>
              </div>
              <button type="button" data-action="adminResetCohortForm" class="btn" style="padding:4px 10px;">✕</button>
            </div>

            ${adminUiState.cohortError ? `<div class="panel-rose small" style="font-weight:700;">✕ ${esc(adminUiState.cohortError)}</div>` : ''}

            <div class="grid grid-3" style="gap:10px;">
              <div>
                <label class="small" style="font-weight:700;">${ar ? 'اسم الدفعة *' : 'Cohort Name *'}</label>
                <input type="text" class="input" data-input-action="adminCohortField" data-arg="name" value="${esc(cd.name)}"
                  placeholder="${ar ? 'مثال: الدفعة الثالثة — ربيع 2027' : 'e.g., Cohort 03 — Spring 2027'}" />
              </div>
              <div>
                <label class="small" style="font-weight:700;">${ar ? 'المدرّب المسؤول' : 'Lead Trainer'}</label>
                <input type="text" class="input" list="admin-trainer-list" data-input-action="adminCohortField" data-arg="trainer_name"
                  value="${esc(cd.trainer_name)}" placeholder="${ar ? 'اسم المدرّب...' : 'Trainer name...'}" />
                <datalist id="admin-trainer-list">
                  ${trainerSuggestions.map((t) => `<option value="${esc(t)}"></option>`).join('')}
                </datalist>
              </div>
              <div>
                <label class="small" style="font-weight:700;">${ar ? 'الحالة' : 'Status'}</label>
                <select class="input" data-change-action="adminCohortField" data-arg="status">
                  <option value="active" ${cd.status !== 'archived' ? 'selected' : ''}>${cohortStatusLabel('active', ar)}</option>
                  <option value="archived" ${cd.status === 'archived' ? 'selected' : ''}>${cohortStatusLabel('archived', ar)}</option>
                </select>
              </div>
            </div>

            <div class="grid grid-3" style="gap:10px;">
              <div>
                <label class="small" style="font-weight:700;">${ar ? 'تاريخ البداية' : 'Start Date'}</label>
                <input type="date" class="input" data-input-action="adminCohortField" data-arg="start_date" value="${esc(cd.start_date)}" dir="ltr" />
              </div>
              <div>
                <label class="small" style="font-weight:700;">${ar ? 'تاريخ النهاية' : 'End Date'}</label>
                <input type="date" class="input" data-input-action="adminCohortField" data-arg="end_date" value="${esc(cd.end_date)}" dir="ltr" />
              </div>
              <div>
                <label class="small" style="font-weight:700;">${ar ? 'ملاحظات' : 'Notes'}</label>
                <input type="text" class="input" data-input-action="adminCohortField" data-arg="notes" value="${esc(cd.notes)}"
                  placeholder="${ar ? 'وصف اختياري للدفعة...' : 'Optional cohort notes...'}" />
              </div>
            </div>

            <div class="stack-sm">
              <div class="row-between" style="flex-wrap:wrap;gap:8px;">
                <span class="small" style="font-weight:800;">${ar ? `المحاضرات المفتوحة (${unlockedSetDraft.size}/10):` : `Unlocked Sessions (${unlockedSetDraft.size}/10):`}</span>
                <div class="row-wrap" style="gap:4px;">
                  <button type="button" data-action="adminCohortPreset" data-arg="1" class="btn" style="padding:3px 8px;">1</button>
                  <button type="button" data-action="adminCohortPreset" data-arg="1-3" class="btn" style="padding:3px 8px;">1–3</button>
                  <button type="button" data-action="adminCohortPreset" data-arg="1-6" class="btn" style="padding:3px 8px;">1–6</button>
                  <button type="button" data-action="adminCohortPreset" data-arg="1-10" class="btn" style="padding:3px 8px;">1–10</button>
                  <button type="button" data-action="adminCohortPreset" data-arg="client" class="btn" style="padding:3px 8px;">${ar ? 'عميل (4,6,8)' : 'Client (4,6,8)'}</button>
                  <button type="button" data-action="adminCohortPreset" data-arg="clear" class="btn" style="padding:3px 8px;">${ar ? 'مسح' : 'Clear'}</button>
                </div>
              </div>
              <div class="cohort-session-grid">
                ${[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => {
                  const meta = sessionsMeta.find((s) => Number(s.id) === num);
                  const title = meta ? (ar ? meta.ar : meta.en) : (ar ? `المحاضرة ${num}` : `Session ${num}`);
                  const on = unlockedSetDraft.has(num);
                  return `
                    <button type="button" data-action="toggleCohortSession" data-arg="${num}"
                      class="cohort-session-tile ${on ? 'active' : ''}">
                      <span class="tile-num">${on ? '✓ ' : ''}S${num}</span>
                      <span class="tile-title">${esc(title)}</span>
                    </button>
                  `;
                }).join('')}
              </div>
            </div>

            <div class="panel-soft stack-sm" style="padding:12px;">
              <div class="row-between" style="flex-wrap:wrap;gap:8px;">
                <div class="row-wrap" style="gap:8px;">
                  <strong class="small">${ar ? 'تعيين الأعضاء مباشرة:' : 'Assign Members Directly:'}</strong>
                  <span class="badge badge-emerald">${selectedMemberSet.size} ${ar ? 'محدّد' : 'selected'}</span>
                </div>
                <div class="row-wrap" style="gap:5px;">
                  <button type="button" data-action="adminCohortSelectUnassigned" class="btn btn-cream" style="padding:4px 9px;font-size:11.5px;">${ar ? 'تحديد غير المنضمين' : 'Select Unassigned'}</button>
                  <button type="button" data-action="adminCohortClearMembers" class="btn" style="padding:4px 9px;font-size:11.5px;">${ar ? 'إزالة الكل' : 'Clear All'}</button>
                </div>
              </div>
              <input type="search" class="input" data-input-action="adminSearchCohortMembers"
                value="${esc(adminUiState.cohortMemberSearch)}" placeholder="${ar ? '🔍 ابحث عن مشارك لإضافته...' : '🔍 Search participant to assign...'}" />
              <div class="cohort-member-list">
                ${selectableUsers.length === 0 ? `<div class="small muted" style="padding:8px;">${ar ? 'لا يوجد مشاركون مطابقون.' : 'No matching participants.'}</div>` : ''}
                ${selectableUsers.map((u) => {
                  const checked = selectedMemberSet.has(u.id);
                  const curCohort = u.cohort_id && cohortMap[u.cohort_id] ? cohortMap[u.cohort_id].name : (ar ? 'بدون دفعة' : 'Unassigned');
                  return `
                    <button type="button" data-action="adminToggleCohortMember" data-arg="${esc(u.id)}"
                      class="cohort-member-row ${checked ? 'is-selected' : ''}">
                      <span class="row-wrap" style="gap:8px;min-width:0;">
                        <span class="badge ${checked ? 'badge-emerald' : 'badge-cream'}">${checked ? '✓' : '+'}</span>
                        <span style="text-align:start;">
                          <strong class="small">${esc(u.full_name || u.email)}</strong>
                          <span class="small muted" dir="ltr" style="display:block;">${esc(u.email)}</span>
                        </span>
                      </span>
                      <span class="row-wrap" style="gap:5px;">
                        <span class="badge ${roleBadgeClass(u.role)}">${esc(roleLabel(u.role, ar))}</span>
                        <span class="small muted">${esc(curCohort)}</span>
                      </span>
                    </button>
                  `;
                }).join('')}
              </div>
            </div>

            <div class="row-wrap" style="gap:8px;justify-content:flex-end;">
              <button type="button" data-action="adminResetCohortForm" class="btn">${ar ? 'إلغاء' : 'Cancel'}</button>
              <button type="button" data-action="adminSaveCohort" ${adminUiState.loading ? 'disabled' : ''} class="btn btn-dark">
                💾 ${ar ? 'حفظ الدفعة' : 'Save Cohort'}
              </button>
            </div>
          </div>
        ` : ''}

        <div class="stack-sm">
          ${visibleCohorts.length === 0 ? `<div class="panel-soft small muted">${ar ? 'لا توجد دفعات مطابقة للتصفية الحالية.' : 'No cohorts match the current filter.'}</div>` : ''}
          ${visibleCohorts.map((c) => {
            const members = membersByCohort[c.id] || [];
            const nonAdminMembers = members.filter((m) => m.role !== 'admin');
            const avgPct = nonAdminMembers.length > 0
              ? Math.round(nonAdminMembers.reduce((acc, m) => acc + (summaryByUser[m.id] ? Number(summaryByUser[m.id].completion_pct || 0) : 0), 0) / nonAdminMembers.length)
              : 0;
            const unlocked = Array.isArray(c.unlocked_sessions) ? c.unlocked_sessions.map(Number) : [];
            const unlockedSet = new Set(unlocked);
            let nextLocked = null;
            for (let i = 1; i <= 10; i++) {
              if (!unlockedSet.has(i)) { nextLocked = i; break; }
            }
            const confirmDel = adminUiState.confirmDeleteCohortId === c.id;
            const isArchived = c.status === 'archived';
            const dateTxt = (c.start_date || c.end_date)
              ? `${c.start_date || '…'} → ${c.end_date || '…'}`
              : '';

            return `
              <div class="admin-user-card">
                <div class="row-between" style="gap:10px;flex-wrap:wrap;align-items:flex-start;">
                  <div class="stack-sm" style="gap:6px;flex:1;min-width:260px;">
                    <div class="row-wrap" style="gap:8px;">
                      <strong>${esc(c.name)}</strong>
                      <span class="badge ${isArchived ? 'badge-rose' : 'badge-emerald'}">${esc(cohortStatusLabel(c.status || 'active', ar))}</span>
                      <span class="badge badge-dark">${members.length} ${ar ? 'عضو' : 'members'}</span>
                      <span class="badge badge-gold">${unlocked.length}/10</span>
                      ${c.trainer_name ? `<span class="badge badge-cream">👤 ${esc(c.trainer_name)}</span>` : ''}
                      ${dateTxt ? `<span class="small muted" dir="ltr">📅 ${esc(dateTxt)}</span>` : ''}
                    </div>
                    ${c.notes ? `<div class="small muted">${esc(c.notes)}</div>` : ''}
                    <div class="row-wrap" style="gap:8px;align-items:center;">
                      <span class="small muted" style="min-width:110px;">${ar ? `متوسط الإنجاز: ${avgPct}%` : `Avg Completion: ${avgPct}%`}</span>
                      <div class="progress-bar-track" style="flex:1;max-width:260px;">
                        <div class="progress-bar-fill" style="width:${avgPct}%;"></div>
                      </div>
                    </div>
                    <div class="row-wrap" style="gap:4px;">
                      <span class="small muted">${ar ? 'المفتوحة:' : 'Unlocked:'}</span>
                      ${unlocked.length ? unlocked.map((s) => `<span class="badge badge-gold">S${Number(s)}</span>`).join('') : `<span class="small muted">${ar ? 'لا شيء' : 'None'}</span>`}
                    </div>
                    ${members.length > 0 ? `
                      <div class="row-wrap" style="gap:4px;">
                        ${members.slice(0, 6).map((m) => `<span class="admin-member-chip" dir="ltr">${esc(m.email)}</span>`).join('')}
                        ${members.length > 6 ? `<span class="small muted">+${members.length - 6}</span>` : ''}
                      </div>
                    ` : ''}
                  </div>
                  <div class="row-wrap" style="gap:6px;">
                    ${!isArchived && nextLocked !== null ? `
                      <button type="button" data-action="adminCohortUnlockNext" data-arg="${esc(c.id)}" class="btn btn-cream" style="padding:5px 10px;">
                        + ${ar ? `فتح محاضرة ${nextLocked}` : `Unlock S${nextLocked}`}
                      </button>
                      <button type="button" data-action="adminCohortUnlockAll" data-arg="${esc(c.id)}" class="btn btn-emerald" style="padding:5px 10px;">
                        🔓 ${ar ? 'فتح الـ 10' : 'Unlock All 10'}
                      </button>
                    ` : ''}
                    <button type="button" data-action="adminDuplicateCohort" data-arg="${esc(c.id)}" class="btn btn-cream" style="padding:5px 10px;">📋 ${ar ? 'نسخ' : 'Duplicate'}</button>
                    <button type="button" data-action="adminEditCohort" data-arg="${esc(c.id)}" class="btn btn-cream" style="padding:5px 10px;">✏️ ${ar ? 'تعديل' : 'Edit'}</button>
                    <button type="button" data-action="adminToggleCohortArchive" data-arg="${esc(c.id)}" class="btn ${isArchived ? 'btn-emerald' : 'btn-amber'}" style="padding:5px 10px;">
                      ${isArchived ? (ar ? '↺ استعادة' : '↺ Restore') : (ar ? '📦 أرشفة' : '📦 Archive')}
                    </button>
                    ${confirmDel ? `
                      <button type="button" data-action="adminConfirmDeleteCohort" data-arg="${esc(c.id)}" class="btn btn-rose" style="padding:5px 10px;">${ar ? 'تأكيد الحذف' : 'Confirm Delete'}</button>
                      <button type="button" data-action="adminCancelDeleteCohort" class="btn" style="padding:5px 8px;">${ar ? 'إلغاء' : 'Cancel'}</button>
                    ` : `
                      <button type="button" data-action="adminAskDeleteCohort" data-arg="${esc(c.id)}" class="btn" style="padding:5px 9px;color:#991B1B;">🗑️</button>
                    `}
                  </div>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }

  function renderLogsTab(state) {
    const ar = state.lang === 'ar';
    return `
      <div class="stack-sm">
        <div class="row-between panel-soft" style="padding:12px 14px;">
          <div class="small">
            🛡️ ${ar
              ? 'سجل التدقيق محمي في Postgres (Append-Only): لا يمكن تعديله أو حذفه حتى من قِبل الإدارة.'
              : 'Audit logs are strictly append-only in Postgres — updates and deletions are blocked by trigger.'}
          </div>
          <button type="button" data-action="adminExportLogsCsv" class="btn btn-cream" ${adminUiState.auditLogs.length ? '' : 'disabled'}>
            ⬇ ${ar ? 'تصدير CSV' : 'Export CSV'}
          </button>
        </div>
        <div class="admin-table-wrap">
          <table class="admin-table">
            <thead>
              <tr>
                <th>${ar ? 'التاريخ' : 'Timestamp'}</th>
                <th>${ar ? 'المنفّذ' : 'Actor'}</th>
                <th>${ar ? 'الإجراء' : 'Action'}</th>
                <th>${ar ? 'الهدف' : 'Target'}</th>
                <th>${ar ? 'الملخص' : 'Summary'}</th>
              </tr>
            </thead>
            <tbody>
              ${adminUiState.auditLogs.length === 0 ? `<tr><td colspan="5" class="muted small">${ar ? 'لا توجد سجلات بعد.' : 'No audit entries yet.'}</td></tr>` : ''}
              ${adminUiState.auditLogs.map((l) => `
                <tr>
                  <td class="small" dir="ltr" style="white-space:nowrap;">${esc(String(l.created_at || '').replace('T', ' ').slice(0, 19))}</td>
                  <td class="small" dir="ltr">${esc(l.actor_email || '')}</td>
                  <td><span class="badge badge-dark">${esc(l.action || '')}</span></td>
                  <td class="small" dir="ltr">${esc(l.target_email || '')}</td>
                  <td class="small">${esc(formatAuditSummary(l, ar))}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  function renderMfaTab(state, accessCtx) {
    const ar = state.lang === 'ar';
    const verifiedFactors = (adminUiState.factors || []).filter((f) => f.status === 'verified');
    const aal = global.SupabaseClient.getSessionAal();
    const draft = adminUiState.mfaEnrollDraft;

    return `
      <div class="stack-md">
        <div class="panel-soft stack-sm">
          <div class="row-between">
            <div>
              <h3 class="h3">🔐 ${ar ? 'التحقق الثنائي لحسابك (TOTP Authenticator)' : 'Two-Factor Authentication (TOTP 2FA)'}</h3>
              <p class="small muted" style="margin:2px 0 0;">${ar
                ? 'استخدم Google Authenticator أو 1Password أو Authy لحماية لوحة الإدارة بمستوى تحقق aal2.'
                : 'Pair Google Authenticator, 1Password, or Authy to protect your admin actions with AAL2 session verification.'}</p>
            </div>
            <span class="badge ${aal === 'aal2' ? 'badge-emerald' : 'badge-gold'}">${esc(aal.toUpperCase())}</span>
          </div>

          ${verifiedFactors.length > 0 ? `
            <div class="stack-sm">
              ${verifiedFactors.map((f) => `
                <div class="row-between panel-emerald" style="padding:10px 12px;">
                  <div>
                    <strong>✓ ${esc(f.friendly_name || 'Authenticator App')}</strong>
                    <div class="small muted">${ar ? 'حالة التحقق: مفعّل وموثق' : 'Status: Verified & Active'}</div>
                  </div>
                  ${!(accessCtx && accessCtx.profile && accessCtx.profile.require_mfa && verifiedFactors.length === 1) ? `
                    <button type="button" data-action="adminUnenrollMfa" data-arg="${esc(f.id)}" class="btn btn-rose" style="padding:5px 10px;">
                      ${ar ? 'إلغاء الربط' : 'Remove'}
                    </button>
                  ` : `<span class="small muted">${ar ? 'مفروض إجبارياً على الحساب' : 'Required by policy'}</span>`}
                </div>
              `).join('')}
            </div>
          ` : `
            <div>
              <button type="button" data-action="adminStartEnrollMfa" class="btn btn-gold">
                ➕ ${ar ? 'تفعيل المصادقة الثنائية (QR Code)' : 'Enable TOTP 2FA (Generate QR)'}
              </button>
            </div>
          `}
        </div>

        ${draft ? `
          <div class="panel-gold stack-sm" style="text-align:center;">
            <h4 class="h3">${ar ? '1. امسح رمز QR بتطبيق المصادقة' : '1. Scan QR Code with your Authenticator App'}</h4>
            <div style="display:flex;justify-content:center;padding:8px;">
              ${safeQrImgHTML(draft.totp && draft.totp.qr_code)}
            </div>
            <div class="small muted">${ar ? 'أو أدخل المفتاح السري يدوياً:' : 'Or enter setup key manually:'} <code dir="ltr" class="badge badge-dark">${esc(draft.totp && draft.totp.secret)}</code></div>
            <div class="row-wrap" style="justify-content:center;gap:8px;margin-top:8px;">
              <input id="admin-mfa-verify-code" type="text" inputmode="numeric" maxlength="6" class="input" style="max-width:180px;text-align:center;font-weight:800;letter-spacing:4px;" placeholder="000000" dir="ltr" />
              <button type="button" data-action="adminVerifyEnrollMfa" data-arg="${esc(draft.id)}" class="btn btn-dark">✓ ${ar ? 'تحقق وتفعيل' : 'Verify & Activate'}</button>
              <button type="button" data-action="adminCancelEnrollMfa" class="btn">${ar ? 'إلغاء' : 'Cancel'}</button>
            </div>
          </div>
        ` : ''}
      </div>
    `;
  }

  function renderAdminWorkspace(DATA, state, accessCtx) {
    const ar = state.lang === 'ar';
    const totalUsers = adminUiState.users.length;
    const pendingApprovals = adminUiState.users.filter((u) => u.status === 'pending_approval').length;
    const pendingInvites = adminUiState.users.filter((u) => u.status === 'invited').length;
    const cohortsCount = adminUiState.cohorts.filter((c) => (c.status || 'active') === 'active').length;
    const aal = global.SupabaseClient ? global.SupabaseClient.getSessionAal() : 'aal1';
    const has2fa = (adminUiState.factors || []).some((f) => f.status === 'verified');

    let tabHtml = '';
    if (adminUiState.tab === 'users') tabHtml = renderUsersTab(state, accessCtx);
    else if (adminUiState.tab === 'permissions') tabHtml = renderPermissionsTab(DATA, state);
    else if (adminUiState.tab === 'cohorts') tabHtml = renderCohortsTab(DATA, state);
    else if (adminUiState.tab === 'logs') tabHtml = renderLogsTab(state);
    else tabHtml = renderMfaTab(state, accessCtx);

    return `
      <section class="admin-workspace card stack-md animate-fade-in">
        <div class="row-between" style="border-bottom:1px solid var(--card-border);padding-bottom:14px;gap:12px;">
          <div>
            <h1 class="h1">🛡️ ${ar ? 'لوحة إدارة المنصة والمستخدمين' : 'Admin Console'}</h1>
            <p class="muted small" style="margin:4px 0 0;">${ar
              ? 'وصول مباشر وسهل لإدارة المستخدمين والأدوار والتبويبات والدفعات وسجلات التدقيق — مع بقاء تأملات المتدربين خاصة تماماً.'
              : 'Direct full-screen control for users, role permissions, tab visibility, cohorts, and audit logs — trainee reflections stay strictly private.'}</p>
          </div>
          <div class="row-wrap" style="gap:6px;">
            <button type="button" data-action="adminCopyBookmarkUrl" class="btn btn-cream" title="${esc(ar ? 'نسخ رابط الإدارة المباشر (?admin=1)' : 'Copy direct Admin Console URL (?admin=1)')}">🔗 ${ar ? 'رابط الإدارة' : 'Copy ?admin=1'}</button>
            <button type="button" data-action="adminToggleHelp" class="btn ${adminUiState.helpOpen ? 'btn-dark' : ''}">❓ ${ar ? 'دليل الأدوار' : 'Help'}</button>
            <button type="button" data-action="adminRefresh" class="btn btn-cream">↻ ${ar ? 'تحديث' : 'Refresh'}</button>
            <button type="button" data-action="adminToggleInviteDrawer" class="btn btn-gold">+ ${ar ? 'دعوة مستخدم' : 'Invite User'}</button>
            <button type="button" data-action="toggleAdminView" class="btn btn-dark">📚 ${ar ? 'العودة للدورة' : 'Course View'}</button>
          </div>
        </div>

        ${adminUiState.helpOpen ? `
          <div class="admin-help-box grid grid-4" style="gap:10px;">
            <div><strong>${roleLabel('admin', ar)}</strong><div class="small muted">${ar ? 'صلاحية كاملة + جميع المحاضرات (1–10) + إدارة المستخدمين والتبويبات والدفعات وسجل التدقيق.' : 'Full access + all sessions (1–10) + user, tab, cohort, and audit management.'}</div></div>
            <div><strong>${roleLabel('trainer', ar)}</strong><div class="small muted">${ar ? 'محاضراته المحدّدة + عرض نسب إنجاز غير المديرين فقط بدون التأملات الخاصة.' : 'Configured sessions + non-admin completion stats only (admins hidden).'}</div></div>
            <div><strong>${roleLabel('coach', ar)}</strong><div class="small muted">${ar ? 'يرى المحاضرات المفتوحة لدفعته أو المخصصة له فردياً من المدير.' : 'Sees sessions unlocked for their cohort or via per-user override.'}</div></div>
            <div><strong>${roleLabel('client', ar)}</strong><div class="small muted">${ar ? 'محاضرات العميل المحددة افتراضياً (4، 6، 8) أو عبر تخصيص فردي.' : 'Client-safe sessions (default 4, 6, 8) or per-user override.'}</div></div>
          </div>
        ` : ''}

        <div class="admin-kpi-grid">
          <button type="button" data-action="adminKpiClick" data-arg="all_users" class="admin-kpi-card">
            <span class="small muted">${ar ? 'إجمالي المستخدمين' : 'Total Users'}</span>
            <strong class="admin-kpi-val">${totalUsers}</strong>
          </button>
          <button type="button" data-action="adminKpiClick" data-arg="pending_approvals" class="admin-kpi-card">
            <span class="small muted">${ar ? 'طلبات بانتظار الموافقة' : 'Pending Approvals'}</span>
            <strong class="admin-kpi-val" style="color:${pendingApprovals > 0 ? '#9F1239' : '#1E2C32'};">${pendingApprovals}</strong>
          </button>
          <button type="button" data-action="adminKpiClick" data-arg="pending_invites" class="admin-kpi-card">
            <span class="small muted">${ar ? 'دعوات بانتظار القبول' : 'Pending Invites'}</span>
            <strong class="admin-kpi-val" style="color:#B45309;">${pendingInvites}</strong>
          </button>
          <button type="button" data-action="adminKpiClick" data-arg="cohorts" class="admin-kpi-card">
            <span class="small muted">${ar ? 'الدفعات النشطة' : 'Active Cohorts'}</span>
            <strong class="admin-kpi-val" style="color:#065F46;">${cohortsCount}</strong>
          </button>
        </div>

        <div class="row-wrap" style="gap:8px;border-bottom:1px solid var(--card-border);padding-bottom:10px;">
          <button type="button" data-action="adminSwitchTab" data-arg="users" class="btn ${adminUiState.tab === 'users' ? 'btn-dark' : ''}">👥 ${ar ? 'المستخدمون والأدوار' : 'Users & Roles'}</button>
          <button type="button" data-action="adminSwitchTab" data-arg="permissions" class="btn ${adminUiState.tab === 'permissions' ? 'btn-dark' : ''}">🎛️ ${ar ? 'الصلاحيات والتبويبات' : 'Roles & Tabs'}</button>
          <button type="button" data-action="adminSwitchTab" data-arg="cohorts" class="btn ${adminUiState.tab === 'cohorts' ? 'btn-dark' : ''}">🎓 ${ar ? 'الدفعات والفتح التدريجي' : 'Cohorts & Drip-Unlock'}</button>
          <button type="button" data-action="adminSwitchTab" data-arg="logs" class="btn ${adminUiState.tab === 'logs' ? 'btn-dark' : ''}">📜 ${ar ? 'سجل التدقيق' : 'Audit Logs'}</button>
          <button type="button" data-action="adminSwitchTab" data-arg="mfa" class="btn ${adminUiState.tab === 'mfa' ? 'btn-dark' : ''}">🔐 ${ar ? 'الأمان و 2FA' : 'Security & 2FA'}</button>
        </div>

        ${adminUiState.error ? `<div class="panel-rose small" style="font-weight:700;">✕ ${esc(adminUiState.error)}</div>` : ''}
        ${adminUiState.notice ? `<div class="panel-emerald small" style="font-weight:700;">✓ ${esc(adminUiState.notice)}</div>` : ''}
        ${adminUiState.loading ? `<div class="panel-gold small" style="font-weight:700;">⏳ ${ar ? 'جاري التنفيذ...' : 'Processing...'}</div>` : ''}

        ${tabHtml}
      </section>
    `;
  }

  function renderAdminModal(DATA, state, accessCtx) {
    return renderAdminWorkspace(DATA, state, accessCtx);
  }

  function renderAccountModal(DATA, state, accessCtx) {
    const ar = state.lang === 'ar';
    const closeTxt = DATA && DATA.ui && DATA.ui[state.lang] ? DATA.ui[state.lang].closeBtn : (ar ? 'إغلاق' : 'Close');
    const p = (accessCtx && accessCtx.profile) || {};
    const cohortName = p.cohorts && p.cohorts.name ? p.cohorts.name : (ar ? 'بدون دفعة' : 'No cohort assigned');
    const unlocked = (accessCtx && Array.isArray(accessCtx.unlockedSessions)) ? accessCtx.unlockedSessions : [];
    const unlockedSet = new Set(unlocked.map(Number));

    return `
      <div class="modal-panel stack-md animate-fade-in" style="max-width:520px;">
        <div class="row-between" style="border-bottom:1px solid var(--card-border);padding-bottom:12px;">
          <h2 class="h2">👤 ${ar ? 'حسابي وصلاحيات الوصول' : 'My Account & Access'}</h2>
          <button type="button" data-action="closeModal" class="btn btn-cream">${esc(closeTxt)}</button>
        </div>

        <div class="panel-soft stack-sm">
          <div class="row-between">
            <strong>${esc(p.full_name || p.email || '')}</strong>
            <span class="badge ${roleBadgeClass(accessCtx.role)}">${esc(roleLabel(accessCtx.role, ar))}</span>
          </div>
          <div class="small muted" dir="ltr" style="text-align:start;">${esc(p.email || '')}</div>
          <div class="small">${ar ? 'الدفعة:' : 'Cohort:'} <strong>${esc(cohortName)}</strong></div>
          <div class="small">${ar ? 'حالة التحقق الثنائي:' : '2FA Level:'} <span class="badge ${accessCtx.aal === 'aal2' ? 'badge-emerald' : 'badge-gold'}">${esc(String(accessCtx.aal || 'aal1').toUpperCase())}</span></div>
        </div>

        <div class="stack-sm">
          <div class="row-between">
            <strong class="small">${ar ? 'المحاضرات المفتوحة لك:' : 'Your Unlocked Sessions:'}</strong>
            <span class="badge ${unlocked.length === 10 ? 'badge-emerald' : 'badge-gold'}">${unlocked.length}/10</span>
          </div>
          <div class="row-wrap" style="gap:6px;">
            ${[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
              `<span class="badge ${unlockedSet.has(n) ? 'badge-emerald' : 'badge-rose'}">${unlockedSet.has(n) ? '' : '🔒 '}S${n}</span>`
            )).join('')}
          </div>
        </div>

        <div class="row-wrap" style="justify-content:space-between;gap:8px;padding-top:8px;border-top:1px solid var(--card-border);">
          ${accessCtx.role === 'admin' ? `
            <button type="button" data-action="toggleAdminView" class="btn btn-gold">🛡️ ${ar ? 'فتح لوحة الإدارة' : 'Open Admin Console'}</button>
          ` : '<span></span>'}
          <button type="button" data-action="signOut" class="btn btn-dark">🚪 ${ar ? 'تسجيل الخروج' : 'Sign Out'}</button>
        </div>
      </div>
    `;
  }

  function renderTrainerModal(DATA, state, accessCtx) {
    const ar = state.lang === 'ar';
    const isAdminViewer = Boolean(accessCtx && accessCtx.role === 'admin');
    const closeTxt = DATA && DATA.ui && DATA.ui[state.lang] ? DATA.ui[state.lang].closeBtn : (ar ? 'إغلاق' : 'Close');
    const td = adminUiState.trainerData;
    const sumMap = {};
    const cohortMap = {};
    let visibleProfiles = [];
    let filteredProfiles = [];
    let cohortBars = [];
    let avgPct = 0;
    let active7d = 0;
    let fullCount = 0;
    const cf = adminUiState.trainerCohortFilter || 'all';

    if (td) {
      td.summaries.forEach((s) => { sumMap[s.user_id] = s; });
      td.cohorts.forEach((c) => { cohortMap[c.id] = c; });

      // Defense-in-depth: never render admin accounts for non-admin viewers
      visibleProfiles = (td.profiles || []).filter((p) => isAdminViewer || p.role !== 'admin');
      filteredProfiles = visibleProfiles.filter((p) => {
        if (cf === 'all') return true;
        if (cf === '__none__') return !p.cohort_id;
        return p.cohort_id === cf;
      });

      const weekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
      let sumPct = 0;
      filteredProfiles.forEach((p) => {
        const s = sumMap[p.id];
        const pct = s ? Number(s.completion_pct || 0) : 0;
        sumPct += pct;
        if (pct >= 100) fullCount += 1;
        if (s && s.last_active_at && new Date(s.last_active_at).getTime() >= weekAgo) active7d += 1;
      });
      avgPct = filteredProfiles.length ? Math.round(sumPct / filteredProfiles.length) : 0;

      cohortBars = (td.cohorts || []).map((c) => {
        const mem = visibleProfiles.filter((p) => p.cohort_id === c.id);
        const cAvg = mem.length
          ? Math.round(mem.reduce((acc, p) => acc + (sumMap[p.id] ? Number(sumMap[p.id].completion_pct || 0) : 0), 0) / mem.length)
          : 0;
        return { id: c.id, name: c.name, count: mem.length, avg: cAvg };
      });
    }

    return `
      <div class="modal-panel stack-md animate-fade-in" style="max-width:960px;">
        <div class="row-between" style="border-bottom:1px solid var(--card-border);padding-bottom:14px;gap:10px;flex-wrap:wrap;">
          <div>
            <h2 class="h2">📊 ${ar ? 'تقرير تقدم الدفعات والمتدربين' : 'Cohort & Trainee Progress Overview'}</h2>
            <p class="muted small" style="margin:4px 0 0;">${ar
              ? (isAdminViewer
                ? 'يعرض نسب الإنجاز فقط حفاظاً على خصوصية تأملات المتدربين الشخصية.'
                : 'يعرض نسب إنجاز المتدربين والدفعات فقط — حسابات المديرين والتأملات الشخصية مخفية تماماً.')
              : (isAdminViewer
                ? 'Displays completion percentages & activity counts only — personal reflections remain strictly private.'
                : 'Displays trainee & cohort completion stats only — admin accounts and personal reflections are hidden.')}</p>
          </div>
          <div class="row-wrap" style="gap:6px;">
            ${td ? `
              <select class="select admin-quick-select" data-change-action="trainerCohortFilter" aria-label="Filter Cohort">
                <option value="all" ${cf === 'all' ? 'selected' : ''}>${ar ? 'كل الدفعات' : 'All Cohorts'}</option>
                <option value="__none__" ${cf === '__none__' ? 'selected' : ''}>${ar ? 'بدون دفعة' : 'No Cohort'}</option>
                ${(td.cohorts || []).map((c) => `<option value="${esc(c.id)}" ${cf === c.id ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}
              </select>
            ` : ''}
            <button type="button" data-action="trainerRefresh" class="btn btn-cream">↻ ${ar ? 'تحديث' : 'Refresh'}</button>
            <button type="button" data-action="closeModal" class="btn btn-cream">${esc(closeTxt)}</button>
          </div>
        </div>

        ${adminUiState.trainerError ? `<div class="panel-rose small">${esc(adminUiState.trainerError)}</div>` : ''}
        ${adminUiState.trainerLoading || !td ? `<div class="panel-gold small">⏳ ${ar ? 'جاري تحميل الإحصاءات...' : 'Loading cohort stats...'}</div>` : `
          <div class="admin-kpi-grid">
            <div class="admin-kpi-card" style="cursor:default;">
              <span class="small muted">${ar ? 'المشاركون الظاهرون' : 'Visible Participants'}</span>
              <strong class="admin-kpi-val">${filteredProfiles.length}</strong>
            </div>
            <div class="admin-kpi-card" style="cursor:default;">
              <span class="small muted">${ar ? 'متوسط الإنجاز' : 'Avg Completion'}</span>
              <strong class="admin-kpi-val" style="color:#065F46;">${avgPct}%</strong>
            </div>
            <div class="admin-kpi-card" style="cursor:default;">
              <span class="small muted">${ar ? 'نشطون آخر 7 أيام' : 'Active Last 7d'}</span>
              <strong class="admin-kpi-val" style="color:#B45309;">${active7d}</strong>
            </div>
            <div class="admin-kpi-card" style="cursor:default;">
              <span class="small muted">${ar ? 'أتمّوا 100%' : '100% Completed'}</span>
              <strong class="admin-kpi-val">${fullCount}</strong>
            </div>
          </div>

          ${cohortBars.length > 0 ? `
            <div class="panel-soft stack-sm" style="padding:12px 14px;">
              <strong class="small">${ar ? 'مقارنة متوسط إنجاز الدفعات' : 'Cohort Completion Comparison'}</strong>
              <div class="stack-sm">
                ${cohortBars.map((cb) => `
                  <div class="row-between" style="gap:10px;align-items:center;">
                    <span class="small" style="min-width:170px;font-weight:700;">${esc(cb.name)} <span class="muted">(${cb.count})</span></span>
                    <div class="progress-bar-track" style="flex:1;">
                      <div class="progress-bar-fill" style="width:${cb.avg}%;"></div>
                    </div>
                    <span class="badge ${cb.avg >= 70 ? 'badge-emerald' : 'badge-gold'}" style="min-width:48px;justify-content:center;">${cb.avg}%</span>
                  </div>
                `).join('')}
              </div>
            </div>
          ` : ''}

          <div class="admin-table-wrap">
            <table class="admin-table">
              <thead>
                <tr>
                  <th>${ar ? 'المتدرب' : 'Participant'}</th>
                  <th>${ar ? 'الدور' : 'Role'}</th>
                  <th>${ar ? 'الدفعة' : 'Cohort'}</th>
                  <th>${ar ? 'نسبة الإنجاز' : 'Completion'}</th>
                  <th>${ar ? 'المحاضرات المكتملة' : 'Completed Sessions'}</th>
                  <th>${ar ? 'التفاعلات المحفوظة' : 'Saved Inputs'}</th>
                  <th>${ar ? 'آخر نشاط' : 'Last Active'}</th>
                </tr>
              </thead>
              <tbody>
                ${filteredProfiles.length === 0 ? `<tr><td colspan="7" class="muted small">${ar ? 'لا يوجد مشاركون مطابقون لهذه التصفية.' : 'No participants match the current filter.'}</td></tr>` : ''}
                ${filteredProfiles.map((p) => {
                  const s = sumMap[p.id];
                  const c = p.cohort_id && cohortMap[p.cohort_id] ? cohortMap[p.cohort_id].name : '—';
                  const pct = s ? Number(s.completion_pct || 0) : 0;
                  const doneSess = s && Array.isArray(s.completed_sessions) ? s.completed_sessions : [];
                  return `
                    <tr>
                      <td>
                        <div style="font-weight:700;">${esc(p.full_name || p.email)}</div>
                        <div class="small muted" dir="ltr">${esc(p.email)}</div>
                      </td>
                      <td><span class="badge ${roleBadgeClass(p.role)}">${esc(roleLabel(p.role, ar))}</span></td>
                      <td class="small">${esc(c)}</td>
                      <td style="min-width:130px;">
                        <div class="row-wrap" style="gap:6px;align-items:center;flex-wrap:nowrap;">
                          <div class="progress-bar-track" style="flex:1;min-width:54px;">
                            <div class="progress-bar-fill" style="width:${pct}%;"></div>
                          </div>
                          <span class="badge ${pct >= 70 ? 'badge-emerald' : 'badge-gold'}">${pct}%</span>
                        </div>
                      </td>
                      <td class="small">${doneSess.length ? doneSess.map((n) => `S${Number(n)}`).join(', ') : '—'}</td>
                      <td class="small">${s ? Number(s.answers_count || 0) : 0}</td>
                      <td class="small muted" dir="ltr">${s && s.last_active_at ? esc(String(s.last_active_at).slice(0, 10)) : '—'}</td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>
        `}
      </div>
    `;
  }

  async function loadAdminOverview() {
    adminUiState.loading = true;
    adminUiState.error = '';
    try {
      const [overview, factors] = await Promise.all([
        global.SupabaseClient.callAdminApi('list_overview', {}),
        global.SupabaseClient.listMfaFactors().catch(() => []),
      ]);
      adminUiState.users = overview.users || [];
      adminUiState.cohorts = overview.cohorts || [];
      adminUiState.auditLogs = overview.auditLogs || [];
      adminUiState.summaries = overview.summaries || [];
      adminUiState.rolePermissions = overview.rolePermissions || [];
      adminUiState.factors = factors;
      syncRolePermDrafts();

      if (!adminUiState.inviteDraft.cohort_id && adminUiState.cohorts.length > 0) {
        const fullCohort = adminUiState.cohorts.find((c) => Array.isArray(c.unlocked_sessions) && c.unlocked_sessions.length === 10 && (c.status || 'active') === 'active');
        adminUiState.inviteDraft.cohort_id = (fullCohort || adminUiState.cohorts[0]).id;
      }
    } catch (e) {
      adminUiState.error = e.message || 'Failed to load admin overview.';
    } finally {
      adminUiState.loading = false;
    }
  }

  async function loadTrainerOverview(viewerRole) {
    adminUiState.trainerLoading = true;
    adminUiState.trainerError = '';
    try {
      adminUiState.trainerData = await global.SupabaseClient.fetchTrainerCohortProgress(viewerRole);
    } catch (e) {
      adminUiState.trainerError = e.message || 'Failed to load cohort progress.';
    } finally {
      adminUiState.trainerLoading = false;
    }
  }

  function toggleInArray(arr, num) {
    const n = Number(num);
    const set = new Set((arr || []).map(Number));
    if (set.has(n)) set.delete(n);
    else set.add(n);
    return Array.from(set).sort((a, b) => a - b);
  }

  function toggleStringInArray(arr, val) {
    const s = String(val);
    const set = new Set((arr || []).map(String));
    if (set.has(s)) set.delete(s);
    else set.add(s);
    return Array.from(set);
  }

  global.AdminPanelUI = {
    state: adminUiState,
    PERMISSION_KEYS,
    DEFAULT_ROLE_PERMS_CLIENT,
    makeEmptyCohortDraft,
    getRolePermissionRow,
    safeQrImgHTML,
    roleLabel,
    statusLabel,
    formatAuditSummary,
    buildAuditLogsCsv,
    loadAdminOverview,
    loadTrainerOverview,
    renderAdminWorkspace,
    renderAdminModal,
    renderAccountModal,
    renderTrainerModal,
    toggleInArray,
    toggleStringInArray,
  };
})(window);
