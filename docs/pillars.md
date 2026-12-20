# Namo Budha pillars

Baseline from the mobile audit on 15 December 2026. Mobile frontend verification continues on Android and iOS. Go backend development started on 19 December 2026. The website stays on Vercel. The backend is planned for Oracle Cloud.

| Pillar | Current state | What to verify or complete |
| --- | --- | --- |
| 01 · Mobile foundation and profile | Expo TypeScript, English and Marathi, navigation, profile, preferences and website deep-link handling are implemented. Connected mode uses Go authentication. Demo mode is opt-in. Private profile API is implemented; see [Account linking and profile](backend-account-profile.md). | Verify onboarding, returning users, language persistence, back navigation and deep links on phones. Cover empty, error and permission states. |
| 02 · Naam Jaap and Vandana | Counter, timer, pause and resume, history, streaks, speech and local reminder logic are implemented. | Check offline use, interruption and restart recovery, speech availability and notification delivery on phones. |
| 03 · Education and Babasaheb | Lessons, quizzes, reading guides, bookmarks and original PDF links are implemented. | Review the starter content in both languages and verify saved progress, offline behavior and unavailable external links. |
| 04 · Community and village events | The Go API handles posts, comments, reviews, event creation, joining and saving. | Verify the organiser and participant journeys. Audit unfinished family, committee and staff routes, and decide which belong in the first release. |
| 05 · Business and local services | Directory, enquiries and contact consent use Go. Photos use optional Cloudinary. | Verify the provider and requester journeys, empty results, photo permission denial and changes to listings. |
| 06 · Mobile QA and Expo delivery | 107 screen components. Fresh Android, iOS and web exports passed. Chrome reported 214 English and Marathi screen renders and passed interaction and persistence checks. | Confirm EAS project linkage. Build installable previews and run physical-device checks for permissions, accessibility, resume behavior and deep links. |
| 07 · Website, SEO and outreach | Public website, bilingual blog, tools, and email and WhatsApp contact are live. The editorial studio runs locally. | Track website work here, including the web-to-app journey and publication status. |
| 08 · Backend and production integration | Go and PostgreSQL foundation with email registration, asynchronous email verification, verified account creation and password login with JWT and refresh-token rotation with replay detection, active-session middleware, current-session logout, password recovery and Indian mobile OTP sign-in with MSG91, and Google/Apple native ID-token sign-in, verified account linking and private profiles. Audited vendored dependencies and patched Go toolchain. Planned for Oracle Cloud. See [Expo integration](mobile-api-integration.md). | Product routes through migration 28 are implemented on the backend branch. [Feature tracker](backend-roadmap.md) covers tests and remaining integration work. Complete the [release tasks](release-tasks.md) before a controlled pilot. [Backend Auth progress](backend-auth.md) · [Account linking and profile](backend-account-profile.md) · [Dependency security](backend-dependencies.md) |

## How to update this

Start with one index. Create a separate page for a pillar when its notes outgrow the table. Record what works, how it was verified, what remains, and which decisions were made. Mark sample, local, browser-tested, device-tested and live behavior separately so later sessions know what each check proves.

[Expo setup](../frontend/README.md) · [Screen inventory](../research/phase-1/screens.csv) · [Product research](../research/phase-1/launch.md) · [Proposed backend contract](../research/phase-1/build.md) · [Website publishing](../website/README.md)

[Mobile architecture and polish log](mobile-structure.md)

[Page-by-page frontend guidebook](mobile-frontend-guidebook.md) · [Frontend progress and handoffs](frontend-progress.md)

[Feature API delivery log and verification](backend-roadmap.md)
