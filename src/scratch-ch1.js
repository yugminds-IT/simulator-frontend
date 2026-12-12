// Scratch Coding · Lesson 1, from chapter 1 of the Robo Coders book, "Introduction to Block-Based Coding": what coding is,
// blocks vs text, RoboCoders Studio (home screen and interface), the block palette, naming, saving and opening projects.
// The Studio sections run in a simulated RoboCoders Studio window (studio() + wireStudio()). Files are pretend: nothing touches the disk.
import { CATS, CH1_ID, kv, sb, FLAG, STOP_ICON, B, REPEAT, stageView, ROBOT } from './scratch.js';
import { chapterPage, esc, icon, quizGoals, missionTabs as tabs, wireMissions } from './scratch-chapter.js';
import { sfx } from './sfx.js';


/** One line of Python-style text code → { block } or { err, hint }. Knows move(n), turn(n) and say("text"). */
export function parseLine(t) {
  const m = String(t).trim().match(/^([A-Za-z_]\w*)\s*\((.*)\)$/);
  if (!m) return { err: 'SyntaxError: invalid syntax', hint: 'Write the name, then brackets: move(10)' };
  const [, name, raw] = m, arg = raw.trim();
  if (!['move', 'turn', 'say'].includes(name)) {
    const guess = { m: 'move', t: 'turn', s: 'say' }[name[0].toLowerCase()] || 'move';
    return { err: `NameError: name '${name}' is not defined`, hint: `Spelling matters in text code. Did you mean ${guess}?` };
  }
  if (name === 'say') {
    const q = arg.match(/^(["'])(.*)\1$/);
    return q ? { block: B('say', q[2], 2) } : { err: 'SyntaxError: text needs quotes', hint: 'Put your words in quotes: say("Hello!")' };
  }
  if (!arg) return { err: `TypeError: ${name}() needs a number`, hint: `Put a number in the brackets: ${name}(10)` };
  if (!/^-?\d+(\.\d+)?$/.test(arg)) return { err: `SyntaxError: '${arg}' is not a number`, hint: `Put a number in the brackets: ${name}(10)` };
  return { block: B(name === 'move' ? 'move' : 'turnR', +arg) };
}
/** Several lines of text code → { blocks, errs: [{ line (from 1), err, hint }] }. Blank lines are skipped. */
export function parseProgram(text) {
  const blocks = [], errs = [];
  String(text).split('\n').forEach((t, i) => { if (!t.trim()) return; const r = parseLine(t); r.block ? blocks.push(r.block) : errs.push({ line: i + 1, err: r.err, hint: r.hint }); });
  return { blocks, errs };
}

// "Robot, follow my code": a 5 × 5 grid, y down. d: 0 up, 1 right, 2 down, 3 left. rocks block the way like the walls.
export const GRID = 5;
export const LEVELS = [
  { start: [0, 2, 1], cookie: [3, 2], rocks: [] }, // straight on
  { start: [0, 4, 1], cookie: [2, 1], rocks: [] }, // one turn
];
/** cmds: 'F' forward, 'L' turn left, 'R' turn right → { path: [[x, y, d]…] (start first), result: win | wall | miss } */
export function runGrid({ start, cookie, rocks }, cmds) {
  let [x, y, d] = start;
  const path = [[x, y, d]];
  for (const c of cmds) {
    if (c === 'L') d = (d + 3) % 4; else if (c === 'R') d = (d + 1) % 4;
    else {
      const nx = x + [0, 1, 0, -1][d], ny = y + [-1, 0, 1, 0][d];
      if (nx < 0 || ny < 0 || nx >= GRID || ny >= GRID || rocks.some(([rx, ry]) => rx === nx && ry === ny)) return { path, result: 'wall' };
      x = nx; y = ny;
    }
    path.push([x, y, d]);
  }
  return { path, result: x === cookie[0] && y === cookie[1] ? 'win' : 'miss' };
}

// step 5: a tour of the block palette, as in the book: what it is, then each group of blocks (colour, job, example). [light up, title, text, group]
const TOUR = () => [
  ['.st-cats, .st-pal', 'The block palette', 'It holds the different types of blocks you use to control your sprites. The blocks are colour-coded by what they do.'],
  ...CATS.map((k) => { const [colour, job, ex] = ABOUT[k.id]; return [`[data-cat="${k.id}"], .st-pal`, `${k.name}${k.id === 'myblocks' ? '' : ' blocks'} (${colour})`, `${job}. Example: ${ex}.`, k.id]; }),
  ['.st-cats', 'That is the whole palette!', "Don't worry: we'll learn about each block in detail later."],
];
export const OUTCOMES = ['What is coding?', 'Difference between block-based and text-based coding', 'Introduction to RoboCoders Studio and its interface', 'Exploring the block palette', 'Saving, opening and naming projects'];
export const RECIPE = ['Mix the butter and sugar', 'Add the flour and mix again', 'Roll the dough into small balls', 'Bake for 10 minutes', 'Let them cool, then eat!'];
const DEAL = [3, 0, 4, 2, 1]; // the order the recipe cards are dealt in
const MAKES = [['Websites', 'M3 5h18v14H3zM3 9h18'], ['Apps', 'M7 2h10v20H7zM11 18h2'], ['Games', 'M6 9h12a4 4 0 0 1 0 8H6a4 4 0 0 1 0-8zM8 11v4M6 13h4M15 12h.01M17 14h.01'], ['Robots', 'M7 8h10v9H7zM12 4v4M9 12h.01M15 12h.01M5 11v4M19 11v4']];
export const AREAS = [ // the book's tour of the Studio, in its order: [area, name, what it is]
  ['tabs', 'Tabs', 'Switch between Code, Costumes and Sounds to build different parts of your project.'],
  ['code', 'Code Area', 'Your workspace! Drag blocks here and snap them together to tell your sprites what to do.'],
  ['stage', 'Stage', 'Like a theatre where your creations come alive: your characters move and perform here.'],
  ['palette', 'Block Palette', 'Your toy box of coding blocks. Find blocks for movement, sounds, looks and more.'],
  ['sprites', 'Sprites List', 'These are your characters. They can be animals, people, cars or anything you imagine.'],
  ['ext', 'Add Extension', 'Special blocks for cool extras like music, video sensing and text-to-speech.'],
  ['backdrops', 'Backdrops', 'The backgrounds of your project. Change them to make places like space, a jungle or a classroom!'],
];
const AREA_NAME = { ...Object.fromEntries(AREAS.map(([a, n]) => [a, n])), name: 'project name box' };
// the book's colour, job and examples per category. Control's example is "if … then": "if on edge, bounce" is a Motion block in the Studio.
export const ABOUT = { motion: ['blue', 'Make sprites move and turn', 'Move 10 steps, turn right'], looks: ['purple', 'Change how sprites look', 'Change colour, say "Hello!"'],
  sound: ['pink', 'Add music and sound effects', 'Play drum, make it louder'], events: ['yellow', 'Start actions when something happens', 'When you click the green flag, when you press a key'],
  control: ['orange', 'Control your program with loops and choices', 'Repeat 10 times, if at edge, bounce'], sensing: ['light blue', 'Detect touches and movements', 'Is it touching something? Ask a question and wait'],
  operators: ['green', 'Do maths and comparisons', 'Add numbers, check if something is bigger'], variables: ['dark orange', 'Remember scores and numbers', 'Add 1 to the score, show the score'],
  myblocks: ['red', 'Make your own blocks', 'Make a "jump" block once, use it again and again'] };
// palette blocks that run when you click them, as in the Studio (keyed by their text in CATS)
const RUNS = { 'move (10) steps': B('move', 10), 'turn ↻ (15) degrees': B('turnR', 15), 'go to x: (0) y: (0)': B('goto', 0, 0), 'if on edge, bounce': B('bounce'),
  'say (Hello!) for (2) seconds': B('say', 'Hello!', 2), 'change size by (10)': B('size', 10), 'change [color] effect by (25)': B('color', 25),
  'play sound [pop] until done': B('pop'), 'start sound [pop]': B('pop'), 'wait (1) seconds': B('wait', 1) };
export const MATCH = [[['motion', 's', 'move (10) steps'], 'motion'], [['looks', 's', 'say (Hello!) for (2) seconds'], 'looks'], [['sound', 's', 'start sound [drum]'], 'sound'],
  [['events', 'hat', 'when ⚑ clicked'], 'events'], [['control', 'c', 'repeat (10)'], 'control'], [['sensing', 'bool', 'touching [edge] ?'], 'sensing'],
  [['operators', 'rep', '( ) + ( )'], 'operators'], [['variables', 's', 'change [score] by (1)'], 'variables']];
const MENU = [['new', 'New', 'New starts a fresh, empty project.'], ['newblocks', 'New Blocks', 'New Blocks starts a new block-coding project.'], ['open', 'Open'], ['save', 'Save'], ['saveas', 'Save As'],
  ['ml', 'Open ML Env', 'Open ML Env opens the AI & ML lab, where you teach computers to recognise things.'], ['robo', 'Open Robotics Env', 'Open Robotics Env opens the Robotics lab, to program real robots.']];
const MENU_INFO = { ...Object.fromEntries(MENU.map(([k, , t]) => [k, t])), edit: 'Edit has Undo, Redo and more.' };
export const SAVE_STEPS = ['Go to the File menu', 'Click Save or Save As', 'Type the name for your project', 'Select where to save it', 'Click Save'];
export const OPEN_STEPS = ['Go to the File menu', 'Click Open', 'Choose the folder where it is saved', 'Select the project file', 'Click Open'];

const HAT = ['events', 'hat', 'when ⚑ clicked'];

// step 1: the recipe as a program (what the cookie looks like after each step), the robot's instructions
// drawn pictures (24×24, styled in style.css): the bowl, the dough, the balls, the cookie, the bitten cookie
const BOWL = '<path d="M3 11h18a9 9 0 0 1-18 0z"/>', DOTS = '<circle class="d" cx="9" cy="9" r="1.3"/><circle class="d" cx="14" cy="13" r="1.3"/><circle class="d" cx="9" cy="15" r="1.3"/>';
const COOKIE_PIC = `<circle cx="12" cy="12" r="9"/>${DOTS}`, ROCK_PIC = '<path class="rk" d="M3 19l3-8 5-4 5 2 5 6v4z"/>';
const pic = (inner) => `<svg viewBox="0 0 24 24" aria-hidden="true">${inner}</svg>`;
const COOKIE = [[`${BOWL}<rect x="8" y="5" width="8" height="5" rx="1"/>`, 'Butter and sugar, mixed'], [`${BOWL}<path d="M6 11a6 4 0 0 1 12 0z"/>`, 'A bowl of cookie dough'],
  ['<circle cx="6" cy="15" r="3"/><circle cx="12" cy="9" r="3"/><circle cx="18" cy="15" r="3"/>', 'Little balls of dough'], [COOKIE_PIC, 'Golden, baked cookies'],
  [`<path d="M21 12a9 9 0 1 1-7-8.8 3 3 0 0 0 4 3.8 3 3 0 0 0 3 5z"/>${DOTS}`, 'Yum! Cookies to eat']];
export const CMDS = [['F', 'Forward', '↑'], ['L', 'Turn left', '↺'], ['R', 'Turn right', '↻']];
const MAX_CMDS = 10;
// step 2: bugs to fix, block chips for the mission, cards to sort [text, b(locks) | t(ext)]
export const BUGS = ['mvoe(10)', 'say(Hello)'];
export const SORT = [['Snap together like LEGO', 'b'], ['You type every letter', 't'], ['A typo stops it working', 't'], ['Easy for beginners', 'b']];
// step 3: the other labs on the home screen; step 5: blocks for the student's own script
const LABS = [['robotics', 'Robotics', 'The Robotics lab: program real robots and boards like the ESP32. Example: a robot car that steers round walls.'],
  ['ai', 'AI & ML', 'The AI & ML lab: teach the computer to recognise pictures, words and sounds. Example: an app that tells cats from dogs.']];
const MINE = [[['motion', 's', 'move (10) steps'], B('move', 10)], [['motion', 's', 'turn ↻ (15) degrees'], B('turnR', 15)], [['looks', 's', 'say (Hello!) for (2) seconds'], B('say', 'Hello!', 2)], [['looks', 's', 'change size by (10)'], B('size', 10)]];
const project = (name, script, view) => ({ name, script, view: [HAT, ...view] });
const START = () => project('Untitled', [REPEAT(10, [B('move', 10)])], [['control', 'c', 'repeat (10)', [['motion', 's', 'move (10) steps']]]]);
const FILES = () => ({ Desktop: [], Documents: [{ name: 'my first game.rc', date: '02-May-26 4:10 PM', p: project('my first game', [REPEAT(4, [B('move', 60), B('turnR', 90)])], [['control', 'c', 'repeat (4)', [['motion', 's', 'move (60) steps'], ['motion', 's', 'turn ↻ (90) degrees']]]]) }],
  'RoboCoders Projects': [{ name: 'geometry dash.rc', date: '13-May-26 12:31 PM', p: project('geometry dash', [B('say', 'Geometry Dash!', 2), REPEAT(36, [B('turnR', 10)])], [['looks', 's', 'say (Geometry Dash!) for (2) seconds'], ['control', 'c', 'repeat (36)', [['motion', 's', 'turn ↻ (10) degrees']]]]) }] });

const CAT = '<span class="st-cat" data-thumb="cat"></span>'; // the 3D cat's picture, filled in by the page

/** a RoboCoders Studio window: top bar with File menu and project name, the home screen ("What would you like to do?") and the block editor */
function studio(view = 'editor') {
  const pick = (k, age, ic, t, d) => `<button type="button" class="st-pick" data-pick="${k}"><i class="st-age">Ages ${age}</i>${icon(ic)}<b>${t}</b><small>${d}</small></button>`;
  return `<div class="st-win" data-view="${view}">
  <header class="st-bar"><b class="st-logo">ROBOCODERS</b>
    <div class="st-menu"><button type="button" class="st-mb st-file" aria-haspopup="menu" aria-expanded="false">File</button>
      <div class="st-drop" role="menu" hidden>${MENU.map(([k, t]) => `<button type="button" role="menuitem" data-menu="${k}">${t}</button>`).join('')}</div></div>
    <button type="button" class="st-mb" data-menu="edit">Edit</button>
    <label class="st-name" data-area="name"><span>Project</span><input value="Untitled" maxlength="40" aria-label="Project name" spellcheck="false"></label>
    <span class="st-tut">Tutorials</span></header>
  <div class="st-home"><h3>What would you like to do?</h3>
    <div class="st-picks"><p>Block Coding</p><p>Robotics</p>
      ${pick('blocks', '7+', 'M4 4h7v7H4zM13 13h7v7h-7zM13 4h7v7h-7z', 'Blocks', 'Code with playful puzzle-shaped blocks')}
      ${pick('robotics', '10+', 'M7 8h10v9H7zM12 4v4M9 12h.01M15 12h.01M5 11v4M19 11v4', 'Robotics', 'Program and control real robots and microcontrollers: Arduino, Raspberry Pi, ESP32 and more')}
      <p class="st-wide">Artificial Intelligence and Machine Learning</p>
      ${pick('ai', '10+', 'M12 3a4 4 0 0 1 4 4 4 4 0 0 1 0 8 4 4 0 0 1-8 0 4 4 0 0 1 0-8 4 4 0 0 1 4-4zM12 7v10M8 11h8', 'AI & ML', 'Train custom AI models to recognise images, text and sounds, then use them in your projects')}</div></div>
  <div class="st-ed">
    <div class="st-tabs" data-area="tabs"><span class="on">Code</span><span>Costumes</span><span>Sounds</span></div>
    <div class="st-cats" data-area="palette">${CATS.map((k) => `<button type="button" data-cat="${k.id}" style="${kv(k.id)}"><i></i>${k.name}</button>`).join('')}</div>
    <div class="st-pal" data-area="palette"></div>
    <button type="button" class="st-ext" data-area="ext" aria-label="Add Extension">${icon('M4 6h10v12H4zM17 4v6M14 7h6')}</button>
    <div class="st-code" data-area="code"></div>
    <div class="st-ctrl" data-area="stage"><button type="button" class="st-go" title="Green flag: run the script">${FLAG}</button><button type="button" class="st-stop" title="Stop" aria-label="Stop">${STOP_ICON}</button></div>
    <div class="st-stage sc-stage" data-area="stage"><div class="sc-sprite">${CAT}</div><div class="sc-say" hidden></div></div>
    <div class="st-sprites" data-area="sprites"><p>Sprite <b>Cat</b> <span class="st-pos"></span></p><span class="st-tile">${CAT}<small>Cat</small></span></div>
    <div class="st-back" data-area="backdrops"><b>Stage</b><span class="st-bd"></span><small>Backdrops: 1</small></div>
  </div>
  <div class="st-toast" role="status" hidden></div></div>`;
}

/** what every Studio window does: categories, click-to-run blocks, green flag, the File menu, the shared project name.
 *  state: { project, wins } shared by the lesson's windows. opts.onMenu(key) → true when the step handles it; opts.onCat(id). */
function wireStudio(root, state, opts = {}) {
  const $ = (s) => root.querySelector(s), stage = stageView($('.st-stage'), $('.st-pos')), drop = $('.st-drop'), file = $('.st-file');
  const toast = (t) => { const el = $('.st-toast'); el.textContent = t; el.hidden = false; clearTimeout(el.timer); el.timer = setTimeout(() => { el.hidden = true; }, 3000); };
  const showCode = () => { $('.st-code').innerHTML = state.project.view.map(sb).join(''); $('.st-name input').value = state.project.name; };
  const menu = (open) => { drop.hidden = !open; file.setAttribute('aria-expanded', String(open)); };
  const pick = (id) => {
    const k = CATS.find((c) => c.id === id);
    root.querySelectorAll('.st-cats [data-cat]').forEach((b) => b.classList.toggle('on', b.dataset.cat === id));
    $('.st-pal').innerHTML = `<h4>${k.name}</h4>${k.blocks.map((b) => (RUNS[b[2]] ? `<button type="button" class="st-run" data-run="${esc(b[2])}" title="Click to run it">${sb(b)}</button>` : sb(b))).join('')}`;
    opts.onCat?.(id);
  };
  root.addEventListener('click', (e) => {
    const t = e.target, cat = t.closest('.st-cats [data-cat]'), run = t.closest('[data-run]'), item = t.closest('[data-menu]');
    if (cat) pick(cat.dataset.cat);
    if (run) stage.go([RUNS[run.dataset.run]]);
    if (t.closest('.st-go')) stage.go(state.project.script);
    if (t.closest('.st-stop')) stage.stop();
    if (t.closest('.st-file')) { menu(drop.hidden); if (!drop.hidden) opts.onMenu?.('file'); return; }
    if (item) { menu(false); if (!opts.onMenu?.(item.dataset.menu)) toast(MENU_INFO[item.dataset.menu]); return; }
    if (!t.closest('.st-menu')) menu(false);
  });
  $('.st-name input').addEventListener('input', (e) => { state.project.name = e.target.value; state.wins.forEach((w) => { if (w.root !== root) w.root.querySelector('.st-name input').value = e.target.value; }); });
  pick('motion'); showCode();
  const w = { root, $, stage, toast, showCode, pick };
  state.wins.push(w);
  return w;
}

// --- the chapter page: the robotics workspace (app bar · stage · info panel · step strip), one step at a time ---------
// the quiz: the book's worksheet. A: fill in the blanks (tap the word from the word bank), B: choose the correct answer
const QUIZ = [
  { title: 'Fill in the blanks', kind: 'blank', qs: [
    { q: 'Coding is like giving ___ to a computer, just like following a recipe.', a: 'instructions' },
    { q: 'Block-based coding uses colourful blocks that snap together like ___.', a: 'LEGO' },
    { q: 'The ___ is your workspace window where you drag blocks from the palette and connect them together.', a: 'Code Area' },
    { q: 'To change or see the different looks of a character, you switch to the ___ tab next to the Code tab.', a: 'Costumes' },
    { q: 'To save your coding file to your computer, you first click on the ___ menu in the top bar.', a: 'File' }] },
  { title: 'Choose the correct answer', kind: 'mcq', qs: [
    { q: 'What type of coding uses colourful puzzle-shaped blocks dragged into a workspace instead of typed text commands?', opts: ['Text-Based Coding', 'Block-Based Coding', 'C++ Coding', 'Python Coding'], a: 1, why: 'Blocks snap together, so there is nothing to type.' },
    { q: 'What do you use in RoboCoders Studio to tell your sprites what to do?', opts: ['Text commands', 'Colourful blocks dragged into the Code Area', 'Keyboard shortcuts only', 'Mouse clicks on the stage'], a: 1, why: 'You drag blocks from the palette into the Code Area.' },
    { q: 'Which tab in RoboCoders Studio lets you change how a sprite looks?', opts: ['Sounds', 'Code', 'Costumes', 'Backdrops'], a: 2, why: 'The Costumes tab holds the sprite\'s different looks.' },
    { q: 'What is the Block Palette in RoboCoders Studio?', opts: ['The area where sprites are listed', 'A collection of coding blocks for movement, sounds, looks and more', 'The background of the project', 'The green flag button'], a: 1, why: 'The palette holds every block, sorted by colour.' },
    { q: 'Which File menu option is used to load an existing coding project?', opts: ['Save to your computer', 'New', 'Load from your computer', 'Share'], a: 2, why: 'Loading opens a project you saved before.' }] },
];
/** the chapter's steps: name, the hint on the stage, the goals in the panel (ticked as you do them), the strip icon */
export const CH1_STEPS = [
  { name: 'What is coding?', hint: 'Order the recipe, then code the robot', goals: ['Put the 5 recipe steps in order', 'Guide the robot to the cookie (2 levels)'], ic: 'M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01' },
  { name: 'Blocks vs text', hint: 'See it, fix it, sort it: three short missions', goals: ['Run both and watch them match', `Fix ${BUGS.length} bugs in the text code`, `Sort ${SORT.length} cards: blocks or text?`], ic: 'M8 8l-4 4 4 4M16 8l4 4-4 4M13.5 5l-3 14' },
  { name: 'RoboCoders Studio', hint: 'Visit each lab, then open Blocks and name your project', goals: ['Click Blocks on the home screen', 'Give your project a name', 'Find out what the Robotics and AI labs are for'], ic: 'M3 5h18v14H3zM3 9h18M6.5 7h.01M9 7h.01' },
  { name: 'The interface', hint: 'Find each part of the Studio', goals: AREAS.map(([, n]) => `Find the ${n}`), ic: 'M12 2.5v4M12 17.5v4M2.5 12h4M17.5 12h4M12 7.5a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9z' },
  { name: 'Block palette', hint: 'Take the palette tour, play colour match, then build your own script', goals: ['Look at 3 colours of blocks', 'Click a block to run it', 'Finish the colour match', 'Build and run your own 2-block script', 'Take the palette tour'], ic: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z' },
  { name: 'Save and open', hint: 'Use the File menu: save your project, then open one', goals: [...SAVE_STEPS, ...OPEN_STEPS], ic: 'M5 3h11l3 3v15H5zM8 3v5h7V3M8 21v-7h8v7' },
  { name: 'Quiz', hint: 'Fill in the blanks, then choose the correct answers', goals: quizGoals(QUIZ), ic: 'M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6v.6M12 17h.01M12 2.5a9.5 9.5 0 1 0 0 19 9.5 9.5 0 0 0 0-19z' },
];
/** saved goals { step: [goal index…] } → for each step, are all its goals ticked? */

// each word with a small line icon (24×24 path), drawn like the Learn panel's icons
const WORDS = [['Code', 'Instructions a computer follows', 'M8 8l-4 4 4 4M16 8l4 4-4 4M14 5l-4 14'],
  ['Program', 'A list of steps, in order, that does a job', 'M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01'],
  ['Coding language', 'A way to write code, like Scratch blocks or Python', 'M4 5h16v11H9l-5 4z'],
  ['Block-based coding', 'Coding by snapping blocks together', 'M4 5h7v6H4zM13 5h7v6h-7zM4 13h7v6H4z'],
  ['Text-based coding', 'Coding by typing words', 'M3 6h18v12H3zM7 10h.01M11 10h.01M15 10h.01M8 14h8'],
  ['Syntax', 'The spelling rules of a coding language', 'M4 20l4-1 11-11-3-3L5 16zM14 7l3 3'],
  ['Bug', 'A mistake in the code', 'M8 9h8v7a4 4 0 0 1-8 0zM9 9a3 3 0 0 1 6 0M4 12h4M16 12h4M5 18l3-2M19 18l-3-2'],
  ['Debugging', 'Finding and fixing bugs', 'M10 4a6 6 0 1 0 0 12 6 6 0 0 0 0-12zM15 15l5 5'],
  ['Sprite', 'A character in your project', 'M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM5 20a7 7 0 0 1 14 0'],
  ['Stage', 'Where your sprites move and talk', 'M3 5h18v12H3zM8 21h8M12 17v4'],
  ['Script', 'A stack of blocks that snap together', 'M5 4h14v5H5zM5 9h14v5H5zM5 14h14v5H5z'],
  ['Block palette', 'All the blocks you can use, sorted by colour', 'M6 6h.01M12 6h.01M18 6h.01M6 12h.01M12 12h.01M18 12h.01M6 18h.01M12 18h.01M18 18h.01'],
  ['.rc file', 'How a RoboCoders Studio project is saved', 'M5 3h11l3 3v15H5zM8 3v5h7V3M8 21v-7h8v7']];
const LEARN = [
  `<h2>What is coding?</h2><p>Coding means giving a computer <b>instructions</b>, one step at a time. It's like a recipe: follow the steps in order and you get cookies!</p>
    <h4>What can you make with code?</h4><ul class="ch-makes">${MAKES.map(([t, d]) => `<li>${icon(d)}${t}</li>`).join('')}</ul>
    <h4>Order matters</h4><p>A computer does <b>exactly</b> what you say, in the order you say it. Steps in the wrong order? That's a <b>bug</b>: a mistake in the code.</p>
    <h4>In this chapter you will learn</h4><ul class="feat">${OUTCOMES.map((o) => `<li>${o}</li>`).join('')}</ul>`,
  `<h2>Blocks vs text</h2><p>There are two ways to code. The stage shows the same program both ways.</p>
    <table class="ch-vs"><tr><th></th><th>Blocks</th><th>Text</th></tr>
      <tr><th>How</th><td>Snap blocks together</td><td>Type the words</td></tr>
      <tr><th>Mistakes</th><td>Blocks only fit where they work</td><td>One typo can stop it</td></tr>
      <tr><th>Best for</th><td>Starting out: easy and fun</td><td>Big apps</td></tr></table>
    <h4>Syntax: spelling rules</h4><p>Text code has spelling rules called <b>syntax</b>. <code>mvoe(10)</code> has a typo, so the computer stops and shows an error. Blocks can't have typos!</p>
    <h4>Bugs and debugging</h4><p>A <b>bug</b> is a mistake in code. Finding and fixing it is called <b>debugging</b>. Every coder does it!</p>
    <p>We start with blocks. Text code comes later.</p>`,
  `<h2>RoboCoders Studio</h2><p>RoboCoders Studio is your coding lab. Everything is in one place, so you can just learn, make and have fun!</p>
    <ul class="feat"><li><span><b>Code:</b> make games with blocks</span></li><li><span><b>Build AI:</b> teach a computer to recognise things</span></li><li><span><b>Robotics:</b> program real robots</span></li></ul>`,
  `<h2>The Studio interface</h2><p>The Studio has ${AREAS.length} parts, and each part has its own job. Find them all: the stage tells you which one to look for next.</p>`,
  `<h2>Exploring the block palette</h2><p>The <b>block palette</b> holds the different types of blocks used to control the sprites. The blocks are <b>colour-coded</b> by what they do. Take the tour on the stage to meet every group.</p>
    <div class="ch-about" aria-live="polite"></div><p>Don't worry: you'll learn every block later.</p>`,
  `<h2>Naming, saving and opening projects</h2><p>Save your work so it is never lost. Then you can open it again any time. Follow the checklists on the stage.</p>`,
  `<h2>Quick quiz</h2><p>Fill in the blanks, then choose the correct answers. Get them all right to finish the chapter and earn 100 XP.</p>`,
];
// the same step in the real RoboCoders Studio (shown in the panel; the stage can show the real Studio too)
const REAL = [
  'RoboCoders Studio is where you will write your code. Press Real Studio under the stage to have a look.',
  'Open the real Studio, click Blocks, then click the "move 10 steps" block in the palette. Watch the cat move.',
  'Open the real Studio and click Blocks. The block editor opens with the cat sprite. Type a name for your project in the top bar.',
  'Find the same 7 parts in the real Studio. The sprite list is under the stage, and Add Extension is the button at the bottom left.',
  'In the real Studio, click each colour circle on the left. Click a block to run it, then drag one into the code area.',
  'In the real Studio, open the File menu: Save As saves your project as an .rc file, and Open opens it again.',
  null,
];

/** #/scratch/ch1. p: { done: Set, store, finish(id), player() → { xp, level, into, next } } → img placeholders that want a 3D thumbnail (the cat): [{ el, model }] */
/** old saves: goals are saved by number, and two missions moved when others were removed. Step 1's robot was goal 2 (now 1);
 *  step 2's sort cards were goal 4 (now 2). Those old numbers can't mean anything else now, so move them. */
export function fixCh1Goals(store) {
  const got = store.get('ch1:goals', {}); let moved = false;
  [[0, 2, 1], [1, 4, 2]].forEach(([i, old, now]) => { const g = got[i] || []; if (g.includes(old) && !g.includes(now)) { got[i] = [...g, now]; moved = true; } });
  if (moved) store.set('ch1:goals', got);
}
export function renderChapter1(el, p) {
  fixCh1Goals(p.store);
  const scenes = [
    tabs([['order', 'Order the recipe', `<p>A recipe only works if the steps are in the right order. Tap the steps in order, then run your program.</p>
      <div class="ch-recipe"><div class="ch-deck">${DEAL.map((i) => `<button type="button" data-card="${i}">${RECIPE[i]}</button>`).join('')}</div>
        <ol class="ch-prog">${RECIPE.map(() => '<li></li>').join('')}</ol></div>
      <p class="ch-fb" aria-live="polite"></p><div class="acts"><button type="button" class="pill amber ch1-runr" hidden>▶ Run the recipe</button><button type="button" class="pill ghost ch-again" hidden>Mix them up again</button></div>
      <div class="ch1-cookie" hidden><span aria-hidden="true"></span><b></b></div>`],
    ['robot', 'Robot, follow my code', `<p>Code the robot to the cookie. Add instructions, then press Run: the robot does them <b>one by one, in order</b>.</p>
      <div class="ch1-robot"><div class="ch1-grid" style="--n:${GRID}"><i class="ch1-cookie-c" aria-hidden="true">${pic(COOKIE_PIC)}</i><div class="ch1-bot" aria-label="Robot">${ROBOT}<i class="ch1-dir"></i></div></div>
        <div class="ch1-rc"><p class="ch1-lvl"></p><div class="ch1-cmds">${CMDS.map(([k, t, ic]) => `<button type="button" class="pill ghost" data-cmd="${k}"><b aria-hidden="true">${ic}</b>${t}</button>`).join('')}</div>
          <ol class="ch1-code" aria-label="Your program"></ol>
          <div class="acts"><button type="button" class="pill amber ch1-go">▶ Run</button><button type="button" class="pill ghost ch1-undo">Undo</button><button type="button" class="pill ghost ch1-clear">Clear</button></div>
          <p class="ch-fb" aria-live="polite"></p></div></div>`]]),
    `<div class="ch1-two">${tabs([['see', 'See it', `<p>The same program, written two ways. Press <b>Run both</b> and watch each block light up with its line of text.</p>
      <div class="ch1-see"><div class="ch1-blocks">${[HAT, ['control', 'c', 'repeat (4)', [['motion', 's', 'move (60) steps'], ['motion', 's', 'turn ↻ (90) degrees']]]].map(sb).join('')}</div><b class="ch1-eq">=</b>
        <pre class="ch1-py"><span data-ln="0" class="c"># start at the top</span>
<span data-ln="1"><span class="k">for</span> i <span class="k">in</span> range(<span class="n">4</span>):</span>
<span data-ln="2">    move(<span class="n">60</span>)</span>
<span data-ln="3">    turn(<span class="n">90</span>)</span></pre></div>
      <div class="acts"><button type="button" class="pill amber ch1-runboth">▶ Run both</button></div><p class="ch-fb" aria-live="polite"></p>`],
    ['fix', 'Fix it', `<p>Text code must be spelled exactly right. Each line has one mistake. Fix it, then press <b>Run</b>.</p>
      <p class="ch1-bugs">Bugs fixed: <b>0</b> / ${BUGS.length}</p>
      <div class="ch-code"><span>1</span><input class="ch-in" spellcheck="false" autocapitalize="off" autocomplete="off" aria-label="Python code"><button type="button" class="pill amber ch-run">Run</button></div>
      <pre class="ch-out" aria-live="polite"></pre>`],
    ['sort', 'Sort it', `<p>Is it about <b>blocks</b> or <b>text</b>? Tap the right side.</p>
      <div class="ch1-card" aria-live="polite"></div>
      <div class="acts ch1-sides"><button type="button" class="pill" data-side="b">Blocks</button><button type="button" class="pill" data-side="t">Text</button></div>
      <p class="ch-fb" aria-live="polite"></p>
      <div class="ch1-cols"><div><h4>Blocks</h4><ul data-col="b"></ul></div><div><h4>Text</h4><ul data-col="t"></ul></div></div>`]])}
      <div class="ch-mini ch1-stage"><div class="sc-stage"><div class="sc-sprite">${CAT}</div><div class="sc-say" hidden></div></div><p class="sc-pos"></p></div></div>`,
    `${studio('home')}<div class="ch-act ch1-labs"><p>Labs you've visited: ${LABS.map(([k, t]) => `<span data-lab="${k}">${t}</span>`).join('')}</p><button type="button" class="pill ghost ch1-home">Back to the home screen</button></div>`,
    `<div class="ch-act ch-find"><h3 class="ch-ask" aria-live="polite"></h3><p class="ch-hint" aria-live="polite">Click that part of the Studio below.</p></div>${studio()}`,
    `<div class="ch1-s5">${tabs([
      ['explore', 'Palette tour', `<div class="ch1-tour"><span class="ch1-tn" aria-hidden="true"></span><div><b class="ch1-tt"></b><p class="ch1-tx" aria-live="polite"></p></div>
        <div class="ch1-tb"><button type="button" class="pill ghost" data-tour="-1">Back</button><button type="button" class="pill amber" data-tour="1">Next</button></div></div>`],
      ['match', 'Colour match', `<div class="ch-match"><p>Which category is this block from? Think about what it does.</p>
        <div class="ch-mq"></div><div class="ch-mopts"></div><p class="ch-fb" aria-live="polite"></p></div>`],
      ['mine', 'Your turn: build a script', `<p class="ch1-tip">Tap blocks to add them to the code area. Use a <b>Motion</b> and a <b>Looks</b> block, then press the green flag.</p>
        <div class="ch1-mine"><div class="ch1-pal">${MINE.map(([v], i) => `<button type="button" class="st-run" data-mine="${i}">${sb(v)}</button>`).join('')}</div>
        <button type="button" class="pill ghost ch1-wipe">Start again</button></div><p class="ch-fb" aria-live="polite"></p>`]])}${studio()}</div>`,
    studio(),
  ];
  const { $, $$, sc, pn, tk, has } = chapterPage(el, p, { id: CH1_ID, num: 1, title: 'Introduction to Block-Based Coding', key: 'ch1:goals', steps: CH1_STEPS,
    learn: LEARN, real: REAL, words: WORDS, scenes, quiz: QUIZ,
    doneText: 'You know what coding is, how blocks and text differ, your way around RoboCoders Studio, and how to save and open projects.',
    goalsHtml: (i, li) => i === 5 && `<div class="ch-missions"><section data-m="save"><h3>Save your project</h3><ol class="ch-check">${li(5, 0, 5)}</ol></section><section data-m="open"><h3>Open a project</h3><ol class="ch-check">${li(5, 5)}</ol></section></div>` });
  const [, s2, s3, s4, s5, s6] = sc;
  const state = { project: START(), wins: [] };

  // missions as tabs (steps 1 and 2): click a tab to show its mission; a finished mission's tab gets a tick
  const wait = (ms) => new Promise((ok) => setTimeout(ok, ms));
  const shake = (x) => { x.classList.remove('shake'); void x.offsetWidth; x.classList.add('shake'); };
  const { finish, tabDone, resume } = wireMissions(el);
  const s1 = sc[0];
  [['order', 0], ['robot', 1]].forEach(([k, g]) => has(0, g) && tabDone(s1, k));
  [['see', [0]], ['fix', [1]], ['sort', [2]]].forEach(([k, gs]) => gs.every((g) => has(1, g)) && tabDone(s2, k));
  resume(s1); resume(s2);
  const cookie = (box, [inner, what]) => { box.hidden = false; const sp = box.querySelector('span'); sp.innerHTML = pic(inner); box.querySelector('b').textContent = what; shake(sp); };

  // 1a · the cookie program: tap the cards in recipe order, then run it and watch the cookies being made
  { const pane = s1.querySelector('[data-mp="order"]'), deck = pane.querySelector('.ch-deck'), prog = [...pane.querySelectorAll('.ch-prog li')], fb = pane.querySelector('.ch-fb'),
      again = pane.querySelector('.ch-again'), runr = pane.querySelector('.ch1-runr'), box = pane.querySelector('.ch1-cookie');
    let n = 0, busy = false;
    deck.addEventListener('click', (e) => {
      const c = e.target.closest('[data-card]');
      if (!c || busy) return;
      if (+c.dataset.card !== n) { shake(c); sfx.wrong(); fb.textContent = n ? `Not yet! What comes after "${RECIPE[n - 1]}"?` : 'Not yet! What do you do first?'; return; }
      prog[n].textContent = RECIPE[n]; prog[n].classList.add('right'); c.classList.add('right'); c.disabled = true; n++; sfx.right();
      fb.textContent = n < RECIPE.length ? 'Yes!' : 'You wrote a program: instructions in order. Now run it!';
      if (n === RECIPE.length) { runr.hidden = again.hidden = false; tk(0, 0); finish(s1, 'order', 'a program is a list of steps, in the right order.'); }
    });
    runr.addEventListener('click', async () => {
      if (busy) return; busy = true;
      for (let i = 0; i < prog.length; i++) { prog.forEach((li, k) => li.classList.toggle('now', k === i)); cookie(box, COOKIE[i]); sfx.move(); await wait(800); }
      prog.forEach((li) => li.classList.remove('now')); sfx.right(); busy = false;
      fb.textContent = 'The computer followed every step, one by one, in order. That is what running a program means!';
    });
    again.addEventListener('click', () => { if (busy) return; n = 0; prog.forEach((li) => { li.textContent = ''; li.classList.remove('right'); }); deck.querySelectorAll('button').forEach((b) => { b.disabled = false; b.classList.remove('right'); }); fb.textContent = ''; again.hidden = runr.hidden = box.hidden = true; }); }

  // 1b · "Robot, follow my code": build a list of instructions, run it, the robot does them one by one
  { const pane = s1.querySelector('[data-mp="robot"]'), grid = pane.querySelector('.ch1-grid'), bot = pane.querySelector('.ch1-bot'), treat = pane.querySelector('.ch1-cookie-c'),
      code = pane.querySelector('.ch1-code'), fb = pane.querySelector('.ch-fb'), lvl = pane.querySelector('.ch1-lvl');
    let lv = 0, cmds = [], busy = false;
    const put = (x, [cx, cy]) => { x.style.setProperty('--x', cx); x.style.setProperty('--y', cy); };
    const place = ([x, y, d]) => { put(bot, [x, y]); bot.style.setProperty('--d', `${d * 90}deg`); };
    // each instruction is a button: tap it to take just that one out
    const drawCode = (now = -1) => { code.innerHTML = cmds.map((c, i) => { const [, name, ic] = CMDS.find(([k]) => k === c);
      return `<li class="${i === now ? 'now' : ''}"><button type="button" data-del="${i}" title="Remove: ${name}" aria-label="Remove instruction ${i + 1}: ${name}">${ic}<i aria-hidden="true">×</i></button></li>`; }).join('') || '<li class="empty">Your instructions go here. Tap one to remove it.</li>'; };
    const load = () => {
      const L = LEVELS[lv];
      grid.querySelectorAll('.ch1-rock').forEach((r) => r.remove());
      L.rocks.forEach((at) => { const r = document.createElement('i'); r.className = 'ch1-rock'; r.innerHTML = pic(ROCK_PIC); r.setAttribute('aria-hidden', 'true'); put(r, at); grid.append(r); });
      put(treat, L.cookie); place(L.start); cmds = []; drawCode();
      lvl.textContent = `Level ${lv + 1} of ${LEVELS.length}${L.rocks.length ? ': watch out for the rocks!' : ''}`;
    };
    pane.addEventListener('click', async (e) => {
      const t = e.target, add = t.closest('[data-cmd]');
      if (busy) return;
      if (t.closest('.ch1-again')) { lv = 0; fb.textContent = ''; return load(); }
      if (add) { if (cmds.length >= MAX_CMDS) { fb.textContent = `That's ${MAX_CMDS} instructions: try a shorter way.`; return sfx.wrong(); } cmds.push(add.dataset.cmd); sfx.move(); return drawCode(); }
      const del = t.closest('[data-del]'); if (del) { cmds.splice(+del.dataset.del, 1); sfx.move(); fb.textContent = ''; return drawCode(); }
      if (t.closest('.ch1-undo')) { cmds.pop(); return drawCode(); }
      if (t.closest('.ch1-clear')) { cmds = []; place(LEVELS[lv].start); return drawCode(); }
      if (!t.closest('.ch1-go')) return;
      if (!cmds.length) { fb.textContent = 'Add some instructions first: tap Forward, Turn left or Turn right.'; return; }
      const L = LEVELS[lv], { path, result } = runGrid(L, cmds);
      busy = true; fb.textContent = 'Running…'; place(L.start); await wait(250);
      for (let i = 1; i < path.length; i++) { drawCode(i - 1); place(path[i]); sfx.move(); await wait(450); }
      if (result !== 'win') {
        if (result === 'wall') { drawCode(path.length - 1); shake(bot); }
        sfx.wrong(); fb.textContent = result === 'wall' ? `Bonk! Instruction ${path.length} walks the robot ${L.rocks.length ? 'into a rock or off' : 'off'} the grid. Change your code and run it again.` : 'The robot stopped, but not on the cookie. Change your instructions and run it again.';
        await wait(1100); place(L.start); drawCode(); busy = false; return;
      }
      shake(treat); sfx.right(); drawCode();
      if (lv < LEVELS.length - 1) { fb.textContent = 'Yum! The robot got the cookie. On to the next level…'; await wait(1400); lv++; load(); fb.textContent = ''; }
      else { tk(0, 1); finish(s1, 'robot', 'coding means giving exact instructions, one at a time.'); fb.innerHTML = 'Both levels done! You gave the robot exact instructions, in order: that is coding. <button type="button" class="pill ghost ch1-again">Play again</button>'; }
      busy = false;
    });
    load(); }

  // 2 · blocks vs text: see it, fix it, build it, sort it, all on one stage
  { const view = stageView(s2.querySelector('.ch1-stage .sc-stage'), s2.querySelector('.ch1-stage .sc-pos'));
    // see it: each block and its line of text light up together, on hover and while the program runs
    const see = s2.querySelector('[data-mp="see"]');
    see.querySelectorAll('.ch1-blocks .sb').forEach((b, i) => { b.dataset.ln = i; }); // hat, repeat, move, turn: the same order as the text lines
    const hl = (ln, cls = 'hl') => see.querySelectorAll('[data-ln]').forEach((x) => x.classList.toggle(cls, x.dataset.ln === String(ln)));
    see.addEventListener('pointerover', (e) => hl(e.target.closest('[data-ln]')?.dataset.ln ?? -1));
    see.addEventListener('pointerleave', () => hl(-1));
    see.querySelector('.ch1-runboth').addEventListener('click', async (e) => {
      // step through it slowly, block by block (move and turn take no time, so a normal run would only flash)
      const btn = e.currentTarget;
      btn.disabled = true; view.reset(); hl(0, 'run'); await wait(600);
      for (let lap = 0; lap < 4; lap++) {
        hl(1, 'run'); await wait(350);
        hl(2, 'run'); await view.go([B('move', 60)]); sfx.move(); await wait(450);
        hl(3, 'run'); await view.go([B('turnR', 90)]); await wait(450);
      }
      hl(-1, 'run'); btn.disabled = false; sfx.right(); tk(1, 0); finish(s2, 'see', 'blocks and text can tell the computer the same thing. With blocks you <b>snap</b> them together. With text you <b>type</b> every word.');
    });

    // fix it: three broken lines of text code, one at a time
    const fix = s2.querySelector('[data-mp="fix"]'), inp = fix.querySelector('.ch-in'), out = fix.querySelector('.ch-out'), cnt = fix.querySelector('.ch1-bugs b');
    let bug = 0;
    const loadBug = () => { inp.value = BUGS[bug]; out.textContent = ''; out.className = 'ch-out'; };
    const runFix = () => {
      if (bug >= BUGS.length) return;
      const r = parseLine(inp.value);
      out.className = `ch-out ${r.err ? 'err' : 'ok'}`;
      if (r.err) { out.textContent = `>>> ${inp.value}\n${r.err}\nHint: ${r.hint}`; sfx.wrong(); shake(fix.querySelector('.ch-code')); return; }
      bug++; cnt.textContent = bug; sfx.right(); view.go([r.block]);
      out.textContent = `>>> ${inp.value}\nIt worked! Bug ${bug} fixed.${bug === BUGS.length ? `\nAll ${BUGS.length} bugs squashed. That is debugging!` : ''}`;
      if (bug < BUGS.length) setTimeout(loadBug, 1600); else { tk(1, 1); finish(s2, 'fix', 'in text code, one wrong letter stops the program. Blocks can\'t have spelling mistakes, because the words are already written for you.'); }
    };
    fix.querySelector('.ch-run').addEventListener('click', runFix);
    inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') runFix(); });
    loadBug();

    // sort it: is it true for blocks or for text?
    const srt = s2.querySelector('[data-mp="sort"]'), card = srt.querySelector('.ch1-card'), sfb = srt.querySelector('.ch-fb'), sides = srt.querySelector('.ch1-sides');
    let si = 0;
    const deal = () => {
      if (si < SORT.length) { card.textContent = `“${SORT[si][0]}”`; sides.hidden = false; return; }
      card.textContent = 'All sorted!'; sides.hidden = true; tk(1, 2); finish(s2, 'sort', '<b>blocks</b> are quick and easy to start with. <b>Text</b> needs careful typing, and it is used to build big apps. Both are coding!');
      sfb.innerHTML = '<button type="button" class="pill ghost ch1-resort">Sort again</button>';
    };
    srt.addEventListener('click', (e) => {
      const t = e.target, side = t.closest('[data-side]');
      if (t.closest('.ch1-resort')) { si = 0; srt.querySelectorAll('[data-col]').forEach((u) => { u.innerHTML = ''; }); sfb.textContent = ''; srt.querySelector('.ch1-learnt')?.remove(); return deal(); }
      if (!side || si >= SORT.length) return;
      const [txt, a] = SORT[si];
      if (side.dataset.side !== a) { shake(card); sfx.wrong(); sfb.textContent = 'Not quite. Think: do you snap it together, or type it?'; return; }
      sfx.right(); sfb.textContent = '';
      srt.querySelector(`[data-col="${a}"]`).insertAdjacentHTML('beforeend', `<li class="right">${esc(txt)}</li>`);
      si++; deal();
    });
    deal(); }

  // 3 · the home screen: click Blocks, then name the project
  { const w = wireStudio(s3.querySelector('.st-win'), state), labs = s3.querySelector('.ch1-labs'), seen = new Set(has(2, 2) ? LABS.map(([k]) => k) : []);
    seen.forEach((k) => labs.querySelector(`[data-lab="${k}"]`).classList.add('on'));
    labs.querySelector('.ch1-home').addEventListener('click', () => { w.root.dataset.view = 'home'; sfx.move(); });
    w.root.addEventListener('click', (e) => {
      const k = e.target.closest('[data-pick]')?.dataset.pick;
      if (!k) return;
      if (k !== 'blocks') { // another lab: what it is for. Visit both to tick the goal
        const [, , what] = LABS.find(([id]) => id === k); seen.add(k); sfx.right();
        labs.querySelector(`[data-lab="${k}"]`).classList.add('on');
        w.toast(`${what} Today we code with blocks.`);
        if (seen.size === LABS.length) tk(2, 2);
        return;
      }
      w.root.dataset.view = 'editor'; tk(2, 0);
      const name = w.$('.st-name'); name.classList.add('st-nudge'); name.querySelector('input').select();
      w.toast('The block editor is open. Now type a name for your project in the top bar.');
    });
    w.$('.st-name input').addEventListener('input', (e) => { const v = e.target.value.trim(); if (v && v !== 'Untitled' && w.root.dataset.view === 'editor') { tk(2, 1); w.$('.st-name').classList.remove('st-nudge'); } }); }

  // 4 · "find it": the book's seven parts of the Studio, one at a time
  { const w = wireStudio(s4.querySelector('.st-win'), state), ask = s4.querySelector('.ch-ask'), hint = s4.querySelector('.ch-hint');
    let k = AREAS.findIndex((_, i) => !has(3, i)); if (k < 0) k = AREAS.length; // pick up where the student left off
    const next = () => {
      ask.textContent = k < AREAS.length ? `Find the ${AREAS[k][1]} (${k + 1} of ${AREAS.length})`
        : 'You found every part of the Studio!';
    };
    w.root.querySelectorAll('[data-area]').forEach((a) => { a.tabIndex = 0; });
    w.root.addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('[data-area]')) { e.preventDefault(); e.target.click(); } });
    w.root.addEventListener('click', (e) => {
      const a = e.target.closest('[data-area]');
      if (!a) return;
      if (k >= AREAS.length) return;
      if (a.dataset.area !== AREAS[k][0]) { sfx.wrong(); hint.textContent = `That's the ${AREA_NAME[a.dataset.area]}. Look for the ${AREAS[k][1]}.`; return; }
      w.root.querySelectorAll(`[data-area="${a.dataset.area}"]`).forEach((x) => { x.classList.remove('st-hit'); void x.offsetWidth; x.classList.add('st-hit'); });
      tk(3, k);
      hint.textContent = `Yes! ${AREAS[k][1]}: ${AREAS[k][2]}`;
      k++; next();
    });
    next(); }

  // 5 · palette explorer + colour match
  { const about = pn[4].querySelector('.ch-about'), seenCats = new Set();
    const w = wireStudio(s5.querySelector('.st-win'), state, { onCat: (id) => {
      const k = CATS.find((c) => c.id === id), [colour, job, ex] = ABOUT[id];
      about.innerHTML = `<h4><i style="${kv(id)}"></i>${k.name}${k.id === 'myblocks' ? '' : ' blocks'} <small>${colour}</small></h4><p>${job}. <b>Example:</b> ${ex}.</p>`;
      seenCats.add(id); if (seenCats.size >= 3) tk(4, 0);
    } });
    w.root.addEventListener('click', (e) => { if (e.target.closest('[data-run]')) tk(4, 1); });
    // the palette tour: Back / Next, the matching part of the Studio lights up
    { const box = s5.querySelector('.ch1-tour'), STOPS = TOUR(); let t = 0;
      const show = () => {
        w.root.querySelectorAll('.ch1-spot').forEach((x) => x.classList.remove('ch1-spot'));
        const [sel, title, text, cat] = STOPS[t];
        if (cat) w.root.querySelector(`.st-cats [data-cat="${cat}"]`).click(); // opens the group on the shelf (and in the Learn panel)
        w.root.querySelectorAll(sel).forEach((x) => x.classList.add('ch1-spot'));
        const n = box.querySelector('.ch1-tn'); n.textContent = `${t + 1}/${STOPS.length}`; n.style.cssText = cat ? kv(cat) : ''; box.querySelector('.ch1-tt').textContent = title; box.querySelector('.ch1-tx').textContent = text;
        box.querySelector('[data-tour="-1"]').disabled = !t;
        box.querySelector('[data-tour="1"]').textContent = t === STOPS.length - 1 ? 'Finish the tour' : 'Next';
      };
      box.addEventListener('click', (e) => {
        const b = e.target.closest('[data-tour]'); if (!b) return;
        if (+b.dataset.tour > 0 && t === STOPS.length - 1) { tk(4, 4); w.root.querySelectorAll('.ch1-spot').forEach((x) => x.classList.remove('ch1-spot')); s5.querySelector('[data-mt="explore"]').classList.add('done'); return s5.querySelector('[data-mt="match"]').click(); }
        t = Math.max(0, t + +b.dataset.tour); sfx.move(); show();
      });
      if (has(4, 4)) s5.querySelector('[data-mt="explore"]').classList.add('done');
      // the glow belongs to the tour: off on the other tabs, back when the tour is opened again
      s5.querySelector('.ch1-tabs').addEventListener('click', (e) => { const b = e.target.closest('[data-mt]'); if (!b) return;
        if (b.dataset.mt === 'explore') show(); else w.root.querySelectorAll('.ch1-spot').forEach((x) => x.classList.remove('ch1-spot')); });
      show(); }
    const q = s5.querySelector('.ch-mq'), opts = s5.querySelector('.ch-mopts'), fb = s5.querySelector('.ch-match .ch-fb'), ids = MATCH.map(([, c]) => c);
    let r = 0, score = 0, miss = false;
    const round = () => {
      const ask = s5.querySelector('.ch-match > p');
      if (r >= MATCH.length) { tk(4, 2); ask.textContent = `${score} of ${MATCH.length} right first time!`; q.innerHTML = ''; opts.innerHTML = '<button type="button" class="pill ghost" data-again>Play again</button>'; fb.textContent = '';
        return finish(s5, 'match', 'A block\'s colour tells you its group. Blue moves, purple changes the look, yellow starts things.'); }
      ask.textContent = 'Which category is this block from? Think about what it does.';
      const [block, ans] = MATCH[r], choice = [ans, ids[(r + 3) % ids.length], ids[(r + 5) % ids.length]], turn = r % 3;
      q.innerHTML = `<span class="ch-n">${r + 1} / ${MATCH.length}</span><div class="sc-grey">${sb(block)}</div>`;
      opts.innerHTML = [...choice.slice(turn), ...choice.slice(0, turn)].map((id) => `<button type="button" data-m="${id}" style="${kv(id)}"><i></i>${CATS.find((c) => c.id === id).name}</button>`).join('');
      fb.textContent = ''; miss = false;
    };
    opts.addEventListener('click', (e) => {
      if (e.target.closest('[data-again]')) { r = score = 0; return round(); }
      const b = e.target.closest('[data-m]');
      if (!b || b.disabled) return;
      const ans = MATCH[r][1];
      if (b.dataset.m !== ans) { b.disabled = true; b.classList.add('wrong'); sfx.wrong(); miss = true; fb.textContent = 'Not quite. Think about what the block does.'; return; }
      if (!miss) score++;
      q.querySelector('.sc-grey').classList.remove('sc-grey'); b.classList.add('right'); sfx.right(); opts.querySelectorAll('button').forEach((x) => { x.disabled = true; });
      fb.textContent = `Yes! ${CATS.find((c) => c.id === ans).name} blocks are ${ABOUT[ans][0]}.`;
      r++; setTimeout(round, 1300);
    });
    round();
    if (has(4, 4)) tabDone(s5, 'explore'); if (has(4, 2)) tabDone(s5, 'match'); if (has(4, 3)) tabDone(s5, 'mine'); resume(s5);
    // your own script: tap blocks into the Studio's code area (the shared project), then the green flag runs it
    const mine = s5.querySelector('.ch1-mine'), mfb = s5.querySelector('[data-mp="mine"] .ch-fb');
    const MOTION = ['move', 'turnR'], LOOKS = ['say', 'size'];
    const wipe = () => { state.project.script = []; state.project.view = [HAT]; state.wins.forEach((x) => x.showCode()); };
    // the student's own script starts empty (only "when flag clicked"), not under the earlier steps' script
    let fresh = false;
    s5.querySelector('.ch1-tabs').addEventListener('click', (e) => { if (!fresh && e.target.closest('[data-mt="mine"]')) { fresh = true; wipe(); } });
    mine.addEventListener('click', (e) => {
      const b = e.target.closest('[data-mine]');
      if (e.target.closest('.ch1-wipe')) { wipe(); sfx.move(); mfb.textContent = 'A fresh script. Tap blocks to add them.'; return; }
      if (!b) return;
      const [v, blk] = MINE[+b.dataset.mine];
      if (state.project.script.length >= 8) { mfb.textContent = 'That is a long script! Press the green flag to run it.'; return; }
      state.project.script.push(structuredClone(blk)); state.project.view.push(v); state.wins.forEach((x) => x.showCode()); sfx.move();
      const code = w.$('.st-code'); code.classList.remove('st-hit'); void code.offsetWidth; code.classList.add('st-hit');
      mfb.textContent = 'Added to the code area. Now press the green flag in the Studio.';
    });
    w.$('.st-go').addEventListener('click', () => {
      const ops = state.project.script.map((x) => x.op);
      if (ops.some((o) => MOTION.includes(o)) && ops.some((o) => LOOKS.includes(o))) { tk(4, 3); sfx.right(); mfb.textContent = ''; finish(s5, 'mine', 'Blocks from different groups work together in one script.'); }
      else if (state.project.script.length) mfb.textContent = 'It ran! Now make sure it has a Motion (blue) and a Looks (purple) block.';
    }); }

  // 6 · Save As, then Open, in pretend file dialogs. Goals 0–4: the save checklist, 5–9: the open checklist
  { const fs = FILES(), [save, open] = pn[5].querySelectorAll('.ch-missions section'), SV = 0, OP = 5;
    let saved = null; // { folder, name } once the project has been saved
    const phase = () => { const s = [0, 1, 2, 3, 4].every((k) => has(5, k)); save.classList.toggle('now', !s); open.classList.toggle('now', s); return s ? OP : SV; };
    const dialog = (mode) => {
      let folder = saved?.folder || 'Desktop', sel = null, fname = mode === 'save' ? state.project.name : '';
      const box = document.createElement('div');
      box.className = 'st-shade';
      const draw = () => {
        box.innerHTML = `<div class="st-dlg" role="dialog" aria-modal="true" aria-label="${mode === 'save' ? 'Save As' : 'Open'}">
          <header><b>${mode === 'save' ? 'Save As' : 'Open'}</b><button type="button" class="st-x" aria-label="Cancel">×</button></header>
          <p class="st-path">user › ${folder}</p>
          <div class="st-dbody"><nav class="st-places" aria-label="Folders">${Object.keys(fs).map((f) => `<button type="button" data-folder="${f}" class="${f === folder ? 'on' : ''}">${icon('M3 6h6l2 2h10v11H3z')}${f}</button>`).join('')}</nav>
            <div class="st-files"><div class="st-fh"><span>Name</span><span>Date modified</span><span>Type</span></div>
              ${fs[folder].map((f) => `<button type="button" data-file="${esc(f.name)}" class="${f.name === sel ? 'on' : ''}"><span>${esc(f.name)}</span><span>${f.date}</span><span>RC File</span></button>`).join('') || '<p class="st-empty">This folder is empty.</p>'}</div></div>
          <footer><label>File name <input class="st-fname" value="${esc(fname)}" spellcheck="false"></label><span class="st-type">RoboCoders Project (*.rc)</span>
            <p class="st-err" aria-live="polite"></p><button type="button" class="pill amber st-ok">${mode === 'save' ? 'Save' : 'Open'}</button><button type="button" class="pill ghost st-x">Cancel</button></footer></div>`;
        box.querySelector(mode === 'save' ? '.st-fname' : '.st-places .on').focus();
      };
      const close = () => box.remove();
      box.addEventListener('input', (e) => { fname = e.target.value; if (mode === 'save' && fname.trim() && fname.trim() !== 'Untitled') tk(5, SV + 2); });
      box.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
      box.addEventListener('click', (e) => {
        const t = e.target, f = t.closest('[data-folder]'), file = t.closest('[data-file]');
        if (t.closest('.st-x') || t === box) return close();
        if (f) { folder = f.dataset.folder; sel = null; tk(5, mode === 'save' ? SV + 3 : OP + 2); return draw(); }
        if (file) { sel = file.dataset.file; fname = mode === 'save' ? sel.replace(/\.rc$/, '') : sel; if (mode === 'open') { tk(5, OP + 2); tk(5, OP + 3); } return draw(); } // picking a file here means you are in its folder
        if (!t.closest('.st-ok')) return;
        const err = box.querySelector('.st-err');
        if (mode === 'save') {
          const name = fname.trim().replace(/\.rc$/i, '');
          if (!name) { err.textContent = 'Type a name for your project first.'; return; }
          if (!has(5, SV + 3)) { err.textContent = 'Now choose where to save it: click a folder on the left.'; return; } // the book's step, the first time
          const files = fs[folder], at = files.findIndex((x) => x.name === `${name}.rc`), entry = { name: `${name}.rc`, date: 'Today', p: structuredClone({ ...state.project, name }) };
          at < 0 ? files.push(entry) : (files[at] = entry);
          state.project.name = name; state.wins.forEach((x) => x.showCode());
          saved = { folder, name }; tk(5, SV + 2); tk(5, SV + 4); close();
          w.toast(`Saved "${name}.rc" in ${folder}. Now try opening a project.`);
        } else {
          const entry = fs[folder].find((x) => x.name === sel);
          if (!entry) { err.textContent = 'Select a project file first.'; return; }
          state.project = structuredClone(entry.p); state.wins.forEach((x) => x.showCode());
          tk(5, OP + 4); close();
          w.toast(`Opened "${entry.name}". Press the green flag to run it!`);
        }
        phase();
      });
      w.root.append(box); draw();
    };
    const w = wireStudio(s6.querySelector('.st-win'), state, { onMenu: (k) => {
      if (k === 'file') { tk(5, phase()); return true; }
      if (k === 'save' && saved) { const entry = fs[saved.folder].find((x) => x.name === `${saved.name}.rc`); if (entry) entry.p = structuredClone(state.project); w.toast(`Saved "${saved.name}.rc" again.`); return true; }
      if (k === 'save' || k === 'saveas') { tk(5, SV + 1); dialog('save'); return true; }
      if (k === 'open') { tk(5, OP + 1); dialog('open'); return true; }
      return false;
    } });
    phase(); }

  if (import.meta.env?.DEV) window.__ch1 = state; // dev-only: browser checks
  return [...el.querySelectorAll('[data-thumb]')].map((d) => ({ el: d, model: d.dataset.thumb }));
}
