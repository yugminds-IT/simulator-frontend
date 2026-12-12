// Scratch Coding · Chapter 3 of the Robo Coders book, "Motion Blocks": what Motion blocks do, moving the sprite (go to,
// change and set x and y, glide), its direction (turn, point in direction, point towards), bouncing off the edges with a
// rotation style, and the book's project: the Earth glides once around the Sun on a Stars backdrop.
// Blocks run on the 2D stage (stageView) with the drag-and-snap editor (mountEditor) from scratch.js.
import { CH3_ID, FLAG, STOP_ICON, B, REPEAT, mountEditor, stageView } from './scratch.js';
import { BACKDROPS } from './scratch-ch2.js';
import { sfx } from './sfx.js';
import { chapterPage, explorer, wireExplorer, play, stagebox, target, all, uses, near, quizGoals, missionTabs, wireMissions } from './scratch-chapter.js';

const SUN = `<svg viewBox="0 0 64 64" aria-hidden="true"><g stroke="#c2410c" stroke-width="2.5" stroke-linejoin="round"><path d="M32 2l5 9 10-4-1 11 11 1-5 10 9 6-9 6 5 10-11 1 1 11-10-4-5 9-5-9-10 4 1-11-11-1 5-10-9-6 9-6-5-10 11-1-1-11 10 4z" fill="#fb923c"/><circle cx="32" cy="32" r="17" fill="#facc15"/></g></svg>`;
const EARTH = `<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="28" fill="#2563eb" stroke="#1e3a8a" stroke-width="2.5"/><path d="M16 18c6-4 12-2 14 3s-4 8-2 13-6 8-10 4-8-14-2-20zM38 12c6 0 14 6 16 14-4 2-8-2-12 0s-2 8-6 8-4-6-2-10-6-12 4-12zM36 44c4-2 10 0 12 4-4 6-10 8-14 6s-2-8 2-10z" fill="#22c55e" stroke="#15803d" stroke-width="2"/></svg>`;
const BLANK = '<svg viewBox="0 0 480 360" aria-hidden="true"><rect width="480" height="360" fill="#fff"/></svg>';
// the book's Stars backdrop: a night sky and nothing else, so the Sun and Earth stand out
const STARS = `<svg viewBox="0 0 480 360" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="480" height="360" fill="#0b1226"/><g fill="#fff">${Array.from({ length: 70 }, (_, i) => `<circle cx="${(i * 97) % 480}" cy="${(i * 53 + (i % 7) * 31) % 360}" r="${i % 5 ? 0.9 : 1.6}" opacity="${0.5 + (i % 3) * 0.25}"/>`).join('')}</g></svg>`;
const TARGET = [150, 100];
// the explorer: every Motion block in the book, in its order. [block drawing, what it runs (or a reporter name), what it does]
const EXPLORE = [
  [['motion', 's', 'move (10) steps'], B('move', 10), 'Moves some steps the way the sprite is facing.'],
  [['motion', 's', 'go to [random position]'], B('gotoRand'), 'Goes to a random spot. Pick mouse-pointer to follow the mouse instead.'],
  [['motion', 's', 'go to x: (0) y: (0)'], B('goto', 0, 0), 'Goes to any position: x from −240 to 240, y from −180 to 180.'],
  [['motion', 's', 'change x by (10)'], B('changeX', 10), 'Moves right by some steps (a minus number moves left).'],
  [['motion', 's', 'change y by (10)'], B('changeY', 10), 'Moves up by some steps (a minus number moves down).'],
  [['motion', 's', 'set x to (0)'], B('setX', 0), 'Moves left or right to a position.'],
  [['motion', 's', 'set y to (0)'], B('setY', 0), 'Moves up or down to a position.'],
  [['motion', 's', 'glide (1) secs to x: (100) y: (50)'], B('glide', 1, 100, 50), 'Moves smoothly to a position in that many seconds.'],
  [['motion', 'rep', 'x position'], (s) => s.x, 'The x position where the sprite is now.'],
  [['motion', 'rep', 'y position'], (s) => s.y, 'The y position where the sprite is now.'],
  [['motion', 's', 'turn ↻ (15) degrees'], B('turnR', 15), 'Turns right (clockwise) some degrees.'],
  [['motion', 's', 'turn ↺ (15) degrees'], B('turnL', 15), 'Turns left (anti-clockwise) some degrees.'],
  [['motion', 's', 'point in direction (90)'], B('point', 90), 'Turns to face one direction: 90 right, 0 up, 180 down, −90 left.'],
  [['motion', 's', 'point towards [mouse-pointer]'], B('towards'), 'Faces where the mouse pointer is. Move the mouse over the stage first.'],
  [['motion', 'rep', 'direction'], (s) => s.dir, 'The direction the sprite is facing now.'],
  [['motion', 's', 'if on edge, bounce'], B('bounce'), 'If the sprite touches an edge of the stage, it bounces off.'],
  [['motion', 's', 'set rotation style [left-right]'], B('style', 'left-right'), 'How the sprite turns when it bounces: left-right, all around or don\'t rotate.'],
];
const EARTH_GLIDES = [[120, 0], [0, -120], [-120, 0], [0, 120], [120, 0]];

// A. fill in the blanks (tap the word from the word bank), B. choose the correct answer
const QUIZ = [
  { title: 'Fill in the blanks', kind: 'blank', qs: [
    { q: '___ blocks make your sprites move around the stage.', a: 'Motion' },
    { q: 'The ___ block moves a sprite smoothly to a spot.', a: 'glide' },
    { q: 'Point in ___ 90 makes a sprite face right.', a: 'direction' },
    { q: 'A round block that holds a value is called a ___.', a: 'reporter' },
    { q: 'If on edge, ___ turns a sprite back when it touches the edge of the stage.', a: 'bounce' }] },
  { title: 'Choose the correct answer', kind: 'mcq', qs: [
    { q: 'Which block moves a sprite smoothly to a spot?', opts: ['glide 1 secs to x: y:', 'go to x: y:', 'set x to', 'turn ↻ 15 degrees'], a: 0, why: 'Glide moves smoothly; go to jumps there at once.' },
    { q: '"change x by 10" moves the sprite…', opts: ['up', 'right', 'left', 'down'], a: 1, why: 'Changing x moves left and right; a plus number moves right.' },
    { q: 'On the stage, x goes from…', opts: ['−240 to 240', '−180 to 180', '0 to 480', '0 to 100'], a: 0, why: 'x goes from −240 to 240, and y from −180 to 180.' },
    { q: 'Which block makes the sprite face the mouse pointer?', opts: ['point in direction 90', 'turn ↻ 15 degrees', 'point towards mouse-pointer', 'go to x: y:'], a: 2, why: 'Point towards turns the sprite to face the mouse pointer.' },
    { q: 'What does "if on edge, bounce" do?', opts: ['Stops the program', 'Makes the sprite bigger', 'Hides the sprite', 'Turns the sprite around when it touches the edge'], a: 3, why: 'It bounces the sprite back onto the stage.' },
    { q: 'In the Earth project, how many glide blocks take the Earth once around the Sun?', opts: ['2', '3', '5', '10'], a: 2, why: 'Five glides: right, down, left, up and back to the start.' }] },
];
const ic = { motion: 'M5 12h14M13 6l6 6-6 6', move: 'M12 3v18M3 12h18M16 8l4 4-4 4M8 8l-4 4 4 4', turn: 'M4 12a8 8 0 1 0 2.3-5.7M4 4v5h5', bounce: 'M3 18l6-12 6 12 6-12', earth: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3.5 9h17M3.5 15h17M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18' };
export const CH3_STEPS = [
  { name: 'What are Motion blocks?', hint: 'Click a block to run it, and a round block to see its value', goals: ['Click a block to run it', 'Run 6 different Motion blocks', 'Click x position to see where the robot is'], ic: ic.motion },
  { name: 'Move the sprite', hint: 'Snap blocks under the hat block, then press the green flag', goals: ['Land on the target with go to x: y:', 'Glide onto the target', 'Use change x by and change y by', 'Use set x to and set y to'], ic: ic.move },
  { name: 'Direction', hint: 'Build a script that turns the robot, then press the green flag', goals: ['Point it down: point in direction 180', 'Use turn ↻ and turn ↺ in one script', 'Point towards the mouse-pointer', 'Turn all the way round: repeat 4 with turn ↻ 90'], ic: ic.turn },
  { name: 'Bounce off edges', hint: 'Make the robot bounce, then pick a rotation style', goals: ['Put if on edge, bounce inside the repeat', 'Bounce with rotation style left-right', 'Try the don\'t rotate style'], ic: ic.bounce },
  { name: 'Project: Earth and Sun', hint: 'Code the Sun, then the Earth, then press the green flag', goals: ['Sun: go to x: 0 y: 0', 'Earth: go to x: 120 y: 0', 'Earth: size 50', 'Earth: the 5 glide blocks', 'Choose the Stars backdrop', 'Run it: the Earth goes round the Sun'], ic: ic.earth },
  { name: 'Quiz', hint: 'Fill in the blanks, then choose the correct answers', goals: quizGoals(QUIZ), ic: 'M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6v.6M12 17h.01M12 2.5a9.5 9.5 0 1 0 0 19 9.5 9.5 0 0 0 0-19z' },
];
const OUTCOMES = ['What are Motion blocks?', 'To move the sprite', 'To change the direction and facing of the sprite', 'To control how the sprite bounces off stage edges'];
const LEARN = [
  `<h2>What are Motion blocks?</h2><p>Motion blocks make your sprites move around the stage. Use them to control where sprites go, how they turn, and how they move. They are super important for making games, animations and stories come alive.</p>
    <p>Click any block on the stage to run it. The round blocks are reporters: they hold a value. Click one to see it.</p>
    <h4>In this chapter you will learn</h4><ul class="feat">${OUTCOMES.map((o) => `<li>${o}</li>`).join('')}</ul>`,
  `<h2>To move the sprite</h2><ul class="feat"><li><span><b>go to x: y:</b> jumps to any position</span></li><li><span><b>change x by / change y by:</b> move left-right or up-down by some steps</span></li>
    <li><span><b>set x to / set y to:</b> move left-right or up-down to a position</span></li><li><span><b>glide secs to x: y:</b> moves smoothly to a position in that many seconds</span></li></ul>
    <p>The yellow target is at x: ${TARGET[0]}, y: ${TARGET[1]}. Change the numbers in the blocks to get there.</p>`,
  `<h2>Direction and facing</h2><ul class="feat"><li><span><b>turn ↻ / turn ↺:</b> turn right or left some degrees</span></li><li><span><b>point in direction:</b> 90 is right, 0 is up, 180 is down and −90 is left</span></li>
    <li><span><b>point towards mouse-pointer:</b> always face where the mouse pointer is</span></li><li><span><b>direction:</b> the way the sprite is facing now</span></li></ul>`,
  `<h2>Bouncing off the edges</h2><p><b>if on edge, bounce</b> tests if the sprite touches an edge of the stage, and if so turns it back.</p>
    <p><b>set rotation style</b> changes how the sprite turns when it bounces: left-right (it just faces left or right), all around (it can end up upside down) or don't rotate.</p>
    <p>Press the green flag: the robot moves to the edge and stops. Add the bounce block inside the repeat and run it again.</p>`,
  `<h2>Project: Earth rotation</h2><p><b>Aim:</b> make the Earth go once around the Sun.</p>
    <ul class="feat"><li>Sun: when green flag clicked, go to x: 0 y: 0 (the centre)</li><li>Earth: when green flag clicked, go to x: 120 y: 0</li><li>Earth: size 50 in the sprite pane</li>
    <li>Earth: glide 0.5 secs to x: 120 y: 0, then x: 0 y: −120, then x: −120 y: 0, then x: 0 y: 120, then back to x: 120 y: 0</li><li>Choose the Stars backdrop, then click the green flag</li></ul>
    <p>Click Sun or Earth above the editor to code that sprite.</p>`,
  `<h2>Quick quiz</h2><p>Fill in the blanks, then choose the correct answers. Get them all right to finish the chapter and earn 100 XP.</p>`,
];
const REAL = [
  'In the real Studio, click Blocks, then click Motion blocks in the palette to run them. Click x position to see its value.',
  'Snap go to x: y: and glide blocks under "when green flag clicked", change the numbers and press the green flag.',
  'Try point in direction and point towards mouse-pointer, then move the mouse over the stage and run it again.',
  'Build a repeat with move 10 steps and if on edge, bounce. Then add set rotation style left-right.',
  'Build the Earth project in the real Studio: choose the Sun and Earth sprites and the Stars backdrop from the library.',
  null,
];
const WORDS = [['Motion blocks', 'Blue blocks that move and turn sprites'], ['Steps', 'How far a sprite moves; the stage is 480 steps wide'], ['x position', 'Left and right: −240 to 240'],
  ['y position', 'Down and up: −180 to 180'], ['Glide', 'Move smoothly to a spot in some seconds'], ['Direction', 'Which way a sprite faces: 90 right, 0 up, 180 down, −90 left'],
  ['Reporter', 'A round block that holds a value'], ['Bounce', 'Turn back when touching the edge'], ['Rotation style', 'How a sprite turns: left-right, all around or don\'t rotate']];

// a step = three short missions. [key, title, what to do, goals it ticks, what you learned, glow]
const MISSIONS = [
  [['run', 'Run a block', 'Click a Motion block in the list. The robot runs it.', [0], 'clicking a block runs it. The robot moves or turns.', 'blocks'],
    ['six', 'Run six', 'Run 6 different Motion blocks.', [1], 'there are many Motion blocks. Some move, some turn and some bounce.', 'blocks'],
    ['value', 'See a value', 'Click the round <b>x position</b> block to see where the robot is.', [2], 'round blocks are reporters. They show a value, like x position.', 'x']],
  [['goto', 'Go to', 'Change the numbers in <b>go to x: y:</b> to land on the yellow target. Press the green flag.', [0], 'go to jumps to a spot at once. x is left and right, y is up and down.', 'flag'],
    ['glide', 'Glide', 'Use <b>glide</b> to reach the target. Drag it from the block list, then press the green flag.', [1], 'glide moves smoothly. You choose how many seconds it takes.', 'pal'],
    ['change', 'Change and set', 'Use <b>change x by</b> and <b>change y by</b>. Then use <b>set x to</b> and <b>set y to</b>.', [2, 3], 'change moves by a number of steps. set moves to a position.', 'pal']],
  [['point', 'Point', 'Use <b>point in direction 180</b> to point the robot down. Then try <b>point towards mouse-pointer</b>.', [0, 2], '90 is right, 0 is up, 180 is down and −90 is left. Point towards follows the mouse.', 'pal'],
    ['turn', 'Turn', 'Use <b>turn ↻</b> and <b>turn ↺</b> in one script.', [1], 'turn ↻ goes right and turn ↺ goes left.', 'pal'],
    ['spin', 'Spin round', 'Turn all the way round: <b>repeat 4</b> with <b>turn ↻ 90</b> inside.', [3], 'four turns of 90 degrees make a full circle: 360.', 'pal']],
  [['bounce', 'Bounce', 'Put <b>if on edge, bounce</b> inside the repeat. Press the green flag.', [0], 'if on edge, bounce turns the sprite back at the edge of the stage.', 'pal'],
    ['lr', 'Left-right', 'Add <b>set rotation style left-right</b>. Then bounce again.', [1], 'left-right makes the sprite face left or right, and never upside down.', 'pal'],
    ['dont', 'Don\'t rotate', 'Try <b>set rotation style don\'t rotate</b>.', [2], 'don\'t rotate keeps the sprite facing the same way.', 'pal']],
  [['sun', 'The Sun', 'Sun: <b>go to x: 0 y: 0</b> under the hat block. Then press the green flag.', [0], 'the Sun sits in the middle of the stage, at x: 0 and y: 0.', 'sun'],
    ['earth', 'The Earth', 'Click <b>Earth</b>. Go to x: 120 y: 0, set its size to 50, then add the 5 glide blocks.', [1, 2, 3], 'the Earth glides to four spots and back to where it began.', 'earth'],
    ['go', 'Stars and run', 'Choose the <b>Stars</b> backdrop. Press the green flag.', [4, 5], 'two sprites run their own scripts at the same time.', 'bd']],
];
const MG = (i, k) => MISSIONS[i].find((m) => m[0] === k);

/** old saves: the quiz was 7 multiple-choice questions (goals 0–6). Now 5 blanks come first, so questions 1–5 move up by 5,
 *  the old rotation-style question is gone and the Earth question is now the last. A finished chapter keeps a finished quiz. */
export function fixCh3Goals(store, done) {
  if (store.get('ch3:quizv', 0) === 2) return;
  const got = store.get('ch3:goals', {}), n = quizGoals(QUIZ).length;
  if (got[5]) got[5] = got[5].filter((k) => k !== 5).map((k) => (k === 6 ? 10 : k + 5));
  if (done) got[5] = [...Array(n).keys()];
  store.set('ch3:goals', got); store.set('ch3:quizv', 2);
  store.set(`quiz:${CH3_ID}`, {}); // old first-try answers used the old numbers
}
/** #/scratch/ch3. p: { done: Set, store, finish(id), player() } */
export function renderChapter3(el, p) {
  fixCh3Goals(p.store, p.done.has(CH3_ID));
  const scenes = [
    explorer(EXPLORE) + '<p class="ch3-what">Click a block to see what it does.</p>',
    `<div class="sc-play">${stagebox(target(TARGET))}</div>`,
    `<div class="sc-play">${stagebox('')}</div>`,
    `<div class="sc-play">${stagebox('')}</div>`,
    `<div class="ch3-proj"><div class="ch3-who" role="tablist" aria-label="Sprite to code"><button type="button" role="tab" data-who="sun" aria-selected="true">${SUN}<b>Sun</b></button><button type="button" role="tab" data-who="earth" aria-selected="false">${EARTH}<b>Earth</b></button><span>Code the sprite you pick</span></div>
      <div class="sc-play"><div class="ch3-ed"></div><div class="sc-stagebox"><div class="sc-sbar"><button type="button" class="sc-go" title="Green flag: run both scripts">${FLAG}</button><button type="button" class="sc-stop" title="Stop" aria-label="Stop">${STOP_ICON}</button></div>
        <div class="sc-stage ch3-two"><div class="ch3-bd">${BLANK}</div>${['sun', 'earth'].map((k) => `<div class="ch3-layer" data-k="${k}"><div class="sc-sprite">${k === 'sun' ? SUN : EARTH}</div><div class="sc-say" hidden></div></div>`).join('')}</div>
        <div class="ch3-pane"><label>Earth size <input type="number" class="ch3-size" value="100" min="5" max="500" step="10"></label>
          <label>Backdrop <select class="ch3-bdsel"><option value="">Blank</option><option value="stars">Stars</option><option value="beach">Beach</option><option value="jungle">Jungle</option></select></label></div></div></div></div>`,
  ];
  const wrapped = scenes.map((h, i) => `<div class="ch3-step">${missionTabs(MISSIONS[i].map(([k, t, what]) => [k, t, `<p>${what}</p>`]))}${h}</div>`);
  const { sc, tk, has } = chapterPage(el, p, { id: CH3_ID, num: 3, title: 'Motion Blocks', key: 'ch3:goals', steps: CH3_STEPS, learn: LEARN, real: REAL, words: WORDS, scenes: wrapped, quiz: QUIZ,
    doneText: 'You can move a sprite with go to, change, set and glide, turn it and point it, make it bounce off the edges, and you made the Earth go round the Sun.' });

  // the glow shows where to click, only for the open mission, and only until it is done; a play step also starts each mission with a fresh script
  const plays = {};
  const glow = (scene, k) => { const i = sc.indexOf(scene), m = MG(i, k); if (m) scene.querySelector('.ch3-step').dataset.glow = m[3].every((g) => has(i, g)) ? '' : m[5]; };
  const opened = (scene, k) => { const i = sc.indexOf(scene); if (i === 1 && k === 'goto') plays[i]?.fresh(); else if (i === 1) plays[i]?.fresh([]); else if (i === 2 || i === 3) plays[i]?.fresh(); glow(scene, k); };
  const { finish, tabDone, resume } = wireMissions(el, opened);
  // a mission is done when all its goals are ticked: tick its tab, say what you learned
  const check = (i) => MISSIONS[i].forEach(([k, , , gs, learnt]) => {
    if (!gs.every((g) => has(i, g)) || sc[i].querySelector(`[data-mt="${k}"]`).classList.contains('done')) return;
    finish(sc[i], k, learnt); sfx.right();
    const open = sc[i].querySelector('[data-mt][aria-selected="true"]'); if (open) glow(sc[i], open.dataset.mt);
  });
  const t = (i, g) => { tk(i, g); check(i); };

  // 1 · the explorer: click a block to run it on the robot; click a reporter to see its value
  wireExplorer(sc[0], EXPLORE, (i, ran, rep) => { sc[0].querySelector('.ch3-what').textContent = EXPLORE[i][2]; if (rep) { if (i === 8) t(0, 2); return; } t(0, 0); if (ran.size >= 6) t(0, 1); });

  // 2 · move the sprite onto the target
  plays[1] = play(sc[1].querySelector('.sc-play'), ['goto', 'glide', 'changeX', 'changeY', 'setX', 'setY', 'move', 'gotoRand', 'wait'], [B('goto', 0, 0)], (m, s) => {
    const on = near(s, TARGET);
    if (on && uses(m, 'goto') && !uses(m, 'glide')) t(1, 0);
    if (on && uses(m, 'glide')) t(1, 1);
    if (uses(m, 'changeX') && uses(m, 'changeY')) t(1, 2);
    if (uses(m, 'setX') && uses(m, 'setY')) t(1, 3);
  });

  // 3 · direction and facing
  plays[2] = play(sc[2].querySelector('.sc-play'), ['turnR', 'turnL', 'point', 'towards', 'move', 'wait', 'repeat'], [B('point', 90), B('move', 50)], (m, s) => {
    if (s.dir === 180) t(2, 0);
    if (uses(m, 'turnR') && uses(m, 'turnL')) t(2, 1);
    if (uses(m, 'towards')) t(2, 2);
    if (all(m).some((b) => b.op === 'repeat' && +b.args[0] === 4 && b.body.some((x) => x.op === 'turnR' && +x.args[0] === 90))) t(2, 3);
  });

  // 4 · bounce off the edges, with a rotation style
  plays[3] = play(sc[3].querySelector('.sc-play'), ['move', 'bounce', 'style', 'repeat', 'turnR', 'wait'], [REPEAT(60, [B('move', 10)])], (m) => {
    const bounces = all(m).some((b) => b.op === 'repeat' && b.body.some((x) => x.op === 'bounce') && b.body.some((x) => x.op === 'move'));
    const style = all(m).find((b) => b.op === 'style')?.args[0];
    if (bounces) t(3, 0);
    if (bounces && style === 'left-right') t(3, 1);
    if (style === "don't rotate") t(3, 2);
  });

  // 5 · the project: a script per sprite, both run on the green flag
  { const root = sc[4], scripts = { sun: [], earth: [] }, views = {}, OPS = ['goto', 'glide', 'move', 'turnR', 'wait', 'repeat'];
    let who = 'sun';
    for (const k of ['sun', 'earth']) views[k] = stageView(root.querySelector(`.ch3-layer[data-k="${k}"]`));
    Object.assign(views.sun.s, { x: -110, y: 70 }); Object.assign(views.earth.s, { x: 110, y: -80 }); views.sun.draw(); views.earth.draw();
    const edit = () => { const old = root.querySelector('.ch3-ed'), ed = document.createElement('div'); ed.className = 'ch3-ed'; old.replaceWith(ed); mountEditor(ed, scripts[who], { ops: OPS }); };
    root.querySelector('.ch3-who').addEventListener('click', (e) => { const b = e.target.closest('[data-who]'); if (!b) return; who = b.dataset.who; root.querySelectorAll('[data-who]').forEach((x) => x.setAttribute('aria-selected', String(x === b))); edit(); });
    const size = root.querySelector('.ch3-size'), bdsel = root.querySelector('.ch3-bdsel');
    size.addEventListener('change', () => { const v = Math.max(5, Math.min(500, Number(size.value) || 100)); size.value = v; views.earth.s.size = v; views.earth.draw(); if (v === 50) t(4, 2); });
    bdsel.addEventListener('change', () => { root.querySelector('.ch3-bd').innerHTML = bdsel.value === 'stars' ? STARS : BACKDROPS[bdsel.value]?.[1] || BLANK; if (bdsel.value === 'stars') t(4, 4); });
    const first = (list, x, y) => list[0]?.op === 'goto' && +list[0].args[0] === x && +list[0].args[1] === y;
    root.querySelector('.sc-go').onclick = async () => {
      const done = await Promise.all(['sun', 'earth'].map((k) => views[k].go(scripts[k]).then(() => views[k].s)));
      const ok = [first(scripts.sun, 0, 0), first(scripts.earth, 120, 0), views.earth.s.size === 50,
        JSON.stringify(scripts.earth.filter((b) => b.op === 'glide').map((b) => [+b.args[1], +b.args[2]])) === JSON.stringify(EARTH_GLIDES), bdsel.value === 'stars'];
      ok.forEach((g, i) => { if (g) t(4, i); });
      if (ok.every(Boolean) && near(done[1], EARTH_GLIDES.at(-1), 1)) t(4, 5);
    };
    root.querySelector('.sc-stop').onclick = () => { views.sun.stop(); views.earth.stop(); };
    edit(); }
  MISSIONS.forEach((ms, i) => { ms.forEach(([k, , , gs]) => gs.every((g) => has(i, g)) && tabDone(sc[i], k)); resume(sc[i]); });
  return [];
}
