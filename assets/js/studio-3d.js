/* ============================================================
   PROMPT STUDIO: 3D camera rig (three.js)
   Shows the subject, where the camera stands, and what it sees.
   ============================================================ */
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const NAVY = 0x11253e, ORANGE = 0xf76302, TEAL = 0x93cec7, SKIN = 0xc9a088, CLOTH = 0xf1ede4;
let renderer, scene, view, shot, controls, host, rig, frustum, partner, desk, raf;
const goal = { pos: new THREE.Vector3(), look: new THREE.Vector3(), fov: 40, roll: 0, aspect: 4 / 5 };
const cur = { pos: new THREE.Vector3(2, 1.6, 3), look: new THREE.Vector3(0, 1.4, 0), fov: 40, roll: 0 };

const FOV = { '24mm wide': 74, '35mm documentary': 54, '50mm natural': 40, '85mm portrait': 24, '100mm macro': 20, 'anamorphic': 42 };
const SHOT = {
  'extreme close-up': [0.38, 1.62], 'close-up': [0.75, 1.6], 'medium close-up': [1.25, 1.45],
  'medium shot': [1.9, 1.3], 'full body': [3.6, 0.95], 'wide shot': [6, 0.95], 'aerial view': [7, 0.6]
};
const RATIO = { '4:5': 4 / 5, '9:16': 9 / 16, '1:1': 1, '16:9': 16 / 9, '4:3': 4 / 3 };

function person(color, cloth) {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color: cloth, roughness: .85 });
  const skin = new THREE.MeshStandardMaterial({ color, roughness: .7 });
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.2, 0.75, 6, 16), mat); body.position.y = 1.02; g.add(body);
  const legs = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.2, 0.7, 16), mat); legs.position.y = 0.36; g.add(legs);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.12, 24, 16), skin); head.position.y = 1.62; g.add(head);
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 8), skin); nose.position.set(0, 1.62, 0.12); g.add(nose);
  [-1, 1].forEach(s => {
    const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.5, 4, 8), mat);
    arm.position.set(s * 0.27, 1.08, 0.06); arm.rotation.x = -0.35; g.add(arm);
  });
  return g;
}
function cameraModel() {
  const g = new THREE.Group();
  const m = new THREE.MeshStandardMaterial({ color: 0x1b1f26, roughness: .4, metalness: .3 });
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.15, 0.12), m); g.add(body);
  const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.055, 0.14, 20), m);
  lens.rotation.x = Math.PI / 2; lens.position.z = -0.12; g.add(lens);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.052, 0.008, 8, 24), new THREE.MeshStandardMaterial({ color: ORANGE }));
  ring.position.z = -0.19; g.add(ring);
  const dot = new THREE.Mesh(new THREE.SphereGeometry(0.015, 8, 8), new THREE.MeshBasicMaterial({ color: 0xff3b30 }));
  dot.position.set(0.08, 0.09, 0); g.add(dot);
  return g;
}

function build(el) {
  host = el;
  renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio));
  renderer.setClearColor(NAVY);
  renderer.shadowMap.enabled = true;
  scene = new THREE.Scene();
  scene.fog = new THREE.Fog(NAVY, 12, 26);

  scene.add(new THREE.HemisphereLight(0xdfe8f2, 0x0d1d33, 1.1));
  const sun = new THREE.DirectionalLight(0xffffff, 1.4); sun.position.set(-3, 5, 3); sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024); scene.add(sun);

  const floor = new THREE.Mesh(new THREE.CircleGeometry(9, 64), new THREE.MeshStandardMaterial({ color: 0x18304f, roughness: 1 }));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  const grid = new THREE.PolarGridHelper(8, 16, 8, 64, 0x2c4a70, 0x22395a); grid.position.y = 0.002; scene.add(grid);

  const p = person(SKIN, CLOTH); p.traverse(o => { if (o.isMesh) o.castShadow = true; }); scene.add(p);
  partner = person(0xb98d76, 0x8a99ab); partner.position.set(0.32, 0, 1.25); partner.rotation.y = Math.PI; partner.visible = false; scene.add(partner);
  desk = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.05, 0.6), new THREE.MeshStandardMaterial({ color: 0x8a6a4a, roughness: .8 }));
  desk.position.set(0, 0.74, 0.55); desk.castShadow = desk.receiveShadow = true; scene.add(desk);
  const deskLeg = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.72, 0.04), new THREE.MeshStandardMaterial({ color: 0x6d523a }));
  deskLeg.position.set(0, 0.36, 0.8); desk.userData.leg = deskLeg; scene.add(deskLeg);

  rig = cameraModel(); scene.add(rig);
  frustum = new THREE.LineSegments(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: ORANGE, transparent: true, opacity: .85 }));
  scene.add(frustum);

  view = new THREE.PerspectiveCamera(42, 1, 0.05, 60);
  view.position.set(4.6, 3.4, 5.4);
  shot = new THREE.PerspectiveCamera(40, 0.8, 0.05, 60);
  controls = new OrbitControls(view, renderer.domElement);
  controls.target.set(0, 1, 0.3); controls.enableDamping = true; controls.minDistance = 2.5; controls.maxDistance = 14;
  controls.maxPolarAngle = Math.PI * 0.49; controls.autoRotate = true; controls.autoRotateSpeed = 0.6;
  renderer.domElement.addEventListener('pointerdown', () => { controls.autoRotate = false; });

  host.appendChild(renderer.domElement);
  window.addEventListener('resize', size);
  size();
  loop();
}
function size() {
  if (!host || !renderer) return;
  const w = host.clientWidth || 600, h = host.clientHeight || 360;
  renderer.setSize(w, h, false);
  renderer.domElement.style.width = '100%'; renderer.domElement.style.height = '100%';
  view.aspect = w / h; view.updateProjectionMatrix();
}
function frustumLines() {
  const near = 0.2, far = 1.2;
  const pts = [];
  const h = Math.tan(THREE.MathUtils.degToRad(cur.fov / 2)), w = h * goal.aspect;
  const c = [[-w, -h], [w, -h], [w, h], [-w, h]];
  const P = (x, y, d) => new THREE.Vector3(x * d, y * d, -d);
  c.forEach(([x, y], i) => {
    const [x2, y2] = c[(i + 1) % 4];
    pts.push(new THREE.Vector3(0, 0, 0), P(x, y, far));
    pts.push(P(x, y, far), P(x2, y2, far));
    pts.push(P(x, y, near), P(x2, y2, near));
  });
  frustum.geometry.setFromPoints(pts);
  frustum.position.copy(rig.position); frustum.quaternion.copy(rig.quaternion);
}
function loop() {
  raf = requestAnimationFrame(loop);
  const k = 0.12;
  cur.pos.lerp(goal.pos, k); cur.look.lerp(goal.look, k);
  cur.fov += (goal.fov - cur.fov) * k; cur.roll += (goal.roll - cur.roll) * k;
  shot.position.copy(cur.pos); shot.up.set(0, 1, 0);
  if (Math.abs(cur.pos.x - cur.look.x) < 0.01 && Math.abs(cur.pos.z - cur.look.z) < 0.01) shot.up.set(0, 0, -1);
  shot.lookAt(cur.look); shot.rotateZ(cur.roll);
  shot.fov = cur.fov; shot.aspect = goal.aspect; shot.updateProjectionMatrix();
  rig.position.copy(cur.pos); rig.quaternion.copy(shot.quaternion);
  frustumLines();
  controls.update();

  const w = renderer.domElement.width / renderer.getPixelRatio(), h = renderer.domElement.height / renderer.getPixelRatio();
  renderer.setScissorTest(false); renderer.setViewport(0, 0, w, h);
  rig.visible = frustum.visible = true;
  renderer.render(scene, view);
  // viewfinder inset
  const vh = Math.round(h * 0.62), vw = Math.round(vh * goal.aspect), pad = 14;
  const vwC = Math.min(vw, Math.round(w * 0.42)), vhC = Math.round(vwC / goal.aspect);
  renderer.setScissorTest(true);
  renderer.setViewport(w - vwC - pad, pad, vwC, vhC); renderer.setScissor(w - vwC - pad, pad, vwC, vhC);
  rig.visible = frustum.visible = false;
  renderer.setClearColor(0x2a3f5c); renderer.clear();
  renderer.render(scene, shot);
  renderer.setClearColor(NAVY);
  renderer.setScissorTest(false);
  const vf = host.parentElement && host.parentElement.querySelector('.st3d-vf');
  if (vf) { vf.style.width = vwC + 'px'; vf.style.height = vhC + 'px'; }
}

function apply(s) {
  const fov = FOV[s.lens] || 40;
  const [d0, ty] = SHOT[s.shot] || SHOT['medium close-up'];
  const d = d0 * Math.tan(THREE.MathUtils.degToRad(20)) / Math.tan(THREE.MathUtils.degToRad(fov / 2));
  goal.fov = fov; goal.roll = 0; goal.aspect = RATIO[s.ratio] || 0.8;
  if (s.lens === 'anamorphic') goal.aspect = 2.39;
  const look = new THREE.Vector3(0, ty, 0);
  let pos = new THREE.Vector3(0, ty, d);
  partner.visible = false;
  switch (s.angle) {
    case 'low angle': pos = new THREE.Vector3(d * 0.25, 0.35, d * 0.95); look.y = ty + 0.1; break;
    case 'high angle': pos = new THREE.Vector3(d * 0.2, ty + d * 0.75, d * 0.75); break;
    case 'top-down flat lay': pos = new THREE.Vector3(0, ty + Math.max(1.6, d), 0.55); look.set(0, 0.76, 0.55); break;
    case 'over the shoulder': partner.visible = true; pos = new THREE.Vector3(0.55, 1.62, 1.25 + Math.max(0.6, d * 0.45)); look.set(0, ty, 0); break;
    case 'Dutch angle': goal.roll = THREE.MathUtils.degToRad(14); break;
  }
  if (s.shot === 'aerial view' && s.angle !== 'top-down flat lay') { pos = new THREE.Vector3(d * 0.6, d * 0.9, d * 0.6); look.set(0, 0.6, 0.2); }
  const showDesk = /desk|office|meeting|write|sign|laptop|table/i.test(`${s.action} ${s.subject} ${s.place}`) || s.angle === 'top-down flat lay';
  desk.visible = desk.userData.leg.visible = showDesk;
  goal.pos.copy(pos); goal.look.copy(look);
}

window.ST3D = {
  mount(el, s) {
    if (!el) return;
    if (!renderer) build(el);
    else if (renderer.domElement.parentElement !== el) { host = el; el.appendChild(renderer.domElement); size(); }
    if (s) apply(s);
    controls.autoRotate = true;
  },
  update(s) { if (renderer) apply(s); }
};
document.dispatchEvent(new Event('st3d-ready'));
