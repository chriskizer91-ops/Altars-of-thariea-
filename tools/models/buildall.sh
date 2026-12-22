#!/bin/sh
# buildall.sh <folder> [lands...]: builds every land (or those named) into a folder, four at a time; says what failed
D=$(cd "$(dirname "$0")" && pwd); O=$1; shift; mkdir -p $O; [ $# = 0 ] && set -- northwood honeysuckle mesas home-isle mirrormere bogmire heartwood harvest stormwall frostcrown glass heartisle
for l in "$@"; do echo $l; done | xargs -P4 -I{} sh -c "TAILN=60 $D/landbuild.sh {} $O/{}.html > $O/{}.log 2>&1; if grep -q '^built' $O/{}.log; then echo {} \$(stat -c %s $O/{}.html); else echo {} FAILED; grep -m2 'ERROR' $O/{}.log | cut -c1-260; fi"
