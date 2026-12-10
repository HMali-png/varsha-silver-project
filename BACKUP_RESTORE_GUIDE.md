# બેકઅપ અને પુનઃસ્થાપન

પહેલાં લીધેલો બેકઅપ data/backup-20261210-155639 માં છે. તેમાં SQLite અને public assets છે. integrity, foreign keys અને 42 public hashes ચકાસ્યાં છે.

npm run db:backup -- path/to/new.sqlite ચલાવો અને નવી ફાઇલનું નામ આપો. બહાર private encrypted copy રાખો. Restore rehearsal માટે backup અલગ directoryમાં નકલ કરો, અલગ SHOP_DB આપો, migrate ચલાવો અને ટેસ્ટ ownerથી products, photos અને orders તપાસો. હાલનો business database યથાવત્ રાખો.
