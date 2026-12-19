# i Coach | Ihsan Coach — Interactive Learning & Live-Coaching Platform

An interactive, bilingual (**Arabic RTL / English LTR**), security-hardened static web platform for the **10-Session i Coach | Ihsan Coach** program—equipping coaches to integrate spirituality into coaching ethically, scientifically, and with *Ihsan*.

---

## Features

- **10 Complete Sessions** (Sessions 1–9 from the full curriculum + Session 10 Capstone Integration Studio).
- **Coach Mode & Client Screen-Share Mode:** Switch between full coach guidance/cautions/numbered scales and a clean distraction-free client view (including the *No-Numbers* 16-Level Emotion Scale).
- **Interactive Coaching Tools:**
  - *Session 1:* Spiritual Intelligence Explorer, Ethical Traffic Light Boundaries Simulator, Reframing Lab, Al-Afiyah Wheel (with PNG export), Neurobiology of Faith SVG, Evidence Gallery, Coach Toolkit.
  - *Session 2:* Interactive 3-Circle Ihsan Venn (with missing-pillar intersection diagnostics), 6-Role Comparator & "Which Hat?" Quiz, 5-Group Quran/Hadith Workshop, 6 Forbidden Mistakes Reframer, Branching Coach ↔ Mentor Simulator, Values vs. Beliefs Explorer.
  - *Session 3:* 7 Coach-Mindset Cards + ICF Ethics Matrix, Ascending Ihsan GROW Staircase with live Pie-Wedge Wheel of Life, Inner-Outer Gap Bridge + 3-Sign Gap Detector, 20-Minute Triad Practice Studio with Silent Observer Scorecard.
  - *Session 4:* Click-to-Paint Concentric Petal Wheels (7 Spiritual Stations & 6 Core Values) with Dated Snapshot Overlay Comparison, Facilitation Playbook, Weekly Micro-Step Builder.
  - *Session 5:* Ego → Soul "Intention X-Ray" Slider, 3D Question Flip-Cards, Soul vs. Ego Comparator, Suffering Decoder, 7-Station Stepping-Stone Journey.
  - *Session 6:* Animated Interlocking PERMA Gears, Ibn Al-Qayyim's 3 Pillars, Live Demo Scorecard, 6 Client Cases & Cautions, 6-Step Gratitude Balance Worksheet with live PERMA Bar Chart.
  - *Session 7:* 60s Opening Presence Meditation (smooth SVG + optional Web Audio chime), Prophetic Model & Reflection Journal, Present vs. Absent Self-Audit, "Catch the Absent Coach" Micro-Scenarios, Before/During/After Presence Toolkit (4-2-4 Breath Pacer & 5s Silence Ring).
  - *Session 8:* 4-Layer Underwater Iceberg, Wheel as Lens (5 Dilemmas × 7 Stations + 3 Rules), Interactive Network of Stations Causal Graph, *Letting Go* 7-Pillar Explorer, Somatic Body-Map + 30s/60s Allowing Ring + 3 Post-Surrender Question Decks, Dual-Mode 16-Level Emotion Scale + Movement Laws + 7-Row Apathy vs. Surrender Table + Guilt-to-Tawbah Studio, Emotional Patterns Tool #2 + 4-Line Daily Homework Builder + Filterable 49-Question Emotion Bank.
  - *Session 9:* Dual-Arrow Robert Dilts Logical Levels Pyramid & Change Cascade Simulator, 7×7 Weekly Spiritual Habit Matrix.
  - *Session 10:* End-to-End Capstone Case Simulation & Personal Journey Portfolio.
- **Ihsan Coach Companion Drawer:** Instant search across 150+ coaching questions & scripts by keyword, Station, or Emotion, plus pin-to-plan builder.
- **Enterprise Supabase Auth, 4-Role RBAC & Admin Panel:**
  - **Invite-Only Onboarding:** Admins invite users by email link (`inviteUserByEmail`); admins never create or see user passwords.
  - **4 Roles:** `admin` (full platform + RBAC/cohorts/audit management), `trainer` (all 10 sessions + anonymized cohort completion stats), `coach` (cohort drip-unlock or per-user override), and `client` (Sessions 4, 6 & 8 in locked Client View).
  - **Cohort Drip-Unlock (Postgres RLS-Enforced):** Locked sessions are never returned by the database API.
  - **Immutable Audit Logs & Optional Admin 2FA (TOTP):** Append-only security logs plus optional/enforced TOTP authenticator enrollment verified at `aal2` in the `admin-api` Edge Function.
  - **Cloud Sync + Private Reflections Isolation:** Personal notes and wheel scores sync to `public.user_progress` (strictly isolated to `auth.uid() = user_id`), while trainers only see percentages in `cohort_progress_summary`.
- **Encrypted Vault & Offline Backups:** Optional standalone passphrase vault (`data/vault.enc.js`) plus AES-256-GCM `.icoach.enc.json` progress export/import.
- **Print-Ready Handouts:** `@media print` formatting for Assessment Wheels, Gratitude Balance Worksheet, Micro-Step Card, and 4-Line Daily Emotion Homework.

---

## Supabase Backend & First Admin Setup

The platform connects to Supabase project **`icoach-ihsan-platform`** (`https://bbkuetfcdmpcmgcpyowv.supabase.co`) using only the public publishable key in `js/supabase-config.js` (no `service_role` or secret keys anywhere in the repository).

### 1. Harden Supabase Auth Dashboard Settings (Recommended Before Inviting Users)
In the **Supabase Dashboard → Authentication**:
1. **Providers → Email:** Turn **OFF** *"Allow new users to sign up"* (enforces invite-only onboarding).
2. **URL Configuration → Redirect URLs:** Add your deployment and local preview URLs:
   - `https://<your-github-username>.github.io/<your-repo>/`
   - `http://localhost:8080/`
   - `http://127.0.0.1:8080/`

### 2. Bootstrap the First Super Admin
1. In **Supabase Dashboard → Authentication → Users**, invite/create your first admin user with their email address.
2. Open **Supabase SQL Editor**, paste the contents of [`supabase/bootstrap-first-admin.sql`](supabase/bootstrap-first-admin.sql), replace `'ADMIN_EMAIL_HERE'` with that exact email, and run it.
3. Sign in at the app Login Gate, open **Admin Panel → Security & 2FA**, and optionally enable TOTP Two-Factor Authentication.

---

## Quick Start (Local Preview)

Run a local static server from the repository root:
```bash
python -m http.server 8080
```
Then visit `http://localhost:8080`.

*(Note: If you disable `ICOACH_SUPABASE.enabled` in `js/supabase-config.js` to run standalone offline without Supabase, the legacy encrypted vault test passphrase is `IhsanCoach2026` — rotate before publishing.)*

---

## Rotating the Cohort Passphrase

**Never publish with the default passphrase.** Rotate it using either method:

### Option A — Python CLI (Zero Dependencies, Python 3.11+)
```bash
python tools/build-vault.py --passphrase="YOUR_STRONG_COHORT_PASSPHRASE" --verify
```
This encrypts `private-src/data/*.json` into `data/vault.enc.js` using PBKDF2-SHA256 (300,000 iterations) + AES-256-GCM and verifies round-trip decryption.

*(Optional unencrypted build for private/authenticated hosts like Cloudflare Access: `python tools/build-vault.py --public`)*

### Option B — Browser Utility (No CLI Needed)
Open `tools/rotate-passphrase.html` in a local browser, select `data/vault.enc.js`, enter the old and new passphrases, and save the newly downloaded `vault.enc.js` into `data/vault.enc.js`.

---

## Editing Course Content

1. Edit the bilingual JSON files inside `private-src/data/` (`ui-meta.json`, `s1.json`, `s2_5.json`, `s6_10.json`).
   > Note: `private-src/` is listed in `.gitignore` so plaintext curriculum files are **never** pushed to GitHub. Back up `private-src/` privately!
2. Rebuild and verify the encrypted vault:
   ```bash
   python tools/build-vault.py --passphrase="YOUR_COHORT_PASSPHRASE" --verify
   python tools/audit.py
   ```

---

## Publishing to GitHub Pages

1. Initialize and push (confirming `private-src/` is ignored):
   ```bash
   git init
   git status
   git add .
   git commit -m "Publish i Coach | Ihsan Coach platform"
   git branch -M main
   git remote add origin https://github.com/<your-username>/<your-repo>.git
   git push -u origin main
   ```
2. In your GitHub repository: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
3. The `.github/workflows/deploy.yml` workflow deploys `index.html`, `.nojekyll`, `css/`, `data/`, and `js/` (excluding `private-src/` and `tools/`).

---

## Security

See [SECURITY.md](SECURITY.md) for the full threat model, CSP policy, XSS protections, and cohort passphrase management guidelines.
