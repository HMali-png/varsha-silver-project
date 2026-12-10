# બેકઅપ અને પુનઃસ્થાપન

data/backup-20261210-161054માં business SQLite snapshot, public assets અને સંપૂર્ણ Git source.bundle છે. restore-test.sqliteમાં snapshotની copy છે. અલગ copy પર migration, integrity અને foreign keys તથા 40 products અને 40 photos ચકાસ્યાં. કોઈ વાસ્તવિક ડેટાબેઝને restore કરીને overwrite કર્યો નથી.

હસ્તચાલિત રીતે npm run db:backup -- path/to/new.sqlite. દિવસ પ્રમાણે verified backup માટે dedicated directory બનાવો અને npm run db:backup:auto -- path/to/backup-directory આપો. SHOP_BACKUP_RETENTIONથી managed snapshot count નક્કી થાય છે. ચકાસણી પાસ થયા પછી જ managed backupsનું retention લાગુ થાય છે. Windows Task Scheduler અથવા server schedulerમાં આ command દૈનિક ચલાવો. scheduler install અને off-machine restore drill બાકી છે.

સંપૂર્ણ restore માટે અલગ host અથવા directoryમાં snapshot copy, SHOP_DB, npm run db:migrate અને products/photos/order checks કરો. SHOP_TOTP_KEY અલગ protected secret storeમાંથી પુનઃસ્થાપિત કરવું. database snapshot અને keyને સાથે ખુલ્લાં ન રાખો.
