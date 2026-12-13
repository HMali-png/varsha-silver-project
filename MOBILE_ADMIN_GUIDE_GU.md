## 13 ડિસેમ્બર 2026 · જોડાણ

એડમિનમાં ફેરફાર સાચવવા સર્વર સાથે જોડાણ જરૂરી છે. ઑફલાઇન સૂચના આવે તો પાનું ખુલ્લું રાખો. જોડાણ પાછું આવે પછી વિગતો તપાસીને સાચવો અને ફરી ખોલીને ખાતરી કરો. ફેરફાર આપમેળે મોકલાતા નથી.

﻿## 12 ડિસેમ્બર 2026 · હાલની નોંધ

હાલ 127.0.0.1 પર જ server ચાલે છે. ફોન અને QR સક્રિય નથી. Edgeના 96 layout checks પાસ થયા. iPhone અને Android પર અલગ પરીક્ષણ જરૂરી છે.

# મોબાઇલ અને લેપટોપ · 12 ડિસેમ્બર 2026

લેપટોપ પર http://127.0.0.1:3000 અને http://127.0.0.1:3000/admin બંને HTTP 200 મળ્યાં. ફરી શરૂ કરવા GOLD માં PowerShell ખોલો. અગાઉનો સર્વર ચાલુ હોય તો બીજી instance શરૂ ન કરો.

~~~powershell
$env:SHOP_ORIGIN='http://127.0.0.1:3000'
$env:SHOP_CHECKOUT_MODE='disabled'
npm.cmd start -- --hostname 127.0.0.1 --port 3000
~~~

Wi-Fi IPv4 192.168.1.3 મળ્યું. Windows profile Public હોવાથી LAN listener ચાલુ નથી. નીચેના URL અને QR અત્યારે ફોનમાં નહીં ખૂલે. જૂના QRનો ઉપયોગ ન કરવો.

- ગ્રાહક http://192.168.1.3:3000/
- Admin http://192.168.1.3:3000/admin
- QR [માત્ર ખાનગી Wi-Fi માટે](data/admin-private-only.png)

પોતાના વિશ્વસનીય ખાનગી Wi-Fi પર PC અને ફોન જોડો. Windows Settings → Network & Internet → Wi-Fi માં સાચું નેટવર્ક જ Private છે તેની ખાતરી કરો. જાહેર Wi-Fiને Private ન બનાવવું. ipconfig માં IP બદલાયું હોય તો કમાન્ડ, URL અને QR સુધારો. જૂનો સર્વર બંધ કર્યા પછી, આ IP એ જ હોય અને Private profile હોય ત્યારે જ ચલાવો.

~~~powershell
if ((Get-NetConnectionProfile -InterfaceAlias 'Wi-Fi').NetworkCategory -ne 'Private') { throw 'Private Wi-Fi required' }
$env:SHOP_ORIGIN='http://192.168.1.3:3000'
$env:SHOP_CHECKOUT_MODE='disabled'
npm.cmd start -- --hostname 192.168.1.3 --port 3000
~~~

Firewall બંધ ન કરવો. LAN access rule અને router isolation ફરી ચકાસવા. ફોનમાં પહેલા login page સુધી તપાસો. HTTP traffic encrypted નથી. નિયમિત લૉગિન અને PWA માટે વિશ્વસનીય HTTPS વાપરો. iPhone Safari → Share → Add to Home Screen. Android Chrome → Menu → Install અથવા Add to Home Screen.

Admin → Products → Add product → Take photo → Use Photo. Galleryમાંથી બીજો ફોટો પસંદ કરો. Rotate, crop, cover અને ક્રમ તપાસો. સાચી વિગતો ભરો. Draft સાચવો. Previewમાં બંને ફોટા જુઓ. ફરી ખોલીને ફોટા યથાવત છે તે તપાસો. ફક્ત મંજૂર વસ્તુ Publish કરો. ગ્રાહક પાને સાચો ભાવ, stock અને ફોટા તપાસો. Save & Add Nextથી નવું ખાલી form ખૂલે તે જુઓ.
