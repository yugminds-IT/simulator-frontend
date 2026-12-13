// Wiring missions: is this the right port (or pin), what to tell a student who picked a wrong one, and one line on why
// each connection goes where it does. Pure data rules, no three.js: main.js asks, the stage shows.
import { PORTS, portName, moduleName, cablePins, PART_GROUPS, JR_PORT, jrName } from './kit.js';

const OUTPUTS = new Set(PART_GROUPS.find(([g]) => g === 'Output')[1]);
const INPUT_ONLY = new Set(['d34', 'd35', 'd36', 'd39']); // GPIO34–39 have no output driver
const isMotorPort = (p) => /^motor_|^cn[12]$/.test(p);
const isBatPort = (p) => p === 'bat' || p === 'cn3';
/** pins on each base-board connector: 2-pin JST for power and motors, 4-pin for two-signal parts, 3 elsewhere (the servo header too) */
const portSize = (p) => (isMotorPort(p) || isBatPort(p) ? 2 : ['ultrasonic', 'i2c', 'rgy'].includes(p) ? 4 : 3);

/** null when `picked` is the module's port, else the most useful hint. kit: 'base' (Robo Coders) | 'jr' (Jr. Explorer) */
export function portHint(mod, picked, kit) {
  if (picked === mod.port) return null;
  if (kit === 'jr') {
    const name = jrName(mod), right = JR_PORT[mod.port];
    if (mod.id === 'tt_motor') return `Motors go on the motor connectors: this one on ${right}.`;
    if (mod.id === 'battery') return `The battery plugs into ${right}.`;
    if (OUTPUTS.has(mod.id) && /^ip/.test(picked)) return `IP ports are inputs: they listen. The ${name} is an output, so it goes in ${right} on the top row.`;
    if (!OUTPUTS.has(mod.id) && /^op/.test(picked)) return `OP ports are outputs: they act. The ${name} is an input, so it goes in ${right} on the bottom row.`;
    return `The ${name} goes in ${right}${/^[io]p/.test(picked) ? `: IP${mod.port.slice(2)} only ever switches OP${mod.port.slice(2)}` : ''}.`;
  }
  const name = moduleName(mod), right = portName(mod.port), P = portName(picked);
  const powered = mod.id === 'tt_motor' || mod.id === 'battery';
  if ((isMotorPort(picked) || isBatPort(picked)) && !powered) return `${P} is a ${isBatPort(picked) ? 'power' : 'motor'} port, not a signal port. The ${name} goes in ${right}.`;
  const need = cablePins(mod) || 3, size = portSize(picked);
  if (need !== size) return `The ${name} has a ${cablePins(mod) ? `${cablePins(mod)}-pin cable` : '3-wire lead'} and ${P} is a ${size}-pin port. It goes in ${right}.`;
  if (OUTPUTS.has(mod.id) && INPUT_ONLY.has(picked)) return `${P} is input-only: it can read a signal but can't drive the ${name}. It goes in ${right}.`;
  return `The ${name} goes in the ${right} port.`;
}

/** the port a clicked board node belongs to: base_motor_l1_pin_2 → motor_l1, jr_board_ip1 → ip1, anything else → null */
export function portFromNode(name) {
  const m = /^(base|jr_board)_(.+)$/.exec(name || '');
  return (m && Object.keys(m[1] === 'base' ? PORTS : JR_PORT).find((p) => m[2] === p || m[2].startsWith(p + '_'))) || null;
}

const D = (g) => `D${g}`;
/** one line: why this connection goes where it does */
export function whyLine(mod, kit) {
  const p = mod.port;
  if (kit === 'jr') {
    const n = p.slice(2);
    if (p === 'cn2') return 'LEFT MOTOR (CN2) turns one way with IP1 and the other way with IP2.';
    if (p === 'cn1') return 'RIGHT MOTOR (CN1) turns one way with IP3 and the other way with IP4.';
    if (p === 'cn3') return 'BAT (CN3) powers the board; SW1 switches it on.';
    return /^ip/.test(p) ? `IP${n} listens to the ${jrName(mod)}, and IP${n} switches OP${n}.` : `OP${n} is switched by IP${n}, so the ${jrName(mod)} follows whatever is plugged into IP${n}.`;
  }
  const pins = PORTS[p]?.pins || {}, P = portName(p);
  if (p === 'ultrasonic') return `${P} port: pin 3 → TRIG on ${D(pins[3])}, pin 2 → ECHO on ${D(pins[2])}. Two signals, so a 4-pin cable.`;
  if (p === 'i2c') return `${P} port: SDA on ${D(pins[1])} and SCL on ${D(pins[2])}, the ESP32's I2C pins.`;
  if (p === 'rgy') return `${P} port: ${Object.entries(pins).sort((a, b) => b[0] - a[0]).map(([, g]) => `${PORTS.rgy.roles[g]} on ${D(g)}`).join(', ')}, and GND.`; // R, Y, G as on the board
  if (p === 'servo') return `SERVO header: brown → GND, red → VCC, orange → signal on ${D(pins[3])}.`;
  if (isBatPort(p)) return 'Power for the whole board. SW1 switches it on and off.';
  if (isMotorPort(p)) return `${P}: driven by the TB6612 motor driver, because a motor needs more current than a GPIO pin can give.`;
  return INPUT_ONLY.has(p) ? `The signal wire lands on GPIO ${pins[3]}, which can only read. That suits a button or a sensor.`
    : `The signal wire lands on GPIO ${pins[3]}, which can switch an output on and off or read an input.`;
}

// ESP32 Board kit (rc_board): every column is 3 male pins, inner = its signal, middle = GND, outer = +5V
const RC_MOTOR_COLS = ['d19', 'd21', 'd22', 'd23']; // also the L293D inputs
const RC_INPUT_ONLY = ['d34', 'd35', 'vn', 'vp'];
const ROLE = { sig: 'signal', gnd: 'GND', '5v': '+5V' };
const where = { gnd: 'the middle pin of any column', '5v': 'the outer pin of any column' };
/** want: { role: 'sig'|'gnd'|'5v', col, dir?: 'in'|'out' }; picked: { role, col }. null when right, else the hint */
export function rcHint(want, picked) {
  if (want.role === 'mot') return picked.col === want.col ? null : 'That\'s an ESP32 pin column. A motor needs more current than a pin can give: its leads go on LEFT MOTOR (Motor 1), where the L293D drives it.';
  if (picked.role === 'mot') return 'That\'s the motor header (LEFT MOTOR). This wire goes on a pin column.';
  const W = want.col.toUpperCase(), C = picked.col.toUpperCase();
  if (want.role === picked.role && (want.role !== 'sig' || want.col === picked.col)) return null;
  if (want.role !== 'sig') return `That's ${picked.role === 'sig' ? `the ${C} signal pin` : ROLE[picked.role]}. ${want.role === '5v' ? 'VCC goes to +5V' : 'GND goes to GND'}: ${where[want.role]}.`;
  if (picked.role !== 'sig') return `That's a ${ROLE[picked.role]} pin. This wire carries a signal: the inner pin of the ${W} column.`;
  if (RC_MOTOR_COLS.includes(picked.col)) return `${C} also feeds the motor driver (L293D), so the motors would twitch. Use ${W}.`;
  if (want.dir === 'out' && RC_INPUT_ONLY.includes(picked.col)) return `${C} is input-only: it can read a signal but can't drive one. Use ${W}.`;
  return `This lesson's code uses ${W} for that wire. Put it on ${W} so the wiring and the code match.`;
}
/** why one ESP32 Board kit jumper goes where it does */
export const rcWhy = (w) => (w.role === 'mot' ? (w.col === 'motor_r' ? 'RIGHT MOTOR: the L293D sends the battery\'s current to the motor; D23 and D22 tell it which way.' : 'LEFT MOTOR: the L293D sends the battery\'s current to the motor; D19 and D21 tell it which way.')
  : w.role === 'gnd' ? 'GND: the module and the board share one ground, so they agree on what 0 V is.'
  : w.role === '5v' ? '+5V powers the module. Every column\'s outer pin carries it.'
  : `${w.col.toUpperCase()} is the pin the program uses for ${w.label}; ${w.dir === 'in' ? 'the board reads it' : 'the board drives it'}.`);
