# Arrlo V4 — Backend integration setup

## Status and scope
Source migration from original V3: Next.js 16 / React 19, Prisma 6.19, Auth.js v5 beta, Google OAuth, PostgreSQL, Supabase Storage, server authorization, public catalog, guest form orders, reviews, admin overview. Existing six template renderers retained. The npm registry was unreachable during implementation; dependency install, Prisma validation, full TypeScript checking, build, migration execution, OAuth and browser testing are **not yet verified**. A syntax-only TypeScript parse check was performed. Do not deploy before passing the checks below. No package lock could be generated; commit the generated lockfile after installing. Check npm audit before public release.

## 1. Local prerequisites
Node.js 22.12+ (Node 22 LTS recommended), npm, a fresh Supabase project, a Google Cloud project. Extract this ZIP into a new folder. Open a terminal there.

## 2. Supabase and .env
Open https://supabase.com/dashboard, create a project, and use Connect to copy its connection strings. Use Transaction pooler (6543) for DATABASE_URL with `?pgbouncer=true&connection_limit=5&sslmode=require`, and Session pooler (5432) or direct connection (5432, may require IPv6) for DIRECT_URL with `?sslmode=require`. If the copied URL already has query parameters use `&`, not a second `?`. Replace password placeholders with your database password, percent-encoding special characters. Use the database owner connection for this initial setup: tables have RLS enabled with no anonymous policies, and Prisma uses the trusted server connection. Use a dedicated least-privileged server DB role with explicit policies in a later hardening pass. Do not point this initial migration at an existing application database with conflicting tables.

From Settings / API Keys, copy the project URL and server-only service_role key (legacy service_role or compatible server secret key). Never expose the key in NEXT_PUBLIC variables. Choose `lume-media` as bucket name.

Fill the provided empty `.env` (not `.env.local`, so Prisma can read it):

```
DATABASE_URL=postgresql://postgres.PROJECT_REF:ENCODED_PASSWORD@POOLER_HOST:6543/postgres?pgbouncer=true&connection_limit=5&sslmode=require
DIRECT_URL=postgresql://postgres.PROJECT_REF:ENCODED_PASSWORD@POOLER_HOST:5432/postgres?sslmode=require
AUTH_SECRET=YOUR_RANDOM_SECRET
AUTH_URL=http://localhost:3000
AUTH_GOOGLE_ID=YOUR_GOOGLE_CLIENT_ID
AUTH_GOOGLE_SECRET=YOUR_GOOGLE_CLIENT_SECRET
SUPABASE_URL=https://PROJECT_REF.supabase.co
SUPABASE_SERVICE_ROLE_KEY=YOUR_SERVER_KEY
SUPABASE_STORAGE_BUCKET=lume-media
```

Generate AUTH_SECRET locally: `node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"`.

## 3. Google OAuth
Visit https://console.cloud.google.com/auth/overview, choose a project, configure Branding, Audience (External if sellers are outside your organization), add test users while the app is in testing, then Clients > Create client > Web application. Set Authorized JavaScript origin `http://localhost:3000` (optional for server OAuth), Authorized redirect URI `http://localhost:3000/api/auth/callback/google` (required). Copy Client ID and Client secret into `.env`. Production origin is `https://YOUR_DOMAIN`; production redirect is `https://YOUR_DOMAIN/api/auth/callback/google`. Set production AUTH_URL to that exact origin, and configure Google audience/publishing before opening access. No Google OAuth provider setup in Supabase Auth is required; Auth.js handles OAuth itself.

UI trigger: `/signin` → Continue with Google calls `signIn('google', {redirectTo:'/auth/continue'})` → Auth.js provider route `/api/auth/signin/google` (POST with CSRF; do not implement a bare GET redirect) → Google → `/api/auth/callback/google` → `/auth/continue` → onboarding or dashboard. Auth.js persists database sessions. Sign out via dashboard/settings.

Admin console: open `/admin-ar` and sign in with the locally configured admin email and password. The app reads `ADMIN_EMAIL`, `ADMIN_PASSWORD_SALT`, and `ADMIN_PASSWORD_HASH` from `.env.local`; the password itself is not stored in the file. The password hash uses Node's `scrypt` with a random salt. Keep these values private and replace the initial local password before any shared or production deployment. Admin sessions are signed, HTTP-only cookies that expire after eight hours. The dashboard ranks shops and products by non-cancelled order value, shows the last seven days of order value, and paginates recent shops. These figures are order values, not verified payments. Shop deletion permanently removes its associated products, orders, reviews, and memberships; the UI requires confirmation. Admins can suspend/reactivate a shop; suspension hides its public storefront and blocks seller dashboard access and seller writes, while preserving the shop's data. Owners are shown a message asking them to contact the admin.

## 4. Install and migrate
Run in this order, after filling .env:

```
npm install
npm run env:check
npx prisma validate
npm run db:generate
npm run db:deploy
npm run db:status
npm run storage:setup
npm run typecheck
npm run build
npm run dev
```

`db:deploy` applies the included migrations under `prisma/migrations`, including the shop suspension flag. No manual SQL editor step is required. `storage:setup` creates/updates the public-read media bucket via the server API; uploaded media is public by design, do not upload sensitive files. Use a dedicated bucket rather than modifying an existing bucket. `db:studio` opens Prisma Studio; `npm run db:dev -- --name feature_name` is for a separate development database with shadow DB support, not production. Never use migrate reset on production. Keep migrations in Git. If a Supabase migration fails, inspect the error before attempting recovery; do not mark it applied without verifying the schema.

Open http://localhost:3000, and http://localhost:3000/api/health should return `{ "status": "ok" }`. In a second terminal with server running: `npm test` (unauthenticated API, origin, unknown store, DB health and admin checks). CI runs a build and smoke tests against a disposable PostgreSQL instance.

## 5. Manual acceptance checks (mandatory)
- Log in using Google account A; create shop and pick theme; storefront becomes public after theme step.
- Add a product with images; refresh, then verify the same product from an incognito browser or another device.
- Place a form order anonymously; seller sees it after refresh/polling; public API must return no customer orders.
- WhatsApp only opens a prepared message; not a confirmed order or tracked send.
- Change status; verify persistence. Submit a review, then remove it from seller dashboard.
- Sign in as account B, make another shop. Verify B cannot access A's private records, even if it knows A's slug/product/order IDs. Check stale revision conflicts in two tabs. Verify public page disappears after unpublish.
- Sign out and ensure private routes redirect. Verify `/admin-ar` prompts for admin credentials, supports shop/product management, and shows shop/product rankings, daily order-value analytics, and paginated recent shops.
- Verify admin edit/add forms open as dialogs; suspend a published shop, confirm its storefront is unavailable and its owner sees the admin-contact notice, then reactivate it.
- Check image size/type rejection, duplicate order retry, invalid input and rate limits.
- Test each of the six templates on mobile and desktop.

## 6. Layers and deployment
`src/app` UI/HTTP entrypoints; `src/server/auth` OAuth and authentication guard; `src/server/validation` Zod; `src/server/services` business logic; `src/server/repositories` store read queries and serialization; `src/server/db` Prisma singleton; `src/server/storage` image processing/object storage; `src/server/http` error and origin handling. The current UI uses a private in-memory snapshot compatibility adapter; writes are asynchronous, transactional and revision checked. The API rejects client-supplied customer orders and review creation through seller snapshots. Orders use integer paise and guest checkout prices calculated server-side. Product archival preserves order snapshots. Store membership scopes all seller operations; current UI supports one owner store per account.

On Vercel, set all environment variables as server secrets except URL/bucket values (still server configuration), use Node 22, and deploy migrations once from a trusted release job or local terminal with production credentials before deploying the app. Do not execute migrations on every serverless invocation. Set AUTH_URL to the actual production HTTPS origin. Keep application/database in nearby regions. Commit package-lock.json after successful installation. Check build logs, Google callback and health. Configure backups and monitoring, and review privacy/terms with operator identity before public release.

## Remaining hardening / limitations
Not yet production certified. Existing UI still sends full seller snapshots (bounded catalog/order counts), with 15-second polling; introduce dedicated paginated product/order mutation endpoints before large-voarrlo use. Some business writes use Prisma directly in services, rather than fully isolated repositories. Database RLS blocks public PostgREST access but server owner bypasses RLS; tenant isolation is application-side. Public catalog reads are server-rendered but not cached; no Redis, Sentry, push/background notifications, real payments, verified-purchase reviews, review approval queue, automatic orphan-media cleanup, full multi-staff management, or automatic V3 localStorage import. Rate limiting uses PostgreSQL fixed windows and trusted deployment IP headers; add cleanup/retention and verified edge IP policy before scale. Google OAuth uses Auth.js v5 beta; verify dependency compatibility/security advisories. Legal pages are draft only. Run all checks and resolve any issues before exposing real customer data.
