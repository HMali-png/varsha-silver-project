## f16688b · 13 ડિસેમ્બર 2026

ચેકઆઉટમાં વધારાના પેમેન્ટ ફીલ્ડ સ્વીકારાતા નથી. નવી સાઇટનું ફોર્મ બતાવેલ કિંમત મોકલે છે. સર્વર ફરી ગણતરી કરીને તફાવત હોય તો ઓર્ડર અટકાવે છે. જૂની વિનંતીમાં બંને કિંમતના ફીલ્ડ ન હોય તો સર્વરની ગણતરી વપરાય છે. ખોટો ફાઇલ પ્રકાર હોય ત્યારે પહેલાનો ફોટો અને પ્રમાણપત્ર જળવાયા. આ તપાસ બધા સંભવિત જોખમ આવરી લેતી નથી.

નમૂનાની ચુકવણી પ્રક્રિયામાં કાચો સંદેશ સંગ્રહાતો નથી. રિફંડ, ફરી આવેલી નોંધ અને હિસાબમાં તફાવતની તપાસ અલગ મેમરીમાં થઈ. વાસ્તવિક બેંક કે પેમેન્ટ સેવાને વિનંતી મોકલી નથી.

## 13 ડિસેમ્બર 2026 · ઍક્સેસ તપાસ

લૉગિન વગર 7 એડમિન પાનાં લૉગિન પર મોકલે છે અને 12 એડમિન ક્રિયાઓ 401 આપે છે. HTTPS origin ધરાવતી સ્થાનિક તપાસમાં owner cookie પર Secure, HttpOnly અને SameSite=Lax મળ્યાં. જાહેર HTTPS તપાસ બાકી છે. ઑર્ડર નંબરથી રસીદ મળતી નથી. સંપૂર્ણ ખાનગી લિંક ધરાવનાર વ્યક્તિ રસીદ જોઈ શકે છે. લિંક જાહેર ન કરો.

## બૅકઅપ સુધારો

CLI હવે મૂળ DB ફક્ત વાંચે છે. ખોટો પાથ આપવાથી નવી DB બનાવીને જૂની સારી કૉપીઓ દૂર થવાનું જોખમ સુધાર્યું. public, .next અને .git ને ગંતવ્ય તરીકે અટકાવ્યાં. checkout ટેસ્ટમાં બહારની demo DB વપરાવાનું રોક્યું.

## 12 ડિસેમ્બર 2026 · હાલની નોંધ

લૉગિન વગર reports.xlsx 401. સત્ર રદ થવું અને expiry તપાસ્યાં. ખાનગી રસીદની વિનંતી માટે strict-origin અને પાનાં માટે no-referrer. સ્થાનિક recovery ફક્ત અધિકૃત OS સંચાલક માટે છે. જૂનાં સત્રો રદ થાય છે. 2FA બંધ જ છે. npm audit --omit=dev માં 0 નોંધાયા. સ્વતંત્ર સુરક્ષા સમીક્ષા બાકી છે.

# સુરક્ષા સમીક્ષા

Owner passwords scryptથી hashed છે. Adminમાં same-origin POST તથા session authorization છે. Secure cookies જાહેર HTTPS માટે લાગુ પડે છે. Session 30 મિનિટ નિષ્ક્રિયતા અને આઠ કલાકની અવધિ ધરાવે છે. Login historyમાં સમય અને પરિણામ રહે છે.

વૈકલ્પિક TOTP secret AES-256-GCMથી સુરક્ષિત છે. Authenticator codes ફરી વપરાતા અટકે છે અને recovery codes એકવાર જ માન્ય છે. Isolated HTTP ટેસ્ટમાં password-only login બંધ, TOTP replay નકાર્યું અને recovery replay નકાર્યું. વાસ્તવિક માલિક માટે 2FA સક્રિય કરવા તેમની પુષ્ટિ અને અલગ encryption key જોઈએ.

CSPમાં base, frame, object અને form restrictions છે. સંપૂર્ણ script CSP, RBAC, activity audit, password recovery અને deployed HTTPS ચકાસણી બાકી છે. npm auditમાં production dependencies માટે 0 vulnerabilities નોંધાઈ. ફોટા auth અને format/size/pixel checks હેઠળ છે. Logsમાં request payload મૂકાતો નથી. LAN HTTP ફક્ત મંજૂર ખાનગી subnet પર છે.

## નવીનતમ સુરક્ષા ફેરફાર

ખાનગી Wi-Fi માટે owner 2FA બંધ જ છે. Password-only લૉગિનનો browser test isolated test ownerથી થયો. TOTP અને recovery code functionalityમાં ફેરફાર નથી. Live માલિકનું email, password અને sessions જાળવ્યાં છે.

Upload routes પર owner session અને origin checks ઉપરાંત body limit લાગુ છે. Certificates મૂળભૂત રીતે ખાનગી છે અને owner explicitly share કરે ત્યારે published product પર જ જાહેર થાય છે. Excel import પહેલું worksheet અને છ નિર્ધારિત columns લે છે, XML declarations, formulas અને oversized documents નકારે છે. Reports અને catalogue downloads owner-only છે. Order PDFને private token જોઈએ. Privacy request ticket પોતે customer data કાઢી નાખતું નથી. કેટલાક owner actions રેડેક્ટેડ historyમાં છે. Full audit coverage હજી બાકી છે.

## 2026-12-12

npm.cmd audit --omit=dev --fetch-retries=0 reported 0 known vulnerabilities after registry access was available. No blanket security certification. The restored database had zero owners with TOTP enabled. The mock payment ledger runs only in memory with synthetic keys and is never imported into the shop. The Windows Wi-Fi profile was Public. Only loopback was started. No firewall or router changes. Review remaining authorization, retention, account audit and HTTPS controls before launch.

## 13 ડિસેમ્બર 2026 · અપલોડ તપાસ

ખોટા કૉલમ, ખોટું UTF-8, ખોટા Excel સંદર્ભો, ફરી મોકલેલી બૅચ અને એક જ ફોર્મમાં બદલાયેલી ફાઇલ તપાસ્યાં. MP4માં વિડિયો ટ્રૅક, ફાઇલનું માળખું અને બાઇટ મર્યાદા તપાસ્યાં. ડ્રાફ્ટ વિડિયો જાહેર થતો નથી. દરેક મીડિયા ફાઇલ સંપૂર્ણ ડિકોડ થાય છે તેની ખાતરી અને સ્વતંત્ર સુરક્ષા સમીક્ષા બાકી છે.

## 13 ડિસેમ્બર · સત્ર, સંગ્રહ અને ચુકવણીની સ્થાનિક ચકાસણી

- લૉગિન વખતે નિષ્ફળ પ્રયાસોની ગણતરી હવે ડેટાબેઝમાં એકસાથે થાય છે. બે સ્થાનિક સર્વર પરથી આઠ નિષ્ફળ પ્રયાસો પછી સાચી વિગતો પણ સમયમર્યાદા સુધી સ્વીકારાઈ નહીં. નમૂના સત્ર રદ થયા પછી રાહ જોતી સ્ટોક વિનંતીને 401 મળ્યો.
- વહીવટી ફેરફાર કરતી વખતે SQLiteમાં લખવાની પરવાનગી મળ્યા પછી સત્ર ફરી ચકાસાય છે. ખાનગી પ્રતિભાવ અને રીડાયરેક્ટ પર no-store ચકાસ્યું. અપ્રકાશિત વસ્તુની વિગતો જૂની બૅગમાં દેખાતી નથી.
- ડેટાબેઝ અને બૅકઅપ public, .next અને .gitમાં રાખી શકાતા નથી. આ ફોલ્ડરો સુધી લઈ જતા જંક્શન સાથે પણ કસોટી કરી. વાસ્તવિક ડિસ્કની પરવાનગીઓ, બાહ્ય બૅકઅપ અને પ્રોક્સીના લૉગની સમીક્ષા બાકી છે.
- scripts/mock-ledger.mjs ફક્ત નમૂના પરીક્ષણમાં વપરાય છે. તેની અલગ SQLite ફાઇલમાં મૂળ ચુકવણી સંદેશ કે કી સાચવાતી નથી. નમૂનાની રકમ, ઓર્ડર કે કી બદલાય તો ફરી ખોલવાનું નકારાય છે. એ જ સમયે બે રિફંડ મળતાં કુલ રકમ કરતાં વધુ રિફંડ થતું નથી.
- વાસ્તવિક પ્રદાતાની ચકાસણી માટે માલિકની પસંદગીનો પ્રદાતા, અધિકૃત પરીક્ષણ ખાતું, તેના હસ્તાક્ષર ચકાસવાના નિયમો અને મેળવણી માટે પરીક્ષણ સ્ટેટમેન્ટ જરૂરી છે. ચાવી ચેટ કે Gitમાં આપવી નહીં. કોઈ ચુકવણી સેવા જોડી નથી. વાસ્તવિક લેવડદેવડ થઈ નથી.
