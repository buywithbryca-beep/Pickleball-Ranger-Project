# Current public website — supplied hero and script pairing

This is the current design instruction, superseding the earlier typography comparisons, portrait blending, extracted cutout and separate photo-panel attempts.

## Supplied hero

The homepage uses the owner's complete `Sam_Wolves_Hero.mp4`, copied unchanged to `public/media/sam-wolves-hero.mp4`. The video already contains Sam, branding, navigation, the headline, supporting copy and button artwork. No separate portrait, extra visible headline or header is added over it. The original footage is not cropped, stretched, retouched or regenerated. The full 16:9 frame is preserved on every screen. See `NEW_HERO_MEDIA.md` for source hashes, codec details and poster extraction.

`src/components/SuppliedHero.tsx` provides real accessible, focus-visible desktop links/buttons aligned with the artwork's original 1280×720 coordinates. Home, Listings, Buying, Selling, About, Contact, View Listings and both consultation areas work. At widths up to 900px these tiny embedded controls are replaced functionally by readable navigation and 48px-tall actions immediately below the intact video. The video pixels themselves are artwork, not a production listing or booking integration.

Playback is muted and inline. It plays once and holds the final frame rather than abruptly looping from dusk to daylight. Pause/play/replay are available. Reduced-motion users see the opening-frame poster without animation; the static poster also remains available if video cannot load. The original audio is retained in the source file, but never autoplayed audibly.

## Page sections and typography

Four real-estate service columns remain below the hero. Explore Properties uses dark Midnight Steel `#203441` with light text and the existing three property-search cards. The images are representative categories, not live or verified Calgary inventory; requests still open the existing truthful lead/consultation dialog.

Around Calgary now reads **“Get to know the city with me”**. Its first phrase uses spaced sans-serif capitals; “with me” is in a real handwriting script. Explore Properties uses the same hierarchy: spaced “Explore” plus script “Properties”. The local pairing is Manrope with Allison Regular, an open-licensed reference-inspired interpretation, not an assertion that the artwork's unnamed font was identified exactly. Existing card branding/fonts are unchanged. Sources and licenses are in `FONT_SOURCES.md` and `fonts/Allison-OFL.txt`. There are no external font requests at runtime.

The owner's latest script request overrides the earlier upright-only/no-script exploration. The supplied hero is intentionally kept intact, including its embedded type and arrow artwork; no new decorative arrows are added by the application. The Calgary aesthetic remains urban and metropolitan, not rural/prairie themed.

Previous homepage sections 02, 04 and 05 remain removed. Existing Calgary thumbnails and service/funnel routes remain. `/design/typography` is only a historical noindex alias to the current page, with no design-choice toolbar.

## Portability and service boundary

`/card`, `/connect`, `/intelligence`, their original images and card PWA assets are unchanged. No backend, database, authentication, booking/inventory API, image-generation service, CRM, provider, environment variable or secret was added. Claude still connects the existing authorized Supabase/Twilio/KDABRA infrastructure. There are no fake appointments, lead-storage successes or SMS deliveries.

The new MP4, poster, font and reference artwork are committed in full source. The application remains independently deployable to Railway, Render and Vercel using `DEPLOYMENT.md`. No image-processing library, Python package or Manus runtime API is needed by the built site. Suspending the builder/workspace affects its Preview/build environment, not a separately deployed frontend or its bundled assets. External backend capabilities remain disconnected until Claude implements them.
