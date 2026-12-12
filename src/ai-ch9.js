// AI & ML · Chapter 9 of the Robo Coders book, "Testing Your AI": the golden rule (never test with training pictures),
// good and bad test pictures, reading a result, the score sheet, spotting patterns, fixing a mistake, accuracy vs
// confidence, then the book's project: the Interactive Pet Trainer (Sit, Stay, Come) with a panther sprite.
import { sb } from './scratch.js';
import { IC, quizGoals, icon } from './scratch-chapter.js';
import { svg, cat, dog, btn, aiChapter } from './ai-common.js';
import { ic } from './ai-ch2.js';
import { mb } from './ai-ch4.js';
import { fruit } from './ai-ch6.js';
import { coder, flag, forever, ifb, dd } from './ai-ch8.js';
import { sfx } from './sfx.js';

export const AI_CH9_ID = 'ai-ch9';
const Cap = (k) => k[0].toUpperCase() + k.slice(1);
const an = (w) => `${/^[aeiou]/i.test(w) ? 'an' : 'a'} ${w}`;
/** accuracy in %: (correct ÷ total) × 100 */
export const accuracy = (right, total) => Math.round((right / total) * 100);

// --- step 1: good and bad test pictures (for a cat vs dog AI), then reading a result ---
const CAR = svg('<path d="M8 40l6-12h30l10 12h4v10H6V40z" fill="#ef4444"/><path d="M17 30h11v9H14zM32 30h10l7 9H32z" fill="#bae6fd"/><circle cx="18" cy="50" r="5" fill="#334155"/><circle cx="46" cy="50" r="5" fill="#334155"/>');
/** [kind, a good test picture?, why] (the book's lists) */
export const TESTPICS = [['angle', true, 'A new angle the AI never saw: a fair test.'], ['train', false, 'This picture was used during training: the AI already memorised it!'],
  ['light', true, 'Different lighting: a fair test.'], ['blur', false, 'Very blurry: even you can hardly see it.'], ['bg', true, 'A different background: a fair test.'],
  ['twin', false, 'Nearly identical to a training picture: far too easy.'], ['far', true, 'A different distance and size: a fair test.'], ['car', false, 'A car is not a cat or a dog: an unrelated object.']];
const testPic = (kind, j) => `<span class="c9-pic c9-${kind}">${kind === 'car' ? CAR : j % 2 ? dog() : cat('#fb923c')}${kind === 'train' ? '<b class="c9-tag">training picture</b>' : kind === 'twin' ? '<b class="c9-tag">same as training picture 3</b>' : ''}</span>`;
/** a test: [picture, what I showed, the AI's bars [[class, %]]] (the book: Dog 91.3%) */
export const READ = [[() => dog(), 'Dog', [['Cat', 8.7], ['Dog', 91.3]]], [() => fruit('banana'), 'Banana', [['Apple', 61], ['Banana', 30], ['Orange', 9]]],
  [() => fruit('orange'), 'Orange', [['Apple', 22.5], ['Banana', 13.5], ['Orange', 64]]]];
/** the class with the highest % wins */
export const said = (bars) => bars.reduce((a, b) => (b[1] > a[1] ? b : a))[0];
const barsHtml = (bars) => `<div class="ml-bars c9-bars">${bars.map(([n, v]) => `<p class="${n === said(bars) ? 'ml-top' : ''}"><b>${n}</b><span><i style="width:${v}%"></i></span><em>${v.toFixed(1)}%</em></p>`).join('')}</div>`;

// --- step 2: the book's score sheet ---
/** [I showed, AI answered, confidence %] */
export const SHEET = [['apple', 'apple', 93], ['banana', 'apple', 45], ['orange', 'orange', 64], ['apple', 'apple', 88], ['banana', 'banana', 72],
  ['orange', 'orange', 91], ['apple', 'apple', 95], ['banana', 'orange', 55], ['orange', 'apple', 41], ['banana', 'banana', 78]];
/** the fruit the AI gets wrong most often */
export const mostWrong = (rows) => { const n = {}; rows.forEach(([s, a]) => { if (s !== a) n[s] = (n[s] || 0) + 1; }); return Object.entries(n).sort((a, b) => b[1] - a[1])[0][0]; };
/** [question, options, the answer] */
export const PATTERN = [['Which fruit did the AI get wrong the most?', ['Apple', 'Banana', 'Orange'], 'Banana'],
  ['So what should you add?', ['More banana pictures', 'More car pictures', 'Nothing, it is perfect'], 'More banana pictures'],
  ['Test 9: Orange → Apple. What else would help?', ['Fewer orange pictures', 'More different orange pictures', 'A new project name'], 'More different orange pictures']];
/** the book's mistake: apples, but the AI says Orange 58.5% */
export const WRONG = [['Apple', 29], ['Banana', 12.4], ['Orange', 58.5]];
const FIXED = [['Apple', 92.4], ['Banana', 2.5], ['Orange', 5.1]];
const FIX = ['Record the mistake', 'Find the cause', 'Add more examples', 'Re-train the model', 'Test again'];
const FIXQ = [['What went wrong?', ['AI confused apple with orange', 'AI confused banana with apple'], 0], ['Why did it happen?', ['Too few apple pictures with different angles, lighting and backgrounds', 'The test picture was too big'], 0]];
const MORE = [['angle', 'Different angles'], ['light', 'Different lighting'], ['bg', 'Different backgrounds']];
const pile = () => `<span class="c9-pile">${[0, 1, 2].map((j) => fruit('apple', j)).join('')}</span>`;

// --- step 3: accuracy ---
/** [correct, total] (the book's 3 examples, then your score sheet: 7 of 10) */
export const CALC = [[8, 10], [9, 10], [5, 10], [7, 10]];
export const accOpts = (c, k) => { const o = [`${c}%`, `${accuracy(c, 10)}%`, `${c + 10}%`]; return [...o.slice(k % 3), ...o.slice(0, k % 3)]; };
/** [sentence, confidence (true) or accuracy (false)] (the book's table) */
export const VS = [['How sure the AI is about one specific answer', true], ['How often the AI is correct overall', false], ['Shown as a % in the Testing section', true], ['Calculated after many tests', false],
  ['"Apple: 93%"', true], ['"7 out of 10 = 70%"', false], ['Changes for every picture', true], ['Changes after adding more training data', false]];
const gauge = (v) => `<svg class="c9-gauge" viewBox="0 0 100 60" aria-hidden="true"><path d="M10 52a40 40 0 0 1 26-37" stroke="#ef4444" stroke-width="10" fill="none"/><path d="M36 15a40 40 0 0 1 28 0" stroke="#facc15" stroke-width="10" fill="none"/>
  <path d="M64 15a40 40 0 0 1 26 37" stroke="#22c55e" stroke-width="10" fill="none"/><g style="transform:rotate(${-90 + 1.8 * v}deg);transform-origin:50px 52px;transition:transform .6s"><path d="M50 52V20" stroke="#0a1f4d" stroke-width="3" stroke-linecap="round"/></g><circle cx="50" cy="52" r="4" fill="#0a1f4d"/></svg>`;

// --- step 4: the Interactive Pet Trainer ---
const SKIN = '#f1c27d';
/** the command pictures: sit (pointing down), stay (open palm), come (a beckoning finger) */
export const HANDS = {
  sit: svg(`<rect x="18" y="10" width="28" height="22" rx="7" fill="${SKIN}"/><rect x="27" y="28" width="8" height="26" rx="4" fill="${SKIN}"/><path d="M24 10h16" stroke="#475569" stroke-width="5"/>`),
  stay: svg(`<rect x="18" y="28" width="28" height="24" rx="7" fill="${SKIN}"/>${[19, 26, 33, 40].map((x) => `<rect x="${x}" y="${x === 19 || x === 40 ? 16 : 11}" width="6" height="20" rx="3" fill="${SKIN}"/>`).join('')}<path d="M18 40l-7-7" stroke-width="6"/><path d="M18 40l-7-7" stroke="${SKIN}" stroke-width="3"/>`),
  come: svg(`<rect x="18" y="30" width="28" height="22" rx="7" fill="${SKIN}"/><path d="M30 31V15c0-6 9-6 9 0v3" fill="none" stroke-width="9"/><path d="M30 31V15c0-6 9-6 9 0v3" fill="none" stroke="${SKIN}" stroke-width="5"/>`),
};
export const CMDS = ['sit', 'stay', 'come'];
/** the panther's costumes: a (walking), b (sitting up), c (lying down) */
const PF = '#3b3561';
export const PANTHER = {
  a: svg(`<path d="M52 30c6-2 8-10 4-14" fill="none" stroke="${PF}" stroke-width="4"/><ellipse cx="34" cy="38" rx="18" ry="8" fill="${PF}"/><path d="M22 42l-3 12M28 44l1 10M40 44l-1 10M46 42l3 12" stroke="${PF}" stroke-width="4"/><circle cx="14" cy="32" r="7" fill="${PF}"/><path d="M10 26l1-5 4 4M16 25l3-4 1 5" fill="${PF}"/><circle cx="12" cy="31" r="1.3" fill="#facc15" stroke="none"/>`),
  b: svg(`<path d="M40 54c10 0 14-4 12-10" fill="none" stroke="${PF}" stroke-width="4"/><ellipse cx="32" cy="42" rx="10" ry="13" fill="${PF}"/><path d="M26 54h12" stroke="${PF}" stroke-width="5"/><circle cx="32" cy="22" r="8" fill="${PF}"/><path d="M26 16l0-6 5 4M38 16l0-6-5 4" fill="${PF}"/><circle cx="29" cy="21" r="1.3" fill="#facc15" stroke="none"/><circle cx="35" cy="21" r="1.3" fill="#facc15" stroke="none"/>`),
  c: svg(`<path d="M10 50c-6-2-6-8-2-10" fill="none" stroke="${PF}" stroke-width="4"/><ellipse cx="30" cy="48" rx="20" ry="6" fill="${PF}"/><circle cx="50" cy="42" r="7" fill="${PF}"/><path d="M46 36l0-5 4 3M53 35l2-5 1 5" fill="${PF}"/><circle cx="52" cy="41" r="1.3" fill="#facc15" stroke="none"/>`),
};
/** command → [costume, what the panther says] (the book's code) */
export const REACT = { sit: ['c', 'Sitting! Good boy!'], stay: ['b', 'Good stay!'], come: ['a', 'Coming to you!'] };
export const NEED = 10;
const PAL9 = { sit: [mb('rep', 'Sit'), 'c'], stay: [mb('rep', 'Stay'), 'c'], come: [mb('rep', 'Come'), 'c'], pa: [sb(['looks', 'rep', 'panther-a']), 'k'], pb: [sb(['looks', 'rep', 'panther-b']), 'k'],
  pc: [sb(['looks', 'rep', 'panther-c']), 'k'], nb: [sb(['looks', 's', 'next backdrop']), 'n'], nc: [sb(['looks', 's', 'next costume']), 'x'] };
export const GAPS9 = [['c1', 'sit'], ['k1', 'pc'], ['c2', 'stay'], ['k2', 'pb'], ['c3', 'come'], ['k3', 'pa'], ['n', 'nb']];
export function gapHint9(gap, k) {
  const kind = gap[0], fits = PAL9[k][1], cmd = CMDS[+gap[1] - 1];
  if (kind === 'n') return k === 'nc' ? 'That changes the panther. Space should change the <b>backdrop</b>: the command picture.' : 'When Space is pressed, switch to the <b>next backdrop</b>.';
  if (fits !== kind) return kind === 'c' ? 'This gap needs a <b>class name</b>: the AI\'s label.' : 'This gap needs a <b>costume</b>: panther-a, b or c.';
  return kind === 'c' ? `This is the <b>${Cap(cmd)}</b> check.` : `For <b>${Cap(cmd)}</b>, the panther wears panther-${REACT[cmd][0]}.`;
}

// the quiz: the book's worksheet
const QUIZ = [
  { title: 'Fill in the blanks', kind: 'blank', qs: [
    { q: 'The golden rule of testing is: NEVER test with pictures you used for ___.', a: 'training' },
    { q: 'Accuracy is calculated as: (Correct answers ÷ Total tests) × ___.', a: '100' },
    { q: 'If your AI got 9 out of 10 tests correct, its accuracy is ___%.', a: '90' },
    { q: '___ tells you how sure the AI is about one specific answer.', a: 'Confidence' },
    { q: '___ tells you how often the AI is correct overall across many tests.', a: 'Accuracy' }] },
  { title: 'Choose the correct answer', kind: 'mcq', qs: [
    { q: 'Why should you never test your AI with the same pictures used for training?', opts: ['Training pictures are too large', 'The AI already memorised those pictures, so the test is not fair', 'Testing deletes training pictures', 'Training pictures are black and white'], a: 1, why: 'The golden rule of testing.' },
    { q: 'An AI got 7 correct out of 10 tests. What is its accuracy?', opts: ['7%', '70%', '0.7%', '17%'], a: 1, why: '7 ÷ 10 = 0.7, × 100 = 70%.' },
    { q: 'Which of the following is a GOOD test picture for a cat vs dog AI?', opts: ['A picture used during training', 'A very blurry image', 'A cat photo taken from a new angle the AI never saw', 'An image of a car'], a: 2, why: 'New and different, but still a cat.' },
    { q: 'What should you do if your AI keeps making the same mistake?', opts: ['Delete the whole project', 'Add more examples of the classes the AI confuses and retrain the model', 'Ignore it', 'Change the project name'], a: 1, why: 'More examples, then re-train.' },
    { q: 'The difference between confidence and accuracy is:', opts: ['They are the same thing', 'Confidence is about one picture; accuracy is about overall performance', 'Accuracy is shown in the testing section; confidence is calculated manually', 'Confidence is always higher than accuracy'], a: 1, why: 'Sure about THIS answer vs good OVERALL.' }] },
];
export const AI_CH9_STEPS = [
  { name: 'How to test', hint: 'Pick fair test pictures, then read the results', goals: ['Sort 8 test pictures', 'Read 3 test results'], ic: 'M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3' },
  { name: 'Score sheet', hint: 'Fill the score sheet, spot the pattern, fix a mistake', goals: ['Fill the score sheet', 'Spot the pattern', 'Fix a mistake'], ic: 'M4 4h16v16H4zM4 10h16M4 15h16M10 4v16' },
  { name: 'Accuracy', hint: 'Work out accuracy, then accuracy vs confidence', goals: ['Work out 4 accuracies', 'Sort 8 sentences'], ic: 'M4 16a8 8 0 0 1 16 0M12 16l4-5' },
  { name: 'Pet Trainer', hint: 'Train, set up the sprite, code it, run it', goals: ['Train and export', 'Set up the sprite', 'Code it', 'Run the Pet Trainer'], ic: 'M7 5a2 2 0 1 0 0 .1M17 5a2 2 0 1 0 0 .1M4 11a2 2 0 1 0 0 .1M20 11a2 2 0 1 0 0 .1M12 12c-3 0-6 4-6 7 0 2 3 2 6 1 3 1 6 1 6-1 0-3-3-7-6-7z' },
  { name: 'Quiz', hint: 'Fill in the blanks, then choose the correct answers', goals: quizGoals(QUIZ), ic: IC.quiz },
];

const big = (t) => `<p class="ai-big"><b>Big idea</b>${t}</p>`;
const LEARN = [
  `<h2>How to test your AI</h2><p><b>Testing</b> means checking your AI with new pictures it has never seen before, and counting how many it gets right.</p>
    ${big('The golden rule: NEVER test with pictures you used for training! The AI already memorised them.')}
    <p>Like exams: studying only old exam papers is good on practice, poor on real exams. Your AI is the same: tested with training images it may look very accurate, but new images reveal its true performance.</p>
    <h4>Good test pictures</h4><ul class="feat"><li>Different from the training images</li><li>Different angles, lighting, backgrounds, distances and sizes</li></ul>
    <h4>Bad test pictures</h4><ul class="feat c9-bad"><li>Images used during training, or nearly identical</li><li>Very blurry or too dark</li><li>Unrelated objects</li></ul>
    <h4>Reading a result</h4><ul class="feat"><li>What did the AI say? The highest % wins.</li><li>How confident is it? Higher % = more sure.</li><li>Is it correct? You decide: right or wrong.</li></ul>`,
  `<h2>Counting right vs wrong</h2><p>Keep a <b>score sheet</b>, just like a sports scoreboard: test No., what I showed, what the AI answered, confidence, right?</p><p>Test with 10 different pictures. The book's sheet: <b>7 correct and 3 wrong</b>.</p>
    <p>The score sheet helps you spot patterns and find exactly what to fix.</p><h4>How to fix mistakes</h4><ol class="ai-steps">${FIX.map((f) => `<li>${f}</li>`).join('')}</ol>${big('Sometimes the AI makes mistakes: that\'s completely normal!')}`,
  `<h2>What is accuracy?</h2><p>Accuracy says <b>how often the AI is correct</b>. It is a percentage:</p><p class="c9-f">Accuracy = (Correct answers ÷ Total tests) × 100</p>
    <ul class="feat"><li>8 out of 10 = 8 ÷ 10 = 0.8 = 80%</li><li>9 out of 10 = 0.9 = 90%</li><li>5 out of 10 = 0.5 = 50% (needs training)</li></ul>
    ${big('Confidence = "How sure am I about THIS answer?" Accuracy = "How good am I OVERALL?"')}`,
  `<h2>Project: Interactive Pet Trainer</h2><p><b>Aim:</b> train an AI to recognise the commands Sit, Stay and Come, then watch your pet respond!</p><ol class="ai-steps"><li><b>Set up:</b> a new Images project, "Interactive Pet Trainer".</li>
    <li><b>Train:</b> rename Class 1 Sit and Class 2 Stay, <b>+ Add Class</b> Come, upload at least ${NEED} images each, Train Model, Export Model.</li><li><b>Sprite:</b> delete the cat, choose the Panther, upload the command pictures as backdrops.</li>
    <li><b>Code:</b> set size 80%, go to x: 0 y: -50, forever: if the backdrop's label is Sit, Stay or Come, switch costume and say something. Space: next backdrop.</li><li><b>Run:</b> green flag, then press Space to switch commands.</li></ol>
    ${big('Remember the golden rule: show the AI new command pictures, not the training ones.')}`,
  '<h2>Quick quiz</h2><p>The worksheet: fill in the blanks, then choose the correct answers. Get them all right to finish the chapter and earn 100 XP.</p>',
];
const REAL = [
  'Open a trained project. In Testing, Upload a new picture the AI has never seen, and read the result: what it said, how sure, right or wrong.',
  'Test your Fruit project with 10 different pictures. Write a score sheet and look for the fruit it gets wrong most.',
  'Work out your own AI\'s accuracy from your score sheet: correct ÷ total × 100.',
  `Make the Interactive Pet Trainer: Sit, Stay and Come, at least ${NEED} images each, then code the panther.`,
  null,
];
const WORDS = [['Testing', 'Checking the AI with new pictures and counting how many it gets right'], ['Golden rule', 'Never test with training pictures'], ['Memorise', 'Remember exact pictures, not learn the idea'],
  ['Test picture', 'A new picture the AI has never seen'], ['Score sheet', 'A table of every test and if it was right'], ['Pattern', 'A mistake that keeps happening'], ['Re-train', 'Train again after adding more examples'],
  ['Confidence', 'How sure the AI is about one answer'], ['Accuracy', 'How often the AI is correct overall'], ['Backdrop', 'The picture behind the sprites on the stage']];

const MISSIONS = [
  [['rule', 'Good or bad?', 'The golden rule: NEVER test with training pictures! Is this a <b>good</b> test picture for a cat vs dog AI?', [0], 'good test pictures are new and different. Training pictures, blurry ones and unrelated objects are bad tests.'],
    ['read', 'Read the result', 'Read each result: what did the AI say? Is it correct?', [1], 'the highest % wins. Higher % = more sure. YOU decide if it is right or wrong.']],
  [['sheet', 'Score sheet', 'Test 10 pictures. For each one: is the AI <b>right</b>? Fill the score sheet!', [0], 'the score sheet: 7 correct and 3 wrong.'],
    ['pattern', 'Spot the pattern', 'Look at the tests the AI got wrong. What is the pattern?', [1], 'the AI is confused about banana the most: add more banana pictures!'],
    ['fix', 'Fix a mistake', 'Apples, but the AI said Orange! Follow the 5 steps to fix it.', [2], 'record the mistake, find the cause, add more examples, re-train, test again.']],
  [['calc', 'Work it out', 'Accuracy = correct ÷ total × 100. What is the accuracy?', [0], '8 out of 10 = 80%. 7 out of 10 = 70%. 50% means: needs training!'],
    ['vs', 'Confidence or accuracy?', 'Is this about <b>confidence</b> or <b>accuracy</b>?', [1], 'confidence is about one picture. Accuracy is about many tests.']],
  [['train', 'Train the model', `Rename Class 1 <b>Sit</b>, Class 2 <b>Stay</b>, then <b>+ Add Class</b>: Come. Upload ${NEED} images each, Train, Export.`, [0], `three classes, ${NEED} images each. Export Model opens the coding environment.`],
    ['sprite', 'Set up the sprite', 'Delete the cat with the <b>bin</b> and choose the <b>Panther</b>. Then upload the 3 command pictures as <b>backdrops</b>.', [1], 'the panther is the pet. The backdrops are the commands the AI looks at.'],
    ['code', 'Code it', 'Fill each glowing gap: tap the block that fits!', [2], 'recognise image (backdrop image) asks the AI about the command picture.'],
    ['run', 'Run it', 'Click the <b>green flag</b>, then press <b>Space</b> to switch commands. Watch the panther react!', [3], 'Sit, Stay, Come: the panther reacts to each command the AI recognises.']],
];

// --- markup ---
const fbp = '<p class="ch-fb" aria-live="polite"></p>';
const testp = (cls) => `<div class="ml-panel ml-testp ${cls}"><header>Testing</header><div class="ml-pic c9-tp"></div><div class="c9-bw"></div></div>`;
const half = (a) => `<table class="c9-tbl"><thead><tr><th>No.</th><th>I showed</th><th>AI answered</th><th>%</th><th>Right?</th></tr></thead><tbody>${SHEET.slice(a, a + 5).map((_, j) => `<tr data-row="${a + j}"><td>${a + j + 1}</td><td></td><td></td><td></td><td></td></tr>`).join('')}</tbody></table>`;
const ACTS = [{
  rule: `<div class="c9-rule"><span class="c9-cur"></span><div class="c9-sq"><p class="ml-job">Good test picture, or bad?</p><p class="ai-n"></p><div class="acts c9-gb">${btn('data-good="1"', 'Good test', '')}${btn('data-good="0"', 'Bad test', '')}</div></div></div>${fbp}`,
  read: `<div class="c9-read">${testp('')}<div class="c9-sq"><p class="ml-job"></p><p class="ai-n"></p><div class="acts c9-ra"></div></div></div>${fbp}`,
}, {
  sheet: `<div class="c9-sheet"><div class="c9-now"><span class="c9-sp"></span><p class="c9-ans"></p><div class="acts c9-yn">${btn('data-yn="1"', 'Yes', '')}${btn('data-yn="0"', 'No', '')}</div></div><div class="c9-tbls">${half(0)}${half(5)}</div></div><p class="c9-tot"></p>${fbp}`,
  pattern: `<div class="c9-pat"><ul class="c9-wrong"></ul><div class="c9-sq"><p class="ml-job"></p><p class="ai-n"></p><div class="acts c9-po"></div></div></div>${fbp}`,
  fix: `<div class="c9-fix">${testp('c9-ft')}<div><ol class="c9-steps">${FIX.map((f) => `<li>${f}</li>`).join('')}</ol><div class="c9-fa"></div></div></div>${fbp}`,
}, {
  calc: `<div class="c9-calc"><div class="c9-gw"><span class="c9-g"></span><b class="c9-gv"></b></div><div class="c9-sq"><p class="ml-job"></p><p class="c9-work"></p><p class="ai-n"></p><div class="acts c9-co"></div></div></div>${fbp}`,
  vs: `<div class="c9-vsw"><p class="c9-st"></p><p class="ai-n"></p><div class="acts c9-vb">${btn('data-vs="1"', 'Confidence', '')}${btn('data-vs="0"', 'Accuracy', '')}</div></div>${fbp}`,
}, {
  train: `<div class="c9-train"><div class="c9-cards"></div><div class="c8-tbtn"><button type="button" class="pill ghost" data-addcls>+ Add Class</button><p class="ml-st">Not trained yet</p><button type="button" class="ml-go" data-train>Train Model</button><button type="button" class="ml-go" data-export disabled>Export Model</button></div></div>${fbp}`,
  sprite: `<div class="c4-setup"><div class="c4-stage sm c9-stage"><span class="c9-bd"></span><div class="c4-sprite c9-pet"></div></div><div class="c4-pane"><h5>Sprites</h5><div class="c4-tiles"></div><button type="button" class="pill ghost" data-choose disabled>Choose a sprite</button></div>
    <div class="c4-pane"><h5>Backdrops</h5><div class="c4-ctiles"></div><button type="button" class="pill ghost" data-upbd disabled>${icon(ic.upload)}Upload backdrop</button></div>
    <div class="c4-pick" hidden><p></p><div></div></div></div>${fbp}`,
  code: `<div class="c6-coding"><div class="c4-p5 c6-pal">${Object.entries(PAL9).map(([k, [h]]) => `<button type="button" data-pb="${k}">${h}</button>`).join('')}</div><div class="c4-script c6-main"></div></div>${fbp}`,
  run: `<div class="c4-runw"><div class="c4-stage lg c9-stage"><span class="c9-bd"></span><div class="c4-sprite c9-pet"></div><span class="c4-say" hidden></span></div><div class="c4-ctl"><button type="button" class="pill amber" data-flag>Green flag</button><button type="button" class="pill ghost" data-stop>Stop</button>
    <button type="button" class="pill ghost" data-space>Press Space</button><p class="c4-sees" aria-live="polite"></p></div></div>${fbp}`,
}];

/** #/aiml/ch9. p: { done, store, finish(id), player(), book } */
export function renderAiChapter9(el, p) {
  const dyn = {};
  const GLOW = [['.c9-gb', '.c9-ra'], ['.c9-yn', '.c9-po', () => dyn.fix], ['.c9-co', '.c9-vb'], [() => dyn.train, () => dyn.sprite, '.c4-p5', '[data-flag]']];
  const ch = aiChapter(el, p, { id: AI_CH9_ID, num: 9, title: 'Testing Your AI', key: 'ai9:goals', steps: AI_CH9_STEPS, learn: LEARN, real: REAL, words: WORDS, quiz: QUIZ,
    doneText: 'You tested with new pictures, kept a score sheet, fixed a mistake, worked out accuracy, and built the Interactive Pet Trainer.',
    glow: (i, g) => { const x = GLOW[i]?.[g]; return typeof x === 'function' ? x() : x; } }, MISSIONS, ACTS);
  const { has, t, on, fb, later, shake, start, pane, glow } = ch;
  const dots = (m, n, all) => { m.querySelector('.ai-n').innerHTML = Array.from({ length: all }, (_, k) => `<i class="${k < n ? 'got' : k === n ? 'now' : ''}"></i>`).join(''); };
  /** a round-by-round activity: deal(k) draws round k (k = all: finished); answer(k, b) → true when right */
  const rounds = (m, all, g, deal, answer, sel) => {
    let k = has(...g) ? all : 0; const go = () => { if (m.querySelector('.ai-n')) dots(m, k, all); deal(k); }; go();
    on(m, sel, (b) => { if (k >= all) return; if (!answer(k, b)) { sfx.wrong(); shake(b); return; } k++; sfx.right(); go(); if (k === all) t(...g); });
  };

  // 1 · good or bad test pictures
  { const m = pane(0, 'rule');
    rounds(m, TESTPICS.length, [0, 0], (k) => {
      const end = k >= TESTPICS.length; m.querySelector('.c9-cur').innerHTML = end ? '' : testPic(TESTPICS[k][0], k);
      m.querySelector('.ml-job').textContent = end ? 'All 8 sorted!' : 'Good test picture, or bad?'; m.querySelector('.c9-gb').hidden = end;
    }, (k, b) => { const [, good, why] = TESTPICS[k], ok = (b.dataset.good === '1') === good; fb(m, ok ? `${good ? 'Good' : 'Bad'} test: ${why}` : `Look again: ${why}`, ok ? 'ok' : 'no'); return ok; }, '[data-good]'); }
  // 1 · read the result: what did the AI say, is it correct? (2 questions per test)
  { const m = pane(0, 'read'), ra = m.querySelector('.c9-ra');
    rounds(m, READ.length * 2, [0, 1], (k) => {
      const n = Math.min(READ.length - 1, k >> 1), [art, showed, bars] = READ[n], end = k >= READ.length * 2;
      m.querySelector('.c9-tp').innerHTML = `${art()}<small>I showed: ${showed}</small>`; m.querySelector('.c9-bw').innerHTML = barsHtml(bars);
      m.querySelector('.ml-job').textContent = end ? 'All 3 tests read!' : k % 2 ? 'Is it correct?' : 'What did the AI say?';
      ra.innerHTML = end ? '' : k % 2 ? btn('data-ra="1"', 'Right', '') + btn('data-ra="0"', 'Wrong', '') : bars.map(([c]) => btn(`data-ra="${c}"`, c, '')).join('');
    }, (k, b) => {
      const [, showed, bars] = READ[k >> 1], top = said(bars);
      if (k % 2 === 0) { const ok = b.dataset.ra === top; fb(m, ok ? `Yes: <b>${top}</b> has the highest %, so it wins.` : 'Find the <b>highest %</b>: that class wins.', ok ? 'ok' : 'no'); return ok; }
      const right = top === showed, ok = (b.dataset.ra === '1') === right;
      fb(m, ok ? (right ? `Right! You showed ${an(showed.toLowerCase())} and the AI said ${top}.` : `Wrong! You showed ${an(showed.toLowerCase())}, but the AI said ${top}.`) : `You showed <b>${an(showed.toLowerCase())}</b>. The AI said <b>${top}</b>. Same?`, ok ? 'ok' : 'no'); return ok;
    }, '[data-ra]'); }

  // 2 · the score sheet
  { const m = pane(1, 'sheet');
    rounds(m, SHEET.length, [1, 0], (k) => {
      SHEET.forEach(([s, a, pc], j) => { const r = m.querySelector(`[data-row="${j}"]`).cells; [r[1].textContent, r[2].textContent, r[3].textContent, r[4].textContent] = j < k ? [Cap(s), Cap(a), `${pc}%`, s === a ? 'Yes' : 'No'] : ['', '', '', '']; m.querySelector(`[data-row="${j}"]`).className = j < k ? (s === a ? 'yes' : 'no') : j === k ? 'now' : ''; });
      const end = k >= SHEET.length, [s, a, pc] = SHEET[Math.min(k, SHEET.length - 1)];
      m.querySelector('.c9-sp').innerHTML = end ? '' : `${fruit(s, k)}<small>Test ${k + 1}: I showed ${Cap(s)}</small>`;
      m.querySelector('.c9-ans').innerHTML = end ? 'Score sheet done!' : `AI answered: <b>${Cap(a)}</b>, ${pc}%. Right?`; m.querySelector('.c9-yn').hidden = end;
      const right = SHEET.slice(0, k).filter(([x, y]) => x === y).length;
      m.querySelector('.c9-tot').textContent = k ? `Total: ${right} correct and ${k - right} wrong.` : '';
    }, (k, b) => { const [s, a] = SHEET[k], ok = (b.dataset.yn === '1') === (s === a); fb(m, ok ? (s === a ? 'Yes: right!' : `No: ${an(s)} is not ${an(a)}!`) : `I showed <b>${an(s)}</b>. The AI answered <b>${a}</b>. Same?`, ok ? 'ok' : 'no'); return ok; }, '[data-yn]'); }
  { const m = pane(1, 'pattern');
    m.querySelector('.c9-wrong').innerHTML = '<li><b>Tests the AI got wrong:</b></li>' + SHEET.map(([s, a], j) => (s === a ? '' : `<li>Test ${j + 1}: ${Cap(s)} → confused with ${Cap(a)}</li>`)).join('');
    rounds(m, PATTERN.length, [1, 1], (k) => {
      const end = k >= PATTERN.length; m.querySelector('.ml-job').textContent = end ? 'Pattern spotted!' : PATTERN[k][0];
      m.querySelector('.c9-po').innerHTML = end ? '' : PATTERN[k][1].map((o) => btn(`data-po="${o}"`, o, '')).join('');
    }, (k, b) => { const ok = b.dataset.po === PATTERN[k][2]; fb(m, ok ? ['Banana was wrong twice: the AI is confused about banana the most.', 'Yes: more banana pictures!', 'Yes: more different orange pictures. The score sheet shows what to fix!'][k] : 'Look at the tests the AI got wrong.', ok ? 'ok' : 'no'); return ok; }, '[data-po]'); }
  // 2 · fix a mistake: 5 steps
  { const m = pane(1, 'fix'), fa = m.querySelector('.c9-fa'), lis = [...m.querySelectorAll('.c9-steps li')], more = new Set(); let s = has(1, 2) ? 5 : 0, n = 10;
    m.querySelector('.c9-tp').innerHTML = `${pile()}<small>I showed: Apple</small>`;
    const draw = () => {
      lis.forEach((li, j) => { li.className = j < s ? 'done' : j === s ? 'now' : ''; });
      m.querySelector('.c9-bw').innerHTML = barsHtml(s >= 5 ? FIXED : WRONG);
      fa.innerHTML = s < 2 ? `<p class="c9-q">${FIXQ[s][0]}</p><div class="acts">${FIXQ[s][1].map((o, j) => btn(`data-fx="${j}"`, o, '')).join('')}</div>`
        : s === 2 ? `<p class="c9-q">Add apple pictures with: <small>(Apple: ${n} images)</small></p><div class="acts">${MORE.map(([k, l]) => btn(`data-more="${k}"${more.has(k) ? ' disabled' : ''}`, l, '')).join('')}</div>`
        : s === 3 ? btn('data-retrain', 'Train Model', 'amber') : s === 4 ? btn('data-retest', 'Test again: Upload', 'amber') : '<p class="c9-q">Accuracy improved: the AI now says Apple, 92.4%!</p>';
      dyn.fix = has(1, 2) ? null : '.c9-fa'; glow(1);
    };
    draw();
    on(m, '[data-fx]', (b) => {
      if (+b.dataset.fx !== FIXQ[s][2]) { sfx.wrong(); shake(b); return fb(m, s ? 'The picture size is fine. What did the AI not see enough of?' : 'Look at the test: you showed apples, and the AI said Orange.', 'no'); }
      sfx.right(); fb(m, s ? 'Found the cause! Now add more examples.' : 'Recorded: "AI confused apple with orange."', 'ok'); s++; draw();
    });
    on(m, '[data-more]', (b) => { more.add(b.dataset.more); n += 3; sfx.ping(); if (more.size === 3) { s++; fb(m, `Apple now has ${n} different images. Re-train the model!`, 'ok'); } draw(); });
    on(m, '[data-retrain]', async (b) => { b.disabled = true; b.textContent = 'Training…'; sfx.move(); await later(800); s++; sfx.ok(); fb(m, 'Training Complete! Now test again.', 'ok'); draw(); });
    on(m, '[data-retest]', () => { s++; sfx.right(); fb(m, 'The AI learned from the new pictures: Apple, 92.4%!', 'ok'); t(1, 2); draw(); }); }

  // 3 · work out accuracy
  { const m = pane(2, 'calc');
    rounds(m, CALC.length, [2, 0], (k) => {
      const end = k >= CALC.length, [c, n] = CALC[Math.min(k, CALC.length - 1)], done = end || k > 0, [pc, pn] = CALC[Math.max(0, k - 1)];
      m.querySelector('.ml-job').innerHTML = end ? 'All 4 worked out!' : `${k === 3 ? 'Your score sheet: ' : ''}You tested ${n} times. The AI got <b>${c} correct</b> and ${n - c} wrong. Accuracy?`;
      m.querySelector('.c9-work').textContent = done ? `${pc} out of ${pn} = ${pc} ÷ ${pn} = ${pc / pn} = ${accuracy(pc, pn)}%${accuracy(pc, pn) <= 50 ? ' (needs training)' : ''}` : '';
      const v = done ? accuracy(pc, pn) : 0; m.querySelector('.c9-g').innerHTML = gauge(v); m.querySelector('.c9-gv').textContent = done ? `${v}%` : '?';
      m.querySelector('.c9-co').innerHTML = end ? '' : accOpts(c, k).map((o) => btn(`data-acc="${o}"`, o, '')).join('');
    }, (k, b) => { const [c, n] = CALC[k], ok = b.dataset.acc === `${accuracy(c, n)}%`; fb(m, ok ? `${c} ÷ ${n} = ${c / n}, × 100 = ${accuracy(c, n)}%` : `Divide: ${c} ÷ ${n}. Then × 100.`, ok ? 'ok' : 'no'); return ok; }, '[data-acc]'); }
  { const m = pane(2, 'vs');
    rounds(m, VS.length, [2, 1], (k) => { const end = k >= VS.length; m.querySelector('.c9-st').textContent = end ? 'All 8 sorted!' : VS[k][0]; m.querySelector('.c9-vb').hidden = end; },
      (k, b) => { const [, conf] = VS[k], ok = (b.dataset.vs === '1') === conf; fb(m, ok ? (conf ? 'Confidence: about ONE answer.' : 'Accuracy: about MANY tests, OVERALL.') : 'One picture, or many tests?', ok ? 'ok' : 'no'); return ok; }, '[data-vs]'); }

  // 4 · Pet Trainer: train and export (3 classes, + Add Class)
  { const m = pane(3, 'train'), cards = m.querySelector('.c9-cards'), names = ['Class 1', 'Class 2'], n = [4, 4]; let trained = false;
    if (has(3, 0)) { names.splice(0, 2, 'Sit', 'Stay', 'Come'); n.splice(0, 2, NEED, NEED, NEED); trained = true; }
    const want = (i) => CMDS[i], named = () => names.length === 3 && names.every((x, i) => x.trim().toLowerCase() === want(i));
    const thumbs = (i) => Array.from({ length: Math.min(n[i], 5) }, () => `<i>${HANDS[want(i)]}</i>`).join('') + (n[i] > 5 ? `<small>+${n[i] - 5}</small>` : '');
    const draw = () => {
      cards.innerHTML = names.map((x, i) => `<section class="ml-class${n[i] >= NEED ? ' full' : ''}" data-c="${i}"><header><input class="c6-nm" data-nm="${i}" value="${x}" aria-label="Name of class ${i + 1}" spellcheck="false" autocomplete="off"></header>
        <p class="ml-cnt"><span><b>${n[i]}</b> images</span><button type="button" class="pill ghost" data-up="${i}">${icon(ic.upload)}Upload</button></p><div class="ml-thumbs">${thumbs(i)}</div></section>`).join('');
      m.querySelector('[data-addcls]').disabled = names.length >= 3; m.querySelector('[data-export]').disabled = !trained || has(3, 0);
      m.querySelector('.ml-st').textContent = trained ? 'Training Complete' : 'Not trained yet';
      const bad = names.findIndex((x, i) => x.trim().toLowerCase() !== want(i)), low = n.findIndex((x) => x < NEED);
      dyn.train = has(3, 0) ? null : names.length < 3 && names.slice(0, 2).every((x, i) => x.trim().toLowerCase() === want(i)) ? '[data-addcls]' : bad >= 0 ? `[data-nm="${bad}"]` : low >= 0 ? `[data-up="${low}"]` : !trained ? '[data-train]' : '[data-export]';
      glow(3);
    };
    draw();
    m.addEventListener('input', (e) => { const i = e.target.dataset.nm; if (i == null) return; names[+i] = e.target.value; trained = false; const cur = e.target.selectionStart; draw(); const x = m.querySelector(`[data-nm="${i}"]`); x.focus(); x.setSelectionRange(cur, cur); });
    on(m, '[data-addcls]', () => { names.push('Class 3'); n.push(4); sfx.right(); fb(m, 'A third class! Rename it <b>Come</b>.', 'ok'); draw(); });
    on(m, '[data-up]', (b) => { const i = +b.dataset.up; n[i] = Math.min(NEED, n[i] + 3); trained = false; sfx.ping(); draw(); if (n[i] >= NEED) fb(m, `${NEED} images for ${names[i]}: enough!`, 'ok'); });
    on(m, '[data-train]', async (b) => {
      if (!named()) { sfx.wrong(); return fb(m, names.length < 3 ? 'Name Sit and Stay, then click <b>+ Add Class</b> for Come.' : 'The classes must be <b>Sit</b>, <b>Stay</b> and <b>Come</b>.', 'no'); }
      if (n.some((x) => x < NEED)) { sfx.wrong(); return fb(m, `Upload at least <b>${NEED}</b> images for each class first.`, 'no'); }
      b.disabled = true; m.querySelector('.ml-st').textContent = 'Training…'; sfx.move(); await later(900); trained = true; sfx.ok(); fb(m, 'Training Complete! Test it, then click <b>Export Model</b>.', 'ok'); draw(); m.querySelector('[data-train]').disabled = false;
    });
    on(m, '[data-export]', () => { sfx.right(); t(3, 0); fb(m, 'Export Model opened the ML coding environment, with Sit, Stay and Come inside!', 'ok'); draw(); }); }

  // 4 · set up the sprite: the panther, and the command pictures as backdrops
  const bds = has(3, 1) ? [...CMDS] : [];
  { const m = pane(3, 'sprite'), pick = m.querySelector('.c4-pick'); let del = has(3, 1), pet = has(3, 1), mode = null;
    const SPRITES = [['panther', PANTHER.b, 'Panther'], ['dog', dog(), 'Dog'], ['ball', svg('<circle cx="32" cy="32" r="20" fill="#f97316"/>'), 'Ball']];
    const draw = () => {
      m.querySelector('.c4-tiles').innerHTML = pet ? `<span class="c4-tile on">${PANTHER.b}<small>Panther</small></span>` : del ? '<small>No sprites</small>'
        : `<span class="c4-tile on">${cat('#fb923c')}<small>Sprite1</small><button type="button" class="c4-bin" data-delsp aria-label="Delete Sprite1">${icon('M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13')}</button></span>`;
      m.querySelector('.c4-ctiles').innerHTML = bds.map((k) => `<span class="c4-tile">${HANDS[k]}<small>${k}</small></span>`).join('');
      m.querySelector('.c9-pet').innerHTML = pet ? PANTHER.b : del ? '' : cat('#fb923c'); m.querySelector('.c9-bd').innerHTML = bds.length ? HANDS[bds[0]] : '';
      m.querySelector('[data-choose]').disabled = !del || pet; m.querySelector('[data-upbd]').disabled = !pet || bds.length >= 3;
      dyn.sprite = has(3, 1) ? null : !del ? '[data-delsp]' : !pet ? (pick.hidden ? '[data-choose]' : '.c4-pick') : pick.hidden ? '[data-upbd]' : '.c4-pick';
      glow(3);
    };
    const open = (md) => {
      mode = md; pick.hidden = false; pick.querySelector('p').textContent = md === 'sprite' ? 'Choose a sprite' : 'Choose a new command picture';
      pick.querySelector('div').innerHTML = md === 'sprite' ? SPRITES.map(([k, art, n]) => `<button type="button" data-pk="${k}">${art}<small>${n}</small></button>`).join('')
        : CMDS.map((k) => `<button type="button" data-pk="${k}"${bds.includes(k) ? ' disabled' : ''}>${HANDS[k]}<small>${k}</small></button>`).join('');
      sfx.move(); draw();
    };
    draw();
    on(m, '[data-delsp]', () => { del = true; sfx.move(); draw(); fb(m, 'The cat is deleted. Now <b>Choose a sprite</b>: the Panther.', 'ok'); });
    on(m, '[data-choose]', () => open('sprite'));
    on(m, '[data-upbd]', () => open('backdrop'));
    on(m, '[data-pk]', (b) => {
      const k = b.dataset.pk;
      if (mode === 'sprite') {
        if (k !== 'panther') { sfx.wrong(); shake(b); return fb(m, 'The pet in this project is the <b>Panther</b>.', 'no'); }
        pet = true; pick.hidden = true; sfx.right(); fb(m, 'The Panther is your pet! Now upload the command pictures as <b>backdrops</b>.', 'ok'); return draw();
      }
      bds.push(k); pick.hidden = true; sfx.right();
      if (bds.length < 3) fb(m, `Backdrop "${k}" added. ${3 - bds.length} more!`, 'ok'); else { fb(m, 'Three backdrops: Sit, Stay and Come. Ready to code!', 'ok'); t(3, 1); }
      draw();
    }); }

  // 4 · code it: the book's program (only the if you are working on is open)
  { let open = null, last;
    const m = pane(3, 'code'), say = (c) => sb(['looks', 's', `say (${REACT[c][1]}) for (2) seconds`]);
    const body = { 1: (gap) => dd(['looks', 'switch costume to'], gap, 'k1') + say('sit'), 2: (gap) => dd(['looks', 'switch costume to'], gap, 'k2') + say('stay'),
      3: (gap) => dd(['looks', 'switch costume to'], gap, 'k3') + say('come') + sb(['motion', 's', 'glide (1) secs to [random position]']) };
    const draw = coder(ch, 3, m, PAL9, GAPS9, () => 2, (gap, cur) => {
      if (cur !== last) { open = null; last = cur; } const n = open ?? (cur && cur !== 'n' ? cur[1] : '0'); // finished: all folded
      return `<div class="c4-stack">${flag}${sb(['looks', 's', 'set size to (80) %'])}${sb(['motion', 's', 'go to x: (0) y: (-50)'])}${forever([1, 2, 3].map((j) => ifb(gap, `c${j}`, body[j](gap), String(j) !== n, 'backdrop image')).join(''))}</div>
        <div class="c4-stack">${sb(['events', 'hat', 'when [space] key pressed'])}${gap('n')}</div>`;
    }, gapHint9, (g) => ({ c1: 'Which costume for Sit?', k1: 'Sit is done! Now Stay.', c2: 'Which costume for Stay?', k2: 'Now Come.', c3: 'Which costume for Come?', k3: 'Last one: what happens when Space is pressed?', n: 'The Pet Trainer is coded. Open <b>Run it</b>!' }[g]));
    on(m, '.c6-shut', (b, _, e) => { if (e.target.closest('[data-hole]')) return; open = b.dataset.if; sfx.move(); draw(); }); }

  // 4 · run it
  { const m = pane(3, 'run'), pet = m.querySelector('.c9-pet'), bub = m.querySelector('.c4-say'), sees = m.querySelector('.c4-sees'), seen = new Set(has(3, 3) ? CMDS : []);
    let cur = 0, run = 0;
    const cmd = () => (bds.length ? bds : CMDS)[cur % 3];
    const place = (x, y) => { pet.style.left = `${x}%`; pet.style.top = `${y}%`; };
    const show = () => { m.querySelector('.c9-bd').innerHTML = HANDS[cmd()]; };
    pet.innerHTML = PANTHER.b; place(50, 62); show();
    const loop = async (my) => {
      while (my === run && m.isConnected) {
        const c = cmd(), [cos, text] = REACT[c];
        sees.innerHTML = `recognise image (backdrop image) (label) = <b>${Cap(c)}</b>`; pet.innerHTML = PANTHER[cos]; bub.textContent = text; bub.hidden = false;
        if (c === 'come') place(15 + Math.random() * 70, 30 + Math.random() * 40);
        if (!seen.has(c)) { seen.add(c); sfx.ping(); if (seen.size === 3 && !has(3, 3)) { sfx.levelup(); fb(m, 'Sit, Stay and Come: the panther reacted to every command!', 'ok'); t(3, 3); } }
        await later(1500); if (my !== run) return; bub.hidden = true; await later(250);
      }
    };
    on(m, '[data-flag]', (b) => {
      if (![0, 1, 2].every((g) => has(3, g))) { sfx.wrong(); return fb(m, `Finish the project first: open <b>${!has(3, 0) ? 'Train the model' : !has(3, 1) ? 'Set up the sprite' : 'Code it'}</b>.`, 'no'); }
      b.classList.add('on'); place(50, 62); sfx.play(); fb(m, 'Running! Press <b>Space</b> to switch to the next command.', 'ok'); loop(++run);
    });
    on(m, '[data-stop]', () => { run++; bub.hidden = true; m.querySelector('[data-flag]').classList.remove('on'); sees.textContent = ''; fb(m, 'Stopped.'); });
    on(m, '[data-space]', () => { cur++; show(); sfx.move(); if (!m.querySelector('[data-flag]').classList.contains('on')) fb(m, 'Next backdrop! Click the green flag to start training your pet.'); });
    document.addEventListener('keydown', (e) => {
      if (e.key !== ' ' || !m.isConnected || !m.offsetParent || e.target.closest('input, textarea, button')) return;
      e.preventDefault(); m.querySelector('[data-space]').click();
    }); }

  start();
  return [];
}
