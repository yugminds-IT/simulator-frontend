// Scratch Coding · Chapter 2 of the Robo Coders book, "Understanding Sprites and Backgrounds": what sprites are, adding,
// deleting and renaming them, costumes and sounds, backdrops from the library, and placing, sizing and turning a sprite on
// the stage. Every step runs in a "sprite lab": the Studio's stage, sprite info row, sprite list and backdrop column.
// Sprites and backdrops are original drawings; nothing is uploaded or saved to disk.
import { CH2_ID, ROBOT, sb } from './scratch.js';
import { chapterPage, esc, icon, quizGoals, missionTabs, wireMissions } from './scratch-chapter.js';
import { sfx } from './sfx.js';

const svg = (body, vb = '0 0 64 64') => `<svg viewBox="${vb}" aria-hidden="true"><g stroke="#0a1f4d" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">${body}</g></svg>`;
// the library: [name, [costume svg, costume svg]], first costume shown in the library
export const SPRITES = {
  robot: ['Robo', [ROBOT, ROBOT.replace('fill="#fbbf24"/><rect x="10"', 'fill="#ef4444"/><rect x="10"').replace(/r="2.6" fill="#0a1f4d"/g, 'r="1" fill="#0a1f4d"')]],
  ball: ['Ball', [svg('<circle cx="32" cy="34" r="22" fill="#f97316"/><path d="M12 30c12 6 28 6 40 0M32 12c-6 12-6 32 0 44" fill="none"/>'),
    svg('<ellipse cx="32" cy="44" rx="26" ry="14" fill="#f97316"/><path d="M8 42c14 4 34 4 48 0" fill="none"/>')]],
  star: ['Star', [svg('<path d="M32 6l7.6 16.4 17.9 2-13.3 12.2 3.7 17.7L32 45.4l-15.9 8.9 3.7-17.7L6.5 24.4l17.9-2z" fill="#fbbf24"/>'),
    svg('<path d="M32 6l7.6 16.4 17.9 2-13.3 12.2 3.7 17.7L32 45.4l-15.9 8.9 3.7-17.7L6.5 24.4l17.9-2z" fill="#fbbf24"/><circle cx="26" cy="29" r="1.5" fill="#0a1f4d"/><circle cx="38" cy="29" r="1.5" fill="#0a1f4d"/><path d="M27 36c3 3 7 3 10 0" fill="none"/>')]],
  fish: ['Fish', [svg('<path d="M8 32c8-14 30-16 40 0-10 16-32 14-40 0z" fill="#38bdf8"/><path d="M48 32l12-10v20z" fill="#38bdf8"/><circle cx="20" cy="29" r="2" fill="#0a1f4d"/>'),
    svg('<path d="M8 36c8-14 30-16 40 0-10 16-32 14-40 0z" fill="#38bdf8"/><path d="M48 36l12-14v18z" fill="#38bdf8"/><circle cx="20" cy="33" r="2" fill="#0a1f4d"/><circle cx="10" cy="16" r="3" fill="#fff"/><circle cx="16" cy="8" r="2" fill="#fff"/>')]],
  rocket: ['Rocket', [svg('<path d="M32 4c10 8 12 22 10 36H22C20 26 22 12 32 4z" fill="#e2e8f0"/><circle cx="32" cy="22" r="5" fill="#38bdf8"/><path d="M22 34l-8 10h10M42 34l8 10H40" fill="#ef4444"/>'),
    svg('<path d="M32 4c10 8 12 22 10 36H22C20 26 22 12 32 4z" fill="#e2e8f0"/><circle cx="32" cy="22" r="5" fill="#38bdf8"/><path d="M22 34l-8 10h10M42 34l8 10H40" fill="#ef4444"/><path d="M25 42c0 8 7 16 7 16s7-8 7-16z" fill="#fbbf24"/>')]],
  apple: ['Apple', [svg('<path d="M32 18c-12-6-24 2-22 16 2 14 12 24 22 20 10 4 20-6 22-20 2-14-10-22-22-16z" fill="#ef4444"/><path d="M32 18c0-6 2-10 6-12M34 12c6-4 12-2 14 2-6 2-10 2-14-2z" fill="#22c55e"/>'),
    svg('<path d="M32 18c-12-6-24 2-22 16 2 14 12 24 22 20 10 4 20-6 22-20 2-14-10-22-22-16z" fill="#84cc16"/><path d="M32 18c0-6 2-10 6-12M34 12c6-4 12-2 14 2-6 2-10 2-14-2z" fill="#22c55e"/>')]],
};
const bd = (body) => `<svg viewBox="0 0 480 360" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${body}</svg>`;
export const BACKDROPS = {
  space: ['Space', bd('<rect width="480" height="360" fill="#0b1640"/><g fill="#fff">' + [[40, 50], [120, 90], [200, 30], [300, 70], [420, 40], [80, 200], [380, 160], [250, 140], [450, 260], [160, 300]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.5"/>`).join('') + '</g><circle cx="370" cy="270" r="55" fill="#7c3aed"/><path d="M300 285c40-30 110-40 150-25" stroke="#c4b5fd" stroke-width="8" fill="none"/>')],
  jungle: ['Jungle', bd('<rect width="480" height="360" fill="#bbf7d0"/><rect y="270" width="480" height="90" fill="#4d7c0f"/><g fill="#15803d"><circle cx="60" cy="120" r="70"/><circle cx="200" cy="90" r="80"/><circle cx="360" cy="110" r="90"/><circle cx="470" cy="160" r="60"/></g><g fill="#78350f"><rect x="50" y="170" width="22" height="110"/><rect x="190" y="150" width="24" height="130"/><rect x="350" y="180" width="26" height="100"/></g>')],
  beach: ['Beach', bd('<rect width="480" height="360" fill="#7dd3fc"/><circle cx="400" cy="70" r="36" fill="#fde047"/><rect y="190" width="480" height="70" fill="#0284c7"/><rect y="250" width="480" height="110" fill="#fde68a"/><path d="M0 255c60-14 120 10 180 0s120-14 180 0 90 8 120 0" stroke="#fff" stroke-width="6" fill="none"/>')],
  city: ['City', bd('<rect width="480" height="360" fill="#fed7aa"/><g fill="#334155">' + [[10, 150, 70], [90, 100, 60], [160, 180, 80], [250, 70, 70], [330, 140, 60], [400, 110, 70]].map(([x, y, w]) => `<rect x="${x}" y="${y}" width="${w}" height="${300 - y}"/>`).join('') + '</g><rect y="300" width="480" height="60" fill="#64748b"/><path d="M0 330h480" stroke="#fff" stroke-width="4" stroke-dasharray="24 18"/>')],
  classroom: ['Classroom', bd('<rect width="480" height="360" fill="#fef3c7"/><rect y="270" width="480" height="90" fill="#b45309"/><rect x="110" y="50" width="260" height="140" rx="6" fill="#14532d" stroke="#78350f" stroke-width="10"/><path d="M140 90h80M140 120h120M140 150h60" stroke="#fff" stroke-width="5" stroke-linecap="round"/><circle cx="420" cy="70" r="24" fill="#fff" stroke="#334155" stroke-width="4"/><path d="M420 70V56M420 70h10" stroke="#334155" stroke-width="4"/>')],
  desert: ['Desert', bd('<rect width="480" height="360" fill="#fdba74"/><circle cx="90" cy="80" r="40" fill="#fef08a"/><path d="M0 250c80-40 160-40 240 0s160 40 240 0v110H0z" fill="#d97706"/><path d="M0 300c100-30 200-30 300 0s140 20 180 0v60H0z" fill="#b45309"/><path d="M370 260v-70M370 215h-18v-20M370 230h18v-25" stroke="#15803d" stroke-width="14" stroke-linecap="round" fill="none"/>')],
};
const BLANK = '<svg viewBox="0 0 480 360" aria-hidden="true"><rect width="480" height="360" fill="#fff"/></svg>';
const SOUNDS = { Pop: () => sfx.move(), Chime: () => sfx.ok(), Zoom: () => sfx.rev(), Beep: () => sfx.ping() };

const W = 240, H = 180, clamp = (v, m) => Math.max(-m, Math.min(m, v)), wrap = (d) => { const w = (((d + 180) % 360) + 360) % 360 - 180; return w === -180 ? 180 : w; };
const IC = { plus: 'M12 5v14M5 12h14', trash: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13', search: 'M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13zM15.5 15.5L20 20', paint: 'M4 20l4-1 11-11-3-3L5 16zM14 6l3 3',
  surprise: 'M12 3l2 5 5 .5-4 3.5 1.2 5L12 14.5 7.8 17l1.2-5-4-3.5 5-.5z', upload: 'M12 16V4M7 9l5-5 5 5M4 16v4h16v-4', play: 'M8 5.5v13l10.5-6.5z' };
const ic = (k) => icon(IC[k]);
const MENU = [['upload', 'Upload'], ['surprise', 'Surprise'], ['paint', 'Paint'], ['search', 'Choose from the library']];

/** the sprite lab's HTML. opts: { tabs (Costumes and Sounds tabs beside the stage), axes (x/y labels on the stage), target ([x, y] to reach), style (rotation style switch) } */
function lab(opts = {}) {
  const menu = (what) => `<div class="sl-choose"><button type="button" class="sl-cb" data-open="${what}" aria-label="Choose a ${what}" title="Choose a ${what}">${ic('plus')}</button>
    <div class="sl-menu" role="menu">${MENU.map(([k, t]) => `<button type="button" role="menuitem" data-how="${k}" data-what="${what}" title="${t}" aria-label="${t}">${ic(k)}</button>`).join('')}</div></div>`;
  return `<div class="sl${opts.tabs ? ' tabs' : ''}">
  ${opts.tabs ? `<div class="sl-ed"><div class="st-tabs"><span>Code</span><button type="button" data-sltab="costumes" class="on">Costumes</button><button type="button" data-sltab="sounds">Sounds</button></div>
    <div class="sl-costumes"><div class="sl-clist"></div><div class="sl-looks"><p>Looks blocks: click one to run it</p>
      <button type="button" class="st-run" data-fx="color">${sb(['looks', 's', 'change [color] effect by (25)'])}</button><button type="button" class="st-run" data-fx="bright">${sb(['looks', 's', 'change [brightness] effect by (20)'])}</button>
      <button type="button" class="st-run" data-fx="clear">${sb(['looks', 's', 'clear graphic effects'])}</button></div></div>
    <div class="sl-sounds" hidden><div class="sl-slist"></div><button type="button" class="pill ghost sl-addsnd">${ic('plus')}Choose a sound</button></div></div>` : ''}
  <div class="sl-right">
    <div class="sl-stage${opts.axes ? ' axes' : ''}"><div class="sl-bd"></div>${opts.axes ? '<span class="ax x0">x: −240</span><span class="ax x1">x: 240</span><span class="ax y0">y: 180</span><span class="ax y1">y: −180</span><span class="ax c">(0, 0)</span>' : ''}
      ${opts.target ? `<i class="sl-target" style="left:${((opts.target[0] + W) / (2 * W)) * 100}%;top:${((H - opts.target[1]) / (2 * H)) * 100}%"></i>` : ''}<div class="sl-sps"></div></div>
    <div class="sl-info"><label>Sprite <input data-f="name" maxlength="20" spellcheck="false"></label><label>x <input data-f="x" type="number" step="10"></label><label>y <input data-f="y" type="number" step="10"></label>
      <label>Size <input data-f="size" type="number" step="10" min="5" max="500"></label><label>Direction <input data-f="dir" type="number" step="15"></label>
      ${opts.style ? '<span class="sl-style" role="group" aria-label="Rotation style"><button type="button" data-style="all" aria-pressed="true">All around</button><button type="button" data-style="lr" aria-pressed="false">Left/right</button></span>' : ''}</div>
    <div class="sl-bottom"><div class="sl-list"><div class="sl-tiles"></div>${menu('sprite')}</div>
      <div class="sl-scol"><b>Stage</b><span class="sl-bdthumb"></span><small class="sl-bdn"></small>${menu('backdrop')}</div></div></div>
  <div class="sl-lib" hidden><div class="sl-libin" role="dialog" aria-modal="true"><header><b></b><button type="button" class="sl-x" aria-label="Back">Back</button></header><div class="sl-grid"></div></div></div>
  <div class="st-toast" role="status" hidden></div></div>`;
}

/** what a lab does. start: sprite kinds to begin with. on(event, lab) after every change: add (how), delete, rename, select, costume, color, sound, addsound, backdrop (how), pose (field), drag
 *  → { s: state, sel() the selected sprite, toast(text) } */
function wireLab(root, start, on) {
  const $ = (q) => root.querySelector(q), stageEl = $('.sl-stage');
  const st = { sprites: [], sel: 0, bds: [], bd: -1, style: 'all', sounds: ['Pop'] };
  const uniq = (n) => { let k = n, i = 2; while (st.sprites.some((x) => x.name === k)) k = `${n}${i++}`; return k; };
  const add = (kind, how, pos = [0, 0]) => { st.sprites.push({ kind, name: uniq(SPRITES[kind][0]), x: pos[0], y: pos[1], size: 100, dir: 90, costume: 0, color: 0, bright: 0 }); st.sel = st.sprites.length - 1; };
  start.forEach(([k, x, y]) => add(k, 'start', [x, y])); st.sel = 0;
  const sel = () => st.sprites[st.sel];
  const toast = (t) => { const el = $('.st-toast'); el.textContent = t; el.hidden = false; clearTimeout(el.timer); el.timer = setTimeout(() => { el.hidden = true; }, 3200); };
  const emit = (ev, d) => { draw(); on(ev, d, api); };
  const rnd = (m) => Math.round((Math.random() * 2 - 1) * m * 0.7 / 10) * 10;

  const look = (s) => SPRITES[s.kind][1][s.costume];
  const draw = () => {
    $('.sl-bd').innerHTML = st.bd < 0 ? BLANK : BACKDROPS[st.bds[st.bd]][1];
    $('.sl-sps').innerHTML = st.sprites.map((s, i) => {
      const turn = st.style === 'lr' ? `scaleX(${s.dir < 0 ? -1 : 1})` : `rotate(${s.dir - 90}deg)`;
      return `<div class="sl-sp${i === st.sel ? ' on' : ''}" data-sp="${i}" style="left:${((s.x + W) / (2 * W)) * 100}%;top:${((H - s.y) / (2 * H)) * 100}%;width:${14 * s.size / 100}%;transform:translate(-50%,-50%) ${turn};filter:hue-rotate(${s.color * 1.8}deg) brightness(${100 + s.bright}%)">${look(s)}</div>`;
    }).join('');
    $('.sl-tiles').innerHTML = st.sprites.map((s, i) => `<button type="button" class="sl-tile${i === st.sel ? ' on' : ''}" data-tile="${i}" aria-label="Select ${esc(s.name)}">${look(s)}<small>${esc(s.name)}</small>${i === st.sel ? `<span class="sl-del" data-del="${i}" role="button" tabindex="0" aria-label="Delete ${esc(s.name)}" title="Delete">${ic('trash')}</span>` : ''}</button>`).join('') || '<p class="sl-none">No sprites. Choose one!</p>';
    const s = sel();
    root.querySelectorAll('.sl-info input').forEach((inp) => { inp.disabled = !s; if (s && document.activeElement !== inp) inp.value = s[inp.dataset.f]; });
    $('.sl-bdthumb').innerHTML = st.bd < 0 ? BLANK : BACKDROPS[st.bds[st.bd]][1];
    $('.sl-bdn').textContent = `Backdrops: ${st.bds.length + 1}`;
    const cl = $('.sl-clist');
    if (cl) cl.innerHTML = s ? SPRITES[s.kind][1].map((c, i) => `<button type="button" class="sl-cos${i === s.costume ? ' on' : ''}" data-cos="${i}"><i>${i + 1}</i>${c}<small>${esc(SPRITES[s.kind][0].toLowerCase())}-${String.fromCharCode(97 + i)}</small></button>`).join('') : '<p class="sl-none">Choose a sprite first.</p>';
    const sl = $('.sl-slist');
    if (sl) sl.innerHTML = st.sounds.map((n) => `<button type="button" class="sl-snd" data-snd="${n}">${ic('play')}<b>${n}</b></button>`).join('');
  };
  const library = (what) => {
    const lib = $('.sl-lib'), items = what === 'sprite' ? SPRITES : BACKDROPS;
    lib.querySelector('header b').textContent = `Choose a ${what === 'sprite' ? 'Sprite' : 'Backdrop'}`;
    lib.querySelector('.sl-grid').innerHTML = Object.entries(items).map(([k, [n, art]]) => `<button type="button" data-pick="${k}" data-what="${what}"><span>${what === 'sprite' ? art[0] : art}</span><small>${n}</small></button>`).join('');
    lib.hidden = false; lib.querySelector('.sl-grid button').focus();
  };
  const choose = (what, how) => {
    const keys = Object.keys(what === 'sprite' ? SPRITES : BACKDROPS), pick = keys[Math.floor(Math.random() * keys.length)];
    if (how === 'search') return library(what);
    if (how === 'surprise') { if (what === 'sprite') add(pick, how, [rnd(W), rnd(H)]); else { st.bds.push(pick); st.bd = st.bds.length - 1; } toast(`Surprise! A ${(what === 'sprite' ? SPRITES : BACKDROPS)[pick][0]} ${what}.`); return emit(what === 'sprite' ? 'add' : 'backdrop', how); }
    toast(how === 'paint' ? `Paint opens the paint editor, where you draw your own ${what}.` : `Upload picks a picture from your computer to use as a ${what}.`);
    emit(what === 'sprite' ? 'add' : 'backdrop', how);
  };
  root.addEventListener('click', (e) => {
    const t = e.target, how = t.closest('[data-how]'), pk = t.closest('[data-pick]'), del = t.closest('[data-del]'), tile = t.closest('[data-tile]'), cos = t.closest('[data-cos]'), fx = t.closest('[data-fx]'),
      tab = t.closest('[data-sltab]'), snd = t.closest('[data-snd]'), sty = t.closest('[data-style]'), open = t.closest('[data-open]');
    if (open) return choose(open.dataset.open, 'search'); // clicking the round button itself opens the library, like the Studio
    if (how) return choose(how.dataset.what, how.dataset.how);
    if (pk) { $('.sl-lib').hidden = true; if (pk.dataset.what === 'sprite') add(pk.dataset.pick, 'search', [rnd(W), rnd(H)]); else { st.bds.push(pk.dataset.pick); st.bd = st.bds.length - 1; } return emit(pk.dataset.what === 'sprite' ? 'add' : 'backdrop', 'search'); }
    if (t.closest('.sl-x') || t === $('.sl-lib')) { $('.sl-lib').hidden = true; return; }
    if (del) { const [gone] = st.sprites.splice(+del.dataset.del, 1); st.sel = Math.max(0, Math.min(st.sel, st.sprites.length - 1)); toast(`${gone.name} deleted.`); return emit('delete'); }
    if (tile) { st.sel = +tile.dataset.tile; return emit('select'); }
    if (cos) { sel().costume = +cos.dataset.cos; return emit('costume'); }
    if (fx && sel()) { const s = sel(); if (fx.dataset.fx === 'color') s.color += 25; else if (fx.dataset.fx === 'bright') s.bright = Math.min(100, s.bright + 20); else s.color = s.bright = 0; return emit(fx.dataset.fx === 'clear' ? 'clear' : 'color'); }
    if (tab) { root.querySelectorAll('[data-sltab]').forEach((b) => b.classList.toggle('on', b === tab)); $('.sl-costumes').hidden = tab.dataset.sltab !== 'costumes'; $('.sl-sounds').hidden = tab.dataset.sltab !== 'sounds'; return; }
    if (snd) { SOUNDS[snd.dataset.snd](); return emit('sound'); }
    if (t.closest('.sl-addsnd')) { const n = Object.keys(SOUNDS).find((k) => !st.sounds.includes(k)); if (n) { st.sounds.push(n); toast(`Added the ${n} sound.`); } else toast('This sprite has every sound already.'); return emit('addsound'); }
    if (sty) { st.style = sty.dataset.style; root.querySelectorAll('[data-style]').forEach((b) => b.setAttribute('aria-pressed', String(b === sty))); return emit('pose', 'style'); }
  });
  root.addEventListener('keydown', (e) => { if (e.key === 'Escape') $('.sl-lib').hidden = true; if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('[data-del]')) { e.preventDefault(); e.target.click(); } });
  root.querySelector('.sl-info').addEventListener('change', (e) => { // typed values: clamped the way the Studio does
    const s = sel(), f = e.target.dataset.f;
    if (!s) return;
    if (f === 'name') { const v = e.target.value.trim(); if (v && v !== s.name) { s.name = uniq(v); emit('rename'); } else draw(); return; }
    const v = Number(e.target.value) || 0;
    s[f] = f === 'x' ? clamp(v, W) : f === 'y' ? clamp(v, H) : f === 'size' ? Math.max(5, Math.min(500, v)) : wrap(v);
    e.target.value = s[f]; emit('pose', f);
  });
  // drag a sprite on the stage: it follows the pointer, x and y update as it goes
  let drag = null;
  stageEl.addEventListener('pointerdown', (e) => {
    const sp = e.target.closest('[data-sp]');
    if (!sp) return;
    st.sel = +sp.dataset.sp; drag = { id: e.pointerId, moved: false }; stageEl.setPointerCapture(e.pointerId); draw();
  });
  stageEl.addEventListener('pointermove', (e) => {
    if (drag?.id !== e.pointerId) return;
    const r = stageEl.getBoundingClientRect(), s = sel();
    s.x = clamp(Math.round(((e.clientX - r.left) / r.width) * 2 * W - W), W); s.y = clamp(Math.round(H - ((e.clientY - r.top) / r.height) * 2 * H), H);
    drag.moved = true; draw();
  });
  const drop = (e) => { if (drag?.id !== e.pointerId) return; const moved = drag.moved; drag = null; emit(moved ? 'drag' : 'select'); };
  stageEl.addEventListener('pointerup', drop); stageEl.addEventListener('pointercancel', drop);
  const api = { s: st, sel, toast };
  draw();
  return api;
}

// the quiz: A. fill in the blanks (tap the word from the word bank), B. choose the correct answer
const QUIZ = [
  { title: 'Fill in the blanks', kind: 'blank', qs: [
    { q: 'A ___ is a character or object in RoboCoders Studio that you can control with code.', a: 'sprite' },
    { q: 'Each sprite can have different ___, like different outfits, that help create animations.', a: 'costumes' },
    { q: 'To delete a sprite, select it and click the ___ on its tile.', a: 'trash bin' },
    { q: 'A ___ is the background of the stage.', a: 'backdrop' },
    { q: 'The ___ button gives you a random sprite or backdrop.', a: 'Surprise' }] },
  { title: 'Choose the correct answer', kind: 'mcq', qs: [
    { q: 'What is a sprite?', opts: ['A character or object you control with code', 'The background of the stage', 'A kind of block', 'A sound effect'], a: 0, why: 'Sprites are the characters and objects in your project.' },
    { q: 'Where do you edit a sprite\'s costumes?', opts: ['The File menu', 'The Costumes tab', 'The Stage', 'The Sounds tab'], a: 1, why: 'The Costumes tab is the costume editor.' },
    { q: 'Which is NOT a way to add a sprite?', opts: ['Choose from the library', 'Paint', 'Surprise', 'Press the green flag'], a: 3, why: 'The green flag runs your code. It does not add sprites.' },
    { q: 'The x position of the stage goes from…', opts: ['−180 to 180', '0 to 100', '−240 to 240', '−90 to 90'], a: 2, why: 'x goes from −240 to 240; y goes from −180 to 180.' },
    { q: 'A sprite with size 200 is…', opts: ['half as big', 'twice as big', 'the same size', 'hidden'], a: 1, why: '100 is its normal size, so 200 is twice as big.' },
    { q: 'A sprite at direction 90 is facing…', opts: ['up', 'down', 'left', 'right'], a: 3, why: '90 is right, −90 is left, 0 is up and 180 is down.' }] },
];
export const CH2_STEPS = [
  { name: 'What are sprites?', hint: 'Add sprites three ways: library, Surprise, Paint or Upload', goals: ['Add a sprite from the library', 'Add a Surprise sprite', 'Try Paint or Upload'], ic: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM9 10h.01M15 10h.01M8.5 14.5c2 2 5 2 7 0' },
  { name: 'Delete and rename', hint: 'Select a sprite, rename it, then delete one', goals: ['Select another sprite', 'Rename a sprite', 'Delete a sprite'], ic: IC.trash },
  { name: 'Costumes and sounds', hint: 'Costumes, colour and sounds: three short missions', goals: ['Switch to another costume', 'Change the colour with a Looks block', 'Play a sound in the Sounds tab', 'Add a new sound'], ic: 'M8 3l-5 4 3 3 2-1v12h8V9l2 1 3-3-5-4c-1 2-2 3-4 3s-3-1-4-3z' },
  { name: 'Backdrops', hint: 'Add backdrops from the library and with Surprise', goals: ['Choose a backdrop from the library', 'Get a Surprise backdrop', 'Have 4 backdrops in your project'], ic: 'M3 5h18v14H3zM3 15l5-5 4 4 3-3 6 6' },
  { name: 'Positioning', hint: 'Drag the robot, type x and y, then hit the target', goals: ['Drag the sprite on the stage', 'Type x: −150 and y: 100', 'Put the sprite on the yellow target'], ic: 'M12 3v18M3 12h18M16 8l4 4-4 4M8 8l-4 4 4 4' },
  { name: 'Size and direction', hint: 'Change the size, turn the rocket, then mirror it', goals: ['Make it twice as big (size 200)', 'Make it half size (size 50)', 'Point it down (direction 180)', 'Mirror it: Left/right style, direction −90'], ic: 'M4 12a8 8 0 1 0 2.3-5.7M4 4v5h5' },
  { name: 'Quiz', hint: 'Fill in the blanks, then choose the correct answers', goals: quizGoals(QUIZ), ic: 'M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6v.6M12 17h.01M12 2.5a9.5 9.5 0 1 0 0 19 9.5 9.5 0 0 0 0-19z' },
];
const TARGET = [120, -90];
const OUTCOMES = ['What are sprites? Adding, deleting and renaming sprites', 'Customizing sprites in the Costume editor', 'Adding and changing Backdrops from the library', 'Resizing and positioning sprites on the Stage'];
const LEARN = [
  `<h2>What are sprites?</h2><p>A sprite is a character or object in RoboCoders Studio that you can control with code. Sprites can move, change how they look, and interact with other sprites. Each sprite has different costumes (like different outfits) that help create animations. You decide what your sprite does by coding it.</p>
    <h4>Adding a sprite</h4><ul class="feat"><li>Pick one from the built-in library</li><li>Paint: draw your own sprite</li><li>Upload a picture from your computer</li><li>Surprise: get a random sprite</li></ul>
    <h4>In this chapter you will learn</h4><ul class="feat">${OUTCOMES.map((o) => `<li>${o}</li>`).join('')}</ul>`,
  `<h2>Deleting and renaming sprites</h2><p>Every sprite has a name. Give it a name that says what it is, so you can find it later. Type the new name in the Sprite box.</p>
    <h4>Deleting a sprite</h4><ul class="feat"><li>Click on the sprite you want to delete</li><li>Look for the trash bin icon on its tile in the sprite list</li><li>Click the trash bin to remove the sprite</li></ul>`,
  `<h2>Customizing sprites</h2><ul class="feat"><li><span><b>Costumes:</b> edit a sprite's costumes in the Costumes tab. Switching costumes makes animations.</span></li>
    <li><span><b>Resizing:</b> adjust the sprite's size with the Size box.</span></li><li><span><b>Colours:</b> use Looks blocks to change colour, brightness and effects.</span></li>
    <li><span><b>Sounds:</b> add audio clips in the Sounds tab for sound effects.</span></li></ul>`,
  `<h2>What are backdrops?</h2><p>Backdrops are the backgrounds of your RoboCoders Studio project. They appear on the Stage and help create different scenes for your story or game.</p>
    <h4>Adding a backdrop</h4><ul class="feat"><li>Select or hover on "Choose a Backdrop"</li><li>Click "Search" to open the built-in library of backdrops, and pick one</li><li>"Paint" makes your own backdrop, "Surprise" gives you a random one, and "Upload" uses a picture from your computer</li></ul>`,
  `<h2>Positioning a sprite</h2><p>The stage is designed like graph paper, with an X-axis and a Y-axis.</p>
    <ul class="feat"><li>x goes from −240 (left) to +240 (right)</li><li>y goes from −180 (bottom) to +180 (top)</li><li>(0, 0) is the middle of the stage</li></ul><p>You can decide the exact position of a sprite with x and y. Drag it, or type the numbers.</p>`,
  `<h2>Resizing and turning a sprite</h2><p>To resize a sprite, type the size you want in the Size box: 100 is its normal size, 200 is twice as big and 50 is half size.</p>
    <p>Change the direction to turn the sprite: 90 faces right, 180 faces down, −90 faces left and 0 faces up. You can rotate it clockwise or anti-clockwise, or mirror it with the Left/right rotation style.</p>`,
  `<h2>Quick quiz</h2><p>Fill in the blanks, then choose the correct answers. Get them all right to finish the chapter and earn 100 XP.</p>`,
];
const REAL = [
  'In the real Studio, click Blocks, then hover over the round Choose a Sprite button at the bottom right of the sprite list. Pick a sprite from the library.',
  'Select a sprite, type a new name in the Sprite box, then click the trash bin on its tile to delete it.',
  'Open the Costumes tab to see the costume editor, then the Sounds tab to hear the sprite\'s sounds.',
  'Hover over Choose a Backdrop under Stage, at the bottom right, and pick a backdrop from the library.',
  'Drag the sprite on the stage and watch x and y change. Then type x and y yourself.',
  'Type a new Size, then click Direction to turn the sprite with the dial and try the rotation styles.',
  null,
];
const WORDS = [['Sprite', 'A character or object you control with code'], ['Costume', 'One look of a sprite; switching costumes makes animations'], ['Backdrop', 'A background picture for the stage'],
  ['Library', 'The built-in collection of sprites, backdrops and sounds'], ['Surprise', 'Gives you a random sprite or backdrop'], ['Paint', 'Draw your own sprite or backdrop'], ['Upload', 'Use a picture from your computer'],
  ['x position', 'How far left (−240) or right (240) a sprite is'], ['y position', 'How far down (−180) or up (180) a sprite is'], ['Direction', 'Which way a sprite faces: 90 is right']];

// each step's missions: [key, tab title, what to do, the step's goals it needs, what you learned, the part of the lab that glows]
const MISSIONS = [
  [['lib', 'From the library', 'Click the round blue button in the sprite list. The library opens: pick any sprite.', [0], 'the library has ready-made sprites. Pick one and it appears on the stage.', 'sprite'],
    ['surprise', 'Surprise!', 'Hover over the round button in the sprite list, then click the star: <b>Surprise</b>.', [1], '<b>Surprise</b> gives you a random sprite. Every click is a new surprise.', 'sprite'],
    ['paint', 'Paint or upload', 'Hover over the round button again. Click the brush (<b>Paint</b>) or the arrow (<b>Upload</b>).', [2], '<b>Paint</b> lets you draw your own sprite. <b>Upload</b> uses a picture from your computer.', 'sprite']],
  [['select', 'Select', 'Three sprites are on the stage. Click a different one, on the stage or in the sprite list.', [0], 'the selected sprite has a blue box. Its name, x and y show in the info boxes.', 'tiles'],
    ['rename', 'Rename', 'Click the <b>Sprite</b> box, type a new name, then press Enter.', [1], 'a good name tells you what the sprite is, so you can find it fast.', 'name'],
    ['delete', 'Delete', 'Select a sprite you don\'t need, then click the <b>trash bin</b> on its tile.', [2], 'the trash bin removes a sprite from your project.', 'trash']],
  [['costume', 'Costumes', 'The fish has two costumes. Click the other costume.', [0], 'each costume is a different look. Switching costumes quickly makes an animation.', 'costumes'],
    ['colour', 'Colour', 'Click the <b>change color effect</b> block to run it. Click it again!', [1], 'Looks blocks change how a sprite looks: its colour, brightness and more.', 'looks'],
    ['sounds', 'Sounds', 'Open the <b>Sounds</b> tab. Play a sound, then click <b>Choose a sound</b>.', [2, 3], 'sprites have sounds too. You play and add them in the Sounds tab.', 'sounds']],
  [['lib', 'From the library', 'Click the round blue button under <b>Stage</b>. Pick a backdrop from the library.', [0], 'backdrops are the backgrounds of your project. The library has lots of them.', 'backdrop'],
    ['surprise', 'Surprise!', 'Hover over the round button under Stage, then click the star: <b>Surprise</b>.', [1], '<b>Surprise</b> works for backdrops too: you get a random one.', 'backdrop'],
    ['four', 'Four scenes', 'Add backdrops until your project has 4. The number shows under Stage.', [2], 'a project can have many backdrops, one for each scene of your story or game.', 'backdrop']],
  [['drag', 'Drag', 'Drag the robot around the stage. Watch x and y change.', [0], 'x and y tell you exactly where a sprite is on the stage.', 'stage'],
    ['type', 'Type x and y', 'Type <b>x: −150</b> and <b>y: 100</b> in the info boxes.', [1], 'a minus x is left of the middle. A plus y is above the middle.', 'xy'],
    ['target', 'Hit the target', 'Put the robot on the yellow target. Drag it, or type x and y.', [2], 'the target is at x: 120, y: −90. Typing x and y puts a sprite in the exact spot.', 'stage']],
  [['size', 'Size', 'Type <b>Size 200</b> to make the rocket twice as big. Then type <b>Size 50</b> for half size.', [0, 1], '100 is a sprite\'s normal size. 200 is twice as big and 50 is half.', 'size'],
    ['turn', 'Direction', 'Type <b>Direction 180</b> to point the rocket down.', [2], '90 faces right, 180 faces down, −90 faces left and 0 faces up.', 'dir'],
    ['mirror', 'Mirror', 'Click <b>Left/right</b>, then type <b>Direction −90</b>.', [3], 'the Left/right style flips a sprite to face left, instead of turning it upside down.', 'style']],
];

/** old saves: the quiz was 6 multiple-choice questions (goals 0–5). Now 5 blanks come first, so those move up by 5.
 *  A finished chapter keeps a finished quiz. */
export function fixCh2Goals(store, done) {
  if (store.get('ch2:quizv', 0) === 2) return;
  const got = store.get('ch2:goals', {}), n = quizGoals(QUIZ).length;
  if (got[6]) got[6] = got[6].map((k) => k + 5);
  if (done) got[6] = [...Array(n).keys()];
  store.set('ch2:goals', got); store.set('ch2:quizv', 2);
  store.set(`quiz:${CH2_ID}`, {}); // old first-try answers used the old numbers
}

/** #/scratch/ch2. p: { done: Set, store, finish(id), player() } */
export function renderChapter2(el, p) {
  fixCh2Goals(p.store, p.done.has(CH2_ID));
  const labs = [lab(), lab(), lab({ tabs: true }), lab(), lab({ axes: true, target: TARGET }), lab({ axes: true, style: true })];
  const scenes = labs.map((h, i) => `<div class="ch2-step">${missionTabs(MISSIONS[i].map(([k, t, what]) => [k, t, `<p>${what}</p>`]))}${h}</div>`);
  const { sc, tk, has } = chapterPage(el, p, { id: CH2_ID, num: 2, title: 'Understanding Sprites and Backgrounds', key: 'ch2:goals', steps: CH2_STEPS,
    learn: LEARN, real: REAL, words: WORDS, scenes, quiz: QUIZ, doneText: 'You can add, rename and delete sprites, change their costumes and sounds, pick backdrops, and place, size and turn a sprite on the stage.' });
  // the glow shows where to click, only for the open mission, and only until it is done
  const glow = (scene, k) => { const i = sc.indexOf(scene), m = MISSIONS[i]?.find((x) => x[0] === k); if (m) scene.querySelector('.sl').dataset.glow = m[3].every((g) => has(i, g)) ? '' : m[5]; };
  const { finish, tabDone, resume } = wireMissions(el, glow);
  // a mission is done when all its goals are ticked: tick its tab, say what you learned
  const check = (i) => MISSIONS[i].forEach(([k, , , gs, learnt]) => {
    if (!gs.every((g) => has(i, g)) || sc[i].querySelector(`[data-mt="${k}"]`).classList.contains('done')) return;
    finish(sc[i], k, learnt); sfx.right();
    const open = sc[i].querySelector('[data-mt][aria-selected="true"]'); if (open) glow(sc[i], open.dataset.mt);
  });
  const t = (i, g) => { tk(i, g); check(i); };
  MISSIONS.forEach((ms, i) => { ms.forEach(([k, , , gs]) => gs.every((g) => has(i, g)) && tabDone(sc[i], k)); resume(sc[i]); });
  const w = (i, start, on) => wireLab(sc[i].querySelector('.sl'), start, on);
  w(0, [['robot', 0, 0]], (ev, how) => { if (ev === 'add') t(0, how === 'search' ? 0 : how === 'surprise' ? 1 : 2); });
  w(1, [['robot', -120, 40], ['ball', 0, -60], ['star', 130, 60]], (ev) => { if (ev === 'select') t(1, 0); if (ev === 'rename') t(1, 1); if (ev === 'delete') t(1, 2); });
  w(2, [['fish', 0, 0]], (ev) => { if (ev === 'costume') t(2, 0); if (ev === 'color') t(2, 1); if (ev === 'sound') t(2, 2); if (ev === 'addsound') t(2, 3); });
  w(3, [['robot', -100, -60]], (ev, how, l) => { if (ev !== 'backdrop') return; if (how === 'search') t(3, 0); if (how === 'surprise') t(3, 1); if (l.s.bds.length + 1 >= 4) t(3, 2); });
  w(4, [['robot', 0, 0]], (ev, f, l) => {
    const s = l.sel();
    if (!s) return;
    if (ev === 'drag') t(4, 0);
    if (s.x === -150 && s.y === 100) t(4, 1);
    if (Math.hypot(s.x - TARGET[0], s.y - TARGET[1]) <= 25) { t(4, 2); l.toast('On target!'); }
  });
  w(5, [['rocket', 0, 0]], (ev, f, l) => {
    const s = l.sel();
    if (!s || ev !== 'pose') return;
    if (s.size === 200) t(5, 0);
    if (s.size === 50) t(5, 1);
    if (s.dir === 180 && l.s.style === 'all') t(5, 2);
    if (s.dir === -90 && l.s.style === 'lr') t(5, 3);
  });
  return [];
}
