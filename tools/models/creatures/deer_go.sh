#!/bin/sh
# deer_go.sh body|red|elk|grove "<keys to picture>" [--preview]   (SET=main|moves|pair)
D=$(cd "$(dirname "$0")/.." && pwd); W=/home/claude/work
case $1 in body) S=deer; O=common/deer;; red) S=antlers; O=heartwood/antlers_red;; elk) S=antlers; O=mirrormere/antlers_elk;; grove) S=antlers; O=heartwood/antlers_grove;; esac
[ "$1" = none ] || $D/slot.sh $W/venv/bin/python $D/creatures/$S.py $1 $W/new/$O.data.js $3 2>&1 | grep -v "field$" | tail -${TAILN:-16}
for k in $2; do [ $k = none ] && continue; $D/slot.sh node $D/shoot.mjs $k $W/out/$k-new.jpg --new $W/new --set ${SET:-main} --w ${WD:-640} 2>&1 | tail -3; done
