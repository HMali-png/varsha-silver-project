# આગળનું કામ · dbf8c3f પછી

1. પ્રથમ 00.005 માટે package.json, lockfile, next.config.mjs અને runtime environment validation સરખાવો. અલગ test DB પર ખોટી configuration માટે startup અને checkout બંધ રહેવાના કેસ ચકાસો. કોઈ secret log ન કરવું. 00.003 migration ટેસ્ટ પૂર્ણ છે.
2. 00.001–00.010 અને આગળના સામાન્ય પુરાવાવાળા મુદ્દા એક પછી એક તપાસવા. જૂની line numbersને test name અને functionથી બદલવી. જૂની સુવિધા અને નવા વિકાસનો અલગ હિસાબ રાખવો. node scripts/checklist-audit.mjs ફરી ચલાવવું.
3. 148 અમલમાં છે પણ પુરાવો બાકી છે, 89 આંશિક છે. ભાષા, મોબાઇલ, રિપોર્ટ અને સુરક્ષાના બાકી કેસ તપાસવા. 05.030 માટે વિશ્વસનીય વૈકલ્પિક background removal મળ્યું નથી. મૂળ ફોટા સાચવવા.
4. 36 બાહ્ય મુદ્દાની અલગ યાદી માટે MASTER_CHECKLIST.md માં Externally blocked શોધવું. ફોન, HTTPS, નીતિ, પેમેન્ટ sandbox અને deployment સંબંધિત પુરાવા મેળવવા. બૅકઅપનું off-host restore બાકી છે.
5. જાહેર deployment, checkout, payments અને 2FA બંધ રાખવા. દરેક ફેરફાર પછી ટેસ્ટ, પુરાવા અને સ્થાનિક Git checkpoint સાચવવા.
