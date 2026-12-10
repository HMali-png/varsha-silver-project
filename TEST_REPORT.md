# ટેસ્ટ અહેવાલ

- TypeScript અને production build પાસ.
- બંને HTTP suites પાસ. તેમાં ખોટો Origin, anonymous draft-photo access, અમાન્ય image, batch, duplicate upload, Save & Add Next, ફોટાની restart પછી ઉપલબ્ધતા, ઓર્ડર, સ્ટોક અને COD PIN ચકાસણી છે.
- અલગ SQLite snapshotમાં integrity અને foreign keys પાસ. 40 products, 40 photos, 0 orders અને 13 settings. 42 જાહેર filesના SHA-256 હૅશ સરખા.
- સંપૂર્ણ restore drill, browser viewports, Lighthouse, actual iPhone/Android અને live production બાકી. npm audit registry ઉપલબ્ધ થઈ નહીં. ESLint script ગેરહાજર છે.
