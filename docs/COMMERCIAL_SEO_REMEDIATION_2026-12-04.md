# Storefront Commercial and SEO Remediation Report

**Date:** `2026-12-04`
**Repository / Branch:** `D:\Render-Lab-Remediation` (`codex/commercial-seo-remediation-20261204`, branched from `origin/migration/ca510a-1w` at `33b7376`)
**Target Storefront:** `https://render-lab.org/` (Shop ID `103251870010`, `ca510a-1w.myshopify.com`, checkout `https://checkout.render-lab.org`)
**Audit Reference:** [COMMERCIAL_KNOWLEDGE_EXPANSION_INTEGRATION.md](file:///D:/Render-Lab-SEO-Autopilot/docs/expert-knowledge/COMMERCIAL_KNOWLEDGE_EXPANSION_INTEGRATION.md)

---

## 1. Confirmed Storefront Defects

Direct inspection of `33b7376`, Storefront API data across all `97` active products, live DOM/LCP measurements, and live GA4/GTM/checkout network captures established four actionable defects and separated one unverified live condition from a suspected bug:

1. **`ProductGroup.variesBy` & Variant `material` Mismatch on 20 `Finish+Size` Products (`Echoes of War` & `Urban Icon`):**
   - `20` products (`10` in `Echoes of War`, `10` in `Urban Icon`, including `/products/frozen-ground-echoes-of-war`, `/products/fields-of-memory-echoes-of-war`, and `/products/pink-crown-urban-icon`) use Shopify option `Finish` (`Metal`, `Canvas`, `Poster`) instead of `Material`.
   - [`app/lib/seo.ts`](../app/lib/seo.ts) mapped only `/^material$/i` to `https://schema.org/material`, causing `ProductGroup.variesBy` on those `20` PDPs to emit an unsupported inline `@type: "PropertyValue"` object (`{"@type":"PropertyValue","name":"Finish","value":["Metal","Canvas","Poster"]}`) instead of Google's documented Schema.org property URI, and omitted `material` on child `Product` variant nodes.
2. **Above-the-Fold Thumbnail Lazy-Loading & Unprioritized LCP Image Candidate:**
   - Real Chrome `PerformanceObserver` measurements across all five target PDPs confirmed the **actual LCP candidate** on both desktop (`1440x960`) and mobile (`390x844`) is `.product-gallery__slide[data-active] img`, which already carried `loading="eager"` (`loading={index === initialIndex ? 'eager' : 'lazy'}`) but lacked `fetchPriority="high"`.
   - Meanwhile, [`app/components/product/ProductGallery.tsx`](../app/components/product/ProductGallery.tsx) rendered `.product-gallery__thumbs` first in DOM with `loading="lazy"` on every thumbnail, placing `loading="lazy"` on visible above-the-fold thumbnails and causing DOM index-`0` `<img>` inspection to report lazy primary imagery. [`app/components/collection/CollectionHero.tsx`](../app/components/collection/CollectionHero.tsx) also lacked `fetchPriority="high"` alongside `loading="eager"`.
3. **`/collections/posters` Metadata Advertised Unmerchandised Collections:**
   - [`app/lib/collection-directory.ts`](../app/lib/collection-directory.ts) served `<meta name="description">` and `og:description` reading `"from original automotive, abstract, botanical and contemporary collections"`, whereas live Storefront API and directory output show all `20` poster-capable products belong exclusively to `Echoes of War` (`10`) and `Urban Icon` (`10`).
4. **Shipping Policy & Poster Lead-Time Inconsistency:**
   - Shopify's `shop.shippingPolicy.body` served at `/policies/shipping-policy` documented `2–4 business days` production solely for Metal and Canvas prints and omitted matte art posters (`2–4` days production / `5–8` days U.S. transit via Gelato) and all-over-print fleece hoodies (`2–7` days production, `6–9` days U.S. standard transit, `13–16` days U.S. remote transit via Subliminator).
   - [`ProductPurchasePanel.tsx`](../app/components/product/ProductPurchasePanel.tsx), [`ProductConfidenceSections.tsx`](../app/components/product/ProductConfidenceSections.tsx), [`ProductChoiceDialog.tsx`](../app/components/product/ProductChoiceDialog.tsx), [`ProductTechnicalSpecs.tsx`](../app/components/product/ProductTechnicalSpecs.tsx), and [`materials.tsx`](../app/routes/materials.tsx) treated `Metal` and `Canvas` as `2–4 business days` while falling back to vague `"Production time varies by material"` for `Poster`, despite [`seo.ts`](../app/lib/seo.ts) already publishing verified Gelato `handlingTime: 2–4` and `transitTime: 5–8` for `Poster`.
   - Conversely, missing `offers.shippingDetails` on apparel (`fighter-jet-graphic-hoodie`, `sombrero`) was **confirmed intentional**: no merchant-verified U.S. flat USD shipping rate for fleece hoodies exists in the repo, and fabricating an estimated dollar `shippingRate` would violate Google Merchant Center rules.
5. **GA4 / GTM / Checkout Telemetry Clarification:**
   - Static inspection initially showed `GTM-N4SWXDCM` contains `resource.tags: []`, and `root.tsx` defines `window.gtag`. Live Chrome execution with a local HTTP-`204` beacon sink proved that GTM dynamically loads `gtag/js?id=G-ELCN4Z6M92`, dispatches single non-duplicate `page_view`, `view_item`, and `add_to_cart` hits, appends cross-domain linker `&_gl=...` to `https://checkout.render-lab.org/cart/c/...`, and triggers checkout `page_view` + `begin_checkout` via Shopify's Web Pixel. Because authorized Shopify Admin `read_orders` access and paid test transactions remain unavailable, zero recorded purchases cannot yet be attributed to either zero orders or checkout purchase-event loss.

---

## 2. Changes Implemented

1. **Product Variant Structured Data (`ProductGroup.variesBy` & Dimensions):**
   - Updated [`app/lib/seo.ts`](../app/lib/seo.ts) so `getVariesBy` emits only Google-documented Schema.org `variesBy` URIs (`https://schema.org/material`, `https://schema.org/size`, `https://schema.org/color`, `https://schema.org/pattern`) and never emits invalid inline `@type: "PropertyValue"` objects inside `variesBy`.
   - Mapped `Finish` options (`Metal`, `Canvas`, `Poster`) to `https://schema.org/material` and variant `material` strictly when every option value matches recognized print substrates (`/^(metal|canvas|poster|matte\s*paper|paper)$/i`). Preserved conservative fallback (`additionalProperty` on variants, omitted `schema.org/material`) for non-material options such as `Framed` / `Unframed`.
   - Preserved all variant `@id`, `sku`, price, availability, currency, `?Finish=...&Size=...` variant URLs, canonicals, `ProductGroup`, `hasMerchantReturnPolicy`, and verified Gelato U.S. `shippingDetails` rates. Retained intentional omission of `shippingDetails` on apparel (`Size`-only).
2. **Primary Image Loading & Fetch Priority:**
   - Updated [`app/components/product/ProductGallery.tsx`](../app/components/product/ProductGallery.tsx) to add `fetchPriority="high"` alongside `loading="eager"` strictly on the active initial stage image (`index === initialIndex`), keeping offscreen stage slides at `loading="lazy"` without preloading all images.
   - Updated visible initial gallery thumbnails (`index < 4`) from `loading="lazy"` to `loading={index < 4 ? 'eager' : 'lazy'}` so above-the-fold thumbnails load promptly while deeper thumbnails (`index >= 4`) stay lazy.
   - Added `fetchPriority="high"` alongside `loading="eager"` on [`app/components/collection/CollectionHero.tsx`](../app/components/collection/CollectionHero.tsx).
3. **Posters Collection Metadata Consistency:**
   - Updated `COLLECTION_DIRECTORY_SEO.posters.description` in [`app/lib/collection-directory.ts`](../app/lib/collection-directory.ts) to:
     `"Shop Render-Lab museum-quality matte art posters from the Echoes of War and Urban Icon collections, printed for crisp detail and easy framing."` (`139` chars), removing unstocked themes (`automotive`, `abstract`, `botanical`).
4. **Shipping, Handling, Transit & Framing Consistency:**
   - Created [`app/lib/shipping-policy.ts`](../app/lib/shipping-policy.ts) (`alignShippingPolicy`) wired into [`app/routes/policies.$handle.tsx`](../app/routes/policies.$handle.tsx) to distinguish **production / order handling** (`Metal, Canvas & Posters`: `2–4 business days`; `Fleece Hoodies`: `2–7 business days`), **carrier transit** (`Wall Art & Posters U.S.`: `5–8 business days`; `Hoodies U.S. standard`: `6–9 business days`; `Hoodies U.S. remote areas — AK, HI, PR, VI, GU`: `13–16 business days`), **estimated total delivery windows** (`7–12`, `8–16`, `15–23` business days, explicitly marked estimates rather than guarantees), **rate calculation**, **remote-area surcharges**, **geographic limits**, and a direct `/policies/refund-policy` link.
   - Aligned Gelato `2–4 business days` production + `5–8 business days` U.S. transit copy and unframed poster wording across [`ProductPurchasePanel.tsx`](../app/components/product/ProductPurchasePanel.tsx), [`ProductConfidenceSections.tsx`](../app/components/product/ProductConfidenceSections.tsx), [`ProductChoiceDialog.tsx`](../app/components/product/ProductChoiceDialog.tsx), [`ProductTechnicalSpecs.tsx`](../app/components/product/ProductTechnicalSpecs.tsx), and [`materials.tsx`](../app/routes/materials.tsx).

---

## 3. Files Modified

| File | Change Summary |
|---|---|
| [`app/lib/seo.ts`](../app/lib/seo.ts) | Normalize Google-supported `variesBy` URIs, map verified print `Finish` substrates to `material`, keep non-material options conservative. |
| [`app/components/product/ProductGallery.tsx`](../app/components/product/ProductGallery.tsx) | Add `fetchPriority="high"` to `initialIndex` stage image; eager-load initial visible thumbnails (`index < 4`), keep remaining slides/thumbs lazy. |
| [`app/components/collection/CollectionHero.tsx`](../app/components/collection/CollectionHero.tsx) | Add `fetchPriority="high"` to collection hero image. |
| [`app/lib/collection-directory.ts`](../app/lib/collection-directory.ts) | Align `posters` meta/OG description strictly to `Echoes of War` and `Urban Icon` matte posters. |
| [`app/lib/shipping-policy.ts`](../app/lib/shipping-policy.ts) | **New:** `alignShippingPolicy(body)` expanding shipping policy with verified wall art, poster, apparel, and U.S. remote-area breakdown. |
| [`app/routes/policies.$handle.tsx`](../app/routes/policies.$handle.tsx) | Apply `alignShippingPolicy` on `shippingPolicy` loader path. |
| [`app/components/product/ProductPurchasePanel.tsx`](../app/components/product/ProductPurchasePanel.tsx) | Include `Poster` in Gelato `2–4` / `5–8` business-day estimate and clarify unframed mounting note. |
| [`app/components/product/ProductConfidenceSections.tsx`](../app/components/product/ProductConfidenceSections.tsx) | Include `Poster` in Gelato delivery step and U.S. transit note. |
| [`app/components/product/ProductChoiceDialog.tsx`](../app/components/product/ProductChoiceDialog.tsx) | Include `Poster` in Gelato drawer production & transit disclosure. |
| [`app/components/product/ProductTechnicalSpecs.tsx`](../app/components/product/ProductTechnicalSpecs.tsx) | Add explicit `Poster` specification (`"Archival matte paper print; frame not included."`). |
| [`app/routes/materials.tsx`](../app/routes/materials.tsx) | Align poster production (`2–4 business days`) and standard U.S. transit (`5–8 business days`) estimate wording. |
| [`app/lib/seo.test.ts`](../app/lib/seo.test.ts) | Test `Finish` substrate mapping (`Poster`, `Canvas`, `Metal`), non-material `Framed`/`Unframed` guard, and apparel `Size`-only behavior. |
| [`app/components/product/ProductGallery.test.tsx`](../app/components/product/ProductGallery.test.tsx) | Verify `fetchPriority="high"` and `loading` behavior across stage slides and thumbnails. |
| [`app/lib/collection-directory.test.ts`](../app/lib/collection-directory.test.ts) | Guard `posters` description against unmerchandised themes (`automotive`, `abstract`, `botanical`). |
| [`app/test/seo-route-meta.test.ts`](../app/test/seo-route-meta.test.ts) | Update expected `/collections/posters` SEO description assertion. |
| [`app/test/refund-policy-route.test.ts`](../app/test/refund-policy-route.test.ts) | Verify `alignShippingPolicy` expands legacy copy with poster/apparel/remote timelines and return link. |
| [`app/components/product/ProductDetails.test.tsx`](../app/components/product/ProductDetails.test.tsx) | Update technical spec negative assertion for new poster copy. |
| [`docs/COMMERCIAL_SEO_REMEDIATION_2026-12-04.md`](../docs/COMMERCIAL_SEO_REMEDIATION_2026-12-04.md) | Storefront remediation verification report. |

---

## 4. Products and Templates Affected

- **Variant `ProductGroup` & Gelato Poster Delivery (`20` `Finish+Size` products):** All `10` `Echoes of War` products (including `/products/frozen-ground-echoes-of-war`, `/products/fields-of-memory-echoes-of-war`) and all `10` `Urban Icon` products (including `/products/pink-crown-urban-icon`).
- **Two-Format Wall Art (`70` `Material+Size` products):** Including `/products/after-the-collapse` and `/products/carnivora-no-01-open-trap` (LCP `fetchPriority="high"` and initial thumbnail loading alignment).
- **Apparel (`7` active fleece hoodies):** Including `/products/fighter-jet-graphic-hoodie` and `/products/sombrero` (gallery `fetchPriority="high"` and thumbnail loading; `variesBy: ["https://schema.org/size"]` and intentionally omitted unverified `shippingDetails`). Zero active graphic tees exist in the catalog.
- **Directory, Guide & Policy Templates:** `/collections/posters`, `/materials`, `/policies/shipping-policy`, plus shared collection hero (`CollectionHero.tsx`) and product routes (`products.$handle.tsx`).

---

## 5. Before-and-After Evidence

| Surface / Check | Before (Live `33b7376`) | After (Preview Build `codex/commercial-seo-remediation-20261204`) |
|---|---|---|
| `frozen-ground-echoes-of-war` `variesBy` | `[{"@type":"PropertyValue","name":"Finish","value":["Metal","Canvas","Poster"]},"https://schema.org/size"]` | `["https://schema.org/material","https://schema.org/size"]` |
| `frozen-ground` / `fields-of-memory` / `pink-crown` variant[0] | `material: undefined`, `additionalProperty: [{name:"Finish",value:"Metal"}]` | `material: "Metal"` (and `"Canvas"` / `"Poster"`), no `additionalProperty` |
| Active LCP stage image (`5` PDPs) | `loading="eager"`, `fetchpriority=null` | `loading="eager"`, `fetchpriority="high"`, offscreen stage slides remain `loading="lazy"` |
| DOM `<img>` index `0` (gallery thumb strip) | `loading="lazy"` across all thumbnails | `loading="eager"` for `index < 4`, `loading="lazy"` preserved for `index >= 4` |
| `/collections/posters` meta/OG description | Advertised `automotive, abstract, botanical and contemporary collections` | Advertises stocked `Echoes of War` and `Urban Icon` matte art posters |
| `/policies/shipping-policy` copy | Mentioned `2–4 business days` for metal/canvas only; omitted posters, hoodies, and U.S. remote areas | Explicitly separates Gelato (`2–4` prod / `5–8` U.S. transit), Subliminator hoodies (`2–7` prod / `6–9` U.S. std / `13–16` U.S. remote), totals, rate rules, and estimates disclaimer |

---

## 6. Structured-Data Validation

Rendered `<script type="application/ld+json">` inspection on the production build (`http://127.0.0.1:4320`):

- `/products/frozen-ground-echoes-of-war` (`9` variants), `/products/fields-of-memory-echoes-of-war` (`9` variants), `/products/pink-crown-urban-icon` (`9` variants):
  - `ProductGroup.variesBy`: `["https://schema.org/material","https://schema.org/size"]`
  - Every child `Product` variant emits `material` (`Metal` | `Canvas` | `Poster`), `size` (`12×16` | `18×24` | `24×32`), unique `@id` & `sku`, exact `url` (`?Finish=...&Size=...`), `price`, `priceCurrency: "USD"`, `availability`, `shippingDetails` (`$4.90`–`$31.84` USD verified Gelato U.S. rates, `handlingTime: 2–4 DAY`, `transitTime: 5–8 DAY`), and `hasMerchantReturnPolicy` (`https://render-lab.org/#merchant-return-policy`).
- `/products/after-the-collapse` & `/products/carnivora-no-01-open-trap`: `variesBy: ["https://schema.org/material","https://schema.org/size"]`, `shippingDetails: true`, `hasMerchantReturnPolicy: true`.
- `/products/fighter-jet-graphic-hoodie` & `/products/sombrero`: `variesBy: ["https://schema.org/size"]`, `size: "M".."4XL"`, `price: "79.0"`, `priceCurrency: "USD"`, `hasMerchantReturnPolicy: true`, `shippingDetails` intentionally omitted pending verified Shopify hoodie shipping flat-rate confirmation.
- Google Rich Results Test web UI was not run externally because changes remain local on branch `codex/commercial-seo-remediation-20261204` (`NO_DEPLOY`).

---

## 7. Image Loading Measurements

Measured with Chrome `158.0.8127.91` `PerformanceObserver` (`largest-contentful-paint`) on local preview (`127.0.0.1:4320`, production assets + live CDN media). Live vs. local preview numbers differ slightly because of localhost HTML latency vs. Oxygen edge CDN; markup-level changes are not claimed as field CrUX Core Web Vitals improvements without post-deploy CrUX/Lighthouse comparison.

| PDP Handle | Before Live Desktop LCP (`1440×960`) | After Preview Desktop LCP (`1440×960`) | Before Live Mobile LCP (`390×844`) | After Preview Mobile LCP (`390×844`) | Active Stage Attributes (After) | First DOM `<img>` Loading (Before -> After) |
|---|---|---|---|---|---|---|
| `after-the-collapse` | `1256 ms` | `536 ms` | `664 ms` | `548 ms` | `loading="eager"`, `fetchpriority="high"` | `lazy` -> `eager` |
| `carnivora-no-01-open-trap` | `1380 ms` | `1320 ms` | `1088 ms` | `416 ms` | `loading="eager"`, `fetchpriority="high"` | `lazy` -> `eager` |
| `frozen-ground-echoes-of-war` | `1060 ms` | `480 ms` | `588 ms` | `432 ms` | `loading="eager"`, `fetchpriority="high"` | `lazy` -> `eager` |
| `fighter-jet-graphic-hoodie` | `1064 ms` | `528 ms` | `736 ms` | `432 ms` | `loading="eager"`, `fetchpriority="high"` | `lazy` -> `eager` (`index >= 4` thumbs `lazy`) |
| `sombrero` | `1480 ms` | `560 ms` | `904 ms` | `492 ms` | `loading="eager"`, `fetchpriority="high"` | `lazy` -> `eager` |

---

## 8. Analytics Verification

Measured on live `https://render-lab.org/products/frozen-ground-echoes-of-war` -> `https://checkout.render-lab.org` in Chrome using an HTTP-`204` network interceptor (zero production GA4 or Pinterest events transmitted):

- **Storefront Domain & Container:** `app/root.tsx` loads `GTM-N4SWXDCM`, which dynamically loads `gtag/js?id=G-ELCN4Z6M92&cx=c&gtm=...` when `Shopify.customerPrivacy.analyticsProcessingAllowed()` is `true`.
- **Storefront Events Observed (No Duplicates):**
  - `page_view` (`tid=G-ELCN4Z6M92`, `dp=/products/frozen-ground-echoes-of-war`) — `1` request.
  - `view_item` (`cu=USD`, `epn.value=79`, `pr1` item ID `gid://shopify/ProductVariant/68088780915002`, `Metal / 12×16`) — `1` request.
  - `add_to_cart` (`cu=USD`, `epn.value=79`, qty `1`) — `1` request after clicking `Add to cart`.
  - Pinterest Tag `2612416049289` (`pagevisit`, `addtocart`, `product_id: "68088780915002"`, `product_category: "Wall Art"`) — `1` event each.
- **Cross-Domain / Subdomain Linker & Checkout Hand-Off:**
  - `cart.checkoutUrl` resolves to `https://checkout.render-lab.org/cart/c/...`.
  - Navigating to checkout preserved GA4 cross-domain linker query `&_gl=1*...*_ga*...*_ga_ELCN4Z6M92*...`.
  - On `https://checkout.render-lab.org/checkouts/cn/.../en-us`, Shopify's Google & YouTube Web Pixel (`gtag/js?id=G-ELCN4Z6M92`, `GTM-K8WCVRQZ`, `MC-MBMZSDNBR4`) dispatched `en=page_view` and `en=begin_checkout` (`gcs=G111`).
- **Unverified Scope (`purchase` & Live Order Count):** Authorized read-only Shopify Admin `read_orders` credentials were unavailable (`shopify_read: configured_unverified`), and placing paid test transactions is prohibited. Whether `0` GA4 purchases reflects zero live orders or a checkout `purchase` pixel gap remains **UNVERIFIED** pending operator checks below.

---

## 9. Remaining Operator Actions

1. **Verify Shopify Admin Orders & GA4 DebugView `purchase` Event:**
   - Check Shopify Admin -> **Orders** for `ca510a-1w.myshopify.com` (`2026-11-05`–`2026-12-04`) to confirm whether `0` orders occurred or paid orders were omitted from GA4.
   - Open Google Analytics 4 -> **Admin -> DebugView** (`properties/561070081`), run one operator-approved Bogus/test-gateway or controlled test checkout on `checkout.render-lab.org` (filtering test traffic cleanly), and confirm `purchase` fires once with `transaction_id`, `value`, `currency: "USD"`, and `items`.
   - Confirm in GA4 Admin -> **Data Streams -> Web Stream -> Enhanced Measurement** that automatic `"Page changes based on browser history events"` is disabled (per [`docs/GA4_DATALAYER.md`](./GA4_DATALAYER.md)) to prevent double SPA `page_view` counts, and confirm `render-lab.org` + `checkout.render-lab.org` + `ca510a-1w.myshopify.com` appear in cross-domain settings & internal IP filters exclude owner/dev IPs.
2. **Sync Shopify Admin Shipping Policy Copy (Optional Checkout Parity):**
   - `https://render-lab.org/policies/shipping-policy` aligns policy text in Hydrogen via `alignShippingPolicy`. To reflect identical poster, apparel, and U.S. remote-area tables on Shopify Checkout's modal policy, paste the updated HTML from [`app/lib/shipping-policy.ts`](../app/lib/shipping-policy.ts) into **Shopify Admin -> Settings -> Policies -> Shipping policy**.
3. **Confirm Apparel Shipping Rate (If Product-Level JSON-LD Desired):**
   - Provide Shopify Admin flat U.S. shipping rates (`USD`) for fleece hoodies if product-level `offers.shippingDetails` on apparel PDPs is desired; otherwise Merchant Center shipping-table configuration remains sufficient.
4. **Reconcile Existing Dirty Working Directory Before Merge:**
   - Preserve or clean the separate dirty checkout at `D:\Render-Lab-Replacement` (`2160d56`) before merging `codex/commercial-seo-remediation-20261204`.

---

## 10. Tests and Build Results

Executed in `D:\Render-Lab-Remediation`:

- `npm run typecheck` (`shopify hydrogen codegen && react-router typegen && tsc --noEmit`): passed (`exit 0`).
- `npm test` (`vitest run`): **`54` test files passed, `431` tests passed, `0` failed, `0` skipped** (`16.61s`).
- `npm run lint` (`eslint --no-error-on-unmatched-pattern .`): passed (`0` issues).
- `npm run build` (`shopify hydrogen build --codegen`): passed (`dist/server/index.js` `745.56 kB`, gzip `218.43 kB`).
- **Interactive Preview Verification (`127.0.0.1:4320`):**
  - Variant switching (`frozen-ground-echoes-of-war`: `?Finish=Poster&Size=12×16`, `$29.00`, updated `'Typically produced in 2–4 business days'`, `'Frame not included'`), thumbnail click (`1 / 3`), and Cart drawer Add-to-Cart (`https://checkout.render-lab.org/cart/c/...`) passed.
  - Note: Under Node 24 local preview only, Hydrogen's `/api/unstable/graphql.json` customer-privacy proxy returned `HTTP 500` due to `undici` `RequestInit.duplex`; on live Oxygen Workers (`https://render-lab.org`), no such `500` occurs.
- **REA Browser Verification (`http://127.0.0.1:4320`):**
  - Desktop `1440×960` `/products/frozen-ground-echoes-of-war`: `ev_225df2f791596498da2528d04aa10df41dfb53160ec2f64789d82068c7089a6a` (`completed/complete`).
  - Mobile `390×844` `/products/fighter-jet-graphic-hoodie`: `ev_36c035e87c9996fe559dc11136e6aeabad19c1c581023a62c5a380a286e98d63` (`completed/complete`).
  - Desktop `1440×960` `/collections/posters`: `ev_18f22a61c67a2a2b28a104aaf95f1a47d8a6e178dc10917e657696761ef88e29` (`completed/complete`).
  - Mobile `390×844` `/policies/shipping-policy`: `ev_7b370e8d4c81fb3d62c0d097bccde2bf6d9c9b8393fc3ca34bc491454dfcecd8` (`completed/complete`).

---

## 11. Deployment and Rollback Instructions

### Review & Oxygen Preview Deployment (After Operator Approval)

```powershell
cd D:\Render-Lab-Remediation
git log -1 --stat
# Push branch for PR review and Oxygen preview:
git push -u origin codex/commercial-seo-remediation-20261204
# Deploy strictly to Oxygen preview after Shopify CLI auth:
npx shopify hydrogen deploy --shop ca510a-1w.myshopify.com --preview
```

### Rollback

- **Before merge/deploy:** Discard or delete branch `codex/commercial-seo-remediation-20261204` (`git worktree remove D:\Render-Lab-Remediation`; production remains untouched at `origin/migration/ca510a-1w` `33b7376`).
- **After merge/deploy:** Revert the merge/remediation commit on `migration/ca510a-1w` (`git revert <commit-sha>`) and redeploy commit `33b7376` (`origin/migration/ca510a-1w`) or roll back to the prior Oxygen deployment ID via Shopify Admin -> **Sales channels -> Hydrogen -> Storefront `1000186406`**.
