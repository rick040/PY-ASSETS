#!/usr/bin/env bash
# 4:5 feed versions (1080x1350) of the 9:16 Meta ads, made from the rendered 9:16 files.
#
# All key content of the 9:16 templates sits in the safe zone (top 250 px, bottom 340 px free),
# roughly y=250 to y=1650. Two modes:
#   fit  : take the band y=190..1710 (1520 px), scale it to 960x1350 and centre it on a 1080x1350
#          background filled with the frame's own corner colour (follows fades, no colour seam).
#          For templates on a flat PY-Blauw background.
#   crop : plain centre crop to 1080x1350. For templates with a full-bleed illustration (Amsterdam Light).
#
# Usage: bash scripts/render-4x5.sh            (from remotion/)
set -euo pipefail
cd "$(dirname "$0")/.."
OUT=out/meta-4x5
mkdir -p "$OUT"

# ad name | source (relative to out/) | mode
LIST='
RTM_02_Lijstje_Hofplein|lijstje/hofplein|fit
RTM_03_Kaartje_Markthal-Hofplein|kaartje/markthal|fit
RTM_04_Appje_ShoppingCenter|chat/shopping-center|fit
AMS_02_Light_Artis-Plantage|amsterdam-light/6-dagje-artis-avondje-licht|crop
AMS_03_Kaartje_Carre-Plantage|kaartje/carre|fit
AMS_05_Appje_BosEnLommer|chat/bos-en-lommerplantsoen|fit
EHV_02_Kaartje_Stratumseind-DLL|kaartje/stratumseind|fit
EHV_03_Kaartje_VanAbbe-TD|kaartje/van-abbemuseum|fit
EHV_05_Lijstje_Evoluon|lijstje/evoluon|fit
MH_01_Kaartje_Maassilo|kaartje/maassilo|fit
MH_02_Kaartje_ArtHotel|kaartje/art-hotel-rotterdam|fit
MH_03_Appje_ArtHotel|chat/maashaven-art-hotel|fit
MH_04_Kaartje_SpelenBijBeelen|kaartje/spelen-bij-beelen|fit
MH_05_Appje_SpelenBijBeelen|chat/maashaven-spelen-bij-beelen|fit
MH_06_Bordje_RotterdamZuid|bordje/maashaven-uitjes|fit
MH_07-08_ReserverenLoont|reserveren/maashaven|fit
CRQ_01_KlokTiktDoor|cruquius-9-euro/de-klok-tikt-door|fit
'

FIT='[0:v]split=2[a][b];[a]crop=8:8:0:0,scale=1080:1350:flags=neighbor[bg];[b]crop=1080:1520:0:190,scale=960:1350:flags=lanczos[fg];[bg][fg]overlay=60:0,format=yuv420p[v]'
CROP='[0:v]crop=1080:1350:0:285,format=yuv420p[v]'

echo "$LIST" | while IFS='|' read -r name src mode; do
  [ -z "$name" ] && continue
  if [ "$mode" = crop ]; then f="$CROP"; else f="$FIT"; fi
  echo "-> $OUT/${name}_4x5.mp4  (from $src.mp4, $mode)"
  ffmpeg -v error -y -i "out/$src.mp4" -filter_complex "$f" -map '[v]' \
    -c:v libx264 -preset slow -crf 18 -profile:v high -r 60 -movflags +faststart \
    "$OUT/${name}_4x5.mp4" </dev/null
done
