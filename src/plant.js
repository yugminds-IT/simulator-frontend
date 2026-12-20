// Plant-alarm lesson: a potted houseplant beside the Jr. board's motor pins, the soil sensor's fork probe pushed upright into
// its soil, as you test it for real. Built in the sensor module's own mm (three.js axes, Y up). The soil darkens as it gets
// wetter (stage.wet recolours it); a dry plant sags and fades, a watered one lifts its leaves and turns deep green.
import * as THREE from 'three';

const D2R = Math.PI / 180;
const POT = { r0: 19, r1: 27, h: 42 }, SOIL_Y = 37;                  // foot and top radius, height; soil surface
const PIVOT = new THREE.Vector3(-42, 1.6, 0);                          // the probe's header end, where it lies in the flat model
const PROBE = ['soil_probe', 'soil_probe_a', 'soil_probe_b', 'soil_probe_header', 'soil_probe_header_holes', 'soil_jumper_b', 'anchor_soil_probe', 'anchor_soil_probe_header']; // jumper_b: the cable's plug on the probe's header
const mat = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.8, ...o });
const rnd = (() => { let s = 7; return () => ((s = (s * 16807) % 2147483647) / 2147483647); })(); // same plant every time

/** A heart-shaped leaf, base at the origin, tip along +z, folded a little along its midrib, pale vein down the middle. */
function leafGeometry() {
  const L = 1, W = 0.4, s = new THREE.Shape();
  s.moveTo(0, 0.1 * L);
  s.bezierCurveTo(-0.35 * W, -0.12 * L, -1.05 * W, 0.05 * L, -W, 0.38 * L);
  s.bezierCurveTo(-0.95 * W, 0.66 * L, -0.4 * W, 0.86 * L, 0, L);
  s.bezierCurveTo(0.4 * W, 0.86 * L, 0.95 * W, 0.66 * L, W, 0.38 * L);
  s.bezierCurveTo(1.05 * W, 0.05 * L, 0.35 * W, -0.12 * L, 0, 0.1 * L);
  const g = new THREE.ShapeGeometry(s, 14), p = g.attributes.position, c = [];
  const dark = new THREE.Color(0x2c6e34), light = new THREE.Color(0x8fcf6a), col = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), t = p.getY(i);                                  // across, along
    p.setXYZ(i, x, 0.18 * Math.abs(x) - 0.12 * t * t, t);                // fold along the midrib, tip curling down
    col.copy(dark).lerp(light, Math.max(Math.exp(-Math.abs(x) / 0.025) * 0.8, (1 - t) * 0.25));
    c.push(col.r, col.g, col.b);
  }
  g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3));
  g.computeVertexNormals();
  return g;
}

/** Stands the probe in a potted plant beside the Jr. board's motor pins. node = the module's 'soil' object, board = the kit base.
 *  Returns { set(level 0..100) }. */
export function createPlantRig(node, board) {
  const rig = new THREE.Group(); rig.name = 'plant_rig'; node.add(rig);
  const shadow = (o) => { o.traverse((m) => { if (m.isMesh) { m.castShadow = m.receiveShadow = true; } }); return o; };

  // where it goes, in the module's mm: just outside the board edge, between the CN1 and CN2 motor sockets
  node.updateMatrixWorld(true);
  const inv = node.matrixWorld.clone().invert(), local = (v) => v.applyMatrix4(inv);
  const at = (n) => { const o = board?.getObjectByName(n); return o && local(o.getWorldPosition(new THREE.Vector3())); };
  const c1 = at('anchor_jr_board_cn1_pin1'), c2 = at('anchor_jr_board_cn2_pin1');
  const mid = c1 && c2 ? c1.clone().add(c2).multiplyScalar(0.5) : new THREE.Vector3(-70, 0, 48);
  const mid0 = local(new THREE.Box3().setFromObject(board?.getObjectByName('jr_board') ?? node).getCenter(new THREE.Vector3()));
  const out = mid.clone().sub(mid0).setY(0).normalize();               // away from the board's middle
  const C = mid.clone().addScaledVector(out, POT.r1 + 14).setY(0);       // pot centre on the desk
  const toMod = new THREE.Vector3(-24, 0, -1.3).sub(C).setY(0).normalize(); // towards the module's cable socket
  const TO = C.clone().addScaledVector(toMod, POT.r1 * 0.5).setY(SOIL_Y + 23); // probe header, prongs 18 mm deep in the soil

  // the pot: sunflower-glazed ceramic with an unglazed clay foot, rolled lip and a saucer
  const pot = new THREE.Group(); pot.position.copy(C); rig.add(pot);
  const glaze = mat(0xf2b134, { roughness: 0.28, metalness: 0.02, side: THREE.DoubleSide }), clay = mat(0xc98a5e, { roughness: 0.95, side: THREE.DoubleSide });
  const prof = [[0, 3], [POT.r0, 3], [POT.r0 + 0.4, 6], [POT.r1 - 1, POT.h - 4], [POT.r1 + 1.4, POT.h - 2.5], [POT.r1 + 1.6, POT.h],
    [POT.r1 - 1.2, POT.h + 0.4], [POT.r1 - 2.4, POT.h - 3], [POT.r0 - 2, 5]].map(([r, y]) => new THREE.Vector2(r, y));
  pot.add(new THREE.Mesh(new THREE.LatheGeometry(prof, 56), glaze));
  pot.add(new THREE.Mesh(new THREE.CylinderGeometry(POT.r0 + 0.3, POT.r0 - 0.6, 3.2, 56).translate(0, 4.4, 0), clay)); // bare foot ring
  const saucer = [[0, 0], [POT.r0 + 7, 0], [POT.r0 + 9, 3.4], [POT.r0 + 8, 3.6], [POT.r0 + 6, 1.4], [0, 1.4]].map(([r, y]) => new THREE.Vector2(r, y));
  pot.add(new THREE.Mesh(new THREE.LatheGeometry(saucer, 56), clay));

  // the soil: a lumpy top with crumbs (they share its colour, so all of it darkens when watered) and two pale pebbles
  const soilGeo = new THREE.CircleGeometry(POT.r1 - 2.2, 48, 0, Math.PI * 2).rotateX(-Math.PI / 2), sp = soilGeo.attributes.position;
  for (let i = 0; i < sp.count; i++) sp.setY(i, (rnd() - 0.5) * 1.2);
  soilGeo.computeVertexNormals();
  const soil = new THREE.Mesh(soilGeo, mat(0x8a6a45, { roughness: 1 })); soil.position.y = SOIL_Y; pot.add(soil);
  const crumb = new THREE.DodecahedronGeometry(1, 0);
  for (let i = 0; i < 26; i++) {
    const a = rnd() * Math.PI * 2, r = Math.sqrt(rnd()) * (POT.r1 - 5), k = 0.6 + rnd() * 1.1, m = new THREE.Mesh(crumb, soil.material);
    m.position.set(Math.cos(a) * r, SOIL_Y + 0.3, Math.sin(a) * r); m.scale.set(k, k * 0.6, k); m.rotation.set(rnd() * 3, rnd() * 3, 0); pot.add(m);
  }
  [[-9, 12, 2.4], [14, -6, 1.8]].forEach(([x, z, k]) => {
    const p = new THREE.Mesh(new THREE.SphereGeometry(k, 12, 8), mat(0xd9d2c3, { roughness: 0.6 })); p.scale.y = 0.6; p.position.set(x, SOIL_Y + 0.6, z); pot.add(p);
  });
  shadow(pot);

  // the plant: a pothos, heart leaves on arching stems around a crown, a young leaf still rolled up in the middle
  const leafMat = mat(0xffffff, { vertexColors: true, roughness: 0.42, side: THREE.DoubleSide }), stemMat = mat(0x6a9a3c, { roughness: 0.6 });
  const plant = new THREE.Group(); plant.position.copy(C).addScaledVector(toMod, -7).setY(SOIL_Y); rig.add(plant);
  const leafGeo = leafGeometry(), stems = [];
  for (let i = 0; i < 13; i++) {
    const s = 16 + rnd() * 14 - (i > 8 ? 6 : 0), L = 17 + rnd() * 8 - (i > 8 ? 5 : 0); // stem and leaf length; the last few are young and small
    const yaw = new THREE.Group(); yaw.rotation.y = i * 137.5 * D2R + rnd() * 0.3; plant.add(yaw);
    const tilt = new THREE.Group(); yaw.add(tilt);
    const end = new THREE.Vector3(0, s * (0.95 + rnd() * 0.3), s * 0.5); // leaf bases stand above the rim, so the leaves arch out over it
    tilt.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(new THREE.Vector3(), new THREE.Vector3(0, s * 0.95, s * 0.12), end), 10, 0.55, 6), stemMat));
    const leaf = new THREE.Mesh(leafGeo, leafMat); leaf.scale.setScalar(L); leaf.position.copy(end);
    leaf.rotation.set((4 + rnd() * 14) * D2R, 0, (rnd() - 0.5) * 0.5); tilt.add(leaf);
    stems.push({ tilt, base: (rnd() * 10 - 14) * D2R });                    // how far this stem leans back when happy (stands tall)
  }
  const bud = new THREE.Mesh(new THREE.ConeGeometry(1.6, 13, 10).translate(0, 6.5, 0), mat(0x9ad46b, { roughness: 0.45 }));
  bud.rotation.z = 0.12; plant.add(bud);
  shadow(plant);

  // the probe: lifted from the flat model and pushed upright into the soil, header at the top
  const yaw = Math.atan2(toMod.x, toMod.z), probe = new THREE.Group(); rig.add(probe);
  const onProbe = (o) => o.isMesh && !o.name && (o.geometry.computeBoundingBox(), o.geometry.boundingBox.clone().applyMatrix4(o.matrix).getCenter(new THREE.Vector3()).x < -41); // its printed labels (in the module's mm)
  [...PROBE.map((n) => node.getObjectByName(n)), ...node.children.filter(onProbe)].forEach((o) => {
    if (o) { probe.add(o); o.position.sub(PIVOT); }                       // each part keeps its place on the probe
  });
  const grip = new THREE.Mesh(new THREE.BoxGeometry(34, 12, 28).translate(-12, 1, -1), new THREE.MeshBasicMaterial({ visible: false }));
  probe.add(grip); // a finger-sized invisible box over the probe's top: a click on it counts as the probe (stage hit boxes)
  const plug = node.getObjectByName('soil_jumper_b');
  const plugAt = () => { rig.updateMatrixWorld(true); return plug ? rig.worldToLocal(new THREE.Box3().setFromObject(plug).getCenter(new THREE.Vector3())) : probe.position.clone(); }; // its middle, not its origin

  // its two wires, re-run from the module across the desk, up the pot, over the lip and into the plug on the header
  const side = new THREE.Vector3(-toMod.z, 0, toMod.x), wall = (r, y) => C.clone().addScaledVector(toMod, r).setY(y);
  const wires = [['soil_wire_red', -2.7], ['soil_wire_black', 0]].map(([n, z]) => {
    const old = node.getObjectByName(n); if (!old) return null;
    old.visible = false;
    const w = new THREE.Mesh(new THREE.BufferGeometry(), old.material); w.name = n; w.userData.z = z; rig.add(w);
    return shadow(w);
  }).filter(Boolean);
  const route = (z, top) => { const o = (v, k = 1) => v.addScaledVector(side, (z + 1.35) * k);
    return [new THREE.Vector3(-24, 2.8, z), new THREE.Vector3(-32, 1.2, z), o(wall(POT.r0 + 14, 1.2)), o(wall(POT.r0 + 10, 5.5)), // over the saucer rim
      o(wall(POT.r0 + 4, 9)), o(wall(POT.r1 + 1.5, POT.h - 8)), o(wall(POT.r1 + 3, POT.h + 4)), // up outside the pot wall, over the lip
      o(top.clone().setY(top.y + 10), 0.6), o(top.clone(), 0.6)];
  };

  // pull it out and push it back in: lift = 0 (in the soil) .. 1 (held above the pot, tipped a little, as a hand lifts it)
  const LIFT = 30; let lift = 0, inSoil = true;
  const place = () => {
    probe.position.copy(TO).setY(TO.y + lift * LIFT);
    probe.rotation.set(0, yaw, (90 + lift * 14) * D2R, 'YXZ');
    const top = plugAt();
    wires.forEach((w) => { w.geometry.dispose(); w.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(route(w.userData.z, top)), 90, 0.6, 8); });
  };
  place();

  node.userData.wet = { children: [soil] }; // stage.wet('soil') recolours this soil instead of drawing its own bed over the flat probe
  const dry = new THREE.Color(0xd9c46a), wet = new THREE.Color(0xffffff);
  const rigApi = {
    soil, wires,
    /** the probe is in the soil (false: pulled out, it reads the air: dry) */
    get inSoil() { return inSoil; },
    onMove: null, // called with inSoil when the probe goes in or comes out
    /** push the probe in (true) or pull it out (false), as the panel's switch does */
    setInSoil(v) { lift = v ? 0 : 1; place(); if (inSoil !== v) { inSoil = v; rigApi.onMove?.(v); } },
    /** start dragging when obj is part of the probe: drag up to pull it out, down to push it in; a click flips it. Returns ray → void, with .drop() */
    grab(obj, ray0) {
      let p = obj; while (p && p !== probe) p = p.parent;
      if (!p) return null;
      const inv = rig.matrixWorld.clone().invert(), local = (r) => r.clone().applyMatrix4(inv), hit = new THREE.Vector3();
      const plane = new THREE.Plane().setFromNormalAndCoplanarPoint(local(ray0).direction.setY(0).normalize(), probe.position); // upright, facing the viewer
      const y = (r) => local(r).intersectPlane(plane, hit)?.y, y0 = y(ray0), o0 = lift;
      let moved = false;
      const tell = () => { if ((lift < 0.5) !== inSoil) { inSoil = lift < 0.5; rigApi.onMove?.(inSoil); } };
      const drag = (ray) => { const v = y(ray); if (v == null || y0 == null) return; const k = Math.min(1, Math.max(0, o0 + (v - y0) / LIFT)); moved ||= Math.abs(k - o0) > 0.06; lift = k; place(); tell(); };
      drag.drop = () => { lift = moved ? Math.round(lift) : 1 - Math.round(o0); place(); tell(); };
      return drag;
    },
    /** level 0..100: the soil's wetness. Dry stems sag and the leaves fade; watered ones lift and turn deep green. */
    set(level) {
      const k = Math.min(1, Math.max(0, level / 100));
      stems.forEach(({ tilt, base }) => { tilt.rotation.x = base + (1 - k) * 22 * D2R; });
      leafMat.color.copy(dry).lerp(wet, k);
      bud.visible = k > 0.3;
    },
  };
  return rigApi;
}
