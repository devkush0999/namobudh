# Namo Budha mobile frontend guidebook

Use this book to finish the existing React Native and Expo app page by page. The screen inventory covers every route in the app, including alternate Home layouts and internal demo screens. Each row describes what to implement or verify when its batch comes up. The checks are targets and do not imply that a behavior has already passed.

[Product pillars](pillars.md) · [Mobile architecture](mobile-structure.md) · [Expo setup](../frontend/README.md) · [Original research inventory](../research/phase-1/screens.csv)

## Scope and decisions

- Work in `frontend/` with Expo, React Native and TypeScript. Complete and verify the mobile frontend before starting backend integration.
- Use English and Marathi for every screen. Marathi is the initial app language today. Preserve chosen language and local state after restart.
- Reuse the current navigation flows, theme, demo data and Redux store. The original Stitch screen IDs are also used by the route registry, web preview, test IDs, field metadata and saved data. Keep them stable.
- Website and Oracle services are outside this phase. Use fixture content and local records. Label preview-only authentication, permissions, community processes and messages where the user can act on them.
- The live home route is `H01D`. Preserve `H01`, `H01B` and `H01C` as historic previews. Family, committee and staff screens get a coherent demo pass. Decide their public release scope before exposing them through public navigation.
- Current evidence is a successful Android, iOS and web export and 214 browser screen renders with interaction tests. Auth, Life Journey and Library have had an initial polish pass. Native install and physical-device verification are separate completion steps.

## How Codex should work through each batch

1. Read this opening section and the rows for the requested batch. Check Git status, the current screens, shared components and nearby tests. Match the visual intent of the existing feature.
2. Inspect actual entry points, destinations, validation, selectors and local persistence. Trace each primary action, back path and failure path before editing. Keep work scoped to one screen or a batch of closely related screens.
3. Fix functional blockers first, then polish hierarchy, alignment, copy and interaction feedback. Preserve valid user input on validation and recoverable errors. Make loading, empty, offline, permission-denied or unavailable states explicit when relevant.
4. Test the normal journey and the main failure cases. Run the viewport and locale checks below. Add or extend a regression test when the existing suite would miss a new or fixed behavior.
5. Append a handoff entry in [frontend-progress.md](frontend-progress.md). Record the exact routes changed, what passed, what still needs phone checks and the next route to pick up. Treat blocker notes as work to investigate.

**Suggested starting batch** A1 under the practice pillar. The current app shell, authentication and shared typography already exist. After practice, take one batch at a time through education, community and services. Revisit foundation and then run integrated QA. On a fresh session, use the progress log to select the next unfinished route.

## UI system and accessibility

- Use [theme.ts](../frontend/src/theme.ts) for semantic colors, font assets and weights, type scale, spacing, radii and control metrics. Use [styles.ts](../frontend/src/styles.ts) for established shared layouts and a named feature style for screen-specific layouts. When replacing a numbered style, check its other callers.
- Keep the current light theme, navy primary actions, warm accent surfaces and existing Marathi font. Status should have a label or icon as well as color. Check legibility of text and icons on selected, disabled and pressed surfaces.
- Build on shared `Screen`, `Copy`, `Action`, `Field` and `Glyph` where their behavior fits. Use the common 52 pt primary minimum, 44 pt touch target and 48 pt input sizing. Let labels grow when necessary.
- Use common gutters and consistent card spacing. Let buttons, filter chips and long Marathi labels wrap. Check safe areas, keyboard overlap, scrollable content, bottom tabs, sticky actions and headings at larger font sizes.
- Label icon-only actions, titles, fields, validation errors and selection states for accessibility. Confirm destructive actions and ensure cancel leaves data intact. Check TalkBack and VoiceOver when physical devices are available.

## App entry

A fresh install opens Splash, then Onboarding, then Auth. Create account and Sign in open their respective Auth forms. Completing demo Auth opens Home (H01D), the dashboard. A completed tour is remembered. An expired or signed-out demo session returns to Auth. A restored signed-in session can open Home or a supported incoming link directly after Splash. Signed-out links do not bypass Auth. During this frontend phase, Auth triggers a local session preview.

## State and navigation

| Concern | Use |
| --- | --- |
| Screens and route IDs | `frontend/src/features/<feature>/screens`, mapped in `frontend/src/routes.ts` |
| Shared view models and navigation | `frontend/src/model.ts`, `frontend/src/actions.ts`, `frontend/src/content.ts`, and established test IDs |
| Redux state and typed hooks | `frontend/src/app/store`, with auth and practice slices in their features |
| Shared local records | `frontend/src/records.ts` and the Redux records slice. Keep event, business and post IDs intact |
| Async work and persistence | Existing root saga and feature-appropriate native modules. Preserve the `namo.native.v1` format and migration |
| Sensitive inputs | Keep email, password and OTP in transient component state. Phone verification drafts remain excluded from persistence |
| Strings and fixtures | Reuse `translations.json` for existing copy. Use the app’s `t(en, mr)` helper for feature-specific bilingual strings |

Recheck related routes when changing the shared store or navigation. Route keys, `link-N` and `action-N` identifiers connect the rendered controls to behavior and tests. Update callers and coverage together if a control must change its identifier. Use sagas for asynchronous workflows that need sequencing or cancellation. Keep immediate input focus and reveal controls in component state. Real OTP, OAuth, payments, APIs and cross-device data belong to later integration.

## QA and completion

From `frontend/` run:

~~~sh
npm run check
npm run build
npm test
~~~

`npm run check` type-checks the app. `npm run build` also runs that check and exports Android, iOS and web bundles. `npm test` runs the browser suite against the latest export with desktop Chrome installed. Browser export checks and native install checks measure different things.

- Browse the current feature in both locales. At **320 px** and **390 px**, verify no horizontal overflow, clipped text, inaccessible buttons or keyboard-obscured submit actions. Check large text and tablet presentation when a layout needs it.
- Exercise the real entry point, primary action, back and cancel paths. Verify repeat taps, invalid inputs, disabled actions, empty results and state after reload as applicable.
- Run Android and iOS installable previews for the core journeys. Check actual notifications, media permissions, deep links, offline behavior, background recovery, navigation and screen readers. Record the platform and build tested.
- A screen is **browser verified** when its relevant browser checks pass. Mark it **device verified** only after checking it on the relevant platform. Track known gaps and fixes in the progress log. Frontend sign-off requires the core journeys to pass on both native platforms.

## Batch order

| Batch | Screens | Deliverable |
| --- | --- | --- |
| A1 | JP01–JP03 | Select, configure and complete a practice |
| A2 | JP04–JP05 | Pause, recover and inspect history |
| B1 | ED01–ED04 | Select, read and complete a lesson |
| B2 | ED05–ED06 | Browse external education resources and scholarships |
| B3 | B01–B05 | Babasaheb hub, timeline, library and reading |
| C1 | VG01–VG03, CM01–CM03 | Village selection, moderation and circles |
| C2 | CM04–CM05 | Contribution and discussion |
| C3 | VE01–VE03 | Browse and RSVP |
| C4 | VE04–VE06 | Create, review and manage events |
| C5 | E01–E05 | Programme details, reminders and sharing |
| C6 | E06–E08, C01–C02 | Corrections, changes, cancellations and calendar |
| C7 | L01–L02, S01–S03, T01–T03 | Local discovery and vihara following |
| D1 | VB01–VB03, BL01 | Discover providers |
| D2 | VB04–VB06, VB09, BL02 | Publish and manage listings |
| D3 | VB07–VB08, BL03–BL06 | Enquire, reply and manage contact |
| E1 | A01–A02, P01–P03 | Sign-in preview, profile, settings and privacy |
| E2 | H01D, D01–D03, N01, V01 | Main navigation, support and saved activity |
| E3 | H01, H01B, H01C | Historic Home previews |
| F1 | F01–F04 | Family event and invitation setup |
| F2 | F05–F08, G01–G03 | Invitation approvals, access and RSVP previews |
| F3 | M01–M05 | Committee setup and review previews |
| F4 | M06–M10 | Committee publishing, edits and audit previews |
| F5 | W01–W05 | Staff access and review previews |
| F6 | W06–W09 | Staff resolution, roles, audits and metrics |
| Final | All public core journeys | Bilingual browser regression and native sign-off |

## Page-by-page acceptance

The linked file names are generated from the current route registry. The rows cover the core local behavior, the required layout and important boundaries. A missing feature should be implemented inside the frontend demo when practical. Record any step that genuinely requires a real service for the integration phase.

### A1 · Practice selection, setup and active session

| Route | Screen file | Acceptance |
| --- | --- | --- |
| `JP01` | [PracticeHomeScreen](../frontend/src/features/practice/screens/PracticeHomeScreen.tsx) | Show each available recitation or silent practice clearly. Verify setup opens with the selected practice when offline or signed out. |
| `JP02` | [PracticeSetupScreen](../frontend/src/features/practice/screens/PracticeSetupScreen.tsx) | Make count and duration controls easy to distinguish. Reject empty or out-of-range custom goals without losing the selection. |
| `JP03` | [ActivePracticeScreen](../frontend/src/features/practice/screens/ActivePracticeScreen.tsx) | Verify one tap equals one count, undo stops at zero and finish cannot create two history entries. Check elapsed time and voice controls. Verify interruption behavior on phones. |

### A2 · Practice recovery and history

| Route | Screen file | Acceptance |
| --- | --- | --- |
| `JP04` | [PausedPracticeScreen](../frontend/src/features/practice/screens/PausedPracticeScreen.tsx) | Show actual paused progress. Test resume and confirmed discard. If restart recovery is incomplete, record it as pending. |
| `JP05` | [PracticeHistoryScreen](../frontend/src/features/practice/screens/PracticeHistoryScreen.tsx) | Display actual local sessions and streaks, with a useful empty state. Confirm clearing history and separately test reminder behavior. |

### B1 · Learning home, lessons and quiz

| Route | Screen file | Acceptance |
| --- | --- | --- |
| `ED01` | [EducationHomeScreen](../frontend/src/features/education/screens/EducationHomeScreen.tsx) | Show four learning tracks and resume only when saved learning exists. Check all cards after sign-in. |
| `ED02` | [CourseOutlineScreen](../frontend/src/features/education/screens/CourseOutlineScreen.tsx) | Distinguish lessons, current progress and available actions. Open the selected lesson and handle an empty section. |
| `ED03` | [LessonReaderScreen](../frontend/src/features/education/screens/LessonReaderScreen.tsx) | Keep line length readable at large text sizes. Test text preferences, interactive questions and source links. Make offline or unavailable source states clear. |
| `ED04` | [KnowledgeCheckScreen](../frontend/src/features/education/screens/KnowledgeCheckScreen.tsx) | Give feedback and allow retry. Verify progress reflects the completed check and remains private. |

### B2 · School resources and scholarships

| Route | Screen file | Acceptance |
| --- | --- | --- |
| `ED05` | [SchoolResourcesScreen](../frontend/src/features/education/screens/SchoolResourcesScreen.tsx) | Make grade, medium and subject selections and external material links understandable. Show a useful no-result state. |
| `ED06` | [ScholarshipGuideScreen](../frontend/src/features/education/screens/ScholarshipGuideScreen.tsx) | Label official portal links and any dated guidance. Keep document and application handling on the official destination. |

### B3 · Babasaheb timeline, library and reading

| Route | Screen file | Acceptance |
| --- | --- | --- |
| `B01` | [BabasahebHomeScreen](../frontend/src/features/babasaheb/screens/BabasahebHomeScreen.tsx) | Keep the portrait, timeline, library and commemorations discoverable. Show resume only when reading progress exists and verify access from Home. |
| `B02` | [LifeJourneyScreen](../frontend/src/features/babasaheb/screens/LifeJourneyScreen.tsx) | Align timeline dates, milestones and images. Preserve readable source credit and verify the vihara destination. |
| `B03` | [LibraryScreen](../frontend/src/features/babasaheb/screens/LibraryScreen.tsx) | Test search by title and volume, All/Saved/Reading states and no results. Verify selected contrast and correct reading guide links. |
| `B04` | [ReadingGuideScreen](../frontend/src/features/babasaheb/screens/ReadingGuideScreen.tsx) | Distinguish original text from Marathi guidance. Verify correct work, source edition, bookmark, share link and behavior when the external PDF cannot open. |
| `B05` | [CommemorationsScreen](../frontend/src/features/babasaheb/screens/CommemorationsScreen.tsx) | Distinguish observances and scheduled local programmes. Show event actions only where an occurrence is available. |

### C1 · Village and circle discovery

| Route | Screen file | Acceptance |
| --- | --- | --- |
| `VG01` | [VillageHomeScreen](../frontend/src/features/village/screens/VillageHomeScreen.tsx) | Show the selected village, upcoming activities and local services. Check create entry points and fallbacks for sparse villages. |
| `VG02` | [SelectVillageScreen](../frontend/src/features/village/screens/SelectVillageScreen.tsx) | Distinguish similarly named villages by area. Verify apply and cancel without replacing unrelated saved items. |
| `VG03` | [VillageModerationScreen](../frontend/src/features/village/screens/VillageModerationScreen.tsx) | Review the selected item, require a useful correction reason, and see it return or publish in local lists. Label role changes as demo behavior. |
| `CM01` | [CommunityHomeScreen](../frontend/src/features/community/screens/CommunityHomeScreen.tsx) | Separate circles, posts and village event links. Check refresh, saved activity and an empty village feed. |
| `CM02` | [CircleDetailsScreen](../frontend/src/features/community/screens/CircleDetailsScreen.tsx) | Show circle purpose, rules and membership state. Verify one request and keep event participation independent. |
| `CM03` | [JoinedCircleScreen](../frontend/src/features/community/screens/JoinedCircleScreen.tsx) | Check pinned items, mute and leave behavior within the local preview. Document gaps if the screen is fixture-only. |

### C2 · Community posts and discussion

| Route | Screen file | Acceptance |
| --- | --- | --- |
| `CM04` | [CreateCommunityPostScreen](../frontend/src/features/community/screens/CreateCommunityPostScreen.tsx) | Show intended audience and review state. Check empty submission, editing, and rejection of public personal contact details where supported. |
| `CM05` | [DiscussionDetailsScreen](../frontend/src/features/community/screens/DiscussionDetailsScreen.tsx) | Verify replies, open and resolved states, and the appropriate report or block destination. Explain local-only actions in the preview. |

### C3 · Village event participation

| Route | Screen file | Acceptance |
| --- | --- | --- |
| `VE01` | [VillageEventsScreen](../frontend/src/features/village-events/screens/VillageEventsScreen.tsx) | Check upcoming and joined filters. Approved items appear in the right village. Cancelled or absent events get clear states. |
| `VE02` | [VillageEventDetailsScreen](../frontend/src/features/village-events/screens/VillageEventDetailsScreen.tsx) | Show organiser, venue, entry rules and status. Prevent join for full, closed or cancelled cases in the supported local flow. |
| `VE03` | [JoinEventConfirmationScreen](../frontend/src/features/village-events/screens/JoinEventConfirmationScreen.tsx) | Confirm the selected event and actual local RSVP. Test leaving once and reminder availability without double counting. |

### C4 · Village event publishing and management

| Route | Screen file | Acceptance |
| --- | --- | --- |
| `VE04` | [CreateVillageEventScreen](../frontend/src/features/village-events/screens/CreateVillageEventScreen.tsx) | Validate date, venue, title and capacity. Preserve a draft and verify photo selection or permission-denied fallback. |
| `VE05` | [VillageEventPreviewScreen](../frontend/src/features/village-events/screens/VillageEventPreviewScreen.tsx) | Preview exactly what the event will display. Check back-to-edit and prevent duplicate submission. |
| `VE06` | [MyVillageEventsScreen](../frontend/src/features/village-events/screens/MyVillageEventsScreen.tsx) | Show own drafts and submitted items with their real local status. Test edit, resubmit and cancellation for the correct item. |

### C5 · Programme details, reminders and sharing

| Route | Screen file | Acceptance |
| --- | --- | --- |
| `E01` | [ProgrammeDetailsScreen](../frontend/src/features/programme/screens/ProgrammeDetailsScreen.tsx) | Show status, date, venue, language and entry rule. Verify reminder, share and correction destinations use the selected programme. |
| `E02` | [ChooseReminderScreen](../frontend/src/features/programme/screens/ChooseReminderScreen.tsx) | Show reminder choices and time basis. Hide unavailable triggers. Check confirmation against the actual result of scheduling. |
| `E03` | [ReminderConfirmedScreen](../frontend/src/features/programme/screens/ReminderConfirmedScreen.tsx) | Show the current reminder choice. Edit or remove it independently of centre follows. Label web preference-only behavior. |
| `E04` | [NotificationPermissionScreen](../frontend/src/features/programme/screens/NotificationPermissionScreen.tsx) | Explain denied permission and offer settings and a usable fallback. Recheck permission after returning on a phone. |
| `E05` | [ShareProgrammeScreen](../frontend/src/features/programme/screens/ShareProgrammeScreen.tsx) | Verify the copy/share text and URL point to the current record. Test cancellation and closing the share sheet. |

### C6 · Programme corrections and calendar

| Route | Screen file | Acceptance |
| --- | --- | --- |
| `E06` | [ReportCorrectionScreen](../frontend/src/features/programme/screens/ReportCorrectionScreen.tsx) | Validate the report category and message. Retain input on failure and label submission as local where applicable. |
| `E07` | [CorrectionReceiptScreen](../frontend/src/features/programme/screens/CorrectionReceiptScreen.tsx) | Show the correct reference or local receipt and pending status. Return to the caller without changing the published content. |
| `E08` | [CancelledProgrammeScreen](../frontend/src/features/programme/screens/CancelledProgrammeScreen.tsx) | Explain cancellation and show date and reason where available. Disable registration and reminders and verify share text reflects cancellation. |
| `C01` | [CalendarScreen](../frontend/src/features/calendar/screens/CalendarScreen.tsx) | Make selected day, today and event markers distinguishable. Verify date change and separate observances from scheduled events. |
| `C02` | [CalendarFiltersScreen](../frontend/src/features/calendar/screens/CalendarFiltersScreen.tsx) | Make active filters and reset clear. Apply filters to the previous calendar context and handle no matches. |

### C7 · Local scope, search and vihara following

| Route | Screen file | Acceptance |
| --- | --- | --- |
| `L01` | [SelectDistrictScreen](../frontend/src/features/location/screens/SelectDistrictScreen.tsx) | Handle supported and unsupported districts. Check selection without location permission. |
| `L02` | [SelectLocalAreaScreen](../frontend/src/features/location/screens/SelectLocalAreaScreen.tsx) | Apply the selected scope, preserve follows and restore the former scope on cancel. |
| `S01` | [SearchResultsScreen](../frontend/src/features/search/screens/SearchResultsScreen.tsx) | Check relevant matches, similarly named viharas and no results. Verify the selected destination and search clearing. |
| `S02` | [SuggestViharaScreen](../frontend/src/features/search/screens/SuggestViharaScreen.tsx) | Validate name and locality. Show that a suggestion awaits review before listing. |
| `S03` | [SuggestionReceiptScreen](../frontend/src/features/search/screens/SuggestionReceiptScreen.tsx) | Verify local receipt and return to search. Avoid verified or published wording before review. |
| `T01` | [ViharaProfileScreen](../frontend/src/features/vihara/screens/ViharaProfileScreen.tsx) | Separate centre information, hours and scheduled events. Verify follow, share and contact destinations when shown. |
| `T02` | [ViharaAlertSettingsScreen](../frontend/src/features/vihara/screens/ViharaAlertSettingsScreen.tsx) | Test available follow and notice preferences with permission allowed and denied. Distinguish silent follow from phone alerts. |
| `T03` | [FollowedViharasScreen](../frontend/src/features/vihara/screens/FollowedViharasScreen.tsx) | Confirm unfollow and preserve unrelated event reminders or follows. |

### D1 · Service discovery

| Route | Screen file | Acceptance |
| --- | --- | --- |
| `VB01` | [VillageServicesScreen](../frontend/src/features/village-services/screens/VillageServicesScreen.tsx) | Make search and listing entry points clear. Check service categories, no results and village context. |
| `VB02` | [ProfessionResultsScreen](../frontend/src/features/village-services/screens/ProfessionResultsScreen.tsx) | Verify filtering by profession and locality. Show understandable empty results and purposeful scope expansion when offered. |
| `VB03` | [ProfessionalProfileScreen](../frontend/src/features/village-services/screens/ProfessionalProfileScreen.tsx) | Show only intended public profile fields. Check enquiry action and avoid revealing private phone or address. |
| `BL01` | [DiscoverServicesScreen](../frontend/src/features/business/screens/DiscoverServicesScreen.tsx) | Test direct search, active provider results, empty queries and no matches. Check link context into enquiry and listing flows. |

### D2 · Listing creation and management

| Route | Screen file | Acceptance |
| --- | --- | --- |
| `VB04` | [ListingBasicsScreen](../frontend/src/features/village-services/screens/ListingBasicsScreen.tsx) | Validate provider and profession basics, including an individual without a shop. Retain changes when moving to and from availability. |
| `VB05` | [ListingAvailabilityScreen](../frontend/src/features/village-services/screens/ListingAvailabilityScreen.tsx) | Check hours, service areas and request-only contact defaults. Preserve return-to-edit behavior. |
| `VB06` | [ListingPreviewScreen](../frontend/src/features/village-services/screens/ListingPreviewScreen.tsx) | Show actual public listing fields and photo preview. Verify publication consent, return-to-edit and single submission. |
| `VB09` | [MyBusinessListingScreen](../frontend/src/features/village-services/screens/MyBusinessListingScreen.tsx) | Manage drafts and published listings. Test edits, pause, removal and search visibility for the selected listing. |
| `BL02` | [ManageServiceCatalogueScreen](../frontend/src/features/business/screens/ManageServiceCatalogueScreen.tsx) | Validate service units and any indicative prices. Test photo permission failure, photo removal and draft preservation. |

### D3 · Enquiry and contact workflows

| Route | Screen file | Acceptance |
| --- | --- | --- |
| `VB07` | [RequestContactScreen](../frontend/src/features/village-services/screens/RequestContactScreen.tsx) | Show what is shared and which listing receives the request. Check pending duplication and masked/private contact details. |
| `VB08` | [ContactRequestsScreen](../frontend/src/features/village-services/screens/ContactRequestsScreen.tsx) | Test accept, decline and withdrawal states where implemented. Verify local response and keep contact restricted until valid consent. |
| `BL03` | [PublicBusinessProfileScreen](../frontend/src/features/business/screens/PublicBusinessProfileScreen.tsx) | Distinguish self-declared experience and estimate details from verified information. Verify service area and protect private fields. |
| `BL04` | [CreateEnquiryScreen](../frontend/src/features/business/screens/CreateEnquiryScreen.tsx) | Validate the enquiry before submission. Check the selected provider and local duplicate handling. Show a usable failure state. |
| `BL05` | [ProviderEnquiriesScreen](../frontend/src/features/business/screens/ProviderEnquiriesScreen.tsx) | Verify a provider can reply or decline the specific enquiry and see the updated status in the demo. |
| `BL06` | [CustomerEnquiryScreen](../frontend/src/features/business/screens/CustomerEnquiryScreen.tsx) | Verify the customer sees the correct reply and can close or continue where supported. Keep contact sharing separate. |

### E1 · Auth, profile and privacy

| Route | Screen file | Acceptance |
| --- | --- | --- |
| `A01` | [AuthEntryScreen](../frontend/src/features/auth/screens/AuthEntryScreen.tsx) | Offer email sign-in and registration, Google and Apple previews, and a separate mobile OTP tab. Test invalid email, short password, confirmation mismatch, password visibility and clean tab switching. Label demo behavior before credentials are entered. |
| `A02` | [VerifyPhoneScreen](../frontend/src/features/auth/screens/VerifyPhoneScreen.tsx) | Mask the selected +91 number. Accept six digits, including pasted Marathi numerals. Check incorrect code, correct demo code, change number and direct entry without a phone draft. Check that no OTP or password persists. |
| `P01` | [ProfileScreen](../frontend/src/features/profile/screens/ProfileScreen.tsx) | Give demo members a clear account action. Verify profile edit, returning to the dashboard and persistence after reload. |
| `P02` | [NotificationSettingsScreen](../frontend/src/features/profile/screens/NotificationSettingsScreen.tsx) | Distinguish system permission from app preference. Confirm mute, unmute and weekly reminder changes. Keep permission-denied and web states honest. |
| `P03` | [AccountAndPrivacyScreen](../frontend/src/features/profile/screens/AccountAndPrivacyScreen.tsx) | Confirm the effect of sign-out and clearing local data. Check dependent state, return route and that reset preserves the chosen language. |

### E2 · Home, navigation and saved activity

| Route | Screen file | Acceptance |
| --- | --- | --- |
| `H01D` | [HomeScreen](../frontend/src/features/home/screens/HomeScreen.tsx) | Lead with the active locality and next useful programme. Keep urgent changes legible and make Practice, Learning, Community, Services and Babasaheb reachable. Show a useful fallback when no programme is available. |
| `D01` | [NavigationDrawerScreen](../frontend/src/features/navigation/screens/NavigationDrawerScreen.tsx) | Show the correct section and available destinations. Dismiss to the original screen. Keep staff tools outside the public menu. |
| `D02` | [LanguageSelectionScreen](../frontend/src/features/navigation/screens/LanguageSelectionScreen.tsx) | Show the selected language and preview labels in English and Marathi. After applying, verify navigation labels, content and locale persistence. |
| `D03` | [HelpAndSupportScreen](../frontend/src/features/navigation/screens/HelpAndSupportScreen.tsx) | Make supported help actions discoverable, with readable input feedback. Show whether a message is a preview or was delivered by an available channel. |
| `N01` | [NotificationsScreen](../frontend/src/features/notifications/screens/NotificationsScreen.tsx) | Separate read and unread notices. Opening or marking a notice read survives reload. Provide an empty state and handle a removed record. |
| `V01` | [SavedItemsScreen](../frontend/src/features/saved/screens/SavedItemsScreen.tsx) | Separate saved entries, bookmarks and reminder items where shown. Remove a saved item once and handle a cancelled event or deleted listing. |

### E3 · Historic Home variants

| Route | Screen file | Acceptance |
| --- | --- | --- |
| `H01` | [OriginalHomeScreen](../frontend/src/features/home/screens/OriginalHomeScreen.tsx) | Keep the original layout recognizable in the route directory. Confirm it renders and its existing links work after shared changes. |
| `H01B` | [BabasahebHomePreviewScreen](../frontend/src/features/home/screens/BabasahebHomePreviewScreen.tsx) | Preserve the earlier Babasaheb home preview. Verify portrait navigation and usability with shared components. |
| `H01C` | [UpdatedHomePreviewScreen](../frontend/src/features/home/screens/UpdatedHomePreviewScreen.tsx) | Preserve the updated home preview. Verify existing shortcuts and layout on both languages. |

### F1 · Family programme and invitation setup

| Route | Screen file | Acceptance |
| --- | --- | --- |
| `F01` | [FamilyProgrammesScreen](../frontend/src/features/family/screens/FamilyProgrammesScreen.tsx) | Separate own drafts, pending and confirmed items in the preview. Show an empty state and draft creation entry. |
| `F02` | [RequestVenueCheckScreen](../frontend/src/features/family/screens/RequestVenueCheckScreen.tsx) | Validate required venue and time details in the fixture flow. Explain the venue check and preserve edits on back navigation. |
| `F03` | [ChooseAudienceScreen](../frontend/src/features/family/screens/ChooseAudienceScreen.tsx) | Show the chosen audience and make consequences of public, private and venue-only options clear. |
| `F04` | [InvitationPreviewScreen](../frontend/src/features/family/screens/InvitationPreviewScreen.tsx) | Preview what each audience can see. Check consent, back-to-edit and single local submission. |

### F2 · Invitation review, guest access and replies

| Route | Screen file | Acceptance |
| --- | --- | --- |
| `F05` | [AwaitingCommitteeScreen](../frontend/src/features/family/screens/AwaitingCommitteeScreen.tsx) | Show pending, returned and approved states separately. Prevent sharing in the pending preview and preserve a returned draft. |
| `F06` | [InvitationManagerScreen](../frontend/src/features/family/screens/InvitationManagerScreen.tsx) | Show host actions only in the host preview. Verify allowed sharing and links to guest requests and revocation. |
| `F07` | [GuestRequestsScreen](../frontend/src/features/family/screens/GuestRequestsScreen.tsx) | Distinguish pending, accepted and declined requests. Mask contacts in the list and show a useful empty state. |
| `F08` | [RevokeInvitationScreen](../frontend/src/features/family/screens/RevokeInvitationScreen.tsx) | Require confirmation before a revoke or rotate preview. Verify cancel leaves the original state intact. |
| `G01` | [PrivateInvitationGateScreen](../frontend/src/features/invitation/screens/PrivateInvitationGateScreen.tsx) | Keep invite details generic before approval. Test pending state and repeated local requests. |
| `G02` | [GuestInvitationScreen](../frontend/src/features/invitation/screens/GuestInvitationScreen.tsx) | Show only the current guest invitation. Verify RSVP updates and revoke or expiry fallback where available. |
| `G03` | [ExpiredInvitationScreen](../frontend/src/features/invitation/screens/ExpiredInvitationScreen.tsx) | Explain expired or revoked access without exposing invitation details. Return to a safe public destination. |

### F3 · Committee setup and review

| Route | Screen file | Acceptance |
| --- | --- | --- |
| `M01` | [CommitteeAuthorizationScreen](../frontend/src/features/committee/screens/CommitteeAuthorizationScreen.tsx) | Label evidence and permission inputs as demo-only. Check required fields and rejection messages without collecting real credentials. |
| `M02` | [CommitteeDeskScreen](../frontend/src/features/committee/screens/CommitteeDeskScreen.tsx) | Show assigned-centre status in the preview. Separate draft, review and published actions with clear destinations. |
| `M03` | [VerifyVenueScreen](../frontend/src/features/committee/screens/VerifyVenueScreen.tsx) | Show venue, slot and booking reference in the review fixture. Keep invited guest information out of venue review. |
| `M04` | [DraftNoticeScreen](../frontend/src/features/committee/screens/DraftNoticeScreen.tsx) | Separate programme fields and preserve incomplete drafts. Verify preview uses the latest edits. |
| `M05` | [PublisherReviewScreen](../frontend/src/features/committee/screens/PublisherReviewScreen.tsx) | Make the review checklist and publication permission clear. Use fixture-safe approval, rejection or return actions. |

### F4 · Committee publishing and corrections

| Route | Screen file | Acceptance |
| --- | --- | --- |
| `M06` | [PublishedNoticeScreen](../frontend/src/features/committee/screens/PublishedNoticeScreen.tsx) | Show the exact approved preview and share details. Check link and QR consistency where supported. |
| `M07` | [CorrectProgrammeTimeScreen](../frontend/src/features/committee/screens/CorrectProgrammeTimeScreen.tsx) | Show current and proposed schedule and require a reason. Apply only one local revision for the selected programme. |
| `M08` | [CancelProgrammeScreen](../frontend/src/features/committee/screens/CancelProgrammeScreen.tsx) | Require a public-safe reason and confirmation. Confirm back leaves the preview unchanged and cancellation updates local views. |
| `M09` | [CorrectionInboxScreen](../frontend/src/features/committee/screens/CorrectionInboxScreen.tsx) | Show distinct review, dismiss and escalate outcomes. A correction report leaves the public schedule intact until a decision. |
| `M10` | [ActivityAndDelegatesScreen](../frontend/src/features/committee/screens/ActivityAndDelegatesScreen.tsx) | Show delegate roles and decisions in a fixture. Distinguish inactive access and disclose demo behavior rather than implying permission enforcement. |

### F5 · Staff entry and review

| Route | Screen file | Acceptance |
| --- | --- | --- |
| `W01` | [StaffSignInScreen](../frontend/src/features/staff/screens/StaffSignInScreen.tsx) | Make staff entry visually distinct and demo-only. Keep clear sample credential or permission feedback and no public drawer link. |
| `W02` | [OperationsOverviewScreen](../frontend/src/features/staff/screens/OperationsOverviewScreen.tsx) | Label sample metrics as fixtures. Check filters and assignment-state links on narrow and wide layouts. |
| `W03` | [VerificationQueueScreen](../frontend/src/features/staff/screens/VerificationQueueScreen.tsx) | Check queue filters, no matches and item navigation. Mask private identifiers. |
| `W04` | [CentreClaimReviewScreen](../frontend/src/features/staff/screens/CentreClaimReviewScreen.tsx) | Show scope, expiry and supporting reference separately. Distinguish return and approval, with demo-only actions labeled. |
| `W05` | [TrustAndSafetyScreen](../frontend/src/features/staff/screens/TrustAndSafetyScreen.tsx) | Require a reason and make freeze or restore changes visible in the local fixture. Avoid exposing private invite information. |

### F6 · Staff audit and pilot metrics

| Route | Screen file | Acceptance |
| --- | --- | --- |
| `W06` | [ResolveDuplicatesScreen](../frontend/src/features/staff/screens/ResolveDuplicatesScreen.tsx) | Show both records and the reason for review. Keep merge or archive outcomes explicit and reversible in the preview. |
| `W07` | [StaffPermissionsScreen](../frontend/src/features/staff/screens/StaffPermissionsScreen.tsx) | Show scope, status and expiry clearly. Check validation and cancellation of the demo role change. |
| `W08` | [AuditLogScreen](../frontend/src/features/staff/screens/AuditLogScreen.tsx) | Make actor, scope, decision and date readable. Redact sensitive details and provide a useful no-results view. |
| `W09` | [PilotOutcomesScreen](../frontend/src/features/staff/screens/PilotOutcomesScreen.tsx) | Distinguish fixture counts and missing observations. Keep keyboard and narrow-width reading usable. |

## Prompt to start a Codex session

> Use `docs/mobile-frontend-guidebook.md` and `docs/frontend-progress.md`. Work on the next unchecked batch, starting with its first screen. Apply the page-specific acceptance checks in order. Preserve navigation IDs, the existing shared theme, Redux Toolkit and Redux Saga. Keep backend development outside this batch. Run TypeScript and the relevant tests, inspect English and Marathi at narrow mobile widths, and update the progress log with the next route and any native-device gaps.
