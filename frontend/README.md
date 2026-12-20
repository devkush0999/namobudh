# Namo Budha · Expo frontend

The default app connects to the Go API using Redux Saga. Follow [the setup guide](../docs/mobile-api-integration.md) and [release checklist](../docs/release-tasks.md). The original preview remains available with EXPO_PUBLIC_DEMO=true.

The 107 preview screen components correspond to the [Stitch project](https://stitch.google.com/projects/15688990334992189301) and the [screen inventory](../research/phase-1/screens.csv). Home uses H01D. Three earlier home variants remain available for comparison. The nine staff layouts use stacked cards and a horizontal menu for phones.

## Local development

Use Node 24 LTS. Run these commands in this directory.

| Command | Purpose |
| --- | --- |
| npm ci | Install locked dependencies |
| npm start | Start the Expo development server |
| npm run android | Open the Android preview |
| npm run ios | Open the iOS preview on macOS |
| npm run web | Preview the same components with React Native Web |
| npm run check | Strict TypeScript checks |
| npm run build | Type check and generate Android, iOS and web exports |
| npm run build:test | Build a same-origin web bundle for the connected tests |
| npm test | Test this bundle in Chrome with simulated API and Cloudinary |
| npm run test:demo | Run the original checks after exporting with EXPO_PUBLIC_DEMO=true |

The exports are Metro bundles. Signed APK and IPA packages require separate builds. Use a compatible Expo Go version or Expo development build. For connected development configure the API base in frontend/.env. Provider secrets belong on the server.

## Explore the optional demo

- Tap EN or मराठी on Home to change language. Long press the wordmark or open Profile → All 107 screens to browse routes. On web, open a route directly with a hash such as #VB01.
- Try Chanting → Three Refuges → Start. Tap the counter, undo, pause, resume and finish. History shows local sessions from the last seven days.
- Use Education to explore the three short Dhamma lessons, reader settings, quiz and study guides.
- Create an event or business listing, preview it and submit it for local review. Under Profile → Village moderation, approve the corresponding item. Open Village events or Business to see the local entry.
- From Profile, try the email sign-in or account creation, Google or Apple preview, or Indian mobile number and OTP. Use sample details. Demo OTP is 482916. To clear the demo, go to Profile → Account and privacy → Delete and confirm.

## Demo architecture and boundaries

The entry point is index.tsx. src/routes.ts maps stable route IDs to named screens under src/features. See [mobile structure and polish log](../docs/mobile-structure.md). src/controls.tsx and src/components.tsx contain shared React Native components. src/model.ts owns the local state model, field definitions and language helpers. src/actions.ts binds navigation, validation and demo actions. src/content.ts resolves dynamic labels and list filters. Screen action, field and link numbers are local to their screen and should stay stable when editing layouts.

Each community post, business and village event has a local ID. Use the owner view to edit drafts and submitted records. Open a card to join or leave events, comment on posts or send business enquiries. Open the owner's business card to reply. Village moderation works on the same device. These interactions exercise multiple roles with one local profile.

Redux Toolkit holds shared app state. Redux Saga restores and serializes writes to AsyncStorage. Local records, compressed listing photos, practice sessions and preferences are stored without encryption. Use fictional data. Authentication, staff and some directory flows use samples. There is no server, multi-device sync or real message delivery.

Chanting uses system speech synthesis. Voice availability depends on installed languages. The three Babasaheb reading guides link to external PDFs that require internet access. Native reminders cover daily practice, a weekly reminder and selected sample events. Web stores the preference only. Rebuild the native app with the notifications plugin before testing permission denial, mute and delivery on phones.

Run npm run build followed by npm test. The Chrome suite covers both languages, reading, practice, local moderation, event participation, enquiries and state after reload. Verify layout, accessibility, back navigation and photo permissions on Android and iOS before release.
