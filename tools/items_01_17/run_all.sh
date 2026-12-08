#!/bin/sh
# Rebuild all seventeen game models (about 15 seconds each), then the manifest.
cd "$(dirname "$0")"
export PYTHONDONTWRITEBYTECODE=1
for f in item01_bog_oak_knife item02_acorn_knife item03_sea_glass_knife item04_first_crescent item05_reapers_scythe \
         item06_frost_scythe item07_eel_skin_cord item08_astrolabe_bangle item09_hoarfrost_bell item10_reed_necklace \
         item11_gull_wing_necklace item12_oakleaf_ring item13_little_crescent_knives item14_brass_crescents \
         item15_briar_crowns item16_drip_candles item17_lilac_blossom; do
  echo "== $f"; python3 $f.py 2>&1 | tail -1
done
python3 make_manifest.py
