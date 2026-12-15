# Namo Budha website

Use Node 24, npm ci and npm run dev from this directory. English lives at / and Marathi at /mr/. The Expo app is independent.

## Publishing an article

1. Copy an existing pair of Markdown files in src/posts/en and src/posts/mr. Use the same new lowercase slug in both directories. Keep existing published slugs stable.
2. Give each version its own title and description. Choose teachings, babasaheb or community. Use a quoted ISO date with +05:30 for India. Add a licensed JPEG to public/images and put its filename without the extension in image.
3. Use draft: true on both versions during review. Verify sources and obtain permission before mentioning local people or sharing contact information. Use Markdown headings starting at level two.
4. Remove the draft flags together. Run npm test with desktop Chrome installed. Build and deploy after the publication time. Future posts require a fresh build once their date arrives. There is no scheduled posting service.

The home carousel links to three-breaths and village-book-exchange. Update those links before retiring either slug. Update the default topic list in src/site.ts and the schema in src/content.config.ts together.

## Deployment

Use website as the base directory when deploying from the parent repo. Build with npm run build and publish dist. Set SITE_URL to the public HTTPS origin without a path. The default is https://namobudh.com. Inspect canonical links, /sitemap.xml, /robots.txt, /feed.xml and /mr/feed.xml on the public host. Submit the sitemap after verifying domain ownership.

Get involved defaults to local message preparation. To collect offers on Netlify, enable form detection, set PUBLIC_FORMS=netlify and redeploy. Confirm the volunteer form appears in the host dashboard and test a submission with fictional details. Configure restricted inbox access, notification recipients and retention before launch. Other hosts need an actual form handler. Never put private tokens in PUBLIC_ variables.

The dawn and lotus pictures are generated illustrations. Other images come from the app design assets and should be checked for public reuse before launch. They do not document real participants or events. The static site contains no editor credentials, payment collection or private API.


## Local editorial studio

Open /admin/ on the localhost development server. This route is provided by a development plugin and excluded from the static site. Keep the dev server bound to localhost. There is no deployed multi-user dashboard.

1. Choose one of ten starter briefs, enter your own, or paste search phrases to group them by feature. Word matching is a starting point. Keep phrases with the same reader question together. Check for an existing article before adding another slug. The starter ideas are hypotheses with no measured traffic volumes.
2. Add an original example, field notes and verified facts. The optional source URL is included as a reference. The generator does not fetch it. Never paste private data.
3. Use Prepare prompt and copy the response from Claude back to the JSON field. For direct API drafts, export ANTHROPIC_API_KEY and ANTHROPIC_MODEL in the terminal before npm run dev. Use a model ID available to your account. API generation sends the brief to Anthropic and uses credits. Never put these settings in client variables or Git.
4. Save unfinished drafts in the current browser on this machine. Browser storage is unencrypted. Review both languages, the example, primary sources, links and app destination. The editor only adds new slug pairs, with an AI assistance note. It never replaces existing files. Edit existing Markdown directly.
5. Run npm test before deployment. Check each published URL and both feeds. Use Search Console queries and qualified app opens to prioritise updates. Ranking cannot be guaranteed.

## Mobile handoff

Article metadata accepts feature values chanting, education, library, events and services. The website links to /app/?feature=library and equivalents, then sends namobudha://feature/library?lang=en on an explicit tap. Rebuild the Expo app with scheme support and verify both cold and warm opens on physical phones. Set PUBLIC_PLAY_STORE_URL and PUBLIC_APP_STORE_URL to verified live listings at build time when available. Until then the preview offers a link to volunteer.

The browser emits namo:app events with action, source pathname, feature and language. An open_attempt only measures a tap. No analytics provider is connected and no visitor identifier is stored. Confirm opens and installs separately using app-side attribution before reporting results.

## Existing domain and hosting

Use a dedicated HTTPS origin, either the root domain or a subdomain. Paths below a subdirectory need a base-path migration. The canonical origin defaults to https://namobudh.com. Set PUBLIC_CONTACT_EMAIL in the build shell for email handoff. Without it the default form prepares a local draft only. Set PUBLIC_GOOGLE_SITE_VERIFICATION if using the Search Console HTML tag. Run npm run release on a machine with Chrome and zip installed. This builds, tests, checks canonical origins and creates a static ZIP in releases. Upload just the contents of that ZIP to the confirmed web root. Back up any existing site first. Configure 404.html as the error page and enable directory indexes. Keep the project, keys and editor off the web root.

For ordinary static hosting, a public email enables a mailto handoff. Visitors must send the message in their email app. There is no automatic subscription database. Leave PUBLIC_FORMS unset unless hosting on a configured Netlify Forms site.

After deployment check HTTPS redirects, /robots.txt, /sitemap.xml, /mr/, /app/ and an unknown URL. Submit the sitemap in the verified Search Console property. Import the Queries CSV with English headers in /admin/ on localhost to see totals for the loaded rows and group selected phrases. Imports stay in browser memory. No external analytics script is installed.
