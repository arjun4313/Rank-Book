# RANKBOOK web MVP

RANKBOOK is an independent bilingual (English/Hindi) competitive-exam practice platform. This repository contains the first web MVP: public discovery pages, student account/test flows, an admin content workspace, a Node.js/Next.js REST API, and a MySQL schema.

The approved product and UI/UX handoff documents are:

- [Project Blueprint](./RANKBOOK-Project-Blueprint.md)
- [UI/UX Design System and Homepage](./RANKBOOK-UI-UX-Design-System.md)
- [UI/UX Screen Specifications](./RANKBOOK-UI-UX-Screen-Specifications.md)
- [Prompt 03 implementation brief](./RANKBOOK-Prompt-03-Complete-Website.md)

## Requirements

- Node.js 20.9 or newer; npm.
- MySQL 8.0 or newer reachable from this machine.
- For paid checkout: a Razorpay account configured for test mode and webhook delivery.
- For production OTP: an approved Indian OTP/SMS provider and integration adapter. The provider adapter is not yet implemented.

## Local setup

1. Copy `.env.example` to `.env.local`.
2. Set `DATABASE_URL` to a MySQL account that can create the configured database for the first setup. Use a separate least-privilege app account after initialization.
3. Generate a local secret and set `JWT_SECRET` to the output:

   ```powershell
   & 'C:\Program Files\nodejs\node.exe' -e "console.log(require('node:crypto').randomBytes(32).toString('base64url'))"
   ```

4. Initialize the schema and sample content:

   ```powershell
   npm run db:init
   ```

   This initializes the schema and idempotently adds the 14 requested exam categories and 352 exams. To add or refresh only the catalog on an existing database, run `npm run db:seed-exams`. Both commands read `.env.local` first, then `.env` (without overriding variables already set in the process). The seed keeps existing exam IDs (and their related series) when an exam slug already exists. `database/schema.sql` is a first-install schema/seed script, not a versioned migration system yet. Review it before running against any non-empty or production database. It creates the database specified by `DATABASE_URL`, so first-run credentials need permission to create databases.

5. For local-only OTP testing, set `OTP_DEV_MODE=true` in `.env.local` or `.env` and leave `OTP_PROVIDER=disabled`. Sign in once with your phone number; the one-time development code is printed in the terminal running Next.js. This mode is disabled when `NODE_ENV=production`; never enable it in a deployed environment.
6. Run the app:

   ```powershell
   npm run dev
   ```

7. Open `http://localhost:3000`. Create/sign in to the intended phone account once, then configure its admin email and a separate RANKBOOK password:

   ```powershell
   npm run db:migrate-admin-login
   npm run db:setup-admin-login -- +919876543210 admin@gmail.com
   ```

   The setup command reads the password privately in the terminal, grants the admin role to that existing account, and stores a salted password hash. Use the RANKBOOK password at `/admin/login`; never enter the Google account password. Run the migration command for databases initialized before this feature. Both commands read `.env.local` or `.env` and use TLS for TiDB Cloud.

## Checks

```powershell
npm run typecheck
npm run lint
npm test
npm run build
npm audit
```

The scoring unit tests run under Node's built-in test runner. A MySQL server is required for end-to-end auth, attempt, admin, and payment tests; no production payment or OTP credentials are included.

## Implemented flows

- Public exam, test-series, pricing, study-material, PYQ, and current-affairs discovery.
- English/Hindi UI language switch and seeded Hindi sample questions.
- Phone OTP auth with a 15-minute signed access cookie, rotating refresh cookie, revocable database sessions, phone/IP-hash request limits, and local development-only OTP.
- Separate `/admin/login` email/password sign-in for authorized staff, with scrypt password hashes and rate-limited failed attempts.
- Student dashboard, profile, order history, support ticket creation, test instructions, server-owned attempts, answer persistence, timeout handling while the attempt page is active, server-side scoring, answer review, and provisional cohort rank/percentile.
- Admin role gate, dashboard, question draft creation/validation/publication, test composition from published questions, student/order views, and audit records for question/test actions.
- Admin exam catalog management for adding categories and exams; test-series and test authoring is available in Test management.
- Mentorship applications at `/mentorship/apply`; administrators can review, accept/reject, edit applicant profiles, and manage published mentors at `/admin/mentorship`.
- Mentor profiles support uploaded JPEG/PNG/WebP photos (stored in MySQL, up to 3 MB), custom SEO title/description, and weekly availability. To update an existing database, run `npm run db:migrate-mentorship` with `DATABASE_URL` set to the authorized app database. A tutor can manage their own weekly slots at `/mentorship/manage` after an admin links their registered phone account to the mentor profile.
- Razorpay order creation/checkout only when provider keys are configured; signed `payment.captured` webhook verifies amount/currency/order before granting entitlement.

## Known limitations before public/production launch

- No MySQL server is bundled. This workspace environment currently has Node.js/npm but does not have a detectable MySQL server or Docker runtime; database-backed flows need a configured MySQL instance before end-to-end validation.
- The SMS/OTP vendor adapter, provider approval, real webhook endpoint deployment, payment reconciliation job, refund handling, invoice/tax rules, and operational notifications still need implementation/configuration and review.
- Public exam discovery reads published categories and exams from the database. Other learning-library cards still include static sample entries. Admin material/current-affairs authoring and full localization coverage are not yet wired to these pages.
- Admin currently has broad `admin`/`owner` role gating, not a complete fine-grained permission editor. Use only trusted staff accounts.
- Test result rank/percentile is provisional for the attempts currently evaluated; no cohort-close scheduler exists. The active browser submits at the timer boundary; if a connection is unavailable, the student must reconnect and submit saved answers.
- Rank/percentile display is based on the active test-version cohort. Policies for invalid questions, attempts, refunds, taxes, and result corrections need approval.
- Terms, privacy, and refund pages are explicitly draft placeholders. Legal review, data-retention/deletion workflows, accessibility/usability testing, independent security review, load tests, tested backup/restore, and deployment runbooks remain required.
- No Android application is included; it remains a later phase.

Do not treat this local MVP as production-ready. Never use real student data or live payment credentials until security, privacy, legal, provider, and operational readiness checks are complete.
