# Website portrait — original photographic panel

**Historical:** superseded by the owner-supplied hero and script pairing. See [CURRENT_WEBSITE.md](CURRENT_WEBSITE.md); do not restore this earlier portrait treatment.

The owner rejected both the soft skyline fade and the subsequent extracted silhouette. The current homepage therefore does not attempt to composite Sam into the skyline.

Desktop uses the existing original-photo crop `public/media/sam-card-portrait.webp` as a separate, opaque left-hand photo panel. The photograph retains its grey studio background and has a deliberate straight edge; the Calgary background stays visually separate behind the headline and actions. There is no alpha mask, transparency, blend mode, generative processing, recolouring, facial retouching or extraction. Mobile places the complete existing photograph in its own full-aspect-ratio panel below the copy, without overlap.

The rejected `sam-website-cutout.png` and its OpenCV preparation script are removed from the active source. They are not shipped or referenced by the frontend. Their earlier attempt remains in Git history only. Source and standalone-card media have not changed.

All other page sections, removed sections 02/04/05, and the separate `/card`, `/connect` and `/intelligence` experiences remain unchanged. No new service, provider, backend, environment variable or account dependency. No Python or image-processing package is needed to build or host this application. The existing Railway, Render and Vercel deployment instructions still apply.
