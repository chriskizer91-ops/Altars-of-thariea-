#!/bin/sh
# landbuild.sh <land> <out.html> [folder]: builds one land with the remade models, and with a helper's own folder on top
# (folder/{creatures,kits,plants,patches,kinds}); BETTER=old builds it as it was. The finished game's own pages: /tmp/b0/<land>.html
D=$(cd "$(dirname "$0")" && pwd); case $1 in bogmire)V=BOG;;frostcrown)V=FROST;;heartisle)V=HEART;;heartwood)V=HW;;honeysuckle)V=HONEY;;home-isle)V=HOME;;mirrormere)V=MERE;;northwood)V=NORTH;;stormwall)V=STORM;;*)V=$(echo $1|tr a-z A-Z);;esac
[ -n "$3" ] && export BETTER_ADD=$3; mkdir -p $(dirname $2); export ${V}_OUT=$(realpath -m $2); $D/slot.sh node $D/../$1/build.mjs 2>&1 | tail -${TAILN:-3}
