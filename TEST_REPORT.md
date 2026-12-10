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
