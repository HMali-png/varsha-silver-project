# ફોન પર Varsha Silver Admin

ફોનને PC સાથેના જ વિશ્વસનીય Wi-Fi પર જોડો. Safariમાં http://192.168.29.97:3000/admin ખોલો અથવા data/varsha-admin-wifi-qr.png નો QR સ્કેન કરો. ગ્રાહક સાઇટ http://192.168.29.97:3000 છે. બંને સરનામાં આ PCના હાલના Wi-Fi IP માટે છે. Windows Firewall ચાલુ છે. નિયમ આ Wi-Fi સબનેટ અને પોર્ટ પૂરતો છે.

અહીં સ્થાનિક HTTP છે. જાહેર અથવા શેર કરેલા નેટવર્ક પર માલિકનું લૉગિન ન કરો. નિયમિત ઍક્સેસ માટે trusted HTTPS રાખો. PC ચાલુ અને Wi-Fi સાથે જોડાયેલો હોવો જરૂરી છે. IP બદલાય તો firewall binding, SHOP_ORIGIN અને QR નવા IP સાથે અપડેટ કરવા પડશે.

ચાલુ કરવાનો ક્રમ (PowerShell, GOLD folder):

```powershell
npm run build
$env:SHOP_ORIGIN='http://192.168.29.97:3000'
$env:SHOP_CHECKOUT_MODE='disabled'
npm start -- --hostname 192.168.29.97 --port 3000
```

લૅપટોપના development server માટે npm run dev -- --hostname 127.0.0.1 અને http://127.0.0.1:3000/admin.

iPhoneમાં HTTPS Admin ખોલીને Safari → Share → Add to Home Screen પસંદ કરો. Android Chromeમાં menu → Install app અથવા Add to Home screen પસંદ કરો. સ્થાનિક HTTP પર Safari shortcutનો વિકલ્પ દેખાય તો તે જ URL ખોલે છે. HTTPS installation અને actual iPhone camera હજી માલિકે ચકાસવાના છે.

પ્રથમ ટેસ્ટ માટે Admin → Products → Add product ખોલો. Take photo → Use Photo કરો, પછી બીજો ફોટો Galleryમાંથી ઉમેરો. Draft બનાવો, Preview productમાં બંને ફોટા જુઓ, Status Published કરો અને નવી tabમાં storefront પર બતાવે છે તે ચકાસો.
