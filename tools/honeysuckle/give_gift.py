"""give_gift.py: the baked arrivals of the lands after the Honeysuckle tower carry its gift (Dec 22, 2026).

    python3 -I tools/honeysuckle/give_gift.py            reads game/shared/journey.js for where the tower stands on the journey

Each land's <land>_arrive.json (made by its own tools/<land>/arrive.mjs) is the state its own page and its virtual play
testers start from. Every land after 'honeysuckle' in LANDS gets save.gifts.honeysuckle = true, every land before it none.
Run it again after moving the tower or remaking an arrival. Nothing else in the files is changed."""
import glob, json, os, re
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
ids = re.findall(r"\{ id: '([a-z-]+)', n:", open(os.path.join(R, 'game/shared/journey.js'), encoding='utf-8').read())
at = ids.index('honeysuckle')
for i, land in enumerate(ids):
    for f in glob.glob(os.path.join(R, 'game', land, '*_arrive.json')):
        s = open(f, encoding='utf-8').read(); has = re.search(r'\n(\s*)"gifts": \{"honeysuckle": true\},', s)
        if land == 'honeysuckle' or i < at:
            if has: s = s.replace(has.group(0), '', 1)
        elif not has:
            m = re.search(r'\n(\s*)"save": \{', s); assert m, f
            s = s[:m.end()] + '\n' + m.group(1) + ' "gifts": {"honeysuckle": true},' + s[m.end():]
        json.loads(s); open(f, 'w', encoding='utf-8').write(s); print(land, 'gift' if '"gifts"' in s else '-', os.path.relpath(f, R))
