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
    assert (base.parent/'refboard'/room['reference']).exists()
def spread(a,b):
    return abs(a-b)*200/(a+b)

# Use the repo report in memory. Its imports are relative to tools/maps.
# Only substitute the vehicle provider and record eye-to-eye spawn rays.
adapter = (base.parent/'rotation.mjs').as_uri()
report = (root/'tools/maps/report.mjs').read_text()
hook = 'm => vanPieces(m.vans)'
assert report.count(hook) == 1, 'Check report.mjs vehicle API'
report = ("import {withCars} from " + json.dumps(adapter) + ";\n" + report.replace(
    hook, "m => withCars(vanPieces(m.vans), JSON.parse(fs.readFileSync('assets/maps/'+MAP+'/map.json')).parkedCars)"))
report = "process.chdir('../..');\n" + report
report += """
const [teamA, teamB] = lick.spawns;
if (teamA.length !== 4 || teamB.length !== 4) throw Error('Missing spawn');
for (const a of teamA) for (const b of teamB) {
  const length = Math.hypot(b.x-a.x,b.z-a.z);
  const hit = world.castRound({x:a.x,y:a.y+FOOT.eye,z:a.z},
    {x:(b.x-a.x)/length,y:0,z:(b.z-a.z)/length}, length)
    .find(h=>h.material!=='GLASS' && h.material!=='SEE-THROUGH');
  if (!hit) throw Error('Direct spawn line');
}
console.log('All 16 ground-level spawn lines screened');
"""
cover = (base/'cover.mjs').as_uri()
report = "import {withCargoPanels,audit,openingPair,checkStarts} from " + json.dumps(cover) + ";\n" + report
report += """
console.log('Stock van');
audit(world,vans,nav,lick,FOOT);
const test = loadMapNode(MAP, m=>withCargoPanels(vanPieces(m.vans),m.vans));
console.log('Cargo panel preview');
audit(test,vans,nav,lick,FOOT);
checkStarts(test,vans,nav,FOOT);
for (const v of vans) console.log("Far side",v.id,JSON.stringify(openingPair(nav,v)));
"""
probe = """
import fs from 'node:fs';
import { forMatch } from ADAPTER;
const plan = JSON.parse(fs.readFileSync(0,'utf8'));
const schedules = Array.from({length:6}, (_,s)=>[0,1,2].map(i=>forMatch(plan,s,i)));
if (new Set(schedules.map(row=>row.map(p=>p.key).join(','))).size!==6) throw Error('Permutation');
for (const row of schedules) {
  if (new Set(row.flatMap(p=>p.lickVans)).size !== 6) throw Error('Duplicate spot');
}
console.log(JSON.stringify(schedules[0]));
""".replace('ADAPTER',json.dumps(adapter))
pairs = json.loads(subprocess.check_output(['node','--input-type=module','-e',probe],
                                           input=json.dumps(data), text=True))
with tempfile.TemporaryDirectory(prefix='fm03-',dir=root/'assets/maps') as temp, tempfile.TemporaryDirectory() as out:
    folder = pathlib.Path(temp)
    subprocess.run(['node','tools/maps/from-package.mjs',base,folder.name,'motor,fountain','--heights',base/'heights.txt'],check=True)
    manifest = folder/'map.json'
    m = json.loads(manifest.read_text())
    for pair in pairs:
        print(pair['key'], flush=True)
        m.update(pair)
        manifest.write_text(json.dumps(m))
        subprocess.run(['node','--input-type=module','-',folder.name,out,'--check'],
                       cwd=root/'tools/maps',input=report,text=True,check=True)
        result = json.loads((pathlib.Path(out)/'report.json').read_text())
        a,b = result['vans']
        assert [a['van'],b['van']] == pair['lickVans']
        means = [v['loot']['mean'] for v in (a,b)]
        assert all(25 <= x <= 35 for x in means) and spread(*means) < 10
        for floor in ['ground','upper']:
            assert spread(a['byFloor'][floor],b['byFloor'][floor]) < 15
        for safe in result['safes']:
            gap = spread(*safe['walk'])
            print('G6', safe['room'], round(gap,1), 'PASS' if gap < 10 else 'FAIL')
        for kind,limit in [('inside',25),('in to out',30),('anywhere',35)]:
            longest = max(l['length'] for l in result['sightlines']['longest'] if l['kind']==kind)
            print('G8',kind,longest,'m', 'PASS' if longest<limit else 'REVIEW')
