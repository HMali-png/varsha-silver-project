## 12 ડિસેમ્બર 2026 · હાલની નોંધ

જાહેર deployment હજી મંજૂર નથી. બૅકઅપ લીધા પછી અલગ restore copy માટે SHOP_DB સેટ કરીને npm run db:migrate વાપરો. schema 22 ચકાસો. SHOP_CHECKOUT_MODE=disabled રાખો. laptop પર 127.0.0.1 binding જ છે.

# હોસ્ટિંગ

Node.js 24+ અને persistent writable disk ધરાવતું એક જ લાંબા સમય સુધી ચાલતું instance વાપરો. સામાન્ય VPS અથવા persistent-volume Node service યોગ્ય વિકલ્પ છે. SHOP_DBમાં mounted diskનો absolute path અને SHOP_ORIGINમાં સાચું HTTPS origin આપો. npm run db:migrate, npm run build અને npm start ચલાવો.

HTTPS proxy પર 7 MB request limit રાખો. checkout બંધ રાખીને login, upload, publish, photo persistence અને restore rehearsal ચકાસો. માલિકની મંજૂરી પછી જ જાહેર deployment અને live checkout સક્રિય કરો.
