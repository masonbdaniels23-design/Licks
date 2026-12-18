"""Run from the Licks root. Builds a temporary map, preserving the authored van orientations."""
import json
import pathlib
import subprocess
import tempfile

root = pathlib.Path.cwd()
base = pathlib.Path(__file__).resolve().parent
data = json.loads((base/'plan.json').read_text())
levels = [(base/l['file']).read_text().splitlines() for l in data['levels']]
for grid in levels + [(base/'heights.txt').read_text().splitlines()]:
    assert len(grid) == 24 and all(len(r) == 24 for r in grid)
def symbol(point):
    x,y,z = point
    return levels[z][y][x]
assert len(data['safes']) == 4 and 36 <= len(data['loot']) <= 48
for item in data['safes']:
    assert symbol(item['cell']) == 'H' and symbol(item['interactionCell']) == 'J'
    assert symbol(item['cover']) in 'CH'
for item in data['loot']:
    assert symbol(item['surfaceCell']) in 'CH' and symbol(item['cell']) in 'LJ'
    assert [a-b for a,b in zip(item['cell'],item['surfaceCell'])][:2] == item['face']
assert len(set(tuple(i['surfaceCell']+i['face']) for i in data['loot'])) == len(data['loot'])
for room in data['rooms']:
    assert (base/'refboard'/room['reference']).exists()
def spread(a,b):
    return abs(a-b)*200/(a+b)
with tempfile.TemporaryDirectory(prefix='fm03-',dir=root/'assets/maps') as temp, tempfile.TemporaryDirectory() as out:
    folder = pathlib.Path(temp)
    subprocess.run(['node','tools/maps/from-package.mjs',base,folder.name,'--heights',base/'heights.txt'],check=True)
    manifest = folder/'map.json'
    m = json.loads(manifest.read_text())
    m['vans'] = [{k:v for k,v in a.items() if k!='cell'} for a in data['vans']]
    manifest.write_text(json.dumps(m))
    subprocess.run(['node','tools/maps/report.mjs',folder.name,out,'--check'],check=True)
    result = json.loads((pathlib.Path(out)/'report.json').read_text())
    a,b = result['vans'][:2]
    means = [v['loot']['mean'] for v in (a,b)]
    assert all(25 <= x <= 35 for x in means) and spread(*means) < 10
    for floor in ['ground','upper']:
        assert spread(a['byFloor'][floor],b['byFloor'][floor]) < 15
    for safe in result['safes']:
        assert spread(*safe['walk'][:2]) < 10
    for kind,limit in [('inside',25),('in to out',30),('anywhere',35)]:
        longest = max(l['length'] for l in result['sightlines']['longest'] if l['kind']==kind)
        print('G8',kind,longest,'m', 'PASS' if longest<limit else 'REVIEW')
