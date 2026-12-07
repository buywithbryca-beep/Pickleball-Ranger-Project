# Approved digital-card media

## Scope and files

Prepared only the approved media and this note. No app, style, test, Git, icon, typography, portrait, colour or layout changes were made. No external provider or API was used.

- Original: `/home/ubuntu/upload/DigitalCard_Animated.mp4`.
- Exact source copy for the application: `public/media/digital-card-animated.mp4` (2,669,863 bytes).
- Full, uncropped final frame: `public/media/digital-card-final.jpg` (720 × 1280, 82,957 bytes). This is decoded source frame 239 at 9.958333 seconds, encoded as high-quality JPEG; nothing was removed, drawn, replaced or regenerated. It retains the source's baked text, icons, portrait and final monogram lighting.
- Public paths: `/media/digital-card-animated.mp4` and `/media/digital-card-final.jpg`.

The public MP4 preserves the original approved upload byte-for-byte and is sufficient as the repository source asset. The parent implementation should include it in its eventual commit; no commit was created here.

### Integrity and playability

Source and public-copy SHA-256 (identical; `cmp` also succeeded):

```text
65da4551ec72df75ba3ac825cb86f6fd879d2a91f33374dd483413eeb2e26e3e
```

Final JPEG SHA-256:

```text
0619daf415997b1aa6245d7285744c24f7a306e64c2d6d7774d6aa83a703e691
```

`ffprobe` reports MP4, progressive H.264/AVC High profile, level 3.1, `avc1`, `yuv420p`, 720 × 1280 (9:16), 24 fps, 240 video frames and exactly **10.000000 seconds of video**. There is an AAC-LC stereo 48 kHz audio track lasting 10.026667 seconds; the container duration is consequently **10.026667 seconds**. Keep playback muted as requested. Full FFmpeg audio/video decoding finished with no errors, and a separate raw decode produced all 240 video frames. Browser-device playback remains for the parent to test; a successful local decode is not a claim of iPhone/Android testing.

The `moov` atom is already before `mdat` (offsets 62,477 and 1,062,493 respectively), so there is no need to remux the approved exact copy for metadata-first streaming.

## What actually animates

Inspected native-resolution opening/final frames and a source contact sheet at 0, 0.5, 1, 1.5, 2, 3, 5, 7, 9 and 9.958333 seconds.

**The complete card is already visible at 0 seconds.** The portrait, name, contact information, Save Contact button and all four footer items remain in place throughout the sampled frames. There is no staged introduction, button reveal, fade-out, scene change or end slate. The visible motion is a subtle warm/gold light sweep along the embossed **SW** monogram in the pale top background. The first 1–2 seconds show this highlight near the upper S; later frames move it along other monogram edges; the final frame has the highlight toward the right W. Small codec/lighting differences do not represent a new layout.

### Intro recommendation

The owner rejected the fast-forwarded intro and subsequently requested one additional pass. Play the unchanged MP4 **twice at `playbackRate = 1`**, muted and inline, preserving its original approximately ten-second pace per pass (about twenty seconds total), then retain the supplied final JPEG. Keep real HTML hotspots usable while it plays; tapping to skip should immediately show the final JPEG. Display the final JPEG immediately for reduced motion or playback failure. Do not loop indefinitely, retime or trim the approved source. The typewriter repeats for about twenty seconds and then holds the full exact placeholder; focus/typing or reduced motion stops it.

The earlier 5× implementation was a playback setting, not a modified file. It is superseded. The current 30-second stall safeguard permits both normal-speed plays rather than stopping after the first pass or 2.5 seconds. The MP4 remains byte-identical; no retimed or trimmed derivative was created.

## Exact baked-in content

| Field | Observed artwork | Comparison with approved instructions |
| --- | --- | --- |
| Name | `Sam` / `Wolves` on two lines | Correct: Sam Wolves |
| Professional title | `REALTOR®` | Present; no brokerage name/details are visible |
| Phone | `(587) 889-5723` | Matches +1 (587) 889-5723; country prefix is not printed |
| Email | `Samuelwall99@outlook.com` | Exact match |
| Location | `Calgary, AB` | Printed in artwork |
| Website | `www.samwolves.com` | Printed URL only; production-domain availability/configuration was not externally verified |
| Button | `Save Contact` | Person-with-plus icon at left, download-to-tray icon at right |

Contact-row icons, top to bottom: telephone handset, envelope, location pin, globe. No independently reusable original portrait file was created from the baked composition.

### Footer: exact order and intended semantics

Left to right, with the artwork's existing labels unchanged:

1. **Listings** — outlined house icon. The owner's latest request directs this to the top of Sam's existing landing page (`/` or approved website URL), not `/#listings`, with the supplied hero autoplaying muted and inline subject to browser/reduced-motion restrictions. The original label/icon remain unchanged.
2. **Book a Showing** — calendar icon. Intended for a showing/appointment action. The media does not identify a verified booking URL; do not invent one.
3. **Message Me** — speech bubble with three dots. Intended for messaging Sam; SMS to the confirmed number is a reasonable direct implementation, not a claim of an existing backend integration.
4. **Scan My Card** — stylized QR glyph. Intended to open the requested full-screen real QR overlay pointing at production `/connect`. The baked glyph is decorative and must not be treated as the actual QR payload.

There are **no Instagram, Facebook, LinkedIn, WhatsApp or other social-media logos** in the approved footer. Do not substitute or add such icons without approval. Three thin vertical dividers separate the four existing footer groups.

## Coordinate map: 720 × 1280 source space

Origin is top-left. All rectangles below use `(x, y, width, height)` with an exclusive right/bottom edge. Visible envelopes were measured on the final frame using a light-pixel threshold; allow roughly 1–2 source pixels for antialiasing. Their geometry also matches the sampled opening frames. These are data for real HTML controls, **not instructions to repaint the asset**.

### Visible control and contact envelopes

| Element | Source rectangle |
| --- | --- |
| Name/title block, approximate | `(381, 333, 208, 160)` |
| Entire contact block | `(382, 698, 293, 170)` |
| Phone icon + text | `(384, 698, 178, 25)` |
| Email icon + text | `(384, 749, 290, 20)` |
| Location icon + text | `(386, 794, 139, 26)` |
| Website icon + text | `(383, 844, 230, 24)` |
| Save Contact button, including its existing icons | `(382, 926, 249, 58)` |
| Listings house glyph | `(68, 1162, 44, 39)` |
| Listings label | `(60, 1218, 60, 17)` |
| Book a Showing calendar glyph | `(245, 1162, 37, 39)` |
| Book a Showing label | `(200, 1218, 128, 17)` |
| Message Me speech-bubble glyph | `(423, 1163, 41, 38)` |
| Message Me label | `(392, 1218, 102, 17)` |
| Scan My Card / decorative QR glyph | `(595, 1163, 39, 38)` |
| Scan My Card label | `(558, 1218, 112, 17)` |

### Suggested invisible functional hit rectangles

Keep original baked visuals, with transparent semantic HTML buttons/anchors and accessible labels over them. Do not draw another visible copy of the text or glyph. A visible focus treatment may be used on keyboard focus without changing the resting design.

| Action | Suggested source-space hit rectangle |
| --- | --- |
| Call Sam — final implementation | `(375, 680, 312, 55)` |
| Email Sam — final implementation | `(375, 735, 312, 55)` |
| Location, if made interactive | `(375, 784, 312, 46)` |
| Website shortcut | `(375, 833, 312, 46)` |
| Save Contact | `(374, 911, 264, 88)` |
| Listings | `(0, 1144, 167, 112)` |
| Book a Showing | `(167, 1144, 193, 112)` |
| Message Me | `(360, 1144, 166, 112)` |
| Scan My Card / open real QR | `(526, 1144, 194, 112)` |

At a 360 CSS-pixel artwork width, source pixels scale by 0.5. The footer hits then have 56 CSS-pixel height; the expanded Save Contact hit has 44 CSS-pixel height. The final phone/email regions are enlarged invisibly to 55 source pixels high, giving distinct non-overlapping targets over 24 CSS pixels high at the tested 320px portrait viewport. Location remains noninteractive. The closely spaced baked contact rows cannot each have 44 CSS-pixel vertical targets without overlapping; larger call/text alternatives are available on `/connect` and the showing dialog without changing the art.

Map coordinates into the actual **contained artwork box**, not the viewport: `left = x/720 × artworkWidth`, `top = y/1280 × artworkHeight`, with equivalent width/height scaling. If using `object-fit: contain` inside a larger element, include the letterbox offsets or wrap the media and hotspots in the same exact 9:16 box. Keep safe-area padding outside this coordinate system. Do not crop the card to fill the screen.

## Text-entry placement

There is **no text-entry box, send arrow or reserved entry-field outline** in the approved media. Do not pretend a baked control exists for this feature and do not erase any approved content to make space.

Suggested placement for the separately requested minimalist HTML contact-exchange input: the unoccupied steel-coloured patch beneath Save Contact and above the footer, approximately **`(374, 1008, 310, 96)`**. This avoids the portrait, contact rows, Save Contact button and footer. It is a placement suggestion only; the supplied assets remain untouched.

This patch is only about 155 CSS pixels wide on a 360-pixel-wide card. The owner explicitly requested a smaller typewriter font because the earlier one-line phrase was cut off: the resting placeholder now uses 10px type with wrapping and compact padding, while actual editable text remains 16px and the expanded placeholder remains 12px. This newer instruction supersedes the initial recommendation to retain clipping. Keep the field minimalist and expand on focus into the existing mobile-keyboard-aware full-width input panel. Do not permanently cover or move existing approved buttons; account for `visualViewport`/safe areas when expanded.

## Extraction command

```sh
cp /home/ubuntu/upload/DigitalCard_Animated.mp4 public/media/digital-card-animated.mp4
ffmpeg -hide_banner -loglevel error \
  -i /home/ubuntu/upload/DigitalCard_Animated.mp4 \
  -vf "select='eq(n,239)'" -frames:v 1 -q:v 1 \
  public/media/digital-card-final.jpg
```

Temporary inspection frames/contact-sheet files are under `/tmp/sam-card-inspect/` only, not part of the app deliverable. No alternate artwork, icon asset or photograph was generated.
