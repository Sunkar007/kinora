#!/bin/bash
# Rasterise the Kinora SVGs to transparent PNGs with headless Chrome.
B="$1"; S="${TMPDIR:-/tmp}"
CH="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
png() { # svg out w h
  local html="$S/_r.html"
  { printf '<html><head><style>svg{display:block;width:%spx;height:%spx}</style></head><body style="margin:0;background:transparent">' "$3" "$4"; sed -E 's/(<svg[^>]*) width="[0-9]+" height="[0-9]+"/\1/' "$1"; printf '</body></html>'; } > "$html"
  "$CH" --headless=new --hide-scrollbars --force-device-scale-factor=1 --default-background-color=00000000 \
    --window-size=$3,$4 --screenshot="$2" "file://$html" >/dev/null 2>&1
}
mkdir -p "$B/png/logo" "$B/png/icon" "$B/png/favicon"
png "$B/logo/kinora-wordmark-paper.svg" "$B/png/logo/kinora-wordmark-paper@2x.png" 1236 357
for s in 1024 512; do png "$B/icon/kinora-icon-c-black.svg" "$B/png/icon/kinora-icon-c-black-$s.png" $s $s; done
# apple-touch-icon: icon C on a full square (iOS rounds the corners itself)
sed 's/rx="28"//' "$B/icon/kinora-icon-c-black.svg" > "$S/_touch.svg"; png "$S/_touch.svg" "$B/png/favicon/apple-touch-icon.png" 180 180; rm -f "$S/_touch.svg"
rm -f "$S/_r.html"; echo done
