// LICKS, step 3: the House 1 sandbox with the gun and the body. Walk the lot, open or kick the outside doors, shoot the dummies (on the
// stairs, behind the kitchen counter, in the living room: tracksuit men in the other team's red) with the C9 (1) or the Draco (2).
// The page: the renderer at a low internal resolution (480 lines, nearest-scaled up), House 1, one local player whose
// keyboard and mouse write its commands, the fixed-step simulation, the first-person view pass after the world (depth cleared),
// the rounds' marks, placeholder sounds. window.__licks is the checks' handle.
import * as THREE from 'three';
import { loadMapFiles, readMap, active, DEFAULT_MAP } from './world/map.js';
import { buildMapView } from './world/mapView.js';
import { createSim } from './core/sim.js';
import { createLoop } from './core/loop.js';
import { createInput } from './core/input.js';
import { eyeHeight } from './player/player.js';
import { createHud } from './ui/hud.js';
import { playEvent, unlockAudio } from './audio/sounds.js';
import { gunAudio } from './audio/guns.js';
import { loadArms } from './arms/armsRig.js';
import { loadGunPacks } from './arms/gunModels.js';
import { createViewmodel } from './arms/viewmodel.js';
import { createReticle } from './ui/reticle.js';
import { spreadDir } from './weapons/gun.js';
import { presentPlayer } from './core/present.js';
import { createFx } from './combat/fx.js';
import { DUMMIES, dummyFloor } from './combat/dummy.js';
import { readBody } from './body/bodyData.js';
import { createMan, stateOf } from './body/man.js';
import { addBodyLight } from './body/view.js';
import { createOwnBody, tintSleeves } from './body/firstPerson.js';
import { GUNS } from './weapons/tuning.js';
import { buildNavMap } from './bots/navmap.js';
import { buildPosts, buildRoomGraph } from './bots/rooms.js';
import { createBot, createBotRunner } from './bots/bot.js';
import { LEVELS, SENSE } from './bots/tuning.js';
import { createDuel, openDoor } from './core/duel.js';
import { createDuelHud } from './ui/duelHud.js';
import { KEYS } from './core/keys.js';
import { vanPieces, vansFor } from './lick/world.js';
import { startLick } from './lick/page.js';
import { createPadUi } from './ui/padUi.js';
import { rumble as rumbleKind, rumbleLog, onPadEvent, currentPad } from './core/pad.js';
import { createAimAssist } from './player/aimAssist.js';
import { VIEW } from './arms/viewmodel.js';
import { setVolumes, hornSound } from './audio/sounds.js';
import { createFront } from './front/front.js';
import { createSettings } from './front/settings.js';
import { store } from './front/store.js';
import { award } from './front/progress.js';
import { item } from './front/cosmetics.js';
import { wheelmanLook } from './front/looks.js';
import { setRumble } from './front/rumble.js';
import { device } from './core/keys.js';
import './front/front.css';

const LINES = 480;              // internal resolution: rows
// the looks (assets/body/tracksuit-<look>.png): your team's and the other's
const TEAMS = { me: 'blue', them: 'red' };

// The page's route (docs/LICKS_FRONTEND.md): no flag, the title and menus (src/front/); ?lick (a TikTok link straight into a
// match), ?duel, ?sandbox (THE RANGE) and the checks' ?test boot the game at once; ?body and ?rigcheck the body's pages.
let params = new URLSearchParams(location.search);
let DUEL_MODE, LICK_MODE, LICK_2V2, BOTS_MODE, WATCH, LEVEL, TIER, MAP;
// from the URL (the menu writes its choices there before it boots a match, so a reload or a shared link plays the same)
function readParams() {
  params = new URLSearchParams(location.search);
  // ?duel: you against one bot in House 1 (step 5); ?level=easy|regular|hard its difficulty (regular the default)
  DUEL_MODE = params.has('duel');
  // ?lick: THE LICK (step 6), you against a bot; ?lick&mode=2v2 you and a bot against two (src/lick/page.js); &tier the budget
  LICK_MODE = params.has('lick') && !DUEL_MODE; LICK_2V2 = LICK_MODE && params.get('mode') === '2v2';
  BOTS_MODE = DUEL_MODE || LICK_MODE;
  // ?duel&watch (or ?lick&watch): your seat played by a bot too (a blue one, ?watch=easy|regular|hard): a match to watch, or to record (tools/duel/record.mjs)
  WATCH = BOTS_MODE && params.has('watch');
  LEVEL = LEVELS.includes(params.get('level')) ? params.get('level') : 'regular';
  TIER = ['broke', 'hustle', 'heist'].includes(params.get('tier')) ? params.get('tier') : 'broke';
  // ?map=<name>: the map, a folder under assets/maps/ (docs/LICKS_MAPS.md); House 1 by default. Where you start, the dummies,
  // the duel's ends and THE LICK's vans are the map's (src/world/active.js).
  MAP = /^[\w-]+$/.test(params.get('map') || '') ? params.get('map') : DEFAULT_MAP;
}
readParams();
// the settings, live (src/front/settings.js): the volumes, rumble and the field of view here; the look's multipliers go to the
// input (settings.sens); rebinds write src/core/keys.js KEYS
const settings = createSettings(() => store.settings(), v => store.saveSettings(v));
settings.on(v => { setVolumes({ master: v.volMaster, fx: v.volFx, voice: v.volVoice }); setRumble(v.rumble); VIEW.fov = v.fov; });
// assets/ is served at the site's root (vite.config.js publicDir)
const BASE = import.meta.env.BASE_URL;
const MAPS = `${BASE}maps/`;
const fetchOk = p => fetch(MAPS + p).then(r => { if (!r.ok) throw new Error(`map ${MAP}: ${p} ${r.status}`); return r; });

// opts.front: the menus' (a match launched from them; else the page makes its own for the pause); opts.lock: take the pointer
// now (the menu's click is the gesture a lock needs, so the match starts with the mouse in it)
async function boot(opts = {}) {
  const bootT0 = opts.front ? performance.now() : 0;
  const FROM_MENU = !!opts.front;
  const host = document.getElementById('game');
  const renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' });
  renderer.setPixelRatio(1);
  renderer.outputEncoding = THREE.sRGBEncoding;
  host.appendChild(renderer.domElement);
  if (opts.lock && device.kind === 'keys') renderer.domElement.requestPointerLock?.();
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x8fb4cc);
  const camera = new THREE.PerspectiveCamera(68, 16 / 9, 0.05, 200);
  camera.rotation.order = 'YXZ';
  const resize = () => {
    const aspect = innerWidth / Math.max(1, innerHeight);
    renderer.setSize(Math.round(LINES * aspect), LINES, false);
    camera.aspect = aspect; camera.updateProjectionMatrix();
  };
  addEventListener('resize', resize); resize();

  const [loaded, armsBaked, packs, bodyHeader, bodyBin] = await Promise.all([
    loadMapFiles(MAP, { text: p => fetchOk(p).then(r => r.text()), buffer: p => fetchOk(p).then(r => r.arrayBuffer()) }),
    loadArms(`${BASE}arms/`), loadGunPacks(`${BASE}guns/`),
    fetch(`${BASE}body/body.json`).then(r => r.json()), fetch(`${BASE}body/body.bin`).then(r => r.arrayBuffer()),
  ]);
  const bodyData = readBody(bodyHeader, bodyBin);
  const world = readMap(loaded, LICK_MODE ? () => vanPieces(vansFor(LICK_2V2 ? '2v2' : '1v1')) : undefined);   // (THE LICK's vans: walked round, shot at)
  const view = buildMapView(loaded.header, loaded.buffer, `${MAPS}${MAP}/${active.textures || 'textures/'}`, { labels: active.labels });
  view.bindDoors(world.doors);
  scene.add(view.root);

  const sim = createSim(world);
  const me = sim.addPlayer({ id: 'me', ...active.spawn, team: 'me', infiniteSpare: BOTS_MODE ? false : undefined });
  // the practice dummies (src/combat/dummy.js DUMMIES): on the stairs, behind the kitchen counter, in the living room (not in a duel)
  const dummies = BOTS_MODE ? [] : DUMMIES.map(at => sim.addDummy({ ...at, y: dummyFloor(world.colliders, at) }));
  const dummy = dummies.find(d => d.id === 'dummy');   // the kitchen's (the checks shoot him)
  // THE DUEL: the bot's walk map and rooms (built here, about 1.5 s), the bot (a player in red), the rounds (src/core/duel.js)
  let nav = null, posts = null, graph = null, botP = null, bot = null, runner = null, duel = null;
  const floorOf = at => world.colliders.floorAt(at.x, at.z, 0.2, at.y + 0.5);
  const newBot = () => createBot({ id: 'bot', level: LEVEL, seed: (Math.random() * 1e9) >>> 0, nav, posts, graph });
  if (BOTS_MODE) {
    for (const d of world.doors.list) openDoor(world.doors, d);   // (the walk map is built through the open doors; each round starts them shut)
    nav = buildNavMap(world.colliders); posts = buildPosts(nav, world); graph = buildRoomGraph(nav, posts);
    world.doors.reset();
  }
  if (DUEL_MODE) {
    botP = sim.addPlayer({ id: 'bot', team: 'bot', ...active.spawn, infiniteSpare: false });   // (the duel's start puts him at an end)
    bot = newBot(); runner = createBotRunner(sim, [bot]);
    if (WATCH) runner.bots.push(createBot({ id: 'me', level: LEVELS.includes(params.get('watch')) ? params.get('watch') : 'regular', seed: (Math.random() * 1e9) >>> 0, nav, posts, graph }));
    duel = createDuel(sim, ['me', 'bot'], { seed: (Math.random() * 1e9) >>> 0, floorOf });
    duel.start();
  }
  // the bodies (src/body/): each dummy a tracksuit man in the other team's red; yours unseen, its blob shadow on the floor
  addBodyLight(scene);
  const dummyMen = new Map(dummies.map(d => [d.id, createMan(bodyData, `${BASE}body/`, packs, { look: TEAMS.them, name: d.id }).addTo(scene)]));
  const dummyMan = dummy ? dummyMen.get(dummy.id) : null;
  const own = createOwnBody(bodyData, scene);
  // THE LICK: the game, its bots, its view and HUD (src/lick/page.js)
  const makeMan = (look, name) => createMan(bodyData, `${BASE}body/`, packs, { look, name }).addTo(scene);
  // THE LOCKER's picks, as the match shows them: your crew's van paint, your horn, your wheelman's look and voice, your sleeves (below)
  const locker = store.locker();
  const looks = { paint: item('paint', locker.paint).hex, horn: hornSound(locker.horn), wheelLook: LICK_MODE ? await wheelmanLook(`${BASE}body/`, bodyData.palette, locker) : null, voice: item('voice', locker.voice) };
  const lick = LICK_MODE ? startLick({ sim, me, world, nav, posts, graph, scene, makeMan, level: LEVEL, mode: LICK_2V2 ? '2v2' : '1v1', rules: params.get('onehand') === '0' ? { bagOneHand: false } : {}, seed: (Math.random() * 1e9) >>> 0, watch: WATCH ? (LEVELS.includes(params.get('watch')) ? params.get('watch') : 'regular') : null, tier: TIER, looks, devKeys: !FROM_MENU }) : null;
  const botMan = botP ? createMan(bodyData, `${BASE}body/`, packs, { look: TEAMS.them, name: 'bot' }).addTo(scene) : null;
  const _bv = { aim: { yaw: 0, pitch: 0 } };
  let botStride = 0, deadT = 0;
  // more tracksuit men for the checks' perf run (window.__licks.addMan): standing, the Draco at the hip
  const crowd = [];
  const addMan = (x, z, yaw, look = TEAMS.them) => {
    const y = world.colliders.floorAt(x, z, 0.3, 1.2);
    const p = { x, y, z, yaw, pitch: 0, crouch: 0, v: { x: 0, z: 0 }, gun: { current: 'draco', hip: 1, sights: 0, reload: null } };
    crowd.push({ p, man: createMan(bodyData, `${BASE}body/`, packs, { look, name: `man ${crowd.length}` }).addTo(scene) });
    return crowd.at(-1);
  };
  const noDraw = params.has('nodraw');
  let unstepped = null, lastCmd = null;   // (the last frame's command, when no step ran on it: its presses carry over)
  const input = createInput(renderer.domElement, { unlocked: params.has('test'), sens: settings.sens });
  input.look.yaw = me.yaw;
  const hud = createHud(document.body);
  const dhud = DUEL_MODE ? createDuelHud(document.body) : null;
  if (DUEL_MODE) document.body.classList.add('duel-mode');   // (the hit line moves below the score)
  if (LICK_MODE) hud.card(`THE LICK: ${LICK_2V2 ? 'you and a bot against two bots' : 'you against a bot'} (${LEVEL})`, FROM_MENU ? `${KEYS.throw[0].replace('Key', '')}: throw your bag · Esc: pause` : `${KEYS.throw[0].replace('Key', '')}: throw your bag · ${KEYS.level[0].replace('Key', '')}: the bots' difficulty · ${KEYS.lick[0].replace('Key', '')}: back to the sandbox`);
  if (DUEL_MODE) hud.card(`${active.title}: a duel against a bot (${LEVEL})`, `${KEYS.level[0].replace('Key', '')}: the bot's difficulty · ${KEYS.duel[0].replace('Key', '')}: back to the sandbox`);
  // THE PAUSE (Esc, or a pad's Menu / Options; losing the pointer lock too) and THE POST-MATCH (src/front/front.js): the game's
  // clock stops under both (bots can't play on while you're in a menu)
  const front = opts.front ?? createFront({ settings });
  let menuPaused = false, postShown = false, pausedAt = 0, postAt = null, myBanked = 0;
  const lockIt = () => { if (device.kind === 'keys' && !params.has('test')) renderer.domElement.requestPointerLock?.(); };
  function pause() {
    if (menuPaused || postShown) return;
    menuPaused = true; pausedAt = performance.now();
    front.show('pause');
    if (document.pointerLockElement) document.exitPointerLock();
  }
  function resume() {
    if (postShown || performance.now() - pausedAt < 250) return;   // (the Esc that paused can arrive again as a key)
    menuPaused = false; front.close();
    input.keys.clear(); input.buttons.clear();
    lockIt();
  }
  function showPost(ev) {   // the match is over: Street Cred, the Rep bar, unlocks (src/front/progress.js), saved
    const won = ev.matchWinner === 0, draw = ev.matchWinner == null;
    const r = award(store.profile(), { banked: myBanked, won, draw, mode: LICK_2V2 ? '2v2' : '1v1', level: LEVEL, tier: TIER, score: ev.score, at: Date.now() });
    store.saveProfile(r.profile);
    postShown = true; menuPaused = false;
    if (document.pointerLockElement) document.exitPointerLock();
    front.close(); front.show('post', { ...r.report, score: ev.score });
  }
  function again() {   // RUN IT BACK: the same match again, in place
    postShown = false; postAt = null; myBanked = 0;
    lick.restart(LEVEL); front.close(); input.keys.clear(); input.buttons.clear(); lockIt();
  }
  Object.assign(front.handlers, {
    onResume: resume, onTop: resume, onAgain: again,
    onQuit: () => { location.href = location.pathname; },
    onMenuButton: () => { if (postShown) return; if (menuPaused) resume(); else pause(); },
  });
  document.addEventListener('pointerlockchange', () => { if (!document.pointerLockElement && !menuPaused && !postShown) pause(); });
  window.addEventListener('keydown', e => { if (e.code === 'Escape' && !front.open) pause(); });
  window.addEventListener('keydown', e => {
    if (e.repeat || front.open) return;
    if (FROM_MENU && (KEYS.lick.includes(e.code) || KEYS.level.includes(e.code))) return;   // (the page's keys: for the direct links; a menu match leaves by the pause)
    if (KEYS.lick.includes(e.code)) { const q = new URLSearchParams(location.search); q.delete('duel'); if (LICK_MODE) { q.delete('lick'); q.delete('mode'); } else q.set('lick', ''); location.search = q.toString().replace(/(duel|lick)=(&|$)/g, '$1$2'); }
    if (LICK_MODE && KEYS.level.includes(e.code)) {   // the next difficulty: a new match
      LEVEL = LEVELS[(LEVELS.indexOf(LEVEL) + 1) % LEVELS.length];
      lick.restart(LEVEL);
      const q = new URLSearchParams(location.search); q.set('level', LEVEL); history.replaceState(null, '', `?${q.toString().replace(/lick=(&|$)/, 'lick$1')}`);
      lick.hud.banner(`${LEVEL.toUpperCase()} BOTS`, 1.4);
    }
    if (KEYS.duel.includes(e.code)) { const q = new URLSearchParams(location.search); if (DUEL_MODE) q.delete('duel'); else q.set('duel', ''); location.search = q.toString().replace('duel=', 'duel'); }
    if (DUEL_MODE && KEYS.level.includes(e.code)) {   // the next difficulty: a new match (the score starts again)
      LEVEL = LEVELS[(LEVELS.indexOf(LEVEL) + 1) % LEVELS.length];
      bot = newBot(); runner.bots[0] = bot;
      for (const id of duel.ids) duel.score[id] = 0;
      duel.draws = 0; duel.round = 0; duel.rounds.length = 0; duel.start();
      dhud.banner(`${LEVEL.toUpperCase()} BOT`, 1.4);
    }
  });
  // THE PAD's own screens (src/ui/padUi.js): a note when one comes or goes, the score (View / Tab held), the setup for a pad
  // without the standard layout (the first time it's pressed, or from SETTINGS > CONTROLLER)
  const padUi = createPadUi(document.body);
  onPadEvent(ev => {
    if (ev.type === 'found' || ev.type === 'connected') padUi.note(ev.standard === false ? 'CONTROLLER FOUND: AN UNKNOWN LAYOUT · PRESS A BUTTON TO SET IT UP' : `CONTROLLER CONNECTED · ${/054c|sony|dualsense|dualshock/i.test(ev.id) ? 'PLAYSTATION' : 'XBOX'}`);
    if (ev.type === 'disconnected' || ev.type === 'lost') padUi.note('CONTROLLER DISCONNECTED');
  });
  window.addEventListener('licks:padsetup', () => padUi.startSetup());
  window.addEventListener('keydown', e => { if (e.code === 'Tab') e.preventDefault(); });
  let setupAsked = false;
  // THE AIM ASSIST, for a pad only (src/player/aimAssist.js; off in SETTINGS): the enemies you could aim at (the other team, the
  // dummies, the other van's wheelman), only those you see
  input.setAssist(createAimAssist(sim, me, () => [...sim.players.filter(q => q !== me && q.team !== me.team), ...sim.targets.filter(t => t.kind === 'dummy' || (t.kind === 'wheelman' && t.team !== me.team))]));
  renderer.domElement.addEventListener('click', unlockAudio);
  const vm = createViewmodel(renderer, packs, armsBaked);
  const reticle = createReticle(host);
  const _r = new THREE.Vector3(), _rd = new THREE.Vector3(), _pv = { aim: { yaw: 0, pitch: 0 } };
  tintSleeves(vm, item('suit', locker.suit).suit);   // your sleeves in your tracksuit (THE LOCKER's)
  const fx = createFx(scene, world);
  fx.onLand = () => gunAudio.brass(0.6 + 0.4 * Math.random(), me.gun.current === 'draco');
  const stats = { shots: 0, hits: 0, brassOut: 0, lastShot: null, lastHit: null };

  const botTimes = [];
  const loop = createLoop({ hz: 60, step: dt => {
    if (LICK_MODE) { lick.start(); lick.step(dt); botTimes.push(lick.bots[0].thinkMs); if (botTimes.length > 600) botTimes.shift(); return; }
    if (!DUEL_MODE) return sim.step(dt);
    runner.step(dt); duel.step(dt);
    botTimes.push(bot.thinkMs); if (botTimes.length > 600) botTimes.shift();
  } });
  const perf = { frames: 0, cpu: 0, last: performance.now(), loadMs: 0, bodyMs: 0 };
  const frameTimes = [];
  const _m = new THREE.Vector3(), _e = new THREE.Vector3(), _q = new THREE.Quaternion(), _a = new THREE.Vector3();
  let last = performance.now();
  function present(ev, listener) {
    lick?.event(ev, listener);
    // the post-match's count, the pad's rumble
    if (ev.type === 'lick-bank' && ev.id === me.id) { myBanked += ev.value; rumbleKind('bank'); }
    if (ev.type === 'lick-round-over' && ev.matchOver && !WATCH) postAt = sim.time + 3.6;   // (after the recap banner)
    if (ev.type === 'hurt' && ev.id === me.id) rumbleKind('hurt');
    if (ev.type === 'lick-blast' && ev.id === me.id) rumbleKind('blast');
    if (ev.type === 'shot' && ev.by === me.id && !ev.pellet) rumbleKind(ev.gun);
    if (ev.type === 'shot') {
      stats.shots++;
      const mine = ev.by === me.id;
      if (mine && !ev.pellet) vm.event(ev, me.gun);
      if (ev.by === 'bot' && !ev.pellet) botMan?.shot(ev);
      fx.shot(ev, mine ? vm.muzzleWorld(camera, _m).clone() : new THREE.Vector3(ev.x, ev.y, ev.z));
      if (mine && !ev.pellet && GUNS[ev.gun].view.eject && !GUNS[ev.gun].pump) { fx.eject(vm.ejectWorld(camera, _e), vm.gunAxes(camera), stats.shots); stats.brassOut++; }   // (the 870's on its pump; the .357 keeps its brass)
      if (!ev.pellet) gunAudio.shot(ev, listener);
      for (const s of ev.surfaces.slice(0, 2)) gunAudio.impact(s, listener);
      for (const h of ev.hits) {
        dummyMen.get(h.target)?.hit(h.part, ev.dir, ev.gun);
        if (h.target === 'bot') botMan?.hit(h.part, ev.dir, ev.gun);
        if (mine) { stats.hits++; stats.lastHit = h; const d = dummies.find(t => t.id === h.target); if (d) hud.hit(h, d); else hud.hit(h, null, String(h.target).startsWith('wheelman') ? 'WHEELMAN' : 'BOT'); gunAudio.hit(h); }
      }
      stats.lastShot = ev;
    } else if (ev.type === 'dry') gunAudio.dry(ev, listener);
    else if (ev.type === 'reload') {
      gunAudio.reload(ev, listener, ev.phase === 'start' ? ev.time : GUNS[ev.gun].reload.time);
      if (ev.phase === 'fumble' && ev.by === me.id) { // the magazine dropped from the gun
        const g = vm.guns[me.gun.current];
        g.mag.getWorldPosition(_a); camera.localToWorld(_a);
        g.mag.getWorldQuaternion(_q).premultiply(camera.quaternion);
        fx.dropMag(g.mag, _a, _q);
      }
    } else if (ev.type === 'pump') { if (ev.by === me.id) { vm.event(ev, me.gun); fx.eject(vm.ejectWorld(camera, _e), vm.gunAxes(camera), stats.shots); stats.brassOut++; } gunAudio.pump({ ...ev, x: ev.x ?? sim.player(ev.by)?.x, y: (sim.player(ev.by)?.y ?? 0) + 1.2, z: ev.z ?? sim.player(ev.by)?.z, radius: 15 }, listener);
    } else if (ev.type === 'swap') { if (ev.by === me.id) vm.event(ev, me.gun); gunAudio.reload({ ...ev, phase: 'cancel' }, listener); }
    else if (ev.type === 'hurt') { if (ev.id === me.id) dhud?.hurt(ev.damage); }
    else if (ev.type === 'ammo') { if (ev.id === me.id) hud.ammo(ev.got); gunAudio.ammo(ev, listener); }
    else if (ev.type === 'down') dhud?.banner(ev.id === me.id ? `DOWN · ${ev.zone === 'head' ? 'HEADSHOT' : ev.zone.toUpperCase()}` : `BOT DOWN · ${ev.zone === 'head' ? 'HEADSHOT' : ev.zone.toUpperCase()}`, 2.2);
    else if (ev.type === 'round') { fx.clear(); dhud?.banner(`ROUND ${ev.n}`, 1.2); }
    else if (ev.type === 'spawn') { if (ev.id === me.id) { input.look.yaw = me.yaw; input.look.pitch = 0; } }
    else playEvent(ev, listener);
  }
  // the score (View / Tab, held): THE LICK's crews and players, the duel's score, the sandbox's shots
  function scoreboard(on) {
    if (!on) return padUi.score(false);
    if (lick) {
      const L = lick.L, rows = [];
      for (const c of L.crews) for (const id of c.ids) {
        const T = L.tally.get(id) || { kills: 0, deaths: 0, banked: 0 };
        rows.push({ cls: c.i === 0 ? 'blue' : 'red', cells: [id === 'me' ? 'YOU' : id.toUpperCase(), `$${L.bagOf(id).value}`, `$${T.banked}`, T.kills, T.deaths] });
      }
      return padUi.score(true, [`ROUND ${L.round} · ${L.score[0]}-${L.score[1]}`, 'BAG', 'BANKED', 'KILLS', 'DEATHS'], rows);
    }
    if (duel) return padUi.score(true, [`ROUND ${duel.round}`, 'WINS'], [{ cls: 'blue', cells: ['YOU', duel.score.me] }, { cls: 'red', cells: ['BOT', duel.score.bot] }]);
    return padUi.score(true, ['SANDBOX', 'SHOTS', 'HITS'], [{ cells: ['YOU', stats.shots, stats.hits] }]);
  }
  function frame(now) {
    const dt = Math.min(0.25, (now - last) / 1000); last = now;
    padUi.update(dt);   // (the pad's setup and notes, under a menu too)
    if (window.__licks?.paused || menuPaused || postShown || padUi.setup) { requestAnimationFrame(frame); return; }   // the checks' freeze-frame; a menu up
    if (postAt != null && sim.time >= postAt) { postAt = null; showPost({ matchWinner: lick.L.matchWinner, score: lick.L.score.slice() }); }
    const c0 = performance.now();
    // a pad without the standard layout: its setup the first time it's pressed
    const pad = input.pad();
    if (pad?.unmapped && !setupAsked && currentPad()?.buttons.some(b => b.pressed)) { setupAsked = true; padUi.startSetup(); }
    if (WATCH) { input.read(dt); input.look.yaw = me.yaw; input.look.pitch = me.pitch; } else {
      // a frame shorter than the simulation's step (a 144 Hz screen, or a page not drawing) runs no step: its one-shot presses
      // (kick, reload, a gun's slot, a throw, a click's shot) ride on into the next frame's command instead of being overwritten and lost
      const cmd = { ...input.read(dt) };   // (a copy: input.read hands back one object it rewrites every frame)
      if (unstepped) { cmd.kick ||= unstepped.kick; cmd.reload ||= unstepped.reload; cmd.throw ||= unstepped.throw; cmd.fire ||= unstepped.fire; if (!cmd.slot && unstepped.slot) cmd.slot = unstepped.slot; }
      sim.command('me', cmd);
      lastCmd = cmd;
    }
    unstepped = loop.advance(dt) === 0 && !WATCH ? lastCmd : null;
    scoreboard(input.keys.has('Tab') || !!pad?.held.score);
    const listener = { id: me.id, x: me.x, y: me.y + 1.6, z: me.z, yaw: me.yaw };
    for (const ev of sim.events) present(ev, listener);
    sim.events.length = 0;
    view.update();
    // the world camera on the look, plus the LOOK layer's roll and kick (never the aim)
    // everything this frame draws of you from one moment between the last two steps (src/core/present.js): the camera on the
    // input's newest look, the gun, the dot and the brackets
    const H = vm.handling, pv = presentPlayer(me, loop.alpha, WATCH ? null : input.look, _pv);
    const Lv = Object.assign(Object.create(me.gun), { aim: pv.aim, spread: pv.spread, sights: pv.sights, hip: pv.hip });
    // down (the duel): the eye sinks to the floor, tipped over, until the next round
    deadT = me.alive ? 0 : Math.min(1, deadT + dt * 1.5);
    camera.position.set(pv.x, pv.y + eyeHeight(pv) - 1.3 * deadT, pv.z);
    camera.rotation.set(pv.pitch + H.x.shake - 0.3 * deadT, pv.yaw, H.x.roll + 1.1 * deadT);
    camera.updateMatrixWorld();
    vm.update(pv, Lv, camera, dt);
    const b0 = performance.now();
    for (const d of dummies) dummyMen.get(d.id).update(d.x, d.y, d.z, stateOf(d), dt, camera);
    if (botMan) {   // the bot: the tracksuit man in red, between the steps like you; his footfalls heard as he hears yours
      const bv = presentPlayer(botP, loop.alpha, null, _bv);
      botMan.update(bv.x, bv.y, bv.z, stateOf(botP), dt, camera);
      const loud = botP.running ? SENSE.hear.run : botP.speed > 1.5 && botP.crouch < 0.5 ? SENSE.hear.walk * 2 : 0;
      if (loud && botP.alive && botP.onGround && (botStride += dt * botP.speed / 0.8) >= 1) { botStride -= 1; playEvent({ type: 'step', x: botP.x, y: botP.y, z: botP.z, radius: loud }, listener); }
    }
    for (const c of crowd) c.man.update(c.p.x, c.p.y, c.p.z, stateOf(c.p), dt, camera);
    own.update(me, dt);
    perf.bodyMs += (performance.now() - b0 - perf.bodyMs) * 0.1;   // the bodies' poses, all of them (a running mean)
    fx.update(dt);
    // (?nodraw, the checks' pages that don't look: the simulation, poses, effects and HUD run, the frame isn't drawn; probe() still draws)
    if (!noDraw) { renderer.render(scene, camera); if (me.alive) vm.render(); }
    // the dot: where the true aim meets the screen
    const ay = pv.yaw + pv.aim.yaw, ap = pv.pitch + pv.aim.pitch;
    const ad = _a.set(-Math.sin(ay) * Math.cos(ap), Math.sin(ap), -Math.cos(ay) * Math.cos(ap));
    const p = _m.copy(camera.position).addScaledVector(ad, 30).project(camera);
    const rect = renderer.domElement.getBoundingClientRect();
    // the hip's bracket reticle: the simulation's spread round the dot, fading as the sights come up
    // (drawn at the display's full resolution; the dot too)
    const low = me.gun.state === 'LOW' ? 0.35 : 1, dotCss = { x: rect.left + (p.x + 1) / 2 * rect.width, y: rect.top + (1 - p.y) / 2 * rect.height };
    const project = (R, a) => { const d = spreadDir(ay, ap, { r: R, a }), q = _r.copy(camera.position).addScaledVector(_rd.set(-Math.sin(d.yaw) * Math.cos(d.pitch), Math.sin(d.pitch), -Math.cos(d.yaw) * Math.cos(d.pitch)), 30).project(camera);
      return { x: rect.left + (q.x + 1) / 2 * rect.width, y: rect.top + (1 - q.y) / 2 * rect.height }; };
    reticle.draw(dotCss, pv.spread, project, camera.fov, rect, me.alive ? (1 - pv.sights) * low : 0, me.alive ? low : 0, dt);
    hud.update(me, input.locked() || params.has('test'), { x: rect.left + (p.x + 1) / 2 * rect.width, y: rect.top + (1 - p.y) / 2 * rect.height }, dt);
    if (dhud) dhud.update(duel, me, LEVEL, dt);
    if (lick) lick.frame({ alpha: loop.alpha, dt, camera, rect, listener });
    const cpu = performance.now() - c0;
    frameTimes.push(cpu); if (frameTimes.length > 120) frameTimes.shift();
    perf.frames++;
    if (perf.frames % 15 === 0) {
      const i = renderer.info.render, ms = frameTimes.reduce((a, b) => a + b, 0) / frameTimes.length;
      const bm = botTimes.length ? `\nbot ${(botTimes.reduce((a, b) => a + b, 0) / botTimes.length).toFixed(3)} ms (most ${Math.max(...botTimes).toFixed(2)})  ${(bot || lick.bots[0]).mode}` : '';
      hud.perf(`${(1000 / Math.max(1, (now - perf.last) / 15)).toFixed(0)} fps  cpu ${ms.toFixed(1)} ms\n${i.calls} calls  ${(i.triangles / 1000).toFixed(0)}k tris${bm}\n` +
        `x ${me.x.toFixed(1)} y ${me.y.toFixed(1)} z ${me.z.toFixed(1)}`);
      perf.last = now;
    }
    requestAnimationFrame(frame);
  }
  // the world pass and the view pass both count: renderer.info is reset once a frame, not per render
  renderer.info.autoReset = false;
  perf.loadMs = performance.now() - bootT0;   // since the page started loading (from the menu: since PLAY)
  // the checks' handle
  window.__licks = {
    reticle,
    ready: true, padUi, rumbleLog, front, settings, fromMenu: FROM_MENU, get menuPaused() { return menuPaused; }, get postShown() { return postShown; }, pause, resume, showPost, tier: TIER, looks, duelMode: DUEL_MODE, lickMode: LICK_MODE, lick, duel, botP, get bot() { return bot; }, botMan, nav, posts, graph, botTimes, level: () => LEVEL, sim, me, world, renderer, scene, camera, input, loop, perf, vm, fx, dummy, dummies, dummyMen, stats, dummyMan, own, bodyData, crowd, addMan,
    // the perf probe: render the view from here n times (both passes), timing each (tools/checks: perf budget)
    probe(n = 30) {
      const times = [];
      const gl = renderer.getContext(), px = new Uint8Array(4);
      for (let k = 0; k < n; k++) {   // reading a pixel back waits for the frame to finish drawing
        const a = performance.now(); renderer.info.reset(); renderer.render(scene, camera); vm.render(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); times.push(performance.now() - a);
      }
      const i = renderer.info.render;
      times.sort((a, b) => a - b);
      return { calls: i.calls, triangles: i.triangles, medianMs: times[Math.floor(n / 2)], loadMs: perf.loadMs };
    },
  };
  // the perf readout sums both passes: reset once a frame
  const rafReset = () => { renderer.info.reset(); requestAnimationFrame(rafReset); };
  requestAnimationFrame(rafReset);
  requestAnimationFrame(frame);
}

// THE MENUS (src/front/): the title and main menu; PLAY boots THE LICK in this page (the URL takes the choices)
function menu() {
  const front = createFront({
    settings,
    onLaunch(play) {
      const q = new URLSearchParams({ lick: '', ...(play.mode === '2v2' ? { mode: '2v2' } : {}), level: play.level, tier: play.tier, ...(params.has('test') ? { test: '' } : {}), ...(params.has('nodraw') ? { nodraw: '' } : {}) });
      history.replaceState(null, '', `?${q.toString().replace(/=(&|$)/g, '$1')}`);
      readParams();
      front.handlers.onLaunch = null;   // (one launch)
      front.show('loading');
      return boot({ front, lock: true }).then(() => { if (front.current?.name === 'loading') front.close(); });
    },
    onRange() { location.search = '?sandbox'; },
  });
  front.show('main');
  window.__licks = { menu: true, front, settings, store };
  return Promise.resolve();
}
// the body's pages (src/body/): ?rigcheck the bare rig, ?body the viewer; no game flag (or ?menu: the checks' ?menu&test): the menus
const GAME = !params.has('menu') && ['lick', 'duel', 'test', 'sandbox'].some(k => params.has(k));
const page = params.has('rigcheck') ? import('./body/rigcheck.js').then(m => m.rigCheck(BASE))
  : params.has('body') ? import('./body/viewer.js').then(m => m.bodyViewer(BASE)) : GAME ? boot() : menu();
page.catch(e => { console.error(e); document.body.insertAdjacentHTML('beforeend', `<pre style="color:#f66">${e.stack || e}</pre>`); });
