#!/bin/sh
# compare.sh <key>: the old and the new model, same light, same camera, one picture: out/<key>-compare.jpg (old on top)
D=$(cd "$(dirname "$0")" && pwd); W=/home/claude/work; mkdir -p $W/out
BETTER=old $D/slot.sh node $D/shoot.mjs $1 $W/out/$1-old.jpg --w 560 | tail -1; $D/slot.sh node $D/shoot.mjs $1 $W/out/$1-new2.jpg --new $W/new --w 560 | tail -1
python3 -I - $W/out/$1 <<'P'
import sys; from PIL import Image, ImageDraw
b=sys.argv[1]; a,c=[Image.open(b+x).convert('RGB') for x in ('-old.jpg','-new2.jpg')]; w=max(a.width,c.width); S=Image.new('RGB',(w,a.height+c.height+56),(20,16,28)); d=ImageDraw.Draw(S); d.text((10,8),'BEFORE',fill=(255,220,140),font_size=16); S.paste(a,(0,28)); d.text((10,a.height+36),'AFTER',fill=(140,255,190),font_size=16); S.paste(c,(0,a.height+56)); S.save(b+'-compare.jpg',quality=88)
P
