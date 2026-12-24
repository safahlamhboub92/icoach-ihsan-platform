// Hardened Supabase Edge Function: admin-api
// Verifies JWT + active admin profile + AAL2 MFA (when enrolled/required),
// enforces anti-self-lockout & anti-last-admin checks, and records immutable audit logs.

import { createClient } from 'npm:@supabase/supabase-js@2';

const VALID_ROLES = new Set(['admin', 'trainer', 'coach', 'client']);
const VALID_STATUSES = new Set(['pending_approval', 'invited', 'active', 'suspended']);
const VALID_COHORT_STATUSES = new Set(['active', 'archived']);
const PERMISSION_BOOL_KEYS = [
  'can_view_coach_mode',
  'can_view_client_mode',
  'can_switch_view_mode',
  'can_view_program_map',
  'can_view_companion',
  'can_view_security_backup',
  'can_view_progress_chart',
  'can_export_print',
  'can_view_tools',
  'show_watermark',
] as const;
const PERMISSION_BOOL_SET = new Set<string>(PERMISSION_BOOL_KEYS);
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function getCorsHeaders(req: Request): Record<string, string> {
  const origin = req.headers.get('origin') || '*';
  return {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
    'Vary': 'Origin',
    'Content-Type': 'application/json; charset=utf-8',
  };
}

function jsonResponse(req: Request, status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: getCorsHeaders(req),
  });
}

function decodeJwtPayload(token: string): Record<string, unknown> {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return {};
    const b64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const pad = b64.length % 4 === 0 ? '' : '='.repeat(4 - (b64.length % 4));
    const jsonStr = atob(b64 + pad);
    return JSON.parse(jsonStr);
  } catch {
    return {};
  }
}

function sanitizeSessions(input: unknown): number[] | null {
  if (input === null || input === undefined) return null;
  if (!Array.isArray(input)) return [];
  const nums = new Set<number>();
  for (const item of input) {
    const n = Number(item);
    if (Number.isInteger(n) && n >= 1 && n <= 10) {
      nums.add(n);
    }
  }
  return Array.from(nums).sort((a, b) => a - b);
}

function sanitizeDate(raw: unknown): string | null {
  if (raw === null || raw === undefined || raw === '') return null;
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  if (!DATE_RE.test(trimmed)) return null;
  const d = new Date(`${trimmed}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return null;
  return d.toISOString().slice(0, 10) === trimmed ? trimmed : null;
}

function sanitizeRedirectUrl(raw: unknown): string | undefined {
  if (typeof raw !== 'string') return undefined;
  const trimmed = raw.trim();
  if (!trimmed) return undefined;
  try {
    const u = new URL(trimmed);
    const isLocal = u.hostname === 'localhost' || u.hostname === '127.0.0.1';
    if (u.protocol === 'https:' || (u.protocol === 'http:' && isLocal)) {
      return `${u.origin}${u.pathname}`;
    }
  } catch {
    return undefined;
  }
  return undefined;
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: getCorsHeaders(req) });
  }

  if (req.method !== 'POST') {
    return jsonResponse(req, 405, { error: 'METHOD_NOT_ALLOWED' });
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? '';
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
  if (!supabaseUrl || !serviceRoleKey) {
    return jsonResponse(req, 500, { error: 'SERVER_MISCONFIGURED' });
  }

  const authHeader = req.headers.get('authorization') || '';
  const match = authHeader.match(/^Bearer\s+(.+)$/i);
  if (!match) {
    return jsonResponse(req, 401, { error: 'UNAUTHORIZED', message: 'Missing Bearer token' });
  }
  const token = match[1].trim();

  const adminClient = createClient(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  // 1. Verify caller identity via Supabase Auth
  const { data: userData, error: userErr } = await adminClient.auth.getUser(token);
  if (userErr || !userData?.user) {
    return jsonResponse(req, 401, { error: 'UNAUTHORIZED', message: 'Invalid or expired session' });
  }
  const caller = userData.user;

  // 2. Verify active admin profile in DB
  const { data: callerProfile, error: profErr } = await adminClient
    .from('profiles')
    .select('id, email, role, status, require_mfa')
    .eq('id', caller.id)
    .single();

  if (profErr || !callerProfile || callerProfile.status !== 'active' || callerProfile.role !== 'admin') {
    return jsonResponse(req, 403, { error: 'FORBIDDEN', message: 'Active administrator role required' });
  }

  // 3. Enforce AAL2 MFA whenever required OR verified TOTP factor exists on this admin account
  const jwtPayload = decodeJwtPayload(token);
  const aal = typeof jwtPayload.aal === 'string' ? jwtPayload.aal : 'aal1';
  const { data: factorsData } = await adminClient.auth.admin.mfa.listFactors({ userId: caller.id });
  const hasVerifiedMfa = Boolean(factorsData?.factors?.some((f) => f.status === 'verified'));

  if ((callerProfile.require_mfa || hasVerifiedMfa) && aal !== 'aal2') {
    return jsonResponse(req, 403, {
      error: 'MFA_REQUIRED',
      message: 'Two-factor authentication (aal2) is required to access Admin actions.',
    });
  }

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return jsonResponse(req, 400, { error: 'INVALID_JSON' });
  }

  const action = typeof body.action === 'string' ? body.action : '';

  async function writeAudit(
    auditAction: string,
    targetId: string | null,
    targetEmail: string,
    details: Record<string, unknown>,
  ) {
    await adminClient.from('audit_logs').insert({
      actor_id: caller.id,
      actor_email: callerProfile.email || caller.email || '',
      action: auditAction,
      target_id: targetId,
      target_email: targetEmail,
      details,
    });
  }

  try {
    if (action === 'list_overview') {
      const [usersRes, cohortsRes, logsRes, progressRes, rolePermsRes] = await Promise.all([
        adminClient
          .from('profiles')
          .select('id, email, full_name, role, status, cohort_id, unlocked_sessions_override, require_mfa, invited_at, last_sign_in_at, created_at')
          .order('created_at', { ascending: false }),
        adminClient
          .from('cohorts')
          .select('id, name, unlocked_sessions, notes, status, start_date, end_date, trainer_name, created_at, updated_at')
          .order('created_at', { ascending: true }),
        adminClient
          .from('audit_logs')
          .select('id, actor_email, action, target_id, target_email, details, created_at')
          .order('created_at', { ascending: false })
          .limit(120),
        adminClient
          .from('cohort_progress_summary')
          .select('user_id, cohort_id, completed_sessions, completion_pct, answers_count, streak_days, last_active_at'),
        adminClient
          .from('role_permissions')
          .select('*')
          .order('role', { ascending: true }),
      ]);

      return jsonResponse(req, 200, {
        ok: true,
        users: usersRes.data ?? [],
        cohorts: cohortsRes.data ?? [],
        auditLogs: logsRes.data ?? [],
        summaries: progressRes.data ?? [],
        rolePermissions: rolePermsRes.data ?? [],
      });
    }

    if (action === 'update_role_permissions') {
      const role = typeof body.role === 'string' ? body.role.trim() : '';
      if (!VALID_ROLES.has(role)) {
        return jsonResponse(req, 400, { error: 'INVALID_ROLE', message: 'Unsupported role.' });
      }

      const { data: existing, error: exErr } = await adminClient
        .from('role_permissions')
        .select('*')
        .eq('role', role)
        .single();
      if (exErr || !existing) {
        return jsonResponse(req, 404, { error: 'NOT_FOUND', message: 'Role permissions row not found.' });
      }

      const next: Record<string, unknown> = {
        default_sessions:
          body.default_sessions === undefined
            ? existing.default_sessions
            : (sanitizeSessions(body.default_sessions) ?? []),
        use_cohort_sessions:
          typeof body.use_cohort_sessions === 'boolean'
            ? body.use_cohort_sessions
            : Boolean(existing.use_cohort_sessions),
        can_see_admin_in_progress: role === 'admin',
      };

      for (const k of PERMISSION_BOOL_KEYS) {
        next[k] = typeof body[k] === 'boolean' ? body[k] : Boolean(existing[k]);
      }

      if (role === 'admin') {
        next.default_sessions = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
        next.use_cohort_sessions = false;
        next.can_see_admin_in_progress = true;
        next.can_view_tools = true;
      } else {
        next.can_see_admin_in_progress = false;
      }

      // Customer/client role can never access the Tools Studio tab
      if (role === 'client') {
        next.can_view_tools = false;
      }

      if (!next.can_view_coach_mode && !next.can_view_client_mode) {
        return jsonResponse(req, 400, {
          error: 'INVALID_VIEW_CONFIG',
          message: 'At least one view mode (Coach View or Client View) must remain enabled.',
        });
      }

      if (!(next.can_view_coach_mode && next.can_view_client_mode)) {
        next.can_switch_view_mode = false;
      }

      const { data: saved, error: updErr } = await adminClient
        .from('role_permissions')
        .update(next)
        .eq('role', role)
        .select()
        .single();

      if (updErr) {
        return jsonResponse(req, 400, { error: 'ROLE_PERM_UPDATE_FAILED', message: updErr.message });
      }

      await writeAudit('update_role_permissions', null, role, {
        role,
        before: existing,
        after: saved,
      });

      return jsonResponse(req, 200, { ok: true, rolePermission: saved });
    }

    if (action === 'bulk_toggle_tab') {
      const permissionKey = typeof body.permission_key === 'string' ? body.permission_key.trim() : '';
      const enabled = Boolean(body.enabled);
      const includeAdmin = body.include_admin === true;

      if (!PERMISSION_BOOL_SET.has(permissionKey)) {
        return jsonResponse(req, 400, { error: 'INVALID_PERMISSION_KEY', message: 'Unsupported tab permission key.' });
      }

      const targetRoles = includeAdmin ? ['admin', 'trainer', 'coach', 'client'] : ['trainer', 'coach', 'client'];
      const { data: rows, error: rowsErr } = await adminClient
        .from('role_permissions')
        .select('*')
        .in('role', targetRoles);

      if (rowsErr || !rows) {
        return jsonResponse(req, 400, { error: 'ROLE_PERM_READ_FAILED', message: rowsErr?.message || 'Unable to load role permissions.' });
      }

      const updatedRoles: string[] = [];
      const skippedRoles: string[] = [];

      for (const row of rows) {
        if (permissionKey === 'can_view_tools' && enabled && row.role === 'client') {
          skippedRoles.push(row.role);
          continue;
        }
        const nextCoach = permissionKey === 'can_view_coach_mode' ? enabled : Boolean(row.can_view_coach_mode);
        const nextClient = permissionKey === 'can_view_client_mode' ? enabled : Boolean(row.can_view_client_mode);
        if (!nextCoach && !nextClient) {
          skippedRoles.push(row.role);
          continue;
        }
        const patch: Record<string, unknown> = { [permissionKey]: enabled };
        if (!(nextCoach && nextClient)) {
          patch.can_switch_view_mode = false;
        } else if (permissionKey === 'can_switch_view_mode' && enabled) {
          patch.can_switch_view_mode = true;
        }
        const { error: uErr } = await adminClient
          .from('role_permissions')
          .update(patch)
          .eq('role', row.role);
        if (uErr) {
          skippedRoles.push(row.role);
        } else {
          updatedRoles.push(row.role);
        }
      }

      await writeAudit('update_tab_visibility', null, permissionKey, {
        permission_key: permissionKey,
        enabled,
        updated_roles: updatedRoles,
        skipped_roles: skippedRoles,
      });

      return jsonResponse(req, 200, { ok: true, updatedRoles, skippedRoles });
    }

    if (action === 'invite_user') {
      const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
      const fullName = typeof body.full_name === 'string' ? body.full_name.trim().slice(0, 120) : '';
      const role = typeof body.role === 'string' ? body.role.trim() : 'coach';
      const cohortId = typeof body.cohort_id === 'string' && UUID_RE.test(body.cohort_id) ? body.cohort_id : null;
      const overrideSessions = sanitizeSessions(body.unlocked_sessions_override);
      const requireMfa = Boolean(body.require_mfa);
      const redirectTo = sanitizeRedirectUrl(body.redirect_to);

      if (!EMAIL_RE.test(email)) {
        return jsonResponse(req, 400, { error: 'INVALID_EMAIL', message: 'Valid email is required.' });
      }
      if (!VALID_ROLES.has(role)) {
        return jsonResponse(req, 400, { error: 'INVALID_ROLE', message: 'Unsupported role.' });
      }

      const { data: existingProfile } = await adminClient
        .from('profiles')
        .select('id')
        .eq('email', email)
        .maybeSingle();
      if (existingProfile) {
        return jsonResponse(req, 409, { error: 'USER_EXISTS', message: 'A user with this email already exists.' });
      }

      const inviteOpts: Record<string, unknown> = {
        data: { full_name: fullName },
      };
      if (redirectTo) inviteOpts.redirectTo = redirectTo;

      const { data: inviteData, error: inviteErr } = await adminClient.auth.admin.inviteUserByEmail(
        email,
        inviteOpts,
      );

      if (inviteErr || !inviteData?.user) {
        return jsonResponse(req, 400, {
          error: 'INVITE_FAILED',
          message: inviteErr?.message || 'Unable to invite user.',
        });
      }

      const invitedUserId = inviteData.user.id;

      // Write authoritative role & cohort into app_metadata (admin-only)
      await adminClient.auth.admin.updateUserById(invitedUserId, {
        app_metadata: {
          role,
          cohort_id: cohortId,
          require_mfa: requireMfa,
          invited_by: caller.id,
          full_name: fullName,
        },
      });

      const { data: updatedProfile, error: upsertErr } = await adminClient
        .from('profiles')
        .upsert({
          id: invitedUserId,
          email,
          full_name: fullName,
          role,
          status: 'invited',
          cohort_id: cohortId,
          unlocked_sessions_override: overrideSessions,
          require_mfa: requireMfa,
          invited_by: caller.id,
        })
        .select()
        .single();

      if (upsertErr) {
        return jsonResponse(req, 500, { error: 'PROFILE_UPSERT_FAILED', message: upsertErr.message });
      }

      await writeAudit('invite_user', invitedUserId, email, {
        role,
        cohort_id: cohortId,
        require_mfa: requireMfa,
        unlocked_sessions_override: overrideSessions,
      });

      return jsonResponse(req, 200, { ok: true, user: updatedProfile });
    }

    if (action === 'resend_invite') {
      const userId = typeof body.user_id === 'string' ? body.user_id : '';
      const redirectTo = sanitizeRedirectUrl(body.redirect_to);
      if (!UUID_RE.test(userId)) {
        return jsonResponse(req, 400, { error: 'INVALID_USER_ID' });
      }

      const { data: target } = await adminClient
        .from('profiles')
        .select('id, email, full_name, status')
        .eq('id', userId)
        .single();

      if (!target) {
        return jsonResponse(req, 404, { error: 'NOT_FOUND' });
      }
      if (target.status !== 'invited') {
        return jsonResponse(req, 400, { error: 'ALREADY_ACTIVE', message: 'User is no longer pending invite.' });
      }

      const inviteOpts: Record<string, unknown> = { data: { full_name: target.full_name || '' } };
      if (redirectTo) inviteOpts.redirectTo = redirectTo;

      const { error: resendErr } = await adminClient.auth.admin.inviteUserByEmail(target.email, inviteOpts);
      if (resendErr) {
        return jsonResponse(req, 400, { error: 'RESEND_FAILED', message: resendErr.message });
      }

      await adminClient.from('profiles').update({ invited_at: new Date().toISOString() }).eq('id', userId);
      await writeAudit('resend_invite', userId, target.email, {});

      return jsonResponse(req, 200, { ok: true });
    }

    if (action === 'approve_user') {
      const userId = typeof body.user_id === 'string' ? body.user_id : '';
      if (!UUID_RE.test(userId)) {
        return jsonResponse(req, 400, { error: 'INVALID_USER_ID' });
      }

      const { data: existing } = await adminClient
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();

      if (!existing) {
        return jsonResponse(req, 404, { error: 'NOT_FOUND', message: 'User not found.' });
      }

      const fallbackSessions =
        Array.isArray(existing.unlocked_sessions_override) && existing.unlocked_sessions_override.length > 0
          ? existing.unlocked_sessions_override
          : [1, 2, 3, 4, 5, 6, 7, 8];
      const nextSessions =
        body.unlocked_sessions_override === undefined
          ? fallbackSessions
          : (sanitizeSessions(body.unlocked_sessions_override) ?? [1, 2, 3, 4, 5, 6, 7, 8]);
      const nextRole = existing.role === 'admin' ? 'admin' : 'coach';

      const { error: authUpdateErr } = await adminClient.auth.admin.updateUserById(userId, {
        email_confirm: true,
        ban_duration: 'none',
        app_metadata: {
          role: nextRole,
          cohort_id: existing.cohort_id,
          require_mfa: Boolean(existing.require_mfa),
          full_name: existing.full_name || '',
        },
      });
      if (authUpdateErr) {
        return jsonResponse(req, 400, { error: 'AUTH_UPDATE_FAILED', message: authUpdateErr.message });
      }

      const { data: saved, error: updErr } = await adminClient
        .from('profiles')
        .update({
          status: 'active',
          role: nextRole,
          unlocked_sessions_override: nextSessions,
        })
        .eq('id', userId)
        .select()
        .single();

      if (updErr) {
        return jsonResponse(req, 400, { error: 'APPROVE_FAILED', message: updErr.message });
      }

      await writeAudit('approve_user', userId, existing.email, {
        role: nextRole,
        unlocked_sessions_override: nextSessions,
      });

      return jsonResponse(req, 200, { ok: true, user: saved });
    }

    if (action === 'update_user') {
      const userId = typeof body.user_id === 'string' ? body.user_id : '';
      if (!UUID_RE.test(userId)) {
        return jsonResponse(req, 400, { error: 'INVALID_USER_ID' });
      }

      const { data: existing } = await adminClient
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();

      if (!existing) {
        return jsonResponse(req, 404, { error: 'NOT_FOUND' });
      }

      const nextRole = typeof body.role === 'string' ? body.role.trim() : existing.role;
      const nextStatus = typeof body.status === 'string' ? body.status.trim() : existing.status;
      const nextName = typeof body.full_name === 'string' ? body.full_name.trim().slice(0, 120) : existing.full_name;
      const nextCohortId =
        body.cohort_id === null
          ? null
          : typeof body.cohort_id === 'string' && UUID_RE.test(body.cohort_id)
            ? body.cohort_id
            : existing.cohort_id;
      const nextOverride =
        body.unlocked_sessions_override === undefined
          ? existing.unlocked_sessions_override
          : sanitizeSessions(body.unlocked_sessions_override);
      const nextRequireMfa =
        typeof body.require_mfa === 'boolean' ? body.require_mfa : existing.require_mfa;

      if (!VALID_ROLES.has(nextRole) || !VALID_STATUSES.has(nextStatus)) {
        return jsonResponse(req, 400, { error: 'INVALID_ROLE_OR_STATUS' });
      }

      // Anti-self-lockout
      if (userId === caller.id && nextRole !== 'admin') {
        return jsonResponse(req, 400, { error: 'SELF_DEMOTION_BLOCKED', message: 'You cannot demote your own admin role.' });
      }
      if (userId === caller.id && nextStatus !== 'active') {
        return jsonResponse(req, 400, { error: 'SELF_SUSPENSION_BLOCKED', message: 'You cannot suspend your own account.' });
      }

      // Anti-last-admin protection
      if (existing.role === 'admin' && existing.status === 'active' && (nextRole !== 'admin' || nextStatus !== 'active')) {
        const { count } = await adminClient
          .from('profiles')
          .select('id', { count: 'exact', head: true })
          .eq('role', 'admin')
          .eq('status', 'active')
          .neq('id', userId);
        if (!count || count < 1) {
          return jsonResponse(req, 400, {
            error: 'LAST_ADMIN_PROTECTED',
            message: 'Cannot demote or suspend the last active administrator.',
          });
        }
      }

      const authPatch: Record<string, unknown> = {
        app_metadata: {
          role: nextRole,
          cohort_id: nextCohortId,
          require_mfa: nextRequireMfa,
          full_name: nextName,
        },
      };
      if (nextStatus === 'suspended') {
        authPatch.ban_duration = '876000h';
      } else if (existing.status === 'suspended' && nextStatus !== 'suspended') {
        authPatch.ban_duration = 'none';
      }
      if (existing.status === 'pending_approval' && nextStatus === 'active') {
        authPatch.email_confirm = true;
      }

      const { error: authUpdateErr } = await adminClient.auth.admin.updateUserById(userId, authPatch);
      if (authUpdateErr) {
        return jsonResponse(req, 400, { error: 'AUTH_UPDATE_FAILED', message: authUpdateErr.message });
      }

      if (nextStatus === 'suspended') {
        try {
          await adminClient.auth.admin.signOut(userId, 'global');
        } catch {
          // Ignore if no active refresh tokens exist
        }
      }

      const { data: saved, error: updErr } = await adminClient
        .from('profiles')
        .update({
          full_name: nextName,
          role: nextRole,
          status: nextStatus,
          cohort_id: nextCohortId,
          unlocked_sessions_override: nextOverride,
          require_mfa: nextRequireMfa,
        })
        .eq('id', userId)
        .select()
        .single();

      if (updErr) {
        return jsonResponse(req, 400, { error: 'PROFILE_UPDATE_FAILED', message: updErr.message });
      }

      await writeAudit('update_user', userId, existing.email, {
        before: {
          role: existing.role,
          status: existing.status,
          cohort_id: existing.cohort_id,
          unlocked_sessions_override: existing.unlocked_sessions_override,
          require_mfa: existing.require_mfa,
        },
        after: {
          role: nextRole,
          status: nextStatus,
          cohort_id: nextCohortId,
          unlocked_sessions_override: nextOverride,
          require_mfa: nextRequireMfa,
        },
      });

      return jsonResponse(req, 200, { ok: true, user: saved });
    }

    if (action === 'delete_user') {
      const userId = typeof body.user_id === 'string' ? body.user_id : '';
      if (!UUID_RE.test(userId)) {
        return jsonResponse(req, 400, { error: 'INVALID_USER_ID' });
      }
      if (userId === caller.id) {
        return jsonResponse(req, 400, { error: 'SELF_DELETE_BLOCKED', message: 'You cannot delete your own account.' });
      }

      const { data: target } = await adminClient
        .from('profiles')
        .select('id, email, role, status')
        .eq('id', userId)
        .single();

      if (!target) {
        return jsonResponse(req, 404, { error: 'NOT_FOUND' });
      }

      if (target.role === 'admin' && target.status === 'active') {
        const { count } = await adminClient
          .from('profiles')
          .select('id', { count: 'exact', head: true })
          .eq('role', 'admin')
          .eq('status', 'active')
          .neq('id', userId);
        if (!count || count < 1) {
          return jsonResponse(req, 400, {
            error: 'LAST_ADMIN_PROTECTED',
            message: 'Cannot delete the last active administrator.',
          });
        }
      }

      const { error: delErr } = await adminClient.auth.admin.deleteUser(userId);
      if (delErr) {
        return jsonResponse(req, 400, { error: 'DELETE_FAILED', message: delErr.message });
      }

      await writeAudit('delete_user', userId, target.email, { previous_role: target.role });
      return jsonResponse(req, 200, { ok: true });
    }

    if (action === 'upsert_cohort') {
      const id = typeof body.id === 'string' && UUID_RE.test(body.id) ? body.id : null;
      const name = typeof body.name === 'string' ? body.name.trim().slice(0, 120) : '';
      const notes = typeof body.notes === 'string' ? body.notes.trim().slice(0, 500) : '';
      const trainerName = typeof body.trainer_name === 'string' ? body.trainer_name.trim().slice(0, 120) : '';
      const status = typeof body.status === 'string' && VALID_COHORT_STATUSES.has(body.status.trim())
        ? body.status.trim()
        : 'active';
      const startDate = sanitizeDate(body.start_date);
      const endDate = sanitizeDate(body.end_date);
      const unlocked = sanitizeSessions(body.unlocked_sessions) ?? [1];
      const hasMemberIds = Array.isArray(body.member_ids);
      const nextMembers = hasMemberIds
        ? Array.from(new Set(body.member_ids.filter((m): m is string => typeof m === 'string' && UUID_RE.test(m))))
        : [];

      if (!name) {
        return jsonResponse(req, 400, { error: 'INVALID_COHORT_NAME', message: 'Cohort name is required.' });
      }
      if (startDate && endDate && endDate < startDate) {
        return jsonResponse(req, 400, {
          error: 'INVALID_DATE_RANGE',
          message: 'End date cannot be earlier than start date.',
        });
      }

      let savedCohort: Record<string, unknown> | null = null;
      if (id) {
        const { data: updated, error: cErr } = await adminClient
          .from('cohorts')
          .update({
            name,
            unlocked_sessions: unlocked,
            notes,
            status,
            start_date: startDate,
            end_date: endDate,
            trainer_name: trainerName,
          })
          .eq('id', id)
          .select()
          .single();
        if (cErr) {
          if ((cErr as { code?: string }).code === '23505') {
            return jsonResponse(req, 409, { error: 'COHORT_NAME_EXISTS', message: 'A cohort with this name already exists.' });
          }
          return jsonResponse(req, 400, { error: 'COHORT_SAVE_FAILED', message: cErr.message });
        }
        savedCohort = updated;
      } else {
        const { data: inserted, error: insErr } = await adminClient
          .from('cohorts')
          .insert({
            name,
            unlocked_sessions: unlocked,
            notes,
            status,
            start_date: startDate,
            end_date: endDate,
            trainer_name: trainerName,
            created_by: caller.id,
          })
          .select()
          .single();
        if (insErr) {
          if ((insErr as { code?: string }).code === '23505') {
            return jsonResponse(req, 409, { error: 'COHORT_NAME_EXISTS', message: 'A cohort with this name already exists.' });
          }
          return jsonResponse(req, 400, { error: 'COHORT_CREATE_FAILED', message: insErr.message });
        }
        savedCohort = inserted;
      }

      const cohortId = String(savedCohort?.id || id || '');
      let assignedCount = 0;
      if (hasMemberIds && cohortId) {
        const { data: currentRows } = await adminClient
          .from('profiles')
          .select('id')
          .eq('cohort_id', cohortId);
        const currentIds = (currentRows || []).map((r: { id: string }) => r.id);
        const nextSet = new Set(nextMembers);
        const toRemove = currentIds.filter((uid: string) => !nextSet.has(uid));

        if (toRemove.length > 0) {
          await adminClient.from('profiles').update({ cohort_id: null }).in('id', toRemove);
        }
        if (nextMembers.length > 0) {
          await adminClient.from('profiles').update({ cohort_id: cohortId }).in('id', nextMembers);
        }
        assignedCount = nextMembers.length;
      } else if (cohortId) {
        const { count } = await adminClient
          .from('profiles')
          .select('id', { count: 'exact', head: true })
          .eq('cohort_id', cohortId);
        assignedCount = count || 0;
      }

      await writeAudit(id ? 'update_cohort' : 'create_cohort', cohortId, name, {
        unlocked_sessions: unlocked,
        status,
        trainer_name: trainerName,
        start_date: startDate,
        end_date: endDate,
        member_count: assignedCount,
      });

      return jsonResponse(req, 200, { ok: true, cohort: savedCohort, member_count: assignedCount });
    }

    if (action === 'delete_cohort') {
      const id = typeof body.id === 'string' ? body.id : '';
      if (!UUID_RE.test(id)) {
        return jsonResponse(req, 400, { error: 'INVALID_COHORT_ID' });
      }

      const { data: existing } = await adminClient
        .from('cohorts')
        .select('id, name')
        .eq('id', id)
        .single();
      if (!existing) {
        return jsonResponse(req, 404, { error: 'NOT_FOUND' });
      }

      const { error: delErr } = await adminClient.from('cohorts').delete().eq('id', id);
      if (delErr) return jsonResponse(req, 400, { error: 'COHORT_DELETE_FAILED', message: delErr.message });

      await writeAudit('delete_cohort', id, existing.name, {});
      return jsonResponse(req, 200, { ok: true });
    }

    return jsonResponse(req, 400, { error: 'UNKNOWN_ACTION', message: `Unsupported action: ${action}` });
  } catch (err) {
    return jsonResponse(req, 500, {
      error: 'INTERNAL_ERROR',
      message: err instanceof Error ? err.message : 'Unexpected server error',
    });
  }
});
