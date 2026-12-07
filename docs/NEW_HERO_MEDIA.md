# New homepage hero media

## Files and provenance

- `public/media/sam-wolves-hero.mp4` — exact, byte-for-byte copy of user-supplied `/home/ubuntu/upload/Sam_Wolves_Hero.mp4`. Public URL: `/media/sam-wolves-hero.mp4`. Size: **4,529,294 bytes (4.529294 MB; 4.319471 MiB)**, below 5 MB. No transcoding, trimming, cropping, remuxing, audio removal, or visual alteration.
- `public/media/sam-wolves-hero-poster.jpg` — the **00:00.000 opening frame** extracted directly from the supplied video with FFmpeg, JPEG quality setting `-q:v 2`. **1280 × 720**, 188,190 bytes. The first frame is already stable and meaningful; no black opening or fade. No crop, resize, text overlay, retouching, or generated content; only the JPEG encoding inherent in a frame export. Public URL: `/media/sam-wolves-hero-poster.jpg`.
- `originals/Calgary-Script-Typography-Reference.png` — unchanged preservation copy of `/home/ubuntu/upload/CalgaryRealEstateatSunset(1).png`, 1,929,923 bytes. Byte equality verified with `cmp`. **This PNG was not opened, displayed, decoded, or visually inspected.**

Video SHA-256 (source and public copy identical):

```text
19e5332d975bffc1d26b8a65a29217b17607bdb18a1071e6884d3cf7de3f1b49
```

## Technical compatibility

MP4 container; **1280 × 720 (16:9)**; H.264/AVC **High profile, Level 3.1**, `yuv420p`, **24 fps**, 240 video frames. Video stream duration: **10.000 seconds**. Total container duration: **10.026667 seconds**, including the original AAC-LC stereo audio stream at 48 kHz. Audio is retained intact; the site should mute playback rather than alter the file.

H.264 8-bit 4:2:0 in MP4 with AAC-LC is a conventional modern browser playback combination (Safari/iOS, Chromium-based browsers, and supported Firefox platforms). The MP4 `moov` metadata atom precedes `mdat`, supporting progressive startup without rewriting the source. Full-file FFmpeg video/audio decode completed without errors. Actual deployed-browser autoplay, looping, and HTTP range behavior remain implementation/runtime QA, not verified by this media-only task. Use `muted`, `playsInline`, and a poster for background autoplay; honor reduced motion with the poster.

## Composition observed from video only

Representative frames were inspected at **0, 0.5, 2, 4, 6, 8, and 9.5 seconds**. The composition is already an entire designed homepage hero rather than clean scenic footage:

- A large static portrait presented as Sam occupies the left side, approximately x=50–460, y=115–720.
- Upper-left baked-in branding reads “SW / Sam Wolves / REAL ESTATE.”
- A baked-in navigation row spans the top: “Home,” “Listings,” “Buying,” “Selling,” “About,” “Contact,” plus “Book a Consultation.”
- Center/right baked-in typography reads “CALGARY REAL ESTATE,” “Buy, Sell or Invest with Confidence,” and “Local expertise, market insight, and a client-first approach to real estate in Calgary.”
- Baked-in button artwork at approximately x=640–1150, y=430–495 reads “View Listings” and “Book a Consultation.” These are video pixels, not interactive controls.
- Calgary skyline, river, park, bridge, clouds, and traffic form the background. Across samples the background moves/changes toward dusk while the portrait and interface remain positioned consistently. The opening is warmer/brighter than the ending, so a completely seamless loop should not be assumed.

## Placement recommendation and collision risks

**Do not add another portrait, logo, navigation bar, hero headline, paragraph, or conventional CTA row over the video.** The supplied clip already has these elements baked in. There is **no substantial blank text-safe region**: the left is occupied by the portrait, the right by the headline and buttons, the top by branding/navigation, and the bottom by busy scenery. Any typography inspired by the separate reference should be placed outside this composition unless a specific non-colliding treatment is agreed.

Preserve the full **16:9 frame** with an aspect-ratio-constrained, uncropped presentation (`object-fit: contain` or intrinsic width/height sizing). A full-viewport `cover` treatment, especially on portrait mobile screens, will crop Sam, branding, and/or copy. Do not stretch. On narrow displays, keep the complete media visible and supply real readable, accessible navigation/actions in an adjacent section rather than duplicate overlaid artwork. If the implementation uses aligned transparent hit areas for the baked-in desktop controls, retain accessible names/focus indicators and verify alignment at every breakpoint; pixels alone are not functional buttons or semantic text.

No external storage, external providers, image APIs, image generation, attached-image viewing, app/code/style/test edits, Git operations, or card-asset changes were used for this preparation.
