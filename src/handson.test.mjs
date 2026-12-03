// Run: node src/handson.test.mjs — hands-on build: which parts get tightened, the hold-to-tighten clock, the best time.
import assert from 'node:assert/strict';
import { isFastener, tighten, bestTime } from './handson.js';

assert.ok(isFastener('bolt_fl_1') && isFastener('nut_fl_1') && isFastener('screw_t_1') && isFastener('stnut_1') && isFastener('bscrew_2'));
assert.ok(!isFastener('motor_fl') && !isFastener('standoff_1') && !isFastener('deck_top'));

const st = { done: 0, total: 8 };
tighten(st, true, 2);                 // 0.4 s per fastener
assert.equal(st.done, 5);
tighten(st, false, 1);                // let go: it pauses, nothing is lost
assert.equal(st.done, 5);
tighten(st, true, 2);
assert.equal(st.done, 8);             // never past the total

const mem = new Map(), store = { get: (k, d) => mem.get(k) ?? d, set: (k, v) => mem.set(k, v) };
assert.equal(mem.size, 0);            // nothing is saved until a build finishes
assert.equal(bestTime(store, 'chassis', 120), 120);
assert.equal(bestTime(store, 'chassis', 150), 120); // slower: the best stays
assert.equal(bestTime(store, 'chassis', 90), 90);
assert.equal(mem.get('buildBest:chassis'), 90);
console.log('handson: all checks passed');
