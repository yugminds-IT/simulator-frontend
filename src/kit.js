// Kit content: part blurbs (component pages) and lessons (one record each, one renderer).
// Ports come from the base-board schematic (Schematic_new jst esp32, 2026-06-25).

export const PARTS = {
  esp32: { blurb: 'This is the brain that runs your code: a tiny computer with Wi-Fi and Bluetooth built in. In the kits it plugs into the middle of the main board.', tour: [
    ['ESP32-WROOM-32', 'the brain', 'The silver box holds the chip that runs your code, and the radio for Wi-Fi and Bluetooth.', 'chip'],
    ['Antenna', 'Wi-Fi and Bluetooth', 'The wavy gold line at the end of the silver box sends and receives radio signals.', 'radio'],
    ['Micro-USB port', 'code and power', 'Plug the cable in here to upload your code. It powers the board too.', 'usb'],
    ['30 pins', '15 on each side', 'Each pin has a name like D4. Your code uses its number to switch things on or read sensors.', 'in'],
    ['EN and BOOT buttons', 'restart and upload', 'EN restarts your program. Hold BOOT if an upload gets stuck.', 'switch'],
    ['Blue LED', 'on pin D2', 'A tiny light you can blink from your code, with nothing plugged in.', 'led']],
    facts: [['Speed', 'Two cores, up to 240 MHz'], ['Memory', '520 KB RAM, 4 MB for programs'], ['Wireless', 'Wi-Fi (2.4 GHz) and Bluetooth'], ['Pins', '3.3 V: never put 5 V on a pin'], ['Power', '5 V from USB or the VIN pin'], ['Size', 'About 52 × 28 mm']], features: ['Two cores, up to 240 MHz', 'Wi-Fi and Bluetooth on one chip', 'Every pin works at 3.3 V, not 5 V'] },
  power: { blurb: 'CA-1235 power module on the base board: turns the battery voltage into a steady 5 V rail.', features: ['In+/In− from the battery switch', 'Out+ is the 5 V rail'] },
  tb6612: { blurb: "The motor driver: the chip that gives the motors their power. Your code tells it which way each side should turn.", tourTitle: "What's on the module", tour: [["TB6612 chip", "the motor driver", "Takes small signals from the ESP32 and sends big power to the motors.", "dip"], ["Channel A", "the left motors", "AIN1 and AIN2 (D27 and D14) set which way the left side turns.", "motor"], ["Channel B", "the right motors", "BIN1 and BIN2 (D26 and D25) set which way the right side turns.", "motor"], ["Motor power", "from the 7V/5V switch", "VM brings the motor power. A switch on the board picks 7 V or 5 V.", "batt"]], facts: [["Drives", "Two sides, forward or backward"], ["Left side", "D27 and D14"], ["Right side", "D26 and D25"], ["Speed", "Always full speed on this board"]], pinText: {"VM": "Motor power, from the 7V/5V switch.", "VCC": "3.3 V power for the chip itself.", "AO1": "Out to the left motors.", "AO2": "Out to the left motors.", "BO1": "Out to the right motors.", "BO2": "Out to the right motors.", "PWMA": "Speed for the left side. Tied to 3.3 V, so it is always full speed.", "PWMB": "Speed for the right side. Tied to 3.3 V, so it is always full speed.", "STBY": "Wake-up pin. Tied to 3.3 V, so the chip is always awake.", "AIN1": "Left side direction, from D27.", "AIN2": "Left side direction, from D14.", "BIN1": "Right side direction, from D26.", "BIN2": "Right side direction, from D25."}, features: ['Drives two DC motors', 'Direction from AIN/BIN pins, speed from PWM', 'STBY pin wakes the chip'] },
  base: { blurb: 'This is the home for every part of your robot. Each module plugs in with a JST cable that fits one way only, so there is no messy wiring.', tour: [
    ['ESP32', 'the brain', 'Runs your code. It sits in the middle, so every port is already wired to its pins.', 'chip'],
    ['Input ports', 'D34, D35, D36, D39', 'Plug buttons and sensors in here. Your code reads them.', 'in'],
    ['Output ports', 'D13, D23, D32, D33', 'Plug LEDs and buzzers in here. Your code turns them on and off.', 'out'],
    ['Special ports', 'one module each', 'Ultrasonic, I2C for the OLED screen, traffic light and servo. Each socket is ready for its own module.', 'wires'],
    ['TB6612', 'the motor chip', 'Drives the left and right motors when your code tells it to.', 'dip'],
    ['Motor ports', 'L1, L2, R1, R2', 'Two sockets for the left motors and two for the right motors.', 'motor'],
    ['Battery and SW1', 'the power', 'Plug the battery pack into BAT, then slide SW1 to turn the board on.', 'batt']],
    facts: [['Size', 'About 100 × 90 mm'], ['Ports', '4 inputs, 4 outputs, 4 motors'], ['Special ports', 'Ultrasonic, I2C, traffic light, servo, 2 serial'], ['Brain', 'ESP32 and a TB6612 motor chip'], ['Cables', 'JST-XH: they fit one way only']], features: ['Comes with the ESP32 and the TB6612 motor driver seated', '4 input ports (D34–D39), 4 output ports (D13, D23, D32, D33)', 'Ultrasonic, I2C, UART, traffic-light, servo and motor ports'] },
  ultrasonic: { blurb: "A distance sensor that works like a bat: it sends out a sound too high to hear and listens for the echo.", tourTitle: "What's on the module", tour: [["Speaker can", "sends the ping", "One silver can sends a sound too high for people to hear.", "ping"], ["Microphone can", "hears the echo", "The other can listens for the sound bouncing back.", "speaker"], ["4 pins", "VCC, TRIG, ECHO and GND", "TRIG starts a ping and ECHO tells how long the echo took.", "plug"]], facts: [["Range", "About 2 cm to 4 m"], ["Maths", "Distance = time × speed of sound ÷ 2"], ["Power", "5 V"], ["Plugs into", "The ULTRASONIC port: TRIG D19, ECHO D18", "te"]], features: ['Range about 2 cm to 4 m', 'Distance = time × speed of sound ÷ 2', 'Plugs into the ULTRASONIC port (TRIG D19, ECHO D18)'] },
  dht11: { blurb: 'Reads air temperature and humidity and sends both over a single data wire.', features: ['Temperature and humidity in one part', 'One reading per second at most'] },
  ldr: { blurb: "A light sensor. It tells the board if the room is bright or dark.", tourTitle: "What's on the module", tour: [["LDR", "the light sensor", "A tiny part that lets more electricity through when light shines on it.", "sun"], ["Trimmer", "sets bright or dark", "Turn the little screw to choose how much light counts as bright.", "knob"], ["Comparator chip", "makes the decision", "Compares the light with the trimmer and turns the signal on or off.", "chip"], ["3 pins", "VCC, GND and DO", "Power, ground and the signal to the board.", "plug"]], facts: [["Type", "Input: it tells the board something"], ["Signal", "1 in bright light, 0 in the dark"], ["Plugs into", "An input port: D34, D35, D36 or D39", "te"]], pinText: {"DO": "Signal out: says bright or dark, using the trimmer's setting."}, features: ['Analog output for light level', 'Trimmer sets the digital threshold'] },
  button: { blurb: "A push button on its own board. Your board can tell when someone presses it.", tourTitle: "What's on the module", tour: [["Push button", "the input", "Press it and the signal turns on. Let go and it turns off.", "press"], ["Resistor", "keeps it steady", "Holds the signal off when nobody is pressing, so it does not flicker.", "res"], ["3 pins", "VCC, GND and DO", "Power, ground and the signal to the board.", "plug"]], facts: [["Type", "Input: it tells the board something"], ["Signal", "1 while pressed, 0 when not"], ["Plugs into", "An input port: D34, D35, D36 or D39", "te"]], pinText: {"DO": "Signal out: on while the button is pressed."}, features: ['Digital input: pressed or not', 'Resistor on board keeps the input steady'] },
  touch: { blurb: "A touch pad with no moving parts. Touch it with a finger and its signal turns on.", tourTitle: "What's on the module", tour: [["Touch pad", "feels your finger", "Your finger changes the pad's electric field, and the chip notices.", "touch"], ["TTP223 chip", "the sensor brain", "Turns a touch into a clean on or off signal.", "chip"], ["3 pins", "VCC, GND and DO", "Power, ground and the signal to the board.", "plug"]], facts: [["Type", "Input: it tells the board something"], ["Signal", "On while you touch the pad"], ["Works through", "Thin paper or plastic"], ["Plugs into", "An input port: D34, D35, D36 or D39", "te"]], pinText: {"DO": "Signal out: on while a finger touches the pad."}, features: ['Digital output', 'Works through thin plastic'] },
  ir: { blurb: "An obstacle sensor. It shines invisible light and sees it bounce back off things close by.", tourTitle: "What's on the module", tour: [["IR LED", "the light", "Shines infrared light that your eyes cannot see.", "led"], ["IR receiver", "the eye", "Sees the light when it bounces back off something.", "eye"], ["Trimmer", "sets the distance", "Turn the little screw to choose how close something must be.", "knob"], ["3 pins", "VCC, GND and DO", "Power, ground and the signal to the board.", "plug"]], facts: [["Type", "Input: it tells the board something"], ["Senses", "Things close in front of it"], ["Plugs into", "An input port: D34, D35, D36 or D39", "te"]], pinText: {"DO": "Signal out: changes when something is in front of the sensor."}, features: ['Emitter and receiver side by side', 'Trimmer sets the detection distance'] },
  mic: { blurb: 'Sound sensor with an electret microphone and a comparator that trips on loud sounds.', features: ['Detects claps and loud sounds', 'Trimmer sets the sensitivity'] },
  soil: { blurb: 'Two probes measure how well the soil conducts: wetter soil conducts better.', features: ['Probe plus comparator board', 'Analog and threshold output'] },
  rain: { blurb: 'Rain plate with interleaved tracks: water drops bridge the tracks and the reading changes.', features: ['Plate plus comparator board', 'Detects drops and wetness'] },
  buzzer: { blurb: "Beeps when your board tells it to. Use it for alarms, timers and signals.", tourTitle: "What's on the module", tour: [["Buzzer", "the sound", "A small round speaker that beeps.", "speaker"], ["Transistor", "the switch", "A tiny switch on the board that lets one pin drive the buzzer.", "chip"], ["3 pins", "VCC, GND and DI", "Power, ground and the signal from the board.", "plug"]], facts: [["Type", "Output: the board controls it"], ["Sound", "Beeps. With \"play tone\" it plays notes", "te"], ["Plugs into", "An output port: D13, D23, D32 or D33", "te"]], pinText: {"DI": "Signal in: the board turns the buzzer on and off here."}, features: ['Driven by one output pin', 'Transistor switch on board'] },
  led: { blurb: "A small light on its own board. Your board turns it on and off, and the resistor keeps it safe.", tourTitle: "What's on the module", tour: [["LED", "the light", "Glows red, yellow or green when its signal is on.", "led"], ["Resistor", "keeps it safe", "Stops too much electricity flowing, so the LED does not burn out.", "res"], ["3 pins", "VCC, GND and DI", "Power, ground and the signal from the board.", "plug"]], facts: [["Colours", "Red, yellow or green"], ["Type", "Output: the board controls it"], ["Signal", "On or off, or dimmer with PWM"], ["Plugs into", "An output port: D13, D23, D32 or D33", "te"]], pinText: {"DI": "Signal in: the board turns the LED on and off here."}, features: ['Digital or PWM output', 'Resistor on board'] },
  traffic: { blurb: "Red, yellow and green lights on one board, like a real traffic light.", tourTitle: "What's on the module", tour: [["Three LEDs", "red, yellow and green", "Each light has its own pin, so your code can switch them one at a time.", "led"], ["4 pins", "R, Y, G and GND", "One pin for each light and a shared ground.", "plug"]], facts: [["Lights", "Red, yellow and green"], ["Type", "Output: three lights"], ["Plugs into", "The RGY port: D23 red, D33 yellow, D32 green", "te"]], features: ['Three outputs: D23 red, D33 yellow, D32 green', 'Plugs into the RGY port'] },
  oled: { blurb: "A tiny screen that shows words, numbers and pictures from your code.", tourTitle: "What's on the module", tour: [["Screen", "128 × 64 dots", "Each tiny dot lights up on its own, so the screen needs no backlight.", "screen"], ["4 pins", "SDA, SCL, VCC and GND", "Two pins carry the messages and two bring the power.", "plug"]], facts: [["Size", "128 × 64 pixels"], ["Talks with", "I2C: two wires, SDA and SCL"], ["Power", "3.3 V or 5 V"], ["Plugs into", "The I2C port: SDA D21, SCL D22", "te"]], features: ['Text and graphics', 'I2C port: SDA D21, SCL D22'] },
  gas: { blurb: 'Gas sensor: a heated element changes resistance when it meets smoke or gas.', features: ['Needs a warm-up time', 'Analog and threshold output'] },
  servo: { blurb: 'A small motor that turns to an exact angle between 0° and 180°.', features: ['Angle set by a pulse width', 'Plugs into the SERVO header (signal D33)'] },
  battery: { blurb: "Two batteries in one pack, with their own 2-pin lead. It powers the whole robot.", tourTitle: "What's on the pack", tour: [["Two cells", "the energy", "Two batteries sit side by side inside the pack.", "batt"], ["2-pin lead", "plugs into BAT", "Red is + and black is −. The plug fits one way only.", "plug"], ["SW1", "on the board", "Slide the board's SW1 switch to turn the robot on. Switch it off before you plug things in.", "switch"]], facts: [["Cells", "2"], ["Plugs into", "The BAT socket on the board"], ["Turn on with", "SW1 on the board"]], pinText: {"BAT +": "Plus (+): the red wire.", "BAT −": "Minus (−): the black wire."}, features: ['Its lead plugs into BAT: no separate cable', 'Switch SW1 turns the robot on'] },
  jst2: { blurb: "A short cable with two wires and a white plug on each end. It carries power from the board to a motor.", tourTitle: "What's on the cable", tour: [["JST-XH plugs", "one on each end", "The plug only fits one way round, with its latch facing up.", "plug"], ["Two wires", "black and red", "Pin 1 is black and pin 2 is red. Each wire goes straight through to the same pin at the other end.", "wires"]], facts: [["Wires", "2: black and red"], ["Plug", "JST-XH, 2.5 mm between pins"], ["Length", "About 12 cm"], ["Used for", "A motor to a motor port"]], features: ['Black wire = pin 1, red wire = pin 2, straight through', 'TT motor → LEFT MOTOR (CN6, CN19) or RIGHT MOTOR (CN7, CN8)', 'The plug only fits one way round: latch up'] },
  jst3: { blurb: "A cable with three wires and a white plug on each end. It joins a module to a port on the board: power, ground and one signal.", tourTitle: "What's on the cable", tour: [["JST-XH plugs", "one on each end", "The plug only fits one way round, with its latch facing up.", "plug"], ["Three wires", "black, red and orange", "Pins 1, 2 and 3. Each wire goes straight through to the same pin at the other end.", "wires"]], facts: [["Wires", "3: black, red and orange"], ["Plug", "JST-XH, 2.5 mm between pins"], ["Length", "About 12 cm"], ["Used for", "LEDs, buzzers, buttons and sensors"]], features: ['Black, red, orange: pins 1, 2, 3, straight through', 'Pin 3 carries the signal on the base board ports', 'LED, buzzer, button, touch, IR, mic, LDR, DHT11, gas, soil and rain modules'] },
  jst4: { blurb: "A cable with four wires and a white plug on each end, for modules that need two signals, like the ultrasonic sensor and the OLED screen.", tourTitle: "What's on the cable", tour: [["JST-XH plugs", "one on each end", "The plug only fits one way round, with its latch facing up.", "plug"], ["Four wires", "black, red, orange and yellow", "Pins 1 to 4. Each wire goes straight through to the same pin at the other end.", "wires"]], facts: [["Wires", "4: black, red, orange and yellow"], ["Plug", "JST-XH, 2.5 mm between pins"], ["Length", "About 12 cm"], ["Used for", "Ultrasonic sensor, OLED screen, traffic light"]], features: ['Black, red, orange, yellow: pins 1 to 4, straight through', 'Ultrasonic sensor → ULTRASONIC (TRIG and ECHO)', 'OLED display → I2C (SDA and SCL)', 'Traffic light → RGY'] },
  wheel: { blurb: "A rubber tyre on a yellow rim. It pushes onto the motor's shaft.", tourTitle: "What's on the wheel", tour: [["Tyre", "grips the floor", "Rubber tread blocks stop the wheel slipping.", "motor"], ["Rim", "five yellow spokes", "The middle has a shaped hole that fits the motor shaft.", "knob"]], facts: [["Size", "About 65 mm across"], ["Fits", "The TT motor shaft"]], features: ['About 65 mm across', 'Tread blocks for grip'] },
  chassis_2wd: { blurb: 'One clear acrylic plate with two TT gear motors and wheels at the back and a ball caster under the front. The board mounts on top.', features: ['2-wheel drive', 'Left wheel = left motor, right wheel = right motor', 'Turns by running the two wheels differently'] },
  chassis: { blurb: "The robot's body: two clear plates with four motors and wheels. The base board sits on top.", tourTitle: "What's in the chassis", tour: [["Two plates", "the body", "Clear acrylic plates, held apart by brass posts.", "frame"], ["Four motors", "4-wheel drive", "Two on the left side and two on the right.", "motor"], ["Four wheels", "push the robot", "The robot turns by running the two sides in opposite directions.", "motor"], ["Top plate", "holds the board", "The base board and the battery pack sit on top.", "chip"]], facts: [["Size", "About 26 × 15 cm"], ["Drive", "4 wheels"], ["Turns by", "Running the sides in opposite directions"]], features: ['4-wheel drive', 'Left wheels = motor A, right wheels = motor B', 'Turns by running the sides in opposite directions'] },
  jr_board: { blurb: 'This is the brain of your robot, and it needs no code. Plug a button or a sensor into an IP socket, and an LED or a buzzer into the matching OP socket. When the input turns on, the output turns on too.', tour: [
    ['IP1 to IP4', 'the inputs', 'Plug a button or a sensor in here. When it turns on, it sends a signal to the board.', 'in'],
    ['OP1 to OP4', 'the outputs', 'Plug an LED or a buzzer in here. OP1 turns on when IP1 does, OP2 with IP2, and so on.', 'out'],
    ['LED1 to LED4', 'the helper lights', 'Each one lights up when its input is on, so you can see the signal.', 'led'],
    ['L293D', 'the motor chip', 'Gives the outputs and the motors their power when an input is on.', 'dip'],
    ['Motor sockets', 'left and right', 'LEFT MOTOR (CN2) follows IP1 and IP2. RIGHT MOTOR (CN1) follows IP3 and IP4.', 'motor'],
    ['SW1 and PLED', 'on and off', 'Slide SW1 to turn the board on. The red PLED light glows when it has power.', 'switch'],
    ['Battery or DC jack', 'the power', 'Plug the battery pack into BAT, or a 7–12 V adapter into the DC jack. The 7805 chip turns it into a steady 5 V.', 'batt']],
    facts: [['Size', 'About 83 × 51 mm'], ['Power in', 'Battery pack, or a 7–12 V adapter'], ['Runs on', '5 V from the 7805 chip'], ['Sockets', '4 inputs, 4 outputs, 2 motors'], ['Code', 'None needed']], features: ['4 inputs, 4 outputs, 4 indicator LEDs', 'Left and right motor connectors (CN2, CN1), forward and backward', 'L293D driver chip, 7805 5 V regulator, DC jack or battery'] },
  rc_board: { blurb: 'This is the brain of your robot. It sits on a battery box, so your robot can drive around with no cable.', tour: [
    ['ESP32', 'the brain', 'Runs your code. Each of its 30 pins has a row of three: signal, GND (−) and 5V (+), so every part gets its own power.', 'chip'],
    ['L293D', 'the motor chip', 'Gives the motors power when the ESP32 tells it to. D19 and D21 drive the left motor. D23 and D22 drive the right motor.', 'dip'],
    ['Battery box', 'the power', 'Two 18650 batteries, a charger and a 5V booster live inside. Charge them with a Type-C cable.', 'batt'],
    ['Power switch', 'on and off', 'Next to the charging jack. Slide it to turn the board on.', 'switch'],
    ['Jumper wires', 'the connections', 'Plug sensors and motors into the pins with these.', 'wires']],
    facts: [['Size', 'About 71 × 70 mm'], ['Batteries', 'Two 18650 cells, 4000 mAh together'], ['Runs on', '5 V from the booster'], ['Charges from', 'Any USB-C phone charger'], ['Drives', 'Two motors']], features: ['The ESP32 sits in the middle. Each of its 30 pins has a row of three: signal, GND and 5V', 'The L293D motor chip: pins D19 and D21 drive the left motor, D23 and D22 drive the right motor', 'Inside the box: two 18650 batteries, a charger and a 5V booster. The power switch is next to the charging jack', 'Sensors and motors plug in with jumper wires'] },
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
  tt_motor: { blurb: "A yellow motor with gears inside. It turns a wheel slowly but strongly.", tourTitle: "What's on the motor", tour: [["Motor", "spins fast", "A small electric motor that spins when power flows through it.", "motor"], ["Gearbox", "slows it down", "Gears trade speed for strength, so the wheel can push the robot.", "knob"], ["Shaft", "holds the wheel", "The wheel pushes onto it.", "plug"], ["2 wires", "power in", "Swap the power round and the motor turns the other way.", "wires"]], facts: [["Type", "Output: a motor"], ["Turns", "Forward or backward"], ["Driven by", "The motor driver chip"], ["Plugs into", "A motor port: L1, L2, R1 or R2", "te"]], pinText: {"Motor terminal 1": "One side of the motor. Power in here and out of terminal 2 turns it one way.", "Motor terminal 2": "The other side. Swap the power round and the motor turns the other way."}, features: ['Gearbox for torque', 'Plugs into a LEFT/RIGHT MOTOR port'] },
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
    heading: 'Meet the Jr. board', lede: 'The Jr. board is your robot\'s brain, and it needs no code. Plug buttons and sensors into the inputs (IP1 to IP4), and LEDs or buzzers into the outputs (OP1 to OP4). Each input turns on only its own output: the matching rule. Turn SW1 on and press IP1 to IP4 to try it.',
    try: 'Switch an input on in the Try it panel and watch the matching LED.' }),
  jl({ id: 'jr-glow-lamp', cardTitle: 'Project 1 · My Glow Lamp', kit: [{ id: 'button', port: 'ip1' }, { id: 'led', port: 'op1', tint: 'red' }],
    heading: 'My Glow Lamp', lede: 'Press and hold the button: the LED glows. Let go and it goes dark.',
    craft: ['Decorate an A4 sheet with colours, stars and patterns.', 'Roll the paper into a cone.', 'Tape the edge to hold the cone shape.', 'Cut a small hole at the tip for the LED to peek through.'],
    try: 'Place the LED inside the cone. Press and HOLD the button.' }),
  jl({ id: 'jr-horn', cardTitle: 'Project 2 · Beep-Beep Horn', kit: [{ id: 'button', port: 'ip1' }, { id: 'buzzer', port: 'op1' }],
    heading: 'Beep-Beep Horn', lede: 'Press the button and the buzzer beeps like a car horn, for as long as you hold it.',
    craft: ['Draw a large circle on cardboard and cut it out: your steering wheel.', 'Draw a smaller circle in the centre for the horn.', 'Decorate the wheel.', 'Tape the Buzzer into the centre circle.'],
    try: 'Hold the steering wheel and press the button.' }),
  jl({ id: 'jr-twinkle', cardTitle: 'Project 3 · Twinkle Star', kit: [{ id: 'button', port: 'ip1' }, { id: 'led', port: 'op1', tint: 'yellow' }],
    heading: 'Twinkle Star', lede: 'Tap the button fast to make the star twinkle. Hold it down and it keeps shining.',
    craft: ['Draw a large star on yellow paper.', 'Cut it out carefully.', 'Decorate it with glitter, dots or patterns.', 'Tape the LED behind the star.'],
    try: 'TAP the button quickly, then HOLD it down.' }),
  jl({ id: 'jr-matching', cardTitle: 'The matching rule', kit: [{ id: 'button', port: 'ip1' }, { id: 'led', port: 'op3', tint: 'red' }],
    heading: 'What if the rule is broken?', lede: 'The button is in IP1 but the LED is in OP3. Press the button: only LED1 on the board lights.',
    try: 'Press the button. LED1 on the board lights, but the LED module in OP3 stays dark.' }),
  jl({ id: 'jr-room-sign', cardTitle: 'To-do 1 · My Room Sign', kit: [{ id: 'button', port: 'ip1' }, { id: 'led', port: 'op1', tint: 'green' }],
    heading: 'My Room Sign', lede: 'Make a paper name-sign glow, with the same circuit as My Glow Lamp. Press the button to light it.',
    try: 'Press the button to light your sign.' }),
  jl({ id: 'jr-colour-lamp', cardTitle: 'To-do 2 · Colour-Change Lamp', kit: [{ id: 'button', port: 'ip1' }, { id: 'led', port: 'op1', tint: 'green' }], colours: true,
    heading: 'Colour-Change Lamp', lede: 'Pick red, green or yellow, then press the button. Same circuit, a new colour each time.',
    try: 'Pick a colour in the Try it panel, then press the button.' }),
  jl({ id: 'jr-touch-lamp', cardTitle: 'Touch Lamp', kit: [{ id: 'touch', port: 'ip1' }, { id: 'led', port: 'op1', tint: 'red' }],
    heading: 'Touch Lamp', lede: 'Touch the pad on the touch sensor and the lamp lights. Your finger is the switch!',
    try: 'Touch the pad on the touch sensor (press and hold it).' }),
  jl({ id: 'jr-night-light', cardTitle: 'Night Light', kit: [{ id: 'ldr', port: 'ip1' }, { id: 'led', port: 'op1', tint: 'yellow' }],
    heading: 'Night Light', lede: 'Switch off the desk lamp or drag it away. In the dark the LED switches itself on.',
    try: 'Click the desk lamp and switch it off, or drag it away, to make it dark.' }),
  jl({ id: 'jr-plant', cardTitle: 'Water Me! Plant Alarm', kit: [{ id: 'soil', port: 'ip1', turn: 90 }, { id: 'buzzer', port: 'op1' }],
    heading: 'Water Me! Plant Alarm', lede: 'Dry soil makes the buzzer beep. Water the plant and it goes quiet. Then pull the probe out, here or in the scene: in the air it reads dry.',
    try: 'Move the Soil wetness slider up to water the plant. Then drag the probe up out of the soil: in the air it reads dry. Push it back in.' }),
  jl({ id: 'jr-motor', cardTitle: 'Forward and Back Motor', kit: [{ id: 'button', port: 'ip1' }, { id: 'touch', port: 'ip2' }, { id: 'tt_motor', port: 'cn2', wheel: true, shift: 15 }],
    heading: 'Forward and Back Motor', lede: 'Hold the button: the motor turns one way. Touch the pad: it turns back. Press both and it stops.',
    try: 'Hold the button, then touch the pad instead, then try both.' }),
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
  { id: 'rc-blink', rcLesson: true, cardTitle: 'Project 1 · LED blinking', thumb: 'leds', heading: 'LED Blinking',
    lede: 'Make the red LED on D4 blink: on for 1 second, off for 1 second, again and again.',
    learn: [['pin', 'set digital pin 4 high', 'turns the LED on'], ['pin', 'set digital pin 4 low', 'turns the LED off'], ['ctrl', 'wait 1 seconds', 'waits before the next block']],
    observation: 'The LED turns on for 1 second, then off for 1 second, again and again.',
    kit: [{ id: 'led', model: 'leds', name: 'Red LED', keep: 'leds_red', pinDir: [1, 0, 0], legs: true, glow: 'leds_red', glowHex: 0xff3020, pins: { 3: 4 },
      jumpers: [RW('red_anode', 'long leg (+)', 'sig', 'd4', 'out', RED), RW('red_cathode', 'short leg (−)', 'gnd', 'd4', undefined, BLACK)] }],
    blocks: { notes: ['Project 1: LED Blinking with ESP32', 'D4: red LED (long leg on the D4 signal pin, short leg on GND)'],
      setup: [['mode', 4, 'output']], loop: [RC_W(4, 1), RC_WAIT(1), RC_W(4, 0), RC_WAIT(1)] } },
  { id: 'rc-led-motor', rcLesson: true, cardTitle: 'Project 2 · LEDs and motor', thumb: 'tt_motor', heading: 'LEDs and Motor',
    lede: 'The motor turns forwards with the red LED on, stops, then turns backwards with the yellow LED on.',
    learn: [['pin', 'set digital pin 19 high', 'with D21 low: the motor turns forwards'], ['pin', 'set digital pin 21 high', 'with D19 low: it turns backwards'], ['pin', 'set digital pin 2 high', 'lights the red LED']],
    observation: 'The motor turns forwards for 2 seconds with the red LED on, stops for 1 second, turns backwards for 2 seconds with the yellow LED on, stops, and repeats.',
    kit: [{ id: 'led', model: 'leds', name: 'Red LED', keep: 'leds_red', pinDir: [1, 0, 0], legs: true, glow: 'leds_red', glowHex: 0xff3020, pins: { 3: 2 },
      jumpers: [RW('red_anode', 'long leg (+)', 'sig', 'd2', 'out', RED), RW('red_cathode', 'short leg (−)', 'gnd', 'd2', undefined, BLACK)] },
    { id: 'led', model: 'leds', name: 'Yellow LED', keep: 'leds_yellow', pinDir: [1, 0, 0], legs: true, glow: 'leds_yellow', glowHex: 0xffc21a, pins: { 3: 4 },
      jumpers: [RW('yellow_anode', 'long leg (+)', 'sig', 'd4', 'out', YELLOW), RW('yellow_cathode', 'short leg (−)', 'gnd', 'd4', undefined, BLACK)] },
    { id: 'tt_motor', model: 'tt_motor', name: 'DC motor', motor: 'left', beside: 'motor_l', solder: true, wheel: true, pins: { 1: 19, 2: 21 }, jumpers: [RM(1, RED), RM(2, YELLOW)] }],
    // one step per direction: [motor IN1 D19, motor IN2 D21, red LED D2, yellow LED D4], then wait
    blocks: { notes: ['Project 2: LED and Motor Actions with ESP32', 'D2: red LED (forwards)    D4: yellow LED (backwards)', 'D19, D21: L293D inputs for LEFT MOTOR (Motor 1)', '  D19 HIGH, D21 LOW = forwards    D19 LOW, D21 HIGH = backwards    both LOW = stop'],
      setup: [['mode', 2, 'output'], ['mode', 4, 'output'], ['mode', 19, 'output'], ['mode', 21, 'output']],
      loop: [...[[1, 0, 1, 0, 2], [0, 0, 0, 0, 1], [0, 1, 0, 1, 2], [0, 0, 0, 0, 1]].flatMap(([a, b, r, y, t]) => [RC_W(19, a), RC_W(21, b), RC_W(2, r), RC_W(4, y), RC_WAIT(t)])] } },
  { id: 'rc-distance', rcLesson: true, cardTitle: 'Project 3 · Distance meter', thumb: 'hcsr04', heading: 'Digital Distance Meter',
    lede: 'The closer something comes, the more LEDs warn you: blue under 15 cm, yellow under 10 cm, red under 5 cm.',
    learn: [['var', 'set distance to ultrasonic sensor', 'measures how far away, in cm'], ['ctrl', 'if distance < 5', 'very close: lights the red LED'], ['ctrl', 'else if distance < 10', 'lights the yellow LED']],
    observation: 'Drag the car or box towards the sensor: blue lights under 15 cm, yellow under 10 cm and red under 5 cm. Further than 15 cm, all three are off.',
    params: [{ key: 'cm', label: 'Distance', min: 2, max: 40, step: 1, unit: 'cm', value: 8 }],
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
  { id: 'rc-ldr', rcLesson: true, cardTitle: 'Project 4 · Light detector', thumb: 'ldr_mod', heading: 'Light Presence Detector',
    lede: 'The LED turns on in the dark and off in the light. Switch the desk lamp off to make it dark.',
    learn: [['ctrl', 'if read digital pin 34 = 1', 'is it dark? (1 = dark)'], ['pin', 'set digital pin 4 high', 'yes: LED on'], ['pin', 'set digital pin 4 low', 'no (else): LED off']],
    observation: 'The LED turns ON in darkness and OFF in light. Switch the desk lamp off, drag it away or turn the room light down to make it dark.',
    params: [{ key: 'light', label: 'Room light', min: 0, max: 100, step: 1, unit: '%', value: 20 }], // + the desk lamp to drag or switch off
    kit: [{ id: 'led', model: 'leds', name: 'Red LED', keep: 'leds_red', pinDir: [1, 0, 0], legs: true, glow: 'leds_red', glowHex: 0xff3020, pins: { 3: 4 },
      jumpers: [RW('red_anode', 'long leg (+)', 'sig', 'd4', 'out', RED), RW('red_cathode', 'short leg (−)', 'gnd', 'd4', undefined, BLACK)] },
    // the market 3-pin LM393 LDR module (ldr_mod): its right-angle pins point along its +x; `near` lays it off its column's edge, pins towards the board
    { id: 'ldr_mod', model: 'ldr_mod', name: 'LDR sensor', near: true, pinDir: [1, 0, 0], anchor: 'anchor_ldr_mod_ldr', pins: { do: 34 },
      jumpers: [RW('do', 'DO', 'sig', 'd34', 'in', YELLOW), RW('gnd', 'GND', 'gnd', 'd34', undefined, BLACK), RW('vcc', 'VCC', '5v', 'd34', undefined, RED)] }],
    // the real module: DO LOW when brighter than the trimmer level, HIGH in the dark (sellers' docs), so "dark" is DO = 1
    blocks: { notes: ['Project 4: Light Presence Detector', 'LDR module: DO on D34 (0 = bright, 1 = dark), VCC on +5V, GND on GND', 'D4: LED (on in the dark, off in the light)'],
      setup: [['mode', 34, 'input'], ['mode', 4, 'output']], loop: [['if', ['read', 34, 1], [RC_W(4, 1)], [RC_W(4, 0)]]] } },
  { id: 'rc-ir', rcLesson: true, cardTitle: 'Project 5 · Motion detector', thumb: 'fc51', heading: 'Motion Detection',
    lede: 'Bring the hand close to the IR sensor and the LED lights up. Move it away and the LED goes off.',
    learn: [['ctrl', 'if read digital pin 34 = 0', 'is something in front? (0 = yes)'], ['pin', 'set digital pin 4 high', 'yes: LED on'], ['pin', 'set digital pin 4 low', 'no (else): LED off']],
    observation: 'The LED turns ON when the IR sensor sees something in front of it and OFF when nothing is there. Drag the hand closer or further, or use the Hand distance slider.',
    params: [{ key: 'ircm', label: 'Hand distance', min: 1, max: 30, step: 1, unit: 'cm', value: 20 }], // + the hand (or a card) to drag
    kit: [{ id: 'led', model: 'leds', name: 'Red LED', keep: 'leds_red', pinDir: [1, 0, 0], legs: true, glow: 'leds_red', glowHex: 0xff3020, pins: { 3: 4 },
      jumpers: [RW('red_anode', 'long leg (+)', 'sig', 'd4', 'out', RED), RW('red_cathode', 'short leg (−)', 'gnd', 'd4', undefined, BLACK)] },
    // FC-51: right-angle pins along its +x like the LDR module; `near` lays it off its column's edge, pins towards the board, IR LEDs looking away (book p. 130)
    { id: 'fc51', model: 'fc51', name: 'IR sensor', near: true, pinDir: [1, 0, 0], anchor: 'anchor_fc51_ir_led', pins: { out: 34 },
      jumpers: [RW('out', 'OUT', 'sig', 'd34', 'in', YELLOW), RW('gnd', 'GND', 'gnd', 'd34', undefined, BLACK), RW('vcc', 'VCC', '5v', 'd34', undefined, RED)] }],
    // the real FC-51: OUT LOW while it sees something (sellers' docs), so "something in front" is OUT = 0; the book (p. 129) says HIGH
    blocks: { notes: ['Project 5: Motion Detection', 'IR sensor: OUT on D34 (0 = something in front, 1 = nothing), VCC on +5V, GND on GND', 'D4: LED (on when something is close)'],
      setup: [['mode', 34, 'input'], ['mode', 4, 'output']], loop: [['if', ['read', 34, 0], [RC_W(4, 1)], [RC_W(4, 0)]]] } },
  // Level 2 (book: 2, ids rc2-…): its own shelf book, lessons and Build list
  { id: 'rc2-object', book: 2, rcLesson: true, cardTitle: 'Project 1 · Object detector', thumb: 'hcsr04', heading: 'Object Detector',
    lede: 'Bring an object within 10 cm of the sensor: the LED lights up and the buzzer beeps.',
    learn: [['var', 'set distance to ultrasonic sensor', 'measures how far away, in cm'], ['ctrl', 'if distance > 0 and distance < 10', 'something within 10 cm?'], ['pin', 'set digital pin 5 high', 'yes: the buzzer beeps']],
    observation: 'The LED turns ON and the buzzer beeps when an object is detected within 10 cm. When the object moves further away, both turn OFF.',
    tryIt: 'Drag the car or box towards the sensor (or move the Distance slider below 10 cm): the LED lights and the buzzer beeps. Move it away and both stop.',
    params: [{ key: 'cm', label: 'Distance', min: 2, max: 40, step: 1, unit: 'cm', value: 20 }],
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
  { id: 'rc2-light-bot', book: 2, rcLesson: true, cardTitle: 'Project 2 · Light detecting bot', thumb: 'ldr_mod', heading: 'Light Detecting Bot',
    lede: 'The bot drives towards the light and turns to the side that sees it. In the dark it spins to search.',
    learn: [['ctrl', 'if read digital pin 13 = 0 and pin 12 = 0', 'light on both?'], ['pin', 'set digital pin 19 high', 'with D21 low: left motor forwards'], ['pin', 'set digital pin 22 high', 'with D23 low: right motor forwards']],
    observation: 'With both lamps on, both motors turn forwards. Switch off the left lamp and only the left motor turns, so the bot turns right towards the light; switch off the right lamp instead and it turns left. With both lamps off, the motors turn opposite ways: the bot spins on the spot looking for light.',
    tryIt: 'Click a lamp to switch it off (or drag it away): the bot turns towards the lamp that is still on. Switch both off and it spins on the spot to search.',
    params: [{ key: 'light', label: 'Room light', min: 0, max: 100, step: 1, unit: '%', value: 20 }], // + a desk lamp on each LDR to drag or switch off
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
  { id: 'rc2-light-follower', book: 2, rcLesson: true, car: true, dark: true, cardTitle: 'Project 3 · Light following robot', thumb: 'rc_car', heading: 'Light Following Robot',
    lede: 'The robot drives towards the light and beeps while it sees it. In the dark it stops and waits.',
    learn: [['ctrl', 'if read digital pin 35 = 0 and pin 34 = 0', 'light ahead?'], ['pin', 'set digital pin 19 high', 'with D21 low: left wheels forwards'], ['pin', 'set digital pin 4 low', 'the buzzer sounds']],
    observation: 'In the dark the robot sits still and quiet. Switch on both lamps (light straight ahead) and all four wheels turn forwards while the buzzer sounds. With only the left lamp on, just the right wheels turn, so the robot swings left towards the light; with only the right lamp on it swings right.',
    tryIt: 'The robot starts in the dark. Click a lamp and switch it on: the wheels on the other side turn, so the robot turns towards the light, and the buzzer sounds. Switch both on for straight ahead.',
    params: [{ key: 'light', label: 'Room light', min: 0, max: 100, step: 1, unit: '%', value: 20 }], // + a lamp in front of each LDR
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
  { id: 'rc2-random-bot', book: 2, rcLesson: true, car: true, floating: [13, 12], cardTitle: 'Project 4 · Random movement bot', thumb: 'rc_car', heading: 'Random Movement Bot',
    lede: 'Nothing is plugged into D13 and D12, so they read 1 or 0 at random. Each pair picks a move.',
    learn: [['ctrl', 'if read digital pin 13 = 1 and pin 12 = 1', 'both 1: drive forwards'], ['ctrl', 'if read digital pin 13 = 0 and pin 12 = 0', 'both 0: drive backwards'], ['pin', 'set digital pin 21 high', 'with D19 low: left wheels backwards']],
    observation: 'The robot never does the same thing for long: it drives forward, backs up, swings right or left, each time D13 and D12 change. Watch IO13 and IO12 in the pin panel flip on their own.',
    tryIt: 'Press Run and watch the pins: IO13 and IO12 flip between HIGH and LOW by themselves, and each pair of values sets the four motor pins.',
    kit: [{ id: 'tt_motor', model: 'tt_motor', name: 'Left motors', motor: 'left', beside: 'motor_l', onCar: 'rl', pair: 'fl', wheels: ['fl', 'rl'], solder: true, pins: { 1: 19, 2: 21 }, jumpers: [RJ(1, PURPLE), RJ(2, PINK)] },
      { id: 'tt_motor', model: 'tt_motor', name: 'Right motors', motor: 'right', beside: 'motor_r', onCar: 'rr', pair: 'fr', wheels: ['fr', 'rr'], solder: true, pins: { 1: 23, 2: 22 }, jumpers: [RJ(1, PURPLE, 'motor_r'), RJ(2, PINK, 'motor_r')] }],
    // the book's four ifs, in our style: one if … else if chain (the last pair, D13 LOW and D12 HIGH, is the else)
    blocks: { notes: ['Level 2 · Project 4: Random Movement Bot', 'Inputs: D13 and D12, nothing plugged in (they float: random HIGH / LOW)', 'Motors: Left D19, D21 · Right D22, D23 (HIGH, LOW = forwards)'],
      setup: [['mode', 19, 'output'], ['mode', 21, 'output'], ['mode', 22, 'output'], ['mode', 23, 'output'], ['mode', 13, 'input'], ['mode', 12, 'input']],
      loop: [BOT(['and', ['read', 13, 1], ['read', 12, 1]], 1, 0, 1, 0, [BOT(['and', ['read', 13, 0], ['read', 12, 0]], 0, 1, 0, 1, [BOT(['and', ['read', 13, 1], ['read', 12, 0]], 1, 0, 0, 0,
        [RC_W(19, 0), RC_W(21, 0), RC_W(22, 1), RC_W(23, 0)])])])] } },
  // Level 2 · Project 5 (book pp. 131–133): Spiral Movement Bot. The book's printed code is Project 4's (it reads D13 / D12), which cannot draw a spiral;
  // the user chose a real spiral from on/off timing (2026-12-13): the left motors always run, the right motors pulse, and the straight part grows each round
  { id: 'rc2-spiral-bot', book: 2, rcLesson: true, car: true, cardTitle: 'Project 5 · Spiral movement bot', thumb: 'rc_car', heading: 'Spiral Movement Bot',
    lede: 'The robot curves round and round. Each lap it drives straight a little longer, so the circles grow into a spiral.',
    learn: [['ctrl', 'repeat 10', 'runs the blocks inside 10 times'], ['pin', 'set digital pin 22 low', 'right wheels stop: the robot curves'], ['ctrl', 'wait 0.1 seconds', 'straight time: 0.2, 0.3 … is wider']],
    observation: 'The robot curls round in a tight circle, then each lap gets a little wider: a spiral growing outwards. After the widest lap it stops for 2 seconds and starts a new spiral.',
    tryIt: 'Press Run and watch the trail: tight circles first, then wider ones. Change the wait times in the repeat blocks to make the spiral tighter or looser.',
    kit: [{ id: 'tt_motor', model: 'tt_motor', name: 'Left motors', motor: 'left', beside: 'motor_l', onCar: 'rl', pair: 'fl', wheels: ['fl', 'rl'], solder: true, pins: { 1: 19, 2: 21 }, jumpers: [RJ(1, PURPLE), RJ(2, PINK)] },
      { id: 'tt_motor', model: 'tt_motor', name: 'Right motors', motor: 'right', beside: 'motor_r', onCar: 'rr', pair: 'fr', wheels: ['fr', 'rr'], solder: true, pins: { 1: 23, 2: 22 }, jumpers: [RJ(1, PURPLE, 'motor_r'), RJ(2, PINK, 'motor_r')] }],
    blocks: { notes: ['Level 2 · Project 5: Spiral Movement Bot', 'Left motors always forward; the right motors switch on and off', 'Each repeat drives straight a little longer, so the circles grow: a spiral'],
      setup: [['mode', 19, 'output'], ['mode', 21, 'output'], ['mode', 22, 'output'], ['mode', 23, 'output']],
      loop: [...[0.1, 0.2, 0.3, 0.4, 0.5].map((t) => ['repeat', 10, [RC_W(19, 1), RC_W(21, 0), RC_W(22, 1), RC_W(23, 0), RC_WAIT(t), RC_W(22, 0), RC_WAIT(0.4)]]),
        RC_W(19, 0), RC_W(21, 0), RC_W(22, 0), RC_W(23, 0), RC_WAIT(2)] } },
  // Level 2 · Project 6 (book pp. 136–137): Buzzer Alert with Obstacle Avoidance and Light Detection. No code page: built from the book's behaviour text (user, 2026-12-13).
  // Pins: the diagram's LDRs on D34 / D35 and buzzer on D4 (the text's "D4 and D5" contradicts it; the user chose the diagram); HC-SR04 Trig D12, Echo D13 as the text says.
  // Not in the book (user's choice): the buzzer sounds at an obstacle; light on one side turns towards it and dark stops, as in Project 3
  { id: 'rc2-buzzer-bot', book: 2, rcLesson: true, car: true, dark: true, cardTitle: 'Project 6 · Buzzer alert robot', thumb: 'rc_car', heading: 'Buzzer Alert Robot',
    lede: 'The robot follows the light. If something is closer than 5 cm, it stops, beeps and turns right.',
    learn: [['var', 'set distance to ultrasonic sensor', 'measures how far away, in cm'], ['ctrl', 'if distance > 0 and distance < 5', 'too close: stop, beep, turn'], ['pin', 'set digital pin 4 low', 'the buzzer sounds']],
    observation: 'With the torch ahead and nothing in the way, the robot drives towards the light. When it gets within 5 cm of a box or a wall it stops, the buzzer beeps, it waits a second, swings right for a second and then carries on following the light.',
    tryIt: 'Drag the torch behind a box. The robot drives towards the light, stops at the box with a beep, turns right and tries again.',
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
