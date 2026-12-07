// A small Paint Editor for Chapter 8 ("Designing your own costume"): the book's tools on a square SVG canvas.
// Brush, line, circle, rectangle, fill, eraser, select (drag to move), text, duplicate, undo and clear. The drawing is a
// list of shapes; saving turns it into an SVG costume. Nothing leaves the page.
import { icon, esc } from './scratch-chapter.js';

const COLORS = ['#ef4444', '#f97316', '#facc15', '#22c55e', '#0ea5e9', '#6366f1', '#a855f7', '#ec4899', '#78350f', '#0f172a', '#ffffff'];
const TOOLS = [['select', 'Select: drag a shape to move it', 'M5 3l14 8-6 2-2 6z'], ['brush', 'Brush: draw freehand', 'M4 20c3 0 5-2 5-5l10-10-3-3L6 12c-3 0-4 2-4 4z'],
  ['eraser', 'Eraser: click or drag over shapes to rub them out', 'M7 20h10M5 15l9-9 5 5-9 9H8z'], ['fill', 'Fill: click a shape to colour it in', 'M6 12l7-7 7 7-7 7zM20 15c1 2 1 3 0 4'],
  ['text', 'Text: click where the words go', 'M5 6h14M12 6v14'], ['line', 'Line: drag a straight line', 'M5 19L19 5'],
  ['circle', 'Circle: drag a circle', 'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16z'], ['rect', 'Rectangle: drag a rectangle', 'M4 6h16v12H4z']];
const S = 180; // the canvas is 180 × 180

/** one shape as SVG. s: { t: brush|line|circle|rect|text, …, fill, stroke, dx, dy } */
const draw = (s, i) => {
  const at = `data-i="${i}" transform="translate(${s.dx || 0} ${s.dy || 0})"`;
  if (s.t === 'brush') return `<path ${at} d="${s.d}" fill="none" stroke="${s.stroke}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`;
  if (s.t === 'line') return `<line ${at} x1="${s.x1}" y1="${s.y1}" x2="${s.x2}" y2="${s.y2}" stroke="${s.stroke}" stroke-width="5" stroke-linecap="round"/>`;
  if (s.t === 'circle') return `<ellipse ${at} cx="${s.cx}" cy="${s.cy}" rx="${s.rx}" ry="${s.ry}" fill="${s.fill}" stroke="#1f2937" stroke-width="2.5"/>`;
  if (s.t === 'rect') return `<rect ${at} x="${s.x}" y="${s.y}" width="${s.w}" height="${s.h}" rx="3" fill="${s.fill}" stroke="#1f2937" stroke-width="2.5"/>`;
  return `<text ${at} x="${s.x}" y="${s.y}" fill="${s.fill}" font-size="18" font-weight="700" font-family="Figtree Variable, sans-serif" text-anchor="middle">${esc(s.text)}</text>`;
};
/** the drawing as a costume: an SVG string */
export const toSvg = (shapes) => `<svg viewBox="0 0 ${S} ${S}" aria-hidden="true">${shapes.map(draw).join('')}</svg>`;

/** the editor's HTML */
export const paintBox = () => `<div class="pe"><div class="pe-top"><label>Costume <input class="pe-name" value="costume1" maxlength="20" spellcheck="false"></label>
    <div class="pe-colors" role="radiogroup" aria-label="Colour">${COLORS.map((c, i) => `<button type="button" role="radio" data-c="${c}" style="--c:${c}" aria-checked="${i === 0}" aria-label="Colour ${c}"></button>`).join('')}</div>
    <label class="pe-txt">Text <input class="pe-text" value="Hi!" maxlength="16" spellcheck="false"></label>
    <span class="pe-acts"><button type="button" data-act="dup" title="Duplicate the selected shape">${icon('M8 8h12v12H8zM4 16V4h12')}<span>Duplicate</span></button><button type="button" data-act="undo" title="Undo">${icon('M9 14L4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3')}<span>Undo</span></button><button type="button" data-act="clear" title="Clear the canvas">${icon('M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13')}<span>Clear</span></button></span></div>
  <div class="pe-main"><div class="pe-tools" role="radiogroup" aria-label="Tools">${TOOLS.map(([k, t, d], i) => `<button type="button" role="radio" data-tool="${k}" title="${t}" aria-label="${t}" aria-checked="${i === 1}">${icon(d)}</button>`).join('')}</div>
    <svg class="pe-canvas" viewBox="0 0 ${S} ${S}" aria-label="Drawing canvas"><g class="pe-shapes"></g><g class="pe-sel"></g></svg>
    <div class="pe-side"><p class="pe-tip" aria-live="polite"></p><button type="button" class="pill amber pe-save">Save as a costume</button><div class="pe-saved"></div></div></div></div>`;

/** wire a paintBox. on(event): brush, shape, fill, erase, move, text, duplicate, save (with { name, svg }) */
export function wirePaint(root, on) {
  const svg = root.querySelector('.pe-canvas'), g = root.querySelector('.pe-shapes'), sel = root.querySelector('.pe-sel'), tip = root.querySelector('.pe-tip');
  let shapes = [], history = [], tool = 'brush', color = COLORS[0], picked = -1, live = null;
  const render = () => {
    g.innerHTML = shapes.map(draw).join('');
    const el = picked >= 0 && g.querySelector(`[data-i="${picked}"]`);
    sel.innerHTML = el ? (() => { const b = el.getBBox(), s = shapes[picked]; return `<rect x="${b.x + (s.dx || 0) - 3}" y="${b.y + (s.dy || 0) - 3}" width="${b.width + 6}" height="${b.height + 6}" fill="none" stroke="#2563eb" stroke-width="1.5" stroke-dasharray="4 3"/>`; })() : '';
  };
  const save = () => { history.push(JSON.stringify(shapes)); if (history.length > 50) history.shift(); };
  const at = (e) => { const p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; const q = p.matrixTransform(svg.getScreenCTM().inverse()); return [Math.round(q.x), Math.round(q.y)]; };
  const shapeAt = (e) => { const el = document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-i]'); return el && g.contains(el) ? +el.dataset.i : -1; };
  const setTip = () => { tip.textContent = TOOLS.find(([k]) => k === tool)[1]; };
  root.querySelector('.pe-tools').addEventListener('click', (e) => { const b = e.target.closest('[data-tool]'); if (!b) return; tool = b.dataset.tool; root.querySelectorAll('[data-tool]').forEach((x) => x.setAttribute('aria-checked', String(x === b))); if (tool !== 'select') picked = -1; setTip(); render(); });
  root.querySelector('.pe-colors').addEventListener('click', (e) => { const b = e.target.closest('[data-c]'); if (!b) return; color = b.dataset.c; root.querySelectorAll('[data-c]').forEach((x) => x.setAttribute('aria-checked', String(x === b))); });
  root.querySelector('.pe-acts').addEventListener('click', (e) => {
    const k = e.target.closest('[data-act]')?.dataset.act;
    if (k === 'undo' && history.length) { shapes = JSON.parse(history.pop()); picked = -1; }
    if (k === 'clear' && shapes.length) { save(); shapes = []; picked = -1; }
    if (k === 'dup') { if (picked < 0) { tip.textContent = 'Pick the Select tool and click a shape first.'; return; } save(); shapes.push({ ...shapes[picked], dx: (shapes[picked].dx || 0) + 12, dy: (shapes[picked].dy || 0) + 12 }); picked = shapes.length - 1; on('duplicate'); }
    render();
  });
  svg.addEventListener('pointerdown', (e) => {
    const [x, y] = at(e), hit = shapeAt(e);
    svg.setPointerCapture(e.pointerId);
    if (tool === 'fill') { if (hit < 0) return; save(); shapes[hit] = { ...shapes[hit], fill: color, ...(shapes[hit].t === 'brush' || shapes[hit].t === 'line' ? { stroke: color } : {}) }; render(); return on('fill'); }
    if (tool === 'eraser') { live = { erase: true }; if (hit >= 0) { save(); shapes.splice(hit, 1); render(); on('erase'); } return; }
    if (tool === 'select') { picked = hit; if (hit >= 0) { save(); live = { move: hit, x, y, dx: shapes[hit].dx || 0, dy: shapes[hit].dy || 0 }; } render(); return; }
    if (tool === 'text') { const text = root.querySelector('.pe-text').value.trim() || 'Hi!'; save(); shapes.push({ t: 'text', x, y, text, fill: color }); render(); return on('text'); }
    save();
    const s = tool === 'brush' ? { t: 'brush', d: `M${x} ${y}`, stroke: color } : tool === 'line' ? { t: 'line', x1: x, y1: y, x2: x, y2: y, stroke: color }
      : tool === 'circle' ? { t: 'circle', cx: x, cy: y, rx: 0, ry: 0, fill: color } : { t: 'rect', x, y, w: 0, h: 0, fill: color };
    shapes.push(s); live = { draw: shapes.length - 1, x, y }; render();
  });
  svg.addEventListener('pointermove', (e) => {
    if (!live) return;
    const [x, y] = at(e);
    if (live.erase) { const hit = shapeAt(e); if (hit >= 0) { save(); shapes.splice(hit, 1); render(); on('erase'); } return; }
    if (live.move != null) { Object.assign(shapes[live.move], { dx: live.dx + x - live.x, dy: live.dy + y - live.y }); return render(); }
    const s = shapes[live.draw];
    if (s.t === 'brush') s.d += ` L${x} ${y}`;
    else if (s.t === 'line') Object.assign(s, { x2: x, y2: y });
    else if (s.t === 'circle') { const rx = Math.abs(x - live.x) / 2, ry = e.shiftKey ? rx : Math.abs(y - live.y) / 2; Object.assign(s, { cx: Math.min(x, live.x) + rx, cy: Math.min(y, live.y) + Math.abs(y - live.y) / 2, rx, ry }); }
    else Object.assign(s, { x: Math.min(x, live.x), y: Math.min(y, live.y), w: Math.abs(x - live.x), h: Math.abs(y - live.y) });
    render();
  });
  const up = () => {
    if (live?.draw != null) {
      const s = shapes[live.draw], tiny = (s.t === 'circle' && s.rx < 2) || (s.t === 'rect' && s.w < 3) || (s.t === 'line' && Math.hypot(s.x2 - s.x1, s.y2 - s.y1) < 3);
      if (tiny) { shapes.splice(live.draw, 1); history.pop(); render(); } else on(s.t === 'brush' ? 'brush' : 'shape');
    }
    if (live?.move != null) on('move');
    live = null;
  };
  svg.addEventListener('pointerup', up); svg.addEventListener('pointercancel', up);
  root.querySelector('.pe-save').addEventListener('click', () => {
    if (!shapes.length) { tip.textContent = 'Draw something first!'; return; }
    const name = root.querySelector('.pe-name').value.trim() || 'costume1', costume = toSvg(shapes);
    root.querySelector('.pe-saved').insertAdjacentHTML('beforeend', `<figure>${costume}<figcaption>${esc(name)}</figcaption></figure>`);
    tip.textContent = `Saved "${name}". Draw the next costume, or change this one and save again.`;
    on('save', { name, svg: costume });
    root.querySelector('.pe-name').value = name.replace(/\d*$/, (n) => String((+n || 1) + 1));
  });
  setTip(); render();
  return { shapes: () => shapes };
}
