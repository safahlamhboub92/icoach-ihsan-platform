(function (global) {
  'use strict';

  const SESSION_KEY = 'icoach_sb_session_v1';
  let pendingFlow = null; // null | 'invite' | 'recovery' | 'magiclink'
  let authUrlError = '';

  function getCfg() {
    return global.ICOACH_SUPABASE || { enabled: false, url: '', publishableKey: '', functionName: 'admin-api' };
  }

  function decodeJwtPayload(token) {
    try {
      const parts = String(token || '').split('.');
      if (parts.length !== 3) return {};
      const b64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
      const pad = b64.length % 4 === 0 ? '' : '='.repeat(4 - (b64.length % 4));
      return JSON.parse(atob(b64 + pad));
    } catch (e) {
      return {};
    }
  }

  function readSession() {
    try {
      const raw = sessionStorage.getItem(SESSION_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      return parsed && parsed.access_token ? parsed : null;
    } catch (e) {
      return null;
    }
  }

  function writeSession(sess) {
    try {
      if (!sess || !sess.access_token) {
        sessionStorage.removeItem(SESSION_KEY);
        return;
      }
      const payload = decodeJwtPayload(sess.access_token);
      const expiresAt = sess.expires_at || payload.exp || Math.floor(Date.now() / 1000) + 3600;
      sessionStorage.setItem(SESSION_KEY, JSON.stringify({
        access_token: sess.access_token,
        refresh_token: sess.refresh_token || '',
        expires_at: expiresAt,
        user: sess.user || null,
      }));
    } catch (e) {
      // Ignore storage quota errors
    }
  }

  async function apiFetch(path, options) {
    const cfg = getCfg();
    const opts = options || {};
    const headers = Object.assign({
      'apikey': cfg.publishableKey,
      'Content-Type': 'application/json',
    }, opts.headers || {});

    const res = await fetch(`${cfg.url}${path}`, {
      method: opts.method || 'GET',
      headers,
      body: opts.body !== undefined ? JSON.stringify(opts.body) : undefined,
    });

    const text = await res.text();
    let data = null;
    if (text) {
      try { data = JSON.parse(text); } catch (e) { data = { raw: text }; }
    }
    if (!res.ok) {
      const msg = (data && (data.msg || data.error_description || data.message || data.error)) || `HTTP ${res.status}`;
      const err = new Error(msg);
      err.status = res.status;
      err.code = data && data.error ? data.error : '';
      err.data = data;
      throw err;
    }
    return data;
  }

  async function ensureFreshSession() {
    const sess = readSession();
    if (!sess) return null;
    const now = Math.floor(Date.now() / 1000);
    if (sess.expires_at && sess.expires_at - now > 60) {
      return sess;
    }
    if (!sess.refresh_token) {
      writeSession(null);
      return null;
    }
    try {
      const refreshed = await apiFetch('/auth/v1/token?grant_type=refresh_token', {
        method: 'POST',
        body: { refresh_token: sess.refresh_token },
      });
      writeSession(refreshed);
      return readSession();
    } catch (e) {
      writeSession(null);
      return null;
    }
  }

  async function authedFetch(path, options) {
    const sess = await ensureFreshSession();
    if (!sess || !sess.access_token) {
      const err = new Error('UNAUTHORIZED');
      err.status = 401;
      throw err;
    }
    const opts = options || {};
    const headers = Object.assign({
      'Authorization': `Bearer ${sess.access_token}`,
    }, opts.headers || {});
    return apiFetch(path, Object.assign({}, opts, { headers }));
  }

  async function parseUrlAuthTokens() {
    authUrlError = '';
    const hashStr = window.location.hash ? window.location.hash.replace(/^#/, '') : '';
    const searchStr = window.location.search ? window.location.search.replace(/^\?/, '') : '';
    const hashParams = new URLSearchParams(hashStr);
    const searchParams = new URLSearchParams(searchStr);

    const errDesc = hashParams.get('error_description') || searchParams.get('error_description')
      || hashParams.get('error') || searchParams.get('error');
    const accessToken = hashParams.get('access_token');
    const refreshToken = hashParams.get('refresh_token');
    const tokenHash = searchParams.get('token_hash');
    const type = hashParams.get('type') || searchParams.get('type') || '';

    // Scrub sensitive tokens or errors from the browser address bar immediately
    if (accessToken || tokenHash || errDesc) {
      try {
        window.history.replaceState(null, '', window.location.pathname);
      } catch (e) {}
    }

    if (errDesc) {
      authUrlError = errDesc;
      return;
    }

    if (accessToken) {
      try {
        const user = await apiFetch('/auth/v1/user', {
          headers: { 'Authorization': `Bearer ${accessToken}` },
        });
        writeSession({
          access_token: accessToken,
          refresh_token: refreshToken || '',
          user,
        });
        if (type === 'invite' || type === 'recovery') {
          pendingFlow = type;
        }
      } catch (e) {
        authUrlError = e.message;
      }
      return;
    }

    if (tokenHash && type) {
      try {
        const verified = await apiFetch('/auth/v1/verify', {
          method: 'POST',
          body: { token_hash: tokenHash, type },
        });
        writeSession(verified);
        if (type === 'invite' || type === 'recovery') {
          pendingFlow = type;
        }
      } catch (e) {
        authUrlError = e.message;
      }
    }
  }

  async function signInWithPassword(email, password) {
    const data = await apiFetch('/auth/v1/token?grant_type=password', {
      method: 'POST',
      body: { email: String(email || '').trim(), password: String(password || '') },
    });
    writeSession(data);
    pendingFlow = null;
    return readSession();
  }

  async function signUpTrainee(email, password, fullName) {
    const redirectTo = `${window.location.origin}${window.location.pathname}`;
    const data = await apiFetch(`/auth/v1/signup?redirect_to=${encodeURIComponent(redirectTo)}`, {
      method: 'POST',
      body: {
        email: String(email || '').trim().toLowerCase(),
        password: String(password || ''),
        data: {
          full_name: String(fullName || '').trim().slice(0, 120),
        },
      },
    });
    if (data && data.access_token) {
      writeSession(data);
      return { session: readSession(), pendingConfirmation: false, user: data.user || null };
    }
    return { session: null, pendingConfirmation: true, user: data && data.user ? data.user : data };
  }

  async function sendPasswordReset(email) {
    const redirectTo = `${window.location.origin}${window.location.pathname}`;
    return apiFetch(`/auth/v1/recover?redirect_to=${encodeURIComponent(redirectTo)}`, {
      method: 'POST',
      body: {
        email: String(email || '').trim(),
      },
    });
  }

  async function updatePassword(newPassword) {
    const data = await authedFetch('/auth/v1/user', {
      method: 'PUT',
      body: { password: String(newPassword || '') },
    });
    const cur = readSession();
    if (cur) {
      cur.user = data;
      writeSession(cur);
    }
    pendingFlow = null;
    return data;
  }

  async function signOut() {
    try {
      await authedFetch('/auth/v1/logout', { method: 'POST' });
    } catch (e) {
      // Ignore network/already-expired logout errors
    }
    pendingFlow = null;
    writeSession(null);
  }

  function getSessionAal() {
    const sess = readSession();
    if (!sess) return 'aal1';
    const payload = decodeJwtPayload(sess.access_token);
    return payload.aal || 'aal1';
  }

  async function listMfaFactors() {
    const user = await authedFetch('/auth/v1/user');
    return Array.isArray(user && user.factors) ? user.factors : [];
  }

  async function enrollTotp(friendlyName) {
    return authedFetch('/auth/v1/factors', {
      method: 'POST',
      body: {
        factor_type: 'totp',
        friendly_name: friendlyName || 'Ihsan Coach Authenticator',
      },
    });
  }

  async function challengeAndVerifyTotp(factorId, code) {
    const challenge = await authedFetch(`/auth/v1/factors/${encodeURIComponent(factorId)}/challenges`, {
      method: 'POST',
      body: {},
    });
    const verified = await authedFetch(
      `/auth/v1/factors/${encodeURIComponent(factorId)}/challenges/${encodeURIComponent(challenge.id)}/verify`,
      {
        method: 'POST',
        body: { code: String(code || '').trim() },
      },
    );
    writeSession(verified);
    return readSession();
  }

  async function unenrollFactor(factorId) {
    return authedFetch(`/auth/v1/factors/${encodeURIComponent(factorId)}`, {
      method: 'DELETE',
    });
  }

  async function fetchMyProfile() {
    const sess = await ensureFreshSession();
    if (!sess || !sess.user || !sess.user.id) return null;
    const rows = await authedFetch(
      `/rest/v1/profiles?id=eq.${encodeURIComponent(sess.user.id)}&select=id,email,full_name,role,status,cohort_id,unlocked_sessions_override,require_mfa,cohorts(id,name,unlocked_sessions,status,start_date,end_date,trainer_name)`,
    );
    return Array.isArray(rows) && rows[0] ? rows[0] : null;
  }

  async function fetchMyRolePermissions(role) {
    if (!role) return null;
    const rows = await authedFetch(
      `/rest/v1/role_permissions?role=eq.${encodeURIComponent(role)}&select=*`,
    );
    return Array.isArray(rows) && rows[0] ? rows[0] : null;
  }

  async function fetchEffectiveSessions() {
    const res = await authedFetch('/rest/v1/rpc/get_my_effective_sessions', {
      method: 'POST',
      body: {},
    });
    return Array.isArray(res) ? res.map(Number) : [];
  }

  async function fetchCurriculum() {
    const [metaRows, sessRows] = await Promise.all([
      authedFetch('/rest/v1/curriculum_meta?key=eq.ui-meta&select=payload'),
      authedFetch('/rest/v1/curriculum_sessions?select=session_num,client_allowed,payload&order=session_num.asc'),
    ]);
    const data = {};
    if (Array.isArray(metaRows) && metaRows[0] && metaRows[0].payload) {
      Object.assign(data, metaRows[0].payload);
    }
    const fetchedSessionNums = [];
    if (Array.isArray(sessRows)) {
      sessRows.forEach((row) => {
        fetchedSessionNums.push(Number(row.session_num));
        if (row && row.payload) {
          Object.assign(data, row.payload);
        }
      });
    }
    return { data, fetchedSessionNums };
  }

  async function loadCloudProgress() {
    const sess = await ensureFreshSession();
    if (!sess || !sess.user || !sess.user.id) return null;
    const rows = await authedFetch(
      `/rest/v1/user_progress?user_id=eq.${encodeURIComponent(sess.user.id)}&select=payload,updated_at`,
    );
    return Array.isArray(rows) && rows[0] ? rows[0] : null;
  }

  async function saveCloudProgress(payloadObj, summaryObj) {
    const sess = await ensureFreshSession();
    if (!sess || !sess.user || !sess.user.id) return null;
    const uid = sess.user.id;
    await authedFetch('/rest/v1/user_progress?on_conflict=user_id', {
      method: 'POST',
      headers: { 'Prefer': 'resolution=merge-duplicates,return=minimal' },
      body: { user_id: uid, payload: payloadObj },
    });
    if (summaryObj) {
      await authedFetch('/rest/v1/cohort_progress_summary?on_conflict=user_id', {
        method: 'POST',
        headers: { 'Prefer': 'resolution=merge-duplicates,return=minimal' },
        body: Object.assign({ user_id: uid }, summaryObj),
      });
    }
    return true;
  }

  async function fetchTrainerCohortProgress(viewerRole) {
    const profileQuery = viewerRole === 'admin'
      ? '/rest/v1/profiles?select=id,email,full_name,role,status,cohort_id,last_sign_in_at&order=created_at.asc'
      : '/rest/v1/profiles?role=neq.admin&select=id,email,full_name,role,status,cohort_id,last_sign_in_at&order=created_at.asc';
    const [profiles, summaries, cohorts] = await Promise.all([
      authedFetch(profileQuery),
      authedFetch('/rest/v1/cohort_progress_summary?select=user_id,cohort_id,completed_sessions,completion_pct,answers_count,streak_days,last_active_at'),
      authedFetch('/rest/v1/cohorts?select=id,name,unlocked_sessions,status,trainer_name&order=created_at.asc'),
    ]);
    return {
      profiles: Array.isArray(profiles) ? profiles : [],
      summaries: Array.isArray(summaries) ? summaries : [],
      cohorts: Array.isArray(cohorts) ? cohorts : [],
    };
  }

  async function callAdminApi(action, payload) {
    const cfg = getCfg();
    const path = `/functions/v1/${cfg.functionName || 'admin-api'}`;
    return authedFetch(path, {
      method: 'POST',
      body: Object.assign({ action }, payload || {}),
    });
  }

  global.SupabaseClient = {
    getPendingFlow: () => pendingFlow,
    clearPendingFlow: () => { pendingFlow = null; },
    getAuthUrlError: () => authUrlError,
    clearAuthUrlError: () => { authUrlError = ''; },
    getSession: () => readSession(),
    ensureFreshSession,
    parseUrlAuthTokens,
    signInWithPassword,
    signUpTrainee,
    sendPasswordReset,
    updatePassword,
    signOut,
    getSessionAal,
    listMfaFactors,
    enrollTotp,
    challengeAndVerifyTotp,
    unenrollFactor,
    fetchMyProfile,
    fetchMyRolePermissions,
    fetchEffectiveSessions,
    fetchCurriculum,
    loadCloudProgress,
    saveCloudProgress,
    fetchTrainerCohortProgress,
    callAdminApi,
  };
})(window);
