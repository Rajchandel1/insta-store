# Arrlo V2 — frontend fixes

This package is based on the previously supplied `arrlo-stabilized.zip`, not the current GitHub repository or any changes you made afterward. It retains the six existing storefront renderers, the Next.js stack and the LocalStorage key. Back up your current work and preserve original binary assets and environment files before merging.

## Implemented

- Landing: inline SVG icons, the six current template names without mock template cards, redesigned illustrative review cards, working Privacy and Terms routes, and route pending feedback on build/sign-in links. Removed unsupported user-count and growth claims and clearly labeled illustrative reviews/showcases.
- Onboarding: Shop → Theme → Launch. The former Products route redirects to Theme. Indian seller mobile validation is limited to ten national digits with a separate +91 prefix. Existing +91 numbers are normalized. Sample catalogs for the eight shop categories use local SVG illustrations; Other shows bag examples. These samples are preview-only and are never inserted into the real catalog. Theme cards and their Preview controls open the same full preview; Select template selects directly. The selected full preview is no longer inside a padded, fixed-height nested card. Launch uses the actual selected storefront, including a real empty catalog for a new shop. Mobile heading, notification card, new-tab storefront link and dashboard pending feedback updated.
- Navigation: reusable pending link component and Next.js loading boundaries with skeletons. Reduced picker work by rendering lightweight thumbnails instead of six entire template trees on initial mount. Removed artificial sign-in delay. Social login buttons remain unavailable because authentication is a mock.
- Dashboard: 2×2 metrics, a status-distribution pie chart with accessible counts, filters for today / last 7 days / current month / current year, top five ranked products (including zero-order products if needed), newest three orders plus See all orders, mobile-friendly linked quick actions. Product count is the current catalog count and recent orders are independent of the analytics date filter. Order value is not confirmed payment revenue.
- Orders: status dropdown, search, five records per page, mobile-visible order amount and View button. See all orders routes to `/dashboard/orders` (interpreted as the order list, not Products).
- Products: 10 catalog entries per page, 10 reviews per page, prominent Catalog/Reviews controls, page clamping and reset on review filter change, direct optimized image upload in the product editor.
- Settings: Indian mobile validation, reserved slug checks, shared template preview, auto-fading 3.5-second save toast, destructive reset confirmation modal, and preservation of newer product/order data when saving settings. Reset still deletes local store data only after confirmation; no backup restoration service was added.
- Additional: notification preference storage failure handling, local notification wording, audio context cleanup, and cross-tab reset handling.

## Important limitations

- Mobile format checks assume Indian numbers and cannot confirm number ownership or whether the number has an active WhatsApp account. OTP verification requires backend integration.
- The six current themes were retained, not redesigned from scratch. Category visuals are locally generated illustrative SVGs, not professional product photographs. Replace them if desired.
- Privacy and Terms pages are prototype drafts reflecting the actual code. The operator must add its real identity/contact details and review the policies for its jurisdiction before launch.
- LocalStorage remains the only database. Store sharing across browsers/devices, real sign-in, synchronized orders, server-side authorization, push notifications and payments are not production-ready. No actual seller testimonials were supplied.
- `loading.tsx` and pending feedback improve perceived responsiveness; no measured latency improvement or cross-browser layout guarantee is claimed.
- The original Repomix export did not contain binary product/template photos; preserve your original images during the merge.

## Verification performed

- 49 TS/TSX source files transpiled without syntax diagnostics.
- 8 phone-format checks, 5 pagination checks, and presence checks for 24 category sample SVGs passed.
- Both CSS files parsed successfully using PostCSS.
- npm dependency installation was blocked: offline cache was missing @types/node, and the npm registry could not be resolved in this environment. Full TypeScript semantic checking, production build and browser testing were not run.
- The older scripts in `scripts/` were retained for reference; some assumptions (old onboarding steps and template thumbnails) may no longer match V2. Use the new checks and manual test plan.

## Local verification before pushing

Run from the folder containing package.json:

```bash
npm install
node scripts/check-v2.cjs
npx tsc --noEmit
npm run build
npm run dev
```

Test at 320, 360, 390, 430, 768, 1024 and 1440 CSS pixels, in Chrome and Safari where possible. Test a clean browser profile and an existing store.

1. Click every landing build CTA; verify immediate pending feedback, no repeated navigation, and the legal links.
2. Enter invalid mobile values, a valid ten-digit number, pasted +91 numbers, and extra digits. Continue should be disabled for invalid format.
3. Choose every shop category, inspect every theme, open/close with keyboard and tap, select a theme and inspect the full preview. Verify samples are absent from the real catalog.
4. Launch with long store names; verify no clipping and that View my store opens a separate tab. Enable/dismiss notifications and open dashboard.
5. Add at least 11 real test products and 11 reviews; verify ten entries per page, empty states and page clamping after deletion. Add more than five orders and test all status filters and search. Verify mobile order details and order totals are visible.
6. Check dashboard on zero orders, a single status, several statuses, and date boundaries. Recent orders should be the latest three, regardless of date filter.
7. Save settings, wait for the toast to disappear, try invalid phone/slug, and test reset cancellation before testing reset on a disposable browser profile. Verify settings changes do not overwrite newly recorded orders.
8. Inspect the six storefronts and product pages for overflow, modal clipping, and touch/keyboard accessibility.
