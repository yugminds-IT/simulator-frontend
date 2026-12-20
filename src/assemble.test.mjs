// Run: node src/assemble.test.mjs — plays a lesson assembly on a fake clock and checks the order of events.
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { createAssembly } from './assemble.js';

let now = 0, queue = [];
globalThis.requestAnimationFrame = (f) => queue.push(f);
const frames = (sec) => { for (let i = 0; i < sec * 30; i++) { now += 1000 / 30; const q = queue; queue = []; q.forEach((f) => f(now)); } };

const tube = () => { const g = new THREE.BufferGeometry(); g.setIndex(Array.from({ length: 60 }, (_, i) => i)); return { geometry: g, visible: true }; };
const mod = (side) => ({ root: new THREE.Object3D(), home: new THREE.Vector3(side * 0.1, 0, 0), side, tubes: [tube()], plugs: [{ userData: { end: 'port' }, visible: true }] });
const kit = { modules: [mod(1), mod(1)] };
const acts = [], seen = [];
const a = createAssembly(kit, { act: (k) => acts.push(k), onStep: (i) => seen.push(i), highlight() {} });

a.seek(0);
assert.equal(kit.modules[1].root.visible, false);               // second module waits off-stage
frames(1.2);
assert.ok(kit.modules[0].root.position.distanceTo(kit.modules[0].home) < 1e-6); // first one has landed
assert.equal(kit.modules[0].plugs[0].visible, false);           // its port plug seats after the cable grows
frames(1.2);
assert.equal(kit.modules[0].plugs[0].visible, true);
frames(20);
assert.deepEqual(acts, ['reset', 'power-off', 'blocks', 'upload', 'power-on', 'observe']); // procedure in order, once each
assert.deepEqual(seen, [0, 1, 2, 3, 4, 5, 6, -1]);
assert.ok(a.done());

acts.length = 0;
a.seek(4);                                                       // replay from "upload": earlier steps applied at once
assert.deepEqual(acts, ['reset', 'power-off', 'blocks', 'upload']); // ...and the chosen step starts at once
// manual ("Wire it yourself"): each module flies in, then waits for the student's click before its cable grows
const kit2 = { modules: [mod(1), mod(-1)] }, acts2 = [], waits = [];
const m = createAssembly(kit2, { manual: true, act: (k) => acts2.push(k), onStep() {}, highlight() {}, onWait: (i) => waits.push(i) });
m.seek(0);
frames(5);
assert.equal(m.waiting, 0);
assert.equal(kit2.modules[0].tubes[0].visible, false);          // cable not grown yet
assert.equal(m.place(1), false);                                 // not the module that's waiting
assert.equal(m.place(0), true);
assert.equal(m.place(0), false);                                 // a click while the cable grows is ignored
frames(3);
assert.equal(m.waiting, 1);
m.auto();                                                        // "Wire it for me" from here
frames(30);
assert.ok(m.done());
assert.deepEqual(waits, [0, 1]);
kit2.modules.forEach((x) => assert.equal(x.tubes[0].geometry.drawRange.count, 60)); // every cable drawn once, in full
assert.deepEqual(acts2, ['reset', 'power-off', 'blocks', 'upload', 'power-on', 'observe']);
// a plug dropped into its port by hand: the whole cable is there at once, no growing
const kit3 = { modules: [mod(1), mod(1)] };
const d = createAssembly(kit3, { manual: true, act() {}, onStep() {}, highlight() {} });
d.seek(0);
frames(2);
assert.equal(d.waiting, 0);
assert.equal(d.place(0, true), true);
frames(0.1);
assert.equal(kit3.modules[0].tubes[0].geometry.drawRange.count, 60);
assert.equal(kit3.modules[0].plugs[0].visible, true);
// Jr. Explorer lessons: the Steps list has one line per assembly step (battery + modules, SW1 on, try it)
const { JR_LESSONS, jrSteps, jrWithBattery } = await import('./kit.js');
const { JR_PROCEDURE } = await import('./assemble.js');
for (const l of JR_LESSONS) assert.equal(jrSteps(l).length, jrWithBattery(l.kit).length + JR_PROCEDURE.length, l.id);
// Tech Explorers L1/L2 lesson builds: one line per module (battery included), then SW1 on and look
const { steps, withBattery } = await import('./kit.js');
const { levelLessons } = await import('./levels.js');
for (const l of [...levelLessons(1), ...levelLessons(2)].filter((x) => x.kit?.length && !x.chassis && !x.car)) assert.equal(steps({ ...l, setup: true }).length, withBattery(l.kit).length + JR_PROCEDURE.length, l.id);
console.log('assemble: all checks passed');
