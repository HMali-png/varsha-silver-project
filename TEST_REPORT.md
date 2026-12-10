# ચકાસણી

- TypeScript, production build અને બંને HTTP suites પાસ. તેમાં price preview, rate confirmation, historical order prices, TOTP, replay protection, return eligibility, COD refund reference અને duplicate inventory effects આવરી લેવાયા.
- Edge headlessમાં test owner sign-in, HEIC + JPEG, rotate, square crop, connection abort પછી retry, preview, publish અને ત્રણ પેજના આઠ માપે 24 viewport checks પાસ.
- laptop પર LAN storefront અને Admin sign-in ખુલ્યાં. ખોટા originને HTTP 403 અને anonymous photo updateને 401. Physical iPhone/Android હજી ચકાસ્યા નથી.
- SQLite bundleની અલગ copy ખોલી અને migration ચલાવી. source bundle verify, SQLite integrity/foreign-key check તથા 40 products અને 40 photos count પાસ. Restore copyમાંથી verified scheduled snapshot બનાવી.
- npm auditમાં npm registryએ 0 vulnerabilities નોંધાવી. Lighthouse, physical camera, deployed payment flow અને સંપૂર્ણ audit હજી બાકી.

## આ હપ્તાની ચકાસણી

Production build, TypeScript અને બંને HTTP suites પાસ. છેલ્લો ટેસ્ટ રન: 2 suites પાસ, 0 failures. HTTPમાં CSV atomicity અને retry, draft duplication, photo replacement, size અને price filters, supplier/cost confidentiality, valuation, pickup, WhatsApp link અને concurrent last-unit checkout ચકાસ્યાં. Edgeમાં HEIC/JPEG, rotate/crop/retry, receipt printing, recently viewed અને 24 viewport checks પાસ થયા.

ફેરફારો પહેલાંનું snapshot: data/backup-20261210-163748. SQLite integrity, foreign keys, 40 products અને 40 photos અને Git bundle verification પાસ. ભૌતિક iPhone અથવા public checkout ચાલુ કર્યું નથી.
