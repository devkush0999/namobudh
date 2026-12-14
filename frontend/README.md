# Namo Budha frontend

The app uses 107 layouts from [the Namo Budha Stitch project](https://stitch.google.com/projects/15688990334992189301). The 98 mobile layouts include four versions of Home. H01D is the default. W01 through W09 are desktop layouts. See [the screen inventory](../research/phase-1/screens.csv) for product intent.

## Run locally

Use Node 24 LTS and npm. Run `npm ci` from this directory on a fresh checkout.

| Command | Result |
| --- | --- |
| `npm run dev` | Browser preview with live updates |
| `npm run build` | Strict TypeScript check, offline dist/index.html and native-ui.js for Metro |
| `npm test` | Test the last build in headless Google Chrome. Build first. |
| `npm start` | Rebuild the interface and open the Expo development server |
| `npm run android` or `npm run ios` | Rebuild and start the platform preview |
| `npm run export` | Generate both Metro bundles under dist/mobile |

The browser can open dist/index.html directly. The Expo shell renders the same bundled HTML, fonts, icons, artwork and TypeScript in a WebView. It provides safe areas, local state storage, Android back handling and native sharing. Rebuild before testing web source changes in Expo. Platform exports are JavaScript bundles. Installation packages require a separate signed build.

## Review

- Switch between Marathi and English in the Home header or Profile → Language. Alt+L also toggles language.
- Open Profile → All 107 screens or press Alt+K. Direct links use a hash such as #JP01, #ED01, #CM01, #BL01 or #W01.
- Use sample data only. Demo verification uses 482916. The staff form is a UI simulation. Direct routes are available for review.
- Test a local event via Community → Add → Preview → Submit. Review it from Profile → Village moderation and check Village events. Business submissions use the same moderation screen.
- Browser tests cover both languages, images, internal links, page width, and selected interactions. Representative screenshots are written to dist. They do not measure pixel differences against reference screenshots.

## Implementation

The HTML fragments under src/screens preserve the exported classes. The mounted fragment is selected from the bundled route list. User values are assigned through textContent and input properties. Keep data-link, data-action and data-field identifiers stable when editing a template. src/ui.ts owns common rendering and translation utilities. src/practice.ts, village.ts, discovery.ts, forms.ts and actions.ts bind interactions. Local images and font licenses live in src.

## Demo boundaries

No API, account creation, enforcement of roles, remote publishing, SMS delivery, background alarms, real calls or multi-device synchronisation. Staff, guest, educational and moderation content includes sample records. Several cards reuse a single example detail view. QR illustrations, printed notices and shared route references are previews. External resource and direction links require internet access.

Practice history, preferences, demo decisions and some drafts persist locally without encryption. Selected images last for the current session. Use Profile → Account and privacy → Delete to reset local demo state. Before release, verify both languages on devices, review source text and Marathi line breaks, test assistive technology and replace demo storage and permissions with the intended product services.
