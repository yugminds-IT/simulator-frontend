// Scratch Coding module: no kit needed. The shared parts of the book's chapters (scratch-ch1…5.js): Scratch-style blocks,
// the block interpreter, the drag-and-snap editor, the 2D stage, and the module page (#/scratch) that lists the chapters.
import { head } from './levels.js';
import { LIB, playSound, stopAll } from './scratch-sound.js';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

// Scratch 3 category colours: c = block, e = edge. Blocks for show: [category, shape, text, inner blocks (C shapes)]
// shape: hat | s (stack) | c | cc (forever: a C with a flat bottom) | cap | bool | rep (reporter)
// text marks: (10) a round input, [all] a dropdown, <> an empty hexagon hole, ⚑ the green flag
export const CATS = [
  { id: 'motion', name: 'Motion', c: '#4c97ff', e: '#3373cc', what: 'Move your sprite, turn it and send it to a spot on the stage.',
    blocks: [['motion', 's', 'move (10) steps'], ['motion', 's', 'turn ↻ (15) degrees'], ['motion', 's', 'go to x: (0) y: (0)'], ['motion', 's', 'glide (1) secs to [random position]'], ['motion', 's', 'if on edge, bounce'], ['motion', 'rep', 'x position']] },
  { id: 'looks', name: 'Looks', c: '#9966ff', e: '#774dcb', what: 'Change how a sprite looks: speech bubbles, costumes, size and colour.',
    blocks: [['looks', 's', 'say (Hello!) for (2) seconds'], ['looks', 's', 'think (Hmm…)'], ['looks', 's', 'switch costume to [costume2]'], ['looks', 's', 'change size by (10)'], ['looks', 's', 'change [color] effect by (25)'], ['looks', 's', 'hide']] },
  { id: 'sound', name: 'Sound', c: '#cf63cf', e: '#bd42bd', what: 'Play sounds and music, and make them louder or quieter.',
    blocks: [['sound', 's', 'play sound [pop] until done'], ['sound', 's', 'start sound [pop]'], ['sound', 's', 'stop all sounds'], ['sound', 's', 'change volume by (-10)']] },
  { id: 'events', name: 'Events', c: '#ffbf00', e: '#cc9900', what: 'Start scripts when something happens: the green flag, a key press, a click or a message.',
    blocks: [['events', 'hat', 'when ⚑ clicked'], ['events', 'hat', 'when [space] key pressed'], ['events', 'hat', 'when this sprite clicked'], ['events', 's', 'broadcast [message1]']] },
  { id: 'control', name: 'Control', c: '#ffab19', e: '#cf8b17', what: 'Wait, repeat and decide. These blocks control when, and how often, other blocks run.',
    blocks: [['control', 's', 'wait (1) seconds'], ['control', 'c', 'repeat (10)'], ['control', 'cc', 'forever'], ['control', 'c', 'if <> then'], ['control', 'cap', 'stop [all]']] },
  { id: 'sensing', name: 'Sensing', c: '#5cb1d6', e: '#2e8eb8', what: 'Ask about the world: is the sprite touching something, is a key pressed, how much time has passed?',
    blocks: [['sensing', 'bool', 'touching [mouse-pointer] ?'], ['sensing', 'bool', 'key [space] pressed?'], ['sensing', 's', "ask (What's your name?) and wait"], ['sensing', 'rep', 'answer'], ['sensing', 'rep', 'timer']] },
  { id: 'operators', name: 'Operators', c: '#59c059', e: '#389438', what: 'Do maths, compare numbers, pick random numbers and join words together.',
    blocks: [['operators', 'rep', '( ) + ( )'], ['operators', 'rep', 'pick random (1) to (10)'], ['operators', 'bool', '( ) > (50)'], ['operators', 'bool', '<> and <>'], ['operators', 'rep', 'join (apple) (banana)']] },
  { id: 'variables', name: 'Variables', c: '#ff8c1a', e: '#db6e00', what: 'Remember things, like a score or a name, in a named box you can change.',
    blocks: [['variables', 's', 'set [score] to (0)'], ['variables', 's', 'change [score] by (1)'], ['variables', 's', 'show variable [score]'], ['variables', 'rep', 'score']] },
  { id: 'myblocks', name: 'My Blocks', c: '#ff6680', e: '#ff4d6a', what: 'Make your own block from a group of blocks, then use it again and again.',
    blocks: [['myblocks', 'hat', 'define jump'], ['myblocks', 's', 'jump']] },
];
const K = Object.fromEntries(CATS.map((k) => [k.id, k]));
export const kv = (cat) => `--c:${K[cat].c};--e:${K[cat].e}`;

export const FLAG = '<svg class="flag" viewBox="0 0 24 24" role="img" aria-label="green flag"><path d="M6 21V4" stroke="#45993d" stroke-width="2.2" stroke-linecap="round"/><path d="M6 4.5c3.5-2 6.5 2 11 0v9c-4.5 2-7.5-2-11 0z" fill="#4cbf56" stroke="#45993d" stroke-width="1.6" stroke-linejoin="round"/></svg>';
export const STOP_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 3h8l5 5v8l-5 5H8l-5-5V8z" fill="#ec5959" stroke="#b84848" stroke-width="1.5" stroke-linejoin="round"/></svg>';
// an original robot sprite (facing right, like every Scratch costume at direction 90)
export const ROBOT = `<svg viewBox="0 0 64 64" aria-hidden="true"><g stroke="#0a1f4d" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">
  <path d="M30 11V5"/><circle cx="30" cy="4.5" r="3.2" fill="#fbbf24"/><rect x="10" y="11" width="40" height="26" rx="8" fill="#2563eb"/>
  <path d="M44 45h11"/><rect x="16" y="38" width="28" height="16" rx="4" fill="#fbbf24"/><circle cx="22" cy="58" r="4" fill="#0a1f4d"/><circle cx="38" cy="58" r="4" fill="#0a1f4d"/></g>
  <rect x="24" y="16" width="22" height="15" rx="5" fill="#e3ecfd"/><circle cx="31" cy="23.5" r="2.6" fill="#0a1f4d"/><circle cx="40" cy="23.5" r="2.6" fill="#0a1f4d"/><circle cx="15" cy="24" r="2.4" fill="#fbbf24"/></svg>`;

const turn = (d, side) => `<svg class="turn" viewBox="0 0 24 24" role="img" aria-label="${side}"><path d="${d}" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const icons = (t) => t.replace(/⚑/g, FLAG).replace(/↻/g, turn('M19 12a7 7 0 1 1-2-4.9M19 3v5h-5', 'right')).replace(/↺/g, turn('M5 12a7 7 0 1 0 2-4.9M5 3v5h5', 'left'));
const txt = (t) => icons(t.replace(/\(([^()]*)\)/g, '<i class="in">$1</i>').replace(/\[([^\]]*)\]/g, '<i class="dd">$1 ▾</i>').replace(/<>/g, '<i class="slot"></i>'));
/** one Scratch-style block (or a C block with blocks inside) as HTML */
export const sb = ([cat, shape, text, inner = []]) => (shape === 'c' || shape === 'cc'
  ? `<div class="sb c${shape === 'cc' ? ' cap' : ''}" style="${kv(cat)}"><div class="sb-top">${txt(text)}</div><div class="sb-in">${inner.map(sb).join('')}</div><div class="sb-bot"></div></div>`
  : `<div class="sb ${shape}" style="${kv(cat)}">${txt(text)}</div>`);

/** the card art: a small script beside the robot */
export const scratchArt = () => `<div class="sc-art">${sb(['events', 'hat', 'when ⚑ clicked'])}${sb(['control', 'c', 'repeat (10)', [['motion', 's', 'move (10) steps'], ['motion', 's', 'turn ↻ (15) degrees']]])}${sb(['looks', 's', 'say (Hello!) for (2) seconds'])}</div>
  <span class="sc-bot">${ROBOT}<span class="sc-bubble">Hello!</span></span>`;

// --- playground: blocks, interpreter ---------------------------------------------------------------
// parts: text, or the index of an input in args. c: a C block (has a body)
const OPS = {
  move: { cat: 'motion', parts: ['move', 0, 'steps'], args: [10] },
  turnR: { cat: 'motion', parts: ['turn ↻', 0, 'degrees'], args: [15] },
  turnL: { cat: 'motion', parts: ['turn ↺', 0, 'degrees'], args: [15] },
  goto: { cat: 'motion', parts: ['go to x:', 0, 'y:', 1], args: [0, 0] },
  gotoRand: { cat: 'motion', parts: ['go to random position'], args: [] },
  gotoMouse: { cat: 'motion', parts: ['go to mouse-pointer'], args: [] },
  glide: { cat: 'motion', parts: ['glide', 0, 'secs to x:', 1, 'y:', 2], args: [1, 0, 0] },
  changeX: { cat: 'motion', parts: ['change x by', 0], args: [10] },
  setX: { cat: 'motion', parts: ['set x to', 0], args: [0] },
  changeY: { cat: 'motion', parts: ['change y by', 0], args: [10] },
  setY: { cat: 'motion', parts: ['set y to', 0], args: [0] },
  towards: { cat: 'motion', parts: ['point towards mouse-pointer'], args: [] },
  style: { cat: 'motion', parts: ['set rotation style', 0], args: ['left-right'], menu: { 0: ['left-right', "don't rotate", 'all around'] } },
  point: { cat: 'motion', parts: ['point in direction', 0], args: [90] },
  bounce: { cat: 'motion', parts: ['if on edge, bounce'], args: [] },
  say: { cat: 'looks', parts: ['say', 0, 'for', 1, 'seconds'], args: ['Hello!', 2] },
  size: { cat: 'looks', parts: ['change size by', 0], args: [10] },
  color: { cat: 'looks', parts: ['change color effect by', 0], args: [25] },
  pop: { cat: 'sound', parts: ['play sound pop'], args: [] },
  // Looks (chapter 4). A menu is a list, or the name of a list the editor is given (costume, backdrop, sound)
  sayNow: { cat: 'looks', parts: ['say', 0], args: ['Hello!'] },
  thinkFor: { cat: 'looks', parts: ['think', 0, 'for', 1, 'seconds'], args: ['Hmm…', 2] },
  think: { cat: 'looks', parts: ['think', 0], args: ['Hmm…'] },
  costume: { cat: 'looks', parts: ['switch costume to', 0], args: [''], menu: { 0: 'costume' } },
  nextCostume: { cat: 'looks', parts: ['next costume'], args: [] },
  backdrop: { cat: 'looks', parts: ['switch backdrop to', 0], args: [''], menu: { 0: 'backdrop' } },
  nextBackdrop: { cat: 'looks', parts: ['next backdrop'], args: [] },
  setSize: { cat: 'looks', parts: ['set size to', 0, '%'], args: [100] },
  changeFx: { cat: 'looks', parts: ['change', 0, 'effect by', 1], args: ['color', 25], menu: { 0: ['color', 'brightness', 'ghost'] } },
  setFx: { cat: 'looks', parts: ['set', 0, 'effect to', 1], args: ['ghost', 50], menu: { 0: ['color', 'brightness', 'ghost'] } },
  clearFx: { cat: 'looks', parts: ['clear graphic effects'], args: [] },
  show: { cat: 'looks', parts: ['show'], args: [] },
  hide: { cat: 'looks', parts: ['hide'], args: [] },
  // Sound (chapter 5)
  playUntil: { cat: 'sound', parts: ['play sound', 0, 'until done'], args: ['Pop'], menu: { 0: 'sound' } },
  startSound: { cat: 'sound', parts: ['start sound', 0], args: ['Pop'], menu: { 0: 'sound' } },
  stopSounds: { cat: 'sound', parts: ['stop all sounds'], args: [] },
  changeVol: { cat: 'sound', parts: ['change volume by', 0], args: [-10] },
  setVol: { cat: 'sound', parts: ['set volume to', 0, '%'], args: [100] },
  changePitch: { cat: 'sound', parts: ['change pitch effect by', 0], args: [10] },
  setPitch: { cat: 'sound', parts: ['set pitch effect to', 0], args: [100] },
  clearSoundFx: { cat: 'sound', parts: ['clear sound effects'], args: [] },
  // Events (chapters 6 and 7). hat: a script's first block; the project starts its body when the event happens
  whenFlag: { cat: 'events', hat: 'flag', parts: ['when ⚑ clicked'], args: [] },
  whenKey: { cat: 'events', hat: 'key', parts: ['when', 0, 'key pressed'], args: ['space'], menu: { 0: ['space', 'up arrow', 'down arrow', 'left arrow', 'right arrow', 'a', 'b', 'c'] } },
  whenClicked: { cat: 'events', hat: 'click', parts: ['when this sprite clicked'], args: [] },
  whenReceive: { cat: 'events', hat: 'receive', parts: ['when I receive', 0], args: [''], menu: { 0: 'message' } },
  whenBackdrop: { cat: 'events', hat: 'backdrop', parts: ['when backdrop switches to', 0], args: [''], menu: { 0: 'backdrop' } },
  whenLoud: { cat: 'events', hat: 'loud', parts: ['when loudness >', 0], args: [10] },
  broadcast: { cat: 'events', parts: ['broadcast', 0], args: [''], menu: { 0: 'message' } },
  broadcastWait: { cat: 'events', parts: ['broadcast', 0, 'and wait'], args: [''], menu: { 0: 'message' } },
  // Layers and checking values (chapters 8 and 9). ⟨…⟩ in a part draws a reporter inside the block
  goLayer: { cat: 'looks', parts: ['go to', 0, 'layer'], args: ['front'], menu: { 0: ['front', 'back'] } },
  goLayers: { cat: 'looks', parts: ['go', 0, 1, 'layers'], args: ['forward', 1], menu: { 0: ['forward', 'backward'] } },
  sayXFor: { cat: 'looks', parts: ['say', '⟨x position⟩', 'for', 0, 'seconds'], args: [2] },
  wait: { cat: 'control', parts: ['wait', 0, 'seconds'], args: [1] },
  repeat: { cat: 'control', parts: ['repeat', 0], args: [10], c: true },
};
export const B = (op, ...args) => ({ op, args }), REPEAT = (n, body) => ({ op: 'repeat', args: [n], body });
export const CH1_ID = 'scratch-ch1', CH2_ID = 'scratch-ch2', CH3_ID = 'scratch-ch3', CH4_ID = 'scratch-ch4', CH5_ID = 'scratch-ch5', CH6_ID = 'scratch-ch6', CH7_ID = 'scratch-ch7', CH8_ID = 'scratch-ch8', CH9_ID = 'scratch-ch9';
/** every Scratch lesson, the book's chapters in order: [{ id, href, title }] (module page, home card, next-lesson links, XP) */
export const scratchList = () => [{ id: CH1_ID, href: '#/scratch/ch1', title: 'Introduction to Block-Based Coding' }, { id: CH2_ID, href: '#/scratch/ch2', title: 'Understanding Sprites and Backgrounds' },
  { id: CH3_ID, href: '#/scratch/ch3', title: 'Motion Blocks' }, { id: CH4_ID, href: '#/scratch/ch4', title: 'Looks Blocks' }, { id: CH5_ID, href: '#/scratch/ch5', title: 'Sound Blocks' },
  { id: CH6_ID, href: '#/scratch/ch6', title: 'Event Blocks' }, { id: CH7_ID, href: '#/scratch/ch7', title: 'Keyboard-Controlled Movement' },
  { id: CH8_ID, href: '#/scratch/ch8', title: 'Layering, Coordination and Costume Design' }, { id: CH9_ID, href: '#/scratch/ch9', title: 'Review and Debugging Basics' }];
export const scratchIds = scratchList().map((x) => x.id);

const W = 240, H = 180, STOP = Symbol('stop'); // stage: 480 × 360, (0, 0) in the middle, like Scratch
const rad = (d) => (d * Math.PI) / 180, r6 = (v) => Math.round(v * 1e6) / 1e6 + 0; // + 0 turns -0 into 0
const clamp = (v, m) => Math.max(-m, Math.min(m, v));
const wrap = (d) => { const w = (((d + 180) % 360) + 360) % 360 - 180; return w === -180 ? 180 : w; }; // Scratch directions: (-180, 180]
export const newSprite = () => ({ x: 0, y: 0, dir: 90, size: 100, color: 0, say: '', style: 'all around', think: false, hidden: false, bright: 0, ghost: 0,
  costume: 0, costumes: ['costume1'], backdrop: 0, backdrops: ['backdrop1'], volume: 100, pitch: 0 });
const pick = (names, v) => { const i = names.indexOf(String(v)); return i >= 0 ? i : Number.isInteger(+v) && +v >= 1 ? (+v - 1) % names.length : -1; }; // a name, or a number from 1

function bounce(s) {
  const r = s.size * 0.3; // the robot is 60 of 480 stage units wide at 100 %
  let dx = Math.sin(rad(s.dir)), dy = Math.cos(rad(s.dir)), hit = false;
  if (s.x > W - r) { s.x = W - r; dx = -Math.abs(dx); hit = true; } else if (s.x < r - W) { s.x = r - W; dx = Math.abs(dx); hit = true; }
  if (s.y > H - r) { s.y = H - r; dy = -Math.abs(dy); hit = true; } else if (s.y < r - H) { s.y = r - H; dy = Math.abs(dy); hit = true; }
  if (hit) s.dir = wrap(r6((Math.atan2(dx, dy) * 180) / Math.PI));
}

/** Run blocks [{ op, args, body? }] on sprite s. ctx: { sleep(ms), frame(), stopped(), step?(block), sound?(), mouse?() → { x, y } }. Each repeat lap waits a frame, like Scratch. */
export async function runScript(script, s, ctx) {
  const exec = async (list) => {
    for (const b of list) {
      if (ctx.stopped()) throw STOP;
      ctx.step?.(b);
      const n = (i) => Number(b.args[i]) || 0;
      switch (b.op) {
        case 'move': s.x = clamp(r6(s.x + n(0) * Math.sin(rad(s.dir))), W); s.y = clamp(r6(s.y + n(0) * Math.cos(rad(s.dir))), H); break;
        case 'turnR': s.dir = wrap(s.dir + n(0)); break;
        case 'turnL': s.dir = wrap(s.dir - n(0)); break;
        case 'goto': s.x = clamp(n(0), W); s.y = clamp(n(1), H); break;
        case 'gotoRand': s.x = Math.round((Math.random() * 2 - 1) * W); s.y = Math.round((Math.random() * 2 - 1) * H); break;
        case 'gotoMouse': { const m = ctx.mouse?.(); if (m) { s.x = clamp(Math.round(m.x), W); s.y = clamp(Math.round(m.y), H); } break; }
        case 'changeX': s.x = clamp(r6(s.x + n(0)), W); break;
        case 'setX': s.x = clamp(n(0), W); break;
        case 'changeY': s.y = clamp(r6(s.y + n(0)), H); break;
        case 'setY': s.y = clamp(n(0), H); break;
        case 'glide': { // a straight line, a little further each frame (30 a second), ending exactly on the target
          const x0 = s.x, y0 = s.y, x1 = clamp(n(1), W), y1 = clamp(n(2), H), k = Math.max(1, Math.round(n(0) * 30));
          for (let i = 1; i <= k; i++) { await ctx.frame(); if (ctx.stopped()) throw STOP; s.x = r6(x0 + ((x1 - x0) * i) / k); s.y = r6(y0 + ((y1 - y0) * i) / k); }
          break;
        }
        case 'towards': { const m = ctx.mouse?.(); if (m && (m.x !== s.x || m.y !== s.y)) s.dir = wrap(Math.round((Math.atan2(m.x - s.x, m.y - s.y) * 180) / Math.PI)); break; }
        case 'style': s.style = String(b.args[0]); break;
        case 'point': s.dir = wrap(n(0)); break;
        case 'bounce': bounce(s); break;
        case 'say': s.say = String(b.args[0]); s.think = false; await ctx.sleep(n(1) * 1000); s.say = ''; break;
        case 'sayNow': s.say = String(b.args[0]); s.think = false; break;
        case 'think': s.say = String(b.args[0]); s.think = true; break;
        case 'thinkFor': s.say = String(b.args[0]); s.think = true; await ctx.sleep(n(1) * 1000); s.say = ''; break;
        case 'costume': { const i = pick(s.costumes, b.args[0]); if (i >= 0) s.costume = i; break; }
        case 'nextCostume': s.costume = (s.costume + 1) % s.costumes.length; break;
        case 'backdrop': if (ctx.backdrop) { ctx.backdrop(String(b.args[0])); break; } { const i = pick(s.backdrops, b.args[0]); if (i >= 0) s.backdrop = i; } break; // a project's stage owns the backdrop
        case 'nextBackdrop': if (ctx.backdrop) ctx.backdrop(null); else s.backdrop = (s.backdrop + 1) % s.backdrops.length; break;
        case 'broadcast': ctx.broadcast?.(String(b.args[0])); break;
        case 'goLayer': ctx.layer?.(String(b.args[0])); break;
        case 'goLayers': ctx.layer?.(String(b.args[0]), Math.round(n(1))); break;
        case 'sayXFor': s.say = String(Math.round(s.x)); s.think = false; await ctx.sleep(n(0) * 1000); s.say = ''; break;
        case 'broadcastWait': await ctx.broadcast?.(String(b.args[0]), true); break;
        case 'setSize': s.size = Math.min(500, Math.max(5, n(0))); break;
        case 'changeFx': case 'setFx': { // colour wraps round; brightness −100–100; ghost 0–100
          const k = { color: 'color', brightness: 'bright', ghost: 'ghost' }[b.args[0]], v = (b.op === 'setFx' ? 0 : s[k]) + n(1);
          if (k) s[k] = k === 'ghost' ? Math.max(0, Math.min(100, v)) : k === 'bright' ? Math.max(-100, Math.min(100, v)) : v;
          break;
        }
        case 'clearFx': s.color = s.bright = s.ghost = 0; break;
        case 'show': s.hidden = false; break;
        case 'hide': s.hidden = true; break;
        case 'playUntil': await ctx.sleep(ctx.sound?.(String(b.args[0]), s) || 0); break;
        case 'startSound': ctx.sound?.(String(b.args[0]), s); break;
        case 'stopSounds': ctx.stopSounds?.(); break;
        case 'changeVol': case 'setVol': s.volume = Math.max(0, Math.min(100, (b.op === 'setVol' ? 0 : s.volume) + n(0))); break;
        case 'changePitch': case 'setPitch': s.pitch = Math.max(-360, Math.min(360, (b.op === 'setPitch' ? 0 : s.pitch) + n(0))); break;
        case 'clearSoundFx': s.pitch = 0; break;
        case 'size': s.size = Math.min(500, Math.max(5, s.size + n(0))); break;
        case 'color': s.color += n(0); break;
        case 'pop': ctx.sound?.('Pop', s); break;
        case 'wait': await ctx.sleep(n(0) * 1000); break;
        case 'repeat': for (let i = 0; i < Math.round(n(0)); i++) { await exec(b.body); await ctx.frame(); } break;
      }
    }
  };
  try { await exec(script); } catch (e) { if (e !== STOP) throw e; }
}

const label = (op) => OPS[op].parts.map((x) => (typeof x === 'string' ? x : '…')).join(' ');
/** a block's row: inputs from b (in the script) or the defaults as plain ovals (in the palette) */
const menuOf = (op, x, menus) => { const m = OPS[op].menu?.[x]; return typeof m === 'string' ? menus[m] || [] : m; };
const row = (op, b, menus = {}) => OPS[op].parts.map((x) => (typeof x === 'string' ? `<span>${icons(x).replace(/⟨([^⟩]*)⟩/g, '<i class="rp">$1</i>')}</span>`
  : menuOf(op, x, menus) ? (b ? `<select data-i="${x}" aria-label="${label(op)}">${menuOf(op, x, menus).map((o) => `<option${o === b.args[x] ? ' selected' : ''}>${esc(o)}</option>`).join('')}</select>` : `<i class="dd">${esc(OPS[op].args[x] || menuOf(op, x, menus)[0] || '')} ▾</i>`)
  : b ? `<input data-i="${x}" value="${esc(b.args[x])}" size="${Math.max(2, String(b.args[x]).length)}" aria-label="${label(op)}">` : `<i class="in">${esc(OPS[op].args[x])}</i>`)).join('');

/** the scripts of a program (a list of hat blocks, each with a body) that an event starts.
 *  event: flag | key (arg: the key) | click | receive (arg: the message) | backdrop (arg: its name) | loud (arg: the loudness now) */
export const scriptsFor = (prog, event, arg) => prog.filter((b) => OPS[b.op]?.hat === event
  && (event === 'loud' ? Number(arg) > Number(b.args[0]) : ['key', 'receive', 'backdrop'].includes(event) ? String(b.args[0]) === String(arg) : true));

/** Drag-and-snap block editor. Puts a palette and a code area ("when ⚑ clicked" + the script) at the start of root.
 *  main: the script, edited in place. ops: the palette's blocks. menus: { costume, backdrop, sound, message: [names] } for those dropdowns.
 *  hats: the code area holds whole scripts, each under its own event hat block (main is then a list of hats with bodies).
 *  onChange(): after every edit. Returns { elOf(block) }. */
export function mountEditor(root, main, { ops = Object.keys(OPS), onChange = () => {}, menus = {}, hats = false } = {}) {
  root.insertAdjacentHTML('afterbegin', `<div class="sc-pal" aria-label="Block palette"></div><div class="sc-code${hats ? ' hats' : ''}" tabindex="-1" aria-label="Your scripts">${hats ? '' : sb(['events', 'hat', 'when ⚑ clicked'])}<div class="sc-script stk" data-l="0"></div><p class="sc-tip">${hats ? 'Drag a yellow event block here, then snap blocks under it' : 'Drag blocks here'}</p></div>`);
  const pal = root.querySelector('.sc-pal'), code = root.querySelector('.sc-code'), script = code.querySelector('.sc-script'), tip = code.querySelector('.sc-tip');
  let refs = [], lists = [], drag = null;

  pal.innerHTML = CATS.filter((k) => ops.some((op) => OPS[op].cat === k.id)).map((k) => `<h3><i style="${kv(k.id)}"></i>${k.name}</h3>` +
    ops.filter((op) => OPS[op].cat === k.id).map((op) => { const o = OPS[op], at = `style="${kv(o.cat)}" data-op="${op}" tabindex="0" role="button" aria-label="Add ${label(op)}"`;
      return o.c ? `<div class="sb c" ${at}><div class="sb-top">${row(op, null, menus)}</div><div class="sb-in"></div><div class="sb-bot"></div></div>` : `<div class="sb ${o.hat ? 'hat' : 's'}" ${at}>${row(op, null, menus)}</div>`; }).join('')).join('');

  const render = () => {
    refs = []; lists = [main];
    const stack = (list) => list.map((b) => {
      const o = OPS[b.op], at = `style="${kv(o.cat)}" data-r="${refs.push({ b, list }) - 1}" tabindex="0" role="group" aria-label="${label(b.op)} (Delete removes it)"`;
      return o.hat ? `<div class="sc-hs" data-r="${refs.length - 1}" tabindex="0" role="group" aria-label="${label(b.op)} script (Delete removes it)"><div class="sb hat" style="${kv(o.cat)}">${row(b.op, b, menus)}</div><div class="sc-hb stk" data-l="${lists.push(b.body) - 1}">${stack(b.body)}</div></div>`
        : o.c ? `<div class="sb c" ${at}><div class="sb-top">${row(b.op, b, menus)}</div><div class="sb-in stk" data-l="${lists.push(b.body) - 1}">${stack(b.body)}</div><div class="sb-bot"></div></div>`
        : `<div class="sb s" ${at}>${row(b.op, b, menus)}</div>`;
    }).join('');
    script.innerHTML = stack(main);
    tip.hidden = main.length > 0;
  };
  const edited = () => { render(); onChange(); };
  const newBlock = (op) => ({ op, args: OPS[op].args.map((a, i) => a || menuOf(op, i, menus)?.[0] || a), ...((OPS[op].c || OPS[op].hat) && { body: [] }) });
  // a tap adds to the end; with hats, a stack block goes under the last script's hat
  const add = (b) => { const last = main.at(-1); (hats && !OPS[b.op].hat && last && OPS[last.op].hat ? last.body : main).push(b); };
  const remove = (r) => r.list.splice(r.list.indexOf(r.b), 1);

  // drag and snap: a ghost follows the pointer; a grey gap shows where the block will snap. Off the code area = delete.
  // ponytail: dragging moves one block (with its inside), not every block below it like Scratch; add if kids miss it.
  const aim = (gx, gy, px, py) => {
    drag.gap.remove();
    let best = null, bd = 56;
    const isHat = OPS[drag.el.dataset.op || refs[drag.el.dataset.r]?.b.op]?.hat;
    for (const st of code.querySelectorAll('.stk')) {
      if (drag.el.contains(st) || (isHat && st !== script)) continue; // never into itself; event hats only start scripts
      const kids = [...st.children].filter((k) => k.matches('.sb, .sc-hs') && k !== drag.el), sr = st.getBoundingClientRect();
      for (let i = 0; i <= kids.length; i++) {
        const y = i < kids.length ? kids[i].getBoundingClientRect().top : kids.length ? kids.at(-1).getBoundingClientRect().bottom : sr.top;
        const d = Math.hypot(gx - sr.left, gy - y);
        if (d < bd) { bd = d; best = { st, i, kids }; }
      }
    }
    const cr = code.getBoundingClientRect();
    if (!best && px > cr.left && px < cr.right && py > cr.top && py < cr.bottom) { // anywhere on the code area: the end of the script
      const kids = [...script.children].filter((k) => k.matches('.sb, .sc-hs') && k !== drag.el);
      best = { st: script, i: kids.length, kids };
    }
    drag.to = best;
    if (best) best.st.insertBefore(drag.gap, best.kids[best.i] || null);
  };
  const endDrag = () => { drag.ghost?.remove(); drag.gap?.remove(); drag.el.classList.remove('sc-hide'); drag = null; };
  root.addEventListener('pointerdown', (e) => {
    const el = e.button === 0 && !e.target.closest('input, select') && e.target.closest('.sc-pal [data-op], .sc-code [data-r]');
    if (!el) return;
    const r = el.getBoundingClientRect();
    drag = { el, id: e.pointerId, x0: e.clientX, y0: e.clientY, dx: e.clientX - r.left, dy: e.clientY - r.top, w: r.width, h: r.height };
    root.setPointerCapture(e.pointerId);
  });
  root.addEventListener('pointermove', (e) => {
    if (drag?.id !== e.pointerId) return;
    if (!drag.ghost) {
      if (Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) < 5) return;
      drag.ghost = drag.el.cloneNode(true); drag.ghost.classList.add('sc-ghost'); drag.ghost.removeAttribute('tabindex'); root.append(drag.ghost);
      drag.gap = document.createElement('div'); drag.gap.className = 'sc-gap'; drag.gap.style.cssText = `width:${drag.w}px;height:${drag.h}px`;
      if (drag.el.dataset.r) drag.el.classList.add('sc-hide');
    }
    const gx = e.clientX - drag.dx, gy = e.clientY - drag.dy;
    drag.ghost.style.translate = `${gx}px ${gy}px`;
    aim(gx, gy, e.clientX, e.clientY);
  });
  root.addEventListener('pointerup', (e) => {
    if (drag?.id !== e.pointerId) return;
    const { el, ghost, to } = drag, from = el.dataset.r ? refs[el.dataset.r] : null;
    endDrag();
    if (!ghost) { if (!from) { add(newBlock(el.dataset.op)); edited(); } return; } // a tap on the palette adds to the end
    const b = from ? from.b : newBlock(el.dataset.op);
    if (from) remove(from);
    if (to) lists[to.st.dataset.l].splice(to.i, 0, b);
    edited();
  });
  root.addEventListener('pointercancel', () => drag && endDrag());
  root.addEventListener('keydown', (e) => {
    const t = e.target;
    if (t.matches('.sc-pal [data-op]') && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); add(newBlock(t.dataset.op)); edited(); }
    if (t.matches('.sc-code [data-r]') && (e.key === 'Delete' || e.key === 'Backspace')) { e.preventDefault(); remove(refs[t.dataset.r]); edited(); code.focus(); }
  });
  script.addEventListener('input', (e) => {
    const t = e.target, r = refs[t.closest('[data-r]').dataset.r];
    r.b.args[+t.dataset.i] = t.value; if (t.tagName === 'INPUT') t.size = Math.max(2, t.value.length);
    onChange();
  });
  render();
  return { elOf: (b) => script.querySelector(`[data-r="${refs.findIndex((r) => r.b === b)}"]`) };
}

/** a run that Stop (or a new run) can cut short: sleeps wake early once stop() is called */
export function runner() {
  const me = { stop: false };
  me.wait = (ms) => new Promise((ok) => { const end = performance.now() + ms; const t = () => (me.stop || performance.now() >= end ? ok() : setTimeout(t, Math.min(50, end - performance.now()))); t(); });
  return me;
}

/** A 2D Scratch stage: el holds .sc-sprite and .sc-say; pos (optional) shows x, y and direction.
 *  opts: { costumes: [[name, svg]], backdrops: [[name, svg]] (drawn in el's .sc-bd), sound(name, sprite) → ms (default: the sound library) }
 *  → { s (the sprite), draw(), go(script, step?) runs a script (a new run stops the last one), stop(), reset() } */
export function stageView(el, pos, opts = {}) {
  const fresh = () => ({ ...newSprite(), ...(opts.costumes && { costumes: opts.costumes.map(([n]) => n) }), ...(opts.backdrops && { backdrops: opts.backdrops.map(([n]) => n) }) });
  const s = fresh(), sp = el.querySelector('.sc-sprite'), bub = el.querySelector('.sc-say'), bd = el.querySelector('.sc-bd');
  const sound = opts.sound || ((name, sp) => playSound({ notes: LIB[name] || LIB.Pop }, sp));
  let shown = { costume: -1, backdrop: -1 };
  let run = null, mouse = { x: 0, y: 0 };
  el.addEventListener('pointermove', (e) => { const r = el.getBoundingClientRect(); mouse = { x: Math.round(((e.clientX - r.left) / r.width) * 2 * W - W), y: Math.round(H - ((e.clientY - r.top) / r.height) * 2 * H) }; });
  const draw = () => {
    sp.style.left = bub.style.left = `${((s.x + W) / (2 * W)) * 100}%`;
    sp.style.top = bub.style.top = `${((H - s.y) / (2 * H)) * 100}%`;
    const turn = s.style === 'left-right' ? (s.dir < 0 ? 'scaleX(-1)' : '') : s.style === "don't rotate" ? '' : `rotate(${s.dir - 90}deg)`;
    sp.style.transform = `translate(-50%, -50%) ${turn} scale(${s.size / 100})`;
    // Scratch: colour effect 200 = once round the colour wheel; brightness ±100; ghost 100 = invisible
    sp.style.filter = `${s.color ? `hue-rotate(${s.color * 1.8}deg) ` : ''}${s.bright ? `brightness(${100 + s.bright}%)` : ''}`;
    sp.style.opacity = 1 - s.ghost / 100; sp.style.visibility = s.hidden ? 'hidden' : '';
    if (opts.costumes && shown.costume !== s.costume) sp.innerHTML = opts.costumes[shown.costume = s.costume][1];
    if (opts.backdrops && bd && shown.backdrop !== s.backdrop) bd.innerHTML = opts.backdrops[shown.backdrop = s.backdrop][1];
    bub.hidden = !s.say || s.hidden; bub.textContent = s.say; bub.classList.toggle('think', s.think);
    if (pos) pos.innerHTML = `x: <b>${Math.round(s.x)}</b> y: <b>${Math.round(s.y)}</b> direction: <b>${Math.round(s.dir)}</b>`;
  };
  const stop = () => { if (run) run.stop = true; };
  const go = async (script, step) => {
    stop();
    const me = run = runner();
    const loop = () => { draw(); if (run === me) requestAnimationFrame(loop); };
    loop();
    await runScript(script, s, { stopped: () => me.stop, sleep: me.wait, frame: () => me.wait(1000 / 30), sound, stopSounds: stopAll, step, mouse: () => mouse });
    if (run === me) run = null;
    draw();
  };
  addEventListener('hashchange', stop, { once: true }); // leaving the page stops the sprite
  draw();
  return { s, draw, go, stop: () => { stop(); stopAll(); }, reset: () => { stop(); stopAll(); Object.assign(s, fresh()); draw(); } };
}

// --- pages ---------------------------------------------------------------------------------------------
/** #/scratch: the module page. p: { done: Set } */
export function renderScratchHome(el, p) {
  const art = { [CH1_ID]: [['events', 'hat', 'when ⚑ clicked'], ['motion', 's', 'move (10) steps']], [CH2_ID]: [['looks', 's', 'switch costume to [costume2]'], ['looks', 's', 'switch backdrop to [beach]']], [CH3_ID]: [['motion', 's', 'glide (1) secs to x: (120) y: (0)'], ['motion', 's', 'if on edge, bounce']], [CH4_ID]: [['looks', 's', 'say (Hello!) for (2) seconds'], ['looks', 's', 'next costume']], [CH5_ID]: [['sound', 's', 'start sound [Pop]'], ['sound', 's', 'change volume by (-10)']], [CH6_ID]: [['events', 'hat', 'when [space] key pressed'], ['events', 's', 'broadcast [dance]']], [CH7_ID]: [['events', 'hat', 'when [up arrow] key pressed'], ['motion', 's', 'point in direction (0)']], [CH8_ID]: [['looks', 's', 'go to [front] layer'], ['looks', 's', 'switch costume to [cake-b]']], [CH9_ID]: [['events', 'hat', 'when ⚑ clicked'], ['motion', 's', 'go to x: (0) y: (0)']] };
  const sub = { [CH1_ID]: 'What coding is, blocks vs text, RoboCoders Studio, the block palette and saving projects',
    [CH2_ID]: 'Sprites, costumes and sounds, backdrops from the library, and placing, sizing and turning sprites',
    [CH3_ID]: 'Move, glide, turn and bounce with Motion blocks, then make the Earth go round the Sun',
    [CH4_ID]: 'Say and think, backdrops, show and hide, size and layers, costumes and effects',
    [CH5_ID]: 'Play, stop and change sounds, the sound library, recording, and a talking character project',
    [CH6_ID]: 'Start scripts with the green flag, keys, clicks, messages, loud sounds and backdrop changes',
    [CH7_ID]: 'Fly with the arrow keys, jump on a key press, and tell the Frog Prince story',
    [CH8_ID]: 'Layers, drawing your own costumes, frame-by-frame animation, and Birthday Wishes',
    [CH9_ID]: 'Find and fix common bugs, read code carefully, test step by step, and debug with say' };
  const list = scratchList().map((x) => ({ ...x, sub: sub[x.id], art: `<span class="sc-thumb">${art[x.id].map(sb).join('')}</span>` }));
  const got = list.filter((x) => p.done.has(x.id)).length, next = list.find((x) => !p.done.has(x.id));
  el.innerHTML = `<div class="hwash sc-page">${head('<a class="pill ghost" href="#/coding">All books</a>')}
    <section class="bhero hwrap sc-hero"><div class="kc-art sc-art-wrap">${scratchArt()}</div>
      <div><h1>Scratch Coding</h1><p class="lede">Learn to code with colourful blocks that snap together. No kit needed: everything runs right here in your browser.</p>
        <dl class="meters"><div><dt>Lessons done</dt><dd>${got} of ${list.length}</dd><span class="m"><i style="width:${(got / list.length) * 100}%"></i></span></div></dl>
        <div class="acts"><a class="pill amber big" href="${(next || list[0]).href}">${next ? (got ? 'Continue' : 'Start') : 'Review'}: ${esc((next || list[0]).title)}</a></div></div></section>
    <section class="hwrap bsec" aria-labelledby="sc-ls"><h2 id="sc-ls">Lessons</h2>
      <ol class="projs">${list.map((x, i) => `<li class="proj"><a class="proj-in" href="${x.href}">${x.art}
        <span class="proj-txt"><i class="proj-n">Lesson ${i + 1}</i><b>${esc(x.title)}</b><small>${esc(x.sub)}</small></span>
        <span class="proj-st">${p.done.has(x.id) ? 'Done' : 'Start'}</span></a></li>`).join('')}</ol>
      <p class="sc-more">More lessons are on the way.</p></section></div>`;
}
