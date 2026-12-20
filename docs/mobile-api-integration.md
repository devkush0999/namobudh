# Expo and Go integration

The default app uses the Go API. The original 107-screen preview can be selected explicitly with EXPO_PUBLIC_DEMO=true. Many steps from the preview now share one connected page. The Route to component mapping is in [routes.tsx](../frontend/src/features/connected/routes.tsx). The website and platform admin UI are separate.

## Run the app

1. Apply [migrations](../backend/migrations) in order through 000028 on the target database. Start the API using [backend setup](../backend/README.md). Configure the database and independent auth secrets as described there. Use a disposable database and local mail transport for development.
2. Use Node 24 LTS, then run `npm ci` in frontend. Set `EXPO_PUBLIC_DEMO=false` and configure the public API base in [frontend/.env.example](../frontend/.env.example). Expo reads frontend/.env during bundling. Restart Metro after changes. Rebuild native development clients after installing the new plugins.
3. Run `npm start`. Supported development defaults are http://127.0.0.1:8082/v1 on the iOS simulator and http://10.0.2.2:8082/v1 on the Android emulator. Leave the URL unset for these defaults. On a phone use a reachable HTTPS origin ending in /v1. Never submit real credentials over HTTP. Native release bundles require HTTPS.
4. For Expo web on a separate development origin set EXPO_WEB_ORIGIN=http://localhost:8081 in the Go environment, matching the exact browser origin and port. A reverse proxy can instead expose /v1 on the same web origin. Relative /v1 is web-only.
5. Use authenticated accounts, verified villages and appropriately scoped moderator accounts. A blank database has no village catalogue, published articles or approved services. Never seed production from tests.

## How requests work

~~~mermaid
sequenceDiagram
  participant UI as Expo screen
  participant Saga as Redux Saga
  participant Go as Go API
  participant DB as PostgreSQL
  participant C as Cloudinary
  UI->>Saga: Dispatch opaque operation ID
  Saga->>Go: Session and idempotency key for POST
  Go->>DB: Check owner and reserve image
  Go-->>Saga: Signed fields and upload destination
  Saga->>C: JPEG with signed form fields
  Saga->>Go: Confirm reserved ID
  Go->>C: Verify metadata
  Go->>DB: Store private avatar or pending submission photo
  Go-->>Saga: Return current state
  Saga-->>UI: Invalidate mounted reads and reload
~~~

- [client.ts](../frontend/src/app/api/client.ts) keeps access tokens in memory. Native refresh tokens use Expo SecureStore, scoped to the API base. Web sessions are memory-only and require login after reload. One refresh operation handles simultaneous access expiry. An automatic replay reuses the original POST key. A fresh manual submission creates a new key. Check My submissions after an ambiguous timeout.
- [jobs.ts](../frontend/src/app/api/jobs.ts) passes an opaque ID through Redux so passwords, tokens, invitations, contact data and image bytes stay out of Redux actions. [saga.ts](../frontend/src/app/api/saga.ts) resolves the operation, updates session state and invalidates reads. The remote slice tracks user ID, readiness, outstanding work and a revision. Screen-local results are discarded on unmount. Writes require connectivity.
- Local snapshots are separated by account and demo mode. Practice history, quiz answers, saved public reading material and preferences use unencrypted AsyncStorage. Never add credentials or private forms here. Sign-out clears the active account and session. It retains per-account local practice history. A failed remote logout can leave the server session active until revocation or expiry.
- Up to ten eligible public study items below 30,000 serialized characters each can have a local copy. The app can display it for 24 hours during a network failure in an existing session. It removes unavailable items on revalidation. Local answers use the ID and revision. Scholarships and articles remain online. A cold native launch requires a successful refresh to restore the session.

## Provider setup

Cloudinary is optional. Leave all three settings empty until the account is ready. Partial configuration aborts API startup. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET on the server and restart the Go service. Keep the API secret out of Expo and Git. No unsigned preset is needed. The returned public API key is part of the signed form. Review [limits and cleanup](backend-roadmap.md#28--cloudinary-image-uploads). Free account quotas, especially Admin API reads, can limit confirmation throughput. Set provider size and type restrictions where available and monitor usage.

For real OTP delivery configure MSG91 and SMTP. Google uses per-platform client IDs plus the server audience allowlist. Validate the provider redirect, PKCE and nonce on each target platform. Apple requires the native entitlement and a matching server audience. Push registration and renewal read the EAS project ID embedded in the build or app.json. EXPO_PUBLIC_EAS_PROJECT_ID is a fallback for clients without an embedded ID. Run `eas whoami` and `eas project:info` inside frontend to check remote access before building. Configure native credentials and the server Expo access token. Explicitly enable the push switch after staging tests. Never ship the MSG91 or Expo server token to the app.

## Feature and test coverage

| Area | Connected work |
| --- | --- |
| Identity | Email creation, verification request and resend, sign-in, reset, mobile OTP, social challenge, linked accounts, profile, sign-out, sessions, deletion request and cancellation |
| Community | Village search, membership, circles, membership approval, threads, replies, likes, reports, blocks and moderation |
| Events | Village and centre events, monthly calendar, proposals, registration, leaving, saving, edits and cancellation |
| Services | Directory, professional listings, pause and resume, service prices, enquiries, estimates, mutual consent, revocation and closure |
| Media | Private avatar, owner submissions, photo review and removal, legacy listing photo viewing and moderation |
| Learning | English and Marathi editorial content, Babasaheb, lessons, quizzes, guides, scholarships, Vandana and local Naam Jaap |
| Family | Vihara suggestions, follows, claims, venue checks, private guest management, unlisted access and invite rotation |
| Account | Inbox, preferences, device registration and removal, support, reports and moderator audit |

Run `npm run check`, `npm run build:test` and `npm test` from frontend with Chrome installed. The connected suite intercepts all network requests and exercises registration, verification, concurrent expiry, disabled media, signed image upload, quiz answers, offline reading, withdrawal and sign-out. Run `EXPO_PUBLIC_DEMO=true npx expo export --platform web` and `npm run test:demo` for the separate preview regression suite. Rebuild with the proper production API URL before distributing. See [remaining work](release-tasks.md).

## Pull request checks

The [Expo workflow](../.github/workflows/expo-check.yml) runs on frontend pull requests or manual dispatch with read-only repository permission. It uses a locked npm install, TypeScript checks, three platform exports, the simulated connected suite and the original bilingual preview. Its /v1 base URL is for local browser interception. It does not distribute native bundles or use production credentials. Run device and provider checks separately.

Verified EAS project `@devkush99/namo-budh` uses the slug `namo-budh`. Keep the owner and project ID in app.json aligned with EAS. The iOS bundle and Android package IDs stay unchanged.
