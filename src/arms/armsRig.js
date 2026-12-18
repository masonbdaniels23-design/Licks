// The first-person arms: SLIDE CITY '04's one rig (its src/viewArms.js, cut down to what the C9 and the Draco need). One skeleton
// (the player's arms, the owner's low-poly hands at the wrists), two skinned meshes, and each gun's clip set baked onto it
// (assets/arms/arms.json + .bin, tools/arms/extract.mjs): the C9 plays the pistol set (idle, fire, reload, draw), the Draco
// the rifle set. Each clip carries its gun (`gun_prop`: at the idle's first frame our gun sits where the hip position puts it),
// the magazine's travel (`mag_prop`) and the pistol's slide (`slide_prop`). Down the sights the whole rig is pulled back onto
// the sight line (the animated gun's offset undone, x ads^2). Left out from the old rig: the finger fitting on each gun's grip
// and trigger (its gripSolver / armsRetarget / supportHand), the .357 and the shotguns.
//
// Scene graph (all in the view pass's camera space): weaponRig (the caller poses it) -> holder (the set's calibration) -> ads ->
// { the skeleton's root (scaled), gun_prop, mag_prop, slide_prop }; the gun model is the caller's, a child of weaponRig, posed
// here each frame on gun_prop.
import * as THREE from 'three';
import { seatMove } from './gunModels.js';

const SET_FOR = { c9: 'pistol', glock: 'pistol', revolver: 'pistol', draco: 'rifle', shotgun: 'shotgun' };
const CLIPS = ['idle', 'fire', 'reload', 'draw'];
const OUR_SLIDE_TRAVEL = 0.03;    // m the C9's slide runs back at the clip's full slide travel
const DRAW_SETTLE = 0.3;          // s of the draw's end blended into the idle

export async function loadArms(base) {
  const [header, bin, image] = await Promise.all([
    fetch(`${base}arms.json`).then(r => r.json()), fetch(`${base}arms.bin`).then(r => r.arrayBuffer()),
    new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = `${base}arms.png`; }),
  ]);
  return { header, bin, image };
}

export function buildArms(baked, weaponRig) {
  const { header, bin } = baked, view = (T, [at, n]) => new T(bin, at, n);
  const holder = new THREE.Group(); holder.name = 'arms holder';
  const ads = new THREE.Group(); ads.name = 'arms ads'; holder.add(ads);
  const root = new THREE.Group(); root.name = 'arms skeleton'; ads.add(root);
  const bones = [], byName = {}, inverses = [], at = {};
  for (const b of header.skeleton) {
    const o = new THREE.Bone(); o.name = b.name; o.position.fromArray(b.pos);
    (b.parent ? byName[b.parent] : root).add(o); byName[b.name] = o; bones.push(o);
    at[b.name] = new THREE.Vector3().fromArray(b.pos).add(b.parent ? at[b.parent] : new THREE.Vector3());
    inverses.push(new THREE.Matrix4().makeTranslation(-at[b.name].x, -at[b.name].y, -at[b.name].z));
  }
  const skeleton = new THREE.Skeleton(bones, inverses);
  const tex = new THREE.Texture(baked.image);
  tex.magFilter = THREE.NearestFilter; tex.minFilter = THREE.NearestFilter; tex.generateMipmaps = false; tex.encoding = THREE.sRGBEncoding; tex.needsUpdate = true;
  const material = new THREE.MeshLambertMaterial({ map: tex, vertexColors: true, skinning: true });
  const meshes = {};
  for (const X of ['L', 'R']) {
    const M = header.meshes[X], g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(view(Float32Array, M.position), 3));
    g.setAttribute('normal', new THREE.BufferAttribute(view(Float32Array, M.normal), 3));
    g.setAttribute('uv', new THREE.BufferAttribute(view(Float32Array, M.uv), 2));
    g.setAttribute('color', new THREE.BufferAttribute(view(Float32Array, M.color), 3));
    g.setAttribute('skinIndex', new THREE.BufferAttribute(view(Uint16Array, M.skinIndex), 4));
    g.setAttribute('skinWeight', new THREE.BufferAttribute(view(Float32Array, M.skinWeight), 4));
    g.setIndex(new THREE.BufferAttribute(view(Uint16Array, M.index), 1));
    const mesh = new THREE.SkinnedMesh(g, material);
    mesh.name = `arms ${X}`; mesh.frustumCulled = false;
    root.add(mesh); mesh.bind(skeleton, new THREE.Matrix4());
    meshes[X] = mesh;
  }
  const prop = (name, parent) => { const o = new THREE.Object3D(); o.name = name; parent.add(o); return o; };
  const gunProp = prop('gun_prop', ads), props = { gun: gunProp, mag: prop('mag_prop', gunProp), slide: prop('slide_prop', gunProp) };
  weaponRig.add(holder);
  const mixer = new THREE.AnimationMixer(ads);
  const sets = {};
  for (const [key, set] of Object.entries(header.sets)) {
    const names = [...CLIPS, ...(set.clips.pump ? ['pump'] : [])];   // (the shotgun's pump)
    const clips = Object.fromEntries(names.map(n => { const c = set.clips[n], times = new Float32Array(bin, c.times[0], c.times[1]); return [n, new THREE.AnimationClip(n, c.duration,
      c.tracks.map(t => (t.name.endsWith('.quaternion') ? new THREE.QuaternionKeyframeTrack(t.name, times, view(Float32Array, t.values)) : new THREE.VectorKeyframeTrack(t.name, times, view(Float32Array, t.values)))))]; }));
    const actions = Object.fromEntries(names.map(n => { const a = mixer.clipAction(clips[n]); a.setLoop(n === 'idle' ? THREE.LoopRepeat : THREE.LoopOnce); a.clampWhenFinished = n !== 'idle'; return [n, a]; }));
    const H = new THREE.Matrix4().fromArray(set.holder), base = { p: new THREE.Vector3(), q: new THREE.Quaternion(), s: new THREE.Vector3() }, rootT = { p: new THREE.Vector3(), q: new THREE.Quaternion(), s: new THREE.Vector3() };
    H.decompose(base.p, base.q, base.s);
    H.clone().invert().multiply(new THREE.Matrix4().makeScale(set.scale, set.scale, set.scale)).decompose(rootT.p, rootT.q, rootT.s);
    sets[key] = { key, actions, base, root: rootT, pistol: key === 'pistol', rest: set.rest };
  }
  const arms = { holder, ads, root, meshes, props, mixer, sets, set: null, weaponRig, drawing: false, drawT: 0, reloading: false, material };
  return arms;
}

function useSet(arms, key) {
  if (arms.set === key) return arms.sets[key];
  const S = arms.sets[key];
  arms.mixer.stopAllAction();
  arms.set = key;
  arms.holder.position.copy(S.base.p); arms.holder.quaternion.copy(S.base.q); arms.holder.scale.copy(S.base.s);
  arms.root.position.copy(S.root.p); arms.root.quaternion.copy(S.root.q); arms.root.scale.copy(S.root.s);
  arms.reloading = false; arms.drawing = false;
  S.actions.idle.reset().play();
  arms.mixer.update(0);
  return S;
}

// a shot: the fire clip from its start
export function armsShot(arms) {
  const S = arms.sets[arms.set];
  if (!S || arms.reloading) return;
  S.actions.fire.stop(); S.actions.fire.setEffectiveWeight(1); S.actions.fire.reset().play();
}
// the shotgun's pump: its clip from the start, over the fire's end
export function armsPump(arms) {
  const S = arms.sets[arms.set];
  if (!S?.actions.pump || arms.reloading) return;
  S.actions.fire.stop(); S.actions.pump.stop(); S.actions.pump.setEffectiveWeight(1); S.actions.pump.reset().play();
}
// the gun coming out (a swap): its draw clip, run over `time` s, its end blended into the idle
export function armsDraw(arms, gunId, time) {
  const S = useSet(arms, SET_FOR[gunId]);
  const a = S.actions.draw, dur = a.getClip().duration;
  S.actions.fire.stop(); S.actions.reload.stop();
  a.reset(); a.timeScale = dur / Math.max(0.2, time); a.setEffectiveWeight(1); a.play();
  arms.drawing = true; arms.drawT = 0; arms.drawRate = a.timeScale;
}

const _hi = new THREE.Matrix4(), _gp = new THREE.Vector3(), _gq = new THREE.Quaternion(), _fwd = new THREE.Vector3(), _neg = new THREE.Vector3(0, 0, -1), _rq = new THREE.Quaternion(), _c = new THREE.Matrix4(), _r = new THREE.Matrix4(), _t = new THREE.Matrix4(), _pa = new THREE.Matrix4(), _pp = new THREE.Vector3(), _pq = new THREE.Quaternion();
const _g = new THREE.Matrix4(), _fix = new THREE.Matrix4(), _gi = new THREE.Matrix4(), _p = new THREE.Vector3(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(), _m = new THREE.Matrix4();
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

// per frame, after the caller has posed weaponRig. gun: the model (buildGun); reload: 0..1 through the reload's clip or < 0;
// ads 0..1; locked: the slide / bolt held back (empty)
export function updateArms(arms, gun, dt, { reload = -1, ads = 0, locked = false } = {}) {
  const S = useSet(arms, SET_FOR[gun.id]), A = S.actions;
  if (reload >= 0 && !arms.reloading) { arms.reloading = true; A.fire.stop(); A.draw.stop(); arms.drawing = false; A.reload.reset().play(); }
  if (reload < 0 && arms.reloading) { arms.reloading = false; A.reload.stop(); }
  let settle = 0;
  if (arms.drawing) {
    arms.drawT += dt * arms.drawRate;
    const dur = A.draw.getClip().duration;
    settle = smooth(dur - DRAW_SETTLE, dur, arms.drawT);
    if (arms.drawT >= dur) { arms.drawing = false; A.draw.stop(); settle = 0; } else A.draw.setEffectiveWeight(1 - settle);
  }
  const fireEnds = A.fire.isRunning() && A.fire.time + dt >= A.fire.getClip().duration;
  const pumping = A.pump?.isRunning() && A.pump.time + dt < A.pump.getClip().duration;
  const busy = arms.reloading || (A.fire.isRunning() && !fireEnds) || arms.drawing || pumping;
  A.idle.setEffectiveWeight(arms.drawing ? settle : busy ? 0 : 1);
  arms.mixer.update(dt);
  if (arms.reloading) { A.reload.time = Math.min(0.999, reload) * A.reload.getClip().duration; arms.mixer.update(0); }
  rewritePose(arms.mixer);
  // a pistol: the gun moved into the clip's hand in its socket (the hand as the clip has it)
  if (S.pistol && gun.fit && S.rest) {
    gun.seat ||= seatMove(gun.fit, S.rest);
    const g = arms.props.gun;
    _m.compose(g.position, g.quaternion, g.scale).multiply(gun.seat).decompose(g.position, g.quaternion, g.scale);
  }

  // the animated gun turned to point along the aim (at the hip: the pistol clip holds the gun turned up and in, 18 deg off), and
  // down the sights its whole offset undone (x ads^2) so the irons sit on the eye line. Both as moves of the `ads` group.
  arms.ads.position.set(0, 0, 0); arms.ads.quaternion.identity();
  arms.weaponRig.updateWorldMatrix(true, true);
  gunMatrix(arms, _g);
  arms.holder.updateMatrix();
  const h = arms.holder.matrix, hi = _hi.copy(h).invert();
  // point: C = T(gp) R T(-gp), R the least turn taking the gun's forward onto the rig's; as the ads group's move, H^-1 C H
  _g.decompose(_gp, _gq, _s);
  _fwd.set(0, 0, -1).applyQuaternion(_gq);
  _rq.setFromUnitVectors(_fwd, _neg);
  _c.makeTranslation(_gp.x, _gp.y, _gp.z).multiply(_r.makeRotationFromQuaternion(_rq)).multiply(_t.makeTranslation(-_gp.x, -_gp.y, -_gp.z));
  _pa.copy(hi).multiply(_c).multiply(h).decompose(_pp, _pq, _s);
  // the sights: H^-1 G^-1 H
  _fix.copy(hi).multiply(_gi.copy(_g).invert()).multiply(h).decompose(_p, _q, _s);
  const k = ads * ads;
  arms.ads.position.copy(_pp).lerp(_p, k);
  arms.ads.quaternion.copy(_pq).slerp(_q, k);
  arms.ads.updateMatrixWorld(true);
  gunMatrix(arms, _g);
  // our gun rides the clip's gun
  _g.decompose(gun.root.position, gun.root.quaternion, _s);
  // the slide (the C9: the clip's slide travel; held back when empty) and the Draco's bolt (kicked back per shot by the caller)
  if (S.pistol) gun.slide.position.z = (locked && gun.slideK === 1 ? OUR_SLIDE_TRAVEL : Math.min(1, Math.max(0, arms.props.slide.position.x)) * OUR_SLIDE_TRAVEL) * gun.slideK;
  // the magazine: the clip's (a rigid move from its seated pose)
  _m.compose(arms.props.mag.position, arms.props.mag.quaternion, arms.props.mag.scale).decompose(gun.mag.position, gun.mag.quaternion, gun.mag.scale);
  // a pistol held in one hand: the left arm only while it works (the draw, the reload)
  arms.meshes.L.visible = !S.pistol || arms.reloading || arms.drawing;
}

// three's mixer writes a bone only when its value changed (r128 PropertyMixer.apply): through a still stretch of a clip the gun's
// socket kept last frame's seat and it added up frame on frame. Every value the mixer holds, written again.
function rewritePose(mixer) {
  const k = mixer._accuIndex;
  for (let i = 0; i < mixer._nActiveBindings; i++) { const b = mixer._bindings[i]; b.binding.setValue(b.buffer, (k + 1) * b.valueSize); }
}

// the animated gun's matrix in weaponRig's space (identity at the calibration pose)
function gunMatrix(arms, out) {
  return out.copy(arms.weaponRig.matrixWorld).invert().multiply(arms.props.gun.matrixWorld);
}
