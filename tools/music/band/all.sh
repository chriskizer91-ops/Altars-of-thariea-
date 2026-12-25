#!/bin/bash
# all.sh [ids]: play every song again, three at a time
cd "$(dirname "$0")"; ids=${@:-cold-heart home-isle glass battle heartisle bogmire stormwall harvest honeysuckle northwood heartwood frostcrown mesas noi boss mirrormere title ending rite altar}
printf '%s\n' $ids | xargs -P3 -I{} sh -c 'python3 play.py {} > /tmp/o_{} 2>&1 || echo FAILED {}'; echo finished
