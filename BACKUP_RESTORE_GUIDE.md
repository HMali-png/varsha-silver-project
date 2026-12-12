## 12 ડિસેમ્બર 2026 · હાલની નોંધ

npm run db:backup:watch દર 15 મિનિટે તપાસે છે અને 24 કલાક પછી નવો બૅકઅપ બનાવે છે. મૂળભૂત મર્યાદા 30 છે. SHOP_BACKUP_DIR ખાનગી રાખો. હાલ data/scheduled છે. reboot પછી ફરી શરૂ કરો. એક વાર માટે npm run db:backup:auto -- <existing-private-directory> વાપરો. પ્રથમ scheduled copy ખોલી integrity ok, FK 0 અને 40 ફોટા ચકાસ્યા. અલગ ઉપકરણ પરનું restore બાકી છે.

# બેકઅપ અને પુનઃસ્થાપન

data/backup-20261210-161054માં business SQLite snapshot, public assets અને સંપૂર્ણ Git source.bundle છે. restore-test.sqliteમાં snapshotની copy છે. અલગ copy પર migration, integrity અને foreign keys તથા 40 products અને 40 photos ચકાસ્યાં. કોઈ વાસ્તવિક ડેટાબેઝને restore કરીને overwrite કર્યો નથી.

હસ્તચાલિત રીતે npm run db:backup -- path/to/new.sqlite. દિવસ પ્રમાણે verified backup માટે dedicated directory બનાવો અને npm run db:backup:auto -- path/to/backup-directory આપો. SHOP_BACKUP_RETENTIONથી managed snapshot count નક્કી થાય છે. ચકાસણી પાસ થયા પછી જ managed backupsનું retention લાગુ થાય છે. Windows Task Scheduler અથવા server schedulerમાં આ command દૈનિક ચલાવો. scheduler install અને off-machine restore drill બાકી છે.

સંપૂર્ણ restore માટે અલગ host અથવા directoryમાં snapshot copy, SHOP_DB, npm run db:migrate અને products/photos/order checks કરો. SHOP_TOTP_KEY અલગ protected secret storeમાંથી પુનઃસ્થાપિત કરવું. database snapshot અને keyને સાથે ખુલ્લાં ન રાખો.

## 12 ડિસેમ્બર 2026

data/backup-20261212-audit માં SQLite online backup snapshot.sqlite, અલગ restore.sqlite, public અને source.bundle છે. Git આધાર d3c818d. મૂળ DB read-only ખોલ્યો. PRAGMA integrity_check ok અને foreign_key_check 0. 40 products, 40 photos, 0 enabled TOTP owners. પુનઃસ્થાપિત નકલની બધી tables અને મૂળ DB બે દિશામાં EXCEPTથી સરખાવ્યાં. કોઈ ફરક મળ્યો નથી. Public ફાઇલો SHA-256થી સરખી મળી. આ સ્થાનિક ચકાસણી છે. બીજી મશીનની ચકાસણી બાકી છે. આ ફોલ્ડર ખાનગી રાખવો.
