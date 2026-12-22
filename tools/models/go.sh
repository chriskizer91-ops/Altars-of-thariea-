#!/bin/sh
# go.sh <script> <kind> <land/key> [--preview]: sculpts and bakes creatures/<script>.py <kind>, then pictures it (out/<key>-new.jpg)
D=$(cd "$(dirname "$0")" && pwd); W=/home/claude/work; mkdir -p $W/out $W/new; K=$(basename $3)
$D/slot.sh $W/venv/bin/python $D/creatures/$1.py $2 $W/new/$3.data.js $4 2>&1 | grep -v "field$" | tail -${TAILN:-14}
$D/slot.sh node $D/shoot.mjs $K $W/out/$K-new.jpg --new $W/new --set ${SET:-main} 2>&1 | tail -3
