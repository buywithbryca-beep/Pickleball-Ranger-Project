#!/usr/bin/env python3
"""Create a website-only transparent portrait without generating/retouching pixels.

Optional asset-preparation tool, not a runtime or build dependency.
Install: python3 -m pip install opencv-python-headless pillow numpy
The original/card images are never overwritten. Output RGB must match source RGB.
"""
from pathlib import Path
import argparse
import cv2
import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--output', type=Path, default=ROOT / 'public/media/sam-website-cutout.png')
args = parser.parse_args()
source = ROOT / 'public/media/sam-card-portrait.webp'
rgb = np.array(Image.open(source).convert('RGB'))
height, width = rgb.shape[:2]
mask = np.zeros((height, width), np.uint8)
background = np.zeros((1, 65), np.float64)
foreground = np.zeros((1, 65), np.float64)
cv2.setRNGSeed(0)
# A loose silhouette gives certain-background seeds on both sides of the studio
# portrait; a rectangular seed alone incorrectly retains the darker right wall.
outline = np.array([
    (470, 50), (525, 65), (560, 100), (574, 150), (588, 185),
    (588, 225), (565, 254), (566, 300), (610, 328), (706, 365),
    (733, 420), (750, 520), (772, 670), (786, 734), (775, 775),
    (750, 817), (738, 863), (758, 992), (286, 992), (310, 918),
    (305, 875), (275, 808), (255, 730), (239, 600), (242, 495),
    (253, 410), (275, 379), (358, 341), (415, 312), (427, 280),
    (416, 249), (386, 229), (381, 195), (394, 161), (393, 115),
    (417, 76),
], dtype=np.int32)
window = np.zeros((height, width), np.uint8)
cv2.fillPoly(window, [outline], 255)
window = cv2.dilate(window, np.ones((25, 25), np.uint8))
mask[window > 0] = cv2.GC_PR_FGD
cv2.circle(mask, (480, 195), 40, cv2.GC_FGD, -1)
cv2.fillPoly(mask, [np.array([
    (400, 390), (600, 390), (680, 600), (670, 960), (360, 960),
    (310, 600),
], dtype=np.int32)], cv2.GC_FGD)
cv2.grabCut(cv2.cvtColor(rgb, cv2.COLOR_RGB2BGR), mask, None,
            background, foreground, 5, cv2.GC_INIT_WITH_MASK)
subject = np.isin(mask, [cv2.GC_FGD, cv2.GC_PR_FGD]).astype(np.uint8)
# Discard detached studio-background islands, not parts of the person.
count, labels, stats, _ = cv2.connectedComponentsWithStats(subject, connectivity=8)
if count < 2:
    raise RuntimeError('No foreground was extracted')
largest = 1 + np.argmax(stats[1:, cv2.CC_STAT_AREA])
subject = (labels == largest).astype(np.uint8) * 255
# One-pixel antialias only; no wide fade, recolouring or generative fill.
alpha = cv2.GaussianBlur(subject, (3, 3), .45)
rgba = np.dstack([rgb, alpha])
assert np.array_equal(rgba[:, :, :3], rgb), 'Portrait RGB pixels changed'
assert np.mean(alpha == 0) > .25, 'Studio background was not removed'
assert np.mean(alpha == 255) > .1, 'Subject was lost'
args.output.parent.mkdir(parents=True, exist_ok=True)
Image.fromarray(rgba).save(args.output, optimize=True)
print(f'Created {args.output}, {width}x{height}, exact original RGB, foreground {np.mean(alpha > 0):.1%}')
print('Subject bounds:', Image.fromarray(alpha).getbbox())
