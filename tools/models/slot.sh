#!/bin/sh
# slot.sh <command...>: waits for one of 4 places, so many helpers can share this machine without filling its memory
i=0; while :; do for n in 1 2 3 4; do exec 9>/tmp/model-slot-$n; if flock -n 9; then "$@"; exit $?; fi; done; sleep 1; done
