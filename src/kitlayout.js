// Zone layout for the Jr. / ESP32 parts mat (mm; it began as the kit box's foam insert, hence the names). Each section (a Components group) is its own compartment: a title strip, then a grid of
// cells, each as wide as its part, cut to its part's outline with the part's name printed under it. Compartments are packed side by side in rows;
// the column count of each and the box width are searched for the smallest box close to `ratio` (width : depth).

/** a compartment's rows for `cols` columns: copies of one part (same kind) start their own row, side by side (never wrapped: cols ≥ the most copies); other parts fill rows in order */
function rowsOf(items, cols) {
  const kind = (k) => items[k].kind ?? k, many = (k) => items.filter((_, j) => kind(j) === kind(k)).length > 1, rows = [];
  items.forEach((_, k) => { const cur = rows.at(-1); if (!cur || cur.length === cols || (kind(k - 1) !== kind(k) && (many(k) || many(k - 1)))) rows.push([k]); else cur.push(k); });
  return rows;
}

/** sections: [{ name, cat, items: [{ w, d, kind }] }] → { W, D, blocks: [{ name, cat, x, z, w, d }], cells: [{ s, k, x, z, w, d, cut: { x, z, w, d } }] }
 *  cells[*].s / .k: section and item index; x / z from the back-left inside corner; cut: the item's outline, centred in its cell */
export function layoutBox(sections, { ratio = 1.5, GAP = 5, SEP = 8, HEAD = 15, LBL = 13, maxW = Infinity } = {}) { // mm: between cells, between compartments (and at the walls), title strip, name strip; maxW caps the width
  const opts = sections.map((s) => { // every column count a compartment can have
    const n = s.items.length, run = Math.max(...s.items.map((t, k) => s.items.filter((u, j) => (u.kind ?? j) === (t.kind ?? k)).length));
    return Array.from({ length: n - run + 1 }, (_, c) => { const cols = c + run, rows = rowsOf(s.items, cols), rd = rows.map((r) => Math.max(...r.map((k) => s.items[k].d))), // each row as deep as its deepest part
        rw = rows.map((r) => r.reduce((m, k) => m + s.items[k].w + GAP, GAP)); // each cell as wide as its part
      return { cols, rows, rd, rw, w: Math.max(...rw), d: HEAD + rd.reduce((m, d) => m + d + LBL + GAP, 0) }; });
  });
  let best = null;
  const tryIt = (pick0) => [pick0.map((b, i) => ({ ...b, i })), pick0.map((b, i) => ({ ...b, i })).sort((a, b) => b.d - a.d)].forEach((pick) => { // Components order, or deepest first
    const minW = Math.max(...pick.map((b) => b.w)) + 2 * SEP, hiW = Math.max(minW, Math.min(maxW, pick.reduce((n, b) => n + b.w + SEP, SEP)));
    if (minW > maxW) return; // a compartment wider than the cap
    for (let k = 0; k <= 40; k++) {
      const W = minW + (hiW - minW) * (k / 40), shelves = [];
      pick.forEach((b, i) => { const sh = shelves.at(-1); if (!sh || sh.w + b.w + SEP > W) shelves.push({ list: [i], w: SEP + b.w + SEP, d: b.d }); else { sh.list.push(i); sh.w += b.w + SEP; sh.d = Math.max(sh.d, b.d); } });
      const D = shelves.reduce((n, sh) => n + sh.d + SEP, SEP), score = W * D * (1 + 0.6 * Math.abs(Math.log(W / D / ratio)));
      if (!best || score < best.score - 1e-6) best = { score, W, D, shelves, pick };
    }
  });
  const walk = (i, pick) => (i === opts.length ? tryIt(pick) : opts[i].forEach((o) => walk(i + 1, [...pick, o])));
  walk(0, []);
  if (!best) return layoutBox(sections, { ratio, GAP, SEP, HEAD, LBL }); // nothing fits the cap: as narrow as it goes
  const { W, D, shelves, pick } = best, blocks = [], cells = [];
  let z = SEP;
  shelves.forEach((sh) => {
    const extra = (W - sh.w) / sh.list.length; // the compartments of a row share its spare width and take its full depth
    let x = SEP;
    sh.list.forEach((i) => {
      const b = pick[i], w = b.w + extra, s = sections[b.i];
      blocks.push({ name: s.name, cat: s.cat, x, z, w, d: sh.d });
      const gz = (sh.d - HEAD - b.rd.reduce((m, d) => m + d + LBL, 0)) / b.rows.length; // cells spread evenly
      let cz = z + HEAD + gz / 2;
      b.rows.forEach((r, ri) => {
        const rd = b.rd[ri];
        const gx = GAP + (w - b.rw[ri]) / (r.length + 1); // the row's spare width spread evenly between its cells
        let cx = x + gx;
        r.forEach((k) => { const t = s.items[k]; cells.push({ s: b.i, k, x: cx, z: cz, w: t.w, d: rd, cut: { x: cx, z: cz + (rd - t.d) / 2, w: t.w, d: t.d } }); cx += t.w + gx; });
        cz += rd + LBL + gz;
      });
      x += w + SEP;
    });
    z += sh.d + SEP;
  });
  return { W, D, blocks, cells, LBL, HEAD };
}
