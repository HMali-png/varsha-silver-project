# મુખ્ય ચેકલિસ્ટ

25 ફેઝનો હપ્તાવાર સારાંશ. દરેક requirementની ચકાસણી બાકી હોય ત્યાં આખા ફેઝને પૂર્ણ ગણ્યો નથી.

| ફેઝ | સુવિધા | પ્રાથમિકતા | હાલની સ્થિતિ | અમલ | ટેસ્ટ | બાકી |
|---|---|---|---|---|---|---|
| 0 | ઑડિટ | Critical | Git ઇતિહાસ ગેરહાજર | snapshot અને baseline | integrity, FK, SHA-256 | પૂર્ણ workflow અને visual audit |
| 1 | ગ્રાહક સાઇટ | Medium | સર્ચ, કેટેગરી, કાર્ટ, વિશલિસ્ટ ઉપલબ્ધ | મૂળ સુવિધાઓ જાળવી | HTTP regression | ગુજરાતી, ભલામણો અને ખાસ સંગ્રહો |
| 2 | કેટલોગ | High | મૂળ પ્રોડક્ટ ફોર્મ ઉપલબ્ધ | Save & Add Next | API પાસ | SKU, purity, certificates, weights, bulk/Excel અને supplier |
| 3 | ચાંદીનો દર | High | ફિક્સ ભાવ હાજર | બાકી | બાકી | ફિક્સ/ચાંદીનો ભાવ, making charges, ભાવ ઇતિહાસ અને rate preview પાસ. વધુ વિવિધ દર, display અને tax policy બાકી. |
| 4 | મોબાઇલ Admin | Critical | responsive આધાર હાજર | ટચ બટનો અને ફોટો ફોર્મ | HTML | viewport અને phone tests, draft recovery |
| 5 | કેમેરા | Critical | એક ફોટાની મર્યાદા હતી | કેમેરા, gallery batch, preview, duplicate check, WebP | API અને HTML | Edgeમાં HEIC/JPEG, rotate, crop, retry, preview અને publish પાસ. ભૌતિક કેમેરા, વિડિયો અને વધુ image workflows બાકી. |
| 6 | PWA | High | manifest ગેરહાજર | manifest, icons અને shortcuts | build | HTTPS install અને network indicator |
| 7 | ઇન્વેન્ટરી | High | atomic checkout, variants | demo માટે અલગ database | HTTP | સ્ટોક ફેરફાર history, minimum level અને transaction-based movement. Stock audit અને supplier workflows બાકી. |
| 8 | ઓર્ડર | High | COD અને tracking હાજર | હાલનું જાળવ્યું | HTTP | COD line returns/refund recording HTTP ટેસ્ટ પાસ. Exchange અને partial cancellationsનો સંપૂર્ણ E2E બાકી. |
| 9 | પેમેન્ટ | High | માત્ર COD | હાલનું જાળવ્યું | COD | sandbox adapter અને reconciliation |
| 10 | ડિલિવરી | Medium | PIN અને fixed fee | હાલનું જાળવ્યું | COD PIN | શિપિંગ fee અને PIN ઉપરાંત free shipping threshold અમલ થયો. Pickup અને estimates બાકી. |
| 11 | WhatsApp | High | localhost link જઈ શકતો | HTTPS domain હોય ત્યારે product URL | build | templates અને sharing |
| 12 | CMS | Medium | બેનર અને settings | હાલનું જાળવ્યું | બાકી | mobile banners, coupons અને page sections |
| 13 | SEO | Medium | મૂળ site metadata | હાલનું જાળવ્યું | બાકી | Page metadata, canonical, robots, sitemap અને Product JSON-LD અમલ. બહારની site verification બાકી. |
| 14 | રિપોર્ટ | Medium | દિવસના મર્યાદિત આંકડા | હાલનું જાળવ્યું | બાકી | માલિક માટે તારીખ પ્રમાણે orders, cash received, pending COD અને stock report. સંપૂર્ણ profit, costs અને exports બાકી. |
| 15 | સુરક્ષા | Critical | scrypt, Origin checks અને sessions હાજર | decoder format check | HTTP | TOTP, one-use recovery, login history અને idle timeout. Tests pass, RBAC, password recovery અને સંપૂર્ણ CSP બાકી. |
| 16 | ડેટાબેઝ | Critical | WAL snapshot workflow | DB backup અને અલગ demo path | integrity અને FK | SQLite/source bundle અને isolated migrated copy, verified scheduled command. Actual scheduler અને off-host restore બાકી. |
| 17 | પ્રાઇવસી | High | મૂળ policy pages | હાલનું જાળવ્યું | બાકી | માલિક અને લાગુ નિયમોની ચકાસણી |
| 18 | પ્રદર્શન | Medium | responsive CSS અને WebP | હાલનું જાળવ્યું | build | 8 માપ × 3 પેજ Edgeમાં overflow વગર ચાલ્યા. Lighthouse, બાકીના પેજ અને physical device બાકી. |
| 19 | હોસ્ટિંગ | Critical | માત્ર લોકલ | માર્ગદર્શિકા | build | persistent host, HTTPS, monitoring |
| 20 | અસલી પ્રોડક્ટ | High | 40 પ્રોડક્ટ હાજર | ઝડપી ફોટા workflow | API | sample tags, archive અને import |
| 21 | ટેસ્ટ | High | બે HTTP suites | batch, duplicate, camera markup regressions | બંને પાસ | browser અને physical device |
| 22 | ફોન લિંક | Critical | Windows Public profile અને app loopback | IP અને firewall સ્થિતિ શોધી | લૅપટોપ HTTP | Windows Private અને scoped firewall rule. 192.168.29.97:3000 પર laptop verification, QR તૈયાર. iPhone confirmation બાકી. |
| 23 | તાલીમ | Medium | README હાજર | ગુજરાતી માર્ગદર્શિકાઓ | લેખિત સમીક્ષા | screenshots અને બાકી સુવિધાઓ |
| 24 | અહેવાલ | High | હપ્તાની સ્થિતિ નોંધાઈ | પુરાવા નોંધ્યા | આંશિક | બધા requirements માટે verified ગણતરી |

## Requirement-level ચેકલિસ્ટ

મૂળ સૂચનાના બુલેટ, નંબરવાળી સ્વીકાર કસોટીઓ અને અલગ ફરજિયાત વાક્યોને મૂળ ક્રમમાં રાખ્યાં છે. સમાન જરૂરિયાતના અલગ ફેઝમાં ફરી આવેલા ઉલ્લેખો પણ ગણ્યા છે. મૂળ સૂચનામાં ગદ્યમાં આવેલી વધારાની શરતો હજી પંક્તિ પ્રમાણે સમીક્ષવાની છે. નીચેની ગણતરી આ સૂચકાંક માટે છે.

**701 નોંધાયેલી પંક્તિઓ. 128 ચકાસાયેલ (18.26%). 10 આંશિક. 15 અમલ થયેલી અને ચકાસણી બાકી. 6 બાહ્ય અવરોધ. 542 અમલ અથવા સ્વીકાર પુરાવો સ્થાપિત નથી.**

### મૂળ ફેઝ 0

| ID | મૂળ આવશ્યકતા | સ્થિતિ | પુરાવો અથવા આગળની ચકાસણી |
|---|---|---|---|
| 00.001 | Read README.md, work.md and all project documentation. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 00.002 | Inspect the complete source code. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 00.003 | Inspect the database schema and migrations. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 00.004 | Inspect frontend, backend, APIs and admin panel. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 00.005 | Inspect dependencies and configuration. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 00.006 | Inspect all customer and admin workflows. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 00.007 | Identify broken features. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 00.008 | Identify incomplete functionality. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 00.009 | Identify UI/UX problems. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 00.010 | Identify mobile responsiveness issues. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 00.011 | Identify performance issues. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 00.012 | Identify database integrity issues. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 00.013 | Identify security vulnerabilities. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 00.014 | Identify incorrect calculations. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 00.015 | Identify broken links. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 00.016 | Identify duplicate or unnecessary code. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 00.017 | Identify missing validation. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 00.018 | Identify production deployment problems. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 00.019 | Check existing sample products, orders and images. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 00.020 | Feature name | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 00.021 | Current status | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 00.022 | Existing problems | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 00.023 | Required improvements | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 00.024 | Priority | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 00.025 | Implementation status | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 00.026 | Testing status | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 00.027 | Remaining work | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 00.028 | Create a verified database and image backup before changes. | ચકાસાયેલ | HTTP / Windows / Git / snapshot |
| 00.029 | Create a Git checkpoint. | ચકાસાયેલ | HTTP / Windows / Git / snapshot |
| 00.030 | Do not delete existing working features or business data. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 00.031 | Do not stop after generating the audit report. Continue implementing the fixes phase by phase. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |

### મૂળ ફેઝ 1

| ID | મૂળ આવશ્યકતા | સ્થિતિ | પુરાવો અથવા આગળની ચકાસણી |
|---|---|---|---|
| 01.001 | Maintain a premium, elegant, international jewellery brand appearance. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 01.002 | Clean and luxurious design. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 01.003 | Premium typography. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 01.004 | Elegant colours. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 01.005 | Professional spacing. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 01.006 | High-quality product presentation. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 01.007 | No unnecessary animations. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 01.008 | No excessive visual clutter. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 01.009 | Consistent branding. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 01.010 | Excellent mobile experience. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 01.011 | Homepage | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 01.012 | Header | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 01.013 | Navigation menu | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 01.014 | Mobile bottom navigation | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 01.015 | Footer | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 01.016 | Collection pages | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 01.017 | Category pages | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 01.018 | Product listing | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 01.019 | Product details | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 01.020 | Product gallery | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 01.021 | Product zoom | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 01.022 | Search | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 01.023 | Advanced filters | ચકાસાયેલ | HTTP: min/max INR, size and stock filters |
| 01.024 | Sorting | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 01.025 | Wishlist | ચકાસાયેલ | HTTP / Windows / Git / snapshot |
| 01.026 | Shopping bag | ચકાસાયેલ | HTTP / Windows / Git / snapshot |
| 01.027 | Recently viewed products | ચકાસાયેલ | Edge: previous product appears and history can be cleared |
| 01.028 | Related products | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 01.029 | Recommended products | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 01.030 | New arrivals | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 01.031 | Best sellers | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 01.032 | Featured products | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 01.033 | Festival collections | ચકાસાયેલ | HTTP: owner assignment and public festival feed |
| 01.034 | Wedding collections | ચકાસાયેલ | HTTP: owner assignment and public wedding feed |
| 01.035 | Gift collections | ચકાસાયેલ | HTTP: owner assignment and public gift feed |
| 01.036 | Customer support | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 01.037 | FAQ | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 01.038 | About showroom | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 01.039 | Contact page | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 01.040 | Google Maps integration | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 01.041 | Instagram integration | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 01.042 | WhatsApp integration | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 01.043 | Support English and Gujarati where practical, with properly managed translations. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 01.044 | Ensure every button and navigation link works correctly. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 01.045 | Do not copy copyrighted assets from other jewellery websites. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |

### મૂળ ફેઝ 2

| ID | મૂળ આવશ્યકતા | સ્થિતિ | પુરાવો અથવા આગળની ચકાસણી |
|---|---|---|---|
| 02.001 | Implement or improve the complete product management system. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 02.002 | Product name | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 02.003 | Automatic unique SKU | ચકાસાયેલ | HTTP / Windows / Git / snapshot |
| 02.004 | Barcode, if required | ચકાસાયેલ | HTTP: internal barcode saved in owner editor and omitted from storefront |
| 02.005 | Product category | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 02.006 | Subcategory | ચકાસાયેલ | HTTP: owner subcategory renders on published product |
| 02.007 | Collection | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 02.008 | Product description | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 02.009 | Product specifications | ચકાસાયેલ | HTTP: owner-provided product specifications render publicly |
| 02.010 | Silver purity | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 02.011 | Hallmark details, where applicable | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 02.012 | Certificate details | ચકાસાયેલ | HTTP: certificate reference rendered from owner input |
| 02.013 | Certificate image | ચકાસાયેલ | HTTP: certificate image requires owner or explicit sharing on a published product |
| 02.014 | Gross weight | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 02.015 | Net silver weight | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 02.016 | Stone weight, if applicable | ચકાસાયેલ | HTTP: stone weight stored, validated and rendered |
| 02.017 | Size | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 02.018 | Length | ચકાસાયેલ | HTTP: product length renders in millimetres |
| 02.019 | Width | ચકાસાયેલ | HTTP: product width renders in millimetres |
| 02.020 | Design | ચકાસાયેલ | HTTP: owner-provided product design renders |
| 02.021 | Colour | ચકાસાયેલ | HTTP: colour specification and filter verified |
| 02.022 | Finish | ચકાસાયેલ | HTTP: finish specification and filter verified |
| 02.023 | Product variants | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 02.024 | Purchase cost | ચકાસાયેલ | HTTP: private purchase cost and valuation match recorded cost |
| 02.025 | Selling price | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 02.026 | Discount | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 02.027 | Making charges | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 02.028 | Available stock | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 02.029 | Minimum stock level | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 02.030 | Product images | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 02.031 | Product video | ચકાસાયેલ | Edge: valid MP4 uploaded and played from a published product |
| 02.032 | Supplier details | ચકાસાયેલ | HTTP: owner creates supplier and assigns it to a product |
| 02.033 | Rack or storage location | ચકાસાયેલ | HTTP: owner sees storage location, storefront does not expose it |
| 02.034 | Featured product status | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 02.035 | Product publication status | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 02.036 | Create product | ચકાસાયેલ | HTTP / Windows / Git / snapshot |
| 02.037 | Edit product | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 02.038 | Duplicate product | ચકાસાયેલ | HTTP: draft copy has gallery, zero stock and replay-safe creation |
| 02.039 | Preview product | ચકાસાયેલ | HTTP / Windows / Git / snapshot |
| 02.040 | Save draft | ચકાસાયેલ | HTTP / Windows / Git / snapshot |
| 02.041 | Publish product | ચકાસાયેલ | HTTP / Windows / Git / snapshot |
| 02.042 | Unpublish product | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 02.043 | Archive product | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 02.044 | Restore archived product | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 02.045 | Bulk product editing | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 02.046 | Bulk product import | ચકાસાયેલ | HTTP: CSV upload, draft creation, atomic invalid-file rejection and retry |
| 02.047 | Excel export | ચકાસાયેલ | HTTP: owner native XLSX export returns a workbook and anonymous access is rejected |
| 02.048 | Category management | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 02.049 | Variant management | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 02.050 | Product activity history | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 02.051 | Never display confidential purchase cost or profit information on the customer website. | ચકાસાયેલ | HTTP: purchase cost, supplier details and rack omitted on storefront |
| 02.052 | Do not automatically assign purity, hallmark or certification claims without owner-provided information. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |

### મૂળ ફેઝ 3

| ID | મૂળ આવશ્યકતા | સ્થિતિ | પુરાવો અથવા આગળની ચકાસણી |
|---|---|---|---|
| 03.001 | Fixed Price | ચકાસાયેલ | HTTP / Windows / Git / snapshot |
| 03.002 | Silver Rate Based Price | ચકાસાયેલ | HTTP / Windows / Git / snapshot |
| 03.003 | Manual daily silver rate management. | ચકાસાયેલ | HTTP / Windows / Git / snapshot |
| 03.004 | Silver rate per gram. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 03.005 | Configurable purity adjustment. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 03.006 | Product weight-based pricing. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 03.007 | Fixed making charges. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 03.008 | Percentage-based making charges. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 03.009 | Per-gram making charges. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 03.010 | Stone or additional component charges. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 03.011 | Product-specific discounts. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 03.012 | Tax configuration where legally applicable. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 03.013 | Price history. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 03.014 | Silver rate update history. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 03.015 | Automatic recalculation preview. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 03.016 | Owner confirmation before bulk price updates. | ચકાસાયેલ | HTTP / Windows / Git / snapshot |
| 03.017 | Product-specific pricing overrides. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 03.018 | Accurate server-side price calculations. | ચકાસાયેલ | HTTP / Windows / Git / snapshot |
| 03.019 | Appropriate currency rounding using integer paise or precise decimal arithmetic. | ચકાસાયેલ | HTTP / Windows / Git / snapshot |
| 03.020 | Do not assume a particular tax registration status. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 03.021 | Show customers transparent pricing according to owner settings. | ચકાસાયેલ | HTTP: owner-enabled price component breakdown matches selling price |

### મૂળ ફેઝ 4

| ID | મૂળ આવશ્યકતા | સ્થિતિ | પુરાવો અથવા આગળની ચકાસણી |
|---|---|---|---|
| 04.001 | iPhone | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 04.002 | Android | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 04.003 | Tablet | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 04.004 | Laptop | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 04.005 | Desktop | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 04.006 | Mobile-first dashboard. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 04.007 | Large touch-friendly buttons. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 04.008 | Collapsible navigation. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 04.009 | Mobile-friendly product forms. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 04.010 | Fast product search. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 04.011 | Quick product creation. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 04.012 | Quick stock updates. | ચકાસાયેલ | HTTP: quick stock update and stale revision rejection |
| 04.013 | Quick price updates. | ચકાસાયેલ | HTTP: quick fixed-price update with original order price preserved |
| 04.014 | Mobile order management. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 04.015 | Mobile banner management. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 04.016 | Mobile category management. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 04.017 | Mobile reports. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 04.018 | Mobile settings. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 04.019 | Responsive tables. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 04.020 | Clear error messages. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 04.021 | Unsaved changes protection. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 04.022 | Automatic draft saving where appropriate. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 04.023 | Test common mobile screen sizes and ensure there is no unwanted horizontal scrolling. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |

### મૂળ ફેઝ 5

| ID | મૂળ આવશ્યકતા | સ્થિતિ | પુરાવો અથવા આગળની ચકાસણી |
|---|---|---|---|
| 05.001 | Separate Take Photo button. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 05.002 | Separate Choose from Gallery button. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 05.003 | Direct rear-camera capture using mobile-compatible native file input. | અમલ થયો, ચકાસણી બાકી | કોડ અથવા દસ્તાવેજ ઉપલબ્ધ |
| 05.004 | Multiple photographs per product. | ચકાસાયેલ | HTTP / Windows / Git / snapshot |
| 05.005 | Multiple gallery image selection. | ચકાસાયેલ | HTTP / Windows / Git / snapshot |
| 05.006 | Bulk photo upload. | ચકાસાયેલ | HTTP / Windows / Git / snapshot |
| 05.007 | Product video upload. | ચકાસાયેલ | HTTP and Edge: MP4 upload, draft privacy, range and playback |
| 05.008 | Image preview before upload. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 05.009 | Automatic orientation correction. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 05.010 | Photo cropping. | ચકાસાયેલ | Edge અથવા isolated HTTP/DB test |
| 05.011 | Photo rotation. | ચકાસાયેલ | Edge અથવા isolated HTTP/DB test |
| 05.012 | Photo resizing. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 05.013 | Automatic image compression. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 05.014 | JPEG support. | ચકાસાયેલ | HTTP / Windows / Git / snapshot |
| 05.015 | PNG support. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 05.016 | WebP support. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 05.017 | iPhone HEIC/HEIF support with reliable conversion. | ચકાસાયેલ | Edge અથવા isolated HTTP/DB test |
| 05.018 | Automatic optimized thumbnails. | ચકાસાયેલ | HTTP: 480 px WebP generated for new uploads, smaller bytes, same draft protection |
| 05.019 | High-quality zoom images. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 05.020 | Duplicate image detection. | ચકાસાયેલ | HTTP / Windows / Git / snapshot |
| 05.021 | Photo sorting. | ચકાસાયેલ | HTTP: cover remains first and other images follow owner positions |
| 05.022 | Cover photo selection. | ચકાસાયેલ | HTTP / Windows / Git / snapshot |
| 05.023 | Replace existing photo. | ચકાસાયેલ | HTTP: existing gallery bytes replaced with cover, alt and ID preserved |
| 05.024 | Remove individual photo. | ચકાસાયેલ | HTTP: removed image returns 404 |
| 05.025 | Upload progress. | અમલ થયો, ચકાસણી બાકી | કોડ અથવા દસ્તાવેજ ઉપલબ્ધ |
| 05.026 | Upload retry. | ચકાસાયેલ | Edge અથવા isolated HTTP/DB test |
| 05.027 | Protection against accidental duplicate uploads. | ચકાસાયેલ | HTTP / Windows / Git / snapshot |
| 05.028 | Clear upload success and failure messages. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 05.029 | Save unfinished product drafts. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 05.030 | Optional background removal if a reliable implementation is available. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 05.031 | Preserve the original appearance and colour of jewellery. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 05.032 | Add a dedicated Save & Add Next Product button. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 05.033 | Allow quick product creation without repeatedly navigating through multiple pages. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 05.034 | Front photo | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 05.035 | Side photo | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 05.036 | Close-up photo | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 05.037 | Design details | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 05.038 | Hallmark photo | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 05.039 | Wearing photo | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 05.040 | Do not require every type of photograph before saving a draft. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 05.041 | Validate file signatures, file types, dimensions and file sizes on the server. | ચકાસાયેલ | HTTP: invalid signatures, file sizes and malformed form rejected. Sharp limits pixels. |
| 05.042 | Prevent malicious file uploads. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 05.043 | Ensure uploaded photos remain available after server restart, backup restore and production deployment. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 05.044 | Audit existing SQLite image storage and improve it if necessary without losing existing photos. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |

### મૂળ ફેઝ 6

| ID | મૂળ આવશ્યકતા | સ્થિતિ | પુરાવો અથવા આગળની ચકાસણી |
|---|---|---|---|
| 06.001 | Make the Admin Panel installable as a Progressive Web App. | આંશિક | આ ફેઝનો અમુક અમલ અથવા ટેસ્ટ થયો છે |
| 06.002 | Premium app icon. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 06.003 | Application manifest. | ચકાસાયેલ | HTTP / Windows / Git / snapshot |
| 06.004 | Mobile home-screen installation. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 06.005 | Standalone display mode. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 06.006 | Appropriate theme colours. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 06.007 | Admin app shortcuts. | ચકાસાયેલ | HTTP / Windows / Git / snapshot |
| 06.008 | Reliable navigation. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 06.009 | Network status indicator. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 06.010 | Clear connection failure messages. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 06.011 | Support iPhone Safari Add to Home Screen and compatible Android installation. | બાહ્ય અવરોધ | ભૌતિક ઉપકરણ, host અથવા merchant access |
| 06.012 | Do not cache sensitive customer information, private admin data, authentication tokens or confidential API responses in service workers. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 06.013 | Do not claim offline functionality unless properly implemented and tested. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |

### મૂળ ફેઝ 7

| ID | મૂળ આવશ્યકતા | સ્થિતિ | પુરાવો અથવા આગળની ચકાસણી |
|---|---|---|---|
| 07.001 | Product-wise inventory. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 07.002 | Variant-wise inventory. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 07.003 | Size-wise inventory. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 07.004 | Low stock alerts. | અમલ થયો, ચકાસણી બાકી | કોડ અથવા દસ્તાવેજ ઉપલબ્ધ |
| 07.005 | Out-of-stock alerts. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 07.006 | Stock adjustment. | આંશિક | આ ફેઝનો અમુક અમલ અથવા ટેસ્ટ થયો છે |
| 07.007 | Stock movement history. | ચકાસાયેલ | Edge અથવા isolated HTTP/DB test |
| 07.008 | Purchase stock entry. | ચકાસાયેલ | HTTP: one supplier receipt increases stock once on replay |
| 07.009 | Supplier records. | ચકાસાયેલ | HTTP: supplier can be assigned to a purchase and appears in private ledger |
| 07.010 | Damaged stock. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 07.011 | Returned stock. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 07.012 | Reserved stock. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 07.013 | Available stock. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 07.014 | Stock audit. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 07.015 | Stock count. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 07.016 | Inventory valuation. | ચકાસાયેલ | HTTP: known purchase costs generate a verified stock valuation |
| 07.017 | Product storage location. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 07.018 | Automatic SKU generation. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 07.019 | Stock reports. | ચકાસાયેલ | HTTP: owner stock snapshot, purchase totals and XLSX report |
| 07.020 | Prevent negative inventory. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 07.021 | Prevent overselling. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 07.022 | Prevent duplicate stock deductions. | ચકાસાયેલ | HTTP / Windows / Git / snapshot |
| 07.023 | Use atomic database transactions. | ચકાસાયેલ | HTTP / Windows / Git / snapshot |
| 07.024 | Handle simultaneous orders safely. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 07.025 | Release reserved stock when appropriate. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 07.026 | Maintain complete inventory history. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 07.027 | Record reasons for stock adjustments. | ચકાસાયેલ | HTTP: owner reason recorded for stock adjustment |
| 07.028 | Reconcile stock after cancellations, returns and exchanges. | ચકાસાયેલ | Isolated HTTP: atomic same-item exchange, return and partial-to-full cancellation reconciliation |
| 07.029 | Separate demo inventory from real inventory. | ચકાસાયેલ | HTTP / Windows / Git / snapshot |

### મૂળ ફેઝ 8

| ID | મૂળ આવશ્યકતા | સ્થિતિ | પુરાવો અથવા આગળની ચકાસણી |
|---|---|---|---|
| 08.001 | Unique order number. | ચકાસાયેલ | HTTP / Windows / Git / snapshot |
| 08.002 | Order confirmation. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 08.003 | Order status. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 08.004 | Pending orders. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 08.005 | Confirmed orders. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 08.006 | Processing orders. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 08.007 | Packed orders. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 08.008 | Shipped orders. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 08.009 | Delivered orders. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 08.010 | Cancelled orders. | ચકાસાયેલ | Isolated HTTP: full cancellation after partial cancellation returns remaining stock once |
| 08.011 | Returned orders. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 08.012 | Exchange orders. | ચકાસાયેલ | HTTP: same-product exchange shows on the private receipt and stock stays consistent |
| 08.013 | Refund status. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 08.014 | Customer details. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 08.015 | Shipping address. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 08.016 | Billing address. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 08.017 | Courier details. | ચકાસાયેલ | HTTP / Windows / Git / snapshot |
| 08.018 | Tracking number. | ચકાસાયેલ | HTTP / Windows / Git / snapshot |
| 08.019 | Private order tracking link. | ચકાસાયેલ | HTTP / Windows / Git / snapshot |
| 08.020 | Order notes. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 08.021 | Payment status. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 08.022 | Order history. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 08.023 | Invoice or receipt generation. | ચકાસાયેલ | HTTP: private customer receipt and historical prices |
| 08.024 | PDF download. | ચકાસાયેલ | HTTP: private PDF download, 404 for unknown token, visual checks on bilingual fixture |
| 08.025 | Order printing. | ચકાસાયેલ | Edge: print button invokes browser and print layout hides site chrome |
| 08.026 | Implement partial and complete cancellation, return, exchange and refund workflows. | આંશિક | COD adjustments are verified. Provider refunds and reconciliation still require sandbox integration. |
| 08.027 | Prevent duplicate refunds. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 08.028 | Prevent incorrect refund calculations. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 08.029 | Preserve original order details. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 08.030 | Validate return and refund eligibility. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 08.031 | Do not perform real refunds during testing. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |

### મૂળ ફેઝ 9

| ID | મૂળ આવશ્યકતા | સ્થિતિ | પુરાવો અથવા આગળની ચકાસણી |
|---|---|---|---|
| 09.001 | Cash on Delivery. | ચકાસાયેલ | HTTP / Windows / Git / snapshot |
| 09.002 | UPI payments. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 09.003 | UPI QR payments where appropriate. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 09.004 | Card payments through an authorized payment provider. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 09.005 | Online payment gateway integration when credentials are available. | બાહ્ય અવરોધ | ભૌતિક ઉપકરણ, host અથવા merchant access |
| 09.006 | Payment pending. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 09.007 | Payment successful. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 09.008 | Payment failed. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 09.009 | Payment cancelled. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 09.010 | Refund processing. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 09.011 | Payment reconciliation. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 09.012 | Transaction reference. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 09.013 | COD collection records. | ચકાસાયેલ | HTTP / Windows / Git / snapshot |
| 09.014 | Duplicate payment protection. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 09.015 | Verify payments server-side using the payment provider's supported verification mechanism. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 09.016 | Validate payment webhook signatures. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 09.017 | Use idempotency protection. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 09.018 | Never trust a customer-side success message alone. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 09.019 | Never mark an order paid only because a customer uploaded a screenshot. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 09.020 | Never store raw card details, CVV, UPI PIN or confidential payment credentials. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 09.021 | Separate sandbox and live payment modes. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 09.022 | Use environment variables for credentials. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 09.023 | If business payment gateway credentials are unavailable, implement a secure test-mode architecture and clearly report the remaining owner-side requirements. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 09.024 | Do not activate live payments or make real financial transactions without explicit owner approval. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |

### મૂળ ફેઝ 10

| ID | મૂળ આવશ્યકતા | સ્થિતિ | પુરાવો અથવા આગળની ચકાસણી |
|---|---|---|---|
| 10.001 | Delivery PIN code availability. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 10.002 | Configurable shipping charges. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 10.003 | Free shipping threshold. | અમલ થયો, ચકાસણી બાકી | કોડ અથવા દસ્તાવેજ ઉપલબ્ધ |
| 10.004 | COD eligibility by PIN code. | ચકાસાયેલ | HTTP / Windows / Git / snapshot |
| 10.005 | Estimated delivery information. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 10.006 | Courier management. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 10.007 | Tracking number. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 10.008 | Shipping status. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 10.009 | Local delivery option. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 10.010 | Store pickup option. | ચકાસાયેલ | HTTP: optional pickup bypasses shipping PIN, charge and address storage |
| 10.011 | Delivery configuration. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 10.012 | Shipping address validation. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 10.013 | COD settlement tracking. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 10.014 | Provide a clean customer checkout process. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 10.015 | Do not display unverified delivery guarantees. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |

### મૂળ ફેઝ 11

| ID | મૂળ આવશ્યકતા | સ્થિતિ | પુરાવો અથવા આગળની ચકાસણી |
|---|---|---|---|
| 11.001 | Fix all incorrect localhost links in WhatsApp messages. | અમલ થયો, ચકાસણી બાકી | કોડ અથવા દસ્તાવેજ ઉપલબ્ધ |
| 11.002 | Implement proper public website URL configuration using SHOP_ORIGIN or an equivalent validated environment setting. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 11.003 | Product inquiry. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 11.004 | Product sharing. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 11.005 | Customer support. | ચકાસાયેલ | HTTP: showroom contact provides owner-configured WhatsApp support |
| 11.006 | Order confirmation. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 11.007 | Order tracking. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 11.008 | Product availability inquiry. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 11.009 | Custom order inquiry. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 11.010 | Wishlist sharing. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 11.011 | Configurable WhatsApp message templates. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 11.012 | Do not send automated marketing messages without customer consent. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 11.013 | If no public domain is configured, clearly handle unavailable public links instead of sending unusable localhost links. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |

### મૂળ ફેઝ 12

| ID | મૂળ આવશ્યકતા | સ્થિતિ | પુરાવો અથવા આગળની ચકાસણી |
|---|---|---|---|
| 12.001 | Create or improve an owner-controlled CMS. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 12.002 | Homepage banners. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 12.003 | Mobile banners. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 12.004 | Desktop banners. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 12.005 | Featured products. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 12.006 | New arrivals. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 12.007 | Best sellers. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 12.008 | Festival collections. | ચકાસાયેલ | HTTP: owner-controlled festival placement |
| 12.009 | Wedding collections. | ચકાસાયેલ | HTTP: owner-controlled wedding placement |
| 12.010 | Gift collections. | ચકાસાયેલ | HTTP: owner-controlled gifting placement |
| 12.011 | Promotional sections. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 12.012 | Instagram content. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 12.013 | Product video galleries. | આંશિક | A product may display one MP4; multi-video galleries and ordering pending. |
| 12.014 | Announcements. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 12.015 | Collection images. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 12.016 | Website section order. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 12.017 | Contact information. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 12.018 | Showroom timings. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 12.019 | Social media links. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 12.020 | Promotional coupons. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 12.021 | Discount campaigns. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 12.022 | Do not display fake reviews, fake ratings, fake discounts or fake stock urgency. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |

### મૂળ ફેઝ 13

| ID | મૂળ આવશ્યકતા | સ્થિતિ | પુરાવો અથવા આગળની ચકાસણી |
|---|---|---|---|
| 13.001 | Unique page titles. | અમલ થયો, ચકાસણી બાકી | કોડ અથવા દસ્તાવેજ ઉપલબ્ધ |
| 13.002 | Meta descriptions. | અમલ થયો, ચકાસણી બાકી | કોડ અથવા દસ્તાવેજ ઉપલબ્ધ |
| 13.003 | Product metadata. | અમલ થયો, ચકાસણી બાકી | કોડ અથવા દસ્તાવેજ ઉપલબ્ધ |
| 13.004 | Open Graph metadata. | અમલ થયો, ચકાસણી બાકી | કોડ અથવા દસ્તાવેજ ઉપલબ્ધ |
| 13.005 | Social sharing images. | અમલ થયો, ચકાસણી બાકી | કોડ અથવા દસ્તાવેજ ઉપલબ્ધ |
| 13.006 | Canonical URLs. | અમલ થયો, ચકાસણી બાકી | કોડ અથવા દસ્તાવેજ ઉપલબ્ધ |
| 13.007 | SEO-friendly product URLs. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 13.008 | Category URLs. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 13.009 | XML sitemap. | અમલ થયો, ચકાસણી બાકી | કોડ અથવા દસ્તાવેજ ઉપલબ્ધ |
| 13.010 | robots.txt. | ચકાસાયેલ | HTTP / Windows / Git / snapshot |
| 13.011 | Product structured data. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 13.012 | Organization structured data. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 13.013 | Local business structured data. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 13.014 | Breadcrumb structured data. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 13.015 | Image alt text. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 13.016 | Proper heading hierarchy. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 13.017 | Search-friendly content. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 13.018 | Google Search Console readiness. | બાહ્ય અવરોધ | જાહેર host, credentials અથવા વાસ્તવિક ઉપકરણની ચકાસણી બાકી |
| 13.019 | Google Merchant Center readiness where applicable. | બાહ્ય અવરોધ | જાહેર host, credentials અથવા વાસ્તવિક ઉપકરણની ચકાસણી બાકી |
| 13.020 | Prevent admin pages, login pages, private orders and sensitive URLs from being indexed. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 13.021 | Do not include fabricated ratings or unverified certification information in structured data. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 13.022 | Verify SEO output after deployment. | બાહ્ય અવરોધ | ભૌતિક ઉપકરણ, host અથવા merchant access |

### મૂળ ફેઝ 14

| ID | મૂળ આવશ્યકતા | સ્થિતિ | પુરાવો અથવા આગળની ચકાસણી |
|---|---|---|---|
| 14.001 | Today's sales. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 14.002 | Weekly sales. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 14.003 | Monthly sales. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 14.004 | Yearly sales. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 14.005 | Total orders. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 14.006 | Pending orders. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 14.007 | Delivered orders. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 14.008 | Cancelled orders. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 14.009 | Total inventory. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 14.010 | Low stock products. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 14.011 | Out-of-stock products. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 14.012 | Best-selling products. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 14.013 | Category-wise sales. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 14.014 | Payment method report. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 14.015 | COD pending collection. | અમલ થયો, ચકાસણી બાકી | કોડ અથવા દસ્તાવેજ ઉપલબ્ધ |
| 14.016 | Revenue report. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 14.017 | Expense report. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 14.018 | Gross profit report. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 14.019 | Net profit report where complete cost and expense data is available. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 14.020 | Inventory valuation. | ચકાસાયેલ | HTTP: valuation uses recorded purchase cost and available real stock |
| 14.021 | Return and refund report. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 14.022 | Customer purchase history. | આંશિક | આ ફેઝનો અમુક અમલ અથવા ટેસ્ટ થયો છે |
| 14.023 | Product performance. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 14.024 | Date filters. | અમલ થયો, ચકાસણી બાકી | કોડ અથવા દસ્તાવેજ ઉપલબ્ધ |
| 14.025 | Excel exports. | ચકાસાયેલ | HTTP: owner period XLSX report, denied to anonymous requests |
| 14.026 | PDF reports. | ચકાસાયેલ | HTTP plus visual bilingual PDF rendering and restricted download |
| 14.027 | Use Asia/Kolkata timezone. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 14.028 | Use Indian currency formatting. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 14.029 | Verify calculations. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 14.030 | Do not represent incomplete cost data as accurate profit. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 14.031 | Protect confidential reports from unauthorized users. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |

### મૂળ ફેઝ 15

| ID | મૂળ આવશ્યકતા | સ્થિતિ | પુરાવો અથવા આગળની ચકાસણી |
|---|---|---|---|
| 15.001 | Secure owner authentication. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 15.002 | Strong password hashing. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 15.003 | Owner two-factor authentication using TOTP. | ચકાસાયેલ | Edge અથવા isolated HTTP/DB test |
| 15.004 | Secure recovery codes. | ચકાસાયેલ | Edge અથવા isolated HTTP/DB test |
| 15.005 | Password change. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 15.006 | Secure password recovery. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 15.007 | Login rate limiting. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 15.008 | Brute-force protection. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 15.009 | Login history. | ચકાસાયેલ | Edge અથવા isolated HTTP/DB test |
| 15.010 | Failed login history. | ચકાસાયેલ | Edge અથવા isolated HTTP/DB test |
| 15.011 | Admin activity history. | આંશિક | Selected product, inventory and order actions have redacted account history. Full action coverage pending. |
| 15.012 | Automatic session timeout. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 15.013 | Automatic session lock. | અમલ થયો, ચકાસણી બાકી | કોડ અથવા દસ્તાવેજ ઉપલબ્ધ |
| 15.014 | Secure logout. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 15.015 | Session invalidation. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 15.016 | Role-based access control. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 15.017 | Owner-only sensitive settings. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 15.018 | Server-side authorization. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 15.019 | Secure cookies in production. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 15.020 | CSRF protection where applicable. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 15.021 | XSS protection. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 15.022 | SQL injection protection. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 15.023 | Input validation. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 15.024 | Secure file uploads. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 15.025 | Secure HTTP headers. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 15.026 | Content Security Policy. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 15.027 | HTTPS enforcement in production. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 15.028 | Environment variable protection. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 15.029 | Dependency security audit. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 15.030 | Protection against unauthorized API access. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 15.031 | Protection against insecure direct object references. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 15.032 | Protection against unauthorized order tracking access. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 15.033 | Sensitive data redaction from logs. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 15.034 | Secure production error handling. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 15.035 | Never expose passwords, recovery codes, secret keys, database files or private customer information. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 15.036 | Do not disable important security controls merely to make mobile testing work. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 15.037 | Make security changes without locking the legitimate owner out of the system. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |

### મૂળ ફેઝ 16

| ID | મૂળ આવશ્યકતા | સ્થિતિ | પુરાવો અથવા આગળની ચકાસણી |
|---|---|---|---|
| 16.001 | Audit the existing SQLite database. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 16.002 | Database integrity. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 16.003 | Foreign key constraints. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 16.004 | Unique constraints. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 16.005 | Database transactions. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 16.006 | Indexes. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 16.007 | Query performance. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 16.008 | Safe database migrations. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 16.009 | Automatic scheduled backups. | આંશિક | આ ફેઝનો અમુક અમલ અથવા ટેસ્ટ થયો છે |
| 16.010 | Manual backup. | ચકાસાયેલ | HTTP / Windows / Git / snapshot |
| 16.011 | Product image backup. | ચકાસાયેલ | HTTP / Windows / Git / snapshot |
| 16.012 | Backup history. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 16.013 | Backup retention settings. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 16.014 | Backup integrity verification. | ચકાસાયેલ | HTTP / Windows / Git / snapshot |
| 16.015 | Restore testing. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 16.016 | Disaster recovery documentation. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 16.017 | Data export. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 16.018 | Keep demo, testing and production databases separated. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 16.019 | Use consistent backups that account for SQLite WAL mode if enabled. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 16.020 | Never delete or overwrite the live database during tests. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 16.021 | Test restoration using an isolated database. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 16.022 | Evaluate whether SQLite is suitable for expected traffic and deployment architecture. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 16.023 | Keep SQLite if it safely meets requirements. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 16.024 | Do not migrate to PostgreSQL or another database unnecessarily. If migration is genuinely required, prepare a safe migration plan and obtain owner approval before irreversible production migration. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 16.025 | Ensure persistent storage for all product images and business data. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |

### મૂળ ફેઝ 17

| ID | મૂળ આવશ્યકતા | સ્થિતિ | પુરાવો અથવા આગળની ચકાસણી |
|---|---|---|---|
| 17.001 | Implement appropriate privacy and data protection measures. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 17.002 | Privacy Policy. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 17.003 | Terms and Conditions. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 17.004 | Shipping Policy. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 17.005 | Return Policy. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 17.006 | Exchange Policy. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 17.007 | Refund Policy. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 17.008 | Cancellation Policy. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 17.009 | Payment Policy. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 17.010 | Contact information. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 17.011 | Customer consent. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 17.012 | Marketing preferences. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 17.013 | Cookie handling where required. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 17.014 | Customer data access and deletion requests. | ચકાસાયેલ | HTTP: receipt-bound privacy request, replay deduplication and authenticated owner resolution |
| 17.015 | Data retention. | આંશિક | આ ફેઝનો અમુક અમલ અથવા ટેસ્ટ થયો છે |
| 17.016 | Secure customer information storage. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 17.017 | Use applicable Indian requirements and verified current rules where necessary. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 17.018 | Do not invent legal registration details, GST numbers, certification claims or showroom information. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 17.019 | Do not collect unnecessary personal information. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |

### મૂળ ફેઝ 18

| ID | મૂળ આવશ્યકતા | સ્થિતિ | પુરાવો અથવા આગળની ચકાસણી |
|---|---|---|---|
| 18.001 | Responsive layouts. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 18.002 | Optimized images. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 18.003 | Lazy loading. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 18.004 | Efficient image thumbnails. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 18.005 | Efficient database queries. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 18.006 | Reduced unnecessary JavaScript. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 18.007 | Optimized fonts. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 18.008 | Appropriate caching. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 18.009 | Improved loading states. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 18.010 | Error boundaries. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 18.011 | Clear empty states. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 18.012 | Accessibility improvements. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 18.013 | Keyboard navigation. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 18.014 | Proper image sizing. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 18.015 | Mobile-friendly checkout. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 18.016 | Mobile-friendly admin tables and forms. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 18.017 | 320px | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 18.018 | 375px | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 18.019 | 390px | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 18.020 | 430px | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 18.021 | 768px | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 18.022 | 1024px | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 18.023 | 1440px | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 18.024 | 1920px | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 18.025 | Do not claim performance scores unless actually measured. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |

### મૂળ ફેઝ 19

| ID | મૂળ આવશ્યકતા | સ્થિતિ | પુરાવો અથવા આગળની ચકાસણી |
|---|---|---|---|
| 19.001 | Domain configuration. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 19.002 | HTTPS configuration. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 19.003 | Production environment variables. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 19.004 | Persistent SQLite storage. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 19.005 | Persistent photo storage. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 19.006 | Server restart behaviour. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 19.007 | Backup location. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 19.008 | Database migration commands. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 19.009 | Deployment configuration. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 19.010 | Health checks. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 19.011 | Error monitoring. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 19.012 | Production logging. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 19.013 | Custom public URLs. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 19.014 | Admin authentication. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 19.015 | Payment environment configuration. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 19.016 | Demo mode restrictions. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 19.017 | Secure production defaults. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 19.018 | Provide recommended hosting options compatible with the existing architecture. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 19.019 | Do not deploy to a paid service, purchase a domain, expose an insecure admin panel or activate live checkout without owner approval. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 19.020 | Do not configure ephemeral storage for production business data. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |

### મૂળ ફેઝ 20

| ID | મૂળ આવશ્યકતા | સ્થિતિ | પુરાવો અથવા આગળની ચકાસણી |
|---|---|---|---|
| 20.001 | Clearly distinguish sample and real products. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 20.002 | Never mix demo orders with actual business orders. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 20.003 | Allow owner-controlled bulk archiving of sample products. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 20.004 | Preserve existing data until approval. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 20.005 | Do not generate fake product photos for real products. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 20.006 | Do not invent actual product prices, weights, purity or stock. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 20.007 | Allow direct mobile photography. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 20.008 | Allow fast real product entry. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 20.009 | Allow Excel import. | ચકાસાયેલ | HTTP: dedicated workbook template imports one draft per row and rejects formulas |
| 20.010 | Allow bulk photo management. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 20.011 | Provide product completeness indicators. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 20.012 | Do not permanently delete existing sample products without owner approval. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |

### મૂળ ફેઝ 21

| ID | મૂળ આવશ્યકતા | સ્થિતિ | પુરાવો અથવા આગળની ચકાસણી |
|---|---|---|---|
| 21.001 | TypeScript checks. | ચકાસાયેલ | HTTP / Windows / Git / snapshot |
| 21.002 | ESLint. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 21.003 | Unit tests. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 21.004 | Integration tests. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 21.005 | Database tests. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 21.006 | API tests. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 21.007 | Browser tests. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 21.008 | Security tests. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 21.009 | Responsive layout tests. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 21.010 | Production build. | ચકાસાયેલ | HTTP / Windows / Git / snapshot |
| 21.011 | Backup restoration tests. | ચકાસાયેલ | Isolated snapshot migration to v20, SQLite integrity, foreign keys and saved media count |
| 21.012 | Regression tests. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 21.013 | Add missing automated tests for important functionality. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 21.014 | Owner login and 2FA. | ચકાસાયેલ | Edge અથવા isolated HTTP/DB test |
| 21.015 | Mobile admin navigation. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 21.016 | Product creation. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 21.017 | Photo upload. | ચકાસાયેલ | HTTP / Windows / Git / snapshot |
| 21.018 | Multiple photo upload. | ચકાસાયેલ | HTTP / Windows / Git / snapshot |
| 21.019 | Product editing. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 21.020 | Product publishing. | ચકાસાયેલ | HTTP / Windows / Git / snapshot |
| 21.021 | Product price calculation. | ચકાસાયેલ | HTTP / Windows / Git / snapshot |
| 21.022 | Silver rate update. | ચકાસાયેલ | HTTP / Windows / Git / snapshot |
| 21.023 | Inventory updates. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 21.024 | Customer search and filters. | ચકાસાયેલ | HTTP: search combined with size, min/max and stock filters |
| 21.025 | Wishlist. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 21.026 | Shopping cart. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 21.027 | Checkout. | આંશિક | આ ફેઝનો અમુક અમલ અથવા ટેસ્ટ થયો છે |
| 21.028 | COD. | ચકાસાયેલ | HTTP / Windows / Git / snapshot |
| 21.029 | Sandbox online payments. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 21.030 | Order cancellation. | ચકાસાયેલ | HTTP: partial and full cancellation/replay checks on real application routes |
| 21.031 | Returns and exchanges. | ચકાસાયેલ | HTTP: COD return and same-product variant exchange tests with stock accounting |
| 21.032 | Refund calculations. | આંશિક | આ ફેઝનો અમુક અમલ અથવા ટેસ્ટ થયો છે |
| 21.033 | Order tracking. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 21.034 | Invoice generation. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 21.035 | WhatsApp product links. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 21.036 | Reports. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 21.037 | Backup and restore. | ચકાસાયેલ | Source bundle verified and isolated SQLite backup restored and migrated |
| 21.038 | Unauthorized access protection. | ચકાસાયેલ | HTTP / Windows / Git / snapshot |
| 21.039 | Concurrent order stock protection. | ચકાસાયેલ | HTTP: competing buyers, one unit, one accepted order |
| 21.040 | Duplicate payment protection. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 21.041 | Database persistence. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 21.042 | Photo persistence. | ચકાસાયેલ | HTTP / Windows / Git / snapshot |
| 21.043 | Existing feature regression. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 21.044 | Use isolated test data. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 21.045 | Do not claim physical iPhone or Android camera testing unless performed on an actual physical device. | બાહ્ય અવરોધ | જાહેર host, credentials અથવા વાસ્તવિક ઉપકરણની ચકાસણી બાકી |
| 21.046 | Fix failed tests before marking the relevant functionality complete. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |

### મૂળ ફેઝ 22

| ID | મૂળ આવશ્યકતા | સ્થિતિ | પુરાવો અથવા આગળની ચકાસણી |
|---|---|---|---|
| 22.001 | Detect my actual Windows computer's private IPv4 address. | ચકાસાયેલ | HTTP / Windows / Git / snapshot |
| 22.002 | Detect the running application port. | ચકાસાયેલ | HTTP / Windows / Git / snapshot |
| 22.003 | Configure safe local network access. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 22.004 | Ensure the Next.js server listens on the required network interface. | ચકાસાયેલ | HTTP / Windows / Git / snapshot |
| 22.005 | Review Windows Firewall requirements. | ચકાસાયેલ | HTTP / Windows / Git / snapshot |
| 22.006 | Allow only necessary private network access. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 22.007 | Check authentication, trusted origins and session behaviour on the LAN address. | ચકાસાયેલ | Edge અથવા isolated HTTP/DB test |
| 22.008 | Verify Admin Panel responds using the actual LAN address. | ચકાસાયેલ | Edge અથવા isolated HTTP/DB test |
| 22.009 | Ensure photo upload works through the LAN address. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 22.010 | Provide the exact mobile Admin Panel URL. | ચકાસાયેલ | HTTP / Windows / Git / snapshot |
| 22.011 | Provide the exact mobile Customer Website URL. | ચકાસાયેલ | HTTP / Windows / Git / snapshot |
| 22.012 | Provide the laptop Admin Panel URL. | ચકાસાયેલ | HTTP / Windows / Git / snapshot |
| 22.013 | Provide a QR code for opening the mobile Admin Panel if practical. | ચકાસાયેલ | HTTP / Windows / Git / snapshot |
| 22.014 | Provide iPhone Add to Home Screen instructions. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 22.015 | Provide Android installation instructions. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 22.016 | Provide instructions for restarting the server. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 22.017 | Explain that local network access requires the computer and application server to remain running. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 22.018 | If HTTPS is required for advanced browser features, provide an appropriate secure testing approach. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 22.019 | Do not open router ports or expose the development server to the public internet. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 22.020 | If remote access is required, recommend a secure authenticated solution or production deployment and explain the configuration. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 22.021 | Never disable the Windows Firewall or bypass authentication. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 22.022 | Do not provide an example IP address as the actual final URL. Detect the actual address. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |

### મૂળ ફેઝ 23

| ID | મૂળ આવશ્યકતા | સ્થિતિ | પુરાવો અથવા આગળની ચકાસણી |
|---|---|---|---|
| 23.001 | README.md | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 23.002 | work.md | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 23.003 | MASTER_CHECKLIST.md | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 23.004 | SECURITY_REPORT.md | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 23.005 | TEST_REPORT.md | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 23.006 | DEPLOYMENT_GUIDE.md | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 23.007 | MOBILE_ADMIN_GUIDE_GU.md | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 23.008 | PRODUCT_UPLOAD_GUIDE_GU.md | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 23.009 | BACKUP_RESTORE_GUIDE.md | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 23.010 | REMAINING_WORK.md | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 23.011 | How to start the website. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 23.012 | How to open Admin Panel on laptop. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 23.013 | How to open Admin Panel on phone. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 23.014 | How to install the Admin PWA. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 23.015 | How to directly take product photographs. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 23.016 | How to upload multiple photographs. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 23.017 | How to create products. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 23.018 | How to manage prices. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 23.019 | How to update the daily silver rate. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 23.020 | How to update stock. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 23.021 | How to publish products. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 23.022 | How to manage orders. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 23.023 | How to view reports. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 23.024 | How to create backups. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 23.025 | How to securely access the website. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |

### મૂળ ફેઝ 24

| ID | મૂળ આવશ્યકતા | સ્થિતિ | પુરાવો અથવા આગળની ચકાસણી |
|---|---|---|---|
| 24.001 | Total requirements identified. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 24.002 | Total existing issues found. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 24.003 | Total issues fixed. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 24.004 | Total features completed. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 24.005 | Total features partially completed. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 24.006 | Total features remaining. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 24.007 | Total requirements verified by tests. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 24.008 | Completion percentage based on verified requirements. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 24.009 | Tests passed. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 24.010 | Tests failed. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 24.011 | Security improvements. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 24.012 | Performance improvements. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 24.013 | Database improvements. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 24.014 | Mobile improvements. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 24.015 | Backup verification results. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 24.016 | Production readiness status. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 24.017 | Git checkpoint or commit ID. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 24.018 | Actual customer website link. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 24.019 | Actual owner admin link. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 24.020 | Actual mobile admin link. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 24.021 | Actual mobile customer website link. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 24.022 | Remaining owner actions. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 24.023 | Remaining external credentials or services required. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 24.024 | Physical-device testing still required. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 24.025 | Recommended next steps. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 24.026 | Use actual test results and evidence. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 24.027 | Do not invent completion percentages or test results. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |

### મૂળ માસ્ટર નિયમો

| ID | મૂળ આવશ્યકતા | સ્થિતિ | પુરાવો અથવા આગળની ચકાસણી |
|---|---|---|---|
| 25.001 | Do not rebuild the entire website unnecessarily. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 25.002 | Do not remove existing working features. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 25.003 | Do not lose products, images, orders or settings. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 25.004 | Back up important data before migrations. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 25.005 | Implement every applicable requirement phase by phase. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 25.006 | Do not merely describe the work; implement and test it. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 25.007 | Use secure, maintainable and professional code. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 25.008 | Do not introduce unnecessary paid services. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 25.009 | Prefer reliable existing project technologies. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 25.010 | Do not hardcode passwords, API keys or payment secrets. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 25.011 | Do not expose confidential information. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 25.012 | Keep demo and live environments separate. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 25.013 | Do not execute real payments or real refunds during testing. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 25.014 | Do not deploy publicly without owner approval. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 25.015 | Do not delete real or sample business data without approval. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 25.016 | Do not push source code to a remote repository without approval. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 25.017 | Maintain a continuously updated master checklist. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 25.018 | Use safe Git checkpoints after successful phases. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 25.019 | Continue to the next applicable phase after testing the current phase. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 25.020 | Do not repeatedly ask for approval for routine reversible development work. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 25.021 | Pause only when a task requires external credentials, business decisions, payment activation, paid services or irreversible actions. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 25.022 | If a feature cannot be completed, document the exact reason and continue other independent work. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 25.023 | Never mark an untested feature as fully verified. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 25.024 | Do not make false claims about security, performance or production readiness. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 25.025 | Provide progress reports and final documentation in simple Gujarati. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 25.026 | If context or execution limits are reached, save all progress, checklist status and the exact next task so work can resume safely. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
| 25.027 | Prioritize mobile admin and direct camera upload after the initial audit and backup so I can begin entering real products as early as safely possible. | સ્થાપિત નથી | પૂર્ણ અમલ અને પુરાવો સ્થાપિત કરવો |
