# Review Sam’s website typography

Open the **Website typography directions** route (`/design/typography`) in Preview. Select any of the four numbered panels to apply that direction to the complete one-page website below. The selected panel has a solid Midnight Steel background and an explicit “Viewing this direction” state.

- **01 — Swiss Modernist / Inter Tight:** bold compact uppercase headline, tight tracking and a left-aligned hierarchy.
- **02 — Architectural Minimalism / Manrope Light:** light upright headlines, generous space and restrained section typography.
- **03 — Contemporary Editorial / Space Grotesk:** distinctive letterforms and an offset headline composition, without startup-style interface decoration.
- **04 — Modern Executive / Sora:** structured medium-weight headings and a clean professional hierarchy.

The review URL keeps the selection as `?direction=01`, `02`, `03`, or `04`. The toolbar is not included on the normal public homepage. `/` currently uses Swiss Modernist as a provisional baseline while the owner chooses; no direction is treated as approved by default.

The one-page navigation moves to buying, selling, investing, resources, Sam, and contact sections. Service enquiries open the existing consent-and-confirmation interface; no SMS or server storage is simulated. Legacy service/funnel URLs remain available. The public footer links to recipient `/connect`, not the owner’s standalone `/card` or example workspace.

The existing supplied hero video/background and Midnight Steel palette are retained in all four options. The removed personal-approach slogan, italic split-headlines and decorative arrow link treatments are absent. Sam’s supplied photograph and thumbnails are reused; no new person or artwork is generated.

`/card`, `/connect`, and `/intelligence` remain separate. The standalone card component, stylesheet, artwork, photo, original card fonts, manifest and worker source are unchanged in this stage. Website type rules are scoped to `.architectural-site` and the design-review controls.

All four fonts and their SIL Open Font Licenses are in source, with provenance in `FONT_SOURCES.md`. There is no runtime font-provider dependency or new environment variable. Deployment remains a static build on Railway, Render or Vercel; see `DEPLOYMENT.md`. A suspended builder workspace affects editing/Preview, not a separately hosted build. The future existing Supabase/Twilio/KDABRA integrations are still Claude’s responsibility.
