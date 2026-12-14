# माझं गाव | Village events and local professionals

[Stitch project](https://stitch.google.com/projects/15688990334992189301) · [Screen inventory](screens.csv) · [Product scope](README.md)

**Home H01C** keeps Babasaheb and urgent notice updates visible. Tap माझं गाव for VG01, कार्यक्रम for VE01 or व्यवसाय व सेवा for VB01. VG02 lets someone living away from home select a village by state, district, taluka and village. Match aliases in Devanagari and Roman scripts. Store the stable village ID. Show the taluka and district for namesakes. A second village can be followed independently. Browsing a shared link preserves the selected home village.

**Pilot assumption** Public browsing works without an account. An ordinary signed-in resident can create an event, join or list their own services. Publishing a community event requires a village review. Only authorised institution editors can publish under a verified vihar name. A phone sign-in confirms control of that number. Professional credentials and physical residence require separate evidence if those claims are ever displayed.

## Events

- **Find and join.** VE01 filters by village, date and joined status. VE02 shows the organiser, venue, accessibility notes, time, entry rule, available places and any changes. Open events offer सहभागी व्हा. If signed out, return after A01/A02 to reconfirm against the latest capacity. VE03 confirms the seat, offers a reminder and lets the user withdraw. Show only aggregate counts publicly. For centre-managed registration, use the existing E01 application link.
- **Create.** VE04 collects title, category, village, public venue, start and end in IST, optional cover photo, description, participation rule and optional positive capacity. VE05 previews the exact public fields and submits for review. Disallow private family guest details. Offer F01 for a private gathering. Unpublished drafts stay with the owner.
- **Manage.** VE06 shows pending, returned, published, cancelled and past events. A returned draft includes a reason and can be resubmitted. Send the published link through the share sheet. After a change, display both times and alert existing participants who opted in. An organiser can cancel immediately, with a public reason. The same URL opens a cancelled notice. Stop reminders and reject new joins.
- **Full event.** Show “जागा भरल्या आहेत” and disable join. One active RSVP per account per occurrence. Joining the last seat, cancelling a seat and closing an event must lock the same occurrence in a transaction. Repeated requests return the current state. Leaving frees one place once. Reject capacity reductions below confirmed attendance. A material edit under review pauses new joins until confirmed.

## Profession and business profiles

A tutor who works from home, an employed engineer offering weekend guidance, a self-employed tailor and a repair shop can each create a listing. Pick individual or business, then choose profession and skills. Shop name is optional for individuals. Custom skills can be reviewed and matched to common searches.

| Journey | Action and result |
| --- | --- |
| VG01 → VB01 → VB02 | Search by person, trade, skill or shop. Match शिंपी, tailor and tailoring under one profession. Filter availability and served villages. Offer nearby villages only on request when results are sparse |
| VB02 → VB03 | View public display name, services, hours, approved photos and service area. Save, share, report or request contact |
| VB04 → VB05 → VB06 | Enter public fields, choose service villages, set availability and privacy, preview and explicitly consent before submitting |
| P01 → VB09 | Review status, correct a returned listing, edit services, pause, resume or remove. A paused or withdrawn profile stops appearing immediately, including in saved results and old share links |
| VB03 → VB07 → VB08 | Select a reason, write a short enquiry and approve the contact channel to share upon acceptance. Provider can accept, decline, report or block. Sender can withdraw a pending request |

**Privacy.** Default to requests. Keep account phone, exact home location, follows, attendance and private requests out of the directory. A separate business number can appear only after explicit publication consent. Show exactly what will be shared to each side before acceptance. Restrict approved contact details to the two accounts. Block or revoke closes access and pending requests immediately. Explain that previously copied details can persist. Keep personal details out of push previews, search indexes and share cards.

**Moderation.** VG03 shows assigned village submissions and reports. Check duplicates by business, locality and service, ask for corrections or approve with a recorded reason. Re-review edited public fields while preserving the last approved version. Privacy reductions, removal and suspension apply immediately. Block self-approval, log decisions and route disputes to W05. Rate-limit submissions and contact requests. Prevent repeat pending requests per sender and listing.

## Acceptance and pilot measurement

1. Switch between two same-named villages. Verify each feed, business and count uses its village ID. Sharing a detail URL opens that entity even when the recipient follows another village.
2. Have two users compete for one remaining place. Exactly one succeeds. Replay the successful join and withdrawal. Verify the aggregate and reminder state after each operation.
3. List a professional without a shop name. Search in Marathi and English after approval. Check that a pending profile cannot be discovered through search, direct public URL or share preview.
4. Inspect the profile as a guest, sender, provider and unrelated user before and after acceptance. Revoke, block and retry through an old deep link. The server should deny access after revocation.
5. Check cancellation, returned submissions, no listings, no network and retry paths. Preserve drafts on failure. Test large Marathi text and screen reader focus on Android and iOS.

Pilot in two willing villages with a local moderator in each. Invite organisers of a reading circle and a youth activity, plus professionals from five trades. Measure published events with at least one join, unique participants returning to a second event, searches yielding a local result, accepted requests per delivered request, and unresolved reports. Show denominators and village-level totals. Confirm useful introductions via optional feedback. Treat accepted contact as an introduction, with any resulting work reported separately.
