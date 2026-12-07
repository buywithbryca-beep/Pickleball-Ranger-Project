#!/usr/bin/env bash
set -euo pipefail
# Optional source-artwork rebuild; not needed for hosting the already exported PNG assets.
# Ubuntu prerequisites: libreoffice, poppler-utils, fonts-lato, fonts-gfs-didot.
# Run from the repository root. Never overwrite the source PowerPoint.
out="$(mktemp -d)"
trap 'rm -rf "$out"' EXIT
libreoffice "-env:UserInstallation=file://$out/lo-profile" --headless --convert-to pdf --outdir "$out" originals/Sam-Wolves-Canva-Template.pptx
pdftoppm -f 1 -singlefile -scale-to 1800 -png "$out/Sam-Wolves-Canva-Template.pdf" public/media/card-porcelain
pdftoppm -f 2 -singlefile -scale-to 1800 -png "$out/Sam-Wolves-Canva-Template.pdf" public/media/card-steel
