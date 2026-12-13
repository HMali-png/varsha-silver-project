## 13 ડિસેમ્બર 2026 · સ્થાનિક ફેરફાર અને પરીક્ષણના પુરાવા

આ નોંધ નીચેની જૂની નોંધો પછીની છે. પરીક્ષણ માટે અલગ ફાઇલો, બનાવટી માલિક અને 127.0.0.1 વાપર્યાં. લાઇવ ચેકઆઉટ અથવા માલિકનું દ્વિપરિબળ પ્રમાણીકરણ ચાલુ કરતી કસોટી આ તબક્કામાં ચલાવી નથી. પુનરાવર્તનવાળા રન એક વાર જ ગણ્યા છે.

| સ્થાનિક Git નોંધ | કસોટી અને પરિણામ |
|---|---|
| 12d9053 | અગાઉ ચકાસાયેલા ફેરફારોનો આરંભિક ચેકપોઇન્ટ. પહેલાના 15 ટેસ્ટ આ તબક્કાના 13માં ઉમેર્યા નથી. |
| 1a83e68 અને d6e8c48 | scripts/checkout-mode.test.mjs માં parallel stock. બે Next પ્રક્રિયા, એક અલગ વાંચન જોડાણ, 150 મિલિસેકન્ડનો અવરોધ અને સાથે બૅકઅપ. છેલ્લો સમય 338 મિલિસેકન્ડ. 12 વિનંતીઓ, સાત અલગ નોંધ અને 14 એકમનો વધારો. બે સમાન રદ વિનંતીથી ફક્ત એક એકમ પરત. ખૂબ લાંબો સંદર્ભ, બદલાયેલી કિંમત, ખોટી પુષ્ટિ અને બે જથ્થા નકારાયા. |
| 1a83e68 | નોંધ લખવામાં કૃત્રિમ ભૂલ ઊભી કરતાં ખરીદી અને જથ્થો બંને પાછા ફર્યા. જવાબમાં સામાન્ય 500 ભૂલ અને લૉગમાં નિશ્ચિત શ્રેણી મળી. પાસવર્ડ, કુકીનું મૂલ્ય કે મૂળ ભૂલ દેખાઈ નહીં. આઠ ખોટા લૉગિન અને સમયમર્યાદા પછી સફળ લૉગિન ચકાસ્યાં. |
| e42a5d4 | delivery snapshots કસોટીમાં ત્રણ ડેમો ઓર્ડર. સેટિંગ્સ બદલ્યા પછી પણ 3–5 દિવસ અને એક દિવસ યથાવત્. દુકાનેથી લેવાના વિકલ્પમાં ડિલિવરીનો સમય નહોતો. 320 પિક્સેલ પર ઇતિહાસ બંધ અને ફરી ચાલુ કર્યો. ગુજરાતી પાનેથી ચાર કુકી કાઢી. |
| 80a8c38 | scripts/mock-ledger.test.mjs ની ત્રણ કસોટી પાસ. છ સમકાલીન પ્રયત્નોમાં એક નોંધ, પાંચ પુનરાવર્તન. 12000 પૈસા સામે 8000 પૈસાના બે એકસાથે આવેલા રિફંડમાંથી એક જ સ્વીકાર્યો. બાકી 4000 પછી હિસાબ મળ્યો. |
| 0158387 | જૂની બૅગમાં અપ્રકાશિત વસ્તુનું નામ ચાર પાનાં પર છુપાયું. તેના પોતાના પાનાને 404 મળ્યો. ચાર પાનાં પર Tab અને Enterથી મુખ્ય ભાગમાં ફોકસ પહોંચ્યું. ગુજરાતી મેનુ બંધ કરતાં ફોકસ પાછું આવ્યું. |
| 6fd573f | પાંચ પાનાં પર માલિકની સામગ્રી બદલાઈ. પ્રોફાઇલ કાઢતાં લિંક દૂર થઈ. મર્યાદા કરતાં લાંબી નીતિ નકારાઈ અને સમય બદલાયો નહીં. પાંચ ગ્રાહક ચુકવણી દાવાથી એકેય ઓર્ડર ન બન્યો. બે એકમમાં 2002 પૈસા બચત દેખાઈ. શૂન્ય બચતમાં છૂટનો દાવો નહોતો. |
| f3c5493 | VARSHA_CHECK_LOCAL_LINKS=1 સાથે ગ્રાહક પાનાને 200, એડમિનને લૉગિન તરફ 307 અને લૉગિનને 200 મળ્યો. 12 પાનાં, 26 ક્રિયા અને પાંચ નિકાસ સુરક્ષિત હતી. scripts/backup.test.mjs ની બે કસોટી અને scripts/migration.test.mjs માં ખાલી ડેટાબેઝ, આવૃત્તિ 22, ફાઇલ ઉપનામ અને ફોલ્ડર પ્રતિબંધ પાસ. આ વખતે વૈકલ્પિક આવૃત્તિ 20ની નકલ ચલાવી નથી. |
| 3c35654 | scripts/browser.test.mjs માં Edge, HEIC અને PNG, લીલો પડદો દૂર કરવો, પૂર્વવત્ કરવું, ફરી દૂર કરવું, અપલોડ પછી બહાર પારદર્શક અને અંદર લીલો ભાગ જળવાયો. એક પિક્સેલની પટ્ટી જળવાઈ. ચાર રંગના નમૂનાઓમાં મહત્તમ તફાવત એક RGB સ્તર. 96 સ્ક્રીન ચકાસણી અને MP4 પાસ. વાસ્તવિક કૅમેરો વાપર્યો નથી. |
| 5e7889e | નમૂના ફોટાની કસોટી સુધારા પહેલાં નિષ્ફળ થઈ. એક અનિચ્છિત ફોટો મળ્યો. સુધારા પછી બે વાર નમૂના ઉમેરતાં શૂન્ય અનિચ્છિત ફોટા, માલિકના બંને રેકોર્ડ યથાવત્. ભાવની કસોટીમાં 792 ભાવ અને ટકાવારીની જોડીઓ, કર, શિપિંગ અને બૅગની મર્યાદા પાસ. |

4bfdf2f માં ડ્રાફ્ટનું ખાનગી મીડિયા માલિકને મળ્યું અને મુલાકાતીને 404 મળ્યો. બીજા પ્રોડક્ટના ફોટામાં ફેરફાર અને કાઢવાની વિનંતી નકારાઈ. 7d94a3d માં 35 અલગ ફોર્મ માર્ગો સર્વરની ક્રિયાઓ સાથે મેળ ખાતા હતા. બૅગ અને મનપસંદ વસ્તુ માટે ચાર અજાણ્યા માર્ગે 404 મળ્યો અને કુકી બદલાઈ નહીં. માન્ય રીતે વસ્તુ ઉમેરવી અને કાઢવી બંને પાસ.

અંતિમ build, typecheck અને lint પાસ. ચકાસેલી 570 આવશ્યકતાઓમાં દસ્તાવેજો અને કોડ સમીક્ષા પણ છે. આખા પ્રોજેક્ટના અલગ બગ અને માત્ર ઓટોમેટેડ પરીક્ષણથી ચકાસેલા મુદ્દાની ઐતિહાસિક ગણતરી માટે 24.002–24.004 અને 24.007 ખુલ્લા છે.

## 8666e57 પછી

Edgeમાં 41 પ્રોડક્ટ પર નામ 145 ms, SKU 121 ms, ખાલી પરિણામ 134 ms. નામ બદલ્યા પછી લિંક પર જતાં native beforeunload રદ કરી વિગતો ચકાસી. ભાવ બદલીને પાછો મૂક્યો, ચેતવણી હટી અને publish થયું. 96 layout checks ફરી પાસ.

## b4933ec પછી

npm ls અને lockfile સાથે 17 સીધી dependencies મેળ ખાતી મળી. lint, typecheck અને npm test માં જૂની DB અને MP4 સાથે 9/9 પાસ. 10 પાનાંની આંતરિક લિંક અને sitemapના બધા URL સ્થાનિક ટેસ્ટ પર 200. ખોટા checkout mode પર 403 અને સ્ટોક તથા ઓર્ડરમાં ફેરફાર શૂન્ય. અજાણી અથવા ખાલી DBથી બૅકઅપ નિષ્ફળ થયો અને જૂની કૉપીઓ જળવાઈ. schema 20 ની manual backup પછી મૂળ અને કૉપી બંને 20 જ રહ્યાં. બંને scheduled test restoresમાં અપલોડ કરેલા ફોટા અને thumbnailની બધી બાઇટ સરખી હતી. વાસ્તવિક DB ફક્ત વાંચીને 40 નમૂના, 0 ઓર્ડર, 40 public ફોટા ગણ્યા. backup-efa2f8e-1797061994894/public સાથે તમામ ફોટા સરખા મળ્યા.

## 12 ડિસેમ્બર 2026 · હાલની નોંધ

Lint, typecheck, build અને 7/7 મુખ્ય ટેસ્ટ પાસ. scripts/browser.test.mjs માં Edge પર 12 × 8 = 96 layout checks, HEIC, JPEG, MP4, offline retry અને privacy POST પાસ. Lighthouse સ્થાનિક હોમપેજ પર hero સુધારા પછી 93/100/100/66 મળ્યા. સ્થાનિક noindex ચાલુ છે. VARSHA_V20_SNAPSHOT ને data/backup-efa2f8e-1797061994894/snapshot.sqlite પર સેટ કરીને node --test scripts/migration.test.mjs ચલાવ્યું. 2/2 પાસ. આ variable વગર ફક્ત ખાલી DB ટેસ્ટ થાય છે. node scripts/checklist-audit.mjs માં 701 અનન્ય ID, લખાણ અને ક્રમ બંને જૂની આવૃત્તિ સાથે સરખાં મળ્યાં. આ સ્ક્રિપ્ટ પુરાવાની ગુણવત્તા નક્કી કરતી નથી.

# ચકાસણી

- TypeScript, production build અને બંને HTTP suites પાસ. તેમાં price preview, rate confirmation, historical order prices, TOTP, replay protection, return eligibility, COD refund reference અને duplicate inventory effects આવરી લેવાયા.
- Edge headlessમાં test owner sign-in, HEIC + JPEG, rotate, square crop, connection abort પછી retry, preview, publish અને ત્રણ પેજના આઠ માપે 24 viewport checks પાસ.
- laptop પર LAN storefront અને Admin sign-in ખુલ્યાં. ખોટા originને HTTP 403 અને anonymous photo updateને 401. Physical iPhone/Android હજી ચકાસ્યા નથી.
- SQLite bundleની અલગ copy ખોલી અને migration ચલાવી. source bundle verify, SQLite integrity/foreign-key check તથા 40 products અને 40 photos count પાસ. Restore copyમાંથી verified scheduled snapshot બનાવી.
- npm auditમાં npm registryએ 0 vulnerabilities નોંધાવી. Lighthouse, physical camera, deployed payment flow અને સંપૂર્ણ audit હજી બાકી.

## આ હપ્તાની ચકાસણી

Production build, TypeScript અને બંને HTTP suites પાસ. છેલ્લો ટેસ્ટ રન: 2 suites પાસ, 0 failures. HTTPમાં CSV atomicity અને retry, draft duplication, photo replacement, size અને price filters, supplier/cost confidentiality, valuation, pickup, WhatsApp link અને concurrent last-unit checkout ચકાસ્યાં. Edgeમાં HEIC/JPEG, rotate/crop/retry, receipt printing, recently viewed અને 24 viewport checks પાસ થયા.

ફેરફારો પહેલાંનું snapshot: data/backup-20261210-163748. SQLite integrity, foreign keys, 40 products અને 40 photos અને Git bundle verification પાસ. ભૌતિક iPhone અથવા public checkout ચાલુ કર્યું નથી.

## નવીનતમ ચકાસણી

- TypeScript અને production build પાસ. HTTP suites 2 પાસ, 0 નિષ્ફળ. Native XLSX template, draft import, formula rejection, owner-only downloads, supplier receipt replay, photo sorting/removal, certificate visibility, MP4 range, privacy tickets, COD exchange અને cancellation તપાસ્યાં.
- Edge private IP પર password-only test owner, HEIC/JPEG, MP4 playback, receipt print અને 24 viewport checks પાસ. ભૌતિક iPhone હજી તપાસ્યો નથી.
- PDF receipt અને reportના synthetic fixtures રેન્ડર કર્યા અને Gujarati/English લખાણ તથા amounts ચકાસ્યાં. Noto Sans Gujarati OFL સાથે bundled છે.
- નવા કાર્ય પહેલાં data/backup-20261210-165311માં SQLite, source bundle અને public assetsની નકલ. અલગ restore copy schema 20 સુધી migrate કરી. તેમાં 40 products, 40 photos અને 2FA enabled owners 0 મળ્યા.
- અંતિમ production dependency auditમાં 0 જાણીતી vulnerabilities નોંધાઈ. મૂળ Excel library audit નિષ્ફળ હોવાથી તેને કાઢીને bounded XLSX reader/writer રાખ્યો.

## 2026-12-12 · local evidence index

Baseline d3c818d. npm.cmd run typecheck, npm.cmd run build and npm.cmd test passed with two tests and one workbook module warning. The initial audit read files and indexed source symbols. Per-ID review remains incomplete.

- T = npm.cmd test. Final 4 passed, 0 failed. A = scripts/acceptance.test.mjs (isolated demo vs business, final unit race, rate changes, cart, media, documents, TOTP and access). C = scripts/checkout-mode.test.mjs (temporary SQLite COD, privacy access ticket, replay, return, refund, exchange, cancellation, Excel and metadata). U = scripts/pricing.test.mjs. M = scripts/mock-ledger.test.mjs. No real payment endpoint. The mock is ephemeral and cannot prove provider compatibility.
- npm.cmd run lint (selected ESLint correctness rules), npm.cmd run typecheck and npm.cmd run build passed. The production build was repeated after API changes. The last change added test-only scripts. No module warning on subsequent test runs.
- B = node scripts/browser.test.mjs. Edge loopback, 24 horizontal overflow checks across eight widths, HEIC/JPEG, crop, rotate, retry, preview, publish, history, MP4 playback and printing passed. No physical device or Lighthouse score. Reproduce in PowerShell from the project root with the local fixtures.

~~~powershell
$env:VARSHA_BROWSER='C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe'
$env:VARSHA_PLAYWRIGHT="$PWD\data\browser-tools\node_modules\playwright-core"
$env:VARSHA_HEIC_FIXTURE="$PWD\data\browser-fixture.heic"
$env:VARSHA_MP4_FIXTURE="$PWD\data\video-fixture.mp4"
npm.cmd test
node scripts/browser.test.mjs
~~~

The video log assertion initially failed without an MP4 fixture. It now runs inside the upload scenario. Both the fixture run and ordinary test run passed. C uses a synthetic HTTPS metadata origin with loopback fetches only. SKU, category and movement worksheet checks use a one-unit return. Distinct product names and long date ranges require more cases.

DB = see BACKUP_RESTORE_GUIDE.md. LAN = ipconfig, Get-NetConnectionProfile, netstat -ano, local fetch of /, /admin, /checkout all HTTP 200. Disabled checkout text confirmed. Public Wi-Fi profile prevented LAN verification. Test references are suite indexes, not guaranteed per-assertion traceability.

## 13 December 2026 mobile checks

Edge with JPEG and an isolated SQLite receipt passed 96 page width checks. At 320 and 375 CSS pixels checkReadable verified bounds, internal overflow and centre hit testing for the last stock metric, receipt timestamp and order timestamp. PDF and Receive stock passed Playwright trial taps only. Tapping the order opened its detail page. Physical phone, HEIC and MP4 were outside this run. All eight Node tests, lint and typecheck passed. Only the browser tests changed in this run.

## 13 December 2026 expanded regression run

All nine Node tests passed with the v20 snapshot enabled. Edge passed the HEIC, JPEG and MP4 fixture run, 96 layout cases, dashboard alert checks at stock 0, 1 and 2 with minimum 1, and SKU search through editor navigation at 768, 1366 and 1920 pixels. Gujarati announcement and shortcut bounds and search query round trips passed at 320 and 375 by 480. A reduced viewport does not exercise a real phone keyboard. No production database or public endpoint was used for browser tests.

The saved 12 December Lighthouse homepage result recorded 3.3 s largest contentful paint, 60 ms total blocking time and 53 KiB estimated unused JavaScript. These are prior local measurements.

Run node scripts/checklist-audit.mjs --write after updating checklist rows and totals. Run without --write to check the CSV against the source. Import ID as text to preserve trailing zeros. Suggested priorities flag open pricing, stock, order, payment, delivery, authentication, data, privacy, hosting and sample-data work as High. Background removal is Optional. Other open items are Normal. Monitor denotes a recorded pass. Status fields reflect provisional classifications. Generic actions still require case-level review.

## 13 December 2026 inventory reports

Production build, lint, typecheck, nine Node tests and full Edge suite passed. Three published non-sample rings had stock by size of 0/1/2, 0/0/0 and 1/1/1. With minimum 1 and an inactive 99-unit size, reports showed six units, two low products and one empty product. HTML showed four low and four empty variants. Excel numeric cells and PDF text agreed with product totals and the valuation of INR 1,35,001.62. For PDF text checks set VARSHA_CHECK_PDF=1 with PyMuPDF available to Python. This checks extracted values only.

## Stock and account history · 13 December 2026

Build, lint, typecheck, nine Node tests including v20 restore and full Edge run passed. A verified stock 2 after receipt and damage. B read 51 movements across two pages, detected a missing history, opening 2, one discontinuity and recorded 54 against current 99. B paged through 53 owner events. A and C tested account actions, guest restrictions and receipt links. Fixture databases only.

## Owner guide checks · 13 December 2026

The checklist audit reads the ten files named by 23.001–010, checks paired code fences and tests the fifteen topics in 23.011–025. The product and order guide labels are matched to admin and photo picker source. These checks establish written coverage only. No physical installation or hosted login was performed.

## Open requirement plans

The CSV generator requires a problem and review action for each open ID. Requirements sharing evidence can share an action. Priorities and proposed checks are provisional. Phase 24 records documentation coverage separately from product functionality. Device installation, external service validation and off-host restoration remain open.

## f16688b · 13 December 2026

Production build, lint, typecheck and all nine Node tests passed with the MP4 and schema 20 fixtures. The Edge suite passed 96 layout checks, HEIC and MP4, PDF extraction, search recovery, a simulated 503 followed by a successful privacy request and retry after an isolated order render failure. Two failed setup runs left temporary databases. The test now uses an explicit browser context and closes SQLite in finally. Both abandoned fixtures were cleaned and the complete suite passed.

Running scripts/checkout-mode.test.mjs with VARSHA_BROWSER and VARSHA_PLAYWRIGHT also exercised 320, 375 and 430 pixel layouts. At 320 the browser submitted a fixture pickup and opened confirmation. The stored order had no delivery address, no marketing opt-in and no shipping charge. Stale quote tests left orders and stock unchanged. Actual devices were not used.

Cold decoded resource bytes from Edge Resource Timing on /, /collections and /products/moonstone-ring went from JS 493648, CSS 93428 and fonts 134012 to JS 488158, CSS 12880, fonts 0 and icon sprite 8080. New product editor JS went from 493648 to 496501 with the same CSS and icon changes. These are decoded sizes, not network transfers or speed scores.

## 13 ડિસેમ્બર 2026 · c86321c અને 9fb66d7

3,000 નમૂના પ્રોડક્ટ સાથે એક પાને 100 પરિણામ, CSV અને Excelની ફરી આયાત સામે રક્ષણ, એક પ્રોડક્ટ માટે છ સુધી વિડિયો અને ફોટો મૂળ કદે જોવાની સુવિધા તપાસી. માલિકની સેટિંગ્સ યથાવત્ છે.

- Build, lint, TypeScript અને 13/13 Node ટેસ્ટ પાસ. અલગ ડેટાબેઝમાં schema 20 અને 22થી 23, ખાલી ડેટાબેઝ અને ફરી migration તપાસ્યાં.
- 3,000 ડ્રાફ્ટમાં પહેલા પાનાનું HTML 2,507,460થી 100,853 bytes થયું. છેલ્લા રનમાં પહેલું પાનું 30 ms, છેલ્લું 37 ms અને SKU શોધ 19 ms. આ સ્થાનિક માપ છે.
- Edgeમાં 96 લેઆઉટ, બે વિડિયો અને ફોટો ઝૂમ પાસ. ચાર નમૂના રંગના કેન્દ્ર પર RGB તફાવત 1, 1, 1, 3 હતો. સાચા દાગીનાનો રંગ ચકાસવાનો બાકી છે. 320, 375 અને 430 પર અલગ checkout ટેસ્ટમાં રકમ, સરનામું અને સંમતિ તપાસ્યાં. નમૂના પિકઅપની પુષ્ટિ મળી.

## 2026-12-13 local production build

Build and lint passed. All 15 tests passed with the Edge and media fixture settings above. Edge passed 96 viewport checks, HEIC and JPEG editing, publishing, receipt printing and MP4 playback. Checkout passed at 320, 375 and 430 px with a pickup confirmation at 320. No physical camera was exercised.

The acceptance suite passed again after adding a two-frame WebP rejection case. It also rejected an SVG labelled JPEG and incomplete PNG and WebP files. With 3,000 drafts, 12 simultaneous reads of the first, second and last pages and an exact SKU returned the same product names in the same order as serial reads. Three local batches took 290, 283 and 236 ms. Mixed writes and hosted capacity remain untested.
