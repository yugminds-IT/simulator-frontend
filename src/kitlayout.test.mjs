// node src/kitlayout.test.mjs: the parts-mat zone layout keeps every cut-out inside its cell, compartment and box, with no overlaps
import assert from 'node:assert/strict';
import { layoutBox } from './kitlayout.js';

const ESP = [['Brain', [[80, 140]]], ['Cables', [[151, 40], [136, 26], [142, 26], [148, 26]]], ['Input', [[178, 36], [182, 36], [98, 67], [80, 36]]],
  ['Output', [[168, 84], [57, 32], [64, 63], [89, 20]]], ['Power & motion', [[170, 98], [310, 73], [77, 67]]], ['Robot body', [[263, 156], [84, 68], [232, 70]]]]; // copies in one cluster: 2 IR, 2 LDR, 4 motors and 4 wheels (2 × 2); the chassis as stacked decks, brackets and a hardware tray
const JR = [['Brain', [[91, 59]]], ['Cables', [[127, 23], [127, 25]]], ['Input', [[71, 49], [49, 70], [152, 48, 'ldr'], [152, 48, 'ir'], [76, 48], [107, 29], [100, 35]]],
  ['Output', [[71, 48, 'led'], [71, 48, 'led'], [71, 48, 'led'], [71, 48]]], ['Power & motion', [[48, 83], [170, 46], [152, 73]]], ['Robot body', [[210, 150], [64, 64], [112, 52], [84, 32], [232, 70]]]]; // the 3 tinted LEDs are separate copies of one kind; the 2WD chassis as deck, caster, discs, brackets and tray
const inside = (a, b) => a.x >= b.x - 1e-6 && a.z >= b.z - 1e-6 && a.x + a.w <= b.x + b.w + 1e-6 && a.z + a.d <= b.z + b.d + 1e-6;
const apart = (a, b) => a.x + a.w <= b.x + 1e-6 || b.x + b.w <= a.x + 1e-6 || a.z + a.d <= b.z + 1e-6 || b.z + b.d <= a.z + 1e-6;
for (const kit of [ESP, JR]) {
  const secs = kit.map(([name, items], cat) => ({ name, cat, items: items.map(([w, d, kind]) => ({ w, d, kind })) })), L = layoutBox(secs), box = { x: 0, z: 0, w: L.W, d: L.D };
  assert.equal(L.cells.length, secs.reduce((n, s) => n + s.items.length, 0), 'every part has a cell');
  assert.equal(new Set(L.cells.map((c) => `${c.s}:${c.k}`)).size, L.cells.length, 'each part once');
  L.blocks.forEach((b, i) => { assert.ok(inside(b, box), `${b.name} in the box`); L.blocks.slice(i + 1).forEach((o) => assert.ok(apart(b, o), `${b.name} / ${o.name} apart`)); });
  L.cells.forEach((c, i) => {
    const t = secs[c.s].items[c.k], b = L.blocks.find((x) => x.name === secs[c.s].name);
    assert.equal(c.cut.w, t.w); assert.equal(c.cut.d, t.d);
    assert.ok(inside(c.cut, c), 'cut-out in its cell'); assert.ok(inside({ ...c, d: c.d + L.LBL }, b), 'cell and its name in its compartment');
    L.cells.slice(i + 1).forEach((o) => assert.ok(apart({ ...c, d: c.d + L.LBL }, { ...o, d: o.d + L.LBL }), 'cells apart'));
  });
  secs.forEach((sec, si) => { // copies of a part start their own row and share it: one z per kind, no other part on it
    const C = L.cells.filter((c) => c.s === si), z = (k) => C.find((c) => c.k === k).z;
    sec.items.forEach((t, k) => { if (!t.kind || sec.items.filter((u) => u.kind === t.kind).length < 2) return; sec.items.forEach((u, j) => { if (u.kind === t.kind) assert.equal(z(j), z(k), `${sec.name}: ${t.kind} copies on one row`); else assert.notEqual(z(j), z(k), `${sec.name}: ${t.kind} row is its own`); }); });
  });
  const mat = layoutBox(secs, { GAP: 16, SEP: 16, HEAD: 22, LBL: 32, maxW: 1000 }); // the parts mat: same packing at mat scale, never wider than the mat
  assert.ok(mat.W <= 1000 + 1e-6, `mat ${mat.W.toFixed(0)} wide`);
  assert.ok(mat.W / mat.D > 1 && mat.W / mat.D < 2.2, `mat shape ${mat.W.toFixed(0)} × ${mat.D.toFixed(0)}`); // wider than deep, so it fits the desk
}
console.log('kit box layout ok');
