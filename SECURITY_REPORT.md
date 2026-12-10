# સુરક્ષા સમીક્ષા

હાલના એડમિનમાં scrypt, સમયમર્યાદાવાળા hashed sessions, login retry મર્યાદા અને Origin checks છે. HTTPS પર Secure cookies અને ખાનગી પેજ પર no-store/noindex headers છે.

અપલોડ માટે owner session જરૂરી છે. JPEG, PNG અને WebP decoder દ્વારા ચકાસાય છે. બાઇટ અને pixel limits છે. ફોટો WebPમાં ફરી encode થાય છે અને GPS સહિત મૂળ EXIF તેમાં રાખવામાં આવતું નથી.

npm audit registry વિનંતી નિષ્ફળ ગઈ. 2FA, recovery codes, CSP, RBAC, login/activity history અને production HTTPS ચકાસણી બાકી છે.
