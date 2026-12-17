// "Explore your kit" for the Jr. Explorer and ESP32 Board kits: every Components part laid out on a parts mat, sorted into the
// same printed zones as the Components list, and the kit's own box beside it. On first open the lid lifts and each part flies
// out of its foam pocket to its spot on the mat (as the Robo Coders kit box in build.js does with the robot's parts).
import * as THREE from 'three';
import { makeKitBox, makeMat, makeDesk, boxOf, LED_BODY } from './build.js';
import { layoutBox } from './kitlayout.js';

const MM = 0.001;
const B = (x, y) => new THREE.Vector3(x * MM, 0, -y * MM); // parts-mat mm (x right, y towards the back) → world
const MAT = { w: 1000, cx: -330 }, BOX_AT = B(520, 0); // the box sits where the Robo Coders box does: on the right of the desk
const SMALL = 60, BIG_K = 2; // ponytail: parts under 60 mm are drawn 2× so they read on a 1 m mat (the Robo Coders mat does the same)
const MAT_LAY = { ratio: 1.5, GAP: 16, SEP: 16, HEAD: 22, LBL: 32, maxW: MAT.w }, TITLE = 40; // mm: the mat's zones packed like the box's compartments (kitlayout.js), at mat scale; the mat's title strip
const CH = 7.5; // mm per character of a name label at the default view
const FLAT = { wheel: new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), Math.PI / 2) }; // a wheel lies on its side
const KT = { LID: [600, 900], START: 1500, STEP: 60, LIFT: 300, ARC: 750 };

/** groups: [[group name, [part ids]]] in Components order (RC_PART_GROUPS / JR_PART_GROUPS), only parts that have a model.
 *  name(id) → its label. qty: { id: count | [{ tint, label, set, cols, inBox, scale, model }] } (model: one pocket of a part packed in several, e.g. the chassis decks, brackets and tray) (default one of each). look: { rim (box colour), card: { bg, band, title, sub, foot } } → { world, unbox, kitInside, infoFor } */
export async function createKitBox({ stage, getModel, url, groups, name, look, qty = {} }) {
  const world = new THREE.Group(), desk = new THREE.Group(), deco = new THREE.Group();
  const list = (await Promise.all(groups.flatMap(([g, ids], cat) => ids.flatMap((id) => {
    const q = qty[id], copies = Array.isArray(q) ? q : [{ set: q || 1 }]; // qty: a count (all of them in one cluster, as the Robo Coders mat), or one { tint, label, set } per item
    return copies.map(async ({ tint, label, set = 1, cols: c0, inBox, scale = 1, model }) => {
      let obj = (await getModel(url(model || id))).clone(true);
      if (FLAT[id]) { const g0 = new THREE.Group(); obj.quaternion.premultiply(FLAT[id]); g0.add(obj); obj = g0; } // lies flat, on the mat and in the box
      if (set > 1) { // a cluster: copies in a grid, as the Robo Coders box packs its wheels and motors
        const g = new THREE.Group(), s0 = boxOf([obj]).getSize(new THREE.Vector3()), cols = c0 || (s0.x > 2 * s0.z ? Math.ceil(set / 2) : Math.ceil(Math.sqrt(set))); // long parts (motors) two deep: 2 stack, 4 go 2 × 2
        for (let i = 0; i < set; i++) { const o = i ? obj.clone(true) : obj; o.position.x += (i % cols) * (s0.x + 6 * MM); o.position.z += Math.floor(i / cols) * (s0.z + 6 * MM); g.add(o); }
        if (inBox) g.userData.extra = g.children.slice(inBox); // only the first inBox copies show in the box; the rest (and the battery's lead) join them on the mat
        obj = g;
      }
      obj.scale.multiplyScalar(scale); // drawn bigger in the box (RC_BOX)
      if (id === 'battery') { const lead = []; obj.traverse((o) => { if (/^battery_(lead|plug)/.test(o.name)) lead.push(o); }); obj.userData.extra = lead; } // its own lead stays out of the box
      obj.updateMatrixWorld(true);
      const s = boxOf([obj]).getSize(new THREE.Vector3());
      if (Math.max(s.x, s.z) / MM < SMALL) obj.scale.multiplyScalar(BIG_K);
      obj.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.userData.kitItem = id; } if (tint && o.name === 'led_lens') { o.material = o.material.clone(); o.material.color.set(LED_BODY[tint]); } });
      return { id, kind: model || id, cat, group: g, label: label || (set > 1 ? `${set}× ${name(id)}` : name(id)), obj };
    });
  })))).filter(Boolean);

  // --- the mat: one printed zone per group, zones packed side by side (as the box's compartments), each part in a cell with its name under it
  list.forEach((it) => { it.obj.updateMatrixWorld(true); const s = boxOf([it.obj]).getSize(new THREE.Vector3()); it.w = s.x / MM; it.d = s.z / MM; it.lw = Math.max(it.w, it.label.length * CH + 24); }); // room for its name label too
  const msecs = groups.map(([g], cat) => ({ name: g, cat, items: list.filter((it) => it.cat === cat).map((it) => ({ w: it.lw, d: it.d, kind: it.kind, it })) })).filter((x) => x.items.length);
  const ml = layoutBox(msecs, MAT_LAY), M = { w: ml.W, d: ml.D + TITLE, cx: MAT.cx + (MAT.w - ml.W) / 2 }, top = M.d / 2 - TITLE, X = (x) => x - ml.W / 2; // the mat's right edge stays by the box
  const printed = ml.blocks.map((b) => [b.name, b.cat, X(b.x), X(b.x + b.w), top - b.z - b.d, top - b.z]);
  ml.cells.forEach((cl) => {
    const it = msecs[cl.s].items[cl.k].it, b = ml.blocks.find((x) => x.name === msecs[cl.s].name);
    it.x = X(cl.cut.x + cl.cut.w / 2); it.y = top - cl.cut.z - cl.cut.d / 2;
    it.zone = [[X(b.x), top - b.z], [X(b.x + b.w), top - b.z], [X(b.x + b.w), top - b.z - b.d], [X(b.x), top - b.z - b.d]];
  });
  const D = M.d;
  world.add(makeDesk(), makeMat(M, 'PARTS MAT', true, printed), desk, deco);
  list.forEach((it) => { // bbox centre on its spot, bottom on the mat
    desk.add(it.obj); it.obj.position.set(0, 0, 0); it.obj.updateMatrixWorld(true);
    const b = boxOf([it.obj]), c = b.getCenter(new THREE.Vector3());
    it.obj.position.copy(B(M.cx + it.x, it.y)).sub(new THREE.Vector3(c.x, 0, c.z)).setY(-b.min.y + 0.4 * MM);
    it.obj.updateMatrixWorld(true);
  });

  // --- the box: a foam pocket per part, sorted like the Components list (inputs and outputs in their own rows)
  const P = 0.004, slots = list.map((it) => {
    const qTo = it.obj.quaternion.clone(), qBox = qTo, ex = it.obj.userData.extra || []; // every part lies in the box as it lies on the mat
    const up = ex.map((o) => o.parent);
    ex.forEach((o) => o.removeFromParent()); // the pocket fits what shows in the box
    it.obj.updateMatrixWorld(true);
    const b = boxOf([it.obj]), sz = b.getSize(new THREE.Vector3()), c = b.getCenter(new THREE.Vector3());
    ex.forEach((o, j) => up[j].add(o));
    it.obj.quaternion.copy(qTo); it.obj.updateMatrixWorld(true);
    return { it, w: sz.x + 2 * P, d: sz.z + 2 * P, h: sz.y, label: it.label, cat: it.cat, qTo, qBox,
      to: it.obj.position.clone(), off: it.obj.position.clone().sub(new THREE.Vector3(c.x, b.min.y, c.z)), local: new THREE.Vector3(P + sz.x / 2, 0, P + sz.z / 2) };
  });
  // as the Robo Coders box: the big parts first (deepest first), then a row of inputs, then a row of outputs; each row runs the full width
  const secOf = (sl) => ({ Input: 1, Output: 2 }[groups[sl.cat][0]] ?? 0);
  const cab = slots.filter((sl) => groups[sl.cat][0] === 'Cables');
  let boxSlots = slots;
  if (cab.length > 1) { // the cables share one pocket, one above the other, as the Robo Coders "JST cables" pocket
    const w = Math.max(...cab.map((sl) => sl.w)), names = cab.map((sl) => sl.label).join(' + ');
    let z = 0;
    cab.forEach((sl) => { sl.local.x += (w - sl.w) / 2; sl.local.z += z; z += sl.d; });
    boxSlots = [...slots.filter((sl) => !cab.includes(sl)), { it: cab[0].it, w, d: z, h: Math.max(...cab.map((sl) => sl.h)), label: names.length <= 28 ? names : 'Cables', cat: cab[0].cat, parts: cab }];
  }
  boxSlots.forEach((sl) => { sl.sec = secOf(sl); sl.order = list.indexOf(sl.it); });
  const packed = [...boxSlots].sort((a, b) => a.sec - b.sec || (a.sec ? a.order - b.order : b.d - a.d));
  const kit = makeKitBox(packed, { at: BOX_AT, fit: true, ...look });
  packed.forEach((x, i) => (x.parts || [x]).forEach((p) => { p.pocketAt = kit.pockets[i]; }));
  world.add(kit.g);
  slots.forEach((x) => { x.pocket = x.pocketAt.clone().add(x.local); });
  const movers = [...slots].sort((a, b) => list.indexOf(a.it) - list.indexOf(b.it)); // fly out in Components order

  const clamp = (k) => Math.min(1, Math.max(0, k)), out3 = (k) => 1 - (1 - k) ** 3, back = (k) => 1 + 2.4 * (k - 1) ** 3 + 1.4 * (k - 1) ** 2;
  function place(t) {
    kit.lid.rotation.x = -1.95 * back(clamp((t - KT.LID[0]) / KT.LID[1]));
    const v = new THREE.Vector3();
    movers.forEach((m, i) => {
      const t0 = KT.START + i * KT.STEP, up = out3(clamp((t - t0) / KT.LIFT)), u = clamp((t - t0 - KT.LIFT) / KT.ARC), e = out3(u);
      v.copy(m.pocket).add(m.off).lerp(m.to, e);
      v.y += up * (kit.H + 0.02) * (1 - e) + Math.sin(Math.PI * u) * 0.08;
      m.it.obj.position.copy(v);
      m.it.obj.userData.extra?.forEach((o) => { o.visible = e > 0; });
      if (m.qBox !== m.qTo) m.it.obj.quaternion.slerpQuaternions(m.qBox, m.qTo, e); // flat in the box, upright on the mat
    });
  }

  // --- labels and camera
  const k = Math.max(1, D / 730), DESK_T = B(M.cx, 0).add(new THREE.Vector3(0, 0, 0.06 * k * k)), DESK_P = DESK_T.clone().add(new THREE.Vector3(0, 1.42 * k, 0.62 * k)); // a deeper mat: further back, front row clear of the toolbar
  let anchors = [];
  function labels(on) {
    anchors.forEach((a) => deco.remove(a)); anchors = [];
    if (!on) return stage.setCallouts([]);
    stage.setCallouts(list.map((it, i) => {
      const b = boxOf([it.obj]), a = new THREE.Object3D();
      a.position.set((b.min.x + b.max.x) / 2, b.min.y, b.max.z + 5 * MM); deco.add(a); anchors.push(a); // on the mat in front of it: a tall part (a standing wheel) never hides under its own name
      return { obj: a, title: it.label, part: `kit:${i}`, below: true, zone: it.zone.map(([x, zy]) => B(M.cx + x, zy)) };
    }));
    stage.setPills(true);
  }
  function desktop(ms = 1100) { place(Infinity); stage.look(DESK_T, DESK_P, ms); labels(true); }

  return {
    world, opened: false,
    count: list.length,
    /** show the scene; animate: the lid opens and the parts fly out, else straight to the mat */
    unbox(animate) {
      stage.untick('kitbox');
      stage.show(world, 1.0);
      if (!animate) return desktop(1);
      place(0); labels(false);
      const bc = BOX_AT.clone().add(new THREE.Vector3(0, 0.03, 0));
      stage.look(bc, bc.clone().add(new THREE.Vector3(0, 0.36, 0.42)), 1);
      const t0 = performance.now(), end = KT.START + movers.length * KT.STEP + KT.LIFT + KT.ARC;
      let flew = false;
      stage.tick('kitbox', () => {
        const t = performance.now() - t0;
        place(t);
        if (!flew && t > KT.START - 200) { flew = true; stage.look(DESK_T.clone().add(new THREE.Vector3(0.18, 0, 0)), DESK_P.clone().add(new THREE.Vector3(0.3, 0.15, 0.2)), 2600); }
        if (t > end) { stage.untick('kitbox'); desktop(); }
      });
    },
    /** Look inside the box: every part back in its pocket, lid open, camera straight down. false: back on the mat. */
    kitInside(on) {
      stage.untick('kitbox');
      if (!on) return desktop();
      place(KT.START - 1); labels(false);
      const c = stage.camera, d = Math.max(kit.W / c.aspect, kit.D * 1.25) / 2 / Math.tan(THREE.MathUtils.degToRad(c.fov / 2)) * 1.12; // the box fills the view; room for the open lid and the toolbar
      const t = BOX_AT.clone().add(new THREE.Vector3(0, 0, kit.D * 0.05));
      stage.look(t, t.clone().add(new THREE.Vector3(0, d, 0.02)), 1200);
    },
    /** a clicked label (kit:i) or mesh name → { part, label, group } */
    infoFor(key) {
      const it = key.startsWith('kit:') ? list[+key.slice(4)] : list.find((x) => x.obj.getObjectByName(key));
      return it && { part: it.id, label: it.label, group: it.group };
    },
  };
}
