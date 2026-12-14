# Namo Budha | Pehle gaon se launch tak

14 December 2026 · Proposed pilot · [Stitch](https://stitch.google.com/projects/15688990334992189301) · [Build contract](build.md) · [Screens](screens.csv) · [Village rules](village.md)

**Pehli release mein chaar kaam poore hone chahiye.** Bina network 3 baar vandana karna, ek chhota lesson samajhna, gaon ki reading circle mein seat lena aur ek local service provider se jawab paana. Nagpur district ke do willing villages compare karo. सोनगाव sirf design fixture hai. Real location, publisher, Marathi reviewers aur provider availability fieldwork se confirm honge.

H01D is the current home proposal. H01, H01B and H01C capture earlier iterations. Keep the four existing bottom tabs. Put urgent schedule corrections above the module shortcuts. The village selector opens VG02, Babasaheb opens B01, the next programme opens E01 or VE02. Guest readers can start even before village selection. On a shared phone, ask before saving private progress. Signing in should resume the intended action after checking permissions.

| Entry | First useful action | Return reason | Existing screen to reuse |
| --- | --- | --- | --- |
| नामजप | Finish a short private practice | Resume an interrupted session | P02 for permission settings |
| शिक्षण | Understand one idea and answer a question | Saved chapter or reading group | B03, B04 for original texts |
| समुदाय | Find a local event and join | Change notice or helpful reply | VG01, VE01–06, VG03 |
| व्यवसाय | Find someone serving this village and ask for an estimate | Provider response or repeat need | VB01–09 for listing and consent |

### 1. Naam Jaap and Buddha Vandana

**Field question** “Aap ghar par kis naam se ye practice karte hain? Aap ek baar ka count kis point par karenge?” Test नामजप, बुद्धवंदना and त्रिशरण with two local facilitators and first-time users. Let the facilitator review text, pronunciation and label per practice. Counts are user preferences. Different traditions may prefer different wording.

- JP01 offers नमो तस्स, त्रिशरण, or silent time. Show source, script, language and offline readiness. A guest can use the supplied text with no account, audio, network or microphone. JP02 lets the person choose count or duration, font size and vibration. Default 3 as an editable example. Proposed bounds are 1–9,999 repetitions or 1–60 minutes.
- JP03 counts one intentional tap per recitation. Long press counts once. Undo never goes below zero. For त्रिशरण label exactly what counts as one round before starting. Reaching the goal pauses with finish or continue. Time mode counts active foreground time. Calls, backgrounding or locking pause practice. Restore as paused after restart. A speaker or switch-control user should hear the count without losing focus.
- JP04 offers resume, save partial or discard. Require confirmation for discard. JP05 distinguishes completed and partial sessions. History opt-in stores up to 30 days locally. Clear history also cancels an optional local reminder if requested. Use generic notification text. Never publish a leaderboard, attendance or inferred practice habits.
- First version ships reviewed text and manual count. Add audio after recording permission, named reciter credit, playback review and download size are available. If audio fails, leave text and counter usable.

**Starter content for review.** Roman Pali “Namo tassa bhagavato arahato sammāsambuddhassa”. Marathi meaning draft “भगवंत, अरहंत, सम्यक संबुद्ध यांना नमस्कार.” A second practice presents the complete three-refuge sequence with line-by-line guidance. Use the source edition to verify repetitions before publication. The app name and the practice title have separate roles. [Amaravati chanting book, PDF p. 57](https://cdn.amaravati.org/wp-content/uploads/2014/09/Amaravati-Chanting-Book.pdf#page=57) · [Khuddakapāṭha 1](https://suttacentral.net/kp1/en/sujato)

### 2. Education for readers, learners and families

ED01 has four entry points. Display the last local lesson when available. Pin reading sources and language labels to the lesson revision. Offer plain text on low bandwidth. A user who switches language keeps their place when the translated block exists.

| Track | First publishable unit after review | Reader action |
| --- | --- | --- |
| धम्म | ED02 introduction with three short lessons on vandana, the three refuges and applying one idea in daily life | ED03 reader → ED04 check → optional JP01 |
| बाबासाहेब | Read the B04 guide on personal worth and birth, with printed page 306 and PDF page 325 | Open original source or discuss in CM02. [Volume 11](https://www.mea.gov.in/Images/CPV/Volume11.pdf#page=325) |
| शालेय अभ्यास | ED05 grade, medium and subject. Example Marathi fractions exercise below | Save the editorial guide. Use official DIKSHA code/QR instructions to locate textbook material. [DIKSHA](https://diksha.gov.in/help/getting-started/explore-diksha/understanding-qr-code.html) |
| शिष्यवृत्ती | ED06 checklist for learners and parents. Check scheme name, current year, eligibility, documents and dates with the responsible department | Open [MahaDBT Find Eligible Schemes](https://mahadbt.maharashtra.gov.in/FindEligibleSchemes/FindEligibleSchemes). Application, sign-in and document handling stay on the official portal |

**Sample ED03 and ED04.** “त्रिशरण म्हणजे बुद्ध, धम्म आणि संघ यांचा आश्रय घेणे.” Ask “त्रिशरणातील तीन घटक कोणते?” Options “बुद्ध, धम्म, संघ”, “दान, शील, ध्यान”, “मैत्री, करुणा, मुदिता”. The first is correct. Explain “इतर पर्यायांतही महत्त्वाच्या संकल्पना आहेत. त्रिशरणात मात्र बुद्ध, धम्म आणि संघ यांचा उल्लेख आहे.” Allow retry, show the original and offer a reading group. This is an editorial exercise. [Primary reference](https://suttacentral.net/kp1/en/sujato)

**Sample ED05.** “एका भाकरीचे चार समान भाग केले. त्यातील दोन भाग खाल्ले. किती भाकरी उरली?” Show four labelled quarters with accessible text. Answer “दोन चतुर्थांश म्हणजे अर्धी भाकरी.” Keep assessment results private. A child can read or practise without creating a public profile. For pilot, require an adult account to post, list or exchange contact details.

**Content desk.** Each item has an editor, Marathi or Hindi reviewer, source, language, edition, last checked date and review due date. One reviewer checks Pali and a second checks student comprehension. Keep translations and summaries labelled. For time-sensitive education links, check weekly and on reported changes. Hide expired claims immediately and leave the official source visible. A saved revoked lesson displays a correction when reconnected. Keep scholarships free of identity, income, caste, banking or document fields.

### 3. Community beyond one event

CM01 opens the selected village, a link to VE04 and a few maintained circles. Start with one reading circle per village, one facilitator and one backup. A second skills circle opens when a local host commits to two dates. Show only aggregate membership and hide small counts in public reporting.

1. CM02 explains who can read, who can contribute, the village, meeting language, house rules and approval time. A member applies once. A facilitator approves, returns or declines. Muting controls notifications, leaving removes membership. Open public events remain independently joinable through VE02. Leaving a circle prompts the user to review upcoming RSVPs.
2. CM03 pins one reviewed reading and one real event. CM04 permits a question or offer. Example “इयत्ता आठवीची मराठी पुस्तके कुठे मिळतील?” Select an audience, preview and accept the rules before posting. Keep free text short. Block phone numbers, payment requests, personal addresses and public student details. Offer the request flow for private coordination.
3. CM05 shows approved replies, source links and a useful-answer action. Author marks the question resolved or reopens it. Contributors can withdraw their own posts. Route flagged or edited posts back to VG03. The original approved version can stay visible during ordinary edit review. Hide exposed personal data immediately. Give reporters a private receipt and appeal route through W05.
4. Joining a group gives no professional contact grant. Block acts in both directions across replies, enquiries and introductions. Check membership on every restricted read, even for old links. Show a generic preview outside the group.

**Moderator rota** Primary checks pending submissions twice daily. Backup takes over missed shifts. Escalate unresolved cases after 24 hours to W05. Suspend posting for an uncovered village. Set a visible support contact and publish the rules before enabling contributions. Check filtering, report, block and response coverage before distribution. [Apple guideline 1.2](https://developer.apple.com/app-store/review/guidelines/#user-generated-content) · [Google Play user-generated content](https://support.google.com/googleplay/android-developer/answer/9876937?hl=en-GB)

### 4. Business from directory to useful introduction

**Seed supply first.** Recruit two willing providers each in tailoring, tutoring, repairs, electrical work and agriculture across the two villages. Include individual workers and shops. A working professional can offer limited mentoring hours. Ask each provider which villages they actually serve, preferred channel, typical response time and which work they decline.

- BL01 uses the VB01 directory. Match category → service → aliases, e.g. शिंपी / tailor / कपडे दुरुस्ती. First filter active and approved services covering the chosen village. Sort by exact service match, then stated availability and recent confirmation. Use stable IDs to break ties. Explain why a match appears. Expand service area only on request. Empty results offer another village, another term or a general question without sharing personal details.
- VB04–06 handles initial listing. BL02 adds service options, units, portfolio permission, typical time, optional indicative price range or quote-only. BL03 shows self-declared experience, last confirmed date and service areas. Keep a home-based provider's residential address private. [Service-area profile reference](https://support.google.com/business/answer/2853879?hl=en)
- BL04 example “दोन कुर्त्यांची लांबी कमी करायची आहे. शनिवारी वेळ मिळेल का?” Include service, village and preferred date. One active request per requester, provider and service. A submitted enquiry reveals the chosen display name and requirement. Personal contact stays behind VB07–08 mutual consent.
- BL05 provider can decline, reply or report. Example response “दोन कुर्त्यांसाठी अंदाजे ₹१६०–₹२४०. कापड पाहिल्यावर अंतिम किंमत सांगता येईल.” Label the scope, currency, estimate validity and available time. BL06 lets the requester ask for contact, close as helped or unresolved and privately report a problem. A quote creates no payment or booking.
- Expire unanswered enquiries after seven days. Show the provider a 30-day freshness prompt, then hide the listing from search after 60 days without confirmation. Pausing blocks new leads instantly. Existing enquiries show a status message. Revocation or blocking immediately closes access to shared contact. Allow correction and re-review through VB09. These timings are pilot assumptions.

### How to test before expansion

| Test | Recruit and observe | Proposed decision threshold |
| --- | --- | --- |
| Practice | 10 adults including older readers, airplane mode, interruption at second tap | 9 finish unaided, every device restores exact count, zero unintended sharing |
| Education | 10 readers, one question and source lookup after closing the app | 8 explain the idea and reopen the correct source, every stale link tested |
| Community | 2 hosts, 2 backups, 20 approved questions across 2 villages | 12 receive a useful response within 48 hours. Count unresolved and missing feedback separately |
| Business | 10 opted-in listings and 20 genuine enquiries | 12 receive a relevant response within 48 hours and 6 requesters confirm help. Separate provider replies from completed jobs |

Use voluntary feedback for private practice and education. For repeat value ask how many of the same participants returned on a different day within seven days. Exclude staff and synthetic fixtures. Report numerator, denominator and unknowns. Low volume calls for a longer test. A privacy failure blocks the affected module until the failing test passes.

These are proposed experiments. No interviews, provider commitments, approved recordings or publicly confirmed village programmes have been collected.
