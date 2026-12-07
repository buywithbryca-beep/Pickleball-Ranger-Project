# Frontend verification

The portable frontend was checked on December 7, 2026 with Node.js 22 and pnpm 11.25.0.

`pnpm typecheck` passed. `pnpm test` passed all 31 contact, vCard, consent, validation, and mocked transport tests. No test used a live production API, database, Twilio sender, or KDABRA engine.

`pnpm build` produced complete static HTML for all 17 application routes plus a 404 page. An independent execution of `scripts/serve.mjs` returned HTTP 200 with meaningful page content and titles for every declared route, and HTTP 404 for an unknown route. Hero video, card artwork, photo, robots, and sitemap assets were available. Preview answered HTTP requests and `/manus-routes.json` returned 17 routes.

The actual JPEG derived from Sam’s supplied portrait was embedded into a vCard and parsed back to the supplied name and E.164 telephone number. Production URL configuration was temporarily checked using example.com, then the build was restored to unconfigured frontend mode. Canonicals, approved social links, sitemap, and workspace noindex behaved correctly during that test. No example.com configuration is saved as a production setting.

Every frontend environment variable used in the source is documented in `.env.example`. API access is explicitly off by default. Mock tests prove that disconnected operations and protected calls without a token do not call the transport, and that unverified response states are not accepted as success.

Vite reported a non-blocking bundle-size warning: the initial bundled JavaScript is about 515 KB before compression, about 151 KB gzip. A future route-splitting pass can reduce initial loading for recipient pages; this warning is not a failed build.

The initial build was checked without browser automation. For the subsequent architecture correction, the owner explicitly requested the actual standalone mobile card; rendered mobile screenshots and interaction checks were then performed as documented below. Real handset QR/vCard/installation testing, external host deployment, and production service integration remain unperformed. In particular, confirm the native Canva PNG export against Bryan’s final design: the supplied PPTX was rasterized without redesign and re-exported with its original GFS Didot and Lato fonts installed.

Production inputs still required are the final public site/contact URLs, verified social links, approved KDABRA workspace URL, existing API gateway and real auth adapter, approved privacy/consent copy, and Claude’s existing-service connections. Until then, SMS, durable storage, OCR, account permissions, follow-up scheduling, and KDABRA analysis remain unavailable, as indicated by the interface.

The read-only requirements trace found three integration edge cases, now corrected: unchanged retries retain the full request snapshot and key; lead receipts do not request connection-status endpoints; and server authentication rejection does not assert that an image was never uploaded. Focused snapshot tests cover unchanged retries and changed contact/email input.

## Final artwork rendering

The final card rasters were re-exported after installing the exact GFS Didot and Lato font families referenced by the supplied PowerPoint. They preserve its original layout and graphics, with no new photograph or branding redesign. Runtime font installation is not required because these are static PNG assets. A native Canva PNG export remains the authoritative reference for a final pixel-level comparison.

## Standalone card review checkpoint

`/card` now uses a dedicated component outside the public website layout, with live accessible controls over the unchanged Canva background and original supplied photograph. Its fonts are self-hosted GFS Didot and Lato with license files. The display-only portrait crop is `(0, 740, 944, 1733)` from the untouched original image, removing black borders and empty headroom without retouching or generation. The original source remains byte-identical.

Typecheck, all 31 unit tests, and the production build passed again. The build now emits 19 application routes plus the 404 page, adding `/connect` and `/intelligence` aliases. Independent static requests verified successful HTML, noindex card metadata, exactly one card manifest link, manifest/worker/font MIME types, synchronized route manifest, injected build bundle precache URLs, and a genuine unknown-route 404.

The user-requested Chromium mobile capture passed at **390×844** and **320×568**. Both have zero horizontal/vertical document overflow, exactly eight icon shortcuts, no visible shortcut captions, no navigation/header/footer, and one entry field on the default card screen. Verified full-screen black/white QR, editable extracted name/phone confirmation, scan/import chooser, photo-bearing vCard download, `/` website and `/intelligence` shortcuts, and no owner-tool links on `/connect`. No page runtime errors occurred. Screenshots are actual application renders, not generated mockups. Structured measurements are in `mobile-card-checks.json`; `scripts/verify-mobile-card.py` is an optional local development check, not a production dependency.

First successful online installation precached emitted JS/CSS, public card media/fonts and the static shell. A simulated offline launch of `/card/?review=offline` remained styled and interactive, including the QR overlay. Cache inspection found no API, recipient, or intelligence responses. A read-only source review identified missing first-install bundles and noncanonical offline navigation in the initial worker; both were corrected and rechecked.

These checks do **not** prove handset installation, native Web Share support, camera permissions, real camera QR scanning, production OCR/SMS/storage/auth, external hosting, or private KDABRA access. The displayed QR uses a development-origin fallback until final public URLs are configured; do not distribute it as a production contact card. Website one-page conversion and the four architectural typography directions remain staged after the owner's card review.

## Architectural website typography checkpoint

The subsequent website request is implemented separately from the card: one-page `/`, retained dedicated service/funnel routes, and noindex `/design/typography` with four upright font/weight/spacing/composition directions. The original hero film, background poster, thumbnails, card image assets and Sam photograph remain local and unchanged. The requested sentence, decorative website link arrows and italicized second heading lines were removed.

`pnpm typecheck`, all **37** unit/source-render tests, and the production build passed. Six added website tests cover one-page sections/links, actual supplied hero references, no rejected copy/italic headings/arrow link icons on representative public routes, four direction classes/families, accessible review states, local fonts/licenses, and card/recipient/intelligence isolation. The build emits **20** application routes plus 404.

Independent HTTP checks verified content-bearing `/`, review, service/funnel, card/recipient/intelligence routes, all four font binaries with `font/ttf`, the 20-route JSON manifest, review noindex metadata, and genuine 404 behavior. Homepage fragment targets resolve to actual section IDs. Git comparison confirms the card component/stylesheet/background/portrait/card fonts/manifest/worker source and recipient/workspace source remain unchanged from a476a36.

Read-only code review found two concrete issues: reduced-motion mode offered hidden video playback, and review footer links left the selected direction. The playback control is now suppressed when reduced motion is requested (including preference changes), and footer section links stay within the current homepage/review document. Local font-metric checks identified and corrected a narrow-phone Swiss headline width; all four longest headline lines fit the 320px content width by their actual font metrics.

No browser automation or screenshots were used for this website stage. The live design-review UI is provided for the owner's visual choice; actual browser/device layout and interactive selection still require user review. These source/HTTP checks do not prove production integrations, handset installation, external host publication or real messaging. No hosting publication or backend/backup-workflow changes are included.

## Supplied-layout correction checkpoint

The latest attached-layout correction replaces the four-type-direction UI. Root `/` uses `ReferenceWebsite`: horizontal header, original Sam portrait on the left, right-side headline/actions, four service columns, three property-search images and retained Calgary notes. Prior homepage sections 02, 04 and 05 are absent, as are their broken anchor links. No equivalent large sections were reintroduced. The old review bookmark now resolves to the current layout without review/internal notes.

All **37** tests and TypeScript checks passed after updating the six website tests to the current requirements. A read-only source review identified the initial category row's misleading listing labels; they were corrected to “Explore Properties” and “Request Listings”. No fake inventory data or appointment confirmations are shown. The representative photos are local with documented Unsplash sources/license, and are not represented as actual Sam/Calgary listings.

Because the owner reported a mismatch with the attached design, the corrected actual page was rendered and checked at **1440×1000**, **390×844**, and **320×700**. All have four service entries, three property-search cards, no removed sections/anchors, no typography-review controls, no document horizontal overflow, and no browser runtime errors. Header consultation opens the correct dialog with Sam's verified phone/email; category cards open the correct property enquiry. The initial browser check used an overly narrow image-button accessible-name selector; its selector was corrected and all three viewports passed. Source tests and screenshots are of the actual page, not generated mockups. The user's attachment was not reopened with the file-reading tool.

The original Sam photo/card media, card stylesheet/component/manifest/worker, and recipient/intelligence source remain unchanged. No production service, external host publication or integration test is claimed.

Production build passed with all 20 application routes plus a separate 404. The independently served build returned HTTP 200 for all 20 routes, correct homepage service/property counts and working fragment targets, a noindex legacy review URL, and an actual HTTP 404 for unknown paths. Preview root readiness returned HTTP 200. Git confirmed the card/recipient/intelligence components and card PWA files were unchanged in this correction.

## Website portrait compositing correction

After the owner reported the bad photo blend, the homepage switched to a true-alpha PNG and removed all portrait CSS masks. Local source/output comparison confirms the 944×993 PNG has **exactly the same RGB pixels** as the original card portrait; only alpha differs. Studio-corner samples are transparent and the suit sample is fully opaque. No source/card image was overwritten.

Actual rendered desktop (1440×1000), mobile (390×844), and narrow mobile (320×700) hero checks passed: cutout loaded, image and container masks both `none`, fit `contain`, and no document horizontal overflow. The desktop/mobile actual renders were visually inspected to confirm the large grey block is gone and Sam is not faded into the skyline. TypeScript, all **38 tests**, production build, and whitespace checks passed. The added regression test covers the local PNG and absence of mask-image declarations. The PNG is a bundled static asset; no production service or publication is involved.

## Original-photo panel — supersedes the rejected cutout

The owner rejected the preceding cutout. The current page uses the original `sam-card-portrait.webp` in a separate opaque panel; the extraction PNG and preparation script are removed. At actual 1440×1000, 390×844 and 320×700 renders, the image loaded with opacity 1, normal blend mode, and no image/container masks. Desktop photo/copy panels do not overlap; mobile places the intact photo below copy without overlap. No horizontal document overflow. Actual desktop and mobile results were visually inspected. Typecheck, all 38 tests and production build passed. Original/card image and component files remain unchanged. These are technical checks, not a claim of owner visual approval.

## Supplied hero, Midnight Steel property row and script pairing

The new supplied video and reference PNG were preserved byte-for-byte. The attached PNG was not reopened; the displayed reference guided the type pairing. The video was checked separately for existing designed content, then used intact without a duplicate portrait, header or visible headline. Full decode and source hash equality passed.

Typecheck, all **39 tests** and production build passed. Actual page checks at 1440×1000, 390×844 and 320×700 confirmed full 16:9 uncropped hero, local loaded script font, Midnight Steel property background, exact combined Calgary heading, four services, three property cards, removed sections absent, no document horizontal overflow, and no runtime errors. Consultation/property dialogs and mobile navigation work. Actual desktop page and mobile property section were visually inspected; the attachment itself was not reopened. Full-page mobile screenshots can show lazy images before they enter the viewport; the live images load on scroll.

Actual non-reduced playback verified the supplied video is muted, not looping, reaches playable readyState 4, and supports pause/play/end/replay. A read-only source review identified a hidden focus-restoration target when opening a consultation from the mobile menu. The trigger now focuses the visible menu summary before closing; a focused browser check confirmed correct restoration on dialog close.

The root's earlier portrait CSS and extraction/panel treatments are no longer used. Original source/card media and card/recipient/intelligence components remain unchanged. All new fonts/media are local static files with provenance/license documentation. No production service integration, provider or hosting publication is claimed.

## Final approved animated card — December 7, 2026

The final card instruction supersedes all older eight-icon/PPTX card reviews. The exact approved MP4 SHA-256 is `65da4551ec72df75ba3ac825cb86f6fd879d2a91f33374dd483413eeb2e26e3e`; the complete final-frame JPEG SHA-256 is `0619daf415997b1aa6245d7285744c24f7a306e64c2d6d7774d6aa83a703e691`. No photograph, colour, type, icon or layout in these assets was redesigned. Source comparison confirms `Home.tsx`, `reference-website.css`, complete website hero media and script font unchanged from d47cb6c.

TypeScript, all **45 unit/source-render/contract tests**, production build, whitespace checks and independent HTTP checks passed. All **20 application routes** returned content-bearing HTML; an unknown route returned 404. MP4/JPEG/manifest content types, one application-owned manifest link, `viewport-fit=cover`, emitted bundle precache and private/API/Authorization exclusions were checked. No production API/database/Twilio/KDABRA call was used.

Actual Chromium and WebKit mobile-engine renders passed at **390×844**, **320×568**, **412×915** and landscape **844×390**. The card remains exactly 9:16, contained without horizontal or vertical document overflow, with no website header/nav/footer and exactly four original footer hotspots. Phone/email invisible targets exceed 24px high at tested portrait widths and remain distinct. Resting entry text clips before the separate send-arrow space; its DOM placeholder is exactly “Enter your name and phone number”. The actual Chromium 390px and WebKit 320px screenshots were visually inspected, not generated as mockups.

Both engines decoded and played the real approved MP4 at 5×, muted and inline, nonlooping, then showed the exact final frame. A real showing hotspot worked during the intro, and an immediate touchscreen tap skipped it. Reduced motion and aborted media requests showed the static final artwork. WebKit initially reset the live muted property while initializing media despite the HTML attribute; live mute/zero volume are now enforced at setup, metadata, play and volume-change events. The affected WebKit checks and a focused Chromium mute/skip regression passed. A short-intro locator test was corrected to use an immediate touchscreen tap instead of a stability wait that outlasted playback.

The real white fullscreen QR screenshot decoded with OpenCV to the test origin plus `/connect`; it was not the decorative art glyph. This establishes machine decoding of the rendered QR, not bright/low-light physical camera scanning. The overlay has black QR modules, four-module quiet zone and a simple close control with no background artwork. The test-origin QR is not a distributable custom-domain QR.

Entry expansion/focus, invalid-number error, extracted Michael/+14035550123 candidate, editable review, optional notes and edited-note preservation, separate storage/SMS opt-ins and truthful disconnected results passed. A simulated visualViewport height of 420px kept the expanded field within the visible area; viewport resize/scroll events preserved confirmation-input focus after stable close callbacks were added. This does **not** establish physical iOS/Android keyboard behavior or iOS input zoom.

Real browser download and local incoming .vcf import passed in both engines. Downloaded and stub-shared vCards contained Sam’s name, phone, email, REALTOR title and current-origin website, no invented brokerage; decoded PHOTO bytes exactly matched the original supplied `sam-vcard.jpg`. Controlled native-share API stubs verified the share call and rejected-share direct-download fallback. These do **not** establish actual iOS/Android share-sheet support or successful OS contact import.

Website and Listings controls opened the unchanged `/` and `/#listings` destinations. `/connect` retained Save Contact as primary and had no owner/private tool links. Manifest display/start/scope were `standalone`, `/card`, `/card`. After an online worker install, simulated offline `/card/?review=offline` retained full styling, loaded the unaltered final JPEG, opened a real QR and downloaded the photo-bearing vCard. Cache inspection found emitted bundles and final artwork, but no MP4 animation, API, recipient or intelligence response. Offline animation is intentionally unavailable; the static fallback works subject to browser cache retention.

Optional reproducible QA is `scripts/verify-mobile-card.py`; Python Playwright/Chromium/WebKit/OpenCV are sandbox development dependencies, not app runtime. Remaining launch checks are physical iPhone Safari/Android Chrome, home-screen installation/safe areas/keyboard, actual share/contact import and camera QR scanning, selected external-host media delivery, confirmed custom-domain QR/vCard links, and Claude’s existing-service integrations. No frontend test proves production SMS delivery, durable storage, auth, permissions or KDABRA operation.

## Original-speed correction — latest owner feedback

The owner rejected the fast-forwarded animation. `MobileCard` now explicitly uses original `playbackRate = 1`, preserving the complete approximately ten-second film. The 2.5-second cutoff was replaced with a 15-second stalled-playback guard. Tap-to-skip, immediate controls, once-only muted inline playback, reduced-motion/static fallback and all original artwork remain unchanged. Current README, handoff, deployment/provenance notes and optional QA now reflect normal speed; preceding 5× evidence is historical, not a setting to restore.

Typecheck, all **46 tests** and the production build passed. A focused Chromium check confirmed normal time progression from 0.37s to 3.59s over a 3.2-second wait, playback remaining visible beyond the old cutoff, natural end at 10.026667s, static final hold, tap-to-skip and a live showing hotspot. WebKit reported 1× and muted but stalled near 0.17s at readyState 2 despite a fully buffered file; that result is not claimed as a pass. Physical Safari acceptance remains required. The approved MP4 is still byte-identical; no artwork, public website, backend, provider or environment variable was changed.

A temporary QA-only audio-free stream progressed normally in the same WebKit engine, isolating the sandbox's audio/media path as the diagnostic difference. That derivative was never added to the application or deployed. The approved original MP4, including its audio track, remains intact and plays muted. Do not treat this sandbox diagnostic as a physical iPhone Safari pass.

## Listings to landing-page top and hero autoplay — December 7, 2026

The owner's latest request supersedes the earlier `/#listings` destination. The card's existing Listings hotspot now opens `/` or the approved website URL without a property-section fragment. The existing complete supplied hero retains autoplay, muted and inline attributes; its live mute state is also set before programmatic autoplay. Reduced-motion, browser playback refusal, pause/play/replay and media-failure behavior remain in place. No approved media, card playback speed, homepage layout, backend integration, provider or environment variable changed.

Typecheck, all **47 tests** and the production build passed. Focused actual Chromium checks at **390×844** mobile emulation and **1440×1000** desktop clicked Listings on `/card`, arrived at `/` with scrollY 0, and observed the hero advancing past 0.3 seconds without pressing Play. In both cases the hero was playing, muted, inline, autoplay-enabled and at 1× speed, with no page runtime errors. A separate reduced-motion context remained paused with no hidden Pause control. Git comparison confirms the approved card MP4/JPEG, complete supplied hero MP4, `Home.tsx` and `reference-website.css` are unchanged. These are browser-emulation checks, not physical handset tests.
