# Phase 1 | Namo Budha product requirements

[Founder research](../proper.md) · [107 design frames](screens.csv) · [Rules and tests](rules.md) · [Engineering](../engineering.md)

The original 59 screen IDs carry over from HinduGhar for design traceability. All Namo Budha requirements are proposed. States such as confirmation, blocked permission and cancellation can share one screen implementation. Keep the first build small.

## First pilot build

Start with [Naam Jaap, education, community and business](launch.md) and the [implementation sequence](build.md). H01D is the primary home proposal. The A/B/C labels below track feature families and prerequisites. For the first pilot, deliver the smaller journeys in the build sequence. The new pages extend existing village, event and Babasaheb routes.

## Release A · A public notice that stays current

**Household journey** Open a shared notice directly, read status, latest time, location, spoken language, eligibility, registration route, publisher and last update. Share the same link or submit a private correction. Search by district, locality, institution and aliases. Choose dates in a list calendar. Browsing and public sharing work as a guest.

**Home order** Selected district and locality, relevant changes for upcoming sessions, next confirmed programme, Babasaheb entry card, then upcoming list and centre discovery. If a public link points outside the selected district, show its actual location and let the reader decide whether to switch. An empty calendar says “अभी कोई पुष्ट कार्यक्रम उपलब्ध नहीं है” and offers another date or locality. No invented daily event.

**Committee** Claim institution, verify scope, invite expiring backup, draft one occurrence, check venue and entry rules, review and publish. Correct or cancel on the existing URL. Handle reader reports privately. **Staff** review claims, resolve duplicates, freeze disputed authority and retain decision history.

**First end-to-end build** W03/W04 authorises M01 → M04/M05 publish → H01/T01/E01 show the event → E05 shares → M07 changes time → E01 opens the old URL → M08 cancels → E08 shows cancellation. Test guest web and a mobile deep link with the same fixture.

## Release B · Remember and return

A signed-in reader can follow a place, save an event or add a reminder. These are independent choices. Offer changes only, digest or all notices per place, and global mute. Show the actual scheduled time and whether the device can receive a notification. Keep latest details in the app when push is denied. A restricted session always points to centre-managed eligibility and admission.

## Release C · Family programme

An adult host requests a venue check for a family gathering such as a remembrance programme. Committee confirms slot only. Private guest approval is the default. Invitations can be revoked. A separate public session needs separate permission and a separate public ID. Roll out after private preview, withdrawal and cross-household tests pass.

## Pilot exclusions and quality

Defer donations, automatic member directories, social feeds, native course applications, bookings, doctrinal advice, auto-generated lunar dates and identity-based recommendations. One centre can supply its own approved external resources. Start with Marathi and Hindi interface drafts, Roman aliases, text alternatives, scalable text, screen-reader status announcements, large controls and dark mode. Test on low-bandwidth Android, iOS, a shared phone and an in-app browser. Readable text must arrive even if the poster fails.

Release A needs authorised test partners before live publishing. B requires notification replay and suppression tests. C needs a separate family trial and permission review. Product outcome criteria are in the [pilot plan](nagpur.md).

## माझं गाव

H01C introduced the village shortcuts. It carries the Babasaheb entry from H01B and adds shortcuts to community events and opt-in professional listings. The 19 new frames cover the home variant, village selection, moderation, event creation and participation, self-listing and contact requests. [Village flows and acceptance checks](village.md)

## Babasaheb

H01B introduced the home with a portrait entry for **डॉ. बाबासाहेब आंबेडकर**. H01 is the earlier home reference. The six additional frames include one home variant and five destinations. Keep urgent programme changes visible and retain the existing four main tabs.

| From | Reader action | Destination |
| --- | --- | --- |
| H01B | Tap जीवन, लेखन आणि धम्म | B01 hub, accessible to guests |
| B01 | Open जीवनप्रवास | B02 timeline. The Nagpur milestone opens the verified Deekshabhoomi profile T01 when available |
| B01 | Browse ग्रंथालय or resume reading | B03 library or B04 last saved guide |
| B03 | Select a work | B04 guide for that work, with volume, original language and source |
| B01 | Explore स्मृतिदिन व कार्यक्रम | B05 commemorations and local programme list. E01 opens a confirmed occurrence, E02 sets an optional reminder |

### First reading circle

**वाचन मार्गदर्शक · खंड ११ · पृष्ठ ३०६**  
बाबासाहेबांनी मांडलेल्या धम्मविचारात माणसाचे मूल्यमापन त्याच्या गुणांवर करण्याला महत्त्व आहे.  
**चर्चेसाठी प्रश्न** आपल्या परिसरात प्रत्येकाला समान संधी मिळण्यासाठी आपण काय बदलू शकतो?

This is editorial Marathi copy. Present it as a reading guide, with a separate link to the English edition. In this edition printed page 306 corresponds to PDF page 325. If the viewer ignores the page anchor, show the printed locator. [The Buddha and His Dhamma, volume 11](https://www.mea.gov.in/Images/CPV/Volume11.pdf#page=325)

### Editorial and interaction checks

- Each timeline item and work carries a stable ID, source URL, volume or date, original language, review date and reviewer. Check portrait provenance and reuse permission before release. Identify generated artwork as illustration.
- Keep guest progress on device, allow clearing it and share only the public guide and source. If a guide is withdrawn, hide it from resume and saved items, and show a correction on its existing link. Error reports use E06/E07 with a guide reference.
- On B05 show 14 April, 14 October 1956 and 6 December as historical context. Current observance dates and venue schedules require organiser confirmation. An empty district displays “सध्या कोणताही कार्यक्रम निश्चित झालेला नाही”. A cancelled event opens E08. Sample events stay in design fixtures.
- Test guest access, language switching, an unavailable PDF, empty district, replaced source, revoked publication, offline resume and screen-reader labels. In a pilot, compare repeat reading on another day and visits to verified programme details. Report aggregate counts only.
