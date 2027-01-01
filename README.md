# Arrlo

A storefront builder for independent sellers, using Next.js 16, React 19, Google sign-in through Auth.js, Prisma 6/PostgreSQL, and Supabase image storage.

## Local setup

Use Node.js 22.12 or newer. Copy .env.example to .env and fill in the server credentials described in [SETUP.md](SETUP.md). Never commit .env or service-role credentials.

```powershell
npm ci
npm run env:check
npm run db:deploy
npm run storage:setup
npm run dev
```

Open http://localhost:3000. Google must have http://localhost:3000/api/auth/callback/google registered as an authorized redirect URI.

## Application flow

- Google sign-in creates a database session. Private dashboard routes and APIs require authentication.
- Onboarding collects shop details and a full Instagram link, then launches one of six storefront templates.
- Sellers manage products, categories, order status, branding and publication from the dashboard. Changes are saved in PostgreSQL. Optimistic updates roll back when saving fails.
- Images are resized and converted to compressed WebP on the server, then stored in Supabase; database records hold their URLs.
- Place order saves an order before opening WhatsApp with a prepared message. The customer must tap Send in WhatsApp. Clicking the button does not confirm payment.
- Returning customers see an animated receipt and can download a PDF. An uploaded logo is used when available, with the store name as the fallback.

## Validation

```powershell
npm run typecheck
npm run test:unit
npm run build
```

With a local server running in a separate terminal, run npm test for the API smoke checks as well. GitHub Actions installs from package-lock.json, audits dependencies, applies migrations to a disposable PostgreSQL service, builds, and runs the checks.

The store-save integration script performs real database operations inside a transaction that is always rolled back. Run it only with the intended test database connection. The checkout browser script requires an isolated browser on port 9335 and intercepts order creation and WhatsApp; it sends no messages.

## Dependency management

CI uses npm ci and package-lock.json. pnpm is also supported with pnpm-lock.yaml and the explicit build permissions in pnpm-workspace.yaml. Keep both lockfiles synchronized when changing dependencies.

Prisma remains on version 6. Scoped overrides patch its deepmerge-ts and effect configuration dependencies; review those overrides when upgrading Prisma. Sharp and Zod use patched versions. Do not use a forced audit upgrade without validating ORM and schema compatibility.

## Deployment

Configure the production server environment and Google callback for the actual HTTPS domain. Apply the included Prisma migrations once from a trusted release job, then deploy the application. Configure the public storefront-image bucket using the storage setup script; keep its write credential server-side. See [SETUP.md](SETUP.md) for details.

Storefront renderers live in src/components/templates. Coquette, Editorial, Scrapbook, Pop Club, Botanical and Showroom share catalog controls, product links and contact actions.
