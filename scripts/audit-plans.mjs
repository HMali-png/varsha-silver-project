/** Open requirements share a review step when the same evidence can settle them. */
const plans = new Map()
function plan(phase, numbers, gap, action) {
  for(const n of numbers) {
    const id=String(phase).padStart(2,'0')+'.'+String(n).padStart(3,'0')
    if(plans.has(id)) throw Error('Duplicate audit plan '+id)
    plans.set(id,{gap,action})
  }
}
plan(0,[1,2,4,6],'Guide checks and workflow tests cover selected paths only.','Map each tracked file and route to its last review, relevant test and outstanding cases.')
plan(0,[10],'Reduced browser height does not reproduce a phone keyboard.','Check Gujarati search, admin form focus and submit controls with each native keyboard open.')
plan(0,[13],'No independent security review is recorded.','Document scope, findings and fixes from an authorized defensive review.')
plan(0,[14],'Price tests do not cover every business rounding rule.','Compare orders, partial returns, tax and discounts with approved worked examples.')
plan(0,[16],'No full duplicate-code inventory.','Compare repeated form validation and report formatting before consolidating shared logic.')
plan(0,[22,23,27],'Some checklist rows lack case-specific evidence.','Cross-check each open CSV row against its source and expected outcome.')
plan(0,[30],'Existing feature and data preservation checks are not exhaustive.','Compare the pre-change snapshot with an isolated restore and run baseline workflow checks.')
plan(1,[1,2,3,4,5,6,7,8,9],'Layout tests cannot establish brand approval.','Review typography, colour, spacing, motion and product imagery on home, list and detail pages with the owner.')
plan(1,[10,44],'Only sampled links and simulated viewports have been exercised.','Walk every navigation and action state on phone and desktop, including empty and error states.')
plan(1,[45],'Rights history is incomplete for imported assets.','Record source and permission for each asset before publication.')
plan(2,[1],'Individual product cases do not cover the whole lifecycle.','Trace a real draft through photo editing, pricing, preview, publish, inventory change and archive with approval.')
plan(3,[20],'Tax settings need owner confirmation.','Check defaults and all printed fields against approved business details. Leave unknown values unset.')
plan(4,[1,2],'Physical device results are missing.','Use the phone checklist on the specified OS and record model, browser, keyboard and camera outcomes.')
plan(5,[3],'Native camera permission and lens selection remain untested.','Capture on a phone, cancel once, retry, then reopen the saved product.')
plan(5,[19,31],'Decode and zoom tests do not measure colour fidelity or sharpness.','Compare the same approved source and uploaded image at full zoom on a calibrated display.')
plan(5,[30],'Exterior green screen passed a synthetic chart. Reflections on real jewellery remain unverified.','Compare original and preview on approved jewellery images with fine edges. Avoid green reflections.')
plan(5,[42],'Upload validation coverage differs by file type.','Review type, size and decode checks across photo, video, certificate and banner handlers.')
plan(5,[43],'Local restore passed but hosted persistence is untested.','Verify photo identity after an approved release, restart and independent restore.')
plan(6,[1,4,11],'A valid manifest alone cannot prove OS installation.','Install from trusted HTTPS, reopen from home screen and check session expiry and logout.')
plan(6,[2,6],'Installed icon masks and theme colours need visual review.','Review launcher and splash display in both OS themes without exposing private data.')
plan(7,[26],'Legacy records may start after stock was acquired.','Reconcile flagged openings and gaps with physical counts and retained supplier documents.')
plan(9,[2,3,4,5],'Merchant test account and provider approval are missing.','Exercise this method only in an authorized provider sandbox and retain redacted transaction results.')
plan(9,[8,9,10,11,12],'Mock outcomes lack provider settlement evidence.','Compare provider sandbox events, order state, references and ledger totals for this outcome.')
plan(9,[14,15,16,17,18,19],'Local ledger tests cannot prove the provider integration.','Verify signed provider test events, replay handling and one state change per transaction.')
plan(9,[20,21,22,23],'Provider configuration and storage boundaries remain unconfirmed.','Review sandbox-only configuration, credential isolation and redacted records before provider testing.')
plan(10,[5,15],'Dispatch times are unconfirmed.','Obtain approved delivery ranges by service area and review wording through checkout and confirmation.')
plan(10,[14],'Isolated checkout tests do not establish ease of use.','Review form recovery, pickup, totals and confirmation on a phone using test orders.')
plan(11,[6],'Receipt links work locally but confirmation messaging needs review.','Check the owner-approved confirmation text and recipient with a fixture. Do not send messages.')
plan(11,[12],'Consent handling has no end-to-end messaging review.','Review opt-in, withdrawal and suppression across all message entry points without dispatch.')
plan(12,[1,12,17,18,19],'Settings changes require public-page verification with approved business content.','Save fixture values, check affected links and contact blocks, then clear optional values and retest.')
plan(12,[13],'Single MP4 playback does not establish a multi-video gallery.','Define gallery scope and test ordering, removal, fallback and mobile playback.')
plan(12,[22],'Promotional claims lack a complete source review.','Match each displayed discount, review and availability claim to an approved record.')
plan(13,[17,21],'Sample metadata does not cover every published template.','Review visible copy and structured data against approved product facts, omitting unsupported claims.')
plan(13,[18,19,22],'No verified public origin or service validation.','After deployment approval check live canonicals, sitemap and applicable service diagnostics.')
plan(15,[1,2,16],'Owner login tests leave identity policy and role scope open.','Review owner permissions, password storage settings and session lifecycle before considering extra roles.')
plan(15,[21,22,23,24,31],'Selected negative tests leave route coverage incomplete.','Map validation, escaping, parameter binding and resource ownership checks to each input handler.')
plan(15,[27,36],'Local browser checks cannot establish transport protection.','Validate HTTPS-only access and unchanged sign-in controls on the approved network.')
plan(15,[28,33,34,35],'Local log filtering does not cover host and proxy output.','Review deployment configuration, log permissions and generic error responses with synthetic data.')
plan(16,[7,22,23],'Local concurrent reads, writes and backup passed. Hosting load and recovery targets are unknown.','Define peak load and response targets, then measure reads, write contention and backup duration on a separate copy.')
plan(16,[20],'Test isolation needs coverage across every entry point.','Verify temporary paths and unchanged business data using disposable sentinel files.')
plan(16,[25],'Hosted storage and off-machine restore are unverified.','Compare database and photo hashes after restart and independent restore.')
plan(17,[1,11,13,15,16,19],'Owner retention and consent decisions remain outstanding.','Inventory collected fields, cookies, recipients, access and deletion schedules. Confirm purpose and retention with the owner.')
plan(17,[2,3,4,5,6,7,8,9],'Approved wording and effective date are missing.','Obtain reviewed policy text and verify the published link and content before accepting orders.')
plan(17,[10,17,18],'Current business facts and applicable requirements need confirmation.','Validate owner records and have qualified reviewers approve relevant disclosures before release.')
plan(18,[6,7,8,14],'One homepage trace leaves other routes unmeasured.','Compare transferred assets, cache behaviour and layout shifts across mobile product, collection and admin pages.')
plan(18,[9,10,11],'Slow, failed and empty states need broader coverage.','Use delayed and empty fixture responses and verify recovery with entered data preserved.')
plan(18,[12,15],'Keyboard and assistive technology flows need device testing.','Check focus order, readable errors and submission with touch, keyboard and screen reader.')
plan(19,[1,2,3,9,12,14,15,17],'No authorized hosting environment has been validated.','Check this setting on approved staging with checkout disabled and retain redacted evidence.')
plan(19,[4,5,18,20],'Persistent volume and recovery guarantees are unconfirmed.','Compare single-instance hosting with persistent disk and verify media after restart and restore.')
plan(19,[19],'Owner authorization boundaries must remain in force.','Keep services local and obtain explicit approval before any public or paid change.')
plan(20,[4,5,6],'A full owner-approved inventory baseline is missing.','Match real SKU records and photos to source documents before any catalogue change.')
plan(20,[7],'Mobile camera input is simulated only.','Test camera permission, framing, upload and draft reopening on both phones.')
plan(21,[29,40],'The mock ledger is not a provider sandbox.','Record an authorized sandbox payment and duplicate event with one settlement.')
plan(21,[43,46],'Passing current suites cannot exclude all legacy regressions.','Map changed workflows to regression tests and retain a passing rerun for each failure.')
plan(22,[3,4,6,7,8,9,10,11,13,22],'Old LAN check superseded. Wi-Fi profile is public and IP changed. Listener closed.','Restore approved private network and IP. On the approved handset verify the current certificate, sign-in, upload and sign-out before accepting mobile access.')
plan(22,[14,15,16,17,18,19,20,21],'Network guidance needs a current configuration review.','Review the mobile guide against approved access, restart and installation steps. Keep authentication and firewall enabled.')
plan(24,[2,3,4,7],'Verified requirements combine previous work, new features and document checks.','Deduplicate findings by root cause and map changes and passing tests separately to original IDs.')
plan(24,[9,10,11,12,13,14,15,16,17,26,27],'The summary needs reconciliation with current test and Git records.','Cross-check this result against the latest test report, audit output and saved commit.')
plan(24,[18,19,20,21],'Saved links may outlive a server or network change.','Confirm the running endpoint on the intended device before labeling a link active.')
plan(24,[22,23,24,25],'Owner decisions and external dependencies need separate tracking.','List the responsible party, missing input and release check in the Gujarati handoff.')
plan(25,[1,2,3,5,7,8,9,10,11,14,15,16],'A full baseline-to-current change review remains open.','Compare source, dependencies, data preservation and authorization records against the baseline for this constraint.')
plan(25,[17,18,19,20,21,22,23,24,25,26,27],'Process compliance requires evidence across the project history.','Compare dated work notes, test records and local checkpoints with this requirement and document exceptions.')
export function reviewPlan(id) {
  const entry=plans.get(id)
  if(!entry?.gap||!entry.action) throw Error('Missing audit plan '+id)
  return entry
}

// Frozen 573/701 baseline. A closed item retains its original work class.
export const workGroups=[
  [
    "A",
    "00.016",
    "પુનરાવર્તિત કોડ અને માન્યતા તપાસો."
  ],
  [
    "A",
    "15.021 15.023 15.031",
    "ફોર્મ, ડેટા રજૂઆત અને રેકોર્ડની માલિકી તપાસો."
  ],
  [
    "A",
    "21.043 21.046 25.022",
    "બદલાયેલા માર્ગોની સંપૂર્ણ સ્થાનિક કસોટી કરો અને બાકી કારણો નોંધો."
  ],
  [
    "B",
    "00.010 01.010 01.044 04.001 04.002 05.003 20.007 18.012 25.027",
    "આઇફોન અને એન્ડ્રોઇડ પર ગુજરાતી કીબોર્ડ, મેનૂ, ભૂલ, સ્ક્રીન રીડર, કેમેરા રદ કરીને ફરી ફોટો લેવો અને સાચવેલી વસ્તુ ફરી ખોલવી તપાસો."
  ],
  [
    "B",
    "01.001 01.002 01.003 01.004 01.005 01.006 01.008 01.009 06.002 06.006",
    "મુખ્ય પાનું, યાદી, વિગત, રંગ, અક્ષર, અંતર, બ્રાન્ડ અને ઍપ ચિહ્ન મંજૂર કરો."
  ],
  [
    "B",
    "02.001 05.030 05.031 13.017",
    "અધિકૃત ફોટા, વજન, શુદ્ધતા, ભાવ અને જથ્થા સાથે ડ્રાફ્ટથી આર્કાઇવ સુધી ચકાસો. રંગ, બારીક કડીઓ અને પ્રતિબિંબ મૂળ સાથે સરખાવો."
  ],
  [
    "B",
    "06.001 06.004 06.011",
    "વિશ્વસનીય HTTPS પર Safari અને Androidમાં હોમ સ્ક્રીનથી સ્થાપન, ચિહ્ન અને પુનઃપ્રવેશ તપાસો."
  ],
  [
    "B",
    "00.013 05.042 25.007",
    "સ્વતંત્ર સુરક્ષા સમીક્ષક પાસે ફાઇલ, સત્ર, ઇનપુટ અને પરવાનગીની તપાસ કરાવો."
  ],
  [
    "B",
    "05.043 16.025 19.020",
    "કાયમી ડિસ્ક, સ્વતંત્ર સુરક્ષિત બૅકઅપ, જાળવણી સમય અને પુનઃસ્થાપન નક્કી કરો. પુનઃપ્રારંભ અને અલગ નકલમાં ફોટા તથા ઓર્ડર સરખાવો."
  ],
  [
    "B",
    "15.028 15.033 15.034 15.035 17.016 19.009 19.012 19.014 19.017 25.011",
    "ખાનગી પરીક્ષણ હોસ્ટ પર પ્રવેશ, ગુપ્ત મૂલ્યો, પ્રોક્સી અને સર્વર લૉગ, ભૂલ સંદેશા, ફાઇલ પરવાનગી અને સુરક્ષિત ડિફૉલ્ટ ચકાસો."
  ],
  [
    "B",
    "15.036 15.027",
    "વિશ્વસનીય પ્રમાણપત્ર, HTTPS ફરજિયાત હોવું, કૂકી અને સત્રના નિયંત્રણો ફોન તથા હોસ્ટ પર ચકાસો."
  ],
  [
    "B",
    "16.007 16.022",
    "અપેક્ષિત મુલાકાતો, એકસાથે લખાણ અને પ્રતિસાદ મર્યાદા આપો. હોસ્ટની નકલ પર SQLite અને બૅકઅપ માપો."
  ],
  [
    "B",
    "17.001 17.011 17.013 17.015 17.019",
    "કઈ માહિતી શા માટે લેવાય, સંમતિ, કૂકી, ઍક્સેસ, જાળવણીની મુદત અને કાઢવાની પ્રક્રિયા મંજૂર કરો."
  ],
  [
    "C",
    "00.014 07.026",
    "કર, છૂટ, પરત અને રાઉન્ડિંગનાં માન્ય ઉદાહરણો, ભૌતિક ગણતરી, શરૂઆતનો જથ્થો તથા ખરીદીની રસીદો આપો."
  ],
  [
    "C",
    "01.045",
    "દરેક જૂના ફોટા અને બ્રાન્ડ સામગ્રીના ઉપયોગના હકનો પુરાવો આપો."
  ],
  [
    "C",
    "09.002 09.003 09.004 09.005 09.008 09.009 09.010 09.011 09.012 09.014 09.015 09.016 09.017 09.021 09.022 19.015 21.029 21.040",
    "અધિકૃત ચુકવણી પ્રદાતા, વેપારી પરીક્ષણ ખાતું અને તેની રીત નક્કી કરો. ગુપ્ત કી ચેટમાં મોકલશો નહીં. અલગ sandboxમાં UPI, QR, કાર્ડ, સહી, નકલ, નિષ્ફળતા, રદ, રિફંડ અને હિસાબ મેળવો. લાઇવ બંધ રાખો."
  ],
  [
    "C",
    "11.006 17.010 17.018",
    "માન્ય સંપર્ક, સરનામું, સમય, નોંધણીના પુરાવા અને ઓર્ડર પુષ્ટિનો સંદેશ તથા મેળવનાર મંજૂર કરો."
  ],
  [
    "C",
    "17.002 17.003 17.004 17.005 17.006 17.007 17.008 17.009 17.017",
    "યોગ્ય સમીક્ષક પાસેથી ગોપનીયતા, શરતો, ડિલિવરી, પરત, બદલાવ, રિફંડ, રદ અને ચુકવણીની વર્તમાન લાગુ નીતિઓ મંજૂર કરાવો."
  ],
  [
    "C",
    "13.018 13.019 13.022 19.001 19.002 19.003 19.004 19.005",
    "ડોમેન, DNS, HTTPS, ખાનગી હોસ્ટિંગ, પર્યાવરણ અને કાયમી સંગ્રહ નક્કી કરો. પ્રકાશનની અલગ મંજૂરી પછી જ શોધ અને વેપારી ખાતામાં URL ચકાસો."
  ],
  [
    "C",
    "22.003 22.004 22.006 22.007 22.008 22.009 22.010 22.011 22.013 22.022 24.020 24.021",
    "Samsungમાં ચકાસેલું CA સ્થાપો. QR, સુરક્ષિત પ્રવેશ, ફોટો, ગ્રાહક પાનું અને બહાર નીકળવું ચકાસો."
  ],
  [
    "D",
    "00.001 00.002 00.006",
    "ફાઇલ અને કાર્યપ્રવાહની જૂની સમીક્ષા અને કસોટીનું જોડાણ તપાસો."
  ],
  [
    "D",
    "00.030 20.004 25.002 25.003 25.015",
    "જૂના સ્નૅપશૉટ, મૂળ ડેટા અને મંજૂરીનો હિસાબ મેળવો."
  ],
  [
    "D",
    "24.002 24.003 24.004 24.007",
    "જૂની ખામી, સુધારો, સુવિધા અને પરીક્ષણને અલગ પુરાવા સાથે ગણો."
  ],
  [
    "D",
    "25.005 25.020 25.021 25.023 25.024",
    "તારીખવાળી નોંધો સામે કામનો ક્રમ, મંજૂરી અને દાવા તપાસો."
  ]
]
const localEvidence={
  "00.010": "મોબાઇલ કદે મેનૂ, કીબોર્ડ ફોકસ, ફાઇલ પસંદગી રદ કરવી, ફરી પસંદગી અને ૨૬૪ માપની કસોટી પાસ. હાર્ડવેર લેન્સ અને વાસ્તવિક સ્ક્રીન રીડર બાકી.",
  "01.001": "સ્થાનિક લેઆઉટ, દેખાતા ચિહ્નો, ફોટા અને ફોકસ ચકાસ્યા. બ્રાન્ડનો અંતિમ નિર્ણય બાકી.",
  "02.001": "ડ્રાફ્ટ, ફોટો સંપાદન, જથ્થો, પ્રકાશન, આર્કાઇવ અને માળખાગત માહિતી નમૂનાથી ચકાસ્યાં. વાસ્તવિક માલની મંજૂરી બાકી.",
  "06.001": "સ્થાપનનું ઘોષણાપત્ર, ચિહ્ન તથા શૉર્ટકટ ચકાસ્યાં. વાસ્તવિક સ્થાપન બાકી.",
  "00.013": "લંબાઈ, ફાઇલનો પ્રકાર અને માપ, છબી વાંચન, વિડિયો રચના, સત્ર અને ક્વેરી ચકાસ્યાં. દરેક વિડિયો ફ્રેમનું સર્વર પર ડિકોડિંગ કર્યું નથી.",
  "05.043": "જૂના ડેટાબેઝની નકલ અપગ્રેડ કરી. મીડિયા, સમયબદ્ધ બૅકઅપ અને પુનઃસ્થાપન પાસ. હોસ્ટ પર કાયમી સંગ્રહ બાકી.",
  "15.028": "ખાનગી સંગ્રહની મર્યાદા, સામાન્ય ભૂલ અને લૉગ, કૂકી તથા અધિકારની સ્થાનિક ચકાસણી પાસ. હોસ્ટની ગોઠવણી બાકી.",
  "15.036": "ખાનગી HTTPS પર IP SAN, સહી, સત્ર અને સુરક્ષિત કૂકી ચકાસ્યાં. ફોન અને હોસ્ટ બાકી.",
  "16.007": "૩૦૦૦ ડ્રાફ્ટની શોધ, એકસાથે વાંચન, બે સર્વર પરથી લખાણ અને બૅકઅપ ચકાસ્યાં. વ્યવસાયનું અપેક્ષિત ભારણ બાકી.",
  "17.001": "કૂકી સાફ કરવી, અગાઉ જોયેલી વસ્તુઓ બંધ કરવી, સંમતિ, ગુપ્ત રસીદ અને વ્યક્તિગત માહિતીનું નિયંત્રણ ચકાસ્યું. સમયમર્યાદા અંદાજે નક્કી કરી નથી.",
  "00.014": "સ્થાનિક ભાવ ગણતરી અને જથ્થાની રસીદની કસોટી પાસ. વાસ્તવિક હિસાબ બાકી.",
  "01.045": "40 નમૂના ફોટા મૂળ આવૃત્તિ સાથે મળ્યા. માલિકી પુરવાર થતી નથી.",
  "09.002": "સ્થાનિક નમૂનામાં સહી, પુનરાવર્તન અને રિફંડનો હિસાબ તપાસ્યો. પ્રદાતાનું જોડાણ ચકાસ્યું નથી.",
  "11.006": "સ્થાનિક ઓર્ડર અને રસીદના નમૂના તપાસ્યા. વાસ્તવિક ઓળખ તથા સંદેશની મંજૂરી બાકી.",
  "17.002": "અંતિમ નીતિઓની મંજૂરીનો પુરાવો મળ્યો નથી.",
  "13.018": "સ્થાનિક production build અને ખાનગી HTTPS તપાસ્યાં. જાહેર હોસ્ટનો પુરાવો નથી.",
  "22.003": "જૂની ખાનગી કસોટી પછી IP બદલાયું. 16 ડિસેમ્બરે ફોનની કડી બંધ. નવીકરણની અલગ કસોટી પાસ. મૂળ ખાનગી નેટવર્ક અને ફોન પર ફરી તપાસો.",
  "00.001": "49 Git નોંધ અને 28 જૂના ચેકલિસ્ટ તપાસ્યાં. શરૂઆતની સંપૂર્ણ નોંધ નથી.",
  "00.030": "જૂની 10 નકલો અને આજની નકલના 25 કોષ્ટકો તપાસ્યાં. શરૂઆતથી સંપૂર્ણ પુરાવો નથી.",
  "24.002": "જૂના અહેવાલ અને કસોટીના સંદર્ભ તપાસ્યા. સંપૂર્ણ ઐતિહાસિક કુલ મળ્યાં નથી.",
  "25.005": "ઉપલબ્ધ Git ઇતિહાસ સામે નોંધો તપાસી. ગેરહાજર સમયની મંજૂરી અનુમાની નથી."
}
export const workClasses=new Map()
for(const [category,ids,dependency] of workGroups){
  for(const id of ids.split(' ')){
    if(workClasses.has(id)) throw Error('Repeated work ID '+id)
    workClasses.set(id,{category,dependency,proof:localEvidence[ids.split(' ')[0]]})
  }
}
