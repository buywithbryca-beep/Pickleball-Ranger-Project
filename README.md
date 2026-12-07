# Sam Wolves

A portable real-estate website and digital business card for Sam Wolves. The frontend is built with **React 19, Vite 6, TypeScript, and pnpm 11.25.0**. It can be deployed independently as static files; it does not require Manus hosting or a new production backend.

## What this project is—and is not

The public experience includes a one-page real-estate website, retained service/funnel landing pages, a recipient contact page, and a standalone full-screen digital card using the exact approved `DigitalCard_Animated.mp4` and its unaltered final frame, with live accessible HTML controls. Photography, the supplied hero video, thumbnails, and card images are served from local `public/media` files—not Manus storage runtime URLs.

The workspace is an explicitly labelled, gated **preview**. Its gate is not authentication, its examples are not real records, and it is not a rebuilt KDABRA product. Production auth, records, extraction, SMS, and storage are disconnected. Claude will connect the existing RoyalSTR Supabase auth/database/storage, KDABRA Intelligence, and Twilio infrastructure through the integration boundary described in [TECHNICAL_HANDOFF.md](TECHNICAL_HANDOFF.md).

This is an independent codebase in the owner-selected repository [buywithbryca-beep/Pickleball-Ranger-Project](https://github.com/buywithbryca-beep/Pickleball-Ranger-Project). The repository name is a pre-existing user selection; the application is **Sam Wolves**, with the full application at the repository root. No changes to the RoyalSTR or TENouttaTEN repositories are included in this handoff. Repository synchronization and deployment completion must be confirmed separately; this document is not push evidence.

## Run locally

Use Node.js 22 or later and the pinned package manager:

```bash
git clone https://github.com/buywithbryca-beep/Pickleball-Ranger-Project.git
cd Pickleball-Ranger-Project

# If Corepack is available in your Node installation:
corepack enable
corepack prepare pnpm@11.25.0 --activate
pnpm --version                         # must print 11.25.0

cp .env.example .env.local
pnpm install --frozen-lockfile
pnpm dev
```

If Corepack is unavailable, install the same version with `npm install --global pnpm@11.25.0`. Development uses port 3000 by default.

```bash
pnpm typecheck
pnpm test
pnpm build
PORT=3000 pnpm start
```

`pnpm build` performs TypeScript checking, a Vite production build, and React SSR prerendering through `tsx`. The output is `dist/`, including each supported route and a not-found document. `pnpm start` runs the static Node server in `scripts/serve.mjs`, which honors `PORT`. `pnpm preview` is useful for inspecting the Vite build, but is not the production deployment command.

These are validation commands to run; this README is not evidence that they passed or that a deployment exists.

## Route map

| Routes | Purpose |
| --- | --- |
| `/` | Complete owner-supplied hero video, consultation actions, four service columns, dark property searches and Calgary notes with script typography |
| `/design/typography` | Legacy noindex review URL, now resolves to the current supplied layout without design controls |
| `/buy`, `/sell`, `/invest` | Buyer, seller, and investor services |
| `/resources`, `/short-term-rentals`, `/about` | Resources, rental opportunities, and Sam’s introduction |
| `/connect` (legacy `/contact`) | Public recipient page: save Sam’s contact, exchange details, call, text, and approved shortcuts; no login or app installation required |
| `/card` | Exact approved 9:16 video/final-frame card, Save Contact, one expandable entry and four original footer controls: Listings, Book a Showing, Message Me, Scan My Card |
| `/intelligence` | Future private KDABRA entry, currently an alias of the disconnected example workspace |
| `/landing/buy`, `/landing/sell`, `/landing/invest`, `/landing/short-term-rentals` | Dedicated lead-funnel pages |
| `/workspace`, `/workspace/walkthrough`, `/workspace/contacts`, `/workspace/follow-ups` | Preview-only workspace, behind a demo boundary—not production authentication |

Direct navigation and refresh must work on all listed paths. An unknown route must return HTTP 404 rather than a successful SPA fallback.

## Configuration

Copy `.env.example` and set only approved public values. All `VITE_` variables are compiled into the browser bundle at **build time**; changing a hosting dashboard value requires rebuilding and redeploying.

| Variable | Meaning |
| --- | --- |
| `VITE_PUBLIC_SITE_URL` | Final public website origin |
| `VITE_PUBLIC_CONTACT_URL` | Final absolute recipient contact URL used for sharing and QR |
| `VITE_KDABRA_URL` | Approved existing KDABRA destination; blank uses the local workspace preview |
| `VITE_INSTAGRAM_URL`, `VITE_YOUTUBE_URL`, `VITE_FACEBOOK_URL` | Verified Sam profile/channel URLs; blank disables the corresponding shortcut |
| `VITE_API_BASE_URL` | Future existing-service API base URL; no endpoint is deployed by this frontend |
| `VITE_ENABLE_API` | Explicit integration opt-in; default `false` |

`PORT` is the static server’s runtime listening port, not a browser configuration value. Never put Supabase service-role credentials, Twilio credentials, signing secrets, or other private keys in frontend environment variables.

Final production URLs and verified social profiles have not been supplied. Do not guess them or distribute a locally generated QR as the final production QR. Enable API mode only after Claude has wired and verified the backend and authentication.

## Truthful disconnected behavior

An independently deployed static build can present pages, assets, the Canva card, QR, call/text links, vCard export/import, and browser-local drafts. Opening the phone’s SMS composer is not proof of sending. Drafting an exchange is not proof of storage. Imported contacts remain local unless a connected service explicitly persists them.

There is **no simulated sent or delivered status**. A future backend must acknowledge persistence, and actual message delivery must come from a verified server-side provider status callback. The preview must not be used for live records or relied on for secure storage.

## Before launch

1. Confirm the full source is synchronized to the owner-selected repository above, then choose a host.
2. Set the final domain, recipient contact URL, and verified destinations; rebuild with those values.
3. Preserve the approved MP4 and extracted final JPEG byte-for-byte. A new Canva export is not required for this approved card; prior PPTX rendering notes are historical.
4. Run the validation commands and verify direct route loads, 404s, QR destination, contact data, downloads, and mobile interactions on the chosen host.
5. Keep API mode off unless the authenticated integration and server-side consent/rate limits have been verified.

See [DEPLOYMENT.md](DEPLOYMENT.md) for Vercel, Render, Railway, and suspension behavior; [TECHNICAL_HANDOFF.md](TECHNICAL_HANDOFF.md) for Claude’s integration checklist; and [asset provenance](docs/ASSET_PROVENANCE.md) for artwork limitations and sources.

## Delivered verification

The frontend passes typechecking, mocked unit tests, and static builds. All 20 application routes return content-bearing HTML through the independent static server, and unknown routes return 404. See docs/VERIFICATION.md for remaining real-device and deployment checks. Source is synced to the owner-selected GitHub repository above. No production backend or external host deployment is included.

## Current website direction

The latest homepage uses the owner's complete supplied hero video unchanged, with no extra portrait/heading layered over it. Real desktop controls align to the artwork; readable mobile navigation/actions sit below the intact frame. Explore Properties uses dark Midnight Steel. Around Calgary reads “Get to know the city with me”, using spaced Manrope capitals with handwritten Allison script. The section 02/04/05 removals and standalone card remain unchanged.

See [current website decisions](docs/CURRENT_WEBSITE.md), [new hero provenance](docs/NEW_HERO_MEDIA.md), and [font sources/licenses](docs/FONT_SOURCES.md). Older portrait/comparison documents are historical, not instructions to restore those attempts. No new service or environment variable.

## Final approved animated card

`MobileCard.tsx` and `mobile-card.css` contain the 9:16 artwork box, safe-area sizing and transparent semantic hotspots. The exact approved video plays twice, muted and inline, at its original 1× speed (about twenty seconds total), with background tap-to-skip and controls available immediately. The owner requested one additional pass, not faster playback or an infinite loop. The typewriter repeats for about twenty seconds, then leaves the full placeholder static; focus or typing stops it. The exact final-frame JPEG is shown after completion, on failure, with reduced motion, or offline. No card typography, colours, portrait or footer artwork is reconstructed. Only the separately requested minimal expandable entry is added in the unused steel patch.

Save Contact opens native-share/direct-download/local-import actions. The actual QR opens a white fullscreen overlay and resolves `/connect` from approved URL configuration or the current deployment origin. Book a Showing offers honest call/text actions, not a booking service; Listings opens the top of the existing landing page with the supplied hero autoplaying muted and inline, subject to browser/reduced-motion restrictions. Optional introduction text is included in the explicitly consented future connection payload, with separate honest SMS/storage statuses. No backend or new environment variable was introduced. See [approved media and hotspot map](docs/APPROVED_CARD_MEDIA.md).

The owner-requested smaller typewriter placeholder is 10px and wraps within the original field; editable text remains 16px. The existing expanded panel uses a 12px placeholder. `scripts/verify-card-motion.py` is optional focused Chromium timing/placeholder-fit QA.

`scripts/verify-mobile-card.py` is optional development QA requiring Python Playwright, Chromium/WebKit and OpenCV. These packages are not production dependencies. Its checks distinguish mobile-engine emulation and stubbed file sharing from real handset keyboards, OS contact import, camera scanning and home-screen installation.
