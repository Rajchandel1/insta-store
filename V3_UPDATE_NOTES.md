# Arrlo frontend V3

Based on the V2 ZIP. All six storefront themes are retained. No dependency changes.

- Phone hint is conditional, no India or 6–9 wording. +91 and existing validation are retained; attempted extra digits are rejected. No OTP verification.
- Onboarding scrolls to the top when changing steps and after launch loads.
- Dashboard chart tabs switch between status pie and sales/order-value bars; period filter applies to both. Sales excludes cancelled orders and is not verified payment revenue.
- Redesigned order cards open the existing details dialog on click; dropdown and view action are separate controls.
- All native select elements replaced with a shared styled dropdown, with keyboard navigation and Escape dismissal.
- Product details use a compatible ID generator for insecure/mobile browsers. Product, category and review deletion require a custom confirmation.
- Browser alert/confirm/prompt calls replaced by in-app feedback. Store preview links in dashboard/launch/admin open in a new tab; storefront internal product navigation remains same-tab.
- Settings save/discard action bar uses aligned buttons on mobile.
- /admin-ar is a local demo workspace, not an authenticated super-admin. It shows only this browser's store, products and orders, search/pagination, local management links and a non-personal summary export. Real multi-user administration requires backend database, authentication and server-enforced authorization. Do not expose it as a production admin console. The slug is reserved for new/edited stores; an existing store with this slug must be renamed.

## Verification
`node scripts/check-v3.cjs` after npm install: syntax, phone/pagination checks, ID fallbacks, native-dialog/select source scans, admin route and CSS syntax. These passed in the creation environment using global TypeScript/PostCSS. No dependency installation, full type check, Next build or live browser test was performed. Test dropdowns inside dialogs, touch scrolling, all widths 320/390/768/1440, launch scroll, CRUD and chart data before deployment. LocalStorage data is not shared across devices.

Preserve `.git`, `.env*`, and original photos when applying. Back up and merge any changes made after V2.
