# Varsha Silver · 701 · ચકાસણી ચાલુ છે

Partially implemented 55, Verified 582, Implemented but not verified 28, Externally blocked 36, Not implemented 0. N/A 0. 83.02%. 16 December 2026 · 0a59f24 · 119 open, 54 high priority.

16 ડિસેમ્બર • મૂળ ક્રમ અને લખાણ સાચવ્યાં છે. રોજના નિયંત્રણોની કસોટીથી બાકી 119 મુદ્દાની સ્થિતિ બદલાઈ નથી.

Original wording is the acceptance target. See TEST_REPORT.md for evidence keys. API = app/api/[...action]/route.ts. Page = app/[[...page]]/page.tsx. Source paths for gaps are inspection targets. Provisional classifications need case-level review, especially partial rows. Baseline d3c818d.

### મૂળ ફેઝ 0

| ID | મૂળ આવશ્યકતા | Status | Source or inspection target | Evidence / gap and next step |
|---|---|---|---|---|
| 00.001 | Read README.md, work.md and all project documentation. | Partially implemented | TEST_REPORT.md + Git 89a65bf | Tracked guides mapped to Git and checked for guide coverage. Historical full reading and review logs unavailable. |
| 00.002 | Inspect the complete source code. | Partially implemented | TEST_REPORT.md + Git 89a65bf | Source inventory, lint, type, query and duplicate scans recorded. No full per-module manual review log survives. |
| 00.003 | Inspect the database schema and migrations. | Verified | lib/db.mjs migrate + scripts/migration.test.mjs | Schema and indexes inspected. Empty and v20 restores reached v22 twice with integrity and FK checks. |
| 00.004 | Inspect frontend, backend, APIs and admin panel. | Verified | scripts/checklist-audit.mjs + scripts/checkout-mode.test.mjs + scripts/browser.test.mjs | 35 distinct form POST targets match handlers. 12 admin routes, 26 protected actions and five exports checked. Page and browser coverage recorded separately. |
| 00.005 | Inspect dependencies and configuration. | Verified | package.json + package-lock.json + next.config.mjs + scripts/checkout-mode.test.mjs | npm ls and all direct installed versions matched lock. Invalid mode denied POST with 403, no orders or stock changes. |
| 00.006 | Inspect all customer and admin workflows. | Partially implemented | TEST_REPORT.md + Git 89a65bf | 35 form routes mapped. Historical phone, merchant and deployed end-to-end evidence missing. |
| 00.007 | Identify broken features. | Verified | scripts/shop.mjs snapshot + scripts/backup.test.mjs | Fixed automatic pre-backup migration and missing input validation. Missing and blank sources fail without rotating good copies. |
| 00.008 | Identify incomplete functionality. | Verified | REMAINING_WORK.md + 05.030 | Identified limited optional green-screen support and pending off-host restore evidence. |
| 00.009 | Identify UI/UX problems. | Verified | lib/product-photo-picker.tsx ProductEditGuard + scripts/browser.test.mjs guardActive | Product edits could be lost on navigation. Edge verified the prior fix for name changes, price edits and undo. |
| 00.010 | Identify mobile responsiveness issues. | Partially implemented | scripts/browser.test.mjs checkReadable | No clipping found on sampled report and receipt fields at 320 and 375. Check physical phone keyboards and long translated labels. |
| 00.011 | Identify performance issues. | Verified | scripts/lighthouse.mjs + TEST_REPORT.md | Prior local mobile homepage trace recorded 3.3 s LCP and estimated 53 KiB unused JS. Production speed unmeasured. |
| 00.012 | Identify database integrity issues. | Verified | MASTER_CHECKLIST.md + TEST_REPORT.md | DB |
| 00.013 | Identify security vulnerabilities. | Partially implemented | MASTER_CHECKLIST.md + TEST_REPORT.md | Addressed stale authorization during writes, lost login counts and unpublished bag data. Further independent review pending. |
| 00.014 | Identify incorrect calculations. | Partially implemented | MASTER_CHECKLIST.md + TEST_REPORT.md | Checked 792 price and percentage pairs, tax rounding, free shipping boundaries and receipt conflicts. Business examples and returns still pending. |
| 00.015 | Identify broken links. | Verified | scripts/checkout-mode.test.mjs links | Internal anchors on ten routes and all sitemap locations returned 200 on loopback fixture. External sites excluded. |
| 00.016 | Identify duplicate or unnecessary code. | Verified | scripts/checklist-audit.mjs + lib/reports.ts | Reviewed repeated validation, media URLs and date formatting. Shared recordId, mediaPath and formatDate. No identical four-line blocks of 120+ characters after trimming in app/lib JS/TS sources. |
| 00.017 | Identify missing validation. | Verified | scripts/shop.mjs snapshot + scripts/backup.test.mjs | Fixed automatic pre-backup migration and missing input validation. Missing and blank sources fail without rotating good copies. |
| 00.018 | Identify production deployment problems. | Verified | DEPLOYMENT_GUIDE.md + scripts/acceptance.test.mjs | Local robots disallows crawling. Public HTTPS origin, persistent SQLite storage and off-host restore must be validated before launch. |
| 00.019 | Check existing sample products, orders and images. | Verified | TEST_REPORT.md local inventory | Read-only totals 40 sample products, 0 orders, 40 source photos. All 40 public assets identical to separate backup. |
| 00.020 | Feature name | Verified | FEATURE_AUDIT.csv + scripts/checklist-audit.mjs | Feature name column populated for all rows from provisional checklist. |
| 00.021 | Current status | Verified | FEATURE_AUDIT.csv + scripts/checklist-audit.mjs | Current status column populated for all rows from provisional checklist. |
| 00.022 | Existing problems | Verified | FEATURE_AUDIT.csv + scripts/audit-plans.mjs | Existing problems present for each open ID. Shared evidence needs grouped. Plans are provisional. |
| 00.023 | Required improvements | Verified | FEATURE_AUDIT.csv + scripts/audit-plans.mjs | Required improvements present for each open ID. Shared evidence needs grouped. Plans are provisional. |
| 00.024 | Priority | Verified | FEATURE_AUDIT.csv + scripts/checklist-audit.mjs | Suggested priority column populated for all rows from provisional checklist. |
| 00.025 | Implementation status | Verified | FEATURE_AUDIT.csv + scripts/checklist-audit.mjs | Implementation status column populated for all rows from provisional checklist. |
| 00.026 | Testing status | Verified | FEATURE_AUDIT.csv + scripts/checklist-audit.mjs | Testing status column populated for all rows from provisional checklist. |
| 00.027 | Remaining work | Verified | FEATURE_AUDIT.csv + scripts/audit-plans.mjs | Remaining work present for each open ID. Shared evidence needs grouped. Plans are provisional. |
| 00.028 | Create a verified database and image backup before changes. | Verified | MASTER_CHECKLIST.md + TEST_REPORT.md | DB |
| 00.029 | Create a Git checkpoint. | Verified | MASTER_CHECKLIST.md + TEST_REPORT.md | Git d3c818d |
| 00.030 | Do not delete existing working features or business data. | Implemented but not verified | TEST_REPORT.md + Git 89a65bf | No tracked files removed versus ffd3a9e. Earlier untracked shop data and every legacy behavior cannot be reconstructed. |
| 00.031 | Do not stop after generating the audit report. Continue implementing the fixes phase by phase. | Verified | Git history efa2f8e to b4933ec + TEST_REPORT.md | Implemented fixes after audit and tested checkout, reports, migration and backups. |

### મૂળ ફેઝ 1

| ID | મૂળ આવશ્યકતા | Status | Source or inspection target | Evidence / gap and next step |
|---|---|---|---|---|
| 01.001 | Maintain a premium, elegant, international jewellery brand appearance. | Partially implemented | app/[[...page]]/page.tsx Page + lib/storefront-ui.tsx | Incomplete coverage. Trace missing cases and test |
| 01.002 | Clean and luxurious design. | Implemented but not verified | app/[[...page]]/page.tsx Page + lib/storefront-ui.tsx | 96 viewport checks passed. Visual approval of the overall design remains open. |
| 01.003 | Premium typography. | Implemented but not verified | app/[[...page]]/page.tsx Page + lib/storefront-ui.tsx | Gujarati headings and search checked at narrow widths. Review type sizes on both physical devices. |
| 01.004 | Elegant colours. | Implemented but not verified | app/[[...page]]/page.tsx Page + lib/storefront-ui.tsx | Colour choices require storefront review on representative displays. |
| 01.005 | Professional spacing. | Implemented but not verified | app/[[...page]]/page.tsx Page + lib/storefront-ui.tsx | No horizontal overflow on checked paths. Complete spacing review at text zoom pending. |
| 01.006 | High-quality product presentation. | Partially implemented | app/[[...page]]/page.tsx Page + lib/storefront-ui.tsx | Incomplete coverage. Trace missing cases and test |
| 01.007 | No unnecessary animations. | Verified | scripts/checkout-mode.test.mjs | App CSS and components reviewed for transitions and animation. Edge at 320px found zero active animations on home, collections, product and privacy after navigation. |
| 01.008 | No excessive visual clutter. | Partially implemented | app/[[...page]]/page.tsx Page + lib/storefront-ui.tsx | Incomplete coverage. Trace missing cases and test |
| 01.009 | Consistent branding. | Implemented but not verified | app/[[...page]]/page.tsx Page + lib/storefront-ui.tsx | Check brand treatment across storefront, receipts and installed admin icon. |
| 01.010 | Excellent mobile experience. | Partially implemented | app/[[...page]]/page.tsx Page + lib/storefront-ui.tsx | Incomplete coverage. Trace missing cases and test |
| 01.011 | Homepage | Verified | Page Frame, Grid, ProductGallery + lib/storefront-ui.tsx | A homepage. Headings, description, image markup and sections. |
| 01.012 | Header | Verified | Page Frame, Grid, ProductGallery + lib/storefront-ui.tsx | A six public routes. Shop navigation header. |
| 01.013 | Navigation menu | Verified | Page Frame, Grid, ProductGallery + lib/storefront-ui.tsx | B navigation drawer opens and Escape dismisses it. |
| 01.014 | Mobile bottom navigation | Verified | Page Frame, Grid, ProductGallery + lib/storefront-ui.tsx | B Mobile shortcuts Shop link navigates to collections at 390px. |
| 01.015 | Footer | Verified | Page Frame, Grid, ProductGallery + lib/storefront-ui.tsx | A six public pages. Customer care footer. |
| 01.016 | Collection pages | Verified | Page Frame, Grid, ProductGallery + lib/storefront-ui.tsx | B collections navigation + A occasion pages. |
| 01.017 | Category pages | Verified | Page Frame, Grid, ProductGallery + lib/storefront-ui.tsx | A rings category contains published fixture and cover alt. |
| 01.018 | Product listing | Verified | Page Frame, Grid, ProductGallery + lib/storefront-ui.tsx | A category and search product listing. |
| 01.019 | Product details | Verified | app/[[...page]]/page.tsx Page + lib/storefront-ui.tsx | A search/wishlist/cart/edits + B history |
| 01.020 | Product gallery | Verified | Page Frame, Grid, ProductGallery + lib/storefront-ui.tsx | B gallery and A cover, photo ordering and replacement. |
| 01.021 | Product zoom | Verified | Page Frame, Grid, ProductGallery + lib/storefront-ui.tsx | B larger photo dialog opens, Escape closes and returns focus. |
| 01.022 | Search | Verified | Page Frame, Grid, ProductGallery + lib/storefront-ui.tsx | A search?q=acceptance and size/price exclusions. |
| 01.023 | Advanced filters | Verified | app/[[...page]]/page.tsx Page + lib/storefront-ui.tsx | A search/wishlist/cart/edits + B history · A/B HTTP: min/max INR, size and stock filters |
| 01.024 | Sorting | Verified | Page search and product | A sort loop both price directions against DB, related heading. |
| 01.025 | Wishlist | Verified | app/[[...page]]/page.tsx Page + lib/storefront-ui.tsx | A search/wishlist/cart/edits + B history |
| 01.026 | Shopping bag | Verified | app/[[...page]]/page.tsx Page + lib/storefront-ui.tsx | A search/wishlist/cart/edits + B history |
| 01.027 | Recently viewed products | Verified | app/[[...page]]/page.tsx Page + lib/storefront-ui.tsx | A search/wishlist/cart/edits + B history · A/B Edge: previous product appears and history can be cleared |
| 01.028 | Related products | Verified | Page search and product | A sort loop both price directions against DB, related heading. |
| 01.029 | Recommended products | Verified | Page Frame, Grid, ProductGallery + lib/storefront-ui.tsx | C productHtml. Published real featured item in another category triggers recommendations. |
| 01.030 | New arrivals | Verified | Page Frame, Grid, ProductGallery + lib/storefront-ui.tsx | A /new-arrivals and homepage ordering. |
| 01.031 | Best sellers | Verified | Page Frame, Grid, ProductGallery + lib/storefront-ui.tsx | A /bestsellers and curated heading order. |
| 01.032 | Featured products | Verified | Page Frame, Grid, ProductGallery + lib/storefront-ui.tsx | A homepage featured section. |
| 01.033 | Festival collections | Verified | app/[[...page]]/page.tsx Page + lib/storefront-ui.tsx | A search/wishlist/cart/edits + B history · A/B HTTP: owner assignment and public festival feed |
| 01.034 | Wedding collections | Verified | app/[[...page]]/page.tsx Page + lib/storefront-ui.tsx | A search/wishlist/cart/edits + B history · A/B HTTP: owner assignment and public wedding feed |
| 01.035 | Gift collections | Verified | app/[[...page]]/page.tsx Page + lib/storefront-ui.tsx | A search/wishlist/cart/edits + B history · A/B HTTP: owner assignment and public gift feed |
| 01.036 | Customer support | Verified | Page Frame, Grid, ProductGallery + lib/storefront-ui.tsx | A /contact support and WhatsApp. |
| 01.037 | FAQ | Verified | Page Frame, Grid, ProductGallery + lib/storefront-ui.tsx | A /faq HTTP 200 and heading. |
| 01.038 | About showroom | Verified | Page Frame, Grid, ProductGallery + lib/storefront-ui.tsx | A /about HTTP 200 and heading. |
| 01.039 | Contact page | Verified | Page Frame, Grid, ProductGallery + lib/storefront-ui.tsx | A /contact heading, support, map. |
| 01.040 | Google Maps integration | Verified | Page Frame, Grid, ProductGallery + lib/storefront-ui.tsx | A showroomMap expected maps.app.goo.gl link. |
| 01.041 | Instagram integration | Verified | Page Frame, Grid, ProductGallery + lib/storefront-ui.tsx | A Instagram profile link and invalid input. |
| 01.042 | WhatsApp integration | Verified | Page Frame, Grid, ProductGallery + lib/storefront-ui.tsx | A transparent + C orderLink. WhatsApp hrefs checked without sending. |
| 01.043 | Support English and Gujarati where practical, with properly managed translations. | Verified | lib/store-labels.ts + Page Frame + API POST language | B English to Gujarati to English switch on home and collections. A Gujarati shop status. Only primary labels, no claim of complete translation. |
| 01.044 | Ensure every button and navigation link works correctly. | Partially implemented | app/[[...page]]/page.tsx Page + lib/storefront-ui.tsx | Incomplete coverage. Trace missing cases and test |
| 01.045 | Do not copy copyrighted assets from other jewellery websites. | Partially implemented | app/[[...page]]/page.tsx Page + lib/storefront-ui.tsx | Incomplete coverage. Trace missing cases and test |

### મૂળ ફેઝ 2

| ID | મૂળ આવશ્યકતા | Status | Source or inspection target | Evidence / gap and next step |
|---|---|---|---|---|
| 02.001 | Implement or improve the complete product management system. | Partially implemented | lib/admin.tsx ProductEditor + API POST | Incomplete coverage. Trace missing cases and test |
| 02.002 | Product name | Verified | ProductEditor + API POST product | A lifecycle. Draft, publish, archive and restore with DB fields, two stock sizes and public photo visibility. |
| 02.003 | Automatic unique SKU | Verified | lib/admin.tsx ProductEditor + API POST | A Acceptance Moon Ring product, upload and revisionFor |
| 02.004 | Barcode, if required | Verified | lib/admin.tsx ProductEditor + API POST | A Acceptance Moon Ring product, upload and revisionFor · A HTTP: internal barcode saved in owner editor and omitted from storefront |
| 02.005 | Product category | Verified | ProductEditor + API POST product | A lifecycle. Draft, publish, archive and restore with DB fields, two stock sizes and public photo visibility. |
| 02.006 | Subcategory | Verified | lib/admin.tsx ProductEditor + API POST | A Acceptance Moon Ring product, upload and revisionFor · A HTTP: owner subcategory renders on published product |
| 02.007 | Collection | Verified | ProductEditor + API POST product | A special loop and formatPhotos. Three collections with cover images. |
| 02.008 | Product description | Verified | ProductEditor + API POST product | A lifecycle. Draft, publish, archive and restore with DB fields, two stock sizes and public photo visibility. |
| 02.009 | Product specifications | Verified | lib/admin.tsx ProductEditor + API POST | A Acceptance Moon Ring product, upload and revisionFor · A HTTP: owner-provided product specifications render publicly |
| 02.010 | Silver purity | Verified | API POST product + silverPriceBreakdown | A dbPrice. Gross 11000 mg, net 10000 mg, purity 9250 bp, purchase-specific discount and making charge. |
| 02.011 | Hallmark details, where applicable | Verified | ProductEditor + API POST product | A lifecycle. Draft, publish, archive and restore with DB fields, two stock sizes and public photo visibility. |
| 02.012 | Certificate details | Verified | lib/admin.tsx ProductEditor + API POST | A Acceptance Moon Ring product, upload and revisionFor · A HTTP: certificate reference rendered from owner input |
| 02.013 | Certificate image | Verified | lib/admin.tsx ProductEditor + API POST | A Acceptance Moon Ring product, upload and revisionFor · A HTTP: certificate image requires owner or explicit sharing on a published product |
| 02.014 | Gross weight | Verified | API POST product + silverPriceBreakdown | A dbPrice. Gross 11000 mg, net 10000 mg, purity 9250 bp, purchase-specific discount and making charge. |
| 02.015 | Net silver weight | Verified | API POST product + silverPriceBreakdown | A dbPrice. Gross 11000 mg, net 10000 mg, purity 9250 bp, purchase-specific discount and making charge. |
| 02.016 | Stone weight, if applicable | Verified | lib/admin.tsx ProductEditor + API POST | A Acceptance Moon Ring product, upload and revisionFor · A HTTP: stone weight stored, validated and rendered |
| 02.017 | Size | Verified | ProductEditor + API POST product | A lifecycle. Draft, publish, archive and restore with DB fields, two stock sizes and public photo visibility. |
| 02.018 | Length | Verified | lib/admin.tsx ProductEditor + API POST | A Acceptance Moon Ring product, upload and revisionFor · A HTTP: product length renders in millimetres |
| 02.019 | Width | Verified | lib/admin.tsx ProductEditor + API POST | A Acceptance Moon Ring product, upload and revisionFor · A HTTP: product width renders in millimetres |
| 02.020 | Design | Verified | lib/admin.tsx ProductEditor + API POST | A Acceptance Moon Ring product, upload and revisionFor · A HTTP: owner-provided product design renders |
| 02.021 | Colour | Verified | lib/admin.tsx ProductEditor + API POST | A Acceptance Moon Ring product, upload and revisionFor · A HTTP: colour specification and filter verified |
| 02.022 | Finish | Verified | lib/admin.tsx ProductEditor + API POST | A Acceptance Moon Ring product, upload and revisionFor · A HTTP: finish specification and filter verified |
| 02.023 | Product variants | Verified | ProductEditor + API POST product | A lifecycle. Draft, publish, archive and restore with DB fields, two stock sizes and public photo visibility. |
| 02.024 | Purchase cost | Verified | lib/admin.tsx ProductEditor + API POST | A Acceptance Moon Ring product, upload and revisionFor · A HTTP: private purchase cost and valuation match recorded cost |
| 02.025 | Selling price | Verified | ProductEditor + API POST product | A lifecycle. Draft, publish, archive and restore with DB fields, two stock sizes and public photo visibility. |
| 02.026 | Discount | Verified | API POST product + silverPriceBreakdown | A dbPrice. Gross 11000 mg, net 10000 mg, purity 9250 bp, purchase-specific discount and making charge. |
| 02.027 | Making charges | Verified | API POST product + silverPriceBreakdown | A dbPrice. Gross 11000 mg, net 10000 mg, purity 9250 bp, purchase-specific discount and making charge. |
| 02.028 | Available stock | Verified | ProductEditor + API POST product | A lifecycle. Draft, publish, archive and restore with DB fields, two stock sizes and public photo visibility. |
| 02.029 | Minimum stock level | Verified | ProductEditor + API POST product | A lifecycle. Draft, publish, archive and restore with DB fields, two stock sizes and public photo visibility. |
| 02.030 | Product images | Verified | ProductEditor + API POST product | A special loop and formatPhotos. Three collections with cover images. |
| 02.031 | Product video | Verified | lib/admin.tsx ProductEditor + API POST | A Acceptance Moon Ring product, upload and revisionFor · A Edge: valid MP4 uploaded and played from a published product |
| 02.032 | Supplier details | Verified | lib/admin.tsx ProductEditor + API POST | A Acceptance Moon Ring product, upload and revisionFor · A HTTP: owner creates supplier and assigns it to a product |
| 02.033 | Rack or storage location | Verified | lib/admin.tsx ProductEditor + API POST | A Acceptance Moon Ring product, upload and revisionFor · A HTTP: owner sees storage location, storefront does not expose it |
| 02.034 | Featured product status | Verified | ProductEditor + API POST product | A lifecycle. Draft, publish, archive and restore with DB fields, two stock sizes and public photo visibility. |
| 02.035 | Product publication status | Verified | ProductEditor + API POST product | A lifecycle. Draft, publish, archive and restore with DB fields, two stock sizes and public photo visibility. |
| 02.036 | Create product | Verified | lib/admin.tsx ProductEditor + API POST | A Acceptance Moon Ring product, upload and revisionFor |
| 02.037 | Edit product | Verified | ProductEditor + API POST product | A lifecycle. Draft, publish, archive and restore with DB fields, two stock sizes and public photo visibility. |
| 02.038 | Duplicate product | Verified | lib/admin.tsx ProductEditor + API POST | A Acceptance Moon Ring product, upload and revisionFor · A HTTP: draft copy has gallery, zero stock and replay-safe creation |
| 02.039 | Preview product | Verified | lib/admin.tsx ProductEditor + API POST | A Acceptance Moon Ring product, upload and revisionFor |
| 02.040 | Save draft | Verified | lib/admin.tsx ProductEditor + API POST | A Acceptance Moon Ring product, upload and revisionFor |
| 02.041 | Publish product | Verified | lib/admin.tsx ProductEditor + API POST | A Acceptance Moon Ring product, upload and revisionFor |
| 02.042 | Unpublish product | Verified | ProductEditor + API POST product | A lifecycle. Draft, publish, archive and restore with DB fields, two stock sizes and public photo visibility. |
| 02.043 | Archive product | Verified | ProductEditor + API POST product | A lifecycle. Draft, publish, archive and restore with DB fields, two stock sizes and public photo visibility. |
| 02.044 | Restore archived product | Verified | ProductEditor + API POST product | A lifecycle. Draft, publish, archive and restore with DB fields, two stock sizes and public photo visibility. |
| 02.045 | Bulk product editing | Verified | lib/admin.tsx Admin + API POST bulk-collection | A bulkPath. Two products assigned and cleared, stale batch rolled back, shopper denied. Scope is collection edits. |
| 02.046 | Bulk product import | Verified | lib/admin.tsx ProductEditor + API POST | A Acceptance Moon Ring product, upload and revisionFor · A HTTP: CSV upload, draft creation, atomic invalid-file rejection and retry |
| 02.047 | Excel export | Verified | lib/admin.tsx ProductEditor + API POST | A Acceptance Moon Ring product, upload and revisionFor · A HTTP: owner native XLSX export returns a workbook and anonymous access is rejected |
| 02.048 | Category management | Verified | API POST category + ProductEditor | A categoryForm Gujarati category add, duplicate rejection, rename, URL stability. Damage action visible on product. |
| 02.049 | Variant management | Verified | ProductEditor + API POST product | A lifecycle. Draft, publish, archive and restore with DB fields, two stock sizes and public photo visibility. |
| 02.050 | Product activity history | Verified | API POST category + ProductEditor | A categoryForm Gujarati category add, duplicate rejection, rename, URL stability. Damage action visible on product. |
| 02.051 | Never display confidential purchase cost or profit information on the customer website. | Verified | Page, Grid, API GET | A confidential. No cost, rack, barcode or supplier markers in HTML preview, search, category, product or receipt. |
| 02.052 | Do not automatically assign purity, hallmark or certification claims without owner-provided information. | Verified | API POST product + db.mjs | A dbPhotos asserts no purity, weight or hallmark without explicit values. A certificate visibility. |

### મૂળ ફેઝ 3

| ID | મૂળ આવશ્યકતા | Status | Source or inspection target | Evidence / gap and next step |
|---|---|---|---|---|
| 03.001 | Fixed Price | Verified | lib/silver-price.mjs silverPriceBreakdown + lib/silver-rate.ts ratePreview | A silverEditor + U silverPriceBreakdown and scaledDecimal |
| 03.002 | Silver Rate Based Price | Verified | lib/silver-price.mjs silverPriceBreakdown + lib/silver-rate.ts ratePreview | A silverEditor + U silverPriceBreakdown and scaledDecimal |
| 03.003 | Manual daily silver rate management. | Verified | lib/silver-price.mjs silverPriceBreakdown + lib/silver-rate.ts ratePreview | A silverEditor + U silverPriceBreakdown and scaledDecimal |
| 03.004 | Silver rate per gram. | Verified | lib/silver-price.mjs silverPriceBreakdown + lib/silver-rate.ts ratePreview | A silverEditor + U silverPriceBreakdown and scaledDecimal |
| 03.005 | Configurable purity adjustment. | Verified | lib/silver-price.mjs silverPriceBreakdown + lib/silver-rate.ts ratePreview | A silverEditor + U silverPriceBreakdown and scaledDecimal |
| 03.006 | Product weight-based pricing. | Verified | lib/silver-price.mjs silverPriceBreakdown + lib/silver-rate.ts ratePreview | A silverEditor + U silverPriceBreakdown and scaledDecimal |
| 03.007 | Fixed making charges. | Verified | lib/silver-price.mjs silverPriceBreakdown + lib/silver-rate.ts ratePreview | A silverEditor + U silverPriceBreakdown and scaledDecimal |
| 03.008 | Percentage-based making charges. | Verified | lib/silver-price.mjs silverPriceBreakdown + lib/silver-rate.ts ratePreview | A silverEditor + U silverPriceBreakdown and scaledDecimal |
| 03.009 | Per-gram making charges. | Verified | lib/silver-price.mjs silverPriceBreakdown + lib/silver-rate.ts ratePreview | A silverEditor + U silverPriceBreakdown and scaledDecimal |
| 03.010 | Stone or additional component charges. | Verified | lib/silver-price.mjs silverPriceBreakdown + lib/silver-rate.ts ratePreview | A silverEditor + U silverPriceBreakdown and scaledDecimal |
| 03.011 | Product-specific discounts. | Verified | lib/silver-price.mjs silverPriceBreakdown + lib/silver-rate.ts ratePreview | A silverEditor + U silverPriceBreakdown and scaledDecimal |
| 03.012 | Tax configuration where legally applicable. | Verified | API POST silver-rate + ratePreview | A dbPrice, nextRate. Synthetic tax input, rate 100 to 200, preview and history 209914 paise. No business tax activated. |
| 03.013 | Price history. | Verified | API POST silver-rate + ratePreview | A dbPrice, nextRate. Synthetic tax input, rate 100 to 200, preview and history 209914 paise. No business tax activated. |
| 03.014 | Silver rate update history. | Verified | API POST silver-rate + ratePreview | A dbPrice, nextRate. Synthetic tax input, rate 100 to 200, preview and history 209914 paise. No business tax activated. |
| 03.015 | Automatic recalculation preview. | Verified | API POST silver-rate + ratePreview | A dbPrice, nextRate. Synthetic tax input, rate 100 to 200, preview and history 209914 paise. No business tax activated. |
| 03.016 | Owner confirmation before bulk price updates. | Verified | lib/silver-price.mjs silverPriceBreakdown + lib/silver-rate.ts ratePreview | A silverEditor + U silverPriceBreakdown and scaledDecimal |
| 03.017 | Product-specific pricing overrides. | Verified | API POST quick-price | A quick-price edit and silver-rate update leave previous receipt unchanged. |
| 03.018 | Accurate server-side price calculations. | Verified | lib/silver-price.mjs silverPriceBreakdown + lib/silver-rate.ts ratePreview | A silverEditor + U silverPriceBreakdown and scaledDecimal |
| 03.019 | Appropriate currency rounding using integer paise or precise decimal arithmetic. | Verified | lib/silver-price.mjs silverPriceBreakdown + lib/silver-rate.ts ratePreview | A silverEditor + U silverPriceBreakdown and scaledDecimal |
| 03.020 | Do not assume a particular tax registration status. | Verified | lib/admin.tsx + lib/receipt-pdf.ts + scripts/pricing.test.mjs | No registration claim in storefront, admin or receipt templates. Tax is an optional owner field. Pricing test covers zero tax and 125 basis points rounded to 13 paise on 1000. |
| 03.021 | Show customers transparent pricing according to owner settings. | Verified | lib/silver-price.mjs silverPriceBreakdown + lib/silver-rate.ts ratePreview | A silverEditor + U silverPriceBreakdown and scaledDecimal · A/U HTTP: owner-enabled price component breakdown matches selling price |

### મૂળ ફેઝ 4

| ID | મૂળ આવશ્યકતા | Status | Source or inspection target | Evidence / gap and next step |
|---|---|---|---|---|
| 04.001 | iPhone | Externally blocked | lib/admin.tsx Admin + app/style.css | Physical phone required for verification |
| 04.002 | Android | Externally blocked | lib/admin.tsx Admin + app/style.css | Physical phone required for verification |
| 04.003 | Tablet | Verified | lib/admin.tsx + scripts/browser.test.mjs | Edge simulated 768x1024 with touch and keyboard. SKU search returned one product, opened correct editor and checked page width. |
| 04.004 | Laptop | Verified | lib/admin.tsx + scripts/browser.test.mjs | Edge simulated 1366x768 with mouse and keyboard. SKU search returned one product, opened correct editor and checked page width. |
| 04.005 | Desktop | Verified | lib/admin.tsx + scripts/browser.test.mjs | Edge simulated 1920x1080 with mouse and keyboard. SKU search returned one product, opened correct editor and checked page width. |
| 04.006 | Mobile-first dashboard. | Verified | Admin, AdminMenu, ProductPhotoPicker | B mobile 390px. Menu opens and collapses, 44px links, order processing, category, settings, banner, weekly report navigation, failed upload and retry. |
| 04.007 | Large touch-friendly buttons. | Verified | Admin, AdminMenu, ProductPhotoPicker | B mobile 390px. Menu opens and collapses, 44px links, order processing, category, settings, banner, weekly report navigation, failed upload and retry. |
| 04.008 | Collapsible navigation. | Verified | Admin, AdminMenu, ProductPhotoPicker | B mobile 390px. Menu opens and collapses, 44px links, order processing, category, settings, banner, weekly report navigation, failed upload and retry. |
| 04.009 | Mobile-friendly product forms. | Verified | lib/admin.tsx Admin + app/style.css | B + A quick-stock/quick-price |
| 04.010 | Fast product search. | Verified | lib/admin.tsx Find product + scripts/browser.test.mjs | Edge on 41 local products. Case-insensitive name 145 ms, SKU 121 ms, absent query 134 ms. Verified result counts. |
| 04.011 | Quick product creation. | Verified | Admin, AdminMenu, ProductPhotoPicker | B mobile 390px. Menu opens and collapses, 44px links, order processing, category, settings, banner, weekly report navigation, failed upload and retry. |
| 04.012 | Quick stock updates. | Verified | lib/admin.tsx Admin + app/style.css | B + A quick-stock/quick-price · A/B HTTP: quick stock update and stale revision rejection |
| 04.013 | Quick price updates. | Verified | lib/admin.tsx Admin + app/style.css | B + A quick-stock/quick-price · A/B HTTP: quick fixed-price update with original order price preserved |
| 04.014 | Mobile order management. | Verified | Admin, AdminMenu, ProductPhotoPicker | B mobile 390px. Menu opens and collapses, 44px links, order processing, category, settings, banner, weekly report navigation, failed upload and retry. |
| 04.015 | Mobile banner management. | Verified | Admin, AdminMenu, ProductPhotoPicker | B mobile 390px. Menu opens and collapses, 44px links, order processing, category, settings, banner, weekly report navigation, failed upload and retry. |
| 04.016 | Mobile category management. | Verified | Admin, AdminMenu, ProductPhotoPicker | B mobile 390px. Menu opens and collapses, 44px links, order processing, category, settings, banner, weekly report navigation, failed upload and retry. |
| 04.017 | Mobile reports. | Verified | Admin, AdminMenu, ProductPhotoPicker | B mobile 390px. Menu opens and collapses, 44px links, order processing, category, settings, banner, weekly report navigation, failed upload and retry. |
| 04.018 | Mobile settings. | Verified | Admin, AdminMenu, ProductPhotoPicker | B mobile 390px. Menu opens and collapses, 44px links, order processing, category, settings, banner, weekly report navigation, failed upload and retry. |
| 04.019 | Responsive tables. | Verified | lib/admin.tsx Reports and Orders + scripts/browser.test.mjs checkReadable | Responsive lists and cards. Edge at 320 and 375 checked final metric and timestamps, trial taps on PDF and stock controls and actual order navigation. |
| 04.020 | Clear error messages. | Verified | Admin, AdminMenu, ProductPhotoPicker | B mobile 390px. Menu opens and collapses, 44px links, order processing, category, settings, banner, weekly report navigation, failed upload and retry. |
| 04.021 | Unsaved changes protection. | Verified | lib/product-photo-picker.tsx ProductEditGuard + scripts/browser.test.mjs | Edge dismissed native beforeunload after name edit, retained changes, checked price and undo, then published. New draft text recovery and photo guard separate. |
| 04.022 | Automatic draft saving where appropriate. | Verified | ProductPhotoPicker remember | B draft. Text recovered on reload. Prices and files excluded, saved tab entry removed. |
| 04.023 | Test common mobile screen sizes and ensure there is no unwanted horizontal scrolling. | Verified | lib/admin.tsx Admin + app/style.css | B + A quick-stock/quick-price |

### મૂળ ફેઝ 5

| ID | મૂળ આવશ્યકતા | Status | Source or inspection target | Evidence / gap and next step |
|---|---|---|---|---|
| 05.001 | Separate Take Photo button. | Verified | ProductPhotoPicker | A capture and multiple inputs. B gallery and editor. Physical camera remains external. |
| 05.002 | Separate Choose from Gallery button. | Verified | ProductPhotoPicker | A capture and multiple inputs. B gallery and editor. Physical camera remains external. |
| 05.003 | Direct rear-camera capture using mobile-compatible native file input. | Implemented but not verified | lib/product-photo-picker.tsx ProductPhotoPicker + API productImages | Native environment capture attribute, file selection, empty selection preserving the preview, remove and retry tested in Chrome. Physical rear lens not observed. |
| 05.004 | Multiple photographs per product. | Verified | lib/product-photo-picker.tsx ProductPhotoPicker + API productImages | A batch/photo + B HEIC/MP4 |
| 05.005 | Multiple gallery image selection. | Verified | lib/product-photo-picker.tsx ProductPhotoPicker + API productImages | A batch/photo + B HEIC/MP4 |
| 05.006 | Bulk photo upload. | Verified | lib/product-photo-picker.tsx ProductPhotoPicker + API productImages | A batch/photo + B HEIC/MP4 |
| 05.007 | Product video upload. | Verified | lib/product-photo-picker.tsx ProductPhotoPicker + API productImages | A batch/photo + B HEIC/MP4 · A/B HTTP and Edge: MP4 upload, draft privacy, range and playback |
| 05.008 | Image preview before upload. | Verified | lib/product-photo-picker.tsx ProductPhotoPicker + API productImages | A batch/photo + B HEIC/MP4 |
| 05.009 | Automatic orientation correction. | Verified | API image + ProductPhotoPicker | A rotated EXIF 6 to 320x640, EXIF removed. B progress shown and network error followed by successful retry. |
| 05.010 | Photo cropping. | Verified | lib/product-photo-picker.tsx ProductPhotoPicker + API productImages | A batch/photo + B HEIC/MP4 · A/B Edge અથવા isolated HTTP/DB test |
| 05.011 | Photo rotation. | Verified | lib/product-photo-picker.tsx ProductPhotoPicker + API productImages | A batch/photo + B HEIC/MP4 · A/B Edge અથવા isolated HTTP/DB test |
| 05.012 | Photo resizing. | Verified | API image + productImages | A formatPhotos and dbPhotos. Six labelled test files, PNG/JPEG/WebP to WebP, size limits and thumbnails. No claims about photographic content. |
| 05.013 | Automatic image compression. | Verified | API image + productImages | A formatPhotos and dbPhotos. Six labelled test files, PNG/JPEG/WebP to WebP, size limits and thumbnails. No claims about photographic content. |
| 05.014 | JPEG support. | Verified | lib/product-photo-picker.tsx ProductPhotoPicker + API productImages | A batch/photo + B HEIC/MP4 |
| 05.015 | PNG support. | Verified | API image + productImages | A formatPhotos and dbPhotos. Six labelled test files, PNG/JPEG/WebP to WebP, size limits and thumbnails. No claims about photographic content. |
| 05.016 | WebP support. | Verified | API image + productImages | A formatPhotos and dbPhotos. Six labelled test files, PNG/JPEG/WebP to WebP, size limits and thumbnails. No claims about photographic content. |
| 05.017 | iPhone HEIC/HEIF support with reliable conversion. | Verified | lib/product-photo-picker.tsx ProductPhotoPicker + API productImages | A batch/photo + B HEIC/MP4 · A/B Edge અથવા isolated HTTP/DB test |
| 05.018 | Automatic optimized thumbnails. | Verified | lib/product-photo-picker.tsx ProductPhotoPicker + API productImages | A batch/photo + B HEIC/MP4 · A/B HTTP: 480 px WebP generated for new uploads, smaller bytes, same draft protection |
| 05.019 | High-quality zoom images. | Verified | lib/storefront-ui.tsx ProductGallery + scripts/browser.test.mjs | Full 1600x1000 asset, actual size, centering, fit and keyboard navigation passed at 320/390/768. |
| 05.020 | Duplicate image detection. | Verified | lib/product-photo-picker.tsx ProductPhotoPicker + API productImages | A batch/photo + B HEIC/MP4 |
| 05.021 | Photo sorting. | Verified | lib/product-photo-picker.tsx ProductPhotoPicker + API productImages | A batch/photo + B HEIC/MP4 · A/B HTTP: cover remains first and other images follow owner positions |
| 05.022 | Cover photo selection. | Verified | lib/product-photo-picker.tsx ProductPhotoPicker + API productImages | A batch/photo + B HEIC/MP4 |
| 05.023 | Replace existing photo. | Verified | lib/product-photo-picker.tsx ProductPhotoPicker + API productImages | A batch/photo + B HEIC/MP4 · A/B HTTP: existing gallery bytes replaced with cover, alt and ID preserved |
| 05.024 | Remove individual photo. | Verified | lib/product-photo-picker.tsx ProductPhotoPicker + API productImages | A batch/photo + B HEIC/MP4 · A/B HTTP: removed image returns 404 |
| 05.025 | Upload progress. | Verified | API image + ProductPhotoPicker | A rotated EXIF 6 to 320x640, EXIF removed. B progress shown and network error followed by successful retry. |
| 05.026 | Upload retry. | Verified | lib/product-photo-picker.tsx ProductPhotoPicker + API productImages | A batch/photo + B HEIC/MP4 · A/B Edge અથવા isolated HTTP/DB test |
| 05.027 | Protection against accidental duplicate uploads. | Verified | lib/product-photo-picker.tsx ProductPhotoPicker + API productImages | A batch/photo + B HEIC/MP4 |
| 05.028 | Clear upload success and failure messages. | Verified | API image + ProductPhotoPicker | A rotated EXIF 6 to 320x640, EXIF removed. B progress shown and network error followed by successful retry. |
| 05.029 | Save unfinished product drafts. | Verified | lib/product-photo-picker.tsx ProductPhotoPicker + API productImages | A batch/photo + B HEIC/MP4 |
| 05.030 | Optional background removal if a reliable implementation is available. | Partially implemented | scripts/browser.test.mjs + lib/product-photo-picker.tsx | Optional exterior green-screen removal implemented with undo. Edge preserved a one-pixel line and enclosed green sample. Real jewellery edges and reflections need review. |
| 05.031 | Preserve the original appearance and colour of jewellery. | Implemented but not verified | scripts/browser.test.mjs | Four RGB patch centres deviated by at most one level after green-screen edit and server conversion. Real jewellery comparison pending. |
| 05.032 | Add a dedicated Save & Add Next Product button. | Verified | ProductEditor + API POST product | A batch and batchProducts. Next form redirect with replay creating one draft. |
| 05.033 | Allow quick product creation without repeatedly navigating through multiple pages. | Verified | ProductEditor + API POST product | A batch and batchProducts. Next form redirect with replay creating one draft. |
| 05.034 | Front photo | Verified | API image + productImages | A formatPhotos and dbPhotos. Six labelled test files, PNG/JPEG/WebP to WebP, size limits and thumbnails. No claims about photographic content. |
| 05.035 | Side photo | Verified | API image + productImages | A formatPhotos and dbPhotos. Six labelled test files, PNG/JPEG/WebP to WebP, size limits and thumbnails. No claims about photographic content. |
| 05.036 | Close-up photo | Verified | API image + productImages | A formatPhotos and dbPhotos. Six labelled test files, PNG/JPEG/WebP to WebP, size limits and thumbnails. No claims about photographic content. |
| 05.037 | Design details | Verified | API image + productImages | A formatPhotos and dbPhotos. Six labelled test files, PNG/JPEG/WebP to WebP, size limits and thumbnails. No claims about photographic content. |
| 05.038 | Hallmark photo | Verified | API image + productImages | A formatPhotos and dbPhotos. Six labelled test files, PNG/JPEG/WebP to WebP, size limits and thumbnails. No claims about photographic content. |
| 05.039 | Wearing photo | Verified | API image + productImages | A formatPhotos and dbPhotos. Six labelled test files, PNG/JPEG/WebP to WebP, size limits and thumbnails. No claims about photographic content. |
| 05.040 | Do not require every type of photograph before saving a draft. | Verified | API image + productImages | A formatPhotos and dbPhotos. Six labelled test files, PNG/JPEG/WebP to WebP, size limits and thumbnails. No claims about photographic content. |
| 05.041 | Validate file signatures, file types, dimensions and file sizes on the server. | Verified | API image + productImages | A large, ignored and tooLarge. Invalid bytes, 7100×7100 and 6000001 bytes rejected. |
| 05.042 | Prevent malicious file uploads. | Partially implemented | API image and product-video + A mismatch | Wrong type, duplicate clip, invalid MP4 and oversized images rejected. Rejected SVG labelled JPEG and truncated PNG/WebP. Mixed remove and upload refused. MP4 visual sample dimensions checked. Browser playback passed. Independent review open. |
| 05.043 | Ensure uploaded photos remain available after server restart, backup restore and production deployment. | Implemented but not verified | lib/product-photo-picker.tsx ProductPhotoPicker + API productImages | Local media restart and backup checks exist. Production storage and restore unverified. |
| 05.044 | Audit existing SQLite image storage and improve it if necessary without losing existing photos. | Verified | scripts/acceptance.test.mjs mediaRows + BACKUP_RESTORE_GUIDE.md | Both restored snapshots matched all test BLOBs, thumbnails and photo fields. Separately compared 40 original static files. |

### મૂળ ફેઝ 6

| ID | મૂળ આવશ્યકતા | Status | Source or inspection target | Evidence / gap and next step |
|---|---|---|---|---|
| 06.001 | Make the Admin Panel installable as a Progressive Web App. | Externally blocked | lib/admin.tsx AdminAppLinks + lib/admin-connection.tsx | Phone + trusted HTTPS required for verification |
| 06.002 | Premium app icon. | Implemented but not verified | lib/admin.tsx AdminAppLinks + lib/admin-connection.tsx | Inspect installed icon masks on iOS and Android. |
| 06.003 | Application manifest. | Verified | lib/admin.tsx AdminAppLinks + lib/admin-connection.tsx | A manifest |
| 06.004 | Mobile home-screen installation. | Externally blocked | lib/admin.tsx AdminAppLinks + lib/admin-connection.tsx | Phone + trusted HTTPS required for verification |
| 06.005 | Standalone display mode. | Verified | lib/admin.tsx AdminAppLinks + lib/admin-connection.tsx | A manifest |
| 06.006 | Appropriate theme colours. | Implemented but not verified | lib/admin.tsx AdminAppLinks + lib/admin-connection.tsx | Inspect installed splash and browser colours on iOS and Android. |
| 06.007 | Admin app shortcuts. | Verified | lib/admin.tsx AdminAppLinks + lib/admin-connection.tsx | A manifest |
| 06.008 | Reliable navigation. | Verified | AdminConnection + AdminMenu | B offline warning shown, cleared when reconnected. Admin links navigated. |
| 06.009 | Network status indicator. | Verified | AdminConnection + AdminMenu | B offline warning shown, cleared when reconnected. Admin links navigated. |
| 06.010 | Clear connection failure messages. | Verified | AdminConnection + AdminMenu | B offline warning shown, cleared when reconnected. Admin links navigated. |
| 06.011 | Support iPhone Safari Add to Home Screen and compatible Android installation. | Externally blocked | lib/admin.tsx AdminAppLinks + lib/admin-connection.tsx | Phone + trusted HTTPS required for verification |
| 06.012 | Do not cache sensitive customer information, private admin data, authentication tokens or confidential API responses in service workers. | Verified | next.config.mjs headers | A protectedHeaders. Admin page no-store. No offline storage of customer data in draft helper. |
| 06.013 | Do not claim offline functionality unless properly implemented and tested. | Verified | lib/admin-connection.tsx + MOBILE_ADMIN_GUIDE_GU.md | B setOffline shows reconnect warning and clears it online. Guide requires a connection for saves. |

### મૂળ ફેઝ 7

| ID | મૂળ આવશ્યકતા | Status | Source or inspection target | Evidence / gap and next step |
|---|---|---|---|---|
| 07.001 | Product-wise inventory. | Verified | lib/admin.tsx Inventory + API POST | A lifecycle, quickRevision, supplier and rack. C returnFields and stock() verify changes per variant. |
| 07.002 | Variant-wise inventory. | Verified | lib/admin.tsx Inventory + API POST | A lifecycle, quickRevision, supplier and rack. C returnFields and stock() verify changes per variant. |
| 07.003 | Size-wise inventory. | Verified | lib/admin.tsx Inventory + API POST | A lifecycle, quickRevision, supplier and rack. C returnFields and stock() verify changes per variant. |
| 07.004 | Low stock alerts. | Verified | lib/admin.tsx Dashboard + B stockCases | At minimum 1, one unit showed 1 left and linked to its editor. Two units excluded. |
| 07.005 | Out-of-stock alerts. | Verified | lib/admin.tsx Dashboard + B stockCases | Zero units showed Out of stock once with the correct product editor link. |
| 07.006 | Stock adjustment. | Verified | lib/admin.tsx Inventory + API POST | A lifecycle, quickRevision, supplier and rack. C returnFields and stock() verify changes per variant. |
| 07.007 | Stock movement history. | Verified | lib/shop.ts applyStock + lib/admin.tsx Inventory | A quickRevision, Supplier purchase and valuation + C stock() · A/C Edge અથવા isolated HTTP/DB test |
| 07.008 | Purchase stock entry. | Verified | lib/shop.ts applyStock + lib/admin.tsx Inventory | A quickRevision, Supplier purchase and valuation + C stock() · A/C HTTP: one supplier receipt increases stock once on replay |
| 07.009 | Supplier records. | Verified | lib/shop.ts applyStock + lib/admin.tsx Inventory | A quickRevision, Supplier purchase and valuation + C stock() · A/C HTTP: supplier can be assigned to a purchase and appears in private ledger |
| 07.010 | Damaged stock. | Verified | lib/admin.tsx ProductEditor + API POST damaged-stock | A damagePath. Concurrent identical requests deduct once. Excess, changed replay and shopper rejected. |
| 07.011 | Returned stock. | Verified | lib/admin.tsx Inventory + API POST | A lifecycle, quickRevision, supplier and rack. C returnFields and stock() verify changes per variant. |
| 07.012 | Reserved stock. | Verified | lib/admin.tsx Inventory | C reserved. One open unit then zero at shipment and cancellation. |
| 07.013 | Available stock. | Verified | lib/admin.tsx Inventory + API POST | A lifecycle, quickRevision, supplier and rack. C returnFields and stock() verify changes per variant. |
| 07.014 | Stock audit. | Verified | lib/admin.tsx StockAudit + A auditHtml + B archivedRow | Receipt and damage reconciled. Detected missing history, opening balance, gap and mismatch. Guest redirected. |
| 07.015 | Stock count. | Verified | lib/admin.tsx Inventory + API POST | A lifecycle, quickRevision, supplier and rack. C returnFields and stock() verify changes per variant. |
| 07.016 | Inventory valuation. | Verified | lib/shop.ts applyStock + lib/admin.tsx Inventory | A quickRevision, Supplier purchase and valuation + C stock() · A/C HTTP: known purchase costs generate a verified stock valuation |
| 07.017 | Product storage location. | Verified | lib/admin.tsx Inventory + API POST | A lifecycle, quickRevision, supplier and rack. C returnFields and stock() verify changes per variant. |
| 07.018 | Automatic SKU generation. | Verified | lib/admin.tsx Inventory + API POST | A lifecycle, quickRevision, supplier and rack. C returnFields and stock() verify changes per variant. |
| 07.019 | Stock reports. | Verified | lib/shop.ts applyStock + lib/admin.tsx Inventory | A quickRevision, Supplier purchase and valuation + C stock() · A/C HTTP: owner stock snapshot, purchase totals and XLSX report |
| 07.020 | Prevent negative inventory. | Verified | lib/shop.ts applyStock + lib/admin.tsx Inventory | A quickRevision, Supplier purchase and valuation + C stock() |
| 07.021 | Prevent overselling. | Verified | lib/shop.ts applyStock + lib/admin.tsx Inventory | A quickRevision, Supplier purchase and valuation + C stock() |
| 07.022 | Prevent duplicate stock deductions. | Verified | lib/shop.ts applyStock + lib/admin.tsx Inventory | A quickRevision, Supplier purchase and valuation + C stock() |
| 07.023 | Use atomic database transactions. | Verified | lib/shop.ts applyStock + lib/admin.tsx Inventory | A quickRevision, Supplier purchase and valuation + C stock() |
| 07.024 | Handle simultaneous orders safely. | Verified | lib/shop.ts applyStock + lib/admin.tsx Inventory | A quickRevision, Supplier purchase and valuation + C stock() |
| 07.025 | Release reserved stock when appropriate. | Verified | API POST order + Inventory | C partial and final cancellation release reserved stock once. No pre-checkout hold. |
| 07.026 | Maintain complete inventory history. | Partially implemented | lib/admin.tsx StockAudit + B entries | Seven distinct receipts and one cancellation retained consistent stock. Failed history insert rolled back. Earlier opening records still needed. |
| 07.027 | Record reasons for stock adjustments. | Verified | lib/shop.ts applyStock + lib/admin.tsx Inventory | A quickRevision, Supplier purchase and valuation + C stock() · A/C HTTP: owner reason recorded for stock adjustment |
| 07.028 | Reconcile stock after cancellations, returns and exchanges. | Verified | lib/shop.ts applyStock + lib/admin.tsx Inventory | A quickRevision, Supplier purchase and valuation + C stock() · A/C Isolated HTTP: atomic same-item exchange, return and partial-to-full cancellation reconciliation |
| 07.029 | Separate demo inventory from real inventory. | Verified | lib/shop.ts applyStock + lib/admin.tsx Inventory | A quickRevision, Supplier purchase and valuation + C stock() |

### મૂળ ફેઝ 8

| ID | મૂળ આવશ્યકતા | Status | Source or inspection target | Evidence / gap and next step |
|---|---|---|---|---|
| 08.001 | Unique order number. | Verified | lib/admin.tsx Orders + API POST | C orderFields, returnFields and exchange + B print |
| 08.002 | Order confirmation. | Verified | Orders + API POST adjustments | C receipt, adminPath, tracking, disabledReturn, excessive, adjustment.amount and first.payment. A receipt after price changes. |
| 08.003 | Order status. | Verified | Orders + API POST adjustments | C receipt, adminPath, tracking, disabledReturn, excessive, adjustment.amount and first.payment. A receipt after price changes. |
| 08.004 | Pending orders. | Verified | API POST place | C orders() shows pending COD on creation. |
| 08.005 | Confirmed orders. | Verified | API POST order + Orders | C confirmed state through processing and packed, history checked in order and backward transition rejected. |
| 08.006 | Processing orders. | Verified | API POST order | C fulfilment loop processing persisted. |
| 08.007 | Packed orders. | Verified | API POST order | C packed saved and reverse transition rejected. |
| 08.008 | Shipped orders. | Verified | lib/admin.tsx Orders + API POST | C orderFields, returnFields and exchange + B print |
| 08.009 | Delivered orders. | Verified | lib/admin.tsx Orders + API POST | C orderFields, returnFields and exchange + B print |
| 08.010 | Cancelled orders. | Verified | lib/admin.tsx Orders + API POST | C orderFields, returnFields and exchange + B print · C/A/B Isolated HTTP: full cancellation after partial cancellation returns remaining stock once |
| 08.011 | Returned orders. | Verified | Orders + API POST adjustments | C receipt, adminPath, tracking, disabledReturn, excessive, adjustment.amount and first.payment. A receipt after price changes. |
| 08.012 | Exchange orders. | Verified | lib/admin.tsx Orders + API POST | C orderFields, returnFields and exchange + B print · C/A/B HTTP: same-product exchange shows on the private receipt and stock stays consistent |
| 08.013 | Refund status. | Verified | lib/admin.tsx Orders + API POST | C orderFields, returnFields and exchange + B print |
| 08.014 | Customer details. | Verified | Orders + API POST adjustments | C receipt, adminPath, tracking, disabledReturn, excessive, adjustment.amount and first.payment. A receipt after price changes. |
| 08.015 | Shipping address. | Verified | Orders + API POST adjustments | C receipt, adminPath, tracking, disabledReturn, excessive, adjustment.amount and first.payment. A receipt after price changes. |
| 08.016 | Billing address. | Verified | Page checkout + API POST place + Orders | C invalidBilling and private billing fixture. PIN validation and owner-only rendering. |
| 08.017 | Courier details. | Verified | lib/admin.tsx Orders + API POST | C orderFields, returnFields and exchange + B print |
| 08.018 | Tracking number. | Verified | lib/admin.tsx Orders + API POST | C orderFields, returnFields and exchange + B print |
| 08.019 | Private order tracking link. | Verified | lib/admin.tsx Orders + API POST | C orderFields, returnFields and exchange + B print |
| 08.020 | Order notes. | Verified | lib/admin.tsx Orders + API POST order-note | C note. Deny shopper, deduplicate retries, escape HTML and omit from receipt. |
| 08.021 | Payment status. | Verified | Orders + API POST adjustments | C receipt, adminPath, tracking, disabledReturn, excessive, adjustment.amount and first.payment. A receipt after price changes. |
| 08.022 | Order history. | Verified | API POST order + Orders | C confirmed state through processing and packed, history checked in order and backward transition rejected. |
| 08.023 | Invoice or receipt generation. | Verified | lib/admin.tsx Orders + API POST | C orderFields, returnFields and exchange + B print · C/A/B HTTP: private customer receipt and historical prices |
| 08.024 | PDF download. | Verified | lib/admin.tsx Orders + API POST | C orderFields, returnFields and exchange + B print · C/A/B HTTP: private PDF download, 404 for unknown token, visual checks on bilingual fixture |
| 08.025 | Order printing. | Verified | lib/admin.tsx Orders + API POST | C orderFields, returnFields and exchange + B print · C/A/B Edge: print button invokes browser and print layout hides site chrome |
| 08.026 | Implement partial and complete cancellation, return, exchange and refund workflows. | Verified | lib/admin.tsx Orders + API POST | C orderFields, returnFields and exchange + B print |
| 08.027 | Prevent duplicate refunds. | Verified | lib/admin.tsx Orders + API POST | C orderFields, returnFields and exchange + B print |
| 08.028 | Prevent incorrect refund calculations. | Verified | Orders + API POST adjustments | C receipt, adminPath, tracking, disabledReturn, excessive, adjustment.amount and first.payment. A receipt after price changes. |
| 08.029 | Preserve original order details. | Verified | Orders + API POST adjustments | C receipt, adminPath, tracking, disabledReturn, excessive, adjustment.amount and first.payment. A receipt after price changes. |
| 08.030 | Validate return and refund eligibility. | Verified | Orders + API POST adjustments | C receipt, adminPath, tracking, disabledReturn, excessive, adjustment.amount and first.payment. A receipt after price changes. |
| 08.031 | Do not perform real refunds during testing. | Verified | lib/admin.tsx Orders + API POST | C orderFields, returnFields and exchange + B print |

### મૂળ ફેઝ 9

| ID | મૂળ આવશ્યકતા | Status | Source or inspection target | Evidence / gap and next step |
|---|---|---|---|---|
| 09.001 | Cash on Delivery. | Verified | lib/checkout.ts checkoutMode + API POST | C COD + replay |
| 09.002 | UPI payments. | Externally blocked | lib/checkout.ts checkoutMode + API POST | Merchant sandbox required for verification |
| 09.003 | UPI QR payments where appropriate. | Externally blocked | lib/checkout.ts checkoutMode + API POST | Merchant sandbox required for verification |
| 09.004 | Card payments through an authorized payment provider. | Externally blocked | lib/checkout.ts checkoutMode + API POST | Merchant sandbox required for verification |
| 09.005 | Online payment gateway integration when credentials are available. | Externally blocked | lib/checkout.ts checkoutMode + API POST | Merchant sandbox required for verification |
| 09.006 | Payment pending. | Verified | lib/checkout.ts checkoutMode + API POST | C COD + replay |
| 09.007 | Payment successful. | Verified | lib/checkout.ts checkoutMode + API POST | C COD + replay |
| 09.008 | Payment failed. | Partially implemented | scripts/mock-ledger.mjs accept | M terminal attempts, duplicates, blocked settlement. Provider sandbox still required. |
| 09.009 | Payment cancelled. | Partially implemented | scripts/mock-ledger.mjs accept | M terminal attempts, duplicates, blocked settlement. Provider sandbox still required. |
| 09.010 | Refund processing. | Partially implemented | M status | Two competing mock refunds could not exceed payment. Partial and final refund reconciled after reopen. Provider pending. |
| 09.011 | Payment reconciliation. | Partially implemented | M reconcile | Persistent fixture reconciled capture and both accepted refunds. Provider statement comparison pending. |
| 09.012 | Transaction reference. | Partially implemented | scripts/mock-ledger.mjs accept | M only. Connect authorized provider sandbox and verify durable reconciliation |
| 09.013 | COD collection records. | Verified | lib/checkout.ts checkoutMode + API POST | C COD + replay |
| 09.014 | Duplicate payment protection. | Partially implemented | scripts/mock-ledger.mjs accept | Six concurrent synthetic captures recorded once. Signed retries rejected conflicts after reopen. Provider testing pending. |
| 09.015 | Verify payments server-side using the payment provider's supported verification mechanism. | Partially implemented | scripts/mock-ledger.mjs accept | M only. Connect authorized provider sandbox and verify durable reconciliation |
| 09.016 | Validate payment webhook signatures. | Partially implemented | scripts/mock-ledger.mjs accept | M only. Connect authorized provider sandbox and verify durable reconciliation |
| 09.017 | Use idempotency protection. | Partially implemented | scripts/mock-ledger.mjs accept | Mock ledger recovered persisted fingerprints and rejected mismatched keys, orders and amounts. Provider integration pending. |
| 09.018 | Never trust a customer-side success message alone. | Verified | scripts/checkout-mode.test.mjs + scripts/mock-ledger.test.mjs | Five customer payment assertions rejected before order creation. Three demo orders remained unpaid. Signed mock transitions require server-side verification. |
| 09.019 | Never mark an order paid only because a customer uploaded a screenshot. | Verified | API checkoutFields + C rejected + M accept | Screenshot and paid fields rejected. No stock or order change. No online provider active. |
| 09.020 | Never store raw card details, CVV, UPI PIN or confidential payment credentials. | Verified | API checkoutFields + C rejected + M fingerprint | COD and mock paths reject extra payment fields. Mock stores fingerprints instead of raw payloads. Future providers require separate review. |
| 09.021 | Separate sandbox and live payment modes. | Partially implemented | lib/checkout.ts checkoutMode + API POST | Incomplete coverage. Trace missing cases and test |
| 09.022 | Use environment variables for credentials. | Partially implemented | lib/checkout.ts checkoutMode + API POST | Incomplete coverage. Trace missing cases and test |
| 09.023 | If business payment gateway credentials are unavailable, implement a secure test-mode architecture and clearly report the remaining owner-side requirements. | Verified | scripts/mock-ledger.test.mjs + SECURITY_REPORT.md | No provider connected. Signed local protocol isolated by order, amount and key. Six workers, replay, excess refund and restart tested. See SECURITY_REPORT.md for owner prerequisites. |
| 09.024 | Do not activate live payments or make real financial transactions without explicit owner approval. | Verified | lib/checkout.ts checkoutMode + API POST | C COD + replay |

### મૂળ ફેઝ 10

| ID | મૂળ આવશ્યકતા | Status | Source or inspection target | Evidence / gap and next step |
|---|---|---|---|---|
| 10.001 | Delivery PIN code availability. | Verified | API POST place + deliveryPrefixes | C outsideArea, local, invalidBilling and delivery fixture. |
| 10.002 | Configurable shipping charges. | Verified | lib/checkout.ts deliveryCharge + Page | C withFee / withoutFee. Changed fee and threshold using temporary DB and rendered checkout. |
| 10.003 | Free shipping threshold. | Verified | lib/checkout.ts deliveryCharge + Page | C withFee / withoutFee. Changed fee and threshold using temporary DB and rendered checkout. |
| 10.004 | COD eligibility by PIN code. | Verified | lib/checkout.ts deliveryCharge + API POST | C delivery, tracking, pickup |
| 10.005 | Estimated delivery information. | Verified | lib/checkout-fields.tsx + scripts/checkout-mode.test.mjs | Owner timing fields checked in checkout and retained on confirmation. Demo shipping 3-5 days and local 1 day survived settings changes. Pickup had no dispatch estimate. Real ranges left unset. |
| 10.006 | Courier management. | Verified | lib/checkout.ts deliveryCharge + API POST | C delivery, tracking, pickup |
| 10.007 | Tracking number. | Verified | lib/checkout.ts deliveryCharge + API POST | C delivery, tracking, pickup |
| 10.008 | Shipping status. | Verified | lib/checkout.ts deliveryCharge + API POST | C delivery, tracking, pickup |
| 10.009 | Local delivery option. | Verified | Page checkout + API POST place | C local. Owner PIN list, outside denial and accepted PIN, standard fees. |
| 10.010 | Store pickup option. | Verified | lib/checkout.ts deliveryCharge + API POST | C delivery, tracking, pickup · C HTTP: optional pickup bypasses shipping PIN, charge and address storage |
| 10.011 | Delivery configuration. | Verified | API POST place + deliveryPrefixes | C outsideArea, local, invalidBilling and delivery fixture. |
| 10.012 | Shipping address validation. | Verified | API POST place + deliveryPrefixes | C outsideArea, local, invalidBilling and delivery fixture. |
| 10.013 | COD settlement tracking. | Verified | lib/checkout.ts deliveryCharge + API POST | C delivery, tracking, pickup |
| 10.014 | Provide a clean customer checkout process. | Verified | CheckoutFields + C pickupConfirmation | Pickup removes shipping cost and delivery fields. Stale totals rejected before reservation. Mobile order completed. |
| 10.015 | Do not display unverified delivery guarantees. | Verified | CheckoutFields + C Delivery timing | Default policy requests confirmation without a generated guarantee. Review owner wording before launch. |

### મૂળ ફેઝ 11

| ID | મૂળ આવશ્યકતા | Status | Source or inspection target | Evidence / gap and next step |
|---|---|---|---|---|
| 11.001 | Fix all incorrect localhost links in WhatsApp messages. | Verified | Page productEnquiry + publicOrigin | A no localhost URLs. C configured public product URL and private receipt exclusion. |
| 11.002 | Implement proper public website URL configuration using SHOP_ORIGIN or an equivalent validated environment setting. | Verified | Page productEnquiry + publicOrigin | A no localhost URLs. C configured public product URL and private receipt exclusion. |
| 11.003 | Product inquiry. | Verified | Page productEnquiry, whatsappUrl + Settings | A transparent. Enquiry URL with item text. |
| 11.004 | Product sharing. | Verified | Page productEnquiry, whatsappUrl + Settings | C productHtml. Public HTTPS product link enabled, hidden locally. |
| 11.005 | Customer support. | Verified | app/[[...page]]/page.tsx whatsappUrl + productEnquiry | A contact · A HTTP: showroom contact provides owner-configured WhatsApp support |
| 11.006 | Order confirmation. | Partially implemented | C tracking and pickupConfirmation | Manual inquiry and confirmation tested. Confirm messaging scope with owner. |
| 11.007 | Order tracking. | Verified | Page productEnquiry, whatsappUrl + Settings | C orderLink. Tracking question contains only order number and message. |
| 11.008 | Product availability inquiry. | Verified | Page productEnquiry, whatsappUrl + Settings | A transparent. Availability introduction rendered. |
| 11.009 | Custom order inquiry. | Verified | Page productEnquiry, whatsappUrl + Settings | A transparent. Custom sizing link rendered. |
| 11.010 | Wishlist sharing. | Verified | Page productEnquiry, whatsappUrl + Settings | A shareLink. One saved item, no private token or host. |
| 11.011 | Configurable WhatsApp message templates. | Verified | Page productEnquiry, whatsappUrl + Settings | A showPrice and badTemplate + C message. Owner introductions and link validation. |
| 11.012 | Do not send automated marketing messages without customer consent. | Verified | PrivacyRequest + C marketing | No automated sender. Optional checkbox initially clear, opt-in recorded and withdrawn. WhatsApp requires user action. |
| 11.013 | If no public domain is configured, clearly handle unavailable public links instead of sending unusable localhost links. | Verified | Page productEnquiry, whatsappUrl + Settings | A transparent. No localhost in the local product inquiry, share hidden. |

### મૂળ ફેઝ 12

| ID | મૂળ આવશ્યકતા | Status | Source or inspection target | Evidence / gap and next step |
|---|---|---|---|---|
| 12.001 | Create or improve an owner-controlled CMS. | Verified | scripts/acceptance.test.mjs + lib/shop.ts | Fixture settings saved, invalid numbers rejected atomically, cleared contact links and hours absent on four pages. Owner copy approval separate. |
| 12.002 | Homepage banners. | Verified | Settings + Page homepage | B banner image selected and decoded. 96 overflow checks including homepage. A curated section order, headings and announcement. |
| 12.003 | Mobile banners. | Verified | Settings + Page homepage | B banner image selected and decoded. 96 overflow checks including homepage. A curated section order, headings and announcement. |
| 12.004 | Desktop banners. | Verified | Settings + Page homepage | B banner image selected and decoded. 96 overflow checks including homepage. A curated section order, headings and announcement. |
| 12.005 | Featured products. | Verified | Settings + Page homepage | B banner image selected and decoded. 96 overflow checks including homepage. A curated section order, headings and announcement. |
| 12.006 | New arrivals. | Verified | Settings + Page homepage | B banner image selected and decoded. 96 overflow checks including homepage. A curated section order, headings and announcement. |
| 12.007 | Best sellers. | Verified | Settings + Page homepage | B banner image selected and decoded. 96 overflow checks including homepage. A curated section order, headings and announcement. |
| 12.008 | Festival collections. | Verified | lib/admin.tsx Settings + Page | A special collections · A HTTP: owner-controlled festival placement |
| 12.009 | Wedding collections. | Verified | lib/admin.tsx Settings + Page | A special collections · A HTTP: owner-controlled wedding placement |
| 12.010 | Gift collections. | Verified | lib/admin.tsx Settings + Page | A special collections · A HTTP: owner-controlled gifting placement |
| 12.011 | Promotional sections. | Verified | Settings + Page homepage | B banner image selected and decoded. 96 overflow checks including homepage. A curated section order, headings and announcement. |
| 12.012 | Instagram content. | Verified | scripts/checkout-mode.test.mjs | Fixture Instagram profile saved and displayed on five public pages. Query and fragment removed. Four invalid profiles rejected. Clearing removed link. No external posting. |
| 12.013 | Product video galleries. | Verified | lib/video-gallery.ts + API + scripts/browser.test.mjs | Two owner uploads, reorder and playback passed. A covers draft privacy and removal. Migration and backup passed. |
| 12.014 | Announcements. | Verified | Settings + Page | A curated. Owner announcement escapes markup. |
| 12.015 | Collection images. | Verified | Page collections + Photo | A specials. Each public occasion links with a product cover. |
| 12.016 | Website section order. | Verified | Settings + Page | A curated. Configurable first product section tested with bestsellers. |
| 12.017 | Contact information. | Verified | Showroom + A contactSettings | Fixture phone and escaped address on home and contact pages. |
| 12.018 | Showroom timings. | Verified | Showroom + A contactSettings | Updated hours appeared on home, contact and FAQ and persisted after social edit. |
| 12.019 | Social media links. | Verified | Frame + A invalidProfile + C orderLink | Instagram published and removed. Invalid domain rejected. WhatsApp link checked without sending. |
| 12.020 | Promotional coupons. | Verified | lib/checkout.ts promotion + offerPrice | C coupon, discountedOrder and partial cancellation. Invalid code and changed percentage rejected. |
| 12.021 | Discount campaigns. | Verified | Settings + lib/checkout.ts promotion | C automatic. Percentage campaign displayed in cart without code. Fixed prices only. |
| 12.022 | Do not display fake reviews, fake ratings, fake discounts or fake stock urgency. | Verified | scripts/checkout-mode.test.mjs + Page | Reviewed stock and discount rendering. No review, rating or countdown generator. Fixture savings 2002 paise for two units, no claim when rounding produced zero. Owner copy still needs business review. |

### મૂળ ફેઝ 13

| ID | મૂળ આવશ્યકતા | Status | Source or inspection target | Evidence / gap and next step |
|---|---|---|---|---|
| 13.001 | Unique page titles. | Verified | Page generateMetadata, JsonLd + Frame | C titles set with ten public pages. Unique titles, descriptions, HTTPS social images, one h1 and alt attributes. Private URLs including receipt and login noindex. |
| 13.002 | Meta descriptions. | Verified | Page generateMetadata, JsonLd + Frame | C titles set with ten public pages. Unique titles, descriptions, HTTPS social images, one h1 and alt attributes. Private URLs including receipt and login noindex. |
| 13.003 | Product metadata. | Verified | Page generateMetadata + app/sitemap.ts + app/robots.ts | C productHtml, sitemap and robots.txt + A Disallow |
| 13.004 | Open Graph metadata. | Verified | Page generateMetadata + app/sitemap.ts + app/robots.ts | C productHtml, sitemap and robots.txt + A Disallow |
| 13.005 | Social sharing images. | Verified | Page generateMetadata, JsonLd + Frame | C titles set with ten public pages. Unique titles, descriptions, HTTPS social images, one h1 and alt attributes. Private URLs including receipt and login noindex. |
| 13.006 | Canonical URLs. | Verified | Page generateMetadata + app/sitemap.ts + app/robots.ts | C productHtml, sitemap and robots.txt + A Disallow |
| 13.007 | SEO-friendly product URLs. | Verified | Page generateMetadata + app/sitemap.ts + app/robots.ts | C productHtml, sitemap and robots.txt + A Disallow |
| 13.008 | Category URLs. | Verified | Page generateMetadata, JsonLd + Frame | C titles set with ten public pages. Unique titles, descriptions, HTTPS social images, one h1 and alt attributes. Private URLs including receipt and login noindex. |
| 13.009 | XML sitemap. | Verified | Page generateMetadata + app/sitemap.ts + app/robots.ts | C productHtml, sitemap and robots.txt + A Disallow |
| 13.010 | robots.txt. | Verified | Page generateMetadata + app/sitemap.ts + app/robots.ts | C productHtml, sitemap and robots.txt + A Disallow |
| 13.011 | Product structured data. | Verified | Page generateMetadata + app/sitemap.ts + app/robots.ts | C productHtml, sitemap and robots.txt + A Disallow |
| 13.012 | Organization structured data. | Verified | Page JsonLd | C schemas. Parsed homepage Organization with synthetic origin. |
| 13.013 | Local business structured data. | Verified | Page JsonLd | C org.location. JewelryStore with address and no invented rating. |
| 13.014 | Breadcrumb structured data. | Verified | Page JsonLd | C breadcrumbs. Verified three positions and product URL. |
| 13.015 | Image alt text. | Verified | Page generateMetadata, JsonLd + Frame | C titles set with ten public pages. Unique titles, descriptions, HTTPS social images, one h1 and alt attributes. Private URLs including receipt and login noindex. |
| 13.016 | Proper heading hierarchy. | Verified | Page generateMetadata, JsonLd + Frame | C titles set with ten public pages. Unique titles, descriptions, HTTPS social images, one h1 and alt attributes. Private URLs including receipt and login noindex. |
| 13.017 | Search-friendly content. | Partially implemented | Page generateMetadata + app/sitemap.ts + app/robots.ts | Incomplete coverage. Trace missing cases and test |
| 13.018 | Google Search Console readiness. | Externally blocked | Page generateMetadata + app/sitemap.ts + app/robots.ts | Public verified host required for verification |
| 13.019 | Google Merchant Center readiness where applicable. | Externally blocked | Page generateMetadata + app/sitemap.ts + app/robots.ts | Public verified host required for verification |
| 13.020 | Prevent admin pages, login pages, private orders and sensitive URLs from being indexed. | Verified | Page generateMetadata, JsonLd + Frame | C titles set with ten public pages. Unique titles, descriptions, HTTPS social images, one h1 and alt attributes. Private URLs including receipt and login noindex. |
| 13.021 | Do not include fabricated ratings or unverified certification information in structured data. | Verified | Page JsonLd + C schemaProduct | Parsed Product, BreadcrumbList and Organization. Verified SKU and absence of rating, review, award or certification fields. |
| 13.022 | Verify SEO output after deployment. | Externally blocked | Page generateMetadata + app/sitemap.ts + app/robots.ts | Public verified host required for verification |

### મૂળ ફેઝ 14

| ID | મૂળ આવશ્યકતા | Status | Source or inspection target | Evidence / gap and next step |
|---|---|---|---|---|
| 14.001 | Today's sales. | Verified | lib/reports.ts reportPeriods + Reports | C periods. Today, Monday through today, month and year to date. All links fetched. IST midnight tested by checkRefund. |
| 14.002 | Weekly sales. | Verified | lib/reports.ts reportPeriods + Reports | C periods. Today, Monday through today, month and year to date. All links fetched. IST midnight tested by checkRefund. |
| 14.003 | Monthly sales. | Verified | lib/reports.ts reportPeriods + Reports | C periods. Today, Monday through today, month and year to date. All links fetched. IST midnight tested by checkRefund. |
| 14.004 | Yearly sales. | Verified | lib/reports.ts reportPeriods + Reports | C periods. Today, Monday through today, month and year to date. All links fetched. IST midnight tested by checkRefund. |
| 14.005 | Total orders. | Verified | lib/reports.ts salesReport + API GET reports.xlsx | C orderMetrics. Excel total, active, delivered, cancelled, COD outstanding before and after payment and discount. |
| 14.006 | Pending orders. | Verified | lib/reports.ts salesReport + API GET reports.xlsx | C orderMetrics. Excel total, active, delivered, cancelled, COD outstanding before and after payment and discount. |
| 14.007 | Delivered orders. | Verified | lib/reports.ts salesReport + API GET reports.xlsx | C orderMetrics. Excel total, active, delivered, cancelled, COD outstanding before and after payment and discount. |
| 14.008 | Cancelled orders. | Verified | lib/reports.ts salesReport + API GET reports.xlsx | C orderMetrics. Excel total, active, delivered, cancelled, COD outstanding before and after payment and discount. |
| 14.009 | Total inventory. | Verified | lib/reports.ts salesReport + B stockSection, inventoryRows and VARSHA_CHECK_PDF | 6 units across 3 products. Samples and inactive stock excluded. |
| 14.010 | Low stock products. | Verified | lib/reports.ts salesReport + B stockSection, inventoryRows and VARSHA_CHECK_PDF | 4 low variants across 2 products counted once per product. |
| 14.011 | Out-of-stock products. | Verified | lib/reports.ts salesReport + B stockSection, inventoryRows and VARSHA_CHECK_PDF | 4 empty variants but only 1 product with all sizes empty. |
| 14.012 | Best-selling products. | Verified | lib/reports.ts salesReport + API GET | C reports.xlsx + A valuation/downloads |
| 14.013 | Category-wise sales. | Verified | lib/reports.ts salesReport + API GET | C reports.xlsx + A valuation/downloads |
| 14.014 | Payment method report. | Verified | salesReport methods + API GET reports.xlsx | C methodSheet. Paid COD total equals snapshot price plus delivery. |
| 14.015 | COD pending collection. | Verified | lib/reports.ts salesReport + API GET reports.xlsx | C orderMetrics. Excel total, active, delivered, cancelled, COD outstanding before and after payment and discount. |
| 14.016 | Revenue report. | Verified | salesReport methods + API GET reports.xlsx | C methodSheet. Paid COD total equals snapshot price plus delivery. |
| 14.017 | Expense report. | Verified | API POST report-expenses + lib/reports.ts salesReport | C expensePath. Owner confirms one total for exact date range, stale replacement rejected. |
| 14.018 | Gross profit report. | Verified | lib/reports.ts salesReport + API checkout | C readEarnings. Sold price minus recorded unit cost, unchanged by later edits. |
| 14.019 | Net profit report where complete cost and expense data is available. | Verified | lib/reports.ts salesReport + API GET | C readEarnings. Shipping included, confirmed expenses deducted, returns and missing inputs tested. |
| 14.020 | Inventory valuation. | Verified | lib/reports.ts salesReport + API GET | C reports.xlsx + A valuation/downloads · C/A HTTP: valuation uses recorded purchase cost and available real stock |
| 14.021 | Return and refund report. | Verified | lib/reports.ts salesReport + API GET reports.xlsx | C checkRefund. Returned units and IST opening and closing midnight checked in Excel. |
| 14.022 | Customer purchase history. | Verified | lib/admin.tsx Orders | C history. Two transactions with the same email and phone linked in owner view. |
| 14.023 | Product performance. | Verified | lib/reports.ts salesReport + API GET | C reports.xlsx + A valuation/downloads |
| 14.024 | Date filters. | Verified | lib/reports.ts reportPeriods + Reports | C periods. Today, Monday through today, month and year to date. All links fetched. IST midnight tested by checkRefund. |
| 14.025 | Excel exports. | Verified | lib/reports.ts salesReport + API GET | C reports.xlsx + A valuation/downloads · C/A HTTP: owner period XLSX report, denied to anonymous requests |
| 14.026 | PDF reports. | Verified | lib/reports.ts salesReport + API GET | C reports.xlsx + A valuation/downloads · C/A HTTP plus visual bilingual PDF rendering and restricted download |
| 14.027 | Use Asia/Kolkata timezone. | Verified | lib/reports.ts reportPeriods + Reports | C periods. Today, Monday through today, month and year to date. All links fetched. IST midnight tested by checkRefund. |
| 14.028 | Use Indian currency formatting. | Verified | lib/reports.ts salesReport + B stockSection, inventoryRows and VARSHA_CHECK_PDF | HTML ₹1,35,001.62 and PDF INR 1,35,001.62. XLSX numeric 135001.62. |
| 14.029 | Verify calculations. | Verified | lib/reports.ts salesReport + API GET reports.xlsx | C orderMetrics. Excel total, active, delivered, cancelled, COD outstanding before and after payment and discount. |
| 14.030 | Do not represent incomplete cost data as accurate profit. | Verified | lib/reports.ts salesReport | C readEarnings. Missing snapshot withholds gross and net. No expense confirmation withholds net. |
| 14.031 | Protect confidential reports from unauthorized users. | Verified | lib/reports.ts salesReport + API GET | C reports.xlsx + A valuation/downloads |

### મૂળ ફેઝ 15

| ID | મૂળ આવશ્યકતા | Status | Source or inspection target | Evidence / gap and next step |
|---|---|---|---|---|
| 15.001 | Secure owner authentication. | Verified | scripts/acceptance.test.mjs | Local production build checked login, revoked sessions, TOTP enforcement, logout, replay denial and single-use recovery. Role scope tracked separately in 15.016. |
| 15.002 | Strong password hashing. | Verified | lib/password.mjs + scripts/password.test.mjs | scrypt-v2 parameters, independent salts, legacy verification, wrong passwords and malformed records tested. |
| 15.003 | Owner two-factor authentication using TOTP. | Verified | lib/shop.ts owner + API POST + lib/db.mjs | A login/recovery + C owner routes · A/C Edge અથવા isolated HTTP/DB test |
| 15.004 | Secure recovery codes. | Verified | lib/shop.ts owner + API POST + lib/db.mjs | A login/recovery + C owner routes · A/C Edge અથવા isolated HTTP/DB test |
| 15.005 | Password change. | Verified | scripts/shop.mjs recover-owner | C recover. Local host operator only. Wrong account rejected, sessions revoked, old password refused and new login accepted. |
| 15.006 | Secure password recovery. | Verified | scripts/shop.mjs recover-owner | C recover. Local host operator only. Wrong account rejected, sessions revoked, old password refused and new login accepted. |
| 15.007 | Login rate limiting. | Verified | lib/shop.ts owner + API POST | C login_attempts. Eight failures, blocked and then unlocked after expiry. |
| 15.008 | Brute-force protection. | Verified | lib/shop.ts owner + API POST | C locked. Repeated bad credentials trigger timed lockout. |
| 15.009 | Login history. | Verified | lib/shop.ts owner + API POST + lib/db.mjs | A login/recovery + C owner routes · A/C Edge અથવા isolated HTTP/DB test |
| 15.010 | Failed login history. | Verified | lib/shop.ts owner + API POST + lib/db.mjs | A login/recovery + C owner routes · A/C Edge અથવા isolated HTTP/DB test |
| 15.011 | Admin activity history. | Verified | lib/admin.tsx ActivityHistory + B events + A securityHistory + C recover | All 53 fixture entries accessible across pages. Account setup, sign-in, sign-out, recovery and optional enrolment logged. |
| 15.012 | Automatic session timeout. | Verified | lib/shop.ts owner + API POST | C signIn. Idle and absolute expiry deny reports. |
| 15.013 | Automatic session lock. | Verified | lib/admin-connection.tsx AdminConnection + lib/shop.ts sessionRemaining | B shortened session expiry redirects to login. C expired token denied. |
| 15.014 | Secure logout. | Verified | lib/shop.ts owner + API POST | C logout and A stolen. Revoked cookie denied. |
| 15.015 | Session invalidation. | Verified | lib/shop.ts owner + API POST | C signIn. Expired and signed out sessions denied. |
| 15.016 | Role-based access control. | Verified | scripts/checkout-mode.test.mjs | Existing roles are owner and visitor. Twelve protected pages redirected visitors. 26 mutations and five exports denied without sign-in. Owner receipt accepted and revoked session refused during write. |
| 15.017 | Owner-only sensitive settings. | Verified | A deniedPage + C denied | Guest settings read redirected and write rejected. Cross-origin owner write denied. Same-origin settings saved. |
| 15.018 | Server-side authorization. | Verified | API POST owner guard + A deniedPage and action loop | Seven owner pages redirected and twelve admin actions rejected anonymous requests. C expired session denied export. |
| 15.019 | Secure cookies in production. | Verified | API setCookie + C secureLogin | Loopback build configured for HTTPS returned Secure, HttpOnly, SameSite=Lax and 8-hour owner cookie. Deployed transport untested. |
| 15.020 | CSRF protection where applicable. | Verified | lib/shop.ts owner + API POST | C denied. Cross-origin settings POST rejected with 403. |
| 15.021 | XSS protection. | Verified | scripts/checklist-audit.mjs + checkout-mode + browser | Reviewed raw HTML sink and link sources. Literal markup remained text in alerts, admin notes and product content. JSON-LD round-tripped a closing tag. Off-site catalogue source excluded. |
| 15.022 | SQL injection protection. | Verified | scripts/checklist-audit.mjs + scripts/acceptance.test.mjs + TEST_REPORT.md | 234 fixed SQL call sites across nine files, including admin search and media selection. Bound literal punctuation round-trip and exact match passed on isolated SQLite. |
| 15.023 | Input validation. | Verified | API POST + acceptance + checkout-mode | 35 form paths mapped in TEST_REPORT. Length, null characters, invalid numeric IDs, duplicate fields, media actions and checkout allowlist tested. Rejected invalid supplier left no row. |
| 15.024 | Secure file uploads. | Verified | API + lib/workbook.ts + scripts/acceptance.test.mjs + scripts/video.test.mjs | Local upload controls tested for image isolation, MP4 type and structure, malformed sheets, size limits and batch replay. Independent review remains under 05.042. |
| 15.025 | Secure HTTP headers. | Verified | next.config.mjs headers | A protectedHeaders. nosniff, frame denial, noindex and CSP frame-ancestors verified on admin. |
| 15.026 | Content Security Policy. | Verified | next.config.mjs headers | A protectedHeaders. nosniff, frame denial, noindex and CSP frame-ancestors verified on admin. |
| 15.027 | HTTPS enforcement in production. | Externally blocked | lib/shop.ts owner + API POST + lib/db.mjs | HTTPS host required for verification |
| 15.028 | Environment variable protection. | Partially implemented | lib/shop.ts owner + API POST + lib/db.mjs | No tracked .env or SQLite files. Built static JS scan found no owner password, database or TOTP configuration identifiers. Hosting configuration pending. |
| 15.029 | Dependency security audit. | Verified | lib/shop.ts owner + API POST + lib/db.mjs | npm audit --omit=dev |
| 15.030 | Protection against unauthorized API access. | Verified | lib/shop.ts owner + API POST + lib/db.mjs | A login/recovery + C owner routes |
| 15.031 | Protection against insecure direct object references. | Verified | API + lib/admin.tsx + checkout-mode | 26 unauthenticated writes and five exports denied. Draft media, invalid admin paths, receipt scope, note replay and refund against a different existing order tested. Revoked session rejected before write. |
| 15.032 | Protection against unauthorized order tracking access. | Verified | Page order-confirmation + A deniedReceipt | Order number and unrelated token both returned 404 for page and PDF. Valid bearer link worked. Protect anyone with link access. |
| 15.033 | Sensitive data redaction from logs. | Partially implemented | lib/shop.ts owner + API POST + lib/db.mjs | Captured both servers during forced rollback. No fixture password, cookie value, document reference or internal failure text in output. Proxy review pending. |
| 15.034 | Secure production error handling. | Partially implemented | app/error.tsx + B recoveryPage | Forced transaction failure returned generic 500 JSON. Render recovery tested locally. Host validation pending. |
| 15.035 | Never expose passwords, recovery codes, secret keys, database files or private customer information. | Partially implemented | lib/shop.ts owner + API POST + lib/db.mjs | Private details excluded from demo confirmations and scoped server logs. Full hosted review pending. |
| 15.036 | Do not disable important security controls merely to make mobile testing work. | Partially implemented | lib/shop.ts owner + API POST + lib/db.mjs | Loopback browser retained owner sign-in and same-origin checks. Real device HTTPS testing pending. |
| 15.037 | Make security changes without locking the legitimate owner out of the system. | Verified | C recover + A securityHistory | Wrong recovery identity left access intact. Replacement revoked old sessions and allowed owner login. Optional recovery code exercised in fixture. |

### મૂળ ફેઝ 16

| ID | મૂળ આવશ્યકતા | Status | Source or inspection target | Evidence / gap and next step |
|---|---|---|---|---|
| 16.001 | Audit the existing SQLite database. | Verified | lib/db.mjs migrate + DB | A unique SKU and duplicate creation, C unique order request and receipt access. Restored integrity and FK passed. |
| 16.002 | Database integrity. | Verified | lib/db.mjs migrate/snapshot + scripts/shop.mjs | DB + A/C |
| 16.003 | Foreign key constraints. | Verified | lib/db.mjs migrate/snapshot + scripts/shop.mjs | DB + A/C |
| 16.004 | Unique constraints. | Verified | lib/db.mjs migrate + DB | A unique SKU and duplicate creation, C unique order request and receipt access. Restored integrity and FK passed. |
| 16.005 | Database transactions. | Verified | lib/db.mjs migrate/snapshot + scripts/shop.mjs | DB + A/C |
| 16.006 | Indexes. | Verified | lib/db.mjs migrate + scripts/backup-schedule.mjs | scripts/backup.test.mjs. EXPLAIN uses four selected indexes. Three scheduled snapshots retained two, restart skipped a recent copy. Watcher requires running process. |
| 16.007 | Query performance. | Partially implemented | scripts/checkout-mode.test.mjs + scripts/acceptance.test.mjs | 3000 drafts and 12 read probes. Two Next servers processed 12 writes including a 150 ms lock, reader and online backup in 338 ms locally. Hosted targets pending. |
| 16.008 | Safe database migrations. | Verified | lib/db.mjs migrate | DB v20 restore through v22. Existing table values match in both directions. integrity_check ok, FK 0. |
| 16.009 | Automatic scheduled backups. | Verified | lib/db.mjs migrate + scripts/backup-schedule.mjs | scripts/backup.test.mjs. EXPLAIN uses four selected indexes. Three scheduled snapshots retained two, restart skipped a recent copy. Watcher requires running process. |
| 16.010 | Manual backup. | Verified | lib/db.mjs migrate/snapshot + scripts/shop.mjs | DB + A/C |
| 16.011 | Product image backup. | Verified | lib/db.mjs migrate/snapshot + scripts/shop.mjs | DB + A/C |
| 16.012 | Backup history. | Verified | scripts/shop.mjs backup-auto + lib/db.mjs | A retained. Three snapshots retain exactly two files. Both readable with six photos, integrity and FK checks. Same demo path denied. |
| 16.013 | Backup retention settings. | Verified | scripts/shop.mjs backup-auto + lib/db.mjs | A retained. Three snapshots retain exactly two files. Both readable with six photos, integrity and FK checks. Same demo path denied. |
| 16.014 | Backup integrity verification. | Verified | lib/db.mjs migrate/snapshot + scripts/shop.mjs | DB + A/C |
| 16.015 | Restore testing. | Verified | lib/db.mjs migrate/snapshot + scripts/shop.mjs | DB + A/C |
| 16.016 | Disaster recovery documentation. | Verified | BACKUP_RESTORE_GUIDE.md + scripts/migration.test.mjs | Rehearsed local copy, manual backup before migration and v22 restore checks. Off-host drill remains separate. |
| 16.017 | Data export. | Verified | API GET owner catalogue and reports | A CSV, workbook, PDF, unauthorized rejection. C extracted worksheet amounts. |
| 16.018 | Keep demo, testing and production databases separated. | Verified | scripts/shop.mjs backup-auto + lib/db.mjs | A retained. Three snapshots retain exactly two files. Both readable with six photos, integrity and FK checks. Same demo path denied. |
| 16.019 | Use consistent backups that account for SQLite WAL mode if enabled. | Verified | lib/db.mjs migrate/snapshot + scripts/shop.mjs | DB + A/C |
| 16.020 | Never delete or overwrite the live database during tests. | Verified | scripts/backup.test.mjs + scripts/migration.test.mjs | Test entry points reviewed for temporary databases. Sentinel unchanged across demo migration, file aliases, junctions and sidecar collisions. Tests use independent paths and historical source opens read-only. |
| 16.021 | Test restoration using an isolated database. | Verified | lib/db.mjs migrate/snapshot + scripts/shop.mjs | DB + A/C |
| 16.022 | Evaluate whether SQLite is suitable for expected traffic and deployment architecture. | Partially implemented | lib/db.mjs migrate/snapshot + scripts/shop.mjs | Local WAL concurrency and consistent backup passed. Expected traffic, disk latency and recovery targets not supplied. |
| 16.023 | Keep SQLite if it safely meets requirements. | Verified | scripts/checkout-mode.test.mjs | Retained SQLite for single-host use. Two Next processes, independent reader and concurrent backup preserved stock and integrity. Hosted sizing tracked by 16.022. |
| 16.024 | Do not migrate to PostgreSQL or another database unnecessarily. If migration is genuinely required, prepare a safe migration plan and obtain owner approval before irreversible production migration. | Verified | lib/db.mjs + scripts/migration.test.mjs | SQLite retained. Tested schema 20 to 22 on a private copy without a database engine change. |
| 16.025 | Ensure persistent storage for all product images and business data. | Implemented but not verified | lib/db.mjs migrate/snapshot + scripts/shop.mjs | Server paths outside static and build trees enforced. Hosted media hash and restore comparison pending. |

### મૂળ ફેઝ 17

| ID | મૂળ આવશ્યકતા | Status | Source or inspection target | Evidence / gap and next step |
|---|---|---|---|---|
| 17.001 | Implement appropriate privacy and data protection measures. | Partially implemented | Page + API POST privacy_requests | Incomplete coverage. Trace missing cases and test |
| 17.002 | Privacy Policy. | Partially implemented | Page + API POST privacy_requests | Incomplete coverage. Trace missing cases and test |
| 17.003 | Terms and Conditions. | Externally blocked | Settings, Page policyTitle + sitemap | A policyNames. Blank hidden, escaped owner text and unpublish passed. Await approved business wording. |
| 17.004 | Shipping Policy. | Partially implemented | Page + API POST privacy_requests | Incomplete coverage. Trace missing cases and test |
| 17.005 | Return Policy. | Partially implemented | Page + API POST privacy_requests | Incomplete coverage. Trace missing cases and test |
| 17.006 | Exchange Policy. | Externally blocked | Settings, Page policyTitle + sitemap | A policyNames. Blank hidden, escaped owner text and unpublish passed. Await approved business wording. |
| 17.007 | Refund Policy. | Externally blocked | Settings, Page policyTitle + sitemap | A policyNames. Blank hidden, escaped owner text and unpublish passed. Await approved business wording. |
| 17.008 | Cancellation Policy. | Externally blocked | Settings, Page policyTitle + sitemap | A policyNames. Blank hidden, escaped owner text and unpublish passed. Await approved business wording. |
| 17.009 | Payment Policy. | Externally blocked | Settings, Page policyTitle + sitemap | A policyNames. Blank hidden, escaped owner text and unpublish passed. Await approved business wording. |
| 17.010 | Contact information. | Implemented but not verified | Page + API POST privacy_requests | Contact page rendered test hours and profile. Owner confirmation of business details pending. |
| 17.011 | Customer consent. | Partially implemented | CheckoutFields + C marketing | Optional opt-in and withdrawal tested. Wider consent review pending. |
| 17.012 | Marketing preferences. | Verified | Page checkout + API POST privacy/request | C marketingAt. Default absent, explicit email opt-in, receipt opt-out. No messaging. |
| 17.013 | Cookie handling where required. | Partially implemented | Page + API POST privacy_requests | Privacy page explains cookie purposes and lifetimes. Clear action expired four shopping cookies. Edge opt-out and re-enable passed. Consent scope requires review. |
| 17.014 | Customer data access and deletion requests. | Verified | API POST request + resolve-privacy | C privacyFields and erase. Access and erasure tickets, deduplication, authorization and resolution. No actual erasure performed. |
| 17.015 | Data retention. | Partially implemented | Page + API POST privacy_requests | History limited to five products and removable in browser. Business record retention schedule awaits owner decision. |
| 17.016 | Secure customer information storage. | Partially implemented | Page + API POST privacy_requests | Incomplete coverage. Trace missing cases and test |
| 17.017 | Use applicable Indian requirements and verified current rules where necessary. | Externally blocked | Page + API POST privacy_requests | Owner policy review required for verification |
| 17.018 | Do not invent legal registration details, GST numbers, certification claims or showroom information. | Partially implemented | Page + API POST privacy_requests | Incomplete coverage. Trace missing cases and test |
| 17.019 | Do not collect unnecessary personal information. | Partially implemented | CheckoutFields + C pickupRow | Pickup excludes delivery fields. Confirm remaining contact requirements. |

### મૂળ ફેઝ 18

| ID | મૂળ આવશ્યકતા | Status | Source or inspection target | Evidence / gap and next step |
|---|---|---|---|---|
| 18.001 | Responsive layouts. | Verified | app/style.css + Admin | B 96 no-overflow checks plus mobile edit and settings actions. Simulated screens only. |
| 18.002 | Optimized images. | Verified | Page Image + API thumbnailOf | A homepage, B images and Lighthouse default banner transfer 3132902 to 78006 bytes. |
| 18.003 | Lazy loading. | Verified | Page Photo | A homepage checks lazy loading markup on product imagery. |
| 18.004 | Efficient image thumbnails. | Verified | app/style.css + scripts/browser.test.mjs | B viewport + A thumbnail |
| 18.005 | Efficient database queries. | Verified | lib/db.mjs migrate v22 | scripts/backup.test.mjs query plans for line adjustments, payments, stock movements and owner history. |
| 18.006 | Reduced unnecessary JavaScript. | Verified | lib/deferred-forms.tsx + B profile | Decoded JS fell from 493648 to 488158 bytes on home, collections and product. New product editor used 496501. |
| 18.007 | Optimized fonts. | Verified | lib/icon.tsx + B profile | Replaced 134012-byte font with 8080-byte SVG sprite. Visible icons rendered on four routes. |
| 18.008 | Appropriate caching. | Verified | scripts/browser.test.mjs + scripts/acceptance.test.mjs | Five mobile cold and repeat visits, lower transfers, zero shifts, private admin no-store, immutable JS, seven static validators and photo visibility rechecked. |
| 18.009 | Improved loading states. | Verified | PrivacyRequest + B sendRequest | Pending status disabled repeat submission. Simulated 503 enabled retry, then success. |
| 18.010 | Error boundaries. | Verified | app/error.tsx + B recoveryPage | Isolated render failure showed safe fallback. Retry restored the order after fixture recovery. |
| 18.011 | Clear empty states. | Verified | Admin products + A emptyVisitor + B productRows | Bag, wishlist and search offer a next action. Clear search restored owner results. |
| 18.012 | Accessibility improvements. | Partially implemented | ProductGallery + scripts/browser.test.mjs | Error focus on shop and settings, Escape return on admin and shop menus, photo edit and removal focus passed. Native screen reader still needed. |
| 18.013 | Keyboard navigation. | Verified | lib/storefront-ui.tsx ProductGallery | B keyboard Escape dismisses zoom and restores focus. Other pages still require a broad keyboard audit. |
| 18.014 | Proper image sizing. | Verified | app/style.css + scripts/browser.test.mjs | 480px thumbnail and 1600x1000 detail verified with fit and actual-size controls at three widths. |
| 18.015 | Mobile-friendly checkout. | Verified | CheckoutFields + C VARSHA_BROWSER | Simulated 320, 375, 430. Verified totals, omitted pickup address and submitted order at 320. Physical checks separate. |
| 18.016 | Mobile-friendly admin tables and forms. | Verified | app/style.css + Admin | B 96 no-overflow checks plus mobile edit and settings actions. Simulated screens only. |
| 18.017 | 320px | Verified | app/style.css + scripts/browser.test.mjs | B viewport + A thumbnail |
| 18.018 | 375px | Verified | app/style.css + scripts/browser.test.mjs | B viewport + A thumbnail |
| 18.019 | 390px | Verified | app/style.css + scripts/browser.test.mjs | B viewport + A thumbnail |
| 18.020 | 430px | Verified | app/style.css + scripts/browser.test.mjs | B viewport + A thumbnail |
| 18.021 | 768px | Verified | app/style.css + scripts/browser.test.mjs | B viewport + A thumbnail |
| 18.022 | 1024px | Verified | app/style.css + scripts/browser.test.mjs | B viewport + A thumbnail |
| 18.023 | 1440px | Verified | app/style.css + scripts/browser.test.mjs | B viewport + A thumbnail |
| 18.024 | 1920px | Verified | app/style.css + scripts/browser.test.mjs | B viewport + A thumbnail |
| 18.025 | Do not claim performance scores unless actually measured. | Verified | scripts/lighthouse.mjs | Local mobile simulation, one measurement per build. See TEST_REPORT.md. |

### મૂળ ફેઝ 19

| ID | મૂળ આવશ્યકતા | Status | Source or inspection target | Evidence / gap and next step |
|---|---|---|---|---|
| 19.001 | Domain configuration. | Externally blocked | DEPLOYMENT_GUIDE.md + next.config.mjs | Approved host required for verification |
| 19.002 | HTTPS configuration. | Externally blocked | DEPLOYMENT_GUIDE.md + next.config.mjs | Approved host required for verification |
| 19.003 | Production environment variables. | Externally blocked | DEPLOYMENT_GUIDE.md + next.config.mjs | Approved host required for verification |
| 19.004 | Persistent SQLite storage. | Externally blocked | DEPLOYMENT_GUIDE.md + next.config.mjs | Approved host required for verification |
| 19.005 | Persistent photo storage. | Externally blocked | DEPLOYMENT_GUIDE.md + next.config.mjs | Approved host required for verification |
| 19.006 | Server restart behaviour. | Verified | scripts/acceptance.test.mjs stop/start and restoredImage | Restarted isolated Next server. Authenticated session and exact uploaded cover bytes survived. |
| 19.007 | Backup location. | Verified | scripts/backup-schedule.mjs privateFolder + scripts/backup.test.mjs | Private local snapshot folder accepted. Watcher and both CLI commands refused public directory. |
| 19.008 | Database migration commands. | Verified | package.json db:migrate + scripts/shop.mjs migrate | scripts/migration.test.mjs ran the CLI twice on empty and restored databases. |
| 19.009 | Deployment configuration. | Implemented but not verified | DEPLOYMENT_GUIDE.md + next.config.mjs | Local launch restricted to loopback. Deployment configuration and volume not approved. |
| 19.010 | Health checks. | Verified | API GET health | A health. Status 200 and only status ok exposed. |
| 19.011 | Error monitoring. | Verified | instrumentation.ts + lib/report-failure.mjs | U reportFailure fixed categories, unknown values dropped. Local server log only. No hosted alerts. |
| 19.012 | Production logging. | Partially implemented | DEPLOYMENT_GUIDE.md + next.config.mjs | Forced SQLite abort produced a fixed shop_failure save event without raw detail. Hosted log access and retention pending. |
| 19.013 | Custom public URLs. | Verified | lib/public-origin.ts publicOrigin | C ten HTTPS canonical targets using local requests with synthetic origin. |
| 19.014 | Admin authentication. | Implemented but not verified | DEPLOYMENT_GUIDE.md + next.config.mjs | 12 pages, 26 actions and five exports protected in local build. Approved staging untested. |
| 19.015 | Payment environment configuration. | Externally blocked | DEPLOYMENT_GUIDE.md + next.config.mjs | Approved host required for verification |
| 19.016 | Demo mode restrictions. | Verified | lib/db.mjs demo guard | A rejects identical demo and business paths. C default disabled. |
| 19.017 | Secure production defaults. | Implemented but not verified | DEPLOYMENT_GUIDE.md + next.config.mjs | Local disabled checkout rejected with 403. Production HTTPS and proxy configuration unverified. |
| 19.018 | Provide recommended hosting options compatible with the existing architecture. | Verified | DEPLOYMENT_GUIDE.md | DEPLOYMENT_GUIDE.md compares single VPS plus local proxy and single Node service with persistent disk. Deployment remains off. |
| 19.019 | Do not deploy to a paid service, purchase a domain, expose an insecure admin panel or activate live checkout without owner approval. | Verified | package.json + scripts/checkout-mode.test.mjs | Local-only run, 403 on disabled checkout, private admin routes protected. No domain, paid service, live activation or release. |
| 19.020 | Do not configure ephemeral storage for production business data. | Partially implemented | DEPLOYMENT_GUIDE.md + next.config.mjs | Active database and backups rejected public, build and Git paths and junctions. Persistent deployment volume not available. |

### મૂળ ફેઝ 20

| ID | મૂળ આવશ્યકતા | Status | Source or inspection target | Evidence / gap and next step |
|---|---|---|---|---|
| 20.001 | Clearly distinguish sample and real products. | Verified | Page published + API POST archive-samples, bag and checkout | A archive requires owner and confirmation, preserved counts. C sampleAttempt denies sample order from old bag and leaves stock unchanged. |
| 20.002 | Never mix demo orders with actual business orders. | Verified | lib/admin.tsx ProductEditor + API POST | A import/demo + C |
| 20.003 | Allow owner-controlled bulk archiving of sample products. | Verified | Page published + API POST archive-samples, bag and checkout | A archive requires owner and confirmation, preserved counts. C sampleAttempt denies sample order from old bag and leaves stock unchanged. |
| 20.004 | Preserve existing data until approval. | Verified | TEST_REPORT.md + read-only snapshot comparison | All 50 nonempty historical business table projections retained across 10 backups. No live changes. |
| 20.005 | Do not generate fake product photos for real products. | Verified | scripts/shop.mjs + scripts/migration.test.mjs | Reproduced sample photo assignment to same-name owner product before fix. After two seeds zero sample photo links on owner rows. Existing photo unchanged. |
| 20.006 | Do not invent actual product prices, weights, purity or stock. | Verified | scripts/shop.mjs + scripts/migration.test.mjs + ProductEditor | Explicit owner price or pricing inputs required. Test compared owner rows including null weights and purity, custom stock and prices after two seeds. Generated stock and prices restricted to new sample rows. |
| 20.007 | Allow direct mobile photography. | Implemented but not verified | lib/admin.tsx ProductEditor + API POST | Native environment capture attribute, file selection, empty selection preserving the preview, remove and retry tested in Chrome. Physical rear lens not observed. |
| 20.008 | Allow fast real product entry. | Verified | ProductEditor + ProductPhotoPicker | B upload, edit, publish, A creationRequest and six-file fixture. |
| 20.009 | Allow Excel import. | Verified | lib/admin.tsx ProductEditor + API POST | A import/demo + C · A/C HTTP: dedicated workbook template imports one draft per row and rejects formulas |
| 20.010 | Allow bulk photo management. | Verified | ProductEditor + ProductPhotoPicker | B upload, edit, publish, A creationRequest and six-file fixture. |
| 20.011 | Provide product completeness indicators. | Verified | lib/admin.tsx Admin products | A catalogue. Missing photo and completed photo/description/variant labels rendered. |
| 20.012 | Do not permanently delete existing sample products without owner approval. | Verified | Page published + API POST archive-samples, bag and checkout | A archive requires owner and confirmation, preserved counts. C sampleAttempt denies sample order from old bag and leaves stock unchanged. |

### મૂળ ફેઝ 21

| ID | મૂળ આવશ્યકતા | Status | Source or inspection target | Evidence / gap and next step |
|---|---|---|---|---|
| 21.001 | TypeScript checks. | Verified | scripts/acceptance.test.mjs + scripts/checkout-mode.test.mjs | tsc |
| 21.002 | ESLint. | Verified | scripts/acceptance.test.mjs + scripts/checkout-mode.test.mjs | npm run lint |
| 21.003 | Unit tests. | Verified | scripts/acceptance.test.mjs + scripts/checkout-mode.test.mjs | U |
| 21.004 | Integration tests. | Verified | scripts/acceptance.test.mjs + scripts/checkout-mode.test.mjs | T |
| 21.005 | Database tests. | Verified | scripts/acceptance.test.mjs + scripts/checkout-mode.test.mjs | T |
| 21.006 | API tests. | Verified | scripts/acceptance.test.mjs + scripts/checkout-mode.test.mjs | T |
| 21.007 | Browser tests. | Verified | scripts/acceptance.test.mjs + scripts/checkout-mode.test.mjs | B |
| 21.008 | Security tests. | Verified | scripts/checkout-mode.test.mjs + acceptance.test.mjs | C locked / denied / signIn + A stolen and private downloads. Selected regression checks. |
| 21.009 | Responsive layout tests. | Verified | scripts/acceptance.test.mjs + scripts/checkout-mode.test.mjs | B |
| 21.010 | Production build. | Verified | scripts/acceptance.test.mjs + scripts/checkout-mode.test.mjs | build |
| 21.011 | Backup restoration tests. | Verified | scripts/acceptance.test.mjs + scripts/checkout-mode.test.mjs | DB · DB Isolated snapshot migration to v20, SQLite integrity, foreign keys and saved media count |
| 21.012 | Regression tests. | Verified | scripts/acceptance.test.mjs + scripts/checkout-mode.test.mjs | T |
| 21.013 | Add missing automated tests for important functionality. | Verified | scripts/acceptance.test.mjs + scripts/checkout-mode.test.mjs | T |
| 21.014 | Owner login and 2FA. | Verified | scripts/acceptance.test.mjs + scripts/checkout-mode.test.mjs | T · T Edge અથવા isolated HTTP/DB test |
| 21.015 | Mobile admin navigation. | Verified | scripts/browser.test.mjs | B mobile owner pages and product editor. |
| 21.016 | Product creation. | Verified | scripts/acceptance.test.mjs + scripts/checkout-mode.test.mjs | T |
| 21.017 | Photo upload. | Verified | scripts/acceptance.test.mjs + scripts/checkout-mode.test.mjs | T |
| 21.018 | Multiple photo upload. | Verified | scripts/acceptance.test.mjs + scripts/checkout-mode.test.mjs | T |
| 21.019 | Product editing. | Verified | scripts/acceptance.test.mjs | A lifecycle product edit and stock verification. |
| 21.020 | Product publishing. | Verified | scripts/acceptance.test.mjs + scripts/checkout-mode.test.mjs | T |
| 21.021 | Product price calculation. | Verified | scripts/acceptance.test.mjs + scripts/checkout-mode.test.mjs | T |
| 21.022 | Silver rate update. | Verified | scripts/acceptance.test.mjs + scripts/checkout-mode.test.mjs | T |
| 21.023 | Inventory updates. | Verified | scripts/acceptance.test.mjs + scripts/checkout-mode.test.mjs | T |
| 21.024 | Customer search and filters. | Verified | scripts/acceptance.test.mjs + scripts/checkout-mode.test.mjs | T · T HTTP: search combined with size, min/max and stock filters |
| 21.025 | Wishlist. | Verified | scripts/acceptance.test.mjs + scripts/checkout-mode.test.mjs | T |
| 21.026 | Shopping cart. | Verified | scripts/acceptance.test.mjs + scripts/checkout-mode.test.mjs | T |
| 21.027 | Checkout. | Verified | scripts/acceptance.test.mjs + scripts/checkout-mode.test.mjs | T |
| 21.028 | COD. | Verified | scripts/acceptance.test.mjs + scripts/checkout-mode.test.mjs | T |
| 21.029 | Sandbox online payments. | Externally blocked | scripts/acceptance.test.mjs + scripts/checkout-mode.test.mjs | Merchant sandbox required for verification |
| 21.030 | Order cancellation. | Verified | scripts/acceptance.test.mjs + scripts/checkout-mode.test.mjs | T · T HTTP: partial and full cancellation/replay checks on real application routes |
| 21.031 | Returns and exchanges. | Verified | scripts/acceptance.test.mjs + scripts/checkout-mode.test.mjs | T · T HTTP: COD return and same-product variant exchange tests with stock accounting |
| 21.032 | Refund calculations. | Verified | scripts/acceptance.test.mjs + scripts/checkout-mode.test.mjs | T |
| 21.033 | Order tracking. | Verified | scripts/acceptance.test.mjs + scripts/checkout-mode.test.mjs | T |
| 21.034 | Invoice generation. | Verified | scripts/acceptance.test.mjs + scripts/checkout-mode.test.mjs | T |
| 21.035 | WhatsApp product links. | Verified | scripts/acceptance.test.mjs + checkout-mode.test.mjs | A local URL hidden and C HTTPS sharing target. |
| 21.036 | Reports. | Verified | scripts/acceptance.test.mjs + scripts/checkout-mode.test.mjs | T |
| 21.037 | Backup and restore. | Verified | scripts/acceptance.test.mjs + scripts/checkout-mode.test.mjs | DB · DB Source bundle verified and isolated SQLite backup restored and migrated |
| 21.038 | Unauthorized access protection. | Verified | scripts/acceptance.test.mjs + scripts/checkout-mode.test.mjs | T |
| 21.039 | Concurrent order stock protection. | Verified | scripts/acceptance.test.mjs + scripts/checkout-mode.test.mjs | T · T HTTP: competing buyers, one unit, one accepted order |
| 21.040 | Duplicate payment protection. | Partially implemented | scripts/mock-ledger.test.mjs | Six synthetic deliveries resulted in one capture. Restart and conflicting refund tests passed. Provider confirmation pending. |
| 21.041 | Database persistence. | Verified | scripts/acceptance.test.mjs + scripts/checkout-mode.test.mjs | DB |
| 21.042 | Photo persistence. | Verified | scripts/acceptance.test.mjs + scripts/checkout-mode.test.mjs | DB |
| 21.043 | Existing feature regression. | Verified | TEST_REPORT.md + npm test + browser | 23/23 tests including schema 20 restore. Chrome HEIC, PNG, MP4, PDF, private forms and 96 layout checks passed. No device or merchant claim. |
| 21.044 | Use isolated test data. | Verified | scripts/acceptance.test.mjs + scripts/checkout-mode.test.mjs | T |
| 21.045 | Do not claim physical iPhone or Android camera testing unless performed on an actual physical device. | Verified | scripts/acceptance.test.mjs + scripts/checkout-mode.test.mjs | T |
| 21.046 | Fix failed tests before marking the relevant functionality complete. | Verified | TEST_REPORT.md + acceptance + checkout-mode + browser | Passed regression after fixes. Reran affected server and browser suites on the final build. Recorded limits separately, no known failed local case marked passed. |

### મૂળ ફેઝ 22

| ID | મૂળ આવશ્યકતા | Status | Source or inspection target | Evidence / gap and next step |
|---|---|---|---|---|
| 22.001 | Detect my actual Windows computer's private IPv4 address. | Verified | MOBILE_ADMIN_GUIDE_GU.md | LAN |
| 22.002 | Detect the running application port. | Verified | MOBILE_ADMIN_GUIDE_GU.md | LAN |
| 22.003 | Configure safe local network access. | Externally blocked | MOBILE_ADMIN_GUIDE_GU.md + TEST_REPORT.md | Historical laptop check only. Wi-Fi profile public and IP changed on 16 Dec. Port closed. Restore approved network and verify on handset. |
| 22.004 | Ensure the Next.js server listens on the required network interface. | Externally blocked | MOBILE_ADMIN_GUIDE_GU.md + TEST_REPORT.md | Historical laptop check only. Wi-Fi profile public and IP changed on 16 Dec. Port closed. Restore approved network and verify on handset. |
| 22.005 | Review Windows Firewall requirements. | Verified | MOBILE_ADMIN_GUIDE_GU.md | LAN |
| 22.006 | Allow only necessary private network access. | Externally blocked | MOBILE_ADMIN_GUIDE_GU.md + TEST_REPORT.md | Historical laptop check only. Wi-Fi profile public and IP changed on 16 Dec. Port closed. Restore approved network and verify on handset. |
| 22.007 | Check authentication, trusted origins and session behaviour on the LAN address. | Externally blocked | MOBILE_ADMIN_GUIDE_GU.md + TEST_REPORT.md | Historical laptop check only. Wi-Fi profile public and IP changed on 16 Dec. Port closed. Restore approved network and verify on handset. |
| 22.008 | Verify Admin Panel responds using the actual LAN address. | Externally blocked | MOBILE_ADMIN_GUIDE_GU.md + TEST_REPORT.md | Historical laptop check only. Wi-Fi profile public and IP changed on 16 Dec. Port closed. Restore approved network and verify on handset. |
| 22.009 | Ensure photo upload works through the LAN address. | Externally blocked | MOBILE_ADMIN_GUIDE_GU.md + TEST_REPORT.md | Historical laptop check only. Wi-Fi profile public and IP changed on 16 Dec. Port closed. Restore approved network and verify on handset. |
| 22.010 | Provide the exact mobile Admin Panel URL. | Externally blocked | MOBILE_ADMIN_GUIDE_GU.md + TEST_REPORT.md | Historical laptop check only. Wi-Fi profile public and IP changed on 16 Dec. Port closed. Restore approved network and verify on handset. |
| 22.011 | Provide the exact mobile Customer Website URL. | Externally blocked | MOBILE_ADMIN_GUIDE_GU.md + TEST_REPORT.md | Historical laptop check only. Wi-Fi profile public and IP changed on 16 Dec. Port closed. Restore approved network and verify on handset. |
| 22.012 | Provide the laptop Admin Panel URL. | Verified | MOBILE_ADMIN_GUIDE_GU.md | LAN |
| 22.013 | Provide a QR code for opening the mobile Admin Panel if practical. | Externally blocked | MOBILE_ADMIN_GUIDE_GU.md + TEST_REPORT.md | Historical laptop check only. Wi-Fi profile public and IP changed on 16 Dec. Port closed. Restore approved network and verify on handset. |
| 22.014 | Provide iPhone Add to Home Screen instructions. | Verified | MOBILE_ADMIN_GUIDE_GU.md | Safari home screen steps documented. No network changes or physical installation claimed. |
| 22.015 | Provide Android installation instructions. | Verified | MOBILE_ADMIN_GUIDE_GU.md | Chrome installation steps documented. No network changes or physical installation claimed. |
| 22.016 | Provide instructions for restarting the server. | Verified | MOBILE_ADMIN_GUIDE_GU.md | Ctrl+C and loopback restart documented. No network changes or physical installation claimed. |
| 22.017 | Explain that local network access requires the computer and application server to remain running. | Verified | MOBILE_ADMIN_GUIDE_GU.md | Computer awake and server running documented. No network changes or physical installation claimed. |
| 22.018 | If HTTPS is required for advanced browser features, provide an appropriate secure testing approach. | Verified | MOBILE_ADMIN_GUIDE_GU.md | Separate HTTPS fixture and disabled checkout documented. No network changes or physical installation claimed. |
| 22.019 | Do not open router ports or expose the development server to the public internet. | Verified | package.json + scripts/checkout-mode.test.mjs | Both npm launch scripts bind 127.0.0.1. Verified local customer and admin responses on port 3000. No router changes. |
| 22.020 | If remote access is required, recommend a secure authenticated solution or production deployment and explain the configuration. | Verified | MOBILE_ADMIN_GUIDE_GU.md | Private authenticated VPN, HTTPS and logout checks documented. No network changes or physical installation claimed. |
| 22.021 | Never disable the Windows Firewall or bypass authentication. | Verified | scripts/checkout-mode.test.mjs + MOBILE_ADMIN_GUIDE_GU.md | Loopback checks retained authentication on 12 owner pages. No firewall change or bypass. Obsolete LAN instructions removed. |
| 22.022 | Do not provide an example IP address as the actual final URL. Detect the actual address. | Externally blocked | MOBILE_ADMIN_GUIDE_GU.md + TEST_REPORT.md | Historical laptop check only. Wi-Fi profile public and IP changed on 16 Dec. Port closed. Restore approved network and verify on handset. |

### મૂળ ફેઝ 23

| ID | મૂળ આવશ્યકતા | Status | Source or inspection target | Evidence / gap and next step |
|---|---|---|---|---|
| 23.001 | README.md | Verified | README.md + scripts/checklist-audit.mjs | Required document present, nonempty and code fences paired. |
| 23.002 | work.md | Verified | work.md + scripts/checklist-audit.mjs | Required document present, nonempty and code fences paired. |
| 23.003 | MASTER_CHECKLIST.md | Verified | MASTER_CHECKLIST.md + scripts/checklist-audit.mjs | Required document present, nonempty and code fences paired. |
| 23.004 | SECURITY_REPORT.md | Verified | SECURITY_REPORT.md + scripts/checklist-audit.mjs | Required document present, nonempty and code fences paired. |
| 23.005 | TEST_REPORT.md | Verified | TEST_REPORT.md + scripts/checklist-audit.mjs | Required document present, nonempty and code fences paired. |
| 23.006 | DEPLOYMENT_GUIDE.md | Verified | DEPLOYMENT_GUIDE.md + scripts/checklist-audit.mjs | Required document present, nonempty and code fences paired. |
| 23.007 | MOBILE_ADMIN_GUIDE_GU.md | Verified | MOBILE_ADMIN_GUIDE_GU.md + scripts/checklist-audit.mjs | Required document present, nonempty and code fences paired. |
| 23.008 | PRODUCT_UPLOAD_GUIDE_GU.md | Verified | PRODUCT_UPLOAD_GUIDE_GU.md + scripts/checklist-audit.mjs | Required document present, nonempty and code fences paired. |
| 23.009 | BACKUP_RESTORE_GUIDE.md | Verified | BACKUP_RESTORE_GUIDE.md + scripts/checklist-audit.mjs | Required document present, nonempty and code fences paired. |
| 23.010 | REMAINING_WORK.md | Verified | REMAINING_WORK.md + scripts/checklist-audit.mjs | Required document present, nonempty and code fences paired. |
| 23.011 | How to start the website. | Verified | README.md + scripts/checklist-audit.mjs | Safe startup with existing configuration documented. Documentation coverage only. |
| 23.012 | How to open Admin Panel on laptop. | Verified | README.md + scripts/checklist-audit.mjs | Laptop admin URL documented. Documentation coverage only. |
| 23.013 | How to open Admin Panel on phone. | Verified | MOBILE_ADMIN_GUIDE_GU.md + scripts/checklist-audit.mjs | Phone access prerequisites documented. Documentation coverage only. |
| 23.014 | How to install the Admin PWA. | Verified | MOBILE_ADMIN_GUIDE_GU.md + scripts/checklist-audit.mjs | Home screen installation instructions documented. Documentation coverage only. |
| 23.015 | How to directly take product photographs. | Verified | PRODUCT_UPLOAD_GUIDE_GU.md + scripts/checklist-audit.mjs | Camera selection documented. Control names checked against source. |
| 23.016 | How to upload multiple photographs. | Verified | PRODUCT_UPLOAD_GUIDE_GU.md + scripts/checklist-audit.mjs | Gallery batch upload documented. Control names checked against source. |
| 23.017 | How to create products. | Verified | PRODUCT_UPLOAD_GUIDE_GU.md + scripts/checklist-audit.mjs | Draft and preview documented. Control names checked against source. |
| 23.018 | How to manage prices. | Verified | PRODUCT_UPLOAD_GUIDE_GU.md + scripts/checklist-audit.mjs | Fixed-price changes documented. Control names checked against source. |
| 23.019 | How to update the daily silver rate. | Verified | PRODUCT_UPLOAD_GUIDE_GU.md + scripts/checklist-audit.mjs | Daily rate preview and confirmation documented. Control names checked against source. |
| 23.020 | How to update stock. | Verified | PRODUCT_UPLOAD_GUIDE_GU.md + scripts/checklist-audit.mjs | Stock changes and audit documented. Control names checked against source. |
| 23.021 | How to publish products. | Verified | PRODUCT_UPLOAD_GUIDE_GU.md + scripts/checklist-audit.mjs | Publish after preview documented. Control names checked against source. |
| 23.022 | How to manage orders. | Verified | PRODUCT_UPLOAD_GUIDE_GU.md + scripts/checklist-audit.mjs | Order and cash actions documented. Control names checked against source. |
| 23.023 | How to view reports. | Verified | PRODUCT_UPLOAD_GUIDE_GU.md + scripts/checklist-audit.mjs | Report exports documented. Control names checked against source. |
| 23.024 | How to create backups. | Verified | BACKUP_RESTORE_GUIDE.md + scripts/checklist-audit.mjs | Backup command and restore checks documented. Documentation coverage only. |
| 23.025 | How to securely access the website. | Verified | MOBILE_ADMIN_GUIDE_GU.md + scripts/checklist-audit.mjs | Secure sign-in and sign-out documented. Documentation coverage only. |

### મૂળ ફેઝ 24

| ID | મૂળ આવશ્યકતા | Status | Source or inspection target | Evidence / gap and next step |
|---|---|---|---|---|
| 24.001 | Total requirements identified. | Verified | COMPLETION_REPORT_GU.md + scripts/checklist-audit.mjs | 701 original IDs and targets in original order reconciled against checklist. |
| 24.002 | Total existing issues found. | Implemented but not verified | TEST_REPORT.md + Git 89a65bf | Deduplicated confirmed issues in TEST_REPORT. No exhaustive pre-Git defect register. |
| 24.003 | Total issues fixed. | Implemented but not verified | TEST_REPORT.md + Git 89a65bf | Fixes mapped to distinct causes in TEST_REPORT. Earlier fixes without a failing case or rerun cannot be totaled. |
| 24.004 | Total features completed. | Implemented but not verified | TEST_REPORT.md + Git 89a65bf | Feature examples and controls separated in TEST_REPORT. No historical unique feature catalogue to infer a whole-project total. |
| 24.005 | Total features partially completed. | Verified | COMPLETION_REPORT_GU.md + scripts/checklist-audit.mjs | Partial count reconciled against checklist. |
| 24.006 | Total features remaining. | Verified | COMPLETION_REPORT_GU.md + scripts/checklist-audit.mjs | Open count including blocked items reconciled against checklist. |
| 24.007 | Total requirements verified by tests. | Implemented but not verified | TEST_REPORT.md + Git 89a65bf | Test-linked lower bound in TEST_REPORT. A recorded status is not a test log. Missing historic one-to-one case IDs. |
| 24.008 | Completion percentage based on verified requirements. | Verified | COMPLETION_REPORT_GU.md + scripts/checklist-audit.mjs | Verified share of all requirements reconciled against checklist. |
| 24.009 | Tests passed. | Verified | COMPLETION_REPORT_GU.md + TEST_REPORT.md | Nine Node tests and Edge suite passed. Reporting requirement only. |
| 24.010 | Tests failed. | Verified | COMPLETION_REPORT_GU.md + TEST_REPORT.md | Zero outstanding failures in executed suites after rerun. Reporting requirement only. |
| 24.011 | Security improvements. | Verified | COMPLETION_REPORT_GU.md + TEST_REPORT.md | Owner access and private receipt checks. Reporting requirement only. |
| 24.012 | Performance improvements. | Verified | COMPLETION_REPORT_GU.md + TEST_REPORT.md | Prior measured search and homepage improvements. Reporting requirement only. |
| 24.013 | Database improvements. | Verified | COMPLETION_REPORT_GU.md + TEST_REPORT.md | Schema upgrade and read-only backup improvements. Reporting requirement only. |
| 24.014 | Mobile improvements. | Verified | COMPLETION_REPORT_GU.md + TEST_REPORT.md | Mobile navigation and photo workflow changes. Reporting requirement only. |
| 24.015 | Backup verification results. | Verified | COMPLETION_REPORT_GU.md + TEST_REPORT.md | Local restore and remaining off-host drill. Reporting requirement only. |
| 24.016 | Production readiness status. | Verified | COMPLETION_REPORT_GU.md + TEST_REPORT.md | Public sales explicitly on hold. Reporting requirement only. |
| 24.017 | Git checkpoint or commit ID. | Verified | COMPLETION_REPORT_GU.md + TEST_REPORT.md | Local checkpoints 07b6dc4 and 4e76439. Reporting requirement only. |
| 24.018 | Actual customer website link. | Verified | scripts/checkout-mode.test.mjs | http://127.0.0.1:3000/ returned 200 on isolated build with checkout disabled. Available only while running locally. |
| 24.019 | Actual owner admin link. | Verified | scripts/checkout-mode.test.mjs | http://127.0.0.1:3000/admin redirected to owner login, which returned 200. Temporary server stopped. |
| 24.020 | Actual mobile admin link. | Implemented but not verified | MOBILE_ADMIN_GUIDE_GU.md | Persistent private HTTPS endpoint verified from laptop. Confirm on handset before accepting mobile link. |
| 24.021 | Actual mobile customer website link. | Implemented but not verified | MOBILE_ADMIN_GUIDE_GU.md | Persistent private HTTPS endpoint verified from laptop. Confirm on handset before accepting mobile link. |
| 24.022 | Remaining owner actions. | Verified | COMPLETION_REPORT_GU.md + TEST_REPORT.md | Business data, policy and launch decisions. Reporting requirement only. |
| 24.023 | Remaining external credentials or services required. | Verified | COMPLETION_REPORT_GU.md + TEST_REPORT.md | Provider sandbox, hosting and HTTPS needs. Reporting requirement only. |
| 24.024 | Physical-device testing still required. | Verified | COMPLETION_REPORT_GU.md + TEST_REPORT.md | Camera, keyboard and installation checklist. Reporting requirement only. |
| 24.025 | Recommended next steps. | Verified | COMPLETION_REPORT_GU.md + TEST_REPORT.md | Device and recovery checks before launch. Reporting requirement only. |
| 24.026 | Use actual test results and evidence. | Verified | COMPLETION_REPORT_GU.md + TEST_REPORT.md | Test scopes tied to local reports. Reporting requirement only. |
| 24.027 | Do not invent completion percentages or test results. | Verified | COMPLETION_REPORT_GU.md + TEST_REPORT.md | Provisional percentage checked by script. Reporting requirement only. |

### મૂળ માસ્ટર નિયમો

| ID | મૂળ આવશ્યકતા | Status | Source or inspection target | Evidence / gap and next step |
|---|---|---|---|---|
| 25.001 | Do not rebuild the entire website unnecessarily. | Verified | TEST_REPORT.md + git diff d3c818d | Baseline d3c818d to 3c35654 preserves the Next application, page and API structure, SQLite and existing tracked files. No deleted paths. |
| 25.002 | Do not remove existing working features. | Partially implemented | TEST_REPORT.md + Git 89a65bf | 47 commits inspected with no net tracked deletion since ffd3a9e. No full original browser run available for comparison. |
| 25.003 | Do not lose products, images, orders or settings. | Verified | TEST_REPORT.md + read-only snapshot comparison | Original 40 asset files match ffd3a9e. Legacy products, photos, variants and settings retained. Historical order tables empty, separate fixture restore passed. |
| 25.004 | Back up important data before migrations. | Verified | TEST_REPORT.md + git diff d3c818d | DB + T |
| 25.005 | Implement every applicable requirement phase by phase. | Partially implemented | TEST_REPORT.md + Git 89a65bf | 27 complete snapshots compared. Phase ordering recorded incompletely and externally gated work remains. |
| 25.006 | Do not merely describe the work; implement and test it. | Verified | TEST_REPORT.md + git diff d3c818d | DB + T |
| 25.007 | Use secure, maintainable and professional code. | Partially implemented | TEST_REPORT.md + git diff d3c818d | Incomplete coverage. Trace missing cases and test |
| 25.008 | Do not introduce unnecessary paid services. | Verified | TEST_REPORT.md + git diff d3c818d | Compared package.json production dependencies with d3c818d. No additions. No paid provider or service enabled. |
| 25.009 | Prefer reliable existing project technologies. | Verified | TEST_REPORT.md + git diff d3c818d | Next.js, React, node:sqlite, Sharp and existing browser tools retained. No separate application or new runtime dependency. |
| 25.010 | Do not hardcode passwords, API keys or payment secrets. | Verified | scripts/shop.mjs + lib/totp.mjs + API POST | Inspected credential inputs and generation. Owner setup and recovery use environment values, sessions and receipt tokens generated randomly. No provider credentials or tracked environment file. |
| 25.011 | Do not expose confidential information. | Partially implemented | TEST_REPORT.md + git diff d3c818d | Incomplete coverage. Trace missing cases and test |
| 25.012 | Keep demo and live environments separate. | Verified | TEST_REPORT.md + git diff d3c818d | DB + T |
| 25.013 | Do not execute real payments or real refunds during testing. | Verified | TEST_REPORT.md + git diff d3c818d | DB + T |
| 25.014 | Do not deploy publicly without owner approval. | Verified | TEST_REPORT.md + git diff d3c818d | Only local fixture servers used. Both launch scripts restricted to loopback. No deployment performed. |
| 25.015 | Do not delete real or sample business data without approval. | Implemented but not verified | TEST_REPORT.md + Git 89a65bf | No business or sample database changes requested or made in this cycle. Historical approval trail unavailable. |
| 25.016 | Do not push source code to a remote repository without approval. | Verified | TEST_REPORT.md + git diff d3c818d | Local varsha-checkpoints branch. git remote reported no configured remotes. No push performed. |
| 25.017 | Maintain a continuously updated master checklist. | Verified | TEST_REPORT.md + git diff d3c818d | scripts/checklist-audit.mjs checks 701 unique IDs, original order, status totals, percentage, report and CSV consistency. Updated with this checkpoint. |
| 25.018 | Use safe Git checkpoints after successful phases. | Verified | TEST_REPORT.md + git diff d3c818d | Local checkpoints 12d9053, 1a83e68, e42a5d4, 80a8c38, 0158387, 6fd573f, f3c5493 and 3c35654 after checks. |
| 25.019 | Continue to the next applicable phase after testing the current phase. | Verified | TEST_REPORT.md + git diff d3c818d | Checkpoint history and TEST_REPORT.md record working through stock, authentication, privacy, mock settlement, mobile, storage and media checks in sequence. |
| 25.020 | Do not repeatedly ask for approval for routine reversible development work. | Implemented but not verified | TEST_REPORT.md + Git 89a65bf | Git cannot establish the complete permission-request history. No inference from missing records. |
| 25.021 | Pause only when a task requires external credentials, business decisions, payment activation, paid services or irreversible actions. | Partially implemented | TEST_REPORT.md + Git 89a65bf | External prerequisites listed. Historical interruptions and decisions are not fully captured in Git. |
| 25.022 | If a feature cannot be completed, document the exact reason and continue other independent work. | Verified | REMAINING_WORK.md + FEATURE_AUDIT.csv + scripts/checklist-audit.mjs | All 128 baseline open IDs assigned once. Each open row records the missing input or historical gap. Independent code, tests and reconciliation continued. |
| 25.023 | Never mark an untested feature as fully verified. | Implemented but not verified | TEST_REPORT.md + Git 89a65bf | Six earlier network passes remain open. No case-level pass logs for every historical claim. |
| 25.024 | Do not make false claims about security, performance or production readiness. | Implemented but not verified | TEST_REPORT.md + Git 89a65bf | Latest claims distinguish local and external evidence. No complete record of older communications. |
| 25.025 | Provide progress reports and final documentation in simple Gujarati. | Verified | TEST_REPORT.md + git diff d3c818d | Gujarati progress, handoff, security, mobile and photo instructions updated with limitations and actual test results. |
| 25.026 | If context or execution limits are reached, save all progress, checklist status and the exact next task so work can resume safely. | Verified | TEST_REPORT.md + git diff d3c818d | REMAINING_WORK.md records next test cases and limits. CSV retains open IDs and individual gaps. Local checkpoints listed in TEST_REPORT.md. |
| 25.027 | Prioritize mobile admin and direct camera upload after the initial audit and backup so I can begin entering real products as early as safely possible. | Implemented but not verified | TEST_REPORT.md + git diff d3c818d | Acceptance test pending |
