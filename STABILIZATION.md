# Arrlo frontend stabilization

This is a reconstructed source project from the supplied Repomix export. All six active storefront templates and the original Next.js/React architecture are retained.

## Run

From the project directory, run `npm install`, then `npm run dev`. Open http://localhost:3000. Run `npx tsc --noEmit` and `npm run build` before deployment. The original dependency versions are retained; review and update dependencies before public deployment.

## Changes

- Positive finite price checks in onboarding and the product editor; blank/invalid input cannot be saved.
- Quantity range 1–99 (a UI cap, not inventory tracking), phone validation, sold-out guard.
- WhatsApp opens a draft without creating an unconfirmed dashboard order. Form orders are explicitly browser-local demo orders.
- Storage failure alerts and aborted navigation/save-success state when writes fail.
- Store and product refresh on local and cross-tab storage events.
- Removed automatic demo-order seeding on launch and fabricated dashboard performance indicators.
- Currency consistency, actual host in preview URL, native share with clipboard fallback and truthful copy feedback.
- WebP conversion for uploads, transparent image support and upload errors.
- Product image fallbacks, gallery selection resilience and preview external link guard.
- Native accessible product/order dialogs, keyboard escape, scroll containment, focus restoration, touch targets and safe-area spacing.
- Responsive mobile landing navigation, dashboard layout, theme picker, checkout and product details, narrow viewport and long-text handling. Existing per-template responsive CSS retained.

## Assets and limits

Repomix excluded binary image files, including original three sample photos. This package includes simple SVG sample illustrations instead, plus an unavailable-image fallback. Existing remote product URLs remain unchanged. For the original sample appearance, restore your original public folder and revert the three sample URL extensions in ThemePicker.tsx to .jpg. Generated build/cache files and review screenshots are intentionally excluded. The original review scripts are retained but may contain outdated expectations (e.g. demo orders and WhatsApp order recording).

No backend is added. Public links, authentication, real order transmission, reviews and inventory remain prototype features. LocalStorage is not production-safe for shared customer data. WhatsApp send confirmation is not available without an appropriate integration.

## Verification

All 37 source TypeScript/TSX files were parsed using the installed TypeScript compiler with zero syntax diagnostics. Dependency installation could not be completed because the environment has no cached dependencies. Full type-check, production build and actual browser layout/interaction testing have not been performed.

Manual verification: test landing, sign-in, onboarding, dashboard, all six storefronts and product pages at widths 320, 375, 390, 430, 768, 1024, 1440 and 1920. Check long product/store names, bad image URLs, invalid prices, storage quota errors, keyboard dialog navigation, touch targets, sold-out products, quantity 1/99, native sharing and cross-tab updates. Confirm no horizontal overflow and no obscured controls. Repeat on mobile Safari and Chrome.
