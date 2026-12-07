# Sam Wolves

A portable real-estate website and digital business card for Sam Wolves. The frontend is built with **React 19, Vite 6, TypeScript, and pnpm 11.25.0**. It can be deployed independently as static files; it does not require Manus hosting or a new production backend.

## What this project is—and is not

The public experience includes a one-page real-estate website, retained service/funnel landing pages, a recipient contact page, and a standalone full-screen digital card using the unchanged supplied Canva background, Sam’s original photograph and live accessible controls. Photography, the supplied hero video, thumbnails, and card images are served from local `public/media` files—not Manus storage runtime URLs.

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
| `/` | Supplied-layout website: portrait-left hero, consultation actions, four service columns, property searches and Calgary notes |
| `/design/typography` | Legacy noindex review URL, now resolves to the current supplied layout without design controls |
| `/buy`, `/sell`, `/invest` | Buyer, seller, and investor services |
| `/resources`, `/short-term-rentals`, `/about` | Resources, rental opportunities, and Sam’s introduction |
| `/connect` (legacy `/contact`) | Public recipient page: save Sam’s contact, exchange details, call, text, and approved shortcuts; no login or app installation required |
| `/card` | Standalone one-screen home-screen application with original Canva foundation, original Sam photo, QR, VCF, scan/import, one entry field and eight unlabeled icons |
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
3. Obtain final Canva PNG exports if exact font fidelity is required. The supplied PowerPoint was rendered without redesign, but LibreOffice can substitute fonts.
4. Run the validation commands and verify direct route loads, 404s, QR destination, contact data, downloads, and mobile interactions on the chosen host.
5. Keep API mode off unless the authenticated integration and server-side consent/rate limits have been verified.

See [DEPLOYMENT.md](DEPLOYMENT.md) for Vercel, Render, Railway, and suspension behavior; [TECHNICAL_HANDOFF.md](TECHNICAL_HANDOFF.md) for Claude’s integration checklist; and [asset provenance](docs/ASSET_PROVENANCE.md) for artwork limitations and sources.

## Delivered verification

The frontend passes typechecking, mocked unit tests, and static builds. All 20 application routes return content-bearing HTML through the independent static server, and unknown routes return 404. See docs/VERIFICATION.md for remaining real-device and deployment checks. Source is synced to the owner-selected GitHub repository above. No production backend or external host deployment is included.

## Supplied website layout

The user's latest attached layout supersedes the earlier font exploration. The current homepage uses Sam's real portrait on the left, headline/buttons on the right, four icon/service columns and three property-search photos, followed by the retained Calgary notes. Previous homepage sections 02 (Sam feature), 04 (rentals strip), and 05 (large contact band) are removed. Consultation actions remain in the header/hero; no replacement contact band is added.

The normal homepage and old `/design/typography` bookmark have no comparison toolbar or internal development notes. The original self-hosted Didot/Lato families follow the supplied reference; earlier experimental font files remain portable source assets, not an outstanding design choice. Property images represent search categories rather than live listings; no prices, addresses or availability are fabricated. See [current layout decisions](docs/SUPPLIED_WEBSITE_LAYOUT.md), [review guide](docs/WEBSITE_REVIEW_GUIDE.md) and [property image sources](docs/PROPERTY_IMAGE_SOURCES.md).
