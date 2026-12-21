// Tech Explorers books (Robo Coders kit): each level introduces a few components, and its projects use only those.
// A project with `lesson` reuses a Classic lesson for now; without one it shows "Coming soon" until that level is built.

const W = (pin, v) => ['write', pin, v], WAIT = (s) => ['wait', s], OUT = (pin) => ['mode', pin, 'output'];
const RED = { id: 'led', port: 'd23', tint: 'red' };

/** Level 1 lessons, written for the book. Record: { id, kit, chassis?, params?, heading, lede, learn ([block colour, block, what it does]), observation (Build's "Running now"), blocks }; the Pinout tab is drawn from kit. */
const L1_LESSONS = [
  { id: 'l1-blink', kit: [{ id: 'led', port: 'd13', tint: 'red' }],
    heading: 'LED blinking', lede: 'Make the red LED blink: on for 1 second, off for 1 second, again and again. Press Run to see it.',
    observation: 'The red LED is on for 1 second and off for 1 second, again and again.', // Build's "Running now"
    learn: [['pin', 'set digital pin high', 'turns the LED on'], ['pin', 'set digital pin low', 'turns the LED off'], ['ctrl', 'wait 1 seconds', 'waits before the next block']],
    blocks: { setup: [OUT(13)], loop: [W(13, 1), WAIT(1), W(13, 0), WAIT(1)] } },
  { id: 'l1-chase', kit: [{ id: 'led', port: 'd23', tint: 'red' }, { id: 'led', port: 'd32', tint: 'yellow' }, { id: 'led', port: 'd13', tint: 'green' }],
    heading: 'LED chase pattern', lede: 'Light red, then yellow, then green, so the light runs along the row. Shorter waits make it run faster.',
    observation: 'Red, then yellow, then green light up one after another, each for half a second, and the pattern repeats.', // Build's "Running now"
    learn: [['pin', 'set digital pin IO23 high', 'red LED on'], ['ctrl', 'wait 0.5 seconds', 'stay on for half a second'], ['pin', 'set digital pin IO23 low', 'red off, then yellow, then green']],
    blocks: { setup: [OUT(23), OUT(32), OUT(13)], loop: [W(23, 1), WAIT(0.5), W(23, 0), W(32, 1), WAIT(0.5), W(32, 0), W(13, 1), WAIT(0.5), W(13, 0)] } },
  { id: 'l1-doorbell', kit: [RED, { id: 'buzzer', port: 'd13' }],
    heading: 'Simple door bell', lede: 'Make a door bell that goes ding-dong, with the red LED lighting up as it rings.',
    observation: 'Every 3 seconds the LED lights and the buzzer plays ding-dong, then the LED goes off.', // Build's "Running now"
    learn: [['sound', 'play tone note C5', 'ding: a high note'], ['sound', 'play tone note G4', 'dong: a lower note'], ['ctrl', 'wait 3 seconds', 'a pause before the next ring']],
    blocks: { setup: [OUT(23), OUT(13)], loop: [W(23, 1), ['tone', 13, 'C5', 0.5], ['tone', 13, 'G4', 0.8], W(23, 0), WAIT(3)] } },
  { id: 'l1-button-led', kit: [RED, { id: 'button', port: 'd34' }],
    heading: 'Button-controlled LED', lede: 'Press and hold the button in the 3D view: the red LED stays on only while you hold it.',
    observation: 'The red LED turns on while the button is pressed and turns off when you let go.', // Build's "Running now"
    learn: [['ctrl', 'if read digital pin IO34 = 1', 'is the button pressed?'], ['pin', 'set digital pin IO23 high', 'yes: red LED on'], ['pin', 'set digital pin IO23 low', 'no (else): LED off']],
    blocks: { setup: [OUT(23), ['mode', 34, 'input']], loop: [['if', ['read', 34, 1], [W(23, 1)], [W(23, 0)]], WAIT(0.1)] } },
];

// Level 2: from the Tech Explorers Level 2 book, pp. 126–151 (wiring, blocks and observations as printed)
const IN34 = ['mode', 34, 'input'], LED23 = { id: 'led', port: 'd23', tint: 'red' }, OLED = { id: 'oled', port: 'i2c' };
const TXT = (x, y, t) => [['oledCursor', x, y], ['oledPrint', t, 'warp']];
const OLED_ON = [['oledInit', 128, 64, '0x3C'], ['oledSize', '6x8', 'white', 'black']];
const SHOW = (lines) => [['oledClear'], ...lines.flatMap((t, i) => TXT(0, i * 16, t)), ['oledShow']];
const ROOM = { key: 'light', label: 'Room light', min: 0, max: 100, step: 1, unit: '%', value: 20 }; // + the desk lamp to drag
const L2_LESSONS = [
  { id: 'l2-night-light', kit: [{ id: 'ldr', port: 'd34' }, LED23], params: [ROOM],
    heading: 'Simple night light', lede: 'A night light that turns itself on in the dark. Drag the desk lamp, switch it off, or dim the room.',
    observation: 'The red LED module glows when the LDR sensor module detects darkness in the surroundings.', // Build's "Running now"
    learn: [['ctrl', 'if read digital pin IO34 = 0', 'is it dark? (0 = dark)'], ['pin', 'set digital pin IO23 high', 'yes: red LED on'], ['pin', 'set digital pin IO23 low', 'no (else): LED off']],
    blocks: { setup: [IN34, OUT(23)], loop: [['if', ['read', 34, 0], [W(23, 1)], [W(23, 0)]]] } },
  { id: 'l2-light-display', kit: [{ id: 'ldr', port: 'd34' }, LED23, OLED], params: [ROOM],
    heading: 'Light level display', lede: 'Your night light gets a screen! The OLED shows if the room is light or dark, and if the LED is on.',
    observation: 'In bright light the OLED shows "Light: ON" and "LED: OFF". In the dark it shows "Light: OFF" and "LED: ON", and the red LED glows.', // Build's "Running now"
    learn: [['ctrl', 'if read digital pin IO34 = 1', 'is it bright? (1 = light)'], ['serial', 'oled print Light: ON', 'writes the words, still hidden'], ['serial', 'refresh oled display', 'shows them on the screen']],
    blocks: { setup: [OUT(23), IN34, ...OLED_ON, ...SHOW(['Light Level', 'Display', 'Starting...']), WAIT(1)],
      loop: [['oledClear'], ...TXT(0, 0, 'Light Level'), ['if', ['read', 34, 1],
        [W(23, 0), ...TXT(0, 16, 'Light: ON'), ...TXT(0, 32, 'LED: OFF'), ['oledShow'], WAIT(1)],
        [W(23, 1), ...TXT(0, 16, 'Light: OFF'), ...TXT(0, 32, 'LED: ON'), ['oledShow'], WAIT(1)]]] } },
  { id: 'l2-hand-wave', kit: [{ id: 'ir', port: 'd34' }, LED23], params: [{ key: 'ircm', label: 'Hand distance', min: 1, max: 30, step: 1, unit: 'cm', value: 20 }],
    heading: 'Hand-wave detector', lede: 'Wave your hand near the IR sensor to light the LED. Click the hand to try a white or a black card.',
    observation: 'The red LED glows while the hand is close enough for the IR sensor to see it, and goes off when you move it away.', // Build's "Running now"
    learn: [['ctrl', 'if read digital pin IO34 = 1', 'does it see something? (1 = yes)'], ['pin', 'set digital pin IO23 high', 'yes: red LED on'], ['ctrl', 'wait 1 seconds', 'it checks once a second']],
    blocks: { setup: [OUT(23), IN34], loop: [['if', ['read', 34, 1], [W(23, 1)], [W(23, 0)]], WAIT(1)] } },
  { id: 'l2-smart-traffic', kit: [{ id: 'traffic', port: 'rgy' }, OLED],
    heading: 'Smart traffic light', lede: 'A real traffic light: green for 5 s, yellow for 2 s, red for 5 s, with the OLED telling cars what to do.',
    observation: 'The OLED display module shows the traffic signal while the green, yellow and red LEDs cycle for 5 s, 2 s and 5 s, repeating continuously.', // Build's "Running now"
    learn: [['pin', 'set digital pin IO32 high', 'green light on'], ['ctrl', 'wait 5 seconds', 'cars go for 5 seconds'], ['pin', 'set digital pin IO32 low', 'off before yellow comes on']],
    blocks: { setup: [OUT(23), OUT(33), OUT(32), ...OLED_ON, W(23, 0), W(33, 0), W(32, 0), ...SHOW(['Smart Traffic', 'Light', 'Starting...']), WAIT(1)],
      loop: [W(32, 1), ...SHOW(['Phase:', 'GREEN', 'Cars GO!']), WAIT(5), W(32, 0),
        W(33, 1), ...SHOW(['Phase:', 'YELLOW', 'Slow Down!']), WAIT(2), W(33, 0),
        W(23, 1), ...SHOW(['Phase:', 'RED', 'Cars STOP!']), WAIT(5), W(23, 0)] } },
];

// Level 3: Tech Explorers Level 3, pp. 144–175. Motor A (left wheels) = IO27/IO14, motor B (right wheels) = IO26/IO25.
const M = (a1, a2, b1, b2) => [W(27, a1), W(14, a2), W(26, b1), W(25, b2)];
const MOTORS_OUT = [OUT(27), OUT(14), OUT(26), OUT(25)], FWD = () => M(1, 0, 1, 0), STOP = () => M(0, 0, 0, 0); // fresh tuples each time: the editor edits blocks in place
const OBJ = { key: 'cm', label: 'Object at', min: 2, max: 200, step: 1, unit: 'cm', value: 40 }, US = { id: 'ultrasonic', port: 'ultrasonic' };
const ALERT = (word) => [...TXT(0, 32, 'Alert:'), ...TXT(0, 48, word), ['oledShow']];
const L3_LESSONS = [
  { id: 'l3-pattern', kit: [], chassis: true,
    heading: 'Pattern mover', lede: 'Your robot drives forward, stops and turns, again and again, so it traces a square.',
    observation: 'The robot moves forward for 1 second, stops briefly, turns approximately 90°, and repeats this forever, tracing the same square again and again. Press Stop to end it.', // Build's "Running now"
    learn: [['pin', 'set digital pin IO27 high', 'left wheels forward'], ['pin', 'set digital pin IO25 high', 'right wheels backward: it spins'], ['ctrl', 'wait 0.5 seconds', 'turn time: change it to get a square corner']],
    blocks: { setup: [...MOTORS_OUT], loop: [...FWD(), WAIT(1), ...STOP(), WAIT(0.2), ...M(1, 0, 0, 1), WAIT(0.5), ...STOP(), WAIT(0.2)] } }, // forever: one side and one corner per pass
  { id: 'l3-manual', kit: [{ id: 'button', port: 'd35' }], chassis: true,
    heading: 'Manual drive robot', lede: 'Hold the button in the 3D view and the robot drives forward. Let go and it stops at once.',
    observation: 'The robot moves forward continuously while the push button module is pressed. As soon as the button is released, the robot stops immediately.', // Build's "Running now"
    learn: [['ctrl', 'if read digital pin IO35 = 1', 'is the button held?'], ['pin', 'set digital pin IO27 high', 'yes: wheels forward'], ['pin', 'set digital pin IO27 low', 'no (else): all wheels stop']],
    blocks: { setup: [['mode', 35, 'input'], ...MOTORS_OUT], loop: [['if', ['read', 35, 1], FWD(), STOP()]] } },
  { id: 'l3-distance-alarm', kit: [US, { id: 'traffic', port: 'rgy' }, { id: 'buzzer', port: 'd13' }, OLED], params: [OBJ],
    heading: 'Distance alarm', lede: 'The closer something gets, the stronger the alarm: lights, beeps and the distance on the OLED.',
    observation: 'The OLED shows the live distance. With nothing near it shows "Alert: NONE" and the lights and buzzer are off. Within 30 cm the green LED turns on with a slow beep ("Alert: WARN"), within 15 cm the yellow LED and fast beeps ("Alert: DANGER"), and within 5 cm the red LED and a constant buzz ("Alert: CRITICAL").', // Build's "Running now"
    learn: [['var', 'set distance to ultrasonic sensor', 'how far away, in cm'], ['ctrl', 'if distance < 30', 'near: green light and slow beeps'], ['ctrl', 'if distance < 5', 'very near: red light and a nonstop buzz']],
    blocks: { setup: [OUT(23), OUT(33), OUT(32), OUT(13), ...OLED_ON, W(23, 0), W(33, 0), W(32, 0), W(13, 0), ...SHOW(['Distance Alarm', 'Starting...']), WAIT(1)],
      loop: [['setDist', 'distance', 19, 18], ['oledClear'], ...TXT(0, 0, 'Distance:'), ['oledPrintVar', 'distance', 'warp'], ...TXT(0, 8, 'cm'),
        ['if', ['var', 'distance', '<', 5], [W(23, 1), W(33, 0), W(32, 0), W(13, 1), ...ALERT('CRITICAL')],
          [['if', ['var', 'distance', '<', 15], [W(23, 0), W(33, 1), W(32, 0), ...ALERT('DANGER'), W(13, 1), WAIT(0.17), W(13, 0), WAIT(0.17)],
            [['if', ['var', 'distance', '<', 30], [W(23, 0), W(33, 0), W(32, 1), ...ALERT('WARN'), W(13, 1), WAIT(0.5), W(13, 0), WAIT(0.5)],
              [W(23, 0), W(33, 0), W(32, 0), W(13, 0), ...ALERT('NONE')]]]]]]] } },
  { id: 'l3-obstacle', kit: [US], chassis: true, params: [OBJ],
    heading: 'Obstacle avoidance', lede: 'The robot drives on its own and turns away from anything closer than 20 cm. Drag the obstacle near it.',
    observation: 'The robot drives forward. When an object comes within 20 cm it stops, turns right for half a second, stops, and then drives on.', // Build's "Running now"
    learn: [['fn', 'drive_forward', 'a block you make: all 4 wheel pins in one'], ['ctrl', 'if distance < 20', 'too close? stop and turn'], ['fn', 'turn_right', 'left wheels go, right wheels stop']],
    blocks: { funcs: { drive_forward: FWD(), turn_right: M(1, 0, 0, 0), stop_robot: STOP() }, setup: [...MOTORS_OUT],
      loop: [['setDist', 'distance', 19, 18], ['if', ['var', 'distance', '<', 20], [['call', 'stop_robot'], WAIT(0.3), ['call', 'turn_right'], WAIT(0.5), ['call', 'stop_robot']], [['call', 'drive_forward']]]] } },
  { id: 'l3-line', kit: [{ id: 'ir', port: 'd36' }, { id: 'ir', port: 'd35' }], chassis: true, params: [{ key: 'drift', label: 'Car position on the tape', min: -100, max: 100, step: 1, unit: '', value: 0 }],
    heading: 'Line following robot', lede: 'Two sensors look down at the black tape and keep the robot on it. Push the car off with the slider.',
    observation: 'With both sensors either side of the tape, the robot drives forward. When it drifts right, the left sensor goes onto the tape and the robot steers left; when it drifts left, it steers right. If it loses the tape completely, both sensors read high and the robot stops.', // Build's "Running now"
    learn: [['var', 'set leftVal to read digital pin IO36', '1 = on the tape'], ['ctrl', 'if leftVal = 0 and rightVal = 0', 'both on white: go straight'], ['fn', 'steer_left', 'left sensor on the tape: steer back']],
    blocks: { funcs: { steer_left: M(0, 0, 1, 0), go_straight: FWD(), steer_right: M(1, 0, 0, 0), lost_line: STOP() },
      setup: [...MOTORS_OUT, ['mode', 36, 'input'], ['mode', 35, 'input']],
      loop: [['setRead', 'leftVal', 36], ['setRead', 'rightVal', 35],
        ['if', ['and', ['var', 'leftVal', '=', 0], ['var', 'rightVal', '=', 0]], [['call', 'go_straight']],
          [['if', ['and', ['var', 'leftVal', '=', 1], ['var', 'rightVal', '=', 0]], [['call', 'steer_left']],
            [['if', ['and', ['var', 'leftVal', '=', 0], ['var', 'rightVal', '=', 1]], [['call', 'steer_right']], [['call', 'lost_line']]]]]]]] } },
];
const BOOK_LESSONS = [...L1_LESSONS, ...L2_LESSONS, ...L3_LESSONS];

const CORE = ['esp32', 'base', 'jst2', 'jst3', 'jst4', 'battery']; // every book: the brain, the cables, power

export const LEVELS = [
  { n: 1, theme: 'Lights, sounds and buttons', blurb: 'Make LEDs blink and chase, ring a door bell and switch a light with a button.',
    parts: ['led', 'buzzer', 'button', 'touch'],
    projects: [
      { title: 'LED blinking', uses: ['led'], lesson: 'l1-blink' },
      { title: 'LED chase pattern', uses: ['led'], lesson: 'l1-chase' },
      { title: 'Simple door bell', uses: ['buzzer', 'led'], lesson: 'l1-doorbell' },
      { title: 'Button-controlled LED', uses: ['button', 'led'], lesson: 'l1-button-led' },
    ] },
  { n: 2, theme: 'Sense the world', blurb: 'Read light and movement with sensors, then show the result on a screen and a traffic light.',
    parts: ['ldr', 'ir', 'oled', 'traffic'],
    projects: [
      { title: 'Simple night light', uses: ['ldr', 'led'], lesson: 'l2-night-light' },
      { title: 'Light level display', uses: ['ldr', 'led', 'oled'], lesson: 'l2-light-display' },
      { title: 'Hand-wave detector', uses: ['ir', 'led'], lesson: 'l2-hand-wave' },
      { title: 'Smart traffic light', uses: ['traffic', 'oled'], lesson: 'l2-smart-traffic' },
    ] },
  { n: 3, theme: 'Build a robot car', blurb: 'Assemble the chassis, learn how the motor driver turns the wheels, then make the car drive itself.',
    parts: ['tt_motor', 'tb6612', 'ultrasonic', 'wheel', 'chassis'],
    projects: [
      { title: 'Chassis assembly', uses: ['chassis', 'tt_motor', 'wheel'], build: true },
      { title: 'Pattern mover', uses: ['chassis', 'tt_motor'], lesson: 'l3-pattern' },
      { title: 'Manual drive robot', uses: ['button', 'chassis', 'tt_motor'], lesson: 'l3-manual' },
      { title: 'Distance alarm', uses: ['ultrasonic', 'traffic', 'buzzer', 'oled'], lesson: 'l3-distance-alarm' },
      { title: 'Obstacle avoidance', uses: ['ultrasonic', 'chassis', 'tt_motor'], lesson: 'l3-obstacle' },
      { title: 'Line follower', uses: ['ir', 'chassis', 'tt_motor'], lesson: 'l3-line' },
    ] },
];
export const bookOf = (n) => LEVELS.find((l) => l.n === n);

/** Components the workspace shows for level n: core + this book + earlier books. */
export const levelParts = (n) => [...CORE, ...LEVELS.filter((l) => l.n <= n).flatMap((l) => l.parts)];

/** Ready projects of level n as lesson records, titled as in the book. */
export const levelLessons = (n) => bookOf(n).projects.filter((p) => p.lesson)
  .map((p) => ({ ...BOOK_LESSONS.find((l) => l.id === p.lesson), cardTitle: p.title }));
/** Every book's lessons, each with its level. */
export const allLessons = () => LEVELS.flatMap((l) => levelLessons(l.n).map((x) => ({ ...x, level: l.n })));
/** When a part is first used: 0 = every book, 1–3 = that level, -1 = in the box but in no book yet. */
export const partLevel = (id) => (CORE.includes(id) ? 0 : LEVELS.find((l) => l.parts.includes(id))?.n ?? -1);
export const BADGE = { 0: 'Every book', 1: 'Level 1', 2: 'Level 2', 3: 'Level 3', '-1': 'Extra' };

export const head = (back) => `<header class="hhead hwrap">
  <a class="hmark" href="#/" aria-label="Robo Coders home"><svg viewBox="0 0 48 48" aria-hidden="true"><path d="M14 17h20a8 8 0 0 1 8 8v9a8 8 0 0 1-8 8H14a8 8 0 0 1-8-8v-9a8 8 0 0 1 8-8zM24 17v-7M2.5 26v7M45.5 26v7M15 25.5l5 4-5 4M28 33.5h7"/><circle cx="24" cy="7" r="3.6"/></svg><span>Robo Coders</span></a>
  ${back}</header>`;
