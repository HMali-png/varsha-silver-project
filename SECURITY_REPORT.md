# સુરક્ષા સમીક્ષા

Owner passwords scryptથી hashed છે. Adminમાં same-origin POST તથા session authorization છે. Secure cookies જાહેર HTTPS માટે લાગુ પડે છે. Session 30 મિનિટ નિષ્ક્રિયતા અને આઠ કલાકની અવધિ ધરાવે છે. Login historyમાં સમય અને પરિણામ રહે છે.

વૈકલ્પિક TOTP secret AES-256-GCMથી સુરક્ષિત છે. Authenticator codes ફરી વપરાતા અટકે છે અને recovery codes એકવાર જ માન્ય છે. Isolated HTTP ટેસ્ટમાં password-only login બંધ, TOTP replay નકાર્યું અને recovery replay નકાર્યું. વાસ્તવિક માલિક માટે 2FA સક્રિય કરવા તેમની પુષ્ટિ અને અલગ encryption key જોઈએ.

CSPમાં base, frame, object અને form restrictions છે. સંપૂર્ણ script CSP, RBAC, activity audit, password recovery અને deployed HTTPS ચકાસણી બાકી છે. npm auditમાં production dependencies માટે 0 vulnerabilities નોંધાઈ. ફોટા auth અને format/size/pixel checks હેઠળ છે. Logsમાં request payload મૂકાતો નથી. LAN HTTP ફક્ત મંજૂર ખાનગી subnet પર છે.
