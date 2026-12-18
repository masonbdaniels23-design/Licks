// The look test page (look.html, docs/LICKS_LOOK.md): House 1 from fixed cameras, drawn several ways so the owner can compare.
// Never the game's path. ?preset= golden | bluehour | night (the bake's times of day), ?mode=:
//   flat        today's game: unlit, the export's flat face shade, 480 lines
//   flat-crt    today's game through the CRT pass
//   baked       the bake (tools/look/bake.mjs): sun or moon, sky, one bounce, lamps; shafts, lamp glows, wet ground, bloom, grade
//   baked-crt   the bake through the CRT pass (scanlines, glow, mild curve, mask)
//   baked-cam   the bake as camcorder footage (tape noise, chroma bleed, REC and the date)
// &flash: a muzzle flash across the room lights it. Drag to look, WASD (Q / E) to fly, 1-5 the modes, P the preset, V the view,
// F a flash.
import * as THREE from 'three';
import { PRESETS } from './presets.js';
import { createMen } from './men.js';

const params = new URLSearchParams(location.search);
const MODES = ['flat', 'flat-crt', 'baked', 'baked-crt', 'baked-cam'];
// feet x, y, z, yaw, pitch (tools/checks/browser.mjs's views)
const VIEWS = {
  street: [1.25, 0, -3.0, 0.15, 0.02],
  living: [-1, 0.5, -15, 1.2, -0.1],
  kitchen: [1.5, 0.5, -19, 2.6, -0.1],
  gallery: [4.0, 3.5, -16.2, 1.57, -0.1],
  yard: [-3.75, 0, -31, Math.PI, 0.05],
  bath: [0.5, 0, -32, -2.7, 0.12],
  men: [-2.48, 0.5, -15.83, 1.06, -0.12],   // close on the blue burglar (?men)
  runner: [-3.2, 0.5, -14.8, Math.PI / 2, -0.08],   // across the red burglar's lane (?men)   // the yard, looking at the ground-floor bath's window
};
const LINES = Number(params.get('lines') || 480);
let presetName = params.get('preset') || 'night';
let mode = params.get('mode') || 'baked-crt';
let viewName = params.get('view') || 'living';

const renderer = new THREE.WebGLRenderer({ antialias: false });
renderer.setPixelRatio(window.devicePixelRatio || 1);
document.body.prepend(renderer.domElement);
const camera = new THREE.PerspectiveCamera(68, 16 / 9, 0.05, 400);
camera.rotation.order = 'YXZ';
const scene = new THREE.Scene();

// --- the cut house: one mesh per export group, the flat colours and each preset's light on every mesh ---
const [header, bin, house] = await Promise.all([
  fetch('/look/house.json').then(r => r.json()), fetch('/look/house.bin').then(r => r.arrayBuffer()),
  fetch('/house1/house1.json').then(r => r.json()),
]);
const O = header.offsets;
const POS = new Float32Array(bin, O.pos, header.vertices * 3), UV = new Float32Array(bin, O.uv, header.vertices * 2);
const COL = new Uint8Array(bin, O.col, header.vertices * 4), WET = new Uint8Array(bin, O.wet, header.vertices);
const IDX = new Uint32Array(bin, O.idx, header.indices);
const LIGHT = Object.fromEntries(Object.keys(header.presets).map(n => [n, new Uint16Array(bin, O[`light:${n}`], header.vertices * 3)]));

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

// shared uniforms: the light encoding, the sky, the wet ground's reflected lights, the muzzle flash
const MAXL = 32;
const U = {
  uBaked: { value: 1 }, uRange: { value: header.range }, uWet: { value: 0 }, uBand: { value: 0 },
  uZenith: { value: new THREE.Vector3() }, uHorizon: { value: new THREE.Vector3() }, uSunDir: { value: new THREE.Vector3() },
  uLightPos: { value: Array.from({ length: MAXL }, () => new THREE.Vector3()) },
  uLightCol: { value: Array.from({ length: MAXL }, () => new THREE.Vector3()) }, uLightN: { value: 0 },
  uFlashPos: { value: new THREE.Vector3() }, uFlashCol: { value: new THREE.Vector3() },
};
const SKY_GLSL = `vec3 skyCol(vec3 d){ float up = max(d.y, 0.); float h = pow(1. - up, 3.);
  float toSun = max(dot(normalize(d.xz + vec2(1e-4)), normalize(uSunDir.xz + vec2(1e-4))), 0.);
  return mix(uZenith, uHorizon * (0.45 + 0.55 * toSun * toSun), h) * 1.4; }`;
function patch(shader) {
  Object.assign(shader.uniforms, U);
  shader.vertexShader = shader.vertexShader
    .replace('#include <common>', '#include <common>\nattribute float wet; varying float vWet; varying vec3 vWPos;')
    .replace('#include <project_vertex>', '#include <project_vertex>\nvWet = wet; vWPos = (modelMatrix * vec4(transformed, 1.0)).xyz;');
  shader.fragmentShader = shader.fragmentShader
    .replace('#include <common>', `#include <common>
      varying float vWet; varying vec3 vWPos;
      uniform float uBaked, uRange, uWet, uBand; uniform int uLightN;
      uniform vec3 uZenith, uHorizon, uSunDir, uFlashPos, uFlashCol;
      uniform vec3 uLightPos[${MAXL}], uLightCol[${MAXL}];
      ${SKY_GLSL}
      float bayer4(vec2 p){   // 4x4 ordered dither rank / 16, on the 480-line grid
        vec2 a = mod(floor(p), 2.), b = mod(floor(p / 2.), 2.);
        float r2a = 2. * a.x + 3. * a.y - 4. * a.x * a.y, r2b = 2. * b.x + 3. * b.y - 4. * b.x * b.y;
        return (4. * r2a + r2b + 0.5) / 16.; }
      float hash2(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float vnoise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
        return mix(mix(hash2(i), hash2(i + vec2(1, 0)), f.x), mix(hash2(i + vec2(0, 1)), hash2(i + vec2(1, 1)), f.x), f.y); }`)
    .replace('#include <color_fragment>', `vec3 albedo = diffuseColor.rgb;
      #ifdef USE_COLOR
        diffuseColor.rgb *= uBaked > 0.5 ? vColor * vColor * uRange : vColor;
        if (uBand > 0. && uBaked > 0.5) {   // banded light: the baked light in 8 steps, the steps' edges dithered
          vec3 Lc = vColor * vColor * uRange;
          float L = max(dot(Lc, vec3(0.2126, 0.7152, 0.0722)), 1e-4);
          float q = sqrt(min(L, 2.) / 2.);
          float qb = floor(q * 8. + 0.5 + (bayer4(gl_FragCoord.xy) - 0.5) * 0.65) / 8.;
          diffuseColor.rgb *= mix(1., max(qb * qb * 2., 0.004) / L, uBand);
        }
      #endif`)
    .replace('#include <envmap_fragment>', `#include <envmap_fragment>
      vec3 nW = normalize(cross(dFdx(vWPos), dFdy(vWPos)));
      vec3 V = normalize(cameraPosition - vWPos);
      if (dot(nW, V) < 0.) nW = -nW;
      if (uFlashCol.r > 0.) {   // the muzzle flash: a short warm light, no shadow, 7 m
        vec3 d = uFlashPos - vWPos; float r = length(d);
        outgoingLight += albedo * uFlashCol * max(dot(nW, d / r), 0.) * max(0., 1. - r / 7.) / (r * r + 0.4);
      }
      if (uWet > 0. && vWet > 0.01) {   // rain: darker, glossy; puddles sharper; the lights and the sky reflected in streaks
        float pud = smoothstep(0.52, 0.62, vnoise(vWPos.xz * 0.45) * 0.7 + vnoise(vWPos.xz * 1.7) * 0.3);
        float w = vWet * uWet;
        outgoingLight *= mix(1., mix(0.62, 0.35, pud), w);
        vec3 R = reflect(-V, vec3(0., 1., 0.));
        float fres = 0.05 + 0.95 * pow(1. - clamp(V.y, 0., 1.), 5.);
        vec3 refl = skyCol(R) * fres * mix(0.25, 0.7, pud);
        vec3 toP = -V;
        float azP = atan(toP.x, toP.z), elP = asin(clamp(toP.y, -1., 1.));
        float rough = mix(0.32, 0.07, pud);
        for (int i = 0; i < ${MAXL}; i++) {
          if (i >= uLightN) break;
          vec3 Lp = uLightPos[i]; Lp.y = 2. * vWPos.y - Lp.y;
          vec3 toL = Lp - cameraPosition; float dist = length(toL); toL /= dist;
          float az = atan(toL.x, toL.z) - azP; az = mod(az + PI, 2. * PI) - PI;
          float el = asin(clamp(toL.y, -1., 1.)) - elP;
          float sh = 0.25 / dist + 0.004;
          refl += uLightCol[i] * exp(-az * az / (sh * sh)) * exp(-el * el / (rough * rough)) * mix(0.25, 1., pud);
        }
        outgoingLight += refl * w;
      }`);
}
const mats = house.materials.map(m => {
  const glass = m.transparent || /glass/i.test(m.name);
  const mat = new THREE.MeshBasicMaterial({
    map: m.tex ? texture(m.tex) : null, vertexColors: true, color: new THREE.Color(m.color[0], m.color[1], m.color[2]),
    transparent: glass, opacity: glass ? Math.max(0.3, m.color[3] ?? 0.4) : 1, depthWrite: !glass, side: THREE.DoubleSide,
  });
  mat.onBeforeCompile = patch;
  mat.extensions = { derivatives: true };
  return mat;
});
const meshes = header.groups.map(g => {
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(POS.subarray(g.vStart * 3, (g.vStart + g.vCount) * 3), 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(UV.subarray(g.vStart * 2, (g.vStart + g.vCount) * 2), 2));
  geo.setAttribute('wet', new THREE.BufferAttribute(WET.subarray(g.vStart, g.vStart + g.vCount), 1, true));
  geo.setIndex(new THREE.BufferAttribute(IDX.subarray(g.iStart, g.iStart + g.iCount), 1));
  const flat = new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(COL.subarray(g.vStart * 4, (g.vStart + g.vCount) * 4), 4), 3, 0, true);
  const lit = Object.fromEntries(Object.entries(LIGHT).map(([n, a]) => [n, new THREE.BufferAttribute(a.subarray(g.vStart * 3, (g.vStart + g.vCount) * 3), 3, true)]));
  const mesh = new THREE.Mesh(geo, mats[g.material]);
  mesh.userData = { flat, lit };
  scene.add(mesh);
  return mesh;
});

// --- the sky dome ---
const skyU = { sun: { value: new THREE.Vector3() }, disc: { value: 1 } };
const sky = new THREE.Mesh(new THREE.SphereGeometry(300, 32, 16), new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false,
  uniforms: { ...skyU, uZenith: U.uZenith, uHorizon: U.uHorizon, uSunDir: U.uSunDir },
  vertexShader: 'varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
  fragmentShader: `uniform vec3 uZenith, uHorizon, uSunDir, sun; uniform float disc; varying vec3 vDir;
    ${SKY_GLSL}
    void main(){ vec3 d = normalize(vDir); vec3 c = skyCol(d);
      float s = max(dot(d, uSunDir), 0.);
      vec3 discCol = sun / max(1e-3, max(sun.r, max(sun.g, sun.b)));   // the disc: the light's hue, bright enough to bloom
      c += discCol * disc * (pow(s, 900.) * 30. + pow(s, 40.) * 0.9);
      if (d.y < 0.) c = uHorizon * 0.25;
      gl_FragColor = vec4(c, 1.); }`,
}));
sky.renderOrder = -1;
scene.add(sky);

// --- the light shafts (per preset), the lamp glows, the dust in the moonlight, the flash's own burst ---
const shaftMat = new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, extensions: { derivatives: true },
  vertexShader: 'attribute float fade; attribute vec3 tint; varying float vF; varying vec3 vT, vP; void main(){ vF = fade; vT = tint; vec4 p = modelViewMatrix * vec4(position,1.); vP = p.xyz; gl_Position = projectionMatrix * p; }',
  fragmentShader: `varying float vF; varying vec3 vT, vP;
    void main(){ vec3 n = normalize(cross(dFdx(vP), dFdy(vP))); float edge = 1. - abs(dot(n, normalize(vP)));
      gl_FragColor = vec4(vT * pow(vF, 1.8) * (0.15 + 0.85 * edge * edge), 1.); }`,
});
const shafts = new THREE.Mesh(new THREE.BufferGeometry(), shaftMat);
scene.add(shafts);
// glowing points: a soft disc each, world-sized, HDR colour (they bloom)
const glowMat = new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  uniforms: { scale: { value: 1 } },
  vertexShader: `attribute vec3 tint; attribute float size; varying vec3 vT; uniform float scale;
    void main(){ vT = tint; vec4 p = modelViewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * p; gl_PointSize = max(1.5, size * scale / -p.z); }`,
  fragmentShader: `varying vec3 vT; void main(){ vec2 c = gl_PointCoord - 0.5; float r = length(c) * 2.; if (r > 1.) discard;
    float a = pow(1. - r, 2.) + smoothstep(0.25, 0., r) * 2.; gl_FragColor = vec4(vT * a, 1.); }`,
});
const points = list => {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(list.flatMap(p => p.p), 3));
  g.setAttribute('tint', new THREE.Float32BufferAttribute(list.flatMap(p => p.c), 3));
  g.setAttribute('size', new THREE.Float32BufferAttribute(list.map(p => p.s), 1));
  return g;
};
const glows = new THREE.Points(new THREE.BufferGeometry(), glowMat); scene.add(glows);
const motes = new THREE.Points(new THREE.BufferGeometry(), glowMat); scene.add(motes);
const burst = new THREE.Points(new THREE.BufferGeometry(), glowMat); scene.add(burst);
const fog = new THREE.Fog(0x000000, 18, 120);

let applyPreset = function () {
  const p = PRESETS[presetName], b = header.presets[presetName];
  U.uZenith.value.set(...p.zenith); U.uHorizon.value.set(...p.horizon); U.uSunDir.value.set(...p.sunDir);
  skyU.sun.value.set(...p.sun); skyU.disc.value = p.sunDisc;
  const refl = b.reflect.slice(0, MAXL);
  U.uLightN.value = refl.length;
  refl.forEach((r, i) => { U.uLightPos.value[i].set(...r.p); U.uLightCol.value[i].set(...r.c); });
  const sg = new THREE.BufferGeometry();
  sg.setAttribute('position', new THREE.Float32BufferAttribute(b.shafts.pos, 3));
  sg.setAttribute('fade', new THREE.Float32BufferAttribute(b.shafts.fade, 1));
  sg.setAttribute('tint', new THREE.Float32BufferAttribute(b.shafts.tint, 3));
  shafts.geometry.dispose(); shafts.geometry = sg;
  glows.geometry.dispose();
  glows.geometry = points(b.glows.map(g => ({ p: g.p, c: g.c.map(v => v * 3 * p.glows), s: g.s * 2.2 })));
  // dust: specks inside the shafts (each pane swept into the house), lit by the moon or the sun, brightest near the glass
  const list = [];
  if (p.motes && b.shafts.pos.length) {
    const P = b.shafts.pos, panes = P.length / 54;
    let seed = 7; const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
    const vtx = (k, i) => [P[k * 54 + i * 3], P[k * 54 + i * 3 + 1], P[k * 54 + i * 3 + 2]];
    for (let n = 0; n < 450; n++) {   // a few specks, not a snowstorm (the owner, 12-18)
      const k = Math.floor(rnd() * panes);
      const A = vtx(k, 0), B = vtx(k, 1), C = vtx(k, 7), A2 = vtx(k, 5), B2 = vtx(k, 2), C2 = vtx(k, 8);
      let r1 = rnd(), r2 = rnd(); if (r1 + r2 > 1) { r1 = 1 - r1; r2 = 1 - r2; }
      const t = Math.pow(rnd(), 1.6);
      const near = [0, 1, 2].map(i => A[i] + (B[i] - A[i]) * r1 + (C[i] - A[i]) * r2);
      const far = [0, 1, 2].map(i => A2[i] + (B2[i] - A2[i]) * r1 + (C2[i] - A2[i]) * r2);
      const tint = [0, 1, 2].map(i => b.shafts.tint[k * 54 + i]);   // the pane's own colour (moon in, lamp out)
      list.push({ p: near.map((v, i) => v + (far[i] - v) * t), c: tint.map(v => v * (1 - t) * (0.6 + rnd()) * 30), s: 0.025 });
    }
  }
  motes.geometry.dispose(); motes.geometry = points(list);
  fog.color.set(...p.horizon).multiplyScalar(presetName === 'golden' ? 0.5 : 0.9);
  applyMode();
};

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
    crt: { value: 0 }, cam: { value: 0 }, key: { value: 0 }, maxGain: { value: 3.5 }, lift: { value: new THREE.Vector3(0.012, 0.02, 0.035) } },
  vertexShader: VS,
  fragmentShader: `uniform sampler2D src, bloom1, bloom2; uniform vec2 srcSize, outSize; uniform float time, exposure, tonemap, bloomAmt, crt, cam, key, maxGain;
    uniform vec3 lift;
    varying vec2 vUv;
    float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
    vec3 aces(vec3 x){ return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0., 1.); }
    vec3 toSRGB(vec3 c){ return mix(c * 12.92, 1.055 * pow(c, vec3(1. / 2.4)) - 0.055, step(0.0031308, c)); }
    float bayer(vec2 p){   // 4x4 ordered dither rank, 0..15
      int x = int(p.x), y = int(p.y);
      if (y == 0) return x == 0 ? 0. : x == 1 ? 8. : x == 2 ? 2. : 10.;
      if (y == 1) return x == 0 ? 12. : x == 1 ? 4. : x == 2 ? 14. : 6.;
      if (y == 2) return x == 0 ? 3. : x == 1 ? 11. : x == 2 ? 1. : 9.;
      return x == 0 ? 15. : x == 1 ? 7. : x == 2 ? 13. : 5.;
    }
    vec3 at(vec2 uv){
      float row = (floor(uv.y * srcSize.y) + 0.5) / srcSize.y;   // rows stay rows; across a row a little soft, like a tube
      return texture2D(src, vec2(uv.x, row)).rgb;
    }
    void main(){
      vec2 uv = vUv;
      if (crt > 0.) { vec2 c = uv - 0.5; float r2 = dot(c, c); uv = 0.5 + c * (1. + r2 * 0.03 * crt); }
      if (cam > 0.) {
        float row = floor(uv.y * srcSize.y);
        float band = smoothstep(0.03, 0., abs(fract(uv.y * 0.7 + time * 0.13) - 0.5) - 0.02);
        uv.x += (hash(vec2(row, floor(time * 30.))) - 0.5) * (0.0012 + band * 0.004);
        if (uv.y < 0.018) uv.x += 0.012 * (1. - uv.y / 0.018);
      }
      if (uv.x < 0. || uv.x > 1. || uv.y < 0. || uv.y > 1.) { gl_FragColor = vec4(0., 0., 0., 1.); return; }
      vec3 col;
      if (cam > 0.) {
        vec3 a = at(uv), b = at(uv - vec2(2.5 / srcSize.x, 0.)), c2 = at(uv - vec2(5. / srcSize.x, 0.));
        vec3 chroma = (a + b + c2) / 3.;
        float y = dot(a, vec3(0.299, 0.587, 0.114)), yc = dot(chroma, vec3(0.299, 0.587, 0.114));
        col = chroma + (y - yc);
      } else if (crt > 0.) {
        vec2 off = (uv - 0.5) * 1.0 / srcSize.x;
        col = vec3(at(uv + off).r, at(uv).g, at(uv - off).b);
      } else col = at(uv);
      col += (texture2D(bloom1, uv).rgb * 0.55 + texture2D(bloom2, uv).rgb * 0.65) * bloomAmt;
      if (crt > 0.) col += texture2D(bloom2, uv).rgb * vec3(1.0, 0.75, 0.6) * 0.25 * crt;
      // auto exposure (eyes adjusting): the picture's log-average brightness from a 6 x 6 grid, brought toward the key;
      // the game would ease it over a second or so
      float e = exposure;
      if (key > 0.) {
        float sum = 0.;
        for (int i = 0; i < 6; i++) for (int j = 0; j < 6; j++) {
          vec3 t = texture2D(src, vec2((float(i) + 0.5) / 6., (float(j) + 0.5) / 6.)).rgb;
          sum += log(max(dot(t, vec3(0.2126, 0.7152, 0.0722)), 1e-4));
        }
        e = clamp(key / exp(sum / 36.), exposure * 0.6, exposure * maxGain);
      }
      col *= e;
      if (tonemap > 0.) { col = aces(col); col = col + lift * (1. - col); } else col = clamp(col, 0., 1.);
      col = toSRGB(col);
      if (tonemap > 0.) {   // the PSX picture: ordered dither into 40 levels a channel, on the 480-line grid
        float d = (bayer(mod(floor(uv * srcSize), 4.)) + 0.5) / 16. - 0.5;
        col = floor(col * 39. + 0.5 + d * 0.9) / 39.;
      }
      if (cam > 0.) {
        float l = dot(col, vec3(0.299, 0.587, 0.114));
        col = mix(vec3(l), col, 0.82) * vec3(1.02, 1.0, 0.96);
        col += (hash(uv * outSize + time) - 0.5) * 0.06;
        col = mix(col, vec3(0.08), smoothstep(0.018, 0.0, uv.y));
        vec2 c = uv - 0.5; col *= 1. - dot(c, c) * 0.5;
      }
      if (crt > 0.) {   // the guide's guardrails: trough 0.62, gain about 1.3, mask 0.88-1.0, a dual-radius bezel
        float f = fract(uv.y * srcSize.y);
        float lum = dot(col, vec3(0.3, 0.6, 0.1));
        float scan = mix(0.62 + 0.38 * sin(f * 3.14159), 1.0, lum * 0.5);
        col *= scan * 1.2;
        float m = mod(floor(gl_FragCoord.x), 3.);
        col *= m < 1. ? vec3(1., 0.88, 0.88) : m < 2. ? vec3(0.88, 1., 0.88) : vec3(0.88, 0.88, 1.);
        col *= 1.08;
        float dd = distance(vUv, vec2(0.5));
        col *= mix(1., (1. - smoothstep(0.38, 0.72, dd)) * (1. - smoothstep(0.58, 0.78, dd)), 0.4);
        vec2 e = smoothstep(0., 0.006, uv) * smoothstep(0., 0.006, 1. - uv); col *= e.x * e.y;
        col += (hash(uv * outSize + time) - 0.5) * 0.02;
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
  glowMat.uniforms.scale.value = sh / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)));
  const o = document.getElementById('overlay');
  o.width = w * renderer.getPixelRatio(); o.height = h * renderer.getPixelRatio();
  drawOverlay();
}

function pass(mat, target) { quad.material = mat; renderer.setRenderTarget(target); renderer.render(quadScene, quadCam); }
function blur(src, a, b) {
  blurMat.uniforms.src.value = src.texture; blurMat.uniforms.step.value.set(1 / a.width, 0); pass(blurMat, a);
  blurMat.uniforms.src.value = a.texture; blurMat.uniforms.step.value.set(0, 1 / a.height); pass(blurMat, b);
}

function applyMode() {
  const baked = mode.startsWith('baked'), p = PRESETS[presetName];
  for (const m of meshes) m.geometry.setAttribute('color', baked ? m.userData.lit[presetName] : m.userData.flat);
  U.uBaked.value = baked ? 1 : 0;
  U.uWet.value = baked ? p.wet : 0;
  sky.visible = shafts.visible = glows.visible = motes.visible = baked;
  scene.background = baked ? null : new THREE.Color(0x8fb4cc);
  scene.fog = baked ? fog : null;
  const u = finalMat.uniforms;
  u.tonemap.value = baked ? 1 : 0;
  u.bloomAmt.value = baked ? 1 : mode === 'flat-crt' ? 0.6 : 0;
  u.exposure.value = baked ? p.exposure : 1;
  u.key.value = baked ? p.key : 0;
  u.maxGain.value = p.maxGain ?? 3.5;
  u.crt.value = mode.endsWith('crt') ? 1 : 0;
  u.cam.value = mode === 'baked-cam' ? 1 : 0;
  u.lift.value.set(...(presetName === 'night' ? [0.004, 0.011, 0.026] : presetName === 'bluehour' ? [0.006, 0.012, 0.03] : [0.012, 0.02, 0.035]));
  drawOverlay();
}

function drawOverlay() {
  const o = document.getElementById('overlay'), g = o.getContext('2d');
  g.clearRect(0, 0, o.width, o.height);
  if (mode !== 'baked-cam') return;
  const s = o.height / 480;
  g.font = `${Math.round(26 * s)}px "Courier New", monospace`; g.textBaseline = 'top';
  const text = (t, x, y, c = '#f4f4f4') => { g.fillStyle = '#0008'; g.fillText(t, x + 2 * s, y + 2 * s); g.fillStyle = c; g.fillText(t, x, y); };
  g.fillStyle = '#e8262b'; g.beginPath(); g.arc(34 * s, 42 * s, 9 * s, 0, 7); g.fill();
  text('REC', 50 * s, 30 * s);
  text('SP', o.width - 70 * s, 30 * s);
  const time = presetName === 'golden' ? 'PM 7:42' : presetName === 'bluehour' ? 'PM 8:16' : 'AM 2:07';
  if (o.width > o.height) { text(time, 30 * s, o.height - 70 * s); text('DEC.18 2004', o.width - 210 * s, o.height - 70 * s); }
  else { text(time, 30 * s, o.height - 105 * s); text('DEC.18 2004', 30 * s, o.height - 70 * s); }
  g.strokeStyle = '#f4f4f4'; g.lineWidth = 2 * s; g.strokeRect(o.width - 140 * s, 34 * s, 40 * s, 18 * s);
  g.fillStyle = '#f4f4f4'; g.fillRect(o.width - 136 * s, 38 * s, 22 * s, 10 * s); g.fillRect(o.width - 100 * s, 39 * s, 4 * s, 8 * s);
}

// --- the camera: a view, then free look and fly ---
function setView(name) {
  viewName = name;
  const [x, y, z, yaw, pitch] = VIEWS[name];
  camera.position.set(x, y + 1.62, z); camera.rotation.set(pitch, yaw, 0);
}
// the flash: someone firing across the room, about 4 m ahead and a little right, at chest height
function setFlash(on) {
  camera.updateMatrixWorld();
  const p = new THREE.Vector3(0.7, -0.35, -4).applyMatrix4(camera.matrixWorld);
  U.uFlashPos.value.copy(p);
  U.uFlashCol.value.set(...(on ? [9, 5.4, 2.2] : [0, 0, 0]));
  burst.geometry.dispose();
  burst.geometry = points(on ? [{ p: p.toArray(), c: [14, 8, 3], s: 0.5 }] : []);
}
addEventListener('resize', size); size();
setView(viewName);
const keys = new Set();
addEventListener('keydown', e => {
  keys.add(e.code);
  const n = Number(e.key);
  if (n >= 1 && n <= MODES.length) { mode = MODES[n - 1]; applyMode(); }
  if (e.code === 'KeyV') { const names = Object.keys(VIEWS); setView(names[(names.indexOf(viewName) + 1) % names.length]); }
  if (e.code === 'KeyP') { const names = Object.keys(PRESETS); presetName = names[(names.indexOf(presetName) + 1) % names.length]; applyPreset(); }
  if (e.code === 'KeyB') { treat.band = !treat.band; applyTreat(); }
  if (e.code === 'KeyN') { treat.smooth = !treat.smooth; applyTreat(); }
  if (e.code === 'KeyT') stepFps = stepFps ? 0 : 14;
  if (e.code === 'KeyF') { setFlash(true); setTimeout(() => setFlash(false), 60); }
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
  if (men && !params.has('still')) { menT += dt; men.update(menT, dt, stepFps); }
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
  document.getElementById('hud').textContent = params.has('still') ? '' : `${presetName} · ${mode} · ${viewName} · 1-5 modes, P preset, V view, F flash, drag + WASD`;
}

// the burglars (?men): stepped poses, smoothed normals; the clock runs with the page, or is stepped by __look.advance
const men = params.has('men') ? await createMen(scene) : null;
let menT = 2.0, stepFps = Number(params.get('step') || 0);
const treat = { band: false, smooth: false };
function applyTreat() {
  U.uBand.value = treat.band ? 0.9 : 0;
  men?.setSmooth(treat.smooth);
}
const _applyPreset = applyPreset;
applyPreset = function () { _applyPreset(); men?.setLighting(PRESETS[presetName], presetName); };

applyPreset();
if (men) men.warm(menT);
if (params.has('flash')) setFlash(true);
// for tools/look/shots.mjs: a preset, a mode, a view and the flash, drawn once
window.__look = {
  set(m, v, p = presetName, flash = false, opts = {}) {
    if (p !== presetName) { presetName = p; applyPreset(); }
    treat.band = !!opts.band; treat.smooth = !!opts.smooth; applyTreat();
    mode = m; applyMode(); setView(v); setFlash(flash); render(1.7);
  },
  // the clip: the burglars' clock forward by dt (poses at `fps` a second, 0 every frame), then one frame drawn
  advance(dt, fps) { menT += dt; men?.update(menT, dt, fps); render(menT); },
  restart(t = 2.0) { menT = t; men?.warm(menT); },
  ready: () => [...textures.values()].every(t => t.image && t.image.complete),
  modes: MODES, views: Object.keys(VIEWS), presets: Object.keys(PRESETS),
};
requestAnimationFrame(frame);
