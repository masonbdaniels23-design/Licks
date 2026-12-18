// Where Unity draws an FBX mesh, from what three r128's FBXLoader gives (the owner, 12-18: Synty's house exactly as built).
// The FBXLoader puts a node's whole FBX transform into its matrix: translation, rotation and scale, and the 3ds Max pivots
// (RotationOffset / RotationPivot / ScalingOffset / ScalingPivot). Unity's importer instead bakes the pivots into the mesh: the
// node's GameObject sits at its pivot (translation + rotation offset + rotation pivot) with its rotation and scale, and the mesh
// is the geometry in that frame. A Synty prefab is a GameObject of its own with a MeshFilter on that mesh, placed by the prefab's
// (and the scene's) transforms only: the FBX node's GameObject transform never comes along. So the mesh Unity draws is
//   K * matrixWorld * v,   K = (parent's matrixWorld * T(pivot) * R * S)^-1
// of the model's node: the mesh's own for the model's main mesh (named as its FBX), else the node named after the model above it
// (a part placed at its model's root: tools/unity/scene.py model_root). A part placed where no copy of its model's main mesh
// stands (the garage's side door: a leaf of SM_Bld_House_Door_02.fbx placed as a prefab of its own, at its hinge) is its own
// GameObject: `own` (layout meshes[].own, set by markOwn). Without it, House 1's front and back door walls and every
// window wall stood 2.5 m along from their bays (a doubled wall beside the front door, a hole where its own wall belonged), roof
// caps 3 m off, and the porch's steps drew 1.7 cm across. Nodes without a translation of their own (most) are unchanged.
export function unityNodeFix(THREE, o, stem, own = false) {
  const low = s => s.toLowerCase();
  let top = o;
  if (!own && low(o.name) !== low(stem)) {
    let a = o, named = null;
    while (a.parent && a.parent.parent) { a = a.parent; if (low(a.name) === low(stem)) named = a; }
    top = named || a;
  }
  const t = top.userData.transformData;
  if (!t) return new THREE.Matrix4();
  const vec = a => new THREE.Vector3().fromArray(a || [0, 0, 0]);
  const pivot = vec(t.translation).add(vec(t.rotationOffset)).add(vec(t.rotationPivot));
  const rot = a => { const r = (a || [0, 0, 0]).map(THREE.MathUtils.degToRad); return new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(r[0], r[1], r[2], t.eulerOrder || 'ZYX')); };
  const R = rot(t.preRotation).multiply(rot(t.rotation)).multiply(rot(t.postRotation).invert());
  const S = new THREE.Matrix4().makeScale(...(t.scale || [1, 1, 1]));
  const frame = new THREE.Matrix4().makeTranslation(pivot.x, pivot.y, pivot.z).multiply(R).multiply(S);
  const parent = top.parent ? top.parent.matrixWorld.clone() : new THREE.Matrix4();
  return parent.multiply(frame).invert();
}

// Parts placed on their own (above): each such item gets a copy of its mesh entry marked `own`. In place, on a placements file
// in tools/unity/scene.py's format; returns how many. (tools/house1/take_synty.py does the same for House 1's layout.)
export function markOwn(data) {
  const stem = m => m.fbx.split('/').pop().replace(/\.fbx$/i, '').toLowerCase();
  const key = (m, it) => `${m.fbx}|${it.M.map(v => v.toFixed(3)).join(',')}`;
  const mains = new Set(data.items.filter(it => data.meshes[it.mesh].name.toLowerCase() === stem(data.meshes[it.mesh])).map(it => key(data.meshes[it.mesh], it)));
  const copies = new Map();
  let n = 0;
  for (const it of data.items) {
    const m = data.meshes[it.mesh];
    if (m.own || m.name.toLowerCase() === stem(m) || mains.has(key(m, it))) continue;
    if (!copies.has(it.mesh)) { copies.set(it.mesh, data.meshes.length); data.meshes.push({ ...m, own: true }); }
    it.mesh = copies.get(it.mesh); n++;
  }
  return n;
}
