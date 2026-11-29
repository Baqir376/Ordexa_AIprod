"""Sound-alike hint quality on transcripts: recall (right brand in the list), first (right brand ranked first among
the candidates for the same heard words) and list size. Usage: hint_eval.py <module.py> results...json"""
import importlib.util, json, sys
import openpyxl

names = [str(r[1]).strip() for r in openpyxl.load_workbook(str(__import__('pathlib').Path(__file__).parents[3] / 'medicine_data.xlsx'), read_only=True).active.iter_rows(values_only=True) if r[1]]
spec = importlib.util.spec_from_file_location("ph", sys.argv[1]); ph = importlib.util.module_from_spec(spec); spec.loader.exec_module(ph)
hit = first = tot = 0; sizes = []
for f in sys.argv[2:]:
    for r in json.load(open(f, encoding='utf-8')):
        c = ph.candidates([r['text']], names); sizes.append(len(c))
        for b, _ in r['items']:
            tot += 1
            mine = [x for x in c if x['brand'] == b]
            if not mine: continue
            hit += 1
            words = set(mine[0]['heard'].split())
            rivals = [x for x in c if words & set(x['heard'].split())]
            first += max(rivals, key=lambda x: x['score'])['brand'] == b
print(f"recall {100*hit/tot:5.1f}  first {100*first/tot:5.1f}  list {sum(sizes)/len(sizes):4.1f}")
