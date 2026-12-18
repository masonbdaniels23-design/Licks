# python3 -I tools/house1/take_synty.py <town demo placements.json> [out layout.json]
# House 1 as Synty built it (the owner, 12-18: "bring Synty's house over UNCHANGED"): POLYGON Town's demo house House_01 and its
# lot, every piece at the demo's own matrix. The placements come from drill-city (docs/house1/README.md):
#   python3 -I tools/unity/scene.py town .verify/unity/town/PolygonTown/Scenes/Demo.unity .verify/licks/town-demo.json
# Kept: every piece the demo places whose origin lies in the lot square (x -15..15, z -40..0, the demo's frame, which is LICKS's
# frame: no move), the House_01 group and the yard alike (the demo keeps a few of the house's own pieces outside the group: a
# garage window, a partition, a ceiling light, drain pipes; they stay). Left out, and only these: the road crossings on the lot's
# corners (the street, outside the curbs) and House_01's strays far down the street (garage floor tiles, a wardrobe, flags and a
# hoop 10-50 m off the lot). Added: LICKS's grey ground plane under everything (3 cm under the lawn, as before), not a house piece.
# Nothing else is moved, turned, added or taken out (the owner's four changes below).
import json, sys

src = sys.argv[1]
out = sys.argv[2] if len(sys.argv) > 2 else 'tools/house1/source/layout.json'
d = json.load(open(src))
LOT, EPS = (-15.0, 15.0, -40.0, 0.0), 0.01   # the sidewalk's edge tiles sit on the line (one at z -40.000004)
name = lambda i: d['meshes'][i['mesh']]['name']
keep = [i for i in d['items'] if LOT[0] - EPS <= i['M'][12] <= LOT[1] + EPS and LOT[2] - EPS <= i['M'][14] <= LOT[3] + EPS and not name(i).startswith('SM_Env_Road_')]
# Only the meshes used, in first-use order; materials as the demo has them.
used, meshes = {}, []
for i in keep:
    if i['mesh'] not in used: used[i['mesh']] = len(meshes); meshes.append(d['meshes'][i['mesh']])
items = [dict(i, mesh=used[i['mesh']], M=i['M'][:]) for i in keep]
# A part of a model placed where no copy of the model's main mesh stands is a prefab of its own (the garage's side door: a leaf of
# SM_Bld_House_Door_02.fbx at its hinge): its mesh entry is copied and marked `own` (tools/house1/unityMesh.js markOwn).
stem = lambda m: m['fbx'].split('/')[-1][:-4].lower()
key = lambda m, i: m['fbx'] + '|' + ','.join(f'{v:.3f}' for v in i['M'])
mains = {key(meshes[i['mesh']], i) for i in items if meshes[i['mesh']]['name'].lower() == stem(meshes[i['mesh']])}
copies = {}
for i in items:
    m = meshes[i['mesh']]
    if m['name'].lower() == stem(m) or key(m, i) in mains: continue
    if i['mesh'] not in copies: copies[i['mesh']] = len(meshes); meshes.append(dict(m, own=True))
    i['mesh'] = copies[i['mesh']]
# The owner's changes (12-18), each asked for after the house came over as built and could not be walked into:
#  1. The six inside door leaves are left out (all six shut in the demo: garage to house, the laundry, four upstairs); their
#     frames stay. The brief's rule: every inside frame is empty.
#  2. The front garden's picket gate leaf (shut across the path to the front door) is swung 90 degrees on its own hinge, its west
#     end (8 cm in from the leaf's end, so it clears the post), into the garden. Its frame and the fence stay.
#  3. (Not here: src/player/tuning.js FOOT.step 0.4, so the back door, 0.39 m over the patio with no steps, can be stepped into.)
LEAVES = ('SM_Bld_House_InteriorWall_Door_02', 'SM_Bld_House_InternalWall_Garage_Door_02')
dropped = [i for i in items if meshes[i['mesh']]['name'] in LEAVES]
assert len(dropped) == 6, len(dropped)
items = [i for i in items if meshes[i['mesh']]['name'] not in LEAVES]
gate, = [i for i in items if meshes[i['mesh']]['name'] == 'SM_Env_Fence_White_Gate_02']
# the leaf's drawn bounds as the demo places it (house1.json items[].box): x 0.584..1.818, z -4.608..-4.503; its hinge 8 cm in from
# its west end, at the middle of its thickness
hx, hz = 0.584 + 0.08, (-4.608 + -4.503) / 2
def mul(a, b): return [sum(a[r * 4 + k] * b[k * 4 + c] for k in range(4)) for r in range(4) for c in range(4)]
T = lambda x, z: [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, 0, z, 1]
R = [0, 0, -1, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 0, 0, 1]   # row vectors: +x (along the leaf) turns to -z (into the garden)
gate['M'] = [round(v, 8) for v in mul(mul(mul(gate['M'], T(-hx, -hz)), R), T(hx, hz))]
#  4. (12-18, asked for from the ceiling-over-the-stairs photo) The stairwell's two side triangles (SM_Bld_House_Interior_Stairs_
#     WallGap_01, x 2.5 and x 5) start 10 cm over the ceilings beside them (y 3.5, not 3.4) and stop short of the sloped stair
#     ceiling's low end (z -11.375, the ceiling meets 3.4 at -11.25): a dark wedge into the roof space on each side. Each gets a
#     copy of itself stretched to y 3.4..4.42 and z -12.5..-11.25 (the sloped ceiling's own line), 1.5 cm behind it on the roof
#     side, so the original stays in front and the copy shows only in the wedge.
for g in [i for i in items if meshes[i['mesh']]['name'] == 'SM_Bld_House_Interior_Stairs_WallGap_01']:
    M = g['M'][:]
    M[4:8] = [v * (1.02 / 0.922) for v in M[4:8]]      # local y: 0.922 m -> 1.02 (3.4 to 4.42)
    M[8:12] = [v * (1.25 / 1.125) for v in M[8:12]]    # local z: 1.125 m -> 1.25 (to the ceiling's low end)
    M[12] += 0.015 if M[12] > 3.75 else -0.015          # behind it, on the roof side
    M[13] = 3.4
    items.append(dict(g, M=[round(v, 8) for v in M], path=['Demo', 'House_01', 'LICKS', 'stair wedge closed']))
# The ground: the house's own 2.5 m floor quad stretched to 70 x 70 m on a flat grey of its own, 3 cm under the lawn (y 0).
floor = next(i for i in items if meshes[i['mesh']]['name'] == 'SM_Bld_House_Interior_Floor_01')
mats = d['materials'] + [{'name': 'LICKS_Ground_Grey', 'tex': None, 'emissive': None, 'color': [.42, .42, .42, 1], 'transparent': False}]
items.append({'mesh': floor['mesh'], 'mats': [len(mats) - 1], 'M': [28, 0, 0, 0, 0, 1, 0, 0, 0, 0, 28, 0, -34, -0.03, 18, 1],
              'path': ['Demo', 'Ground', 'grey']})
house = sum(1 for i in keep if i['path'][1] == 'House_01')
json.dump({'pack': d['pack'], 'scene': d['scene'], 'meshes': meshes, 'materials': mats, 'items': items, 'colliders': []}, open(out, 'w'))
print(f'{out}: {len(items)} pieces ({house} of House_01 less its 6 inside door leaves, {len(keep) - house} more the demo places in the lot, the ground), {len(meshes)} meshes')
