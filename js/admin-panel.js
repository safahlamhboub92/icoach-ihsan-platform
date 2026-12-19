(function (global) {
  'use strict';

  const esc = (v) => global.Security.escapeHTML(v);

  const adminUiState = {
    tab: 'users', // 'users' | 'cohorts' | 'logs' | 'mfa'
    loading: false,
    error: '',
    notice: '',
    users: [],
    cohorts: [],
    auditLogs: [],
    summaries: [],
    factors: [],
    searchQuery: '',
    roleFilter: 'all',
    editingUserId: null,
    editDraft: null,
    confirmDeleteUserId: null,
    confirmDeleteCohortId: null,
    editingCohortId: null,
    cohortDraft: { name: '', notes: '', unlocked_sessions: [1] },
    inviteDraft: {
      email: '',
      full_name: '',
      role: 'coach',
      cohort_id: '',
      require_mfa: false,
      useOverride: false,
      unlocked_sessions_override: [1],
    },
    mfaEnrollDraft: null, // { id, qr_code, secret, uri }
    trainerData: null,
    trainerLoading: false,
    trainerError: '',
  };

  function roleLabel(role, ar) {
    const map = ar
      ? { admin: 'مدير النظام', trainer: 'مدرّب', coach: 'كوتش متدرب', client: 'عميل' }
      : { admin: 'Admin', trainer: 'Trainer', coach: 'Coach Trainee', client: 'Client' };
    return map[role] || role;
  }

  function statusLabel(status, ar) {
    const map = ar
      ? { active: 'نشط', invited: 'بانتظار القبول', suspended: 'معلّق' }
      : { active: 'Active', invited: 'Invited', suspended: 'Suspended' };
    return map[status] || status;
  }

  function statusBadgeClass(status) {
    if (status === 'active') return 'badge-emerald';
    if (status === 'suspended') return 'badge-rose';
    return 'badge-gold';
  }

  function roleBadgeClass(role) {
    if (role === 'admin') return 'badge-dark';
    if (role === 'trainer') return 'badge-emerald';
    if (role === 'client') return 'badge-rose';
    return 'badge-gold';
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

  function renderSessionCheckboxes(selectedArr, actionName, argPrefix) {
    const set = new Set((selectedArr || []).map(Number));
    let html = '<div class="row-wrap" style="gap:6px;">';
    for (let i = 1; i <= 10; i++) {
      const on = set.has(i);
      html += `
        <button type="button" data-action="${esc(actionName)}" data-arg="${esc(String(i))}" data-arg2="${esc(argPrefix || '')}"
          class="sess-check-pill ${on ? 'active' : ''}">${i}</button>
      `;
    }
    html += '</div>';
    return html;
  }

  function renderUsersTab(state) {
    const ar = state.lang === 'ar';
    const d = adminUiState.inviteDraft;
    const cohortOpts = [
      `<option value="">${ar ? '— بدون دفعة (جلسة 1 فقط) —' : '— No Cohort (Session 1 only) —'}</option>`,
      ...adminUiState.cohorts.map((c) => (
        `<option value="${esc(c.id)}" ${d.cohort_id === c.id ? 'selected' : ''}>${esc(c.name)}</option>`
      )),
    ].join('');

    const q = adminUiState.searchQuery.trim().toLowerCase();
    const rf = adminUiState.roleFilter;
    const filteredUsers = adminUiState.users.filter((u) => {
      if (rf !== 'all' && u.role !== rf) return false;
      if (!q) return true;
      return (u.email || '').toLowerCase().includes(q) || (u.full_name || '').toLowerCase().includes(q);
    });

    const cohortById = {};
    adminUiState.cohorts.forEach((c) => { cohortById[c.id] = c; });

    return `
      <div class="stack-md">
        <div class="panel-soft stack-sm">
          <div class="row-between">
            <div>
              <h3 class="h3">✉️ ${ar ? 'دعوة مستخدم جديد وتعيين دوره (عبر رابط البريد فقط)' : 'Invite New User & Assign Role (Email Link Only)'}</h3>
              <p class="small muted" style="margin:2px 0 0;">${ar
                ? 'لا يقوم المدير بتعيين كلمات مرور؛ يستلم المستخدم رابط دعوة آمن لتعيين كلمة مروره بنفسه.'
                : 'Administrators never set or view passwords. Invited users set their own password via a signed email link.'}</p>
            </div>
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
                <span>🔐 ${ar ? 'إلزام التحقق الثنائي (2FA)' : 'Require 2FA (MFA)'}</span>
              </label>
              <label class="small row-wrap" style="gap:6px;cursor:pointer;font-weight:700;">
                <input type="checkbox" data-change-action="adminInviteCheck" data-arg="useOverride" ${d.useOverride ? 'checked' : ''} />
                <span>🎛️ ${ar ? 'تخصيص المحاضرات لهذا المستخدم' : 'Custom Session Override'}</span>
              </label>
            </div>
          </div>

          ${d.useOverride ? `
            <div class="panel-gold stack-sm" style="padding:10px 12px;">
              <div class="small" style="font-weight:700;">${ar ? 'المحاضرات المفتوحة لهذا المستخدم تحديداً (تتجاوز إعداد الدفعة):' : 'Per-user unlocked sessions (overrides cohort schedule):'}</div>
              ${renderSessionCheckboxes(d.unlocked_sessions_override, 'toggleInviteOverrideSession', '')}
            </div>
          ` : ''}

          <div class="row-between">
            <span class="small muted">${ar ? 'الأدوار: المدير (كامل)، المدرب (المناهج + إحصاءات الدفعة)، الكوتش (حسب الدفعة)، العميل (الجلسات 4 و6 و8 بوضع العميل).' : 'Roles: Admin (full), Trainer (all content + cohort stats), Coach (cohort drip-unlock), Client (Sessions 4, 6, 8 in Client View).'}</span>
            <button type="button" data-action="adminSubmitInvite" ${adminUiState.loading ? 'disabled' : ''} class="btn btn-gold">
              ✉️ ${ar ? 'إرسال رابط الدعوة' : 'Send Email Invite'}
            </button>
          </div>
        </div>

        <div class="row-between" style="gap:10px;flex-wrap:wrap;">
          <input type="search" class="input" style="max-width:300px;" data-input-action="adminSearchUsers"
            value="${esc(adminUiState.searchQuery)}" placeholder="${ar ? '🔍 ابحث بالاسم أو البريد...' : '🔍 Search by name or email...'}" />
          <div class="row-wrap" style="gap:6px;">
            ${['all', 'admin', 'trainer', 'coach', 'client'].map((r) => `
              <button type="button" data-action="adminSetRoleFilter" data-arg="${r}"
                class="btn ${adminUiState.roleFilter === r ? 'btn-dark' : ''}" style="padding:5px 10px;">
                ${r === 'all' ? (ar ? `الكل (${adminUiState.users.length})` : `All (${adminUiState.users.length})`) : roleLabel(r, ar)}
              </button>
            `).join('')}
          </div>
        </div>

        <div class="stack-sm">
          ${filteredUsers.length === 0 ? `<div class="panel-soft small muted">${ar ? 'لا يوجد مستخدمون مطابقون.' : 'No matching users found.'}</div>` : ''}
          ${filteredUsers.map((u) => {
            const cName = u.cohort_id && cohortById[u.cohort_id] ? cohortById[u.cohort_id].name : (ar ? 'بدون دفعة' : 'No cohort');
            const isEditing = adminUiState.editingUserId === u.id && adminUiState.editDraft;
            const isConfirmDel = adminUiState.confirmDeleteUserId === u.id;
            const ed = adminUiState.editDraft;
            return `
              <div class="admin-user-card">
                <div class="row-between" style="gap:10px;flex-wrap:wrap;">
                  <div class="stack-sm" style="gap:4px;">
                    <div class="row-wrap" style="gap:8px;">
                      <strong>${esc(u.full_name || u.email)}</strong>
                      <span class="badge ${roleBadgeClass(u.role)}">${esc(roleLabel(u.role, ar))}</span>
                      <span class="badge ${statusBadgeClass(u.status)}">${esc(statusLabel(u.status, ar))}</span>
                      ${u.require_mfa ? `<span class="badge badge-gold">🔐 2FA</span>` : ''}
                    </div>
                    <div class="small muted" dir="ltr" style="text-align:start;">${esc(u.email)}</div>
                    <div class="small muted">
                      ${ar ? 'الدفعة:' : 'Cohort:'} <strong>${esc(cName)}</strong>
                      ${Array.isArray(u.unlocked_sessions_override) ? ` • ${ar ? 'تخصيص المحاضرات:' : 'Override:'} [${u.unlocked_sessions_override.join(', ')}]` : ''}
                      ${u.last_sign_in_at ? ` • ${ar ? 'آخر دخول:' : 'Last sign-in:'} ${esc(String(u.last_sign_in_at).slice(0, 10))}` : ''}
                    </div>
                  </div>
                  <div class="row-wrap" style="gap:6px;">
                    ${u.status === 'invited' ? `<button type="button" data-action="adminResendInvite" data-arg="${esc(u.id)}" class="btn" style="padding:5px 10px;">↻ ${ar ? 'إعادة الدعوة' : 'Resend'}</button>` : ''}
                    <button type="button" data-action="adminStartEditUser" data-arg="${esc(u.id)}" class="btn btn-cream" style="padding:5px 10px;">✏️ ${ar ? 'تعديل' : 'Edit'}</button>
                    ${isConfirmDel ? `
                      <button type="button" data-action="adminConfirmDeleteUser" data-arg="${esc(u.id)}" class="btn btn-rose" style="padding:5px 10px;">${ar ? 'تأكيد الحذف' : 'Confirm Delete'}</button>
                      <button type="button" data-action="adminCancelDeleteUser" class="btn" style="padding:5px 8px;">${ar ? 'إلغاء' : 'Cancel'}</button>
                    ` : `
                      <button type="button" data-action="adminAskDeleteUser" data-arg="${esc(u.id)}" class="btn" style="padding:5px 10px;color:#991B1B;">🗑️</button>
                    `}
                  </div>
                </div>

                ${isEditing ? `
                  <div class="panel-gold stack-sm" style="margin-top:12px;padding:12px;">
                    <div class="grid grid-3" style="gap:8px;">
                      <div>
                        <label class="small" style="font-weight:700;">${ar ? 'الاسم' : 'Full Name'}</label>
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
                    ${ed.useOverride ? renderSessionCheckboxes(ed.unlocked_sessions_override, 'toggleEditOverrideSession', '') : ''}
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

  function renderCohortsTab(state) {
    const ar = state.lang === 'ar';
    const cd = adminUiState.cohortDraft;
    const countByCohort = {};
    adminUiState.users.forEach((u) => {
      if (u.cohort_id) countByCohort[u.cohort_id] = (countByCohort[u.cohort_id] || 0) + 1;
    });

    return `
      <div class="stack-md">
        <div class="panel-soft stack-sm">
          <h3 class="h3">${adminUiState.editingCohortId
            ? (ar ? '✏️ تعديل دفعة وفتح المحاضرات' : '✏️ Edit Cohort & Drip-Unlock')
            : (ar ? '➕ إنشاء دفعة جديدة (التحكم بالفتح التدريجي)' : '➕ Create New Cohort (Drip-Unlock Schedule)')}</h3>
          <div class="grid grid-2" style="gap:10px;">
            <div>
              <label class="small" style="font-weight:700;">${ar ? 'اسم الدفعة *' : 'Cohort Name *'}</label>
              <input type="text" class="input" data-input-action="adminCohortField" data-arg="name" value="${esc(cd.name)}"
                placeholder="${ar ? 'مثال: الدفعة الثالثة — ربيع 2027' : 'e.g., Cohort 03 — Spring 2027'}" />
            </div>
            <div>
              <label class="small" style="font-weight:700;">${ar ? 'ملاحظات' : 'Notes'}</label>
              <input type="text" class="input" data-input-action="adminCohortField" data-arg="notes" value="${esc(cd.notes)}"
                placeholder="${ar ? 'وصف اختياري للدفعة...' : 'Optional cohort notes...'}" />
            </div>
          </div>

          <div class="stack-sm">
            <div class="row-between">
              <span class="small" style="font-weight:700;">${ar ? 'المحاضرات المفتوحة لهذه الدفعة (تُطبّق فوراً عبر RLS):' : 'Unlocked Sessions (enforced server-side via Postgres RLS):'}</span>
              <div class="row-wrap" style="gap:4px;">
                <button type="button" data-action="adminCohortPreset" data-arg="1" class="btn" style="padding:3px 8px;">1</button>
                <button type="button" data-action="adminCohortPreset" data-arg="1-3" class="btn" style="padding:3px 8px;">1–3</button>
                <button type="button" data-action="adminCohortPreset" data-arg="1-6" class="btn" style="padding:3px 8px;">1–6</button>
                <button type="button" data-action="adminCohortPreset" data-arg="1-10" class="btn" style="padding:3px 8px;">1–10</button>
              </div>
            </div>
            ${renderSessionCheckboxes(cd.unlocked_sessions, 'toggleCohortSession', '')}
          </div>

          <div class="row-wrap" style="gap:8px;justify-content:flex-end;">
            ${adminUiState.editingCohortId ? `<button type="button" data-action="adminResetCohortForm" class="btn">${ar ? 'إلغاء التعديل' : 'Cancel Edit'}</button>` : ''}
            <button type="button" data-action="adminSaveCohort" class="btn btn-gold">💾 ${ar ? 'حفظ الدفعة' : 'Save Cohort'}</button>
          </div>
        </div>

        <div class="stack-sm">
          ${adminUiState.cohorts.map((c) => {
            const members = countByCohort[c.id] || 0;
            const confirmDel = adminUiState.confirmDeleteCohortId === c.id;
            return `
              <div class="admin-user-card">
                <div class="row-between" style="gap:10px;flex-wrap:wrap;">
                  <div>
                    <div class="row-wrap" style="gap:8px;">
                      <strong>${esc(c.name)}</strong>
                      <span class="badge badge-emerald">${members} ${ar ? 'عضو' : 'members'}</span>
                    </div>
                    ${c.notes ? `<div class="small muted" style="margin-top:2px;">${esc(c.notes)}</div>` : ''}
                    <div class="row-wrap" style="gap:4px;margin-top:6px;">
                      <span class="small muted">${ar ? 'المحاضرات المفتوحة:' : 'Unlocked:'}</span>
                      ${(c.unlocked_sessions || []).map((s) => `<span class="badge badge-gold">S${Number(s)}</span>`).join('')}
                    </div>
                  </div>
                  <div class="row-wrap" style="gap:6px;">
                    <button type="button" data-action="adminEditCohort" data-arg="${esc(c.id)}" class="btn btn-cream" style="padding:5px 10px;">✏️ ${ar ? 'تعديل' : 'Edit'}</button>
                    ${confirmDel ? `
                      <button type="button" data-action="adminConfirmDeleteCohort" data-arg="${esc(c.id)}" class="btn btn-rose" style="padding:5px 10px;">${ar ? 'تأكيد الحذف' : 'Confirm Delete'}</button>
                      <button type="button" data-action="adminCancelDeleteCohort" class="btn" style="padding:5px 8px;">${ar ? 'إلغاء' : 'Cancel'}</button>
                    ` : `
                      <button type="button" data-action="adminAskDeleteCohort" data-arg="${esc(c.id)}" class="btn" style="padding:5px 10px;color:#991B1B;">🗑️</button>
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
        <div class="panel-soft small">
          🛡️ ${ar
            ? 'سجل التدقيق محمي بقاعدة بيانات Postgres (Append-Only): لا يمكن تعديله أو حذفه حتى من داخل الإدارة.'
            : 'Audit logs are strictly append-only in Postgres—modifications or deletions are blocked by database trigger.'}
        </div>
        <div class="admin-table-wrap">
          <table class="admin-table">
            <thead>
              <tr>
                <th>${ar ? 'التاريخ' : 'Timestamp'}</th>
                <th>${ar ? 'المنفّذ' : 'Actor'}</th>
                <th>${ar ? 'الإجراء' : 'Action'}</th>
                <th>${ar ? 'الهدف' : 'Target'}</th>
                <th>${ar ? 'التفاصيل' : 'Details'}</th>
              </tr>
            </thead>
            <tbody>
              ${adminUiState.auditLogs.length === 0 ? `<tr><td colspan="5" class="muted small">${ar ? 'لا توجد سجلات بعد.' : 'No audit entries yet.'}</td></tr>` : ''}
              ${adminUiState.auditLogs.map((l) => `
                <tr>
                  <td class="small" dir="ltr">${esc(String(l.created_at || '').replace('T', ' ').slice(0, 19))}</td>
                  <td class="small" dir="ltr">${esc(l.actor_email || '')}</td>
                  <td><span class="badge badge-dark">${esc(l.action || '')}</span></td>
                  <td class="small" dir="ltr">${esc(l.target_email || '')}</td>
                  <td class="small muted" dir="ltr" style="max-width:260px;overflow:hidden;text-overflow:ellipsis;">${esc(JSON.stringify(l.details || {}))}</td>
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

  function renderAdminModal(DATA, state, accessCtx) {
    const ar = state.lang === 'ar';
    const closeTxt = DATA && DATA.ui && DATA.ui[state.lang] ? DATA.ui[state.lang].closeBtn : (ar ? 'إغلاق' : 'Close');
    let tabHtml = '';
    if (adminUiState.tab === 'users') tabHtml = renderUsersTab(state);
    else if (adminUiState.tab === 'cohorts') tabHtml = renderCohortsTab(state);
    else if (adminUiState.tab === 'logs') tabHtml = renderLogsTab(state);
    else tabHtml = renderMfaTab(state, accessCtx);

    return `
      <div class="modal-panel stack-md animate-fade-in" style="max-width:980px;">
        <div class="row-between" style="border-bottom:1px solid var(--card-border);padding-bottom:14px;">
          <div>
            <h2 class="h2">🛡️ ${ar ? 'لوحة إدارة المنصة والمستخدمين (Admin Panel)' : 'Platform Admin & RBAC Control Panel'}</h2>
            <p class="muted small" style="margin:4px 0 0;">${ar
              ? 'إدارة المستخدمين والأدوار، جدولة الفتح التدريجي للدفعات، وسجلات التدقيق الآمنة — بدون الاطلاع على تأملات المتدربين الخاصة.'
              : 'Manage invited users & roles, cohort drip-unlock schedules, immutable audit logs, and 2FA — private trainee reflections remain isolated.'}</p>
          </div>
          <div class="row-wrap" style="gap:6px;">
            <button type="button" data-action="adminRefresh" class="btn btn-cream">↻ ${ar ? 'تحديث' : 'Refresh'}</button>
            <button type="button" data-action="closeModal" class="btn btn-cream">${esc(closeTxt)}</button>
          </div>
        </div>

        <div class="row-wrap" style="gap:8px;border-bottom:1px solid var(--card-border);padding-bottom:10px;">
          <button type="button" data-action="adminSwitchTab" data-arg="users" class="btn ${adminUiState.tab === 'users' ? 'btn-dark' : ''}">👥 ${ar ? 'المستخدمون والأدوار' : 'Users & Roles'}</button>
          <button type="button" data-action="adminSwitchTab" data-arg="cohorts" class="btn ${adminUiState.tab === 'cohorts' ? 'btn-dark' : ''}">🎓 ${ar ? 'الدفعات والفتح التدريجي' : 'Cohorts & Drip-Unlock'}</button>
          <button type="button" data-action="adminSwitchTab" data-arg="logs" class="btn ${adminUiState.tab === 'logs' ? 'btn-dark' : ''}">📜 ${ar ? 'سجل التدقيق' : 'Audit Logs'}</button>
          <button type="button" data-action="adminSwitchTab" data-arg="mfa" class="btn ${adminUiState.tab === 'mfa' ? 'btn-dark' : ''}">🔐 ${ar ? 'الأمان و 2FA' : 'Security & 2FA'}</button>
        </div>

        ${adminUiState.error ? `<div class="panel-rose small" style="font-weight:700;">✕ ${esc(adminUiState.error)}</div>` : ''}
        ${adminUiState.notice ? `<div class="panel-emerald small" style="font-weight:700;">✓ ${esc(adminUiState.notice)}</div>` : ''}
        ${adminUiState.loading ? `<div class="panel-gold small" style="font-weight:700;">⏳ ${ar ? 'جاري التنفيذ...' : 'Processing...'}</div>` : ''}

        ${tabHtml}
      </div>
    `;
  }

  function renderTrainerModal(DATA, state) {
    const ar = state.lang === 'ar';
    const closeTxt = DATA && DATA.ui && DATA.ui[state.lang] ? DATA.ui[state.lang].closeBtn : (ar ? 'إغلاق' : 'Close');
    const td = adminUiState.trainerData;
    const sumMap = {};
    const cohortMap = {};
    if (td) {
      td.summaries.forEach((s) => { sumMap[s.user_id] = s; });
      td.cohorts.forEach((c) => { cohortMap[c.id] = c; });
    }

    return `
      <div class="modal-panel stack-md animate-fade-in" style="max-width:920px;">
        <div class="row-between" style="border-bottom:1px solid var(--card-border);padding-bottom:14px;">
          <div>
            <h2 class="h2">📊 ${ar ? 'تقرير تقدم الدفعات والمتدربين' : 'Cohort & Trainee Progress Overview'}</h2>
            <p class="muted small" style="margin:4px 0 0;">${ar
              ? 'يعرض نسب الإنجاز فقط حفاظاً على خصوصية تأملات المتدربين الشخصية.'
              : 'Displays completion percentages & activity counts only — personal reflections remain strictly private.'}</p>
          </div>
          <div class="row-wrap" style="gap:6px;">
            <button type="button" data-action="trainerRefresh" class="btn btn-cream">↻ ${ar ? 'تحديث' : 'Refresh'}</button>
            <button type="button" data-action="closeModal" class="btn btn-cream">${esc(closeTxt)}</button>
          </div>
        </div>

        ${adminUiState.trainerError ? `<div class="panel-rose small">${esc(adminUiState.trainerError)}</div>` : ''}
        ${adminUiState.trainerLoading || !td ? `<div class="panel-gold small">⏳ ${ar ? 'جاري تحميل الإحصاءات...' : 'Loading cohort stats...'}</div>` : `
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
                ${td.profiles.map((p) => {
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
                      <td><span class="badge ${pct >= 70 ? 'badge-emerald' : 'badge-gold'}">${pct}%</span></td>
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
      adminUiState.factors = factors;
    } catch (e) {
      adminUiState.error = e.message || 'Failed to load admin overview.';
    } finally {
      adminUiState.loading = false;
    }
  }

  async function loadTrainerOverview() {
    adminUiState.trainerLoading = true;
    adminUiState.trainerError = '';
    try {
      adminUiState.trainerData = await global.SupabaseClient.fetchTrainerCohortProgress();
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

  global.AdminPanelUI = {
    state: adminUiState,
    safeQrImgHTML,
    roleLabel,
    statusLabel,
    loadAdminOverview,
    loadTrainerOverview,
    renderAdminModal,
    renderTrainerModal,
    toggleInArray,
  };
})(window);
