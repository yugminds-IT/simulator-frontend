// 3D stage: loads one model or a whole kit (base board + ESP32 + modules wired to ports), frames it,
// draws leader-line callouts to anchors, and runs the visual effects the simulator asks for.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const COLORS = ['#1f6e52']; // one mat green for every callout and its leader line, like the rest of the book screens
const WIRE = [0x1c1c1c, 0xd63a1f, 0xe8781c, 0xe9b81c]; // black, red, orange (+ yellow) — workbook cable colours
// servo: its own lead goes straight onto the 3 male pins of the SERVO header (pin 1 GND, 2 VCC, 3 signal) in a black plug
const SERVO_LEAD = { lead_gnd: [1, 0x5a2a12], lead_vcc: [2, 0xd02a1a], lead_signal: [3, 0xf08a1a] };
const DUPONT = new THREE.MeshStandardMaterial({ color: 0x161616, roughness: 0.55 });
// base-board ports with a side-entry (right-angle) XH: which way the opening faces, in base-board x (left edge -1, right edge +1)
const SIDE_PORT = {}; // none on the current board: every port is top-entry
const MM = 0.001;
// direction the cable plugs in, as a yaw in three.js terms (0 = +X); default 0
const CONNECTOR_YAW = { battery: Math.PI / 2, touch: Math.PI / 2, tt_motor: Math.PI, ultrasonic: -Math.PI / 2 }; // ultrasonic: transducers face the front (the obstacle comes toward the viewer) // tt_motor: terminals (can end) face the board
const TOP_ENTRY = new Set(['touch']); // module XH is vertical: the cable plug drops in from above, like the base ports
const CABLE_PINS = { battery: ['positive', 'negative'], servo: ['lead_gnd', 'lead_vcc', 'lead_signal'], tt_motor: ['terminal_1', 'terminal_2'] };
const PLUG = new THREE.MeshStandardMaterial({ color: 0xece6d8, roughness: 0.6 }); // JST-XH cable plug
export const WIRE_COLORS = { 2: [0xd63a1f, 0x1c1c1c], 3: [0x1c1c1c, 0xd63a1f, 0xe8781c], 4: [0x1c1c1c, 0xd63a1f, 0xe8781c, 0xe9b81c] };
/** a loose JST-XH cable lying flat along X: an n-pin plug at each end (userData.plug: their material) */
export function makeJst(n, len) {
  const g = new THREE.Group(), plug = new THREE.MeshStandardMaterial({ color: 0xece6d8, roughness: 0.6 });
  const w = ((n - 1) * 2.5 + 3.4) * MM;
  for (const sx of [-1, 1]) { const h = new THREE.Mesh(new THREE.BoxGeometry(7 * MM, 4.6 * MM, w), plug); h.position.set(sx * (len / 2 - 3.5) * MM, 2.3 * MM, 0); h.castShadow = true; g.add(h); }
  WIRE_COLORS[n].forEach((col, i) => {
    const z = (i - (n - 1) / 2) * 2.5 * MM, bow = Math.sin(i + n) * 3 * MM;
    const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(-(len / 2 - 7) * MM, 1.2 * MM, z), new THREE.Vector3(0, 0.6 * MM, z + bow), new THREE.Vector3((len / 2 - 7) * MM, 1.2 * MM, z)]);
    const m = new THREE.Mesh(new THREE.TubeGeometry(curve, 24, 0.6 * MM, 6), new THREE.MeshStandardMaterial({ color: col, roughness: 0.45 }));
    m.castShadow = true; g.add(m);
  });
  g.userData.plug = plug;
  return g;
}
const unitBox = new THREE.BoxGeometry(1, 1, 1);
/** SG90 case: translucent blue plastic, so the gears inside show */
function seeThrough(o) {
  if (!o.isMesh) return;
  if (/^servo_blue/.test(o.material?.name) && !o.material.transparent) { o.material = o.material.clone(); o.material.transparent = true; o.material.opacity = 0.62; o.material.depthWrite = false; }
  if (/^led_/.test(o.material?.name) && !o.material.isMeshPhysicalMaterial) o.material = ledEpoxy(o.material); // LED lens: tinted glassy epoxy
}
/** clear-coloured epoxy like a real 5 mm LED: refracting, tinted by its colour (transmission × color), glossy, the lead frame shows through.
 *  thickness is in the lens's own units (mm inside the 0.001-scaled model root). */
function ledEpoxy(m) {
  const e = new THREE.MeshPhysicalMaterial({ name: m.name, color: m.color.clone(), roughness: 0.06, metalness: 0, transmission: 0.94, thickness: 4.5, ior: 1.52,
    clearcoat: 1, clearcoatRoughness: 0.04, specularIntensity: 1 });
  e.userData.led = true;
  return e;
}
/** remove the battery pack's modelled lead + plug (battery_lead_*, battery_plug*) where a live cable to BAT is drawn instead */
function dropLead(root) {
  const gone = [];
  root.traverse((o) => { if (/^(battery_(lead|plug)|servo_(wire|plug))/.test(o.name)) gone.push(o); });
  gone.forEach((o) => o.removeFromParent());
}

const loader = new GLTFLoader();
const cache = new Map();
export const getModel = (url) => {
  if (!cache.has(url)) cache.set(url, loader.loadAsync(url).then((g) => g.scene));
  return cache.get(url);
};
const wp = (o) => o.getWorldPosition(new THREE.Vector3());
// A jumper's female Dupont end (2.54 mm square, 14 mm long) as it really goes on: pushed over a pin or an LED leg along that
// pin, 6 mm of the pin inside it, the wire leaving its far end. `dir` is the way the pin points (header pins: straight up).
const SOCK = 14 * MM, INSIDE = 6 * MM, UPV = new THREE.Vector3(0, 1, 0);
/** a pin's direction in world space: d is a vector in the anchor's own axes ([1, 0, 0] = an LED leg in the leds model) */
const pinDir = (o, d) => (!d ? null : d.isVector3 ? d.clone().normalize() : new THREE.Vector3(...d).applyQuaternion(o.getWorldQuaternion(new THREE.Quaternion())).normalize());
/** tip: the pin's end (LED leg) or, with base = true, where the socket bottoms out (a header pin's plastic spacer) */
function dupontOn(tip, dir = UPV, base = false) {
  const m = new THREE.Mesh(unitBox, DUPONT), open = base ? tip.clone() : tip.clone().addScaledVector(dir, -INSIDE);
  m.scale.set(2.5 * MM, SOCK, 2.5 * MM); m.quaternion.setFromUnitVectors(UPV, dir);
  m.position.copy(open).addScaledVector(dir, SOCK / 2); m.castShadow = true; m.raycast = () => {};
  return { mesh: m, out: open.addScaledVector(dir, SOCK) }; // out: where the wire leaves the socket
}

const edgeCache = new Map();
// clear acrylic like the real plates: faces almost see-through with a crisp reflection, cut edges and hole walls lit white
const glassCache = new Map();
function glass(m) {
  if (!glassCache.has(m.name)) {
    const g = new THREE.MeshPhysicalMaterial({ name: m.name, metalness: 0 });
    if (m.name === 'acrylic_edge') Object.assign(g, { color: new THREE.Color(0xeef8ff), emissive: new THREE.Color(0xbfe4ff), emissiveIntensity: 0.45, roughness: 0.15, transparent: true, opacity: 0.9 });
    else Object.assign(g, { color: new THREE.Color(0xe6f5ff), roughness: 0.04, clearcoat: 1, clearcoatRoughness: 0.03, envMapIntensity: 1.4, transparent: true, opacity: 0.16, depthWrite: false });
    glassCache.set(m.name, g);
  }
  return glassCache.get(m.name);
}
const INK = new THREE.LineBasicMaterial({ color: 0x15161a, transparent: true, opacity: 0.5 });
const INK_GLASS = new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.75 }); // clear acrylic: light outlines
function ink(obj) {
  obj.traverse((o) => {
    if (!o.isMesh || o.userData.inked || o.geometry.type === 'TubeGeometry' || o.material?.userData?.led) return; // no dark outline on glassy LEDs
    if (!edgeCache.has(o.geometry.uuid)) edgeCache.set(o.geometry.uuid, new THREE.EdgesGeometry(o.geometry, 32));
    const e = new THREE.LineSegments(edgeCache.get(o.geometry.uuid), o.userData.glass ? INK_GLASS : INK);
    e.raycast = () => {};
    o.add(e);
    o.userData.inked = true;
  });
}

// callout icons (stroke SVG), picked from the anchor name
const ICONS = {
  chip: '<rect x="6" y="6" width="12" height="12" rx="1"/><rect x="9.5" y="9.5" width="5" height="5"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/>',
  wifi: '<path d="M2 9a15 15 0 0 1 20 0M5.5 12.5a10 10 0 0 1 13 0M9 16a5 5 0 0 1 6 0"/><circle cx="12" cy="19.5" r="1"/>',
  pins: '<path d="M5 21h14M7 21V7M12 21V4M17 21V7M5 7h4M10 4h4M15 7h4"/>',
  usb: '<rect x="2.5" y="8.5" width="19" height="7" rx="3.5"/><path d="M7 12h10"/>',
  bulb: '<path d="M9 18h6M10 21h4M12 2v2M4.2 5.2l1.4 1.4M19.8 5.2l-1.4 1.4M2 12h2M20 12h2"/><path d="M8 15a5 5 0 1 1 8 0c-.8.8-1 1.6-1 3H9c0-1.4-.2-2.2-1-3z"/>',
  button: '<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="12" cy="12" r="4.5"/>',
  plug: '<path d="M9 2v6M15 2v6M6 8h12v3a6 6 0 0 1-12 0zM12 17v5"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/><circle cx="12" cy="12" r="7"/>',
  plugin: '<rect x="4" y="8" width="16" height="10" rx="1.5"/><path d="M8 8V5M12 8V5M16 8V5M8 12v2M12 12v2M16 12v2"/>',
  sound: '<path d="M4 9h4l5-4v14l-5-4H4zM16 9a4 4 0 0 1 0 6M19 6a8 8 0 0 1 0 12"/>',
  eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  screen: '<rect x="3" y="5" width="18" height="12" rx="1.5"/><path d="M8 21h8M12 17v4"/>',
  thermo: '<path d="M10 14V5a2 2 0 0 1 4 0v9a4 4 0 1 1-4 0z"/><path d="M12 9v7"/>',
};
const ICON_RULES = [[/antenna/, 'wifi'], [/usb/, 'usb'], [/led|traffic_|red$|yellow$|green$|ldr/, 'bulb'], [/btn|button/, 'button'],
  [/3v3|vin|gnd|power|regulator|bat|sw1|switch|battery|cells|positive|negative/, 'plug'], [/pins|pin\d|header|cn$|servo_pin/, 'pins'],
  [/wheel|motor|shaft|horn|servo/, 'gear'], [/socket|xh|port|_d\d\d$/, 'plugin'], [/buzzer|mic/, 'sound'], [/ultra|transmitter|receiver|emitter|ir_/, 'eye'],
  [/screen|oled/, 'screen'], [/dht|sensor|temp/, 'thermo'], [/module|chip|uart|esp32|tb6612/, 'chip']];
const iconFor = (name) => ICONS[(ICON_RULES.find(([re]) => re.test(name)) || [0, 'chip'])[1]];

// floor: a perspective grid (fine + bold lines) on the ground, fading out with distance
const gridMat = new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, extensions: { derivatives: true },
  uniforms: { cell: { value: 0.01 }, fade: { value: 0.3 }, centre: { value: new THREE.Vector3() }, color: { value: new THREE.Color(0x8496bd) } },
  vertexShader: 'varying vec3 vW; void main() { vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
  fragmentShader: `uniform float cell; uniform float fade; uniform vec3 centre; uniform vec3 color; varying vec3 vW;
    float grid(float c) { vec2 p = vW.xz / c; vec2 g = abs(fract(p - 0.5) - 0.5) / fwidth(p); return 1.0 - min(min(g.x, g.y), 1.0); }
    void main() { float a = grid(cell) * 0.22 + grid(cell * 5.0) * 0.4; a *= 1.0 - smoothstep(fade * 0.3, fade, length(vW.xz - centre.xz));
      if (a < 0.01) discard; gl_FragColor = vec4(color, a); }`,
});

let haloTex = null;
function halo(color) {
  if (!haloTex) {
    const c = document.createElement('canvas');
    c.width = c.height = 64;
    const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.25, 'rgba(255,255,255,.55)'); r.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = r; g.fillRect(0, 0, 64, 64);
    haloTex = new THREE.CanvasTexture(c);
  }
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex, color, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
  s.scale.setScalar(14 * MM);
  s.visible = false;
  return s;
}

export function createStage(el) {
  const canvas = el.querySelector('canvas');
  const svg = el.querySelector('#leaders');
  const tagLayer = el.querySelector('#tags');
  const tip = el.querySelector('#tooltip');

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.toneMapping = THREE.NeutralToneMapping; // Khronos PBR Neutral: keeps product colours (yellow plastics) true
  renderer.toneMappingExposure = 0.82;              // keep lit faces below the highlight roll-off so colours stay saturated
  renderer.shadowMap.enabled = true;

  const scene = new THREE.Scene();
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
  const sun = new THREE.DirectionalLight(0xffffff, 1.2);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.radius = 6;
  scene.add(sun, sun.target);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShadowMaterial({ opacity: 0.16 }));
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), gridMat);
  floor.rotation.x = -Math.PI / 2; floor.renderOrder = -1; floor.raycast = () => {};
  scene.add(floor);

  const camera = new THREE.PerspectiveCamera(30, 1, 0.001, 10);
  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.maxPolarAngle = Math.PI / 2 - 0.03; // the view stays above the desk: on a touch screen one drag could flip it under the board
  controls.screenSpacePanning = true;

  let content = null, home = null, callouts = [], showTags = true, hl = null, wires = [], pills = false, pillPref = false, focused = null, crowd = false; // crowd: the side cards don't fit this stage, so the names sit on the parts as pills
  const card = el.querySelector('#focus');
  const fx = new Map(); // key -> (t) => void, per-frame effects
  const state = new WeakMap(); // node -> saved material/position/halo

  function resize() {
    const { clientWidth: w, clientHeight: h } = el;
    if (!w || !h) return; // hidden (a launcher page is showing): 0 / 0 would make the camera aspect NaN and every callout line NaN
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
  }
  new ResizeObserver(() => { resize(); layoutTags(); }).observe(el);
  new MutationObserver(() => layoutTags()).observe(el, { attributes: true, attributeFilter: ['class'] }); // 'live' (the running badge) moves the narrow-stage label stacks

  function setContent(obj, fit = 1.25) {
    if (content) scene.remove(content);
    scene.children.filter((o) => o.isSprite || o.userData.fx).forEach((o) => scene.remove(o));
    fx.clear(); carMove = null;
    wires = [];
    content = obj;
    el.querySelector('.oled-view')?.setAttribute('hidden', ''); // a new scene: no OLED until one draws
    content.traverse((o) => {
      if (!o.isMesh) return;
      if (!o.userData.asBuilt) { // asBuilt: the scene set its own shadows and materials (kit box); showing it again must not undo them
        o.castShadow = o.receiveShadow = true;
        if (/^acrylic/.test(o.material?.name)) { o.material = glass(o.material); o.userData.glass = true; }
      }
      seeThrough(o);
    });
    ink(content);
    scene.add(content);
    focus(null);
    frame(fit);
    fx.delete('fly');
  }

  async function load(url, prep) {
    const root = url.isObject3D ? url : (await getModel(url)).clone(true); // a url, or a ready group (assembled())
    if (prep) await prep(root);
    setContent(root);
    return root;
  }

  // kit: base board + ESP32 + TB6612 in their sockets, modules beside their ports, cables between anchors.
  /** opts.board: id of a stand-alone board (Jr. Explorer) loaded from models.board instead of base + ESP32 + TB6612; its modules sit in
   *  front of / behind it (inputs at the front edge, outputs at the back) and every cable wire goes pin N → pin N. */
  async function loadKit(models, modules, opts = {}) {
    const prefix = opts.board || 'base', rows = !!opts.board;
    const [base, esp, tb] = (await Promise.all(rows ? [models.board, ...(models.esp32 ? [models.esp32] : [])] : [models.base, models.esp32, models.tb6612]).then((a) => a.map(getModel)).then((a) => Promise.all(a))).map((s) => s.clone(true));
    const g = new THREE.Group();
    g.add(...[base, esp, tb].filter(Boolean));
    let chassis = null;
    if (models.chassis) { // robot: the base board sits on the chassis top plate
      chassis = (await getModel(models.chassis)).clone(true);
      g.add(chassis);
      await mountWheels(chassis, models.wheel, models.tt_motor);
      g.updateMatrixWorld(true);
      base.position.y = wp(chassis.getObjectByName('anchor_chassis_mount')).y;
      base.rotation.y = rows ? 0 : -Math.PI / 2; // the board's front edge (ESP32 end, -z on the desk) faces the car's front (+x), as in the build guide; rc_board: its Left Motor edge (-z) on the car's left
    }
    g.updateMatrixWorld(true);
    const lift = new THREE.Vector3(0, 2.5 * MM, 0); // male-header spacer sits on the socket
    if (esp) esp.position.copy(wp(base.getObjectByName(`anchor_${prefix}_esp32_socket`))).add(lift);
    if (tb) tb.position.copy(wp(base.getObjectByName('anchor_base_tb6612_socket'))).add(lift);
    [esp, tb].forEach((m) => { if (m) m.rotation.y = base.rotation.y; });
    if (esp && opts.espYaw) esp.rotation.y += opts.espYaw; // rc_board: the ESP32 lies across the board, USB over the left edge
    const bb = new THREE.Box3().setFromObject(base), half = bb.max.x, halfZ = bb.max.z;

    const placed = [];
    for (const m of modules) {
      const root = (await getModel(m.url)).clone(true);
      dropLead(root); // the live cable to the port replaces the battery's own lead
      root.traverse(seeThrough);
      const portPins = [];
      base.traverse((o) => { if (o.name.startsWith(`anchor_${prefix}_${m.port}_pin`)) portPins.push(o); });
      const c = portPins.reduce((a, o) => a.add(wp(o)), new THREE.Vector3()).divideScalar(portPins.length || 1);
      const side = rows ? (c.z > 0 ? 2 : -2) : c.x < 0 ? -1 : 1;              // rows: 2 = in front of the board, -2 = behind it
      root.rotation.y = (rows ? (side > 0 ? Math.PI / 2 : -Math.PI / 2) : side < 0 ? 0 : Math.PI) - (CONNECTOR_YAW[m.id] || 0);
      if (m.id === 'oled' && !rows) { // the screen faces the viewer: header to the back, text left-to-right, propped up ~26°
        root.rotation.y += side < 0 ? Math.PI / 2 : -Math.PI / 2;
        root.rotateOnWorldAxis(new THREE.Vector3(1, 0, 0), 0.45);
      }
      if (m.at?.edge && !rows) root.rotation.y = (m.at.edge === 'front' ? -Math.PI / 2 : Math.PI / 2) - (CONNECTOR_YAW[m.id] || 0); // m.at: { edge: front (-z) | rear (+z), x mm }: plugs face the board
      if (m.turn) root.rotation.y += m.turn * Math.PI / 180; // m.turn: degrees, turned flat on the desk
      if (m.wheelUrl) await fitWheel(root, m.wheelUrl); // a TT motor with its wheel on: it stands on the wheel (y below), and the row keeps clear of it
      root.updateMatrixWorld(true);
      const box = new THREE.Box3().setFromObject(root);
      placed.push({ ...m, root, side, z: c.z, x: c.x, box, portPins, byNumber: rows, y: (m.id === 'oled' && !rows) || m.wheelUrl ? -box.min.y : 0, // a tilted module rests on its lowest edge
        dirA: rows ? new THREE.Vector3(0, 0, -Math.sign(side)) : m.at?.edge ? new THREE.Vector3(0, 0, m.at.edge === 'front' ? 1 : -1) : new THREE.Vector3(-side, 0, 0) });
    }
    if (rows) for (const side of [-2, 2]) { // a row of modules along the board edge, kept from overlapping
      const list = placed.filter((p) => p.side === side).sort((a, b) => a.x - b.x);
      for (let i = 1; i < list.length; i++) {
        const w = (p) => p.box.max.x - p.box.min.x, min = list[i - 1].x + (w(list[i - 1]) + w(list[i])) / 2 + (list[i].turn ? 30 : 10) * MM; // each box is centred on its x below; a turned module's cable bends in beside it
        if (list[i].x < min) list[i].x = min;
      }
    }
    for (const side of [-1, 1]) { // keep modules on one side from overlapping
      const list = placed.filter((p) => p.side === side && !p.at).sort((a, b) => (a.id === 'oled') - (b.id === 'oled') || a.z - b.z); // port order, so no cable crosses another; the propped-up OLED goes in front, so it hides nothing
      for (let i = 1; i < list.length; i++) {
        const stand = list[i].y ? list[i].box.max.y - list[i].box.min.y : 0; // room for the camera to see over a standing module
        const min = list[i - 1].z + list[i - 1].box.max.z - list[i].box.min.z + 8 * MM + stand;
        if (list[i].z < min) list[i].z = min;
      }
    }
    for (const p of placed) {
      if (rows) { p.root.position.set(p.x - (p.box.min.x + p.box.max.x) / 2 + (p.shift || 0) * MM, p.y, p.side > 0 ? halfZ + 34 * MM - p.box.min.z : -halfZ - 34 * MM - p.box.max.z); g.add(p.root); continue; }
      // the ultrasonic's beam points toward the viewer: when modules sit in front of it on its side, it moves out past them into its own lane
      const ahead = !chassis && p.id === 'ultrasonic' ? placed.filter((q) => q !== p && q.side === p.side && !q.at && q.z > p.z) : [];
      const lane = ahead.length ? Math.max(...ahead.map((q) => q.box.max.x - q.box.min.x)) + 22 * MM : 0;
      const x = p.side < 0 ? -half - 28 * MM - lane - p.box.max.x : half + 28 * MM + lane - p.box.min.x;
      p.root.position.set(x, p.y, p.z);
      if (p.at && !p.at.edge) p.root.position.z = p.at.z * MM - (p.box.min.z + p.box.max.z) / 2; // m.at: { z mm }: beside the board at this depth
      else if (p.at) p.root.position.set(p.at.x * MM - (p.box.min.x + p.box.max.x) / 2, 0, p.at.edge === 'front' ? -halfZ - 30 * MM - p.box.max.z : halfZ + 30 * MM - p.box.min.z);
      if (chassis && p.id === 'battery') { p.root.rotation.y = Math.PI; p.root.position.set(-92 * MM, base.position.y, -24.5 * MM); } // rides on the top plate behind the board, plug toward BAT (as in the build guide)
      if (chassis && (p.id === 'ultrasonic' || p.id === 'ir')) { // on the car like the build guide: the ultrasonic on the top deck's front, the IR pair flat under the front of the bottom deck; both looking forward
        const ends = p.id === 'ir' ? ['anchor_ir_ir_led', 'anchor_ir_receiver'] : ['anchor_ultrasonic_transmitter', 'anchor_ultrasonic_receiver'];
        p.root.rotation.set(0, 0, 0); p.root.position.set(0, 0, 0); p.root.updateMatrixWorld(true);
        const c0 = new THREE.Box3().setFromObject(p.root).getCenter(new THREE.Vector3());
        const front = ends.map((n) => wp(p.root.getObjectByName(n))).reduce((a, b) => a.add(b)).multiplyScalar(0.5);
        p.root.quaternion.setFromUnitVectors(front.clone().sub(c0).setY(0).normalize(), new THREE.Vector3(1, 0, 0)); p.root.updateMatrixWorld(true);
        const b = new THREE.Box3().setFromObject(p.root), c = b.getCenter(new THREE.Vector3());
        const under = new THREE.Box3().setFromObject(chassis.getObjectByName('chassis_plate_bottom')).min.y;
        if (p.id === 'ultrasonic') p.root.position.set(122 * MM - b.max.x, base.position.y - b.min.y, -c.z);
        else p.root.position.set(140 * MM - b.max.x, under - b.max.y, (p.port === 'd36' ? -28 : 28) * MM - c.z); // left sensor on D36, right on D35
        p.root.updateMatrixWorld(true);
        const pins = []; p.root.traverse((o) => { if (/^anchor_(ultrasonic|ir)_pin\d$/.test(o.name)) pins.push(wp(o)); });
        if (pins.length) p.dirA = pins.reduce((a, v) => a.add(v), new THREE.Vector3()).divideScalar(pins.length).sub(wp(p.root)).setY(0).normalize(); // the cable leaves the plug side
      }
      if (chassis && p.id === 'button') { // on the top deck's rear, right of the battery and clear of the wheels: out in the open, easy to reach and press; pins toward the board
        p.root.rotation.y = -(CONNECTOR_YAW.button || 0); p.root.position.set(0, 0, 0); p.root.updateMatrixWorld(true);
        const b = new THREE.Box3().setFromObject(p.root), c = b.getCenter(new THREE.Vector3());
        p.root.position.set(-half - 30 * MM - c.x, base.position.y - b.min.y, 20 * MM - c.z); // between the right rear wheel and the battery
        p.dirA = new THREE.Vector3(1, 0, 0);
        hitAreas(p.root, /^button_cap$/, [20, 14, 20]); // a finger-sized target over the small cap
      }
      g.add(p.root);
    }
    g.updateMatrixWorld(true);
    for (const p of placed) p.lift = rows || p.at || p.id === 'ultrasonic' ? 9 : 9 + 12 * placed.filter((q) => q !== p && q.side === p.side && !q.at && q.z > p.z).length; // a module with others in front of it: its cable arcs higher, over theirs
    for (const p of placed) { // the module's XH shell: its plug is seated along the shell's own axes (local X along the pins, +Y up, +Z out of a side-entry opening), tilted modules too
      let xh = null;
      p.root.traverse((o) => { if (!xh && o.isMesh && /_xh$/.test(o.name)) xh = o; });
      if (!xh) continue;
      p.xh = xh; p.xhQ = xh.getWorldQuaternion(new THREE.Quaternion());
      if (!TOP_ENTRY.has(p.id)) p.dirA = new THREE.Vector3(0, 0, 1).applyQuaternion(p.xhQ);
    }
    for (const p of placed) { p.home = p.root.position.clone(); p.wires = cable(p); }
    // cables that pass through each other (a sensor lead crossing the battery or a motor lead): lift the sensor's cable over and redraw it
    const pts = (p) => Object.values(p.wires).flatMap((w) => w.curve.getSpacedPoints(60));
    const touch = (p, q) => { const A = pts(p), B = pts(q); return A.some((a) => B.some((b) => a.distanceTo(b) < 2.6 * MM)); };
    // (if lifting it twice doesn't help, the clash is where it drops into its port: put it back and lift the other cable over instead)
    const redraw = (p) => { [...(p.tubes || []), ...(p.plugs || [])].forEach((o) => o.parent?.remove(o)); p.tubes = []; p.plugs = []; p.wires = cable(p); };
    const tries = new Map(), lift0 = new Map(placed.map((p) => [p, p.lift])), gave = new Set();
    for (let pass = 0; pass < 6; pass++) {
      const raise = new Set(), back = new Set();
      placed.forEach((p, i) => placed.slice(i + 1).forEach((q) => {
        if (!touch(p, q)) return;
        let a = p.id === 'battery' || (q.id !== 'battery' && q.lift < p.lift) ? q : p;
        if (gave.has(a) || (tries.get(a) || 0) >= 2) { if (!gave.has(a)) back.add(a); a = a === p ? q : p; }
        raise.add(a);
      }));
      if (!raise.size) break;
      for (const p of back) { p.lift = lift0.get(p); gave.add(p); redraw(p); } // gave up on this one
      for (const p of raise) if (!back.has(p)) { p.lift += 10; tries.set(p, (tries.get(p) || 0) + 1); redraw(p); }
    }
    setContent(g, chassis ? 1.05 : 0.92);
    wires = placed.flatMap((p) => Object.values(p.wires));
    return { base, esp, tb, chassis, group: g, modules: placed };
  }

  function cable(p) {
    const names = CABLE_PINS[p.id]?.map((n) => `anchor_${p.id}_${n}`);
    const ends = [];
    p.root.traverse((o) => { if (names ? names.includes(o.name) : o.name.match(new RegExp(`^anchor_${p.id}_pin\\d$`))) ends.push(o); });
    const servo = p.id === 'servo';
    const pinNo = (o) => +o.name.match(/(\d)$/)?.[1];
    if (servo) ends.sort((u, v) => SERVO_LEAD[u.name.replace('anchor_servo_', '')][0] - SERVO_LEAD[v.name.replace('anchor_servo_', '')][0]); // GND, VCC, signal
    if (p.byNumber && names) ends.sort((u, v) => names.indexOf(u.name) - names.indexOf(v.name));     // battery +/−, motor 1/2: in list order
    else if (p.byNumber) ends.sort((u, v) => pinNo(u) - pinNo(v));                                  // module pin N → port pin N
    const a = servo || p.byNumber ? ends.map(wp) : ends.map(wp).sort((u, v) => u.z - v.z);
    const b = p.portPins.map((o) => ({ o, v: wp(o) })).sort(servo || p.byNumber ? (u, v) => pinNo(u.o) - pinNo(v.o) : (u, v) => u.v.z - v.v.z);
    const out = {};
    const up = new THREE.Vector3(0, 1, 0);
    const dirA = p.dirA || new THREE.Vector3(-p.side, 0, 0); // module plugs face the board; base ports are top-entry, so cables drop in from above
    const top = TOP_ENTRY.has(p.id);
    const plugged = !CABLE_PINS[p.id] && !top; // module has a right-angle XH shell: the cable plug sits in it, wires leave the plug's back face
    const sideB = SIDE_PORT[p.port], dirB = sideB && p.portPins[0] ? new THREE.Vector3(sideB, 0, 0).transformDirection(p.portPins[0].parent.matrixWorld).setY(0).normalize() : null;
    a.slice(0, b.length).forEach((tip, i) => {
      const pb = dirB ? b[i].v.clone().addScaledVector(dirB, 3.7 * MM) : b[i].v, pa = plugged ? tip.clone().addScaledVector(dirA, 3.7 * MM) : tip;
      const mid = pa.clone().lerp(pb, 0.5).add(up.clone().multiplyScalar((p.lift || 9) * MM));
      const into = dirB ? [pb.clone().addScaledVector(dirB, 12 * MM).addScaledVector(up, 3 * MM), pb.clone().addScaledVector(dirB, 4 * MM).addScaledVector(up, 0.5 * MM), pb] // slides into the side-entry shell
        : [pb.clone().addScaledVector(up, (14 + (p.lift || 9) - 9) * MM), pb.clone().addScaledVector(up, 5 * MM), pb]; // a lifted cable comes down onto its port from higher too                                                            // drops into a top-entry port
      const curve = new THREE.CatmullRomCurve3([pa, top ? pa.clone().addScaledVector(up, 10 * MM) : pa.clone().addScaledVector(dirA, 8 * MM).addScaledVector(up, 1.5 * MM), mid, ...into], false, 'centripetal');
      const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 48, 0.55 * MM, 6), new THREE.MeshStandardMaterial({ color: servo ? SERVO_LEAD[ends[i].name.replace('anchor_servo_', '')][1] : WIRE[i % WIRE.length], roughness: 0.45 }));
      tube.castShadow = true;
      p.root.parent.add(tube);
      (p.tubes ||= []).push(tube); // the lesson assembly grows these with drawRange
      out[b[i].o.name.replace(/^.*_pin/, 'pin')] = { curve, dots: null, on: false, dir: 1 };
    });
    // JST-XH plug pushed 5 mm into a right-angle shell over the pins (dir points out of the shell), latch ramp on top locks it
    function seated(ap, dir, end, shellQ) { // shellQ: the module XH's world rotation (local X along the pins, Z out of the opening)
      const c = avg(ap), along = ap.length > 1 ? ap.at(-1).clone().sub(ap[0]).setY(0).normalize() : new THREE.Vector3(0, 0, 1);
      const q = shellQ ? shellQ.clone() : new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(1, 0, 0), along);
      const up = new THREE.Vector3(0, 1, 0).applyQuaternion(q);
      const block = (w, h, d, at) => {
        const m = new THREE.Mesh(unitBox, PLUG);
        m.scale.set(w * MM, h * MM, d * MM); m.quaternion.copy(q); m.position.copy(at);
        m.castShadow = true; m.raycast = () => {};
        p.root.parent.add(m);
        m.userData.end = end; (p.plugs ||= []).push(m);
      };
      const w = (ap.length - 1) * 2.54 + 3.1;
      block(w, 4.3, 9.5, c.clone().addScaledVector(dir, -1.05 * MM).addScaledVector(up, 0.75 * MM));          // body: inside the shell, 4.5 mm out
      block(2.6, 0.9, 2.4, c.clone().addScaledVector(dir, 2.2 * MM).addScaledVector(up, 3.3 * MM));            // latch ramp, just outside the shell
      block(w + 0.6, 4.8, 1.2, c.clone().addScaledVector(dir, 3.1 * MM).addScaledVector(up, 0.75 * MM));       // grip collar at the back
    }
    // a plug in a top-entry XH shell (local mm, X along the pins, Y up): centred on the shell, not the pins (they sit 0.4 mm off it),
    // 0.05 mm clear of its 0.8 mm walls, its 7 mm body resting on the shell floor (2.6 mm up) so 1.3 mm shows above the top
    // size [w, h, d] and centre height cy in the shell's local mm; defaults are the XH plug
    function fitTop(m, shell, n, size = [(n - 1) * 2.54 + 4.9 - 1.7, 7, 5.75 - 1.7], cy = 6.4) {
      if (!m || !shell?.isMesh) return;
      const s = shell.getWorldScale(new THREE.Vector3());
      shell.getWorldQuaternion(m.quaternion);
      m.scale.set(size[0] * s.x, size[1] * s.y, size[2] * s.z);
      m.position.copy(shell.localToWorld(new THREE.Vector3(0, cy, 0)));
    }
    const shellOf = (pin) => pin?.parent?.getObjectByName(pin.name.replace(/^anchor_|_pin\d+$/g, '')); // anchor_base_d13_pin1 → base_d13
    // plug housings: one seated in the base port (vertical), one in the module connector (horizontal)
    const housing = (pts, centre, size, lift, end = 'port', mat = PLUG) => {
      if (!pts.length) return;
      const along = pts.length > 1 ? pts.at(-1).clone().sub(pts[0]).setY(0).normalize() : new THREE.Vector3(0, 0, 1);
      const m = new THREE.Mesh(unitBox, mat);
      m.scale.set(((pts.length - 1) * 2.5 + 3.4) * MM, size[0] * MM, size[1] * MM);
      m.quaternion.setFromUnitVectors(new THREE.Vector3(1, 0, 0), along);
      m.position.copy(centre).add(lift);
      m.castShadow = true; m.raycast = () => {};
      p.root.parent.add(m);
      m.userData.end = end; (p.plugs ||= []).push(m);
      return m;
    };
    const avg = (pts) => pts.reduce((s, q) => s.add(q), new THREE.Vector3()).divideScalar(pts.length || 1);
    const bp = b.map((q) => q.v);
    if (servo) fitTop(housing(bp, avg(bp), [14, 2.6], up.clone().multiplyScalar(3.5 * MM), 'port', DUPONT), shellOf(p.portPins[0]), bp.length, [bp.length * 2.54, 14, 2.54], 4.1 + 7); // the servo's own 3-pin plug (n × 2.54 by 2.54, 14 tall), down over the male pins onto the header's 2.5 mm spacer
    else if (p.jumper) bp.forEach((v) => { housing([v], v, [14, 2.5], up.clone().multiplyScalar(1.0 * MM), 'port', DUPONT).scale.x = 2.5 * MM; }); // jumper wires: a 1-pin female plug on each male pin (8.5 mm pins, 2.5 mm base)
    else if (dirB) seated(bp, dirB, 'port');                                                          // plug pushed into the base's side-entry shell
    else fitTop(housing(bp, avg(bp), [7, 4.6], up.clone().multiplyScalar(1.2 * MM)), shellOf(p.portPins[0]), bp.length);
    if (top) { const ap = a.slice(0, b.length); fitTop(housing(ap, avg(ap), [7, 4.6], up.clone().multiplyScalar(1.2 * MM), 'mod'), p.xh, ap.length); }
    if (plugged) seated(a.slice(0, b.length), dirA, 'mod', p.xhQ);
    return out;
  }

  let lastFit = 1;
  function frame(fit = lastFit) {
    lastFit = fit;
    content.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(content);
    const size = box.getSize(new THREE.Vector3()), centre = box.getCenter(new THREE.Vector3());
    const r = size.length() / 2;
    ground.position.y = box.min.y - 0.0005;
    ground.scale.setScalar(r * 12);
    floor.position.set(centre.x, ground.position.y + 0.0001, centre.z); floor.scale.setScalar(r * 16);
    const cell = 10 ** Math.floor(Math.log10(r / 3)); // 1, 10 or 100 mm cells depending on the model size
    gridMat.uniforms.cell.value = cell * (r / 3 / cell > 4 ? 5 : 1); gridMat.uniforms.fade.value = r * 5; gridMat.uniforms.centre.value.copy(centre);
    sun.position.set(centre.x + r * 2, centre.y + r * 5, centre.z + r * 3);
    sun.target.position.copy(centre);
    const s = sun.shadow.camera;
    s.left = s.bottom = -r * 2; s.right = s.top = r * 2; s.near = r; s.far = r * 12;
    s.updateProjectionMatrix();
    const dist = r / Math.sin(THREE.MathUtils.degToRad(camera.fov / 2)) * fit;
    home = { target: centre.clone(), pos: centre.clone().add(new THREE.Vector3(0.35, 0.95, 0.75).normalize().multiplyScalar(dist)) };
    camera.near = dist / 100; camera.far = dist * 20; camera.updateProjectionMatrix();
    controls.minDistance = dist * 0.15; controls.maxDistance = dist * 3;
    view('reset');
  }

  function view(v) {
    if (!home) return;
    const off = camera.position.clone().sub(controls.target);
    if (v === 'reset') { controls.target.copy(home.target); camera.position.copy(home.pos); }
    else if (v === 'top') { camera.position.copy(controls.target).add(new THREE.Vector3(0, off.length(), 0.0001)); }
    else if (v === 'left' || v === 'right') { off.applyAxisAngle(new THREE.Vector3(0, 1, 0), (v === 'left' ? 1 : -1) * Math.PI / 4); camera.position.copy(controls.target).add(off); }
    else if (v === 'in' || v === 'out') { camera.position.copy(controls.target).add(off.multiplyScalar(v === 'in' ? 0.8 : 1.25)); }
    else if (v === 'clear') { showTags = !showTags; tagLayer.hidden = !showTags; svg.style.display = showTags ? '' : 'none'; if (showTags) layoutTags(); } // clean view: no names, no lines
    else if (v === 'labels') { pillPref = !pillPref; pills = pillPref || !!focused; tagLayer.classList.toggle('pills', pills); if (!pills) layoutTags(); } // names on dots, no leader lines
    controls.update();
    if (v === 'reset') requestAnimationFrame(layoutTags);
  }

  function project(obj) {
    const p = wp(obj).project(camera);
    return { x: (p.x + 1) / 2 * el.clientWidth, y: (1 - p.y) / 2 * el.clientHeight, behind: p.z > 1 };
  }

  // callouts: [{anchor, title, body, root?}] — sides assigned from anchor screen position
  function setCallouts(list) {
    tagLayer.replaceChildren();
    callouts = list.map((c) => ({ ...c, obj: c.obj || (c.root || content)?.getObjectByName(c.anchor) })).filter((c) => c.obj).map((c, i) => {
      const tag = document.createElement('div');
      tag.className = `tag${c.below ? ' below' : ''}${c.hot ? ' hot' : ''}`;
      tag.style.setProperty('--c', COLORS[i % COLORS.length]);
      tag.innerHTML = `<i class="ic"><svg viewBox="0 0 24 24">${c.icon ? ICONS[c.icon] : iconFor(c.anchor)}</svg></i><b></b><span></span>`;
      tag.addEventListener('click', () => el.dispatchEvent(new CustomEvent('part', { detail: c.part || c.obj.name.replace(/^anchor_/, '') })));
      tag.querySelector('b').textContent = c.title;
      tag.querySelector('span').textContent = c.body || '';
      tagLayer.append(tag);
      return { ...c, tag, color: COLORS[i % COLORS.length] };
    });
    layoutTags();
  }
  // root: two alike modules (the car's two LDRs) share an anchor name
  const setCalloutText = (anchor, text, root = null) => { const c = callouts.find((x) => x.anchor === anchor && (!root || x.root === root)); if (c) c.tag.querySelector('span').textContent = text; };

  function layoutTags() {
    if (!content || !callouts.length || !el.clientWidth || !el.clientHeight) return; // nothing to lay out while the 3D view is hidden
    crowd = false; layoutKey = ''; tagLayer.classList.remove('compact');
    tagLayer.classList.toggle('pills', pills);
    if (pills) return;
    callouts.forEach((c) => { c.tag.style.left = ''; c.tag.style.visibility = ''; });
    const W = el.clientWidth, H = el.clientHeight;
    const sides = { l: [], r: [] };
    for (const c of callouts) { c.p = project(c.obj); sides[c.p.x < W / 2 ? 'l' : 'r'].push(c); }
    while (sides.l.length - sides.r.length > 1) sides.r.push(sides.l.splice(sides.l.reduce((m, it, i, a) => (it.p.x > a[m].p.x ? i : m), 0), 1)[0]);
    while (sides.r.length - sides.l.length > 1) sides.l.push(sides.r.splice(sides.r.reduce((m, it, i, a) => (it.p.x < a[m].p.x ? i : m), 0), 1)[0]);
    const card = el.querySelector('#schematic');
    const top0 = W < 600 && el.classList.contains('live') ? 48 : 8; // narrow stage: the stacks start under the "Program running" badge
    const roomOf = (side) => (side === 'r' && card && !card.hidden ? card.offsetTop - 8 + 56 : H);
    // small stage (phone, TV at 960×540): name-only cards, then pills, before the cards pile up over each other and the model
    const fits = () => Object.entries(sides).every(([side, items]) => items.reduce((s, c) => s + c.tag.offsetHeight + 6, top0) <= (W < 600 ? H * 0.45 : roomOf(side) - 56));
    if (!fits()) { tagLayer.classList.add('compact'); if (!fits()) { crowd = true; tagLayer.classList.remove('compact'); tagLayer.classList.add('pills'); return; } }
    for (const [side, items] of Object.entries(sides)) {
      items.sort((a, b) => a.p.y - b.p.y);
      const room = roomOf(side); // keep right-side labels above the schematic card
      const gap = room / (items.length + 1);
      let stack = top0; // narrow stage: stack tags in the top corners so they don't cover the model
      const h = items.map((c) => c.tag.offsetHeight), tops = items.map((c, i) => gap * (i + 1) - h[i] / 2);
      // spread evenly, then push each card below the one above it, then lift the stack above the toolbar (fits() checked they all fit)
      tops.forEach((t, i) => { tops[i] = Math.max(t, stack); stack = tops[i] + h[i] + 6; });
      for (let i = items.length - 1, low = room - 56; i >= 0; i--) { tops[i] = Math.min(tops[i], low - h[i]); low = tops[i] - 6; }
      stack = top0;
      items.forEach((c, i) => {
        c.tag.dataset.side = side;
        if (W < 600) { c.tag.style.top = `${stack}px`; stack += h[i] + 6; return; }
        c.tag.style.top = `${Math.max(8, tops[i])}px`;
      });
    }
  }

  let layoutKey = '', layoutFor = null;
  const pillsOn = () => pills || crowd;
  function drawLeaders() {
    if (!el.clientWidth || !el.clientHeight) return; // hidden 3D view: no lines to draw
    const rect = el.getBoundingClientRect();
    let html = '';
    const pills = pillsOn(); // shadows the user's choice here: crowded stages draw pills too
    if (pills && callouts.some((c) => c.zone)) { // mat labels keep their size relative to the mat: smaller (to 70%) when the mat is drawn smaller
      const a = controls.target.clone().project(camera), b = controls.target.clone().add(new THREE.Vector3(0.1, 0, 0)).project(camera);
      const k = Math.min(1, Math.max(0.7, Math.abs(b.x - a.x) / 2 * el.clientWidth / 78)), v = `${(12.5 * k).toFixed(1)}px`; // 78 px per 100 mm: the default view at 1440 wide
      if (tagLayer.style.getPropertyValue('--pill') !== v) tagLayer.style.setProperty('--pill', v);
    }
    const items = pills ? callouts.map((c) => { const r = c.tag.getBoundingClientRect(); return { c, p: project(c.obj), w: r.width, h: r.height }; }) : []; // exact sizes: whole-pixel ones let neighbours touch
    const key = pills && `${camera.matrixWorld.elements.map((e) => e.toFixed(4))}|${el.clientWidth}x${el.clientHeight}|${items.map((i) => i.w.toFixed(1)).join()}`;
    if (pills && (key !== layoutKey || callouts !== layoutFor)) { // pill labels: only re-laid when the view or the labels change
      layoutKey = key; layoutFor = callouts;
      // c.zone: world corners of the printed mat zone the item lies in; its label stays inside the zone's lines
      const box = (c, w, h) => {
        if (!c.zone) return null;
        const z = c.zone.map((v) => v.clone().project(camera)), xs = z.map((q) => (q.x + 1) / 2 * el.clientWidth).sort((a, b) => a - b), ys = z.map((q) => (1 - q.y) / 2 * el.clientHeight).sort((a, b) => a - b);
        return { L0: xs[1] + 3, L1: xs[2] - w - 3, T0: ys[1] + 3, T1: ys[2] - h - 3 }; // inner box of the (perspective) zone
      };
      const placed = [], pos = new Map(), floor = Math.min(el.clientHeight - 8, ...[...el.querySelectorAll(':scope > .viewbar, :scope > .hint')].filter((x) => x.offsetParent && getComputedStyle(x).display !== 'none').map((x) => x.offsetTop - 4)); // pills stay above the hint and the view bar
      const lay = (order) => { // greedy: each label below its item, pushed down past earlier ones; one that leaves its zone takes the nearest free spot inside
        const base = placed.length, mine = new Map();
        let fails = 0;
        for (const { c, p, w, h } of order) {
          const t0 = c.below ? p.y + 2 : p.y - 14, hits = (x, y) => placed.some((o) => x < o.r && o.l < x + w && y < o.b && o.t < y + h);
          let l = Math.max(4, Math.min(el.clientWidth - w - 4, c.below ? p.x - w / 2 : p.x + 12)), t = t0;
          const drop = () => { for (let hit = true; hit;) { hit = false; for (const o of placed) if (l < o.r && o.l < l + w && t < o.b && o.t < t + h) { t = o.b + 1; hit = true; } } };
          drop();
          const zb = box(c, w, h);
          if (zb && zb.L1 >= zb.L0 && zb.T1 >= zb.T0 && (t !== t0 || l < zb.L0 || l > zb.L1 || t > zb.T1)) {
            const lc = Math.min(zb.L1, Math.max(zb.L0, l));
            let best = null;
            const inX = (x) => x >= zb.L0 && x <= zb.L1, inY = (y) => y >= Math.max(zb.T0, Math.min(zb.T1, t0)) && y <= zb.T1;
            const X = [zb.L0, zb.L1, lc, ...placed.flatMap((o) => [o.r + 1, o.l - w - 1])].filter(inX), Y = [zb.T1, ...placed.map((o) => o.b + 1)].filter(inY); // flush against the zone edges and the other labels
            for (let x = zb.L0; x <= zb.L1; x += 6) X.push(x);
            for (let y = Math.max(zb.T0, Math.min(zb.T1, t0)); y <= zb.T1; y += 4) Y.push(y);
            for (const y of Y) for (const x of X) {
              const cost = Math.abs(x - lc) + 3 * Math.abs(y - t0);
              if ((!best || cost < best[2]) && !hits(x, y)) best = [x, y, cost];
            }
            if (best) [l, t] = best; else { l = lc; t = t0; drop(); fails++; } // ponytail: no room at this zoom; stay between the side lines, clear of other labels
          } else if (zb && (zb.L1 < zb.L0 || zb.T1 < zb.T0)) fails++;
          else if (!zb && t + h > floor) { // pushed past the bottom: try right then left of the part, below then above it, the others pushing it on; no room anywhere → hide the name (its dot stays)
            const rise = () => { for (let hit = true; hit;) { hit = false; for (const o of placed) if (l < o.r && o.l < l + w && t < o.b && o.t < t + h) { t = o.t - h - 1; hit = true; } } };
            const xs = [l, Math.max(4, p.x - w - 12)];
            let ok = false;
            for (const x of xs) {
              l = x; t = t0; drop(); if (t + h <= floor) { ok = true; break; }
              t = p.y - h - 10; rise(); if (t >= 4) { ok = true; break; }
            }
            if (!ok) { mine.set(c, [l, t, w, h, true]); continue; }
          }
          placed.push({ l, r: l + w, t, b: t + h }); mine.set(c, [l, t, w, h]);
        }
        placed.length = base; // trial only: the caller keeps the best
        return { mine, fails, rects: [...mine.values()].filter((v) => !v[4]).map(([l, t, w, h]) => ({ l, r: l + w, t, b: t + h })) };
      };
      const row = (a, b) => Math.round(a.p.y / 24) - Math.round(b.p.y / 24) || a.p.x - b.p.x;
      const groups = new Map(); // zones don't share space: lay out zone by zone, each in whichever of a few orders fits all its labels
      items.forEach((i) => { const k = i.c.zone ? `${i.c.zone[0].x},${i.c.zone[0].z}` : ''; if (!groups.has(k)) groups.set(k, []); groups.get(k).push(i); });
      for (const list of groups.values()) {
        let best = null;
        for (const cmp of [(a, b) => a.p.y - b.p.y || a.p.x - b.p.x, row, (a, b) => a.p.x - b.p.x || a.p.y - b.p.y]) {
          const r = lay([...list].sort(cmp));
          if (!best || r.fails < best.fails) best = r;
          if (!best.fails) break;
        }
        placed.push(...best.rects); best.mine.forEach((v, c) => pos.set(c, v));
      }
      pos.forEach(([l, t, , , off], c) => { c.tag.style.left = `${l}px`; c.tag.style.top = `${t}px`; c.tag.style.visibility = off ? 'hidden' : ''; });
    }
    for (const { c, p } of items) if (!c.below && !c.tag.hidden) html += `<circle cx="${p.x}" cy="${p.y}" r="5.5" fill="${c.color}" class="ring"/>`;
    for (const c of callouts) {
      let on = true; for (let o = c.obj; o; o = o.parent) if (!o.visible) on = false; // a part not on screen yet (assembly hasn't brought it in): no card, no leader
      c.tag.hidden = !on;
      if (pills || !on) continue;
      const p = project(c.obj);
      const r = c.tag.getBoundingClientRect();
      const x = (c.tag.dataset.side === 'l' ? r.right : r.left) - rect.left, y = r.top + r.height / 2 - rect.top;
      if (p.behind) continue;
      html += `<path d="M${x} ${y} L${(x + p.x) / 2} ${y} L${p.x} ${p.y}" stroke="${c.color}"/>` +
        `<circle cx="${x}" cy="${y}" r="4" fill="${c.color}"/><circle cx="${p.x}" cy="${p.y}" r="5.5" fill="${c.color}" class="ring"/>`;
    }
    if (focused && !card.hidden) {
      const p = project(focused.obj), r = card.getBoundingClientRect();
      const x = r.left - rect.left + 40, y = r.bottom - rect.top;
      html += `<path d="M${x} ${y} L${x} ${y + 40} L${p.x} ${p.y}" stroke="#f59e0b"/><circle cx="${p.x}" cy="${p.y}" r="6" fill="#fff" stroke="#f59e0b" stroke-width="3"/>`;
    }
    const h = hl && (hl.isObject3D ? hl : content?.getObjectByName(hl));
    if (h) { const p = project(h); html += `<circle cx="${p.x}" cy="${p.y}" r="9" class="pulse"/>`; }
    svg.innerHTML = html;
  }
  const highlight = (name) => { hl = name; };

  // pointer: click → inspector event; press-and-hold on a button cap → 'press' events
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  let down = null, pressed = null, dragFn = null, dragging = null; // dragFn(mesh) → (ray) => void, for parts that slide (the obstacle)
  const wireEnds = new Map(); // a loose cable end you can drag (wireDrag) → its move(ray), with .drop()
  const hitAt = (e) => {
    const r = canvas.getBoundingClientRect();
    ndc.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const hit = content && ray.intersectObject(content, true).find((h) => h.object.isMesh && !(h.object.geometry instanceof THREE.TubeGeometry));
    return hit && hit.object.material.visible === false ? { ...hit, object: hit.object.parent } : hit; // hit box → the real part
  };
  canvas.addEventListener('pointerdown', (e) => {
    down = [e.clientX, e.clientY];
    const hit = hitAt(e);
    if (hit && /^(button_(cap|body|plate)|esp32_btn_(boot|en)(_cap)?|touch_pad)$/.test(hit.object.name)) {
      pressed = { root: hit.object.parent, name: hit.object.name.replace(/_cap$/, '') };
      controls.enabled = false;
      el.dispatchEvent(new CustomEvent('press', { detail: { ...pressed, down: true } }));
    } else if (hit && ((dragging = wireEnds.get(hit.object)) || (dragFn && (dragging = dragFn(hit.object))))) { controls.enabled = false; canvas.setPointerCapture(e.pointerId); canvas.style.cursor = 'grabbing'; }
  });
  canvas.addEventListener('pointermove', (e) => { if (dragging) { hitAt(e); dragging(ray.ray); } });
  addEventListener('pointerup', (e) => {
    if (pressed) { el.dispatchEvent(new CustomEvent('press', { detail: { ...pressed, down: false } })); pressed = null; controls.enabled = true; }
    if (dragging) { dragging.drop?.(); dragging = null; controls.enabled = true; canvas.style.cursor = ''; }
    if (!down || e.target !== canvas || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 4) { down = null; return; }
    down = null;
    const hit = hitAt(e);
    if (!hit) { tip.hidden = true; return; }
    const r = canvas.getBoundingClientRect();
    lastHit = hit.point.clone(); // where on the part: the ESP32 Board kit tells the 3 pins of a header column apart
    el.dispatchEvent(new CustomEvent('part', { detail: hit.object.name, bubbles: false }));
    tip.style.left = `${e.clientX - r.left + 12}px`;
    tip.style.top = `${e.clientY - r.top + 12}px`;
  });
  function showTip(html) { tip.innerHTML = html; tip.hidden = !html; }

  let hoverEvt = null; // the pointer over the canvas: the cable tray and the pin picker light what is under it
  canvas.addEventListener('pointermove', (e) => { hoverEvt = e; });
  canvas.addEventListener('pointerleave', () => { hoverEvt = null; });

  // focus: info card + flat orange ring around the part + camera fly-in; other callouts become pills
  const rings = [0xf59e0b, 0xfcd34d].map((c, i) => {
    const m = new THREE.Mesh(new THREE.RingGeometry(i ? 0.8 : 0.9, i ? 0.85 : 1, 72), new THREE.MeshBasicMaterial({ color: c, transparent: true, depthWrite: false, side: THREE.DoubleSide }));
    m.rotation.x = -Math.PI / 2; m.visible = false; m.renderOrder = 2; scene.add(m);
    return m;
  });
  function fly(target, pos, ms = 700) {
    const t0 = performance.now(), a = [controls.target.clone(), camera.position.clone()];
    fx.set('fly', () => {
      const k = Math.min(1, (performance.now() - t0) / ms), e = k < 0.5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2;
      controls.target.lerpVectors(a[0], target, e); camera.position.lerpVectors(a[1], pos, e);
      if (k === 1) fx.delete('fly');
    });
  }
  function focus(target, info) {
    const objs = target ? [].concat(target) : [], obj = objs[0];
    focused = obj ? { obj: info?.anchor || obj } : null;
    pills = pillPref || !!obj;
    card.hidden = !obj;
    rings.forEach((m) => { m.visible = !!obj; });
    tagLayer.classList.toggle('pills', pills);
    if (!obj) { fx.delete('ring'); if (home && content) fly(home.target, home.pos); requestAnimationFrame(layoutTags); return; }
    card.querySelector('h3').textContent = info.title;
    card.querySelector('.fbody').innerHTML = info.html;
    const box = new THREE.Box3();
    objs.forEach((o) => box.expandByObject(o));
    const c = box.getCenter(new THREE.Vector3()), size = box.getSize(new THREE.Vector3());
    const rx = size.x / 2 * 1.35 + 3 * MM, rz = size.z / 2 * 1.35 + 3 * MM, t0 = performance.now();
    rings.forEach((m) => m.position.set(c.x, box.max.y - Math.min(size.y, 1.2 * MM), c.z)); // around the part, at board level
    fx.set('ring', () => {
      const k = Math.min(1, (performance.now() - t0) / 400), s = (0.7 + 0.3 * k) * (1 + Math.sin(performance.now() / 300) * 0.02);
      box.makeEmpty(); objs.forEach((o) => box.expandByObject(o)); // follow a part that moves (the obstacle)
      box.getCenter(c); rings.forEach((m) => m.position.set(c.x, m.position.y, c.z));
      rings.forEach((m, i) => { m.scale.set(rx * s, rz * s, 1); m.material.opacity = 0.9 * k * (i ? 0.7 : 1); });
    });
    const dir = camera.position.clone().sub(controls.target).normalize();
    const dist = Math.max(size.length() / 2 / Math.sin(THREE.MathUtils.degToRad(camera.fov / 2)) * 2.2, controls.minDistance * 1.2);
    fly(c, c.clone().addScaledVector(dir, dist));
  }
  card.querySelector('.x').addEventListener('click', () => el.dispatchEvent(new CustomEvent('unfocus')));

  // printed artwork (silkscreen, module marking) as canvas textures on thin planes; at/size in model mm (Blender axes)
  function decals(node, list) {
    if (!node || node.userData.decals === list) return; // a different list replaces the old artwork (LED module colour)
    (node.userData.decalMeshes || []).forEach((m) => { node.remove(m); m.material.map.dispose(); m.material.dispose(); m.geometry.dispose(); });
    node.userData.decals = list; node.userData.decalMeshes = [];
    const A = (n) => { const o = node.getObjectByName(n); return o ? [o.position.x, -o.position.z] : null; }; // anchor → Blender x, y (mm)
    for (const d of list) {
      const at = typeof d.at === 'function' ? d.at(A) : d.at;
      const c = document.createElement('canvas');
      c.width = Math.round(d.size[0] * d.px); c.height = Math.round(d.size[1] * d.px);
      d.draw(c.getContext('2d'), c.width, c.height, A);
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
      const m = new THREE.Mesh(new THREE.PlaneGeometry(d.size[0], d.size[1]),
        new THREE.MeshStandardMaterial({ map: tex, transparent: true, roughness: 0.7, polygonOffset: true, polygonOffsetFactor: -2 }));
      m.position.set(at[0], at[2], -at[1]);
      if (d.face !== 'front') m.rotation.x = -Math.PI / 2; // 'front': standing on the -Y face (Blender), e.g. the servo sticker
      m.raycast = () => {};
      node.add(m); node.userData.decalMeshes.push(m);
    }
  }

  // surroundings of a sensor, level 0..100: 'soil' = soil bed over the prongs (darker when wetter), 'drops' = rain drops on the plate,
  // 'light' = a lamp beam onto the LDR. r = rect [x0, y0, x1, y1] in model mm (Blender axes), or [x, y, z] of the LDR face for 'light'.
  function wet(node, kind, level, r) {
    if (!node) return;
    let g = node.userData.wet;
    const fresh = !g;
    if (!g) {
      g = node.userData.wet = new THREE.Group();
      const [x0, y0, x1, y1] = r;
      if (kind === 'obstacle') {           // a card standing in front of the sensor (-X); r = [x, y] of the LED tips, level = distance in cm
        const card = new THREE.Mesh(new THREE.BoxGeometry(1.5, 28, 34), new THREE.MeshStandardMaterial({ roughness: 0.8 }));
        card.position.set(r[0], 14, -r[1]);
        card.add(new THREE.LineSegments(new THREE.EdgesGeometry(card.geometry), new THREE.LineBasicMaterial({ color: 0x3a3a3a })));
        g.add(card);
      } else if (kind === 'light') {
        const [x, y, z] = r, H = 30;
        const beam = new THREE.Mesh(new THREE.ConeGeometry(9, H, 32, 1, true), new THREE.MeshBasicMaterial({ color: 0xfff1b0, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
        beam.position.set(x, z + H / 2, -y);
        const bulb = new THREE.Mesh(new THREE.SphereGeometry(2.2, 16, 12), new THREE.MeshBasicMaterial({ color: 0xfff6d0, transparent: true }));
        bulb.position.set(x, z + H, -y);
        g.add(beam, bulb);
      } else if (kind === 'soil') {
        const m = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, 5, y1 - y0), new THREE.MeshStandardMaterial({ roughness: 1, transparent: true, opacity: 0.92 }));
        m.position.set((x0 + x1) / 2, 2.5, -(y0 + y1) / 2);
        g.add(m);
      } else {
        const geo = new THREE.SphereGeometry(1, 12, 8), mat = new THREE.MeshPhysicalMaterial({ color: 0xd6ecff, roughness: 0.05, transparent: true, opacity: 0.55, clearcoat: 1 });
        for (let i = 0; i < 40; i++) {
          const d = new THREE.Mesh(geo, mat), k = 0.5 + Math.random() * 0.9;
          d.scale.set(k, k * 0.45, k);
          d.position.set(x0 + Math.random() * (x1 - x0), 1.6 + k * 0.2, -(y0 + Math.random() * (y1 - y0)));
          g.add(d);
        }
      }
      g.children.forEach((c) => { c.raycast = () => {}; });
      node.add(g);
    }
    if (kind === 'obstacle') {
      g.children[0].position.x = r[0] - (r[4] ?? 1) - level * (r[3] ?? 2); // ponytail: drawn r[3] mm per cm (not to scale) so board and card fit one view
      g.children[0].material.color.set(r[2] === false ? 0x1c1c1e : 0xf4f1ea);
      if (fresh) frame(); // camera takes in the card at its starting height
    } else if (kind === 'light') { g.children[0].material.opacity = 0.32 * level / 100; g.children[1].material.opacity = 0.15 + 0.85 * level / 100; g.visible = level > 0; }
    else if (kind === 'soil') g.children[0].material.color.set(0x8a6a45).lerp(new THREE.Color(0x1a1009), level / 100);
    else g.children.forEach((d, i) => { d.visible = i < Math.round(level * 0.4); });
  }

  // 0.96" OLED: a live 128 x 64 SSD1306 picture on the active area (anchor_oled_screen). The module is turned so its header is on
  // the right: text runs along -Y (Blender) with its top toward +X. text '' = blank (off).
  function oled(root, text, invert = false, anchor = 'anchor_oled_screen') {
    const a = find(root, anchor), node = a?.parent;
    if (!node) return;
    let s = node.userData.oled;
    if (!s) {
      const c = document.createElement('canvas'); c.width = 128; c.height = 64;
      const tex = new THREE.CanvasTexture(c);
      tex.magFilter = THREE.NearestFilter; tex.colorSpace = THREE.SRGBColorSpace;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(21.7, 10.9), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2 }));
      m.position.set(a.position.x, a.position.y + 0.01, a.position.z);
      m.rotation.set(-Math.PI / 2, 0, -Math.PI / 2);
      m.raycast = () => {};
      node.add(m);
      s = node.userData.oled = { c, tex };
    }
    const g = s.c.getContext('2d'), on = text !== '';
    g.fillStyle = on && invert ? '#cfefff' : '#000'; g.fillRect(0, 0, 128, 64);
    g.fillStyle = invert ? '#000' : '#cfefff'; g.font = '8px monospace'; g.textBaseline = 'top';
    const lines = [];                                  // 6 x 8 font: 21 characters, 8 lines
    String(text).split('\n').forEach((l) => { do { lines.push(l.slice(0, 21)); l = l.slice(21); } while (l); });
    lines.slice(0, 8).forEach((l, i) => g.fillText(l, 1, i * 8));
    s.tex.needsUpdate = true;
    let view = el.querySelector('.oled-view'); // the real screen is tiny in 3D: show the same picture, big enough to read
    if (!view) { view = document.createElement('figure'); view.className = 'oled-view'; view.innerHTML = '<figcaption>OLED screen</figcaption><canvas width="128" height="64"></canvas>'; el.append(view); }
    view.querySelector('canvas').getContext('2d').drawImage(s.c, 0, 0);
    view.hidden = false;
  }

  // slide/lift a part by an offset in its own axes (local mm), animated; used for switch knobs, jumper, buttons
  function move(root, name, offset, visible = true) {
    const o = find(root, name);
    if (!o) return;
    if (!state.has(o)) state.set(o, {});
    const s = state.get(o);
    s.home ||= o.position.clone();
    const to = s.home.clone().add(new THREE.Vector3(...offset).applyQuaternion(o.quaternion)), from = o.position.clone(), t0 = performance.now();
    if (visible) o.visible = true;
    fx.set(`move:${o.uuid}`, () => {
      const k = Math.min(1, (performance.now() - t0) / 220);
      o.position.lerpVectors(from, to, 1 - (1 - k) ** 3);
      if (k === 1) { fx.delete(`move:${o.uuid}`); o.visible = visible; }
    });
  }

  // invisible, finger-sized hit boxes around small parts (header pins) so they are easy to hover and click
  const hitMat = new THREE.MeshBasicMaterial({ visible: false });
  let lastHit = null;
  /** a loose cable end to drag: a plug handle above `from`, the cable follows it; let go → onDrop(point at the height of `at`) */
  function wireDrag(from, at, color, onDrop, dupont = false, fromDir = null, solder = false) { // dupont: a jumper's black 1-pin female end (pressed onto a header pin by seat()); fromDir: the module pin's direction (a jumper's other end already sits on it)
    const fd = pinDir(from.isVector3 ? null : from, fromDir);
    from = from.isVector3 ? from : wp(from);
    const fixed = fd && !solder && dupontOn(from, fd); // solder: the lead is soldered onto the module (a motor terminal)
    if (fixed) { content.add(fixed.mesh); from = fixed.out.clone().addScaledVector(fd, -MM); }
    const up = new THREE.Vector3(0, 1, 0), plane = new THREE.Plane(up, -(at.isVector3 ? at : wp(at)).y), p = new THREE.Vector3();
    // a motor lead (solder) acts like a real one: a fixed length, it waits up beside the motor, arches over the top, pulls taut, and snaps onto its pin when close
    const target = at.isVector3 ? at : wp(at);
    const len = Math.max(70 * MM, from.distanceTo(target) * 1.3); // ponytail: one lead length per wire; real kits' leads are 10–15 cm
    const toward = target.clone().sub(from).setY(0).normalize();
    const home = solder ? from.clone().addScaledVector(toward, 20 * MM).setY(Math.max(from.y, target.y) + 18 * MM) : from.clone().addScaledVector(up, 16 * MM);
    const handle = new THREE.Mesh(unitBox, dupont ? new THREE.MeshStandardMaterial({ color: 0x161616, roughness: 0.55, emissive: 0xffb020, emissiveIntensity: 0.35 }) : new THREE.MeshStandardMaterial({ color: 0xf4f1e8, roughness: 0.5, emissive: 0xffb020, emissiveIntensity: 0.4 }));
    if (dupont) { handle.scale.set(2.5 * MM, 14 * MM, 2.5 * MM); const hit = new THREE.Mesh(unitBox, hitMat); hit.scale.set(5, 1, 5); handle.add(hit); } // a 2.5 mm housing is too thin to grab: a finger-sized box around it
    else handle.scale.set(9 * MM, 7 * MM, 9 * MM);
    handle.name = 'wire_end'; handle.castShadow = true;
    let tube = null;
    const place = (q) => {
      handle.position.copy(q);
      const end = q.clone().addScaledVector(up, (dupont ? 7 : -3) * MM), mid = from.clone().lerp(end, 0.5), out = from.clone().addScaledVector(fd || up, 6 * MM);
      const pts = [from, out, mid, end];
      mid.y = Math.max(from.y, end.y) + Math.max(10 * MM, from.distanceTo(end) * 0.25); // arches over the top
      if (solder) pts.splice(3, 0, end.clone().addScaledVector(up, 5 * MM)); // into the top of the housing
      if (tube) { content.remove(tube); tube.geometry.dispose(); }
      tube = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, 'centripetal'), 64, 0.6 * MM, 6), new THREE.MeshStandardMaterial({ color, roughness: 0.45 }));
      tube.raycast = () => {}; content.add(tube);
    };
    const move = (r) => {
      if (!r.intersectPlane(plane, p)) return;
      if (solder) {
        const v = p.clone().sub(from); if (v.length() > len) p.copy(from).addScaledVector(v.normalize(), len); // the lead is only so long: it pulls taut
        const snap = Math.hypot(p.x - target.x, p.z - target.z) < 7 * MM; // close enough: it finds the pin, like a connector does
        if (snap) p.copy(target);
        handle.material.emissive.setHex(snap ? 0x22c55e : 0xffb020); handle.material.emissiveIntensity = snap ? 0.8 : 0.35;
      }
      place(p.clone().addScaledVector(up, 8 * MM));
    };
    move.drop = () => onDrop(handle.position.clone().addScaledVector(up, -8 * MM));
    content.add(handle); place(home); wireEnds.set(handle, move); handle.children.forEach((c) => wireEnds.set(c, move));
    const key = `drag:${handle.uuid}`;
    return {
      reset() { const a = handle.position.clone(); tween(key, 280, (e) => place(a.clone().lerp(home, e))); },
      /** carry the end over `pin`, then press it straight down onto it */
      async seat(pin) {
        wireEnds.delete(handle); handle.children.forEach((c) => wireEnds.delete(c)); handle.material.emissiveIntensity = 0;
        const a = handle.position.clone(), down = pin.clone().addScaledVector(up, (dupont ? 6 : 3) * MM), over = down.clone().addScaledVector(up, 14 * MM);
        await tween(key, 320, (e) => place(a.clone().lerp(over, e)));
        await tween(key, 170, (e) => place(over.clone().lerp(down, e)));
      },
      dispose() { fx.delete(key); wireEnds.delete(handle); handle.children.forEach((c) => wireEnds.delete(c)); handle.parent?.remove(handle); fixed?.mesh.parent?.remove(fixed.mesh); tube?.parent?.remove(tube); tube?.geometry.dispose(); },
    };
  }
  // --- "Wire it yourself": pick the cable off the desk, push it into the module, carry the other end to the port ---
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0.25 : 1;
  const easeIO = (k) => (k < 0.5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2);
  const Y = new THREE.Vector3(0, 1, 0), NOROT = new THREE.Quaternion();
  /** f(eased 0…1) every frame for `ms`; resolves at the end (never, if the scene is replaced first) */
  const tween = (key, ms, f) => new Promise((done) => {
    const t0 = performance.now(); ms *= RM;
    fx.set(key, () => { const k = ms ? Math.min(1, (performance.now() - t0) / ms) : 1; f(easeIO(k)); if (k === 1) { fx.delete(key); done(); } });
  });
  /** frame these objects/points from the current viewing direction */
  function frameOn(list, dir) { // dir: look from this direction (default: the current one)
    const box = new THREE.Box3();
    list.forEach((o) => (o.isVector3 ? box.expandByPoint(o) : box.expandByObject(o)));
    const c = box.getCenter(new THREE.Vector3());
    const ask = el.querySelector('#ask'), pad = ask && !ask.hidden ? Math.min(0.5, (el.getBoundingClientRect().bottom - ask.getBoundingClientRect().top + 40) / el.clientHeight) : 0; // the question card covers the bottom (+40 px for its note): frame above it
    const v = THREE.MathUtils.degToRad(camera.fov) / 2, tv = Math.tan(v) * (1 - pad), th = Math.tan(v) * camera.aspect;
    const d = (dir || camera.position.clone().sub(controls.target)).clone().normalize();
    const camUp = Y.clone().addScaledVector(d, -d.y).normalize(), right = camUp.clone().cross(d);
    let dist = controls.minDistance; // near enough that every corner of the box fits the view (tighter than a bounding sphere)
    for (let k = 0; k < 8; k++) {
      const q = new THREE.Vector3(k & 1 ? box.max.x : box.min.x, k & 2 ? box.max.y : box.min.y, k & 4 ? box.max.z : box.min.z).sub(c);
      dist = Math.max(dist, q.dot(d) + Math.abs(q.dot(right)) * 1.06 / th, q.dot(d) + Math.abs(q.dot(camUp)) * 1.06 / tv);
    }
    const t = c.clone().addScaledVector(camUp, -pad * dist * Math.tan(v)); // aim lower, so the parts sit in the middle of the space above the card
    fly(t, t.clone().addScaledVector(d, dist), 800 * RM);
  }
  function pill(text) { // a small dark label that always faces the camera
    const c = document.createElement('canvas'); c.width = 128; c.height = 56;
    const g = c.getContext('2d');
    g.fillStyle = 'rgba(16,41,31,.9)'; // mat ink, like the lesson screens g.beginPath(); g.roundRect(4, 4, 120, 48, 24); g.fill();
    g.fillStyle = '#fff'; g.font = '600 27px Figtree, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 64, 31);
    const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace;
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map, depthTest: false, transparent: true }));
    s.scale.set(16 * MM, 7 * MM, 1); s.renderOrder = 3;
    return s;
  }
  /** the cable tray: a 2-, 3- and 4-pin JST cable on the desk in front of module `m`; clicks arrive as 'part' events named tray_jst<n> */
  function cableTray(m, sizes = [2, 3, 4]) {
    const parent = m.root.parent, b = new THREE.Box3().setFromObject(m.root), side = m.side || 1, len = 80;
    const cx = (b.min.x + b.max.x) / 2;
    let busy = false;
    const items = sizes.map((n, k) => {
      const g = makeJst(n, len), hit = new THREE.Mesh(unitBox, hitMat), tag = pill(`${n}-pin`);
      hit.scale.set(len * MM, 9 * MM, 11 * MM); hit.position.y = 3 * MM; tag.position.set(0, 11 * MM, 0);
      g.add(hit, tag); g.name = `tray_jst${n}`;
      const home = new THREE.Vector3(cx, b.min.y, b.max.z + (9 + k * 12.5) * MM); // packed close: the view above the question card is wide but short
      g.position.copy(home).add(new THREE.Vector3(side * 50 * MM, 0, 40 * MM)); // slides in from the front and the side
      g.visible = false; parent.add(g);
      return { n, g, hit, home, at: g.position.clone(), shake: 0, out: false, t0: performance.now() + k * 110 * RM };
    });
    frameOn([m.root, ...items.flatMap((it) => [-1, 1].map((sx) => it.home.clone().setX(cx + sx * len / 2 * MM)))]); // close on the module and the cables: the port comes into view once a cable is picked
    fx.set('tray', () => {
      const now = performance.now();
      let hov = null;
      if (hoverEvt && !busy) {
        const r = canvas.getBoundingClientRect();
        ndc.set((hoverEvt.clientX - r.left) / r.width * 2 - 1, -(hoverEvt.clientY - r.top) / r.height * 2 + 1);
        ray.setFromCamera(ndc, camera);
        const h = ray.intersectObjects(items.map((it) => it.hit), false)[0];
        hov = h && items.find((it) => it.hit === h.object);
      }
      if (hov) canvas.style.cursor = 'pointer'; else if (canvas.style.cursor === 'pointer') canvas.style.cursor = '';
      for (const it of items) {
        if (now < it.t0) continue;
        it.g.visible = true;
        const to = it.home.clone().addScaledVector(Y, ((it === hov ? 5 : 0) + (it.shake > now ? 7 : 0)) * MM);
        it.at.lerp(to, RM < 1 ? 1 : 0.16);
        const s = it.shake > now && RM === 1 ? Math.sin(now / 24) * 2.8 * MM * (it.shake - now) / 520 : 0;
        it.g.position.copy(it.at).add(new THREE.Vector3(s, 0, 0));
        if (it.out) it.g.scale.multiplyScalar(0.86);
        it.g.userData.plug.emissive.setHex(it.shake > now ? 0xe5483b : it === hov ? 0xffb020 : 0);
        it.g.userData.plug.emissiveIntensity = 0.45;
      }
    });
    const dispose = () => { fx.delete('tray'); if (canvas.style.cursor === 'pointer') canvas.style.cursor = ''; items.forEach((it) => it.g.parent?.remove(it.g)); };
    return {
      /** the wrong cable: it jumps, shakes and goes red, then settles back */
      wrong(n) { const it = items.find((x) => x.n === n); if (it && !busy) it.shake = performance.now() + 520; },
      /** the right cable: the others leave; resolves with where its two plugs lie ({ a: module end, b: port end }) */
      async pick(n) {
        const it = items.find((x) => x.n === n);
        if (!it || busy) return null;
        busy = true;
        for (const o of items) if (o !== it) { o.home.add(new THREE.Vector3(0, 0, 60 * MM)); o.out = true; }
        it.home.addScaledVector(Y, 6 * MM);
        await tween('trayPick', 320, () => {});
        it.g.updateMatrixWorld(true);
        const end = (sx) => it.g.localToWorld(new THREE.Vector3(sx * (len / 2 - 3.5) * MM, 2.3 * MM, 0));
        const from = { a: end(side), b: end(-side), side };
        dispose();
        return from;
      },
      dispose,
    };
  }
  /**
   * ESP32 Board kit: three labels ("Signal", "GND", "+5V") floating over the pins of header column `col`, each on a thin line down
   * to its pin; clicks arrive as 'part' events named rc_pick_<role>. Frames `mod` and the column.
   * → { wrong(role), near() → role of the label under the pointer or null, dispose() }
   */
  function pinPicker(node, col, mod) {
    const pins = rcPins(node, col);
    if (!pins) return null;
    const g = new THREE.Group(), labels = { sig: 'Signal', gnd: 'GND', '5v': '+5V' }, items = [];
    const out = pins['5v'].clone().sub(pins.sig).setY(0).normalize(); // away from the board's middle: the printed pin names stay clear
    // the labels sit side by side across the screen, in the same left-to-right order as their pins (laid out every frame, so
    // they never overlap and their lines never cross, however the board is turned), above and just outside the column
    const center = pins.gnd.clone().addScaledVector(out, 22 * MM).addScaledVector(Y, 14 * MM), GAP = 27 * MM; // 22 mm labels, 5 mm apart
    for (const [role, pin] of Object.entries(pins)) {
      const tag = pill(labels[role]), face = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: tag.material.map, transparent: true, depthTest: false }));
      face.scale.set(22 * MM, 9.6 * MM, 1); face.renderOrder = 3; face.name = `rc_pick_${role}`;
      const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints([center, pin.clone().addScaledVector(Y, 1 * MM)]), new THREE.LineBasicMaterial({ color: 0x0b1b3a, transparent: true, opacity: 0.7 }));
      line.raycast = () => {}; line.frustumCulled = false;
      g.add(face, line);
      items.push({ role, face, pin, line, at: center.clone(), shake: 0 });
    }
    let order = [...items]; // sig, gnd, 5v: a column's pins sit in a line, so the labels go this way or reversed
    const layout = () => {
      const right = new THREE.Vector3(1, 0, 0).applyQuaternion(camera.quaternion), down = new THREE.Vector3(0, -4.8 * MM, 0).applyQuaternion(camera.quaternion);
      // seen from above the column runs up the screen and its pins' screen x nearly ties: flip only when +5V is clearly (12 px) on
      // the other side of Signal, or the slightest camera drift flips the labels every frame
      const span = (pins['5v'].clone().project(camera).x - pins.sig.clone().project(camera).x) * canvas.clientWidth / 2;
      if (span > 12) order = [...items]; else if (span < -12) order = [...items].reverse();
      order.forEach((it, k) => { it.at.copy(center).addScaledVector(right, (k - 1) * GAP); it.line.geometry.attributes.position.setXYZ(0, ...it.at.clone().add(down).toArray()); it.line.geometry.attributes.position.needsUpdate = true; });
    };
    content.add(g);
    const room = [[1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1]].map((d) => center.clone().addScaledVector(new THREE.Vector3(...d), 1.6 * GAP)); // the row needs this much space whichever way it ends up
    frameOn([...Object.values(pins), pins.sig.clone().addScaledVector(out, -20 * MM), ...room], new THREE.Vector3(0, 1, 0.42).normalize()); // from nearly overhead: the ESP32 can't hide the printing
    layout();
    fx.set('pinPick', () => {
      const now = performance.now();
      let hov = null;
      if (hoverEvt) {
        const r = canvas.getBoundingClientRect();
        ndc.set((hoverEvt.clientX - r.left) / r.width * 2 - 1, -(hoverEvt.clientY - r.top) / r.height * 2 + 1);
        ray.setFromCamera(ndc, camera);
        const h = ray.intersectObjects(items.map((it) => it.face), false)[0];
        hov = h && items.find((it) => it.face === h.object);
      }
      if (hov) canvas.style.cursor = 'pointer'; else if (canvas.style.cursor === 'pointer') canvas.style.cursor = '';
      layout();
      for (const it of items) {
        const k = it.shake > now ? (it.shake - now) / 520 : 0;
        it.face.quaternion.copy(camera.quaternion); // always faces you
        it.face.position.copy(it.at).add(new THREE.Vector3(RM === 1 ? Math.sin(now / 24) * 2.5 * MM * k : 0, 0, 0));
        it.face.scale.set(22 * MM, 9.6 * MM, 1).multiplyScalar(it === hov ? 1.15 : 1);
        it.face.material.color.setHex(k ? 0xff7a6e : 0xffffff);
      }
    });
    const dispose = () => { fx.delete('pinPick'); if (canvas.style.cursor === 'pointer') canvas.style.cursor = ''; g.parent?.remove(g); };
    return {
      wrong(role) { const it = items.find((x) => x.role === role); if (it) it.shake = performance.now() + 520; },
      near() { // the label nearest the pointer on screen (ndc: the last pointer move), within 45 px
        const r = canvas.getBoundingClientRect(); let best = null, d = 45;
        for (const it of items) { const q = it.at.clone().project(camera), dd = Math.hypot((q.x - ndc.x) * r.width / 2, (q.y - ndc.y) * r.height / 2); if (dd < d) { d = dd; best = it.role; } }
        return best;
      },
      dispose,
    };
  }
  /** clones of plug blocks in one group whose origin is their centre: the group at .home with no rotation = seated */
  function plugGroup(parts, mat) {
    const g = new THREE.Group(), box = new THREE.Box3();
    parts.forEach((p) => { p.updateMatrixWorld(true); box.expandByObject(p); });
    const c = box.getCenter(new THREE.Vector3());
    for (const p of parts) {
      const q = new THREE.Mesh(p.geometry, mat || p.material);
      p.matrixWorld.decompose(q.position, q.quaternion, q.scale); q.position.sub(c);
      q.castShadow = true; q.raycast = () => {}; g.add(q);
    }
    g.position.copy(c); g.userData = { home: c, size: box.getSize(new THREE.Vector3()) };
    return g;
  }
  /**
   * module m's JST cable, loose: the module end goes into m's connector (from the tray's `from.a`, or already in), the other end
   * waits on the desk as a plug to drag (or rests above the module). onDrop(point at port height). null: m has no JST plug.
   * → { reset(), seat() → Promise (presses it into its port), dispose() }
   */
  function looseCable(m, from, onDrop) {
    const parent = m.root.parent, plugs = (end) => (m.plugs || []).filter((p) => p.userData.end === end);
    const curves = Object.values(m.wires || {}).map((w) => w.curve);
    if (!curves.length || !plugs('port').length) return null;
    const A = plugs('mod').length ? plugGroup(plugs('mod')) : null;
    const B = plugGroup(plugs('port'), new THREE.MeshStandardMaterial({ color: 0xece6d8, roughness: 0.5, emissive: 0xffb020, emissiveIntensity: 0.3 }));
    const hit = new THREE.Mesh(unitBox, hitMat); hit.scale.setScalar(16 * MM); B.add(hit); B.name = 'wire_end';
    const s0 = curves.map((c) => c.getPoint(0)), e0 = curves.map((c) => c.getPoint(1)), out0 = curves.map((c) => c.getPoint(0.04).sub(c.getPoint(0)).normalize());
    const sA = A && s0.map((p) => p.clone().sub(A.userData.home)), eB = e0.map((p) => p.clone().sub(B.userData.home));
    const tubes = curves.map((_, i) => { const t = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshStandardMaterial({ color: WIRE[i % WIRE.length], roughness: 0.45 })); t.castShadow = true; t.raycast = () => {}; return t; });
    parent.add(...tubes, B); if (A) parent.add(A);
    const at = (g, v) => v.clone().applyQuaternion(g.quaternion).add(g.position);
    const key = `loose:${B.uuid}`;
    fx.set(key, () => tubes.forEach((t, i) => { // the wires follow both plugs
      const s = A ? at(A, sA[i]) : s0[i], o = A ? out0[i].clone().applyQuaternion(A.quaternion) : out0[i], e = at(B, eB[i]);
      const s1 = s.clone().addScaledVector(o, 8 * MM), e1 = e.clone().addScaledVector(Y, 12 * MM);
      const mid = s1.clone().lerp(e1, 0.5); mid.y = Math.max(s1.y, e1.y) + Math.max(6 * MM, s.distanceTo(e) * 0.12);
      t.geometry.dispose(); t.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([s, s1, mid, e1, e], false, 'centripetal'), 40, 0.55 * MM, 6);
    }));
    // where the loose end waits: on the desk where the tray left it, or just above the module
    const deskY = new THREE.Box3().setFromObject(m.root).min.y, hB = B.userData.size.y / 2;
    const rest = from ? from.b.clone().setY(deskY + hB) : s0[0].clone().addScaledVector(Y, 16 * MM);
    const plane = new THREE.Plane(Y, -e0[0].y), p = new THREE.Vector3(), lift = 8 * MM + hB;
    const move = (r) => { if (r.intersectPlane(plane, p)) B.position.copy(p).addScaledVector(Y, lift); };
    move.drop = () => onDrop(B.position.clone().addScaledVector(Y, -lift));
    const grab = () => { wireEnds.set(B, move); B.children.forEach((c) => wireEnds.set(c, move)); };
    const ungrab = () => { wireEnds.delete(B); B.children.forEach((c) => wireEnds.delete(c)); };
    if (from) frameOn([m.root, wp(m.portPins[0]), rest]); // the picked cable's way: module, loose end and the port it goes to
    if (A && from) { // into the module: lifted off the desk, turned to face the connector, then pushed the last few mm home
      const dir = TOP_ENTRY.has(m.id) ? Y : (m.dirA || Y), near = A.userData.home.clone().addScaledVector(dir, 14 * MM);
      const q0 = new THREE.Quaternion().setFromAxisAngle(Y, from.side * Math.PI / 2), a0 = from.a.clone(), b0 = from.b.clone();
      A.position.copy(a0); A.quaternion.copy(q0); B.position.copy(b0); B.quaternion.copy(q0);
      tween(`${key}:in`, 650, (e) => {
        A.position.lerpVectors(a0, near, e).addScaledVector(Y, Math.sin(Math.PI * e) * 22 * MM); A.quaternion.slerpQuaternions(q0, NOROT, e);
        B.position.lerpVectors(b0, rest, e); B.quaternion.slerpQuaternions(q0, NOROT, e);
      }).then(() => tween(`${key}:in`, 220, (e) => A.position.lerpVectors(near, A.userData.home, e))).then(grab);
    } else { if (A) A.position.copy(A.userData.home); B.position.copy(rest); grab(); }
    return {
      reset() { const b0 = B.position.clone(); tween(`${key}:back`, 300, (e) => B.position.lerpVectors(b0, rest, e)); },
      /** glide over the port, then press straight down into it */
      async seat() {
        ungrab(); B.children.forEach((c) => { if (c.material !== hitMat) c.material.emissiveIntensity = 0; });
        const b0 = B.position.clone(), over = B.userData.home.clone().addScaledVector(Y, 14 * MM);
        await tween(`${key}:back`, 300, (e) => B.position.lerpVectors(b0, over, e));
        await tween(`${key}:back`, 180, (e) => B.position.lerpVectors(over, B.userData.home, e));
      },
      dispose() {
        ungrab(); [`${key}`, `${key}:in`, `${key}:back`].forEach((k) => fx.delete(k));
        [A, B, ...tubes].forEach((o) => o?.parent?.remove(o)); tubes.forEach((t) => t.geometry.dispose());
      },
    };
  }
  /** the pin anchor (name starting `prefix`, ending _pinN) of `node` nearest `p` seen from above, within `max` metres */
  function nearestAnchor(node, prefix, p, max) {
    let best = null, d = max;
    node.traverse((o) => { if (o.name.startsWith(prefix) && /_pin\d+$/.test(o.name)) { const q = wp(o), dd = Math.hypot(q.x - p.x, q.z - p.z); if (dd < d) { d = dd; best = o.name; } } });
    return best;
  }
  /** rc_board: the header pin nearest `p` seen from above, within `max` metres → { col, role } */
  function rcNearest(node, p, max) {
    let best = null, d = max;
    node.traverse((o) => {
      const m = o.isMesh && /^rc_board_hdr_([a-z0-9]+)$/.exec(o.name);
      if (m) for (const [role, q] of Object.entries(rcPins(node, m[1]))) { const dd = Math.hypot(q.x - p.x, q.z - p.z); if (dd < d) { d = dd; best = { col: m[1], role }; } }
    });
    for (const col of ['motor_l', 'motor_r']) for (const q of Object.values(rcPins(node, col) || {})) { const dd = Math.hypot(q.x - p.x, q.z - p.z); if (dd < d) { d = dd; best = { col, role: 'mot' }; } }
    return best;
  }
  // ESP32 Board kit lessons: modules in a row on the desk in front of the board, then one jumper wire per connection
  async function rcBench(kit, mods, frameUrl = null) { // frameUrl (the chassis): no car yet, its parts lie on the desk where they will sit on it
    const bb = new THREE.Box3().setFromObject(kit.base), out = [];
    const at = (name) => kit.base.getObjectByName(name)?.getWorldPosition(new THREE.Vector3());
    const mid = (bb.min.z + bb.max.z) / 2, rows = { 1: 0, '-1': 0 }, ledX = {}; // parts go on the board side their pins are on (or m.side), one row each
    let x = bb.min.x;
    let deck = kit.chassis && wp(kit.chassis.getObjectByName('anchor_chassis_mount')); // the car's top deck (front = +x, left = -z)
    let ghost = null; // desk: the chassis (not shown) gives the motors' corners
    if (!deck && frameUrl) {
      ghost = (await getModel(frameUrl)).clone(true); ghost.updateMatrixWorld(true);
      const a = wp(ghost.getObjectByName('anchor_chassis_mount')); deck = new THREE.Vector3(a.x, bb.min.y, a.z);
    }
    const deskMotor = async (nm, url) => { // a motor on the desk at its chassis corner, pulled 45 mm further out so the sensors and wires stay clear
      const mo = (await getModel(url)).clone(true);
      mo.position.copy(wp(ghost.getObjectByName(`anchor_chassis_motor_mount_${nm}`)));
      mo.position.z += Math.sign(mo.position.z) * 45 * MM;
      mo.rotation.y = nm[0] === 'r' ? Math.PI : 0; // gearbox toward the bumper, can toward the middle, as on the car
      kit.group.add(mo); mo.updateMatrixWorld(true);
      mo.position.y += bb.min.y - new THREE.Box3().setFromObject(mo).min.y;
      return mo;
    };
    for (const m of mods) {
      if (m.onCar) { // a motor already on the chassis; pair: the other motor on that side, wired in parallel with it
        const root = ghost ? await deskMotor(m.onCar, m.url) : kit.chassis.getObjectByName(`chassis_motor_${m.onCar}`), twin = m.pair && (ghost ? await deskMotor(m.pair, m.url) : kit.chassis.getObjectByName(`chassis_motor_${m.pair}`));
        if (twin) twistLeads(root, twin, kit.group, deck.y, [1, 2].map((k) => at(`anchor_rc_board_${m.beside}_pin${k}`)));
        out.push({ ...m, root, twin, wires: {} });
        continue;
      }
      const root = (await getModel(m.url)).clone(true);
      if (m.keep) [...root.getObjectByName(m.model).children].filter((o) => !o.name.includes(m.keep)).forEach((o) => o.removeFromParent()); // one part of a set (one LED from the bag)
      kit.group.add(root);
      const hdr = m.beside && at(`anchor_rc_board_${m.beside}`), sig = (m.legs || m.stand || m.near || m.end) && m.jumpers.find((w) => w.role === 'sig'), col = sig && at(`anchor_rc_board_hdr_${sig.col}`);
      const side = m.side || (col && col.z > mid ? 1 : -1), off = (b, mm) => (side > 0 ? bb.max.z + mm * MM - b.min.z : bb.min.z - mm * MM - b.max.z); // past that edge of the board
      if (deck && m.car) { // on the car's top deck: [x, z] mm from its centre, turned `yaw` degrees
        // the HC-SR04 stands on the deck's front edge: its face (+Y) looks forwards (+x), pins (+Z) up
        if (m.model === 'hcsr04') root.rotation.set(-Math.PI / 2, -Math.PI / 2, 0, 'YXZ'); else root.rotation.y = (m.car[2] || 0) * Math.PI / 180;
        root.updateMatrixWorld(true);
        const b = new THREE.Box3().setFromObject(root);
        root.position.set(deck.x + m.car[0] * MM - (b.min.x + b.max.x) / 2, deck.y - b.min.y, deck.z + m.car[1] * MM - (b.min.z + b.max.z) / 2);
        const via = m.route?.map(([x, z, h = 1]) => new THREE.Vector3(deck.x + x * MM, deck.y + h * MM, deck.z + z * MM)); // its wires' route over the deck
        out.push({ ...m, root, wires: {}, via, ...(m.model === 'hcsr04' && { face: new THREE.Vector3(1, 0, 0) }) }); // the HC-SR04 pings straight ahead (+x), past the car's nose
        continue;
      }
      if (hdr) { // a motor: off the board's edge right by its header (LEFT MOTOR), terminals (its back end) towards the board, as in the book
        root.rotation.y = Math.PI / 2; root.updateMatrixWorld(true);
        if (m.wheelUrl) await fitWheel(root, m.wheelUrl, kit.group); // a wheel pushed onto the shaft, so the turning is easy to see
        const b = new THREE.Box3().setFromObject(root), out2 = Math.sign(hdr.z - (bb.min.z + bb.max.z) / 2) || -1; // the side the header is on
        root.position.set(hdr.x - (b.min.x + b.max.x) / 2 + (m.shift || 0) * MM, bb.min.y - b.min.y, // shift: mm along the board edge, clear of a module beside it
           out2 < 0 ? bb.min.z - 25 * MM - b.max.z : bb.max.z + 25 * MM - b.min.z);
        out.push({ ...m, root, wires: {} });
        continue;
      }
      if (col && m.stand) { // the HC-SR04 as it sits on a desk: on its L-bracket just past its own header (D12/D13, the board's right side), facing the switch end (+x), pins down; the obstacle goes past that end
        root.rotation.set(Math.PI / 2, Math.PI / 2, 0, 'YXZ'); root.updateMatrixWorld(true); // model face (+Y) → +x, pins (+Z) → down
        const b = new THREE.Box3().setFromObject(root);
        root.position.set(col.x - (b.min.x + b.max.x) / 2, bb.min.y - b.min.y + m.stand * MM, off(b, 15 + 22 * rows[side]++)); // close to its header; the obstacle (centred on the sensor) clears the board's corner
        root.updateMatrixWorld(true);
        const pcb = new THREE.Box3().setFromObject(root.getObjectByName(`${m.model}_pcb`)), c = pcb.getCenter(new THREE.Vector3()), w = pcb.max.z - pcb.min.z;
        const back = pcb.min.x - 6.25 * MM, low = pcb.min.y - bb.min.y, T = 2.5 * MM; // the plate stands 5 mm behind the PCB (clear of its chips)
        const mat = new THREE.MeshStandardMaterial({ color: 0x24272d, roughness: 0.7 }), slab = (sx, sy, sz, px, py, pz) => {
          const s = new THREE.Mesh(unitBox, mat); s.scale.set(sx, sy, sz); s.position.set(px, py, pz); s.castShadow = true; s.raycast = () => {}; kit.group.add(s);
        };
        slab(T, pcb.max.y - pcb.min.y, w, back, c.y, c.z); // back plate: the PCB's 4 corner holes screw onto it
        for (const dz of [-1, 1]) slab(T, low, 6 * MM, back, bb.min.y + low / 2, c.z + dz * (w / 2 - 3 * MM)); // two legs; open in the middle, so the wires pass under
        for (const dz of [-1, 1]) slab(24 * MM, T, 8 * MM, back - 12 * MM, bb.min.y + T / 2, c.z + dz * (w / 2 - 4 * MM)); // two feet on the desk, behind it; the wires run between them
        out.push({ ...m, root, wires: {}, face: new THREE.Vector3(1, 0, 0) });
        continue;
      }
      if (col && m.end) { // off the board's left (USB) end, level with its column, pins turned towards the board (the buzzer, as the book draws it)
        root.rotation.y = m.pinDir?.[0] < 0 ? Math.PI : 0; root.updateMatrixWorld(true);
        const b = new THREE.Box3().setFromObject(root);
        root.position.set(bb.min.x - 25 * MM - b.max.x, bb.min.y - b.min.y, col.z - (b.min.z + b.max.z) / 2);
        out.push({ ...m, root, wires: {} });
        continue;
      }
      if (col && m.near) { // a module (the LDR): off its column's edge of the board, its socket (local +x) turned towards the board
        root.rotation.y = side * Math.PI / 2; root.updateMatrixWorld(true);
        const b = new THREE.Box3().setFromObject(root);
        root.position.set(col.x - (b.min.x + b.max.x) / 2 + (m.shift || 0) * MM, bb.min.y - b.min.y, off(b, 30 + 22 * (m.row ?? rows[side]++))); // shift / row: two sensors side by side in one row
        out.push({ ...m, root, wires: {} });
        continue;
      }
      root.updateMatrixWorld(true);
      const b = new THREE.Box3().setFromObject(root);
      if (col) { // an LED: past its column's edge of the board, legs pointing at that column; the next part on that side one row further out
        ledX[side] ??= col.x - 6 * MM - b.max.x; // LEDs on one side line up, legs level
        root.position.set(ledX[side], bb.min.y - b.min.y, off(b, 30 + 18 * rows[side]++));
        out.push({ ...m, root, wires: {} });
        continue;
      }
      root.position.set(x - b.min.x, bb.min.y - b.min.y, bb.max.z + 40 * MM - b.min.z);
      x += b.max.x - b.min.x + 25 * MM;
      out.push({ ...m, root, wires: {} });
    }
    kit.group.updateMatrixWorld(true);
    frame();
    return out;
  }
  /** two motors on one side in parallel, as the kit does it: lead n of each motor twisted together into one joint (taped),
   *  where one jumper goes on (anchor_tt_motor_join_n, on motor `a`) and runs to OUT n of that side's motor header (user, 2026-12-13) */
  function twistLeads(a, b, group, deckY, pins) {
    group.updateMatrixWorld(true);
    [[1, 0xd63a1f], [2, 0x1c1c1c]].forEach(([n, color]) => { // each motor's own red and black leads
      // the front motor is mounted mirrored, so lead n of the back motor meets the front motor's nearer terminal (its other lead number):
      // that crossing is what makes both motors turn the wheels the same way
      const ta = wp(find(a, `anchor_tt_motor_terminal_${n}`)), tb = [1, 2].map((k) => wp(find(b, `anchor_tt_motor_terminal_${k}`))).sort((p, q) => p.distanceTo(ta) - q.distanceTo(ta))[0];
      const p = pins[n - 1], j = new THREE.Vector3(p.x + (n === 1 ? -5 : 5) * MM, deckY + 2 * MM, p.z + Math.sign(p.z) * 16 * MM); // on the top deck, out past the board beside OUT n; the two joints 10 mm apart
      const below = new THREE.Vector3(j.x, (ta.y + deckY) / 2, j.z); // the leads come up through the deck under the joint
      const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.45 });
      for (const t of [ta, tb]) {
        const lead = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([t, t.clone().lerp(below, 0.5), below, j]), 24, 0.5 * MM, 6), mat);
        lead.raycast = () => {}; lead.castShadow = true; group.add(lead);
      }
      const tape = new THREE.Mesh(new THREE.CylinderGeometry(1.5 * MM, 1.5 * MM, 7 * MM, 12), new THREE.MeshStandardMaterial({ color: 0x15171a, roughness: 0.8 })); // electrical tape over the twisted joint
      tape.position.copy(j); tape.rotation.x = Math.PI / 2; tape.raycast = () => {}; group.add(tape);
      const anc = new THREE.Object3D(); anc.name = `anchor_tt_motor_join_${n}`; anc.position.copy(a.worldToLocal(j.clone().add(new THREE.Vector3(0, 1.5 * MM, 0)))); a.add(anc); // the jumper leaves the top of the joint
    });
  }
  /** one 3-pin rc_board column (local mm, pins along z): middle = GND, the pin nearer the board centre = signal, the other = +5V */
  function rcPins(node, col) {
    if (/^motor_[lr]$/.test(col)) { const p = (n) => node.getObjectByName(`anchor_rc_board_${col}_pin${n}`); return p(1) && { 1: wp(p(1)), 2: wp(p(2)) }; } // LEFT/RIGHT MOTOR: 2 pins
    const o = node.getObjectByName(`rc_board_hdr_${col}`);
    if (!o) return null;
    const c = new THREE.Box3().setFromObject(node).getCenter(new THREE.Vector3()), at = (z) => o.localToWorld(new THREE.Vector3(0, 2, z));
    const a = at(-2.54), b = at(2.54), aIn = a.distanceTo(c) < b.distanceTo(c);
    return { sig: aIn ? a : b, gnd: at(0), '5v': aIn ? b : a };
  }
  /** invisible click boxes along an LED's legs: list [{ name, tip (leg-end anchor), dir (pinDir), len (mm) }]; clicks arrive as 'part' events named `name` */
  function legTargets(list) {
    const g = new THREE.Group();
    for (const { name, tip, dir, len } of list) {
      const d = pinDir(tip, dir), holder = new THREE.Group(), box = new THREE.Mesh(unitBox, hitMat);
      holder.name = name; box.quaternion.setFromUnitVectors(UPV, d);
      box.scale.set(2.4 * MM, len * MM, 2.4 * MM); // 2.4 mm across every way (the legs are 2.54 mm apart, so the two never overlap), along the leg
      box.position.copy(wp(tip)).addScaledVector(d, -len * MM / 2);
      holder.add(box); g.add(holder);
    }
    content.add(g);
    return { dispose: () => g.parent?.remove(g) };
  }
  /** a female–female jumper: a Dupont socket over each pin and a soft arc between; grow(k) draws it 0…1.
   *  a: the module pin (its anchor), aDir: the way that pin points (default up); b: a board header pin (up, socket down on the spacer) */
  function jumper(a, b, color, aDir = null, solder = false, via = null) { // solder: a's end is soldered on (a motor terminal), no socket there; via: world points the wire is laid along
    const da = pinDir(a.isVector3 ? null : a, aDir) || UPV;
    [a, b] = [a, b].map((v) => (v.isVector3 ? v : wp(v))); // a pin position or its anchor
    const up = UPV, lift = Math.max(16 * MM, a.distanceTo(b) * 0.3);
    const sa = solder ? { mesh: null, out: a.clone().addScaledVector(da, MM) } : aDir ? dupontOn(a, da) : dupontOn(a.clone().addScaledVector(up, -MM), up, true), sb = dupontOn(b.clone().addScaledVector(up, -MM), up, true);
    const A = sa.out.clone().addScaledVector(da, -MM), B = sb.out.clone().addScaledVector(up, -MM); // the wire starts just inside each socket
    const toB = B.clone().sub(A).setY(0).normalize();
    const leave = aDir && da.y < -0.5 ? [A.clone().addScaledVector(da, 1.5 * MM), A.clone().addScaledVector(da, 2 * MM).addScaledVector(toB, 10 * MM)] // a pin pointing down (the HC-SR04): out of the socket, then low along the desk towards the board
      : aDir ? [A.clone().addScaledVector(da, 5 * MM), A.clone().addScaledVector(da, lift * 0.5).addScaledVector(up, lift * 0.5)] : [A.clone().addScaledVector(up, lift * 0.6)]; // out along the leg, then up
    const route = via?.length && [A.clone().addScaledVector(da, 4 * MM), ...via, B.clone().addScaledVector(up, 8 * MM)];
    const tight = route && route.flatMap((p, i) => { // 3 mm guide points either side of each bend: the wire turns there instead of swinging wide
      if (i === 0 || i === route.length - 1) return [p];
      const back = p.clone().sub(route[i - 1]), fwd = route[i + 1].clone().sub(p), kb = Math.min(3 * MM, back.length() / 3), kf = Math.min(3 * MM, fwd.length() / 3);
      return [p.clone().addScaledVector(back.normalize(), -kb), p, p.clone().addScaledVector(fwd.normalize(), kf)];
    });
    const curve = new THREE.CatmullRomCurve3(tight ? [A, ...tight, B] // a routed wire: out of its socket, along the route, straight down onto the pin
      : [A, ...leave, A.clone().lerp(B, 0.5).addScaledVector(up, lift), B.clone().addScaledVector(up, lift * 0.6), B], false, 'centripetal');
    const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 64, 0.6 * MM, 6), new THREE.MeshStandardMaterial({ color, roughness: 0.45 }));
    const ends = [sa.mesh, sb.mesh].filter(Boolean);
    tube.castShadow = true; tube.raycast = () => {};
    content.add(tube, ...ends);
    const n = tube.geometry.index.count;
    const grow = (k) => { tube.geometry.setDrawRange(0, Math.floor((n / 6) * k) * 6); tube.visible = k > 0; ends.forEach((e) => (e.visible = k >= 1)); };
    grow(0);
    return { grow };
  }
  function hitAreas(node, re, size = [2.4, 5, 2.4]) {
    if (!node || node.userData.hits) return;
    node.userData.hits = true;
    const geo = new THREE.BoxGeometry(...size);
    const targets = [];
    node.traverse((o) => { if (o.isMesh && re.test(o.name)) targets.push(o); }); // collect first: the boxes share the name
    for (const o of targets) {
      const h = new THREE.Mesh(geo, hitMat);
      h.name = o.name; h.position.y = size[1] / 2 - 0.5; // local mm, from just under the PCB top
      o.add(h);
    }
  }

  // USB cable that slides into the micro-USB port (along the board's USB direction)
  function usbCable(node, plugged, anchor = 'anchor_esp32_usb', yaw = 0, tipSize = [6.6, 1.9]) { // yaw turns the cable about Y: 0 = it leaves toward -z
    if (!node) return;
    let cab = node.userData.cable;
    if (!cab) {
      const a = node.getObjectByName(anchor);
      cab = new THREE.Group();
      const grey = new THREE.MeshStandardMaterial({ color: 0x2a2c31, roughness: 0.6 }), steel = new THREE.MeshStandardMaterial({ color: 0xb8bcc4, metalness: 1, roughness: 0.3 });
      const tip = new THREE.Mesh(new THREE.BoxGeometry(...tipSize, 5), steel); tip.position.set(0, 0, 2.2);
      const body = new THREE.Mesh(new THREE.BoxGeometry(10.5, 6, 14), grey); body.position.set(0, 0, -7);
      const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0, -14), new THREE.Vector3(0, 0, -26), new THREE.Vector3(0, -6, -42), new THREE.Vector3(8, -a.position.y + 1.5, -60), new THREE.Vector3(20, -a.position.y + 1.5, -90)]);
      const wire = new THREE.Mesh(new THREE.TubeGeometry(curve, 40, 1.6, 8), grey);
      cab.add(tip, body, wire);
      cab.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.raycast = () => {}; } });
      ink(cab);
      cab.position.copy(a.position); cab.rotation.y = yaw;
      cab.userData.base = a.position.clone(); cab.userData.out = new THREE.Vector3(0, 0, -16).applyAxisAngle(new THREE.Vector3(0, 1, 0), yaw);
      node.add(cab);
      node.userData.cable = cab;
    }
    const from = cab.position.clone(), to = cab.userData.base.clone().add(plugged ? new THREE.Vector3() : cab.userData.out), t0 = performance.now();
    cab.visible = true;
    fx.set(`usb:${node.uuid}`, () => {
      const k = Math.min(1, (performance.now() - t0) / 450);
      cab.position.lerpVectors(from, to, 1 - (1 - k) ** 3);
      if (k === 1) { fx.delete(`usb:${node.uuid}`); cab.visible = plugged; }
    });
  }

  // --- effects (all take the instance root so kits with two LED modules work) ----------------
  const find = (root, name) => (root || content)?.getObjectByName(name);
  function glow(root, name, on, color, anchor, size = 14) {
    on = !!on; // callers pass pin levels (0/1): three.js only hides a sprite when visible === false, so 0 would still draw the halo
    const o = find(root, name);
    if (!o?.material) return;
    let s = state.get(o);
    if (!s?.halo) { // state may already hold press()/move() data for this part
      o.material = o.material.clone();
      s = Object.assign(s || {}, { halo: halo(color ?? o.material.color) });
      s.halo.scale.setScalar(size * MM);
      s.halo.userData.fx = true;
      scene.add(s.halo);
      state.set(o, s);
    }
    const glass = o.material.userData.led, led = glass || /^leds_/.test(name); // a 5 mm LED lens: glassy epoxy (led_*) or the LED module's (leds_*)
    if (led) { // clearly dark when off; when on, a hot core, a soft wide glow, and coloured light on the board around it
      s.base ??= o.material.color.clone();
      if (s.wrote && !o.material.color.equals(s.wrote)) s.base.copy(o.material.color); // the kit recoloured the lens (Jr. colour picker): that's its colour now
      o.material.color.copy(on && color != null ? new THREE.Color(color) : s.base).multiplyScalar(on ? 0.35 : 0.42); // lit: the lens takes its light's colour (a clear lens too) and the emissive carries it, so it stays deep red, not pink
      s.wrote = o.material.color.clone();
      if (glass) { s.trans ??= o.material.transmission; o.material.transmission = on ? Math.min(s.trans, 0.15) : s.trans; } // clear glass lets the glow pass through: a lit lens has to look lit (stays >0: no shader recompile)
      if (!s.light) { s.light = new THREE.PointLight(color ?? s.base, 0, 0.14, 2); s.light.userData.fx = true; scene.add(s.light); } // stays in the scene: toggling lights would recompile shaders
      s.light.color.set(color ?? s.base); s.light.intensity = on ? 0.0007 : 0; // throws a coloured pool on the desk and board
      if (!s.bloom) { s.bloom = halo(color ?? s.base); Object.assign(s.bloom.material, { blending: THREE.NormalBlending, opacity: 0.7 }); s.bloom.visible = true; s.bloom.userData.fx = true; s.halo.add(s.bloom); s.bloom.scale.setScalar(Math.min(4, 42 * MM / s.halo.scale.x)); } // about 4 cm across at most: a row of LEDs doesn't merge into one haze
      if (!s.shine) { s.shine = halo(color ?? s.base); s.shine.material.opacity = 0.5; s.shine.visible = true; s.shine.userData.fx = true; s.halo.add(s.shine); s.shine.scale.setScalar(2); } // additive: shows on a dark board, where the tint above can't // a soft glow that tints the desk: additive light vanishes on a white desk
    }
    const lit = new THREE.Color(color ?? o.material.color);
    o.material.emissive.copy(on ? lit : new THREE.Color(0));
    o.material.emissiveIntensity = on ? (led ? 0.9 : 2.2) : 0; // LEDs stay saturated instead of washing out to pink
    s.halo.visible = on;
    if (color != null) s.halo.material.color.copy(led ? lit.clone().lerp(new THREE.Color(0xffc060), 0.35) : lit); // the die is a warm hot spot (toward white turns red pink)
    if (s.bloom && color != null) { s.bloom.material.color.copy(lit); s.shine.material.color.copy(lit); }
    s.at = find(root, anchor) || o;
    s.halo.position.copy(wp(s.at)); s.light?.position.copy(s.halo.position);
    s.halo.onBeforeRender = () => { s.halo.position.copy(wp(s.at)); s.halo.updateMatrixWorld(); s.light?.position.copy(s.halo.position); }; // follow a part that moves (assembly fly-in)
  }
  function press(root, name, isDown) {
    const o = find(root, name);
    if (!o) return;
    if (!state.has(o)) state.set(o, { y: o.position.y });
    o.position.y = state.get(o).y - (isDown ? 0.9 : 0); // local units are mm
  }
  function vibrate(root, name, on, anchor) {
    const o = find(root, name);
    if (!o) return;
    const key = `vib:${o.uuid}`, s = state.get(o) || {};
    if (!s.rings) {
      const at = wp(find(root, anchor) || o);
      s.rings = [0, 1, 2].map(() => {
        const m = new THREE.Mesh(new THREE.RingGeometry(0.9, 1, 32), new THREE.MeshBasicMaterial({ color: 0xf59e0b, transparent: true, side: THREE.DoubleSide, depthWrite: false }));
        m.rotation.x = -Math.PI / 2; m.position.copy(at); m.userData.fx = true; m.visible = false; scene.add(m);
        return m;
      });
      state.set(o, s);
    }
    s.rings.forEach((m) => { m.visible = on; });
    if (!on) { fx.delete(key); o.scale.set(1, 1, 1); return; }
    fx.set(key, (t) => {
      o.scale.y = 1 + Math.sin(t * 90) * 0.03;
      s.rings.forEach((m, i) => { const k = (t * 1.6 + i / 3) % 1; m.scale.setScalar((4 + k * 14) * MM); m.material.opacity = 0.7 * (1 - k); });
    });
  }
  // spin a shaft about its own axis (TT motor shaft lies along the node's Z); dir -1 | 0 | 1
  function spin(root, name, dir) {
    const o = find(root, name);
    if (!o) return;
    if (!dir) { fx.delete(`spin:${o.uuid}`); return; }
    fx.set(`spin:${o.uuid}`, () => { o.rotation.z += dir * 0.18; });
  }
  // wheel.glb on each chassis axle anchor, inside a pivot named chassis_wheel_<fl|fr|rl|rr> that spins about the axle
  /** a wheel pushed onto a TT motor's shaft: it rides on the shaft node that spin() turns, inner face 1 mm clear of the gearbox.
   *  parent: what root sits in (the wheel joins it while it is lined up), if anything */
  async function fitWheel(root, url, parent) {
    root.updateMatrixWorld(true);
    const sh = find(root, 'tt_motor_shaft'), w = (await getModel(url)).clone(true);
    w.quaternion.copy(sh.getWorldQuaternion(new THREE.Quaternion())); parent?.add(w); w.updateMatrixWorld(true);
    const tip = wp(root.getObjectByName('anchor_tt_motor_shaft')), o = wp(sh), ax = new THREE.Vector3(0, 0, 1).transformDirection(sh.matrixWorld);
    if (tip.clone().sub(o).dot(ax) < 0) ax.negate(); // ax: along the shaft, out of the gearbox on the shaft-tip side
    const span = (obj) => { // [min, max] of obj's mesh along ax, metres from the shaft's centre
      let lo = Infinity, hi = -Infinity; const v = new THREE.Vector3();
      obj.traverse((m) => { if (!m.isMesh) return; const ps = m.geometry.attributes.position; for (let i = 0; i < ps.count; i++) { const d = v.fromBufferAttribute(ps, i).applyMatrix4(m.matrixWorld).sub(o).dot(ax); lo = Math.min(lo, d); hi = Math.max(hi, d); } });
      return [lo, hi];
    };
    w.position.add(tip.clone().sub(wp(w.getObjectByName('anchor_wheel_hub')))); w.updateMatrixWorld(true); // hub on the shaft's axis
    w.position.addScaledVector(ax, span(root.getObjectByName('tt_motor_gearbox'))[1] + 1 * MM - span(w)[0]); // then slid out, the shaft stub in the hub
    w.updateMatrixWorld(true); sh.attach(w); root.updateMatrixWorld(true);
  }

  async function mountWheels(chassis, url, motorUrl) { // wheel.glb on the axles, tt_motor.glb on the motor mounts
    if (!url) return;
    const [src, motor] = await Promise.all([getModel(url), motorUrl && getModel(motorUrl)]);
    chassis.updateMatrixWorld(true);
    const at = (k) => chassis.getObjectByName(`anchor_chassis_${k}`) || chassis.getObjectByName(`anchor_chassis_2wd_${k}`); // 4WD or the Jr 2WD chassis
    for (const nm of motor ? ['fl', 'fr', 'rl', 'rr'] : []) {
      const a = at(`motor_mount_${nm}`);
      if (!a) continue;
      const m = motor.clone(true);
      m.name = `chassis_motor_${nm}`;
      m.position.copy(chassis.worldToLocal(wp(a)));
      m.rotation.y = nm[0] === 'r' ? Math.PI : 0; // gearbox toward the bumper, can toward the middle
      chassis.add(m);
    }
    for (const nm of ['fl', 'fr', 'rl', 'rr']) {
      const a = at(`axle_${nm}`);
      if (!a) continue;
      const pivot = new THREE.Group(), turn = new THREE.Group(), w = src.clone(true);
      pivot.name = `chassis_wheel_${nm}`;
      pivot.position.copy(chassis.worldToLocal(wp(a)));
      turn.rotation.y = nm[1] === 'r' ? Math.PI : 0; // rims face outward on both sides
      w.position.y = -32.5 * MM;                      // wheel.glb origin is on the floor; put its axle on the pivot
      turn.add(w); pivot.add(turn); chassis.add(pivot);
    }
  }

  // differential drive: a = left motor, b = right motor (-1 | 0 | 1 | 'brake'); robot front = +X
  let fence = null; // (x, z, heading) → true where the car can't go
  // the car drives by real elapsed time, in 20 ms steps (so walls still stop it), and a motor change first finishes the old move:
  // the same program draws the same path on a fast or a slow screen
  let carMove = null, leash = 0; // carMove: { group, v, w, last }; leash: the program is awake until then (ms), 0 = no program holding the car
  /** the car's true pose (what the sensors and walls see); the drawn car eases after it. Reset when something else moved the car (put back, a new kit) */
  function poseOf(g) {
    const u = g.userData, sh = u.shown;
    if (!u.pose || !sh || sh.x !== g.position.x || sh.z !== g.position.z || sh.th !== g.rotation.y) { u.pose = { x: g.position.x, z: g.position.z, th: g.rotation.y }; u.shown = { ...u.pose, t: sh?.t }; }
    return u.pose;
  }
  function advanceCar(now) {
    if (!carMove) return;
    const { group, v, w } = carMove, q = poseOf(group);
    const end = leash ? Math.min(now, leash) : now; // a program that stalled (busy page, hidden tab) can't steer: the car waits for it, a real loop never stalls
    let left = Math.min(1, Math.max(0, end - carMove.last) / 1000); carMove.last = now; // ponytail: after a hidden tab, at most 1 s of driving catches up
    while (left > 1e-6) {
      const dt = Math.min(0.02, left); left -= dt;
      const th = q.th + w * dt, x = q.x + Math.cos(th) * v * dt, z = q.z - Math.sin(th) * v * dt;
      const stop = (px, pz) => (fence ? fence(px, pz, th) : Math.hypot(px, pz) >= 0.4); // the arena's walls and blocks, else a 40 cm fence
      const stuck = fence && fence(q.x, q.z, q.th); // already touching something: any move may free it
      if (!stuck && stop(x, z)) { // bumped: scrape along the wall, turn on the spot, or back off and turn (a real bumper scrapes off the wall)
        const gx = q.x, gz = q.z, slide = !stop(x, gz) ? [x, gz] : !stop(gx, z) ? [gx, z] : null;
        if (v && slide) Object.assign(q, { th, x: slide[0], z: slide[1] });
        else if (!stop(gx, gz)) q.th = th;
        else if (w) { // back off, else sideways, until the turn fits: a corner wedged against a block scrapes free
          const c = Math.cos(th), sn = Math.sin(th);
          for (const r of [0.005, 0.012, 0.025]) {
            const m = [[-1, 0], [0, 1], [0, -1], [-1, 1], [-1, -1], [1, 1], [1, -1], [1, 0]].map(([a, b]) => [gx + (a * c - b * sn) * r, gz - (a * sn + b * c) * r]).find(([px, pz]) => !stop(px, pz));
            if (m) { Object.assign(q, { th, x: m[0], z: m[1] }); break; }
          }
        }
        continue;
      }
      Object.assign(q, { th, x, z });
    }
  }
  // The book's steering flips a wheel on and off every 20 ms; drawn as is, the car shudders. The drawing eases after the true pose
  // (90 ms, about a real chassis' sway); the program, the sensors and the walls all use the true pose, so the driving is unchanged.
  function showCar(g, now) {
    const q = poseOf(g), sh = g.userData.shown;
    const k = 1 - Math.exp(-Math.max(0, now - (sh.t ?? now)) / 1000 / 0.09); // a slow frame catches up more, so the drawing never falls far behind
    sh.t = now;
    const dth = Math.atan2(Math.sin(q.th - g.rotation.y), Math.cos(q.th - g.rotation.y));
    const d = new THREE.Vector3((q.x - g.position.x) * k, 0, (q.z - g.position.z) * k);
    g.position.add(d); controls.target.add(d); camera.position.add(d); // camera follows the robot
    g.rotation.y += dth * k;
    Object.assign(sh, { x: g.position.x, z: g.position.z, th: g.rotation.y });
    if (!carMove && Math.abs(dth) < 1e-4 && Math.hypot(q.x - g.position.x, q.z - g.position.z) < 1e-4) fx.delete('carShow'); // settled
  }
  function drive(group, a, b) {
    const now = performance.now();
    advanceCar(now);
    poseOf(group);
    const n = (x) => (typeof x === 'number' ? x : 0), v = (n(a) + n(b)) / 2 * 0.3, w = (n(b) - n(a)) * 1.4; // 30 cm/s; a 0.5 s spin ≈ 80° (the book says tune it to 90°)
    carMove = v || w ? { group, v, w, last: now } : null;
    fx.set('carShow', () => { const t = performance.now(); advanceCar(t); showCar(group, t); });
  }
  function rotate(root, name, deg) {
    const o = find(root, name);
    if (!o) return;
    const target = THREE.MathUtils.degToRad(deg);
    fx.set(`rot:${o.uuid}`, () => { o.rotation.y += (target - o.rotation.y) * 0.12; });
  }
  // signal pulses travelling along a wire (dir 1: board → module, -1: module → board)
  function pulse(wire, on, color = 0xffe08a, dir = 1) {
    if (!wire) return;
    wire.on = on; wire.dir = dir;
    if (!wire.dots) {
      wire.dots = [0, 1, 2].map(() => {
        const m = new THREE.Mesh(new THREE.SphereGeometry(0.9 * MM, 10, 8), new THREE.MeshBasicMaterial({ color }));
        m.userData.fx = true; scene.add(m); return m;
      });
      fx.set(`wire:${wire.curve.uuid}`, (t) => wire.dots.forEach((m, i) => {
        m.visible = wire.on;
        const k = (t * 0.7 + i / 3) % 1;
        m.position.copy(wire.curve.getPointAt(wire.dir > 0 ? 1 - k : k));
      }));
    }
  }

  (function loop() {
    requestAnimationFrame(loop);
    const t = performance.now() / 1000;
    fx.forEach((f) => f(t));
    controls.update();
    renderer.render(scene, camera);
    if (showTags) drawLeaders();
  })();
  resize();

  return { legTargets, lookAt: (objs) => frameOn(objs, new THREE.Vector3(0, 1, 0.35).normalize()), rcBench, rcPins, twistLeads, jumper, wireDrag, nearestAnchor, rcNearest, hitPoint: () => lastHit, load, loadKit, view, setCallouts, setCalloutText, highlight, showTip, glow, press, vibrate, rotate, spin, drive, setFence: (f) => { fence = f; }, settleCar: () => advanceCar(performance.now()), carPose: poseOf, leash: (ms) => { advanceCar(performance.now()); leash = ms ? performance.now() + ms : 0; }, /* bring the car's pose up to now, for a sensor read */ pulse, find, mountWheels,
    cableTray, looseCable, pinPicker, goHome: () => home && fly(home.target, home.pos, 800 * RM), focus, decals, usbCable, hitAreas, move, layoutTags, wet, oled, refit: (fit) => frame(fit), setHome: (t, p) => { home = { target: new THREE.Vector3(...t), pos: new THREE.Vector3(...p) }; controls.minDistance = Math.min(controls.minDistance, home.pos.distanceTo(home.target) * 0.3); view('reset'); }, // a home view of the caller's choosing (the drive arena: close on the car)
    // raw access for the build guide
    show: (obj, fit = 1.1) => setContent(obj, fit), tick: (k, f) => fx.set(k, f), untick: (k) => fx.delete(k), look: (t, p, ms) => fly(t, p, ms),
    setPills: (on) => { pills = on || pillPref; tagLayer.classList.toggle('pills', pills); if (!pills) layoutTags(); }, camera, controls, scene, setDrag: (f) => { dragFn = f; }, get ray() { return ray.ray; } };
}

// Small offscreen renderer for lesson/component card images (shares the model cache).
let thumbR = null;
/** A board as it ships, its plug-in parts seated in their sockets (same placement as loadKit). seats: [[url, anchor, yaw?]] */
export async function assembled(board, seats) {
  const [b, ...parts] = (await Promise.all([board, ...seats.map((s) => s[0])].map(getModel))).map((m) => m.clone(true));
  const g = new THREE.Group().add(b, ...parts);
  g.updateMatrixWorld(true);
  const lift = new THREE.Vector3(0, 2.5 * MM, 0); // male-header spacer sits on the socket
  parts.forEach((p, i) => { p.position.copy(wp(b.getObjectByName(seats[i][1]))).add(lift); p.rotation.y = seats[i][2] || 0; });
  return g;
}

/** Parts in a centred grid on the floor, cols across, each in a cell as big as the largest part (a level's new parts for its shelf picture). urls → Group */
export async function lineup(urls, cols = 2, gap = 10 * MM) {
  const parts = (await Promise.all(urls.map(getModel))).map((m) => m.clone(true)), g = new THREE.Group(), box = new THREE.Box3(), c = new THREE.Vector3(), s = new THREE.Vector3();
  const cell = parts.reduce((m, p) => { box.setFromObject(p).getSize(s); return Math.max(m, s.x, s.z); }, 0) + gap, rows = Math.ceil(parts.length / cols);
  parts.forEach((p, i) => { box.setFromObject(p).getCenter(c); p.position.set(((i % cols) - (cols - 1) / 2) * cell - c.x, -box.min.y, (Math.floor(i / cols) - (rows - 1) / 2) * cell - c.z); g.add(p); });
  return g;
}

/**
 * The finished robot car for the title screen: the same parts and placements as the build guide (build.js createBuild),
 * front = +x. url(id) → model url. sensor: 'ultrasonic' (obstacle project) or 'ir' (line project: two IR modules under the bumper).
 * Returns { robot, spinners, eyes }: spinners[fl|rl|fr|rr].rotation.z -= angle drives forward; eyes = markers where the sensors look from.
 * ponytail: placement numbers copied from build.js; if the car's build changes there, change it here too.
 */
export async function assembledCar(url, sensor = 'ultrasonic') {
  const ids = ['chassis', 'base', 'esp32', 'tb6612', 'battery', 'wheel', 'tt_motor', sensor];
  const [chassis, base, esp, tb, bat, wheel, motor, sens] = (await Promise.all(ids.map((id) => getModel(url(id))))).map((m) => m.clone(true));
  const gone = []; bat.traverse((o) => { if (/^battery_(lead|plug)/.test(o.name)) gone.push(o); }); gone.forEach((o) => o.removeFromParent());
  const step = (o, n) => { o.userData.step = n; return o; }; // build order for the title screen: chassis, motors, wheels, battery, base, boards, sensor
  const robot = new THREE.Group().add(step(chassis, 0)), at = (o, n) => wp(o.getObjectByName(n));
  robot.updateMatrixWorld(true);
  const top = at(chassis, 'anchor_chassis_mount'), lift = new THREE.Vector3(0, 2.5 * MM, 0);
  base.rotation.y = -Math.PI / 2; base.position.copy(top).add(new THREE.Vector3(0, 10 * MM, 0)); robot.add(step(base, 4)); // 10 mm standoffs
  robot.updateMatrixWorld(true);
  for (const [m, a] of [[esp, 'anchor_base_esp32_socket'], [tb, 'anchor_base_tb6612_socket']]) { m.rotation.y = -Math.PI / 2; m.position.copy(at(base, a)).add(lift); robot.add(step(m, m === esp ? 5 : 6)); }
  bat.rotation.y = Math.PI; bat.position.set(-92 * MM, top.y, -24.5 * MM);
  robot.add(step(bat, 3));
  const eyes = [], mark = (p) => { const e = new THREE.Object3D(); e.position.copy(p); robot.add(e); eyes.push(e); };
  if (sensor === 'ultrasonic') { // HC-SR04 upright at the front edge, transducers forward
    sens.rotation.y = Math.PI; sens.position.set(98 * MM, top.y, 0); robot.add(step(sens, 7)); robot.updateMatrixWorld(true);
    const b = new THREE.Box3().setFromObject(sens); mark(new THREE.Vector3(b.max.x, (b.min.y + b.max.y) / 2, 0));
  } else { // two IR modules flat under the bottom deck, LEDs 12 mm past the front edge, left (D36) then right (D35)
    const deckUnder = new THREE.Box3().setFromObject(chassis.getObjectByName('chassis_plate_bottom')).min.y;
    [-28, 28].forEach((z) => {
      const m = sens.clone(true), c0 = new THREE.Box3().setFromObject(m).getCenter(new THREE.Vector3());
      m.quaternion.setFromUnitVectors(wp(m.getObjectByName('anchor_ir_ir_led')).sub(c0).setY(0).normalize(), new THREE.Vector3(1, 0, 0));
      robot.add(step(m, 7)); m.updateMatrixWorld(true);
      const b = new THREE.Box3().setFromObject(m), c = b.getCenter(new THREE.Vector3());
      m.position.set(140 * MM - b.max.x, deckUnder - b.max.y, z * MM - c.z); m.updateMatrixWorld(true);
      mark(at(m, 'anchor_ir_ir_led'));
    });
  }
  const spinners = {};
  for (const m of ['fl', 'rl', 'fr', 'rr']) {
    const mo = motor.clone(true);
    mo.position.copy(at(chassis, `anchor_chassis_motor_mount_${m}`)); mo.rotation.y = m[0] === 'r' ? Math.PI : 0; robot.add(step(mo, 1));
    const holder = new THREE.Group(), spinner = new THREE.Group(), turn = new THREE.Group(), w = wheel.clone(true);
    holder.position.copy(at(chassis, `anchor_chassis_axle_${m}`)); turn.rotation.y = m[1] === 'r' ? Math.PI : 0; w.position.y = -32.5 * MM;
    turn.add(w); spinner.add(turn); holder.add(spinner); robot.add(step(holder, 2)); spinners[m] = spinner;
  }
  robot.traverse((o) => { // same materials as on the stage: clear acrylic plates, glassy LEDs
    if (!o.isMesh) return;
    o.castShadow = true;
    if (/^acrylic/.test(o.material?.name)) o.material = glass(o.material);
    seeThrough(o);
  });
  robot.updateMatrixWorld(true);
  return { robot, spinners, eyes };
}

/**
 * PNG data URL of a model url, or of an Object3D (e.g. assembled()). Default 232×148 (cards); the launcher backdrop
 * asks for a bigger one. fit > 1 leaves a margin so the whole board shows; 0.95 crops tight for small cards.
 */
export async function thumbnail(url, w = 232, h = 148, fit = 0.95) {
  const src = typeof url === 'string' ? await getModel(url) : url;
  if (!thumbR) {
    thumbR = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
    thumbR.toneMapping = THREE.NeutralToneMapping;
    thumbR.scene = new THREE.Scene();
    thumbR.scene.environment = new THREE.PMREMGenerator(thumbR).fromScene(new RoomEnvironment(), 0.04).texture;
  }
  thumbR.setSize(w, h, false);
  const scene = thumbR.scene, obj = src.clone(true);
  scene.add(obj);
  const box = new THREE.Box3().setFromObject(obj), c = box.getCenter(new THREE.Vector3());
  const r = box.getSize(new THREE.Vector3()).length() / 2;
  const cam = new THREE.PerspectiveCamera(30, w / h, r / 50, r * 20);
  cam.position.copy(c).add(new THREE.Vector3(0.5, 0.9, 0.7).normalize().multiplyScalar(r / Math.sin(THREE.MathUtils.degToRad(15)) * fit));
  cam.lookAt(c);
  thumbR.render(scene, cam);
  scene.remove(obj);
  return thumbR.domElement.toDataURL('image/png');
}
