/* ============================================================
   PROMPT STUDIO: 3D camera rig (three.js), Blender-style navigation.
   Scene view: left drag orbit, right drag or Shift+drag pan, wheel zoom.
   Views: Front 1, Side 3, Top 7, Camera 0, Home 5 (numpad or number keys).
   Camera view: drag moves the real camera around the subject, wheel dollies.
   ============================================================ */
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const NAVY = 0x11253e, ORANGE = 0xf76302, SKIN = 0xc9a088, CLOTH = 0xf1ede4;
let renderer, scene, view, shot, controls, host, rig, frustum, partner, desk, mode = 'scene';
const goal = { pos: new THREE.Vector3(), look: new THREE.Vector3(0, 1.45, 0), fov: 40, roll: 0, aspect: 4 / 5 };
const cur = { pos: new THREE.Vector3(2, 1.6, 3), look: new THREE.Vector3(0, 1.4, 0), fov: 40, roll: 0 };
let viewGoal = null, manual = null, last = null;

const FOV = { '24mm wide': 74, '35mm documentary': 54, '50mm natural': 40, '85mm portrait': 24, '100mm macro': 20, 'anamorphic': 42 };
const SHOT = {
  'extreme close-up': [0.38, 1.62], 'close-up': [0.75, 1.6], 'medium close-up': [1.25, 1.45],
  'medium shot': [1.9, 1.3], 'full body': [3.6, 0.95], 'wide shot': [6, 0.95], 'aerial view': [7, 0.6]
};
const ANGLES = ['eye level', 'low angle', 'high angle', 'top-down flat lay', 'over the shoulder', 'Dutch angle'];
const RATIO = { '4:5': 4 / 5, '9:16': 9 / 16, '1:1': 1, '16:9': 16 / 9, '4:3': 4 / 3 };
const VIEWS = {
  home: [new THREE.Vector3(4.6, 3.4, 5.4), new THREE.Vector3(0, 1, 0.3)],
  front: [new THREE.Vector3(0, 1.35, 6.5), new THREE.Vector3(0, 1.1, 0)],
  side: [new THREE.Vector3(6.5, 1.35, 0.3), new THREE.Vector3(0, 1.1, 0.3)],
  top: [new THREE.Vector3(0.001, 9, 0.35), new THREE.Vector3(0, 0, 0.3)]
};

function person(color, cloth) {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color: cloth, roughness: .85 });
  const skin = new THREE.MeshStandardMaterial({ color, roughness: .7 });
  const add = (geo, m, x, y, z, rx = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.rotation.x = rx; o.castShadow = true; g.add(o); return o; };
  add(new THREE.CapsuleGeometry(0.2, 0.75, 6, 16), mat, 0, 1.02, 0);
  add(new THREE.CylinderGeometry(0.17, 0.2, 0.7, 16), mat, 0, 0.36, 0);
  add(new THREE.SphereGeometry(0.12, 24, 16), skin, 0, 1.62, 0);
  add(new THREE.SphereGeometry(0.025, 8, 8), skin, 0, 1.62, 0.12);
  [-1, 1].forEach(s => add(new THREE.CapsuleGeometry(0.055, 0.5, 4, 8), mat, s * 0.27, 1.08, 0.06, -0.35));
  return g;
}
function cameraModel() {
  const g = new THREE.Group();
  const m = new THREE.MeshStandardMaterial({ color: 0x1b1f26, roughness: .4, metalness: .3 });
  g.add(new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.15, 0.12), m));
  const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.055, 0.14, 20), m); lens.rotation.x = Math.PI / 2; lens.position.z = -0.12; g.add(lens);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.052, 0.008, 8, 24), new THREE.MeshStandardMaterial({ color: ORANGE })); ring.position.z = -0.19; g.add(ring);
  const dot = new THREE.Mesh(new THREE.SphereGeometry(0.015, 8, 8), new THREE.MeshBasicMaterial({ color: 0xff3b30 })); dot.position.set(0.08, 0.09, 0); g.add(dot);
  return g;
}

function build(el) {
  host = el;
  renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio));
  renderer.setClearColor(NAVY); renderer.shadowMap.enabled = true;
  scene = new THREE.Scene(); scene.fog = new THREE.Fog(NAVY, 14, 30);
  scene.add(new THREE.HemisphereLight(0xdfe8f2, 0x0d1d33, 1.1));
  const sun = new THREE.DirectionalLight(0xffffff, 1.4); sun.position.set(-3, 5, 3); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); scene.add(sun);
  const floor = new THREE.Mesh(new THREE.CircleGeometry(10, 64), new THREE.MeshStandardMaterial({ color: 0x18304f, roughness: 1 }));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  const grid = new THREE.GridHelper(20, 40, 0x35567f, 0x22395a); grid.position.y = 0.002; scene.add(grid);
  const axX = new THREE.Mesh(new THREE.BoxGeometry(20, 0.004, 0.012), new THREE.MeshBasicMaterial({ color: 0xc0392b })); axX.position.y = 0.004; scene.add(axX);
  const axZ = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.004, 20), new THREE.MeshBasicMaterial({ color: 0x5f9e3a })); axZ.position.y = 0.004; scene.add(axZ);
  scene.add(person(SKIN, CLOTH));
  partner = person(0xb98d76, 0x8a99ab); partner.position.set(0.32, 0, 1.25); partner.rotation.y = Math.PI; partner.visible = false; scene.add(partner);
  desk = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.05, 0.6), new THREE.MeshStandardMaterial({ color: 0x8a6a4a, roughness: .8 }));
  desk.position.set(0, 0.74, 0.55); desk.castShadow = desk.receiveShadow = true; scene.add(desk);
  const leg = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.72, 0.04), new THREE.MeshStandardMaterial({ color: 0x6d523a })); leg.position.set(0, 0.36, 0.8); desk.userData.leg = leg; scene.add(leg);
  rig = cameraModel(); scene.add(rig);
  frustum = new THREE.LineSegments(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: ORANGE })); scene.add(frustum);

  view = new THREE.PerspectiveCamera(42, 1, 0.05, 80); view.position.copy(VIEWS.home[0]);
  shot = new THREE.PerspectiveCamera(40, 0.8, 0.05, 80);
  controls = new OrbitControls(view, renderer.domElement);
  controls.target.copy(VIEWS.home[1]);
  controls.enableDamping = true; controls.dampingFactor = 0.12;
  controls.minDistance = 1; controls.maxDistance = 22; controls.screenSpacePanning = true;
  controls.mouseButtons = { LEFT: THREE.MOUSE.ROTATE, MIDDLE: THREE.MOUSE.ROTATE, RIGHT: THREE.MOUSE.PAN };
  controls.zoomToCursor = true;
  renderer.domElement.addEventListener('contextmenu', e => e.preventDefault());
  controls.addEventListener('start', () => { viewGoal = null; });

  // camera view: drag moves the shot camera around the subject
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
    manual.r = Math.min(12, Math.max(0.3, manual.r * (e.deltaY > 0 ? 1.08 : 0.93))); placeManual(); clearTimeout(manual.t); manual.t = setTimeout(report, 250);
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
  let name = elev > 60 ? 'top-down' : elev > 18 ? 'high angle' : elev < -12 ? 'low angle' : 'eye level';
  const side = Math.abs(az) < 15 ? 'from the front' : Math.abs(az) < 60 ? `three-quarter from the ${az > 0 ? 'right' : 'left'}` : Math.abs(az) < 120 ? `profile from the ${az > 0 ? 'right' : 'left'}` : 'from behind';
  const angle = `${name}, ${side}, camera about ${Math.abs(Math.round(elev))}° ${elev >= 0 ? 'above' : 'below'} eye line`;
  const fovK = Math.tan(THREE.MathUtils.degToRad(20)) / Math.tan(THREE.MathUtils.degToRad(cur.fov / 2));
  let best = 'medium close-up', bd = 1e9;
  Object.entries(SHOT).forEach(([k, [d]]) => { const dd = Math.abs(Math.log(dist / (d * fovK))); if (dd < bd && k !== 'aerial view') { bd = dd; best = k; } });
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
  const near = 0.2, far = 1.2, pts = [];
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
  rig.position.copy(cur.pos); rig.quaternion.copy(shot.quaternion); frustumLines();
  if (viewGoal) {
    view.position.lerp(viewGoal[0], 0.16); controls.target.lerp(viewGoal[1], 0.16);
    if (view.position.distanceTo(viewGoal[0]) < 0.01) viewGoal = null;
  }
  controls.enabled = mode === 'scene'; controls.update();

  const w = renderer.domElement.width / renderer.getPixelRatio(), h = renderer.domElement.height / renderer.getPixelRatio();
  const vf = host.parentElement && host.parentElement.querySelector('.st3d-vf');
  renderer.setScissorTest(false); renderer.setViewport(0, 0, w, h);
  if (mode === 'camera') {
    renderer.clear();
    let fw = w, fh = w / goal.aspect; if (fh > h) { fh = h; fw = h * goal.aspect; }
    const x = (w - fw) / 2, y = (h - fh) / 2;
    renderer.setScissorTest(true); renderer.setViewport(x, y, fw, fh); renderer.setScissor(x, y, fw, fh);
    rig.visible = frustum.visible = false; renderer.setClearColor(0x2a3f5c); renderer.clear();
    renderer.render(scene, shot); renderer.setClearColor(NAVY); renderer.setScissorTest(false);
    if (vf) { vf.style.width = fw + 'px'; vf.style.height = fh + 'px'; vf.style.right = x + 'px'; vf.style.top = y + 'px'; }
    return;
  }
  rig.visible = frustum.visible = true; renderer.render(scene, view);
  const vwC = Math.min(Math.round(h * 0.6 * goal.aspect), Math.round(w * 0.4)), vhC = Math.round(vwC / goal.aspect), pad = 14;
  renderer.setScissorTest(true);
  renderer.setViewport(w - vwC - pad, h - vhC - pad, vwC, vhC); renderer.setScissor(w - vwC - pad, h - vhC - pad, vwC, vhC);
  rig.visible = frustum.visible = false; renderer.setClearColor(0x2a3f5c); renderer.clear();
  renderer.render(scene, shot); renderer.setClearColor(NAVY); renderer.setScissorTest(false);
  if (vf) { vf.style.width = vwC + 'px'; vf.style.height = vhC + 'px'; vf.style.right = pad + 'px'; vf.style.top = pad + 'px'; }
}

function apply(s) {
  const fov = FOV[s.lens] || 40;
  const [d0, ty] = SHOT[s.shot] || SHOT['medium close-up'];
  const d = d0 * Math.tan(THREE.MathUtils.degToRad(20)) / Math.tan(THREE.MathUtils.degToRad(fov / 2));
  goal.fov = fov; goal.roll = 0; goal.aspect = s.lens === 'anamorphic' ? 2.39 : (RATIO[s.ratio] || 0.8);
  const look = new THREE.Vector3(0, ty, 0);
  let pos = new THREE.Vector3(0, ty, d);
  partner.visible = false;
  if (!ANGLES.includes(s.angle) && manual) {          // a camera the user placed by hand
    goal.look.copy(look); manual.r = d; placeManual();
  } else {
    manual = null;
    switch (s.angle) {
      case 'low angle': pos.set(d * 0.25, 0.35, d * 0.95); look.y = ty + 0.1; break;
      case 'high angle': pos.set(d * 0.2, ty + d * 0.75, d * 0.75); break;
      case 'top-down flat lay': pos.set(0, ty + Math.max(1.6, d), 0.55); look.set(0, 0.76, 0.55); break;
      case 'over the shoulder': partner.visible = true; pos.set(0.55, 1.62, 1.25 + Math.max(0.6, d * 0.45)); look.set(0, ty, 0); break;
      case 'Dutch angle': goal.roll = THREE.MathUtils.degToRad(14); break;
    }
    if (s.shot === 'aerial view' && s.angle !== 'top-down flat lay') { pos.set(d * 0.6, d * 0.9, d * 0.6); look.set(0, 0.6, 0.2); }
    goal.pos.copy(pos); goal.look.copy(look);
  }
  const showDesk = /desk|office|meeting|write|sign|laptop|table/i.test(`${s.action} ${s.subject} ${s.place}`) || s.angle === 'top-down flat lay';
  desk.visible = desk.userData.leg.visible = showDesk;
}
function setMode(m) {
  mode = m;
  const wrap = host && host.parentElement; if (!wrap) return;
  wrap.classList.toggle('is-cam', m === 'camera');
  wrap.querySelectorAll('[data-v3="camera"]').forEach(b => b.classList.toggle('is-on', m === 'camera'));
}
function goView(name) {
  if (name === 'camera') { setMode(mode === 'camera' ? 'scene' : 'camera'); return; }
  setMode('scene'); viewGoal = [VIEWS[name][0].clone(), VIEWS[name][1].clone()];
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
    setMode(mode);
    if (s) apply(s);
  },
  update(s) { if (renderer) apply(s); }
};
document.dispatchEvent(new Event('st3d-ready'));
