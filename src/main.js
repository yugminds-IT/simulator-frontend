import { Box3, Plane, Vector3 } from 'three';
import '@fontsource/barlow-condensed/500.css';
import '@fontsource/barlow-condensed/600.css';
import '@fontsource/barlow-condensed/700.css';
import '@fontsource/jetbrains-mono/400.css';
import '@fontsource-variable/bricolage-grotesque';
import '@fontsource-variable/figtree';
import './style.css';
import { PARTS, PART_LABELS, steps, RC_LESSONS, rcSteps, JR_PORT, moduleName, portName, withBattery, partGroup, PART_GROUPS, JR_LESSONS, JR_BUILD, JR_PARTS, JR_PART_GROUPS, JR_BOX, RC_BOX, KIT_SHORT, JR_INFO, JR_NOTE, JR_INVERTED, jrName, jrSteps, jrWithBattery, cablePins, RC_PARTS, RC_PART_GROUPS, RC_NOTE, RC_MOTOR_HDR, RC_MOTOR_NO } from './kit.js';
import { renderBlocks, toCpp, cppWithLines, run, usedPins as blockPins } from './blocks.js';
import { createMonitor } from './serial.js';
import { renderScratchHome, scratchIds, scratchStates } from './scratch.js';
import { stepsDone } from './scratch-chapter.js';
import { renderChapter1, CH1_STEPS, fixCh1Goals } from './scratch-ch1.js';
import { renderChapter2, CH2_STEPS } from './scratch-ch2.js';
import { renderChapter3, CH3_STEPS } from './scratch-ch3.js';
import { renderChapter4, CH4_STEPS } from './scratch-ch4.js';
import { renderChapter5, CH5_STEPS } from './scratch-ch5.js';
import { renderChapter6, CH6_STEPS } from './scratch-ch6.js';
import { renderChapter7, CH7_STEPS } from './scratch-ch7.js';
import { renderChapter8, CH8_STEPS } from './scratch-ch8.js';
import { renderChapter9, CH9_STEPS } from './scratch-ch9.js';
import { renderAiHome, aiIds, aiStates, aiList } from './ai.js';
import { renderAiChapter1 } from './ai-ch1.js';
import { renderAiChapter2 } from './ai-ch2.js';
import { renderAiChapter3 } from './ai-ch3.js';
import { renderAiChapter4 } from './ai-ch4.js';
import { renderAiChapter5 } from './ai-ch5.js';
import { renderAiChapter6 } from './ai-ch6.js';
import { renderAiChapter7 } from './ai-ch7.js';
import { renderAiChapter8 } from './ai-ch8.js';
import { renderAiChapter9 } from './ai-ch9.js';
import { renderAiChapter10 } from './ai-ch10.js';
import { LEVELS, levelParts, levelLessons, allLessons, partLevel, BADGE, head } from './levels.js';
import { lessonStates, lockWhy } from './lesson-index.js';
import { createObstacleRig, OBSTACLES, reading } from './obstacle.js';
import { createLampRig, LAMP_MAX } from './lamp.js';
import { createPlantRig } from './plant.js';
import { createIrRig, IR_THINGS, IR_MAX } from './irrig.js';
import { createLineRig, lineSensors, lineStep } from './line.js';
import { ARENAS, COURSE_OF, makeTorch, seesTorch, TORCH, buildArena, makeTrail, inStop, gateAt, frontMarker, carFrame, carPoints, blocked, sonar as sonarCm, onTape, sensorsAt, drawMap, makeBeam } from './arena.js';
import { flowSvg, flowActive } from './flow.js';
import { PIN_INFO, PART_INFO, GPIO_PIN, PIN_GPIO, TAG_NOTE, ESP32_DECALS, ESP32_SCHEMATIC, RC_SCHEMATIC } from './esp32.js';
import { PART_SCHEMATICS } from './schematics.js';
import { PORTS, buildOf, chassisOf } from './kit.js';
import { signIn, bookOfHash, canOpen, decorate, notice, isStaff, session, dashHref, api } from './access.js';
import { renderAdmin, renderTeach } from './dashboard.js';
import { renderLauncher, kitItems, bookItems, codingItems, jrItems, rcItems, aiItems, renderBookHub, renderKitHub, renderSubjects } from './launcher.js';
import { levelOf, badgesOf } from './home.js';
import { sfx, muted, setMuted } from './sfx.js';
import { createAssembly, JR_PROCEDURE } from './assemble.js';
import { portHint, whyLine, portFromNode, rcHint, rcWhy } from './wiring.js';
import { bestTime } from './handson.js';
import { BASE_PART, PORT_DOC, PORT_PIN_ROLE, BASE_DECALS, portMap } from './base.js';
import { TB_PIN, TB_GPIO, GPIO_TB, TB_DECALS, bridge, bridgeText } from './tb6612.js';
import { SENSORS, LOGO, sensorKey, ttp223, dht11Frame, echoUs, usToCm, servoPulseMs, jrBoard, ldrAt, roomLux, adcCounts, rcBoard, rcBattery, rcDrawMa, cellVolts, RC_CELL_MAH, RC_MOTOR, PART_DECALS, RC_TOP, RC_BOT, rcPin, RC_NOTE as RC_PIN_NOTE, rcPinKind } from './sensors.js';
const sensorDecals = (node, id, tint) => {
  node?.traverse((o) => { if (/_solder$/.test(o.name)) o.visible = false; }); // solder jumpers start open
  const d = SENSORS[id].decals;
  return LOGO.decode().catch(() => {}).then(() => stage.decals(node, typeof d === 'function' ? d(tint) : d));
};

const $ = (s) => document.querySelector(s);
/** line icons for buttons and labels: ic('play') → inline SVG that takes the text colour */
const ICON = {
  drop: 'M12 3.5c3.6 4.5 6 7.9 6 10.8a6 6 0 0 1-12 0c0-2.9 2.4-6.3 6-10.8z', // a water drop
  hand: 'M8 13V5.5a1.5 1.5 0 0 1 3 0V12M11 11V4.5a1.5 1.5 0 0 1 3 0V12M14 11.5V6a1.5 1.5 0 0 1 3 0v7.5c0 4-2.5 7.5-6.5 7.5S5 18 4 15l-1.3-3.4a1.5 1.5 0 0 1 2.7-1.2L8 14',
  press: 'M4 5h16v14H4zM12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7z', // a push button seen from above
  touch: 'M12 10a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM7.8 7.8a6 6 0 0 0 0 8.4M16.2 7.8a6 6 0 0 1 0 8.4M5 5a10 10 0 0 0 0 14M19 5a10 10 0 0 1 0 14',
  clap: 'M3 12h3l2.5-6 3.5 12 3-9 2 3h4',
  mic: 'M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21',
  ping: 'M5 19a10 10 0 0 1 0-14M8.5 15.5a5 5 0 0 1 0-7M19 5a10 10 0 0 1 0 14M15.5 8.5a5 5 0 0 1 0 7M12 12h.01',
  breath: 'M3 8h9.5a2.5 2.5 0 1 0-2.5-2.5M3 12h14.5a2.5 2.5 0 1 1-2.5 2.5M3 16h7',
  speaker: 'M4 9.5v5h3.5L12 18V6L7.5 9.5zM15.5 9a4.5 4.5 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11',
  note: 'M9 17.5V6l10-2v11.5M9 17.5a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0zM19 15.5a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0z',
  timer: 'M12 8.5V13l2.5 1.5M9.5 2.5h5M12 4.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17z',
  check: 'M5 12.5l4.5 4.5L19 7',
  sweep: 'M4 12h16M8 8l-4 4 4 4M16 8l4 4-4 4',
  repeat: 'M19.5 12a7.5 7.5 0 1 1-2.2-5.3M19.5 4v5h-5',
  up: 'M6 15l6-6 6 6', down: 'M6 9l6 6 6-6', left: 'M15 6l-6 6 6 6', right: 'M9 6l6 6-6 6',
  play: 'M8 5.5v13l10.5-6.5z', stop: 'M7 7h10v10H7z', // filled
};
const ic = (k) => `<svg class="bi${k === 'play' || k === 'stop' ? ' fill' : ''}" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[k]}"/></svg>`;
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem(`rckit:${k}`)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(`rckit:${k}`, JSON.stringify(v)); } catch { /* private mode: progress not saved */ } },
};
const MAIN_ANCHOR = { led: 'anchor_led_led', buzzer: 'anchor_buzzer_buzzer', button: 'anchor_button_button', traffic: 'anchor_traffic_yellow',
  ldr: 'anchor_ldr_ldr', touch: 'anchor_touch_pad', mic: 'anchor_mic_mic', gas: 'anchor_gas_element', soil: 'anchor_soil_probe', rain: 'anchor_rain_comb', battery: 'anchor_battery_cells', tt_motor: 'anchor_tt_motor_shaft', ultrasonic: 'anchor_ultrasonic_transmitter', dht11: 'anchor_dht11_sensor', servo: 'anchor_servo_horn', oled: 'anchor_oled_screen' };
const BODY = { red: 0xd42a1a, yellow: 0xe8b818, green: 0x1fae44 };

let build = null, buildMod = null;
const builds = new Map(); // one build guide per car project (null = the full robot)
const getBuild = (project) => { if (!builds.has(project)) builds.set(project, buildMod.createBuild({ stage, getModel: mod.getModel, url: modelUrl, project })); return builds.get(project); };
const bHash = (sid) => `#/${pfx()}build/${sid}${buildFor ? `/${buildFor}` : ''}`; // build steps keep the project they belong to
const mon = createMonitor($('#monitor'), store);
let lineOf = new Map(), uploading = null; // C++ line of each block; the upload in progress (cancel token)
const buildChecks = store.get('buildChecks', {});
const seen = new Set(store.get('seenParts', [])); // parts the student has opened: a book teaches its components first, then the lessons
let manifest = [], stage = null, mod = null, createHw = null, item = null, mode = 'lessons', running = null, kitInfo = { esp: null, modules: [] };
let tab = store.get('tab', 'overview'), view = store.get('codeView', 'blocks'), prog = null, blockMap = new Map();
let baseNode = null, basePower = true, tbNode = null;
const tbLogic = { ain1: 0, ain2: 0, bin1: 0, bin2: 0, stby: 1 }; // part-page playground
const flipped = { switch_motor_v: false, switch_i2c_v: false };
const SCHEM_IMG = new Set(['button', 'buzzer', 'dht11', 'gas', 'ir', 'ldr', 'led', 'mic', 'rain', 'soil', 'touch', 'traffic']); // the files in public/schematics
// short screens (sideways phones) keep their own port map choice, and it starts closed there: open, it covers the model. The toolbar button opens it
const schemKey = () => (innerHeight > 640 ? 'schematic' : 'schematic-short'), schemSaved = () => store.get(schemKey(), innerHeight > 640);
let espNode = null, usbPlugged = true, bootHeld = false, showSchem = schemSaved();
const pinGlow = new Set(), portGlow = new Set();
const done = new Set(store.get('done', []));
const built = new Set(store.get('built', [])), builtSelf = new Set(store.get('builtSelf', [])); // builds finished (with or without help), and with no help
const values = store.get('values', {});
const edits = store.get('blocks', {});
const byId = (id) => manifest.find((m) => m.id === id);
const modelUrl = (id) => (byId(id) ? `/${byId(id).file}` : null);
const pretty = (s) => s.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());

boot();

/** Progress is saved per student on the server; localStorage is this browser's copy. Staff (teachers, admins) are not tracked:
 *  nothing is uploaded or kept for them, and every lesson is open to them (lesson-index.js lessonStates). */
const push = (body) => isStaff() ? Promise.resolve() : api('/progress', { method: 'PUT', body: JSON.stringify(body) }).catch(() => {}); // offline: the next sign-in uploads what is missing
async function syncProgress() {
  const me = session()?.user;
  if (isStaff()) { done.clear(); seen.clear(); built.clear(); builtSelf.clear(); store.set('owner', me.id); return; } // never show or hand on someone else's progress
  const srv = me && (await api('/progress').catch(() => null));
  if (!srv) return;
  // this browser's progress is uploaded only if it is this account's (or, once, from before progress was saved online and the account has none yet):
  // on a shared school computer one student's lessons never land on the next student's account
  const owner = store.get('owner', null), mine = owner === me.id || (owner == null && !srv.lessons.length && !srv.parts.length);
  if (!mine) { done.clear(); seen.clear(); built.clear(); builtSelf.clear(); }
  else { // builds finished before they were saved online: a Build card ticked as done, or a best time (only set when wired with no help)
    done.forEach((x) => { if (x.endsWith('-build')) built.add(x); });
    RC_LESSONS.forEach((l) => { if (chassisOf(l) && phasesDone(l.id).has('chassis')) built.add(chassisOf(l)); }); // an ESP32 car's Chassis step finished with Next
    Object.keys(localStorage).forEach((k) => { const id = k.match(/^rckit:buildBest:(.+)$/)?.[1]; if (id) { built.add(id); builtSelf.add(id); } });
  }
  const sb = srv.builds ?? [], ss = srv.selfBuilds ?? [];
  const up = { addLessons: [...done].filter((x) => !srv.lessons.includes(x)), addParts: [...seen].filter((x) => !srv.parts.includes(x)),
    addBuilds: [...built].filter((x) => !sb.includes(x)), addSelfBuilds: [...builtSelf].filter((x) => !ss.includes(x)) };
  srv.lessons.forEach((x) => done.add(x)); srv.parts.forEach((x) => seen.add(x)); sb.forEach((x) => built.add(x)); ss.forEach((x) => builtSelf.add(x));
  store.set('done', [...done]); store.set('seenParts', [...seen]); store.set('built', [...built]); store.set('builtSelf', [...builtSelf]); store.set('owner', me.id);
  if (Object.values(up).some((a) => a.length)) await push(up);
}

// phones play sideways like a game: held upright they see only "Turn your phone sideways" (index.html, style.css). The first tap goes full screen and locks the screen sideways where the browser allows it (Android Chrome; iPhones can't)
if (matchMedia('(pointer: coarse)').matches && Math.min(screen.width, screen.height) < 600 && document.documentElement.requestFullscreen && screen.orientation?.lock) {
  addEventListener('pointerup', () => { document.documentElement.requestFullscreen().then(() => screen.orientation.lock('landscape')).catch(() => {}); }, { once: true });
  $('.turnme-go').hidden = false; // the upright screen offers a button: any tap there turns the screen
}
matchMedia('(max-height: 640px)').addEventListener('change', () => item && toggleSchem(schemSaved())); // turning a phone: the port map follows that height's choice
async function boot() {
  await signIn(); // YugMinds account first: it decides which books open
  await syncProgress();
  manifest = await fetch('/models/manifest.json').then((r) => r.json()).catch(() => []);
  try {
    mod = await import('./stage.js');
    stage = mod.createStage($('#stage'));
    if (import.meta.env.DEV) window.__stage = stage; // dev-only: browser checks
  } catch (e) {
    console.error(e);
    $('#loader p').textContent = 'This page needs WebGL to show the 3D kit.';
    $('.spin').remove();
    return;
  }
  createHw = (await import('./sim.js')).createHw;
  $('#stage').addEventListener('part', (e) => onPart(e.detail));
  $('#stage canvas').addEventListener('dblclick', () => { if (item?.kitbox && kitPick) location.hash = `#/${pfx()}part/${kitPick}`; });
  $('#stage').addEventListener('unfocus', () => stage.focus(null));
  $('#stage').addEventListener('press', (e) => {
    const { root, name, down } = e.detail;
    if (name.startsWith('esp32_btn')) {
      stage.press(root, `${name}_cap`, down);
      if (name === 'esp32_btn_boot') bootHeld = down;
      if (name === 'esp32_btn_en' && !down) resetBoard();
      return;
    }
    if (item.jr && !item.part && /^(button(_body|_plate)?|touch_pad)$/.test(name)) return void jrPress(root, down); // 3D press: stage sends 'button' (cap), 'button_body', 'touch_pad'
    if (name === 'touch_pad' && !running) return touchPress(down);
    if (name.startsWith('button_') && !running) { stage.press(root.parent, 'button_cap', down); return btnPress(down); }
    running ? running.hw.press(root, down) : stage.press(root.parent, 'button_cap', down);
  });
  $('#schematic .x').addEventListener('click', () => toggleSchem(false));
  $('[data-act="schematic"]').addEventListener('click', () => toggleSchem(!showSchem));
  document.querySelectorAll('[data-view]').forEach((b) => b.addEventListener('click', () => { stage.view(b.dataset.view); if (['labels', 'clear'].includes(b.dataset.view)) b.classList.toggle('on'); }));
  document.querySelectorAll('[data-tab]').forEach((b) => b.addEventListener('click', () => { if (tab !== b.dataset.tab) sfx.move(); tab = b.dataset.tab; store.set('tab', tab); renderTab(); }));
  document.querySelectorAll('[data-code]').forEach((b) => b.addEventListener('click', () => { if (view !== b.dataset.code) sfx.move(); view = b.dataset.code; store.set('codeView', view); renderCode(); }));
  document.querySelectorAll('[data-nav]').forEach((b) => b.addEventListener('click', () => {
    if (kitRc) { const n = b.dataset.nav; location.hash = n === 'build' ? `#/rc/build/${store.get(`buildrc/${rcBook > 1 ? rcBook : ''}`, buildsOf()[0].id)}` : n === 'parts' ? `#/rc/part/${shownParts()[0] ?? 'rc_board'}` : `#/rc/lesson/${store.get(lastKey(), lessonsOf()[0].id)}`; return; }
    if (kitJr) { location.hash = b.dataset.nav === 'parts' ? `#/jr/part/${shownParts()[0] ?? 'jr_board'}` : b.dataset.nav === 'build' ? `#/jr/build/${store.get('jrBuild', JR_BUILD[0].id)}` : `#/jr/lesson/${store.get('jrLast', JR_LESSONS[0].id)}`; return; }
    const n = b.dataset.nav, list = lessonList();
    location.hash = n === 'parts' ? (lvl ? `#/${pfx()}part/${shownParts()[0] ?? ''}` : '#/kit') : n === 'build' ? `#/${pfx()}build/${store.get('buildStep', 'parts')}`
      : list.length ? `#/${pfx()}lesson/${(list.find((l) => l.id === store.get(lastKey())) || list[0]).id}` : lvl ? `#/level/${lvl}` : '#/levels'; // kit box: lessons live in the books
  }));
  document.querySelectorAll('[data-scroll]').forEach((b) => b.addEventListener('click', () => step(+b.dataset.scroll)));
  $('#copy').addEventListener('click', () => navigator.clipboard?.writeText(toCpp(prog)).then(() => flash($('#copy'))));
  $('#reset').addEventListener('click', () => { delete edits[item.id]; store.set('blocks', edits); prog = structuredClone(item.blocks); renderCode(); restart(); });
  $('.info').addEventListener('click', (e) => {
    const li = e.target.closest('.steps.live li'), g = e.target.closest('[data-guide]');
    if (g) return guideAct(g.dataset.guide);
    if (!assembly) return;
    if (li) assembly.seek(+li.dataset.i);
  });
  $('#run').addEventListener('click', () => { if (running || uploading) { sfx.back(); return stopSim(); } if (assembly?.go?.()) { sfx.start(); return guideTask(); } if (assembly && !assembly.done()) assembly.skip(); if (powered()) sfx.start(); startSim(); });
  { // the buzzer button: mute just the buzzer (it keeps vibrating in 3D); remembered
    const b = $('#buzz'), paint = () => {
      b.setAttribute('aria-pressed', String(buzzMuted)); b.classList.toggle('on', buzzMuted);
      b.title = buzzMuted ? 'Buzzer muted: click to hear it again' : 'Mute the buzzer'; b.setAttribute('aria-label', b.title);
      b.innerHTML = `<svg viewBox="0 0 24 24"><path d="M4 9h4l5-4v14l-5-4H4z" />${buzzMuted ? '<path d="M16 9l5 6M21 9l-5 6" />' : '<path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11" />'}</svg>`;
    };
    paint();
    b.addEventListener('click', () => { buzzMuted = !buzzMuted; store.set('buzzMute', buzzMuted); paint(); jrBeep(!!jrBeep.want); running?.hw.resound?.(); });
  }
  { const m = $('#mute'); m.setAttribute('aria-pressed', String(muted())); m.addEventListener('click', () => { const x = !muted(); setMuted(x); m.setAttribute('aria-pressed', String(x)); if (!x) sfx.move(); }); }
  $('#expand').addEventListener('click', () => toggleExpand());
  ['wheel', 'touchmove', 'pointerdown', 'keydown'].forEach((ev) => $('.src').addEventListener(ev, () => { userScrolledAt = Date.now(); }, { passive: true }));
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && $('#code-card').classList.contains('max')) toggleExpand(false); });
  { // drag the grip above the monitor to resize it
    const m = $('#monitor'), setH = (h) => m.style.setProperty('--mon-h', `${Math.round(Math.min(420, Math.max(70, h)))}px`);
    setH(store.get('monH', 110));
    $('.mon-grip').addEventListener('pointerdown', (e) => {
      const y0 = e.clientY, h0 = $('#serial').offsetHeight || 130, grip = e.currentTarget;
      grip.setPointerCapture(e.pointerId);
      const mv = (ev) => setH(h0 + (y0 - ev.clientY));
      grip.addEventListener('pointermove', mv);
      grip.addEventListener('pointerup', () => { grip.removeEventListener('pointermove', mv); store.set('monH', $('#serial').offsetHeight || 130); }, { once: true });
    });
  }
  document.querySelectorAll('[data-b]').forEach((b) => b.addEventListener('click', () => {
    if (b.dataset.b === 'play') togglePlay();
    if (b.dataset.b === 'speed') b.textContent = `${build.cycleSpeed()}×`;
    if (b.dataset.b === 'explode') b.classList.toggle('on', build.explode());
  }));
  const keyDir = { ArrowUp: 'f', w: 'f', ArrowDown: 'b', s: 'b', ArrowLeft: 'l', a: 'l', ArrowRight: 'r', d: 'r' };
  addEventListener('keydown', (e) => {
    if (e.target.closest('input, textarea, select') || e.repeat) return;
    if (arena && mode === 'lessons') { // the arena: drive by hand, pick who drives, follow, put back
      if (keyDir[e.key]) { e.preventDefault(); return holdDrive(keyDir[e.key], true); }
      const k = e.key.toLowerCase(), m = { ' ': 'stop', 1: 'program', 2: 'manual', 3: 'stop' }[k];
      if (m) { e.preventDefault(); return setDriveMode(m); }
      if (k === 'c') return $('[data-ar="chase"]').click();
      if (k === 'r') return putCarBack();
      if (k === 'b') return pushCarButton(true);
    }
    if (mode !== 'build') return;
    const drive = build.steps[build.st.step].drive;
    if (e.key === 'Escape' && buildDetail) return closeDetail();
    if (drive && keyDir[e.key]) { e.preventDefault(); return holdDrive(keyDir[e.key], true); }
    if (e.key === 'ArrowRight') stepBuild(1);
    else if (e.key === 'ArrowLeft') stepBuild(-1);
    else if (e.key === ' ') { e.preventDefault(); togglePlay(); }
    else if (e.key.toLowerCase() === 'e') $('[data-b="explode"]').classList.toggle('on', build.explode());
    else if (e.key.toLowerCase() === 'c' && drive) toggleChase();
  });
  addEventListener('keyup', (e) => { if (keyDir[e.key] && (arena ? mode === 'lessons' : mode === 'build' && build.steps[build.st.step].drive)) holdDrive(keyDir[e.key], false); });
  $('#phases').addEventListener('click', (e) => { const g = e.target.closest('[data-go]'), b = e.target.closest('[data-ph]'); if (g) flowNext(g.dataset.go, g.dataset.to); else if (b) goPhase(mode === 'build' ? buildFor : item.id, b.dataset.ph); });
  setupArenaHud();
  addEventListener('hashchange', route);
  await route();
  $('#loader').classList.add('gone');
}

let lockedMsg = '';
async function route() {
  $('#ask').hidden = true; // a wiring question belongs to the build it was asked in
  if (location.hash === '#/jr/board') return location.replace('#/jr/part/jr_board'); // old link
  if (!canOpen(bookOfHash(location.hash))) { lockedMsg = session().user.role === 'student' ? 'That book is not assigned to you yet. Ask your teacher to assign it.' : 'That level is not given to you yet. A YugMinds admin chooses your levels.'; return location.replace('#/'); }
  const dash = location.hash.match(/^#\/(admin|teach)(?:\/(.*))?$/); // staff dashboards
  if (location.hash === '#/assign' || (dash && (!isStaff() || (dash[1] === 'admin') !== (session().user.role === 'admin')))) return location.replace(isStaff() ? dashHref() : '#/');
  const [, pre, kind, id] = location.hash.match(/^#\/(jr\/|rc\/|l[123]\/|scratch\/)?(lesson|part|build)\/([\w-]+)/) || [];
  kitJr = pre === 'jr/'; kitRc = pre === 'rc/';
  if (kitRc && kind !== 'part') { const l = [...RC_KITS, ...RC_LESSONS].find((x) => x.id === (location.hash.match(/\/build\/[\w-]+\/(rc\d?-[\w-]+)$/)?.[1] || id?.replace(/-build$/, ''))); if (l) rcBook = l.book || 1; } // a lesson or its Build picks the book; part pages keep it
  jrBuild = kitJr && kind === 'build'; lvl = +(pre?.match(/^l(\d)/)?.[1] || 0);
  const carPhase = /\/build\/[\w-]+\/(l3-(?!chassis)|rc\d?-(?!chassis$))[\w-]+/.test(location.hash); // a car lesson's Chassis step: still the lesson
  const guide = (lvl === 3 && kind === 'build' && !(id === 'l3-chassis' || id?.endsWith('-build'))) || (kitRc && carPhase) || ((kitJr || kitRc) && kind === 'build' && /\/build\/[\w-]+\/(jr|rc)-chassis$/.test(location.hash)); // L3's chassis build guide, an ESP32 car lesson's Chassis step, or the Jr. 2WD chassis // L3's chassis build guide
  listBuild = kind === 'build' && !carPhase; // the Build section: its strip lists the builds
  const page = location.hash.match(/^#\/(kit|levels|robotics|coding|jr|rc|ai|level\/([123])|(jr|rc)\/([12]))$/); // kit box, book shelf or one book's page
  if (pre === 'scratch/') return location.replace('#/scratch'); // Scratch is the book's chapters (#/scratch/chN); old lesson links go to its page
  const scLock = scratchStates(done).find((x) => x.href === location.hash && x.state === 'locked'); // lessons open one by one; staff may preview
  if (scLock && !isStaff()) { lockedMsg = `Lesson ${scLock.n} is locked. Finish Lesson ${scLock.n - 1} (Learn + Quiz) to unlock it.`; return location.replace('#/scratch'); }
  const aiLock = aiStates(done).find((x) => x.href === location.hash && x.state === 'locked'); // the AI & ML book: the same one-by-one rule
  if (aiLock && !isStaff()) { lockedMsg = `Lesson ${aiLock.n} is locked. Finish Lesson ${aiLock.n - 1} (Learn + Quiz) to unlock it.`; return location.replace('#/aiml'); }
  const teId = lvl && (kind === 'lesson' ? id : kind === 'build' ? location.hash.match(/\/(l3-[\w-]+)$/)?.[1] || id.replace(/-build$/, '') : null); // a book lesson, its wiring build or its car's chassis
  const teL = teId ? teStates(lvl) : null, teLock = teL?.find((x) => x.id === teId.replace(/-build$/, '') && x.state === 'locked');
  if (teLock && !isStaff()) { lockedMsg = `Lesson ${teLock.n} is locked. ${lockWhy(teL, teLock, 'Lesson', true)} it.`; return location.replace(`#/level/${lvl}`); }
  const kitId = (kitJr || kitRc) && (kind === 'lesson' ? id : kind === 'build' ? location.hash.match(/\/(rc\d?-[\w-]+)$/)?.[1] || id.replace(/-build$/, '') : null); // a Jr. / ESP32 lesson, its wiring build or its car's chassis
  const kitL = kitId && (kitJr ? JR_LESSONS : RC_LESSONS.filter((l) => (l.book || 1) === rcBook)), kitS = kitL ? kitStates(kitJr ? 'jr' : 'rc', kitL) : null, kitLock = kitS?.find((x) => x.id === kitId.replace(/-build$/, '') && x.state === 'locked');
  if (kitLock && !isStaff()) { lockedMsg = `Lesson ${kitLock.n} is locked. ${lockWhy(kitS, kitLock, 'Lesson', true)} it.`; return location.replace(kitJr ? '#/jr/1' : `#/rc/${rcBook}`); }
  if (!kitJr && !kitRc && !lvl && (kind || page?.[1] === 'kit')) return location.replace(kind === 'build' ? `#/l3/build/${id}` : '#/levels'); // Robo Coders lives in the books (old Classic / kit box links)
  stopSim();
  assembly?.stop(); assembly = null; whys = []; guideReset(); dropAway(); // a new page starts its guided build from the Start card
  $('#buzz').hidden = true; // shown again by a page whose kit has a buzzer
  rig?.dispose(); rig = null; lamp?.dispose(); lamp = null; lamp2?.dispose(); lamp2 = null; irRig?.dispose(); irRig = null; irWave(false); line?.dispose(); line = null; stage.setDrag(null); obstacleDrive(false); stage.setPills(false);
  if (arena) closeDrivePanel();
  arena = null; held.length = 0; stage.setFence(null); $('#arena').hidden = true; $('#stage').classList.remove('arena-on'); $('#phases').hidden = true;
  const atHome = !kind; // '#/', '#' or no hash: the kit picker
  document.body.classList.toggle('at-home', atHome);
  $('#home').hidden = !atHome;
  if (!atHome) $('#home').replaceChildren(); // a stale home page (e.g. Scratch Chapter 1's own app bar) must not catch $('.panel') etc.
  document.body.classList.toggle('kit-jr', kitJr);
  document.body.classList.toggle('kit-rc', kitRc);
  $('.brand h1').innerHTML = kitRc ? `ESP32 <span>Board${rcBook > 1 ? ` · Level ${rcBook}` : ''}</span>` : kitJr ? 'Jr. Explorer <span>Kit</span>' : lvl ? `Tech Explorers <span>Level ${lvl}</span>` : 'Robo Coders <span>Kit box</span>';
  document.body.classList.toggle('no-build', !(kitJr || kitRc || lvl)); // Build is its own section in every kit and book
  $('.mark').href = kitJr ? '#/jr/1' : kitRc ? `#/rc/${rcBook}` : lvl ? `#/level/${lvl}` : '#/kit';
  const scratch = location.hash.match(/^#\/scratch(?:\/([\w-]+))?$/); // Scratch Coding: its own module, no kit
  const aiml = location.hash.match(/^#\/aiml(?:\/([\w-]+))?$/); // the AI & ML book: its lessons and chapters
  if (atHome) {
    await (dash ? showDash(dash) : scratch ? showScratch(scratch[1]) : aiml ? showAiBook(aiml[1]) : page?.[3] ? showKitBook(page[3], +page[4]) : page?.[1] === 'robotics' ? showHome() : page?.[1] === 'coding' ? showCoding() : page?.[1] === 'jr' ? showJr() : page?.[1] === 'rc' ? showRcBooks() : page?.[1] === 'ai' ? showAi() : page ? showBook(+page[2] || 0) : showSubjects());
    decorate($('#home'));
    if (lockedMsg) { notice($('#home'), lockedMsg); lockedMsg = ''; }
    return;
  }
  if (guide) { buildFor = location.hash.match(/\/build\/[\w-]+\/((?:l3|rc\d?|jr)-[\w-]+)/)?.[1] || null; if (!buildFor) return location.replace(`#/l3/build/${id}/l3-chassis`); return routeBuild(id); } // old links: the book's Chassis assembly
  if (mode === 'build') leaveBuild();
  if (kind === 'part' && (partOrder().includes(id) || (lvl && byId(id) && id !== 'jr_board'))) { mode = 'parts'; item = { ...byId(id), part: true, jr: kitJr && id === 'jr_board', rc: kitRc && id === 'rc_board' }; if (lvl || kitJr || kitRc) markSeen(id); } // a book can open any kit part (from Explore your kit)
  else if (kitJr) {
    mode = 'lessons';
    const list = lessonList(), key = jrBuild ? 'jrBuild' : 'jrLast';
    item = list.find((l) => l.id === id) || list.find((l) => l.id === store.get(key)) || list[0];
    if (item.chassisBuild) return location.replace('#/jr/build/parts/jr-chassis');
    store.set(key, item.id);
    if (location.hash !== `#/jr/${kindWord()}/${item.id}`) history.replaceState(null, '', `#/jr/${kindWord()}/${item.id}`);
    prog = structuredClone(item.blocks);
  } else {
    mode = 'lessons';
    const list = lessonList();
    if (!list.length) return location.replace(lvl ? `#/level/${lvl}` : '#/kit');
    const key = listBuild ? `build${pfx()}${kitRc && rcBook > 1 ? rcBook : ''}` : lastKey();
    item = list.find((l) => l.id === id) || list.find((l) => l.id === store.get(key)) || list[0];
    if (item.chassisBuild) return location.replace(`#/${kitRc ? 'rc' : 'l3'}/build/parts/${item.id}`);
    store.set(key, item.id);
    if (location.hash !== `#/${pfx()}${kindWord()}/${item.id}`) history.replaceState(null, '', `#/${pfx()}${kindWord()}/${item.id}`);
    prog = structuredClone(edits[item.id] || item.blocks);
    buildFor = null;
    if (item.chassis || (item.car && !listBuild)) { // car lessons go circuit → chassis (build guide) → drive (arena); the tape slider and the obstacle slider are replaced by the arena
      if (lastLesson && lastLesson !== item.id && phaseNav !== item.id) store.set(`phase:${item.id}`, 'circuit'); // coming from another lesson: start at step 1 (a reload or a step change keeps your place)
      const phase = item.buildOf ? 'circuit' : store.get(`phase:${item.id}`, 'circuit');
      item = { ...item, phase, params: item.params?.filter((p) => p.key !== 'drift' && !(phase === 'drive' && p.key === 'cm')) };
    }
    lastLesson = item.id; phaseNav = null;
  }
  document.querySelectorAll('[data-nav]').forEach((b) => b.setAttribute('aria-current', String(b.dataset.nav === (listBuild ? 'build' : mode))));
  $('[data-tab="steps"]').textContent = item.part ? 'Used in' : 'Steps';
  const inBuild = listBuild && !item.part; // Build: its own panel, no tabs, no code (the ESP32 Board kit codes its projects here)
  document.body.classList.toggle('in-build', inBuild);
  document.body.classList.toggle('rc-build', inBuild && !!item.rcLesson);
  $('[data-tab="steps"]').hidden = !item.part; // lessons: Overview · Pinout · Specs
  if (tab === 'steps' && !item.part) tab = 'overview';
  $('[data-tab="specs"]').hidden = !!item.part || !item.specs?.length; // a part's specs were model notes (size source, draft status, to-confirm list), not for students; a lesson may have none
  if (tab === 'specs' && $('[data-tab="specs"]').hidden) tab = 'overview';
  $('[data-tab="pinout"]').hidden = !!item.part && !Object.keys(item.pins || {}).length; // a wheel or a chassis has no pins
  if (tab === 'pinout' && $('[data-tab="pinout"]').hidden) tab = 'overview';
  document.body.classList.toggle('in-kitbox', !!item.kitbox); // Explore your kit: one panel, no tabs
  renderStrip(); renderTab(); renderCode(); renderPhases();
  stage.showTip('');
  const current = item;
  espNode = baseNode = sensorNode = null;
  if (item.kitbox) return showKitScene(current);
  if (item.rc) { // the board on its battery box, the ESP32 seated across it; no motors on the board page (user, 2026-11-28)
    const kit = await stage.loadKit({ board: modelUrl('rc_board'), esp32: modelUrl('esp32') }, [], { board: 'rc_board', espYaw: Math.PI / 2 });
    if (current !== item) return;
    const node = kit.base.getObjectByName('rc_board');
    kitInfo = { esp: kit.esp, modules: kit.modules, group: kit.group };
    rc.kit = kit.modules; rc.inside = false;
    setupBase(null); setupTb(null); setupEsp(kit.esp.getObjectByName('esp32'));
    stage.hitAreas(node, /^rc_board_hdr_/, [2.4, 11, 7.6]); // finger-sized targets over each 3-pin column (before setupSensor claims the node)
    setupSensor(node, 'rc_board');
    stage.usbCable(node, rc.usb, 'anchor_rc_board_typec', -Math.PI / 2, [8.2, 2.4]);
    stage.setCallouts([
      { root: kit.esp, anchor: 'anchor_esp32_module', title: 'ESP32', body: 'Plugs into the middle' },
      { root: kit.base, anchor: 'anchor_rc_board_l293d', title: 'L293D', body: 'D19 · D21 left, D23 · D22 right' },
      { root: kit.base, anchor: 'anchor_rc_board_switch', title: 'Power switch', body: 'Click to switch' },
      { root: kit.base, anchor: 'anchor_rc_board_typec', title: 'Type-C charging', body: 'Click to plug in' },
      { root: kit.base, anchor: 'anchor_rc_board_motor_l', title: 'Left Motor', body: 'OUT1 · OUT2' },
      { root: kit.base, anchor: 'anchor_rc_board_motor_r', title: 'Right Motor', body: 'OUT3 · OUT4' },
    ]);
  } else if (item.part) {
    const url = modelUrl(item.id === 'battery' ? 'battery_lead' : item.id); // the pack comes with its 2-pin lead
    if (!url) return stage.setCallouts([]);
    const root = await stage.load(item.id === 'base' ? await shotModel('base') : url, item.id.startsWith('chassis') ? (r) => stage.mountWheels(r, modelUrl('wheel'), modelUrl('tt_motor')) : null);
    if (current !== item) return;
    kitInfo = { esp: root, modules: [] };
    stage.setCallouts(partCallouts(item));
    setupEsp(root.getObjectByName('esp32'));
    setupBase(root.getObjectByName('base'));
    setupTb(root.getObjectByName('tb6612'));
    setupSensor(SENSORS[item.id] ? root.getObjectByName(item.id) : null, item.id);
    if (PART_DECALS[item.id] && !SENSORS[item.id]) stage.decals(root.getObjectByName(item.id), PART_DECALS[item.id]); // ESP32 Board kit modules: board printing only
  } else if (item.rcLesson) { // ESP32 Board kit lesson: the board on its battery box, modules on the desk in front, one jumper per step
    const car = item.car && item.phase !== 'circuit' ? { chassis: modelUrl('chassis'), wheel: modelUrl('wheel'), tt_motor: modelUrl('tt_motor') } : {}; // the board on the 4WD chassis
    const kit = await stage.loadKit({ board: modelUrl('rc_board'), esp32: modelUrl('esp32'), ...car }, [], { board: 'rc_board', espYaw: Math.PI / 2 });
    if (current !== item) return;
    const mods = await stage.rcBench(kit, item.kit.map((m) => ({ ...m, url: modelUrl(m.model), wheelUrl: m.wheel && modelUrl('wheel') })), item.phase === 'circuit' && modelUrl('chassis')); // Circuit: the car's parts on the desk
    if (current !== item) return;
    rcNode = kit.base.getObjectByName('rc_board');
    sensorDecals(rcNode, 'rc_board'); // the printed pin names (D13, GND, …) you wire by
    mods.forEach((m) => { if (PART_DECALS[m.model]) stage.decals(m.root.getObjectByName(m.model), PART_DECALS[m.model]); });
    if (import.meta.env.DEV) { window.__stage = stage; window.__rcNode = rcNode; } // dev-only: browser checks
    kitInfo = { esp: kit.esp, modules: mods, group: kit.group, carBody: kit.chassis, ...(item.phase === 'drive' && { chassis: kit.chassis }) }; // carBody, not chassis: the Level 3 arena code reads kitInfo.chassis (only the Drive step wants it)
    setupBase(null); setupTb(null); setupEsp(kit.esp.getObjectByName('esp32'));
    stage.hitAreas(rcNode, /^rc_board_hdr_/, [2.4, 11, 7.6]);
    const color = { '5v': 0xd63a1f, gnd: 0x1c1c1c }, SIG = [0xe8781c, 0xe9b81c, 0x2e9e4f, 0x1f6fd6];
    let k = 0;
    const lane = (m, i) => m.via?.map((p) => { const q = p.clone(), d = (i - 1) * 0.0026; q.x += d; q.z += d; return q; }); // a routed module's wires side by side, 2.6 mm apart
    rcWires = mods.flatMap((m) => m.jumpers.map((w, i) => ({ ...w, mod: m,
      jumper: stage.jumper(stage.find(m.root, `anchor_${m.model}_${w.pin}`) ?? m.root, rcTo(w), w.color ?? color[w.role] ?? SIG[k++ % SIG.length], m.pinDir, m.solder, lane(m, i)) })));
    const us = mods.find((m) => m.sonar);
    if (us && item.params?.some((p) => p.key === 'cm')) { // a box to measure, in front of the HC-SR04; drag it or use the slider
      rig = createObstacleRig(kit.group, us.root, stage.find(us.root, `anchor_${us.model}_transmitter`), stage.find(us.root, `anchor_${us.model}_receiver`), us.face, true, 3); // 3 mm per cm: the 2–40 cm range spread out
      if (import.meta.env.DEV) window.__rig = rig; // dev-only: browser checks
      rig.set(store.get('obstacle', 'box')); rig.dist(20); stage.refit(); rig.dist(param('cm'));
    }
    const lms = mods.filter((m) => m.model === 'ldr_mod');
    if (lms.length && item.params?.some((p) => p.key === 'light') && item.phase !== 'drive') { // a desk lamp shining on each LDR module, as in Tech Explorers
      [lamp, lamp2] = lms.map((lm, i) => {
        const L = createLampRig(kit.group, lm.root.getObjectByName('anchor_ldr_mod_ldr'), kit.base, i ? 'lamp2' : 'lamp'), k = i ? '2' : '';
        Object.assign(L, { ldr: lm.root, mod: lm, port: `IO${lm.pins.do}`, model: lm.model, callout: lm.anchor, key: k, tag: `lamp${k}`, title: lm.lamp || 'Desk lamp' });
        stage.glow(lm.root, 'ldr_mod_led_power', true, 0xff3b30, 'anchor_ldr_mod_led_power', 6); // power LED: on while the board is on
        L.on(!item.dark && store.get(`lampOn${k}`, true)); L.dist(LAMP_MAX); // dark: the lesson opens with the lamps off
        return L;
      });
      if (import.meta.env.DEV) window.__lamp = lamp, window.__lamp2 = lamp2; // dev-only: browser checks
      stage.refit(); lamps().forEach((L) => L.dist(store.get(`lampCm${L.key}`, 18)));
    }
    const im = mods.find((m) => m.model === 'fc51');
    if (im && item.params?.some((p) => p.key === 'ircm')) { // a hand (or a card) in front of the FC-51, as in Tech Explorers
      irRig = createIrRig(kit.group, im.root, stage.find(im.root, 'anchor_fc51_ir_led'), stage.find(im.root, 'anchor_fc51_receiver'));
      Object.assign(irRig, { ir: im.root, model: 'fc51' }); irRig.set(store.get('irThing', 'hand')); irRig.thr(store.get('irThr', 2.5));
      stage.glow(im.root, 'fc51_led_power', true, 0xff3b30, 'anchor_fc51_led_power', 6); // power LED: on while the board is on
      irRig.dist(IR_MAX); stage.refit(); irRig.dist(param('ircm')); // camera takes in the whole 30 cm
      if (import.meta.env.DEV) window.__ir = irRig; // dev-only: browser checks
    }
    const cmMax = item.params?.find((p) => p.key === 'cm')?.max;
    stage.setDrag((o) => { // drag the obstacle, the lamp or the hand along the desk
      const r = rig && o.name === 'obstacle_body' ? rig : lamps().find((L) => o.name === `${L.tag}_body`) ?? (irRig && o.name === 'ir_target' ? irRig : null), at = r?.grab(stage.ray);
      return at ? (ray) => (r === rig ? setObstacleCm(Math.min(cmMax, at(ray))) : r === irRig ? (irWave(false), setIrCm(at(ray))) : setLampCm(at(ray), r)) : null;
    });
    whys = []; if (!wireSelf() && !guided()) fillWhys(); assembly = rcAssembly(rcWires);
    if (import.meta.env.DEV) window.__rc = { asm: () => assembly, wires: () => rcWires, pickRole, pickLeg, rcPlug }; // dev-only: browser checks wire a build
    if (item.phase === 'circuit') deskFront(kit, true);
    if (item.phase === 'drive') setupArena(kit); // the car is built: into the arena, program running
    buzzButton();
    if (listBuild) assembly.seek(0); else { assembly.skip(); startSim(true, true); } // a lesson opens wired and running; wiring is in Build
    if (item.phase !== 'drive') rcCallouts(!listBuild); // the Build asks the student to find the LED's long leg first
    lamps().forEach((L) => lampUpdate(L));
    if (irRig) handUpdate();
  } else if (item.jr) {
    const kit = await stage.loadKit({ board: modelUrl('jr_board') }, jrWithBattery(item.kit).map((m) => ({ ...m, url: modelUrl(m.id), wheelUrl: m.wheel && modelUrl('wheel') })), { board: 'jr_board' });
    if (current !== item) return;
    if (import.meta.env.DEV) window.__kit = kit; // dev-only: browser checks
    kit.modules.forEach((m) => { if (m.tint) { const o = stage.find(m.root, 'led_lens'); o.material = o.material.clone(); o.material.color.set(BODY[m.tint]); } });
    kit.modules.forEach((m) => { if (m.id === 'led') stage.glow(m.root, 'led_lens', false, null, 'anchor_led_led'); }); // start dark, like a real LED that's off
    kit.modules.forEach((m) => { if (SENSORS[m.id]) sensorDecals(m.root.getObjectByName(m.id), m.id, m.tint); });
    kitInfo = { esp: null, modules: kit.modules, group: kit.group };
    setupBase(null); setupTb(null); setupEsp(null);
    setupSensor(kit.base.getObjectByName('jr_board'), 'jr_board');
    jr.kit = kit.modules;
    kit.modules.forEach((m) => { if (m.id === 'soil') m.root.userData.plant = createPlantRig(m.root.getObjectByName('soil'), kit.base); }); // the probe stands in a potted plant
    jr.out = {};
    const pm = kit.modules.find((m) => m.root.userData.plant);
    if (pm) { // pull the probe out of the soil or push it back in: in the air it reads dry
      const plant = pm.root.userData.plant;
      plant.onMove = (inSoil) => { jr.out[pm.port] = !inSoil; jrUpdate(); };
      stage.setDrag((o) => plant.grab(o, stage.ray));
    }
    if (kit.modules.some((m) => m.id === 'soil')) stage.refit();
    const lm = kit.modules.find((m) => m.id === 'ldr');
    if (lm) { // a desk lamp shining on the LDR: switch it off or drag it away and the room goes dark
      lamp = createLampRig(kit.group, lm.root.getObjectByName('anchor_ldr_ldr'), kit.base);
      Object.assign(lamp, { ldr: lm.root, port: lm.port.toUpperCase(), jrPort: lm.port });
      lamp.on(store.get('lampOn', true)); lamp.dist(LAMP_MAX); stage.refit(); lamp.dist(store.get('lampCm', 18));
      stage.setDrag((o) => { const at = o.name === 'lamp_body' && lamp.grab(stage.ray); return at ? (ray) => setLampCm(at(ray)) : null; });
    }
    startAssembly(kit); buzzButton();
    stage.setCallouts([
      { root: kit.base, anchor: 'anchor_jr_board_u1', title: 'Jr. board', body: 'IPn switches OPn.' },
      ...kit.modules.map((m) => ({ root: m.root, anchor: MAIN_ANCHOR[m.id], title: jrName(m), body: m.port.startsWith('cn') ? (m.port === 'cn3' ? 'BAT (CN3)' : m.port === 'cn2' ? 'LEFT MOTOR (CN2)' : 'RIGHT MOTOR (CN1)') : m.port.toUpperCase() })),
      ...(lamp ? [{ obj: lamp.anchor, anchor: 'lamp', title: 'Desk lamp', body: '', part: 'lamp_rig', icon: 'bulb' }] : []),
    ]);
    if (lamp) lampUpdate();
  } else if (item.kit.length || item.chassis) {
    const urls = { base: modelUrl('base'), esp32: modelUrl('esp32'), tb6612: modelUrl('tb6612'), chassis: item.chassis && item.phase !== 'circuit' ? modelUrl('chassis') : null, wheel: modelUrl('wheel'), tt_motor: modelUrl('tt_motor') };
    const kit = await stage.loadKit(urls, withBattery(item.phase === 'circuit' ? [...item.kit, ...DESK_MOTORS] : item.kit).map((m) => ({ ...m, url: modelUrl(m.id), at: item.phase === 'circuit' ? deskSpot(m) : undefined })));
    if (current !== item) return;
    if (import.meta.env.DEV) window.__kit = kit;
    kit.modules.forEach((m) => { if (m.tint) { const o = stage.find(m.root, 'led_lens'); o.material = o.material.clone(); o.material.color.set(BODY[m.tint]); } });
    kit.modules.forEach((m) => { if (m.id === 'led') stage.glow(m.root, 'led_lens', false, null, 'anchor_led_led'); }); // start dark, like a real LED that's off
    kitInfo = { esp: kit.esp, modules: kit.modules, chassis: kit.chassis, group: kit.group };
    kit.modules.forEach((m) => { if (SENSORS[m.id]) sensorDecals(m.root.getObjectByName(m.id), m.id, m.tint); });
    setupBase(kit.base.getObjectByName('base'));
    setupTb(kit.tb.getObjectByName('tb6612'));
    setupEsp(kit.esp.getObjectByName('esp32'));
    const us = kit.modules.find((m) => m.id === 'ultrasonic');
    if (us && item.params?.some((p) => p.key === 'cm')) { // an obstacle to measure, in front of the sensor
      rig = createObstacleRig(kit.group, us.root, us.root.getObjectByName('anchor_ultrasonic_transmitter'), us.root.getObjectByName('anchor_ultrasonic_receiver'));
      if (import.meta.env.DEV) window.__rig = rig; // dev-only: browser checks
      rig.set(store.get('obstacle', 'car')); rig.dist(110); stage.refit(); rig.dist(param('cm')); // camera takes in the whole driving range (to 110 cm)
    }
    const lm = kit.modules.find((m) => m.id === 'ldr');
    if (lm && item.params?.some((p) => p.key === 'light')) { // a desk lamp shining on the LDR
      lamp = createLampRig(kit.group, lm.root.getObjectByName('anchor_ldr_ldr'), kit.base);
      lamp.ldr = lm.root; lamp.port = portName(lm.port);
      if (import.meta.env.DEV) { window.__lamp = lamp; window.__stage = stage; }
      lamp.on(store.get('lampOn', true)); lamp.dist(LAMP_MAX); stage.refit(); lamp.dist(store.get('lampCm', 18));
    }
    const irm = kit.modules.find((m) => m.id === 'ir');
    if (irm && item.params?.some((p) => p.key === 'ircm')) { // a hand (or a card) in front of the IR obstacle module
      irRig = createIrRig(kit.group, irm.root, irm.root.getObjectByName('anchor_ir_ir_led'), irm.root.getObjectByName('anchor_ir_receiver'));
      irRig.ir = irm.root; irRig.set(store.get('irThing', 'hand')); irRig.thr(store.get('irThr', 2.5));
      irRig.dist(IR_MAX); stage.refit(); irRig.dist(param('ircm')); // camera takes in the whole 30 cm
      if (import.meta.env.DEV) window.__ir = irRig;
    }
    stage.setDrag((o) => { // drag the obstacle, the lamp or the IR target along the desk
      const r = rig && o.name === 'obstacle_body' ? rig : lamp && o.name === 'lamp_body' ? lamp : irRig && o.name === 'ir_target' ? irRig : null, at = r?.grab(stage.ray);
      return at ? (ray) => (r === rig ? (obstacleDrive(false), setObstacleCm(at(ray))) : r === irRig ? (irWave(false), setIrCm(at(ray))) : setLampCm(at(ray))) : null;
    });
    startAssembly(kit);
    stage.setCallouts([
      { root: kit.esp, anchor: 'anchor_esp32_module', title: 'ESP32', body: 'Runs your program.' },
      ...kit.modules.map((m) => ({ root: m.root, anchor: MAIN_ANCHOR[m.id], title: moduleName(m), body: `${portName(m.port)} port` })),
      ...(rig ? [{ obj: rig.anchor, anchor: 'obstacle', title: OBSTACLES[rig.st.kind][0], body: `${param('cm')} cm · click to swap`, part: 'obstacle_rig', icon: 'thermo' }] : []),
      ...(lamp ? [{ obj: lamp.anchor, anchor: 'lamp', title: 'Desk lamp', body: '', part: 'lamp_rig', icon: 'bulb' }] : []),
      ...(irRig ? [{ obj: irRig.anchor, anchor: 'ir_target', title: IR_THINGS[irRig.st.kind][0], body: '', part: 'ir_target' }] : []),
      ...(item.callouts || []),
    ]);
    if (lamp) lampUpdate();
    handUpdate();
    if (item.phase === 'circuit') deskFront(kit);
    if (item.phase === 'drive') { setupArena(kit); assembly.skip(); } // the car is built: straight into the arena, program running
    buzzButton();
    renderPhases();
    if (item.chassis && item.params?.some((p) => p.key === 'drift')) { line = createLineRig(kit.group, kit.chassis); line.set(param('drift')); kitInfo.noDrive = true; } // the tape moves, not the car
  } else {
    const root = await stage.load(modelUrl(item.model));
    if (current !== item) return;
    kitInfo = { esp: root, modules: [] };
    stage.setCallouts(item.callouts || []);
    setupBase(null);
    setupTb(null);
    setupEsp(root.getObjectByName('esp32'));
  }
}

// --- home: kit picker with XP, level and badges ---------------------------------------------------
async function showHome() {
  if (mode === 'build') leaveBuild();
  mode = 'home';
  scrollTo(0, 0);
  buildMod ||= await import('./build.js');
  const checks = Object.values(buildChecks).reduce((n, a) => n + a.length, 0);
  const p = { lessons: allLessons(), done, built, checks, buildChecks: buildMod.STEPS.reduce((n, s) => n + s.checks.length, 0),
    jrLast: store.get('jrLast'), parts: manifest.filter((m) => !NOT_KIT.includes(m.id)).length,
    xpChecks: xpChecks(), scratchDone: [...scratchIds, ...aiIds].filter((x) => done.has(x)).length }; // the XP badge: Scratch and AI lessons count too
  const shots = renderLauncher($('#home'), { key: 'kits', heading: 'Choose your kit', items: kitItems(p), hud: p, back: '#/', backLabel: 'All subjects' }); // console-style kit picker (#/robotics)
  fillShots(shots);
}
function showSubjects() { // #/ after sign-in: Block coding, Robotics or AI & ML
  if (mode === 'build') leaveBuild();
  mode = 'home';
  scrollTo(0, 0);
  const projects = allLessons();
  fillShots(renderSubjects($('#home'), { scratchDone: scratchIds.filter((x) => done.has(x)).length, scratchTotal: scratchIds.length,
    projectsDone: projects.filter((l) => done.has(l.id)).length, projectsTotal: projects.length,
    lessons: projects, done, built, jrLast: store.get('jrLast'), checks: xpChecks() }));
}
function showCoding() { // #/coding: the Block coding books (Level 1 = the Scratch lessons)
  if (mode === 'build') leaveBuild();
  mode = 'home';
  scrollTo(0, 0);
  renderLauncher($('#home'), { key: 'coding', heading: 'Choose your book', items: codingItems({ done }), back: '#/', backLabel: 'All subjects' });
}
function showJr() { // #/jr: the Jr. Explorer books (Level 1 = the Jr. lessons)
  if (mode === 'build') leaveBuild();
  mode = 'home';
  scrollTo(0, 0);
  fillShots(renderLauncher($('#home'), { key: 'jrbooks', heading: 'Choose your book', items: jrItems({ done, built, jrLast: store.get('jrLast') }), back: '#/robotics', backLabel: 'All kits' }));
}
function showRcBooks() { // #/rc: the ESP32 Board kit books (Level 1 = the board and its Build projects)
  if (mode === 'build') leaveBuild();
  mode = 'home';
  scrollTo(0, 0);
  fillShots(renderLauncher($('#home'), { key: 'rcbooks', heading: 'Choose your book', items: rcItems({ done, built, rcLast: store.get('lastrc'), rcLast2: store.get('lastrc2') }), back: '#/robotics', backLabel: 'All kits' }));
}
function showKitBook(kit, n) { // #/jr/1, #/rc/1, #/rc/2: one book's lessons page
  const L = kit === 'jr' ? (n === 1 ? JR_LESSONS : []) : RC_LESSONS.filter((l) => (l.book || 1) === n);
  if (!L.length) return location.replace(`#/${kit}`);
  if (mode === 'build') leaveBuild();
  mode = 'home';
  scrollTo(0, 0);
  fillShots(renderKitHub($('#home'), kit, n, { states: kitStates(kit, L), staff: isStaff() }));
}
/** a Jr. Explorer / ESP32 book's lessons, in order: Explore your kit first, then each opens once the one before it is finished (no quiz) */
const kitStates = (kit, L0) => { const L = [kit === 'jr' ? JR_KIT : RC_KITS[(L0[0].book || 1) - 1], ...L0]; return lessonStates(L.map((l) => ({ id: l.id, title: l.cardTitle, href: `#/${kit}/lesson/${l.id}`, thumb: lessonThumb(l), builds: buildsFor(l, kit), kitbox: l.kitbox,
  uses: l.kitbox ? ['every part in the kit box'] : [...new Set(l.kit.map((m) => m.name || byId(m.id)?.name || pretty(m.id)))] })), done,
  Object.fromEntries(L.map((l) => [l.id, l.car ? [PHASES.filter(([k]) => phasesDone(l.id).has(k)).length, PHASES.length] : [0, 1]]))); }; // a car lesson: Circuit, Chassis, Drive
function showAi() { // #/ai: the AI & ML books (Level 1 is the AI lessons we have)
  if (mode === 'build') leaveBuild();
  mode = 'home';
  scrollTo(0, 0);
  renderLauncher($('#home'), { key: 'aibooks', heading: 'Choose your book', items: aiItems({ done }), back: '#/', backLabel: 'All subjects' });
}
function showAiBook(id) { // #/aiml (the AI & ML book's lessons) or #/aiml/chN (one chapter), in the Scratch chapters' workspace
  if (mode === 'build') leaveBuild();
  mode = 'home';
  scrollTo(0, 0);
  const p = { done, store, staff: isStaff(), book: { name: 'AI & ML', home: '#/aiml', list: aiList() }, finish: (x) => { done.add(x); store.set('done', [...done]); push({ addLessons: [x] }); }, player: () => player().lv };
  ({ ch1: renderAiChapter1, ch2: renderAiChapter2, ch3: renderAiChapter3, ch4: renderAiChapter4, ch5: renderAiChapter5, ch6: renderAiChapter6, ch7: renderAiChapter7, ch8: renderAiChapter8, ch9: renderAiChapter9, ch10: renderAiChapter10 }[id] || renderAiHome)($('#home'), p);
}
const SC_STEPS = [CH1_STEPS, CH2_STEPS, CH3_STEPS, CH4_STEPS, CH5_STEPS, CH6_STEPS, CH7_STEPS, CH8_STEPS, CH9_STEPS]; // each chapter's steps, the quiz last
const scLearn = () => fixCh1Goals(store) || Object.fromEntries(scratchIds.map((id, i) => { // { id: [Learn steps done, Learn steps] } from the goals each chapter saves
  const st = SC_STEPS[i], d = stepsDone(st, store.get(`ch${i + 1}:goals`, {})).slice(0, -1);
  return [id, [d.filter(Boolean).length, d.length, st[d.indexOf(false)]?.name]]; // the third: the first Learn step still to finish
}));
function showScratch(id) { // #/scratch (the book's lessons index) or #/scratch/chN (a chapter of the book)
  if (mode === 'build') leaveBuild();
  mode = 'home';
  scrollTo(0, 0);
  const p = { done, store, learn: scLearn(), staff: isStaff(), finish: (x) => { done.add(x); store.set('done', [...done]); push({ addLessons: [x] }); }, player: () => player().lv };
  fillShots(({ ch1: renderChapter1, ch2: renderChapter2, ch3: renderChapter3, ch4: renderChapter4, ch5: renderChapter5, ch6: renderChapter6, ch7: renderChapter7, ch8: renderChapter8, ch9: renderChapter9 }[id] || renderScratchHome)($('#home'), p) || []);
}
// --- kit box (#/kit): every part of the box in one 3D scene, a row per group; click one to open it -----------------
const kitLabel = (p) => (kitInsideOn && /^(bottom|top) deck$/i.test(p.label) ? 'Bottom + top deck (2 stacked)' : p.label); // in the box the decks share one pocket
let kitOpened = false, kitInsideOn = false, kitPick = null; // kitPick: the kit part last clicked (double-click opens it)
let kitScene = null; const kitScenes = new Map(); // the scene of the open Explore your kit: Robo Coders (build.js) or a Jr. / ESP32 box (kitbox.js)
const KIT_LOOK = { jr: { rim: 0x2fa7e0, card: { bg: '#0f4c81', band: '#2fa7e0', title: 'JR. EXPLORER', sub: 'No-code electronics kit', foot: 'Jr. Explorer · Level 1' } },
  rc: { rim: 0xf08a24, card: { bg: '#1d3b2f', band: '#f08a24', title: 'ESP32 BOARD KIT', sub: 'ESP32 robotics kit', foot: 'ESP32 Board kit · Levels 1–2' } } };
async function showKitScene(current) { // the workbench, unpacked from the kit box (build.js unbox)
  if (kitJr || kitRc) return showKitBoxOf(current, kitJr ? 'jr' : 'rc');
  buildMod ||= await import('./build.js');
  build = await getBuild(null);
  if (current !== item) return;
  kitInfo = { esp: null, modules: [] };
  setupEsp(null); setupBase(null); setupTb(null); setupSensor(null);
  kitInsideOn = false;
  build.unbox(!kitOpened && !matchMedia('(prefers-reduced-motion: reduce)').matches);
  kitOpened = true; // "Open the box again" replays
  build.kitFilter(null);
  kitScene = build;
  if (import.meta.env.DEV) { window.__build = build; window.__stage = stage; } // dev-only: browser checks freeze the unboxing
}
async function showKitBoxOf(current, kit) { // a Jr. / ESP32 kit: its Components parts on a parts mat, out of the kit's own box
  const { createKitBox } = await import('./kitbox.js');
  if (!kitScenes.has(kit)) kitScenes.set(kit, createKitBox({ stage, getModel: async (u) => ((u = await u).isObject3D ? u : mod.getModel(u)), url: (id) => (id === 'rc_board' ? shotModel(id) : modelUrl(id === 'battery' ? 'battery_lead' : id)), name: (id) => KIT_SHORT[id] || byId(id)?.name || pretty(id), look: KIT_LOOK[kit], qty: kit === 'jr' ? JR_BOX : RC_BOX, // the ESP32 board comes with its ESP32 seated; each chassis is packed as decks, brackets and a hardware tray (RC_BOX / JR_BOX)
    groups: (kit === 'jr' ? JR_PART_GROUPS : RC_PART_GROUPS).map(([g, ids]) => [g, ids.filter((id) => manifest.some((m) => m.id === id))]) }));
  const box = await kitScenes.get(kit);
  if (current !== item) return;
  kitInfo = { esp: null, modules: [] };
  setupEsp(null); setupBase(null); setupTb(null); setupSensor(null);
  kitInsideOn = false; kitScene = box;
  box.unbox(!(kitOpened && box.opened) && !matchMedia('(prefers-reduced-motion: reduce)').matches); // each kit's box opens once (Open the box again replays)
  kitOpened = box.opened = true;
  if (import.meta.env.DEV) { window.__kitbox = box; window.__stage = stage; }
}
function showDash([, kind, path = '']) { // #/admin… for YugMinds admins, #/teach for teachers
  if (mode === 'build') leaveBuild();
  mode = 'home';
  scrollTo(0, 0);
  return kind === 'admin' ? renderAdmin($('#home'), path) : renderTeach($('#home'), path);
}
async function showBook(n) { // n = 0: the shelf of books, else one book's page
  if (mode === 'build') leaveBuild();
  mode = 'home';
  scrollTo(0, 0);
  const p = { done, built, name: (id) => byId(id)?.name || pretty(id), parts: partsSeen, firstNew, states: n && teStates(n), staff: isStaff() };
  fillShots(n ? renderBookHub($('#home'), n, p) : renderLauncher($('#home'), { key: 'books', heading: 'Choose your book', items: bookItems(p), back: '#/robotics', backLabel: 'All kits' }));
}
// The base board is only ever shown finished, with the ESP32 and TB6612 seated (model 'base' or 'base+').
const shotModel = (m) => (m === 'cat' ? '/models/cat.glb' /* the title screen's block-coding cat, not a kit part */ : m === 'base+' || m === 'base' ? mod.assembled(modelUrl('base'), [[modelUrl('esp32'), 'anchor_base_esp32_socket'], [modelUrl('tb6612'), 'anchor_base_tb6612_socket']])
  : m === 'rc_board+' || m === 'rc_board' ? mod.assembled(modelUrl('rc_board'), [[modelUrl('esp32'), 'anchor_rc_board_esp32_socket', Math.PI / 2]])
  : m === 'rc_car' ? carShot('rc_board') : m === 'l3_car' ? carShot('base+') : m.startsWith('grid:') ? mod.lineup(m.split(':')[2].split(',').map(modelUrl), +m.split(':')[1]) // grid:cols:part,part… (a book's parts)
  : /^l\d_parts$/.test(m) ? mod.lineup(LEVELS.find((l) => l.n === +m[1]).parts.map(modelUrl)) : modelUrl(m)); // a level's new parts, as listed in levels.js
async function carShot(top) { // a finished car (rc_car: the ESP32 kit's, l3_car: Tech Explorers Level 3's) for a lesson card: chassis, its 4 motors and wheels, the board on the top deck (as loadKit puts them)
  const [g, board] = await Promise.all([mod.assembled(modelUrl('chassis'), []), shotModel(top)]), chassis = g.children[0];
  await stage.mountWheels(chassis, modelUrl('wheel'), modelUrl('tt_motor'));
  g.updateMatrixWorld(true);
  board.position.y = chassis.getObjectByName('anchor_chassis_mount').getWorldPosition(board.position.clone()).y;
  return g.add(board);
}
async function fillShots(shots) { // s.size = [w, h, fit] for big renders (launcher backdrop)
  for (const s of shots) { const src = await mod.thumbnail(await shotModel(s.model), ...(s.size || [])).catch(() => null); if (src) s.el.style.backgroundImage = `url(${src})`; }
}

// --- build guide tab -------------------------------------------------------------------------------
const chassisSeen = new Set(); // the chassis steps shown since the guide was opened
/** the chassis build this guide is: Level 3's Chassis assembly, an ESP32 car project's Chassis step, or null (the full robot guide) */
const chassisId = () => (/^(l3|jr|rc)-chassis$/.test(buildFor) ? buildFor : kitRc && buildFor ? `${buildFor}-chassis` : null);
async function routeBuild(id) {
  if (!buildMod) buildMod = await import('./build.js');
  const project = buildMod.PROJECTS[buildFor] || null, STEPS = buildMod.stepsFor(project), idx = Math.max(0, STEPS.findIndex((s) => s.id === id));
  store.set('buildStep', STEPS[idx].id);
  const entering = mode !== 'build';
  autoPlay = !matchMedia('(prefers-reduced-motion: reduce)').matches; // every step starts playing, so the build carries on from it until you pause
  clearTimeout(autoT); autoT = 0;
  mode = 'build';
  item = { build: true, id: STEPS[idx].id };
  document.querySelectorAll('[data-nav]').forEach((b) => b.setAttribute('aria-current', String(b.dataset.nav === (buildFor && !/^(l3|jr|rc)-chassis$/.test(buildFor) ? 'lessons' : 'build'))));
  ['#build-panel', '#build-head', '#build-tools'].forEach((s) => { $(s).hidden = false; });
  $('.info').hidden = true; $('#code-card').hidden = true; $('#schematic').hidden = true;
  const b = await getBuild(project);
  if (mode !== 'build' || (buildMod.PROJECTS[buildFor] || null) !== project) return; // left the guide (or switched project) while it was loading
  const switched = build !== b; build = b;
  build.st.onUpdate = buildTick;
  build.manual(store.get('buildMode', 'self') === 'self');
  if (import.meta.env.DEV) window.__build = build; // dev-only: lets the browser checks pause the timeline at exact moments
  if (entering || switched) { build.st.step = idx; build.show(); chassisSeen.clear(); } else build.setStep(idx);
  wasPlaying = build.st.playing; // a new step starts playing: its end will move on
  buildDetail = null; build.select(null); renderBuild(); renderStrip(); renderPhases();
}
function leaveBuild() {
  if (buildDetail) { buildDetail = null; build.select(null); }
  stage.untick('build'); stage.setPills(false); stage.focus(null);
  ['#build-panel', '#build-head', '#build-tools'].forEach((s) => { $(s).hidden = true; });
  $('.info').hidden = false;
}
const checksOf = (s) => buildChecks[s.key || s.id] || [];
let buildDetail = null; // part shown in the panel (roverkit-style detail page)
const EYE = '<svg class="eye" viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';
function renderDetail(p) {
  const STEPS = build.steps, i = build.st.step, S = p.step != null ? STEPS[p.step] : null;
  const rows = [...(p.specs || []), ...(p.features || []).map((f) => ['', f])];
  $('#build-panel').innerHTML = `<div class="bp-detail"><div class="bd-top"><button class="bd-back">← Back to step ${i + 1} · ${esc(STEPS[i].label)}</button><kbd>Esc</kbd></div>
    <small class="bd-cat">${esc(p.cat || 'Kit part')}</small><h2>${esc(p.label)}</h2><p>${esc(p.info || '')}</p>
    ${rows.length ? `<h4>Specs</h4><table class="specs">${rows.map(([k, v]) => `<tr><th>${esc(k)}</th><td>${esc(v)}</td></tr>`).join('')}</table>` : ''}</div>
    <footer class="bp-foot">${S ? `<small>Fitted in step ${p.step + 1} · ${esc(S.title)}</small>${p.step !== i ? `<button class="next" data-go="${S.id}">Go to step ${p.step + 1} →</button>` : ''}`
      : '<small>Kit part for the lessons — not mounted on the robot.</small>'}</footer>`;
  const bp = $('#build-panel');
  bp.querySelector('.bd-back').addEventListener('click', closeDetail);
  bp.querySelector('[data-go]')?.addEventListener('click', (e) => { location.hash = bHash(e.target.dataset.go); });
}
function closeDetail() { buildDetail = null; build.select(null); stage.focus(null); renderBuild(); }
function renderBuild() {
  const STEPS = build.steps, i = build.st.step, s = STEPS[i], ticks = checksOf(s);
  if (chassisId()) { chassisSeen.add(i); if (STEPS.every((x, k) => chassisSeen.has(k) || checksOf(x).length === x.checks.length)) recordBuild(chassisId(), false); } // every step gone through (or already ticked): built, with help unless Build it yourself finished it
  $('#build-head span').textContent = `Step ${i + 1} · ${s.title}`;
  if (buildDetail) return renderDetail(buildDetail);
  const need = (s.need || []).map(([n, label, part]) => `<li data-part="${part || ''}"><i class="qty">${n}×</i>${esc(label)}</li>`).join('');
  $('#build-panel').innerHTML = `<header class="bp-head"><i class="num">${String(i + 1).padStart(2, '0')}</i><div><small>${esc(s.kicker)} · Step ${i + 1} of ${STEPS.length}</small><h2>${esc(s.title)}</h2></div></header>
    ${buildFor ? `<nav class="bp-steps" aria-label="Build steps">${STEPS.map((x, k) => { const ok = checksOf(x).length === x.checks.length; return `<a href="${bHash(x.id)}" class="${k === i ? 'now' : ok ? 'done' : ''}"${k === i ? ' aria-current="step"' : ''}><i>${ok && k !== i ? ic('check') : k + 1}</i>${esc(x.label)}</a>`; }).join('')}</nav>` : ''}
    <div class="bp-body"><p>${esc(s.intro)}</p>
    ${s.subs && !s.drive ? `<div class="hand"><div class="seg"><button data-hand="1" aria-pressed="${build.hand.on}">${ic('hand')}Build it yourself</button><button data-hand="0" aria-pressed="${!build.hand.on}">${ic('play')}Watch it</button></div><p id="hand-msg"></p><button id="hand-hold" hidden>${ic('press')}Hold to tighten</button><small id="hand-time"></small></div>` : ''}
    ${s.id === 'code' ? '<div class="upload"><b>Uploading sketch</b><div class="bar"><i id="upload-fill"></i></div><span id="upload-pct">0%</span></div>' : ''}
    ${s.drive ? `<div class="drive">
      <div class="dpad"><button data-d="f" aria-label="Forward">${ic('up')}</button><button data-d="l" aria-label="Left">${ic('left')}</button><button data-d="s" aria-label="Stop">${ic('stop')}</button><button data-d="r" aria-label="Right">${ic('right')}</button><button data-d="b" aria-label="Back">${ic('down')}</button></div>
      <div class="dctl"><label>Speed <input type="range" min="20" max="100" value="${Math.round(build.drv.speed * 100)}" id="drv-speed"></label>
        <div class="seg"><button data-mode="manual" aria-pressed="true">Manual</button><button data-mode="auto">Auto</button></div>
        <button class="chase" id="drv-chase" aria-pressed="false">Chase view (C)</button>
        <div class="tele" id="drv-tele"></div></div></div>` : ''}
    ${need ? `<h4>You’ll need</h4><ul class="need">${need}</ul>` : ''}
    <h4>${i === 0 ? 'Bill of materials' : 'Do this'} <em>${ticks.length} / ${s.checks.length}</em></h4>
    <ol class="ticks${s.subs ? ' subs' : ''}">${s.checks.map((c, k) => s.subs?.[k]
      ? `<li data-sub="${k}"><input type="checkbox" data-k="${k}"${ticks.includes(k) ? ' checked' : ''} aria-label="Done"><button class="sub" title="Play this part of the step"><i class="n">${k + 1}</i><span>${esc(c)}</span><svg class="play" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg></button></li>`
      : `<li${s.bom?.[k] ? ` data-bom="${k}"` : ''}><label><input type="checkbox" data-k="${k}"${ticks.includes(k) ? ' checked' : ''}><span>${esc(c)}</span>${s.bom?.[k] ? EYE : ''}</label></li>`).join('')}</ol></div>
    <footer class="bp-foot"><button data-step="-1"${i === 0 ? ' disabled' : ''}>← Back</button><small>← → steps · Space play · E explode</small>${buildFor === 'l3-chassis' && i === STEPS.length - 1 ? `<button class="next" data-finish>Next lesson: ${esc(lessonsOf()[1]?.cardTitle || 'the book')} →</button>`
      : buildFor && !/^(jr|rc)-chassis$/.test(buildFor) && i === STEPS.length - 1 ? '<button class="next" data-ph="drive">Next: drive it in the arena →</button>'
      : `<button class="next" data-step="1"${i === STEPS.length - 1 ? ' disabled' : ''}>${i < STEPS.length - 1 ? `Next: ${esc(STEPS[i + 1].label)} →` : 'Done'}</button>`}</footer>`;
  const bp = $('#build-panel');
  bp.querySelectorAll('[data-hand]').forEach((b) => b.addEventListener('click', () => { const on = b.dataset.hand === '1'; store.set('buildMode', on ? 'self' : 'watch'); build.manual(on); renderBuild(); }));
  const hold = bp.querySelector('#hand-hold');
  if (hold) { hold.addEventListener('pointerdown', (e) => { build.hold(true); hold.setPointerCapture(e.pointerId); }); ['pointerup', 'pointercancel'].forEach((ev) => hold.addEventListener(ev, () => build.hold(false))); }
  bp.querySelectorAll('[data-step]').forEach((b) => b.addEventListener('click', () => stepBuild(+b.dataset.step)));
  bp.querySelector('[data-ph]')?.addEventListener('click', () => flowNext('drive'));
  bp.querySelector('[data-finish]')?.addEventListener('click', () => flowNext('lesson'));
  bp.querySelectorAll('input[data-k]').forEach((c) => c.addEventListener('change', () => {
    const set = new Set(checksOf(s)); c.checked ? set.add(+c.dataset.k) : set.delete(+c.dataset.k);
    buildChecks[s.key || s.id] = [...set]; store.set('buildChecks', buildChecks);
    bp.querySelector('h4 em').textContent = `${set.size} / ${s.checks.length}`; renderStrip();
  }));
  bp.querySelectorAll('.need li[data-part]').forEach((li) => { // hover isolates the part (everything else ghosted), click opens its page
    const p = build.partById[li.dataset.part];
    if (!p) return;
    const info = build.infoFor(`build:${p.id}`);
    li.addEventListener('mouseenter', () => build.isolate(info.ids));
    li.addEventListener('mouseleave', () => build.isolate(null));
    li.addEventListener('click', () => focusBuildPart(info));
  });
  bp.querySelectorAll('[data-sub] .sub').forEach((b) => b.addEventListener('click', () => build.seek(+b.parentElement.dataset.sub)));
  subShown = null;
  bp.querySelectorAll('[data-bom]').forEach((li) => {
    li.addEventListener('mouseenter', () => build.isolate(s.bom[li.dataset.bom]));
    li.addEventListener('mouseleave', () => build.isolate(null));
  });
  if (s.drive) {
    const dirs = { f: [1, 1], b: [-1, -1], l: [-1, 1], r: [1, -1], s: [0, 0] };
    bp.querySelectorAll('[data-d]').forEach((b) => {
      b.addEventListener('pointerdown', (e) => { e.preventDefault(); holdDrive(b.dataset.d, true, dirs); });
      b.addEventListener('pointerup', () => holdDrive(b.dataset.d, false, dirs));
      b.addEventListener('pointerleave', () => holdDrive(b.dataset.d, false, dirs));
    });
    $('#drv-speed').addEventListener('input', (e) => { build.drv.speed = e.target.value / 100; });
    bp.querySelectorAll('[data-mode]').forEach((b) => b.addEventListener('click', () => {
      build.drv.mode = b.dataset.mode; build.drv.L = build.drv.R = 0;
      bp.querySelectorAll('[data-mode]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    }));
    $('#drv-chase').addEventListener('click', toggleChase);
  }
}
const held = [];
function holdDrive(d, down, dirs = { f: [1, 1], b: [-1, -1], l: [-1, 1], r: [1, -1], s: [0, 0] }) { // latest held direction wins
  const i = held.indexOf(d);
  if (i >= 0) held.splice(i, 1);
  if (down && d !== 's') held.push(d);
  if (d === 's' && down) held.length = 0;
  if (mode !== 'build') return arenaDrive(...dirs[held.at(-1) || 's']);
  if (build.drv.mode === 'auto' && down) { build.drv.mode = 'manual'; document.querySelectorAll('[data-mode]').forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.mode === 'manual'))); }
  [build.drv.L, build.drv.R] = dirs[held.at(-1) || 's'];
}
function toggleChase() { build.drv.chase = !build.drv.chase; $('#drv-chase')?.setAttribute('aria-pressed', String(build.drv.chase)); }
function stepBuild(d) { const S = build.steps, i = build.st.step + d; if (i >= 0 && i < S.length) location.hash = bHash(S[i].id); }
function focusBuildPart(p) { // p: build.infoFor() result → detail page in the panel, rings + fly on the stage
  buildDetail = p; renderDetail(p);
  build.isolate(null); build.select(p.ids);
  stage.focus(p.obj, { title: p.label, html: '' });
  $('#focus').hidden = true; // the panel carries the text
}
let subShown = null;
// --- auto-play: while Play shows pause, each finished step moves on to the next (a short pause first) until the build's last step. Only Pause stops it ---
let autoPlay = true, autoT = 0, wasPlaying = false;
function stopAuto() { autoPlay = false; clearTimeout(autoT); autoT = 0; }
function togglePlay() { const on = build.play(); autoPlay = on; wasPlaying = on; if (!on) stopAuto(); }
function autoNext(st) {
  const S = build.steps, i = st.step, done = wasPlaying && !st.playing;
  wasPlaying = st.playing;
  if (!autoPlay || autoT || build.hand.wait || !(done || (i === 0 && !st.playing)) || i >= S.length - 1 || S[i + 1].drive) return; // the parts list plays at once; stop before driving; never while Build it yourself waits for the student
  const go = () => { // a part's page open: wait until it is closed
    if (!autoPlay || mode !== 'build' || build.st.step !== i) { autoT = 0; return; }
    if (buildDetail) { autoT = setTimeout(go, 1500); return; }
    autoT = 0; stepBuild(1);
  };
  autoT = setTimeout(go, i === 0 ? 4000 : 1500); // a moment to read the parts list / see the finished step
}
const clock = (x) => `${Math.floor(x / 60)}:${String(x % 60).padStart(2, '0')}`;
/** Build it yourself: what to do next, the Tighten button, the clock; the finished build saves its best time */
function handTick() {
  const h = build.hand, msg = $('#hand-msg');
  if (!msg) return;
  const text = !h.on ? '' : h.wait === 'pick' ? `Next: click the ${build.need() || 'ringed parts'} on the parts mat.` : h.wait === 'tighten' ? `Press and hold to tighten them: ${h.tight.done} of ${h.tight.total} done.` : '';
  if (msg.textContent !== text) msg.textContent = text;
  $('#hand-hold').hidden = h.wait !== 'tighten';
  const key = buildFor || 'robot', best = store.get(`buildBest:${key}`, 0), sec = h.t0 ? Math.round((performance.now() - h.t0) / 1000) : 0;
  const tt = h.on && h.t0 ? `${clock(sec)}${best ? `, best ${clock(best)}` : ''}` : best && h.on ? `Best ${clock(best)}` : '', ht = $('#hand-time');
  if (ht.dataset.t !== tt) { ht.dataset.t = tt; ht.innerHTML = (h.on && h.t0 ? ic('timer') : '') + esc(tt); }
  const last = build.steps.findLastIndex((x) => x.subs && !x.drive), w = build.subTimes();
  if (h.on && h.t0 && build.st.step === last && w && h.k >= w.length) {
    const b = bestTime(store, key, sec);
    h.t0 = 0;
    if (chassisId()) recordBuild(chassisId(), true);
    stage.showTip(`<b>Built in ${clock(sec)}</b><small>${b === sec ? 'a new best time!' : `your best is ${clock(b)}`}</small>`);
    sfx.ok();
  }
}
function buildTick(st, drv) {
  autoNext(st);
  handTick();
  const k = build.subNow();
  if (k !== subShown) { // the line of "Do this" that is playing now
    subShown = k;
    document.querySelectorAll('#build-panel [data-sub]').forEach((li) => li.classList.toggle('now', +li.dataset.sub === k));
  }
  const play = $('[data-b="play"]');
  if (play) play.innerHTML = st.playing || autoT ? '<svg viewBox="0 0 24 24"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>' : '<svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>';
  const f = document.getElementById('upload-fill');
  if (f) { f.style.width = `${Math.round(st.upload * 100)}%`; $('#upload-pct').textContent = st.upload >= 1 ? 'Done' : `${Math.round(st.upload * 100)}%`; }
  const t = document.getElementById('drv-tele');
  if (t) { const w = (v) => (v > 0 ? 'forward' : v < 0 ? 'back' : 'stop'); t.textContent = `Left: ${w(drv.L)} · Right: ${w(drv.R)} · Distance ahead: ${drv.dist.toFixed(0)} cm`; }
}

function partCallouts(m) {
  const only = SENSORS[m.id]?.callouts;
  return m.anchors.filter((a) => !(a in (m.pins || {})) && (!only || only.includes(a.replace(`anchor_${m.id}_`, ''))) && !/_(bolt|nut|bracket|motor_mount|caster_screw|caster_nut|board_hole)_|^anchor_servo_lead_|^anchor_chassis_2wd_battery$/.test(a)).map((a) => { // hardware is labelled in the build guide
    const key = a.replace(`anchor_${m.id}_`, '');
    const named = m.id === 'base' ? (BASE_PART[key] || PORT_DOC[key])?.[0] : m.id === 'esp32' ? PART_INFO[key]?.[0] : SENSORS[m.id] ? SENSORS[m.id].part[sensorKey(m.id, `${m.id}_${key}`)]?.[0] : null;
    return { anchor: a, title: named || PART_LABELS[key] || pretty(key), body: '' };
  });
}

function onPart(name) {
  if (!name) return;
  const jst = /^tray_jst(\d)$/.exec(name);
  if (jst) return pickCable(+jst[1]); // a cable picked off the desk
  const pin = /^rc_pick_(sig|gnd|5v)$/.exec(name);
  if (pin) return pickRole(pin[1]); // a pin label over the ESP32 Board column
  const leg = /^led_leg_(anode|cathode)$/.exec(name);
  if (leg) return pickLeg(leg[1]); // "Meet the LED": the student clicked a leg
  if (wireClick(name)) return;
  if (item?.kitbox) { // click: the part's name where you clicked; double-click opens its page
    const p = kitScene?.infoFor(name); kitPick = p?.part || null;
    stage.showTip(p ? `<b>${esc(kitLabel(p))}</b><small>${p.part ? `${p.group || BADGE[partLevel(p.part)]} · double-click to open` : 'in the kit'}</small>` : '');
    return;
  }
  if (mode === 'build') {
    const p = build.infoFor(name);
    const r = p && build.hand.wait === 'pick' ? build.pick(p.ids || []) : null;
    if (r === 'ok') { sfx.move(); stage.showTip(''); return; }
    if (r === 'wrong') { sfx.locked(); stage.showTip(`<b>Not that one yet</b><small>Next: ${esc(build.need() || 'the ringed parts')}</small>`); return; }
    if (p) focusBuildPart(p);
    return;
  }
  if (espNode && name.startsWith('esp32_') && focusEsp(name.slice(6))) return;
  if (baseNode && name.startsWith('base_') && focusBase(name.slice(5))) return;
  if (tbNode && name.startsWith('tb6612_') && focusTb(name.slice(7))) return;
  if (rig && /^obstacle/.test(name)) return focusObstacle();
  if (lamp2 && /^lamp2/.test(name)) return focusLamp(lamp2);
  if (lamp && /^lamp/.test(name)) return focusLamp();
  if (irRig && name === 'ir_target') return focusIr();
  if (sensorNode && name.startsWith(`${sensorId}_`) && focusSensor(name)) return;
  const key = (item?.id && name.startsWith(`${item.id}_`) ? name.slice(item.id.length + 1) : name.replace(/^[a-z0-9]+_/, '')).replace(/_\d+$/, ''); // the model id may hold _ (jumper_ff)
  stage.showTip(`<b>${esc(PART_LABELS[key] || pretty(key))}</b><small>${esc(name)}</small>`);
}

// --- the ESP32 as a real board: artwork, power, buttons, USB, pins ----------------------------
const powered = () => ((item.kit?.length || item.chassis) ? basePower : usbPlugged); // kits run from the battery through SW1
function setupEsp(node) {
  espNode = node || null;
  pinGlow.clear();
  toggleSchem(schemSaved());
  if (!espNode) return;
  stage.decals(espNode, ESP32_DECALS);
  stage.hitAreas(espNode, /^esp32_pin_/);
  if (!(item.kit?.length || item.chassis || item.id === 'base')) stage.usbCable(espNode, usbPlugged); // the base board runs from its battery
  powerLed();
}
const powerLed = () => espNode && stage.glow(espNode, 'esp32_led_power', powered(), 0xff3020, 'anchor_esp32_led_power', 6);
function toggleSchem(on) {
  showSchem = on;
  store.set(schemKey(), on);
  const esp = item.part ? item.id === 'esp32' : item.model === 'esp32' && !(item.kit?.length || item.chassis);
  const base = item.part ? item.id === 'base' : !item.rcLesson && !!(item.kit?.length || item.chassis);
  const drawn = item.rcLesson ? RC_SCHEMATIC : item.part && (item.id === 'rc_board' ? RC_SCHEMATIC : PART_SCHEMATICS[item.id]), gas = item.part && SCHEM_IMG.has(item.id); // drawn in code / image in public/schematics
  $('#schematic .title').textContent = esp || drawn || gas ? 'Schematic' : 'Port map';
  $('#schematic .body').innerHTML = esp ? ESP32_SCHEMATIC : drawn ? drawn : gas ? `<img class="schem-img" src="/schematics/${item.id}.png" alt="${esc(item.name)} schematic">` : base ? portMap(PORTS, new Set((item.kit || []).map((m) => m.port))) : '';
  $('#schematic').hidden = !(on && (esp || base || drawn || gas));
  stage.layoutTags?.();
  $('[data-act="schematic"]').classList.toggle('on', on);
}
const tagChips = (tags) => tags.map((t) => `<i class="chip ${t}">${t === 'adc1' || t === 'adc2' ? t.toUpperCase() : t}</i>`).join('');
function focusEsp(key) {
  key = key.replace(/^pin_/, '').replace(/_cap$/, '').replace(/_spacer$/, '');
  key = { pins_left: 'header_l', pins_right: 'header_r', module_shield: 'module', module_pads: 'module', usb_port: 'usb', passive_ends: 'passives', resistors: 'passives', cap_tantalum_band: 'cap_tantalum', cap_tantalum_ends: 'cap_tantalum', diode_band: 'diode', diode_ends: 'diode', transistor_1_legs: 'transistor_1', transistor_2: 'transistor_1', transistor_2_legs: 'transistor_1' }[key] || key;
  const get = (n) => espNode.getObjectByName(`esp32_${n}`), anchor = (n) => espNode.getObjectByName(`anchor_esp32_${n}`);
  if (PIN_INFO[key]) {
    const [label, tags, note] = PIN_INFO[key], gpio = PIN_GPIO[key];
    const ports = Object.entries(PORTS).filter(([, p]) => Object.values(p.pins).includes(gpio)).map(([n]) => n.toUpperCase());
    const live = running?.hw.pins.get(gpio)?.v;
    stage.focus(get(`pin_${key}`), { title: label, anchor: anchor(key), html: `<div class="chips-row">${tagChips(tags)}</div><p>${esc(note)}</p>` +
      (tags.includes('adc2') ? `<p class="muted small">${esc(TAG_NOTE.adc2)}</p>` : '') +
      (ports.length ? `<p class="small">Kit port: <b>${ports.join(', ')}</b></p>` : '') + (gpio != null && running ? `<p class="small">Now: <b>${live ? 'HIGH' : 'LOW'}</b></p>` : '') });
    return true;
  }
  if (!PART_INFO[key]) return false;
  if (key === 'usb') toggleUsb();
  const side = { header_l: -1, header_r: 1 }[key];
  const target = side ? Object.keys(PIN_INFO).map((p) => get(`pin_${p}`)).filter((o) => o && Math.sign(o.position.x) === side)
    : key === 'module' ? [get('module'), get('module_shield')] : [get(key)].filter(Boolean);
  const [title, body] = PART_INFO[key];
  stage.focus(target, { title, anchor: anchor(side ? (side < 0 ? 'pins_left' : 'pins_right') : key) || target[0], html: `<p>${esc(body)}</p>` +
    (key === 'usb' ? `<p class="small">Cable: <b>${usbPlugged ? 'plugged in' : 'unplugged'}</b></p>` : '') });
  return true;
}
// --- the base board: silkscreen, power switch, slide switches, jumper, ports ------------------------
function setupBase(node) {
  baseNode = node || null;
  if (!baseNode) return;
  LOGO.decode().catch(() => {}).then(() => stage.decals(node, BASE_DECALS)); // the board prints the YUGMINDS logo
  stage.move(baseNode, 'base_sw1_cap', [0, basePower ? -1.2 : 0, 0]);
  Object.entries(flipped).forEach(([n, on]) => stage.move(baseNode, `base_${n}_knob`, [on ? 3 : 0, 0, 0]));
}
// mesh/anchor suffix → { title, sub, html, kind, key }
function baseInfo(k) {
  k = k.replace(/^(u[12]|tb6612_socket_[lr])_hole_\d+$/, '$1').replace(/_(cap|knob|jumper|pins|bore)$/, '');
  const port = Object.keys(PORT_DOC).find((p) => k === p || k.startsWith(`${p}_pin`));
  if (port) {
    const [title, kind, desc] = PORT_DOC[port], n = +(k.match(/_pin_?(\d)$/)?.[1] || 0);
    const role = n && Object.keys(PORTS[port]?.pins || {}).length === 1 ? PORT_PIN_ROLE[n] : '';
    return { key: port, title, sub: n ? `pin ${n}${role ? ` · ${role}` : ''}` : kind, desc, port };
  }
  const part = k.replace(/_[lr]$/, '').replace(/^hole_\d+$/, 'hole').replace(/^smd_\d+$/, 'smd').replace(/^power_module.*$/, 'power_module');
  if (BASE_PART[part]) return { key: part, title: BASE_PART[part][0], desc: BASE_PART[part][1] };
  return null;
}
function focusBase(k) {
  const info = baseInfo(k);
  if (!info) return false;
  const get = (n) => baseNode.getObjectByName(`base_${n}`);
  let extra = '';
  if (info.key === 'sw1') {
    basePower = !basePower;
    stage.move(baseNode, 'base_sw1_cap', [0, basePower ? -1.2 : 0, 0]);
    if (!basePower) stopSim();
    powerLed();
    if (!item.part) serialLine(basePower ? 'SW1 on — the kit has power.' : 'SW1 off — the kit is off.', basePower ? 'sys' : 'warn');
    extra = `<p class="small">Power: <b>${basePower ? 'ON' : 'OFF'}</b></p>`;
  } else if (flipped[info.key] !== undefined) {
    flipped[info.key] = !flipped[info.key];
    stage.move(baseNode, `base_${info.key}_knob`, [flipped[info.key] ? 3 : 0, 0, 0]);
    const v = info.key === 'switch_motor_v' ? (flipped[info.key] ? '5 V rail' : '7 V battery') : (flipped[info.key] ? '3.3 V' : '5 V');
    extra = `<p class="small">Set to: <b>${v}</b></p>`;
  }
  if (info.port) {
    const gp = Object.entries(PORTS[info.port]?.pins || {}).map(([n, g]) => `pin ${n} → <b>IO${g}</b>${running ? ` (${running.hw.pins.get(g)?.v ? 'HIGH' : 'LOW'})` : ''}`);
    const mods = allLessons().filter((l) => l.kit.some((m) => m.port === info.port)).map((l) => `Level ${l.level} · ${l.cardTitle}`);
    extra = (gp.length ? `<p class="small">${gp.join(' · ')}</p>` : '') + (Object.keys(PORTS[info.port]?.pins || {}).length === 1 ? '<p class="small muted">Pins: 1 VCC · 2 GND · 3 signal</p>' : '') +
      (mods.length ? `<p class="small">Used in: ${mods.map(esc).join(', ')}</p>` : '');
  }
  const target = info.port ? [get(info.port)].filter(Boolean)
    : { esp32_socket: ['u2', 'u1'], tb6612_socket: ['tb6612_socket_l', 'tb6612_socket_r'], power_module: ['power_module'], sw1: ['sw1', 'sw1_cap'],
      switch_motor_v: ['switch_motor_v'], switch_i2c_v: ['switch_i2c_v'], u1: ['u1'], u2: ['u2'], smd: ['smd_1', 'smd_2', 'smd_3'], pcb: ['pcb'], hole: ['hole_1'] }[info.key]?.map(get).filter(Boolean);
  if (!target?.length) return false;
  stage.focus(target, { title: info.title, html: `<p>${esc(info.desc)}</p>${extra}`, anchor: baseNode.getObjectByName(`anchor_base_${info.key}`) || undefined });
  return true;
}

// --- TB6612: pin cards, logic playground on its own page, live pins in kits ------------------------
function setupTb(node) {
  tbNode = node || null;
  if (!tbNode) return;
  stage.decals(tbNode, TB_DECALS);
  stage.hitAreas(tbNode, /^tb6612_pin_/);
}
function tbCard() {
  const v = (k) => (running ? running.hw.pins.get(TB_GPIO[k])?.v || 0 : tbLogic[k]);
  const a = bridge(v('ain1'), v('ain2'), tbLogic.stby), b = bridge(v('bin1'), v('bin2'), tbLogic.stby);
  const hl = (k) => `<b class="${v(k) ? 'hi' : ''}">${v(k) ? 'H' : 'L'}</b>`;
  return `<table class="truth"><tr><th></th><th>IN1</th><th>IN2</th><th>Motor</th></tr>` +
    `<tr><td>A · left</td><td>${hl('ain1')}</td><td>${hl('ain2')}</td><td>${bridgeText(a)}</td></tr>` +
    `<tr><td>B · right</td><td>${hl('bin1')}</td><td>${hl('bin2')}</td><td>${bridgeText(b)}</td></tr></table>` +
    (item.part ? '<p class="small muted">Click AIN1, AIN2, BIN1, BIN2 or STBY on the board to flip them.</p>' : '');
}
function focusTb(k) {
  k = k.replace(/^pin_/, '');
  const get = (n) => tbNode.getObjectByName(`tb6612_${n}`);
  if (/^chip/.test(k)) { stage.focus([get('chip')], { title: 'TB6612FNG', html: `<p>Two H-bridges: each one can push current through a motor either way, or stop it.</p>${tbCard()}` }); return true; }
  if (!TB_PIN[k]) return false;
  if (item.part && (k in tbLogic)) tbLogic[k] ^= 1;
  const [label, group, desc] = TB_PIN[k];
  const state = item.part && k in tbLogic ? `<p class="small">${label} is <b>${tbLogic[k] ? 'HIGH' : 'LOW'}</b></p>` : '';
  stage.focus(get(`pin_${k}`), { title: label, anchor: tbNode.getObjectByName(`anchor_tb6612_${k}`), html: `<div class="chips-row"><i class="chip ${group === 'direction' ? 'digital' : group === 'motor' ? 'dac' : group === 'power' ? 'power' : 'uart'}">${group}</i></div><p>${esc(desc)}</p>${state}${['ain1', 'ain2', 'bin1', 'bin2', 'stby', 'pwma', 'pwmb'].includes(k) || /o\d/.test(k) ? tbCard() : ''}` });
  return true;
}

// --- comparator sensor pages (gas, mic): sensor slider and R6 trimmer drive the signal, DO and the S LED ---
let sensorNode = null, sensorId = null, warmT = null, micStream = null, clapRaf = 0;
const sense = { level: 0, thr: 2.5, warm: true };
function setupSensor(node, id) {
  sensorNode = node || null; sensorId = id;
  clearTimeout(warmT); stopMic(); buzzStop(); jrBeep(false); Object.assign(jr, { ip: [0, 0, 0, 0], power: true, hold: [0, 0, 0, 0], level: {}, kit: [] }); clearInterval(sv.sweep); Object.assign(sv, { deg: 90, sweep: 0 }); clearInterval(sonar.auto); clearTimeout(sonar.t); Object.assign(sonar, { cm: 50, auto: 0, last: null }); Object.assign(btn, { down: false, count: 0, trace: [] }); clearInterval(dht.breath); clearInterval(ledm.blink); Object.assign(ledm, { on: 0, duty: 255, blink: 0 }); clearTimeout(tl.timer); Object.assign(tl, { on: { red: 0, yellow: 0, green: 0 }, cycle: false });
  if (!sensorNode) return;
  const s = SENSORS[id];
  sensorDecals(sensorNode, id, ledm.tint);
  stage.hitAreas(sensorNode, new RegExp(`^${id}_xh_pin_`));
  sense.level = s.start ?? 0; sense.white = true; sense.warm = !s.warm;
  if (s.screen) stage.oled(sensorNode, oledMsg.text, oledMsg.invert, `anchor_${id}_screen`);
  Object.assign(ttp, { q: 0, last: false, tog: 0, ahlb: 0 }); touching = false;
  stage.glow(sensorNode, `${id}_led_power`, true, s.leds?.[0] ?? 0xffc21a, `anchor_${id}_led_power`, 6);
  (s.glow || []).forEach(([n, c, a, size]) => stage.glow(sensorNode, `${id}_${n}`, true, c, `anchor_${id}_${a}`, size));
  if (s.warm) warmT = setTimeout(() => { sense.warm = true; sensorUpdate(); }, s.warm);
  sensorUpdate();
}
function sensorUpdate() {
  if (!sensorNode) return;
  if (SENSORS[sensorId].touch) return touchUpdate();
  if (SENSORS[sensorId].screen) return;
  if (SENSORS[sensorId].lights) return lightsUpdate();
  if (SENSORS[sensorId].buzz) return buzzUpdate();
  if (SENSORS[sensorId].leds) return ledsUpdate();
  if (SENSORS[sensorId].led) return ledUpdate();
  if (SENSORS[sensorId].dht) return dhtUpdate();
  if (SENSORS[sensorId].btn) return btnUpdate();
  if (SENSORS[sensorId].sonar) return sonarUpdate();
  if (SENSORS[sensorId].servo) return servoUpdate();
  if (SENSORS[sensorId].jr) return jrUpdate();
  if (SENSORS[sensorId].rc) return rcUpdate();
  const s = SENSORS[sensorId], v = s.read(sense.level, sense), hit = sense.warm && (s.low ? v < sense.thr : v > sense.thr);
  if (s.wet) stage.wet(sensorNode, s.wet[0], sense.level, s.surface ? [...s.wet[1], sense.white] : s.wet[1]);
  stage.glow(sensorNode, `${sensorId}_led_signal`, hit, s.leds?.[1] ?? 0xffc21a, `anchor_${sensorId}_led_signal`, 6);
  const screw = sensorNode.getObjectByName(`${sensorId}_pot_screw`);
  if (screw) screw.rotation.y = -(sense.thr / 5 - 0.5) * 1.5 * Math.PI;   // 270° trimmer travel
  const box = document.querySelector('.cmpbox');
  if (!box) return;
  box.querySelector('.ao i').style.width = `${(v / 5) * 100}%`;
  box.querySelector('.ao b').style.left = `${(sense.thr / 5) * 100}%`;
  box.querySelector('[data-k="level"]').value = sense.level;
  box.querySelector('[data-o="level"]').textContent = `${s.unit ? sense.level : Math.round(sense.level)} ${s.unit || '%'}`;
  const sf = box.querySelector('[data-a="surface"]'); if (sf) sf.innerHTML = `<i class="swatch${sense.white ? ' white' : ''}"></i>${sense.white ? 'White surface' : 'Black surface'}`;
  box.querySelector('[data-o="thr"]').textContent = `${sense.thr.toFixed(1)} V`;
  box.querySelector('.read').innerHTML = sense.warm
    ? `${s.signal} <b>${v.toFixed(2)} V</b> · ${s.out || 'DO'} <b class="${hit ? 'hi' : ''}">${hit ? 'LOW' : 'HIGH'}</b> — ${s.say(hit)}`
    : 'Heater warming up… readings are not ready yet.';
}
function sensorCard() {
  const s = SENSORS[sensorId];
  const [lo, hi, step] = s.range || [0, 100, 1];
  return `<div class="gasbox cmpbox"><label>${esc(s.input)} <input type="range" min="${lo}" max="${hi}" step="${step}" value="${sense.level}" data-k="level"><output data-o="level"></output></label>` +
    `<label>R6 threshold <input type="range" min="0.5" max="4.5" step="0.1" value="${sense.thr}" data-k="thr"><output data-o="thr"></output></label>` +
    `<div class="ao" title="${esc(s.signal)} voltage, the marker is the R6 threshold"><i></i><b></b></div><p class="read small"></p>` +
    (s.surface ? '<div class="row-btns"><button type="button" data-a="surface"></button></div>' + (s.wet ? '<p class="small muted">The card in front of the sensor is the obstacle; its distance is drawn shorter than real.</p>' : '') : '') +
    (s.clap ? `<div class="row-btns"><button type="button" data-a="clap">${ic('clap')}Clap</button><button type="button" data-a="mic">${micStream ? `${ic('stop')}Stop my microphone` : `${ic('mic')}Use my microphone`}</button></div>` : '') + '</div>';
}
function clap() {
  cancelAnimationFrame(clapRaf);
  sense.level = 95;
  const fall = () => { sense.level = sense.level > 3 ? sense.level * 0.86 : 0; sensorUpdate(); if (sense.level) clapRaf = requestAnimationFrame(fall); };
  fall();
}
function stopMic() { micStream?.getTracks().forEach((t) => t.stop()); micStream = null; }
async function useMic(btn) {
  if (micStream) { stopMic(); btn.innerHTML = `${ic('mic')}Use my microphone`; sense.level = 0; return sensorUpdate(); }
  try {
    micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
  } catch { btn.textContent = 'Microphone not allowed'; return; }
  btn.innerHTML = `${ic('stop')}Stop my microphone`;
  const ctx = new AudioContext(), an = ctx.createAnalyser(), buf = new Float32Array(an.fftSize);
  ctx.createMediaStreamSource(micStream).connect(an);
  const loop = () => {
    if (!micStream || sensorId !== 'mic' || !sensorNode) { stopMic(); ctx.close(); return; }
    an.getFloatTimeDomainData(buf);
    let peak = 0; for (const x of buf) peak = Math.max(peak, Math.abs(x));
    sense.level = Math.round(Math.min(100, peak * 160)); // ponytail: fixed gain; a calibration knob if laptop mics differ a lot
    sensorUpdate();
    requestAnimationFrame(loop);
  };
  loop();
}
function focusSensor(name) {
  const s = SENSORS[sensorId], k = sensorKey(sensorId, name), info = s.part[k];
  if (!info) return false;
  if (s.touch) return focusTouch(name, k, info);
  if (s.screen) return focusOled(name, k, info);
  if (s.lights) return focusTraffic(name, k, info);
  if (s.buzz) return focusBuzzer(name, k, info);
  if (s.leds) return focusLeds(name, k, info);
  if (s.led) return focusLed(name, k, info);
  if (s.dht) return focusDht(name, k, info);
  if (s.btn) return focusBtn(name, k, info);
  if (s.sonar) return focusSonar(name, k, info);
  if (s.servo) return focusServo(name, k, info);
  if (s.jr) return focusJr(name, k, info);
  if (s.rc) return focusRc(name, k, info);
  if (k === 'pot') sense.thr = sense.thr >= 4.5 ? 0.5 : sense.thr + 0.5; // each click turns R6 a step
  const get = (n) => sensorNode.getObjectByName(`${sensorId}_${n}`);
  const target = s.focus[k] ? s.focus[k].map(get).filter(Boolean) : sensorNode.getObjectByName(name);
  stage.focus(target, { title: info[0], anchor: sensorNode.getObjectByName(`anchor_${sensorId}_${s.anchor[k] || k}`), html: `<p>${esc(info[1])}</p>${item.part ? sensorCard() : ''}` });
  document.querySelectorAll('.gasbox input').forEach((inp) => inp.addEventListener('input', () => { sense[inp.dataset.k] = +inp.value; sensorUpdate(); }));
  document.querySelector('.gasbox [data-a="clap"]')?.addEventListener('click', clap);
  document.querySelector('.gasbox [data-a="surface"]')?.addEventListener('click', () => { sense.white = !sense.white; sensorUpdate(); });
  document.querySelector('.gasbox [data-a="mic"]')?.addEventListener('click', (e) => useMic(e.currentTarget));
  sensorUpdate();
  return true;
}

// --- Jr. Explorer kit: no code. Inputs on IP1..IP4 drive OP1..OP4, LED1..LED4 and the motor sockets (jrBoard). On the board page
// the four inputs are switches; in a lesson they come from the plugged-in modules (button, touch, sensors) --------------------------
const jr = { ip: [0, 0, 0, 0], power: true, hold: [0, 0, 0, 0], level: {}, kit: [], room: 20, out: {} }; // out: ports whose probe is pulled out of the soil (reads dry) // room: the Jr. LDR lesson's room light (%), on top of its desk lamp
const MOTOR_TXT = { 1: 'forward ⟳', '-1': 'backward ⟲', 0: 'stopped', brake: 'braking (both sides on)' };
const SENSE_UI = { ldr: ['Light', 'dark', 'bright'], ir: ['Hand closeness', 'far', 'near'], mic: ['Sound', 'quiet', 'loud'], soil: ['Soil wetness', 'dry', 'wet'],
  rain: ['Rain on the plate', 'dry', 'wet'], gas: ['Gas / smoke', 'clean', 'smoky'] };
const jrMods = () => (item.part ? [] : jr.kit);
const onPort = (port) => jrMods().find((m) => m.port === port);           // the loaded 3D module (effects)
const jrRead = (port) => (jr.out[port] ? 0 : jr.level[port] ?? 0); // what a sensor reads: a probe pulled out of the soil reads the air, dry
const inLesson = (port) => (item.part ? null : item.kit?.find((m) => m.port === port)); // the lesson's parts list (controls, logic): known before the 3D loads
/** IP signals: switches on the board page; module states in a lesson (sensors: LOW when they detect, i.e. level > 50) */
function jrInputs() {
  if (item.part || item.id === 'jr-meet') return jr.ip; // the board on its own: the four switches are the inputs
  return [1, 2, 3, 4].map((n) => {
    const m = inLesson(`ip${n}`);
    if (!m) return 0;
    if (JR_INVERTED.has(m.id)) return jrRead(m.port) > 50 ? 0 : 1;
    return jr.hold[n - 1];
  });
}
let jrAudio = null, jrOsc = null;
/** a floating input (nothing plugged in, Project 4): it reads noise, so each pin holds a random HIGH / LOW for 0.4–1.6 s, then picks again */
const floatPins = {};
function floatRead(g) {
  const f = (floatPins[g] ||= { v: 0, until: 0 }), now = performance.now();
  if (now >= f.until) { f.v = +(Math.random() < 0.5); f.until = now + 400 + Math.random() * 1200; }
  return f.v;
}
// ponytail: a fair coin per pin; a real floating ESP32 pin leans one way and follows your hand nearby
let buzzMuted = store.get('buzzMute', false); // the buzzer button: silence the buzzer only (other sounds stay)
function jrBeep(on) { // the kit buzzer is active: a steady ~2.3 kHz tone while its OP socket is on
  jrBeep.want = on; on = on && !buzzMuted;
  try {
    if (on && !jrOsc) { jrAudio ||= new AudioContext(); const gn = jrAudio.createGain(); gn.gain.value = 0.035; jrOsc = jrAudio.createOscillator(); jrOsc.type = 'square'; jrOsc.frequency.value = 2300; jrOsc.connect(gn).connect(jrAudio.destination); jrOsc.start(); }
    if (!on && jrOsc) { jrOsc.stop(); jrOsc = null; }
  } catch { /* no audio: the 3D buzzer still vibrates */ }
}
/** the plant alarm's controls: water the soil (a slider that looks like soil), and the probe in or out of it */
const soilCtl = (m) => `<div class="soilbox">
    <label class="soil-row"><span class="soil-k">${ic('drop')}Water the soil</span><output data-o="${m.port}"></output>
      <input type="range" class="soil-range" min="0" max="100" value="${jr.level[m.port] ?? 0}" data-lvl="${m.port}" aria-label="Soil wetness (${m.port.toUpperCase()})"></label>
    <div class="probe-row"><span class="soil-k">${ic('hand')}Probe</span><div class="seg" role="group" aria-label="Soil probe">
      <button type="button" data-probe="in">In the soil</button><button type="button" data-probe="out">Pulled out</button></div></div>
  </div>`;
function jrCard() {
  if (item.part) return `<div class="rcbox jrpbox"><h3 class="jrh">Try it</h3>
    <section><h4>1. Power</h4><div class="row-btns"><button type="button" data-jr="power"></button></div><p class="rcstat"><span class="led"></span><span class="txt"></span></p></section>
    <section><h4>2. Inputs and outputs</h4><p class="small muted">Press an IP button, like pressing a button plugged into that socket. The signal travels up the board to its LED and its OP socket.</p>
      <div class="chans">${[1, 2, 3, 4].map((n) => `<div class="ch"><span class="op">OP${n}</span><span class="sig" aria-hidden="true"></span><span class="lp"><i></i>LED${n}</span><span class="sig" aria-hidden="true"></span><button type="button" data-jr="${n}">IP${n}<small></small></button></div>`).join('')}</div>
      <p class="chsay"></p></section>
    <p class="read small"></p></div>`; // the board on its own: the lessons keep their own panel below
  const ins = (item.part ? [] : item.kit || []).filter((m) => m.port.startsWith('ip'));
  const meet = item.id === 'jr-meet', used = Object.fromEntries((item.kit || []).filter((m) => /^[io]p\d$/.test(m.port)).map((m) => [m.port, jrName(m)]));
  const ctl = meet ? '' : ins.map((m) => m.id === 'soil' ? soilCtl(m)
    : SENSE_UI[m.id]
      ? `<label>${m.id === 'ldr' ? 'Room light' : esc(SENSE_UI[m.id][0])} (${m.port.toUpperCase()}) <input type="range" min="0" max="100" value="${m.id === 'ldr' ? jr.room : jr.level[m.port] ?? 0}" data-lvl="${m.port}"><output data-o="${m.port}"></output></label>`
      : `<button type="button" class="hold" data-hold="${m.port[2]}">${m.id === 'touch' ? `${ic('touch')}Touch the pad` : `${ic('press')}Press the button`} (${m.port.toUpperCase()}): hold it</button>`).join('') +
      (item.colours ? `<div class="row-btns">${['red', 'green', 'yellow'].map((c) => `<button type="button" data-tint="${c}">${c[0].toUpperCase() + c.slice(1)} LED</button>`).join('')}</div>` : '');
  const sock = (k) => `${k.toUpperCase()}${used[k] ? `<small>${esc(used[k])}</small>` : ''}`; // a socket, and the module plugged into it
  const ch = (n) => `<div class="ch"><span class="op">${sock(`op${n}`)}</span><span class="sig" aria-hidden="true"></span><span class="lp"><i></i>LED${n}</span><span class="sig" aria-hidden="true"></span>` +
    (meet ? `<button type="button" data-jr="${n}">IP${n}</button>` : `<span class="op ip">${sock(`ip${n}`)}</span>`) + '</div>';
  return `<div class="gasbox jrbox touchbox"><div class="jr-top"><h3 class="jrh">Try it</h3><button type="button" class="jr-sw" data-jr="power"></button></div>${ctl}
    <div class="chans">${[1, 2, 3, 4].map(ch).join('')}</div><p class="read small"></p></div>`; // the blue board strip: each input lights only its own LED and OP
}
function jrUpdate() {
  if (!item.part && !item.jr) return;
  const ip = jrInputs(), r = jrBoard(ip, jr.power);
  if (sensorNode) {
    r.op.forEach((v, i) => stage.glow(sensorNode, `jr_board_led${i + 1}`, !!v, 0xff2a1a, `anchor_jr_board_led${i + 1}`, 9));
    stage.glow(sensorNode, 'jr_board_pled', jr.power, 0xff3020, 'anchor_jr_board_pled', 6);
    stage.move(sensorNode, 'jr_board_sw1_cap', [0, jr.power ? -1.2 : 0, 0]);
  }
  let beep = false;
  for (const m of jrMods()) { // what each plugged-in output does
    const n = +m.port.slice(2);
    if (m.port.startsWith('op')) {
      if (m.id === 'led') stage.glow(m.root, 'led_lens', !!r.op[n - 1], TL_COLOR[m.tint || 'red'], 'anchor_led_led', 10);
      if (m.id === 'buzzer') { stage.vibrate(m.root, 'buzzer_body', !!r.op[n - 1], 'anchor_buzzer_buzzer'); beep ||= !!r.op[n - 1]; }
    }
    if (m.id === 'tt_motor') { const st = m.port === 'cn2' ? r.motorA : r.motorB; stage.spin(m.root, 'tt_motor_shaft', st === 1 ? 1 : st === -1 ? -1 : 0); }
    if (m.id === 'touch') stage.glow(m.root, 'touch_pad', !!jr.hold[n - 1], 0x6fb6ff, 'anchor_touch_pad', 34);
    m.root.userData.plant?.set(jr.level[m.port] ?? 0);
    if (SENSE_UI[m.id]) { const s = SENSORS[m.id]; if (s?.wet && m.port.startsWith('ip')) stage.wet(m.root.getObjectByName(m.id), s.wet[0], m.id === 'ir' ? 20 - (jr.level[m.port] ?? 0) / 5.3 : jr.level[m.port] ?? 0, s.surface ? [...s.wet[1], true] : s.wet[1]); stage.glow(m.root, `${m.id}_led_signal`, jrRead(m.port) > 50 && jr.power, 0xffc21a, `anchor_${m.id}_led_signal`, 6); stage.glow(m.root, `${m.id}_led_power`, jr.power, 0xffc21a, `anchor_${m.id}_led_power`, 6); }
  }
  jrBeep(beep);
  const on = r.op.filter(Boolean).length;
  if (item.part) { $('#prog-count').textContent = `${ip.filter(Boolean).length}/4`; $('#prog-fill').style.width = `${ip.filter(Boolean).length * 25}%`; }
  for (const box of document.querySelectorAll('.jrpbox')) { // the board page
    const p = box.querySelector('[data-jr="power"]'); p.textContent = jr.power ? 'Turn SW1 off' : 'Turn SW1 on'; p.setAttribute('aria-pressed', String(jr.power));
    box.querySelector('.rcstat').dataset.led = jr.power ? 'chg' : 'off'; // 'chg' is the red light, like the PLED
    box.querySelector('.rcstat .txt').textContent = jr.power ? 'The board is on: the red PLED light glows.' : 'The board is off. Turn SW1 on to start.';
    box.querySelectorAll('.ch').forEach((c, i) => { const b = c.querySelector('button'); b.setAttribute('aria-pressed', String(!!jr.ip[i])); b.querySelector('small').textContent = jr.ip[i] ? 'on' : 'off'; c.classList.toggle('on', !!r.op[i]); });
    const ons = r.op.map((v, i) => (v ? i + 1 : 0)).filter(Boolean), list = (p) => ons.map((n) => `${p}${n}`).join(' and ');
    box.querySelector('.chsay').textContent = !jr.power ? '' : ons.length ? `${list('IP')} ${ons.length > 1 ? 'are' : 'is'} on, so ${list('OP')} ${ons.length > 1 ? 'are' : 'is'} on too.` : 'Nothing is on yet. Press an IP button.';
    box.classList.toggle('dead', !jr.power);
    box.querySelector('.read').textContent = jr.power ? '' : 'The board is off, so nothing turns on. Turn SW1 on first.';
  }
  for (const box of document.querySelectorAll('.jrbox')) {
    box.querySelector('[data-jr="power"]').innerHTML = `<i></i>SW1 <b>${jr.power ? 'On' : 'Off'}</b>`;
    box.querySelector('[data-jr="power"]').setAttribute('aria-pressed', String(jr.power));
    box.querySelectorAll('[data-jr]:not([data-jr="power"])').forEach((b) => b.setAttribute('aria-pressed', String(!!jr.ip[b.dataset.jr - 1])));
    box.querySelectorAll('[data-lvl]').forEach((i) => { const m = inLesson(i.dataset.lvl), v = jr.level[m.port] ?? 0; const o = box.querySelector(`[data-o="${m.port}"]`); o.textContent = v > 50 ? SENSE_UI[m.id][2] : SENSE_UI[m.id][1]; o.dataset.hi = v > 50; });
    box.querySelectorAll('[data-tint]').forEach((b) => b.setAttribute('aria-pressed', String(onPort('op1')?.tint === b.dataset.tint)));
    const sm = (item.kit || []).find((m) => m.id === 'soil');
    box.querySelectorAll('[data-probe]').forEach((b) => b.setAttribute('aria-pressed', String((b.dataset.probe === 'out') === !!jr.out[sm?.port])));
    box.querySelectorAll('.ch').forEach((c, i) => { c.classList.toggle('in', !!ip[i] && jr.power); c.classList.toggle('on', !!r.op[i]); });
    box.classList.toggle('dead', !jr.power);
    const motors = (item.kit || []).some((m) => m.id === 'tt_motor') || item.part;
    const rd = box.querySelector('.read');
    rd.classList.toggle('soil', !!sm && jr.power); rd.classList.toggle('small', !(sm && jr.power)); rd.classList.toggle('beep', !!sm && jr.power && beep);
    if (sm && jr.power) { // say why the buzzer beeps or stays quiet
      rd.innerHTML = `${ic('speaker')}<span>${jr.out[sm.port] ? 'The probe is out of the soil. Air reads dry, so the buzzer beeps.'
        : beep ? 'The soil is dry, so the buzzer beeps. Water the plant!' : 'The soil is wet. The plant is happy and the buzzer is quiet.'}</span>`;
      continue;
    }
    rd.innerHTML = !jr.power ? 'The board is off: nothing turns on until SW1 is switched on.'
      : motors ? `Left motor (CN2): <b>${MOTOR_TXT[r.motorA]}</b> · Right motor (CN1): <b>${MOTOR_TXT[r.motorB]}</b>`
        : on ? `OP${r.op.map((v, i) => (v ? i + 1 : 0)).filter(Boolean).join(', OP')} on.` : 'Waiting for a signal from an input.';
  }
}
function jrWire(root = document) {
  root.querySelectorAll(':is(.jrbox, .jrpbox) [data-jr]').forEach((b) => b.addEventListener('click', () => { if (b.dataset.jr === 'power') jr.power = !jr.power; else jr.ip[b.dataset.jr - 1] ^= 1; jrUpdate(); }));
  root.querySelectorAll('.jrbox [data-hold]').forEach((b) => {
    const n = +b.dataset.hold, set = (v) => { if (jr.hold[n - 1] === v) return; jr.hold[n - 1] = v; const m = onPort(`ip${n}`); if (m?.id === 'button') stage.press(m.root, 'button_cap', !!v); jrUpdate(); };
    b.addEventListener('pointerdown', (e) => { b.setPointerCapture(e.pointerId); set(1); });
    ['pointerup', 'pointercancel'].forEach((ev) => b.addEventListener(ev, () => set(0)));
  });
  root.querySelectorAll('.jrbox [data-lvl]').forEach((i) => i.addEventListener('input', () => { if (lamp?.jrPort === i.dataset.lvl) { jr.room = +i.value; return lampUpdate(); } jr.level[i.dataset.lvl] = +i.value; jrUpdate(); })); // the LDR: room light, added to the desk lamp's
  root.querySelectorAll('.jrbox [data-probe]').forEach((b) => b.addEventListener('click', () => jrMods().find((m) => m.root.userData.plant)?.root.userData.plant.setInSoil(b.dataset.probe === 'in')));
  root.querySelectorAll('.jrbox [data-tint]').forEach((b) => b.addEventListener('click', () => { // swap the LED module (the book: do it with SW1 off)
    const m = onPort('op1'); if (!m) return;
    m.tint = b.dataset.tint; const o = stage.find(m.root, 'led_lens'); o.material.color.set(BODY[m.tint]); jrUpdate();
  }));
}
/** a press on a module in a Jr lesson (button cap or touch pad on the 3D model) */
function jrPress(root, down) {
  const m = jrMods().find((x) => x.root === root || x.root === root?.parent);
  if (!m || !m.port.startsWith('ip')) return false;
  if (m.id === 'button') stage.press(m.root, 'button_cap', down);
  jr.hold[m.port[2] - 1] = down ? 1 : 0;
  jrUpdate();
  return true;
}
function focusJr(name, k, info) {
  if (/^ip\d$/.test(k) && item.part) jr.ip[k[2] - 1] ^= 1;      // board page: clicking an input socket switches it
  if (k === 'sw1') jr.power = !jr.power;
  stage.focus(sensorNode.getObjectByName(name), { title: info[0], anchor: sensorNode.getObjectByName(`anchor_jr_board_${k}`) || undefined, html: `<p>${esc(info[1])}</p>` });
  jrUpdate();
  return true;
}

// --- Robo Coders ESP32 board: an 18650 in the box, a Type-C charger + 5 V booster and a slide switch on the side, L293D on
// D19/D21 (left motor) and D23/D22 (right motor). rcBoard / rcBattery (sensors.js) are the logic; the clock runs 120× here ----------
const rc = { on: false, usb: false, pct: 60, pins: { 19: 0, 21: 0, 22: 0, 23: 0 }, inside: false, kit: [] };
const RC_X = 120;
// D19 D21 D23 D22. ponytail: "forward" = IN1 and IN3 HIGH; which way a wheel really turns depends on how the motor leads are soldered (TODO confirm)
const RC_DRIVE = { Forward: [1, 0, 1, 0], Back: [0, 1, 0, 1], Left: [0, 1, 1, 0], Right: [1, 0, 0, 1], Stop: [0, 0, 0, 0] };
const RC_TXT = { 1: 'Turning forward', '-1': 'Turning backward', 0: 'Not moving', brake: 'Stopped (brake on)' };
const rcTurning = (r) => [r.left, r.right].filter((v) => v === 1 || v === -1).length;
const hm = (h) => (h >= 1 ? `${Math.floor(h)} h ${Math.round((h % 1) * 60)} min` : `${Math.max(1, Math.round(h * 60))} min`);
setInterval(() => { // the battery charges and drains while the board page is open
  if (!item?.rc || !sensorNode) return;
  const r = rcBoard(rc), before = rc.pct;
  rc.pct = rcBattery(rc.pct, 0.5 * RC_X, { on: r.rail, usb: rc.usb, motors: rcTurning(r) });
  if (rc.pct !== before || (before > 0 && rc.pct === 0)) rcUpdate();
}, 500);
// a part's tour (only the ESP32 board has one): each piece with a small drawing, its job and what it does
const TOUR_GLYPH = { chip: 'M7 6h10v12H7zM4 9h3M4 12h3M4 15h3M17 9h3M17 12h3M17 15h3', dip: 'M5 8h14v8H5zM8 5v3M12 5v3M16 5v3M8 16v3M12 16v3M16 16v3',
  batt: 'M3 8h15v8H3zM18 10.5h2.5v3H18M6.5 10.5v3M9.5 10.5v3', switch: 'M3 9h18v6H3zM5 10.5h6v3H5z', wires: 'M3 7c6 0 6 10 12 10h6M3 12h18M3 17c6 0 6-10 12-10h6',
  in: 'M3 12h11M10 8l4 4-4 4M16 5h4v14h-4', out: 'M4 5h4v14H4M10 12h11M17 8l4 4-4 4', led: 'M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9V16h7v-2.1A6 6 0 0 0 12 3z',
  motor: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z', radio: 'M4.5 12a7.5 7.5 0 0 1 15 0M8 12a4 4 0 0 1 8 0M12 12v8',
  sun: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v2M12 20v2M4 12H2M22 12h-2M5 5l1.5 1.5M17.5 17.5L19 19M5 19l1.5-1.5M17.5 6.5L19 5', eye: 'M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12zM12 9.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z',
  screen: 'M3 5h18v12H3zM8 21h8M12 17v4', plug: 'M7 9h10v6H7zM9 9V5M15 9V5M12 15v5', res: 'M2 12h4l1.5-3 3 6 3-6 3 6 1.5-3h4', knob: 'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM12 12l4-4',
  frame: 'M4 6h16v12H4zM7.5 9h.01M16.5 9h.01M7.5 15h.01M16.5 15h.01', usb: 'M8 3h8v7H8zM10.5 5.5h1M12.5 5.5h1M10 10v6a2 2 0 0 0 4 0v-6' };
const factsHtml = (f, title = 'Board facts') => f ? `<h3 class="tourh">${title}</h3><dl class="facts">${f.filter(([, , k]) => !k || (k === 'te' && !kitJr && !kitRc)).map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>` : '';
const tourHtml = (t, title = "What's on the board") => `<h3 class="tourh">${esc(title)}</h3><ul class="tour">${t.map(([n, job, txt, g]) => `<li data-g="${g}"><span class="tg"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${TOUR_GLYPH[g] || ICON[g]}"/></svg></span>
  <p><b>${esc(n)}</b> <em>${esc(job)}</em><br>${esc(txt)}</p></li>`).join('')}</ul>`;
const RC_WHEEL = '<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="17"/><circle cx="20" cy="20" r="4"/><path d="M20 3v13M20 24v13M3 20h13M24 20h13"/></svg>';
const RC_MOVES = [['Forward', '▲'], ['Left', '◀'], ['Stop', '■'], ['Right', '▶'], ['Back', '▼']];
function rcCard() { // power first, then motors: the order you use the real board in
  const motor = (side, pins) => `<div class="rcm" data-side="${side}"><span class="wheel">${RC_WHEEL}</span><b>${side === 'l' ? 'Left' : 'Right'} motor</b><span class="st"></span>
    <span class="pins">${pins.map((g) => `<button type="button" data-pin="${g}"><i></i>D${g}<small></small></button>`).join('')}</span></div>`;
  return `<div class="rcbox"><h3 class="jrh">Try it</h3>
    <section class="rcpow"><h4>1. Power</h4>
      <div class="rcbatt"><span class="cell" title="Battery charge"><i></i></span><b class="pct"></b><small class="v"></small></div>
      <p class="rcstat"><span class="led"></span><span class="txt"></span></p>
      <div class="row-btns"><button type="button" data-rc="on"></button><button type="button" data-rc="usb"></button><button type="button" data-rc="inside"></button></div>
      <small class="muted">Time runs ${RC_X} times faster here.</small></section>
    <section class="rcmot"><h4>2. Motors</h4>
      <p class="small muted">Click a pin to turn it on (HIGH) or off (LOW). Or press an arrow and the board sets the pins for you.</p>
      <div class="rcms">${motor('l', [19, 21])}${motor('r', [23, 22])}</div>
      <div class="dpad">${RC_MOVES.map(([k, a]) => `<button type="button" data-drive="${k}" aria-label="${k}"><span aria-hidden="true">${a}</span>${k}</button>`).join('')}</div>
      <p class="read small"></p></section></div>`;
}
function rcUpdate() {
  if (!item?.rc) return;
  const r = rcBoard(rc), node = sensorNode;
  if (node) {
    stage.move(node, 'rc_board_switch_knob', [0, 0, rc.on ? -3.2 : 0]);              // slides along the wall
    stage.glow(node, 'rc_board_led_chg', r.charging, 0xff2a1a, 'anchor_rc_board_led_chg', 6);
    stage.glow(node, 'rc_board_led_full', r.full, 0x3a7bff, 'anchor_rc_board_led_full', 6);
    if (espNode) stage.glow(espNode, 'esp32_led_power', r.rail || usbPlugged, 0xff3020, 'anchor_esp32_led_power', 6);
    node.traverse((o) => { // See inside: the printed box goes clear and the PCB lid half-clear, so the cells, charger and wires show
      const a = o.material?.name === 'pla_black' ? 0.16 : o.name === 'rc_board_pcb' ? 0.35 : 0;
      if (!a) return;
      if (!o.userData.own) { o.material = o.material.clone(); o.userData.own = true; }
      Object.assign(o.material, { transparent: rc.inside, opacity: rc.inside ? a : 1, depthWrite: !rc.inside });
    });
  }
  for (const m of rc.kit) { const st = m.port === 'motor_l' ? r.left : r.right; stage.spin(m.root, 'tt_motor_shaft', st === 1 || st === -1 ? st : 0); }
  const draw = rcDrawMa(rc.pct, r.rail && !rc.usb, rcTurning(r));
  const status = r.full ? 'Full! The blue light is on, so you can unplug the charger.'
    : r.charging ? `Charging: the red light is on. About ${hm(((100 - rc.pct) / 100) * RC_CELL_MAH / 1000)} until it is full.`
      : !rc.pct ? 'The battery is empty, so the board can\'t turn on. Plug in the charger.'
        : r.rail ? `The board is on. The battery lasts about ${hm(((rc.pct / 100) * RC_CELL_MAH) / draw)} more doing this.` : 'The board is off, so the battery is not being used.';
  for (const box of document.querySelectorAll('.rcbox')) {
    const b = (k) => box.querySelector(`[data-rc="${k}"]`);
    b('on').textContent = rc.on ? 'Turn the board off' : 'Turn the board on'; b('on').setAttribute('aria-pressed', String(rc.on));
    b('usb').textContent = rc.usb ? 'Unplug the charger' : 'Plug in the charger'; b('usb').setAttribute('aria-pressed', String(rc.usb));
    b('inside').textContent = rc.inside ? 'Close the box' : 'See inside the box'; b('inside').setAttribute('aria-pressed', String(rc.inside));
    box.querySelectorAll('[data-pin]').forEach((p) => { p.setAttribute('aria-pressed', String(!!rc.pins[p.dataset.pin])); p.querySelector('small').textContent = rc.pins[p.dataset.pin] ? 'HIGH' : 'LOW'; });
    box.querySelector('.cell').style.setProperty('--pct', `${rc.pct}%`); box.querySelector('.cell').classList.toggle('low', rc.pct < 20);
    box.querySelector('.pct').textContent = `${Math.round(rc.pct)}%`; box.querySelector('.v').textContent = `${cellVolts(rc.pct).toFixed(2)} V`;
    box.querySelector('.rcstat').dataset.led = r.full ? 'full' : r.charging ? 'chg' : r.rail ? 'on' : 'off'; box.querySelector('.rcstat .txt').textContent = status;
    box.querySelector('.rcmot').classList.toggle('dead', !r.rail);
    for (const [side, st] of [['l', r.left], ['r', r.right]]) {
      const m = box.querySelector(`.rcm[data-side="${side}"]`);
      m.dataset.turn = r.rail ? String(st) : '0'; m.querySelector('.st').textContent = r.rail ? RC_TXT[st] : 'No power';
    }
    box.querySelector('.read').textContent = r.rail ? '' : 'The board is off, so the motors can\'t move. Turn the board on first.';
  }
}
function rcSet(o) {
  const plug = 'usb' in o && o.usb !== rc.usb;
  Object.assign(rc, o);
  if (plug && sensorNode) stage.usbCable(sensorNode, rc.usb, 'anchor_rc_board_typec', -Math.PI / 2, [8.2, 2.4]);
  rcUpdate();
}
function rcWire(root = document) {
  root.querySelectorAll('.rcbox [data-rc]').forEach((b) => b.addEventListener('click', () => rcSet({ [b.dataset.rc]: !rc[b.dataset.rc] })));
  root.querySelectorAll('.rcbox [data-pin]').forEach((b) => b.addEventListener('click', () => { rc.pins[b.dataset.pin] ^= 1; rcUpdate(); }));
  root.querySelectorAll('.rcbox [data-drive]').forEach((b) => b.addEventListener('click', () => { [19, 21, 23, 22].forEach((g, i) => { rc.pins[g] = RC_DRIVE[b.dataset.drive][i]; }); rcUpdate(); }));
}
function focusRc(name, k, info) { // clicking the switch slides it; clicking the Type-C jack plugs the charger in or out
  if (k === 'switch') rcSet({ on: !rc.on });
  if (k === 'typec') rcSet({ usb: !rc.usb });
  stage.focus(sensorNode.getObjectByName(name), { title: info[0], anchor: sensorNode.getObjectByName(`anchor_rc_board_${SENSORS.rc_board.anchor[k] || k}`) || undefined, html: `<p>${esc(info[1])}</p>` });
  return true;
}

// --- servo page: set the angle (the horn turns), sweep 0 ↔ 180°, and see the 50 Hz pulse that asks for it ----------------------
const sv = { deg: 90, sweep: 0, dir: 1 };
function servoUpdate() {
  if (!sensorNode) return;
  stage.rotate(sensorNode, 'servo_horn', sv.deg - 90);
  const box = document.querySelector('.svbox');
  if (!box) return;
  const ms = servoPulseMs(sv.deg);
  box.querySelector('[data-k="deg"]').value = sv.deg;
  box.querySelector('[data-o="deg"]').textContent = `${sv.deg}°`;
  box.querySelector('[data-a="sweep"]').innerHTML = sv.sweep ? `${ic('stop')}Stop sweep` : `${ic('sweep')}Sweep 0–180°`;
  const w = (ms / 20) * 170; // 20 ms period drawn 170 px wide
  box.querySelector('.pw').setAttribute('points', `10,26 10,6 ${10 + w},6 ${10 + w},26 180,26 180,6 ${180 + Math.min(w, 18)},6`);
  box.querySelector('.read').innerHTML = `servo.write(${sv.deg}) → a <b>${ms.toFixed(2)} ms</b> pulse every 20 ms (50 Hz)`;
}
function focusServo(name, k, info) {
  const s = SENSORS.servo, get = (n) => sensorNode.getObjectByName(`servo_${n}`);
  stage.focus(s.focus[k] ? s.focus[k].map(get).filter(Boolean) : sensorNode.getObjectByName(name), { title: info[0], anchor: sensorNode.getObjectByName(`anchor_servo_${k === 'lead' ? 'signal' : 'horn'}`), html: `<p>${esc(info[1])}</p>` + (item.part ?
    `<div class="gasbox svbox"><label>Angle <input type="range" min="0" max="180" value="${sv.deg}" data-k="deg"><output data-o="deg"></output></label>` +
    '<div class="row-btns">' + [0, 90, 180].map((d) => `<button type="button" data-deg="${d}">${d}°</button>`).join('') + '<button type="button" data-a="sweep"></button></div>' +
    '<svg viewBox="0 0 200 30" class="bounce" aria-label="Signal pulse"><polyline class="pw" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>' +
    '<p class="read small"></p><p class="small muted">1.0 ms = 0°, 1.5 ms = 90°, 2.0 ms = 180° (datasheet). Libraries often stretch this to 0.5–2.4 ms to reach the very ends.</p></div>' : '') });
  const box = document.querySelector('.svbox');
  if (box) {
    const stop = () => { clearInterval(sv.sweep); sv.sweep = 0; };
    box.querySelector('[data-k="deg"]').addEventListener('input', (e) => { stop(); sv.deg = +e.target.value; servoUpdate(); });
    box.querySelectorAll('[data-deg]').forEach((b) => b.addEventListener('click', () => { stop(); sv.deg = +b.dataset.deg; servoUpdate(); }));
    box.querySelector('[data-a="sweep"]').addEventListener('click', () => {
      if (sv.sweep) stop();
      else sv.sweep = setInterval(() => { sv.deg += sv.dir * 6; if (sv.deg >= 180 || sv.deg <= 0) { sv.deg = Math.max(0, Math.min(180, sv.deg)); sv.dir *= -1; } servoUpdate(); }, 60); // ~0.1 s per 60°, like the datasheet
      servoUpdate();
    });
  }
  servoUpdate();
  return true;
}

// --- ultrasonic lesson: the obstacle in front of the sensor (pick it, move it, let it drive back and forth while running) ---
let rig = null, driveRaf = 0;
function setObstacleCm(cm) {
  cm = Math.round(cm);
  (values[item.id] ||= {}).cm = cm; store.set('values', values);
  rig.dist(cm);
  const inp = document.querySelector('#params [data-key="cm"]');
  if (inp) { inp.value = cm; inp.nextElementSibling.textContent = `${cm} cm`; }
  const c = document.querySelector('.obox'); if (c) { c.querySelector('[data-k="cm"]').value = cm; c.querySelector('[data-o="cm"]').textContent = `${cm} cm`; }
  if (!running) stage.setCalloutText('obstacle', `${cm} cm · click to swap`);
}
function obstacleDrive(on) {
  cancelAnimationFrame(driveRaf); driveRaf = 0;
  if (!on || !rig) return;
  const t0 = performance.now(), mid = 60, amp = 50; // 10 cm ↔ 110 cm, about 8 s a round trip
  const step = () => { if (!rig || !running) return; setObstacleCm(mid - amp * Math.cos(((performance.now() - t0) / 8000) * 2 * Math.PI)); driveRaf = requestAnimationFrame(step); };
  driveRaf = requestAnimationFrame(step);
}
function focusObstacle() {
  const [title, about] = OBSTACLES[rig.st.kind], drive = store.get('obstacleDrive', false);
  stage.focus(rig.st.model, { title, anchor: rig.anchor, html: `<p>${esc(about)}</p><div class="gasbox obox">
    <div class="row-btns">${Object.entries(OBSTACLES).map(([k, [t]]) => `<button type="button" data-obj="${k}" aria-pressed="${k === rig.st.kind}">${esc(k[0].toUpperCase() + k.slice(1))}</button>`).join('')}</div>
    <label>Distance <input type="range" min="2" max="200" value="${rig.st.cm}" data-k="cm"><output data-o="cm">${rig.st.cm} cm</output></label>
    <label class="chk"><input type="checkbox" data-a="drive"${drive ? ' checked' : ''}> Drive back and forth while running</label></div>` });
  const c = document.querySelector('.obox');
  c.querySelectorAll('[data-obj]').forEach((b) => b.addEventListener('click', () => {
    rig.set(b.dataset.obj); store.set('obstacle', b.dataset.obj);
    focusObstacle();
    document.querySelectorAll('.tag').forEach((t) => { if (/Toy car|Cardboard box|Ball|Wall/.test(t.querySelector('b')?.textContent || '')) t.querySelector('b').textContent = OBSTACLES[rig.st.kind][0]; });
  }));
  c.querySelector('[data-k="cm"]').addEventListener('input', (e) => { obstacleDrive(false); setObstacleCm(+e.target.value); });
  c.querySelector('[data-a="drive"]').addEventListener('change', (e) => { store.set('obstacleDrive', e.target.checked); obstacleDrive(e.target.checked && !!running); });
  return true;
}

// --- light-sensor lesson: a desk lamp on the LDR. lamp lux (1/d²) + room lux → LDR ohms → AO volts → ADC counts ---
let lamp = null, lamp2 = null, line = null; // lamp2: a second lamp, on a second LDR module; line: the line-follower tape (line.js)
const lamps = () => [lamp, lamp2].filter(Boolean);
const lampOne = () => lamp; // a default for functions whose own `lamp` parameter shadows this one

// --- Level 3 car lessons: circuit → chassis → drive. The drive step puts the built car in a walled test arena (arena.js) ---
const DESK_MOTORS = ['motor_l1', 'motor_l2', 'motor_r1', 'motor_r2'].map((port) => ({ id: 'tt_motor', port })); // circuit step: the 4 motors on the desk
/** circuit step: each project's parts sit where they will go on the car. Sensors on the front edge (-z), battery at the rear; the motors already sit at their corners */
const deskSpot = (m) => (m.id === 'tt_motor' ? { z: /1$/.test(m.port) ? -58 : 58 } : { ultrasonic: { edge: 'front', x: 0 }, button: { edge: 'rear', x: 45 }, ir: { edge: 'front', x: m.port === 'd36' ? -24 : 24 }, battery: { edge: 'rear', x: -30 } }[m.id]); // as on the car: motors CN6 / CN7 at the front corners, CN19 / CN8 at the back; battery rear-left, push button rear-right
function deskFront(kit, ahead = false) { // the "Front of the car" arrow on the desk, ahead of the front-most part (measured at rest: the assembly may be flying them in)
  if (ahead) { // ESP32 kit: the car's front is +x, past the LDRs
    const b = new Box3().setFromObject(kit.group), m = frontMarker(); m.rotation.set(-Math.PI / 2, 0, -Math.PI / 2);
    m.position.set(b.max.x + 0.04, 0.0005, (b.min.z + b.max.z) / 2); kit.group.add(m); return;
  }
  let z = 0;
  const reach = (r) => { kit.group.updateMatrixWorld(true); r.traverse((o) => { if (o.isMesh) { o.geometry.computeBoundingBox(); z = Math.min(z, o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld).min.z); } }); };
  reach(kit.base);
  kit.modules.forEach((m) => { const now = m.root.position.clone(); m.root.position.copy(m.home); reach(m.root); m.root.position.copy(now); });
  const m = frontMarker(); m.position.set(rig ? -0.17 : 0, 0.0005, z - 0.03); kit.group.add(m); // beside the obstacle when there is one
  if (!rig) stage.refit(); // the obstacle lesson already framed its whole 110 cm
}
const PHASES = [['circuit', 'Circuit', 'Wire the board'], ['chassis', 'Chassis', 'Build the car'], ['drive', 'Drive', 'Test arena']];
let lastLesson = null, phaseNav = null; // the lesson shown last, and a step change on its way to this lesson (it keeps its step)
let arena = null, buildFor = null; // buildFor: the car lesson whose chassis the build guide is assembling
const phasesDone = (id) => new Set(store.get(`phasesDone:${id}`, [])); // circuit / chassis / drive finished with Next
function markPhase(id, ph) { const s = phasesDone(id); s.add(ph); store.set(`phasesDone:${id}`, [...s]); }
// Tech Explorers books: lessons open one by one, each is Learn (the workspace: a car lesson's Circuit, Chassis and Drive) and its build
const teLearnOf = (l) => { const f = phasesDone(l.id); return l.chassis ? [PHASES.filter(([k]) => f.has(k)).length, PHASES.length] : [+f.has('learn'), 1]; };
const teStates = (n) => { const L = [TE_KITS[n - 1], ...levelLessons(n)], parts = bookParts(n); // Explore your kit is Lesson 1, as in the lessons strip
  return lessonStates(L.map((l) => ({ id: l.id, title: l.cardTitle, href: `#/l${n}/lesson/${l.id}`, builds: l.kitbox ? [] : buildsFor(l, `l${n}`), kitbox: l.kitbox })), done,
    Object.fromEntries(L.map((l) => [l.id, l.kitbox ? [parts.filter((x) => seen.has(x)).length, parts.length] : teLearnOf(l)])));
};
/** the builds a lesson needs, with how each was finished (self | help | null): a car's chassis (Level 3: the book's Chassis assembly; ESP32: the project's Chassis step), then the lesson's own wiring build */
const buildsFor = (l, pre) => {
  const got = (b) => (builtSelf.has(b) ? 'self' : built.has(b) ? 'help' : null), b = buildOf(l);
  const c = pre === 'l3' && l.chassis ? ['l3-chassis', '#/l3/build/parts/l3-chassis'] : chassisOf(l) ? [chassisOf(l), `#/${pre}/build/parts/${l.id}`] : null; // the book's Chassis assembly, or an ESP32 car project's own Chassis step
  return [...(c ? [{ href: c[1], name: 'Chassis', got: got(c[0]) }] : []), ...(b ? [{ href: `#/${pre}/build/${b}`, got: got(b) }] : [])];
};
/** a build's wiring guide reached its end: saved on the account, and it may unlock the next lesson */
function recordBuild(id, self) {
  const before = player(), add = { addBuilds: built.has(id) ? [] : [id], addSelfBuilds: self && !builtSelf.has(id) ? [id] : [] };
  if (!add.addBuilds.length && !add.addSelfBuilds.length) return;
  built.add(id); if (self) builtSelf.add(id);
  store.set('built', [...built]); store.set('builtSelf', [...builtSelf]); push(add);
  progress(); renderStrip(); reward(before, player(), self ? 'Built it yourself' : 'Build complete', self ? 'building it yourself' : 'finishing this build');
}
/** a lesson's Learn part is finished (program run, wiring guide done) */
function learnt(id) {
  if (listBuild) return; // a Build card is finished by its wiring guide (recordBuild), not by running
  if (!done.has(id)) toggleDone(id);
}
const goBtn = (small, big, attrs, cls = '') => `<button type="button" class="go${cls}" ${attrs}><span><small>${small}</small><b>${esc(big)}</b></span><svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button>`;
const unbuilt = (l) => (pfx() ? buildsFor(l, pfx().slice(0, -1)).filter((b) => !b.got) : []); // Classic has no builds
/** the end of a lesson: its build or the next lesson, the student's choice; at the book's end, the first build still to do */
const goNext = (nx, lesson, L) => {
  const own = unbuilt(lesson)[0];
  if (own) return goBtn('Build it now', lesson.cardTitle, `data-go="build" data-to="${own.href}"`)
    + (nx ? goBtn('Or go on', `Next: ${nx.cardTitle}`, 'data-go="lesson"', ' alt') : '');
  if (nx) return goBtn('Next lesson', nx.cardTitle, 'data-go="lesson"');
  const left = L.find((l) => unbuilt(l).length);
  return left ? goBtn('Builds left to finish', `Go to Build: ${left.cardTitle}`, `data-go="build" data-to="${unbuilt(left)[0].href}"`)
    : goBtn('All done', 'Back to the book', 'data-go="lesson"');
};
/** the bar on top of the stage in a book: a car lesson's Circuit → Chassis → Drive with Next, or "Lesson n of N" with Next lesson */
function renderPhases() {
  const nav = $('#phases'), id = mode === 'build' ? buildFor : mode === 'lessons' && item && !item.part ? item.id : item?.kitbox && item.id;
  const L = (lvl || kitRc) && !listBuild ? lessonList() : [], li = L.findIndex((l) => l.id === id), lesson = L[li], nx = L[li + 1]; // Build pages link back to their lesson instead
  nav.hidden = !lesson;
  if (!lesson) return;
  let html;
  if (lesson.chassis || lesson.car) {
    const now = PHASES.findIndex(([k]) => k === (mode === 'build' ? 'chassis' : item.phase)), fin = phasesDone(id);
    html = PHASES.map(([k, t, sub], i) => `<button type="button" data-ph="${k}" class="${i === now ? 'now' : fin.has(k) ? 'done' : ''}"${i === now ? ' aria-current="step"' : ''}>`
      + `<i>${i !== now && fin.has(k) ? ic('check') : i + 1}</i><span><b>${t}</b><small>${sub}</small></span></button>`).join('')
      + (now < 2 ? `<button type="button" class="go" data-go="${PHASES[now + 1][0]}"><span><small>When you're done</small><b>Next: ${PHASES[now + 1][1]}</b></span><svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button>` : goNext(nx, lesson, L));
  } else html = `<span class="where"><b>Lesson ${li + 1} of ${L.length}</b><small>${esc(lesson.cardTitle)}</small></span>${goNext(nx, lesson, L)}`;
  nav.innerHTML = html;
}
/** Next: finish this step (or lesson) and move on */
function flowNext(to, href) {
  const id = mode === 'build' ? buildFor : item.id, L = id === 'l3-chassis' ? lessonsOf() : lessonList(), li = id === 'l3-chassis' ? 0 : L.findIndex((l) => l.id === id); // the chassis Build leads into the first car lesson
  if (to === 'chassis') { markPhase(id, 'circuit'); return goPhase(id, 'chassis'); }
  if (to === 'drive') { markPhase(id, 'chassis'); return goPhase(id, 'drive'); }
  if (L[li]?.chassis || L[li]?.car) markPhase(id, 'drive');
  if (!done.has(id)) toggleDone(id);
  if (to === 'build') return void (location.hash = href);
  const nx = L[li + 1];
  location.hash = nx ? `#/${pfx()}${id === 'l3-chassis' ? 'lesson' : kindWord()}/${nx.id}` : kitJr ? '#/jr/1' : kitRc ? `#/rc/${rcBook}` : `#/level/${lvl}`;
}
async function goPhase(id, ph) {
  if (ph === 'chassis') { // jump past the car steps already ticked (in Chassis assembly or another project)
    if (mode === 'build') return;
    buildMod ||= await import('./build.js');
    const S = buildMod.stepsFor(buildMod.PROJECTS[id]), next = S.find((x) => x.id !== 'parts' && checksOf(x).length < x.checks.length) || S.at(-1);
    location.hash = `#/${pfx()}build/${next.id}/${id}`; return;
  }
  store.set(`phase:${id}`, ph); phaseNav = id;
  const h = `#/${pfx()}lesson/${id}`;
  if (location.hash === h) route(); else location.hash = h;
}
/** the buzzer button shows when this page's kit has a buzzer: in the view toolbar, or with the camera buttons in the arena */
function buzzButton() {
  const b = $('#buzz');
  b.hidden = !kitInfo?.modules?.some((m) => m.buzz || /buzzer/.test(m.id || ''));
  (arena ? $('.ah-tools') : $('.viewbar')).append(b);
}
function setupArena(kit) {
  const g = kit.group, { car, origin } = carFrame(g, kit.chassis), A = ARENAS[COURSE_OF[item.id] || 'obstacle'], map = buildArena(A);
  map.position.copy(origin); map.userData.fx = true; // stage drops it with the next model
  g.attach(map); stage.refit(0.8); map.remove(map.userData.room); stage.scene.attach(map); // frame the whole course, then leave it behind when the car drives
  arena = { A, car, origin, sonarOn: kit.modules.some((m) => m.id === 'ultrasonic') || !!kitInfo?.modules?.some((m) => m.model === 'hcsr04'), start: [g.position.clone(), g.rotation.y],
    motor: [0, 0], hand: false, mode: 'program', logged: '', loggedAt: 0, bump: 0, chase: false, ctx: $('#arena canvas').getContext('2d'), html: '', corners: 0, spinning: false, laps: 0, away: false, trail: A.square || A.wander || A.spiral ? makeTrail() : null, map, bus: A.road ? newBus() : null };
  if (arena.trail) map.add(arena.trail.line);
  stage.setFence((x, z, th) => {
    const hit = blocked(carPoints({ x: x - origin.x, z: z - origin.z, th }, car), A), now = performance.now();
    if (hit) { if (arena.bus && now - arena.bump > 900) arena.bus.bumps++; arena.bump = now; }
    return hit;
  });
  stage.setCallouts([]); // labels would cover the course; the parts are still clickable
  carView();
  const course = COURSE_OF[item.id] || 'obstacle', fmt = (v) => +v.toFixed(2);
  $('#ah-title').textContent = A.title; $('#amap-size').textContent = `Arena · ${fmt(A.x[1] - A.x[0])} × ${fmt(A.z[1] - A.z[0])} m`;
  $('#af-svg').innerHTML = flowSvg(course); arena.course = course; arena.lit = null;
  if (A.torch) { // the light follower: a torch you drag over the floor; each LDR's spot on the car, in the car's own frame
    const put = ([x, z]) => { const o = arena.torchObj; g.updateMatrixWorld(true); o.position.copy(g.worldToLocal(new Vector3(origin.x + x, origin.y, origin.z + z))); o.quaternion.copy(g.quaternion).invert(); };
    arena.torch = [...A.torch]; arena.torchObj = makeTorch(); g.add(arena.torchObj); put(arena.torch); // in the car's group (the only one that takes clicks), held still on the floor every frame
    arena.putTorch = (t) => { if (t) arena.torch = t; put(arena.torch); };
    g.updateMatrixWorld(true);
    arena.eyes = kitInfo.modules.filter((m) => m.model === 'ldr_mod').map((m) => { const p = g.worldToLocal(stage.find(m.root, 'anchor_ldr_mod_ldr').getWorldPosition(new Vector3())); return { m, u: p.x - car.cx, v: p.z - car.cz, left: m.pins.do === 34 }; });
    const floor = new Plane(new Vector3(0, 1, 0), -origin.y);
    stage.setDrag((o) => { // pick the torch up anywhere on it: it keeps that grip, so it moves with the pointer instead of jumping under it
      const q0 = o.name === 'torch_body' && stage.ray.intersectPlane(floor, new Vector3()), t0 = [...arena.torch];
      return q0 ? (ray) => { const q = ray.intersectPlane(floor, new Vector3()); if (!q) return;
        const x = Math.min(A.x[1] - 0.05, Math.max(A.x[0] + 0.05, t0[0] + q.x - q0.x)), z = Math.min(A.z[1] - 0.05, Math.max(A.z[0] + 0.05, t0[1] + q.z - q0.z));
        arena.putTorch([x, z]); } : null;
    });
    stage.setCallouts([{ obj: arena.torchObj.userData.tip, anchor: 'torch', title: 'Torch', body: 'Drag me: the car follows the light', icon: 'bulb' }]); // the only label: where to grab
  }
  const us = kit.modules.find((m) => m.id === 'ultrasonic');
  if (us) { // the sound cone in 3D, at the sensor's height
    arena.beam = makeBeam(g, us.root, car, map); map.add(arena.beam.obj);
  }
  openDrivePanel(A);
  $('#arena').hidden = false; $('#stage').classList.add('arena-on');
  $('[data-ar="chase"]').setAttribute('aria-pressed', 'false');
  stage.tick('arena', arenaTick);
  if (import.meta.env.DEV) { window.__arena = arena; window.__pose = arenaPose; window.__car = g; }
}
const GOALS = { // what each course asks of the car
  spiral: 'No sensors: the program alone steers. The left wheels always run and the right wheels switch on and off; each round they stay on longer, so the car turns less and the orange trail grows into a spiral. Hit Reset to start again in the middle.',
  wander: 'Nothing is plugged into D13 and D12, so they float and read random HIGH or LOW. Watch the car wander: every new pair of values is a new move. The orange trail shows everywhere it has been. Hit Reset to put it back in the middle.',
  alert: 'Your program follows the light and watches the path. Drag the torch behind a box: the car drives towards the light, and within 5 cm of the box it stops, beeps, waits 1 s and turns right for 1 s. Now the light is off to its side, so it waits in the dark: drag the torch where it can see it, and it drives round the box to the light.',
  light: 'Your program drives towards the light. Drag the torch across the floor: the car turns towards it and follows. Take the torch away (more than 70 cm, or behind the car) and it stops in the dark.',
  obstacle: 'Let your program drive: it should steer away from every block and wall without touching. Then take the wheel and try it yourself.',
  line: 'Put the car on the tape and let your program follow it all the way round. Push it off with the arrows and watch it find the line again.',
  pattern: 'Your program should drive the blue square and stop where it started. The orange trail shows where it really went: tune the 0.5 s turn until the square closes.',
  manual: 'You drive the bus: your program rolls only while the push button is held. Hold the big button below (or B) and let go so the car stops fully inside each yellow stop, in order, to pick up the passenger. When the lights flash at the level crossing, stop and wait for the barrier to lift. The last stop is the depot.',
};
function openDrivePanel(A) { // the right side becomes the car's control panel; the serial monitor comes along
  $('#dp-title').textContent = A.title; $('#dp-goal').textContent = GOALS[COURSE_OF[item.id]] || '';
  $('.info').hidden = true; $('#code-card').hidden = true; $('#drive-panel').hidden = false;
  $('#dp-push').hidden = !kitInfo.modules.some((m) => m.id === 'button');
  $('#drive-panel .mon-slot').append($('#monitor'));
  $('.panel').classList.add('driving');
}
function closeDrivePanel() {
  $('#drive-panel').hidden = true; $('.info').hidden = false; $('#code-card').hidden = false;
  $('#code-card').append($('#monitor'));
  $('.panel').classList.remove('driving');
}
const driveMode = () => (running ? 'program' : arena.mode === 'program' ? 'manual' : arena.mode); // the program may have ended on its own
function paintMode(m) { if (paintMode.last !== m) { paintMode.last = m; document.querySelectorAll('#drive-panel [data-mode]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.mode === m))); } }
function setDriveMode(m) {
  if (!arena) return;
  held.length = 0;
  if (m !== 'program' && running) stopSim();
  arena.mode = m; arenaDrive(0, 0);
  if (m === 'program' && !running) startSim(true);
}
/** the car's push button (manual drive): pressing it hands the wheel to the program, which drives while D35 reads 1 */
function pushCarButton(down) {
  const m = arena && kitInfo.modules.find((x) => x.id === 'button');
  if (!m || pushCarButton.down === down) return;
  pushCarButton.down = down;
  $('#dp-push').classList.toggle('down', down);
  if (down && !running) setDriveMode('program');
  running ? running.hw.press(m.root, down) : stage.press(m.root, 'button_cap', down);
}
function putCarBack() {
  if (!arena) return;
  kitInfo.group.position.copy(arena.start[0]); kitInfo.group.rotation.y = arena.start[1]; carView();
  arena.trail?.clear(); Object.assign(arena, { corners: 0, laps: 0, away: false });
  if (arena.bus) { arena.bus = newBus(); arena.map.userData.stops.forEach((st) => { st.person.position.copy(st.home); st.person.scale.setScalar(1); st.person.visible = true; }); }
}
/** Roverkit's view: close behind the car's right shoulder, looking past it down the course; the camera then rides along with the car */
function carView() {
  const g = kitInfo.group, q = stage.carPose(g), c = Math.cos(q.th), sn = Math.sin(q.th), { cx, cz } = arena.car;
  const x = q.x + cx * c + cz * sn, z = q.z - cx * sn + cz * c, y = arena.origin.y + 0.05; // car centre; forward (c, -sn), right (sn, c)
  stage.setHome([x + c * 0.1, y, z - sn * 0.1], [x - c * 0.62 + sn * 0.55, y + 0.55, z + sn * 0.62 + c * 0.55]);
}
const newBus = () => ({ next: 0, marks: [], bumps: 0, t0: 0, end: 0, gateT0: performance.now() });
/** bus route: the barrier's cycle, each stop made (stopped fully inside) or missed (driven past), passengers boarding, the finish */
function busTick(a, p, [cx, cz], still) {
  const A = a.A, b = a.bus, G = A.gate, now = performance.now(), ud = a.map.userData, t = (now - b.gateT0) / 1000;
  const [lowering, shut] = gateAt(G, t); G.isDown = shut;
  ud.gate.arm.rotation.x += ((lowering ? 0 : 1.4) - ud.gate.arm.rotation.x) * 0.12;
  const warn = t % G.period >= G.lower - 1; // the lights flash a second before the arm comes down, and while it is down
  ud.gate.lamps.forEach((l, i) => { l.material.emissiveIntensity = warn && Math.floor(now / 350) % 2 === i ? 2.5 : 0; });
  const pts = carPoints(p, a.car), back = Math.min(...pts.map((q) => q[0])), S = A.stops[b.next];
  if (!b.t0 && !still) b.t0 = now;
  if (S && still && inStop(pts, S, A)) { b.marks[b.next++] = 'done'; serialLine(b.next === A.stops.length ? `${S[2]}: the bus is home` : `${S[2]}: passenger on board`, 'tele'); }
  else if (S && back > S[1]) { b.marks[b.next++] = 'missed'; serialLine(`${S[2]}: missed, the bus didn't stop inside it`, 'tele'); }
  const made = b.marks.filter((m) => m === 'done').length;
  if (b.next === A.stops.length && !b.end) { b.end = now; serialLine(`Route done: ${made} of ${A.stops.length} stops, ${b.bumps} bump${b.bumps === 1 ? '' : 's'}, ${Math.round((b.end - (b.t0 || now)) / 1000)} s`, 'sys'); }
  ud.stops.forEach((st, i) => {
    const m = b.marks[i];
    st.fill.material.color.setHex(m === 'done' ? 0x22c55e : m === 'missed' ? 0x94a3b8 : 0xfbbf24);
    st.line.material.color.setHex(m === 'done' ? 0x16a34a : m === 'missed' ? 0x64748b : i === b.next ? 0xf59e0b : 0xfde68a);
    if (m === 'done' && st.person.visible) { // the passenger walks to the bus and gets on
      const q = st.person.position; q.x += (cx - q.x) * 0.1; q.z += (cz - q.z) * 0.1; st.person.scale.multiplyScalar(0.94);
      if (st.person.scale.x < 0.15) st.person.visible = false;
    }
  });
  const next = A.stops[b.next], toStop = next ? Math.max(0, Math.round(((next[0] + next[1]) / 2 - cx) * 100)) : 0;
  return { done: !!b.end, made,
    rows: [['Next stop', next ? next[2] : 'None'], ['Stops', `${made}/${A.stops.length}`], ['Gate', shut ? 'Closed' : lowering ? 'Closing' : 'Open'], ...(next ? [['To the stop', toStop, 'cm']] : [])],
    log: next ? `Next: ${next[2]} · ${toStop} cm · gate ${shut ? 'closed' : 'open'}` : '', stops: b.marks };
}
function setArenaMotor(L, R) { // counted when the motors change, not per frame: a 0.5 s spin is a corner even on a slow screen
  const opp = L * R < 0; // one side forward, one back: a corner (pattern mover)
  if (opp && !arena.spinning) arena.corners++;
  arena.spinning = opp; arena.motor = [L, R];
}
const arenaPose = () => { const q = stage.carPose(kitInfo.group); return { x: q.x - arena.origin.x, z: q.z - arena.origin.z, th: q.th }; }; // the true pose; the drawn car eases after it
function arenaDrive(L, R) { // the D-pad / keys: you take the wheel (the program stops, like unplugging it)
  if (!arena) return;
  if (arena.mode === 'stop' && (L || R)) { const p = $('#drive-panel .dpad'); p.classList.remove('shake'); void p.offsetWidth; p.classList.add('shake'); return; } // Stop: no driving until you pick who drives
  if (L || R) arena.mode = 'manual';
  if (running && (L || R)) { stopSim(); serialLine('You took the wheel, so your program stopped. Pick Program to hand it back.', 'sys'); }
  const k = $('#ar-speed').value / 100;
  if (L || R) stage.leash(0); // your hands on the wheel: nothing to wait for
  arena.hand = !!(L || R); setArenaMotor(L, R);
  ['fl', 'rl'].forEach((w) => stage.spin(kitInfo.chassis, `chassis_wheel_${w}`, -L * k));
  ['fr', 'rr'].forEach((w) => stage.spin(kitInfo.chassis, `chassis_wheel_${w}`, -R * k));
  stage.drive(kitInfo.group, L * k, R * k);
}
/** the light follower's eyes: does this LDR module see the torch right now (true pose)? */
function eyeSees(e, p = arenaPose()) {
  const c = Math.cos(p.th), s = Math.sin(p.th), { cx, cz } = arena.car, u = cx + e.u, v = cz + e.v;
  return seesTorch(p.x + u * c + v * s, p.z - u * s + v * c, p.th + (e.left ? 1 : -1) * TORCH.aim * Math.PI / 180, arena.torch);
}
function arenaTick() {
  if (!arena) return;
  arena.putTorch?.(); // the car moved: keep the torch where it stands
  const a = arena, A = a.A, p = arenaPose(), s = sensorsAt(p, a.car), d = a.sonarOn ? sonarCm(...s.sonar, p.th, A) : null, [cx, cz] = s.centre;
  const fromStart = Math.hypot(cx, cz);
  if (fromStart > 0.5) a.away = true;
  if (a.away && fromStart < 0.1) { a.laps++; a.away = false; } // back at the start line (line follower)
  a.trail?.add(cx, cz);
  const still = !a.motor[0] && !a.motor[1], bus = a.bus && busTick(a, p, s.centre, still);
  drawMap(a.ctx, A, p, a.car, { ray: d, trail: a.trail?.pts, stops: bus?.stops, torch: a.torch });
  const arrow = (v) => `<i class="wh">${ic(v > 0 ? 'up' : v < 0 ? 'down' : 'stop')}</i>`, dot = (on, t) => `<i class="ir${on ? ' on' : ''}">${t}</i>`, who = driveMode();
  const eye = (left) => { const e = a.eyes?.find((x) => x.left === left); return !!e && eyeSees(e, p); };
  const lineL = A.track ? onTape(...s.irL, A.track) : A.wander ? !!floatPins[13]?.v : A.torch && eye(true), lineR = A.track ? onTape(...s.irR, A.track) : A.wander ? !!floatPins[12]?.v : A.torch && eye(false); // the light follower: its LDRs; the wanderer: what D13 / D12 read
  const now = performance.now(); if (lineL) a.seenL = now; if (lineR) a.seenR = now; // the eye needs ~¼ s: a sensor flicking on and off 20× a second reads as lit
  const turned = Math.round((-p.th * 180) / Math.PI);
  const rows = [...(d != null ? [['Distance', d.toFixed(1), 'cm']] : []), ['Speed', who === 'program' ? 100 : who === 'stop' ? 0 : $('#ar-speed').value, '%'],
    ['Mode', { program: 'Program', manual: 'Manual', stop: 'Stopped' }[who]],
    ...(A.track ? [['Line sensors', `${dot(now - a.seenL < 250, 'L')}${dot(now - a.seenR < 250, 'R')}`], ['Laps', a.laps]] : []),
    ...(A.wander ? [['D13 · D12', `${+lineL} · ${+lineR}`], ['Move', steady(a, 'moveShown', lineL && lineR ? 'Forward' : !lineL && !lineR ? 'Backward' : lineL ? 'Turn right' : 'Turn left')]] : []),
    ...(A.torch ? [['Light seen', `${dot(now - a.seenL < 250, 'L')}${dot(now - a.seenR < 250, 'R')}`], ['To the torch', Math.round(Math.hypot(a.torch[0] - cx, a.torch[1] - cz) * 100), 'cm']] : []),
    ...(A.spiral ? [['Move', steady(a, 'moveShown', a.motor[0] && a.motor[1] ? 'Straight' : a.motor[0] ? 'Curve right' : 'Stopped')], ['Turned', turned, '°'], ['From start', Math.round(fromStart * 100), 'cm']] : []),
    ...(A.square ? [['Corners', a.corners], ['Turned', turned, '°'], ['From start', Math.round(fromStart * 100), 'cm']] : []),
    ...(bus ? bus.rows : []),
    ['Wheels', steady(a, 'wheelsShown', `L ${arrow(a.motor[0])} R ${arrow(a.motor[1])}`)]];
  const won = bus?.done, badge = performance.now() - a.bump < 900 ? 'Bump!' : won ? `Route done! ${bus.made}/${A.stops.length}` : '';
  const html = rows.map(([k, v, u]) => `<div><dt>${k}</dt><dd>${v}${u ? `<small>${u}</small>` : ''}</dd></div>`).join('') + (badge ? `<div class="bump${badge !== 'Bump!' ? ' ok' : ''}"><dd>${badge}</dd></div>` : '');
  if (a.beam) a.beam.set(Math.min(d, 150) / 100, d < 399, d); // drawn on the car you see, which eases after the true pose
  paintFlow(who, d, lineL, lineR);
  paintMode(who);
  const log = bus ? bus.log : d != null ? `Distance: ${d.toFixed(0)} cm` : A.wander && who === 'program' ? `D13 ${+lineL} · D12 ${+lineR} → ${lineL && lineR ? 'forward' : !lineL && !lineR ? 'backward' : lineL ? 'turn right' : 'turn left'}` : A.torch ? `Light: L ${+lineL} · R ${+lineR} · torch ${Math.round(Math.hypot(a.torch[0] - cx, a.torch[1] - cz) * 100)} cm` : A.track ? `Line: L ${+lineL} · R ${+lineR} · laps ${a.laps}` : A.square ? `Turned ${turned}° · ${a.corners} corners · ${Math.round(fromStart * 100)} cm from the start` : '';
  if (log && log !== a.logged && performance.now() - a.loggedAt > 1500) { a.logged = log; a.loggedAt = performance.now(); serialLine(log, 'tele'); } // like the real car's telemetry, when something changed
  if (html !== a.html) { a.html = html; $('#arena-tele').innerHTML = html; }
  if (arena.chase) { // camera rides behind the car
    const g = kitInfo.group, c = Math.cos(p.th), sn = Math.sin(p.th), { cx, cz } = arena.car;
    const x = g.position.x + cx * c + cz * sn, z = g.position.z - cx * sn + cz * c, y = arena.origin.y + 0.06, t = stage.controls.target, cam = stage.camera.position;
    t.lerp(t.clone().set(x + c * 0.15, y, z - sn * 0.15), 0.12);
    cam.lerp(cam.clone().set(x - c * 0.5, y + 0.24, z + sn * 0.5), 0.12);
  }
}
/** what the HUD shows changes at most every `ms` (½ s): a line follower flips its wheels and its branch ~20× a second, too fast to read */
function steady(a, key, v, ms = 500) {
  const s = (a[key] ||= { v, at: 0 }), now = performance.now();
  if (v !== s.v && now - s.at >= ms) { s.v = v; s.at = now; }
  return s.v;
}
/** the program-flow card: which step the car is on, and the Run / Stop button */
function paintFlow(who, d, lineL, lineR) {
  const a = arena;
  if (a.motor[0] || a.motor[1]) a.lastMove = a.motor[0] * a.motor[1] < 0 ? 'turn' : 'fwd';
  const lit = steady(a, 'flowShown', who === 'program' ? flowActive(a.course, { L: a.motor[0], R: a.motor[1], cm: d, near: d != null && d < 20, lineL, lineR, pressed: !!pushCarButton.down, last: a.lastMove }).join() : '').split(','), key = who + lit;
  if (key === a.lit) return;
  a.lit = key;
  $('#af-svg').querySelectorAll('[data-n]').forEach((n) => n.classList.toggle('on', lit.includes(n.dataset.n)));
  $('.aflow').classList.toggle('live', who === 'program');
  const [t, sub] = { program: ['Program is driving', 'The lit step is what the car is doing now'], manual: ['You are driving', 'Press Run to hand the wheel to your program'], stop: ['Stopped', 'Press Run to start your program'] }[who];
  $('#af-t').textContent = t; $('#af-s').textContent = sub;
  const run = $('#af-run'); run.querySelector('span').textContent = who === 'program' ? 'Stop' : 'Run';
  run.querySelector('path').setAttribute('d', who === 'program' ? 'M7 7h10v10H7z' : 'M8 5v14l11-7z');
}
function setupArenaHud() {
  const hud = $('#drive-panel');
  hud.querySelectorAll('[data-d]').forEach((b) => {
    b.addEventListener('pointerdown', (e) => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch { /* synthetic pointer */ } holdDrive(b.dataset.d, true); });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((ev) => b.addEventListener(ev, () => holdDrive(b.dataset.d, false)));
  });
  $('#ar-speed').addEventListener('input', (e) => { $('#ar-speed-v').textContent = `${e.target.value}%`; });
  $('.amap [data-ar="reset"]').addEventListener('click', putCarBack);
  hud.querySelectorAll('[data-mode]').forEach((b) => b.addEventListener('click', () => setDriveMode(b.dataset.mode)));
  const push = $('#dp-push');
  push.addEventListener('pointerdown', (e) => { e.preventDefault(); try { push.setPointerCapture(e.pointerId); } catch { /* synthetic pointer */ } pushCarButton(true); });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((ev) => push.addEventListener(ev, () => pushCarButton(false)));
  addEventListener('keyup', (e) => { if (e.key.toLowerCase() === 'b') pushCarButton(false); });
  $('#af-run').addEventListener('click', () => setDriveMode(driveMode() === 'program' ? 'manual' : 'program'));
  $('#af-big').addEventListener('click', (e) => { const big = $('.aflow').classList.toggle('big'); e.currentTarget.setAttribute('aria-pressed', String(big)); });
  $('[data-ar="chase"]').addEventListener('click', (e) => {
    if (!arena) return;
    arena.chase = !arena.chase; e.currentTarget.setAttribute('aria-pressed', String(arena.chase));
    if (!arena.chase) carView();
  });
}

const LDR_VCC = 5;   // the D35 port powers the module from 5 V (user, 2026-11-22): above 3.3 V on AO the ESP32 reads 4095
// --- IR lesson: a hand or card in front of the IR obstacle module (irrig.js has how the real module works) ---
let irRig = null, irRaf = 0;
function handUpdate() { // S LED, IR1's glow (purple, like a phone camera shows it), the label and the open card follow the rig
  if (!irRig) return;
  const hit = irRig.hit(), v = irRig.volts(), [title] = IR_THINGS[irRig.st.kind], cm = Math.round(irRig.st.cm), p = irRig.model ?? 'ir', fc = p === 'fc51';
  stage.glow(irRig.ir, `${p}_led_signal`, hit, fc ? 0x34d058 : 0xffc21a, `anchor_${p}_led_signal`, 6); // FC-51: green obstacle LED
  stage.glow(irRig.ir, `${p}_ir_led`, powered(), 0x8a5cff, `anchor_${p}_ir_led`, 8);
  const screw = irRig.ir.getObjectByName(`${p}_pot_screw`); if (screw) screw.rotation.y = -(irRig.st.thr / 5 - 0.5) * 1.5 * Math.PI; // 270° trimmer travel
  stage.setCalloutText('ir_target', `${cm} cm · ${hit ? 'seen' : 'not seen'}`);
  const inp = document.querySelector('#params [data-key="ircm"]');
  if (inp) { inp.value = cm; inp.nextElementSibling.textContent = `${cm} cm`; }
  const c = document.querySelector('.irbox');
  if (!c) return;
  c.querySelector('[data-k="cm"]').value = cm; c.querySelector('[data-o="cm"]').textContent = `${cm} cm`;
  c.querySelector('[data-o="thr"]').textContent = `${irRig.st.thr.toFixed(1)} V`;
  c.querySelector('.ao i').style.width = `${(v / 5) * 100}%`; c.querySelector('.ao b').style.left = `${(irRig.st.thr / 5) * 100}%`;
  c.querySelector('.read').innerHTML = `Receiver <b>${v.toFixed(2)} V</b> ${hit ? '&lt;' : '&gt;'} trimmer ${irRig.st.thr.toFixed(1)} V → <b class="${hit ? 'hi' : ''}">${hit ? 'seen' : 'not seen'}</b>` +
    ` · ${fc ? 'obstacle' : 'S'} LED ${hit ? 'on' : 'off'} · D34 reads ${+(hit !== fc)}<br>A ${esc(title.toLowerCase())} is seen up to about <b>${Math.min(IR_MAX, irRig.range()).toFixed(0)} cm</b> at this trimmer setting.`;
}
function setIrCm(cm) {
  irRig.dist(cm); (values[item.id] ||= {}).ircm = Math.round(irRig.st.cm); store.set('values', values);
  handUpdate();
}
function irWave(on) { // the hand moves in and out on its own while the program runs (3 cm ↔ 25 cm, 5 s a round trip)
  cancelAnimationFrame(irRaf); irRaf = 0;
  if (!on || !irRig) return;
  const t0 = performance.now(), step = () => { if (!irRig || !running) return; setIrCm(14 - 11 * Math.cos(((performance.now() - t0) / 5000) * 2 * Math.PI)); irRaf = requestAnimationFrame(step); };
  irRaf = requestAnimationFrame(step);
}
function focusIr() {
  const [title, about] = IR_THINGS[irRig.st.kind], wave = store.get('irWave', true);
  stage.focus(irRig.st.model, { title, anchor: irRig.anchor, html: `<p>${esc(about)}</p><div class="gasbox irbox">
    <div class="row-btns">${Object.entries(IR_THINGS).map(([k, [t]]) => `<button type="button" data-obj="${k}" aria-pressed="${k === irRig.st.kind}">${esc(t)}</button>`).join('')}</div>
    <label>Distance <input type="range" min="1" max="${IR_MAX}" value="${Math.round(irRig.st.cm)}" data-k="cm"><output data-o="cm"></output></label>
    <label>${irRig.model ? 'Trimmer' : 'R6 trimmer'} <input type="range" min="0.5" max="4.5" step="0.1" value="${irRig.st.thr}" data-k="thr"><output data-o="thr"></output></label>
    <div class="ao" title="Receiver voltage; the marker is the trimmer setting"><i></i><b></b></div><p class="read small"></p>
    <label class="chk"><input type="checkbox" data-a="wave"${wave ? ' checked' : ''}> Wave it in and out while running</label></div>` });
  const c = document.querySelector('.irbox');
  c.querySelectorAll('[data-obj]').forEach((b) => b.addEventListener('click', () => {
    irRig.set(b.dataset.obj); store.set('irThing', b.dataset.obj);
    document.querySelectorAll('.tag').forEach((t) => { if (Object.values(IR_THINGS).some(([n]) => n === t.querySelector('b')?.textContent)) t.querySelector('b').textContent = IR_THINGS[irRig.st.kind][0]; });
    focusIr();
  }));
  c.querySelector('[data-k="cm"]').addEventListener('input', (e) => { irWave(false); setIrCm(+e.target.value); });
  c.querySelector('[data-k="thr"]').addEventListener('input', (e) => { irRig.thr(+e.target.value); store.set('irThr', irRig.st.thr); handUpdate(); });
  c.querySelector('[data-a="wave"]').addEventListener('change', (e) => { store.set('irWave', e.target.checked); irWave(e.target.checked && !!running); });
  handUpdate();
  return true;
}
function ldrNow(L = lamp) {
  const lux = roomLux(item.jr ? jr.room : param('light')) + L.lux(), { r, v } = ldrAt(lux, LDR_VCC);
  return { lux, r, v, n: adcCounts(v), bright: v < LDR_VCC / 2 }; // S LED: the comparator, trimmer at mid travel
}
function setLampCm(cm, L = lamp) { L.dist(Math.round(cm)); store.set(`lampCm${L.key ?? ''}`, L.st.cm); lampUpdate(L); }
function lampUpdate(lamp = lampOne()) {
  const k = ldrNow(lamp), ohms = k.r >= 1000 ? `${(k.r / 1000).toFixed(k.r < 1e4 ? 1 : 0)} kΩ` : `${Math.round(k.r)} Ω`;
  const b = lamp.beam(), where = b > 0.99 ? 'sensor in the beam' : b > 0 ? 'sensor at the beam edge' : 'sensor outside the beam';
  stage.setCalloutText(lamp.tag ?? 'lamp', `${lamp.st.cm} cm · ${lamp.st.on ? where : 'off'} · drag me`);
  if (lamp.jrPort) { // Jr.: the lamp (and the room) decide what the LDR on its IP sees
    jr.level[lamp.jrPort] = k.bright ? 100 : 0; jrUpdate();
    stage.setCalloutText(MAIN_ANCHOR.ldr, `${lamp.port} · ${k.bright ? 'bright' : 'dark'}`, lamp.ldr);
    const c = document.querySelector('.lbox');
    if (c) { c.querySelector('[data-k="lcm"]').value = lamp.st.cm; c.querySelector('[data-o="lcm"]').textContent = `${lamp.st.cm} cm`; c.querySelector('.read').innerHTML = `${lamp.st.on ? where[0].toUpperCase() + where.slice(1) : 'Lamp off'}: the LDR sees <b>${k.bright ? 'light' : 'dark'}</b>`; }
    return;
  }
  if (!running) stage.setCalloutText(lamp.callout ?? MAIN_ANCHOR.ldr, lamp.model ? `DO → ${lamp.port.replace('IO', 'D')} · reads ${+!k.bright} (${k.bright ? 'bright' : 'dark'})` : `${lamp.port} ≈ ${k.n} · ${k.bright ? 'bright' : 'dark'}`, lamp.mod?.root); // the market module: DO only, LOW in bright light
  stage.glow(lamp.ldr, `${lamp.model ?? 'ldr'}_led_signal`, k.bright, lamp.model ? 0x34d058 : 0xffc21a, `anchor_${lamp.model ?? 'ldr'}_led_signal`, 6); // DO LED: on in bright light
  const c = document.querySelector('.lbox');
  if (!c) return;
  c.querySelector('[data-k="lcm"]').value = lamp.st.cm; c.querySelector('[data-o="lcm"]').textContent = `${lamp.st.cm} cm`;
  c.querySelector('.read').innerHTML = `Light on the LDR <b>${Math.round(k.lux).toLocaleString('en-US')} lux</b> → LDR <b>${ohms}</b> → AO <b>${k.v.toFixed(2)} V</b> → D35 <b>${k.n}</b>${k.v > 3.3 ? ' (clipped: above 3.3 V)' : ''}` +
    `<br>${lamp.st.on ? where[0].toUpperCase() + where.slice(1) : 'Lamp off'} · S LED <b class="${k.bright ? 'hi' : ''}">${k.bright ? 'on (bright)' : 'off (dark)'}</b>`;
}
function focusLamp(lamp = lampOne()) {
  stage.focus(lamp.anchor.parent.children[0], { title: lamp.title ?? 'Desk lamp', anchor: lamp.anchor, html: `<p>The shade points one way and lights a patch of desk. While the LDR is inside that beam it gets the lamp's light; move the lamp back and the sensor ends up outside the beam, in the dark.</p>
    <div class="gasbox lbox">
    <label>Lamp distance <input type="range" min="${lamp.st.min}" max="${LAMP_MAX}" value="${lamp.st.cm}" data-k="lcm"><output data-o="lcm"></output></label>
    <label class="chk"><input type="checkbox" data-a="lon"${lamp.st.on ? ' checked' : ''}> Lamp switched on</label>
    <p class="read small"></p>
    <p class="small muted">${lamp.jrPort ? `Switch the lamp off or move it back: the LDR sees dark and OP${lamp.jrPort[2]} switches its LED on. Or drag the lamp in the scene.` : "More light → the LDR's resistance drops → AO is pulled down → a smaller number. The distance is along the desk, from under the lamp head to the sensor. Or drag the lamp in the scene."}</p></div>` });
  const c = document.querySelector('.lbox');
  c.querySelector('[data-k="lcm"]').addEventListener('input', (e) => setLampCm(+e.target.value, lamp));
  c.querySelector('[data-a="lon"]').addEventListener('change', (e) => { lamp.on(e.target.checked); store.set(`lampOn${lamp.key ?? ''}`, e.target.checked); lampUpdate(lamp); });
  lampUpdate(lamp);
  return true;
}

// --- ultrasonic page: move the wall, ping, watch T click and R hear the echo, read the ECHO pulse width and the distance it gives ---
const sonar = { cm: 50, auto: 0, t: 0, last: null };
function sonarUpdate() {
  if (!sensorNode) return;
  const w = SENSORS[sensorId].wet; if (w) stage.wet(sensorNode, 'obstacle', sonar.cm, w[1]);
  const box = document.querySelector('.sonarbox');
  if (!box) return;
  box.querySelector('[data-k="cm"]').value = sonar.cm;
  box.querySelector('[data-o="cm"]').textContent = `${sonar.cm} cm`;
  box.querySelector('[data-a="auto"]').innerHTML = sonar.auto ? `${ic('stop')}Stop` : `${ic('repeat')}Ping every ½ s`;
  const us = sonar.last;
  box.querySelector('.echo').setAttribute('x2', 30 + (us ? Math.min(165, 165 * us / 23300) : 0));
  box.querySelector('.read').innerHTML = us == null ? 'Press Ping to measure.'
    : sonar.cm > 400 ? 'Nothing within 4 m: ECHO times out (~38 ms).'
      : `ECHO HIGH for <b>${Math.round(us)} µs</b> → ${Math.round(us)} × 0.0343 ÷ 2 = <b>${usToCm(us).toFixed(1)} cm</b>`;
}
function ping() {
  if (!sensorNode) return;
  const us = echoUs(sonar.cm) * (1 + (Math.random() - 0.5) * 0.01); // ±0.5 %, like a real reading
  stage.glow(sensorNode, `${sensorId}_transmitter_mesh`, true, 0x4fc3ff, `anchor_${sensorId}_transmitter`, 18);
  clearTimeout(sonar.t);
  // ponytail: the echo is shown 2 ms per cm late (slowed down ~30x) so the eye can follow it
  sonar.t = setTimeout(() => {
    stage.glow(sensorNode, `${sensorId}_transmitter_mesh`, false);
    stage.glow(sensorNode, `${sensorId}_receiver_mesh`, true, 0x4fc3ff, `anchor_${sensorId}_receiver`, 18);
    sonar.last = us; sonarUpdate();
    sonar.t = setTimeout(() => stage.glow(sensorNode, `${sensorId}_receiver_mesh`, false), 150);
  }, 120 + sonar.cm * 2);
}
function focusSonar(name, k, info) {
  const s = SENSORS[sensorId], get = (n) => sensorNode.getObjectByName(`${sensorId}_${n}`);
  stage.focus(s.focus[k] ? s.focus[k].map(get).filter(Boolean) : sensorNode.getObjectByName(name), { title: info[0], anchor: sensorNode.getObjectByName(`anchor_${sensorId}_${s.anchor[k] || k}`), html: `<p>${esc(info[1])}</p>` + (item.part ?
    `<div class="gasbox sonarbox"><label>Wall distance <input type="range" min="2" max="200" value="${sonar.cm}" data-k="cm"><output data-o="cm"></output></label>` +
    `<div class="row-btns"><button type="button" data-a="ping">${ic('ping')}Ping</button><button type="button" data-a="auto"></button></div>` +
    '<svg viewBox="0 0 200 44" class="bounce timing" aria-label="TRIG and ECHO timing"><text x="2" y="12">TRIG</text><text x="2" y="36">ECHO</text>' +
    '<polyline points="30,16 34,16 34,6 37,6 37,16 198,16" fill="none" stroke="currentColor" stroke-width="1.5"/><line x1="30" y1="30" x2="198" y2="30" stroke="#b9ad99" stroke-width="1.5"/>' +
    '<line class="echo" x1="30" y1="26" x2="30" y2="26" stroke="currentColor" stroke-width="8"/></svg><p class="read small"></p>' +
    (s.wet ? '<p class="small muted">The wall in front is drawn closer than real; the bar shows the ECHO pulse (full width = 4 m).</p>' : '<p class="small muted">The bar shows the ECHO pulse (full width = 4 m).</p>') + '</div>' : '') });
  const box = document.querySelector('.sonarbox');
  if (box) {
    box.querySelector('[data-k="cm"]').addEventListener('input', (e) => { sonar.cm = +e.target.value; sonarUpdate(); });
    box.querySelector('[data-a="ping"]').addEventListener('click', ping);
    box.querySelector('[data-a="auto"]').addEventListener('click', () => { if (sonar.auto) { clearInterval(sonar.auto); sonar.auto = 0; } else { ping(); sonar.auto = setInterval(ping, 500); } sonarUpdate(); });
  }
  sonarUpdate();
  return true;
}

// --- push button page: press it (on the board or in the card), watch DO, count presses, and see the contact bounce a real switch makes ---
const btn = { down: false, count: 0, trace: [] };
function btnPress(down) {
  if (down === btn.down) return;
  btn.down = down;
  if (down) btn.count++;
  // ponytail: a fixed made-up bounce pattern (real ones last 1–5 ms and differ every press)
  btn.trace = down ? [0, 0, 1, 0, 1, 1, 0, 1, 1, 1, 1, 1] : [1, 1, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0];
  if (sensorNode) stage.glow(sensorNode, 'button_cap', down, 0x6fb6ff, 'anchor_button_button', 10);
  btnUpdate();
}
function btnUpdate() {
  const box = document.querySelector('.btnbox');
  if (!box) return;
  const pts = (btn.trace.length ? btn.trace : [0]).map((v, i, a) => `${(i / Math.max(1, a.length - 1)) * 200},${v ? 4 : 26}`).join(' ');
  box.querySelector('svg polyline').setAttribute('points', pts);
  box.querySelector('.read').innerHTML = `DO <b class="${btn.down ? 'hi' : ''}">${btn.down ? 'HIGH' : 'LOW'}</b> — ${btn.down ? 'pressed: VCC → DO, 0.33 mA through R1' : 'released: R1 pulls DO to 0 V'} · presses: <b>${btn.count}</b>`;
}
function focusBtn(name, k, info) {
  const s = SENSORS.button, get = (n) => sensorNode.getObjectByName(`button_${n}`);
  stage.focus(s.focus[k] ? s.focus[k].map(get).filter(Boolean) : sensorNode.getObjectByName(name), { title: info[0], anchor: sensorNode.getObjectByName(`anchor_button_${s.anchor[k] || k}`), html: `<p>${esc(info[1])}</p>` + (item.part ?
    `<div class="gasbox touchbox btnbox"><button type="button" class="hold" data-a="hold">${ic('press')}Press and hold</button><p class="read small"></p>` +
    '<svg viewBox="0 0 200 30" class="bounce" aria-label="DO while the contacts settle"><polyline fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" points="0,26 200,26"/></svg>' +
    '<p class="small muted">Contacts bounce for a few milliseconds when they meet or part (drawn above), so code waits ~20 ms (debounce) before trusting a change.</p></div>' : '') });
  const box = document.querySelector('.btnbox');
  if (box) {
    const hold = box.querySelector('[data-a="hold"]');
    hold.addEventListener('pointerdown', (e) => { hold.setPointerCapture(e.pointerId); stage.press(sensorNode.parent, 'button_cap', true); btnPress(true); });
    ['pointerup', 'pointercancel'].forEach((ev) => hold.addEventListener(ev, () => { if (btn.down) { stage.press(sensorNode.parent, 'button_cap', false); btnPress(false); } }));
  }
  btnUpdate();
  return true;
}

// --- DHT11 page: set the room, breathe on it, and see the 40-bit frame (and checksum) the sensor sends on DO ---------------------
const dht = { t: 26, rh: 55, breath: 0 };
function dhtUpdate() {
  if (!sensorNode) return;
  const box = document.querySelector('.dhtbox');
  if (!box) return;
  for (const k of ['t', 'rh']) { box.querySelector(`[data-k="${k}"]`).value = dht[k]; box.querySelector(`[data-o="${k}"]`).textContent = `${Math.round(dht[k])} ${k === 't' ? '°C' : '%'}`; }
  const f = dht11Frame(dht.t, dht.rh), names = ['RH', 'RH .', 'T', 'T .', 'sum'];
  box.querySelector('.frame').innerHTML = f.map((b, i) => `<span><small>${names[i]}</small><code>${b.toString(2).padStart(8, '0')}</code><small>${b}</small></span>`).join('');
  box.querySelector('.read').innerHTML = `Reads <b>${Math.round(dht.t)} °C</b> and <b>${Math.round(dht.rh)} %RH</b>. Checksum ${f[0]} + ${f[1]} + ${f[2]} + ${f[3]} = ${f[4]}, so the reading is good.`;
}
function focusDht(name, k, info) {
  const s = SENSORS[sensorId], get = (n) => sensorNode.getObjectByName(`${sensorId}_${n}`);
  stage.focus(s.focus[k] ? s.focus[k].map(get).filter(Boolean) : sensorNode.getObjectByName(name), { title: info[0], anchor: sensorNode.getObjectByName(`anchor_${sensorId}_${s.anchor[k] || k}`), html: `<p>${esc(info[1])}</p>` + (item.part ?
    '<div class="gasbox dhtbox"><label>Room <input type="range" min="0" max="50" value="26" data-k="t"><output data-o="t"></output></label>' +
    '<label>Humidity <input type="range" min="20" max="90" value="55" data-k="rh"><output data-o="rh"></output></label>' +
    `<div class="row-btns"><button type="button" data-a="breath">${ic('breath')}Breathe on it</button></div><div class="frame"></div><p class="read small"></p></div>` : '') });
  const box = document.querySelector('.dhtbox');
  if (box) {
    box.querySelectorAll('input').forEach((i) => i.addEventListener('input', () => { clearInterval(dht.breath); dht[i.dataset.k] = +i.value; dhtUpdate(); }));
    box.querySelector('[data-a="breath"]').addEventListener('click', () => { // warm, wet breath: jumps, then drifts back over ~10 s
      clearInterval(dht.breath);
      const base = { t: Math.round(dht.t), rh: Math.round(dht.rh) };
      dht.t = Math.min(50, base.t + 4); dht.rh = Math.min(90, base.rh + 30); dhtUpdate();
      dht.breath = setInterval(() => { dht.t += (base.t - dht.t) * 0.15; dht.rh += (base.rh - dht.rh) * 0.15; dhtUpdate(); if (Math.abs(dht.rh - base.rh) < 0.5) clearInterval(dht.breath); }, 1000); // one reading a second, like the real part
    });
  }
  dhtUpdate();
  return true;
}

// --- loose LEDs page: light each one from a 3.3 V GPIO through a series resistor, see the real current; flip one round and it stays dark ---
const LED5 = { red: [2.0, 0xff2a1a], green: [2.2, 0x2bff4a], yellow: [2.1, 0xffd21a], blue: [3.0, 0x2a6bff], white: [3.0, 0xf2f6ff] }; // typical forward volts, glow
const lp = { on: { red: 1 }, r: 220, flip: false };
const ledmA = (c) => (lp.r ? Math.max(0, (3.3 - LED5[c][0]) / lp.r * 1000) : Infinity);
function ledsUpdate() {
  if (!sensorNode) return;
  for (const [c, [, col]] of Object.entries(LED5)) {
    const mA = ledmA(c), lit = !!lp.on[c] && !lp.flip && lp.r > 0 && mA > 0.2;
    stage.glow(sensorNode, `leds_${c}`, lit, col, `anchor_leds_${c}`, lit ? 6 + Math.min(14, mA * 1.6) : 6);
  }
  const box = document.querySelector('.ledsbox');
  if (!box) return;
  box.querySelectorAll('[data-c]').forEach((b) => b.setAttribute('aria-pressed', String(!!lp.on[b.dataset.c])));
  box.querySelectorAll('[data-r]').forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.r === lp.r)));
  box.querySelector('[data-a="flip"]').checked = lp.flip;
  const on = Object.keys(LED5).filter((c) => lp.on[c]);
  box.querySelector('.read').innerHTML = !on.length ? 'Pick an LED to switch its GPIO HIGH (3.3 V).'
    : lp.flip ? 'Legs the wrong way round: the LED blocks the current, so nothing flows and it stays dark. Nothing is damaged; turn it round.'
      : !lp.r ? '<b>No resistor:</b> the LED would take far more current than the 20 mA it is made for and burn out, and the GPIO could be damaged too. Always add a resistor.'
        : on.map((c) => `${c[0].toUpperCase() + c.slice(1)}: (3.3 − ${LED5[c][0].toFixed(1)} V) ÷ ${lp.r} Ω = <b>${ledmA(c).toFixed(1)} mA</b>`).join('<br>') +
          (on.some((c) => LED5[c][0] >= 3) ? '<br><small>Blue and white need about 3 V, so on a 3.3 V pin only a little current flows and they glow dimly.</small>' : '');
}
function focusLeds(name, k, info) {
  const c = LED5[k] ? k : 'red';
  stage.focus(sensorNode.getObjectByName(`leds_${c}`), { title: info[0], anchor: sensorNode.getObjectByName(`anchor_leds_${c}`), html: `<p>${esc(info[1])}</p>` + (item.part ?
    '<div class="gasbox ledsbox"><div class="row-btns">' + Object.keys(LED5).map((n) => `<button type="button" data-c="${n}">${n[0].toUpperCase() + n.slice(1)}</button>`).join('') + '</div>' +
    '<div class="row-btns">' + [[0, 'No resistor'], [220, '220 Ω'], [330, '330 Ω'], [1000, '1 kΩ']].map(([r, t]) => `<button type="button" data-r="${r}">${t}</button>`).join('') + '</div>' +
    '<label class="chk"><input type="checkbox" data-a="flip"> Legs the wrong way round</label><p class="read small"></p></div>' : '') });
  const box = document.querySelector('.ledsbox');
  if (box) {
    box.querySelectorAll('[data-c]').forEach((b) => b.addEventListener('click', () => { lp.on[b.dataset.c] ^= 1; ledsUpdate(); }));
    box.querySelectorAll('[data-r]').forEach((b) => b.addEventListener('click', () => { lp.r = +b.dataset.r; ledsUpdate(); }));
    box.querySelector('[data-a="flip"]').addEventListener('change', (e) => { lp.flip = e.target.checked; ledsUpdate(); });
  }
  ledsUpdate();
  return true;
}

// --- LED module page: switch DI, dim with PWM, blink, and swap the colour (lens + silkscreen title) like the three real boards ---
const ledm = { tint: 'red', on: 0, duty: 255, blink: 0 };
const VF = { red: 2.0, yellow: 2.1, green: 2.2 }; // typical forward voltages
function ledUpdate() {
  if (!sensorNode) return;
  const lens = sensorNode.getObjectByName('led_lens');
  if (lens) { if (!lens.userData.own) { lens.material = lens.material.clone(); lens.userData.own = true; } lens.material.color.set(BODY[ledm.tint]); }
  stage.glow(sensorNode, 'led_lens', !!ledm.on && ledm.duty > 0, TL_COLOR[ledm.tint], 'anchor_led_led', 10);
  if (lens && ledm.on) lens.material.emissiveIntensity = 1.1 * ledm.duty / 255;
  const box = document.querySelector('.ledbox');
  if (!box) return;
  box.querySelectorAll('[data-tint]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.tint === ledm.tint)));
  box.querySelector('[data-a="sw"]').textContent = ledm.on ? 'Switch off (DI LOW)' : 'Switch on (DI HIGH)';
  box.querySelector('[data-a="blink"]').innerHTML = ledm.blink ? `${ic('stop')}Stop blinking` : `${ic('play')}Blink 1 s`;
  box.querySelector('[data-o="duty"]').textContent = `${ledm.duty}`;
  const mA = ((3.3 - VF[ledm.tint]) / 1000) * 1000 * (ledm.duty / 255);
  box.querySelector('.read').innerHTML = `DI <b class="${ledm.on ? 'hi' : ''}">${ledm.on ? (ledm.duty < 255 ? `PWM ${Math.round(ledm.duty / 2.55)} %` : 'HIGH') : 'LOW'}</b> — ${ledm.on ? `about ${mA.toFixed(1)} mA through R1` : 'LED off'}`;
}
function ledTint(t) { ledm.tint = t; sensorDecals(sensorNode, 'led', t); ledUpdate(); }
function focusLed(name, k, info) {
  const s = SENSORS.led, get = (n) => sensorNode.getObjectByName(`led_${n}`);
  stage.focus(s.focus[k] ? s.focus[k].map(get).filter(Boolean) : sensorNode.getObjectByName(name), { title: info[0], anchor: sensorNode.getObjectByName(`anchor_led_${s.anchor[k] || k}`), html: `<p>${esc(info[1])}</p>` + (item.part ?
    '<div class="gasbox ledbox"><div class="row-btns">' + ['red', 'yellow', 'green'].map((t) => `<button type="button" data-tint="${t}">${t[0].toUpperCase() + t.slice(1)}</button>`).join('') + '</div>' +
    '<div class="row-btns"><button type="button" data-a="sw"></button><button type="button" data-a="blink"></button></div>' +
    `<label>PWM <input type="range" min="0" max="255" value="${ledm.duty}" data-k="duty"><output data-o="duty"></output></label><p class="read small"></p></div>` : '') });
  const box = document.querySelector('.ledbox');
  if (box) {
    box.querySelectorAll('[data-tint]').forEach((b) => b.addEventListener('click', () => ledTint(b.dataset.tint)));
    box.querySelector('[data-a="sw"]').addEventListener('click', () => { clearInterval(ledm.blink); ledm.blink = 0; ledm.on ^= 1; ledUpdate(); });
    box.querySelector('[data-a="blink"]').addEventListener('click', () => {
      if (ledm.blink) { clearInterval(ledm.blink); ledm.blink = 0; } else { ledm.on = 1; ledm.blink = setInterval(() => { ledm.on ^= 1; ledUpdate(); }, 1000); }
      ledUpdate();
    });
    box.querySelector('[data-k="duty"]').addEventListener('input', (e) => { ledm.duty = +e.target.value; ledm.on = 1; ledUpdate(); });
  }
  ledUpdate();
  return true;
}

// --- buzzer page: hold to beep, pick the pitch, or play a short tune; Q2 switching and the vibrating body follow the sound -------
const bz = { hz: 2000, on: false, ctx: null, osc: null, tune: 0 };
function buzzSet(on, hz = bz.hz) {
  bz.on = on;
  try {
    bz.ctx ||= new AudioContext();
    if (on && !bz.osc) {
      const g = bz.ctx.createGain(); g.gain.value = 0.04;
      bz.osc = bz.ctx.createOscillator(); bz.osc.type = 'square';
      bz.osc.connect(g).connect(bz.ctx.destination); bz.osc.start();
    }
    if (bz.osc) bz.osc.frequency.value = hz;
    if (!on && bz.osc) { bz.osc.stop(); bz.osc = null; }
  } catch { /* no audio: the 3D board still shows it */ }
  buzzUpdate();
}
function buzzStop() { clearTimeout(bz.tune); bz.tune = 0; if (bz.on) buzzSet(false); }
function buzzUpdate() {
  if (!sensorNode) return;
  stage.vibrate(sensorNode, `${sensorId}_body`, bz.on, `anchor_${sensorId}_buzzer`);
  const box = document.querySelector('.bzbox');
  if (!box) return;
  const act = SENSORS[sensorId].active;
  if (act) { box.querySelector('.read').innerHTML = `I/P <b class="${bz.on ? 'hi' : ''}">${bz.on ? 'HIGH' : 'LOW'}</b> — ${bz.on ? 'beeping at its own fixed 2.3 kHz' : 'quiet'}`; return; }
  box.querySelector('[data-o="hz"]').textContent = `${bz.hz} Hz`;
  box.querySelector('.read').innerHTML = `DI <b class="${bz.on ? 'hi' : ''}">${bz.on ? 'HIGH' : 'LOW'}</b> · Q2 <b class="${bz.on ? 'hi' : ''}">${bz.on ? 'ON' : 'OFF'}</b> — ${bz.on ? `buzzer sounding at ${bz.hz} Hz` : 'silent'}`;
}
const TUNE = [[262, 300], [294, 300], [330, 300], [262, 300], [330, 300], [349, 300], [392, 600]]; // C D E C E F G
const SOS = [150, 150, 150, 150, 150, 400, 450, 150, 450, 150, 450, 400, 150, 150, 150, 150, 150]; // ··· ––– ··· in ms, on/off alternating
function beepPattern(ms, i = 0) { // active buzzer: I/P on, off, on … for these times
  if (i >= ms.length || !sensorNode) { buzzStop(); return; }
  buzzSet(i % 2 === 0);
  bz.tune = setTimeout(() => beepPattern(ms, i + 1), ms[i]);
}
function playTune(i = 0) {
  if (i >= TUNE.length || !sensorNode) { buzzStop(); return; }
  const [hz, ms] = TUNE[i];
  bz.hz = hz; buzzSet(true, hz);
  bz.tune = setTimeout(() => { buzzSet(false); bz.tune = setTimeout(() => playTune(i + 1), 60); }, ms);
}
function focusBuzzer(name, k, info) {
  const s = SENSORS[sensorId], get = (n) => sensorNode.getObjectByName(`${sensorId}_${n}`);
  stage.focus(s.focus[k] ? s.focus[k].map(get).filter(Boolean) : sensorNode.getObjectByName(name), { title: info[0], anchor: sensorNode.getObjectByName(`anchor_${sensorId}_${s.anchor[k] || k}`), html: `<p>${esc(info[1])}</p>` + (item.part ?
    (s.active ? `<div class="gasbox touchbox bzbox"><button type="button" class="hold" data-a="hold">${ic('speaker')}Press and hold to beep</button>` +
    `<div class="row-btns"><button type="button" data-a="beeps">${ic('repeat')}Beep 3 times</button><button type="button" data-a="sos">${ic('repeat')}SOS</button></div><p class="read small"></p>` +
    '<p class="small muted">An active buzzer has one tone of its own. Your code only switches it on and off, so it can beep a rhythm but not play notes.</p></div>' :
    `<div class="gasbox touchbox bzbox"><button type="button" class="hold" data-a="hold">${ic('speaker')}Press and hold to beep</button>` +
    `<label>Pitch <input type="range" min="200" max="4000" step="50" value="${bz.hz}" data-k="hz"><output data-o="hz"></output></label>` +
    `<div class="row-btns"><button type="button" data-a="tune">${ic('note')}Play a tune</button></div><p class="read small"></p></div>`) : '') });
  const box = document.querySelector('.bzbox');
  if (box) {
    const hold = box.querySelector('[data-a="hold"]');
    hold.addEventListener('pointerdown', (e) => { hold.setPointerCapture(e.pointerId); buzzStop(); buzzSet(true); });
    ['pointerup', 'pointercancel'].forEach((ev) => hold.addEventListener(ev, () => bz.on && buzzSet(false)));
    if (s.active) { bz.hz = s.hz; box.querySelectorAll('[data-a="beeps"], [data-a="sos"]').forEach((b) => b.addEventListener('click', () => { buzzStop(); beepPattern(b.dataset.a === 'sos' ? SOS : [200, 200, 200, 200, 200]); })); }
    else {
      box.querySelector('[data-k="hz"]').addEventListener('input', (e) => { bz.hz = +e.target.value; if (bz.on) buzzSet(true); else buzzUpdate(); });
      box.querySelector('[data-a="tune"]').addEventListener('click', () => { buzzStop(); playTune(); });
    }
  }
  buzzUpdate();
  return true;
}

// --- traffic light page: click an LED to switch it, or run the red → green → yellow cycle a lesson would program ------------
const TL_COLOR = { red: 0xff2a1a, yellow: 0xffc21a, green: 0x22ff55 };
const TL_CYCLE = [['red', 3000], ['green', 3000], ['yellow', 1000]];
const tl = { on: { red: 0, yellow: 0, green: 0 }, cycle: false, step: 0, timer: 0 };
function lightsUpdate() {
  if (!sensorNode) return;
  for (const c of Object.keys(tl.on)) stage.glow(sensorNode, `traffic_led_${c}`, !!tl.on[c], TL_COLOR[c], `anchor_traffic_${c}`, 9);
  const box = document.querySelector('.tlbox');
  if (!box) return;
  box.querySelector('[data-a="cycle"]').innerHTML = tl.cycle ? `${ic('stop')}Stop cycle` : `${ic('play')}Run traffic cycle`;
  box.querySelector('.read').innerHTML = ['red', 'yellow', 'green'].map((c) => `${c[0].toUpperCase()} <b class="${tl.on[c] ? 'hi' : ''}">${tl.on[c] ? 'HIGH' : 'LOW'}</b>`).join(' · ');
}
function tlStep() {
  if (!tl.cycle || !sensorNode) return;
  const [c, ms] = TL_CYCLE[tl.step % TL_CYCLE.length];
  tl.on = { red: 0, yellow: 0, green: 0, [c]: 1 };
  lightsUpdate();
  tl.step++;
  tl.timer = setTimeout(tlStep, ms);
}
function focusTraffic(name, k, info) {
  const c = k.replace(/^led_/, '');
  if (c in tl.on) { tl.cycle = false; clearTimeout(tl.timer); tl.on[c] ^= 1; }
  stage.focus(sensorNode.getObjectByName(name), { title: info[0], anchor: sensorNode.getObjectByName(`anchor_traffic_${SENSORS.traffic.anchor[k] || k}`), html: `<p>${esc(info[1])}</p>` + (item.part ?
    '<div class="gasbox tlbox"><div class="row-btns"><button type="button" data-a="cycle"></button><button type="button" data-a="off">All off</button></div><p class="read small"></p>' +
    '<p class="small muted">Cycle: red 3 s → green 3 s → yellow 1 s, like the traffic-light lesson.</p></div>' : '') });
  const box = document.querySelector('.tlbox');
  if (box) {
    box.querySelector('[data-a="cycle"]').addEventListener('click', () => { tl.cycle = !tl.cycle; clearTimeout(tl.timer); if (tl.cycle) { tl.step = 0; tlStep(); } else lightsUpdate(); });
    box.querySelector('[data-a="off"]').addEventListener('click', () => { tl.cycle = false; clearTimeout(tl.timer); tl.on = { red: 0, yellow: 0, green: 0 }; lightsUpdate(); });
  }
  lightsUpdate();
  return true;
}

// --- OLED page: type a message and it appears on the 128 x 64 screen, as oled.println() would draw it ----------------------
const oledMsg = { text: 'Hello, Robo Coders!\n\nI2C 0x3C\n128 x 64 pixels', invert: false };
function focusOled(name, k, info) {
  const s = SENSORS[sensorId], get = (n) => sensorNode.getObjectByName(`${sensorId}_${n}`);
  stage.focus(s.focus[k] ? s.focus[k].map(get).filter(Boolean) : sensorNode.getObjectByName(name), { title: info[0], anchor: sensorNode.getObjectByName(`anchor_${sensorId}_${s.anchor[k] || k}`), html: `<p>${esc(info[1])}</p>` + (item.part ?
    `<div class="gasbox oledbox"><textarea rows="4" maxlength="168" spellcheck="false" aria-label="Text on the OLED">${esc(oledMsg.text)}</textarea>` +
    `<div class="row-btns"><button type="button" data-a="invert">Invert</button><button type="button" data-a="clear">Clear</button></div>` +
    '<p class="small muted">21 characters × 8 lines, the default 6 × 8 font.</p></div>' : '') });
  const box = document.querySelector('.oledbox');
  if (box) {
    const ta = box.querySelector('textarea'), draw = () => stage.oled(sensorNode, oledMsg.text, oledMsg.invert, `anchor_${sensorId}_screen`);
    ta.addEventListener('input', () => { oledMsg.text = ta.value; draw(); });
    box.querySelector('[data-a="invert"]').addEventListener('click', () => { oledMsg.invert = !oledMsg.invert; draw(); });
    box.querySelector('[data-a="clear"]').addEventListener('click', () => { oledMsg.text = ta.value = ''; draw(); });
  }
  return true;
}

// --- touch page: the pad, J1 (toggle) and J2 (active LOW) drive OUT and LED1 like a real TTP223 ---------------------------
const ttp = { q: 0, last: false, tog: 0, ahlb: 0 };
let touching = false, touchOut = 0;
function touchPress(down) { touching = down; touchOut = ttp223(ttp, down); touchUpdate(); }
function touchUpdate() {
  if (!sensorNode) return;
  if (!touching) touchOut = ttp223(ttp, false);
  stage.glow(sensorNode, 'touch_led', !!touchOut, 0xffd21a, 'anchor_touch_led', 6);
  stage.glow(sensorNode, 'touch_pad', touching, 0x6fb6ff, 'anchor_touch_pad', 34);
  ['j1', 'j2'].forEach((j, i) => { const o = sensorNode.getObjectByName(`touch_${j}_solder`); if (o) o.visible = !!(i ? ttp.ahlb : ttp.tog); });
  const box = document.querySelector('.ttpbox');
  if (!box) return;
  box.querySelector('[data-j="tog"]').checked = !!ttp.tog;
  box.querySelector('[data-j="ahlb"]').checked = !!ttp.ahlb;
  box.querySelector('.read').innerHTML = `OUT (DO) <b class="${touchOut ? 'hi' : ''}">${touchOut ? 'HIGH' : 'LOW'}</b> — LED1 ${touchOut ? 'on' : 'off'} · ${touching ? 'finger on the pad' : 'no touch'} · ${ttp.tog ? 'toggle' : 'momentary'}, active ${ttp.ahlb ? 'LOW' : 'HIGH'}`;
}
function focusTouch(name, k, info) {
  if (k === 'j1') ttp.tog ^= 1;
  if (k === 'j2') ttp.ahlb ^= 1;
  if (k === 'j1' || k === 'j2') { ttp.q = 0; ttp.last = false; }
  const s = SENSORS.touch, get = (n) => sensorNode.getObjectByName(`touch_${n}`);
  stage.focus(s.focus[k] ? s.focus[k].map(get).filter(Boolean) : sensorNode.getObjectByName(name), { title: info[0], anchor: sensorNode.getObjectByName(`anchor_touch_${k}`), html: `<p>${esc(info[1])}</p>` + (item.part ?
    `<div class="gasbox touchbox ttpbox"><button type="button" class="hold" data-a="hold">${ic('touch')}Press and hold to touch the pad</button>` +
    `<label class="chk"><input type="checkbox" data-j="tog"> J1 closed · toggle mode</label><label class="chk"><input type="checkbox" data-j="ahlb"> J2 closed · active LOW</label>` +
    `<p class="read small"></p><p class="small muted">You can also press the pad on the 3D board.</p></div>` : '') });
  const box = document.querySelector('.ttpbox');
  if (box) {
    const hold = box.querySelector('[data-a="hold"]');
    hold.addEventListener('pointerdown', (e) => { hold.setPointerCapture(e.pointerId); touchPress(true); });
    ['pointerup', 'pointercancel'].forEach((ev) => hold.addEventListener(ev, () => touching && touchPress(false)));
    box.querySelectorAll('[data-j]').forEach((c) => c.addEventListener('change', () => { ttp[c.dataset.j] = +c.checked; ttp.q = 0; ttp.last = false; touchOut = ttp223(ttp, touching); touchUpdate(); }));
  }
  touchUpdate();
  return true;
}

// --- lesson assembly: modules go in one by one, then the upload procedure, then the program runs ---
let assembly = null;
// wiring missions ("Wire it yourself"): each module lands beside the board and waits until the student clicks its port
let wireKit = null, wirePort = null, whys = []; // kit being wired, the glowing target [board, mesh], why line per wired step
const wireSelf = () => store.get('wireMode', 'self') === 'self';
const wireBoard = () => (item.jr ? wireKit?.base.getObjectByName('jr_board') : baseNode);
const wireKind = () => (item.jr ? 'jr' : 'base');
function targetGlow(on, color = 0x2fd27a) { if (wirePort) stage.glow(wirePort[0], wirePort[1], on, color, wirePort[1], 20); }
/** the build is wired and waits for Run: point at the code card */
function codeWait() {
  guideTask();
  const c = $('#code-card'); c.classList.add('pulse'); setTimeout(() => c.classList.remove('pulse'), 1600);
  c.scrollIntoView?.({ block: 'nearest', behavior: 'smooth' });
}
function stepNow(i) {
  const n = wireKit?.modules.length ?? 0;
  document.body.classList.toggle('build-code', listBuild && !item.jr && !item.rcLesson && !!assembly && (i < 0 ? assembly.done() : i >= n)); // Build: the code card once it's wired
  document.querySelectorAll('.steps.live li').forEach((li) => li.classList.toggle('now', +li.dataset.i === i));
  meter();
  if (guided()) guideStep(i);
  if (assembly?.waiting < 0) { targetGlow(false); wirePort = null; dropAway(); }
  if (framed && (i < 0 || i >= (wireKit?.modules.length ?? 0))) { framed = false; stage.goHome(); } // all wired: back to the whole kit
}
function wireWait(i, from = null) {
  const m = wireKit.modules[i], pre = item.jr ? 'jr_board' : 'base', label = item.jr && m.id !== 'battery' ? jrName(m) : moduleName(m);
  if (guided()) { // the right cable first (picked off the desk or in the panel), then the port lights up (a servo has its own lead)
    if (guide.on && !cablePins(m)) guide.cableFor = i;
    guideTask();
    if (guide.cableFor !== i) { if (guide.on && !tray && !trayBusy) { tray = stage.cableTray(m); framed = true; } return; }
  }
  wirePort = [wireBoard(), `${pre}_${m.port}`];
  targetGlow(true);
  stage.showTip(`<b>${esc(label)}</b><small>drag the plug into the glowing port, or click the port</small>`);
  const start = Object.values(m.wires || {})[0]?.curve.getPoint(0); // where the cable leaves the module
  dropAway();
  const onDrop = (p) => {
    const a = stage.nearestAnchor(wireBoard(), `anchor_${pre}_`, p, 0.02), port = a && portFromNode(a.slice(7));
    if (!port) { stage.showTip('<b>Drop it on a port</b><small>let go of the plug right over a port on the board</small>'); return wireDragNow?.reset(); }
    if (!plugIn(i, port)) wireDragNow?.reset();
  };
  wireDragNow = (cablePins(m) && stage.looseCable(m, from, onDrop)) || (start && stage.wireDrag(start, stage.find(wireBoard(), `anchor_${pre}_${m.port}_pin1`) || wireBoard(), 0xe8781c, onDrop)) || null;
}
let wireDragNow = null; // the loose plug the student drags now
let tray = null, trayBusy = false, framed = false, picker = null; // the 2/3/4-pin cables on the desk; a pick playing; the camera is in close on a part
function dropAway() { legPick?.dispose(); legPick = null; wireDragNow?.dispose(); wireDragNow = null; tray?.dispose(); tray = null; picker?.dispose(); picker = null; }
/** a click on the board while a module waits: the right port plugs it in, a wrong one explains why not */
function wireClick(name) {
  if (item?.rcLesson) return rcClick(name);
  const i = assembly?.waiting ?? -1, port = i >= 0 && portFromNode(name);
  if (!port) return false;
  plugIn(i, port);
  return true;
}
/** module i into `port` (dragged or clicked): the right port seats the plug, a wrong one flashes and explains. true when it went in */
function plugIn(i, port) {
  const m = wireKit.modules[i], hint = guided() && guide.cableFor !== i ? (guide.on ? 'Pick its cable first, on the desk.' : 'Press Start building first.') : portHint(m, port, wireKind());
  if (hint) {
    const pre = item.jr ? 'jr_board' : 'base', board = wireBoard();
    stage.glow(board, `${pre}_${port}`, true, 0xe5483b, `${pre}_${port}`, 20);
    setTimeout(() => { if (wirePort?.[1] !== `${pre}_${port}`) stage.glow(board, `${pre}_${port}`, false); }, 700);
    stage.showTip(`<b>Not that port</b><small>${esc(hint)}</small>`);
    sfx.locked();
    return false;
  }
  targetGlow(false); wirePort = null; stage.showTip('');
  const d = wireDragNow; wireDragNow = null;
  whys[i] = whyLine(m, wireKind());
  const seated = () => {
    const ok = assembly.place(i, true); // the real cable takes over from the loose one
    d?.dispose();
    if (!ok) return;
    sfx.move();
    document.querySelector(`.steps.live li[data-i="${i}"]`)?.insertAdjacentHTML('beforeend', `<small class="why">${esc(whys[i])}</small>`);
  };
  if (d?.seat) d.seat().then(seated); else seated(); // a loose JST plug presses into the port first
  return true;
}
// ESP32 Board kit: one jumper per step, behind the same face as createAssembly (waiting/place/auto/skip/seek/done)
let rcNode = null, rcWires = [];
const rcTo = (w) => stage.rcPins(rcNode, w.col)[w.at ?? w.role]; // the board pin a wire ends on (a motor lead: LEFT MOTOR pin 1 or 2)
const andList = (a) => (a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} and ${a.at(-1)}`);
function rcAssembly(wires) {
  const st = { step: -2, manual: guided() || wireSelf(), waiting: -1 };
  let gen = 0; // bumps on seek/skip so a growing wire stops
  const at = (i) => { st.step = i < wires.length ? i : -1; stepNow(st.step); if (i < wires.length) st.manual ? ((st.waiting = i), rcWait(i)) : grow(i); };
  function grow(i) {
    const g = ++gen, t0 = performance.now();
    st.waiting = -1; targetGlow(false); wirePort = null;
    const f = (now) => { if (g !== gen) return; const k = Math.min(1, (now - t0) / 450); wires[i].jumper.grow(k); if (k < 1) requestAnimationFrame(f); else at(i + 1); };
    requestAnimationFrame(f);
  }
  return { st, get waiting() { return st.waiting; },
    place(i, instant) { if (st.waiting !== i) return false; if (instant) { st.waiting = -1; targetGlow(false); wirePort = null; wires[i].jumper.grow(1); at(i + 1); } else grow(i); return true; },
    auto() { st.manual = false; if (st.waiting >= 0) grow(st.waiting); },
    skip() { gen++; wires.forEach((w) => w.jumper.grow(1)); st.waiting = -1; targetGlow(false); wirePort = null; st.step = -1; stepNow(-1); },
    seek(i) { gen++; wires.forEach((w, j) => w.jumper.grow(j < i ? 1 : 0)); at(i); },
    stop() { gen++; },
    done: () => st.step === -1 && st.waiting < 0 };
}
const RC_ROLE = { sig: 'inner pin', gnd: 'GND, middle pin', '5v': '+5V, outer pin' };
const cap = (t) => t[0].toUpperCase() + t.slice(1);
/** the callouts over the ESP32 Board kit's modules; legs = an LED's two legs get one label each (long leg +, short leg −) */
function rcCallouts(legs) { // an LED's own label points at its body, not a leg (that would give the answer away)
  const many = kitInfo.modules.filter((m) => m.legs).length > 1; // two LEDs: say whose leg
  const box = rig ? [{ obj: rig.anchor, anchor: 'obstacle', title: OBSTACLES[rig.st.kind][0], body: `${param('cm')} cm · drag it closer`, part: 'obstacle_rig', icon: 'thermo' }]
    : lamp ? lamps().map((L) => ({ obj: L.anchor, anchor: L.tag ?? 'lamp', title: L.title ?? 'Desk lamp', body: '', part: 'lamp_rig', icon: 'bulb' }))
    : irRig ? [{ obj: irRig.anchor, anchor: 'ir_target', title: IR_THINGS[irRig.st.kind][0], body: '', part: 'ir_target' }] : [];
  stage.setCallouts(box.concat(kitInfo.modules.flatMap((m) => (m.legs && legs
    ? m.meaning ? [{ root: m.root, anchor: `anchor_${m.keep}`, title: `${m.name}: ${m.meaning}`, body: m.jumpers.map((w) => `${w.label.split(' (')[0]} → ${w.role === 'sig' ? w.col.toUpperCase() : 'GND'}`).join(' · ') }] // a meter LED: what it means
    : m.jumpers.map((w) => ({ root: m.root, anchor: `anchor_${m.model}_${w.pin}`, title: many ? `${m.name.replace(/ LED$/, '')} ${w.label}` : cap(w.label), body: `${w.pin.endsWith('anode') ? 'anode' : 'cathode'} → ${w.role === 'sig' ? `${w.col.toUpperCase()} signal pin` : 'GND pin'}` }))
    : [{ root: m.root, anchor: m.legs ? `anchor_${m.keep}` : m.anchor ?? `anchor_${m.model}_${m.jumpers[0].pin}`, title: m.name, body: m.legs ? 'Which leg is the long one?' : m.motor ? `its 2 leads → ${RC_MOTOR_HDR[m.beside]} (Motor ${RC_MOTOR_NO[m.beside]})` : m.jumpers.filter((w) => w.role === 'sig').map((w) => `${w.label} → ${w.col.toUpperCase()}`).join(' · ') }]))));
}
// Build, before an LED's first wire: "Meet the LED". The panel tells which leg is which; the student finds the long (+) leg in 3D.
let legPick = null;
function legsAsk(mod) {
  guide.legs = 'ask'; dropAway(); targetGlow(false); wirePort = null; stage.highlight(null); stage.showTip('');
  legPick = stage.legTargets(mod.jumpers.map((w) => ({ name: `led_leg_${w.pin.endsWith('anode') ? 'anode' : 'cathode'}`, tip: stage.find(mod.root, `anchor_${mod.model}_${w.pin}`), dir: mod.pinDir, len: 22 })));
  stage.lookAt([mod.root]); framed = true;
  guideTask();
}
function pickLeg(kind) {
  if (guide.legs !== 'ask' || !legPick) return;
  if (kind !== 'anode') {
    sfx.locked();
    const note = $('#gnote'); if (note) note.textContent = 'That is the short leg: the − side (cathode). Look again: which leg sticks out further?';
    return;
  }
  guide.legs = 'done'; legPick.dispose(); legPick = null; sfx.ok();
  rcCallouts(true);
  rcWait(assembly.waiting); // now wire it: the long leg first
}
function rcWait(i) {
  const w = rcWires[i];
  if (guided() && guide.on && w.mod.legs && !guide.legs) return legsAsk(w.mod);
  if (w.role === 'mot' && guided() && guide.on) guide.cableFor = i; // a motor lead: no pin to pick, it goes on LEFT MOTOR (either pin works)
  const choosing = guided() && guide.cableFor !== i; // guided: say which pin it goes to (a label over the column, or the panel)
  if (guided()) { guideTask(); if (choosing && !guide.on) return; }
  stage.highlight(w.mod.root);
  wirePort = [rcNode, w.role === 'mot' ? `rc_board_${w.col}` : `rc_board_hdr_${w.col}`];
  targetGlow(true);
  stage.showTip(choosing ? ''
    : w.role === 'mot' ? `<b>${esc(w.mod.name)} ${esc(w.label)}</b><small>drag the wire onto the glowing ${RC_MOTOR_HDR[w.col]} pins</small>`
    : `<b>${esc(w.mod.name)} ${esc(w.label)}</b><small>drag the wire onto the ${w.role === 'sig' ? esc(w.col.toUpperCase()) : 'glowing'} column, ${RC_ROLE[w.role]}</small>`);
  dropAway();
  if (choosing) { picker = stage.pinPicker(rcNode, w.col, w.mod); framed = true; }
  wireDragNow = stage.wireDrag(stage.find(w.mod.root, `anchor_${w.mod.model}_${w.pin}`) || w.mod.root, rcTo(w), w.color ?? (w.role === '5v' ? 0xd63a1f : w.role === 'gnd' ? 0x1c1c1c : 0xe8781c), (p) => {
    const role = picker?.near();
    if (role) return pickRole(role); // dropped on a pin label: that's the choice
    if (guided() && guide.cableFor !== i) { stage.showTip('<b>Drop it on a pin label</b><small>let go over Signal, GND or +5V above the glowing column</small>'); return wireDragNow?.reset(); }
    const pin = stage.rcNearest(rcNode, p, 0.008); // the column it landed on; the pin itself was chosen first (pins are 2.54 mm apart: too fine to aim)
    if (!pin) { stage.showTip('<b>Drop it on a column</b><small>let go right over the header pins</small>'); return wireDragNow?.reset(); }
    if (!rcPlug(i, { col: pin.col, role: guide.cableFor === i ? w.role : pin.role })) wireDragNow?.reset();
  }, true, w.mod.pinDir, w.mod.solder);
}
/** a click on an rc_board column while a wire waits: the pin nearest the click is the one picked */
function rcClick(name) {
  const i = assembly?.waiting ?? -1, m = i >= 0 && /^rc_board_(?:hdr_([a-z0-9]+)|(motor_[lr])(?:_pins)?)$/.exec(name), col = m && (m[1] || m[2]);
  if (!col) return false;
  if (m[2]) { rcPlug(i, { role: 'mot', col }); return true; } // the LEFT/RIGHT MOTOR header
  const w = rcWires[i], pins = stage.rcPins(rcNode, col), at = stage.hitPoint();
  const role = at ? Object.keys(pins).reduce((a, r) => (pins[r].distanceTo(at) < pins[a].distanceTo(at) ? r : a), 'gnd') : 'sig';
  rcPlug(i, { role, col });
  return true;
}
/** wire i onto pin { col, role } (dragged or clicked): true when it was the right pin */
function rcPlug(i, { role, col }) {
  const w = rcWires[i], hint = guided() && guide.cableFor !== i ? (guide.on ? 'Pick its pin first: click a label over the glowing column.' : 'Press Start building first.') : rcHint(w, { role, col });
  if (hint) { stage.showTip(`<b>Not that pin</b><small>${esc(hint)}</small>`); sfx.locked(); return false; }
  whys[i] = rcWhy(w); stage.showTip('');
  const d = wireDragNow; wireDragNow = null; dropAway();
  const on = () => {
    const ok = assembly.place(i, true); d?.dispose();
    if (!ok) return;
    sfx.move();
    document.querySelector(`.steps.live li[data-i="${i}"]`)?.insertAdjacentHTML('beforeend', `<small class="why">${esc(whys[i])}</small>`);
  };
  if (d?.seat) d.seat(rcTo(w)).then(on); else on(); // the jumper end is pressed onto its pin first
  return true;
}
// --- Lessons ↔ Build: a lesson shows its circuit and sends you to Build; Build has its own panel ---
const PIN_SUB = { traffic: '<b>IO23</b> red, <b>IO33</b> yellow, <b>IO32</b> green', ultrasonic: '<b>IO19</b> trig, <b>IO18</b> echo' }; // a module on a special port: the pins its blocks use
const teLesson = () => !!lvl && !kitJr && !kitRc && !item.part; // a Tech Explorers book lesson (Robo Coders kit)
/** Pinout tab of a Tech Explorers lesson: each part, its cable (the kit's wire colours) and the port it plugs into */
function wiringTab(el) {
  if (item.rcLesson) return rcWiring(el);
  const J = !!item.jr, mods = J ? jrWithBattery(item.kit) : withBattery(item.kit), io = (m) => m.port.match(/^d(\d+)$/)?.[1];
  const jrSub = (m) => (/^ip/.test(m.port) ? `switches <b>OP${m.port[2]}</b>` : /^op/.test(m.port) ? `follows <b>IP${m.port[2]}</b>` : m.port === 'cn2' ? '<b>IP1</b> one way, <b>IP2</b> back' : '<b>IP3</b> one way, <b>IP4</b> back'); // the matching rule
  const row = (name, n, port, sub) => `<li><span class="wr-part"><b>${esc(name)}</b> <small>${sub}</small></span><span class="wr-cable" title="${n}-pin cable">${(WIRE_HEX[n] || []).map((c) => `<i style="background:${c}"></i>`).join('')}</span><span class="wr-port">${esc(port)}</span></li>`;
  const three = mods.some((m) => cablePins(m) === 3), four = mods.some((m) => cablePins(m) === 4);
  el.innerHTML = `<ul class="wr${mods.length + !!item.chassis > (item.chassis ? 3 : 4) ? ' dense' : ''}">` + // many parts: tighter cards, so the tab still fits
    mods.map((m) => row(J && m.id !== 'battery' ? jrName(m) : moduleName(m), m.id === 'battery' ? 2 : cablePins(m), J ? JR_PORT[m.port] : portName(m.port),
      m.id === 'battery' ? 'own 2-pin lead' : J ? jrSub(m) : PIN_SUB[m.id] || (io(m) ? `<b>IO${io(m)}</b> in blocks` : cablePins(m) ? `${cablePins(m)}-pin cable` : 'own lead'))).join('') +
    (item.chassis ? row('4 BO motors', 2, 'LEFT / RIGHT MOTOR', '<b>IO27</b>, <b>IO14</b> left · <b>IO26</b>, <b>IO25</b> right') : '') + '</ul>' +
    (three && !J ? `<ul class="wr-key"><li><i style="background:${WIRE_HEX[3][0]}"></i><b>Black</b> ground</li><li><i style="background:${WIRE_HEX[3][1]}"></i><b>Red</b> power</li><li><i style="background:${WIRE_HEX[3][2]}"></i>${four ? `<i style="background:${WIRE_HEX[4][3]}"></i><b>Orange, yellow</b> signals` : '<b>Orange</b> signal'}</li></ul>` : '');
}
/** Pinout tab of an ESP32 Board kit lesson: each part, its jumper wires (the book's colours) and the board column they go to */
function rcWiring(el) {
  const PIN = { sig: 'signal', gnd: 'GND', '5v': '+5V' }, hex = (w) => `#${(w.color ?? (w.role === '5v' ? 0xd63a1f : w.role === 'gnd' ? 0x1c1c1c : 0xe8781c)).toString(16).padStart(6, '0')}`;
  const at = (w) => (w.role === 'mot' ? `${RC_MOTOR_HDR[w.col]} pin ${w.at}` : `${w.col.toUpperCase()} ${PIN[w.role]}`), few = item.kit.reduce((k, m) => k + m.jumpers.length, 0) <= 4 && !item.kit.some((m) => m.motor);
  const cols3 = item.kit.some((m) => m.jumpers.some((w) => w.role !== 'mot')), note = `<p class="wr-note">${cols3 ? 'Each D column: <b>signal</b> inside, <b>GND</b> in the middle, <b>+5V</b> outside.' : ''}${[item.kit.some((m) => m.motor === 'left') && '<b>D19, D21</b> steer LEFT MOTOR', item.kit.some((m) => m.motor === 'right') && '<b>D22, D23</b> steer RIGHT MOTOR'].filter(Boolean).map((t) => ` ${t}.`).join('')}</p>`;
  const free = item.floating ? `<li><span class="wr-part"><b>Nothing plugged in</b> <small>reads <b>1</b> or <b>0</b> at random</small></span><span class="wr-cable"></span><span class="wr-port">${item.floating.map((n) => `D${n}`).join(', ')}</span></li>` : ''; // a floating input
  if (few) { // a few wires: one card per wire, so each leg's colour and pin read on their own
    el.innerHTML = `<ul class="wr">${item.kit.flatMap((m) => m.jumpers.map((w) => `<li><span class="wr-part"><b>${esc(w.label.replace(/^./, (c) => c.toUpperCase()))}</b> <small>${esc(m.name)}</small></span><span class="wr-cable" title="jumper wire"><i style="background:${hex(w)}"></i></span><span class="wr-port">${esc(at(w))}</span></li>`)).join('')}${free}</ul>${note}`;
    return;
  }
  const joined = item.kit.filter((m) => m.jumpers[0].pin.startsWith('join_')), parts = item.kit.length > 5 && joined.length === 2 // many parts: the car's two motor sides on one card
    ? [...item.kit.filter((m) => !joined.includes(m)), { name: '4 motors', jumpers: joined.flatMap((m) => m.jumpers), sideBy: true, port: 'LEFT + RIGHT' }] : item.kit;
  el.innerHTML = `<ul class="wr${item.kit.length > 3 ? ' dense' : ''}">${parts.map((m) => {
    const cols = [...new Set(m.jumpers.map((w) => (w.role === 'mot' ? RC_MOTOR_HDR[w.col] : w.col.toUpperCase())))].sort((a, b) => a.localeCompare(b, 'en', { numeric: true }));
    const sub = m.legs ? 'long leg on <b>signal</b>, short leg on <b>GND</b>' // across columns, a signal pin is named by its column
      : m.sideBy ? 'front + back twisted on each side' : m.jumpers[0].pin.startsWith('join_') ? 'front + back twisted' // the 4WD car: two motors per side
      : m.jumpers.map((w) => (w.label === PIN[w.role] ? `<b>${w.label}</b>` : `${esc(w.label)} on <b>${w.role === 'mot' ? `pin ${w.at}` : cols.length > 1 && w.role === 'sig' ? w.col.toUpperCase() : PIN[w.role]}</b>`)).join(', '); // GND, not "GND on GND"
    return `<li><span class="wr-part"><b>${esc(m.name)}</b> <small>${sub}</small></span><span class="wr-cable" title="${m.jumpers.length} jumper wires">${m.jumpers.map((w) => `<i style="background:${hex(w)}"></i>`).join('')}</span><span class="wr-port">${esc(m.port || cols.join(', '))}</span></li>`;
  }).join('')}${free}</ul>${note}`;
}
const plugLine = (m) => (item.jr ? `${m.id === 'battery' ? moduleName(m) : jrName(m)} into ${JR_PORT[m.port]}` : `${moduleName(m)} into ${portName(m.port)}, ${m.id === 'battery' ? 'its own 2-pin lead' : cablePins(m) ? `${cablePins(m)}-pin cable` : 'its own lead'}`);
/** Overview of a lesson with parts: what plugs in where, and the way to wire it by hand */
function circuitBox() {
  if (item.part || listBuild || !(item.kit?.length || item.chassis) || teLesson() || item.jr || (item.rcLesson && item.learn)) return ''; // Tech Explorers, Jr. and reworked ESP32 lessons: the wiring is in the Pinout tab
  if (item.rcLesson) return `<div class="circ"><h4>The circuit</h4><ul>${rcSteps(item).slice(0, -1).map((x) => `<li>${esc(x)}</li>`).join('')}</ul><a class="asm-go" href="#/rc/build/${item.id}-build">${ic('hand')}Wire it yourself in Build</a></div>`;
  const mods = item.jr ? jrWithBattery(item.kit) : withBattery(item.kit);
  return `<div class="circ"><h4>The circuit</h4><ul>${mods.map((m) => `<li>${esc(plugLine(m))}</li>`).join('')}${item.chassis ? '<li>4 BO motors into LEFT MOTOR and RIGHT MOTOR, 2-pin cables</li>' : ''}</ul>` +
    `<a class="asm-go" href="#/${pfx()}build/${item.id}-build">${ic('hand')}Wire it yourself in Build</a></div>`;
}
// --- guided build (every kit), modelled on robotics-lab's missions + assembly and matched to our kits: Start → for each
// connection make the hands-on choice (which JST cable; for the ESP32 Board kit which pin a jumper goes to) → click the
// glowing target → finished, with your time and best time ---
const guided = () => listBuild && !!item && !item.part && (lvl > 0 || kitJr || !!item.rcLesson);
let guide = {}, guideClock = 0;
function guideReset() { clearInterval(guideClock); ask(null); guide = { on: false, cableFor: -1, t0: 0, done: false, helped: false, skipped: false, sec: 0, best: 0 }; }
const COUNT = ['no', 'one', 'two', 'three'];
/** what a part's cable wires carry: 2 = power; otherwise GND (+ VCC when a pin is left) and the port's signals (Jr. ports: one) */
const wiresOf = (m) => { const n = cablePins(m) || 3, s = PORTS[m.port] ? Object.keys(PORTS[m.port].pins).length : n - 2; return n === 2 ? '+ and −' : `GND${s < n - 1 ? ', VCC' : ''} and ${COUNT[s]} signal${s === 1 ? '' : 's'}`; };
const rgyOrder = () => Object.entries(PORTS.rgy.pins).sort((a, b) => b[0] - a[0]).map(([, g]) => `${PORTS.rgy.roles[g]} D${g}`).join(', '); // R, Y, G as on the board
const OUT_PORTS = ['d13', 'd23', 'd32', 'd33'], IN_ONLY = ['d34', 'd35', 'd36', 'd39'];
const partName = (m) => (item.jr && m.id !== 'battery' ? jrName(m) : moduleName(m));
const portLabel = (m) => (item.jr ? JR_PORT[m.port] : portName(m.port));
/** 2–3 things this build teaches, read off its parts */
function learnPoints(mods) {
  if (item.rcLesson) { const motor = mods.some((m) => m.motor); return [...(mods.some((m) => m.legs) ? ['An LED has a long leg (+, anode) and a short leg (−, cathode): + goes to the signal pin, − to GND'] : []), ...(motor ? [`A motor goes on its MOTOR pins, never on an ESP32 pin: the L293D drives it (${mods.filter((m) => m.motor).map((m) => (m.motor === 'left' ? 'D19, D21 steer LEFT MOTOR' : 'D23, D22 steer RIGHT MOTOR')).join('; ')})`] : []), ...(mods.some((m) => m.sonar) ? ['The HC-SR04 needs 4 wires: VCC → +5V, GND → GND, TRIG and ECHO → two signal pins'] : []), ...(mods.some((m) => m.model === 'ldr_mod') ? [`The LDR module needs 3 wires: DO → ${mods.filter((m) => m.model === 'ldr_mod').map((m) => `D${m.pins.do}`).join(' / ')} (an input pin), GND → GND, VCC → +5V`] : []), ...(mods.some((m) => m.model === 'fc51') ? ['The IR sensor needs 3 wires: OUT → D34 (an input pin), GND → GND, VCC → +5V'] : []), 'Every module pin gets its own jumper wire, from the pin to the board', 'Each board column has three pins: the signal (inner), GND (middle) and +5V (outer)', ...(motor ? [] : ['D19, D21, D22 and D23 also drive the motors, so this project keeps off them'])].slice(0, 3); }
  const sizes = [...new Set(mods.map((m) => cablePins(m)).filter(Boolean))].sort(), cable = `Which JST cable each part takes (${sizes.map((n) => `${n}-pin`).join(', ')}): one wire for every pin on the part`;
  if (item.jr) return [cable, mods.some((m) => /^op/.test(m.port)) ? 'Inputs go in the bottom row (IP1–IP4), outputs in the top row (OP1–OP4), and IP1 switches OP1' : 'Inputs go in the bottom row: IP1 to IP4',
    mods.some((m) => m.id === 'tt_motor') ? 'Motors go on LEFT MOTOR (CN2) and RIGHT MOTOR (CN1)' : 'The battery plugs into BAT (CN3), and SW1 switches the board on'];
  return [
    cable,
    mods.some((m) => m.port === 'ultrasonic') && `The ultrasonic sensor needs two signals: TRIG on D${PORTS.ultrasonic.pins[3]}, ECHO on D${PORTS.ultrasonic.pins[2]}`,
    mods.some((m) => m.port === 'i2c') && `The I2C port carries SDA on D${PORTS.i2c.pins[1]} and SCL on D${PORTS.i2c.pins[2]}`,
    mods.some((m) => m.port === 'rgy') && `One 4-pin cable carries three signals to the RGY port: ${rgyOrder()}`,
    mods.some((m) => m.id === 'tt_motor') && 'Motors plug into the LEFT and RIGHT MOTOR ports: the TB6612 driver gives them the current a pin can\'t',
    mods.some((m) => OUT_PORTS.includes(m.port)) && 'Outputs go on ports that can drive a pin: D13, D23, D32, D33',
    mods.some((m) => IN_ONLY.includes(m.port)) && 'Inputs can use the input-only ports: D34, D35, D36, D39',
    'The battery plugs into BAT, and SW1 switches the whole board on',
  ].filter(Boolean).slice(0, 3);
}
/** the parts in the order the scene wires them (a car's circuit has its 4 motors on the desk too) */
const guideParts = () => (item.rcLesson ? item.kit : item.jr ? jrWithBattery(item.kit) : withBattery(item.chassis ? [...item.kit, ...DESK_MOTORS] : item.kit));
function renderGuide(el) {
  const mods = guideParts(), list = lessonList(), next = list[list.findIndex((l) => l.id === item.id) + 1];
  const intro = item.buildOf && item.rcLesson ? `Wire ${mods.reduce((k, m) => k + m.jumpers.length, 0)} jumper wires from the ${andList(mods.map((m) => m.name))} to the ESP32 board. The program comes in the lesson.`
    : item.buildOf ? `Plug ${mods.length} parts into the ${item.jr ? 'Jr. board' : 'base board'}, then switch it on. ${item.jr ? 'The craft and the project are in the lesson.' : 'The program comes in the lesson.'}` : item.lede;
  const head = `<header class="bh"><h2>${esc(item.heading)}</h2><p>${esc(intro)}</p></header>`;
  const need = `<h4>You'll need</h4><ul class="bneed">${mods.map((m) => `<li>${esc(item.rcLesson ? `${m.name}: ${m.jumpers.length} jumper wires` : plugLine(m))}</li>`).join('')}</ul>`;
  const best = store.get(`buildBest:${item.id}`, 0);
  if (!guide.on) {
    // Start building first, so it shows without scrolling the panel
    el.innerHTML = head + `<div class="gcard"><div class="gstart"><button class="gbtn" data-guide="start">Start building</button>${best ? `<small>Your best: ${clock(best)}</small>` : ''}</div>` +
      `<h4>You'll learn</h4><ul>${learnPoints(mods).map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>` + need;
    return;
  }
  if (guide.done) {
    el.innerHTML = head + doneCard(next) + (item.jr ? jrCard() : '');
    if (item.jr) { jrWire(el); jrUpdate(); }
    return;
  }
  const lines = item.rcLesson ? rcSteps(item)
    : item.jr ? [...mods.map((m) => `Plug the ${partName(m)} into ${portLabel(m)}.`), ...jrSteps(item).slice(-JR_PROCEDURE.length)]
    : [...mods.map((m) => `Connect the ${moduleName(m)} to the ${portName(m.port)} port.`), ...steps({ ...item, setup: false }).slice(-5)]; // the lesson's upload procedure: SW1 off, blocks, upload, SW1 on, run
  el.innerHTML = head + `<div class="wm" role="img" aria-label="Connections made"></div><div class="gcard" id="gtask" aria-live="polite"></div>` +
    `<div class="asm-bar"><span class="gclock" id="gclock"></span></div>` +
    `<h4>Connections</h4><ol class="steps live">${lines.map((x, i) => `<li data-i="${i}"${assembly?.st.step === i ? ' class="now"' : ''}>${esc(x)}${whys[i] ? `<small class="why">${esc(whys[i])}</small>` : ''}</li>`).join('')}</ol>`;
  meter(); guideTask();
}
// --- the finished build: how it went, what it's doing now, every connection you made, one thing to try ---
const WIRE_HEX = { 2: ['#d63a1f', '#1c1c1c'], 3: ['#1c1c1c', '#d63a1f', '#e8781c'], 4: ['#1c1c1c', '#d63a1f', '#e8781c', '#e9b81c'], servo: ['#5a2a12', '#d02a1a', '#f08a1a'] }; // the kit's cable colours
/** a cable drawn small: its strands in their real colours between two plugs */
function cableSvg(colors) {
  const h = 6 + colors.length * 7, y = (k) => 6.5 + k * 7, wire = (k) => `M12 ${y(k)} C40 ${y(k)} 56 ${y(k) + (k % 2 ? 3 : -3)} 84 ${y(k)}`;
  return `<svg class="wc" viewBox="0 0 96 ${h}" aria-hidden="true">${colors.map((c, k) => `<path class="ins" d="${wire(k)}"/><path d="${wire(k)}" stroke="${c}"/>`).join('')}` +
    `<rect x="0.5" y="1" width="12" height="${h - 2}" rx="2.5"/><rect x="83.5" y="1" width="12" height="${h - 2}" rx="2.5"/></svg>`; // insulation outline so black shows on navy
}
/** one thing to change and see, read off the program */
function tryThis() {
  if (item.jr || !item.blocks) return '';
  const js = JSON.stringify(item.blocks.loop || []), w = js.match(/\["wait",(\d*\.?\d+)\]/g)?.map((x) => +x.match(/[\d.]+/)[0]).find((t) => t >= 0.5);
  if (item.rcLesson && item.tryIt) return item.tryIt;
  if (item.rcLesson && item.kit.some((m) => m.model === 'fc51')) return 'Drag the hand towards the IR sensor (or move Hand distance below 8 cm): the LED on D4 comes on. Click the hand to try a white or a black card.';
  if (item.rcLesson && item.kit.some((m) => m.model === 'ldr_mod')) return 'Click the desk lamp and switch it off (or drag it away, or turn Room light down): the LED on D4 comes on in the dark.';
  if (item.rcLesson && item.kit.some((m) => m.sonar)) return 'Drag the car or box towards the sensor (or move the Distance slider) and watch the LEDs: blue under 15 cm, yellow under 10 cm, red under 5 cm.';
  if (item.rcLesson && item.kit.some((m) => m.motor)) return 'On the code card, change the first wait from 2 to 4 seconds and press Run. The motor runs forwards twice as long, with the red LED on.';
  if (/\["read",34/.test(js)) return 'Press and hold the push button in the 3D view, then let go. The LED follows your finger.';
  if (w) return `On the code card, change a wait from ${w} to ${w / 2} seconds and press Run. Everything goes twice as fast.`;
  return '';
}
function doneCard(next) {
  const rows = item.rcLesson
    ? [...new Set(rcWires.map((w) => w.mod))].map((mod) => { // one row per part: an LED's two legs, a sensor's four pins
      const ws = rcWires.filter((w) => w.mod === mod), cols = [...new Set(ws.map((w) => (w.role === 'mot' ? RC_MOTOR_HDR[w.col] : w.col.toUpperCase())))], PIN = { sig: 'signal', gnd: 'GND', '5v': '+5V' };
      const where = ws.map((w) => (w.role === 'mot' ? `${w.label} on ${RC_MOTOR_HDR[w.col]} pin ${w.at}` : `${w.label} on ${cols.length > 1 ? `${w.col.toUpperCase()} ` : 'the '}${PIN[w.role]} pin`)).join(', ').replace(/^./, (c) => c.toUpperCase());
      return { part: mod.name, colors: ws.map((w) => (w.color != null ? `#${w.color.toString(16).padStart(6, '0')}` : w.role === '5v' ? '#d63a1f' : w.role === 'gnd' ? '#1c1c1c' : '#e8781c')), port: cols.join(', '),
        pin: mod.motor ? 'pins 1 + 2' : cols.length === 1 ? ws.map((w) => PIN[w.role]).join(' + ') : '', why: `${where}. ${ws.filter((w) => w.role === 'sig').map(rcWhy).join(' ')}${mod.motor ? ` ${rcWhy(ws[0])}` : ''}`.trim() };
    })
    : (wireKit?.modules || []).map((m, i) => ({ part: partName(m), colors: m.id === 'servo' ? WIRE_HEX.servo : WIRE_HEX[cablePins(m) || 3], port: portLabel(m), why: whys[i] || whyLine(m, wireKind()) }));
  const result = guide.helped ? 'Wired with help. Wire it yourself next time to set a best time.'
    : `Wired by you in <b>${clock(guide.sec)}</b>. ${guide.best === guide.sec ? 'That\'s your best time yet.' : `Your best is <b>${clock(guide.best)}</b>.`}`;
  const now = item.jr ? '' : running ? `<div class="gnow"><h5>Running now</h5><p>${esc(item.observation || 'Your program is running on the board.')}</p></div>`
    : '<div class="gnow idle"><p>Press <b>Run</b> on the code card to start the program.</p></div>';
  const t = tryThis(), title = (x) => esc(x.cardTitle);
  const primary = next && (!item.rcLesson || guide.ran) ? `<a class="asm-go" href="#/${pfx()}build/${next.id}">Next build: ${title(next)}</a>` : '';
  const go = `<div class="bnext">${primary}<button class="bn2" data-guide="again">Build again</button></div>`; // up top: the card is long, the next step must be in view
  return `<div class="gcard done"><h3 class="gdone">You built it</h3><p class="gres">${result}</p>${go}${now}` +
    `<h5>Your wiring</h5><ol class="gwire">${rows.map((r) => `<li><span class="gpart">${esc(r.part)}${r.end ? `<small>${esc(r.end)}</small>` : ''}</span>${cableSvg(r.colors)}` +
      `<span class="gport">${esc(r.port)}${r.pin ? `<small>${esc(r.pin)}</small>` : ''}</span><p>${esc(r.why)}</p></li>`).join('')}</ol>` +
    (t ? `<div class="gtry"><h5>Try this</h5><p>${esc(t)}</p></div>` : '') + '</div>';
}
/** the card that says what to do right now */
/** the question in the middle of the 3D view (the answers are in the scene); null hides it */
function ask(head, q, how) {
  const el = $('#ask');
  if (!head) { el.hidden = true; return; }
  if (!el.hidden && el.dataset.q === head + q) return; // same question: keep its note
  el.dataset.q = head + q;
  el.innerHTML = `<small>${esc(head)}</small><b>${esc(q)}</b><span>${esc(how)}</span><p class="gnote" id="gnote"></p>`;
  el.hidden = false;
}
function guideTask() {
  const box = $('#gtask');
  if (!box || !assembly) return ask(null);
  const i = assembly.waiting;
  if (item.rcLesson) {
    if (guide.legs === 'ask' && legPick) {
      ask(`Before you wire · ${rcWires[i].mod.name}`, 'Which leg is the long one, the + leg?', 'Click that leg on the LED.');
      box.innerHTML = '<h4>First: meet the LED</h4><p>An LED lights only one way round, so its two legs are different. The <b>long leg is + (the anode)</b>: it goes to the signal pin. The <b>short leg is − (the cathode)</b>: it goes to GND.</p><p>Look closely and click the <b>long leg</b> in the 3D view.</p>';
      return;
    }
    const w = rcWires[i], n = rcWires.length, title = w && `<h4>Wire ${i + 1} of ${n}: ${esc(w.mod.name)} ${esc(w.label)}</h4>`;
    const asking = guide.on && w && i >= 0 && guide.cableFor !== i;
    ask(asking && `Wire ${i + 1} of ${n} · ${w.mod.name} ${w.label}`, 'Which board pin does it go to?', 'Click Signal, GND or +5V over the glowing column.');
    box.innerHTML = i < 0 || !w ? '<p>Pushing the wire on…</p>'
      : guide.cableFor !== i ? `${title}<p>Answer on the 3D view: pick its pin over the glowing column.</p>`
      : w.role === 'mot' ? `${title}<p>A motor never goes on an ESP32 pin. Drag the lead's end onto the glowing <b>${RC_MOTOR_HDR[w.col]}</b> (Motor ${RC_MOTOR_NO[w.col]}) pins: the L293D drives the motor from there.</p>`
      : `${title}<p>Now drag the wire's end onto ${w.role === 'sig' ? `the inner pin of the <b>${esc(w.col.toUpperCase())}</b> column` : `the ${RC_ROLE[w.role]} of the glowing column`}.</p>`;
    return;
  }
  const m = wireKit?.modules[i], n = wireKit?.modules.length || 0, title = m && `<h4>Part ${i + 1} of ${n}: ${esc(partName(m))}</h4>`;
  ask(guide.on && m && i >= 0 && guide.cableFor !== i && `Part ${i + 1} of ${n} · ${partName(m)}`, 'Which cable does it take?', 'Click the right cable on the desk.');
  box.innerHTML = i === n && n && !item.jr ? '<h4>Upload the code</h4><p>It\'s all wired. Check the blocks on the code card, then press <b>Run</b> to upload them. Watch the serial monitor.</p>'
    : i < 0 || !m ? `<p>${assembly.st.step >= n ? (assembly.st.go ? 'Uploading and switching on…' : 'Switching the board on…') : 'Plugging it in…'}</p>`
    : guide.cableFor !== i ? `${title}<p>Answer on the 3D view: pick the cable off the desk.</p>`
    : `${title}<p>${cablePins(m) ? 'Now drag' : 'It has its own 3-wire lead. Drag'} the plug into the glowing <b>${esc(portLabel(m))}</b> port. You can also click the port.</p>`;
}
if (import.meta.env.DEV) window.__wire = { asm: () => assembly, kit: () => wireKit, pickCable, plugIn, cablePins }; // dev-only: browser checks plug a Jr./Robo Coders build
function pickCable(k) {
  const i = assembly?.waiting ?? -1, m = wireKit?.modules[i];
  if (!guide.on || !m || item.rcLesson) return;
  const need = cablePins(m) || 3;
  if (trayBusy) return;
  if (k !== need) { tray?.wrong(k); sfx.locked(); const note = $('#gnote'); if (note) note.textContent = `Not that one. The ${partName(m)} has ${need} pins (${wiresOf(m)}), so it takes a ${need}-pin cable.`; return; }
  sfx.move(); guide.cableFor = i;
  if (!tray) return wireWait(i);
  const t = tray; tray = null; trayBusy = true; guideTask();
  t.pick(k).then((from) => { trayBusy = false; if (assembly?.waiting === i && guide.cableFor === i) { wireWait(i, from); sfx.move(); } }); // the cable goes into the module, then its other end waits for you
}
/** ESP32 Board kit: the student says which pin a jumper goes to before clicking it */
function pickRole(r) {
  const i = assembly?.waiting ?? -1, w = rcWires[i];
  if (!guide.on || !w || !item.rcLesson) return;
  if (r !== w.role) {
    picker?.wrong(r); wireDragNow?.reset?.();
    sfx.locked();
    const note = $('#gnote');
    if (note) note.textContent = w.role === '5v' ? `Not that one. ${w.label} is the ${w.mod.name}'s power: it goes to +5V, the outer pin of a column.`
      : w.role === 'gnd' ? `Not that one. ${w.label} is the way back for the current: it goes to GND, the middle pin of a column.`
      : `Not that one. ${w.label} carries a signal: it goes to the inner pin of the ${w.col.toUpperCase()} column, the pin the code uses.`;
    return;
  }
  guide.cableFor = i; targetGlow(false);
  rcPlug(i, { col: w.col, role: r }); // the right pin: the wire's end goes straight onto it
}
function guideAct(a) {
  if (a === 'start') { guide.on = true; guide.t0 = performance.now(); guideClock = setInterval(() => { const c = $('#gclock'); if (c) c.innerHTML = `${ic('timer')}${clock(Math.round((performance.now() - guide.t0) / 1000))}`; }, 1000); }
  if (a === 'again') { guideReset(); whys = []; if (item.rcLesson) { rcCallouts(false); assembly = rcAssembly(rcWires); assembly.seek(0); } else startAssembly(wireKit); }
  renderTab();
  if (a === 'start' && assembly?.waiting >= 0) (item.rcLesson ? rcWait : wireWait)(assembly.waiting);
}
/** a step changed: when the last one is done, the build is finished */
function guideStep(i) {
  if (i >= 0 || !guide.on || guide.done || !assembly?.done()) return guideTask();
  clearInterval(guideClock);
  ask(null); guide.done = true; guide.sec = Math.round((performance.now() - guide.t0) / 1000);
  guide.best = guide.helped ? 0 : bestTime(store, item.id, guide.sec);
  if (!item.rcLesson) recordBuild(item.id, !guide.helped); // ESP32 Board: done only when the program runs (startSim)
  learnt(item.id);
  sfx.ok(); renderTab();
}
/** one cell per connection: filled once it's plugged in, ringed while it waits for you */
function meter() {
  const m = document.querySelector('.wm');
  if (!m || !assembly) return;
  const n = item.rcLesson ? rcWires.length : assembly.steps.filter((x) => x.mod).length, step = assembly.st.step;
  const done = step < 0 ? (assembly.done() ? n : 0) : Math.min(step, n);
  m.innerHTML = Array.from({ length: n }, (_, k) => `<i class="${k < done ? 'on' : k === done ? 'now' : ''}"></i>`).join('') + `<span>${done} of ${n} connected</span>`;
}
/** every step's why line at once */
function fillWhys() { if (item.rcLesson) rcWires.forEach((w, i) => { whys[i] ||= rcWhy(w); }); else wireKit?.modules.forEach((m, i) => { whys[i] ||= whyLine(m, wireKind()); }); }
function setPower(on) { basePower = on; if (baseNode) stage.move(baseNode, 'base_sw1_cap', [0, on ? -1.2 : 0, 0]); powerLed(); }
function startAssembly(kit) {
  wireKit = kit; whys = []; targetGlow(false); wirePort = null; guideReset(); dropAway(); trayBusy = false;
  if (!wireSelf() && !guided()) fillWhys();
  if (item.jr) {
    assembly = createAssembly(kit, {
      procedure: JR_PROCEDURE,
      highlight: (obj) => stage.highlight(obj),
      onStep: stepNow, manual: listBuild && (guided() || wireSelf()), onWait: wireWait,
      act(key) { // SW1 stays off while the modules go in, then on
        if (key === 'reset') { jr.power = false; jr.hold = [0, 0, 0, 0]; }
        if (key === 'power-on') jr.power = true;
        jrUpdate();
      },
    });
    assembly.seek(0);
    if (!listBuild) assembly.skip(); // a lesson opens wired and working; wiring is in Build
    return;
  }
  assembly = createAssembly(kit, {
    highlight: (obj) => stage.highlight(obj),
    onStep: stepNow, manual: listBuild && (guided() || wireSelf()), onWait: (i) => (i < kit.modules.length ? wireWait(i) : codeWait()), // Build: wire, then upload the code (Run), then SW1 on
    act(key, instant) {
      if (key === 'reset') { stopSim(); stage.usbCable(espNode, false); setPower(!item.setup); return; } // a book's Build starts with SW1 off
      if (key === 'power-off') { setPower(false); if (!instant) serialLine('SW1 off: no power while you wire and upload.', 'warn'); }
      if (key === 'blocks' && !instant) { const c = $('#code-card'); c.classList.add('pulse'); setTimeout(() => c.classList.remove('pulse'), 1600); }
      if (key === 'upload') { stage.usbCable(espNode, true); if (!instant) { mon.clear(); uploadLog({}); } }
      if (key === 'power-on') { stage.usbCable(espNode, false); setPower(true); if (!instant) serialLine('USB out, battery in, SW1 on — running from the battery.', 'sys'); }
      if (key === 'observe') { if (instant) serialLine('USB out, battery in, SW1 on — running from the battery.', 'sys'); startSim(true); } // Skip to working: same status line the full assembly prints
    },
  });
  assembly.seek(0);
  if (!listBuild) assembly.skip(); // a lesson opens wired and working; wiring is in Build
}

function toggleUsb() {
  usbPlugged = !usbPlugged;
  if ((item.kit?.length || item.chassis)) return; // kit lessons: power comes from the battery
  stage.usbCable(espNode, usbPlugged);
  if (!usbPlugged) stopSim();
  powerLed();
  if (!item.part) serialLine(usbPlugged ? 'USB connected — the board has power.' : 'USB unplugged — the board is off.', usbPlugged ? 'sys' : 'warn');
}
function resetBoard() {
  if (!powered()) return serialLine('No power: click the USB port to plug the cable in.', 'warn');
  const was = !!running;
  stopSim();
  if (!item.part) mon.clear();
  stage.glow(espNode, 'esp32_led_power', false);
  setTimeout(powerLed, 160);
  const log = bootHeld
    ? ['ets Jun  8 2016 00:22:57', '', 'rst:0x1 (POWERON_RESET),boot:0x3 (DOWNLOAD_BOOT(UART0/UART1/SDIO_REI_REO_V2))', 'waiting for download']
    : ['ets Jun  8 2016 00:22:57', '', 'rst:0x1 (POWERON_RESET),boot:0x13 (SPI_FAST_FLASH_BOOT)', 'configsip: 0, SPIWP:0xee', 'mode:DIO, clock div:1', 'entry 0x400805e4'];
  if (!item.part) log.forEach((l) => serialLine(l, 'boot'));
  if (was && !bootHeld) setTimeout(() => startSim(true), 450);
}

function renderTab() {
  document.querySelectorAll('[data-tab]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === tab)));
  const el = $('#tab-body');
  const info = item.part ? { ...PARTS[item.id], ...(kitJr && JR_INFO[item.id]) } : item;
  if (item.kitbox) { // Explore your kit: the same panel on every tab (the tabs are hidden)
    const jrRc = kitJr || kitRc, kitName = kitJr ? 'Jr. Explorer' : kitRc ? 'ESP32 Board' : 'Robo Coders';
    const count = jrRc ? (kitJr ? JR_PART_GROUPS : RC_PART_GROUPS).flatMap(([, ids]) => ids).filter((id) => manifest.some((m) => m.id === id)).length : allParts().length;
    const href = jrRc ? `#/${pfx()}lesson/${lessonsOf()[1].id}` : `#/l${lvl}/lesson/${lessonList()[1].id}`; // the next lesson in the book (Chassis assembly in Level 3)
    const finish = jrRc ? item.id : lessonsOf()[0].id;
    const ico = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
    el.innerHTML = `<div class="kx"><h2>Meet your kit</h2><p>Your ${kitName} box has ${count} parts. Meet them here before you start building.</p>` +
      `<h3>How to explore</h3><ol class="kx-steps"><li><span><b>Click</b> a part to see its name.</span></li><li><span><b>Double-click</b> it to open its page and see what it does.</span></li><li><span><b>Peek inside the box</b> to see where each part lives.</span></li></ol>` +
      `<div class="kx-acts"><button type="button" data-kitinside aria-pressed="${kitInsideOn}">${kitInsideOn ? ico('<path d="M3 9h18v11H3z"/><path d="M12 13V3m-4 4 4-4 4 4"/>') + 'Take the parts out' : ico('<path d="M3 10h18v10H3z"/><path d="M3 10 6 4h12l3 6"/><path d="M12 13v4"/>') + 'Peek inside the box'}</button>` +
      `<button type="button" data-kitreplay>${ico('<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>')}Open the box again</button>` +
      `<a class="kx-go" href="${href}" data-kitdone>I'm done: start the lessons</a></div></div>`;
    el.querySelector('[data-kitreplay]').addEventListener('click', () => { kitOpened = false; kitInsideOn = false; route(); });
    el.querySelector('[data-kitinside]').addEventListener('click', () => { kitInsideOn = !kitInsideOn; kitScene?.kitInside(kitInsideOn); renderTab(); });
    el.querySelector('[data-kitdone]').addEventListener('click', () => { if (!done.has(finish)) toggleDone(finish); });
    return;
  }
  if (listBuild && !item.part) return renderGuide(el); // Build: the guided panel, every kit
  if (tab === 'overview') {
    el.innerHTML = `<h2>${esc(item.part ? item.name : item.heading)}</h2><p>${esc(item.part ? info.blurb || '' : item.lede)}</p>` +
      (info.tour ? tourHtml(info.tour, info.tourTitle) + factsHtml(info.facts, info.tourTitle ? 'Quick facts' : 'Board facts') : info.features?.length ? `<ul class="feat">${info.features.map((f) => `<li>${esc(f)}</li>`).join('')}</ul>` : '') +
      (item.learn ? `<h3 class="lx-h">The blocks</h3><ul class="lx-blocks">${item.learn.map(([c, b, t]) => `<li><span class="lx-bk cat-${c}">${esc(b)}</span>${esc(t)}</li>`).join('')}</ul>` : '') + (kitJr && item.part && JR_NOTE[item.id] && item.id !== 'jr_board' ? `<p class="obs"><b>On the Jr. board</b>${esc(JR_NOTE[item.id])}</p>` : '') + (kitRc && item.part && RC_NOTE[item.id] ? `<p class="obs"><b>On the ESP32 board</b>${esc(RC_NOTE[item.id])}</p>` : '') + (item.jr ? jrCard() : '') + (item.rc ? rcCard() : '') +
      (item.observation && !item.learn ? `<p class="obs"><b>Observation</b>${esc(item.observation)}</p>` : '') + (item.know ? `<div class="circ"><h4>${esc(item.knowTitle || 'Know your LED')}</h4><ul>${item.know.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>` : '') + circuitBox() +
      (item.jr && !item.part && item.craft ? `<details class="craft"><summary>Make the craft: ${item.craft.length} steps</summary><ol class="steps">${item.craft.map((c) => `<li>${esc(c)}</li>`).join('')}</ol></details>` : '');
    if (item.jr) { jrWire(el); jrUpdate(); }
    if (item.rc) { rcWire(el); rcUpdate(); }
  } else if (tab === 'steps') {
    if (item.part) {
      const cable = +item.id.match(/^jst(\d)$/)?.[1]; // a cable is used wherever a module needs that many pins
      const uses = kitRc ? RC_LESSONS.filter((l) => ['rc_board', 'esp32', 'usb_cable'].includes(item.id) || item.id.startsWith('jumper_') || l.kit.some((m) => m.model === item.id) || (l.car && ['chassis', 'wheel'].includes(item.id))) : cable ? (kitJr ? JR_LESSONS.filter((l) => l.kit.some((m) => cablePins(m) === cable)) : bookPool().filter((l) => (l.kit.length || l.chassis ? withBattery(l.kit) : l.kit).some((m) => cablePins(m) === cable)))
        : kitJr ? JR_LESSONS.filter((l) => item.id === 'jr_board' || jrWithBattery(l.kit).some((m) => m.id === item.id))
        : bookPool().filter((l) => (l.kit.length || l.chassis ? withBattery(l.kit) : l.kit).some((m) => m.id === item.id) || ['base', 'esp32'].includes(item.id) || (l.chassis && ['chassis', 'tt_motor', 'wheel', 'tb6612'].includes(item.id)));
      el.innerHTML = usedInHtml(uses, (l) => `#/${kitJr ? 'jr/' : kitRc ? 'rc/' : `l${l.level || lvl}/`}lesson/${l.id}`);
    }
  } else if (tab === 'pinout' && item.id === 'rc_board') {
    rcPinout(el);
  } else if (tab === 'pinout' && item.id === 'esp32') {
    rcPinout(el, true);
  } else if (tab === 'pinout' && item.id === 'base') {
    basePinout(el);
  } else if (tab === 'pinout' && item.id === 'jr_board') {
    jrPinout(el);
  } else if (tab === 'pinout' && item.part) {
    partPinout(el);
  } else if (tab === 'pinout' && (teLesson() || item.rcLesson || (item.jr && !item.part))) {
    wiringTab(el);
  } else if (tab === 'pinout') {
    const rows = item.part
      ? Object.entries(item.pins || {}).map(([a, label]) => [a.replace(`anchor_${item.id}_`, ''), label || '—', a])
      : (item.pinout || []).map(([p, f]) => [p, f, null]);
    el.innerHTML = rows.length
      ? `<table><tr><th>${item.part ? 'Pin' : 'Pin / port'}</th><th>${item.part ? 'What it is (schematic)' : 'Connects to'}</th></tr>` +
        rows.map(([p, f, a]) => `<tr${a ? ` data-anchor="${a}"` : ''}><td>${esc(p)}</td><td>${esc(f)}</td></tr>`).join('') + '</table>'
      : '<p class="muted">No pins on this part.</p>';
    el.querySelectorAll('tr[data-anchor]').forEach((tr) => {
      tr.addEventListener('mouseenter', () => stage.highlight(tr.dataset.anchor));
      tr.addEventListener('mouseleave', () => stage.highlight(null));
    });
  } else {
    const d = item.part && item.dimensions_mm;
    const rows = item.part
      ? [['Size (w × d × h)', `${d.w} × ${d.d} × ${d.h} mm`], ['Size source', d.source], ['Interface', item.interface], ['Voltage', item.voltage], ['Model status', item.status]]
      : item.specs || [];
    el.innerHTML = `<table>${rows.map(([k, v]) => `<tr><th>${esc(k)}</th><td>${esc(v)}</td></tr>`).join('')}</table>` +
      (item.part && item.todo?.length ? `<p class="todo"><b>To confirm:</b> ${item.todo.map(esc).join(' · ')}</p>` : '');
  }
}

// --- code card: blocks / C++ / inputs / pins / signals / serial ------------------------------------
const param = (key) => +(values[item.id]?.[key] ?? item.params?.find((p) => p.key === key)?.value ?? 0);
const usedPins = () => blockPins(prog);

function renderCode() {
  $('#code-card').hidden = !!(item.part || item.jr); // the Jr. kit has no code: its Try it panel is in the Overview
  if (item.part || item.jr) return;
  document.querySelectorAll('[data-code]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.code === view)));
  $('#params').innerHTML = (item.params || []).map((p) =>
    `<label>${esc(p.label)}<input type="range" min="${p.min}" max="${p.max}" step="${p.step}" value="${param(p.key)}" data-key="${p.key}"><output>${param(p.key)} ${esc(p.unit || '')}</output></label>`).join('');
  $('#params').querySelectorAll('input').forEach((inp) => inp.addEventListener('input', () => {
    (values[item.id] ||= {})[inp.dataset.key] = +inp.value;
    store.set('values', values);
    inp.nextElementSibling.textContent = `${inp.value} ${item.params.find((p) => p.key === inp.dataset.key).unit || ''}`;
    if (rig && inp.dataset.key === 'cm') setObstacleCm(+inp.value);
    if (inp.dataset.key === 'light') lamps().forEach((L) => lampUpdate(L));
    if (inp.dataset.key === 'ircm') { irWave(false); setIrCm(+inp.value); }
    if (line && inp.dataset.key === 'drift') line.set(+inp.value);
  }));
  $('#blocks').hidden = view !== 'blocks';
  $('.src').hidden = view !== 'cpp';
  if (view === 'blocks') blockMap = renderBlocks($('#blocks'), prog, () => { edits[item.id] = prog; store.set('blocks', edits); renderSrc(); renderPins(); restart(); });
  renderSrc();
  renderPins();
  if (!running && !uploading) { mon.clear(); mon.status('idle'); drawSignals([]); }
  { // open the editor at the part that repeats (loop / forever), not at setup
    const box = view === 'cpp' ? $('.src') : $('#blocks');
    const at = view === 'cpp' ? [...box.querySelectorAll('.l')].find((l) => /\bvoid loop\b/.test(l.textContent)) : box.querySelector('.bk.forever');
    if (at) box.scrollTop = Math.max(0, at.getBoundingClientRect().top - box.getBoundingClientRect().top + box.scrollTop - 8);
  }
}

function renderSrc() {
  const cw = cppWithLines(prog);
  lineOf = cw.lineOf;
  $('#code').innerHTML = highlight(cw.code);
}
/** light up the C++ line of the statement that is running, and keep it in view */
let userScrolledAt = 0; // last time the reader scrolled the C++ view by hand
function markLine(st) {
  const src = $('.src'), prev = src.querySelector('.l.now'), el = st && src.querySelectorAll('.l')[lineOf.get(st)];
  prev?.classList.remove('now');
  if (!el) return;
  el.classList.add('now');
  if (Date.now() < userScrolledAt + 4000) return; // the reader scrolled: don't pull them back for a few seconds
  if (el.offsetTop < src.scrollTop || el.offsetTop + el.offsetHeight > src.scrollTop + src.clientHeight) src.scrollTop = el.offsetTop - src.clientHeight / 2;
}
let cardHome = null; // where the editor card lives while it is not expanded
function toggleExpand(on = !$('#code-card').classList.contains('max')) {
  const card = $('#code-card');
  if (on && !cardHome) { cardHome = [card.parentNode, card.nextSibling]; document.body.append(card); } // out of the side panel's stacking context
  if (!on && cardHome) { cardHome[0].insertBefore(card, cardHome[1]); cardHome = null; }
  card.classList.toggle('max', on);
  $('#expand').setAttribute('aria-pressed', String(on));
  document.body.classList.toggle('code-max', on);
}
/** what the Arduino IDE prints while it builds and flashes the sketch (sizes estimated from the code), then the ESP32 boot ROM */
async function uploadLog(token) {
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const size = 262000 + toCpp(prog).length * 37, kb = (n) => n.toLocaleString('en-US');
  const status = (st) => { if (!running) mon.status(st); }; // never overwrite 'running'
  status('compiling');
  serialLine('Compiling sketch…', 'sys'); await wait(550); if (token.cancel) return false;
  serialLine(`Sketch uses ${kb(size)} bytes (${Math.round((size / 1310720) * 100)}%) of program storage space. Maximum is 1,310,720 bytes.`, 'sys');
  status('uploading');
  serialLine('Connecting to ESP32 on USB…', 'sys'); await wait(450); if (token.cancel) return false;
  serialLine('Chip is ESP32-D0WD-V3 (revision v3.0) · Uploading stub… Changing baud rate to 921600', 'sys');
  for (const pct of [25, 50, 75, 100]) { await wait(260); if (token.cancel) return false; serialLine(`Writing at 0x${(0x10000 + Math.round((size * pct) / 100)).toString(16).padStart(8, '0')}… (${pct} %)`, 'sys'); }
  serialLine(`Wrote ${kb(size)} bytes in 1.6 seconds. Hard resetting via RTS pin…`, 'sys'); await wait(350); if (token.cancel) return false;
  ['rst:0x1 (POWERON_RESET),boot:0x13 (SPI_FAST_FLASH_BOOT)', 'load:0x3fff0030,len:1184 · entry 0x400805e4'].forEach((l) => serialLine(l, 'boot'));
  return true;
}

function renderPins(state = running?.hw.pins ?? new Map()) { // while a program runs, redraw its live levels (switching Blocks/C++ must not reset an input to LOW)
  $('#pins').innerHTML = usedPins().map((g) => `<span class="pin${state.get(g)?.v ? ' hi' : ''}" data-g="${g}">IO${g}<i>${state.get(g)?.v ? 'HIGH' : 'LOW'}</i></span>`).join('');
}

function highlight(src) {
  const re = /(\/\/.*)|("(?:[^"\\]|\\.)*")|(\b\d+(?:\.\d+)?\b)|(#include|\b(?:void|int|float|const|if|else|return|HIGH|LOW|OUTPUT|INPUT)\b)|(\b[A-Za-z_]\w*(?=\())/g;
  return src.replace(/\n$/, '').split('\n').map((line) => `<span class="l">${esc(line).replace(/&quot;/g, '"').replace(re, (m, c, s, n, k) =>
    c ? `<span class="c">${m}</span>` : s ? `<span class="s">${m}</span>` : n ? `<span class="n">${m}</span>` : k ? `<span class="k">${m}</span>` : `<span class="f">${m}</span>`)}</span>`).join('');
}

function serialLine(t, kind = '') { mon.line(t, kind); }

async function startSim(keepSerial, auto = false) { // auto: the lesson just opened running, the player did nothing yet
  if (item.part || item.jr || running || uploading) return;
  if (!powered()) { sfx.locked(); mon.status('off'); return serialLine('No power: click the USB port on the board to plug the cable in.', 'warn'); }
  if (!keepSerial) { // Run in the editor: build and flash first, like the real IDE
    const token = uploading = { cancel: false }, current = item;
    mon.clear(); $('#run').classList.add('running');
    const ok = await uploadLog(token);
    if (uploading === token) uploading = null;
    if (!ok || token.cancel || current !== item) return;
  }
  let active = null;
  const rcLevel = {}; // ESP32 Board kit: each pin's level, for the L293D's two inputs
  const hw = createHw(stage, kitInfo, {
    param,
    distance: arena?.sonarOn ? () => { stage.settleCar(); const p = arenaPose(); return Math.max(2, sonarCm(...sensorsAt(p, arena.car).sonar, p.th, arena.A) + (Math.random() - 0.5) * 0.6); } : rig ? () => { const d = reading(rig.st.kind, rig.st.cm); rig.ping(d > 0); stage.setCalloutText('obstacle', d ? `${d.toFixed(0)} cm` : 'no echo'); return d; } : null,
    analog: lamp ? (m) => { if (m.id !== 'ldr') return null; const n = Math.max(0, Math.min(4095, ldrNow().n + Math.round((Math.random() - 0.5) * 16))); stage.setCalloutText(MAIN_ANCHOR.ldr, `${lamp.port} reads ${n}`); return n; } : null,
    digital: (m) => (arena?.eyes && m.model === 'ldr_mod' ? (stage.settleCar(), +!eyeSees(arena.eyes.find((e) => e.m === m))) // the torch: DO LOW while it sees the light
      : arena?.A.track && m.id === 'ir' ? (stage.settleCar(), +onTape(...sensorsAt(arenaPose(), arena.car)[m.port === 'd36' ? 'irL' : 'irR'], arena.A.track)) // the arena's tape: 1 over black
      : irRig && m.model === 'fc51' ? +!irRig.hit() // the real FC-51: OUT LOW while it sees something
      : irRig && m.id === 'ir' ? +irRig.hit() // Tech Explorers L2: D34 reads 1 while the module sees something (book p. 144)
      : lamp && m.model === 'ldr_mod' ? +!ldrNow(lamps().find((L) => L.mod === m) ?? lamp).bright // the market LM393 module: DO LOW in bright light, HIGH in the dark
      : lamp && m.id === 'ldr' ? +ldrNow().bright // DO = 1 in bright light (Tech Explorers L2, p. 127)
      : line && m.id === 'ir' ? lineSensors(line.drift)[m.port === 'd36' ? 0 : 1] : null), // line follower: left IR on D36, right on D35
    motor: (mo) => { if (arena) setArenaMotor(+mo.a || 0, +mo.b || 0); if (line) { line.a = +mo.a || 0; line.b = +mo.b || 0; } },
    serial: serialLine,
    quiet: () => buzzMuted,
    floating: (g) => (item.floating?.includes(g) ? floatRead(g) : null),
    step(st) { active?.classList.remove('active'); active = blockMap.get(st); active?.classList.add('active'); markLine(st); },
    pin(g, v) {
      if (item.rcLesson) {
        rcLevel[g] = v;
        if (arena && kitInfo.chassis && [...RC_MOTOR.left, ...RC_MOTOR.right].includes(g)) { // the Drive step: the L293D's pins drive the car (left forward: D19 HIGH, right forward: D22 HIGH)
          const side = (P) => { const [a, b] = P.map((q) => !!rcLevel[q]); return a === b ? 0 : a ? 1 : -1; }, L = side(RC_MOTOR.left), R = -side(RC_MOTOR.right);
          setArenaMotor(L, R); stage.drive(kitInfo.group, L, R);
        }
        kitInfo.modules.forEach((m) => {
          if (m.glow && m.pins[3] === g) stage.glow(m.root, m.glow, v, m.glowHex ?? 0xff3020, `anchor_${m.glow}`, 12); // the plain LED on its pin
          if (m.buzz && Object.values(m.pins).includes(g)) { const on = !v === !!m.low; stage.vibrate(m.root, `${m.model}_body`, on, m.anchor); jrBeep(on); } // active buzzer: beeps while its pin is HIGH (low: − on the pin, + on 5V: beeps while LOW)
          if (m.motor && RC_MOTOR[m.motor].includes(g)) { const [a, b] = RC_MOTOR[m.motor].map((p) => !!rcLevel[p]), d = a === b ? 0 : a ? 1 : -1; stage.spin(m.root, 'tt_motor_shaft', d); if (m.twin) stage.spin(m.twin, 'tt_motor_shaft', d); if (kitInfo.carBody) m.wheels?.forEach((w) => stage.spin(kitInfo.carBody, `chassis_wheel_${w}`, (m.motor === 'left' ? -1 : 1) * d)); } // wheels: forwards = -1, as in the arena // L293D: one HIGH, one LOW turns it
        });
      }
      if (espNode && GPIO_PIN[g]) { stage.glow(espNode, `esp32_pin_${GPIO_PIN[g]}`, v, 0xff8a2a, `anchor_esp32_${GPIO_PIN[g]}`, 5); pinGlow.add(g); }
      if (tbNode && GPIO_TB[g]) { stage.glow(tbNode, `tb6612_pin_${GPIO_TB[g]}`, v, 0xff8a2a, `anchor_tb6612_${GPIO_TB[g]}`, 5); portGlow.add(`tb:${GPIO_TB[g]}`); }
      if (baseNode) Object.entries(PORTS).forEach(([p, d]) => Object.entries(d.pins).forEach(([n, gp]) => {
        if (gp === g) { stage.glow(baseNode, `base_${p}_pin_${n}`, v, 0xff8a2a, `anchor_base_${p}_pin${n}`, 5); portGlow.add(`${p}_pin_${n}`); }
      }));
      const chip = $(`.pin[data-g="${g}"]`); if (chip) { chip.classList.toggle('hi', !!v); chip.querySelector('i').textContent = v ? 'HIGH' : 'LOW'; } },
  });
  running = { hw, clear: () => { active?.classList.remove('active'); markLine(null); } };
  if (listBuild && guide.done) { if (item.rcLesson) { guide.ran = true; recordBuild(item.id, !guide.helped); } renderTab(); } // wired and running: the build is complete; the card says so and offers the next one
  if (line) running.tick = setInterval(() => { // the oval curves; the program's steering pulls the car back over the tape
    line.set(lineStep(line.drift, line.a, line.b, 3 * Math.sin(performance.now() / 2500)));
    const inp = $('#params [data-key="drift"]'); if (inp) { inp.value = Math.round(line.drift); inp.nextElementSibling.textContent = Math.round(line.drift); }
  }, 100);
  if (rig && store.get('obstacleDrive', false)) obstacleDrive(true);
  if (irRig && store.get('irWave', true)) irWave(true);
  mon.status('running');
  $('#run').classList.add('running');
  $('#stage').classList.add('live');
  run(prog, hw).catch((e) => serialLine(`Error: ${e.message}`, 'warn'));
  (function plot() { if (running?.hw === hw) { drawSignals(hw.history, hw.now()); requestAnimationFrame(plot); } })();
  if (!(auto && (kitJr || kitRc))) learnt(item.id); // Jr. / ESP32 lessons unlock the next one: opening a lesson is not finishing it
}
function stopSim() {
  obstacleDrive(false); irWave(false);
  if (arena) arena.motor = [0, 0];
  if (uploading) { uploading.cancel = true; uploading = null; serialLine('Upload cancelled.', 'warn'); mon.status('stopped'); }
  $('#run').classList.remove('running');
  if (!running) return;
  clearInterval(running.tick);
  running.hw.stop();
  jrBeep(false); kitInfo?.modules?.forEach((m) => { if (m.buzz) stage.vibrate(m.root, `${m.model}_body`, false); });
  running.clear();
  pinGlow.forEach((g) => stage.glow(espNode, `esp32_pin_${GPIO_PIN[g]}`, false));
  pinGlow.clear();
  portGlow.forEach((k) => (k.startsWith('tb:') ? stage.glow(tbNode, `tb6612_pin_${k.slice(3)}`, false) : stage.glow(baseNode, `base_${k}`, false)));
  portGlow.clear();
  running = null;
  if (listBuild && guide.done) renderTab();
  mon.status('stopped');
  $('#stage').classList.remove('live');
  renderPins();
}
function restart() { if (running) { stopSim(); startSim(); } }

// signal plot: one lane per pin used by the program, last 6 s
function drawSignals(history, now = 0) {
  const c = $('#signals'), g = c.getContext('2d');
  const pins = usedPins(), dpr = devicePixelRatio || 1;
  const W = c.clientWidth, H = Math.max(28, pins.length * 22 + 8);
  c.style.height = `${H}px`; c.width = W * dpr; c.height = H * dpr;
  g.scale(dpr, dpr);
  g.clearRect(0, 0, W, H);
  g.font = '11px "JetBrains Mono", monospace';
  const span = 6000, x0 = 46, x = (t) => x0 + ((t - (now - span)) / span) * (W - x0 - 6);
  pins.forEach((pin, i) => {
    const top = 6 + i * 22, hi = top + 3, lo = top + 16;
    g.fillStyle = '#8ea3cc'; g.fillText(`IO${pin}`, 4, lo);
    g.strokeStyle = 'rgb(255 255 255 / .12)'; g.beginPath(); g.moveTo(x0, lo + 0.5); g.lineTo(W - 6, lo + 0.5); g.stroke();
    let v = 0, px = x0;
    g.strokeStyle = '#6ea2ff'; g.lineWidth = 2; g.beginPath(); g.moveTo(x0, lo);
    for (const [t, p, val] of history) {
      if (p !== pin) continue;
      const tx = Math.max(x0, x(t));
      if (tx > px) { g.lineTo(tx, v ? hi : lo); px = tx; }
      v = val; g.lineTo(px, v ? hi : lo);
    }
    g.lineTo(W - 6, v ? hi : lo); g.stroke(); g.lineWidth = 1;
  });
}

// --- lesson / component strip --------------------------------------------------------------------
/** component ids in the kids' order: brain, inputs, outputs, power & motion, robot body */
let rcBook = 1; // ESP32 Board kit: which book (Level 1 or 2) the lessons and Build lists show
let kitJr = false, kitRc = false, jrBuild = false, listBuild = false, lvl = 0; // lvl: Tech Explorers book 1–3, 0 = Classic. which kit the page is in: Robo Coders (ESP32) or Jr. Explorer (no code); Jr build guide or lessons.
const NOT_KIT = ['jr_board', 'battery_lead', 'chassis_2wd', 'chassis_kit', 'chassis_kit_brackets', 'chassis_kit_hw', 'chassis_2wd_kit', 'chassis_2wd_caster', 'chassis_2wd_discs', 'chassis_2wd_brackets', 'chassis_2wd_hw', 'rc_board', 'cat', 'fc51', 'ldr_mod', 'hcsr04', 'dht11_mod', 'oled_mod', 'buzzer_mod', 'buzzer_12mm', 'leds', 'dc_motor', 'jumper_ff', 'jumper_mf', 'jumper_mm', 'usb_cable']; // other kits' parts stay out of the Robo Coders books // models that are not Robo Coders kit parts
const KIT_CHAPTER = { id: 'kit', kitbox: true, part: true, cardTitle: 'Explore your kit', name: 'Explore your kit', thumb: 'base', kit: [], blocks: { setup: [], loop: [] } };
const lessonThumb = (l) => l.thumb || (l.jr ? (l.kit.find((m) => m.port.startsWith('op'))?.id || 'jr_board') : l.chassis ? 'chassis' : l.kit[0]?.id || l.model); // the 3D shot on a lesson's card
const TE_KITS = [1, 2, 3].map((n) => ({ ...KIT_CHAPTER, id: n > 1 ? `l${n}-kit` : 'kit' })); // each Tech Explorers book tracks its own (Level 1 keeps 'kit', as saved before)
const JR_KIT = { ...KIT_CHAPTER, id: 'jr-kit', thumb: 'jr_board' }, RC_KITS = [1, 2].map((book) => ({ ...KIT_CHAPTER, id: book > 1 ? `rc${book}-kit` : 'rc-kit', book, thumb: 'rc_board' }));
const lessonsOf = () => (kitRc ? [RC_KITS[rcBook - 1], ...RC_LESSONS.filter((l) => (l.book || 1) === rcBook)] : kitJr ? [JR_KIT, ...JR_LESSONS] : lvl ? [TE_KITS[lvl - 1], ...levelLessons(lvl)] : []); // every book starts with Explore your kit
// Build: the set-up builds, then one wiring build per lesson that uses parts (same record, its own id and progress)
const JR_CHASSIS_CARD = { id: 'jr-chassis', chassisBuild: true, cardTitle: 'Chassis assembly', thumb: 'chassis_2wd', kit: [], blocks: { setup: [], loop: [] } }; // the Jr. 2WD car's build guide
const RC_CHASSIS_CARD = { id: 'rc-chassis', chassisBuild: true, cardTitle: 'Chassis assembly', thumb: 'chassis', kit: [], blocks: { setup: [], loop: [] } }; // the ESP32 kit's 4-wheel car, before its car projects
const CHASSIS_CARD = { id: 'l3-chassis', chassisBuild: true, cardTitle: 'Chassis assembly', thumb: 'chassis', kit: [], blocks: { setup: [], loop: [] } }; // opens the chassis guide
const asBuild = (l) => ({ ...l, id: `${l.id}-build`, lessonId: l.id, buildOf: true, setup: !l.jr, try: l.jr ? l.try : 'Watch it run, then code it in the lesson.' }); // Build ends at SW1 on; the code is the lesson's job
const buildsOf = () => [...(kitRc ? (lessonsOf().some((l) => l.car) ? [RC_CHASSIS_CARD] : []) : kitJr ? [...JR_BUILD, JR_CHASSIS_CARD] : lvl === 3 ? [CHASSIS_CARD] : []), ...lessonsOf().filter((l) => l.kit?.length || l.chassis).map(asBuild)];
const lessonList = () => (listBuild ? buildsOf() : lessonsOf()); // the list of the section you're in
// ESP32 board Pinout: the two header blocks drawn as on the board (5V outside, GND, then the signal pin next to the ESP32);
// pick a column to read what it is for, and it lights up on the 3D board
const RC_KIND = { free: 'Free pin', motor: 'Motor pin', input: 'Input only', power: 'Power', care: 'Keep free' };
let rcPinPick = 'D4';
// the bare ESP32 DevKit: the same map with one pin per column; its notes drop the board's motor jobs and add touch / DAC
const ESP_TOUCH = new Set(['D4', 'D2', 'D15', 'D13', 'D12', 'D14', 'D27', 'D33', 'D32']);
const ESP_NOTE = { VIN: 'Power in: 5 V from the USB cable, or from the board the ESP32 plugs into.', D21: 'Free pin. It is also the I2C data pin (SDA) for screens and sensors.', D22: 'Free pin. It is also the I2C clock pin (SCL) for screens and sensors.',
  D25: 'Free pin. It can also make an in-between voltage (DAC), not just on or off.', D26: 'Free pin. It can also make an in-between voltage (DAC), not just on or off.' };
const espKind = (l) => (rcPinKind(l) === 'motor' ? 'free' : rcPinKind(l));
const espNote = (l) => ESP_NOTE[l] || (/^D(19|21|22|23)$/.test(l) ? '' : RC_PIN_NOTE[l]) || 'A free pin: use it for an LED, a buzzer, a button or a sensor.';
const espTouch = (l) => (ESP_TOUCH.has(l) ? ' It can also feel a finger touch.' : '');
function rcPinout(el, esp = false) {
  const pre = esp ? 'anchor_esp32_' : 'anchor_rc_board_hdr_', kindOf = esp ? espKind : rcPinKind;
  const col = (l, top) => `<button type="button" class="pc k-${kindOf(l)}" data-l="${l}" data-top="${top ? 1 : ''}" aria-label="${l}, ${RC_KIND[kindOf(l)]}">${esp ? '<i></i>' : '<i></i><i></i><i></i>'}<b>${l}</b></button>`;
  const rail = () => `<span class="rails" aria-hidden="true">${(esp ? ['Pin'] : ['5V', 'GND', 'Signal']).map((t) => `<em>${t}</em>`).join('')}<em></em></span>`;
  el.innerHTML = `<h2>Pinout</h2>${esp ? '<p class="muted">The ESP32 has 15 pins down each side. Each one has a name, like D4, and a GPIO number for your code. Pick a pin to see what it is for.</p>' : ''}<p class="muted"${esp ? ' hidden' : ''}>Every ESP32 pin has three pins in a column: signal next to the ESP32, then GND (−), then 5V (+) on the outside. Pick a pin to see what it is for.</p>
    <div class="pmap2${esp ? ' esp' : ''}"><div class="hdr ht">${rail()}<div class="cols">${RC_TOP.map((l) => col(l, true)).join('')}</div></div>
    <div class="chip32">${esp ? '<span>USB</span>ESP32 chip<span>antenna</span>' : 'ESP32'}</div>
    <div class="hdr hb">${rail()}<div class="cols">${RC_BOT.map((l) => col(l, false)).join('')}</div></div></div>
    <ul class="pkey">${Object.entries(RC_KIND).filter(([k]) => !esp || k !== 'motor').map(([k, t]) => `<li class="k-${k}">${t}</li>`).join('')}</ul>
    <div class="pinfo" aria-live="polite"></div>`;
  const show = (b) => {
    const l = b.dataset.l, kind = kindOf(l), gpio = (item.pins?.[`${pre}${rcPin(l, !!b.dataset.top)}`] || '').match(/GPIO\d+/)?.[0];
    rcPinPick = l; el.querySelectorAll('.pc').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    el.querySelector('.pinfo').innerHTML = `<div class="ph"><b>${esc(l)}</b>${gpio ? `<small>${gpio} in your code</small>` : ''}<span class="k-${kind}">${RC_KIND[kind]}</span></div>
      <p>${esc(esp ? espNote(l) + espTouch(l) : RC_PIN_NOTE[l] || 'A free pin: use it for an LED, a buzzer, a button or a sensor.')}</p>
      ${esp || !['free', 'input'].includes(kind) ? '' : `<p class="wires"><span class="w-sig">Signal: a sensor's OUT pin, or an LED's long leg</span><span class="w-gnd">GND: the part's GND, or an LED's short leg</span><span class="w-5v">5V: a sensor's VCC. An LED doesn't use it.</span></p>`}`;
  };
  el.querySelectorAll('.pc').forEach((b) => {
    const a = `${pre}${rcPin(b.dataset.l, !!b.dataset.top)}`;
    b.addEventListener('mouseenter', () => stage.highlight(a)); b.addEventListener('mouseleave', () => stage.highlight(null));
    b.addEventListener('click', () => show(b));
  });
  show(el.querySelector(`.pc[data-l="${rcPinPick}"]`) || el.querySelector('.pc'));
}

// Jr. board Pinout: the sockets where they sit on the board; pick one to read what plugs in and what each pin does
const JR_SOCK = { in: 'Input', out: 'Output', motor: 'Motor', power: 'Power' };
const JR_PIN3 = '<p class="wires"><span class="w-5v">Pin 1: 5V (+) powers the module</span><span class="w-gnd">Pin 2: GND (−)</span><span class="w-sig">Pin 3: the signal</span></p>';
let jrPick = 'ip1';
function jrPinout(el) {
  const sock = (id, kind, label, n = 3) => `<button type="button" class="sk k-${kind}" data-s="${id}"><span>${'<i></i>'.repeat(n)}</span><b>${label}</b></button>`;
  const info = (id) => {
    const n = +id.slice(-1);
    if (id.startsWith('ip')) return ['in', `Input socket ${n}. Plug a button or a sensor in here with a 3-pin cable. When it turns on, OP${n} and LED${n} turn on too.`, JR_PIN3];
    if (id.startsWith('op')) return ['out', `Output socket ${n}. Plug an LED or a buzzer in here with a 3-pin cable. It turns on when IP${n} is on.${n < 3 ? ' It also drives the left motor.' : ' It also drives the right motor.'}`, JR_PIN3];
    if (id === 'cn2') return ['motor', 'LEFT MOTOR socket. Plug the left motor\'s 2-pin lead in here. IP1 turns it forward, IP2 backward.', '<p class="wires"><span>Pin 1: OP1</span><span>Pin 2: OP2</span></p>'];
    if (id === 'cn1') return ['motor', 'RIGHT MOTOR socket. Plug the right motor\'s 2-pin lead in here. IP3 turns it forward, IP4 backward.', '<p class="wires"><span>Pin 1: OP3</span><span>Pin 2: OP4</span></p>'];
    return ['power', 'Battery socket (BAT). Plug the battery pack\'s 2-pin lead in here. Switch SW1 off before you plug anything in.', '<p class="wires"><span class="w-5v">Pin 1: battery +</span><span class="w-gnd">Pin 2: battery −</span></p>'];
  };
  const name = (id) => ({ cn1: 'RIGHT MOTOR (CN1)', cn2: 'LEFT MOTOR (CN2)', cn3: 'BAT (CN3)' })[id] || id.toUpperCase();
  el.innerHTML = `<h2>Pinout</h2><p class="muted">Every socket has a shape that fits its cable one way only. Pick a socket to see what plugs in.</p>
    <div class="pmap2 jrmap"><div class="jrg">
      <div class="row">${[1, 2, 3, 4].map((n) => sock(`op${n}`, 'out', `OP${n}`)).join('')}</div>
      <div class="row leds">${[1, 2, 3, 4].map((n) => `<span class="lp"><i></i>LED${n}</span>`).join('')}</div>
      <div class="chip32">L293D</div>
      <div class="row">${[1, 2, 3, 4].map((n) => sock(`ip${n}`, 'in', `IP${n}`)).join('')}</div></div>
      <div class="side">${sock('cn1', 'motor', 'RIGHT MOTOR', 2)}${sock('cn2', 'motor', 'LEFT MOTOR', 2)}${sock('cn3', 'power', 'BAT', 2)}</div></div>
    <ul class="pkey">${Object.entries(JR_SOCK).map(([k, t]) => `<li class="k-${k}">${t}</li>`).join('')}</ul>
    <div class="pinfo" aria-live="polite"></div>`;
  const show = (b) => {
    const id = b.dataset.s, [kind, note, pins] = info(id);
    jrPick = id; el.querySelectorAll('.sk').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    el.querySelector('.pinfo').innerHTML = `<div class="ph"><b>${name(id)}</b><span class="k-${kind}">${JR_SOCK[kind]}</span></div><p>${esc(note)}</p>${pins}`;
  };
  el.querySelectorAll('.sk').forEach((b) => {
    const a = `anchor_jr_board_${b.dataset.s}_pin${b.dataset.s.startsWith('cn') ? 1 : 3}`;
    b.addEventListener('mouseenter', () => stage.highlight(a)); b.addEventListener('mouseleave', () => stage.highlight(null));
    b.addEventListener('click', () => show(b));
  });
  show(el.querySelector(`.sk[data-s="${jrPick}"]`));
}

// Robo Coders base board Pinout: its ports grouped by job; pick one to see what plugs in and what each of its pins carries
const BASE_GROUPS = [
  ['Inputs', 'in', [['d34', 'D34'], ['d35', 'D35'], ['d36', 'D36'], ['d39', 'D39']]],
  ['Outputs', 'out', [['d13', 'D13'], ['d23', 'D23'], ['d32', 'D32'], ['d33', 'D33']]],
  ['Special ports', 'free', [['ultrasonic', 'ULTRASONIC'], ['i2c', 'I2C'], ['rgy', 'TRAFFIC'], ['servo', 'SERVO'], ['rxtx', 'RX/TX'], ['rx2tx2', 'RX2/TX2']]],
  ['Motors', 'motor', [['motor_l1', 'L1'], ['motor_l2', 'L2'], ['motor_r1', 'R1'], ['motor_r2', 'R2']]],
  ['Power', 'power', [['bat', 'BAT']]]];
const BASE_NOTE = {
  d34: 'Input port. Plug a button or a sensor in here. Your code reads pin 34.', d35: 'Input port. Plug a button or a sensor in here. Your code reads pin 35.',
  d36: 'Input port (VP on the ESP32). Plug a button or a sensor in here. Your code reads pin 36.', d39: 'Input port (VN on the ESP32). Plug a button or a sensor in here. Your code reads pin 39.',
  d13: 'Output port. Plug an LED or a buzzer in here. Your code turns pin 13 on and off.',
  d23: 'Output port. Plug an LED or a buzzer in here. It shares D23 with the traffic light port, so use one at a time.',
  d32: 'Output port. Plug an LED or a buzzer in here. It shares D32 with the traffic light port, so use one at a time.',
  d33: 'Output port. Plug an LED or a buzzer in here. It shares D33 with the traffic light and servo ports, so use one at a time.',
  ultrasonic: 'For the ultrasonic distance sensor. TRIG is D19 and ECHO is D18.', i2c: 'For the OLED screen and other I2C modules. SDA is D21 and SCL is D22. A switch picks 3V or 5V for it.',
  rgy: 'For the traffic light module: red on D23, yellow on D33 and green on D32.', servo: 'For a servo motor. Its signal is D33.',
  rxtx: 'The ESP32\'s USB serial pins. Your code uploads through them, so keep this port free.', rx2tx2: 'A second serial port, for modules that send and receive messages. TX2 is D17 and RX2 is D16.',
  motor_l1: 'A left motor socket. The TB6612 chip drives it when your code sets D27 and D14.', motor_l2: 'A left motor socket. The TB6612 chip drives it when your code sets D27 and D14.',
  motor_r1: 'A right motor socket. The TB6612 chip drives it when your code sets D26 and D25.', motor_r2: 'A right motor socket. The TB6612 chip drives it when your code sets D26 and D25.',
  bat: 'Plug the battery pack in here, then slide SW1 to turn the board on.' };
let basePick = 'd34';
function basePinout(el) {
  const pins = (id) => Object.entries(item.pins || {}).filter(([a]) => a.startsWith(`anchor_base_${id}_pin`)).map(([, l]) => l.replace(/^pin (\d) · /, 'Pin $1: ').replace(/ · (red|yellow|green)$/, '')); // RGY colours: the note has them (the model labels disagree with the book)
  const tone = (l) => (/[AB]O\d/.test(l) ? 'w-mot' : /GND|−/.test(l) ? 'w-gnd' : /VCC|5 V|\+/.test(l) ? 'w-5v' : 'w-sig');
  el.innerHTML = `<h2>Pinout</h2><p class="muted">Every port is a socket that fits its cable one way only. Pick a port to see what plugs in.</p>
    <div class="pmap2 jrmap bmap">${BASE_GROUPS.map(([g, kind, ps]) => `<div class="bg"><em>${g}</em><div class="row">${ps.map(([id, t]) =>
      `<button type="button" class="sk k-${kind}" data-s="${id}" data-k="${kind}"><span>${'<i></i>'.repeat(pins(id).length)}</span><b>${t}</b></button>`).join('')}</div></div>`).join('')}</div>
    <div class="pinfo" aria-live="polite"></div>`;
  const show = (b) => {
    const id = b.dataset.s; basePick = id;
    el.querySelectorAll('.sk').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    el.querySelector('.pinfo').innerHTML = `<div class="ph"><b>${esc(b.querySelector('b').textContent)}</b><span class="k-${b.dataset.k}">${BASE_GROUPS.find(([, k]) => k === b.dataset.k)[0]}</span></div>
      <p>${esc(BASE_NOTE[id])}</p><p class="wires">${pins(id).map((l) => `<span class="${tone(l)}">${esc(l)}</span>`).join('')}</p>`;
  };
  el.querySelectorAll('.sk').forEach((b) => {
    const a = `anchor_base_${b.dataset.s}_pin1`;
    b.addEventListener('mouseenter', () => stage.highlight(a)); b.addEventListener('mouseleave', () => stage.highlight(null));
    b.addEventListener('click', () => show(b));
  });
  show(el.querySelector(`.sk[data-s="${basePick}"]`));
}

// any other part's Pinout: its pins drawn in order (a cable shows one end), then one plain line per pin
const GEN_PIN = { VCC: 'Power in (+) from the board.', GND: 'Ground (−).', DI: 'Signal in: the board switches the module here.', DO: 'Signal out: the module tells the board what it senses.',
  SDA: 'I2C data: the messages for the screen travel here.', SCL: 'I2C clock: keeps the messages in step.', TRIG: 'Trigger: the board sends a short pulse here to start a ping.',
  ECHO: 'Echo: the sensor answers with a pulse as long as the echo took.', R: 'The red light.', Y: 'The yellow light.', G: 'The green light.' };
const WIRE = { black: 'w-gnd', red: 'w-5v', orange: 'w-org', yellow: 'w-sig' };
function partPinout(el) {
  const cable = /^jst\d$/.test(item.id), num = (a) => +(a.match(/pin(\d+)$/)?.[1] ?? 0);
  let rows = Object.entries(item.pins || {}).filter(([a]) => !cable || /_a_pin\d+$/.test(a));
  if (rows.every(([a]) => num(a))) rows.sort((x, y) => num(x[0]) - num(y[0]));
  const seen = new Map();
  rows = rows.map(([a, l]) => {
    const name = cable ? `Pin ${num(a)}` : l.split(/ · | \(|: | → /)[0].trim(), wire = cable && l.match(/black|red|orange|yellow/)?.[0];
    const tone = wire ? WIRE[wire] : /GND|−/.test(name) ? 'w-gnd' : /VCC|VM|\+|5 V/.test(name) ? 'w-5v' : /^[AB]O\d|terminal/.test(name) ? 'w-mot' : 'w-sig';
    const text = cable ? `${l.split(': ')[1][0].toUpperCase()}${l.split(': ')[1].slice(1)}.` : PARTS[item.id]?.pinText?.[name] || GEN_PIN[name] || l;
    return { a, name, tone, text };
  }).filter((r) => (seen.has(r.name) ? (seen.get(r.name).n++, false) : seen.set(r.name, Object.assign(r, { n: 1 })))); // three GND pins: one line
  el.innerHTML = `<h2>Pinout</h2><p class="muted">${cable ? 'Both ends are the same: each wire goes straight through to the same pin.' : `This part has ${rows.reduce((n, r) => n + r.n, 0)} pins. Point at one to find it on the 3D model.`}</p>
    <div class="pstrip">${rows.map((r) => `<span class="${r.tone}" data-a="${r.a}"><i></i>${esc(r.name)}</span>`).join('')}</div>
    <ul class="plist">${rows.map((r) => `<li class="${r.tone}" data-a="${r.a}"><b>${esc(r.name)}${r.n > 1 ? ` <small>× ${r.n}</small>` : ''}</b><span>${esc(r.text)}</span></li>`).join('')}</ul>`;
  el.querySelectorAll('[data-a]').forEach((x) => {
    x.addEventListener('mouseenter', () => stage.highlight(x.dataset.a)); x.addEventListener('mouseleave', () => stage.highlight(null));
  });
}

// "Used in": the lessons as a path, one per level, numbered in book order, a tick on the ones done
function usedInHtml(uses, href) {
  if (!uses.length) return '<h2>Used in</h2><p class="muted">No lesson uses this part yet.</p>';
  const books = new Map(), names = kitRc ? Object.fromEntries(rcItems().map((b) => [b.id, b.title])) : {};
  for (const l of uses) { const k = l.level || l.book || 0; if (!books.has(k)) books.set(k, []); books.get(k).push(l); }
  const n = uses.filter((l) => done.has(l.id)).length;
  return `<h2>Used in</h2><p class="muted">This part is in ${uses.length} ${uses.length === 1 ? 'project' : 'projects'}${n ? `. You have done ${n}` : ''}. Open one to start it.</p>` +
    [...books].map(([k, ls]) => `<section class="uses">${books.size > 1 || k ? `<h3>${esc(names[`r${k || 1}`] || `Level ${k || 1}`)}</h3>` : ''}<ol class="route">${ls.map((l) => {
      const [, num, t] = l.cardTitle.match(/^Project (\d+) · (.+)$/) || [, '', l.cardTitle], ok = done.has(l.id); // no project number (a To-do, a meet lesson): a plain dot
      return `<li${ok ? ' class="ok"' : ''}><a href="${href(l)}"><span class="n${num || ok ? "" : " dot"}">${ok ? ic("check") : num}</span><span class="t">${esc(t)}</span><span class="s">${ok ? 'Done' : 'Open'}</span></a></li>`;
    }).join('')}</ol></section>`).join('');
}
const bookPool = () => (lvl ? lessonsOf() : allLessons()); // "Used in": this book, or every book from the kit box
const pfx = () => (kitRc ? 'rc/' : kitJr ? 'jr/' : lvl ? `l${lvl}/` : ''); // route prefix: Jr kit, a book, or Classic
const lastKey = () => (kitRc ? `lastrc${rcBook > 1 ? rcBook : ''}` : lvl ? `last${lvl}` : 'last');
const kindWord = () => (listBuild ? 'build' : 'lesson');
const groupOf = (id) => { if (!kitJr && !kitRc) return partGroup(id); const G = kitRc ? RC_PART_GROUPS : JR_PART_GROUPS, i = G.findIndex(([, ids]) => ids.includes(id)); return i < 0 ? [99, 'Other', 0] : [i, G[i][0], G[i][1].indexOf(id)]; };
const bookParts = (n) => manifest.map((m) => m.id).filter((id) => !NOT_KIT.includes(id) && (!n || levelParts(n).includes(id))).sort((a, b) => { const [ga, , ia] = partGroup(a), [gb, , ib] = partGroup(b); return ga - gb || ia - ib; });
const partOrder = () => (kitJr || kitRc ? (kitRc ? RC_PARTS : JR_PARTS).filter((id) => manifest.some((m) => m.id === id)) : bookParts(lvl));
/** [parts opened, parts in the book's Components row] */
const partsSeen = (n) => { const all = bookParts(n); return [all.filter((id) => seen.has(id)).length, all.length]; };
const firstNew = (n) => { const all = bookParts(n); return all.find((id) => !seen.has(id)) || all[0]; };
/** Opening a part ticks it. The last one in a book finishes "Explore your kit" and points to the first lesson. */
function markSeen(id) {
  const pool = kitJr || kitRc ? partOrder() : bookParts(lvl), chap = lessonsOf()[0].id; // the Jr. / ESP32 kit: its Components parts
  if (seen.has(id) || !pool.includes(id)) return;
  seen.add(id); store.set('seenParts', [...seen]); push({ addParts: [id] });
  const got = pool.filter((x) => seen.has(x)).length, all = pool.length;
  if (got < all) return;
  if (!done.has(chap)) toggleDone(chap);
  try { sessionStorage.removeItem(`lx:book${lvl}`); } catch { /* storage off */ } // the book page then opens on the next project (launcher.js remembers the last tile)
  const next = lessonsOf().find((l) => !done.has(l.id) && !l.kitbox); // L3: the Chassis assembly comes first
  setTimeout(() => { banner(`<b>All parts explored<em>${all} of ${all}</em></b><small>You know your kit. Now build your first project.</small>${next ? `<a class="rw-go" href="#/${pfx()}lesson/${next.id}">Start the lessons</a>` : ''}`, { ms: 8000 }); sfx.ok(); }, 600);
}
let partFilter = store.get('partFilter', 'All');
const kitBox = () => !!item?.kitbox; // Explore your kit: the whole box, filtered by book level
const shownParts = () => partOrder().filter((id) => partFilter === 'All' || groupOf(id)[1] === partFilter); // the strip, after the filter
const allParts = () => manifest.map((m) => m.id).filter((id) => !NOT_KIT.includes(id)).sort((a, b) => { const [ga, , ia] = partGroup(a), [gb, , ib] = partGroup(b); return ga - gb || ia - ib; });
function renderFilters() {
  const f = $('#filters');
  f.hidden = mode !== 'parts';
  if (f.hidden) return;
  const count = (g) => partOrder().filter((id) => g === 'All' || groupOf(id)[1] === g).length;
  if (count(partFilter) === 0) partFilter = 'All'; // a group the other kit doesn't have
  f.innerHTML = ['All', ...(kitRc ? RC_PART_GROUPS : kitJr ? JR_PART_GROUPS : PART_GROUPS).map(([g]) => g)].map((g) =>
    `<button type="button" data-f="${esc(g)}" class="g-${g[0].toLowerCase()}" aria-pressed="${g === partFilter}">${esc(g)} <i>${count(g)}</i></button>`).join('');
  f.querySelectorAll('[data-f]').forEach((b) => b.addEventListener('click', () => {
    partFilter = b.dataset.f; store.set('partFilter', partFilter);
    renderStrip();
    const ids = shownParts();
    if (ids.length && !ids.includes(item.id)) location.hash = `#/${pfx()}part/${ids[0]}`; // show the first part of the chosen kind
  }));
}
const tickMark = (on, label, cls = '') => `<span class="done${cls}" role="img" aria-pressed="${on}" aria-label="${on ? label : 'Not done yet'}"></span>`; // the strip's circle → tick, same look as a lesson's
function renderStrip() {
  renderFilters();
  if (mode === 'build' && !buildFor) { // the full robot guide (Explore your kit links): its steps; a book's build keeps its lessons row
    const S = build.steps;
    $('#strip-title').textContent = 'Build steps';
    $('#prog-label').textContent = 'Steps done';
    $('#cards').innerHTML = S.map((s, i) => `<li><a href="${bHash(s.id)}" aria-current="${i === build.st.step}"><span class="ph" data-model="${s.thumb}"></span><span><i class="snum">${String(i + 1).padStart(2, '0')}</i>${esc(s.label)}<small class="tick">${checksOf(s).length} / ${s.checks.length}</small></span>${tickMark(checksOf(s).length === s.checks.length, 'Step done')}</a></li>`).join('');
    const n = S.filter((s) => checksOf(s).length === s.checks.length).length;
    $('#prog-count').textContent = `${n}/${S.length}`; $('#prog-fill').style.width = `${(n / S.length) * 100}%`;
    const cur = $('#cards [aria-current="true"]')?.parentElement, ol = $('#cards');
    if (cur) ol.scrollLeft = cur.offsetLeft - ol.offsetLeft - (ol.clientWidth - cur.offsetWidth) / 2; if (cur) ol.scrollTop = cur.offsetTop - (ol.clientHeight - cur.offsetHeight) / 2;
    return fillThumbs();
  }
  const pre = `#/${pfx()}`;
  const list = mode === 'parts'
    ? shownParts().map((id) => manifest.find((m) => m.id === id))
      .map((m) => ({ id: m.id, title: m.name, href: `${pre}part/${m.id}`, model: m.id, group: groupOf(m.id)[1], explored: seen.has(m.id) }))
    : lessonList().map((l, i) => ({ id: l.id, title: l.cardTitle, n: i + 1, href: `${pre}${kindWord()}/${l.id}`, model: lessonThumb(l), lesson: true }));
  $('#strip-title').textContent = mode === 'parts' ? (kitJr || kitRc || lvl ? 'Components' : 'Kit box') : listBuild ? 'Build steps' : 'Lessons';
  $('#prog-label').textContent = mode === 'parts' ? (lvl || kitJr || kitRc ? 'Parts explored' : 'Models approved') : jrBuild ? 'Steps done' : 'Lessons done';
  const ol = $('#cards');
  const now = mode === 'build' ? buildFor : item.id; // building a lesson's car: that lesson stays current
  ol.innerHTML = list.map((c) => `<li><a href="${c.href}" aria-current="${c.id === now}">` +
    (c.n ? `<i class="nd">${c.n}</i>` : '') + `<span class="ph" data-model="${c.model}"></span><span>${c.group ? `<i class="grp g-${c.group[0].toLowerCase()}">${esc(c.group)}</i>` : ''}${esc(c.title)}</span>` +
    (c.lesson && listBuild ? tickMark(built.has(c.id), builtSelf.has(c.id) ? 'Built yourself' : 'Built with help', builtSelf.has(c.id) ? ' self' : '') // a build is ticked by finishing its wiring guide
      : c.lesson ? `<button class="done" data-done="${c.id}" aria-pressed="${done.has(c.id)}" aria-label="Mark done"></button>` : c.explored !== undefined && (lvl || kitJr || kitRc) ? tickMark(c.explored, 'Explored') : '') + '</a></li>').join('');
  ol.querySelectorAll('[data-done]').forEach((b) => b.addEventListener('click', (e) => { e.preventDefault(); toggleDone(b.dataset.done); }));
  const cur = ol.querySelector('[aria-current="true"]')?.parentElement;
  if (cur) ol.scrollLeft = cur.offsetLeft - ol.offsetLeft - (ol.clientWidth - cur.offsetWidth) / 2; if (cur) ol.scrollTop = cur.offsetTop - (ol.clientHeight - cur.offsetHeight) / 2;
  progress();
  fillThumbs();
}
async function fillThumbs() {
  for (const ph of document.querySelectorAll('.ph[data-model]')) {
    const url = modelUrl(ph.dataset.model);
    if (!url) continue;
    const src = await mod.thumbnail(await shotModel(ph.dataset.model)).catch(() => null);
    if (src && ph.isConnected) { const img = new Image(); img.src = src; img.alt = ''; ph.replaceWith(img); }
  }
}
function toggleDone(id) {
  const before = player();
  done.has(id) ? done.delete(id) : done.add(id);
  store.set('done', [...done]); push(done.has(id) ? { addLessons: [id] } : { removeLessons: [id] });
  document.querySelectorAll(`[data-done="${id}"]`).forEach((b) => b.setAttribute('aria-pressed', String(done.has(id))));
  progress();
  if (done.has(id)) reward(before, player()); // finishing is celebrated; unticking changes XP quietly
}
/** build checks ticked, plus each build: 2 for finishing it, 2 more for doing it with no help (XP and the Builder badge) */
const xpChecks = () => Object.values(buildChecks).reduce((n, a) => n + a.length, 0) + 2 * (built.size + builtSelf.size);
/** XP, player level and badges: the same sums as the home launcher (home.js levelOf / badgesOf). */
function player() {
  const lessons = allLessons(), finished = lessons.filter((l) => done.has(l.id)).length;
  const checks = xpChecks();
  return { lv: levelOf(finished + [...scratchIds, ...aiIds].filter((x) => done.has(x)).length, checks), badges: badgesOf(finished, lessons.length, checks) };
}
function xpHud() {
  $('#xpc').style.display = isStaff() ? 'none' : ''; if (isStaff()) return; // staff are not tracked
  const { lv } = player();
  $('#xpc-lvn').textContent = lv.level; $('#xpc-xp').textContent = `${lv.xp.toLocaleString('en-US')} XP`;
  $('#xpc-fill').style.width = `${(lv.into / (lv.into + lv.next)) * 100}%`;
  $('#xpc').title = `Player level ${lv.level}: ${lv.next} XP to level ${lv.level + 1}`;
}
/** One message banner at the top of the 3D stage; a click closes it. */
function banner(inner, { up = false, ms = 3200 } = {}) {
  document.querySelector('#stage > .reward')?.remove();
  const el = document.createElement('div');
  el.className = `reward${up ? ' up' : ''}`; el.setAttribute('role', 'status');
  el.innerHTML = `<i>${STAR}</i><div>${inner}</div>`;
  const close = () => { el.classList.add('out'); setTimeout(() => el.remove(), 300); };
  el.addEventListener('click', close); setTimeout(close, ms);
  $('#stage').append(el);
}
const STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l2.9 6 6.6.8-4.9 4.6 1.2 6.6L12 17.3l-5.8 3.2 1.2-6.6-4.9-4.6 6.6-.8z"/></svg>';
/** Lesson complete (+XP), level up and new badges: one banner at the top of the 3D stage, with a jingle. */
function reward(before, after, what = 'Lesson complete', why = 'finishing this lesson') {
  if (isStaff()) return; // staff earn no XP
  const gained = after.lv.xp - before.lv.xp, up = after.lv.level > before.lv.level;
  const badge = after.badges.find((b, i) => b[2] && !before.badges[i][2]);
  if (gained <= 0 && !badge) return; // e.g. "Done exploring" the kit box: no XP
  banner(`${up
    ? `<b>Level up!<em>Player level ${after.lv.level}</em></b><small>+${gained} XP for ${why}</small>`
    : `<b>${what}<em>+${gained} XP</em></b><small>${after.lv.next} XP to player level ${after.lv.level + 1}</small>`}${badge ? `<small class="badge">Badge unlocked: ${esc(badge[0])}</small>` : ''}`, { up, ms: up ? 4200 : 3200 });
  const lvEl = $('#xpc-lv'); lvEl.classList.remove('pop'); void lvEl.offsetWidth; lvEl.classList.add('pop');
  up ? sfx.levelup() : sfx.ok();
}
function progress() {
  const [n, total] = mode === 'parts'
    ? (lvl ? partsSeen(lvl) : kitJr || kitRc ? [partOrder().filter((id) => seen.has(id)).length, partOrder().length] : [partOrder().filter((id) => byId(id)?.status === 'approved').length, partOrder().length])
    : [lessonList().filter((l) => (listBuild ? built : done).has(l.id)).length, lessonList().length];
  $('#prog-count').textContent = `${n}/${total}`;
  $('#prog-fill').style.width = `${total ? (n / total) * 100 : 0}%`;
  xpHud();
}
function step(dir) {
  const ids = mode === 'parts' ? shownParts() : lessonList().map((l) => l.id);
  location.hash = `#/${pfx()}${mode === 'parts' ? 'part' : kindWord()}/${ids[(ids.indexOf(item.id) + dir + ids.length) % ids.length]}`;
}
function flash(btn) { btn.classList.add('on'); setTimeout(() => btn.classList.remove('on'), 600); }
