# રોજનું કામ

Desktop પર VARSHA SILVER ખોલો. પહેલા 06 HELP GUJARATI વાંચો. નીચેની તકનીકી નોંધો વિકાસ અને જૂના સંદર્ભ માટે છે.

﻿## 12 ડિસેમ્બર 2026 · હાલની નોંધ

હાલનો અહેવાલ COMPLETION_REPORT_GU.md અને આગળનું કામ REMAINING_WORK.md માં છે. જૂના આંકડા ઐતિહાસિક છે. node scripts/checklist-audit.mjs વડે 701 મુદ્દા સરખાવો.

# Varsha Silver

A Next.js storefront and private owner panel for Varsha Silver in Nikol, Ahmedabad. The storefront reads published products, inventory and store settings from SQLite on each request. Checkout defaults to disabled. Demo orders require a separate database, and the owner can enable cash on delivery for production.

## Run locally

Use Node.js 24 or later and PowerShell in the project folder. For an existing shop, keep its `.env` and check that `SHOP_DB` points to the expected database before starting. Back up an existing database before migrations. Do not run the sample seed against shop inventory.

For a fresh installation, install dependencies and create the configuration only if it is missing.

```powershell
npm ci
if (-not (Test-Path -LiteralPath .env)) { Copy-Item -LiteralPath .env.example -Destination .env }
$env:SHOP_CHECKOUT_MODE='disabled'
npm run db:migrate
```

For local use, start one server. Stop it with Ctrl+C before switching builds.

```powershell
$env:SHOP_ORIGIN='http://127.0.0.1:3000'
$env:SHOP_CHECKOUT_MODE='disabled'
npm run dev -- --port 3000
```

Open http://127.0.0.1:3000 for the store and http://127.0.0.1:3000/admin for the owner panel. Open the admin URL directly in a browser tab so the form and API share the same address and port. For a separate disposable catalogue only, `npm run db:seed` adds 40 sample products across ten collections and fills missing settings.

See the [mobile guide](MOBILE_ADMIN_GUIDE_GU.md), [product and order guide](PRODUCT_UPLOAD_GUIDE_GU.md), [backup guide](BACKUP_RESTORE_GUIDE.md) and [deployment guide](DEPLOYMENT_GUIDE.md). The [feature audit](FEATURE_AUDIT.csv) lists provisional status and evidence by requirement.

The local SQLite database is `data/shop.sqlite` unless you set `SHOP_DB`. SQLite may also create `shop.sqlite-wal` and `shop.sqlite-shm` beside it while the application is running. Use the backup command below to make a consistent copy.

## Set up the owner

There is one owner account. Create it from the server or local terminal. Use a unique password of 14 to 128 characters. The prompt keeps the password out of the command line and shell history.

```powershell
$ownerCredential = Get-Credential -UserName owner@example.com -Message 'Enter the shop owner email and password'
$env:OWNER_PASSWORD = $ownerCredential.GetNetworkCredential().Password
try {
    npm run owner:create -- $ownerCredential.UserName
} finally {
    Remove-Item Env:OWNER_PASSWORD -ErrorAction SilentlyContinue
    Remove-Variable ownerCredential
}
```

Run the command again to rotate the password or change the email. It revokes existing sessions. Sign out to revoke the current session. The app stores salted scrypt password hashes and hashed, time-limited session tokens. Serve the owner panel through HTTPS on a deployed host and set `SHOP_ORIGIN` to the exact HTTPS origin to enable Secure cookies.

## Update the shop

- **Products** → open [Add product](http://localhost:3000/admin/products/new), enter the details and optionally attach a cover photo. Select Draft and click **Create product** to review the result in **Preview product**. Change the status to Published and save to make the product appear in its collection and search. Archive a product to take it off the storefront while preserving its order history.
- **Product photos** → choose a JPEG, PNG or WebP file up to 6 MB. Enter alt text when creating the product, or leave it blank to use the product name. Use **Take photo** or **Choose from gallery**. Up to eight images can be staged, compressed and previewed in the browser. Lower position numbers come first after the cover. Use **Cover image** and **Save photo details** to change the cover. Convert other image formats before uploading.
- **Variants** → put one size and stock quantity per line using `12 | 4` or `14 | 0`. Use `Standard | 4` for a product without sizes. Stock changes take effect at the next storefront request. A stale admin form must be reviewed before saving if checkout changed its stock.
- **Orders** → filter by order number, Kolkata calendar dates, status and order mode. Open an order to update fulfilment and courier details. Checkout snapshots item names, sizes, prices and totals. Demo checkout reserves stock immediately. Cancelling an order before shipment returns that stock once.
- **Settings** → change the homepage banner, contact details, hours, shipping fee and policies. Enter the WhatsApp number with country code. To limit cash-on-delivery coverage, enter exact PIN codes or prefixes separated by commas. For example, `380049, 382` covers PIN 380049 and PINs beginning with 382. Leave this field empty only if you serve every valid Indian PIN. The text wordmark is in the storefront and admin components.
- The sample images and homepage hero are generated illustrations of example stock. The 40 catalogue images in `public/catalogue` are distinct and assigned during seeding. Replace sample listings and photos with inventory you sell.

Set **Instagram profile link** in Admin → Settings to show the account in the storefront footer. Clear the field and save to hide it.

The logo asset is `public/varsha-logo.webp` and its wordmark is in `lib/brand.tsx`. Bootstrap Icons are bundled locally.

## Build and deploy

Both start scripts bind to 127.0.0.1 by default. Keep checkout disabled for local use. An approved deployment would require a reverse proxy on the same host or an explicitly reviewed network configuration.

```powershell
npm run build
npm run typecheck
npm test
npm start
```

Deploy as a long-running Node service with persistent disk storage. Set `SHOP_DB` to an absolute database path on the mounted data volume, for example `/var/lib/varsha/shop.sqlite`. Set `SHOP_ORIGIN` to the public HTTPS origin. Run `npm run db:migrate` on the mounted volume before starting the new release. The migration command can also initialise a blank database. If you skip sample seeding, create your categories and products in admin. Storefront settings have fallback defaults and can be saved through admin.

Keep one application deployment writing to the SQLite database on the same machine and keep the database, WAL and shared-memory files in their writable persistent directory. Serve through an HTTPS reverse proxy. Restrict access to the data volume, backups and process environment. Set a request size limit at the proxy (7 MB is enough for supported uploads). Keep the database outside the public asset directory. Ephemeral or independently scaled serverless filesystems need different database and media storage.

Admin uploads are normalised to WebP and stored in SQLite. The same backup includes products, variants, orders, uploaded photos, banner images and settings. Preserve `public/catalogue` and `public/hero.png` with the code when retaining sample images, which are packaged assets.

### Backup and restore

Run `npm run db:backup -- path/to/new-backup.sqlite` to take a consistent snapshot while the application is running. Supply a new filename in an existing, private directory. Keep encrypted, access-controlled copies outside the host and periodically verify a restore. For restoration, stop the application, preserve the existing database and sidecar files as a rollback set, and copy the backup into a clean persistent directory. Point `SHOP_DB` at the restored snapshot. Run the migration and owner setup commands to revoke restored sessions, then restart the app and check products, photos and recent orders.

### Choose a checkout mode

Set `SHOP_CHECKOUT_MODE` on your server and restart the application after changing it.

- **`disabled`** is the default. Visitors can browse and contact the showroom. Checkout creates no orders and leaves stock untouched.
- **`demo`** requires a separate `SHOP_DEMO_DB` path. Run the seed and owner setup commands with demo mode configured to initialize that database. Demo orders reduce the stock in that database and appear separately in admin.
- **`cod`** enables real cash-on-delivery orders. Enable it only when the shop can fulfil them. Stock is reserved at checkout and payment starts pending. Add the courier and tracking number in admin so the customer can see them on their private confirmation link. After delivery and confirmation that the cash was received, mark cash collected in admin to record the payment.

Before enabling orders, update the catalogue, shipping fee, serviceable area and policies. Test the full fulfilment flow on your deployed host with the payment mode you selected. See [work.md](work.md) for deployment items still open.

### Online payment integration

Card and UPI payments still need a provider integration. For Razorpay or a similar provider, create the provider order server-side using the local order total in paise. Keep merchant keys in a server-side secret store. Verify the signed webhook and compare the provider order ID, INR currency and captured amount before updating local payment status. Make processing idempotent and define reservation expiry, refunds and reconciliation. Use separate merchant test and live environments.

See [the master checklist](MASTER_CHECKLIST.md), [mobile admin guide](MOBILE_ADMIN_GUIDE_GU.md) and [photo upload guide](PRODUCT_UPLOAD_GUIDE_GU.md).

## Owner operations

Admin → Silver pricing previews and applies a daily rate. Each rate and price change is recorded. The order detail tracks eligible returns, exchanges and partial cancellations. **Record cash refund** records a refund already made by the owner. It never initiates a transfer. Confirm the actual return window under Settings.

For two-factor enrollment on a trusted machine, set a randomly generated 32-byte hex SHOP_TOTP_KEY in the server secret store. Run `node --env-file-if-exists=.env scripts/shop.mjs totp-secret` in a private terminal. Add the displayed secret to a time-based authenticator entry. Supply OWNER_PASSWORD, OWNER_TOTP_SECRET and OWNER_TOTP_CODE as temporary process environment variables and run `node --env-file-if-exists=.env scripts/shop.mjs totp-enable`. Save the single-use recovery codes privately and remove the three temporary variables. Restart the server with the same SHOP_TOTP_KEY. The enrollment requires a verified code, invalidates existing sessions and preserves the existing password. Wait for the next authenticator code before signing in.

The public health check is `/api/health`. Use `npm run db:backup:auto -- <private-backup-directory>` in your scheduler. See [backup guide](BACKUP_RESTORE_GUIDE.md).

## 2026-12-12

The current local startup and Wi-Fi conditions are in MOBILE_ADMIN_GUIDE_GU.md. Use npm.cmd run lint, npm.cmd run typecheck, npm.cmd run build and npm.cmd test in sequence. See TEST_REPORT.md for browser fixtures. The current checkpoint is for local review only. For the provisional requirement counts and outstanding work, read COMPLETION_REPORT_GU.md and REMAINING_WORK.md.
