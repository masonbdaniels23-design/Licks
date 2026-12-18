// The look test page (look.html, docs/LICKS_LOOK.md): House 1 from fixed cameras, drawn five ways so the owner can compare.
// Never the game's path. Modes:
//   flat        today's game: unlit, the export's flat face shade, 480 lines
//   flat-crt    today's game through the CRT pass
//   baked       the rough bake (tools/look/bake.mjs): sun, sky, one bounce, lamps; light shafts, bloom, tone map, grade
//   baked-crt   the bake through the CRT pass (scanlines, glow, mild curve, mask)
//   baked-cam   the bake as camcorder footage (tape noise, chroma bleed, REC and the date)
// Drag to look, WASD (Q / E down / up) to fly, 1-5 the modes, V the next view.
import * as THREE from 'three';
import { PRESETS } from './presets.js';

const params = new URLSearchParams(location.search);
const MODES = ['flat', 'flat-crt', 'baked', 'baked-crt', 'baked-cam'];
// feet x, y, z, yaw, pitch (tools/checks/browser.mjs's views)
const VIEWS = {
  street: [1.25, 0, -3.0, 0.15, 0.02],
  living: [-1, 0.5, -15, 1.2, -0.1],
  kitchen: [1.5, 0.5, -19, 2.6, -0.1],
  gallery: [4.0, 3.5, -16.2, 1.57, -0.1],
  yard: [-3.75, 0, -31, Math.PI, 0.05],
};
const LINES = Number(params.get('lines') || 480);
const presetName = params.get('preset') || 'golden';
const preset = PRESETS[presetName];
let mode = params.get('mode') || 'baked-crt';
let viewName = params.get('view') || 'living';

const renderer = new THREE.WebGLRenderer({ antialias: false });
renderer.setPixelRatio(window.devicePixelRatio || 1);
renderer.autoClear = true;
document.body.prepend(renderer.domElement);
const camera = new THREE.PerspectiveCamera(68, 16 / 9, 0.05, 400);
camera.rotation.order = 'YXZ';
const scene = new THREE.Scene();

// --- the house, both colour sets on each mesh ---
const [header, buffer, bake, bakeBin] = await Promise.all([
  fetch('/house1/house1.json').then(r => r.json()), fetch('/house1/house1.bin').then(r => r.arrayBuffer()),
  fetch(`/look/${presetName}.json`).then(r => r.json()), fetch(`/look/${presetName}.bin`).then(r => r.arrayBuffer()),
]);
const baked16 = new Uint16Array(bakeBin);
const loader = new THREE.TextureLoader();
const textures = new Map();
const texture = name => {
  if (!textures.has(name)) {
    const t = loader.load(`/house1/textures/${name}`);
    t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestMipmapNearestFilter; t.encoding = THREE.sRGBEncoding;
    textures.set(name, t);
  }
  return textures.get(name);
};
const mats = header.materials.map(m => {
  const glass = m.transparent || /glass/i.test(m.name);
  return new THREE.MeshBasicMaterial({
    map: m.tex ? texture(m.tex) : null, vertexColors: true, color: new THREE.Color(m.color[0], m.color[1], m.color[2]),
    transparent: glass, opacity: glass ? Math.max(0.3, m.color[3] ?? 0.4) : 1, depthWrite: !glass, side: THREE.DoubleSide,
  });
});
const meshes = [];
header.groups.forEach((g, gi) => {
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(buffer, g.pos, g.vertices * 3), 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(buffer, g.uv, g.vertices * 2), 2));
  geo.setIndex(new THREE.BufferAttribute(new Uint32Array(buffer, g.index, g.indices), 1));
  const flat = new THREE.BufferAttribute(new Uint8Array(buffer, g.col, g.vertices * 4), 4, true);
  const lit = new Float32Array(g.vertices * 3), base = bake.groups[gi] * 3;
  for (let i = 0; i < lit.length; i++) { const v = baked16[base + i] / 65535; lit[i] = v * v * bake.range; }
  const mesh = new THREE.Mesh(geo, mats[g.material]);
  mesh.userData = { flat, lit: new THREE.BufferAttribute(lit, 3) };
  meshes.push(mesh); scene.add(mesh);
});

// --- the sky dome: zenith to a warm horizon, brighter toward the sun, the sun's disc (bright enough to bloom) ---
const v3 = a => new THREE.Vector3(...a);
const sky = new THREE.Mesh(new THREE.SphereGeometry(300, 32, 16), new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, fog: false,
  uniforms: { zenith: { value: v3(preset.zenith) }, horizon: { value: v3(preset.horizon) }, sunDir: { value: v3(preset.sunDir) }, sun: { value: v3(preset.sun) } },
  vertexShader: 'varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
  fragmentShader: `uniform vec3 zenith, horizon, sunDir, sun; varying vec3 vDir;
    void main(){ vec3 d = normalize(vDir); float up = max(d.y, 0.); float h = pow(1. - up, 3.);
      float toSun = max(dot(normalize(d.xz), normalize(sunDir.xz)), 0.);
      vec3 c = mix(zenith, horizon * (0.45 + 0.55 * toSun * toSun), h) * 1.4;
      float s = max(dot(d, sunDir), 0.); c += sun * (pow(s, 900.) * 12. + pow(s, 40.) * 0.35);
      if (d.y < 0.) c = horizon * 0.25;
      gl_FragColor = vec4(c, 1.); }`,
}));
sky.renderOrder = -1;
scene.add(sky);

// --- the light shafts: each sunlit pane swept into the house, additive, fading away from the glass ---
const shaftGeo = new THREE.BufferGeometry();
shaftGeo.setAttribute('position', new THREE.Float32BufferAttribute(bake.shafts.pos, 3));
shaftGeo.setAttribute('fade', new THREE.Float32BufferAttribute(bake.shafts.fade, 1));
const shafts = new THREE.Mesh(shaftGeo, new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
  uniforms: { sun: { value: v3(preset.sun) } },
  extensions: { derivatives: true },
  // a side seen edge-on holds more air than one seen flat: brighter edge-on, faint face-on, so the slabs soften
  vertexShader: 'attribute float fade; varying float vF; varying vec3 vP; void main(){ vF = fade; vec4 p = modelViewMatrix * vec4(position,1.); vP = p.xyz; gl_Position = projectionMatrix * p; }',
  fragmentShader: `uniform vec3 sun; varying float vF; varying vec3 vP;
    void main(){ vec3 n = normalize(cross(dFdx(vP), dFdy(vP))); float edge = 1. - abs(dot(n, normalize(vP)));
      gl_FragColor = vec4(sun * 0.011 * pow(vF, 1.8) * (0.15 + 0.85 * edge * edge), 1.); }`,
}));
scene.add(shafts);
const fog = new THREE.Fog(new THREE.Color(...preset.horizon).multiplyScalar(0.5), 20, 140);

// --- the passes ---
const rtOpts = { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false };
let sceneRT, bright, blurA1, blurB1, blurA2, blurB2;
const quadCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2));
const quadScene = new THREE.Scene(); quadScene.add(quad);
const VS = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }';
const brightMat = new THREE.ShaderMaterial({ uniforms: { src: { value: null } }, vertexShader: VS,
  fragmentShader: `uniform sampler2D src; varying vec2 vUv;
    void main(){ vec3 c = texture2D(src, vUv).rgb; float l = max(c.r, max(c.g, c.b)); gl_FragColor = vec4(c * smoothstep(1.0, 2.4, l), 1.); }` });
const blurMat = new THREE.ShaderMaterial({ uniforms: { src: { value: null }, step: { value: new THREE.Vector2() } }, vertexShader: VS,
  fragmentShader: `uniform sampler2D src; uniform vec2 step; varying vec2 vUv;
    void main(){ vec3 c = texture2D(src, vUv).rgb * 0.227;
      c += (texture2D(src, vUv + step * 1.385).rgb + texture2D(src, vUv - step * 1.385).rgb) * 0.316;
      c += (texture2D(src, vUv + step * 3.231).rgb + texture2D(src, vUv - step * 3.231).rgb) * 0.070;
      gl_FragColor = vec4(c, 1.); }` });
const finalMat = new THREE.ShaderMaterial({
  uniforms: { src: { value: null }, bloom1: { value: null }, bloom2: { value: null }, srcSize: { value: new THREE.Vector2() },
    outSize: { value: new THREE.Vector2() }, time: { value: 0 }, exposure: { value: 1 }, tonemap: { value: 0 }, bloomAmt: { value: 0 },
    crt: { value: 0 }, cam: { value: 0 } },
  vertexShader: VS,
  fragmentShader: `uniform sampler2D src, bloom1, bloom2; uniform vec2 srcSize, outSize; uniform float time, exposure, tonemap, bloomAmt, crt, cam;
    varying vec2 vUv;
    float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
    vec3 aces(vec3 x){ return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0., 1.); }
    vec3 toSRGB(vec3 c){ return mix(c * 12.92, 1.055 * pow(c, vec3(1. / 2.4)) - 0.055, step(0.0031308, c)); }
    vec3 at(vec2 uv){
      // rows are nearest (the 480 lines stay lines); across a row a little soft, like a tube
      float row = (floor(uv.y * srcSize.y) + 0.5) / srcSize.y;
      return texture2D(src, vec2(uv.x, row)).rgb;
    }
    void main(){
      vec2 uv = vUv;
      if (crt > 0.) { vec2 c = uv - 0.5; float r2 = dot(c, c); uv = 0.5 + c * (1. + r2 * 0.07 * crt); }
      if (cam > 0.) {   // tape: each line drifts a little, more in a band that rolls down; the head-switch tear at the bottom
        float row = floor(uv.y * srcSize.y);
        float band = smoothstep(0.03, 0., abs(fract(uv.y * 0.7 + time * 0.13) - 0.5) - 0.02);
        uv.x += (hash(vec2(row, floor(time * 30.))) - 0.5) * (0.0012 + band * 0.004);
        if (uv.y < 0.018) uv.x += 0.012 * (1. - uv.y / 0.018);
      }
      if (uv.x < 0. || uv.x > 1. || uv.y < 0. || uv.y > 1.) { gl_FragColor = vec4(0., 0., 0., 1.); return; }
      vec3 col;
      if (cam > 0.) {   // chroma is soft and late on tape: the colour smeared to the right of the brightness
        vec3 a = at(uv), b = at(uv - vec2(2.5 / srcSize.x, 0.)), c2 = at(uv - vec2(5. / srcSize.x, 0.));
        vec3 chroma = (a + b + c2) / 3.;
        float y = dot(a, vec3(0.299, 0.587, 0.114)), yc = dot(chroma, vec3(0.299, 0.587, 0.114));
        col = chroma + (y - yc);
      } else if (crt > 0.) {   // the tube's colour edges: red and blue split a little toward the edges
        vec2 off = (uv - 0.5) * 1.4 / srcSize.x;
        col = vec3(at(uv + off).r, at(uv).g, at(uv - off).b);
      } else col = at(uv);
      col += (texture2D(bloom1, uv).rgb * 0.55 + texture2D(bloom2, uv).rgb * 0.65) * bloomAmt;
      if (crt > 0.) col += texture2D(bloom2, uv).rgb * vec3(1.0, 0.75, 0.6) * 0.25 * crt;   // halation: the glass glows warm
      col *= exposure;
      if (tonemap > 0.) {
        col = aces(col);
        col = col + vec3(0.012, 0.02, 0.035) * (1. - col);           // shadows lift toward a cool teal-blue
        col = pow(col, vec3(1.0, 1.0, 1.04));
      } else col = clamp(col, 0., 1.);
      col = toSRGB(col);
      if (cam > 0.) {
        float l = dot(col, vec3(0.299, 0.587, 0.114));
        col = mix(vec3(l), col, 0.82) * vec3(1.02, 1.0, 0.96);
        col += (hash(uv * outSize + time) - 0.5) * 0.06;
        col = mix(col, vec3(0.08), smoothstep(0.018, 0.0, uv.y));
        vec2 c = uv - 0.5; col *= 1. - dot(c, c) * 0.5;
      }
      if (crt > 0.) {
        float f = fract(uv.y * srcSize.y);
        float lum = dot(col, vec3(0.3, 0.6, 0.1));
        float scan = mix(0.55 + 0.45 * sin(f * 3.14159), 1.0, lum * 0.55);   // bright lines bloom over the gaps
        col *= scan * 1.18;
        float m = mod(floor(gl_FragCoord.x), 3.);
        col *= m < 1. ? vec3(1.06, 0.96, 0.96) : m < 2. ? vec3(0.96, 1.06, 0.96) : vec3(0.96, 0.96, 1.06);
        vec2 c = uv - 0.5; col *= 1. - dot(c, c) * 0.9 * crt;
        vec2 e = smoothstep(0., 0.012, uv) * smoothstep(0., 0.012, 1. - uv); col *= e.x * e.y;
        col += (hash(uv * outSize + time) - 0.5) * 0.025;
      }
      gl_FragColor = vec4(col, 1.);
    }`,
});

function size() {
  const w = innerWidth, h = innerHeight, aspect = w / h;
  renderer.setSize(w, h, false);
  camera.aspect = aspect; camera.updateProjectionMatrix();
  const sw = Math.round(LINES * aspect), sh = LINES;
  for (const rt of [sceneRT, bright, blurA1, blurB1, blurA2, blurB2]) rt?.dispose();
  sceneRT = new THREE.WebGLRenderTarget(sw, sh, { ...rtOpts, depthBuffer: true });
  bright = new THREE.WebGLRenderTarget(sw >> 1, sh >> 1, rtOpts);
  blurA1 = new THREE.WebGLRenderTarget(sw >> 2, sh >> 2, rtOpts); blurB1 = blurA1.clone();
  blurA2 = new THREE.WebGLRenderTarget(sw >> 3, sh >> 3, rtOpts); blurB2 = blurA2.clone();
  finalMat.uniforms.srcSize.value.set(sw, sh);
  finalMat.uniforms.outSize.value.set(w * renderer.getPixelRatio(), h * renderer.getPixelRatio());
  const o = document.getElementById('overlay');
  o.width = w * renderer.getPixelRatio(); o.height = h * renderer.getPixelRatio();
}
addEventListener('resize', size); size();

function pass(mat, target) { quad.material = mat; renderer.setRenderTarget(target); renderer.render(quadScene, quadCam); }
function blur(src, a, b) {
  blurMat.uniforms.src.value = src.texture; blurMat.uniforms.step.value.set(1 / a.width, 0); pass(blurMat, a);
  blurMat.uniforms.src.value = a.texture; blurMat.uniforms.step.value.set(0, 1 / a.height); pass(blurMat, b);
}

function applyMode() {
  const baked = mode.startsWith('baked');
  for (const m of meshes) m.geometry.setAttribute('color', baked ? m.userData.lit : m.userData.flat);
  sky.visible = baked; shafts.visible = baked;
  scene.background = baked ? null : new THREE.Color(0x8fb4cc);
  scene.fog = baked ? fog : null;
  const u = finalMat.uniforms;
  u.tonemap.value = baked ? 1 : 0;
  u.bloomAmt.value = baked ? 1 : mode === 'flat-crt' ? 0.6 : 0;
  u.exposure.value = baked ? preset.exposure : 1;
  u.crt.value = mode.endsWith('crt') ? 1 : 0;
  u.cam.value = mode === 'baked-cam' ? 1 : 0;
  drawOverlay();
}

function drawOverlay() {
  const o = document.getElementById('overlay'), g = o.getContext('2d');
  g.clearRect(0, 0, o.width, o.height);
  if (mode !== 'baked-cam') return;
  const s = o.height / 480;
  g.font = `${Math.round(26 * s)}px "Courier New", monospace`; g.textBaseline = 'top';
  const text = (t, x, y, c = '#f4f4f4') => { g.fillStyle = '#0008'; g.fillText(t, x + 2 * s, y + 2 * s); g.fillStyle = c; g.fillText(t, x, y); };
  if (Math.floor(performance.now() / 600) % 2 === 0 || params.has('still')) { g.fillStyle = '#e8262b'; g.beginPath(); g.arc(34 * s, 42 * s, 9 * s, 0, 7); g.fill(); }
  text('REC', 50 * s, 30 * s);
  text('SP', o.width - 70 * s, 30 * s);
  if (o.width > o.height) { text('PM 7:42', 30 * s, o.height - 70 * s); text('DEC.18 2004', o.width - 210 * s, o.height - 70 * s); }
  else { text('PM 7:42', 30 * s, o.height - 105 * s); text('DEC.18 2004', 30 * s, o.height - 70 * s); }
  g.strokeStyle = '#f4f4f4'; g.lineWidth = 2 * s; g.strokeRect(o.width - 140 * s, 34 * s, 40 * s, 18 * s);
  g.fillStyle = '#f4f4f4'; g.fillRect(o.width - 136 * s, 38 * s, 22 * s, 10 * s); g.fillRect(o.width - 100 * s, 39 * s, 4 * s, 8 * s);
}

// --- the camera: a view, then free look and fly ---
function setView(name) {
  viewName = name;
  const [x, y, z, yaw, pitch] = VIEWS[name];
  camera.position.set(x, y + 1.62, z); camera.rotation.set(pitch, yaw, 0);
}
setView(viewName);
const keys = new Set();
addEventListener('keydown', e => {
  keys.add(e.code);
  const n = Number(e.key);
  if (n >= 1 && n <= MODES.length) { mode = MODES[n - 1]; applyMode(); }
  if (e.code === 'KeyV') { const names = Object.keys(VIEWS); setView(names[(names.indexOf(viewName) + 1) % names.length]); }
});
addEventListener('keyup', e => keys.delete(e.code));
let drag = null;
addEventListener('pointerdown', e => { drag = [e.clientX, e.clientY]; });
addEventListener('pointerup', () => { drag = null; });
addEventListener('pointermove', e => {
  if (!drag) return;
  camera.rotation.y -= (e.clientX - drag[0]) * 0.004; camera.rotation.x -= (e.clientY - drag[1]) * 0.004;
  camera.rotation.x = Math.max(-1.4, Math.min(1.4, camera.rotation.x)); drag = [e.clientX, e.clientY];
});

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  const f = new THREE.Vector3(-Math.sin(camera.rotation.y), 0, -Math.cos(camera.rotation.y)), r = new THREE.Vector3(-f.z, 0, f.x);
  const sp = (keys.has('ShiftLeft') ? 8 : 3) * dt;
  if (keys.has('KeyW')) camera.position.addScaledVector(f, sp);
  if (keys.has('KeyS')) camera.position.addScaledVector(f, -sp);
  if (keys.has('KeyD')) camera.position.addScaledVector(r, sp);
  if (keys.has('KeyA')) camera.position.addScaledVector(r, -sp);
  if (keys.has('KeyE')) camera.position.y += sp;
  if (keys.has('KeyQ')) camera.position.y -= sp;
  render(now / 1000);
  requestAnimationFrame(frame);
}

function render(t) {
  renderer.setRenderTarget(sceneRT); renderer.render(scene, camera);
  brightMat.uniforms.src.value = sceneRT.texture; pass(brightMat, bright);
  blur(bright, blurA1, blurB1); blur(blurB1, blurA2, blurB2);
  const u = finalMat.uniforms;
  u.src.value = sceneRT.texture; u.bloom1.value = blurB1.texture; u.bloom2.value = blurB2.texture;
  u.time.value = params.has('still') ? 1.7 : t;
  pass(finalMat, null);
  const info = renderer.info.render;
  document.getElementById('hud').textContent = params.has('still') ? '' : `${mode} · ${viewName} · 1-5 modes, V view, drag + WASD`;
  return info;
}

applyMode();
// for tools/look/shots.mjs: set a mode and a view, draw once, wait for the textures
window.__look = {
  set(m, v) { mode = m; applyMode(); setView(v); render(1.7); },
  ready: () => [...textures.values()].every(t => t.image && t.image.complete),
  modes: MODES, views: Object.keys(VIEWS),
};
requestAnimationFrame(frame);
