// Run: node src/wiring.test.mjs — which port/pin is right, and what a wrong pick is told.
import assert from 'node:assert/strict';
import { portHint, whyLine, rcHint, portFromNode } from './wiring.js';

// clicked node → port
assert.equal(portFromNode('base_motor_l1_pin_2'), 'motor_l1');
assert.equal(portFromNode('base_d13'), 'd13');
assert.equal(portFromNode('jr_board_ip1_pin_3'), 'ip1');
assert.equal(portFromNode('base_sw1_cap'), null);
assert.equal(portFromNode('esp32_module'), null);

// Robo Coders base board
assert.equal(portHint({ id: 'led', port: 'd13' }, 'd13', 'base'), null);
assert.match(portHint({ id: 'led', port: 'd13' }, 'd34', 'base'), /input-only/);
assert.match(portHint({ id: 'ultrasonic', port: 'ultrasonic' }, 'd13', 'base'), /4-pin/);
assert.match(portHint({ id: 'button', port: 'd34' }, 'motor_l1', 'base'), /motor/i);
assert.match(portHint({ id: 'button', port: 'd34' }, 'd35', 'base'), /D34/); // right size, wrong port: says where it goes
assert.equal(portHint({ id: 'servo', port: 'servo' }, 'servo', 'base'), null);
assert.equal(portHint({ id: 'battery', port: 'bat' }, 'bat', 'base'), null);
// Jr. Explorer board
assert.match(portHint({ id: 'led', port: 'op1' }, 'ip1', 'jr'), /output/);
assert.match(portHint({ id: 'button', port: 'ip1' }, 'op1', 'jr'), /input/);
assert.equal(portHint({ id: 'tt_motor', port: 'cn2' }, 'cn2', 'jr'), null);
assert.match(portHint({ id: 'tt_motor', port: 'cn2' }, 'ip2', 'jr'), /motor/i);
// why lines
assert.ok(/D19/.test(whyLine({ id: 'ultrasonic', port: 'ultrasonic' }, 'base')) && /D18/.test(whyLine({ id: 'ultrasonic', port: 'ultrasonic' }, 'base')));
assert.match(whyLine({ id: 'led', port: 'd34' }, 'base'), /GPIO 34, which can only read/);
assert.match(whyLine({ id: 'led', port: 'op1' }, 'jr'), /IP1/);
// ESP32 Board kit: jumper wire to one pin of a 3-pin column (inner signal, middle GND, outer +5V)
assert.equal(rcHint({ role: 'sig', col: 'd13', dir: 'out' }, { role: 'sig', col: 'd13' }), null);
assert.equal(rcHint({ role: 'gnd', col: 'd13' }, { role: 'gnd', col: 'd27' }), null); // any GND pin is the same GND
assert.match(rcHint({ role: '5v', col: 'd27' }, { role: 'sig', col: 'd27' }), /\+5V/);
assert.match(rcHint({ role: 'gnd', col: 'd27' }, { role: '5v', col: 'd27' }), /GND/);
assert.match(rcHint({ role: 'sig', col: 'd25', dir: 'out' }, { role: 'sig', col: 'd19' }), /motor/);
assert.match(rcHint({ role: 'sig', col: 'd13', dir: 'out' }, { role: 'sig', col: 'd34' }), /input-only/);
assert.match(rcHint({ role: 'sig', col: 'd26', dir: 'in' }, { role: 'sig', col: 'd25' }), /D26/);
assert.equal(rcHint({ role: 'mot', col: 'motor_l', at: 1 }, { role: 'mot', col: 'motor_l' }), null); // a motor lead on LEFT MOTOR
assert.match(rcHint({ role: 'mot', col: 'motor_l', at: 1 }, { role: 'sig', col: 'd4' }), /LEFT MOTOR/); // never on a pin column
assert.match(rcHint({ role: 'sig', col: 'd4', dir: 'out' }, { role: 'mot', col: 'motor_l' }), /motor header/);
console.log('ok');
