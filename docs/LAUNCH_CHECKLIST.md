# Launch checklist

The frontend shell is complete. Production service integration and final launch configuration remain separate work.

## Owner inputs

Supply the approved public website and contact-card URLs, verified social profile URLs, and future authenticated KDABRA destination. Update the public variables in `.env.example` through the chosen host and rebuild. Blank social links are deliberately unavailable rather than guessed.

Bryan’s native Canva PNG export is recommended as the authoritative pixel-level comparison. The supplied PowerPoint is preserved and the final rasters were rendered with its original GFS Didot and Lato fonts. No photograph or personal branding was regenerated.

## Claude’s integration work

Map the typed adapters in `src/lib` to the existing RoyalSTR Supabase, KDABRA Intelligence, and Twilio infrastructure. Add existing-provider authentication and permission-scoped workspace records. Connect public submissions with server-side validation, consent, abuse limits, and idempotency. Configure a scoped public receipt flow for contact-page status updates; the current status adapter requires authentication. Connect Twilio status callbacks and incoming webhooks server-side, never through browser secrets. Add private photo storage and KDABRA analysis only using existing approved services.

Leave `VITE_ENABLE_API=false` until the connected system has been tested. Enabling it does not create a backend or replace the example contact/follow-up lists with real data.

## Host and handset checks

Deploy to the chosen independent host using `DEPLOYMENT.md`. Check all direct routes, real 404s, content-bearing HTML, canonical URLs, assets, QR destination, photo-bearing contact save/share, camera upload, vCard import, consent review, and keyboard navigation. Test real handsets and failure cases before distributing Sam’s QR code.

The source and media can be hosted without Manus. An independently deployed static site will continue if the builder account stops being available, provided the chosen host and domain remain active. Preview, editing, and publishing through Manus will not. Real auth, storage, SMS, and intelligence continuity depends on the existing services, not this frontend shell.
