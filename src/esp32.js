// ESP32 DevKit V1 (30-pin) reference data: what each part and pin does, the printed artwork
// (silkscreen + module label, drawn at runtime so the .glb stays texture-free) and a small schematic.
// Pin functions: Espressif ESP32 datasheet (ADC/touch/DAC/strapping/input-only).

export const PIN_GPIO = { d15: 15, d2: 2, d4: 4, rx2: 16, tx2: 17, d5: 5, d18: 18, d19: 19, d21: 21, rx0: 3, tx0: 1, d22: 22, d23: 23,
  d13: 13, d12: 12, d14: 14, d27: 27, d26: 26, d25: 25, d33: 33, d32: 32, d35: 35, d34: 34, vn: 39, vp: 36 };
export const GPIO_PIN = Object.fromEntries(Object.entries(PIN_GPIO).map(([k, v]) => [v, k]));

// [label, tags, note]
export const PIN_INFO = {
  '3v3': ['3V3', ['power'], '3.3 V out from the on-board regulator. Power for sensors — never feed 5 V into a GPIO.'],
  gnd_1: ['GND', ['ground'], 'Ground (0 V). Every circuit needs a path back to GND.'],
  gnd_2: ['GND', ['ground'], 'Ground (0 V).'],
  vin: ['VIN', ['power'], '5 V in: from USB, or feed 5 V here to power the board.'],
  en: ['EN', ['reset'], 'Chip enable. Pulled HIGH; pulling it LOW resets the ESP32 (that is what the EN button does).'],
  d15: ['GPIO15', ['digital', 'pwm', 'adc2', 'touch', 'strap'], 'ADC2_CH3, TOUCH3. Strapping pin: keep HIGH at boot to see boot messages.'],
  d2: ['GPIO2', ['digital', 'pwm', 'adc2', 'touch', 'strap'], 'ADC2_CH2, TOUCH2. Drives the blue on-board LED. Must be LOW or floating to upload.'],
  d4: ['GPIO4', ['digital', 'pwm', 'adc2', 'touch'], 'ADC2_CH0, TOUCH0.'],
  rx2: ['GPIO16 · RX2', ['digital', 'pwm', 'uart'], 'UART2 receive.'],
  tx2: ['GPIO17 · TX2', ['digital', 'pwm', 'uart'], 'UART2 transmit.'],
  d5: ['GPIO5', ['digital', 'pwm', 'spi', 'strap'], 'VSPI CS. Strapping pin (outputs a PWM signal at boot).'],
  d18: ['GPIO18', ['digital', 'pwm', 'spi'], 'VSPI clock (SCK).'],
  d19: ['GPIO19', ['digital', 'pwm', 'spi'], 'VSPI MISO.'],
  d21: ['GPIO21 · SDA', ['digital', 'pwm', 'i2c'], 'Default I2C data (SDA) — the kit\'s I2C port.'],
  rx0: ['GPIO3 · RX0', ['uart'], 'UART0 receive, wired to the USB serial chip. Avoid using it in projects.'],
  tx0: ['GPIO1 · TX0', ['uart'], 'UART0 transmit, wired to the USB serial chip: the serial monitor and boot log.'],
  d22: ['GPIO22 · SCL', ['digital', 'pwm', 'i2c'], 'Default I2C clock (SCL) — the kit\'s I2C port.'],
  d23: ['GPIO23', ['digital', 'pwm', 'spi'], 'VSPI MOSI.'],
  d13: ['GPIO13', ['digital', 'pwm', 'adc2', 'touch'], 'ADC2_CH4, TOUCH4.'],
  d12: ['GPIO12', ['digital', 'pwm', 'adc2', 'touch', 'strap'], 'ADC2_CH5, TOUCH5. Strapping pin: must be LOW at boot (sets flash voltage).'],
  d14: ['GPIO14', ['digital', 'pwm', 'adc2', 'touch'], 'ADC2_CH6, TOUCH6.'],
  d27: ['GPIO27', ['digital', 'pwm', 'adc2', 'touch'], 'ADC2_CH7, TOUCH7.'],
  d26: ['GPIO26', ['digital', 'pwm', 'adc2', 'dac'], 'ADC2_CH9, DAC2 (true analog output).'],
  d25: ['GPIO25', ['digital', 'pwm', 'adc2', 'dac'], 'ADC2_CH8, DAC1 (true analog output).'],
  d33: ['GPIO33', ['digital', 'pwm', 'adc1', 'touch'], 'ADC1_CH5, TOUCH8.'],
  d32: ['GPIO32', ['digital', 'pwm', 'adc1', 'touch'], 'ADC1_CH4, TOUCH9.'],
  d35: ['GPIO35', ['input', 'adc1'], 'ADC1_CH7. Input only: no output, no internal pull-up.'],
  d34: ['GPIO34', ['input', 'adc1'], 'ADC1_CH6. Input only: no output, no internal pull-up.'],
  vn: ['GPIO39 · VN', ['input', 'adc1'], 'ADC1_CH3. Input only.'],
  vp: ['GPIO36 · VP', ['input', 'adc1'], 'ADC1_CH0. Input only.'],
};
export const TAG_NOTE = { adc2: 'ADC2 stops working while Wi-Fi is on — use ADC1 pins (32–39) for analog with Wi-Fi.' };

export const PART_INFO = {
  module: ['ESP32-WROOM-32', 'Two 240 MHz cores, 520 KB RAM, 4 MB flash, Wi-Fi and Bluetooth under one metal shield.'],
  module_shield: ['ESP32-WROOM-32', 'Two 240 MHz cores, 520 KB RAM, 4 MB flash, Wi-Fi and Bluetooth under one metal shield.'],
  module_pads: ['Module pads', 'Castellated pads solder the module to the DevKit board.'],
  antenna: ['PCB antenna', 'A copper zig-zag that sends and hears 2.4 GHz Wi-Fi and Bluetooth. Keep metal away from it.'],
  usb: ['Micro-USB port', 'Powers the board, uploads sketches and carries the serial monitor. Click it to plug or unplug the cable.'],
  usb_port: ['Micro-USB port', 'Powers the board, uploads sketches and carries the serial monitor. Click it to plug or unplug the cable.'],
  btn_boot: ['BOOT button', 'Connected to GPIO0. Hold BOOT and tap EN to put the ESP32 into upload (download) mode.'],
  btn_en: ['EN button', 'Resets the ESP32: your program starts again from setup(). Click it to try.'],
  usb_uart: ['USB-to-serial chip', 'Turns USB into the UART the ESP32 understands (TX0/RX0) for uploads and Serial.print.'],
  regulator: ['3.3 V regulator', 'Turns the 5 V from USB or VIN into the 3.3 V the ESP32 needs.'],
  led_gpio2: ['Blue LED', 'Wired to GPIO 2 through a resistor: HIGH turns it on.'],
  led_power: ['Power LED', 'Lights whenever the board has power.'],
  header_l: ['Left pins', '3V3, GND, GPIOs 15 → 23 and the UART pins.'],
  header_r: ['Right pins', 'VIN, GND, GPIOs 13 → 39, and EN.'],
  passives: ['Resistors and capacitors', 'Smooth the power and set the LED currents.'],
  cap_tantalum: ['C1 · 10 µF tantalum capacitor', 'A small reservoir of charge on the 3.3 V rail, so the voltage stays steady when Wi-Fi switches on. The dark band marks +.'],
  diode: ['D1 · USB diode', 'Lets USB power reach the board but stops power on VIN flowing back into your computer.'],
  transistor_1: ['Q1 · Q2 auto-reset transistors', 'The USB chip uses them to press BOOT and EN for you, so uploads start without touching the buttons.'],
  passive_ends: ['Resistors and capacitors', 'Smooth the power and set the LED currents.'],
  body: ['DevKit board', 'Carries the module, USB, regulator and the two 15-pin headers.'],
};

const LEFT = ['3V3', 'GND', 'D15', 'D2', 'D4', 'RX2', 'TX2', 'D5', 'D18', 'D19', 'D21', 'RX0', 'TX0', 'D22', 'D23'];
const RIGHT = ['VIN', 'GND', 'D13', 'D12', 'D14', 'D27', 'D26', 'D25', 'D33', 'D32', 'D35', 'D34', 'VN', 'VP', 'EN'];

// Decals in model millimetres (Blender axes: +Y = USB end). Each: { at:[x,y,z], size:[w,d], px, draw(ctx, w, h) }
// Printing as on the real 30-pin board (user photo, 2026-11-28): pin names, U1 / U2, EN / BOOT, switch outlines, and the
// clone module's shield marking. Positions follow build.py esp32().
export const ESP32_DECALS = [
  { // silkscreen over the whole board top
    at: [0, 0, 1.605], size: [28.2, 51.8], px: 40,
    draw(g, w, h) {
      const mm = w / 28.2, X = (x) => w / 2 + x * mm, Y = (y) => h / 2 - y * mm;
      g.fillStyle = g.strokeStyle = '#f2efe6';
      g.lineWidth = 0.14 * mm;
      g.textAlign = 'center'; g.textBaseline = 'middle';
      const label = (t, x, y, size, rot = 0, weight = 700) => {
        g.save(); g.translate(X(x), Y(y)); g.rotate(rot); g.font = `${weight} ${size * mm}px "Barlow Condensed", sans-serif`; g.fillText(t, 0, 0); g.restore();
      };
      LEFT.forEach((t, i) => label(t, -9.95, 17.78 - i * 2.54, 1.05, -Math.PI / 2));
      RIGHT.forEach((t, i) => label(t, 9.95, 17.78 - i * 2.54, 1.05, Math.PI / 2));
      label('U1', 8.7, 15.6, 0.95, Math.PI / 2); label('U2', -1.9, 15.0, 0.95);
      label('EN', 5.8, 21.0, 1.0, Math.PI / 2); label('BOOT', -5.8, 21.0, 1.0, -Math.PI / 2);
      [-8.2, 8.2].forEach((x) => g.strokeRect(X(x - 1.75), Y(23.25), 3.5 * mm, 4.5 * mm));                              // switch outlines
      g.strokeRect(X(-4.6), Y(2.9), 9.4 * mm, 2.0 * mm);                                                              // LED / resistor row
      [[-12.7, 17.78], [12.7, 17.78]].forEach(([x, y]) => g.strokeRect(X(x) - 1.05 * mm, Y(y) - 1.05 * mm, 2.1 * mm, 2.1 * mm)); // pin-1 squares
    },
  },
  { // marking on the module shield (clone ESP-32 module, as in the photo): reads with the antenna at the top
    at: [0, -9.8, 4.705], size: [16, 17.6], px: 36,
    draw(g, w, h) {
      const mm = w / 16;
      g.translate(w, h); g.rotate(Math.PI);
      g.fillStyle = g.strokeStyle = 'rgba(48,50,56,.85)'; g.textBaseline = 'middle';
      const t = (s, x, y, size, weight = 500, align = 'left') => { g.textAlign = align; g.font = `${weight} ${size * mm}px "Helvetica Neue", Arial, sans-serif`; g.fillText(s, x * mm, y * mm); };
      t('ESP-32', 8, 3.2, 2.7, 500, 'center');
      g.lineWidth = 0.16 * mm; g.beginPath(); g.roundRect(1.4 * mm, 5.7 * mm, 3.8 * mm, 1.7 * mm, 0.8 * mm); g.stroke();   // WiFi badge
      t('WiFi', 3.3, 6.55, 1.15, 600, 'center');
      const bx = 7.0 * mm, by = 6.55 * mm, s = 0.75 * mm;                                                                 // Bluetooth rune
      g.lineWidth = 0.18 * mm; g.beginPath(); g.moveTo(bx - 0.6 * s, by - 0.5 * s); g.lineTo(bx + 0.6 * s, by + 0.5 * s); g.lineTo(bx, by + s); g.lineTo(bx, by - s);
      g.lineTo(bx + 0.6 * s, by - 0.5 * s); g.lineTo(bx - 0.6 * s, by + 0.5 * s); g.stroke();
      g.beginPath(); g.arc(bx, by, 1.05 * s, 0, 7); g.stroke();
      t('FC', 9.0, 6.55, 1.45, 700); t('CE', 11.7, 6.55, 1.45, 500);
      t('WIFI+BT SoC Inside', 1.4, 9.4, 1.15, 600);
      t('ISM2.4G 802.11/b/g/n', 1.4, 11.4, 1.1, 500);
      g.beginPath(); g.arc(1.8 * mm, 15.6 * mm, 0.4 * mm, 0, 7); g.fill();                                                // pin-1 dot
    },
  },
  { // U2 CP2102 (QFN-28): faint laser marking
    at: [-5.6, 12.0, 2.505], size: [5, 5], px: 60,
    draw(g, w) {
      const mm = w / 5;
      g.fillStyle = 'rgba(150,150,156,.55)'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.font = `600 ${0.62 * mm}px "JetBrains Mono", monospace`;
      ['SILABS', 'CP2102', 'DCL00X'].forEach((t, i) => g.fillText(t, w / 2, (1.6 + i * 0.85) * mm));
      g.beginPath(); g.arc(0.7 * mm, 0.7 * mm, 0.22 * mm, 0, 7); g.fill(); // pin 1
    },
  },
  { // U1 AMS1117-3.3 (SOT-223, standing lengthways)
    at: [4.6, 12.0, 3.205], size: [3.5, 6.5], px: 50,
    draw(g, w, h) {
      const mm = w / 3.5;
      g.fillStyle = 'rgba(160,160,166,.6)'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.translate(w / 2, h / 2); g.rotate(Math.PI / 2);
      g.font = `600 ${0.8 * mm}px "JetBrains Mono", monospace`;
      g.fillText('AMS1117', 0, -0.5 * mm); g.fillText('3.3', 0, 0.55 * mm);
    },
  },
  { // C1 tantalum: value code, reads with the antenna at the top like the module
    at: [5.6, 6.0, 3.51], size: [2.6, 2.8], px: 60,
    draw(g, w, h) {
      const mm = w / 2.6;
      g.translate(w, h); g.rotate(Math.PI);
      g.fillStyle = 'rgba(90,45,10,.8)'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.font = `700 ${0.8 * mm}px "Barlow Condensed", sans-serif`; g.fillText('106C', w / 2, h / 2 - 0.45 * mm); g.fillText('5188', w / 2, h / 2 + 0.5 * mm);
    },
  },
];

// Tiny schematic of what is on the DevKit around the module (SVG, 240 × 190)
export const ESP32_SCHEMATIC = `<svg viewBox="0 0 240 190" class="sch" aria-label="ESP32 DevKit schematic">
<rect x="8" y="10" width="46" height="172" rx="3"/><text x="13" y="22" class="b">ESP32</text>
<text x="50" y="40" class="r">GPIO2</text><path d="M54 37h28l4-5 5 10 5-10 5 10 4-5h12"/><path d="M119 31l10 6-10 6zM129 31v12M137 37h14v8M146 45h10M148 48h6"/><text x="114" y="27">blue LED</text>
<text x="50" y="72" class="r">GPIO0</text><path d="M54 69h70M124 63l14 6M138 69h13v8M146 77h10M148 80h6"/><text x="120" y="60">BOOT</text>
<text x="50" y="102" class="r">EN</text><path d="M54 99h70M124 93l14 6M138 99h13v8M146 107h10M148 110h6"/><text x="124" y="90">EN</text>
<text x="50" y="138" class="r">3V3</text><path d="M54 135h120"/><rect x="174" y="120" width="44" height="34"/><text x="178" y="116" class="b">Regulator</text><text x="180" y="134">IN</text><text x="180" y="146">OUT</text>
<path d="M200 128h28M200 140h-26"/><text x="214" y="124" class="red">5 V</text>
<text x="50" y="168" class="r">VIN</text><path d="M54 165h40"/><text x="98" y="168" class="red">5 V</text>
</svg>`;
export const RC_SCHEMATIC = `<svg viewBox="0 0 290 236" class="sch sch-rc" aria-label="Robo Coders ESP32 board schematic">
<text x="129" y="9">USB-C in</text><path d="M125 2v18"/>
<rect x="4" y="20" width="66" height="42" rx="3"/><text x="9" y="31" class="b">2× 18650</text><text x="9" y="42">in parallel</text><text x="9" y="53">3.7 V 4000 mAh</text>
<path d="M70 32h12M70 52h12"/><text x="72" y="29" class="s">B+</text><text x="72" y="49" class="s">B−</text>
<rect x="82" y="20" width="90" height="42" rx="3"/><text x="87" y="31" class="b">Charger + boost</text><text x="87" y="42">3.7 V → 5 V</text><text x="87" y="56" class="s">LEDs: CHG red, FULL blue</text>
<path d="M172 32h18M190 32l16-7M208 32h14v54"/><text x="184" y="20">switch</text><text x="174" y="29" class="s">OUT+</text>
<path d="M172 52h4M176 52v6M171 58h10M173 61h6M175 64h2"/><text x="174" y="49" class="s">OUT−</text>
<path class="rail" d="M20 86h202"/><text x="20" y="82" class="red">+5V rail (also every header +5V pin)</text>
<path d="M40 86v24"/><rect x="14" y="110" width="70" height="90" rx="3"/><text x="19" y="122" class="b">ESP32</text><text x="44" y="108" class="s">VIN</text><text x="19" y="134" class="s">3V3 out</text>
<text x="80" y="133" class="r">D19</text><text x="80" y="149" class="r">D21</text><text x="80" y="171" class="r">D23</text><text x="80" y="187" class="r">D22</text>
<path d="M84 130h66M84 146h66M84 168h66M84 184h66"/><path d="M49 200v6M44 206h10M46 209h6M48 212h2"/>
<path d="M160 86v26M172 86v26M184 86v26M196 86v26"/>
<rect x="150" y="112" width="56" height="92" rx="3"/><text x="155" y="124" class="b">L293D</text>
<text x="161" y="108" class="s">5V EN1 EN2 VS</text>
<text x="154" y="134" class="s">IN1</text><text x="154" y="150" class="s">IN2</text><text x="154" y="172" class="s">IN3</text><text x="154" y="188" class="s">IN4</text>
<text x="202" y="129" class="s r">OUT1</text><text x="202" y="143" class="s r">OUT2</text><text x="202" y="173" class="s r">OUT3</text><text x="202" y="187" class="s r">OUT4</text>
<path d="M206 126h24v5M206 140h24v-5M206 170h24v5M206 184h24v-5"/><circle cx="240" cy="133" r="10"/><text x="237" y="136" class="b">M</text><circle cx="240" cy="177" r="10"/><text x="237" y="180" class="b">M</text>
<text x="253" y="130">Left</text><text x="253" y="139">motor</text><text x="253" y="174">Right</text><text x="253" y="183">motor</text>
<path d="M178 204v6M173 210h10M175 213h6M177 216h2"/>
<text x="8" y="232" class="s">Every ESP32 pin also comes out to a 3-pin column: signal, GND, +5V. VS is printed 12V on the board.</text>
</svg>`;
