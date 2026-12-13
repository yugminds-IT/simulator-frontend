// Schematics for the parts that came without an image (public/schematics has the rest). Drawn from the parts' own notes in
// sensors.js, in the same style as ESP32_SCHEMATIC (.sch: 7px mono labels, dark lines, red supply rail).
// ponytail: block-level where the real circuit is unknown (HC-SR04 back side, SG90 inside); swap for EasyEDA exports when sent.

const R = (x, y, v) => (v ? `M${x} ${y}v5l-4 2.5 8 5-8 5 8 5-4 2.5v5` : `M${x} ${y}h5l2.5-4 5 8 5-8 5 8 2.5-4h5`); // resistor, 30 long
const D = (x, y, light) => `M${x - 5} ${y}h10l-5 8zM${x - 5} ${y + 8}h10M${x} ${y + 8}v2` // diode pointing down, anode at y
  + (light === 'out' ? `M${x + 6} ${y + 1}l5-4M${x + 6} ${y + 5}l5-4` : light === 'in' ? `M${x + 11} ${y - 3}l-5 4M${x + 11} ${y + 1}l-5 4` : '');
const G = (x, y) => `M${x} ${y}v5M${x - 5} ${y + 5}h10M${x - 3} ${y + 8}h6M${x - 1} ${y + 11}h2`; // ground
const t = (x, y, s, c = '') => `<text x="${x}" y="${y}"${c ? ` class="${c}"` : ''}>${s}</text>`;
const p = (d, c = '') => `<path d="${d}"${c ? ` class="${c}"` : ''}/>`;
const dot = (x, y) => `<circle cx="${x}" cy="${y}" r="1.6" class="j"/>`;
const box = (x, y, w, h, title) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3"/>${title ? t(x + 5, y + 11, title, 'b') : ''}`;
/** pin header: a box with its pins named inside, wires leave on the left (or right) at y0 + 10 + i * gap */
const hdr = (x, y, names, side = 'l', gap = 14) => box(x, y, 34, names.length * gap + 6)
  + names.map((n, i) => p(side === 'l' ? `M${x - 8} ${y + 10 + i * gap}h8` : `M${x + 34} ${y + 10 + i * gap}h8`) + t(x + 4, y + 12.5 + i * gap, n, 's')).join('');
const svg = (label, h, body) => `<svg viewBox="0 0 240 ${h}" class="sch" aria-label="${label} schematic">${body}</svg>`;

const sonar = (label, note) => svg(label, 152, hdr(8, 40, ['VCC', 'TRIG', 'ECHO', 'GND'], 'r')
  + t(52, 47, 'VCC 5 V', 's') + p(`M50 92h10${G(60, 92)}`)
  + box(80, 44, 50, 56, 'MCU') + t(85, 66, '4 MHz', 's') + t(85, 76, 'crystal', 's')
  + p('M50 64h30') + p('M50 78h30') + t(58, 61, 'in', 's') + t(58, 75, 'out', 's')
  + box(150, 24, 50, 24, 'MAX232') + p('M130 56h10v-20h10') + p('M200 36h12') + '<circle cx="222" cy="36" r="10"/>' + t(219, 39, 'T', 'b')
  + box(150, 84, 50, 24, 'LM324') + p('M212 96h-12') + '<circle cx="222" cy="96" r="10"/>' + t(219, 99, 'R', 'b') + p('M150 96h-10v-12h-10')
  + t(150, 62, 'eight 40 kHz clicks', 's') + t(150, 122, 'echo amplifier', 's')
  + t(8, 136, 'TRIG: 10 µs pulse sends a ping. ECHO is HIGH until the echo returns.', 's') + t(8, 146, note, 's'));

export const PART_SCHEMATICS = {
  fc51: svg('FC-51 IR obstacle sensor', 160, p('M20 14h168', 'rail') + t(20, 10, 'VCC 3.3–5 V', 'red')
    + hdr(196, 40, ['VCC', 'GND', 'OUT']) + p('M188 14v36') + p(`M188 64h-4${G(184, 64)}`)
    + p(`M30 14v6${R(30, 20, 1)}M30 50v4${D(30, 54, 'out')}M30 64v4${G(30, 68)}`) + t(36, 38, 'R', 's') + t(44, 60, 'IR LED', 's')
    + p(`M74 14v6${R(74, 20, 1)}M74 50v4${D(74, 54, 'in')}M74 64v4${G(74, 68)}`) + t(80, 38, 'R', 's') + t(52, 92, 'photodiode', 's')
    + p('M74 52h14v48h30') + dot(74, 52)
    + p(`M104 14v6${R(104, 20, 1)}M104 50v4${G(104, 54)}`) + p('M118 35h-7M111 35l3-2M111 35l3 2M118 35v45') + t(122, 32, 'trimmer', 's')
    + p('M118 70v40l32-20z') + t(121, 83, '+') + t(121, 103, '−') + t(124, 124, 'LM393', 'b')
    + p('M150 90h20v-12h18') + p(`M170 14v6${R(170, 20, 1)}M170 50v28`) + dot(170, 78) + t(152, 38, '10 kΩ', 's')
    + t(8, 142, 'Strong IR reflection → OUT goes LOW and the green LED lights.', 's') + t(8, 152, 'The red LED shows power. Each LED has its own resistor.', 's')),

  ldr_mod: svg('LDR light sensor module', 160, p('M20 14h168', 'rail') + t(20, 10, 'VCC 3.3–5 V', 'red')
    + hdr(196, 40, ['VCC', 'GND', 'DO']) + p('M188 14v36') + p(`M188 64h-4${G(184, 64)}`)
    + p(`M40 14v6${R(40, 20, 1)}M40 50v4${G(40, 54)}`) + p('M54 35h-7M47 35l3-2M47 35l3 2M54 35v65h64') + t(58, 32, 'trimmer', 's')
    + p(`M104 14v6${R(104, 20, 1)}M104 50v8${R(104, 58, 1)}M104 88v4${G(104, 92)}`) + dot(104, 54) + t(80, 38, '10 kΩ', 's') + t(86, 76, 'LDR', 's')
    + p('M104 54h8v26h6') + p('M118 70v40l32-20z') + t(121, 83, '+') + t(121, 103, '−') + t(124, 124, 'LM393', 'b')
    + p('M150 90h20v-12h18') + p(`M170 14v6${R(170, 20, 1)}M170 50v28`) + dot(170, 78) + t(152, 38, '10 kΩ', 's')
    + t(8, 142, 'Bright light → the LDR\'s resistance falls → DO goes LOW, the green LED lights.', 's') + t(8, 152, 'Dark → DO stays HIGH. The red LED shows power.', 's')),

  buzzer_12mm: svg('Active buzzer', 120, t(8, 20, 'GPIO (D5)', 's') + p('M60 16h40v14') + box(92, 30, 16, 16) + t(97, 41, '+', 'b') + p(`M100 46v18${G(100, 64)}`)
    + t(116, 38, 'BZ1 active buzzer', 's') + t(116, 48, 'oscillator inside, about 2.3 kHz', 's') + t(8, 100, '+ (long leg) on the GPIO, − on GND: HIGH = beep, LOW = quiet.', 's') + t(8, 110, 'Its 20 to 30 mA is within what an ESP32 pin can give.', 's')),

  buzzer_mod: svg('Active buzzer module', 160, hdr(196, 40, ['GND', 'I/P', 'VCC'])
    + p('M100 14h70', 'rail') + p('M188 78h-18v-64') + t(100, 10, 'VCC 3.3–5 V', 'red') + p(`M188 50h-4${G(184, 50)}`)
    + p('M100 14v10') + box(92, 24, 16, 16) + t(97, 35, '+', 'b') + p('M100 40v14') + t(112, 32, 'BZ1 active buzzer', 's') + t(112, 41, 'about 2.3 kHz', 's')
    + '<circle cx="100" cy="70" r="12"/>' + p('M106 63v14M100 54v10l6 3M106 73l-6 3v11M101 84l-1 3 3-1') + p(`M100 87v4${G(100, 91)}`)
    + p(`M188 64h-22${R(136, 64)}M136 64h-22v6h-8`) + t(140, 58, 'R1 1 kΩ', 's') + t(70, 74, 'Q1', 'b') + t(64, 84, 'NPN', 's')
    + t(8, 140, 'I/P HIGH → Q1 switches on → the buzzer sounds.', 's') + t(8, 150, 'Boards with an S8550 (PNP) beep on LOW instead.', 's')),
  dht11_mod: svg('DHT11 module', 150, p('M40 14h136', 'rail') + t(40, 10, 'VCC 3.3–5 V', 'red')
    + hdr(196, 40, ['GND', 'DATA', 'VCC']) + p('M188 78h-12v-64') + p(`M188 50h-2${G(186, 50)}`)
    + box(60, 50, 50, 60, 'DHT11') + t(106, 62, 'VCC', 's r') + t(106, 78, 'DATA', 's r') + t(106, 102, 'GND', 's r')
    + p('M110 60h20v-46') + p('M110 76h56v-12h22') + p(`M110 100h10${G(120, 100)}`)
    + p(`M150 14v6${R(150, 20, 1)}M150 50v26`) + dot(150, 76) + t(156, 36, 'R1 10 kΩ', 's')
    + p(`M40 14v6${R(40, 20, 1)}M40 50v4${D(40, 54, 'out')}M40 64v4${G(40, 68)}`) + t(8, 38, 'R2 1 kΩ', 's') + t(8, 62, 'power', 's')
    + t(8, 132, 'DATA rests HIGH through R1; the ESP32 and the DHT11', 's') + t(8, 142, 'only ever pull it LOW, so they never fight.', 's')),

  leds: svg('LED', 104, t(8, 43, 'GPIO') + p(`M30 40h10${R(40, 40)}M70 40h30v6${D(100, 46, 'out')}M100 56v4${G(100, 60)}`) + dot(30, 40)
    + t(42, 32, 'resistor', 's') + t(116, 46, 'anode +, long leg', 's') + t(116, 58, 'cathode −, short leg, flat rim', 's')
    + t(8, 88, 'Same for red, yellow, green, blue and white.', 's') + t(8, 98, 'Always put a resistor in series, or the LED burns out.', 's')),

  oled_mod: svg('0.96 inch OLED module', 158, hdr(196, 40, ['1 GND', '2 VCC', '3 SCL', '4 SDA'], 'l', 20)
    + box(20, 40, 70, 94, 'SSD1306') + t(25, 64, '128 × 64', 's') + t(25, 73, 'OLED', 's')
    + t(86, 57, 'VDD', 's r') + t(86, 93, 'SCL', 's r') + t(86, 113, 'SDA', 's r') + t(86, 129, 'GND', 's r')
    + box(110, 12, 40, 24) + t(114, 23, '3.3 V', 's') + t(114, 32, 'reg Q1', 's') + p('M188 70h-14v-46h-24') + p(G(130, 36))
    + p('M110 24h-6v30M90 54h50') + dot(104, 54)
    + p(`${R(124, 54, 1)}M124 84v6${R(140, 54, 1)}M140 84v26`) + dot(124, 90) + dot(140, 110) + t(146, 72, 'pull-ups', 's')
    + p('M90 90h98M90 110h98') + p(`M188 50h-4${G(184, 50)}`) + p(`M90 130h10${G(100, 130)}`)
    + t(8, 152, 'I2C address 0x3C (move the R3/R4 resistor for 0x3D).', 's')),

  oled: svg('OLED display on its carrier', 124, hdr(8, 30, ['GND', 'VCC', 'SCL', 'SDA'], 'r') + t(8, 26, 'JST-XH', 's')
    + box(150, 30, 70, 62, 'OLED') + t(155, 52, 'SSD1306', 's') + t(155, 61, '128 × 64', 's') + t(155, 70, 'I2C 0x3C', 's')
    + p('M50 40h100M50 54h100M50 68h100M50 82h100') + t(60, 37, 'GND', 's') + t(60, 51, 'VCC', 's') + t(60, 65, 'SCL ← D22', 's') + t(60, 79, 'SDA ↔ D21', 's')
    + t(8, 112, 'Plugs into the I2C port. VCC is 3.3 or 5 V, set by the 3V/5V switch.', 's')),

  hcsr04: sonar('HC-SR04 ultrasonic sensor', 'ECHO is 5 V: on an ESP32 pin, bring it down to 3.3 V with a divider.'),
  ultrasonic: sonar('Ultrasonic sensor', 'On the base board: TRIG on D19, ECHO on D18 (ULTRASONIC port).'),

  servo: svg('SG90 servo', 140, t(8, 43, 'orange: signal', 's') + t(8, 63, 'red: VCC 4.8–6 V', 's') + t(8, 83, 'brown: GND', 's')
    + p('M8 46h62M8 66h62') + p(`M8 86h62${G(40, 86)}`)
    + box(70, 30, 60, 64, 'control') + t(75, 52, 'chip', 's')
    + p('M130 50h20') + '<circle cx="160" cy="50" r="10"/>' + t(157, 53, 'M', 'b') + p('M170 50h10')
    + box(180, 40, 52, 20) + t(184, 53, 'gears', 's') + t(184, 34, 'horn 0–180°', 's') + p('M206 60v14')
    + box(180, 74, 52, 20) + t(184, 87, 'position pot', 's') + p('M180 84h-50')
    + t(8, 118, 'Signal: one pulse every 20 ms; its width (about 1 to 2 ms)', 's') + t(8, 128, 'sets the angle. The pot tells the chip where the horn is.', 's')),

  jr_board: svg('Jr. Explorer board', 196, box(6, 14, 58, 24) + t(10, 24, 'DC jack / BAT', 's') + t(10, 33, '7–12 V', 's')
    + p('M64 26h8M72 26l14-6M88 26h10') + t(70, 14, 'SW1', 's') + box(98, 14, 42, 24) + t(102, 24, 'U2 7805', 's') + t(102, 33, 'C1, C2', 's')
    + p('M140 26h16v24') + p('M20 50h200', 'rail') + t(20, 46, '5 V rail', 'red') + dot(156, 50)
    + p(`M170 50v8M164 58h12M164 62h12M170 62v4${G(170, 66)}`) + t(132, 63, 'C3 100 µF', 's')
    + p(`M200 50v4${D(200, 54, 'out')}M200 64v4${G(200, 68)}`) + t(208, 66, 'PLED', 's') + t(208, 74, '+ R2', 's')
    + box(90, 80, 60, 82, 'U1 L293D') + p('M120 50v30') + p(`M120 162v2${G(120, 164)}`)
    + box(6, 86, 44, 68) + box(190, 86, 44, 68)
    + [1, 2, 3, 4].map((n, i) => p(`M50 ${96 + i * 16}h40M150 ${96 + i * 16}h40`) + t(10, 99 + i * 16, `IP${n}`, 's') + t(194, 99 + i * 16, `OP${n}`, 's')
      + t(94, 99 + i * 16, `IN${n}`, 's') + t(146, 99 + i * 16, `OUT${n}`, 's r')).join('')
    + t(8, 180, 'OP1/OP2 drive CN2 (left motor), OP3/OP4 CN1 (right motor).', 's')
    + t(8, 190, 'LED1–LED4 show the outputs (through R1). The wiring is the logic.', 's')),
};
