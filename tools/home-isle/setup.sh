#!/bin/sh
# setup.sh: gets a work folder ready to build Home Isle (run once; again after the machine has been wiped).
# Reads Coven of the Moon Faire's witch files and the veil-and-brim experiment (Cast of Five repo); writes only in the
# work folder (ALTARS_WORK, default /home/claude/work/home-isle/work). Then: node tools/home-isle/build.mjs
set -e
HERE=$(cd "$(dirname "$0")" && pwd)
REPO=$(cd "$HERE/../.." && pwd)
WORK=${ALTARS_WORK:-/home/claude/work/home-isle/work}
COVEN=${ALTARS_COVEN:-/home/claude/chriskizer91-ops/coven-of-the-moon-faire}/game/witches
VB=${ALTARS_VB:-/home/claude/the-cast-of-five-on-thariea-/experiments/veil-and-brim}
mkdir -p "$WORK/coven" "$WORK/gen"
cp "$COVEN"/io/* "$COVEN"/kore/* "$WORK/coven/"
cp "$VB/io-brim/source/io_brim.js" "$WORK/coven/"
WORK_IO="$WORK/coven" && WORK="$WORK_IO" node "$VB/io-brim/source/make-io.mjs"      # Coven's own make-io: io_plus.js
WORK=${ALTARS_WORK:-/home/claude/work/home-isle/work}
cd "$WORK"
[ -f package.json ] || echo '{ "name": "altars-home-isle-work", "private": true, "type": "module", "dependencies": { "esbuild": "^0.28.2", "three": "0.187.0", "three-mesh-bvh": "^0.10.0" } }' > package.json
npm install --silent
python3 -I "$REPO/game/shared/make_tex.py" "$WORK/gen/meadow_tex.js"
