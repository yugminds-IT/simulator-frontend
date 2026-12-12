// AI & ML · Chapter 5 of the Robo Coders book, "Good Data, Better AI": why an AI needs many different examples
// (the little sister who saw one cat), the 4 things that make pictures different, 3 badly trained AIs,
// more examples = a smarter AI, and re-training: test, find mistakes, add better data, train again, test again.
import { IC, quizGoals } from './scratch-chapter.js';
import { svg, cat, dog, pic, face, ME, FRIEND, btn, aiChapter, DOG_FUR } from './ai-common.js';
import { ic } from './ai-ch2.js';
import { sfx } from './sfx.js';

export const AI_CH5_ID = 'ai-ch5';

// --- pictures ---
const ORANGE = '#fb923c', BLACK = '#1f2937', GREY = '#9ca3af', WHITE = '#f5f5f4';
const head = (x, y, fur) => {
  const e = fur === BLACK ? '#fde047' : '#0a1f4d';
  return `<path d="M${x - 12} ${y - 3}l-2-15 12 8z" fill="${fur}"/><path d="M${x + 12} ${y - 3}l2-15-12 8z" fill="${fur}"/><circle cx="${x}" cy="${y}" r="13" fill="${fur}"/>
    <circle cx="${x - 5}" cy="${y - 1}" r="2.2" fill="${e}" stroke="none"/><circle cx="${x + 5}" cy="${y - 1}" r="2.2" fill="${e}" stroke="none"/><path d="M${x - 2.5} ${y + 4}h5l-2.5 2.5z" fill="#f472b6" stroke-width="1.5"/>`;
};
const tail = (d, fur) => `<path d="${d}" fill="none" stroke-width="9"/><path d="${d}" fill="none" stroke="${fur}" stroke-width="4"/>`;
/** a whole cat, sitting (the book's teaching picture) or standing up */
export const kitty = (fur = ORANGE, pose = 'sit') => svg(pose === 'sit'
  ? `${tail('M60 70c16 0 18-14 10-20', fur)}<ellipse cx="48" cy="56" rx="16" ry="19" fill="${fur}"/><ellipse cx="42" cy="74" rx="5" ry="3" fill="${fur}"/><ellipse cx="54" cy="74" rx="5" ry="3" fill="${fur}"/>${head(48, 27, fur)}`
  : `${tail('M74 40c10-4 12-16 6-24', fur)}${[28, 38, 60, 70].map((x) => `<rect x="${x - 3.5}" y="44" width="7" height="27" rx="3" fill="${fur}"/>`).join('')}<ellipse cx="50" cy="44" rx="25" ry="12" fill="${fur}"/>${head(24, 32, fur)}`, '0 0 96 80');
/** a photo: art on a background, in some light, from some angle */
const frame = (art, { ang = 'front', lt = 'normal', bg = 'white' } = {}, cls = '') => `<span class="c5-pic bg-${bg} lt-${lt} an-${ang} ${cls}"><span>${art}</span></span>`;
/** a photo of a whole cat. o: { fur, pose, ang, lt, bg } */
const shot = (o = {}) => frame(kitty(o.fur, o.pose), o);
const mini = (art, o) => frame(art, o, 'c5-mini');

// --- step 1: the little sister learns from one picture ---
/** [test, the picture, what she says, is she right?] (the book) */
export const TEST1 = [['Black cat', { fur: BLACK }, 'No! That\'s not orange!', false], ['Cat standing up', { pose: 'stand' }, 'No! It\'s not sitting!', false],
  ['Cat in the garden', { bg: 'outdoor' }, 'No! Wrong background!', false], ['Orange cat sitting down', {}, 'Yes! That\'s a cat!', true]];
/** the AI trained only on orange cats, sitting, on white: [new picture, does it say Cat?, why] */
export const PRED = [[{ fur: GREY }, false, 'Trained with only orange cats → it can recognise only orange cats.'], [{}, true, 'Orange, sitting, on white: exactly like its training pictures!'],
  [{ pose: 'stand' }, false, 'Trained with only cats sitting → it can recognise only sitting cats.'], [{ bg: 'room' }, false, 'Trained with only a white background → it can recognise only white background cats.']];

// --- step 2: the 4 things that make pictures different ---
/** [key, name, options [value, label], why it helps (the book)] */
export const ROWS = [['ang', 'Angles', [['front', 'Front'], ['side', 'Side'], ['top', 'Top'], ['close', 'Close-up'], ['far', 'Far away']], 'front, side, top and close-up views help the AI recognise it from any direction.'],
  ['lt', 'Lighting', [['bright', 'Bright'], ['normal', 'Normal'], ['dark', 'Dark']], 'bright, normal and low light help the AI work in real-world conditions.'],
  ['bg', 'Backgrounds', [['white', 'White'], ['room', 'Room'], ['outdoor', 'Outdoor'], ['wall', 'Wall']], 'plain, indoor and outdoor settings help the AI focus on the object, not the background.'],
  ['fur', 'Appearances', [[ORANGE, 'Orange'], [BLACK, 'Black'], [GREY, 'Grey'], [WHITE, 'White']], 'different colours, sizes and types help the AI learn all the variations.']];
/** [what is different, picture A, picture B] */
export const SPOT = [['lt', {}, { lt: 'dark' }], ['ang', {}, { ang: 'side' }], ['bg', { fur: BLACK }, { fur: BLACK, bg: 'outdoor' }], ['fur', {}, { fur: GREY }],
  ['ang', { bg: 'room' }, { bg: 'room', ang: 'close' }], ['bg', { lt: 'bright' }, { lt: 'bright', bg: 'wall' }]];

// --- step 3: three badly trained AIs (the book's examples). Each has exactly one problem ---
const VAR = [{ bg: 'room' }, { bg: 'outdoor', ang: 'side' }, { ang: 'close' }, { bg: 'wall' }, { ang: 'top' }];
const cats5 = (os) => [ORANGE, GREY, BLACK, WHITE, '#c2410c'].map((f, j) => mini(cat(f), os[j]));
const dogs5 = (os) => [0, 1, 2, 4, 5].map((d, j) => mini(dog(...DOG_FUR[d]), os[j]));
const more = '<span class="c5-more">+5</span>';
export const WHY = [['few', 'Too few pictures'], ['bg', 'Same background'], ['angle', 'Same angle']];
/** train: [class, note, pictures]; tests: [show, picture, AI says, right?, what the AI thinks] */
export const BAD = {
  few: { train: [['Cat', '3 pictures', [ORANGE, '#f97316', '#fdba74'].map((f, j) => mini(cat(f), VAR[j]))], ['Dog', '3 pictures', [0, 1, 2].map((j) => mini(dog('#fcd34d', '#b45309'), VAR[j + 2]))]],
    tests: [['Black cat', frame(cat(BLACK)), 'Dog!', false, 'Black? All my cats were orange… Dog!'], ['White dog', frame(dog(WHITE, '#d6d3d1')), 'Cat!', false, 'White? All my dogs were golden… Cat!'],
      ['Orange cat', frame(cat(ORANGE)), 'Cat!', true, 'Orange, like my cats! Cat! (Lucky!)']],
    result: '<b>Result:</b> this AI only works 30% of the time.', found: 'Too few pictures, all the same colour! The AI <b>memorised</b> them instead of learning. This is called <b>overfitting</b>.' },
  bg: { train: [['Cat', '10 pictures', cats5([{}, { ang: 'side' }, { ang: 'close' }, { ang: 'top' }, { lt: 'dark' }]).join('') + more], ['Dog', '10 pictures', dogs5([{ ang: 'side' }, {}, { ang: 'close' }, { lt: 'bright' }, { ang: 'top' }]).join('') + more]],
    tests: [['Cat on a sofa', frame(cat(GREY), { bg: 'room' }), 'Dog!', false, 'Hmm… all my cats AND dogs were on white. The background isn\'t helping me. I\'ll guess… Dog!'],
      ['Dog in the park', frame(dog(...DOG_FUR[0]), { bg: 'outdoor' }), 'Cat!', false, 'No white background… I\'ll just guess randomly. Cat!']],
    result: '<b>Result:</b> the AI gets confused, because all its pictures look too similar.', found: 'Same background! The AI ignored the real features and learned <b>useless clues</b>.' },
  angle: { train: [['Cat', '10 pictures', cats5([{}, { bg: 'room' }, { bg: 'outdoor' }, { lt: 'bright' }, { bg: 'wall' }]).join('') + more], ['Dog', '10 pictures', dogs5([{ bg: 'outdoor' }, {}, { bg: 'room' }, { bg: 'wall' }, { lt: 'dark' }]).join('') + more]],
    tests: [['Cat from the side', frame(cat('#78716c'), { ang: 'side', bg: 'room' }), 'Dog!', false, 'This doesn\'t look like any of my training pictures! I\'ll make a random guess… Dog!']],
    result: '<b>Result:</b> the AI fails with any slightly different picture.', found: 'Same angle! Every picture faced the front, so a side view fooled it.' },
};
BAD.few.train.forEach((c) => { c[2] = c[2].join(''); });

// --- step 4: more examples = a smarter AI (the book's table) ---
/** [from, how smart, what can go wrong, colour, examples, tests right out of 10] */
export const TABLE = [[1, 'Weak', 'Fails most of the time', '#dc2626', '1–3', 3], [5, 'Getting better', 'Fails with unusual pictures', '#f59e0b', '5–7', 6],
  [10, 'Good', 'Works most of the time', '#16a34a', '10–12', 8], [15, 'Great', 'Works almost always', '#0d9488', '15–20', 9], [20, 'Expert!', 'Handles tricky cases too!', '#1d4ed8', '20+', 10]];
export const lvl = (n) => TABLE.reduce((a, [from], i) => (n >= from ? i : a), 0);
/** 10 test pictures, easy first, tricky last */
const HARD = [frame(cat(ORANGE)), frame(dog(...DOG_FUR[0])), frame(cat(GREY)), frame(dog(...DOG_FUR[1])), frame(cat(WHITE), { bg: 'room' }), frame(dog(...DOG_FUR[2]), { bg: 'outdoor' }),
  frame(cat(BLACK), { ang: 'side' }), frame(dog(...DOG_FUR[3]), { lt: 'dark' }), frame(cat('#c2410c'), { ang: 'close', bg: 'wall' }), frame(dog(...DOG_FUR[5]), { ang: 'far', bg: 'outdoor' })];
const KIDS = [ME, FRIEND, { skin: '#8d5524', hair: '#7c2d12' }];
const STUDENTS = [['Student A', '1 chapter', 'Can only answer questions from that chapter'], ['Student B', '5 chapters', 'Can answer more questions'], ['Student C', 'the whole book', 'Can answer almost any question']];
/** [the AI, which student, what it can do] */
export const STUDY = [['An AI trained on 3 cat pictures', 0, 'It only recognises those exact 3 types of cats.'], ['An AI trained on 20 different cat pictures', 2, 'It recognises almost any cat.'],
  ['An AI trained on 10 cat pictures', 1, 'It recognises many types of cats.']];

// --- step 5: re-train (the book's 5 steps) ---
/** [test, picture, AI says]: 7 of 10 right */
export const T5 = [['Cat 1', frame(cat(ORANGE)), 'Cat'], ['Cat 2', frame(cat(BLACK)), 'Dog'], ['Cat 3', frame(cat(GREY)), 'Cat'], ['Dog 1', frame(dog(...DOG_FUR[0])), 'Dog'],
  ['Dog 2', frame(dog(...DOG_FUR[3]), { ang: 'far' }), 'Cat'], ['Cat 4', frame(cat(WHITE)), 'Cat'], ['Cat 5', frame(cat(BLACK), { ang: 'side' }), 'Dog'], ['Dog 3', frame(dog(...DOG_FUR[2])), 'Dog'],
  ['Dog 4', frame(dog(...DOG_FUR[1])), 'Dog'], ['Cat 6', frame(cat('#c2410c')), 'Cat']];
export const MISS = T5.flatMap(([n, , says], j) => (n.startsWith(says) ? [] : [j]));
const NOTE = { 1: 'A black cat: the AI confused it with a dog.', 4: 'A small dog: the AI confused it with a cat.', 6: 'A black cat from the side: confused with a dog.' };
const th = (art, style = '') => `<i style="${style}">${art}</i>`;
/** [key, class, how many, label, does it help?, thumbnail] */
export const PACKS = [['black', 'cat', 5, '5 black cats', true, th(cat(BLACK))], ['side', 'cat', 3, '3 cats from the side', true, th(cat(GREY), '--pz: perspective(60px) rotateY(50deg)')],
  ['orange', 'cat', 5, '5 more orange cats', false, th(cat(ORANGE))], ['small', 'dog', 5, '5 small dogs', true, th(dog(...DOG_FUR[3]), '--pz: scale(.55)')],
  ['dark', 'dog', 3, '3 dogs in dark lighting', true, th(dog(...DOG_FUR[0]), 'filter: brightness(.45)')]];
const GOOD = PACKS.filter((x) => x[4]).map(([k]) => k);

// the quiz: the book's worksheet
const QUIZ = [
  { title: 'Fill in the blanks', kind: 'blank', qs: [
    { q: 'If you train your AI with only orange cats, it will likely fail to recognise a ___ cat.', a: 'black' },
    { q: 'Training your AI with too few or too similar pictures is called ___ training data.', a: 'poor' },
    { q: 'The four things that make training pictures different are Angles, Lighting, Backgrounds, and ___.', a: 'Appearances' },
    { q: 'When the AI memorises training images instead of truly learning, it is called ___.', a: 'overfitting' },
    { q: 'To re-train your model, click "___ Model" again after adding more pictures.', a: 'Train' }] },
  { title: 'Choose the correct answer', kind: 'mcq', qs: [
    { q: 'Which of these is the BEST set of training pictures for a cat AI?', opts: ['3 pictures, all orange cats on a white background', '15 varied pictures with different colours, angles and backgrounds', '10 pictures, all the same cat from the front', '5 blurry pictures of cats'], a: 1, why: 'Many different pictures teach the AI the most.' },
    { q: 'What happens if ALL your training pictures have the same white background?', opts: ['The AI learns perfectly', 'The AI ignores real features and learns useless clues', 'The AI gets faster', 'The AI learns more classes'], a: 1, why: 'The background does not help it tell cats from dogs.' },
    { q: 'Using 20+ diverse images per class makes your AI:', opts: ['Weak', 'Getting better', 'Expert level: handles tricky cases too', 'Confused'], a: 2, why: '20+ varied examples: Expert!' },
    { q: 'If your AI keeps confusing bananas with oranges, what should you do?', opts: ['Delete the project and start over', 'Add more varied banana and orange pictures and re-train', 'Change the project name', 'Use fewer images'], a: 1, why: 'Fix mistakes by adding more examples of what the AI confuses.' },
    { q: 'Why does more training data help the AI?', opts: ['It makes the computer faster', 'It lets the AI see more patterns and handle new situations', 'It deletes old mistakes', 'It connects the AI to the internet'], a: 1, why: 'More examples, more patterns learned.' }] },
];
export const AI_CH5_STEPS = [
  { name: 'Why many examples?', hint: 'Teach with one picture, then test', goals: ['Teach with one picture', 'Test her with 4 pictures', 'Predict what the AI recognises'], ic: ic.ai },
  { name: 'The 4 things', hint: 'Angles, lighting, backgrounds, appearances', goals: ['Try different angles', 'Try different lighting', 'Try different backgrounds', 'Try different appearances', 'Spot the difference 6 times'], ic: ic.images },
  { name: 'Poor training data', hint: 'Test 3 badly trained AIs and find what went wrong', goals: ['Example 1: find what went wrong', 'Example 2: find what went wrong', 'Example 3: find what went wrong'], ic: ic.webcam },
  { name: 'More examples, smarter AI', hint: 'Slide from weak to expert, then study for a test', goals: ['See a weak AI', 'See a good AI', 'See an expert AI', 'Match 3 AIs to students'], ic: ic.upload },
  { name: 'Re-train your model', hint: 'Test, find mistakes, add data, re-train, test again', goals: ['Test the AI: 70%', 'Find the 3 mistakes', 'Add better pictures', 'Re-train the model', 'Test again'], ic: 'M20 12a8 8 0 1 1-2.3-5.7M20 4v5h-5' },
  { name: 'Quiz', hint: 'Fill in the blanks, then choose the correct answers', goals: quizGoals(QUIZ), ic: IC.quiz },
];

const big = (t) => `<p class="ai-big"><b>Big idea</b>${t}</p>`;
const LEARN = [
  `<h2>Why we need many different examples</h2><p>Why does one AI work really well, while another keeps making mistakes? The answer is simple: <b>good data makes good AI</b>.</p>
    <p>Imagine teaching your little sister what a cat looks like, with only one picture: an orange cat, sitting down, on a white background. Then she says a black cat is "not orange!" She only learned ONE type of cat.</p>
    <p>Your AI does the same: if you only train with one type of picture, it only recognises that exact type. This is called <b>poor training data</b>.</p>${big('Good data makes good AI.')}
    <h4>In this chapter you will learn</h4><ul class="feat"><li>Why we need many different examples</li><li>What happens if we only train with one type of picture</li><li>More examples = a smarter AI</li><li>Re-training a model after adding more examples</li></ul>`,
  `<h2>The 4 things that make pictures different</h2><ul class="feat"><li><span><b>Angles:</b> front, side, back, top, close-up views.</span></li><li><span><b>Lighting:</b> bright, normal and low light.</span></li>
    <li><span><b>Backgrounds:</b> plain, indoor and outdoor.</span></li><li><span><b>Appearances:</b> different colours, sizes or types.</span></li></ul>${big('Ideal set: 10–15 varied pictures per class works well for training.')}`,
  `<h2>Training with one type of picture</h2><p>When training data is poor, the AI learns the wrong patterns.</p><ul class="feat"><li><span><b>Too few pictures:</b> the AI memorises instead of learning (overfitting). It fails on new cases.</span></li>
    <li><span><b>Same background:</b> the AI ignores the real features and learns useless clues.</span></li><li><span><b>Same angle:</b> the AI fails with any slightly different picture.</span></li></ul>${big('Different pictures teach the AI what really matters.')}`,
  `<h2>More examples = a smarter AI</h2><table class="c5-tbl"><tr><th>Examples</th><th>How smart</th><th>What can go wrong</th></tr>${TABLE.map(([, s, w, , n]) => `<tr><td>${n}</td><td>${s}</td><td>${w}</td></tr>`).join('')}</table>
    <p>It is like studying for a test: a student who studied the whole book can answer almost any question.</p>${big('More, different examples: the AI sees more patterns and handles new situations.')}`,
  `<h2>Re-training a model</h2><p>You can improve your AI anytime! If it makes mistakes, add more pictures and re-train.</p><ol class="ai-steps"><li><b>Test the AI first</b> with new pictures: 10 tests, 7 correct = 70% accuracy.</li>
    <li><b>Find the mistakes:</b> black cats, small dogs.</li><li><b>Add better data:</b> more pictures of the confusing cases.</li><li><b>Re-train:</b> click Train Model again. It learns from all the pictures, old and new.</li><li><b>Test again</b> and check the accuracy improves.</li></ol>
    ${big('Fix mistakes by adding more examples of what the AI confuses.')}`,
  '<h2>Quick quiz</h2><p>The worksheet: fill in the blanks, then choose the correct answers. Get them all right to finish the chapter and earn 100 XP.</p>',
];
const REAL = [
  'Make a project with only orange cat pictures in the Cat class. Train it, then test it with a black cat.',
  'Take pictures of a toy from the front, side and top, in bright and dark light, on different backgrounds.',
  'Train with only 3 pictures per class, then test with new pictures and count the mistakes.',
  'Add pictures until each class has 10, then 20. Train and test after each step.',
  'Test with 10 new pictures, find the mistakes, add pictures like them, click Train Model again and test again.',
  null,
];
const WORDS = [['Training data', 'The example pictures the AI learns from'], ['Poor training data', 'Too few, or too similar, pictures'], ['Variety', 'Pictures that are different from each other'],
  ['Angle', 'Where you see it from: front, side, top, close-up'], ['Lighting', 'How bright or dark the picture is'], ['Background', 'What is behind the object'], ['Appearance', 'The colour, size or type of the object'],
  ['Overfitting', 'When the AI memorises its pictures instead of truly learning'], ['Useless clues', 'Things, like the background, that do not tell cats from dogs'], ['Accuracy', 'How many tests it gets right: 7 out of 10 = 70%'],
  ['Re-train', 'Click Train Model again, so the AI learns from old and new pictures'], ['Test pictures', 'New pictures the AI has never seen, to check it']];

const MISSIONS = [
  [['sister', 'Think about this', 'Imagine teaching your little sister what a cat looks like. Show her <b>one</b> picture, then test her!', [0, 1], 'she only learned <b>ONE type</b> of cat, so every different cat confused her.'],
    ['same', 'Your AI does the same', 'This AI was trained with only orange cats, sitting, on white. Will it say "Cat"?', [2], 'if you only train with one type of picture, your AI only recognises that exact type. This is called <b>poor training data</b>.']],
  [['vary', 'The 4 things', 'Change the picture! Try every <b>angle</b>, <b>lighting</b>, <b>background</b> and <b>appearance</b>.', [0, 1, 2, 3], 'a smart AI needs variety in 4 things: angles, lighting, backgrounds and appearances. 10–15 varied pictures per class works well.'],
    ['spot', 'Spot the difference', 'What is different between these two pictures?', [4], 'two photos of the same cat can look very different. Your AI must learn them all.']],
  WHY.map(([k], g) => [k, `Example ${g + 1}`, `This AI was badly trained. Look at its pictures, test it with new pictures, then say <b>what went wrong</b>.`, [g],
    ['too few pictures: the AI <b>memorises</b> them instead of learning. This is called <b>overfitting</b>.', 'all the same background: the AI ignores the real features and learns <b>useless clues</b>.', 'all the same angle: the AI fails with any slightly different picture.'][g]]),
  [['grow', 'More examples', 'Slide to give the AI more examples. Watch how its 10 test pictures go!', [0, 1, 2], '<b>more examples = a smarter AI</b>. 20+ varied examples handle even the tricky pictures.'],
    ['study', 'Study for a test', 'Think of it like studying for a test. Which student is each AI like?', [3], 'an AI trained on more, different pictures is like a student who studied the whole book.']],
  [['test', 'Test, find mistakes', 'Step 1: test the AI with 10 new pictures. Step 2: find what it gets wrong.', [0, 1], 'test first, then find the mistakes. This AI is confused by black cats and small dogs.'],
    ['fix', 'Add data, re-train', 'Step 3: add more pictures of what the AI got wrong. Step 4: click <b>Train Model</b> again. Step 5: test again!', [2, 3, 4], 'fix mistakes by adding examples of what the AI confuses, then <b>re-train</b>. It learns from ALL the pictures, old and new.']],
];

const fbp = '<p class="ch-fb" aria-live="polite"></p>';
const tile = (attrs, art, n) => `<button type="button" class="c5-tp" ${attrs}>${art}<small>${n}</small><em></em></button>`;
const ACTS = [{
  sister: `<div class="c5-sis"><div class="c5-one"><small>The one picture you show her</small>${shot()}${btn('data-teach', 'Teach her: "This is a cat!"', 'amber')}</div>
    <div class="c5-her"><span class="c5-bub" hidden></span><div class="c5-face">${face(FRIEND)}</div><small>Your little sister</small></div>
    <div class="c5-t1">${TEST1.map(([n, o], j) => tile(`data-t1="${j}" disabled`, shot(o), `Test ${j + 1}: ${n}`)).join('')}</div></div>${fbp}`,
  same: `<div class="c5-same"><div class="c5-trained"><small>You trained with:</small><div>${[ORANGE, '#f97316', '#fdba74'].map((fur) => shot({ fur })).join('')}</div></div>
    <div class="c5-q"><small>A new picture</small><div class="c5-qp"></div><p class="ml-job"></p><p class="ai-n"></p><div class="acts c5-yn">${btn('data-yn="1"', 'Yes: "Cat!"', '')}${btn('data-yn="0"', 'No, it won\'t', '')}</div></div></div>${fbp}`,
}, {
  vary: `<div class="c5-vary"><div class="c5-big"></div><div class="c5-rows">${ROWS.map(([k, n, opts]) => `<div class="c5-row" data-row="${k}"><b>${n}</b>${opts.map(([v, l]) => `<button type="button" class="c5-chip" data-v="${v}" aria-pressed="false">${l}</button>`).join('')}</div>`).join('')}
    <p class="c5-tip">Tap the buttons to change the photo.</p></div></div><div class="c5-set"></div>${fbp}`,
  spot: `<div class="c5-spot"><div class="c5-pair"></div><p class="ml-job"></p><p class="ai-n"></p><div class="acts c5-spot-b">${ROWS.map(([k, n]) => btn(`data-spot="${k}"`, n, '')).join('')}</div></div>${fbp}`,
}, Object.fromEntries(WHY.map(([k]) => [k, `<div class="c5-bad"><div class="c5-train"><small>Its training pictures</small>${BAD[k].train.map(([n, note, arts]) => `<div class="c5-cls"><b>${n} class</b><span>${note}</span><div>${arts}</div></div>`).join('')}</div>
  <div class="c5-res"><small>Test it with new pictures</small><div class="c5-bts">${BAD[k].tests.map(([n, art], j) => tile(`data-bt="${j}"`, art, `Show: ${n}`)).join('')}</div><p class="c5-think" hidden></p></div></div>
  <div class="c5-why" hidden><b>What went wrong?</b>${WHY.map(([w, l]) => btn(`data-why="${w}"`, l, '')).join('')}</div>${fbp}`])), {
  grow: `<div class="c5-grow"><div class="c5-gl"><label class="ml-rl">Examples in each class: <b class="ml-mn c5-n">1</b><input type="range" class="ml-range c5-range" min="1" max="25" value="1" aria-label="Examples in each class"></label>
    <div class="ml-q"><small>How smart your AI is</small><span><i></i></span><b></b></div><p class="c5-wrong"></p></div>
    <div class="c5-strip">${HARD.map((a) => `<span class="c5-tp">${a}<em></em></span>`).join('')}</div><ul class="ml-lv">${TABLE.map((r) => `<li>${r[4]}<br>${r[1]}</li>`).join('')}</ul></div>${fbp}`,
  study: `<div class="c5-study"><p class="ml-job"></p><p class="ai-n"></p><div class="c5-studs">${STUDENTS.map(([n, did, can], j) => `<button type="button" data-st="${j}">${face(KIDS[j])}<b>${n}</b><small>Studied ${did}</small><small>${can}</small></button>`).join('')}</div></div>${fbp}`,
}, {
  test: `<div class="c5-t5"><div class="c5-strip">${T5.map(([n, art], j) => tile(`data-t5="${j}" disabled`, art, n)).join('')}</div><div class="acts">${btn('data-run5', 'Test with 10 new pictures', 'amber')}</div><p class="c5-score" aria-live="polite"></p></div>${fbp}`,
  fix: `<div class="c5-fix"><div class="c5-cards">${['Cat', 'Dog'].map((n, i) => `<section class="ml-class" data-c="${i}"><header><b>${n}</b><span class="c5-cnt"><b>10</b> pictures</span></header><div class="ml-thumbs"></div></section>`).join('')}</div>
    <div class="c5-packs">${PACKS.map(([k, , , l]) => btn(`data-pack="${k}"`, `+ ${l}`, '')).join('')}</div><div class="acts">${btn('data-train5 disabled', 'Train Model', 'amber')}${btn('data-again disabled', 'Test again', '')}</div>
    <div class="c5-strip c5-after"></div><p class="c5-score" aria-live="polite"></p></div>${fbp}`,
}];

/** #/aiml/ch5. p: { done, store, finish(id), player(), book } */
export function renderAiChapter5(el, p) {
  const GLOW = [['[data-teach]', '[data-t1]:not(.done)', '.c5-yn'], ['[data-row="ang"]', '[data-row="lt"]', '[data-row="bg"]', '[data-row="fur"]', '.c5-spot-b'],
    WHY.map(([k]) => () => `[data-mp="${k}"] ${sc[2].querySelector(`[data-mp="${k}"] .c5-why`).hidden ? '[data-bt]:not(.done)' : '.c5-why'}`),
    ['.c5-range', '.c5-range', '.c5-range', '.c5-studs'], ['[data-run5]', '[data-mp="test"] .c5-strip', '.c5-packs', '[data-train5]', '[data-again]']];
  const ch = aiChapter(el, p, { id: AI_CH5_ID, num: 5, title: 'Good Data, Better AI', key: 'ai5:goals', steps: AI_CH5_STEPS, learn: LEARN, real: REAL, words: WORDS, quiz: QUIZ,
    doneText: 'You found out why an AI needs many different pictures, spotted badly trained AIs, and re-trained a model to make it smarter.',
    glow: (i, g) => { const s = GLOW[i]?.[g]; return typeof s === 'function' ? s() : s; } }, MISSIONS, ACTS);
  const { sc, has, t, on, fb, later, shake, start, pane, glow } = ch;
  const dots = (m, n, all) => { m.querySelector('.ai-n').innerHTML = Array.from({ length: all }, (_, k) => `<i class="${k < n ? 'got' : k === n ? 'now' : ''}"></i>`).join(''); };
  const mark = (b, ok, says) => { b.classList.add('done', ok ? 'yes' : 'no'); b.querySelector('em').textContent = says; };

  // 1 · the little sister: one picture, 4 tests; then the AI trained on one type of picture
  { const m = pane(0, 'sister'), bub = m.querySelector('.c5-bub'), tests = [...m.querySelectorAll('[data-t1]')], seen = new Set(has(0, 1) ? [0, 1, 2, 3] : []);
    const taught = () => { tests.forEach((b) => { b.disabled = false; }); m.querySelector('[data-teach]').disabled = true; };
    const res = (j) => mark(tests[j], TEST1[j][3], TEST1[j][3] ? 'Right!' : 'Wrong: it IS a cat');
    if (has(0, 0)) taught(); seen.forEach(res);
    const say = (text, mood = 'happy') => { m.querySelector('.c5-face').innerHTML = face({ ...FRIEND, mood }); bub.textContent = text; bub.hidden = false; };
    on(m, '[data-teach]', () => { taught(); sfx.ok(); say('A cat: orange, sitting down, on white. Got it!'); fb(m, 'She learned from <b>one</b> picture. Now test her: tap each test picture.', 'ok'); t(0, 0); });
    on(m, '[data-t1]', (b) => {
      const j = +b.dataset.t1, [n, , says, ok] = TEST1[j]; say(says, ok ? 'happy' : 'sad'); res(j); seen.add(j); if (ok) sfx.ok(); else sfx.move();
      fb(m, ok ? 'Right: it looks exactly like her one picture.' : `But it IS a cat! The ${n.toLowerCase()} confused her.`, ok ? 'ok' : 'no');
      if (seen.size === 4 && !has(0, 1)) { fb(m, 'She only learned <b>ONE type</b> of cat!', 'ok'); t(0, 1); } else glow(0);
    }); }
  { const m = pane(0, 'same'); let k = has(0, 2) ? PRED.length : 0;
    const deal = () => {
      dots(m, k, PRED.length); m.querySelector('.c5-yn').hidden = k >= PRED.length;
      m.querySelector('.c5-qp').innerHTML = k < PRED.length ? shot(PRED[k][0]) : ''; m.querySelector('.ml-job').textContent = k < PRED.length ? 'Will the AI say "Cat"?' : 'All 4 done!';
    };
    deal();
    on(m, '[data-yn]', (b) => {
      const [, yes, why] = PRED[k];
      if ((b.dataset.yn === '1') !== yes) { sfx.wrong(); shake(b); return fb(m, yes ? 'Look again: orange, sitting, on white. Just like its training pictures!' : 'Look again: is it <b>exactly</b> like the training pictures?', 'no'); }
      k++; sfx.right(); deal(); fb(m, k < PRED.length ? why : `${why} This is called <b>poor training data</b>.`, 'ok'); if (k === PRED.length) t(0, 2);
    }); }

  // 2 · change the photo in 4 ways; then spot what is different between two photos
  { const m = pane(1, 'vary'), cur = { fur: ORANGE, ang: 'front', lt: 'normal', bg: 'white' }, tried = Object.fromEntries(ROWS.map(([k]) => [k, new Set([cur[k]])])), made = [];
    ROWS.forEach(([k, , opts], g) => { if (has(1, g)) opts.forEach(([v]) => tried[k].add(v)); });
    const draw = () => {
      m.querySelector('.c5-big').innerHTML = shot(cur);
      ROWS.forEach(([k, , opts]) => { const r = m.querySelector(`[data-row="${k}"]`); r.querySelectorAll('[data-v]').forEach((b) => { b.setAttribute('aria-pressed', String(b.dataset.v === cur[k])); b.classList.toggle('seen', tried[k].has(b.dataset.v)); }); r.classList.toggle('done', opts.every(([v]) => tried[k].has(v))); });
      m.querySelector('.c5-set').innerHTML = made.length ? `<small>${made.length} different photos of one cat</small>${made.slice(-9).map(shot).join('')}` : '';
    };
    draw();
    on(m, '[data-v]', (b) => {
      const k = b.closest('[data-row]').dataset.row, g = ROWS.findIndex(([x]) => x === k), [, n, opts, tip] = ROWS[g];
      cur[k] = b.dataset.v; tried[k].add(cur[k]); made.push({ ...cur }); sfx.move(); draw(); m.querySelector('.c5-tip').innerHTML = `<b>${n}:</b> ${tip}`;
      if (opts.every(([v]) => tried[k].has(v)) && !has(1, g)) { sfx.right(); fb(m, `All the ${n.toLowerCase()} tried!`, 'ok'); t(1, g); }
    }); }
  { const m = pane(1, 'spot'); let k = has(1, 4) ? SPOT.length : 0;
    const deal = () => {
      dots(m, k, SPOT.length); m.querySelector('.c5-spot-b').hidden = k >= SPOT.length;
      m.querySelector('.c5-pair').innerHTML = k < SPOT.length ? shot(SPOT[k][1]) + shot(SPOT[k][2]) : ''; m.querySelector('.ml-job').textContent = k < SPOT.length ? 'What is different?' : 'All 6 spotted!';
    };
    deal();
    on(m, '[data-spot]', (b) => {
      const want = SPOT[k][0];
      if (b.dataset.spot !== want) { sfx.wrong(); shake(b); return fb(m, 'Look again: what changed between the two photos?', 'no'); }
      k++; sfx.right(); fb(m, `Yes: different <b>${ROWS.find(([x]) => x === want)[1].toLowerCase()}</b>!`, 'ok'); deal(); if (k === SPOT.length) t(1, 4);
    }); }

  // 3 · three badly trained AIs: test each, then say what went wrong
  WHY.forEach(([key], g) => {
    const m = pane(2, key), B = BAD[key], why = m.querySelector('.c5-why'), think = m.querySelector('.c5-think'), tested = new Set(has(2, g) ? B.tests.map((_, j) => j) : []);
    const res = (j) => mark(m.querySelector(`[data-bt="${j}"]`), B.tests[j][3], `AI says "${B.tests[j][2]}"`);
    tested.forEach(res);
    if (has(2, g)) { think.innerHTML = B.result; think.hidden = false; }
    on(m, '[data-bt]', (b) => {
      const j = +b.dataset.bt; res(j); tested.add(j); sfx.move(); think.textContent = `AI thinks: "${B.tests[j][4]}"`; think.hidden = false;
      if (tested.size === B.tests.length && !has(2, g)) { why.hidden = false; fb(m, 'Now: what went wrong with this AI\'s training pictures?'); }
      glow(2);
    });
    on(m, '[data-why]', (b) => {
      if (b.dataset.why !== key) { sfx.wrong(); shake(b); return fb(m, 'Look at its training pictures again. What is the same in all of them?', 'no'); }
      sfx.right(); why.hidden = true; think.innerHTML = B.result; fb(m, B.found, 'ok'); t(2, g);
    });
  });

  // 4 · slide from 1 to 25 examples: the 10 test pictures go from mostly wrong to all right; then the students
  { const m = pane(3, 'grow'), r = m.querySelector('.c5-range'), q = m.querySelector('.ml-q');
    const show = (moved) => {
      const n = +r.value, L = lvl(n), [, says, wrong, col, , ok] = TABLE[L];
      m.querySelector('.c5-n').textContent = n; q.style.setProperty('--acc', `${ok * 10}%`); q.style.setProperty('--qc', col); q.querySelector('b').textContent = says;
      m.querySelector('.c5-wrong').textContent = `${ok} of 10 test pictures right. ${wrong}${wrong.endsWith('!') ? '' : '.'}`;
      m.querySelectorAll('.c5-strip .c5-tp').forEach((x, j) => { x.classList.toggle('yes', j < ok); x.classList.toggle('no', j >= ok); });
      m.querySelectorAll('.ml-lv li').forEach((li, k) => li.classList.toggle('on', k === L));
      const g = [0, 2, 4].indexOf(L);
      if (moved && g >= 0 && !has(3, g)) { sfx.right(); fb(m, ['A weak AI: it fails most of the time.', 'A good AI: it works most of the time.', 'An expert AI: it even handles the tricky pictures!'][g], 'ok'); t(3, g); }
    };
    r.addEventListener('input', () => show(true)); show(false); }
  { const m = pane(3, 'study'); let k = has(3, 3) ? STUDY.length : 0;
    const deal = () => { dots(m, k, STUDY.length); m.querySelector('.ml-job').textContent = k < STUDY.length ? `${STUDY[k][0]}: which student is it like?` : 'All 3 matched!'; m.querySelectorAll('[data-st]').forEach((b) => { b.disabled = k >= STUDY.length; }); };
    deal();
    on(m, '[data-st]', (b) => {
      const [, want, can] = STUDY[k];
      if (+b.dataset.st !== want) { sfx.wrong(); shake(b); return fb(m, 'How many pictures did it learn from? More pictures is like more chapters.', 'no'); }
      k++; sfx.right(); fb(m, `Yes! ${can}`, 'ok'); deal(); if (k === STUDY.length) t(3, 3);
    }); }

  // 5 · re-train: test (7 of 10), find the 3 mistakes, add the right pictures, train again, test again (10 of 10)
  { const m = pane(4, 'test'), tiles = [...m.querySelectorAll('[data-t5]')], score = m.querySelector('.c5-score'), found = new Set(has(4, 1) ? MISS : []);
    const PROBLEM = '<b>The problem:</b> not enough black cat pictures, and not enough small dog pictures!';
    const reveal = (j) => { tiles[j].disabled = false; mark(tiles[j], !MISS.includes(j), `AI says "${T5[j][2]}"`); };
    const tested = () => { m.querySelector('[data-run5]').hidden = true; score.innerHTML = '<b>7 out of 10 correct = 70% accurate.</b> 70% is okay, but let\'s make it better!'; };
    if (has(4, 0)) { T5.forEach((_, j) => reveal(j)); tested(); }
    found.forEach((j) => tiles[j].classList.add('found')); if (has(4, 1)) score.innerHTML = PROBLEM;
    on(m, '[data-run5]', async (b) => {
      b.disabled = true; for (let j = 0; j < T5.length; j++) { reveal(j); sfx.move(); await later(160); }
      tested(); fb(m, 'Now find the mistakes: tap the pictures the AI got <b>wrong</b>.', 'ok'); t(4, 0);
    });
    on(m, '[data-t5]', (b) => {
      const j = +b.dataset.t5; if (found.has(j)) return;
      if (!MISS.includes(j)) { sfx.wrong(); shake(b); return fb(m, 'The AI got that one right. Find the ones with a red cross.', 'no'); }
      found.add(j); b.classList.add('found'); sfx.right(); fb(m, NOTE[j], 'ok');
      if (found.size === MISS.length && !has(4, 1)) { score.innerHTML = PROBLEM; t(4, 1); }
    }); }
  { const m = pane(4, 'fix'), added = new Set(has(4, 2) ? GOOD : []), tb = m.querySelector('[data-train5]'), ag = m.querySelector('[data-again]'), strip = m.querySelector('.c5-after'), score = m.querySelector('.c5-score');
    const draw = () => {
      ['cat', 'dog'].forEach((k, i) => {
        const extra = PACKS.filter(([x, c]) => added.has(x) && c === k), c = m.querySelector(`[data-c="${i}"]`);
        c.querySelector('.c5-cnt b').textContent = 10 + extra.reduce((s, x) => s + x[2], 0);
        c.querySelector('.ml-thumbs').innerHTML = Array.from({ length: 10 }, (_, j) => `<i>${pic(k, j)}</i>`).join('') + extra.map((x) => x[5].repeat(x[2])).join('');
      });
      const all = GOOD.every((x) => added.has(x));
      m.querySelectorAll('[data-pack]').forEach((b) => { b.disabled = added.has(b.dataset.pack); }); m.querySelector('.c5-packs').hidden = all;
      tb.disabled = !all || has(4, 3); if (has(4, 3)) tb.textContent = 'Training Complete'; ag.disabled = !has(4, 3) || has(4, 4);
    };
    const SCORE = '<b>10 out of 10 correct = 100%!</b> Much better results.', right = (x, j) => mark(x, true, `AI says "${T5[j][0].split(' ')[0]}"`);
    const again = () => { strip.innerHTML = T5.map(([n, art]) => tile('', art, n)).join(''); };
    draw(); if (has(4, 4)) { again(); [...strip.children].forEach(right); score.innerHTML = SCORE; }
    on(m, '[data-pack]', (b) => {
      const [k, , , l, good] = PACKS.find(([x]) => x === b.dataset.pack);
      if (!good) { sfx.wrong(); shake(b); return fb(m, 'The AI already knows orange cats! Add pictures of what it got <b>wrong</b>.', 'no'); }
      added.add(k); sfx.right(); draw();
      if (GOOD.every((x) => added.has(x))) { fb(m, 'New total: <b>18 pictures</b> in each class. Now click <b>Train Model</b> again!', 'ok'); t(4, 2); } else fb(m, `Added ${l}!`, 'ok');
    });
    on(m, '[data-train5]', async (b) => {
      b.disabled = true; for (let e = 1; e <= 5; e++) { b.textContent = `Training… ${e * 20}%`; sfx.move(); await later(260); }
      sfx.ok(); fb(m, 'The AI started fresh and learned from <b>all 36 pictures</b>, old and new. Now test it again!', 'ok'); t(4, 3); draw();
    });
    on(m, '[data-again]', async (b) => {
      b.disabled = true; again();
      for (const [j, x] of [...strip.children].entries()) { right(x, j); sfx.move(); await later(130); }
      score.innerHTML = SCORE; sfx.levelup(); fb(m, 'Black cats and small dogs too: 10 out of 10! Your AI got smarter.', 'ok'); t(4, 4);
    }); }

  start();
  return [];
}
