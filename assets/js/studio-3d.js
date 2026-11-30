/* ============================================================
   PROMPT STUDIO: 3D camera and light rig (three.js), Blender-style navigation.
   The scene follows the earlier answers: the industry subject (a car, a product,
   a building, food, a device, a room, a truck or people), the chosen place as a
   backdrop, the number of people, and the light type and direction.
   Scene view: left drag orbit, right drag or Shift+drag pan, wheel zoom.
   Views: Front 1, Side 3, Top 7, Camera 0, Home 5 (numpad or number keys).
   Camera view: drag moves the real camera around the subject, wheel dollies.
   ============================================================ */
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const NAVY = 0x11253e, ORANGE = 0xf76302, SKIN = 0xc9a088, CLOTH = 0xf1ede4;
let renderer, scene, view, shot, controls, host, rig, frustum, partner, desk, hero, extras = [], subjects = {}, deskProps = {};
let sun, hemi, sunBall, backdrop, mode = 'scene';
const goal = { pos: new THREE.Vector3(), look: new THREE.Vector3(0, 1.45, 0), fov: 40, roll: 0, aspect: 4 / 5 };
const cur = { pos: new THREE.Vector3(2, 1.6, 3), look: new THREE.Vector3(0, 1.4, 0), fov: 40, roll: 0 };
let viewGoal = null, manual = null, last = null, frame = { k: 1, y: 1.3, key: '' };

const FOV = { '24mm wide': 74, '35mm documentary': 54, '50mm natural': 40, '85mm portrait': 24, '100mm macro': 20, 'anamorphic': 42 };
const SHOT = {
  'extreme close-up': [0.38, 1.62], 'close-up': [0.75, 1.6], 'medium close-up': [1.25, 1.45],
  'medium shot': [1.9, 1.3], 'full body': [3.6, 0.95], 'wide shot': [6, 0.95], 'aerial view': [7, 0.6]
};
/* how big each subject is next to a person (k) and where the eye rests (y) */
const SUBJ = {
  car: { k: 2.2, y: 0.8, q: true }, product: { k: 0.4, y: 1.0 }, building: { k: 7, y: 4.5, q: true },
  device: { k: 0.5, y: 0.86 }, room: { k: 1.6, y: 0.9 }, food: { k: 0.45, y: 0.82 }, vehicle: { k: 3, y: 1.6, q: true }
};
const ANGLES = ['eye level', 'low angle', 'high angle', 'top-down flat lay', 'over the shoulder', 'Dutch angle'];
const RATIO = { '4:5': 4 / 5, '9:16': 9 / 16, '1:1': 1, '16:9': 16 / 9, '4:3': 4 / 3 };
const VIEWS = {
  home: [new THREE.Vector3(4.6, 3.4, 5.4), new THREE.Vector3(0, 1, 0.3)],
  front: [new THREE.Vector3(0, 1.35, 6.5), new THREE.Vector3(0, 1.1, 0)],
  side: [new THREE.Vector3(6.5, 1.35, 0.3), new THREE.Vector3(0, 1.1, 0.3)],
  top: [new THREE.Vector3(0.001, 9, 0.35), new THREE.Vector3(0, 0, 0.3)]
};
const LDIR = {
  'side lit from left': [-4, 3, 0.6], 'side lit from right': [4, 3, 0.6], 'front soft light': [0.4, 2.6, 5],
  'backlit': [0.3, 3, -5], 'top light': [0.05, 6, 0.05], 'hard flash': [0.3, 1.6, 5], 'long soft shadow': [-6, 1.1, 1.5]
};
const LCOL = {
  'golden hour': [0xffb070, 1.7, 0.55], 'blue hour': [0x8fb0ff, 0.7, 0.6], 'low key': [0xffffff, 1.9, 0.22], 'high key': [0xffffff, 1.2, 1.6],
  'candlelit': [0xff9040, 1.3, 0.3], 'neon spill': [0xff4fb0, 1.5, 0.5], 'moonlight': [0xa8c0ff, 0.8, 0.35], 'hard noon sun': [0xfff6e8, 2.1, 0.85],
  'overcast soft light': [0xf2f5f8, 0.8, 1.35], 'practical lamps': [0xffc58a, 1.1, 0.5], 'rim light': [0xffffff, 1.9, 0.4], 'dappled shade': [0xf6f1dc, 1.2, 0.8]
};

const M = (color, rough = .8, metal = 0) => new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal });
function box(g, w, h, d, m, x, y, z) { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; g.add(o); return o; }
function cyl(g, r1, r2, h, m, x, y, z, seg = 24) { const o = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, seg), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; g.add(o); return o; }
function table(g, w = 1.2, d = 0.7) { box(g, w, 0.05, d, M(0x8a6a4a), 0, 0.74, 0); [-1, 1].forEach(sx => [-1, 1].forEach(sz => box(g, 0.04, 0.72, 0.04, M(0x6d523a), sx * (w / 2 - 0.05), 0.36, sz * (d / 2 - 0.05)))); }

function person(color, cloth) {
  const g = new THREE.Group();
  const mat = M(cloth, .85), skin = M(color, .7);
  const add = (geo, m, x, y, z, rx = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.rotation.x = rx; o.castShadow = true; g.add(o); return o; };
  add(new THREE.CapsuleGeometry(0.2, 0.75, 6, 16), mat, 0, 1.02, 0);
  add(new THREE.CylinderGeometry(0.17, 0.2, 0.7, 16), mat, 0, 0.36, 0);
  add(new THREE.SphereGeometry(0.12, 24, 16), skin, 0, 1.62, 0);
  add(new THREE.SphereGeometry(0.025, 8, 8), skin, 0, 1.62, 0.12);
  [-1, 1].forEach(s => add(new THREE.CapsuleGeometry(0.055, 0.5, 4, 8), mat, s * 0.27, 1.08, 0.06, -0.35));
  return g;
}
const SUBJ_BUILD = {
  car() {
    const g = new THREE.Group(), paint = M(0xd8dde4, .35, .6), glass = M(0x1d2733, .15, .4), tyre = M(0x15181d, .9);
    box(g, 1.85, 0.55, 4.3, paint, 0, 0.6, 0);
    box(g, 1.6, 0.48, 2.3, glass, 0, 1.1, -0.25);
    box(g, 1.62, 0.06, 2.1, paint, 0, 1.36, -0.25);
    [-1, 1].forEach(sx => [-1, 1].forEach(sz => { const w = cyl(g, 0.36, 0.36, 0.26, tyre, sx * 0.86, 0.36, sz * 1.38); w.rotation.z = Math.PI / 2; }));
    [-0.6, 0.6].forEach(x => box(g, 0.32, 0.1, 0.04, M(0xfff4d6, .3), x, 0.72, 2.16));
    return g;
  },
  product() {
    const g = new THREE.Group();
    cyl(g, 0.34, 0.36, 0.86, M(0xe8e2d8, .9), 0, 0.43, 0, 48);
    cyl(g, 0.075, 0.075, 0.24, M(0x2a3f5c, .25, .2), 0, 0.98, 0);
    cyl(g, 0.03, 0.03, 0.06, M(ORANGE, .4), 0, 1.13, 0);
    return g;
  },
  building() {
    const g = new THREE.Group(), wall = M(0xcfd6df, .7), glass = M(0x2a4766, .2, .5);
    box(g, 4, 9, 4, wall, 0, 4.5, 0);
    for (let y = 1; y < 9; y += 1.1) box(g, 4.04, 0.45, 4.04, glass, 0, y, 0);
    box(g, 7, 2.2, 5, wall, 0, 1.1, 1.2);
    return g;
  },
  device() {
    const g = new THREE.Group(); table(g);
    box(g, 0.36, 0.02, 0.25, M(0x9aa3ad, .3, .6), 0, 0.775, 0.02);
    const sc = box(g, 0.36, 0.24, 0.015, M(0x1b2633, .2, .4), 0, 0.89, -0.1); sc.rotation.x = -0.22;
    box(g, 0.07, 0.14, 0.008, M(0x1b2633, .2), 0.3, 0.78, 0.12).rotation.x = -Math.PI / 2;
    return g;
  },
  room() {
    const g = new THREE.Group();
    const rug = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 2.2), M(0xb9a68c, 1)); rug.rotation.x = -Math.PI / 2; rug.position.y = 0.005; rug.receiveShadow = true; g.add(rug);
    box(g, 2.1, 0.42, 0.9, M(0xd9cfc0, .95), 0, 0.21, -0.6); box(g, 2.1, 0.55, 0.2, M(0xd9cfc0, .95), 0, 0.6, -1.0);
    box(g, 0.8, 0.38, 0.5, M(0x8a6a4a), 0, 0.19, 0.5);
    cyl(g, 0.02, 0.02, 1.5, M(0x333333), 1.4, 0.75, -0.9); cyl(g, 0.18, 0.12, 0.25, M(0xf3e7d2, .9), 1.4, 1.55, -0.9);
    return g;
  },
  food() {
    const g = new THREE.Group(); table(g);
    cyl(g, 0.15, 0.13, 0.025, M(0xf4f1ea, .5), 0, 0.78, 0, 40);
    const f = new THREE.Mesh(new THREE.SphereGeometry(0.085, 24, 12), M(0xb5652d, .8)); f.scale.y = 0.6; f.position.set(0, 0.82, 0); f.castShadow = true; g.add(f);
    cyl(g, 0.035, 0.03, 0.12, M(0xdfe9f2, .1, .1), 0.22, 0.83, -0.1);
    return g;
  },
  vehicle() {
    const g = new THREE.Group(), tyre = M(0x15181d, .9);
    box(g, 2.3, 2.4, 1.9, M(0xeef1f4, .5, .2), 0, 1.6, 2.7); box(g, 2.1, 0.8, 0.05, M(0x1d2733, .15), 0, 2.2, 3.66);
    box(g, 2.5, 2.9, 6, M(0xd6dbe0, .7), 0, 1.95, -1.3); box(g, 2.52, 0.3, 6.02, M(ORANGE, .6), 0, 1.0, -1.3);
    [[2.7], [-0.5], [-3.2]].forEach(([z]) => [-1, 1].forEach(sx => { const w = cyl(g, 0.5, 0.5, 0.4, tyre, sx * 1.05, 0.5, z); w.rotation.z = Math.PI / 2; }));
    return g;
  }
};
function cameraModel() {
  const g = new THREE.Group(), m = M(0x1b1f26, .4, .3);
  g.add(new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.15, 0.12), m));
  const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.055, 0.14, 20), m); lens.rotation.x = Math.PI / 2; lens.position.z = -0.12; g.add(lens);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.052, 0.008, 8, 24), M(ORANGE)); ring.position.z = -0.19; g.add(ring);
  const dot = new THREE.Mesh(new THREE.SphereGeometry(0.015, 8, 8), new THREE.MeshBasicMaterial({ color: 0xff3b30 })); dot.position.set(0.08, 0.09, 0); g.add(dot);
  return g;
}

function build(el) {
  host = el;
  renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio));
  renderer.setClearColor(NAVY); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  scene = new THREE.Scene(); scene.fog = new THREE.Fog(NAVY, 30, 90);
  hemi = new THREE.HemisphereLight(0xdfe8f2, 0x0d1d33, 1.1); scene.add(hemi);
  sun = new THREE.DirectionalLight(0xffffff, 1.4); sun.position.set(-3, 5, 3); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0005;
  scene.add(sun); scene.add(sun.target);
  sunBall = new THREE.Mesh(new THREE.SphereGeometry(0.16, 20, 14), new THREE.MeshBasicMaterial({ color: ORANGE })); scene.add(sunBall);
  const floor = new THREE.Mesh(new THREE.CircleGeometry(40, 64), M(0x18304f, 1));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  const grid = new THREE.GridHelper(40, 80, 0x35567f, 0x22395a); grid.position.y = 0.002; scene.add(grid);
  backdrop = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: 0xbfbfbf, fog: false })); backdrop.visible = false; scene.add(backdrop);

  hero = person(SKIN, CLOTH); scene.add(hero);
  partner = person(0xb98d76, 0x8a99ab); partner.position.set(0.32, 0, 1.25); partner.rotation.y = Math.PI; partner.visible = false; scene.add(partner);
  [[0.85, 0.15, -0.5, 0x8a99ab], [-0.85, 0.25, 0.5, 0x5f6f84]].forEach(([x, z, r, c]) => { const p = person(0xb08a72, c); p.position.set(x, 0, z); p.rotation.y = r; p.visible = false; scene.add(p); extras.push(p); });
  desk = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.05, 0.6), M(0x8a6a4a));
  desk.position.set(0, 0.74, 0.55); desk.castShadow = desk.receiveShadow = true; scene.add(desk);
  const leg = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.72, 0.04), M(0x6d523a)); leg.position.set(0, 0.36, 0.8); desk.userData.leg = leg; scene.add(leg);
  // small things on the desk when people hold the scene
  const dp = (k, make) => { const g = new THREE.Group(); make(g); g.position.set(0, 0, 0.55); g.visible = false; scene.add(g); deskProps[k] = g; };
  dp('product', g => cyl(g, 0.04, 0.04, 0.14, M(0x2a3f5c, .25), 0.25, 0.84, 0));
  dp('device', g => { box(g, 0.34, 0.02, 0.24, M(0x9aa3ad, .3, .6), 0.05, 0.775, 0.05); const s = box(g, 0.34, 0.22, 0.015, M(0x1b2633, .2), 0.05, 0.88, -0.07); s.rotation.x = 0.3; });
  dp('food', g => { cyl(g, 0.13, 0.11, 0.02, M(0xf4f1ea, .5), 0.1, 0.775, 0.05, 32); const f = new THREE.Mesh(new THREE.SphereGeometry(0.07, 16, 10), M(0xb5652d)); f.scale.y = .6; f.position.set(0.1, 0.81, 0.05); g.add(f); });
  Object.entries(SUBJ_BUILD).forEach(([k, f]) => { const g = f(); g.visible = false; scene.add(g); subjects[k] = g; });
  rig = cameraModel(); scene.add(rig);
  frustum = new THREE.LineSegments(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: ORANGE })); scene.add(frustum);

  view = new THREE.PerspectiveCamera(42, 1, 0.05, 200); view.position.copy(VIEWS.home[0]);
  shot = new THREE.PerspectiveCamera(40, 0.8, 0.05, 200);
  controls = new OrbitControls(view, renderer.domElement);
  controls.target.copy(VIEWS.home[1]);
  controls.enableDamping = true; controls.dampingFactor = 0.12;
  controls.minDistance = 0.3; controls.maxDistance = 90; controls.screenSpacePanning = true;
  controls.mouseButtons = { LEFT: THREE.MOUSE.ROTATE, MIDDLE: THREE.MOUSE.ROTATE, RIGHT: THREE.MOUSE.PAN };
  controls.zoomToCursor = true;
  renderer.domElement.addEventListener('contextmenu', e => e.preventDefault());
  controls.addEventListener('start', () => { viewGoal = null; });

  let drag = null;
  renderer.domElement.addEventListener('pointerdown', e => {
    if (mode !== 'camera') return;
    drag = { x: e.clientX, y: e.clientY }; renderer.domElement.setPointerCapture(e.pointerId);
    if (!manual) manual = sph(cur.pos.clone().sub(cur.look));
  });
  renderer.domElement.addEventListener('pointermove', e => {
    if (mode !== 'camera' || !drag) return;
    manual.theta -= (e.clientX - drag.x) * 0.008; manual.phi = Math.min(Math.PI - 0.05, Math.max(0.05, manual.phi - (e.clientY - drag.y) * 0.008));
    drag = { x: e.clientX, y: e.clientY }; placeManual();
  });
  renderer.domElement.addEventListener('pointerup', () => { if (mode === 'camera' && drag) { drag = null; report(); } });
  renderer.domElement.addEventListener('wheel', e => {
    if (mode !== 'camera') return;
    e.preventDefault(); if (!manual) manual = sph(cur.pos.clone().sub(cur.look));
    manual.r = Math.min(40 * frame.k, Math.max(0.15 * frame.k, manual.r * (e.deltaY > 0 ? 1.08 : 0.93))); placeManual(); clearTimeout(manual.t); manual.t = setTimeout(report, 250);
  }, { passive: false });

  host.appendChild(renderer.domElement);
  window.addEventListener('resize', size);
  size(); loop();
}
const sph = v => { const s = new THREE.Spherical().setFromVector3(v); return { r: s.radius, phi: s.phi, theta: s.theta }; };
function placeManual() {
  const v = new THREE.Vector3().setFromSpherical(new THREE.Spherical(manual.r, manual.phi, manual.theta));
  goal.pos.copy(goal.look).add(v); goal.roll = 0;
}
function report() {
  const rel = cur.pos.clone().sub(cur.look), dist = rel.length();
  const elev = THREE.MathUtils.radToDeg(Math.asin(rel.y / dist));
  const az = THREE.MathUtils.radToDeg(Math.atan2(rel.x, rel.z));
  const name = elev > 60 ? 'top-down' : elev > 18 ? 'high angle' : elev < -12 ? 'low angle' : 'eye level';
  const side = Math.abs(az) < 15 ? 'from the front' : Math.abs(az) < 60 ? `three-quarter from the ${az > 0 ? 'right' : 'left'}` : Math.abs(az) < 120 ? `profile from the ${az > 0 ? 'right' : 'left'}` : 'from behind';
  const angle = `${name}, ${side}, camera about ${Math.abs(Math.round(elev))}° ${elev >= 0 ? 'above' : 'below'} ${frame.key === 'person' ? 'eye line' : 'the subject'}`;
  const fovK = Math.tan(THREE.MathUtils.degToRad(20)) / Math.tan(THREE.MathUtils.degToRad(cur.fov / 2));
  let best = 'medium close-up', bd = 1e9;
  Object.entries(SHOT).forEach(([k, [d]]) => { const dd = Math.abs(Math.log(dist / (d * frame.k * fovK))); if (dd < bd && k !== 'aerial view') { bd = dd; best = k; } });
  last = { angle, shot: best };
  document.dispatchEvent(new CustomEvent('st3d-camera', { detail: last }));
}
function size() {
  if (!host || !renderer) return;
  const w = host.clientWidth || 600, h = host.clientHeight || 360;
  renderer.setSize(w, h, false); renderer.domElement.style.width = '100%'; renderer.domElement.style.height = '100%';
  view.aspect = w / h; view.updateProjectionMatrix();
}
function frustumLines() {
  const near = 0.2 * frame.k ** 0.5, far = 1.2 * frame.k ** 0.5, pts = [];
  const h = Math.tan(THREE.MathUtils.degToRad(cur.fov / 2)), w = h * goal.aspect;
  const c = [[-w, -h], [w, -h], [w, h], [-w, h]], P = (x, y, d) => new THREE.Vector3(x * d, y * d, -d);
  c.forEach(([x, y], i) => { const [x2, y2] = c[(i + 1) % 4]; pts.push(new THREE.Vector3(), P(x, y, far), P(x, y, far), P(x2, y2, far), P(x, y, near), P(x2, y2, near)); });
  frustum.geometry.setFromPoints(pts); frustum.position.copy(rig.position); frustum.quaternion.copy(rig.quaternion);
}
function loop() {
  requestAnimationFrame(loop);
  const k = 0.14;
  cur.pos.lerp(goal.pos, k); cur.look.lerp(goal.look, k);
  cur.fov += (goal.fov - cur.fov) * k; cur.roll += (goal.roll - cur.roll) * k;
  shot.position.copy(cur.pos); shot.up.set(0, 1, 0);
  if (Math.hypot(cur.pos.x - cur.look.x, cur.pos.z - cur.look.z) < 0.02) shot.up.set(0, 0, -1);
  shot.lookAt(cur.look); shot.rotateZ(cur.roll);
  shot.fov = cur.fov; shot.aspect = goal.aspect; shot.updateProjectionMatrix();
  rig.position.copy(cur.pos); rig.quaternion.copy(shot.quaternion); rig.scale.setScalar(Math.max(1, frame.k ** 0.5)); frustumLines();
  if (viewGoal) {
    view.position.lerp(viewGoal[0], 0.16); controls.target.lerp(viewGoal[1], 0.16);
    if (view.position.distanceTo(viewGoal[0]) < 0.01 * frame.k) viewGoal = null;
  }
  controls.enabled = mode === 'scene'; controls.update();

  const w = renderer.domElement.width / renderer.getPixelRatio(), h = renderer.domElement.height / renderer.getPixelRatio();
  const vf = host.parentElement && host.parentElement.querySelector('.st3d-vf');
  const ball = sunBall.userData.on;
  renderer.setScissorTest(false); renderer.setViewport(0, 0, w, h);
  if (mode === 'camera') {
    renderer.clear();
    let fw = w, fh = w / goal.aspect; if (fh > h) { fh = h; fw = h * goal.aspect; }
    const x = (w - fw) / 2, y = (h - fh) / 2;
    renderer.setScissorTest(true); renderer.setViewport(x, y, fw, fh); renderer.setScissor(x, y, fw, fh);
    rig.visible = frustum.visible = sunBall.visible = false; renderer.setClearColor(0x2a3f5c); renderer.clear();
    renderer.render(scene, shot); renderer.setClearColor(NAVY); renderer.setScissorTest(false);
    if (vf) { vf.style.width = fw + 'px'; vf.style.height = fh + 'px'; vf.style.right = x + 'px'; vf.style.top = y + 'px'; }
    return;
  }
  rig.visible = frustum.visible = true; sunBall.visible = ball; renderer.render(scene, view);
  const vwC = Math.min(Math.round(h * 0.6 * goal.aspect), Math.round(w * 0.4)), vhC = Math.round(vwC / goal.aspect), pad = 14;
  renderer.setScissorTest(true);
  renderer.setViewport(w - vwC - pad, h - vhC - pad, vwC, vhC); renderer.setScissor(w - vwC - pad, h - vhC - pad, vwC, vhC);
  rig.visible = frustum.visible = sunBall.visible = false; renderer.setClearColor(0x2a3f5c); renderer.clear();
  renderer.render(scene, shot); renderer.setClearColor(NAVY); renderer.setScissorTest(false);
  if (vf) { vf.style.width = vwC + 'px'; vf.style.height = vhC + 'px'; vf.style.right = pad + 'px'; vf.style.top = pad + 'px'; }
}

const texCache = {};
function setBackdrop(src, k, people) {
  if (!src) { backdrop.visible = false; return; }
  backdrop.userData.src = src;
  const apply = t => {
    const ar = t.image ? t.image.width / t.image.height : 1.25;
    const H = (people ? 5.2 : 5.2 * k), W = H * ar;
    backdrop.scale.set(W, H, 1); backdrop.position.set(0, H / 2, -(people ? 3.2 : 3 * k));
    backdrop.material.map = t; backdrop.material.needsUpdate = true; backdrop.visible = true;
  };
  if (texCache[src]) { if (texCache[src].image) apply(texCache[src]); return; }
  texCache[src] = new THREE.TextureLoader().load(src, t => { t.colorSpace = THREE.SRGBColorSpace; if (backdrop.userData.src === src) apply(t); });
}
function setLight(s, c, ks) {
  const [col, inten, hem] = LCOL[s.light] || [0xffffff, 1.4, 1.1];
  sun.color.setHex(col); sun.intensity = inten; hemi.intensity = hem;
  const v = new THREE.Vector3(...(LDIR[s.ldir] || [-3, 5, 3]));
  sun.position.copy(c).addScaledVector(v, ks); sun.target.position.copy(c);
  const sc = sun.shadow.camera, r = 5 * ks; sc.left = sc.bottom = -r; sc.right = sc.top = r; sc.near = 0.1; sc.far = 30 * ks; sc.updateProjectionMatrix();
  sunBall.position.copy(c).addScaledVector(v.clone().normalize(), 2.6 * ks); sunBall.scale.setScalar(ks); sunBall.material.color.setHex(col === 0xffffff ? ORANGE : col);
  sunBall.userData.on = !!s.lightMode;
}

function apply(s) {
  const people = s.people !== 'none';
  const key = people ? 'person' : (SUBJ[s.subj] ? s.subj : 'person');
  const sj = key === 'person' ? { k: 1, y: null } : SUBJ[key];
  const changed = frame.key !== key; frame.k = sj.k; frame.key = key;
  // what stands in the scene
  hero.visible = people || key === 'person';
  Object.entries(subjects).forEach(([k, g]) => { g.visible = false; g.position.set(0, 0, 0); g.rotation.set(0, 0, 0); });
  Object.values(deskProps).forEach(g => { g.visible = false; });
  if (!people && subjects[key]) subjects[key].visible = true;
  if (people && s.subj) {
    if (deskProps[s.subj]) deskProps[s.subj].visible = true;
    else if (s.subj === 'car') { subjects.car.visible = true; subjects.car.position.set(-2.3, 0, -0.6); subjects.car.rotation.y = 0.5; }
    else if (s.subj === 'vehicle') { subjects.vehicle.visible = true; subjects.vehicle.position.set(-3.4, 0, -1.5); subjects.vehicle.rotation.y = 0.4; }
    else if (s.subj === 'building') { subjects.building.visible = true; subjects.building.position.set(1.5, 0, -16); }
    else if (s.subj === 'room') { subjects.room.visible = true; subjects.room.position.set(0, 0, -0.4); }
  }
  extras[0].visible = people && (s.people === 'two' || s.people === 'group');
  extras[1].visible = people && s.people === 'group';

  const fov = FOV[s.lens] || 40;
  const [d0, ty0] = SHOT[s.shot] || SHOT['medium close-up'];
  const fk = Math.tan(THREE.MathUtils.degToRad(20)) / Math.tan(THREE.MathUtils.degToRad(fov / 2));
  const d = d0 * sj.k * fk, ty = sj.y == null ? ty0 : sj.y;
  goal.fov = fov; goal.roll = 0; goal.aspect = s.lens === 'anamorphic' ? 2.39 : (RATIO[s.ratio] || 0.8);
  const look = new THREE.Vector3(0, ty, 0);
  let pos = new THREE.Vector3(0, ty, d);
  partner.visible = false;
  if (!ANGLES.includes(s.angle) && manual && !changed) {
    goal.look.copy(look); manual.r = d; placeManual();
  } else {
    manual = null;
    if (sj.q) pos.set(d * 0.5, ty, d * 0.87);
    const low = Math.max(0.12, ty - Math.max(0.6 * sj.k, d * 0.35));
    switch (s.angle) {
      case 'low angle': pos.set(d * 0.25, key === 'person' ? 0.35 : low, d * 0.95); look.y = ty + 0.1 * sj.k; break;
      case 'high angle': pos.set(d * 0.2, ty + d * 0.75, d * 0.75); break;
      case 'top-down flat lay':
        if (key === 'person') { pos.set(0, ty + Math.max(1.6, d), 0.55); look.set(0, 0.76, 0.55); }
        else { pos.set(0, ty + Math.max(1.2 * sj.k, d), 0.001); look.set(0, ty * 0.9, 0); }
        break;
      case 'over the shoulder':
        if (key === 'person' && people) { partner.visible = true; pos.set(0.55, 1.62, 1.25 + Math.max(0.6, d * 0.45)); look.set(0, ty, 0); }
        else pos.set(d * 0.4, ty + 0.1 * sj.k, d * 0.9);
        break;
      case 'Dutch angle': goal.roll = THREE.MathUtils.degToRad(14); break;
    }
    if (s.shot === 'aerial view' && s.angle !== 'top-down flat lay') { pos.set(d * 0.6, ty + d * 0.9, d * 0.6); look.set(0, ty * 0.5, 0); }
    goal.pos.copy(pos); goal.look.copy(look);
  }
  const showDesk = key === 'person' && (/desk|office|meeting|write|sign|laptop|table/i.test(`${s.action} ${s.subject} ${s.place}`) || s.angle === 'top-down flat lay' || (people && deskProps[s.subj]));
  desk.visible = desk.userData.leg.visible = !!showDesk;
  const c = new THREE.Vector3(0, ty, 0), ks = Math.max(1, sj.k * 0.8);
  setBackdrop(s.placeImg, sj.k, key === 'person');
  setLight(s, c, ks);
  if (changed) goView('home');
}
function setMode(m) {
  mode = m;
  const wrap = host && host.parentElement; if (!wrap) return;
  wrap.classList.toggle('is-cam', m === 'camera');
  wrap.querySelectorAll('[data-v3="camera"]').forEach(b => b.classList.toggle('is-on', m === 'camera'));
}
function goView(name) {
  if (name === 'camera') { setMode(mode === 'camera' ? 'scene' : 'camera'); return; }
  setMode('scene');
  const k = frame.k, y = frame.key === 'person' ? null : SUBJ[frame.key].y;
  const [p, t] = VIEWS[name];
  const tp = t.clone().multiplyScalar(k); if (y != null) tp.y = name === 'top' ? 0 : y;
  viewGoal = [p.clone().multiplyScalar(k).add(new THREE.Vector3(0, y != null ? y * 0.3 : 0, 0)), tp];
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-v3]'); if (!b || !host || !host.parentElement.contains(b)) return;
  goView(b.dataset.v3);
});
document.addEventListener('keydown', e => {
  if (!host || !document.body.contains(host) || /input|select|textarea/i.test(document.activeElement.tagName)) return;
  const map = { 'Numpad1': 'front', 'Digit1': 'front', 'Numpad3': 'side', 'Digit3': 'side', 'Numpad7': 'top', 'Digit7': 'top', 'Numpad0': 'camera', 'Digit0': 'camera', 'Numpad5': 'home', 'Digit5': 'home', 'Home': 'home' };
  if (map[e.code]) { e.preventDefault(); goView(map[e.code]); }
});

window.ST3D = {
  mount(el, s) {
    if (!el) return;
    if (!renderer) build(el);
    else if (renderer.domElement.parentElement !== el) { host = el; el.appendChild(renderer.domElement); size(); }
    setMode(s && s.lightMode ? 'scene' : mode);
    if (s) apply(s);
  },
  update(s) { if (renderer) apply(s); }
};
document.dispatchEvent(new Event('st3d-ready'));
