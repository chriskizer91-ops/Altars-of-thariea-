import json, sys
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment
from openpyxl.utils import get_column_letter
from openpyxl.worksheet.table import Table, TableStyleInfo
c = json.load(open(sys.argv[1])); out = sys.argv[2]
NAMES = {'1-gear': 'Gear', '2-altar-items': 'Altar items', '3-spells': 'Spells', '4-things-you-use-up': 'Use-up items', '5-key-items': 'Key items',
         '6-weaving': 'Weaving', '7-lore-to-find': 'Lore to find', '8-open-questions': 'Open questions', '9-pictures-needed': 'Pictures needed',
         '10-level-plan': 'Level plan', '11-what-teaches-what': 'What teaches what', '12-gear-by-level': 'Gear by level', '13-balance-notes': 'Balance notes'}
WIDE = {'Why': 46, 'Verdict (suggested)': 24, 'Answer': 50, 'What the picture should show': 60, 'Item': 26, 'What it is': 30, 'Notes': 46, 'What it does': 44, 'What it says': 44, 'Where it is found': 34, 'Teaches': 30, 'Taught today by': 34, 'Question': 44, 'Why it matters': 50,
        "Claude's suggestion (not a decision)": 60, 'What it is for': 60, 'Name or first words': 70, 'Strength while worn': 28, 'What the group gives': 40,
        'Suggested: this group teaches': 36, 'Suggested teacher in the new game': 34, 'Woven from': 30, 'Picture': 34, 'Name': 26, 'Spells and abilities to learn': 70, 'Gear found': 50, 'Taught by (proposal)': 44, 'Teaches (proposal)': 40, 'What the plan shows': 90, 'What could be done (proposal)': 70, 'What': 28, 'Land': 16, 'Rite that closes the land': 28, 'Gate': 40, 'Spell or ability': 24, 'Gear': 24, 'Makes': 22, 'Piece one': 22, 'Piece two': 22}
wb = Workbook(); ws = wb.active; ws.title = 'Start here'
lines = [['Altars of Thariea: item catalog (second draft, Dec 7, 2026: first trim)'], [],
 ['What this is', 'Everything that exists today across Eleven Altars, Cast of Five and Coven, in one place, sorted by what it would be in the new game.'],
 ['What it is not', 'A set of decisions. The Verdict column is Claude\'s suggestion: keep, join or set aside. Nothing is deleted. Your decisions are listed below.'], [],
 ['Sheet', 'Rows', 'What it holds']]
DESC = {'Gear': 'Everything worn: blades, bangles, rings, charms, necklaces. Old hats and robes are here with their suggested new kind.',
        'Altar items': 'Every altar piece: the ones built in Eleven Altars\' workshop and the look planned for each land.',
        'Spells': 'Every spell and ability from both games in one list, with what teaches it today and a suggested teacher.',
        'Use-up items': 'Herbs, tonics, flasks.', 'Key items': 'Story items and each land\'s rite.', 'Weaving': 'Two fully learned pieces make a new one.',
        'Lore to find': 'Pages, books and memory crystals, by land.', 'Open questions': 'What needs your call, and what you have answered.', 'Pictures needed': 'Kept items with no picture and no 3D model yet.',
        'Level plan': 'Second pass (Dec 8): the 20 levels across the 11 lands, with what is found and learned at each. A proposal.',
        'What teaches what': 'Second pass: every kept spell with its level, its land and the piece that teaches it. A proposal.',
        'Gear by level': 'Second pass: the kept gear in the order it is found. A proposal.',
        'Balance notes': 'Second pass: what the plan shows that needs your call.'}
for k, rows in c.items(): lines.append([NAMES[k], len(rows), DESC[NAMES[k]]])
lines += [[], ['Your decisions (Dec 7, 2026)'],
 ['Playable', 'Io and Kore only.'], ['Wearables', 'Ritual blade in hand; bangles and rings; charms and necklaces. No hats, veils or robes as gear.'],
 ['Old hats and robes', 'Become charms and bangles.'], ['What teaches', 'Altar items teach most spells and add strength; the few wearables teach a few.'],
 ['Spells', 'Coven\'s and Eleven Altars\' lists merged, doubles joined.'], ['Levels', '20, with gates at 5, 10, 15 and 20. Each level is an altar the witches build.'],
 ['Sources', 'Eleven Altars\' built gear and planned gear, Cast of Five\'s item art, Coven\'s herbs and items.'],
 ['Also listed', 'Things you use up, key story items, weaving recipes, lore pages and books.'],
 ['Slots', 'Five things to wear: blade, bangle, ring, charm, necklace. ("I accept you five suggested slots.")'],
 ['Group rule', 'Each altar group teaches its own kind of spell. ("I like the group rules for which altar items teach")'],
 ['Blades', 'Io gets staffs and knives; Kore gets scythes and knives.'], ['Harvest Moon', "Coven's version keeps the name."],
 ['Envoi', 'The Letter Wyrm is in. Io has a powerful summon.'], ['Shrinking', 'Join the near items, then decide which to remove, leaning on the ones already modeled. Claude uses logic and the lore to balance it.'],
 ['Final boss', "Coven's final boss logic: easy, medium, hard and crazy difficulty levels before the final fight."],
 ['Models', 'Use the full-size witch models; a lighter model may not be needed.'],
 ['Money', 'Crystal. ("Ships use crystal and so do shops for currency.")'], ['Maps', "Pip's Map is out. The player gets the 3D map and the mini map."],
 ['Air travel', '"air travel is the airship combat game"'], ['Costume skills', 'What the costumes taught is always known.'],
 ['Main focus', '"this game is the main focus currently."']]
for r in lines: ws.append(r)
ws['A1'].font = Font(bold=True, size=14)
for cell in ('A6', 'B6', 'C6'): ws[cell].font = Font(bold=True)
ws[f'A{len(c) + 8}'].font = Font(bold=True, size=12)
ws.column_dimensions['A'].width = 22; ws.column_dimensions['B'].width = 90 ; ws.column_dimensions['C'].width = 100
for row in ws.iter_rows(min_row=3): 
    for cell in row: cell.alignment = Alignment(wrap_text=True, vertical='top')
ws.column_dimensions['B'].width = 14
ws.column_dimensions['C'].width = 90
# decisions text is in column B: let it run on over the blank cells to its right (no wrap) so it reads on one line
for r in range(len(c) + 9, len(c) + 9 + 21):
    ws[f'B{r}'].alignment = Alignment(wrap_text=False, vertical='top')
ws['B3'].alignment = Alignment(wrap_text=False); ws['B4'].alignment = Alignment(wrap_text=False)
fill = PatternFill('solid', fgColor='EFE7F3')
for k, rows in c.items():
    s = wb.create_sheet(NAMES[k]); heads = list(rows[0].keys()); s.append(heads)
    for r in rows: s.append([('' if r[h] is None else r[h]) for h in heads])
    for i, h in enumerate(heads, 1):
        s.cell(row=1, column=i).fill = fill
        w = WIDE.get(h, max(12, min(26, max(len(str(h)), *(len(str(r[h])) for r in rows)) + 2)))
        s.column_dimensions[get_column_letter(i)].width = w
        if h in WIDE and WIDE[h] >= 28:
            for rr in range(2, len(rows) + 2): s.cell(row=rr, column=i).alignment = Alignment(wrap_text=True, vertical='top')
    t = Table(displayName='T' + ''.join(ch for ch in NAMES[k] if ch.isalnum()), ref=f'A1:{get_column_letter(len(heads))}{len(rows) + 1}')
    t.tableStyleInfo = TableStyleInfo(name='TableStyleLight1', showRowStripes=False); s.add_table(t)
wb.save(out); print('saved', out, [(w.title, w.max_row, w.max_column) for w in wb.worksheets], sum(w.max_row * w.max_column for w in wb.worksheets), 'cells at most')
