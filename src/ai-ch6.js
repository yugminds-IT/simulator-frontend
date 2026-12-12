// AI & ML · Chapter 6 of the Robo Coders book, "Multi-Class Image Recognition": a third class with "+ Add Class",
// balanced classes, training with 3 classes, how the AI picks the highest score, reading the confidence score (the guide,
// the pizza), then the book's project: a Fruit Sorter that glides each fruit into the right bowl.
import { sb, kv } from './scratch.js';
import { IC, quizGoals, icon } from './scratch-chapter.js';
import { svg, btn, aiChapter } from './ai-common.js';
import { ic, win, sub } from './ai-ch2.js';
import { mb } from './ai-ch4.js';
import { sfx } from './sfx.js';

export const AI_CH6_ID = 'ai-ch6';

// --- pictures ---
export const FRUITS = ['apple', 'banana', 'orange'];
const Cap = (k) => k[0].toUpperCase() + k.slice(1);
const SHADE = { apple: ['#dc2626', '#ef4444', '#b91c1c', '#e11d48', '#f87171'], banana: ['#facc15', '#fde047', '#eab308', '#fbbf24', '#fef08a'], orange: ['#f97316', '#fb923c', '#ea580c', '#f59e0b', '#fdba74'] };
/** the j-th picture of a fruit, each a bit different. pale: a very pale orange, that looks like an apple */
export const fruit = (k, j = 0, c = SHADE[k][j % 5]) => svg(k === 'apple'
  ? `<path d="M32 20c-5-5-21-5-22 12-1 14 9 26 15 26 3 0 5-2 7-2s4 2 7 2c6 0 16-12 15-26-1-17-17-17-22-12z" fill="${c}"/><path d="M32 20c0-5 1-9 4-12" fill="none"/><path d="M36 12c4-6 11-6 14-3-3 6-10 7-14 3z" fill="#16a34a"/>`
  : k === 'banana'
    ? `<path d="M9 18c2 25 24 38 47 28 2-1 1-5-1-5-19 4-34-7-38-24-1-4-8-3-8 1z" fill="${c}"/><path d="M9 18l-2-6" fill="none"/><path d="M17 24c5 12 17 19 31 19" fill="none" stroke-width="1.5"/>`
    : `<circle cx="32" cy="37" r="20" fill="${c}"/><path d="M32 17v-5" fill="none"/><path d="M32 16c3-5 8-7 12-5-3 6-8 7-12 5z" fill="#16a34a"/><g fill="#0a1f4d" stroke="none" opacity=".25"><circle cx="24" cy="32" r="1.2"/><circle cx="39" cy="43" r="1.2"/><circle cx="29" cy="48" r="1.2"/><circle cx="42" cy="30" r="1.2"/></g>`);
const PALE = fruit('orange', 0, '#fecaca');
const BOWL = svg('<path d="M6 30h52c-2 14-12 22-26 22S8 44 6 30z" fill="#92400e"/><ellipse cx="32" cy="30" rx="26" ry="6" fill="#78350f"/>', '0 0 64 56');
/** the training line: steps up from 0 to 1.0 (the book's chart) */
const CHART6 = '<svg class="ml-chart" viewBox="0 0 160 80" aria-hidden="true"><path class="ml-ax" d="M14 6v62h140"/><path class="ml-acc" d="M14 66H24V54H32V60H40V44H56V40H70V28H96V22H124V12H146V8" pathLength="1"/><text x="8" y="10">1.0</text><text x="8" y="68">0</text><text x="84" y="78">Accuracy as it learns</text></svg>';

// --- step 1: three classes, balanced ---
export const norm = (v) => String(v).trim().toLowerCase().replace(/s$/, '');
/** is a class balanced against the others? (similar numbers of pictures) */
export const balanced = (ns) => Math.max(...ns) - Math.min(...ns) <= 5;

// --- step 2: the AI scores every class and picks the highest ---
/** [picture, scores Apple/Banana/Orange %] (the book's examples) */
export const PICKS = [[fruit('apple', 1), [89.2, 5.4, 5.3]], [fruit('orange', 0), [38.3, 9.6, 52.1]], [fruit('banana', 2), [6.1, 90.4, 3.5]], [PALE, [56.3, 7.7, 36.0]]];
export const winner = (sc) => sc.indexOf(Math.max(...sc));
/** three test results: which is the AI unsure about? (the close scores) */
export const TRICKY = [[fruit('apple', 0), [91.6, 3.1, 5.3]], [PALE, [56.3, 7.7, 36.0]], [fruit('banana', 0), [4.2, 92.5, 3.3]]];
export const gap2 = (sc) => { const [a, b] = [...sc].sort((x, y) => y - x); return a - b; };

// --- step 3: the confidence guide and the pizza ---
/** [score, what it means, what to do, from %] (the book's guide) */
export const GUIDE = [['90–100%', 'Very confident', 'Trust the answer', 90], ['75–89%', 'Pretty confident', 'Answer is likely right', 75], ['60–74%', 'Somewhat confident', 'Could be right, could be wrong', 60],
  ['40–59%', 'Not very confident', 'AI is guessing', 40], ['Below 40%', 'Very confused', 'Add more training pictures', 0]];
export const guideRow = (pc) => GUIDE.findIndex(([, , , from]) => pc >= from);
/** [fruit, %] to read with the guide */
export const READS = [['apple', 91.6], ['banana', 67], ['orange', 82], ['apple', 31], ['banana', 48]];
/** [the 3 slices Apple/Banana/Orange, the missing one, choices] */
export const PIZZA = [[[93, 4, 3], 2, [3, 7, 10]], [[38, 10, 52], 2, [48, 52, 62]], [[70, 20, 10], 0, [60, 70, 80]]];
const COL = ['#dc2626', '#eab308', '#f97316'];
const pie = ([a, b, c], miss = -1) => { const col = COL.map((x, i) => (i === miss ? '#e5e7eb' : x)); return `conic-gradient(${col[0]} 0 ${a}%, ${col[1]} ${a}% ${a + b}%, ${col[2]} ${a + b}% 100%)`; };

// --- step 4: the Fruit Sorter (the book's project) ---
/** bowl → [x, y] (the book's table); the fruit glides to the bowl's x and its own y */
export const BOWLS = { apple: [168, -125], banana: [4, -125], orange: [-148, -125] };
const GLIDE_Y = { apple: -93, banana: -92, orange: -101 };
/** the gaps in the program, in order: [key, what fits] */
export const GAPS6 = [['c1', 'apple'], ['x1', '168'], ['c2', 'banana'], ['x2', '4'], ['c3', 'orange'], ['x3', '-148']];
const PAL6 = ['apple', 'banana', 'orange', '168', '4', '-148', '-125'];
/** why a block does not fit a gap */
export function gapHint6(gap, k) {
  const n = +gap[1] - 1, want = FRUITS[n], isNum = !FRUITS.includes(k);
  if (gap[0] === 'c') return isNum ? 'This gap needs a <b>class block</b>: Apple, Banana or Orange.' : `This check is for the <b>${Cap(want)}</b>: use the ${Cap(want)} class block.`;
  if (!isNum) return 'This gap needs a <b>number</b>: the x of the bowl.';
  if (k === '-125') return '-125 is the bowls\' y. The fruit glides to the bowl\'s <b>x</b>: look at the table.';
  return `That is the ${Cap(FRUITS.find((f) => String(BOWLS[f][0]) === k))} bowl's x. The ${Cap(want)} bowl is at x: <b>${BOWLS[want][0]}</b>.`;
}
const sx = (x) => `${((x + 240) / 480) * 100}%`, sy = (y) => `${((180 - y) / 360) * 100}%`;

// the quiz: the book's worksheet
const QUIZ = [
  { title: 'Fill in the blanks', kind: 'blank', qs: [
    { q: 'A multi-class model can recognise ___ or more categories at the same time.', a: 'three' },
    { q: 'To add a third class in RoboCoders Studio, you click "+ Add ___".', a: 'Class' },
    { q: 'It is important to keep all classes ___ by having a similar number of pictures in each.', a: 'balanced' },
    { q: 'When the AI checks all classes and picks the one with the highest ___, that is its prediction.', a: 'score' },
    { q: 'All confidence scores for a multi-class model always add up to ___%.', a: '100' }] },
  { title: 'Choose the correct answer', kind: 'mcq', qs: [
    { q: 'What is a multi-class AI model?', opts: ['An AI that can only tell two things apart', 'An AI that can recognise three or more categories', 'An AI that works on multiple computers', 'An AI that uses multiple languages'], a: 1, why: 'Multi-class: three or more categories.' },
    { q: 'Why is it important to keep all classes balanced?', opts: ['To make the project look neat', 'So the AI does not prefer one class and get confused', 'To save storage space', 'To make training faster'], a: 1, why: 'A class with way more pictures gets preferred.' },
    { q: 'In a fruit-sorting AI, if Apple gets 89.2%, Banana 5.4% and Orange 5.3%, what does the AI predict?', opts: ['Banana', 'Orange', 'Apple', 'It cannot decide'], a: 2, why: 'The highest score wins: Apple.' },
    { q: 'The confidence score is described like a pizza because:', opts: ['Both are round', 'The total certainty (100%) is shared across all classes, just like pizza slices', 'AI was invented in Italy', 'Pizzas come in different sizes'], a: 1, why: 'All the scores share one 100%.' },
    { q: 'A confidence score below 40% means the AI is:', opts: ['Very confident', 'Pretty confident', 'Somewhat confident', 'Very confused: add more training pictures'], a: 3, why: 'Below 40%: very confused.' }] },
];
export const AI_CH6_STEPS = [
  { name: 'Add 3 classes', hint: 'Rename, + Add Class, add pictures, keep them balanced', goals: ['Rename Class 1 and Class 2', 'Add a third class: Orange', 'Add 10+ pictures to all 3 classes', 'Balance the classes'], ic: ic.images },
  { name: 'How the AI picks', hint: 'Train, then see the highest score win', goals: ['Train the model', 'Pick the winner 4 times', 'Find the tricky picture'], ic: ic.ai },
  { name: 'Confidence score', hint: 'Read scores with the guide, then share the pizza', goals: ['Read 5 scores with the guide', 'Share the pizza 3 times'], ic: 'M4 20h16M7 16V9M12 16V5M17 16v-4' },
  { name: 'Project: Fruit Sorter', hint: 'Code the bowls and the fruit, then play', goals: ['Code the 3 bowls', 'Build the Apple check', 'Build the Banana check', 'Build the Orange check', 'Sort all 3 fruits'], ic: 'M5 3l14 9-14 9z' },
  { name: 'Quiz', hint: 'Fill in the blanks, then choose the correct answers', goals: quizGoals(QUIZ), ic: IC.quiz },
];

const big = (t) => `<p class="ai-big"><b>Big idea</b>${t}</p>`;
const LEARN = [
  `<h2>Adding 3 or more labels</h2><p>So far your AI chose between 2 things, like Cat or Dog. A <b>multi-class</b> model recognises three or more categories, like Apple, Banana and Orange. It works the same way, just with more labels!</p>
    <ol class="ai-steps"><li>Create a new Images project: Apple/Banana/Orange.</li><li>Rename Class 1 → Apple and Class 2 → Banana.</li><li>Scroll down and click <b>+ Add Class</b>. Name it Orange.</li><li>Add pictures to ALL three classes.</li></ol>
    <p><b>Important rule:</b> keep all classes <b>balanced</b>, with a similar number of pictures. If one class has way more, the AI will prefer that class and get confused.</p>${big('More classes, same steps: name them, fill them, keep them balanced.')}
    <h4>In this chapter you will learn</h4><ul class="feat"><li>Adding 3 or more labels</li><li>How the AI picks the best matching label</li><li>Reading the confidence score</li></ul>`,
  `<h2>How the AI picks the best label</h2><p>Click <b>Train Model</b>. Training takes a little longer with 3 classes: the computer has more patterns to learn. The line goes up as the AI gets smarter, from low at the start to 1.0 at the end.</p>
    <p>With 3 classes, the AI does not just say "Apple" or "Not Apple". It scores <b>all three classes at the same time</b> and picks the highest one.</p>
    <p>If two scores are close, like a very pale orange that looks like an apple, the AI is uncertain and may be wrong.</p>${big('The highest score wins.')}`,
  `<h2>Reading the confidence score</h2><p>The confidence score tells you how sure the AI is. It is shown as a percentage and a coloured bar.</p>
    <table class="c5-tbl"><tr><th>Score</th><th>What it means</th><th>What to do</th></tr>${GUIDE.map(([s, m, d]) => `<tr><td>${s}</td><td>${m}</td><td>${d}</td></tr>`).join('')}</table>
    <p>All the confidence scores always add up to <b>100%</b>, like a pizza: Apple 93%, Banana 4%, Orange 3%. The whole pizza is always shared.</p>${big('The AI shares its certainty across ALL the classes.')}`,
  `<h2>Project: Fruit Sorter Game</h2><p><b>Aim:</b> train an AI to recognise fruits and watch them glide into the right bowl.</p><ol class="ai-steps"><li><b>Bowls:</b> when the green flag is clicked, go to x, y: Apple 168, Banana 4, Orange -148, all at y: -125.</li>
    <li><b>The fruit:</b> forever, if recognise image (costume image) (label) = Apple, set size to 40%, say Apple, glide to the Apple bowl. The same for Banana and Orange.</li><li><b>Play:</b> click the green flag and press Space to switch fruits.</li></ol>
    ${big('The AI names the fruit. Your code moves it to the right bowl.')}`,
  '<h2>Quick quiz</h2><p>The worksheet: fill in the blanks, then choose the correct answers. Get them all right to finish the chapter and earn 100 XP.</p>',
];
const REAL = [
  'Create an Images project named Apple/Banana/Orange. Rename the classes, click + Add Class for Orange, and upload a similar number of pictures to each.',
  'Click Train Model and watch the line go up. Then test with a few pictures: which class gets the highest score?',
  'Test with an unusual picture. Read its confidence score with the guide, and check the three scores add up to 100%.',
  'Make the Fruit Sorter Game: 3 bowl sprites and a fruit sprite with apple, banana and orange costumes, coded as in the book.',
  null,
];
const WORDS = [['Multi-class', 'An AI that recognises three or more categories'], ['Class', 'One category, like Apple'], ['+ Add Class', 'The button that adds another class'], ['Balanced', 'Every class has a similar number of pictures'],
  ['Score', 'How much the AI thinks a picture matches a class'], ['Prediction', 'The class with the highest score'], ['Confidence score', 'How sure the AI is, as a % and a coloured bar'], ['Uncertain', 'Two scores are close, so the AI may be wrong'],
  ['100%', 'All the scores together: the whole pizza'], ['set size to', 'Makes a sprite bigger or smaller'], ['glide', 'Moves a sprite smoothly to x and y'], ['x and y', 'Where a sprite is on the stage']];

const MISSIONS = [
  [['classes', 'Three classes', 'Rename <b>Class 1</b> to Apple and <b>Class 2</b> to Banana. Then click <b>+ Add Class</b> and name it Orange.', [0, 1], 'a multi-class model has 3 or more classes. <b>+ Add Class</b> adds another one.'],
    ['pics', 'Add pictures', 'Apple already has 20 pictures. Upload pictures to <b>Banana</b> and <b>Orange</b> until all three are <b>balanced</b>.', [2, 3], 'keep the classes balanced. If one class has way more pictures, the AI prefers it and gets confused.']],
  [['train', 'Train', 'Click <b>Train Model</b>. With 3 classes it takes a little longer!', [0], 'the line goes up as the AI studies your pictures: low at the start, 1.0 at the end.'],
    ['pick', 'Highest score wins', 'The AI scores all 3 classes. Tap the class it predicts!', [1], 'the AI scores ALL the classes at the same time and picks the <b>highest</b> one.'],
    ['tricky', 'Tricky picture', 'Which picture is the AI <b>unsure</b> about?', [2], 'when two scores are close, the AI is uncertain and may be wrong.']],
  [['guide', 'The guide', 'Read each score with the confidence guide. Tap the right row!', [0], 'the guide: 90% or more, trust the answer. Below 40%, add more training pictures.'],
    ['pizza', 'The pizza', 'All the scores add up to 100%, like a whole pizza. Which slice is missing?', [1], 'the AI shares its certainty across ALL classes. Nothing is left over.']],
  [['bowls', 'Code the bowls', 'Each bowl goes to its place when the green flag is clicked. Read its x from the table!', [0], 'the bowls: Apple at x: 168, Banana at x: 4, Orange at x: -148.'],
    ['code', 'Code the fruit', 'Fill each glowing gap: tap the block that fits!', [1, 2, 3], 'the AI names the costume. Each <b>if</b> checks one fruit and glides it to its bowl.'],
    ['play', 'Play', 'Click the <b>green flag</b>, then press <b>Space</b> to switch fruits. Watch the AI sort them!', [4], 'your Fruit Sorter uses a multi-class AI: 3 classes, 3 bowls.']],
];

// --- markup ---
const fbp = '<p class="ch-fb" aria-live="polite"></p>';
const card = (i, name, n) => `<section class="ml-class" data-c="${i}"><header><input class="c6-nm" value="${name}" aria-label="Name of class ${i + 1}" spellcheck="false" autocomplete="off"></header>
  <p class="ml-cnt"><span><b>${n}</b> image samples</span><button type="button" class="c6-up" data-up="${i}">${icon(ic.upload)}Upload 5</button></p><div class="ml-thumbs"></div></section>`;
const STUDIO = `${sub('Apple/Banana/Orange')}<div class="c6-work"><div class="c6-cards">${card(0, 'Class 1', 20)}${card(1, 'Class 2', 0)}</div>
  <button type="button" class="c6-addc" data-addc>+ Add Class</button><p class="c6-bal" aria-live="polite"></p></div>`;
const bars3 = (sc, btns) => `<div class="ml-bars c6-bars">${FRUITS.map((k, i) => `<${btns ? `button type="button" data-bar="${i}"` : 'p'} class="${i === winner(sc) ? 'ml-top' : ''}"><b>${Cap(k)}</b><span><i style="width:${sc[i]}%"></i></span><em>${sc[i].toFixed(1)}%</em></${btns ? 'button' : 'p'}>`).join('')}</div>`;
const bowls = () => FRUITS.map((k) => `<div class="c6-bowl" data-bowl="${k}" style="left:${sx(BOWLS[k][0])};top:${sy(BOWLS[k][1])}">${BOWL}<small style="color:${COL[FRUITS.indexOf(k)]}">${k.toUpperCase()}</small></div>`).join('');
const stage = (cls, inner = '') => `<div class="c6-stage ${cls}">${inner}</div>`;
const ACTS = [, {
  train: `<div class="c6-tw">${win(`<div class="c6-tt"><section class="ml-panel ml-trainp"><header>Training</header>${CHART6}<p class="ml-st">3 classes: Apple, Banana, Orange</p><button type="button" class="ml-go" data-train>Train Model</button></section>
    <div class="c6-cls3">${FRUITS.map((k) => `<p>${fruit(k)}<b>${Cap(k)}</b><small>20 pictures</small></p>`).join('')}</div></div>`)}</div>`,
  pick: `<div class="c6-pick"><div class="ml-panel ml-testp"><header>Testing</header><div class="ml-pic c6-pp"></div><div class="c6-bw"></div></div><div class="c6-pq"><p class="ml-job"></p><p class="ai-n"></p></div></div>${fbp}`,
  tricky: `<div class="c6-tricky">${TRICKY.map(([art, sc], j) => `<button type="button" class="ml-panel c6-tr" data-tr="${j}"><span class="ml-pic">${art}</span>${bars3(sc)}</button>`).join('')}</div>${fbp}`,
}, {
  guide: `<div class="c6-guide"><div class="c6-gq"><div class="ml-pic c6-gp"></div><p class="ml-job"></p><p class="ai-n"></p></div><div class="c6-rows">${GUIDE.map(([s, m, d], i) => `<button type="button" data-g="${i}"><b>${s}</b><span>${m}</span><span>${d}</span></button>`).join('')}</div></div>${fbp}`,
  pizza: `<div class="c6-pizza"><div class="c6-pie"></div><div class="c6-pq2"><ul class="c6-leg"></ul><p class="ml-job"></p><p class="ai-n"></p><div class="acts c6-po"></div></div></div>${fbp}`,
}, {
  bowls: `<div class="c6-bowls"><table class="c5-tbl c6-tbl"><tr><th>Bowl</th><th>x</th><th>y</th></tr>${FRUITS.map((k) => `<tr data-row="${k}"><td>${Cap(k)} bowl</td><td>${BOWLS[k][0]}</td><td>${BOWLS[k][1]}</td></tr>`).join('')}</table>
    <div class="c6-bq"><p class="ml-job"></p><div class="c4-script c6-bs"></div><p class="ai-n"></p><div class="acts c6-bx">${[168, 4, -148].map((x) => btn(`data-bx="${x}"`, String(x), '')).join('')}</div></div>${stage('sm c6-bst')}</div>${fbp}`,
  code: `<div class="c6-coding"><div class="c4-p5 c6-pal">${PAL6.map((k) => `<button type="button" data-pb="${k}">${FRUITS.includes(k) ? mb('rep', Cap(k)) : `<span class="c6-num">${k}</span>`}</button>`).join('')}</div><div class="c4-script c6-main"></div></div>${fbp}`,
  play: `<div class="c4-runw">${stage('lg', `${bowls()}<div class="c6-fruit"><span class="c4-say" hidden></span><span class="c6-fs"></span></div>`)}<div class="c4-ctl"><button type="button" class="pill amber" data-flag>Green flag</button>
    <button type="button" class="pill ghost" data-space>Press Space</button><p class="c4-sees" aria-live="polite"></p></div></div>${fbp}`,
}];
const AFTER = [`<div class="ml-after">${win(STUDIO)}</div>`];

/** #/aiml/ch6. p: { done, store, finish(id), player(), book } */
export function renderAiChapter6(el, p) {
  let glow1 = []; // step 1: what to click next, per goal
  const GLOW = [null, ['[data-train]', '.c6-bw', '.c6-tricky'], ['.c6-rows', '.c6-po'], ['.c6-bx', '.c6-pal', '.c6-pal', '.c6-pal', '[data-flag]']];
  const ch = aiChapter(el, p, { id: AI_CH6_ID, num: 6, title: 'Multi-Class Image Recognition', key: 'ai6:goals', steps: AI_CH6_STEPS, learn: LEARN, real: REAL, words: WORDS, quiz: QUIZ,
    doneText: 'You made a 3-class AI, saw how it picks the highest score, read confidence scores, and built a Fruit Sorter Game.',
    glow: (i, g) => (i === 0 ? glow1[g] : GLOW[i]?.[g]) }, MISSIONS, ACTS, AFTER);
  const { sc, has, t, on, fb, later, shake, start, pane, glow } = ch;
  const dots = (m, n, all) => { m.querySelector('.ai-n').innerHTML = Array.from({ length: all }, (_, k) => `<i class="${k < n ? 'got' : k === n ? 'now' : ''}"></i>`).join(''); };

  // 1 · rename the classes, + Add Class, upload until all three are balanced
  { const box = sc[0].querySelector('.ml-after'), w = box.querySelector('.ml-win'), cards = w.querySelector('.c6-cards'), bal = w.querySelector('.c6-bal'), n = [20, 0, 0];
    const names = () => [...w.querySelectorAll('.c6-nm')].map((x) => norm(x.value));
    const draw = () => {
      w.querySelectorAll('.ml-class').forEach((c, i) => {
        c.querySelector('.ml-cnt b').textContent = n[i];
        c.querySelector('.ml-thumbs').innerHTML = Array.from({ length: Math.min(n[i], 6) }, (_, j) => `<i>${fruit(FRUITS[i], j)}</i>`).join('') + (n[i] > 6 ? `<small>+${n[i] - 6}</small>` : '');
        c.classList.toggle('full', n[i] >= 10);
      });
      w.querySelector('[data-addc]').hidden = w.querySelectorAll('.ml-class').length >= 3;
      const three = w.querySelectorAll('.ml-class').length === 3, top = n.indexOf(Math.max(...n));
      bal.innerHTML = !three ? '' : balanced(n) ? '<b class="ok">Balanced!</b> All the classes have a similar number of pictures.' : `<b>Not balanced:</b> ${Cap(FRUITS[top])} has way more pictures. The AI will prefer ${Cap(FRUITS[top])}!`;
      const nm = names(), low = n.indexOf(Math.min(...n.slice(0, nm.length)));
      glow1 = [`[data-c="${nm[0] === 'apple' ? 1 : 0}"] .c6-nm`, nm.length < 3 ? '[data-addc]' : '[data-c="2"] .c6-nm', `[data-up="${low}"]`, `[data-up="${low}"]`];
      glow(0);
    };
    const third = () => { cards.insertAdjacentHTML('beforeend', card(2, 'Class 3', n[2])); };
    if (has(0, 0)) w.querySelectorAll('.c6-nm').forEach((x, i) => { x.value = Cap(FRUITS[i]); });
    if (has(0, 1)) { third(); cards.lastElementChild.querySelector('.c6-nm').value = 'Orange'; }
    if (has(0, 2)) { n[1] = Math.max(n[1], 10); n[2] = Math.max(n[2], 10); }
    if (has(0, 3)) n.fill(20);
    draw();
    const check = () => {
      const nm = names();
      if (!has(0, 0) && nm[0] === 'apple' && nm[1] === 'banana') { sfx.right(); fb(box, 'Apple and Banana! Now scroll down and click <b>+ Add Class</b>.', 'ok'); t(0, 0); }
      if (!has(0, 1) && nm[2] === 'orange' && has(0, 0)) { sfx.right(); fb(box, 'Now you have <b>3 classes</b>: a multi-class model!', 'ok'); t(0, 1); }
      draw();
    };
    w.addEventListener('input', (e) => { if (e.target.matches('.c6-nm')) check(); });
    w.addEventListener('change', (e) => { if (!e.target.matches('.c6-nm')) return; const i = +e.target.closest('[data-c]').dataset.c, v = norm(e.target.value); if (v && v !== FRUITS[i] && !v.startsWith('class')) fb(box, `Name this class <b>${Cap(FRUITS[i])}</b>, like the book.`, 'no'); });
    on(w, '[data-addc]', () => { if (w.querySelectorAll('.ml-class').length >= 3) return; third(); sfx.move(); draw(); cards.lastElementChild.querySelector('.c6-nm').select(); fb(box, 'Class 3 added! Name it <b>Orange</b>.', 'ok'); });
    on(w, '[data-up]', (b) => {
      const i = +b.dataset.up, nm = names();
      if (nm[i] !== FRUITS[i]) { sfx.wrong(); return fb(box, `Name this class <b>${Cap(FRUITS[i])}</b> first.`, 'no'); }
      if (n[i] >= 25) return fb(box, 'That is plenty for this class!');
      n[i] += 5; sfx.move(); draw();
      const three = nm.length === 3 && nm[2] === 'orange', all = three && n.every((x) => x >= 10);
      if (all && !has(0, 2)) { sfx.right(); t(0, 2); }
      if (all && balanced(n) && !has(0, 3)) { sfx.ok(); fb(box, 'All three classes are balanced. Now the AI will not prefer one fruit!', 'ok'); t(0, 3); }
      else if (all && !balanced(n)) fb(box, `Every class has 10+ pictures, but they are not balanced. Add more to the others!`, 'no');
      else fb(box, `${n[i]} ${FRUITS[i]} pictures.`);
    }); }

  // 2 · Train Model with 3 classes; pick the highest score; the tricky, unsure picture
  { const m = pane(1, 'train'), tp = m.querySelector('.ml-trainp'), st = m.querySelector('.ml-st'), b = m.querySelector('[data-train]');
    const done = () => { tp.classList.add('done'); st.textContent = 'Training Complete'; b.textContent = 'Train Again'; };
    if (has(1, 0)) done();
    on(m, '[data-train]', async () => {
      b.disabled = true; b.textContent = 'Training in progress…'; tp.classList.remove('done'); tp.classList.add('run'); sfx.move();
      for (let e = 10; e <= 50; e += 10) { st.textContent = `Training… round ${e} of 50`; await later(300); }
      tp.classList.replace('run', 'done'); b.disabled = false; done(); sfx.ok();
      fb(m, 'Training Complete! The line went up to 1.0: the AI learned all 3 fruits.', 'ok'); t(1, 0);
    }); }
  { const m = pane(1, 'pick'); let k = has(1, 1) ? PICKS.length : 0;
    const deal = () => {
      dots(m, k, PICKS.length); const done = k >= PICKS.length;
      m.querySelector('.c6-pp').innerHTML = done ? '' : PICKS[k][0]; m.querySelector('.c6-bw').innerHTML = done ? '' : bars3(PICKS[k][1], true).replace(/ class="ml-top"/, ' class=""');
      m.querySelector('.ml-job').textContent = done ? 'All 4 picked!' : 'Which class does the AI predict?';
    };
    deal();
    on(m, '[data-bar]', (b) => {
      const i = +b.dataset.bar, sc6 = PICKS[k][1], best = winner(sc6);
      if (i !== best) { sfx.wrong(); shake(b); return fb(m, `${Cap(FRUITS[i])} has ${sc6[i]}%. Which class has the <b>highest</b> score?`, 'no'); }
      k++; sfx.right(); fb(m, `${Cap(FRUITS[best])}: ${sc6[best]}% is the highest score, so the AI predicts ${Cap(FRUITS[best])}.${k === PICKS.length ? ' (It was a very pale orange! Close scores can be wrong.)' : ''}`, 'ok'); deal(); if (k === PICKS.length) t(1, 1);
    }); }
  { const m = pane(1, 'tricky'), right = TRICKY.map(([, s]) => gap2(s)).reduce((a, g, j, all) => (g < all[a] ? j : a), 0);
    if (has(1, 2)) m.querySelector(`[data-tr="${right}"]`).classList.add('found');
    on(m, '[data-tr]', (b) => {
      const j = +b.dataset.tr, s = TRICKY[j][1], best = winner(s);
      if (j !== right) { sfx.wrong(); shake(b); return fb(m, `${Cap(FRUITS[best])} has ${s[best]}%: the AI is very sure about this one. Find the scores that are <b>close</b>.`, 'no'); }
      b.classList.add('found'); sfx.right(); fb(m, 'Apple 56.3% and Orange 36.0% are close. The AI says "Apple", but it is a very pale orange: it may be wrong!', 'ok'); t(1, 2);
    }); }

  // 3 · read scores with the guide; the pizza always adds up to 100%
  { const m = pane(2, 'guide'); let k = has(2, 0) ? READS.length : 0;
    const deal = () => {
      dots(m, k, READS.length); const done = k >= READS.length;
      m.querySelector('.c6-gp').innerHTML = done ? '' : `${fruit(READS[k][0], k)}<small>${Cap(READS[k][0])}</small>`;
      m.querySelector('.ml-job').textContent = done ? 'All 5 read!' : `The AI is ${READS[k][1]}% sure it's ${READS[k][0] === 'apple' || READS[k][0] === 'orange' ? 'an' : 'a'} ${Cap(READS[k][0])}.`;
      m.querySelectorAll('[data-g]').forEach((b) => { b.disabled = done; });
    };
    deal();
    on(m, '[data-g]', (b) => {
      const pc = READS[k][1], want = guideRow(pc);
      if (+b.dataset.g !== want) { sfx.wrong(); shake(b); return fb(m, `Look at the score column: where does ${pc}% fit?`, 'no'); }
      k++; sfx.right(); fb(m, `${pc}%: ${GUIDE[want][1].toLowerCase()}. ${GUIDE[want][2]}!`, 'ok'); deal(); if (k === READS.length) t(2, 0);
    }); }
  { const m = pane(2, 'pizza'); let k = has(2, 1) ? PIZZA.length : 0;
    const deal = () => {
      dots(m, k, PIZZA.length); const done = k >= PIZZA.length, [sl, miss, opts] = PIZZA[Math.min(k, PIZZA.length - 1)];
      m.querySelector('.c6-pie').style.background = pie(sl, done ? -1 : miss);
      m.querySelector('.c6-leg').innerHTML = FRUITS.map((f, i) => `<li><i style="background:${COL[i]}"></i>${Cap(f)}: <b>${!done && i === miss ? '?' : `${sl[i]}%`}</b></li>`).join('');
      m.querySelector('.ml-job').textContent = done ? 'The whole pizza is always shared!' : `Which slice is missing? ${Cap(FRUITS[miss])} gets…`;
      m.querySelector('.c6-po').innerHTML = done ? '' : opts.map((v) => btn(`data-po="${v}"`, `${v}%`, '')).join('');
    };
    deal();
    on(m, '[data-po]', (b) => {
      const [sl, miss] = PIZZA[k];
      if (+b.dataset.po !== sl[miss]) { sfx.wrong(); shake(b); return fb(m, 'Add up all the slices: together they must make <b>100%</b>.', 'no'); }
      k++; sfx.right(); fb(m, `${sl.join('% + ')}% = 100%. Nothing left over!`, 'ok'); deal(); if (k === PIZZA.length) t(2, 1);
    }); }

  // 4 · the Fruit Sorter: bowls go to their x; fill the fruit's program; play with the green flag and Space
  { const m = pane(3, 'bowls'), st = m.querySelector('.c6-bst'); let k = has(3, 0) ? 3 : 0;
    const deal = () => {
      dots(m, k, 3); const done = k >= 3, f = FRUITS[Math.min(k, 2)];
      st.innerHTML = FRUITS.slice(0, k).length ? bowls() : ''; st.querySelectorAll('[data-bowl]').forEach((x, j) => { x.hidden = j >= k; });
      m.querySelector('.ml-job').textContent = done ? 'All 3 bowls are in place!' : `Code for the ${Cap(f)} bowl:`;
      m.querySelector('.c6-bs').innerHTML = done ? '' : `<div class="c4-stack">${sb(['events', 'hat', 'when ⚑ clicked'])}${sb(['motion', 's', 'go to x: (?) y: (-125)'])}</div>`;
      m.querySelector('.c6-bx').hidden = done; m.querySelectorAll('[data-row]').forEach((r) => r.classList.toggle('on', !done && r.dataset.row === f));
    };
    deal();
    on(m, '[data-bx]', (b) => {
      const f = FRUITS[k];
      if (+b.dataset.bx !== BOWLS[f][0]) { sfx.wrong(); shake(b); return fb(m, `Find the <b>${Cap(f)} bowl</b> row in the table: what is its x?`, 'no'); }
      k++; sfx.right(); deal(); fb(m, `The ${Cap(f)} bowl goes to x: ${BOWLS[f][0]}, y: -125.`, 'ok'); if (k === 3) t(3, 0);
    }); }
  { const m = pane(3, 'code'), main = m.querySelector('.c6-main'), got = new Set();
    [1, 2, 3].forEach((g) => { if (has(3, g)) { got.add(`c${g}`); got.add(`x${g}`); } });
    let open = null;
    const next = () => GAPS6.find(([g]) => !got.has(g))?.[0];
    const gap = (g, inner) => `<span role="button" tabindex="0" class="c4-hole${got.has(g) ? ' full' : ''}${g === next() ? ' now' : ''}" data-hole="${g}" aria-label="${got.has(g) ? 'Take out this block' : 'An empty gap'}">${got.has(g) ? inner() : ''}</span>`;
    const ifb = (n) => {
      const f = FRUITS[n - 1], cond = sb(['operators', 'bool', `${mb('rep', `recognise image ${mb('rep', 'costume image', true)} (label)`)} = ${gap(`c${n}`, () => mb('rep', Cap(f)))}`]);
      const shown = (open ?? +((next() || 'c3')[1])) === n;
      return `<div class="sb c${shown ? '' : ' c6-shut'}" style="${kv('control')}" data-if="${n}"><div class="sb-top">if ${cond} then</div><div class="sb-in">${shown ? sb(['looks', 's', 'set size to (40) %']) + sb(['looks', 's', `say (${Cap(f)}) for (2) seconds`])
        + sb(['motion', 's', `glide (1) secs to x: ${gap(`x${n}`, () => `<span class="c6-num">${BOWLS[f][0]}</span>`)} y: (${GLIDE_Y[f]})`]) : ''}</div><div class="sb-bot"></div></div>`;
    };
    const draw = () => { main.innerHTML = `<div class="c4-stack">${sb(['events', 'hat', 'when ⚑ clicked'])}<div class="sb c cap" style="${kv('control')}"><div class="sb-top">forever</div><div class="sb-in">${ifb(1)}${ifb(2)}${ifb(3)}</div><div class="sb-bot"></div></div></div>`; };
    draw();
    on(m, '[data-pb]', (b) => {
      const g = next(); if (!g) return fb(m, 'Every gap is filled! Go to <b>Play</b>.', 'ok');
      open = null; const want = GAPS6.find(([x]) => x === g)[1];
      if (b.dataset.pb !== want) { sfx.wrong(); shake(b); draw(); return fb(m, gapHint6(g, b.dataset.pb), 'no'); }
      got.add(g); sfx.right(); draw();
      const n = +g[1];
      if (g[0] === 'x') { t(3, n); fb(m, n < 3 ? `The ${Cap(FRUITS[n - 1])} check is done! Next: ${Cap(FRUITS[n])}.` : 'The whole program is ready. Go to <b>Play</b>!', 'ok'); }
      else fb(m, `Now: where does the ${Cap(FRUITS[n - 1])} glide to? Its bowl's x.`, 'ok');
    });
    on(m, '[data-if]', (b, _, e) => {
      const h = e.target.closest('[data-hole]');
      if (h) { const g = h.dataset.hole; if (!got.has(g)) return; got.delete(g); if (g[0] === 'c') got.delete(`x${g[1]}`); open = null; sfx.move(); draw(); return fb(m, 'Block taken out. Fill the glowing gap again.'); }
      if (b.classList.contains('c6-shut')) { open = +b.dataset.if; sfx.move(); draw(); }
    });
    m.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.matches('[data-hole]')) e.target.click(); }); }
  { const m = pane(3, 'play'), fr = m.querySelector('.c6-fruit'), fs = fr.querySelector('.c6-fs'), bub = fr.querySelector('.c4-say'), sees = m.querySelector('.c4-sees'), seen = new Set(has(3, 4) ? FRUITS : []);
    let cur = 0, run = 0, going = false;
    const place = (x, y, size) => { Object.assign(fr.style, { left: sx(x), top: sy(y) }); fr.style.setProperty('--sz', size); };
    const cos = () => { fs.innerHTML = fruit(FRUITS[cur % 3], 1); };
    cos(); place(-7, 128, 1);
    const go = async () => {
      const my = ++run, f = FRUITS[cur % 3]; sees.innerHTML = `recognise image (costume image) (label) = <b>${Cap(f)}</b>`;
      fr.style.setProperty('--sz', .4); bub.textContent = Cap(f); bub.hidden = false; sfx.ping(); await later(1100); if (my !== run || !m.isConnected) return;
      bub.hidden = true; place(BOWLS[f][0], GLIDE_Y[f], .4); seen.add(f); await later(1000); if (my !== run) return;
      if (seen.size === 3 && !has(3, 4)) { sfx.levelup(); fb(m, 'Apple, banana and orange: every fruit in the right bowl!', 'ok'); t(3, 4); }
    };
    on(m, '[data-flag]', () => {
      if (![0, 1, 2, 3].every((g) => has(3, g))) { sfx.wrong(); return fb(m, `Finish the code first: go to <b>${has(3, 0) ? 'Code the fruit' : 'Code the bowls'}</b>.`, 'no'); }
      run++; going = true; sfx.play(); place(-7, 128, 1); fb(m, 'Running! Press <b>Space</b> to switch to the next fruit.', 'ok'); setTimeout(go, 400);
    });
    on(m, '[data-space]', () => { cur++; cos(); sfx.move(); if (going) go(); else fb(m, 'Next costume! Click the green flag to start sorting.'); });
    document.addEventListener('keydown', (e) => {
      if (e.key !== ' ' || !m.isConnected || !m.offsetParent || e.target.closest('input, textarea, button')) return;
      e.preventDefault(); m.querySelector('[data-space]').click();
    }); }

  start();
  return [];
}
