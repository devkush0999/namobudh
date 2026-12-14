# Namo Budha · Expo frontend

The 107 React Native screen components correspond to the [Stitch project](https://stitch.google.com/projects/15688990334992189301) and the [screen inventory](../research/phase-1/screens.csv). Home uses H01D. Three earlier home variants remain available for comparison. The nine staff layouts use stacked cards and a horizontal menu for phones.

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
| npm test | Run Chrome against the latest web export after building |

The exports are Metro bundles. Signed APK and IPA packages require separate builds. Use a compatible Expo Go version or Expo development build. No backend, keys or environment file are required.

## Explore the app

- Tap EN or मराठी on Home to change language. Long press the wordmark or open Profile → All 107 screens to browse routes. On web, open a route directly with a hash such as #VB01.
- Try Chanting → Three Refuges → Start. Tap the counter, undo, pause, resume and finish. History shows local sessions from the last seven days.
- Use Education to explore the three short Dhamma lessons, reader settings, quiz and study guides.
- Create an event or business listing, preview it and submit it for local review. Under Profile → Village moderation, approve the corresponding item. Open Village events or Business to see the local entry.
- Use sample details only. Demo OTP is 482916. To clear the demo, go to Profile → Account and privacy → Delete and confirm.

## Architecture and boundaries

The entry point is index.tsx. src/routes.ts maps IDs to TSX screens. src/controls.tsx and src/components.tsx contain shared React Native components. src/model.ts owns the local state model, field definitions and language helpers. src/actions.ts binds navigation, validation and demo actions. src/content.ts resolves dynamic labels and list filters. Screen action, field and link numbers are local to their screen and should stay stable when editing layouts.

AsyncStorage persists language, practice history, some drafts, and demo choices locally without encryption. Selected photos last for the current session. The previous WebView demo used a separate storage key. Some lists, detail views, counts, administrative records, reminders and share references are sample data. OTP, identity checks, permissions, messaging, calls, background reminders, remote publishing and multi-device sync are simulated or unavailable. External websites require connectivity.

The smoke suite checks routes and selected interactions on the Expo web export. Review text wrapping, accessibility, device back behavior, camera roll permissions and layout fidelity on physical devices before release.
