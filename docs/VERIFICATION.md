# Frontend verification

The portable frontend was checked on December 7, 2026 with Node.js 22 and pnpm 11.25.0.

`pnpm typecheck` passed. `pnpm test` passed all 31 contact, vCard, consent, validation, and mocked transport tests. No test used a live production API, database, Twilio sender, or KDABRA engine.

`pnpm build` produced complete static HTML for all 17 application routes plus a 404 page. An independent execution of `scripts/serve.mjs` returned HTTP 200 with meaningful page content and titles for every declared route, and HTTP 404 for an unknown route. Hero video, card artwork, photo, robots, and sitemap assets were available. Preview answered HTTP requests and `/manus-routes.json` returned 17 routes.

The actual JPEG derived from Sam’s supplied portrait was embedded into a vCard and parsed back to the supplied name and E.164 telephone number. Production URL configuration was temporarily checked using example.com, then the build was restored to unconfigured frontend mode. Canonicals, approved social links, sitemap, and workspace noindex behaved correctly during that test. No example.com configuration is saved as a production setting.

Every frontend environment variable used in the source is documented in `.env.example`. API access is explicitly off by default. Mock tests prove that disconnected operations and protected calls without a token do not call the transport, and that unverified response states are not accepted as success.

Vite reported a non-blocking bundle-size warning: the initial bundled JavaScript is about 515 KB before compression, about 151 KB gzip. A future route-splitting pass can reduce initial loading for recipient pages; this warning is not a failed build.

No browser automation, visual screenshot inspection, real handset QR/vCard testing, external host deployment, or production service integration was performed. Verify those on the selected host and actual mobile devices before launch. In particular, confirm the native Canva PNG export against Bryan’s final design: the supplied PPTX was rasterized without redesign and re-exported with its original GFS Didot and Lato fonts installed.

Production inputs still required are the final public site/contact URLs, verified social links, approved KDABRA workspace URL, existing API gateway and real auth adapter, approved privacy/consent copy, and Claude’s existing-service connections. Until then, SMS, durable storage, OCR, account permissions, follow-up scheduling, and KDABRA analysis remain unavailable, as indicated by the interface.

The read-only requirements trace found three integration edge cases, now corrected: unchanged retries retain the full request snapshot and key; lead receipts do not request connection-status endpoints; and server authentication rejection does not assert that an image was never uploaded. Focused snapshot tests cover unchanged retries and changed contact/email input.

## Final artwork rendering

The final card rasters were re-exported after installing the exact GFS Didot and Lato font families referenced by the supplied PowerPoint. They preserve its original layout and graphics, with no new photograph or branding redesign. Runtime font installation is not required because these are static PNG assets. A native Canva PNG export remains the authoritative reference for a final pixel-level comparison.
