# મુખ્ય ચેકલિસ્ટ

25 ફેઝનો હપ્તાવાર સારાંશ. દરેક requirementની ચકાસણી બાકી હોય ત્યાં આખા ફેઝને પૂર્ણ ગણ્યો નથી.

| ફેઝ | સુવિધા | પ્રાથમિકતા | હાલની સ્થિતિ | અમલ | ટેસ્ટ | બાકી |
|---|---|---|---|---|---|---|
| 0 | ઑડિટ | Critical | Git ઇતિહાસ ગેરહાજર | snapshot અને baseline | integrity, FK, SHA-256 | પૂર્ણ workflow અને visual audit |
| 1 | ગ્રાહક સાઇટ | Medium | સર્ચ, કેટેગરી, કાર્ટ, વિશલિસ્ટ ઉપલબ્ધ | મૂળ સુવિધાઓ જાળવી | HTTP regression | ગુજરાતી, ભલામણો અને ખાસ સંગ્રહો |
| 2 | કેટલોગ | High | મૂળ પ્રોડક્ટ ફોર્મ ઉપલબ્ધ | Save & Add Next | API પાસ | SKU, purity, certificates, weights, bulk/Excel અને supplier |
| 3 | ચાંદીનો દર | High | ફિક્સ ભાવ હાજર | બાકી | બાકી | દર, making charges, integer paise અને history |
| 4 | મોબાઇલ Admin | Critical | responsive આધાર હાજર | ટચ બટનો અને ફોટો ફોર્મ | HTML | viewport અને phone tests, draft recovery |
| 5 | કેમેરા | Critical | એક ફોટાની મર્યાદા હતી | કેમેરા, gallery batch, preview, duplicate check, WebP | API અને HTML | HEIC, video, crop, progress અને ભૌતિક iPhone |
| 6 | PWA | High | manifest ગેરહાજર | manifest, icons અને shortcuts | build | HTTPS install અને network indicator |
| 7 | ઇન્વેન્ટરી | High | atomic checkout, variants | demo માટે અલગ database | HTTP | stock ledger, adjustments, audit અને concurrency |
| 8 | ઓર્ડર | High | COD અને tracking હાજર | હાલનું જાળવ્યું | HTTP | partial cancellation, returns, refunds અને PDF |
| 9 | પેમેન્ટ | High | માત્ર COD | હાલનું જાળવ્યું | COD | sandbox adapter અને reconciliation |
| 10 | ડિલિવરી | Medium | PIN અને fixed fee | હાલનું જાળવ્યું | COD PIN | pickup, threshold અને delivery estimates |
| 11 | WhatsApp | High | localhost link જઈ શકતો | HTTPS domain હોય ત્યારે product URL | build | templates અને sharing |
| 12 | CMS | Medium | બેનર અને settings | હાલનું જાળવ્યું | બાકી | mobile banners, coupons અને page sections |
| 13 | SEO | Medium | મૂળ site metadata | હાલનું જાળવ્યું | બાકી | canonical, sitemap, robots અને structured data |
| 14 | રિપોર્ટ | Medium | દિવસના મર્યાદિત આંકડા | હાલનું જાળવ્યું | બાકી | date filters, expenses, profit અને export |
| 15 | સુરક્ષા | Critical | scrypt, Origin checks અને sessions હાજર | decoder format check | HTTP | 2FA, CSP, RBAC અને audit logs |
| 16 | ડેટાબેઝ | Critical | WAL snapshot workflow | DB backup અને અલગ demo path | integrity અને FK | scheduled backups અને restore drill |
| 17 | પ્રાઇવસી | High | મૂળ policy pages | હાલનું જાળવ્યું | બાકી | માલિક અને લાગુ નિયમોની ચકાસણી |
| 18 | પ્રદર્શન | Medium | responsive CSS અને WebP | હાલનું જાળવ્યું | build | Lighthouse, keyboard અને widths |
| 19 | હોસ્ટિંગ | Critical | માત્ર લોકલ | માર્ગદર્શિકા | build | persistent host, HTTPS, monitoring |
| 20 | અસલી પ્રોડક્ટ | High | 40 પ્રોડક્ટ હાજર | ઝડપી ફોટા workflow | API | sample tags, archive અને import |
| 21 | ટેસ્ટ | High | બે HTTP suites | batch, duplicate, camera markup regressions | બંને પાસ | browser અને physical device |
| 22 | ફોન લિંક | Critical | Windows Public profile અને app loopback | IP અને firewall સ્થિતિ શોધી | લૅપટોપ HTTP | ખાનગી LAN auth અને upload |
| 23 | તાલીમ | Medium | README હાજર | ગુજરાતી માર્ગદર્શિકાઓ | લેખિત સમીક્ષા | screenshots અને બાકી સુવિધાઓ |
| 24 | અહેવાલ | High | હપ્તાની સ્થિતિ નોંધાઈ | પુરાવા નોંધ્યા | આંશિક | બધા requirements માટે verified ગણતરી |
