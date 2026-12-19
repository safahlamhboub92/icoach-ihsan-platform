# Security Architecture & Threat Model — i Coach | Ihsan Coach

## Controls Implemented

1. **Strict Content Security Policy (CSP)**
   - Enforced in `index.html` via `<meta http-equiv="Content-Security-Policy">`:
     - `script-src 'self'` — zero `'unsafe-inline'`, zero `'unsafe-eval'`, zero third-party JS CDNs (removed `cdn.tailwindcss.com`).
     - Zero inline event handlers (`onclick`, `oninput`, `onchange`) anywhere in HTML or JS templates; all interactions route through delegated `data-action` listeners.
     - `connect-src 'self' https://bbkuetfcdmpcmgcpyowv.supabase.co`, `img-src 'self' data: blob:`, `object-src 'none'`, `base-uri 'self'`, `form-action 'none'`.
2. **Zero-Secret Frontend & Edge-Function Admin Isolation**
   - `js/supabase-config.js` contains only the public Supabase URL and `sb_publishable_...` key.
   - The `service_role` key never leaves Supabase's Edge Function runtime inside `supabase/functions/admin-api/index.ts`.
   - `tools/audit.py` scans all tracked directories (`index.html`, `css/`, `js/`, `data/`, `supabase/`, `tools/`, docs, `.github/`) to fail builds if any `sb_secret_` key or `service_role` JWT is ever committed.
3. **Server-Side RBAC, Anti-Escalation & Postgres RLS**
   - Roles (`admin`, `trainer`, `coach`, `client`) are stored in `auth.users.raw_app_meta_data` (admin-only) and `public.profiles`, never in editable `user_metadata`.
   - Database trigger `private.guard_profile_self_update` rejects any attempt by a non-service-role client to modify `role`, `status`, `cohort_id`, `unlocked_sessions_override`, or `require_mfa`.
   - Database trigger `private.prevent_last_admin_loss` + Edge Function checks block self-demotion, self-suspension, self-deletion, or removing/suspending the last active administrator.
   - Locked sessions in `public.curriculum_sessions` are filtered server-side by `private.can_access_session(session_num, client_allowed)` in Postgres RLS so drip-locked curriculum payloads never reach unauthorized browsers.
4. **Private Reflections Isolation & Immutable Audit Logs**
   - `public.user_progress` is strictly isolated (`user_id = (SELECT auth.uid())`) — admins and trainers cannot view individual trainees' personal notes or reflections, only aggregate completion percentages in `cohort_progress_summary`.
   - `public.audit_logs` is append-only (enforced by `private.immutable_audit_logs` trigger blocking `UPDATE` and `DELETE`) and readable only by active admins.
5. **Invite-Only Onboarding & Optional TOTP 2FA (`aal2`)**
   - Admins onboard users solely via signed Email Invite Links (`inviteUserByEmail`) — no admin ever chooses or sees passwords.
   - Verified TOTP factors (or accounts with `require_mfa = true`) require an `aal2` JWT before entering the platform or invoking `admin-api`.
6. **XSS-Safe Rendering & Import Sanitization (`js/security.js`)**
   - Every user-entered or imported string (worksheets, journal entries, profile names, cohort names, audit logs, QR data URLs) is validated and escaped with `Security.escapeHTML()` before DOM insertion.
   - Imported JSON backups pass strict schema allow-list validation (`sanitizeState()`), neutralizing prototype pollution (`__proto__`, `constructor`, `prototype`).
7. **Encrypted Course Vault & Progress Backups (`data/vault.enc.js`, `js/storage.js`)**
   - Plaintext source files live strictly inside gitignored `private-src/` and are excluded from `.github/workflows/deploy.yml`.
   - Trainees and coaches can export their journey into a passphrase-encrypted `.icoach.enc.json` file (PBKDF2-SHA256 + AES-256-GCM) and wipe local browser data on shared devices.

---

## Deployment & Operational Checklist

- Keep public self-signups disabled in Supabase Auth Dashboard (`Allow new users to sign up` = OFF).
- Keep Supabase `Redirect URLs` scoped only to your verified `github.io` origin and local development URLs.
- Run `python tools/audit.py` before every push to confirm CSP compliance, zero inline handlers, zero secret-key leaks, and `.gitignore` coverage.
