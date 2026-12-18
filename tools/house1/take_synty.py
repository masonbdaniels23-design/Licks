# python3 -I tools/house1/take_synty.py <town demo placements.json> [out layout.json]
# House 1 as Synty built it (the owner, 12-18: "bring Synty's house over UNCHANGED"): POLYGON Town's demo house House_01 and its
# lot, every piece at the demo's own matrix. The placements come from drill-city (docs/house1/README.md):
#   python3 -I tools/unity/scene.py town .verify/unity/town/PolygonTown/Scenes/Demo.unity .verify/licks/town-demo.json
# Kept: every piece the demo places whose origin lies in the lot square (x -15..15, z -40..0, the demo's frame, which is LICKS's
# frame: no move), the House_01 group and the yard alike (the demo keeps a few of the house's own pieces outside the group: a
# garage window, a partition, a ceiling light, drain pipes; they stay). Left out, and only these: the road crossings on the lot's
# corners (the street, outside the curbs) and House_01's strays far down the street (garage floor tiles, a wardrobe, flags and a
# hoop 10-50 m off the lot). Added: LICKS's grey ground plane under everything (3 cm under the lawn, as before), not a house piece.
# Nothing else is moved, turned, added or taken out (the owner's changes below).
import json, sys
import numpy as np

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
#  5. (12-18, "convert 1-2 pieces of furniture in each room into makeshift cover") A piece is turned (yaw, about its middle),
#     tipped onto a side (`tip`: its top falls that way, about its bottom edge there, so the top faces it and the legs point back
#     at whoever hides behind), then dragged (`move`); its parts (the same model at the same matrix: a fridge's doors) go with it.
#     What sat on it drops to the floor, straight down, or behind it if the piece now stands there. `box`: its drawn bounds as
#     Synty placed it (assets/house1/house1.json items[].box before the change). Baths keep their tubs and showers, the kids'
#     room its bunk bed, the entry, hall and gallery have no furniture.
COVER = [
    # living room: the coffee table turned end on and tipped, its top to the hall doorway (east)
    dict(piece=('SM_Prop_CoffeeTable_02', -3.72, -14.18), box=[-4.40, 0.5, -14.60, -3.04, 1.03, -13.76], yaw=90, tip='+x'),
    # dining room: the table on its side, its top to the kitchen and the hall; its bench dragged into the table's place
    dict(piece=('SM_Prop_DiningTable_02', -4.13, -21.27), box=[-4.70, 0.5, -22.22, -3.56, 1.42, -20.33], tip='+x'),
    dict(piece=('SM_Prop_DiningChair_03', -3.36, -21.20), box=[-3.61, 0.5, -21.84, -3.11, 1.08, -20.56], move=(-0.77, 0)),
    # kitchen: the fridge pulled out of its alcove and laid on its side across the kitchen
    dict(piece=('SM_Prop_Kitchen_Fridge_02', -2.00, -24.50), box=[-2.50, 0.5, -24.88, -1.50, 2.59, -24.12], tip='+x', move=(0, 1.5)),
    # garage: the workbench on its side, its top to the roll-up; the tool cabinet beside it dragged clear
    dict(piece=('SM_Prop_Workbench_01', 8.66, -16.82), box=[7.29, 0.1, -17.43, 10.03, 1.05, -16.22], tip='+z'),
    dict(piece=('SM_Prop_ToolCabinet_01', 9.56, -15.77), box=[9.23, 0.08, -16.16, 9.89, 0.70, -15.38], move=(0, 1.5)),
    # west room: the desk on its side, its top to the room; its chair dragged back
    dict(piece=('SM_Prop_Desk_01', -5.04, -13.08), box=[-6.15, 3.48, -13.52, -3.92, 4.36, -12.63], tip='-z'),
    dict(piece=('SM_Prop_DeskChair_01', -4.91, -14.07), box=[-5.27, 3.49, -14.42, -4.56, 4.77, -13.71], move=(0, -1.1)),
    # bedroom: the couch pulled into the middle of the room, its back to the door
    dict(piece=('SM_Prop_Couch_01', 1.00, -20.25), box=[0.43, 3.5, -21.16, 1.56, 4.56, -19.34], yaw=-90, move=(-1.2, -0.05)),
    # kids' room: the bookshelf swung out from its wall to face the door, its end almost against the wall but 8 degrees off square
    # (as if dragged there by hand): a body hides behind it
    dict(piece=('SM_Prop_Bookshelf_01', 2.00, -20.50), box=[1.81, 3.5, -21.07, 2.19, 5.68, -19.93], yaw=-82, move=(0.31, 0)),
]
def colm(M): return np.array(M, float).reshape(4, 4).T          # three's array -> column-vector matrix
def rowm(C): return [round(float(v), 8) for v in C.T.flatten()]
def Tm(x, y, z): C = np.eye(4); C[:3, 3] = [x, y, z]; return C
def Ry(deg): a = np.radians(deg); c, s_ = np.cos(a), np.sin(a); return np.array([[c, 0, s_, 0], [0, 1, 0, 0], [-s_, 0, c, 0], [0, 0, 0, 1]])
def Rx(deg): a = np.radians(deg); c, s_ = np.cos(a), np.sin(a); return np.array([[1, 0, 0, 0], [0, c, -s_, 0], [0, s_, c, 0], [0, 0, 0, 1]])
def Rz(deg): a = np.radians(deg); c, s_ = np.cos(a), np.sin(a); return np.array([[c, -s_, 0, 0], [s_, c, 0, 0], [0, 0, 1, 0], [0, 0, 0, 1]])
def corners(b): return np.array([[x, y, z, 1] for x in (b[0], b[3]) for y in (b[1], b[4]) for z in (b[2], b[5])]).T
def bounds(P): return [*P[:3].min(1), *P[:3].max(1)]
covered = set()   # pieces made cover: never knocked off another
def at(i, n, x, z): return meshes[i['mesh']]['name'] == n and abs(i['M'][12] - x) < 0.02 and abs(i['M'][14] - z) < 0.02
for c in COVER:
    n, x, z = c['piece']
    root, = [i for i in items if at(i, n, x, z)]
    fbx = meshes[root['mesh']]['fbx']
    group = [i for i in items if meshes[i['mesh']]['fbx'] == fbx and np.allclose(i['M'], root['M'], atol=1e-4)]
    b = c['box']; W = np.eye(4); P = corners(b)
    if c.get('yaw'):
        cx, cz = (b[0] + b[3]) / 2, (b[2] + b[5]) / 2
        W = Tm(cx, 0, cz) @ Ry(c['yaw']) @ Tm(-cx, 0, -cz) @ W
    if c.get('tip'):
        q = bounds(W @ P); y0 = q[1]
        R, piv = {'+x': (Rz(-90), (q[3], y0, 0)), '-x': (Rz(90), (q[0], y0, 0)),
                  '+z': (Rx(90), (0, y0, q[5])), '-z': (Rx(-90), (0, y0, q[2]))}[c['tip']]
        W = Tm(*piv) @ R @ Tm(*[-v for v in piv]) @ W
    if c.get('move'): W = Tm(c['move'][0], 0, c['move'][1]) @ W
    for i in group: i['M'] = rowm(W @ colm(i['M'])); covered.add(id(i))
    nb = bounds(W @ P)
    # what sat on it: everything resting on its top over its footprint (by origin), dropped to the floor
    for i in items:
        if i in group or id(i) in covered or i['path'][1:2] == ['Ground']: continue
        ox, oy, oz = i['M'][12:15]
        if b[0] < ox < b[3] and b[2] < oz < b[5] and b[4] - 0.08 < oy < b[4] + 0.3:
            C = colm(i['M']); C[1, 3] -= oy - b[1]
            if c.get('tip') and nb[0] - 0.05 < ox < nb[3] + 0.05 and nb[2] - 0.05 < oz < nb[5] + 0.05:   # behind it
                dd = {'+x': (nb[0] - 0.25 - ox, 0), '-x': (nb[3] + 0.25 - ox, 0), '+z': (0, nb[2] - 0.25 - oz), '-z': (0, nb[5] + 0.25 - oz)}[c['tip']]
                C[0, 3] += dd[0]; C[2, 3] += dd[1]
            i['M'] = rowm(C); i['path'] = i['path'][:2] + ['LICKS', 'knocked off']
    for i in group: i['path'] = i['path'][:2] + ['LICKS', 'makeshift cover']
#  6. (12-18, from a screenshot of the gallery) The gallery's rail stopped at its post on x 2.5 and the stair's own rail began at
#     its end post on x 3.5: a metre open between them over the drop to the entry. Closed with the last metre of the gallery's
#     rail section (SM_Bld_House_Interior_Rail_01, post to post: its rails and last four balusters, at their own spacing;
#     `clipX` keeps that stretch of the piece, tools/house1/export-page.js) set between the two posts.
rail = next(i for i in items if meshes[i['mesh']]['name'] == 'SM_Bld_House_Interior_Rail_01' and abs(i['M'][12]) < 0.01 and abs(i['M'][14] + 15) < 0.01)
items.append(dict(rail, M=[1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 1.0, 3.5, -15.0, 1], clipX=[1.5, 2.5], path=['Demo', 'House_01', 'LICKS', 'gallery rail closed']))
# The ground: the house's own 2.5 m floor quad stretched to 70 x 70 m on a flat grey of its own, 3 cm under the lawn (y 0).
floor = next(i for i in items if meshes[i['mesh']]['name'] == 'SM_Bld_House_Interior_Floor_01')
mats = d['materials'] + [{'name': 'LICKS_Ground_Grey', 'tex': None, 'emissive': None, 'color': [.42, .42, .42, 1], 'transparent': False}]
items.append({'mesh': floor['mesh'], 'mats': [len(mats) - 1], 'M': [28, 0, 0, 0, 0, 1, 0, 0, 0, 0, 28, 0, -34, -0.03, 18, 1],
              'path': ['Demo', 'Ground', 'grey']})
house = sum(1 for i in keep if i['path'][1] == 'House_01')
json.dump({'pack': d['pack'], 'scene': d['scene'], 'meshes': meshes, 'materials': mats, 'items': items, 'colliders': []}, open(out, 'w'))
print(f'{out}: {len(items)} pieces ({house} of House_01 less its 6 inside door leaves, {len(keep) - house} more the demo places in the lot, the ground), {len(meshes)} meshes')
