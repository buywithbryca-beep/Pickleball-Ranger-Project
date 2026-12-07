# Deployment guide

## Deployment model

Sam Wolves is a **portable static frontend**, not a provisioned production service stack. React 19 + Vite 6 + TypeScript build to `dist/`; `tsx scripts/prerender.tsx` uses React SSR at build time to emit HTML for all supported routes. SSR here is prerendering—not a request-time backend.

The owner-selected independent repository is [buywithbryca-beep/Pickleball-Ranger-Project](https://github.com/buywithbryca-beep/Pickleball-Ranger-Project). Its name is a pre-existing user selection; the application at its root is Sam Wolves. The portable scaffold and original assets have been synchronized to this repository; the completed frontend is delivered in the final source commit. No external hosting deployment or live domain is claimed. Do not repurpose or modify the RoyalSTR or TENouttaTEN repositories.

Use Node.js 22 or later and **pnpm 11.25.0**, pinned in `package.json`. Keep `pnpm-lock.yaml` committed. Deploy from the project root.

## 1. Prepare and validate

```bash
git clone https://github.com/buywithbryca-beep/Pickleball-Ranger-Project.git
cd Pickleball-Ranger-Project

# Corepack setup, when available:
corepack enable
corepack prepare pnpm@11.25.0 --activate
# Alternative if Corepack is unavailable:
# npm install --global pnpm@11.25.0

pnpm --version                         # expected: 11.25.0
cp .env.example .env.local             # populate approved public values
pnpm install --frozen-lockfile
pnpm typecheck
pnpm test
pnpm build
PORT=3000 pnpm start
```

The build command runs TypeScript checking, Vite, and the prerender script. Publish **`dist/`**, not `src/`, `public/` alone, or the development server. The Node static server entry point is `scripts/serve.mjs`; it honors runtime `PORT` and serves the built output. Do not use `vite dev` as the production service.

The frontend typecheck, mocked unit tests, build, and independent static-route HTTP checks passed locally. See docs/VERIFICATION.md. External host behavior and handset interactions still require launch verification.

## 2. Set public build-time configuration

All eight variables below are public and compiled into the output. Set them **before** `pnpm build`; changing them requires a fresh build and deployment, including when deploying a Docker image.

| Variable | Production setting |
| --- | --- |
| `VITE_PUBLIC_SITE_URL` | Approved absolute public origin, e.g. the owner’s final HTTPS domain, without trailing slash |
| `VITE_PUBLIC_CONTACT_URL` | Approved absolute public `/connect` URL for the QR, share links, and future introductory SMS |
| `VITE_KDABRA_URL` | Approved existing KDABRA destination; blank keeps the local preview destination |
| `VITE_INSTAGRAM_URL` | Verified Sam Instagram profile URL; blank disables it |
| `VITE_YOUTUBE_URL` | Verified Sam YouTube channel URL; blank disables it |
| `VITE_FACEBOOK_URL` | Verified Sam Facebook profile/page URL; blank disables it |
| `VITE_API_BASE_URL` | Future RoyalSTR API gateway base or explicitly supported same-origin API path; blank while disconnected |
| `VITE_ENABLE_API` | `false` until Claude verifies the existing-service integration |

Final URLs and social profiles are launch inputs still required from the owner. Do not substitute guessed accounts. A blank public URL may use the current origin as a local-preview fallback; that does not establish the final URL or make a development QR suitable for distribution.

**Secrets never belong here.** Supabase service-role keys, Twilio credentials, webhook signing secrets, database credentials, and private KDABRA keys belong only in the future backend’s secret manager. They are not required to deploy this static shell. `PORT` is a runtime server setting, not a `VITE_` variable.

## 3. Vercel: static deployment

1. Create a new Vercel project and import `buywithbryca-beep/Pickleball-Ranger-Project` after source synchronization is confirmed.
2. Set the root directory to the folder containing this `package.json`.
3. Select the **Vite** framework preset and Node.js **22.x** or a compatible newer supported version.
4. Set **Install Command** to `pnpm install --frozen-lockfile`, **Build Command** to `pnpm build`, and **Output Directory** to `dist`.
5. Ensure the build uses pnpm **11.25.0** from the committed `packageManager` pin. If the platform does not activate that version, use this explicit install command: `npm install --global pnpm@11.25.0 && pnpm install --frozen-lockfile`. Confirm the version in the build log.
6. Set the public `VITE_` values for the intended environment. Keep `VITE_ENABLE_API=false` for the static launch.
7. Keep the project’s `vercel.json` with **`"cleanUrls": true`**. Do not add a blanket rewrite to `/index.html`.
8. Deploy, connect the approved domain, and redeploy if public URL variables change.

Vercel serves the static output; there is no start command or `PORT` setting for this deployment type. Prerendered paths must resolve directly, and missing paths must retain an HTTP 404 response. Do not add serverless API routes merely to make disconnected UI appear successful.

## 4. Render: Static Site

1. Create **New → Static Site**, not a Web Service, and connect `buywithbryca-beep/Pickleball-Ranger-Project`.
2. Select the intended branch and root directory containing `package.json`.
3. Set **Build Command** exactly to:

   ```bash
   pnpm install --frozen-lockfile && pnpm build
   ```

4. Set **Publish Directory** to `dist`.
5. Configure Node.js 22 or later using Render’s supported runtime version setting, and ensure the package-manager pin resolves to pnpm 11.25.0. If the build image lacks it, establish the pinned pnpm version in the build environment before running the command above; verify the build log rather than silently accepting a different version.
6. Set all approved public `VITE_` variables before building. No backend secrets are needed.
7. Do not add the usual SPA `/* → /index.html` rewrite: the prerendered routes are static files, and a catch-all would turn unknown paths into false HTTP 200 responses.
8. Deploy and test direct route access, refresh, static assets, and unknown-path status on the assigned Render URL. Add the final domain and rebuild with the final public URLs.

A Render Static Site needs no start command and no `PORT`. If choosing a Render **Web Service** instead, use `pnpm start` after the same build and let the service supply `PORT`; that is a different hosting mode, not the recommended Static Site configuration.

## 5. Railway: Docker deployment

1. Create a new Railway project and service from `buywithbryca-beep/Pickleball-Ranger-Project`.
2. Use the repository **`Dockerfile`** as the build source. It builds `dist/` and runs the static Node server; do not replace it with a Vite development command.
3. Set the eight public `VITE_` values as service variables before the image is built. The Dockerfile declares a build `ARG` for each listed value; verify the build receives them. They must be present during the image build, not merely added to the running container afterward.
4. Keep `VITE_ENABLE_API=false` until the integration is verified. Never pass private credentials as frontend build arguments.
5. Let Railway provide **`PORT`**. The server listens using that value; do not hard-code the service to a different port. Enable Railway’s public networking/domain for this service.
6. Deploy, inspect the build and startup logs, then run the route and asset checks below.
7. After connecting the final domain, update the public site/contact values and rebuild the image.

For a locally built image, pass the same public values explicitly:

```bash
docker build -t samwolves \
  --build-arg VITE_PUBLIC_SITE_URL="$VITE_PUBLIC_SITE_URL" \
  --build-arg VITE_PUBLIC_CONTACT_URL="$VITE_PUBLIC_CONTACT_URL" \
  --build-arg VITE_KDABRA_URL="$VITE_KDABRA_URL" \
  --build-arg VITE_INSTAGRAM_URL="$VITE_INSTAGRAM_URL" \
  --build-arg VITE_YOUTUBE_URL="$VITE_YOUTUBE_URL" \
  --build-arg VITE_FACEBOOK_URL="$VITE_FACEBOOK_URL" \
  --build-arg VITE_API_BASE_URL="$VITE_API_BASE_URL" \
  --build-arg VITE_ENABLE_API=false .
docker run --rm -e PORT=3000 -p 3000:3000 samwolves
```

## 6. Production acceptance checklist

Use the deployed origin in place of `https://YOUR_APPROVED_DOMAIN`:

```bash
curl -I https://YOUR_APPROVED_DOMAIN/
curl -I https://YOUR_APPROVED_DOMAIN/card
curl -I https://YOUR_APPROVED_DOMAIN/connect
curl -I https://YOUR_APPROVED_DOMAIN/landing/short-term-rentals
curl -I https://YOUR_APPROVED_DOMAIN/workspace/contacts
curl -I https://YOUR_APPROVED_DOMAIN/media/card-porcelain.png
curl -I https://YOUR_APPROVED_DOMAIN/not-a-real-route
```

Known routes and assets should return success; the last request must return **404**, not a successful homepage fallback. Also verify `/buy`, `/sell`, `/invest`, `/resources`, `/short-term-rentals`, `/about`, the remaining landing routes, `/workspace`, `/workspace/walkthrough`, and `/workspace/follow-ups` by direct navigation and refresh.

On real mobile devices, check QR scanning to the final public recipient URL, expandable QR readability, vCard download/share with photo and contact details, local vCard import/edit review, call/text links, hero/video loading, the standalone `/card` interface, keyboard/accessibility behavior, and missing social links remaining disabled. Test in a private session with no existing local data. Confirm that the workspace remains visibly a demo and that no UI claims successful SMS or server persistence while disconnected.

Before enabling API mode, Claude must separately verify auth, authorization, server consent checks, public rate limits, failure handling, and genuine delivery callbacks. Static route smoke tests do not validate those services.

## 7. Manus account suspension: what continues and what stops

| Capability | Independently deployed static build | Manus-dependent experience |
| --- | --- | --- |
| Public pages, media, original card | Continue on the chosen host while that host/domain remain active | A Manus-hosted site may stop |
| QR, contact export/import, call/text links, local drafts | Continue; drafting remains usable, but drafts are page-memory only and disappear on navigation/refresh | Manus Preview availability may stop |
| Editing, Preview, and publishing through Manus | Not required to serve already deployed static files | Stop or become unavailable under suspension |
| RoyalSTR APIs, Supabase auth/database/storage, KDABRA, Twilio | Currently disconnected; future continuity depends on the existing services’ hosting, accounts, keys, and billing—not on the builder | Do not assume these are provisioned or kept running by Manus |

Independence requires keeping the source, original assets, lockfile, deployment configuration, domain access, and external host access under the owner’s control. Deploying static files does not create SMS delivery, persistent contact storage, authentication, or a CRM. A browser draft is not a backed-up database record.

## Reference links

Official hosting references were consulted for these instructions:

- [Vite: Deploying a Static Site](https://vite.dev/guide/static-deploy)
- [Vercel: Vite](https://vercel.com/docs/frameworks/frontend/vite)
- [Railway: Dockerfiles](https://docs.railway.com/guides/dockerfiles)

Provider interfaces and available runtime versions can change. Use the committed build configuration, confirm the pinned tools in logs, and verify the deployed behavior before launch.

## Standalone `/card` home-screen installation

This remains independently deployable to Railway, Render, or Vercel with the instructions above. No Manus runtime API is required. Deploy on HTTPS with root-relative assets preserved. `pnpm build` writes the application-owned `card.webmanifest`, PNG icons, and a build-identified `card-sw.js` that precaches the emitted entry JS/CSS plus the public card shell/media/fonts. The Node server serves the manifest with `application/manifest+json`, fonts with their font MIME types, and worker/manifest with `no-cache`.

Open the production `/card` URL directly on the handset. On iPhone Safari, use Share → Add to Home Screen; on a supporting Android browser, use Install app or Add to Home screen. Launching the installed shortcut should open `/card`, not `/`. The narrow scope intentionally excludes `/connect`, `/`, and `/intelligence`. An installed shell is not authenticated access. Final handset installation and external-host behavior still require testing.

After one successful online installation, the public static card and photo-bearing vCard can work offline. `/card/` and query-string variations fall back to the canonical cached card shell. Offline mode does not deliver SMS, save contacts to a server, run OCR, open remote websites/social accounts, or access KDABRA. Only the public card shell/assets are cached; API/authorization-bearing requests and private/no-store responses are excluded. Future Claude integration must preserve that boundary.

If this workspace or builder account is suspended, an independently hosted `/card` and its home-screen installation continue while the external host/domain remain active. Manus Preview/editing stop; no existing RoyalSTR, Supabase, KDABRA or Twilio service is hosted inside this frontend.

## Website typography review route

The current build includes `/design/typography`, with direct static route output and a Vercel rewrite. It is a public design-review UI, not an access-controlled private screen; it has no production navigation link, is noindex, and is omitted from the sitemap. To review a specific direction use `?direction=01`, `02`, `03`, or `04`. The normal homepage has no design controls and uses provisional Swiss Modernist until the owner selects a direction.

All four website typefaces are self-hosted under `/fonts/`, with their licenses in `docs/fonts/`. Keep these assets in the deployed `dist/`; no external font CDN, provider key, paid service or new environment variable is required. Existing Railway/Render/Vercel instructions and account-suspension behavior are unchanged.

## Supplied-layout correction

The latest `/` follows the owner's attached composition, not the earlier typography review. `/design/typography` is now a legacy noindex alias to that layout, with no controls. Deploy the three added local `/media/property-*.jpg` search-category images along with all existing assets; source/license notes are committed. No environment variables or host settings change. Consultation/property requests reuse the existing disconnected lead adapter; they do not require or provision a booking/inventory provider.

## New supplied hero and script assets

The current website adds bundled `public/media/sam-wolves-hero.mp4` (4,529,294 bytes), its opening-frame JPEG poster, and `public/fonts/allison-regular.ttf` with its OFL license. These are ordinary committed static files; no CDN, provider API, Python dependency, backend or new environment variable. The full video is preserved and plays muted; the application adds real links/buttons, not another portrait. Existing Railway, Render and Vercel instructions remain valid. A separate deployment serves the committed media/font even if this builder workspace is unavailable.

## Final approved animated card deployment

Ship the committed `/media/digital-card-animated.mp4` (2,669,863 bytes) and `/media/digital-card-final.jpg` (82,957 bytes), with `/media/sam-vcard.jpg`, card icons, local fonts, manifest, worker and emitted bundles. The approved MP4 must remain byte-identical. The full final-frame JPEG is the reduced-motion/failure/offline presentation; the video is deliberately not precached. Opening motion preserves the original ten-second pace at 1× playback for two complete passes (about twenty seconds total), as requested; the earlier fast-forwarded intro was rejected. A 30-second stalled-playback safeguard permits both plays; explicit media failure falls back immediately. The typewriter also repeats for about twenty seconds, then holds its full static placeholder. The static server returns `video/mp4`; the asset has metadata before its media payload. Verify playback on real iOS Safari on the chosen host, including its HTTP media-delivery behavior.

No host or environment changes are required for this frontend revision. It can deploy to **Vercel Static**, **Render Static Site** or **Railway Docker**, as described above. Python Playwright/WebKit/Chromium/OpenCV are optional QA tools, not deployment dependencies. Keep production API mode off while Claude connects the existing services.

The card source preserves four original footer controls, not the superseded eight-icon reconstruction. Real QR uses `VITE_PUBLIC_CONTACT_URL` or the resolved deployment origin plus `/connect`; vCard uses `VITE_PUBLIC_SITE_URL` or the current origin. The printed `www.samwolves.com` is not proof of an approved/configured launch domain. Obtain the owner’s confirmation, set both public values before the production build, and verify QR scan/open and contact import on the final domain. No phone-camera bright/low-light scan, real OS share sheet or home-screen installation is established by engine emulation.

If this workspace/builder is suspended, its editing/Preview and potentially its Manus-hosted URL stop. The complete GitHub source and independently hosted static website/card do not require this builder. A previously cached card can still show its static artwork/QR and prepare its vCard offline, subject to browser cache retention; remote navigation and existing-service operations require their active hosts and network. No critical production backend logic is hosted by this frontend.
