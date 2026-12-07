# Website portrait: original-pixel cutout

The rejected hero used the grey studio portrait with broad CSS fades. The corrected hero uses a transparent silhouette with no portrait opacity masks, no grey rectangle, and no fading across Sam's body. The supplied Calgary background remains behind him. Only the homepage portrait presentation changed; the card, recipient page, workspace, layout and removed sections were not redesigned.

Source: `public/media/sam-card-portrait.webp` (944×993, an existing crop of the supplied photograph). Output: `public/media/sam-website-cutout.png` (944×993 RGBA, lossless PNG). Every output RGB value matches the source exactly; the only added information is alpha transparency. No generative fill, skin/face editing, suit reconstruction or colour/lighting adjustments were performed. Originals and the card image were not overwritten.

The foreground was separated locally using OpenCV GrabCut with loose background/subject seeds and one-pixel alpha antialiasing. No image was sent to a service, and no API, model provider or account was added. Optional reproduction: `python3 -m pip install opencv-python-headless pillow numpy`, then `python3 scripts/prepare-website-portrait.py`. The script is not run by the build and Python is not needed by any production host. The committed static PNG is the runtime asset.

Railway, Render and Vercel continue to serve the same portable application. No new environment variables. Builder suspension does not affect the PNG or independently deployed frontend.

Source SHA-256: `b88aa98b1d8a33ca64d252eb966a632631ea4f4488f5c3f26509ba083308dfc9`

Output SHA-256: `9f860797cd6340971e25723d78798d238c38a35e4f1108e2e68b8cfdc1cd4e3c`
