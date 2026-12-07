// Scratch Coding · Chapter 9 of the Robo Coders book, "Review and Debugging Basics": what a bug is and the common
// mistakes beginners make (each step hands you a project with the book's bugs to find and fix), reading code carefully,
// testing step by step, and using say blocks to see what is happening.
import { CH9_ID, B, sb } from './scratch.js';
import { ABBY } from './scratch-ch4.js';
import { chapterPage, projectBox, wireProject, all, inOrder } from './scratch-chapter.js';
import { LIB, playSound } from './scratch-sound.js';

const H = (op, arg, body) => ({ op, args: arg == null ? [] : [arg], body });
const TREE = `<svg viewBox="0 0 96 96" aria-hidden="true"><g stroke="#14532d" stroke-width="2.5" stroke-linejoin="round"><path d="M42 94V60h12v34z" fill="#92400e" stroke="#78350f"/><circle cx="48" cy="34" r="24" fill="#16a34a"/><circle cx="30" cy="50" r="16" fill="#22c55e"/><circle cx="66" cy="50" r="16" fill="#22c55e"/></g></svg>`;
const BLANK = '<svg viewBox="0 0 480 360" aria-hidden="true"><rect width="480" height="360" fill="#fff"/></svg>';
const GRASS = '<svg viewBox="0 0 480 360" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="480" height="360" fill="#e0f2fe"/><rect y="250" width="480" height="110" fill="#86efac"/></svg>';
const abby = (scripts, start = {}) => ({ key: 'abby', name: 'Abby', costumes: ABBY, start: { x: 0, y: 0, size: 150, ...start }, scripts });
const MENUS = { backdrop: [], sound: Object.keys(LIB), message: ['message1'] };
const OPS = ['whenFlag', 'whenKey', 'whenClicked', 'goto', 'move', 'point', 'changeY', 'glide', 'say', 'sayNow', 'costume', 'nextCostume', 'goLayer', 'startSound', 'playUntil', 'setVol', 'wait'];

const QUIZ = [
  { q: 'What is a bug?', opts: ['A mistake in your code that makes the project not work the way you want', 'A sprite that looks like an insect', 'A kind of block'], a: 0, why: 'Every coder makes them; finding and fixing them is part of the fun.' },
  { q: 'You click the green flag but nothing happens. The script starts with "when space key pressed". What is wrong?', opts: ['The wrong event block', 'The sprite is too small', 'The volume is off'], a: 0, why: 'That script waits for the space key, not the green flag.' },
  { q: 'How do you make a sprite start in the same place every time?', opts: ['Put "go to x: y:" at the start of the green flag script', 'Drag it there by hand', 'Use a bigger stage'], a: 0, why: 'Always set your sprite\'s starting position with go to x: y:.' },
  { q: 'The sprite moves up when you press the right arrow. What is the fix?', opts: ['Add "point in direction 90" before move', 'Change the key to up arrow', 'Make the sprite bigger'], a: 0, why: 'It was still pointing up (direction 0).' },
  { q: 'What is the best way to test a program?', opts: ['Add blocks one by one and test after each one', 'Build everything, then click the green flag once', 'Never test it'], a: 0, why: 'If something breaks, the last block you added is the problem.' },
  { q: 'How can a say block help you debug?', opts: ['It can show values, and show that a script is running', 'It makes the code faster', 'It deletes bugs'], a: 0, why: 'Say its x position, or "Code started!", to see what is happening.' },
];
const QI = 'M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6v.6M12 17h.01M12 2.5a9.5 9.5 0 1 0 0 19 9.5 9.5 0 0 0 0-19z';
const BUG = 'M8 9h8v7a4 4 0 0 1-8 0zM12 9V6M9 5l1 2M15 5l-1 2M4 12h4M16 12h4M4 17h4.5M15.5 17H20M5 7l3 2M19 7l-3 2';
export const CH9_STEPS = [
  { name: 'What is a bug?', hint: 'Abby should move when you click the green flag. Fix the two bugs', goals: ['Mistake 1: make the green flag move Abby', 'Mistake 2: start in the same place every time with go to x: 0 y: 0'], ic: BUG },
  { name: 'Costumes and direction', hint: 'Fix the costume bug and the right-arrow bug', goals: ['Mistake 3: change costume every time you press space (press it twice)', 'Mistake 5: the right arrow should move Abby right'], ic: 'M12 4l4 4H8zM20 12l-4 4V8z' },
  { name: 'Sound, layers and say', hint: 'Abby is hiding behind the tree, her sound is silent and her "Hello!" is too fast', goals: ['Mistake 4: click Abby and hear her sound', 'Mistake 6: put Abby in front of the tree', 'Mistake 7: show "Hello!" for 2 seconds'], ic: 'M4 9.5v5h3.5L12 18V6L7.5 9.5zM16 9l5 6M21 9l-5 6' },
  { name: 'Reading code carefully', hint: 'Read every block like a detective: the right block, the right number, the right choice?', goals: ['Find the tiny number and fix it', 'Fix the dropdown: the up arrow should move Abby up', 'Read it out loud: where is Abby when she says Hello?'], ic: 'M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13zM15.5 15.5L20 20' },
  { name: 'Testing step by step', hint: 'Build the walk one test at a time, and run each test', goals: ['Test 1: green flag, move 10 steps', 'Test 2: right arrow, point in direction 90, move 10 steps', 'Test 3: green flag, point in direction 90, move 10 steps, switch costume'], ic: 'M5 12.5l4.5 4.5L19 7' },
  { name: 'Say what is happening', hint: 'Use say blocks to see inside your code', goals: ['Trick 1: say the x position', 'Trick 2: say "Code started!" before a move and "Movement done!" after it', 'Trick 3: say which key was pressed'], ic: 'M4 5h16v10H9l-5 4z' },
  { name: 'Quiz', hint: 'Get every question right to finish the chapter', goals: QUIZ.map((_, i) => `Question ${i + 1}`), ic: QI },
];
const OUTCOMES = ['What is a bug? Common mistakes beginners make', 'Reading your code carefully', 'Testing your program step by step', 'Using the say block to check what is happening'];
const LEARN = [
  `<h2>What is a bug?</h2><p>A bug is a mistake in your code that makes your project not work the way you want it to. It's called a "bug" because a long time ago, a real moth got stuck inside a computer and caused problems.</p>
    <p>Bugs are normal. Every coder makes mistakes. Finding and fixing them is part of the fun.</p>
    <h4>Mistake 1: wrong event block</h4><p>You click the green flag but nothing happens. Why? The script starts with "when space key pressed", so it waits for the space key, not the green flag.</p>
    <h4>Mistake 2: sprite in the wrong place</h4><p>Your sprite starts in a weird spot every time, because nothing in the code tells it where to start. Tip: always set your sprite's starting position with go to x: y:.</p>
    <h4>In this chapter you will learn</h4><ul class="feat">${OUTCOMES.map((o) => `<li>${o}</li>`).join('')}</ul>`,
  `<h2>More common mistakes</h2><h4>Mistake 3: costumes not changing</h4><p>You click the green flag but the costume changes only once, not every time. Use "when space key pressed" with next costume: now every time you press space, the costume changes.</p>
    <h4>Mistake 5: sprite facing the wrong direction</h4><p>You press the right arrow but the sprite moves up. Why? It is pointing up. Add "point in direction 90" before "move 10 steps".</p>`,
  `<h2>Sound, layers and say</h2><h4>Mistake 4: sound doesn't play</h4><p>Possible reasons: your computer's volume is off, you picked the wrong sound, or the sound is too short. Check the volume (here, a block sets it to 0!), or try "play sound until done".</p>
    <h4>Mistake 6: forgetting layer order</h4><p>Your character is behind the tree instead of in front. Fix: when green flag clicked, go to front layer.</p>
    <h4>Mistake 7: say block shows too fast</h4><p>The message appears but disappears straight away. Fix: say Hello! for 2 seconds.</p>`,
  `<h2>Reading your code carefully</h2><p>Sometimes the bug is hard to see. Read your code carefully, like a detective.</p>
    <ul class="feat"><li><span><b>Step 1: read top to bottom.</b> Code runs from top to bottom. Follow it with your finger!</span></li><li><span><b>Step 2: check each block.</b> Is this the right block? Are the numbers correct? Is the dropdown set to the right choice?</span></li>
    <li><span><b>Step 3: read out loud.</b> Say your code like a sentence. If it sounds weird, there might be a bug!</span></li></ul>`,
  `<h2>Testing step by step</h2><p>Don't just click the green flag and hope it works! Test your code in small pieces: add blocks one by one, and test after each one.</p>
    <ul class="feat"><li><span><b>Test 1:</b> just the movement. Does it move?</span></li><li><span><b>Test 2:</b> add direction. Does it move right?</span></li><li><span><b>Test 3:</b> add a costume change. Does it move and change costume?</span></li></ul>
    <p>If something breaks, you know the last block you added is the problem. Test different situations too: what happens at the edge, if you press the key many times, or two keys at once?</p>`,
  `<h2>Using the say block to check</h2><p>The say block is your best friend for debugging: it shows what is happening inside your code.</p>
    <ul class="feat"><li><span><b>Trick 1, show values:</b> make the sprite say its x position</span></li><li><span><b>Trick 2, check the code runs:</b> say "Code started!" before a move and "Movement done!" after it</span></li>
    <li><span><b>Trick 3, show what key was pressed:</b> if you press the up arrow and nothing appears, the event block isn't working</span></li></ul>`,
  `<h2>Quick quiz</h2><p>${QUIZ.length} questions about bugs and debugging. Get them all right to finish the chapter and earn 100 XP.</p>`,
];
const REAL = [
  'In the real Studio, make a script with the wrong event block on purpose. Click the green flag and see nothing happen, then fix it.',
  'Make the costume change on a key press, and a right-arrow script that points in direction 90 first.',
  'Check your computer\'s volume, then try play sound until done. Overlap two sprites and use go to front layer.',
  'Read one of your own projects out loud, block by block. Does it make sense?',
  'Build a walking animation one block at a time, testing after each block.',
  'Add say blocks to one of your projects to check what is happening, then remove them when it works.',
  null,
];
const WORDS = [['Bug', 'A mistake that makes a project not work the way you want'], ['Debugging', 'Finding and fixing bugs'], ['Test', 'Run your code to see if it does what you wanted'], ['Step by step', 'Add one block, test, then add the next'],
  ['Value', 'A number or word, like the x position'], ['Dropdown', 'The ▾ menu in a block, like the key in "when key pressed"']];

/** #/scratch/ch9. p: { done: Set, store, finish(id), player() } */
export function renderChapter9(el, p) {
  const S = [
    [abby([H('whenKey', 'space', [B('move', 10)])], { x: -150, y: 70 })],
    [abby([H('whenFlag', null, [B('costume', 'abby-c')]), H('whenKey', 'right arrow', [B('move', 10)])], { dir: 0 })],
    [abby([H('whenFlag', null, [B('say', 'Hello!', 0.1)]), H('whenClicked', null, [B('setVol', 0), B('startSound', 'Pop')])], { x: -75, y: -20 }), { key: 'tree', name: 'Tree', costumes: [['tree', TREE]], start: { x: 15, y: -10, size: 320 }, scripts: [] }], // Abby peeks out from behind the tree
    [abby([H('whenFlag', null, [B('move', 1)]), H('whenKey', 'down arrow', [B('changeY', 10)])], { x: -100 })],
    [abby([])],
    [abby([])],
  ];
  const READ = `<div class="ch-act ch9-read"><p><b>Read it out loud:</b> "When the green flag is clicked, go to x: −100 y: 50, then say Hello! for 2 seconds."</p><div class="ch9-code">${[['events', 'hat', 'when ⚑ clicked'], ['motion', 's', 'go to x: (-100) y: (50)'], ['looks', 's', 'say (Hello!) for (2) seconds']].map(sb).join('')}</div>
    <p>Where is Abby when she says Hello?</p><div class="sc-opts">${['x: 0, y: 0', 'x: −100, y: 50', 'x: 50, y: −100'].map((o, i) => `<button type="button" data-o="${i}">${o}</button>`).join('')}</div><p class="sc-fb" aria-live="polite"></p></div>`;
  const scenes = S.map((sp, i) => (i === 3 ? READ : '') + projectBox(sp));
  const { sc, tk } = chapterPage(el, p, { id: CH9_ID, num: 9, title: 'Review and Debugging Basics', key: 'ch9:goals', steps: CH9_STEPS, learn: LEARN, real: REAL, words: WORDS, scenes, quiz: QUIZ,
    doneText: 'You can find and fix bugs: the wrong event, the wrong place, the wrong number or dropdown. You test step by step and use say blocks to see what is happening.' });
  const base = { ops: OPS, menus: MENUS, backdrops: [['blank', BLANK]] };
  const sound = (name, sp) => playSound({ notes: LIB[name] || LIB.Pop }, sp);
  const of = (sp, op, k) => sp.scripts.filter((b) => b.op === op && (k == null || b.args[0] === k)).map((b) => b.body);
  const wire = (i, opts) => wireProject(sc[i].querySelector('.ch3-proj'), S[i], { ...base, sound, ...opts });

  // 1 · mistakes 1 and 2
  { const a = S[0][0];
    wire(0, { onDone: (ev, k, n) => {
      if (ev !== 'flag' || !n) return;
      if (of(a, 'whenFlag').some((b) => all(b).some((x) => x.op === 'move'))) tk(0, 0);
      if (of(a, 'whenFlag').some((b) => b[0]?.op === 'goto' && +b[0].args[0] === 0 && +b[0].args[1] === 0)) tk(0, 1);
    } }); }

  // 2 · mistakes 3 and 5
  { const a = S[1][0]; let spaces = 0, before = null;
    const proj = wire(1, {
      onBefore: (ev) => { if (ev === 'key') before = { ...proj.views[0].s }; },
      onDone: (ev, k, n) => {
        if (ev !== 'key' || !n) return;
        const s = proj.views[0].s;
        if (k === 'space' && of(a, 'whenKey', 'space').some((b) => all(b).some((x) => x.op === 'nextCostume' || x.op === 'costume')) && ++spaces >= 2) tk(1, 0);
        if (k === 'right arrow' && before && s.x > before.x && Math.abs(s.y - before.y) < 1) tk(1, 1);
      } }); }

  // 3 · mistakes 4, 6 and 7
  { const a = S[2][0];
    const proj = wire(2, {
      backdrops: [['grass', GRASS]],
      sound: (name, sp) => { if (sp.volume > 0) tk(2, 0); return sound(name, sp); },
      onDone: (ev, k, n) => {
        if (ev !== 'flag' || !n) return;
        if (proj.order().at(-1) === 0) tk(2, 1);
        if (of(a, 'whenFlag').some((b) => all(b).some((x) => x.op === 'say' && /hello/i.test(x.args[0]) && +x.args[1] >= 2))) tk(2, 2);
      } }); }

  // 4 · reading code carefully: the tiny number, the wrong dropdown, and reading out loud
  { const a = S[3][0]; let before = null;
    const proj = wire(3, {
      onBefore: () => { before = { ...proj.views[0].s }; },
      onDone: (ev, k, n) => {
        const s = proj.views[0].s;
        if (ev === 'flag' && n && of(a, 'whenFlag').some((b) => all(b).some((x) => x.op === 'move' && +x.args[0] >= 10)) && s.x - before.x >= 10) tk(3, 0);
        if (ev === 'key' && k === 'up arrow' && n && s.y > before.y) tk(3, 1);
      } });
    const box = sc[3].querySelector('.ch9-read'), fb = box.querySelector('.sc-fb');
    box.querySelector('.sc-opts').addEventListener('click', (e) => {
      const b = e.target.closest('[data-o]'); if (!b) return;
      const right = b.dataset.o === '1'; b.classList.add(right ? 'right' : 'wrong');
      fb.textContent = right ? 'Yes! It goes to x: −100 y: 50 first, then says Hello!' : 'Not quite. Read it again from the top.';
      if (right) tk(3, 2);
    }); }

  // 5 · testing step by step
  { const a = S[4][0]; let before = null;
    const proj = wire(4, {
      onBefore: () => { before = { ...proj.views[0].s }; },
      onDone: (ev, k, n) => {
        if (!n) return;
        const s = proj.views[0].s, moved = Math.hypot(s.x - before.x, s.y - before.y) >= 9;
        if (ev === 'flag' && moved && of(a, 'whenFlag').some((b) => inOrder(b, [['move', 10]]))) tk(4, 0);
        if (ev === 'key' && k === 'right arrow' && s.x > before.x && of(a, 'whenKey', 'right arrow').some((b) => inOrder(b, [['point', 90], ['move', 10]]))) tk(4, 1);
        if (ev === 'flag' && moved && of(a, 'whenFlag').some((b) => inOrder(b, [['point', 90], ['move', 10], ['costume']]))) tk(4, 2);
      } }); }

  // 6 · say what is happening
  { const a = S[5][0];
    wire(5, { ops: [...OPS, 'sayXFor'], onFire: (ev, k, n) => {
      if (!n) return;
      if (ev === 'flag' && of(a, 'whenFlag').some((b) => all(b).some((x) => x.op === 'sayXFor'))) tk(5, 0);
      if (ev === 'key' && of(a, 'whenKey', k).some((b) => inOrder(b, [['say'], ['move'], ['say']]))) tk(5, 1);
      if (ev === 'key' && k !== 'space' && of(a, 'whenKey', k).some((b) => all(b).some((x) => /say/.test(x.op)))) tk(5, 2);
    } }); }
  return [];
}
