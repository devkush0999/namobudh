# Namo Budha website

Use Node 24, npm ci and npm run dev from this directory. English lives at / and Marathi at /mr/. The Expo app is independent.

## Publishing an article

1. Copy an existing pair of Markdown files in src/posts/en and src/posts/mr. Use the same new lowercase slug in both directories. Keep existing published slugs stable.
2. Give each version its own title and description. Choose teachings, babasaheb or community. Use a quoted ISO date with +05:30 for India. Add a licensed JPEG to public/images and put its filename without the extension in image.
3. Use draft: true on both versions during review. Verify sources and obtain permission before mentioning local people or sharing contact information. Use Markdown headings starting at level two.
4. Remove the draft flags together. Run npm test with desktop Chrome installed. Build and deploy after the publication time. Future posts require a fresh build once their date arrives. There is no scheduled posting service.

The home carousel links to three-breaths and village-book-exchange. Update those links before retiring either slug. Update the default topic list in src/site.ts and the schema in src/content.config.ts together.

## Deployment

Use website as the base directory when deploying from the parent repo. Build with npm run build and publish dist. Set SITE_URL to the public HTTPS origin without a path. The default uses the Netlify URL environment variable if available, then localhost for development. Inspect canonical links, /sitemap.xml, /robots.txt, /feed.xml and /mr/feed.xml on the public host. Submit the sitemap after verifying domain ownership.

Get involved defaults to local message preparation. To collect offers on Netlify, enable form detection, set PUBLIC_FORMS=netlify and redeploy. Confirm the volunteer form appears in the host dashboard and test a submission with fictional details. Configure restricted inbox access, notification recipients and retention before launch. Other hosts need an actual form handler. Never put private tokens in PUBLIC_ variables.

The dawn and lotus pictures are generated illustrations. Other images come from the app design assets and should be checked for public reuse before launch. They do not document real participants or events. The public site has no admin credentials, payment collection, tracking or private API. A future /admin can publish to the same content structure through an authenticated service.

