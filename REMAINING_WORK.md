# આગળનું કામ · 12 ડિસેમ્બર 2026

1. પહેલાં 02.051, 05.041, 17.014 ફરી તપાસો. scripts/acceptance.test.mjs માં તમામ જાહેર product, preview, search અને receipt responses પર ખરીદી કિંમત, supplier અને rack ગેરહાજર હોવાના assertions ઉમેરો. ખોટી signature, મર્યાદાથી વધારે dimensions અને oversize imageની અલગ કસોટી કરો. scripts/checkout-mode.test.mjs માં accessની જેમ deletion request, duplicate અને owner-only resolution તપાસો. માત્ર અલગ DB વાપરો.
2. MASTER_CHECKLIST.md ના 701 ID જાળવો. વર્તમાન phase-level referencesને ચોક્કસ file, function, test assertion, gap અને corrective actionથી બદલો. પહેલાની ગણતરી અંતિમ નથી. 00 થી 25 દરેક જૂથની provisional સ્થિતિ પુનઃતપાસો. acceptance coverage વિના verified ગણશો નહીં.
3. 14.021 માટે IST midnight refund, બે SKUનું સમાન નામ, exchange અને partial cancellation સાથે net sales, Excel movement totals અને PDF સરખાવો. પછી 02.045 bulk edits, 15.011 બાકી account actions, 07.010 damaged stock, 20.011 completeness અને 13.012–014 structured data. ખર્ચ અપૂરતો હોય તો નફો ન બતાવવો.
4. બાકી checklist પર સતત કામ કરવું. Lighthouse, accessibility, off-host restore, scheduler, security review અને production configuration બાકી છે. Mock ledger માત્ર test છે. અધિકૃત merchant sandboxની API અને credentials વગર provider integration verified ગણશો નહીં.
5. ફોન અને PWA માટે વિશ્વસનીય private Wi-Fi અને HTTPS. 22.004,007,008,010,011,013 નવી ચકાસણી સુધી ખુલ્લા છે. 2FA, checkout અને payments બંધ રાખવા. જાહેર deployment માટે માલિકની મંજૂરી જરૂરી છે.

પાછલી નોંધો d3c818d માં છે. નવા કોડનો આધાર a278879 છે.
