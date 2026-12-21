// Signed-out title screen in "attract mode", like a console cycling its demos: one per subject, all on a maker's cutting mat in 3D.
//   Robotics: the robot car builds itself in the kit's order, then runs a Level 3 mission (the obstacle run and the line follower take turns).
//     Obstacle run: ultrasonic car in the block maze, real sonar (arena.js) — under 20 cm it turns right.
//     Line follower: two IR sensors under the bumper on the tape track — the sensor that sees the tape steers.
//   Block coding: the script snaps together block by block, then the cat runs it (repeat 10: move 10 steps, turn 15°; say Hello!).
//   AI & ML: labelled cat and dog pictures go into their trays (examples), then the model guesses new ones and sorts them.
// Clicking the demo, or a line of the headline, plays it again with sound. attract(root) returns { boost, brake } for the sign-in screen.
import { sfx } from './sfx.js';

const blk = (cls, text, r, i) => `<p class="${cls}" style="--i:${i}"${r ? ` data-r="${r}"` : ''}>${text}</p>`;
/** a C block (forever, repeat, if/else): [label, inner blocks] pairs, one per mouth */
const cBlk = (i, ...mouths) => `<div class="c" style="--i:${i}">${mouths.map(([label, inner]) => `<p>${label}</p><div>${inner}</div>`).join('')}</div>`;
const ROBOT_HAT = blk('hat', 'When the program starts', '', 0);
const MISSIONS = [
  { id: 'obstacle', name: 'Obstacle run', arena: 'obstacle', sensor: 'ultrasonic',
    hud: `<div><dt>Distance</dt><dd data-k="cm">–</dd></div><div class="two"><dt>Doing</dt><dd data-k="act">–</dd></div>
      <div class="wide"><dt>Sonar echo</dt><dd><span class="lg-bar"><i data-k="bar"></i></span></dd></div>`,
    code: ROBOT_HAT + cBlk(1, ['Forever', blk('mo', 'Measure the distance', 'ping', 2) + blk('mo', 'If it is under 20 cm, turn right', 'turn', 3) + blk('mo', 'Otherwise, drive forward', 'fwd', 4)]) },
  { id: 'line', name: 'Line follower', arena: 'line', sensor: 'ir',
    hud: `<div><dt>Left IR</dt><dd data-k="l">0</dd></div><div><dt>Right IR</dt><dd data-k="r">0</dd></div><div><dt>Lap time</dt><dd data-k="time">0.0 s</dd></div>
      <div class="wide"><dt>Doing</dt><dd data-k="act">–</dd></div>`,
    code: ROBOT_HAT + cBlk(1, ['Forever', blk('mo', 'If both sensors read 0, drive straight', 'fwd', 2) + blk('mo', 'If the left one reads 1, turn left', 'left', 3)
      + blk('mo', 'If the right one reads 1, turn right', 'right', 4) + blk('mo', 'If both read 1, stop', 'stop', 5)]) },
];
const CHANNELS = ['Robotics', 'Block coding', 'AI & ML'];
/** the words under the headline, for the demo on screen (close to each subject's card on the launcher) */
const BLURBS = [
  'Build real robot kits in 3D, part by part. Wire every pin, code the ESP32 with blocks or C++, then test-drive your car in the arena.',
  'Snap colourful blocks together to make a cat move, talk and dance. Learn motion, looks, sounds and events one lesson at a time. No kit needed.',
  'Teach a computer with your own examples. Train a model to tell cats from dogs, test how sure it is, then use it in your projects.',
];
const SHOW_FOR = 14000; // ms per demo before the reel switches
const STEPS = ['Fit the chassis', 'Fit the motors', 'Fit the wheels', 'Fit the battery box', 'Fit the board base', 'Plug in the ESP32', 'Plug in the motor driver', 'Fit the sensor'];
const GAP = 0.36, FLY = 0.5, POP = 0.35; // s between build steps, s per part's flight, s to come apart
const easeOut = (t) => 1 - (1 - t) ** 3, snapIn = (t) => 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2; // snapIn overshoots a little: the part clicks down
const clamp01 = (t) => Math.max(0, Math.min(1, t));
const MAT = 0x1f6e52; // cutting-mat green

// block coding: the launcher's Scratch card, run by the cat. One step on the mat ≈ 3.2 mm (the 480-step stage ≈ 1.5 m).
const SCRIPT = ['when ⚑ clicked', 'repeat (10)', 'move (10) steps', 'turn ↻ (15) degrees', 'say (Hello!) for (2) seconds'];
const CODE_SCRIPT = blk('hat', SCRIPT[0], 'flag', 0) + cBlk(1, [SCRIPT[1], blk('mo', SCRIPT[2], 'move', 2) + blk('mo', SCRIPT[3], 'turn', 3)]) + blk('lo', SCRIPT[4], 'say', 4);
const STEP_M = 0.0032, SNAP_GAP = 0.32, RUN_AT = SNAP_GAP * SCRIPT.length + 0.5, MOVE_T = 0.22, TURN_T = 0.16, SAY_T = 2;
const RUN_T = 10 * (MOVE_T + TURN_T) + SAY_T;

// AI & ML: the AI book's loop, Examples → Learn → Guess, with its cat and dog drawings (ai-common.js)
const EXAMPLES = [['cat', 0], ['dog', 0], ['cat', 1], ['dog', 1], ['cat', 2], ['dog', 2]];
const TESTS = [['cat', 3, 96], ['dog', 3, 93], ['cat', 'fold', 61], ['dog', 4, 89], ['cat', 4, 95], ['dog', 5, 91]]; // the folded-ear cat is a hard one
const EX_AT = (i) => 0.3 + i * 0.42, LEARN_AT = 3.0, GUESS_AT = 4.1, GUESS_GAP = 1.8;
const LOOK = 0.4, DECIDE = 0.75, THINK = 1.35, LAND = 0.45; // a test picture: rises for LOOK s, the meter swings for DECIDE s, it leaves at THINK s and lands LAND s later
const CODE_AI = blk('hat', 'When a picture comes in', 'in', 0) + blk('ml', 'Ask the model: cat or dog?', 'ask', 1)
  + cBlk(2, ['If it says cat', blk('mo', 'Put it in the Cat tray', 'cat', 3)], ['Otherwise', blk('mo', 'Put it in the Dog tray', 'dog', 4)]);

export const SCENE = `<div class="lg-arena" aria-hidden="true">
  <canvas class="lg-3d"></canvas>
  <div class="lg-ruler lg-rx">${Array.from({ length: 96 }, (_, i) => `<i>${i}</i>`).join('')}</div>
  <div class="lg-ruler lg-ry">${Array.from({ length: 54 }, (_, i) => `<i>${i}</i>`).join('')}</div>
  <div class="lg-pins"></div>
  <div class="lg-cards">
    <section class="lg-hud">
      <div class="lg-step"><b data-m="n"></b><p><small data-m="of"></small><strong data-m="step"></strong></p></div>
      <header><i></i><b data-m="name"></b><span data-m="place"></span></header>
      <ol class="lg-reel">${CHANNELS.map((c) => `<li>${c.replace('&', '&amp;')}</li>`).join('')}</ol>
      <dl data-m="hud"></dl>
      <p class="lg-tip">Click the demo to play it again</p>
    </section>
    <div class="lg-code" data-m="code"></div>
  </div>
</div>`;

export function attract(root) {
  const ctl = { boostUntil: 0, brakeUntil: 0 };
  run(root, ctl).catch((e) => { console.warn('Title demo off:', e); root.querySelector('.lg-arena')?.remove(); }); // no WebGL: just the words
  return { boost: () => { ctl.boostUntil = performance.now() + 1300; }, brake: () => { ctl.brakeUntil = performance.now() + 900; } };
}

async function run(root, ctl) {
  const [THREE, { RoomEnvironment }, { ARENAS, buildArena, sonar, blocked, carPoints }, { assembledCar, getModel }, art] = await Promise.all([
    import('three'), import('three/addons/environments/RoomEnvironment.js'), import('./arena.js'), import('./stage.js'), import('./ai-common.js')]);
  const el = root.querySelector('.lg-arena'), canvas = el?.querySelector('.lg-3d');
  if (!canvas?.isConnected) return; // signed in before the demo loaded
  const r = new THREE.WebGLRenderer({ canvas, antialias: true });
  r.toneMapping = THREE.NeutralToneMapping; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap;
  const scene = new THREE.Scene(), pm = new THREE.PMREMGenerator(r);
  scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; scene.background = new THREE.Color(MAT);
  scene.add(cuttingMat(THREE, r));
  const sun = new THREE.DirectionalLight(0xfff4e0, 1.9); // follows the action, so a small shadow box stays sharp
  sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); sun.shadow.bias = -0.0004;
  Object.assign(sun.shadow.camera, { left: -0.7, right: 0.7, top: 0.7, bottom: -0.7, near: 0.5, far: 6 });
  scene.add(sun, sun.target);
  const cam = new THREE.PerspectiveCamera(30, 1, 0.03, 30), OFF = new THREE.Vector3(0.42, 0.92, 0.78).setLength(1.7), look = new THREE.Vector3();
  const floor = (x, z) => new THREE.Vector3(x, 0, z), UP = new THREE.Vector3(0, 1, 0);
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // the screen's right on the mat: demos lay out along it, so they face the camera
  const RIGHT = new THREE.Vector3(OFF.z, 0, -OFF.x).normalize(), FACE = Math.atan2(-RIGHT.z, RIGHT.x);

  // labels that follow a point in 3D (the cat's speech bubble, the trays' names)
  const pinsEl = el.querySelector('.lg-pins'), pv = new THREE.Vector3();
  let pins = [];
  const pin = (cls, at) => { const p = document.createElement('span'); p.className = `lg-pin ${cls}`; pinsEl.append(p); pins.push({ el: p, at }); return p; };

  // ---- Robotics: build the car, then drive the mission ----
  const build = (sim, now, apart = false, loud = false) => {
    if (!sim.parts || still) return;
    const n = {};
    for (const p of sim.parts) {
      const k = (n[p.step] = (n[p.step] ?? -1) + 1), a = Math.random() * Math.PI * 2;
      p.delay = p.step * GAP + k * 0.07; p.in = false;
      p.away.copy(p.home).add(new THREE.Vector3(Math.cos(a) * 0.11, 0.08 + p.step * 0.016 + Math.random() * 0.04, Math.sin(a) * 0.11)); // low enough to stay in frame
      p.qa.setFromEuler(new THREE.Euler((Math.random() - 0.5) * 1.6, (Math.random() - 0.5) * 2.4, (Math.random() - 0.5) * 1.6)).multiply(p.q);
    }
    sim.build = { t0: now, apart, loud };
    if (loud) sfx.pop();
  };
  const place = (p, s) => { p.o.position.lerpVectors(p.away, p.home, s); p.o.quaternion.slerpQuaternions(p.qa, p.q, Math.min(1, s)); };
  /** moves the parts for this frame; returns the build step for the card, or null once the car is whole */
  const tick = (sim, now) => {
    const b = sim.build;
    if (!b) return null;
    let t = (now - b.t0) / 1000;
    if (b.home && !b.moved && t >= POP) { b.moved = true; sim.reset(); } // rescued from a wedge: the parts, apart, fly back to the start
    if (b.apart) { if (t < POP) { const s = 1 - easeOut(t / POP); sim.parts.forEach((p) => place(p, s)); return { n: '', of: '', label: 'Taking it apart' }; } t -= POP + 0.2; }
    let doing = null;
    for (const p of sim.parts) {
      const u = (t - p.delay) / FLY;
      place(p, u <= 0 ? 0 : u >= 1 ? 1 : snapIn(u));
      if (u < 1) doing ??= { n: p.step + 1, of: `of ${STEPS.length}`, label: STEPS[p.step], count: sim.count[p.step] };
      else if (!p.in) { p.in = true; if (b.loud) sfx.snap(p.step); }
    }
    if (!doing) { sim.build = null; ctl.boostUntil = now + 1100; if (b.loud) sfx.rev(); } // whole again: it pulls away
    return doing;
  };
  const sims = MISSIONS.map((m) => {
    const A = ARENAS[m.arena], arena = buildArena(A);
    arena.traverse((o) => {
      if (!o.isMesh) return;
      if (o.material.map) o.visible = false; // the cutting mat is the floor
      else if (o.material.color?.getHex() === 0xd6e1f5) { o.material = o.material.clone(); o.material.color.set(0xe8ede4); } // foam-board walls
    });
    const car = new THREE.Group(), sim = { A, arena, car, spin: null, fx: null, half: { cx: 0, cz: 0, hx: 0.1, hz: 0.07 }, v: 0, read: {} };
    arena.visible = car.visible = false; scene.add(arena, car);
    assembledCar((id) => `/models/${id}.glb`, m.sensor).then(({ robot, spinners, eyes }) => {
      const box = new THREE.Box3().setFromObject(robot), c = box.getCenter(new THREE.Vector3()), s = box.getSize(new THREE.Vector3());
      robot.position.set(-c.x, -box.min.y, -c.z); car.add(robot); sim.spin = spinners;
      sim.half = { cx: 0, cz: 0, hx: s.x / 2, hz: s.z / 2 };
      sim.fx = m.sensor === 'ultrasonic' ? sonarCone(THREE, eyes[0]) : irSpots(THREE, robot, eyes, box.min.y);
      sim.parts = robot.children.filter((o) => o.userData.step != null).sort((a, b) => a.userData.step - b.userData.step)
        .map((o) => ({ o, step: o.userData.step, home: o.position.clone(), q: o.quaternion.clone(), away: new THREE.Vector3(), qa: new THREE.Quaternion() }));
      sim.count = STEPS.map((_, i) => sim.parts.filter((p) => p.step === i).length);
      if (cur === robotics && robotics.sim === sim) build(sim, performance.now());
    }).catch((e) => console.warn('Title demo car:', e));
    sim.step = m.id === 'obstacle' ? obstacleStep(sim, sonar, blocked, carPoints) : lineStep(sim, A);
    return sim;
  });
  let turn = -1;
  const robotics = {
    enter(now, loud, again) {
      if (!again) turn = (turn + 1) % sims.length;
      const s = (this.sim = sims[turn]), m = MISSIONS[turn];
      sims.forEach((x) => { x.arena.visible = x.car.visible = x === s; });
      if (!again) s.reset?.();
      build(s, now, again, loud);
      Object.assign(this, { name: m.name, place: s.A.title, hud: m.hud, code: m.code, hit: s.car });
    },
    hide() { sims.forEach((x) => { x.arena.visible = x.car.visible = false; }); },
    frame(dt, now) {
      const s = this.sim;
      if (s.stuck && !s.build && s.parts) { s.stuck = false; build(s, now, true, false); s.build.home = true; } // wedged in a pocket: come apart, rebuild at the start
      const step = tick(s, now), { wl, wr, hud } = s.step(still ? 0 : dt, now, !!step || now < ctl.brakeUntil, now < ctl.boostUntil), p = s.pose();
      s.car.position.set(p.x, 0, p.z); s.car.rotation.y = p.th;
      if (s.spin) { const R = 0.0325; s.spin.fl.rotation.z -= (wl * dt) / R; s.spin.rl.rotation.z -= (wl * dt) / R; s.spin.fr.rotation.z -= (wr * dt) / R; s.spin.rr.rotation.z -= (wr * dt) / R; }
      s.fx?.(s.read, now, !step);
      if (step) Object.assign(hud, { act: 'Building', row: '', ping: false });
      return { focus: floor(p.x, p.z).add(floor(Math.cos(p.th), -Math.sin(p.th)).multiplyScalar(0.08)), hud, on: [hud.row, hud.ping && 'ping'], step };
    },
  };

  // ---- Block coding: the script snaps together, then the cat runs it ----
  const catWrap = new THREE.Group(), catBody = new THREE.Group(), head = new THREE.Object3D();
  catWrap.add(catBody); catWrap.visible = false; scene.add(catWrap);
  getModel('/models/cat.glb').then((g) => {
    const c = g.clone(true), box = new THREE.Box3().setFromObject(c), s = box.getSize(new THREE.Vector3()), k = 0.15 / s.y, mid = box.getCenter(new THREE.Vector3());
    c.scale.setScalar(k); c.position.set(-mid.x * k, -box.min.y * k, -mid.z * k);
    c.traverse((o) => { if (o.isMesh) o.castShadow = true; });
    catBody.add(c); head.position.set(0.04, 0.165, 0); catBody.add(head);
  }).catch((e) => console.warn('Title demo cat:', e));
  // paw prints: where the cat has walked, the oldest fading out
  const paws = Array.from({ length: 48 }, () => {
    const m = new THREE.Mesh(new THREE.CircleGeometry(0.0065, 16), new THREE.MeshBasicMaterial({ color: 0xf2f5ef, transparent: true, opacity: 0, depthWrite: false }));
    m.rotation.x = -Math.PI / 2; m.position.y = 0.0006; m.raycast = () => {}; scene.add(m); return m;
  });
  let paw = 0;
  const stepPaw = (x, z, th) => {
    const m = paws[paw++ % paws.length], side = paw % 2 ? 1 : -1;
    m.position.set(x + Math.sin(th) * 0.012 * side, 0.0006, z + Math.cos(th) * 0.012 * side); m.material.opacity = 0.55; m.visible = true;
  };
  const fadePaws = (dt) => paws.forEach((m) => { m.material.opacity = Math.max(0, m.material.opacity - dt * 0.05); });
  const coding = {
    name: 'Cat script', place: 'Sprite', hit: catWrap, code: CODE_SCRIPT,
    hud: `<div><dt>x</dt><dd data-k="x">0</dd></div><div><dt>y</dt><dd data-k="y">0</dd></div><div><dt>direction</dt><dd data-k="dir">90</dd></div>
      <div class="wide"><dt>Doing</dt><dd data-k="act">–</dd></div>`,
    enter(now, loud) {
      Object.assign(this, { t0: now, loud, snapped: still ? SCRIPT.length : 0, x: -0.08, z: 0.06, th: 0, lastRun: -1 });
      catWrap.visible = true; paws.forEach((m) => { m.material.opacity = 0; m.visible = true; }); this.walked = 0;
      this.say = pin('lg-say', () => head.getWorldPosition(pv)); this.say.textContent = 'Hello!';
    },
    hide() { catWrap.visible = false; paws.forEach((m) => { m.visible = false; }); },
    frame(dt, now) {
      const t = (now - this.t0) / 1000;
      fadePaws(dt);
      while (this.snapped < SCRIPT.length && t > this.snapped * SNAP_GAP + 0.3) { if (this.loud) sfx.snap(this.snapped * 2); this.snapped++; } // the CSS drop lands
      let act = 'Snapping blocks together', on = [], step = null, saying = still;
      if (t < RUN_AT && !still) { const k = Math.min(SCRIPT.length - 1, Math.floor(t / SNAP_GAP)); step = { n: k + 1, of: `of ${SCRIPT.length} blocks`, label: SCRIPT[k] }; }
      else if (!still) {
        const tr = t - RUN_AT, run = Math.floor(tr / RUN_T), c = tr - run * RUN_T;
        if (run !== this.lastRun) { this.lastRun = run; if (this.loud && run === 0) sfx.start(); }
        if (c < 10 * (MOVE_T + TURN_T)) {
          const i = c % (MOVE_T + TURN_T);
          if (i < MOVE_T) { act = 'Moving 10 steps'; on = ['move']; this.x += Math.cos(this.th) * (10 * STEP_M / MOVE_T) * dt; this.z -= Math.sin(this.th) * (10 * STEP_M / MOVE_T) * dt; if ((this.walked += (10 * STEP_M / MOVE_T) * dt) > 0.022) { this.walked = 0; stepPaw(this.x, this.z, this.th); } }
          else { act = 'Turning 15 degrees'; on = ['turn']; this.th -= ((15 * Math.PI) / 180 / TURN_T) * dt; } // ↻ is clockwise seen from above
          if (c < 0.3) on.push('flag');
        } else { act = 'Saying Hello!'; on = ['say']; saying = true; }
        const hop = on[0] === 'move' ? Math.abs(Math.sin((c / MOVE_T) * Math.PI)) : 0;
        catBody.position.y = hop * 0.008; catBody.rotation.z = on[0] === 'move' ? Math.sin((c / MOVE_T) * Math.PI * 2) * 0.05 : 0;
      }
      this.say.classList.toggle('on', saying);
      catWrap.position.set(this.x, 0, this.z); catWrap.rotation.y = this.th;
      const dir = Math.round(((((90 - (this.th * 180) / Math.PI) + 180) % 360) + 360) % 360 - 180);
      return { focus: floor(this.x, this.z), zoom: 0.95, on, step, hud: { x: String(Math.round(this.x / STEP_M)), y: String(Math.round(-this.z / STEP_M)), dir: String(dir === -180 ? 180 : dir), act } };
    },
  };

  // ---- AI & ML: examples into labelled trays, then the model guesses new pictures ----
  const aiG = new THREE.Group(); aiG.rotation.y = FACE; aiG.position.set(0, 0, 0.05); aiG.visible = false; scene.add(aiG);
  const TRAY = { cat: new THREE.Vector3(-0.14, 0, 0), dog: new THREE.Vector3(0.14, 0, 0) }, STACK = new THREE.Vector3(0, 0, 0.17), HOVER = new THREE.Vector3(0, 0.13, 0.08);
  const trays = {};
  for (const [kind, at] of Object.entries(TRAY)) {
    const m = new THREE.MeshStandardMaterial({ color: kind === 'cat' ? 0xfb923c : 0xd6a35c, roughness: 0.6 }), t = new THREE.Group(); trays[kind] = t;
    [[0.14, 0.006, 0.14, 0, 0.003, 0], [0.14, 0.02, 0.008, 0, 0.01, -0.066], [0.14, 0.02, 0.008, 0, 0.01, 0.066], [0.008, 0.02, 0.14, -0.066, 0.01, 0], [0.008, 0.02, 0.14, 0.066, 0.01, 0]]
      .forEach(([w, h, d, x, y, z]) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; t.add(b); });
    t.position.copy(at); aiG.add(t);
  }
  const white = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.7 });
  const cards = [...EXAMPLES, ...TESTS].map(([kind, k, sure], i) => {
    const pic = k === 'fold' ? art.cat('#d6d3d1', true) : art.pic(kind, k), top = new THREE.MeshStandardMaterial({ map: cardTex(THREE, pic), roughness: 0.6, emissive: 0xffd459, emissiveIntensity: 0 }); // glows as the model learns from it
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.0025, 0.075), [white, white, top, white, white, white]);
    mesh.castShadow = true; aiG.add(mesh);
    return { kind, sure, mesh, top, test: i >= EXAMPLES.length, j: i - EXAMPLES.length, i };
  });
  const inTray = { cat: 0, dog: 0 };
  cards.forEach((c) => { c.slot = inTray[c.kind]++; c.yaw = (Math.random() - 0.5) * 0.4; });
  const cv = new THREE.Vector3();
  /** where card c is t seconds into the demo; returns its phase */
  const cardAt = (c, t) => {
    const m = c.mesh, stack = cv.copy(STACK).setY(0.0025 * (cards.length - 1 - c.i) + 0.00125), tray = TRAY[c.kind].clone().setY(0.008 + c.slot * 0.003);
    const s = c.test ? GUESS_AT + c.j * GUESS_GAP : EX_AT(c.i), fly = (a, b, u, h) => { m.position.lerpVectors(a, b, easeOut(u)).y += Math.sin(Math.PI * u) * h; };
    m.rotation.set(0, 0, 0);
    if (t < s) { m.position.copy(stack); return 'stack'; }
    c.landAt = c.test ? s + THINK + LAND : s + LAND;
    if (!c.test) { const u = (t - s) / LAND; if (u < 1) { fly(stack, tray, u, 0.07); m.rotation.x = Math.sin(Math.PI * u) * 0.5; m.rotation.z = Math.sin(Math.PI * u) * 0.35; return 'fly'; } }
    else {
      const u1 = (t - s) / LOOK, u2 = (t - s - THINK) / LAND;
      if (u1 < 1) { fly(stack, HOVER, u1, 0.02); m.rotation.x = easeOut(u1) * 0.95; return 'rise'; }
      if (u2 < 0) { m.position.copy(HOVER).y += Math.sin(t * 4) * 0.003; m.rotation.x = 0.95; return 'think'; } // tilted up to the camera while the model looks
      if (u2 < 1) { fly(HOVER, tray, u2, 0.04); m.rotation.x = 0.95 * (1 - easeOut(u2)); return 'fly'; }
    }
    const a = (t - c.landAt) / 0.3; // lands with a little bounce
    m.position.copy(tray); if (a < 1) m.position.y += Math.sin(Math.PI * a) * 0.012 * (1 - a); m.rotation.y = c.yaw; return 'in';
  };
  const aiFocus = new THREE.Vector3();
  const ai = {
    name: 'Cat or dog?', place: 'Image model', hit: aiG, code: CODE_AI, for: (GUESS_AT + TESTS.length * GUESS_GAP + 1.6) * 1000,
    hud: `<div><dt>Examples</dt><dd data-k="ex">0 of 6</dd></div><div><dt>Guess</dt><dd data-k="guess">–</dd></div><div><dt>Sure</dt><dd data-k="sure">–</dd></div>
      <div class="wide"><dt>Doing</dt><dd data-k="act">–</dd></div><div class="wide"><dt>How sure the model is</dt><dd><span class="lg-bar"><i data-k="bar"></i></span></dd></div>`,
    enter(now, loud) {
      Object.assign(this, { t0: now, loud, heard: new Set() });
      aiG.visible = true;
      this.tags = Object.entries(TRAY).map(([kind, at]) => [kind, pin('lg-tray', () => aiG.localToWorld(pv.copy(at).setY(0).setZ(0.085)))]);
      this.tag = pin('lg-guess', () => aiG.localToWorld(pv.copy(HOVER).setY(HOVER.y + 0.06)));
      this.tag.innerHTML = '<b data-g="name">Cat</b> <span data-g="pct">50%</span><span class="lg-split"><small>Cat</small><span><i></i></span><small>Dog</small></span>';
      this.g = { name: this.tag.querySelector('[data-g=name]'), pct: this.tag.querySelector('[data-g=pct]'), cat: this.tag.querySelector('.lg-split i') };
    },
    hide() { aiG.visible = false; },
    frame(dt, now) {
      const t = still ? 99 : (now - this.t0) / 1000, n = { cat: 0, dog: 0 };
      let ex = 0, live = null, flying = null;
      for (const c of cards) {
        const ph = cardAt(c, t);
        if (ph === 'in') { n[c.kind]++; if (!c.test) ex++; if (this.loud && !this.heard.has(c.i)) { this.heard.add(c.i); sfx.card(); } }
        if (c.test && (ph === 'think' || ph === 'rise')) live = c;
        if (c.test && ph === 'fly') flying = c;
      }
      this.tags.forEach(([kind, p]) => { p.innerHTML = `<b>${kind === 'cat' ? 'Cat' : 'Dog'}</b> ${n[kind]}`; });
      // learning: a glow runs through the sorted examples, one note higher for each
      const lt = t - LEARN_AT;
      for (const c of cards) if (!c.test) {
        const g = clamp01(1 - Math.abs(lt - 0.1 - c.i * 0.15) / 0.2);
        c.top.emissiveIntensity = g * 0.55; c.mesh.position.y += g * 0.01;
        if (g > 0.9 && this.loud && !this.heard.has(`l${c.i}`)) { this.heard.add(`l${c.i}`); sfx.learn(c.i); }
      }
      for (const [kind, tr] of Object.entries(trays)) { // a tray gives a little when a picture lands in it
        let a = 1; for (const c of cards) if (c.kind === kind && c.landAt <= t) a = Math.min(a, (t - c.landAt) / 0.25);
        tr.scale.setScalar(1 + Math.sin(Math.PI * a) * 0.05);
      }
      // deciding: the meter starts at 50/50, swings (wider for a hard picture) and settles on the model's answer
      const look = live ? t - (GUESS_AT + live.j * GUESS_GAP) - LOOK : -1, thinking = !!live && look > 0, decided = thinking && look >= DECIDE;
      let cat = 50;
      if (thinking) {
        const u = clamp01(look / DECIDE), goal = live.kind === 'cat' ? live.sure : 100 - live.sure;
        cat = Math.min(97, Math.max(3, 50 + (goal - 50) * easeOut(u) + Math.sin(u * Math.PI * 3) * (8 + (100 - live.sure) * 0.8) * (1 - u)));
      } else if (flying) cat = flying.kind === 'cat' ? flying.sure : 100 - flying.sure;
      const shown = thinking ? live : flying, lead = cat >= 50 ? 'Cat' : 'Dog', pct = Math.round(Math.max(cat, 100 - cat));
      this.tag.classList.toggle('on', thinking); this.tag.classList.toggle('sure', decided);
      if (thinking) { this.g.name.textContent = lead; this.g.pct.textContent = `${pct}%`; this.g.cat.style.width = `${cat}%`; }
      if (decided && this.loud && !this.heard.has(`g${live.j}`)) { this.heard.add(`g${live.j}`); sfx.ping(); }
      const learning = t < GUESS_AT, step = t < LEARN_AT ? { n: 1, of: 'of 3', label: 'Show it examples', count: EXAMPLES.length } : learning ? { n: 2, of: 'of 3', label: 'Let it learn' }
        : { n: 3, of: 'of 3', label: 'Let it guess new pictures' };
      const act = t < LEARN_AT ? 'Sorting the examples' : learning ? 'Learning from 6 examples' : t > GUESS_AT + TESTS.length * GUESS_GAP ? 'All sorted'
        : decided ? (live.sure < 70 ? 'Not so sure: a hard one' : `Sure it's a ${lead.toLowerCase()}`) : thinking ? 'Deciding: cat or dog?' : 'Sorting';
      return { focus: aiG.localToWorld(aiFocus.set(0.05, 0.03, 0.04)), zoom: 0.9, step, done: t > GUESS_AT + TESTS.length * GUESS_GAP + 1.2,
        on: thinking ? ['ask'] : flying ? [flying.kind] : live ? ['in'] : [],
        hud: { ex: `${ex} of ${EXAMPLES.length}`, guess: shown ? lead : '–', sure: shown ? `${pct}%` : '–', bar: `${shown ? pct : 0}%`, act } };
    },
  };

  // ---- the reel: one demo at a time, the headline line for it lit ----
  const shows = [robotics, coding, ai], lines = [...root.querySelectorAll('[data-ch]')], blurb = root.querySelector('.lg-title p'), reel = [...el.querySelectorAll('.lg-reel li')];
  const hudEl = el.querySelector('[data-m="hud"]'), codeEl = el.querySelector('[data-m="code"]'), stepEl = el.querySelector('.lg-step'), M = (k) => el.querySelector(`[data-m="${k}"]`);
  let at = 0, cur = null, shownAt = 0, k = {}, rows = {}, swap = 0;
  const off = new THREE.Vector3(), aim = { x: 0, y: 0 }, lean = { x: 0, y: 0 }, ray = new THREE.Raycaster();
  const show = (i, loud = false) => {
    const again = cur === shows[i] && loud;
    clearTimeout(swap); swap = 0; el.classList.remove('lg-switch'); // a click wins over a channel change already on its way
    cur?.hide(); pinsEl.replaceChildren(); pins = [];
    at = i; cur = shows[i]; shownAt = performance.now();
    cur.enter(shownAt, loud, again);
    M('name').textContent = cur.name; M('place').textContent = cur.place;
    hudEl.innerHTML = cur.hud; codeEl.innerHTML = cur.code; codeEl.classList.toggle('lg-snap', cur === coding && !still);
    k = Object.fromEntries([...hudEl.querySelectorAll('[data-k]')].map((e) => [e.dataset.k, e]));
    rows = Object.fromEntries([...codeEl.querySelectorAll('[data-r]')].map((e) => [e.dataset.r, e]));
    reel.forEach((li, j) => li.toggleAttribute('aria-current', j === i));
    lines.forEach((l, j) => l.classList.toggle('on', j === i));
    if (blurb && blurb.dataset.ch !== String(i)) { blurb.dataset.ch = i; blurb.textContent = `${BLURBS[i]} Every lesson you finish earns XP.`; blurb.classList.remove('lg-new'); void blurb.offsetWidth; blurb.classList.add('lg-new'); }
    el.dataset.show = ['robotics', 'coding', 'ai'][i];
    if (!again) { const f = cur.frame(0, shownAt); cam.position.copy(OFF).multiplyScalar(f.zoom ?? 1).add(f.focus); look.copy(f.focus); } // cut, don't fly across the room
  };
  el.style.setProperty('--reel', `${SHOW_FOR}ms`);

  // the camera leans toward the pointer; clicking the demo plays it again with sound. The page's text sits over the canvas, so listen on the root.
  const onDemo = (e) => {
    if (root.dataset.step !== 'title' || e.target.closest?.('button, a, input, label, form, [data-ch]')) return false;
    const b = canvas.getBoundingClientRect(), x = ((e.clientX - b.left) / b.width) * 2 - 1, y = -((e.clientY - b.top) / b.height) * 2 + 1;
    if (Math.abs(x) > 1 || Math.abs(y) > 1) return false;
    ray.setFromCamera({ x, y }, cam);
    return ray.intersectObject(cur.hit, true).some((h) => h.object.material?.blending !== THREE.AdditiveBlending); // not the sonar cone or IR glow
  };
  root.addEventListener('pointermove', (e) => {
    aim.x = (e.clientX / innerWidth) * 2 - 1; aim.y = (e.clientY / innerHeight) * 2 - 1;
    root.style.cursor = e.pointerType === 'mouse' && onDemo(e) ? 'pointer' : '';
  });
  root.addEventListener('pointerdown', (e) => {
    const line = e.target.closest?.('[data-ch]');
    if (line && root.dataset.step === 'title') show(+line.dataset.ch, true);
    else if (onDemo(e) && !(cur === robotics && robotics.sim.build)) { root.style.cursor = ''; show(at, true); }
  });
  show(0);

  let last = performance.now(), shown = 0;
  const frame = (now) => {
    if (!root.isConnected) { r.dispose(); pm.dispose(); r.forceContextLoss(); return; } // signed in: free the GPU
    requestAnimationFrame(frame);
    const w = canvas.clientWidth, h = canvas.clientHeight, pr = Math.min(devicePixelRatio, 2, Math.sqrt(2.8e6 / Math.max(1, w * h))); // cap the pixels on big screens
    if (w && (canvas.width !== Math.round(w * pr) || canvas.height !== Math.round(h * pr))) {
      r.setPixelRatio(pr); r.setSize(w, h, false); cam.aspect = w / h;
      const wide = w > 760 && w > h; // the demo sits right of the headline on a wide screen, above it on a narrow or upright one (style.css matches)
      cam.setViewOffset(w, h, wide ? -(w > 1180 ? 0.14 : 0.08) * w : 0, wide ? 0.06 * h : 0.12 * h, w, h); cam.updateProjectionMatrix();
    }
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    const out = cur.frame(dt, now);
    if (!still && !swap && (now - shownAt > (cur.for ?? SHOW_FOR) || out.done)) { // channel change: wipe, swap mid-wipe
      el.classList.remove('lg-switch'); void el.offsetWidth; el.classList.add('lg-switch');
      swap = setTimeout(() => { swap = 0; show((at + 1) % shows.length); el.classList.add('lg-switch'); }, 260);
    }
    lean.x += (aim.x - lean.x) * Math.min(1, dt * 2.5); lean.y += (aim.y - lean.y) * Math.min(1, dt * 2.5);
    off.copy(OFF).multiplyScalar(out.zoom ?? 1).applyAxisAngle(UP, still ? 0 : -lean.x * 0.28); off.y += still ? 0 : lean.y * 0.16;
    cam.position.lerp(out.focus.clone().add(off), Math.min(1, dt * 2)); look.lerp(out.focus, Math.min(1, dt * 3)); cam.lookAt(look);
    sun.position.copy(out.focus).add(floor(0.6, 0.4).setY(3)); sun.target.position.copy(out.focus);
    if (!still || now - shownAt < 4000) r.render(scene, cam); // reduced motion: draw while the models come in, then hold
    for (const p of pins) { p.at(); pv.project(cam); p.el.style.translate = `${((pv.x + 1) / 2) * w}px ${((1 - pv.y) / 2) * h}px`; }
    if (now - shown > 90) { // HUD at ~11 fps is plenty
      shown = now;
      for (const [key, val] of Object.entries(out.hud)) if (k[key]) { if (key === 'bar') k.bar.style.width = val; else k[key].textContent = val; }
      Object.entries(rows).forEach(([key, row]) => row.classList.toggle('on', out.on.includes(key)));
      stepEl.hidden = !out.step;
      if (out.step) { M('n').textContent = out.step.n; M('of').textContent = out.step.of; M('step').textContent = out.step.label + (out.step.count > 1 ? ` ×${out.step.count}` : ''); }
    }
  };
  requestAnimationFrame(frame);
}

/** the floor: a green self-healing cutting mat, lines every 1 cm, stronger every 5 and 10 cm, and the 45° guide */
function cuttingMat(THREE, r) {
  const S = 1024, c = document.createElement('canvas'); c.width = c.height = S;
  const g = c.getContext('2d'), px = S / 50; // one tile is 50 cm
  g.fillStyle = '#1f6e52'; g.fillRect(0, 0, S, S);
  for (let i = 0; i < 50; i++) {
    g.fillStyle = i % 5 ? 'rgba(242,245,239,.11)' : 'rgba(242,245,239,.3)';
    const lw = i % 10 === 0 ? 3 : i % 5 === 0 ? 2 : 1;
    g.fillRect(i * px, 0, lw, S); g.fillRect(0, i * px, S, lw);
  }
  g.strokeStyle = 'rgba(242,245,239,.14)'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, S); g.lineTo(S, 0); g.stroke();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace; tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(16, 16); tex.anisotropy = r.capabilities.getMaxAnisotropy();
  const m = new THREE.Mesh(new THREE.PlaneGeometry(8, 8), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.92 }));
  m.rotation.x = -Math.PI / 2; m.receiveShadow = true; m.raycast = () => {};
  return m;
}

/** a white picture card's face: one of the AI book's drawings (an svg string) */
function cardTex(THREE, svg) {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const img = new Image();
  img.onload = () => { g.drawImage(img, 28, 28, 200, 200); tex.needsUpdate = true; };
  img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" '))}`;
  return tex;
}

/** obstacle project: drive forward; when the echo is under 20 cm, turn right on the spot until the way is clear */
export function obstacleStep(sim, sonar, blocked, carPoints) {
  const p = { x: -0.6, z: -0.2, th: 0.3 };
  let mode = 'drive', turnFor = 0, escape = 0, backFor = 0, fwdFor = 0, mark = null;
  sim.pose = () => p;
  sim.reset = () => { Object.assign(p, { x: -0.6, z: -0.2, th: 0.3 }); mode = 'drive'; sim.v = 0; escape = 0; backFor = 0; fwdFor = 0; mark = null; sim.stuck = false; }; // each showing starts at the same spot
  return (dt, now, braking, boost) => {
    const { hx, hz } = sim.half, cm = Math.round(sonar(p.x + Math.cos(p.th) * hx, p.z - Math.sin(p.th) * hx, p.th, sim.A));
    sim.read.cm = cm;
    const target = braking ? 0 : (boost ? 2 : 1) * 0.26;
    sim.v += (target - sim.v) * Math.min(1, dt * (braking ? 9 : 4));
    let wl = 0, wr = 0, jam = false;
    if (mode === 'drive') {
      if (cm < 20) { mode = 'turn'; turnFor = 0.45 + Math.random() * 0.55; }
      else {
        const nx = p.x + Math.cos(p.th) * sim.v * dt, nz = p.z - Math.sin(p.th) * sim.v * dt;
        if (blocked(carPoints({ x: nx, z: nz, th: p.th }, sim.half), sim.A)) { mode = 'turn'; turnFor = 0.5; backFor = 0.4; } else { p.x = nx; p.z = nz; wl = wr = sim.v; } // a block beside the car the sonar can't see: back off before turning
      }
    }
    if (mode === 'turn') { // spin right on the spot: left wheels forward, right wheels back
      const w = braking ? 0 : 1.7 * (boost ? 1.6 : 1);
      turnFor -= dt;
      const spin = (dir) => { const th = p.th + dir * w * dt; if (blocked(carPoints({ ...p, th }, sim.half), sim.A)) return false; p.th = th; wl = -dir * w * hz; wr = dir * w * hz; return true; };
      const nudge = (v) => { const nx = p.x + Math.cos(p.th) * v * dt, nz = p.z - Math.sin(p.th) * v * dt; if (blocked(carPoints({ ...p, x: nx, z: nz }, sim.half), sim.A)) return false; p.x = nx; p.z = nz; wl = wr = v; return true; };
      if (backFor > 0) { backFor -= dt; if (!nudge(-0.12)) backFor = 0; }
      else if (escape > 0) { escape -= dt; if (!spin(1) || cm >= 45) escape = 0; } // committed to turning left out of a pocket, until it's clear
      else if (!spin(-1) && (jam = true) && (fwdFor > 0 || !nudge(-0.12))) { // a corner would swing into something and it can't back off (a wall behind):
        if (cm > 8 && nudge(0.08)) fwdFor = 0.25; else { fwdFor = 0; escape = 2.5; } // edge forward, trying the turn each frame, until there's room; boxed in, turn left a moment
      }
      fwdFor = Math.max(0, fwdFor - dt);
      if (turnFor <= 0 && (cm >= 45 || (jam && cm >= 25))) mode = 'drive'; // turn until there is room to drive, not just past the 20 cm line; if it can't turn, a clear 25 cm will do
    }
    // ponytail: a safety net, not a planner. Under 12 cm and under a radian of turning in 2.5 s (rocking in a pocket) counts as stuck,
    // and the demo takes the car apart and rebuilds it at the start. Spinning to look for a way out is progress. The maze has gaps
    // narrower than the car, so a reactive "turn right when close" program can still wedge now and then, as a real one would.
    if (!mark || braking) mark = { x: p.x, z: p.z, th: p.th, t: now };
    else if (now - mark.t > 2500) { sim.stuck = Math.hypot(p.x - mark.x, p.z - mark.z) < 0.12 && Math.abs(p.th - mark.th) < 1; mark = { x: p.x, z: p.z, th: p.th, t: now }; }
    const turning = mode === 'turn' && !braking;
    return { wl, wr, hud: { cm: `${cm} cm`, act: braking ? 'Stopped' : turning ? 'Turning right' : 'Driving forward', bar: `${Math.max(4, 100 - Math.min(100, cm))}%`,
      row: braking ? '' : turning ? 'turn' : 'fwd', ping: !braking && Math.floor(now / 300) % 2 === 0 } };
  };
}

/** line project: the car rides the tape; whichever IR sensor drifts over it reads 1 and steers that way */
export function lineStep(sim, A) {
  const P = A.track.pts, cum = [0];
  P.forEach(([x, z], i) => { const [x1, z1] = P[(i + 1) % P.length]; cum.push(cum[i] + Math.hypot(x1 - x, z1 - z)); });
  const L = cum[P.length];
  const at = (d) => {
    d = ((d % L) + L) % L;
    let i = 0; while (cum[i + 1] < d) i++;
    const t = (d - cum[i]) / (cum[i + 1] - cum[i] || 1), [x0, z0] = P[i], [x1, z1] = P[(i + 1) % P.length];
    return [x0 + (x1 - x0) * t, z0 + (z1 - z0) * t];
  };
  const heading = (d) => { const [xa, za] = at(d - 0.03), [xb, zb] = at(d + 0.03); return Math.atan2(-(zb - za), xb - xa); }; // forward = (cos th, -sin th)
  let d = 0.2, lapAt = performance.now();
  sim.pose = () => { const [x, z] = at(d); return { x, z, th: heading(d) }; };
  sim.reset = () => { lapAt = performance.now(); }; // the lap clock only runs while this mission is on screen
  return (dt, now, braking, boost) => {
    let turn = heading(d + 0.07) - heading(d); turn = Math.atan2(Math.sin(turn), Math.cos(turn)); // + = the tape bends left
    const target = braking ? 0 : (boost ? 2 : 1) * 0.3 * (1 - Math.min(0.4, Math.abs(turn) * 1.4));
    sim.v += (target - sim.v) * Math.min(1, dt * (braking ? 9 : 3));
    d += sim.v * dt;
    if (d >= L) { d -= L; lapAt = now; }
    const l = !braking && turn > 0.1 ? 1 : 0, rr = !braking && turn < -0.1 ? 1 : 0, k = Math.max(-0.6, Math.min(0.6, turn * 2.5));
    sim.read.l = l; sim.read.r = rr;
    return { wl: sim.v * (1 - k), wr: sim.v * (1 + k), hud: { l: String(l), r: String(rr), time: `${((now - lapAt) / 1000).toFixed(1)} s`,
      act: braking ? 'Stopped' : l ? 'Turning left' : rr ? 'Turning right' : 'Driving straight', row: braking ? '' : l ? 'left' : rr ? 'right' : 'fwd' } };
  };
}

/** the HC-SR04's listening cone (±15°), stretched to the echo, red when something is closer than 20 cm */
function sonarCone(THREE, eye) {
  const geo = new THREE.ConeGeometry(Math.tan(Math.PI / 12), 1, 32, 1, true).translate(0, -0.5, 0).rotateZ(Math.PI / 2); // apex at the sensor, opening along +x
  const mat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.18, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
  const cone = new THREE.Mesh(geo, mat); eye.add(cone);
  return (read, now, on) => {
    cone.visible = on;
    const near = read.cm < 20;
    cone.scale.setScalar(Math.max(0.03, Math.min(1.2, (read.cm || 0) / 100)));
    mat.color.set(near ? 0xff4d4d : 0xffffff);
    mat.opacity = (near ? 0.34 : 0.16) + (Math.floor(now / 300) % 2 ? 0 : 0.08); // pulses with each ping
  };
}

/** a glow on the floor under each IR sensor: bright while it reads 1 (over the tape) */
function irSpots(THREE, robot, eyes, floorY) {
  const spots = eyes.map((eye) => {
    const mat = new THREE.MeshBasicMaterial({ color: 0xff5a5a, transparent: true, opacity: 0.3, depthWrite: false, blending: THREE.AdditiveBlending });
    const spot = new THREE.Mesh(new THREE.CircleGeometry(0.022, 24), mat);
    spot.rotation.x = -Math.PI / 2; spot.position.set(eye.position.x, floorY + 0.0015, eye.position.z); robot.add(spot);
    return [spot, mat];
  });
  return (read, now, shown) => [read.l, read.r].forEach((on, i) => { const [spot, mat] = spots[i]; spot.visible = shown; mat.opacity = on ? 1 : 0.45; spot.scale.setScalar(on ? 1.8 : 1); });
}
