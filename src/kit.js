// Kit content: part blurbs (component pages) and lessons (one record each, one renderer).
// Ports come from the base-board schematic (Schematic_new jst esp32, 2026-06-25).

export const PARTS = {
  esp32: { blurb: 'The brain of the kit: a dual-core 240 MHz microcontroller with Wi-Fi and Bluetooth. It plugs into the socket in the middle of the base board.', features: ['Two cores, up to 240 MHz', 'Wi-Fi and Bluetooth on one chip', 'Every pin works at 3.3 V, not 5 V'] },
  power: { blurb: 'CA-1235 power module on the base board: turns the battery voltage into a steady 5 V rail.', features: ['In+/In− from the battery switch', 'Out+ is the 5 V rail'] },
  tb6612: { blurb: 'Dual H-bridge motor driver. Two channels (A and B) each drive one side of the robot forwards or backwards.', features: ['Drives two DC motors', 'Direction from AIN/BIN pins, speed from PWM', 'STBY pin wakes the chip'] },
  base: { blurb: 'The Robo Coders base board. Every module plugs into it with a JST-XH cable, so there is no breadboard wiring.', features: ['Comes with the ESP32 and the TB6612 motor driver seated', '4 input ports (D34–D39), 4 output ports (D13, D23, D32, D33)', 'Ultrasonic, I2C, UART, traffic-light, servo and motor ports'] },
  ultrasonic: { blurb: 'Measures distance with sound: TRIG sends a 40 kHz ping and ECHO reports how long the echo took.', features: ['Range about 2 cm to 4 m', 'Distance = time × speed of sound ÷ 2', 'Plugs into the ULTRASONIC port (TRIG D19, ECHO D18)'] },
  dht11: { blurb: 'Reads air temperature and humidity and sends both over a single data wire.', features: ['Temperature and humidity in one part', 'One reading per second at most'] },
  ldr: { blurb: 'Light-dependent resistor: its resistance drops as light gets brighter.', features: ['Analog output for light level', 'Trimmer sets the digital threshold'] },
  button: { blurb: 'A push button on its own board, ready to plug in.', features: ['Digital input: pressed or not', 'Resistor on board keeps the input steady'] },
  touch: { blurb: 'Capacitive touch pad: a finger on the pad switches the output, no moving parts.', features: ['Digital output', 'Works through thin plastic'] },
  ir: { blurb: 'Infrared obstacle sensor: an IR LED shines, and a receiver sees the reflection off nearby objects.', features: ['Emitter and receiver side by side', 'Trimmer sets the detection distance'] },
  mic: { blurb: 'Sound sensor with an electret microphone and a comparator that trips on loud sounds.', features: ['Detects claps and loud sounds', 'Trimmer sets the sensitivity'] },
  soil: { blurb: 'Two probes measure how well the soil conducts: wetter soil conducts better.', features: ['Probe plus comparator board', 'Analog and threshold output'] },
  rain: { blurb: 'Rain plate with interleaved tracks: water drops bridge the tracks and the reading changes.', features: ['Plate plus comparator board', 'Detects drops and wetness'] },
  buzzer: { blurb: 'Makes beeps and alarms. A transistor on the board switches the buzzer from a GPIO pin.', features: ['Driven by one output pin', 'Transistor switch on board'] },
  led: { blurb: 'One LED with its current-limiting resistor, ready to plug in (red, yellow or green).', features: ['Digital or PWM output', 'Resistor on board'] },
  traffic: { blurb: 'Red, yellow and green LEDs on one board, for traffic-light projects.', features: ['Three outputs: D23 red, D33 yellow, D32 green', 'Plugs into the RGY port'] },
  oled: { blurb: 'Small OLED screen that talks over I2C (two wires: SDA and SCL).', features: ['Text and graphics', 'I2C port: SDA D21, SCL D22'] },
  gas: { blurb: 'Gas sensor: a heated element changes resistance when it meets smoke or gas.', features: ['Needs a warm-up time', 'Analog and threshold output'] },
  servo: { blurb: 'A small motor that turns to an exact angle between 0° and 180°.', features: ['Angle set by a pulse width', 'Plugs into the SERVO header (signal D33)'] },
  battery: { blurb: 'Two-cell battery pack with its own 2-pin JST lead. It powers the robot through the BAT connector and power switch.', features: ['Its lead plugs into BAT: no separate cable', 'Switch SW1 turns the robot on'] },
  jst2: { blurb: 'Two wires with a white JST-XH plug on each end. It carries power from the board to each motor (the battery pack has its own lead).', features: ['Black wire = pin 1, red wire = pin 2, straight through', 'TT motor → LEFT MOTOR (CN6, CN19) or RIGHT MOTOR (CN7, CN8)', 'The plug only fits one way round: latch up'] },
  jst3: { blurb: 'Three wires with a white JST-XH plug on each end. It joins a module to a board port: power, ground and one signal.', features: ['Black, red, orange: pins 1, 2, 3, straight through', 'Pin 3 carries the signal on the base board ports', 'LED, buzzer, button, touch, IR, mic, LDR, DHT11, gas, soil and rain modules'] },
  jst4: { blurb: 'Four wires with a white JST-XH plug on each end, for parts that need two signals.', features: ['Black, red, orange, yellow: pins 1 to 4, straight through', 'Ultrasonic sensor → ULTRASONIC (TRIG and ECHO)', 'OLED display → I2C (SDA and SCL)', 'Traffic light → RGY'] },
  wheel: { blurb: 'Rubber tyre on a yellow 5-spoke rim. It pushes onto the TT motor shaft.', features: ['About 65 mm across', 'Tread blocks for grip'] },
  chassis_2wd: { blurb: 'One clear acrylic plate with two TT gear motors and wheels at the back and a ball caster under the front. The board mounts on top.', features: ['2-wheel drive', 'Left wheel = left motor, right wheel = right motor', 'Turns by running the two wheels differently'] },
  chassis: { blurb: 'Two clear acrylic plates on brass standoffs, with four TT gear motors and wheels. The base board mounts on top.', features: ['4-wheel drive', 'Left wheels = motor A, right wheels = motor B', 'Turns by running the sides in opposite directions'] },
  jr_board: { blurb: 'The Jr. Explorer board needs no code. Plug an input module into an IP port and an output module into the matching OP port: when the input turns on, the output turns on. Two inputs together steer a motor.', features: ['4 inputs, 4 outputs, 4 indicator LEDs', 'Left and right motor connectors (CN2, CN1), forward and backward', 'L293D driver chip, 7805 5 V regulator, DC jack or battery'] },
  rc_board: { blurb: 'The Robo Coders ESP32 board on its battery box. Two 18650 cells live inside; charge them through the Type-C jack on the side and switch the board on next to it. Every ESP32 pin has its own signal, GND and +5V pins, and an L293D drives two motors.', features: ['ESP32 DevKit (30-pin) in the middle, all 30 pins on 3-pin headers', 'L293D: D19 and D21 steer the left motor, D23 and D22 the right motor', 'Two 18650s + Type-C charger and 5 V booster inside the box, power switch beside the jack', 'Modules and motors connect with jumper wires'] },
  // ESP32 Board kit: common market modules with male pins, joined with jumper wires
  fc51: { blurb: 'Infrared obstacle sensor. The clear IR LED shines forward; when something is in front, the light bounces back into the black photodiode. The LM393 then pulls OUT LOW and the green LED lights.', features: ['Range about 2 to 30 cm, set with the blue trimmer', 'OUT LOW = something in front, HIGH = clear', 'Sees white things far, black things only up close', 'Runs on 3.3 to 5 V; pins VCC, GND, OUT'] },
  ldr_mod: { blurb: 'Light sensor module. The LDR (light-dependent resistor) on the end changes its resistance with light; the LM393 compares it with the blue trimmer and switches DO: LOW in bright light (the green DO LED lights), HIGH in the dark.', features: ['LDR (GL5528 type): about 8 to 20 kΩ at 10 lux, over 1 MΩ in the dark', 'DO LOW = bright, HIGH = dark; the trimmer sets where dark starts', 'Board 32 × 14 mm with an M3 hole', 'Runs on 3.3 to 5 V; pins VCC, GND, DO'] },
  hcsr04: { blurb: 'Measures distance with sound: TRIG sends a 40 kHz ping and ECHO stays HIGH until the echo comes back.', features: ['About 2 cm to 4 m', 'Distance = echo time × speed of sound ÷ 2', 'Pins: VCC, TRIG, ECHO, GND'] },
  dht11_mod: { blurb: 'Reads air temperature and humidity through the vents in its blue case, and sends both as 40 bits of data over one wire.', features: ['0 to 50 °C (±2 °C), 20 to 90 % humidity (±5 %)', 'One reading per second at most', '10 kΩ pull-up and a power LED on the board', 'Pins on this board: GND, DATA, VCC'] },
  oled_mod: { blurb: 'A 0.96 inch, 128 × 64 pixel OLED screen with an SSD1306 driver. Every pixel makes its own light, so there is no backlight. It talks over I2C: just two signal wires, SDA (data) and SCL (clock).', features: ['128 × 64 pixels; text, numbers and simple drawings', 'I2C address 0x3C (0x3D with the address resistor moved)', 'Runs on 3.3 V or 5 V', 'Pins: GND, VCC, SCL, SDA'] },
  buzzer_mod: { blurb: 'An active buzzer module: the buzzer has its own oscillator, so switching I/P HIGH makes it beep by itself at one fixed tone (about 2.3 kHz).', features: ['One fixed tone: beeps and rhythms, not tunes', 'I/P HIGH = beep, LOW = quiet (S8550 boards are the other way round)', 'Runs on 3.3 to 5 V, louder at 5 V', 'Pins on this board: GND, I/P, VCC'] },
  buzzer_12mm: { blurb: 'A bare 12 mm active buzzer with two legs. It has its own oscillator inside, so putting + HIGH makes it beep by itself at one fixed tone (about 2.3 kHz).', features: ['Two legs: + (the long one, by the + mark) and −', '+ → a signal pin, − → GND', 'One fixed tone: beeps and rhythms, not tunes', 'Runs on 3.3 to 5 V'] },
  leds: { blurb: 'A pack of ten 5 mm LEDs, two each of red, green, yellow, blue and white. Current flows only one way: into the long leg (+, anode) and out of the short leg (−, cathode). Always use a resistor in series.', features: ['Long leg = + (anode); short leg and the flat side of the rim = − (cathode)', 'About 2 V for red, yellow and green, about 3 V for blue and white', '220 to 330 Ω in series keeps the current safe (5 to 20 mA)', 'Lights when its GPIO goes HIGH'] },
  dc_motor: { blurb: 'A small, fast DC motor with a propeller: a fan for your projects. It needs more current than a GPIO can give, so it runs from the L293D motor pins.', features: ['130-size toy motor, about 3 to 6 V', 'Swap its two leads to spin the other way', 'Goes on Left Motor or Right Motor'] },
  jumper_ff: { blurb: 'Female-to-female jumper wires: a socket at both ends. Every module and the ESP32 board in this kit has male pins, so one of these joins any pin to any pin.', features: ['Socket on both ends: push each onto a male pin', 'The kind this kit uses for every connection', '2.54 mm pitch; peel off as many as you need'] },
  jumper_mf: { blurb: 'Male-to-female jumper wires: a pin at one end, a socket at the other. Use one to take a module pin to a breadboard, or to reach a female header.', features: ['Pin on one end, socket on the other', 'Module pin → breadboard hole', '2.54 mm pitch; peel off as many as you need'] },
  jumper_mm: { blurb: 'Male-to-male jumper wires: a pin at both ends. They join breadboard holes and female headers, like the sockets on an Arduino board.', features: ['Pin on both ends', 'Breadboard to breadboard, or into a female header', '2.54 mm pitch; peel off as many as you need'] },
  usb_cable: { blurb: 'Connects the ESP32 to your computer to upload programs and read the serial monitor.', features: ['USB-A to the computer, micro-USB to the ESP32', 'Carries data and 5 V', 'The battery box charges through its own Type-C jack'] },
  tt_motor: { blurb: 'Yellow geared DC motor that turns a wheel. The motor driver sets its direction and speed.', features: ['Gearbox for torque', 'Plugs into a LEFT/RIGHT MOTOR port'] },
};

// Friendly names for inspector clicks (node-name suffix → label)
export const PART_LABELS = {
  module: 'ESP32-WROOM-32 module', module_shield: 'ESP32-WROOM-32 module', antenna: 'PCB antenna', usb: 'USB port',
  btn_boot: 'BOOT button', btn_en: 'EN (reset) button', usb_uart: 'USB-to-serial chip', regulator: '3.3 V regulator',
  led_gpio2: 'Blue LED (GPIO 2)', plug_a: 'JST-XH plug', plug_b: 'JST-XH plug', wires: 'Wires', female_end: 'Female end: a socket', male_end: 'Male end: a pin', female_a: 'Female end (socket)', female_b: 'Female end (socket)', male_a: 'Male end (pin)', male_b: 'Male end (pin)', female_a_sockets: 'Female end (socket)', female_b_sockets: 'Female end (socket)', male_a_pins: 'Male end (pin)', male_b_pins: 'Male end (pin)', wire: 'Wire', led_power: 'Power LED', plug: '2-pin JST-XH plug', cells: '2 cells', body: 'Circuit board', pcb: 'Circuit board',
};

// Base-board ports → GPIO, by connector pin (pin 3 = signal on 3-pin ports, from the schematic).
export const PORTS = {
  d13: { pins: { 3: 13 } }, d23: { pins: { 3: 23 } }, d32: { pins: { 3: 32 } }, d33: { pins: { 3: 33 } },
  d34: { pins: { 3: 34 } }, d35: { pins: { 3: 35 } }, d36: { pins: { 3: 36 } }, d39: { pins: { 3: 39 } },
  rgy: { pins: { 3: 23, 2: 33, 1: 32 }, roles: { 23: 'red', 33: 'yellow', 32: 'green' } }, // board silkscreen D23 – R, D33 – Y, D32 – G (Tech Explorers L2, p. 150)
  ultrasonic: { pins: { 3: 19, 2: 18 } }, i2c: { pins: { 1: 21, 2: 22 } }, servo: { pins: { 3: 33 } },
  bat: { pins: {} }, // battery input, switched by SW1
  motor_l1: { pins: {} }, motor_l2: { pins: {} }, motor_r1: { pins: {} }, motor_r2: { pins: {} }, // driven by the TB6612
};
export const PORT_LABEL = { bat: 'BAT', rgy: 'RGY', ultrasonic: 'ULTRASONIC', i2c: 'I2C', servo: 'SERVO', motor_l1: 'LEFT MOTOR (CN6)', motor_l2: 'LEFT MOTOR (CN19)', motor_r1: 'RIGHT MOTOR (CN7)', motor_r2: 'RIGHT MOTOR (CN8)' };
// Components strip order for kids: what thinks, what senses (inputs), what acts (outputs), what powers and moves, the robot body.
// Robo Coders ESP32 board kit (rc_board): the board page and the parts it uses, until it gets lessons
export const RC_PART_GROUPS = [['Brain', ['rc_board']], ['Cables', ['jumper_ff', 'jumper_mf', 'jumper_mm', 'usb_cable']], ['Input', ['fc51', 'ldr_mod', 'hcsr04', 'dht11_mod']],
  ['Output', ['leds', 'buzzer_12mm', 'oled_mod', 'servo']], ['Power & motion', ['tt_motor', 'wheel', 'dc_motor']], ['Robot body', ['chassis']]];
// how each part joins the ESP32 board (its pin columns: signal inner, GND middle, +5V outer)
export const RC_NOTE = {
  esp32: 'Sits in the sockets in the middle of the board, USB over the left edge. Each of its pins also comes out on a 3-pin column.',
  jumper_ff: 'Every connection in this kit: a module pin to the matching pin on the board.',
  jumper_mf: 'Not needed for the board itself: use one to take a module pin to a breadboard.',
  jumper_mm: 'Not needed for the board itself: for breadboards and female headers.',
  usb_cable: 'Micro-USB into the ESP32 to upload. Then unplug it and slide the switch on to run from the battery.',
  fc51: 'Three jumper wires: VCC → +5V (outer pin), GND → GND (middle pin), OUT → a signal pin (inner pin).',
  ldr_mod: 'Three jumper wires: VCC → +5V (outer pin), GND → GND (middle pin), DO → a signal pin (inner pin). D34, D35, VP and VN are input-only: good pins for a sensor.',
  hcsr04: 'Four jumper wires: VCC → +5V, GND → GND, TRIG and ECHO → two signal pins.',
  dht11_mod: 'Three jumper wires: VCC → +5V, GND → GND, DATA → a signal pin.',
  oled_mod: 'Four jumper wires: VCC → +5V, GND → GND, SDA and SCL → two signal pins. D21 and D22, the ESP32\'s usual I2C pins, also drive the motors on this board, so pick two others in the code.',
  buzzer_12mm: 'Two jumper wires: + (long leg) → a signal pin, − (short leg) → GND.',
  leds: 'Two jumper wires per LED: long leg (+) → a signal pin, short leg (−) → a GND pin.',
  servo: 'Its 3-wire plug takes three jumper wires: brown → GND, red → +5V, orange → a signal pin.',
  tt_motor: 'Its two leads go onto Left Motor or Right Motor with jumper wires. On the 4-wheel chassis the two left motors share Left Motor and the two right motors share Right Motor.',
  wheel: 'Pushes onto a BO motor shaft.',
  dc_motor: 'Its two leads go onto Left Motor or Right Motor with jumper wires, never straight onto an ESP32 pin.',
  chassis: 'The board on its battery box goes on the top plate; four BO motors and wheels sit underneath.',
};
/** how many the ESP32 kit box holds (sticker list + kit contents): set = copies of the model side by side in one pocket, scale = drawn bigger */
export const RC_BOX = { rc_board: [{ scale: 1.25 }], chassis: [{ model: 'chassis_kit', label: 'Bottom + top deck' }, { model: 'chassis_kit_brackets', label: '8× motor bracket' }, { model: 'chassis_kit_hw', label: 'Screws + standoffs' }], fc51: 2, ldr_mod: 2, tt_motor: 4, wheel: 4, leds: [{ set: 2, label: 'LEDs, pack of 10' }] };
/** short names for the Jr. / ESP32 parts mat and box labels (the Robo Coders mat's style); the Components list keeps the full names */
export const KIT_SHORT = { rc_board: 'ESP32 board', jumper_ff: 'Jumpers F-F', jumper_mf: 'Jumpers M-F', jumper_mm: 'Jumpers M-M', usb_cable: 'USB cable', fc51: 'IR sensor', ldr_mod: 'LDR sensor',
  hcsr04: 'HC-SR04 sensor', dht11_mod: 'DHT11', buzzer_12mm: 'Buzzer', oled_mod: 'OLED display', servo: 'Servo', tt_motor: 'TT motor', wheel: 'Wheel, 65 mm', dc_motor: 'Propeller motor', chassis: '4WD chassis kit',
  jr_board: 'Jr. board', jst2: '2-pin JST', jst3: '3-pin JST', touch: 'Touch sensor', ldr: 'LDR sensor', ir: 'IR sensor', mic: 'Mic sensor', soil: 'Soil moisture', rain: 'Rain sensor', buzzer: 'Buzzer', battery: 'Battery pack', chassis_2wd: '2WD chassis kit' };
export const RC_PARTS = RC_PART_GROUPS.flatMap(([, ids]) => ids);
export const PART_GROUPS = [
  ['Brain', ['esp32', 'base', 'tb6612']],
  ['Cables', ['jst2', 'jst3', 'jst4']], // right after the brain: learn the connectors before plugging anything in
  ['Input', ['button', 'touch', 'ldr', 'mic', 'ir', 'ultrasonic', 'dht11', 'gas', 'soil', 'rain']],
  ['Output', ['led', 'traffic', 'buzzer', 'oled', 'servo']],
  ['Power & motion', ['battery', 'tt_motor', 'wheel']],
  ['Robot body', ['chassis']],
];
export const partGroup = (id) => { const i = PART_GROUPS.findIndex(([, ids]) => ids.includes(id)); return i < 0 ? [PART_GROUPS.length, 'Other', 0] : [i, PART_GROUPS[i][0], PART_GROUPS[i][1].indexOf(id)]; };
export const ANALOG_PARAM = { ldr: 'light', mic: 'sound', soil: 'moisture', rain: 'rain', gas: 'gas' };
const NAME = { ir: (m) => ({ d36: 'Left IR sensor module', d35: 'Right IR sensor module' }[m.port] || 'IR sensor module'), ldr: () => 'LDR sensor module', led: (m) => `${m.tint ? m.tint[0].toUpperCase() + m.tint.slice(1) : 'Red'} LED module`, buzzer: () => 'Buzzer module', button: () => 'Push button module',
  traffic: () => 'Traffic light module', ldr: () => 'LDR module', ultrasonic: () => 'Ultrasonic sensor', dht11: () => 'DHT11 module', servo: () => 'Servo', oled: () => 'OLED display', battery: () => '2-cell battery pack', tt_motor: (m) => `${/1$/.test(m.port) ? 'Front' : 'Rear'}-${/_l/.test(m.port) ? 'left' : 'right'} motor` };
export const moduleName = (m) => (NAME[m.id] || (() => m.id))(m);
export const portName = (p) => PORT_LABEL[p] || p.toUpperCase();

// Workbook routine (Robo Coders): wire → battery off → blocks → upload → battery on → observe
/** pins on the JST cable a module needs (jst2/jst3/jst4 in Components); 0 = it has its own lead (servo) */
export const cablePins = (m) => ({ battery: 2, servo: 0, tt_motor: 2, ultrasonic: 4, oled: 4, traffic: 4 }[m.id] ?? 3);
const withCable = (m) => (cablePins(m) ? `with a ${cablePins(m)}-pin JST cable` : 'with its own 3-wire lead');
export const steps = (l) => [
  ...(l.chassis ? ['Connect the 4 BO motors with 2-pin JST cables: left front → LEFT MOTOR slot 1, left back → LEFT MOTOR slot 2, right front → RIGHT MOTOR slot 1, right back → RIGHT MOTOR slot 2.'] : []),
  ...(l.kit.length || l.chassis ? withBattery(l.kit) : l.kit).map((m) => `Connect the ${moduleName(m)} to the ${portName(m.port)} port ${withCable(m)}.`),
  ...(l.setup ? ['Press SW1 on: the battery powers the board and every port.', l.try || 'Look at each port the cables went into.'] : [ // a book's Build: no code to upload
  'Make sure the battery pack is unplugged from BAT (or SW1 is off) before uploading.',
  'Drag and drop the blocks in RC Studio (or use the C++ tab).',
  'Connect the ESP32 to the computer and upload the code.',
  'Disconnect the ESP32 from the computer, plug the battery pack into BAT and press SW1 on.',
  'Observe the output. Press Run to try it here first.']),
];

// Tech Explorers L1 and L2 Build: set up the base board one part at a time (like the Jr. build guide). DRAFT until the user
// checks it against the books (2026-12-02); ports and pins come from PORTS above.
const SB = (o) => ({ setup: true, draft: true, blocks: { setup: [], loop: [] }, ...o });
// each skill build's first program, uploaded at the end of its Build (fresh tuples per build: the editor edits blocks in place)
const BW = (pin, v) => ['write', pin, v], BWAIT = (t) => ['wait', t], BOUT = (pin) => ['mode', pin, 'output'];
const B_LED = { id: 'led', port: 'd23', tint: 'red' }, B_BTN = { id: 'button', port: 'd34' }, B_TL = { id: 'traffic', port: 'rgy' };
export const BOOK_BUILD = {
  1: [
    SB({ id: 'l1-build-output', cardTitle: 'Plug in an output · draft', thumb: 'led', kit: [B_LED],
      heading: 'Plug in an output', lede: 'Switch SW1 off, then join the red LED module to the D23 port with a 3-pin JST cable. D23 can drive an output, so the ESP32 can switch the LED.',
      features: ['3-pin JST cable: LED module → D23', 'The battery pack goes into BAT; SW1 switches it', 'Pin 3 of the port carries the signal'],
      try: 'Look at the D23 port: black, red and orange wires, pins 1 to 3.', observation: 'The LED on D23 blinks: 1 second on, 1 second off.',
      blocks: { setup: [BOUT(23)], loop: [BW(23, 1), BWAIT(1), BW(23, 0), BWAIT(1)] } }),
    SB({ id: 'l1-build-input', cardTitle: 'Plug in an input · draft', thumb: 'button', kit: [B_LED, B_BTN],
      blocks: { setup: [BOUT(23), ['mode', 34, 'input']], loop: [['if', ['read', 34, 1], [BW(23, 1)], [BW(23, 0)]], BWAIT(0.1)] },
      heading: 'Plug in an input', lede: 'Inputs go on D34, D35, D36 or D39: those pins can read a signal but can never drive one. Join the push button module to D34.',
      features: ['3-pin JST cable: push button → D34', 'D34, D35, D36 and D39 are input-only', 'Outputs (LED, buzzer) go on D13, D23, D32 or D33'],
      try: 'Compare the two ports: an output on D23, an input on D34.', observation: 'An output and an input are wired, each on the right kind of port.' }),
  ],
  2: [
    SB({ id: 'l2-build-rgy', cardTitle: 'Three signals: RGY · draft', thumb: 'traffic', kit: [B_TL],
      heading: 'Three signals on one cable', lede: 'The traffic light module needs three signals, so it takes a 4-pin JST cable into the RGY port: red on D23, yellow on D33, green on D32.',
      features: ['4-pin JST cable: traffic light → RGY', 'Red D23, yellow D33, green D32', 'Pin 4 is ground'],
      try: 'Follow each coloured wire from the module to the RGY port.', observation: 'Red, yellow and green take turns: one cable carries all three signals.',
      blocks: { setup: [BOUT(23), BOUT(33), BOUT(32)], loop: [BW(23, 1), BWAIT(2), BW(23, 0), BW(33, 1), BWAIT(1), BW(33, 0), BW(32, 1), BWAIT(2), BW(32, 0)] } }),
    SB({ id: 'l2-build-i2c', cardTitle: 'The I2C port · draft', thumb: 'oled', kit: [B_TL, { id: 'oled', port: 'i2c' }],
      heading: 'The I2C port', lede: 'The OLED screen talks over I2C: two signal wires, SDA on D21 and SCL on D22. Join it to the I2C port with a 4-pin JST cable.',
      features: ['4-pin JST cable: OLED → I2C', 'SDA = D21, SCL = D22', 'Many I2C parts can share these two wires'],
      try: 'Find SDA and SCL on the OLED and on the I2C port.', observation: 'The OLED, on the I2C port, names the light that is on.',
      blocks: { setup: [BOUT(23), BOUT(33), BOUT(32), ['oledInit', 128, 64, '0x3C'], ['oledSize', '6x8', 'white', 'black']],
        loop: [['RED', 23, 2], ['YELLOW', 33, 1], ['GREEN', 32, 2]].flatMap(([t, pin, sec]) => [['oledClear'], ['oledCursor', 0, 0], ['oledPrint', t, 'warp'], ['oledShow'], BW(pin, 1), BWAIT(sec), BW(pin, 0)]) } }),
  ],
};


/** Every kit project runs from the battery pack on the BAT connector. */
export const withBattery = (kit) => [...kit, { id: 'battery', port: 'bat' }];

// ================= JR. EXPLORER KIT (no code: L293D board, IPn → OPn) — workbook pp. 51–65 =================
// Parts that work on the board: anything that gives or takes a plain on/off 5 V signal. Comparator sensors (IR, LDR, mic,
// gas, soil, rain) pull DO LOW when they detect something, so on this board their output is ON until they detect it.
export const JR_PART_GROUPS = [
  ['Brain', ['jr_board']],
  ['Cables', ['jst2', 'jst3']], // the Jr board has no 4-pin port
  ['Input', ['button', 'touch', 'ldr', 'ir', 'mic', 'soil', 'rain']], // the kit's Components table has no gas sensor
  ['Output', ['led', 'buzzer']],
  ['Power & motion', ['battery', 'tt_motor', 'wheel']],
  ['Robot body', ['chassis_2wd']], // 2 BO motors + 2 wheels (Components table); outline is our own until the real plate is measured
];
/** how many of a part the Jr kit box holds (the kit's Components table), or one entry per copy: { tint, label } */
export const JR_BOX = { jr_board: [{ scale: 1.25 }], jst2: [{ set: 3, cols: 1, inBox: 1 }], jst3: [{ set: 8, cols: 1, inBox: 1 }], // cable bunches: 2 motors + a spare (the battery has its own lead); one per module port (IP1–4, OP1–4); the box shows one of each
  chassis_2wd: [{ model: 'chassis_2wd_kit', label: '2WD deck' }, { model: 'chassis_2wd_caster', label: 'Swivel caster' }, { model: 'chassis_2wd_discs', label: '2× encoder disc' }, { model: 'chassis_2wd_brackets', label: '4× motor bracket' }, { model: 'chassis_2wd_hw', label: 'Screws + standoffs' }], ldr: 2, ir: 2, tt_motor: 2, wheel: 2, led: ['red', 'yellow', 'green'].map((tint) => ({ tint, label: `${tint[0].toUpperCase() + tint.slice(1)} LED` })) };
export const JR_PARTS = JR_PART_GROUPS.flatMap(([, ids]) => ids);
/** input modules whose DO is LOW when they detect something (the Jr output is on until then) */
export const JR_INVERTED = new Set(['ldr', 'ir', 'mic', 'soil', 'rain', 'gas']);
// how each part is used on the Jr board (shown on its component page in the Jr kit)
/** Jr. Explorer kit wording where its part differs from the Robo Coders one (the viewer merges it over PARTS) */
export const JR_INFO = {
  battery: { blurb: 'Two-cell battery pack with its own 2-pin JST lead. It powers the Jr. board through BAT (CN3) and the power switch SW1.', features: ['Its lead plugs into BAT (CN3): no separate cable', 'Switch SW1 turns the board on'] },
  jst2: { blurb: 'Two wires with a white JST-XH plug on each end. On the Jr. kit it carries power from the board to a BO motor.', features: ['Black wire = pin 1, red wire = pin 2, straight through', 'BO motor → LEFT MOTOR (CN2) or RIGHT MOTOR (CN1)', 'The plug only fits one way round: latch up'] },
};
export const JR_NOTE = {
  button: 'Plug it into any IP socket with a 3-pin JST. While you hold it, the matching OP socket (and LED) is on.',
  touch: 'Works like the push button: touch the pad and the matching OP socket switches on.',
  ldr: 'Its signal is HIGH in the dark, so on this board the matching output is ON in the dark and OFF in bright light: a night light.',
  ir: 'Its signal goes LOW when something is close, so the matching output is ON until a hand comes near.',
  mic: 'Its signal goes LOW on a loud sound, so the matching output is ON while it is quiet and blinks OFF when you clap.',
  soil: 'Its signal is HIGH while the soil is dry, so the matching output is ON until you water the plant.',
  rain: 'Its signal is HIGH while the plate is dry, so the matching output is ON until rain drops land on it.',
  gas: 'Its signal is HIGH in clean air, so the matching output is ON until it smells gas or smoke.',
  led: 'Plug it into an OP socket with a 3-pin JST. It lights when that socket switches on.',
  buzzer: 'Plug it into an OP socket. The kit buzzer is active, so it beeps whenever that socket is on.',
  battery: 'Comes with its own 2-pin JST lead: plug it into BAT (CN3). Switch SW1 off before plugging it in.',
  wheel: 'Pushes onto a BO motor shaft.',
  chassis_2wd: 'The two BO motors stand at the back with a wheel on each; the Jr. board goes on the plate in front of them. Left motor → LEFT MOTOR (CN2), right motor → RIGHT MOTOR (CN1).',
  tt_motor: 'Plugs into LEFT MOTOR (CN2) or RIGHT MOTOR (CN1) with a 2-pin JST. IP1 turns the left motor one way, IP2 the other way (IP3 and IP4 for the right motor).',
  jst2: 'Each BO motor → LEFT MOTOR (CN2) or RIGHT MOTOR (CN1). The battery pack has its own lead.',
  jst3: 'Every module on this kit: inputs into IP1–IP4, outputs into OP1–OP4. Pin 1 5 V, pin 2 GND, pin 3 signal.',
  jr_board: 'The robot\'s brain on this kit, with no code: input socket IPn switches output socket OPn.',
};
export const JR_PORT = { ip1: 'IP1', ip2: 'IP2', ip3: 'IP3', ip4: 'IP4', op1: 'OP1', op2: 'OP2', op3: 'OP3', op4: 'OP4', cn2: 'LEFT MOTOR (CN2)', cn1: 'RIGHT MOTOR (CN1)', cn3: 'BAT (CN3)' };
const JR_NAME = { button: 'Push Button', touch: 'Touch sensor', ldr: 'LDR sensor', ir: 'IR sensor', mic: 'Mic sensor', soil: 'Soil sensor', rain: 'Rain sensor', gas: 'Gas sensor',
  buzzer: 'Buzzer', battery: 'battery', tt_motor: 'BO motor' };
export const jrName = (m) => (m.id === 'led' ? `${m.tint ? m.tint[0].toUpperCase() + m.tint.slice(1) : 'Red'} LED` : JR_NAME[m.id] || m.id);
export const jrWithBattery = (kit) => [{ id: 'battery', port: 'cn3' }, ...kit];
/** Workbook routine: SW1 off → battery → modules → SW1 on → press. Matches the lesson assembly (modules, then power-on, then observe). */
export const jrSteps = (l) => [
  ...jrWithBattery(l.kit).map((m) => (m.id === 'battery' ? 'Switch OFF the board (SW1 = OFF). Plug the battery pack’s 2-pin lead into BAT (CN3).'
    : `Plug the ${jrName(m)} into ${JR_PORT[m.port]} ${withCable(m)}.`)),
  'Switch ON the board (SW1 = ON). The PLED glows: the board is awake.',
  l.try || 'Press the button and watch.',
];
const jl = (o) => ({ jr: true, blocks: { setup: [], loop: [] }, ...o });
/** Jr build guide: the circuit grows one part per step (each step's scene shows everything so far), workbook routine each time */
const BTN = { id: 'button', port: 'ip1' }, LED1 = { id: 'led', port: 'op1', tint: 'red' };
export const JR_BUILD = [
  jl({ id: 'jb-power', cardTitle: 'Power', thumb: 'battery', kit: [],
    heading: 'Power up the board', lede: 'Lay the board flat, printed side up: inputs IP1 to IP4 along the bottom edge, outputs OP1 to OP4 along the top, LEFT MOTOR (CN2) and RIGHT MOTOR (CN1) on the right, BAT (CN3) and SW1 on the left.',
    features: ['Battery: its own 2-pin JST lead into BAT (CN3)', 'Or a 7–12 V adapter in the DC jack (U3)', 'SW1 switches the board on: the PLED glows'],
    try: 'Switch SW1 off and on again and watch the PLED.', observation: 'The PLED glows whenever the board has power.' }),
  jl({ id: 'jb-input', cardTitle: 'Input', thumb: 'button', kit: [BTN],
    heading: 'Plug in an input', lede: 'Inputs go in the bottom row. The push button sends a signal to IP1 while you hold it, and LED1 on the board shows it even with nothing in OP1.',
    features: ['3-pin JST cable: button → IP1', 'Switch SW1 off before you plug anything in', 'LED1 on the board follows IP1'],
    try: 'Press and hold the button: LED1 on the board lights.', observation: 'LED1 lights only while you hold the button.' }),
  jl({ id: 'jb-output', cardTitle: 'Output', thumb: 'led', kit: [BTN, LED1],
    heading: 'Plug in an output', lede: 'Outputs go in the top row, above their inputs. An LED module in OP1 follows IP1, the matching rule: IP1 only ever switches OP1.',
    features: ['3-pin JST cable: LED module → OP1', 'IP1 → OP1, IP2 → OP2, and so on', 'Swap in the buzzer to make a horn'],
    try: 'Press the button: LED1 and the LED module light together.', observation: 'The LED module and LED1 turn on and off together.' }),
  jl({ id: 'jb-motors', cardTitle: 'Motors', thumb: 'tt_motor', kit: [BTN, { id: 'touch', port: 'ip2' }, { id: 'tt_motor', port: 'cn2' }, { id: 'tt_motor', port: 'cn1' }],
    heading: 'Add the motors', lede: 'Two BO motors, one on each motor connector. LEFT MOTOR (CN2) turns one way with IP1 and the other way with IP2; RIGHT MOTOR (CN1) the same with IP3 and IP4.',
    features: ['2-pin JST: left motor → LEFT MOTOR (CN2)', '2-pin JST: right motor → RIGHT MOTOR (CN1)', 'Button on IP1, touch sensor on IP2', 'Both inputs on: the motor brakes'],
    try: 'Hold the button, then touch the pad instead, then try both. The right motor waits for IP3 and IP4.', observation: 'The left motor turns one way, then the other, and stops when both are on.' }),
];
/** a lesson's own wiring build (its Build card, `<id>-build`), or null when the lesson has no parts to wire */
export const buildOf = (l) => (l.kit?.length || l.chassis ? `${l.id}-build` : null);
/** an ESP32 car project's Chassis step as a build (`<id>-chassis`), or null for a lesson with no car */
export const chassisOf = (l) => (l.car ? `${l.id}-chassis` : null);
/** every build in a book: its lessons' chassis and wiring builds, and Level 3's Chassis assembly when its lessons drive the car */
export const bookBuilds = (L) => [...(L.some((l) => l.chassis) ? ['l3-chassis'] : []), ...(L.some((l) => l.jr) ? ['jr-chassis'] : []), ...(L.some((l) => l.car) ? ['rc-chassis'] : []), ...L.flatMap((l) => [chassisOf(l), buildOf(l)]).filter(Boolean)];

export const JR_LESSONS = [
  jl({ id: 'jr-meet', cardTitle: 'Meet the Jr. board', kit: [],
    heading: 'Meet the Junior Robotics kit', lede: 'The board is the robot\'s brain. Input sockets (IP1 to IP4) listen, output sockets (OP1 to OP4) act, and four built-in LEDs show every output.',
    features: ['Switch SW1 on: the PLED glows', 'Switch an input on below: its LED lights', 'IP1 lights only LED1, IP2 only LED2: the matching rule'],
    try: 'Switch an input on in the Try it panel and watch the matching LED.', observation: 'Each input lights only its own LED.' }),
  jl({ id: 'jr-glow-lamp', cardTitle: 'Project 1 · My Glow Lamp', kit: [{ id: 'button', port: 'ip1' }, { id: 'led', port: 'op1', tint: 'red' }],
    heading: 'Project 1: My Glow Lamp', lede: 'Make a glowing lamp by pressing and holding the button.',
    features: ['Circuit: Button (IP1) → LED (OP1)', 'Parts: Push Button, 1 LED (any colour)', 'Craft: paper, scissors, crayons, tape'],
    craft: ['Decorate an A4 sheet with colours, stars and patterns.', 'Roll the paper into a cone.', 'Tape the edge to hold the cone shape.', 'Cut a small hole at the tip for the LED to peek through.'],
    try: 'Place the LED inside the cone. Press and HOLD the button.', observation: 'The LED glows while you hold the button and goes dark when you let go.' }),
  jl({ id: 'jr-horn', cardTitle: 'Project 2 · Beep-Beep Horn', kit: [{ id: 'button', port: 'ip1' }, { id: 'buzzer', port: 'op1' }],
    heading: 'Project 2: Beep-Beep Horn', lede: 'Make a car horn that beeps when you press the button.',
    features: ['Circuit: Button (IP1) → Buzzer (OP1)', 'Parts: Push Button, Buzzer', 'Craft: cardboard, scissors, crayons, tape'],
    craft: ['Draw a large circle on cardboard and cut it out: your steering wheel.', 'Draw a smaller circle in the centre for the horn.', 'Decorate the wheel.', 'Tape the Buzzer into the centre circle.'],
    try: 'Hold the steering wheel and press the button.', observation: 'The buzzer beeps for as long as you press.' }),
  jl({ id: 'jr-twinkle', cardTitle: 'Project 3 · Twinkle Star', kit: [{ id: 'button', port: 'ip1' }, { id: 'led', port: 'op1', tint: 'yellow' }],
    heading: 'Project 3: Twinkle Star', lede: 'Make a star that twinkles when you tap the button again and again, or shines steadily when you hold it.',
    features: ['Circuit: Button (IP1) → LED (OP1)', 'Parts: Push Button, 1 LED (yellow recommended)', 'Craft: yellow paper, scissors, tape, pencil'],
    craft: ['Draw a large star on yellow paper.', 'Cut it out carefully.', 'Decorate it with glitter, dots or patterns.', 'Tape the LED behind the star.'],
    try: 'TAP the button quickly, then HOLD it down.', observation: 'Tapping makes the star twinkle; holding keeps it shining.' }),
  jl({ id: 'jr-matching', cardTitle: 'The matching rule', kit: [{ id: 'button', port: 'ip1' }, { id: 'led', port: 'op3', tint: 'red' }],
    heading: 'What happens when the rule is broken?', lede: 'Button in IP1, LED in OP3. IP1 controls only OP1, so the LED in OP3 stays dark.',
    features: ['IP1 → OP1, IP2 → OP2, IP3 → OP3, IP4 → OP4', 'They never mix', 'Fix it: move the LED to OP1'],
    try: 'Press the button. LED1 on the board lights, but the LED module in OP3 stays dark.', observation: 'Mismatch! Only the matching OP socket switches on.' }),
  jl({ id: 'jr-room-sign', cardTitle: 'To-do 1 · My Room Sign', kit: [{ id: 'button', port: 'ip1' }, { id: 'led', port: 'op1', tint: 'green' }],
    heading: 'To-do 1: My Room Sign', lede: 'Decorate a paper name-sign and make it glow with the LED behind it. Same circuit as My Glow Lamp.',
    features: ['Circuit: Button (IP1) → LED (OP1)', 'Write down the steps in your book', 'Draw the circuit diagram'],
    try: 'Press the button to light your sign.', observation: 'The sign glows while you press.' }),
  jl({ id: 'jr-colour-lamp', cardTitle: 'To-do 2 · Colour-Change Lamp', kit: [{ id: 'button', port: 'ip1' }, { id: 'led', port: 'op1', tint: 'green' }], colours: true,
    heading: 'To-do 2: Colour-Change Lamp', lede: 'Rebuild your Glow Lamp three times, swapping the Red, Green and Yellow LED, and pick your favourite colour.',
    features: ['Circuit: Button (IP1) → LED (OP1), same every time', 'Swap the LED with SW1 OFF', 'Try all three colours'],
    try: 'Pick a colour in the Try it panel, then press the button.', observation: 'Same circuit, a different colour each time.' }),
  jl({ id: 'jr-touch-lamp', cardTitle: 'Touch Lamp', kit: [{ id: 'touch', port: 'ip1' }, { id: 'led', port: 'op1', tint: 'red' }],
    heading: 'Touch Lamp', lede: 'Swap the push button for the touch sensor: a gentle touch on the pad lights the lamp.',
    features: ['Circuit: Touch (IP1) → LED (OP1)', 'No moving parts: your finger is the switch', 'Works through thin paper too'],
    try: 'Touch the pad on the touch sensor (press and hold it).', observation: 'The LED glows while your finger is on the pad.' }),
  jl({ id: 'jr-night-light', cardTitle: 'Night Light', kit: [{ id: 'ldr', port: 'ip1' }, { id: 'led', port: 'op1', tint: 'yellow' }],
    heading: 'Night Light', lede: 'The LDR sensor watches the light. In the dark its signal is ON, so the LED in OP1 switches on by itself.',
    features: ['Circuit: LDR (IP1) → LED (OP1)', 'Bright room: LED off', 'Dark room: LED on'],
    try: 'Move the Light slider in the Try it panel down to make the room dark.', observation: 'The LED comes on when it gets dark.' }),
  jl({ id: 'jr-plant', cardTitle: 'Water Me! Plant Alarm', kit: [{ id: 'soil', port: 'ip1' }, { id: 'buzzer', port: 'op1' }],
    heading: 'Water Me! Plant Alarm', lede: 'Push the soil probe into a plant pot. While the soil is dry the buzzer beeps; water the plant and it goes quiet.',
    features: ['Circuit: Soil sensor (IP1) → Buzzer (OP1)', 'Dry soil: beep!', 'Wet soil: quiet'],
    try: 'Move the Soil wetness slider up to water the plant.', observation: 'The buzzer stops once the soil is wet enough.' }),
  jl({ id: 'jr-motor', cardTitle: 'Forward and Back Motor', kit: [{ id: 'button', port: 'ip1' }, { id: 'touch', port: 'ip2' }, { id: 'tt_motor', port: 'cn2' }],
    heading: 'Forward and Back Motor', lede: 'A BO motor on LEFT MOTOR (CN2) listens to two inputs: IP1 turns it one way, IP2 the other way. Press both and it stops.',
    features: ['Circuit: Button (IP1) + Touch (IP2) → BO motor (LEFT MOTOR)', 'IP1 alone: forward', 'IP2 alone: backward', 'Both: brake'],
    try: 'Hold the button, then touch the pad instead, then try both.', observation: 'The wheel shaft turns one way, then the other, and stops when both are on.' }),
];

// ESP32 Board kit: starter wiring missions — DRAFT until the user checks them against the kit (2026-12-02).
// Pins keep off D19/D21/D22/D23 (they also feed the L293D), RX0/TX0, the strapping pins, and input-only pins for outputs.
// A module is { id (simulator part), model (3D file), name, pins (connector pin → GPIO, as in PORTS), jumpers }; each wire is
// one jumper from the module pin anchor_<model>_<pin> to a pin of an rc_board column: sig (inner), gnd (middle), 5v (outer).
const RC_W = (p, v) => ['write', p, v], RC_WAIT = (s) => ['wait', s];
const RW = (pin, label, role, col, dir, color) => ({ pin, label, role, col, dir, color }); // color: the jumper's colour in the book (default: by role)
// ESP32 Board kit, Level 1: one lesson per book project (no quiz). A lesson opens wired and running; its wiring is its Build (`<id>-build`).
const YELLOW = 0xe9b81c, BLACK = 0x1c1c1c, RED = 0xd63a1f, BLUE = 0x1f5fd6, ORANGE = 0xf2a33a, PINK = 0xe86fb8, PURPLE = 0x4b2a8c;
const DIST = (n, a, b, c, cond = ['var', 'distance', '<', n]) => ['if', cond, [RC_W(4, a), RC_W(5, b), RC_W(14, c)]]; // red D4, yellow D5, blue D14
// a motor module's pins are the L293D inputs that steer it (D19, D21 for LEFT MOTOR)
// a motor lead: soldered to its terminal, a female socket on the LEFT MOTOR pin `at` (1 or 2). Either way round works: swapped, it spins the other way
// a bot step: if cond, set D19, D21 (left motor) and D22, D23 (right motor); `els` runs otherwise
const BOT = (cond, a, b, c, d, els, more = []) => ['if', cond, [RC_W(19, a), RC_W(21, b), RC_W(22, c), RC_W(23, d), ...more], els]; // more: extra blocks after the motors
// a jumper from the twisted joint of lead n of both motors on one side (the 4WD chassis: two motors in parallel on one header)
const RJ = (n, color, col = 'motor_l') => ({ ...RM(n, color, col), pin: `join_${n}`, label: `joined lead ${n}` });
const RM = (n, color, col = 'motor_l') => ({ pin: `terminal_${n}`, label: `lead ${n}`, role: 'mot', col, at: n, color });
export const RC_MOTOR_HDR = { motor_l: 'LEFT MOTOR', motor_r: 'RIGHT MOTOR' }, RC_MOTOR_NO = { motor_l: 1, motor_r: 2 }; // the board's two motor headers, as printed
/** Project 3's car parts (2 LDRs, buzzer, twisted motor pairs); Project 6 adds the ultrasonic */
const LIGHT_CAR = [{ id: 'ldr_mod', model: 'ldr_mod', name: 'Right LDR', lamp: 'Right lamp', car: [95, 40, 180], route: [[52, 30], [52, -44], [-10, -44], [-10, -44, 44]], pinDir: [1, 0, 0], anchor: 'anchor_ldr_mod_ldr', pins: { do: 35 },
      jumpers: [RW('do', 'DO', 'sig', 'd35', 'in', YELLOW), RW('gnd', 'GND', 'gnd', 'd35', undefined, BLACK), RW('vcc', 'VCC', '5v', 'd35', undefined, RED)] },
    { id: 'ldr_mod', model: 'ldr_mod', name: 'Left LDR', lamp: 'Left lamp', car: [95, -40, 180], route: [[10, -45, 44]], pinDir: [1, 0, 0], anchor: 'anchor_ldr_mod_ldr', pins: { do: 34 },
      jumpers: [RW('do', 'DO', 'sig', 'd34', 'in', ORANGE), RW('gnd', 'GND', 'gnd', 'd34', undefined, BLACK), RW('vcc', 'VCC', '5v', 'd34', undefined, RED)] },
    { id: 'buzzer_12mm', model: 'buzzer_12mm', name: 'Buzzer', car: [-62, 24, 0], buzz: true, low: true, pinDir: [1, 0, 0], anchor: 'anchor_buzzer_12mm_body', pins: { neg: 4 },
      jumpers: [RW('neg', '− (short leg)', 'sig', 'd4', 'out', BLACK), RW('pos', '+ (long leg)', '5v', 'd4', undefined, RED)] },
    { id: 'tt_motor', model: 'tt_motor', name: 'Left motors', motor: 'left', beside: 'motor_l', onCar: 'rl', pair: 'fl', wheels: ['fl', 'rl'], solder: true, pins: { 1: 19, 2: 21 }, jumpers: [RJ(1, PURPLE), RJ(2, PINK)] },
    { id: 'tt_motor', model: 'tt_motor', name: 'Right motors', motor: 'right', beside: 'motor_r', onCar: 'rr', pair: 'fr', wheels: ['fr', 'rr'], solder: true, pins: { 1: 23, 2: 22 }, jumpers: [RJ(1, PURPLE, 'motor_r'), RJ(2, PINK, 'motor_r')] }];
export const RC_LESSONS = [
  { id: 'rc-blink', rcLesson: true, cardTitle: 'Project 1 · LED blinking', thumb: 'leds', heading: 'Project 1: LED Blinking with ESP32',
    lede: 'Design a simple LED blinking circuit using the ESP32 and control it through block-based coding. The program turns pin 4 on, waits, turns it off, waits, and repeats for ever.',
    features: ['Parts: ESP32 board, 1 LED, 2 jumper wires', 'Yellow wire: LED long leg (+) → D4, the signal pin', 'Black wire: LED short leg (−) → GND, the middle pin of the D4 row',
      '"set digital pin 4 HIGH" turns the LED on, "LOW" turns it off, and "wait" pauses'],
    observation: 'The LED turns on for 1 second, then off for 1 second, again and again.',
    know: ['The long leg is + (the anode). It goes to the signal pin, D4', 'The short leg is − (the cathode). It goes to GND',
      'The rim of the LED has a small flat edge on the − side, so you can tell even if the legs are cut',
      'Current flows only one way, from + to −. Put the LED in backwards and it stays dark'],
    pinout: [['D4 · signal (inner pin)', 'LED long leg (+), yellow wire'], ['D4 row · GND (middle pin)', 'LED short leg (−), black wire']],
    specs: [['Output pin', 'GPIO 4 (D4)'], ['HIGH', '3.3 V: LED on'], ['LOW', '0 V: LED off'], ['On time', '1 s'], ['Off time', '1 s']],
    kit: [{ id: 'led', model: 'leds', name: 'Yellow LED', keep: 'leds_yellow', pinDir: [1, 0, 0], legs: true, glow: 'leds_yellow', glowHex: 0xffc21a, pins: { 3: 4 },
      jumpers: [RW('yellow_anode', 'long leg (+)', 'sig', 'd4', 'out', YELLOW), RW('yellow_cathode', 'short leg (−)', 'gnd', 'd4', undefined, BLACK)] }],
    blocks: { notes: ['Project 1: LED Blinking with ESP32', 'D4: yellow LED (long leg on the D4 signal pin, short leg on GND)'],
      setup: [['mode', 4, 'output']], loop: [RC_W(4, 1), RC_WAIT(1), RC_W(4, 0), RC_WAIT(1)] } },
  { id: 'rc-led-motor', rcLesson: true, cardTitle: 'Project 2 · LEDs and motor', thumb: 'tt_motor', heading: 'Project 2: LED and Motor Actions with ESP32',
    lede: 'Design a circuit that controls two LEDs and a motor through block-based coding. The motor on LEFT MOTOR (Motor 1) turns forwards, stops and turns backwards, and the LEDs show which way: red for forwards, yellow for backwards.',
    features: ['Parts: ESP32 board, 2 LEDs, a DC motor, jumper wires', 'LED 1 (red): long leg (+) → D2, short leg (−) → GND', 'LED 2 (yellow): long leg (+) → D4, short leg (−) → GND',
      'Motor: its two leads → the LEFT MOTOR (Motor 1) pins', 'Forwards: D19 HIGH, D21 LOW · Backwards: D19 LOW, D21 HIGH · Stop: both LOW'],
    observation: 'The motor turns forwards for 2 seconds with the red LED on, stops for 1 second, turns backwards for 2 seconds with the yellow LED on, stops, and repeats.',
    knowTitle: 'Know your parts',
    know: ['Each LED: the long leg is + (anode) and goes to its signal pin, the short leg is − (cathode) and goes to GND',
      'A motor needs far more current than an ESP32 pin can give, so it never goes on a pin column. The L293D chip drives LEFT MOTOR for it',
      'D19 and D21 steer LEFT MOTOR: one HIGH and one LOW turns it, and swapping them turns it the other way. Both LOW stops it',
      'Swap the motor\'s two leads and forwards becomes backwards'],
    pinout: [['D2 · signal (inner pin)', 'LED 1 long leg (+), red wire'], ['D2 row · GND (middle pin)', 'LED 1 short leg (−), black wire'],
      ['D4 · signal (inner pin)', 'LED 2 long leg (+), yellow wire'], ['D4 row · GND (middle pin)', 'LED 2 short leg (−), black wire'], ['LEFT MOTOR (Motor 1)', 'the motor\'s two leads, red and yellow']],
    specs: [['LED pins', 'GPIO 2 (D2), GPIO 4 (D4)'], ['Motor driver', 'L293D, LEFT MOTOR (D19, D21)'], ['Forwards', 'D19 HIGH, D21 LOW, red LED on'], ['Backwards', 'D19 LOW, D21 HIGH, yellow LED on'], ['Stop', 'D19 LOW, D21 LOW, LEDs off'], ['Times', '2 s run, 1 s stop']],
    kit: [{ id: 'led', model: 'leds', name: 'Red LED', keep: 'leds_red', pinDir: [1, 0, 0], legs: true, glow: 'leds_red', glowHex: 0xff3020, pins: { 3: 2 },
      jumpers: [RW('red_anode', 'long leg (+)', 'sig', 'd2', 'out', RED), RW('red_cathode', 'short leg (−)', 'gnd', 'd2', undefined, BLACK)] },
    { id: 'led', model: 'leds', name: 'Yellow LED', keep: 'leds_yellow', pinDir: [1, 0, 0], legs: true, glow: 'leds_yellow', glowHex: 0xffc21a, pins: { 3: 4 },
      jumpers: [RW('yellow_anode', 'long leg (+)', 'sig', 'd4', 'out', YELLOW), RW('yellow_cathode', 'short leg (−)', 'gnd', 'd4', undefined, BLACK)] },
    { id: 'tt_motor', model: 'tt_motor', name: 'DC motor', motor: 'left', beside: 'motor_l', solder: true, pins: { 1: 19, 2: 21 }, jumpers: [RM(1, RED), RM(2, YELLOW)] }],
    // one step per direction: [motor IN1 D19, motor IN2 D21, red LED D2, yellow LED D4], then wait
    blocks: { notes: ['Project 2: LED and Motor Actions with ESP32', 'D2: red LED (forwards)    D4: yellow LED (backwards)', 'D19, D21: L293D inputs for LEFT MOTOR (Motor 1)', '  D19 HIGH, D21 LOW = forwards    D19 LOW, D21 HIGH = backwards    both LOW = stop'],
      setup: [['mode', 2, 'output'], ['mode', 4, 'output'], ['mode', 19, 'output'], ['mode', 21, 'output']],
      loop: [...[[1, 0, 1, 0, 2], [0, 0, 0, 0, 1], [0, 1, 0, 1, 2], [0, 0, 0, 0, 1]].flatMap(([a, b, r, y, t]) => [RC_W(19, a), RC_W(21, b), RC_W(2, r), RC_W(4, y), RC_WAIT(t)])] } },
  { id: 'rc-distance', rcLesson: true, cardTitle: 'Project 3 · Distance meter', thumb: 'hcsr04', heading: 'Project 3: Digital Distance Meter',
    lede: 'Build a Digital Distance Meter with an HC-SR04 ultrasonic sensor and three LEDs on the ESP32 board. The closer something comes, the further along the LEDs it lights: blue, then yellow, then red.',
    features: ['Parts: ESP32 board, HC-SR04 ultrasonic sensor, 3 LEDs, jumper wires', 'LEDs: red long leg → D4, yellow → D5, blue → D14; every short leg → GND',
      'HC-SR04: VCC → +5V, TRIG → D12, ECHO → D13, GND → GND', 'Under 5 cm: red · under 10 cm: yellow · under 15 cm: blue · further: all off'],
    observation: 'Drag the car or box towards the sensor: blue lights under 15 cm, yellow under 10 cm and red under 5 cm. Further than 15 cm, all three are off.',
    knowTitle: 'Know your parts',
    know: ['The HC-SR04\'s T speaker sends a short burst of ultrasound; the R microphone hears the echo bounce back',
      'TRIG starts a ping; ECHO stays HIGH for as long as the sound takes to go there and back. Distance = that time × the speed of sound ÷ 2',
      'It needs 4 wires: VCC to +5V and GND to GND power it, TRIG and ECHO go to two signal pins',
      'Each LED: long leg (+) to its signal pin, short leg (−) to GND'],
    params: [{ key: 'cm', label: 'Distance', min: 2, max: 40, step: 1, unit: 'cm', value: 8 }],
    pinout: [['D4 · signal', 'red LED long leg (+), red wire'], ['D5 · signal', 'yellow LED long leg (+), yellow wire'], ['D14 · signal', 'blue LED long leg (+), blue wire'],
      ['D12 · signal', 'HC-SR04 TRIG, orange wire'], ['D13 · signal', 'HC-SR04 ECHO, pink wire'], ['+5V (outer pin)', 'HC-SR04 VCC, blue wire'], ['GND (middle pins)', 'every LED short leg and HC-SR04 GND, black wires']],
    specs: [['Sensor', 'HC-SR04, 2 to 400 cm'], ['TRIG / ECHO', 'D12 / D13'], ['Red LED (D4)', 'under 5 cm'], ['Yellow LED (D5)', '5 to 10 cm'], ['Blue LED (D14)', '10 to 15 cm'], ['Reading', 'about 10 times a second']],
    // the three LEDs in a row on one side, like a meter: red (nearest) by the board, then yellow, then blue; `side: 1` brings blue over from D14's side
    kit: [{ id: 'led', model: 'leds', name: 'Red LED', keep: 'leds_red', pinDir: [1, 0, 0], legs: true, meaning: 'under 5 cm', glow: 'leds_red', glowHex: 0xff3020, pins: { 3: 4 },
      jumpers: [RW('red_anode', 'long leg (+)', 'sig', 'd4', 'out', RED), RW('red_cathode', 'short leg (−)', 'gnd', 'd4', undefined, BLACK)] },
    { id: 'led', model: 'leds', name: 'Yellow LED', keep: 'leds_yellow', pinDir: [1, 0, 0], legs: true, meaning: '5 to 10 cm', glow: 'leds_yellow', glowHex: 0xffc21a, pins: { 3: 5 },
      jumpers: [RW('yellow_anode', 'long leg (+)', 'sig', 'd5', 'out', YELLOW), RW('yellow_cathode', 'short leg (−)', 'gnd', 'd5', undefined, BLACK)] },
    { id: 'led', model: 'leds', name: 'Blue LED', keep: 'leds_blue', pinDir: [1, 0, 0], legs: true, side: 1, meaning: '10 to 15 cm', glow: 'leds_blue', glowHex: 0x3a7bff, pins: { 3: 14 },
      jumpers: [RW('blue_anode', 'long leg (+)', 'sig', 'd14', 'out', BLUE), RW('blue_cathode', 'short leg (−)', 'gnd', 'd14', undefined, BLACK)] },
    { id: 'hcsr04', model: 'hcsr04', name: 'Ultrasonic sensor', stand: 11, pinDir: [0, 0, 1], sonar: true, pins: { 1: 12, 2: 13 },
      jumpers: [RW('vcc', 'VCC', '5v', 'd13', undefined, BLUE), RW('trig', 'TRIG', 'sig', 'd12', 'out', ORANGE), RW('echo', 'ECHO', 'sig', 'd13', 'in', PINK), RW('gnd', 'GND', 'gnd', 'd12', undefined, BLACK)] }],
    // one LED at a time (if … else if …): no echo first, then the nearest band, so exactly one lights
    blocks: { notes: ['Project 3: Digital Distance Meter', 'HC-SR04: TRIG on D12, ECHO on D13, VCC on +5V, GND on GND', 'LEDs: red D4 (under 5 cm), yellow D5 (under 10 cm), blue D14 (under 15 cm)'],
      setup: [['mode', 12, 'output'], ['mode', 13, 'input'], ['mode', 4, 'output'], ['mode', 5, 'output'], ['mode', 14, 'output']],
      loop: [['setDist', 'distance', 12, 13], [...DIST(0, 0, 0, 0, ['var', 'distance', '=', 0]), [[...DIST(5, 1, 0, 0), [[...DIST(10, 0, 1, 0), [[...DIST(15, 0, 0, 1), [RC_W(4, 0), RC_W(5, 0), RC_W(14, 0)]]]]]]]], RC_WAIT(0.1)] } }, // 0 = no echo: nothing in range, all off
  { id: 'rc-ldr', rcLesson: true, cardTitle: 'Project 4 · Light detector', thumb: 'ldr_mod', heading: 'Project 4: Light Presence Detector',
    lede: 'Build a light detection system with an LDR (Light Dependent Resistor) sensor module and an LED on the ESP32 board. The LED lights up in the dark and turns off in the light.',
    features: ['Parts: ESP32 board, LDR sensor module, 1 LED, jumper wires', 'LDR module: DO → D34 (yellow), GND → GND (black), VCC → +5V (red)', 'LED: long leg (+) → D4, short leg (−) → GND',
      '"if read digital pin IO34 = 1" means "if it is dark" (DO is HIGH in the dark): then the LED on D4 goes HIGH, otherwise LOW',
      'On the real kit: switch the kit OFF before uploading, unplug the USB cable after uploading, then switch it ON and watch'],
    observation: 'The LED turns ON in darkness and OFF in light. Switch the desk lamp off, drag it away or turn the room light down to make it dark.',
    knowTitle: 'Know your parts',
    know: ['An LDR\'s resistance drops as light gets brighter, and rises in the dark',
      'The module\'s LM393 comparator turns that into a digital signal on DO: LOW (0) in bright light, HIGH (1) in the dark',
      'The blue trimmer sets how dark counts as dark; the green DO LED on the module lights in bright light (DO LOW)',
      'D34 is an input-only pin: perfect for reading a sensor, it can\'t drive an LED',
      'The LED: long leg (+) to its signal pin, short leg (−) to GND'],
    params: [{ key: 'light', label: 'Room light', min: 0, max: 100, step: 1, unit: '%', value: 20 }], // + the desk lamp to drag or switch off
    pinout: [['D34 · signal (inner pin)', 'LDR module DO, yellow wire'], ['D34 row · GND (middle pin)', 'LDR module GND, black wire'], ['D34 row · +5V (outer pin)', 'LDR module VCC, red wire'],
      ['D4 · signal (inner pin)', 'LED long leg (+), yellow wire'], ['D4 row · GND (middle pin)', 'LED short leg (−), black wire']],
    specs: [['Sensor', 'LDR module, digital output (DO)'], ['Input pin', 'GPIO 34 (D34), input only'], ['Bright', 'DO reads 0 (LOW): LED off'], ['Dark', 'DO reads 1 (HIGH): LED on'], ['Output pin', 'GPIO 4 (D4)']],
    kit: [{ id: 'led', model: 'leds', name: 'Yellow LED', keep: 'leds_yellow', pinDir: [1, 0, 0], legs: true, glow: 'leds_yellow', glowHex: 0xffc21a, pins: { 3: 4 },
      jumpers: [RW('yellow_anode', 'long leg (+)', 'sig', 'd4', 'out', YELLOW), RW('yellow_cathode', 'short leg (−)', 'gnd', 'd4', undefined, BLACK)] },
    // the market 3-pin LM393 LDR module (ldr_mod): its right-angle pins point along its +x; `near` lays it off its column's edge, pins towards the board
    { id: 'ldr_mod', model: 'ldr_mod', name: 'LDR sensor', near: true, pinDir: [1, 0, 0], anchor: 'anchor_ldr_mod_ldr', pins: { do: 34 },
      jumpers: [RW('do', 'DO', 'sig', 'd34', 'in', YELLOW), RW('gnd', 'GND', 'gnd', 'd34', undefined, BLACK), RW('vcc', 'VCC', '5v', 'd34', undefined, RED)] }],
    // the real module: DO LOW when brighter than the trimmer level, HIGH in the dark (sellers' docs), so "dark" is DO = 1
    blocks: { notes: ['Project 4: Light Presence Detector', 'LDR module: DO on D34 (0 = bright, 1 = dark), VCC on +5V, GND on GND', 'D4: LED (on in the dark, off in the light)'],
      setup: [['mode', 34, 'input'], ['mode', 4, 'output']], loop: [['if', ['read', 34, 1], [RC_W(4, 1)], [RC_W(4, 0)]]] } },
  { id: 'rc-ir', rcLesson: true, cardTitle: 'Project 5 · Motion detector', thumb: 'fc51', heading: 'Project 5: Motion Detection',
    lede: 'Build a motion detection system with an IR (infrared) sensor module and an LED on the ESP32 board. The LED lights up when something comes close to the sensor.',
    features: ['Parts: ESP32 board, IR sensor module (FC-51), 1 LED, jumper wires', 'IR sensor: OUT → D34 (yellow), GND → GND (black), VCC → +5V (red)', 'LED: long leg (+) → D4, short leg (−) → GND',
      '"if read digital pin IO34 = 0" means "if something is in front" (OUT goes LOW when the sensor sees it): then the LED on D4 goes HIGH, otherwise LOW',
      'On the real kit: switch the kit OFF before uploading, unplug the USB cable after uploading, then switch it ON and watch'],
    observation: 'The LED turns ON when the IR sensor sees something in front of it and OFF when nothing is there. Drag the hand closer or further, or use the Hand distance slider.',
    knowTitle: 'Know your parts',
    know: ['The clear IR LED shines invisible infrared light forward all the time',
      'When something comes close, the light bounces back into the black photodiode next to it',
      'The LM393 comparator then pulls OUT LOW (0) and the green obstacle LED on the module lights; with nothing in front OUT stays HIGH (1)',
      'The blue trimmer sets how far it sees (about 2 to 30 cm); white things are seen from further away than black ones',
      'D34 is an input-only pin: perfect for reading a sensor, it can\'t drive an LED'],
    params: [{ key: 'ircm', label: 'Hand distance', min: 1, max: 30, step: 1, unit: 'cm', value: 20 }], // + the hand (or a card) to drag
    pinout: [['D34 · signal (inner pin)', 'IR sensor OUT, yellow wire'], ['D34 row · GND (middle pin)', 'IR sensor GND, black wire'], ['D34 row · +5V (outer pin)', 'IR sensor VCC, red wire'],
      ['D4 · signal (inner pin)', 'LED long leg (+), yellow wire'], ['D4 row · GND (middle pin)', 'LED short leg (−), black wire']],
    specs: [['Sensor', 'FC-51 IR obstacle sensor, digital output (OUT)'], ['Input pin', 'GPIO 34 (D34), input only'], ['Something in front', 'OUT reads 0 (LOW): LED on'], ['Nothing in front', 'OUT reads 1 (HIGH): LED off'], ['Output pin', 'GPIO 4 (D4)']],
    kit: [{ id: 'led', model: 'leds', name: 'Yellow LED', keep: 'leds_yellow', pinDir: [1, 0, 0], legs: true, glow: 'leds_yellow', glowHex: 0xffc21a, pins: { 3: 4 },
      jumpers: [RW('yellow_anode', 'long leg (+)', 'sig', 'd4', 'out', YELLOW), RW('yellow_cathode', 'short leg (−)', 'gnd', 'd4', undefined, BLACK)] },
    // FC-51: right-angle pins along its +x like the LDR module; `near` lays it off its column's edge, pins towards the board, IR LEDs looking away (book p. 130)
    { id: 'fc51', model: 'fc51', name: 'IR sensor', near: true, pinDir: [1, 0, 0], anchor: 'anchor_fc51_ir_led', pins: { out: 34 },
      jumpers: [RW('out', 'OUT', 'sig', 'd34', 'in', YELLOW), RW('gnd', 'GND', 'gnd', 'd34', undefined, BLACK), RW('vcc', 'VCC', '5v', 'd34', undefined, RED)] }],
    // the real FC-51: OUT LOW while it sees something (sellers' docs), so "something in front" is OUT = 0; the book (p. 129) says HIGH
    blocks: { notes: ['Project 5: Motion Detection', 'IR sensor: OUT on D34 (0 = something in front, 1 = nothing), VCC on +5V, GND on GND', 'D4: LED (on when something is close)'],
      setup: [['mode', 34, 'input'], ['mode', 4, 'output']], loop: [['if', ['read', 34, 0], [RC_W(4, 1)], [RC_W(4, 0)]]] } },
  // Level 2 (book: 2, ids rc2-…): its own shelf book, lessons and Build list
  { id: 'rc2-object', book: 2, rcLesson: true, cardTitle: 'Project 1 · Object detector', thumb: 'hcsr04', heading: 'Project 1: Object Detector',
    lede: 'Build an Object Detection System with an HC-SR04 ultrasonic sensor, an LED, a buzzer and the ESP32 board. When an object comes within 10 cm, the LED lights up and the buzzer sounds an alert.',
    features: ['Parts: ESP32 board, HC-SR04 ultrasonic sensor, 1 LED, a buzzer (for a sound alert), jumper wires',
      'HC-SR04: VCC → +5V (purple), TRIG → D13 (pink), ECHO → D12 (orange), GND → GND (black)', 'LED: long leg (+) → D4 (red wire), short leg (−) → GND (black wire)',
      'Buzzer: + (long leg) → D5 (red wire), − → GND (black wire)', 'Object within 10 cm: LED and buzzer ON · further away: both OFF',
      'On the real kit: switch the kit OFF before uploading, unplug the USB cable after uploading, then switch it ON and watch'],
    observation: 'The LED turns ON and the buzzer beeps when an object is detected within 10 cm. When the object moves further away, both turn OFF.',
    tryIt: 'Drag the car or box towards the sensor (or move the Distance slider below 10 cm): the LED lights and the buzzer beeps. Move it away and both stop.',
    knowTitle: 'Know your parts',
    know: ['The HC-SR04\'s T speaker sends a short burst of ultrasound; the R microphone hears the echo bounce back',
      'TRIG starts a ping; ECHO stays HIGH for as long as the sound takes to go there and back. Distance = that time × the speed of sound ÷ 2',
      '"distance > 0 and distance < 10" means "something within 10 cm". A reading of 0 means no echo came back, so nothing is there',
      'The buzzer is active: it has its own oscillator, so + HIGH makes it beep by itself. Its long leg is +',
      'The LED: long leg (+) to its signal pin, short leg (−) to GND'],
    params: [{ key: 'cm', label: 'Distance', min: 2, max: 40, step: 1, unit: 'cm', value: 20 }],
    pinout: [['D13 · signal', 'HC-SR04 TRIG, pink wire'], ['D12 · signal', 'HC-SR04 ECHO, orange wire'], ['+5V (outer pin)', 'HC-SR04 VCC, purple wire'],
      ['D4 · signal', 'LED long leg (+), red wire'], ['D5 · signal', 'buzzer + (long leg), red wire'], ['GND (middle pins)', 'LED −, buzzer − and HC-SR04 GND, black wires']],
    specs: [['Sensor', 'HC-SR04, 2 to 400 cm'], ['TRIG / ECHO', 'D13 / D12'], ['LED (D4)', 'ON within 10 cm'], ['Buzzer (D5)', 'beeps within 10 cm'], ['Reading', 'about 10 times a second']],
    kit: [{ id: 'led', model: 'leds', name: 'Red LED', keep: 'leds_red', pinDir: [1, 0, 0], legs: true, glow: 'leds_red', glowHex: 0xff3020, pins: { 3: 4 },
      jumpers: [RW('red_anode', 'long leg (+)', 'sig', 'd4', 'out', RED), RW('red_cathode', 'short leg (−)', 'gnd', 'd4', undefined, BLACK)] },
    // a bare 2-leg active buzzer, left of the board level with D5 as the diagram draws it, legs towards the board
    { id: 'buzzer_12mm', model: 'buzzer_12mm', name: 'Buzzer', end: true, buzz: true, pinDir: [1, 0, 0], anchor: 'anchor_buzzer_12mm_body', pins: { pos: 5 },
      jumpers: [RW('pos', '+ (long leg)', 'sig', 'd5', 'out', RED), RW('neg', '− (short leg)', 'gnd', 'd5', undefined, BLACK)] },
    { id: 'hcsr04', model: 'hcsr04', name: 'Ultrasonic sensor', stand: 11, pinDir: [0, 0, 1], sonar: true, pins: { 1: 13, 2: 12 },
      jumpers: [RW('vcc', 'VCC', '5v', 'd13', undefined, PURPLE), RW('trig', 'TRIG', 'sig', 'd13', 'out', PINK), RW('echo', 'ECHO', 'sig', 'd12', 'in', ORANGE), RW('gnd', 'GND', 'gnd', 'd12', undefined, BLACK)] }],
    blocks: { notes: ['Level 2 · Project 1: Object Detector', 'HC-SR04: TRIG on D13, ECHO on D12, VCC on +5V, GND on GND', 'D4: LED    D5: buzzer (both on when an object is within 10 cm)'],
      setup: [['mode', 13, 'output'], ['mode', 12, 'input'], ['mode', 4, 'output'], ['mode', 5, 'output']],
      loop: [['setDist', 'distance', 13, 12], ['if', ['and', ['var', 'distance', '>', 0], ['var', 'distance', '<', 10]], [RC_W(4, 1), RC_W(5, 1)], [RC_W(4, 0), RC_W(5, 0)]], RC_WAIT(0.1)] } }, // 0 = no echo: nothing there
  { id: 'rc2-light-bot', book: 2, rcLesson: true, cardTitle: 'Project 2 · Light detecting bot', thumb: 'ldr_mod', heading: 'Project 2: Light Detecting Bot',
    lede: 'Build a Light-Detecting Bot with two DC gear motors, the ESP32 board and two LDR (Light Dependent Resistor) sensor modules. The bot follows light: it drives towards it, turns towards the side that sees it, and turns on the spot to search when it is dark all round.',
    features: ['Parts: ESP32 board, 2 LDR sensor modules, 2 DC gear motors, the motor driver on the Robo Coders board (L293D), jumper wires',
      'Right LDR: DO → D13 (yellow) · Left LDR: DO → D12 (orange) · each GND → GND (black), VCC → +5V (red)',
      'Left motor: its two leads → the Left Motor pins (D19, D21) · Right motor: its two leads → the Right Motor pins (D22, D23)',
      'Light on both: forwards · light on the right only: turn right · light on the left only: turn left · dark on both: turn on the spot to search',
      'On the real kit: switch the kit OFF before uploading, unplug the USB cable after uploading, then switch it ON and watch'],
    observation: 'With both lamps on, both motors turn forwards. Switch off the left lamp and only the left motor turns, so the bot turns right towards the light; switch off the right lamp instead and it turns left. With both lamps off, the motors turn opposite ways: the bot spins on the spot looking for light.',
    tryIt: 'Click a lamp to switch it off (or drag it away): the bot turns towards the lamp that is still on. Switch both off and it spins on the spot to search.',
    knowTitle: 'Know your parts',
    know: ['An LDR\'s resistance drops as light gets brighter; each module\'s LM393 turns that into DO: LOW (0) in the light, HIGH (1) in the dark',
      'Two sensors tell the bot where the light is: both see it → it is ahead; only one sees it → it is on that side',
      'A motor never goes on an ESP32 pin: the L293D chip on the board drives the Left Motor and Right Motor pins for it',
      'Left motor forwards: D19 HIGH, D21 LOW. Right motor forwards: D22 HIGH, D23 LOW. Both pins LOW stops a motor',
      'To turn, one motor runs and the other stops; to spin on the spot, the two run opposite ways'],
    params: [{ key: 'light', label: 'Room light', min: 0, max: 100, step: 1, unit: '%', value: 20 }], // + a desk lamp on each LDR to drag or switch off
    pinout: [['D13 · signal (inner pin)', 'right LDR module DO, yellow wire'], ['D12 · signal (inner pin)', 'left LDR module DO, orange wire'], ['GND (middle pins)', 'both LDR modules GND, black wires'], ['+5V (outer pins)', 'both LDR modules VCC, red wires'],
      ['Left Motor (Motor 1)', 'left motor\'s two leads, purple and pink'], ['Right Motor (Motor 2)', 'right motor\'s two leads, purple and pink']],
    specs: [['Sensors', '2 LDR modules, DO on D13 (right) and D12 (left)'], ['Both light (0, 0)', 'forwards: D19 HIGH, D21 LOW, D22 HIGH, D23 LOW'], ['Right light only', 'turn right: left motor on, right motor stopped'],
      ['Left light only', 'turn left: right motor on, left motor stopped'], ['Both dark (1, 1)', 'spin to search: left motor backwards, right motor forwards']],
    // the two sensors side by side in one row off the D13/D12 edge (shift: mm along the edge), each with its own desk lamp
    kit: [{ id: 'ldr_mod', model: 'ldr_mod', name: 'Right LDR', lamp: 'Right lamp', near: true, row: 0, shift: 15, pinDir: [1, 0, 0], anchor: 'anchor_ldr_mod_ldr', pins: { do: 13 },
      jumpers: [RW('do', 'DO', 'sig', 'd13', 'in', YELLOW), RW('gnd', 'GND', 'gnd', 'd13', undefined, BLACK), RW('vcc', 'VCC', '5v', 'd13', undefined, RED)] },
    { id: 'ldr_mod', model: 'ldr_mod', name: 'Left LDR', lamp: 'Left lamp', near: true, row: 0, shift: 47, pinDir: [1, 0, 0], anchor: 'anchor_ldr_mod_ldr', pins: { do: 12 },
      jumpers: [RW('do', 'DO', 'sig', 'd12', 'in', ORANGE), RW('gnd', 'GND', 'gnd', 'd12', undefined, BLACK), RW('vcc', 'VCC', '5v', 'd12', undefined, RED)] },
    { id: 'tt_motor', model: 'tt_motor', name: 'Left motor', motor: 'left', beside: 'motor_l', shift: -26, solder: true, pins: { 1: 19, 2: 21 }, jumpers: [RM(1, PURPLE), RM(2, PINK)] },
    { id: 'tt_motor', model: 'tt_motor', name: 'Right motor', motor: 'right', beside: 'motor_r', solder: true, pins: { 1: 23, 2: 22 }, jumpers: [RM(1, PURPLE, 'motor_r'), RM(2, PINK, 'motor_r')] }],
    // our own take on the book's sample: the real module reads 0 in the light, and one if … else if chain so exactly one case runs
    blocks: { notes: ['Level 2 · Project 2: Light Detecting Bot', 'LDR modules: right DO on D13, left DO on D12 (0 = light, 1 = dark)', 'Left motor: D19, D21 (HIGH, LOW = forwards)    Right motor: D22, D23 (HIGH, LOW = forwards)'],
      setup: [['mode', 19, 'output'], ['mode', 21, 'output'], ['mode', 22, 'output'], ['mode', 23, 'output'], ['mode', 13, 'input'], ['mode', 12, 'input']],
      loop: [BOT(['and', ['read', 13, 0], ['read', 12, 0]], 1, 0, 1, 0, [BOT(['and', ['read', 13, 0], ['read', 12, 1]], 1, 0, 0, 0, [BOT(['and', ['read', 13, 1], ['read', 12, 0]], 0, 0, 1, 0, [RC_W(19, 0), RC_W(21, 1), RC_W(22, 1), RC_W(23, 0)])])])] } },
  { id: 'rc2-light-follower', book: 2, rcLesson: true, car: true, dark: true, cardTitle: 'Project 3 · Light following robot', thumb: 'chassis', heading: 'Project 3: Control Robot Movement Based on Light',
    lede: 'Program a robot that follows light with two LDR sensors and two motor sides, built on the 4-wheel chassis. With light ahead it drives straight, with light to one side it turns that way, and in the dark it stops. A buzzer sounds while it sees light.',
    features: ['Parts: ESP32 board, the chassis with its BO motors and wheels, 2 LDR sensor modules, the active buzzer (optional), jumper wires; the motor driver (L293D) is on the board',
      'Left LDR: DO → D34 (orange) · Right LDR: DO → D35 (yellow) · each GND → GND (black), VCC → +5V (red)',
      'Buzzer: − (short leg) → D4, + (long leg) → +5V',
      'Motors, 4 BO motors: on each side, twist one wire of the front motor with one wire of the back motor and put a jumper on the joint → OUT1; the other two wires → OUT2. Left motors → Left Motor (D19, D21), right motors → Right Motor (D22, D23)',
      'Light on both: forwards · on the right only: turn right · on the left only: turn left · dark on both: stop',
      'On the real kit: switch the kit OFF before uploading, unplug the USB cable after uploading, then switch it ON and shine a torch'],
    observation: 'In the dark the robot sits still and quiet. Switch on both lamps (light straight ahead) and all four wheels turn forwards while the buzzer sounds. With only the left lamp on, just the right wheels turn, so the robot swings left towards the light; with only the right lamp on it swings right.',
    tryIt: 'The robot starts in the dark. Click a lamp and switch it on: the wheels on the other side turn, so the robot turns towards the light, and the buzzer sounds. Switch both on for straight ahead.',
    knowTitle: 'Know your parts',
    know: ['Each LDR module\'s DO is LOW (0) in the light and HIGH (1) in the dark: two of them tell the robot where the light is',
      'D34 and D35 are input-only pins: a good place for sensors',
      'The buzzer\'s + is on +5V and its − on D4, so it sounds when D4 is LOW and stays quiet when D4 is HIGH',
      'The two motors on one side are joined wire to wire (in parallel), so they always get the same signal and turn together',
      'To turn towards the light, the wheels on the far side run and the near side stops',
      'Both pins of a motor LOW stops it: in the dark the robot waits'],
    params: [{ key: 'light', label: 'Room light', min: 0, max: 100, step: 1, unit: '%', value: 20 }], // + a lamp in front of each LDR
    pinout: [['D34 · signal (inner pin)', 'left LDR module DO, orange wire'], ['D35 · signal (inner pin)', 'right LDR module DO, yellow wire'], ['GND (middle pins)', 'both LDR modules GND, black wires'], ['+5V (outer pins)', 'both LDR modules VCC and the buzzer\'s +, red wires'],
      ['D4 · signal (inner pin)', 'buzzer − (short leg), black wire'], ['Left Motor OUT1 / OUT2', 'left front + back motors, wires twisted in pairs: purple and pink jumpers'], ['Right Motor OUT1 / OUT2', 'right front + back motors, wires twisted in pairs: purple and pink jumpers']],
    specs: [['Sensors', '2 LDR modules, DO on D34 (left) and D35 (right)'], ['Light ahead (0, 0)', 'forwards: D19 HIGH, D21 LOW, D22 HIGH, D23 LOW; buzzer on'], ['Light on the right', 'turn right: left wheels on, right wheels stopped; buzzer on'],
      ['Light on the left', 'turn left: right wheels on, left wheels stopped; buzzer on'], ['Dark (1, 1)', 'stop: all motor pins LOW, buzzer off (D4 HIGH)']],
    // on the chassis's top deck (car: [x, z] mm from its centre, yaw°; front = +x, left = -z): the LDRs at the front corners looking forwards, the buzzer behind the board.
    // 4 BO motors: on each side, lead 1 of the front and back motors is twisted together and one jumper goes to OUT1, the same for lead 2 → OUT2 (user, 2026-12-13)
    // route: [x, z, h] mm from the deck centre (h above the deck, else lying on it). The left LDR's wires rise past the board's edge into D34 from the front;
    // the right LDR's run flat round the front of the board and up its left edge into D35 from behind, so nothing crosses the ESP32;
    // the side run stays 9 mm off the board's edge, clear of the front wheels' inner faces (z ≈ ±53)
    kit: LIGHT_CAR,
    // the book's four ifs, in our style: the real module reads 0 in the light; one if … else if chain; the buzzer sounds whenever light is seen
    blocks: { notes: ['Level 2 · Project 3: Control Robot Movement Based on Light', 'LDR modules: left DO on D34, right DO on D35 (0 = light, 1 = dark)', 'Buzzer: − on D4, + on +5V (LOW = sound)    Motors: Left D19, D21 · Right D22, D23 (HIGH, LOW = forwards)'],
      setup: [['mode', 19, 'output'], ['mode', 21, 'output'], ['mode', 22, 'output'], ['mode', 23, 'output'], ['mode', 4, 'output'], ['mode', 35, 'input'], ['mode', 34, 'input']],
      loop: [BOT(['and', ['read', 35, 0], ['read', 34, 0]], 1, 0, 1, 0, [BOT(['and', ['read', 35, 0], ['read', 34, 1]], 1, 0, 0, 0, [BOT(['and', ['read', 35, 1], ['read', 34, 0]], 0, 0, 1, 0,
        [RC_W(19, 0), RC_W(21, 0), RC_W(22, 0), RC_W(23, 0), RC_W(4, 1)], [RC_W(4, 0)])], [RC_W(4, 0)])], [RC_W(4, 0)])] } },
  // Level 2 · Project 4 (book pp. 126–128): the same 4WD car, no sensors. The book's code reads D13 and D12 and picks a move from the pair;
  // nothing is wired to them (the parts list has no sensor), so they float and read random HIGH/LOW: that is the "random" (our reading of the book, 2026-12-13)
  // TODO(book): confirm nothing is meant to be plugged into D12 / D13
  { id: 'rc2-random-bot', book: 2, rcLesson: true, car: true, floating: [13, 12], cardTitle: 'Project 4 · Random movement bot', thumb: 'chassis', heading: 'Project 4: Random Movement Bot',
    lede: 'Program a robot that wanders in random directions on the 4-wheel chassis. The ESP32 reads two inputs, D13 and D12, and the pair of values picks the move: forward, backward, turn right or turn left.',
    features: ['Parts: ESP32 board, the chassis with its 4 BO motors and wheels, jumper wires; the motor driver (L293D) is on the board',
      'Motors: on each side, twist one wire of the front motor with one wire of the back motor and put a jumper on the joint → OUT1; the other two wires → OUT2. Left motors → Left Motor (D19, D21), right motors → Right Motor (D22, D23)',
      'D13 and D12 are inputs with nothing plugged in: a floating input picks up electrical noise, so it reads HIGH or LOW at random',
      'D13 HIGH, D12 HIGH: forward · both LOW: backward · D13 HIGH, D12 LOW: turn right · D13 LOW, D12 HIGH: turn left',
      'On the real kit: switch the kit OFF before uploading, unplug the USB cable after uploading, then switch it ON and watch it explore'],
    observation: 'The robot never does the same thing for long: it drives forward, backs up, swings right or left, each time D13 and D12 change. Watch IO13 and IO12 in the pin panel flip on their own.',
    tryIt: 'Press Run and watch the pins: IO13 and IO12 flip between HIGH and LOW by themselves, and each pair of values sets the four motor pins.',
    knowTitle: 'Know your parts',
    know: ['An input pin with nothing connected is "floating": it is not held HIGH or LOW, so it reads whatever noise it picks up',
      'Two inputs give four combinations (HIGH HIGH, LOW LOW, HIGH LOW, LOW HIGH): one move for each',
      'Both motor pins of a side: HIGH, LOW turns it forwards; LOW, HIGH turns it backwards; both LOW stops it',
      'To turn right, the left wheels run and the right wheels stop; to turn left, the other way round',
      'The two motors on one side are joined wire to wire (in parallel), so they always turn together'],
    pinout: [['D13 · input', 'nothing plugged in (floating)'], ['D12 · input', 'nothing plugged in (floating)'],
      ['Left Motor OUT1 / OUT2', 'left front + back motors, wires twisted in pairs: purple and pink jumpers'], ['Right Motor OUT1 / OUT2', 'right front + back motors, wires twisted in pairs: purple and pink jumpers']],
    specs: [['Inputs', 'D13 and D12, floating (random HIGH / LOW)'], ['D13 HIGH, D12 HIGH', 'forward: D19 HIGH, D21 LOW, D22 HIGH, D23 LOW'], ['D13 LOW, D12 LOW', 'backward: D19 LOW, D21 HIGH, D22 LOW, D23 HIGH'],
      ['D13 HIGH, D12 LOW', 'turn right: left wheels on, right wheels stopped'], ['D13 LOW, D12 HIGH', 'turn left: right wheels on, left wheels stopped']],
    kit: [{ id: 'tt_motor', model: 'tt_motor', name: 'Left motors', motor: 'left', beside: 'motor_l', onCar: 'rl', pair: 'fl', wheels: ['fl', 'rl'], solder: true, pins: { 1: 19, 2: 21 }, jumpers: [RJ(1, PURPLE), RJ(2, PINK)] },
      { id: 'tt_motor', model: 'tt_motor', name: 'Right motors', motor: 'right', beside: 'motor_r', onCar: 'rr', pair: 'fr', wheels: ['fr', 'rr'], solder: true, pins: { 1: 23, 2: 22 }, jumpers: [RJ(1, PURPLE, 'motor_r'), RJ(2, PINK, 'motor_r')] }],
    // the book's four ifs, in our style: one if … else if chain (the last pair, D13 LOW and D12 HIGH, is the else)
    blocks: { notes: ['Level 2 · Project 4: Random Movement Bot', 'Inputs: D13 and D12, nothing plugged in (they float: random HIGH / LOW)', 'Motors: Left D19, D21 · Right D22, D23 (HIGH, LOW = forwards)'],
      setup: [['mode', 19, 'output'], ['mode', 21, 'output'], ['mode', 22, 'output'], ['mode', 23, 'output'], ['mode', 13, 'input'], ['mode', 12, 'input']],
      loop: [BOT(['and', ['read', 13, 1], ['read', 12, 1]], 1, 0, 1, 0, [BOT(['and', ['read', 13, 0], ['read', 12, 0]], 0, 1, 0, 1, [BOT(['and', ['read', 13, 1], ['read', 12, 0]], 1, 0, 0, 0,
        [RC_W(19, 0), RC_W(21, 0), RC_W(22, 1), RC_W(23, 0)])])])] } },
  // Level 2 · Project 5 (book pp. 131–133): Spiral Movement Bot. The book's printed code is Project 4's (it reads D13 / D12), which cannot draw a spiral;
  // the user chose a real spiral from on/off timing (2026-12-13): the left motors always run, the right motors pulse, and the straight part grows each round
  { id: 'rc2-spiral-bot', book: 2, rcLesson: true, car: true, cardTitle: 'Project 5 · Spiral movement bot', thumb: 'chassis', heading: 'Project 5: Spiral Movement Bot',
    lede: 'Program a robot that drives in a spiral with no sensors at all, on the 4-wheel chassis. The left motors run all the time; the right motors switch on and off. Each round the right motors stay on a little longer, so the robot turns less and the circles grow.',
    features: ['Parts: ESP32 board, the chassis with its 4 BO motors and wheels, jumper wires; the motor driver (L293D) is on the board',
      'Motors: on each side, twist one wire of the front motor with one wire of the back motor and put a jumper on the joint → OUT1; the other two wires → OUT2. Left motors → Left Motor (D19, D21), right motors → Right Motor (D22, D23)',
      'Both sides on: straight ahead · right side off: the robot curves to the right',
      'Each repeat block drives straight a little longer (0.1 s, 0.2 s … 0.5 s) between the same 0.4 s curves, so every loop is wider than the last',
      'On the real kit: switch the kit OFF before uploading, unplug the USB cable after uploading, then switch it ON on an open floor'],
    observation: 'The robot curls round in a tight circle, then each lap gets a little wider: a spiral growing outwards. After the widest lap it stops for 2 seconds and starts a new spiral.',
    tryIt: 'Press Run and watch the trail: tight circles first, then wider ones. Change the wait times in the repeat blocks to make the spiral tighter or looser.',
    knowTitle: 'Know your parts',
    know: ['When one side turns faster than the other, the robot curves: this is differential drive',
      'Switching a side on and off quickly makes it slower on average, like a dimmer made of time',
      'More time straight and the same time curving = a gentler turn = a wider circle',
      'Both motor pins of a side LOW stops it; HIGH, LOW turns it forwards',
      'The two motors on one side are joined wire to wire (in parallel), so they always turn together'],
    pinout: [['Left Motor OUT1 / OUT2', 'left front + back motors, wires twisted in pairs: purple and pink jumpers'], ['Right Motor OUT1 / OUT2', 'right front + back motors, wires twisted in pairs: purple and pink jumpers']],
    specs: [['Straight', 'D19 HIGH, D21 LOW, D22 HIGH, D23 LOW'], ['Curve right', 'D22 LOW: left wheels on, right wheels stopped, for 0.4 s'],
      ['Rounds', '5 repeat blocks of 10, straight for 0.1, 0.2, 0.3, 0.4 then 0.5 s'], ['End', 'all motor pins LOW, wait 2 s, start again']],
    kit: [{ id: 'tt_motor', model: 'tt_motor', name: 'Left motors', motor: 'left', beside: 'motor_l', onCar: 'rl', pair: 'fl', wheels: ['fl', 'rl'], solder: true, pins: { 1: 19, 2: 21 }, jumpers: [RJ(1, PURPLE), RJ(2, PINK)] },
      { id: 'tt_motor', model: 'tt_motor', name: 'Right motors', motor: 'right', beside: 'motor_r', onCar: 'rr', pair: 'fr', wheels: ['fr', 'rr'], solder: true, pins: { 1: 23, 2: 22 }, jumpers: [RJ(1, PURPLE, 'motor_r'), RJ(2, PINK, 'motor_r')] }],
    blocks: { notes: ['Level 2 · Project 5: Spiral Movement Bot', 'Left motors always forward; the right motors switch on and off', 'Each repeat drives straight a little longer, so the circles grow: a spiral'],
      setup: [['mode', 19, 'output'], ['mode', 21, 'output'], ['mode', 22, 'output'], ['mode', 23, 'output']],
      loop: [...[0.1, 0.2, 0.3, 0.4, 0.5].map((t) => ['repeat', 10, [RC_W(19, 1), RC_W(21, 0), RC_W(22, 1), RC_W(23, 0), RC_WAIT(t), RC_W(22, 0), RC_WAIT(0.4)]]),
        RC_W(19, 0), RC_W(21, 0), RC_W(22, 0), RC_W(23, 0), RC_WAIT(2)] } },
  // Level 2 · Project 6 (book pp. 136–137): Buzzer Alert with Obstacle Avoidance and Light Detection. No code page: built from the book's behaviour text (user, 2026-12-13).
  // Pins: the diagram's LDRs on D34 / D35 and buzzer on D4 (the text's "D4 and D5" contradicts it; the user chose the diagram); HC-SR04 Trig D12, Echo D13 as the text says.
  // Not in the book (user's choice): the buzzer sounds at an obstacle; light on one side turns towards it and dark stops, as in Project 3
  { id: 'rc2-buzzer-bot', book: 2, rcLesson: true, car: true, dark: true, cardTitle: 'Project 6 · Buzzer alert robot', thumb: 'chassis', heading: 'Project 6: Buzzer Alert with Obstacle Avoidance and Light Detection',
    lede: 'Program a robot that follows light and avoids obstacles, on the 4-wheel chassis. Two LDRs find the light, an ultrasonic sensor watches the path, and a buzzer sounds an alert when something is closer than 5 cm.',
    features: ['Parts: ESP32 board, HC-SR04 ultrasonic sensor, 2 LDR sensor modules, the active buzzer, the chassis with its BO motors and wheels, jumper wires; the motor driver (L293D) is on the board',
      'Ultrasonic: TRIG → D12, ECHO → D13, VCC → +5V, GND → GND',
      'Left LDR: DO → D34 · Right LDR: DO → D35 · Buzzer: − (short leg) → D4, + (long leg) → +5V',
      'Motors, 4 BO motors: on each side, twist one wire of the front motor with one wire of the back motor and put a jumper on the joint → OUT1; the other two wires → OUT2. Left motors → Left Motor (D19, D21), right motors → Right Motor (D22, D23)',
      'Path clear and light on both LDRs: forwards · obstacle within 5 cm: stop and beep, wait 1 s, turn right for 1 s, then carry on',
      'On the real kit: switch the kit OFF before uploading, unplug the USB cable after uploading, then switch it ON and shine a torch'],
    observation: 'With the torch ahead and nothing in the way, the robot drives towards the light. When it gets within 5 cm of a box or a wall it stops, the buzzer beeps, it waits a second, swings right for a second and then carries on following the light.',
    tryIt: 'Drag the torch behind a box. The robot drives towards the light, stops at the box with a beep, turns right and tries again.',
    knowTitle: 'Know your parts',
    know: ['The HC-SR04 sends a sound pulse from TRIG and times its echo on ECHO: the time gives the distance in cm',
      'Each LDR module\'s DO is LOW (0) in the light and HIGH (1) in the dark',
      'The buzzer\'s + is on +5V and its − on D4, so it sounds when D4 is LOW',
      'The obstacle check comes first: safety before following the light',
      'Turning right for 1 s points the robot away from the obstacle before it moves on'],
    pinout: [['D12 · signal (inner pin)', 'ultrasonic TRIG, purple wire'], ['D13 · signal (inner pin)', 'ultrasonic ECHO, yellow wire'], ['D34 · signal (inner pin)', 'left LDR module DO, orange wire'], ['D35 · signal (inner pin)', 'right LDR module DO, yellow wire'],
      ['GND (middle pins)', 'ultrasonic, LDR modules GND, black wires'], ['+5V (outer pins)', 'ultrasonic VCC, LDR modules VCC and the buzzer\'s +, red wires'], ['D4 · signal (inner pin)', 'buzzer − (short leg), black wire'],
      ['Left Motor OUT1 / OUT2', 'left front + back motors, wires twisted in pairs: purple and pink jumpers'], ['Right Motor OUT1 / OUT2', 'right front + back motors, wires twisted in pairs: purple and pink jumpers']],
    specs: [['Obstacle (under 5 cm)', 'stop, buzzer on (D4 LOW), wait 1 s, turn right 1 s, buzzer off'], ['Light ahead (0, 0)', 'forwards: D19 HIGH, D21 LOW, D22 HIGH, D23 LOW'],
      ['Light on the right', 'turn right: left wheels on, right wheels stopped'], ['Light on the left', 'turn left: right wheels on, left wheels stopped'], ['Dark (1, 1)', 'stop: all motor pins LOW']],
    params: [{ key: 'light', label: 'Room light', min: 0, max: 100, step: 1, unit: '%', value: 20 }, { key: 'cm', label: 'Distance', min: 2, max: 40, step: 1, unit: 'cm', value: 20 }], // + a lamp in front of each LDR
    kit: [{ id: 'hcsr04', model: 'hcsr04', name: 'Ultrasonic sensor', car: [112, 0, 0], stand: true, sonar: true, pinDir: [-1, 0, 0], pins: { 1: 12, 2: 13 },
      jumpers: [RW('vcc', 'VCC', '5v', 'd12', undefined, RED), RW('trig', 'TRIG', 'sig', 'd12', 'out', PURPLE), RW('echo', 'ECHO', 'sig', 'd13', 'in', YELLOW), RW('gnd', 'GND', 'gnd', 'd13', undefined, BLACK)] },
      // the LDRs out at the front corners (z ±62, not ±40) so the ultrasonic between them, its toy car and the two lamps each get room
      ...LIGHT_CAR.map((m) => (m.model === 'ldr_mod' ? { ...m, car: [m.car[0], Math.sign(m.car[1]) * 62, m.car[2]] } : m))],
    blocks: { notes: ['Level 2 · Project 6: Buzzer alert robot', 'Ultrasonic: TRIG D12, ECHO D13 · LDRs: left D34, right D35 (0 = light) · Buzzer − on D4 (LOW = sound)', 'Motors: Left D19, D21 · Right D22, D23 (HIGH, LOW = forwards)'],
      setup: [['mode', 19, 'output'], ['mode', 21, 'output'], ['mode', 22, 'output'], ['mode', 23, 'output'], ['mode', 4, 'output'], ['mode', 12, 'output'], ['mode', 13, 'input'], ['mode', 35, 'input'], ['mode', 34, 'input']],
      loop: [['setDist', 'distance', 12, 13], RC_W(4, 1),
        ['if', ['and', ['var', 'distance', '>', 0], ['var', 'distance', '<', 5]],
          [RC_W(19, 0), RC_W(21, 0), RC_W(22, 0), RC_W(23, 0), RC_W(4, 0), RC_WAIT(1), RC_W(19, 1), RC_W(21, 0), RC_W(22, 0), RC_W(23, 0), RC_WAIT(1), RC_W(4, 1)],
          [BOT(['and', ['read', 35, 0], ['read', 34, 0]], 1, 0, 1, 0, [BOT(['and', ['read', 35, 0], ['read', 34, 1]], 1, 0, 0, 0, [BOT(['and', ['read', 35, 1], ['read', 34, 0]], 0, 0, 1, 0,
            [RC_W(19, 0), RC_W(21, 0), RC_W(22, 0), RC_W(23, 0)])])])]]] } },
];
const RC_AT = { sig: (w) => `${w.col.toUpperCase()} (inner pin)`, gnd: () => 'GND (middle pin)', '5v': () => '+5V (outer pin)', mot: (w) => `${RC_MOTOR_HDR[w.col]} pin ${w.at} (Motor ${RC_MOTOR_NO[w.col]})` };
/** one Steps line per jumper wire, in wiring order */
export const rcSteps = (l) => [...l.kit.flatMap((m) => m.jumpers.map((w) => `${m.name} ${w.label} → ${RC_AT[w.role](w)}.`)), 'Plug in the USB cable, upload, and press Run to watch it run.'];
