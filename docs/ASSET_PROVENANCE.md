# Asset provenance and fidelity

## Source policy

The Sam Wolves frontend uses the owner-supplied artwork and media. It does not introduce a redesigned brand, an AI-generated portrait, stock photography presented as Sam, or guessed social accounts. Runtime assets are checked into the project under `public/media` and served as `/media/...`; there is no dependency on Manus storage runtime URLs.

Keep the source assets and original presentation with the owner-controlled repository/source archive. This record describes the supplied sources and intended derivations; it is not a claim of an independent copyright audit or a checksum validation.

## Asset inventory

| Supplied source | Project asset | Use and treatment |
| --- | --- | --- |
| `Business-Card-photo.webp` | `public/media/sam-portrait.webp` | Sam’s supplied photograph; retain the original image/likeness without regeneration or retouching. Renaming for serving is not a brand redesign. |
| Same supplied photograph | `public/media/sam-vcard.jpg` | Contact-photo derivative for vCard compatibility; format conversion is permitted, but do not alter facial features or appearance. |
| Canva PowerPoint with two portrait layouts | `originals/Sam-Wolves-Canva-Template.pptx` | Original source presentation retained for handoff; preserve its layout and content. |
| First/Porcelain Canva layout | `public/media/card-porcelain.png` | Raster render of the supplied card artwork, not a reconstructed HTML layout. |
| Second/Midnight Steel Canva layout | `public/media/card-steel.png` | Raster render of the supplied alternate card artwork, not a reconstructed HTML layout. |
| User-supplied approximately 3.92-second hero clip | `public/media/hero.mp4` | Website hero motion media; use the supplied clip, not generated replacement footage. |
| Hero clip still | `public/media/hero-poster.jpg` | Poster/fallback image for the supplied video. |
| Three user-supplied thumbnails | `public/media/thumb-1.webp`, `thumb-2.webp`, `thumb-3.webp` | Website media/resource tiles. Do not infer social profile URLs from thumbnail content. |

The original photo source name is `Business-Card-photo.webp`; the frontend serving name is `sam-portrait.webp`. Preserve the supplied source alongside the delivery/archive materials when assembling the final source handoff. Do not confuse the compatible JPEG derivative with the untouched original photograph.

## Canva rendering: preserve the design, disclose the limitation

The supplied PowerPoint contains **two portrait card layouts**. The original `.pptx` is retained under `originals/`. The layouts are rendered through LibreOffice, without intentionally editing or recreating the artwork, into `card-porcelain.png` and `card-steel.png`.

**Important fidelity limitation:** LibreOffice is a raster-rendering route for the supplied PowerPoint, not Canva’s native export engine. It can substitute unavailable fonts or interpret text spacing differently. A PNG output is not proof of exact Canva typography. The current renders preserve the supplied design intent, but final font fidelity is pending a native Canva PNG export from the owner. Do not describe the provisional renders as pixel-identical Canva exports.

For final approval, request full-resolution PNG exports of both portrait designs directly from Canva, then replace only the corresponding local raster files after comparing dimensions, text, photo placement, and crop. Keep the original `.pptx`; record the final export source/date if supplied. Verify any hotspot positioning again if the image dimensions or crop change.

## Digital-card interaction layer

The `/card` page uses the card as a raster image with an interaction layer. Hotspots and the QR/contact actions add functionality; they must not turn the original artwork into a redesigned card. Keep the raster’s aspect ratio, avoid stretching or clipping important content, and verify both variants on mobile and desktop.

The expanded QR is functional interface content and must target the owner-approved public recipient `/contact` URL. It is not a source-art replacement. Final production URLs have not been supplied; do not distribute preview-origin QR codes as final branding material.

## Final asset review

Before launch, compare the served photograph with the supplied `Business-Card-photo.webp`, review the contact-photo derivative, inspect both card images against the Canva source/native exports, and play the supplied hero clip. Check all three thumbnails and the video poster for correct loading. Confirm that no public media path resolves to Manus storage and that the independent static deployment includes the media files.

A final native Canva PNG export is recommended whenever exact font fidelity matters. The owner should approve final artwork and contact data before QR cards or other printed/digital collateral are distributed.

## Final artwork rendering

The final card rasters were re-exported after installing the exact GFS Didot and Lato font families referenced by the supplied PowerPoint. They preserve its original layout and graphics, with no new photograph or branding redesign. Runtime font installation is not required because these are static PNG assets. A native Canva PNG export remains the authoritative reference for a final pixel-level comparison.
