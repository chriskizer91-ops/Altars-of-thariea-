#!/bin/sh
# landshot.sh <page.html> <out.jpg> [views...]: see landshot.mjs in the page tool's folder (/home/claude/work/hp)
P=$(realpath $1); O=$(realpath -m $2); shift 2; cd /home/claude/work/hp && /home/claude/altars-of-thariea-/tools/models/slot.sh xvfb-run -a node --max-old-space-size=3500 landshot.mjs $P $O "$@" 2>&1 | tail -${TAILN:-12}
