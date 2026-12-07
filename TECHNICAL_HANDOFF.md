# Technical handoff to Claude

## Scope and current boundary

Sam Wolves is a React 19 + Vite 6 + TypeScript frontend using pnpm 11.25.0. `pnpm build` produces prerendered static HTML and assets in `dist/`; React SSR is executed at build time through `tsx`, not as a production request server. `scripts/serve.mjs` is a static-file server that honors `PORT`. It is not an API implementation.

**No production endpoint, authentication service, database, storage bucket, SMS service, or new CRM is deployed by this project.** Connect the existing RoyalSTR Supabase auth/database/storage, KDABRA Intelligence, and Twilio infrastructure. Do not create a competing backend or treat preview UI as a replacement for KDABRA. The independent source destination is the owner-selected [buywithbryca-beep/Pickleball-Ranger-Project](https://github.com/buywithbryca-beep/Pickleball-Ranger-Project); its pre-existing repository name does not change the Sam Wolves application identity. No modifications to RoyalSTR or TENouttaTEN repositories are included.

During Manus development, the existing managed `origin` is retained for checkpoints and the owner-selected repository uses an additional `github` remote. Do not overwrite the managed origin merely to change the deployment destination. Full source belongs at the owner-selected repository root; confirm the actual synchronization result separately.

## Experience map

- One-page public real estate: `/` (section navigation). Retained dedicated routes: `/buy`, `/sell`, `/invest`, `/resources`, `/short-term-rentals`, `/about`.
- Recipient contact page: `/connect` (legacy `/contact` remains an alias), accessible without login or installation. Saving Sam’s contact is primary; exchange, call, text, website, and approved social destinations are secondary.
- Standalone digital business card: `/card`, using the exact approved MP4 and its complete final-frame JPEG, live accessible controls, fullscreen QR to `/connect`, one expandable entry field, and the four original footer controls. `MobileCard` bypasses the website layout. The final video approval supersedes the historical eight-icon reconstruction described later.
- Lead-funnel pages: `/landing/buy`, `/landing/sell`, `/landing/invest`, `/landing/short-term-rentals`.
- Future private KDABRA Lite entry: `/intelligence`, currently an alias of the visibly disconnected example workspace. Legacy preview routes: `/workspace`, `/workspace/walkthrough`, `/workspace/contacts`, `/workspace/follow-ups`.

Every route is prerendered. Hosts must support direct loads without rewriting all unknown URLs to a successful homepage; unknown routes should return HTTP 404.

### The workspace boundary is not authentication

The preview gate controls demo navigation only. It does not establish identity, validate a session, enforce tenant permissions, or protect production data. Preview examples are not real records. Do not put live contact information, credentials, or client walkthroughs into the demo.

Production authorization must be enforced by the connected service on every protected request, with existing Supabase policies and permission rules. A disabled button, browser flag, route gate, or local-storage value is never an authorization control.

## Public configuration and auth injection

`.env.example` documents these build-time public variables:

```text
VITE_PUBLIC_SITE_URL
VITE_PUBLIC_CONTACT_URL
VITE_KDABRA_URL
VITE_INSTAGRAM_URL
VITE_YOUTUBE_URL
VITE_FACEBOOK_URL
VITE_API_BASE_URL
VITE_ENABLE_API
```

`VITE_ENABLE_API=false` is the safe default. Final public URLs and verified social profiles are still needed; blank social variables deliberately disable shortcuts instead of guessing identities. The API base identifies a future existing-service gateway; setting it does not deploy a gateway. All `VITE_` values are visible in the browser output and require rebuilding after changes. Docker builds receive the same values via build arguments.

The auth integration is **provider-injected** through `configureAuth`: Claude supplies a token getter from the existing auth provider. Keep token retrieval behind that adapter rather than embedding credentials or inventing a separate login system. Use a current, valid session token for authenticated API requests; handle expired/revoked sessions without falling back to anonymous access to protected data. Match the implementation’s typed function signature when wiring the provider.

Never put Twilio secrets, Supabase service-role credentials, database passwords, webhook secrets, or private KDABRA credentials in `VITE_` variables, bundled source, local browser storage, or public build arguments. Future secret backend environment values belong exclusively in the existing backend environment; this shell neither needs nor provisions them.

## Proposed runtime services

These paths are an **integration contract proposal**, not deployed endpoints. Resolve each beneath `VITE_API_BASE_URL` and align methods, payloads, response types, and versioning with the existing gateway before enabling API mode.

### Existing frontend contracts

`src/lib/contracts.ts` defines the typed request/response boundary and frontend validators; `src/lib/contact.ts` contains local contact parsing and vCard helpers. These browser checks improve review and error handling, but the server must independently enforce validation and consent.

`ConnectionPayload` carries `contact` (`name`, E.164 `phone`, optional `email`), `requestSms`, `consent`, `source`, optional `attribution`, and an `idempotencyKey` reused for retries. Consent separates `contactStorage` from `sms` and includes `capturedAt`, with optional disclosure and privacy-policy version. Storage consent must be true; requesting SMS also requires explicit SMS consent. `LeadPayload` adds `intent` (`buy`, `sell`, `invest`, `short_term_rental`, or `general`) and an optional message.

`ConnectionResult` separates `storageStatus` (`not_connected`, `queued`, `stored`, `failed`) from `smsStatus` (`not_connected`, `not_requested`, `queued`, `sent`, `delivered`, `failed`). Connected/queued outcomes require a server-issued connection identifier. Never manufacture that identifier in demo mode. Map provider events into these states deliberately; extend the shared contract if additional real states are needed instead of mislabelling an unknown outcome as success.

Other contracts cover session user/permissions, contact records, follow-up and walkthrough drafts/records, extraction candidates with optional confidence/warnings, and cursor-paginated pages. The local vCard importer accepts one vCard 3.0/4.0 for editable review; it does not retain an imported photo or send the contact to a service. Phone parsing defaults to Canada and produces validated E.164 numbers; ambiguous input should remain a manual-review case.

### Endpoint responsibilities

| Proposed endpoint | Intended responsibility | Required server boundary |
| --- | --- | --- |
| `/connections` | Public contact exchange; persist only validated, consented submissions and optionally request an introductory SMS | Public abuse/rate limits, consent validation, input validation, deduplication/idempotency, controlled messaging |
| `/leads` | Public buyer/seller/investor/rental lead submissions with attribution | Public rate limits, server consent validation, safe input handling, truthful persistence acknowledgment |
| `/card-extraction` | Extract candidate fields from an uploaded or camera-captured business card | Approved access policy, file-type/size validation, secure processing; results remain editable candidates |
| `/session` | Validate or resolve the existing authenticated session and permissions | Verified token, server-side identity/permission enforcement |
| `/contacts` | Read/write existing authorized contact records | Authenticated, tenant/user-scoped access; existing Supabase policies |
| `/followups` | Authorized follow-up records/actions | Authenticated permission checks, durable state, no simulated completion |
| `/walkthroughs` | Authorized walkthrough records and associated storage references | Authenticated scope, secure storage access, existing permissions |
| `/connections/:id/status` | Return truthful persistence and messaging state for one exchange | Unguessable/public-safe status access or authenticated authorization; avoid leaking contact details |

Do not expose a privileged database client in the browser. Do not assume a same-origin `/api` exists on a static host. Cross-origin API hosting needs an explicit CORS allowlist for approved origins and preflight behavior compatible with the real auth headers. CORS is not authentication.

### Public exchange and lead handling

Treat both `/connections` and `/leads` as internet-facing input surfaces. Apply rate limits server-side; browser throttling alone is insufficient. Validate name, phone/email, consent scope, and the actual intended action on the server. Normalize phone numbers to the agreed international representation and return actionable validation errors rather than silently changing a recipient.

Capture a consent timestamp and approved copy/version, source route, and appropriate attribution under the existing service’s data policy. Do not infer consent from a typed phone number, a saved vCard, an imported contact, or scanning a card. Use idempotency or another durable duplicate-send safeguard so retries do not repeatedly message the recipient. Avoid logging personal data unnecessarily.

The UI’s editable confirmation is important: parser/extraction output is a candidate, not an authoritative record. A browser-local draft or reviewed import must not be reported as a server-saved contact.

### Messaging and status truthfulness

Keep connection persistence and messaging states separate. A connection can be saved while a message fails; an API timeout can leave the outcome unknown. UI states must reflect the actual backend response instead of a delayed simulated success.

A proposed flow is:

1. Recipient reviews their details and explicitly chooses the consented action.
2. The backend validates and persists the request, returning a durable identifier and actual connection state.
3. The backend—not the browser—calls Twilio using protected credentials and an approved sender/message template containing the final public contact URL.
4. The backend verifies Twilio’s status-callback signature and records provider events. Map real provider states to honest UI labels.
5. `/connections/:id/status` exposes only the permitted status view. A callback-confirmed delivery event is required before showing **delivered**.

An HTTP success, local timer, opened SMS composer, or Twilio API acceptance is not delivery evidence. Do not show **sent** without a genuine server/provider state, or **delivered** without the verified status callback. Handle rejected, failed, undelivered, pending, and unknown outcomes. Incoming SMS webhooks also belong in the existing backend with signature validation and permission-aware record association—not in the static frontend.

### Extraction, storage, and imported contacts

The camera/upload interface is a disconnected integration surface until Claude connects the extraction service. Validate file sizes and types, define retention, and use the existing approved storage flow; avoid public buckets for private business-card photos. Do not claim OCR completed without a real result. Let the user correct extracted fields before consented persistence.

Local `.vcf` import and editable review are browser-local conveniences. Review, consent, and existing authorized persistence are separate operations. Keep demo data segregated from real records, define how local drafts can be cleared, and never present local storage as secure or backed-up storage.

## Integration sequence

1. **Confirm ownership and launch inputs:** owner-selected repository source synchronization, final site/contact URLs, verified social profiles, approved KDABRA URL, API base, privacy/consent copy, and existing environment ownership.
2. **Review existing contracts:** map the proposed endpoints to RoyalSTR’s real service contract and permissions; agree on error/status schemas and attribution fields.
3. **Wire auth:** inject the existing provider’s token getter via `configureAuth`; verify expiry, logout, unauthorized, and forbidden behavior. Replace the demo boundary only with real existing-provider auth.
4. **Wire public submissions:** implement server rate limits, consent validation, duplicate protection, and truthful persistence acknowledgments before exposing real actions.
5. **Wire messaging:** connect Twilio server-side, verify status callbacks/incoming webhooks, and test failures as well as successful delivery.
6. **Wire protected workspace/storage:** use real scoped records only after authorization and existing Supabase policies are verified. Do not reuse preview data as production data.
7. **Enable deliberately:** set `VITE_ENABLE_API=true` only after acceptance, rebuild, and deploy. Maintain an off-switch that does not misrepresent submitted outcomes.

## Validation and launch evidence

Frontend typechecking, unit tests with mocked transport, static prerendering, and HTTP route/404 checks passed locally. The supplied photo was also verified in the actual vCard export. See docs/VERIFICATION.md for the exact boundaries; no live integration or external hosting deployment was tested.

Run `pnpm typecheck`, `pnpm test`, and `pnpm build`; inspect the emitted route HTML and perform direct HTTP route/404 checks on the chosen host. Test final QR scan destinations, vCard photo/name/phone/email/URL, local imports, malformed inputs, disabled social links, mobile camera permissions, and disconnected states. Contact details to verify are **+1 (587) 889-5723** and **Samuelwall99@outlook.com**.

For future integration, test token absence/expiry, cross-user access denial, valid/invalid consent, rate-limit responses, duplicate retries, failed extraction, storage permission denial, SMS rejection, timeout/unknown outcomes, verified callback delivery, and webhook signature rejection. A static build check cannot establish backend correctness.

## Artwork and portability

Runtime media is local under `public/media`. The original Canva PowerPoint is retained in `originals/`; the two portrait layouts are rendered to `card-porcelain.png` and `card-steel.png` without redesign. The final export uses the source GFS Didot and Lato fonts; a native Canva PNG remains the reference for pixel-level comparison. Keep the original supplied photography unchanged in character—no generated likeness or beautification.

See [docs/ASSET_PROVENANCE.md](docs/ASSET_PROVENANCE.md) for sources and fidelity notes, and [DEPLOYMENT.md](DEPLOYMENT.md) for deployment and Manus suspension boundaries. An independently hosted static frontend remains usable without Manus runtime services; currently disconnected auth/storage/SMS do not become connected by deploying it.

## UI wiring details

`Exchange.tsx` owns free-text entry, editable review, separate storage/SMS consent, stable retry keys, and truthful receipt labels. The approved introduction is personalized in its SMS preview and contains the resolved public contact URL; the browser never sends it to Twilio directly. Lead forms currently request no SMS and do not infer messaging activity from a lead response.

`ContactTools.tsx` prepares a photo-bearing vCard locally, tries native file sharing where supported, and otherwise downloads it. A download is not evidence that a phone imported the contact. vCard import supports one v3/v4 card with a valid name and telephone; imported PHOTO is intentionally not retained.

`getConnectionStatus` currently requires an authenticated token. For no-login recipient delivery refresh, Claude must add a scoped public receipt token and update this adapter; do not expose unrestricted status-by-ID reads. No automatic polling is implemented.

`Workspace.tsx` remains an explicitly labeled preview even if API mode is enabled. Contact/follow-up lists stay fictional until Claude replaces them with permission-scoped adapter calls. The walkthrough save is the only wired workspace write; it checks a real session before saving the text draft. Photos stay local and no analysis is called. Adding native Supabase login, production lists, private photo uploads, reminders, and KDABRA Intelligence calls belongs to the next integration phase.

## Final artwork rendering

The final card rasters were re-exported after installing the exact GFS Didot and Lato font families referenced by the supplied PowerPoint. They preserve its original layout and graphics, with no new photograph or branding redesign. Runtime font installation is not required because these are static PNG assets. A native Canva PNG export remains the authoritative reference for a final pixel-level comparison.

## Card architecture correction and review boundary

The owner rejected combining the mobile card and public website. `src/pages/MobileCard.tsx` and its scoped stylesheet now implement a single-screen owner interface with no website header/footer, services, marketing, lead alerts, or dashboards. The public website was retained unchanged during the card-first review stage. The subsequent owner request authorizes the architectural typography exploration described below. The recipient page has no link to the owner's card or workspace tools. The globe opens `/`; KDABRA opens the configured existing URL or `/intelligence`. No production auth is implied by the alias or installability.

`public/card.webmanifest` owns installation, starting at `/card`, with `/card` scope. The service worker is registered only in the production card build and precaches the public static shell, actual emitted JS/CSS, original card media, vCard photo, local fonts and icons. The prerender script injects bundle URLs and a build-specific cache identifier. Card navigation variants fall back to the canonical static shell offline. Cache writes are awaited; old card caches are removed. Authorization-bearing requests, private/no-store responses, APIs, `/connect`, and private workspace responses are not cached. Keep the shell public and static; do not embed authenticated records in prerendered HTML or add private endpoints to the cache. Contacts and drafts remain in memory only.

Native Web Share may decline vCard files on some handsets; the implemented fallback downloads the photo-bearing vCard. Camera permissions/OCR still require existing production integration and real-device verification. Missing social accounts keep their card icon and explain that no destination is linked; do not invent accounts.

The requested next stage is a one-page public website with a contemporary architectural identity. Explore Inter Tight/Helvetica Neue, Manrope Light, Space Grotesk and Sora as four distinct typography directions, keeping Midnight Steel, with no italic second headline or generic luxury slogans. This does not change the Canva card typography. The owner must see/review the actual standalone mobile card before substantial work continues on the website or other experiences.

## Architectural public website stage

`src/website.css` scopes the website type system to `.architectural-site`; the four direction keys are `swiss`, `minimal`, `editorial`, and `executive`. The exact Inter Tight, Manrope, Space Grotesk and Sora variable fonts are local, with license/provenance in `docs/fonts/` and `docs/FONT_SOURCES.md`. No added environment values or provider integration is needed.

`/` is now a one-page site with fragment navigation, service enquiry dialogs using the existing lead adapter, original supplied hero video and thumbnails, Sam introduction, resource stories, short-term rental enquiry, and direct contact. The existing dedicated service and lead-funnel routes remain. The public footer no longer exposes owner `/card` or example-workspace links; it links to recipient `/connect`. Card, recipient, and intelligence source/assets remain unchanged in this website stage.

`/design/typography` is a noindex review route; it changes the complete live website's typography via accessible buttons and preserves the selected 01–04 direction in the URL query. It is excluded from the production sitemap, has no public-navigation link, and is not an authenticated/private route. The ordinary homepage provisionally uses Swiss Modernist; obtain the owner's choice before treating that as final. No hosting publication was requested.

Decorative arrow links, the rejected personal-approach slogan, and italic second headline lines have been removed from public real-estate UI. Functional media controls and existing form controls remain. No production backup workflow or other repository was modified; the unrelated backup-run screenshot was not treated as authorization to access or change that infrastructure.

## Latest correction: use the supplied website layout

This instruction supersedes the preceding four-direction exploration. `ReferenceWebsite` in `src/pages/Home.tsx` owns the root layout and bypasses the earlier generic Layout wrapper. `src/reference-website.css` scopes the supplied composition: horizontal brand/nav, left original Sam portrait and Calgary media, right headline and two CTAs, four icon/service columns, property-category image row, and retained Calgary notes. The original GFS Didot/Lato families match the reference's type treatment. No arrow links or italic headlines are reintroduced.

Homepage sections 02 (Sam feature), 04 (rental strip), and 05 (large contact band) are deleted. The corresponding About/STR pages remain available through their existing routes. Header and hero consultation actions open `WebsiteEnquiry`, offering direct call/email and the existing `Exchange` lead flow, not a booking API or simulated appointment confirmation. Generic service-page header/footer links were adjusted to avoid the removed homepage anchors. The retained `ConnectBanner` component is only used by separate legacy service/resource/about routes, not `/`.

The historical `/design/typography` URL now renders the supplied layout, has no review controls, remains noindex and is not linked publicly. Do not restore the abandoned typography-selection UI. The current UI contains no internal implementation notes.

The three local property images are category/search illustrations, not MLS records, verified Calgary properties or live listings. Public labels are “Explore Homes”, “Explore Properties”, and “Request Listings”. Clicking a category opens a relevant consented enquiry; there are no invented addresses/prices/availability. Image/license provenance is in `docs/PROPERTY_IMAGE_SOURCES.md`. Claude must wire actual authorized inventory before presenting real listing results.

Original Sam files and card/recipient/intelligence components remain unchanged; no new provider, backend, environment variable or paid service was added. Hosting/deployment independence remains the same.

## Latest portrait correction — original photo panel

The owner rejected the extracted silhouette as worse than the initial blend. Do not restore or refine that cutout. Its PNG and optional OpenCV script are removed from active source. The homepage again uses the untouched existing `/media/sam-card-portrait.webp`, now as a distinct, fully opaque left photo panel retaining its original grey studio background. The straight edge deliberately separates the photograph from the Calgary copy/background panel. No mask, transparency, blend mode, extraction, recolouring or retouching. Mobile places the complete original crop in its own natural-aspect-ratio panel below the copy, not overlapping it.

The rest of the layout, section removals and all separate card/recipient/intelligence experiences stay intact. Original media are unchanged. No runtime provider, backend, new environment variables or Python/image-processing dependency. Railway, Render and Vercel portability and suspension boundaries remain as documented. See `docs/WEBSITE_PORTRAIT.md`.

## Current owner-supplied hero and script direction — supersedes portrait attempts

The latest approved input is the complete supplied `Sam_Wolves_Hero.mp4`, not a request to refine the previously rejected photo blending or panel. Root `Home` uses `SuppliedHero`, preserving its original full 16:9 design. The film already includes logo/nav/portrait/headline/button artwork; there is no additional root header or portrait, and no duplicate visible copy. Desktop interactive hit areas map from 1280×720 source coordinates; <=900px uses readable adjacent mobile controls. Hero source remains byte-identical, under 5MB; poster is its opening frame. Playback is muted, inline, once-only with pause/play/replay; reduced motion shows the poster.

The property section is Midnight Steel with light typography. The Calgary heading is “Get to know the city with me”; the website now pairs spaced Manrope capitals with actual Allison handwriting script. This newer script instruction overrides earlier upright-only typography constraints, while the supplied hero's baked typography stays untouched. Local font and complete OFL license are bundled; no font server or image service. Original card/connect/intelligence and PWA files remain unchanged. See `docs/CURRENT_WEBSITE.md` for the authoritative current state, `docs/NEW_HERO_MEDIA.md` for provenance and `docs/FONT_SOURCES.md` for licenses. No environment/backend/provider changes.

## Final approved video card — supersedes earlier card designs

The user completed the final design in `DigitalCard_Animated.mp4`. The runtime MP4 is a byte-identical local copy; `digital-card-final.jpg` is the full decoded final frame. Do not restore earlier reconstructed cards, eight social/application icons, portrait composites, or native-PPTX font substitutions. Preserve the exact media and source hashes in `docs/APPROVED_CARD_MEDIA.md`. The public website component, stylesheet and complete hero media are unchanged by this card work.

`MobileCard.tsx` maps transparent HTML buttons/anchors into the 720×1280 source space inside one contained 9:16 box. Safe-area padding remains outside it. The original Save Contact control opens contact-file actions; footer controls remain exactly Listings → top of the existing landing page (`/` or approved site URL), Book a Showing → call/text dialog, Message Me → native SMS composer, and Scan My Card → real fullscreen white QR. The landing hero autoplays muted and inline on arrival, with reduced-motion/browser fallback. The owner explicitly replaced the former `/#listings` destination. No invented booking URL or additional visible social icon. Phone/email tap regions are enlarged invisibly and remain distinct. QR uses black/white, H error correction and a four-module quiet zone; the close button is its only visible accompanying control.

The video is explicitly muted through its live properties before programmatic autoplay, plays inline at original 1× speed twice (about twenty seconds total), and never blocks the controls. The owner's additional-pass request supersedes once-only playback, not the rejection of the earlier 5× intro. A bounded ended-event counter restarts the original film once, then holds the supplied final JPEG; the HTML video does not loop indefinitely. Background tap skips; failure/reduced motion show the same JPEG. A 30-second stalled-playback safeguard permits both complete original-speed passes. The animation is deliberately not precached: offline launch uses the static card. First-install bundle/photo/font precaching and private/API/authorization exclusions remain intact. `/card` metadata adds `viewport-fit=cover`; the app owns its scoped standalone manifest. Real home-screen install remains a handset acceptance step.

The added minimalist field uses the exact placeholder “Enter your name and phone number”, repeatedly types/holds/erases for a bounded twenty-second budget, then remains static. Focus or typing stops the animation; focus changes do not reset its elapsed-time budget. Reduced motion or a preference change stops it. The owner requested smaller placeholder type: the resting placeholder is now 10px and wraps, rather than clipping behind the send arrow. Actual editable text stays 16px, and the expanded placeholder remains 12px. It expands to the existing fixed visualViewport-aware panel. `extractCardIntroduction` performs local best-effort validated Canadian/international-phone extraction and excludes trailing notes from the candidate name when the name precedes the number. Phone-first or complex prose is still editable best effort, not KDABRA/AI extraction. Confirmation is concise and requires separate storage and SMS opt-ins. Modal close callbacks are stable so viewport changes do not reset field focus.

`ConnectionPayload.message?: string` is an additive optional introduction/notes field, validated to 10,000 characters. Card input caps at 1,000. `Exchange` compact/introduction props do not alter default website flows; edited introductions update both review and submitted payload. Claude must map consented notes to the existing service’s schema and independently validate them server-side. No notes or contact PII are placed in localStorage, worker caches or a new backend. Until connected, storage/SMS show not-connected statuses; no automatic message is claimed.

`src/lib/vcard-sharing.ts` prepares a cached local photo-bearing `Sam-Wolves.vcf` before sharing gestures, embedding the original approved JPEG and verified REALTOR title, with no guessed brokerage. Share support is feature-detected; rejection falls back to direct download, and cancellation does not claim success. Import reads one incoming .vcf locally into editable review. Download/shared-file completion is not proof of OS contact import.

Printed `www.samwolves.com` is artwork, not verified DNS. Confirm `VITE_PUBLIC_SITE_URL` and `VITE_PUBLIC_CONTACT_URL` before distributing custom-domain QR/vCards. With them blank, the current deployment origin resolves the working contact route; local test QR codes are not production codes. No new provider, database, auth, storage, API key or environment variable. Claude still owns existing RoyalSTR Supabase/Twilio/KDABRA, permissions, extraction, attribution and follow-ups.
