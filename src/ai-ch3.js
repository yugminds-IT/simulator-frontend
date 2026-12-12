// AI & ML · Chapter 3 of the Robo Coders book, "Training Your First AI": a new Images project, labels (classes/buckets),
// uploading and capturing training images, Train Model, and what happens inside the AI while it trains.
// Runs in the practice Machine Learning Environment from Chapter 2 (ai-ch2.js), with the real Studio one click away.
import { esc, icon, IC, quizGoals } from './scratch-chapter.js';
import { svg, cat, dog, pic, btn, loop, aiChapter, CAT_FUR, DOG_FUR } from './ai-common.js';
import { ic, win, popup, projectsView, sub, CHART, bars, kindOf } from './ai-ch2.js';
import { sfx } from './sfx.js';

export const AI_CH3_ID = 'ai-ch3';
const I = { pen: 'M4 20h4L19 9l-4-4L4 16zM13 7l4 4', bin: 'M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13', bolt: 'M13 3L5 14h6l-1 7 8-11h-6z',
  lock: 'M6 11h12v9H6zM8 11V8a4 4 0 0 1 8 0v3', cam: 'M4 8h4l2-3h4l2 3h4v11H4zM12 17a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z', folder: 'M3 6h6l2 2h10v11H3z' };

// the quiz: the book's worksheet
const QUIZ = [
  { title: 'Fill in the blanks', kind: 'blank', qs: [
    { q: 'When creating a new ML project, you must choose what type of ___ your model will learn from.', a: 'data' },
    { q: 'A label in Robo Coders Studio is just a name for a ___, like a folder.', a: 'category' },
    { q: 'You need at least ___ images per class for good AI learning.', a: '10' },
    { q: 'To add pictures using your camera, click the ___ button under a class.', a: 'Webcam' },
    { q: 'When you click "Train Model", the button shows "___ in progress" while the AI learns.', a: 'Training' }] },
  { title: 'Choose the correct answer', kind: 'mcq', qs: [
    { q: 'What is the minimum number of images per class recommended for reliable AI results?', opts: ['1–3', '5–7', '10+', '100+'], a: 2, why: '10 or more pictures in each class gives good, reliable results.' },
    { q: 'What happens after training is complete?', opts: ['The project is deleted', 'The Testing tab unlocks', 'The images are erased', 'The AI starts coding by itself'], a: 1, why: 'When training finishes, the Testing tab unlocks.' },
    { q: 'Which of these is NOT a data type you can choose when creating a new ML project?', opts: ['Images', 'Text', 'Video', 'Sounds'], a: 2, why: 'The 4 types are Images, Text, Numbers and Sounds. There is no Video.' },
    { q: 'What does "Find Patterns" mean for a cat vs dog AI?', opts: ['The AI deletes all images', 'The AI learns features like pointy ears for cats', 'The AI connects to the internet', 'The AI asks you questions'], a: 1, why: 'It learns the features each class shares.' },
    { q: 'What are the two ways to add training images in RoboCoders Studio?', opts: ['Draw and Type', 'Upload from computer and Webcam', 'Copy and Paste', 'Download and Print'], a: 1, why: 'Upload pictures from your computer, or take them with the Webcam.' }] },
];
export const AI_CH3_STEPS = [
  { name: 'New Images project', hint: 'Fill in the popup, choose Images, create it', goals: ['Click Create New Project', 'Give your project a name', 'Click the Images box', 'Create it and wait'], ic: ic.images },
  { name: 'Labels (classes)', hint: 'A label is like a folder. Rename Class 1 and Class 2', goals: ['Sort 6 pictures into folders', 'Rename Class 1 to Cat', 'Rename Class 2 to Dog', 'Click + Add a Class'], ic: I.folder },
  { name: 'Upload or Webcam', hint: 'Add 10 cats with Upload and 10 dogs with the Webcam', goals: ['Upload 10 cat pictures', 'Take 10 dog photos with the Webcam', 'Try all 4 amounts of pictures'], ic: ic.webcam },
  { name: 'Train the model', hint: 'Click Train Model and wait for Training Complete', goals: ['Click Train Model', 'Wait for Training Complete', 'Test a new picture'], ic: I.bolt },
  { name: 'Inside the AI', hint: 'Look, find patterns, build a model, predict', goals: ['Look at all the examples', 'Sort 6 patterns into cat and dog', 'Build the model', 'Predict 3 new pictures'], ic: ic.ai },
  { name: 'Quiz', hint: 'Fill in the blanks, then choose the correct answers', goals: quizGoals(QUIZ), ic: IC.quiz },
];

const big = (t) => `<p class="ai-big"><b>Big idea</b>${t}</p>`;
const OUTCOMES = ['Creating a new project of type "Images"', 'Adding labels (classes/buckets)', 'Uploading or capturing training images', 'Clicking "Train New Machine Learning Model"', 'What happens during training'];
const LEARN = [
  `<h2>A new Images project</h2><ol class="ai-steps"><li><b>Start:</b> open RoboCoders Studio, click "AI &amp; Machine Learning", then "Create New Project".</li>
    <li><b>Fill in the details:</b> a project name, like "Cat vs Dog". A description is optional, like "AI that recognises cats and dogs".</li>
    <li><b>Choose Images:</b> there are 4 data types: Images, Text, Numbers and Sounds. Click Images.</li><li><b>Create:</b> click the blue "Create project" button and wait a few seconds. Then you see the Image Classifier screen.</li></ol>
    ${big('Images means your AI will learn from pictures.')}<h4>In this chapter you will learn</h4><ul class="feat">${OUTCOMES.map((o) => `<li>${o}</li>`).join('')}</ul>`,
  `<h2>Adding labels (classes)</h2><p>A <b>label</b> is just a name for a category, like a folder:</p><ul class="feat"><li><span>Label 1 = "Cat": this folder holds cat pictures.</span></li><li><span>Label 2 = "Dog": this folder holds dog pictures.</span></li></ul>
    <p>The AI learns the difference by comparing the examples in each label.</p><h4>The label screen</h4><ul class="feat"><li><span>Class 1 and Class 2 are the default names. Both have 0 samples.</span></li>
    <li><span>Click the <b>pencil</b> next to a name to rename it: "Cat" and "Dog".</span></li><li><span><b>+ Add a Class</b> adds more classes.</span></li></ul>${big('Labels are folders. The AI compares the folders to learn.')}`,
  `<h2>Uploading or capturing images</h2><ul class="feat"><li><span><b>Upload:</b> click Upload under Cat, pick a cat picture, and it appears in a small square. Repeat until you have 10.</span></li>
    <li><span><b>Webcam:</b> click Webcam, and the camera shows a live preview. Click "Take Photo". Move the toy to a different angle and take another.</span></li></ul>
    <h4>How many pictures do you need?</h4><ul class="feat"><li><span>1–3 per class: not enough, poor learning.</span></li><li><span>5–7: basic, not very accurate.</span></li><li><span>10+: good learning, reliable results.</span></li><li><span>15–20+: best results, strong accuracy.</span></li></ul>
    ${big('More examples, from different angles, make a smarter AI.')}`,
  `<h2>Train New Machine Learning Model</h2><p>After adding all your examples, go to the <b>Training</b> section in the middle of the screen.</p>
    <ul class="feat"><li><span>Click <b>Train Model</b>. The button is disabled and shows "Training in progress…".</span></li><li><span>The AI looks at all your images and learns patterns.</span></li>
    <li><span>When training finishes, the button works again and the <b>Testing</b> tab unlocks.</span></li></ul>${big('Your AI model is trained!')}`,
  `<h2>What happens during training</h2><ol class="ai-steps"><li><b>Look at all examples:</b> the AI checks every cat and dog picture carefully.</li>
    <li><b>Find patterns:</b> cats have pointy ears, whiskers and a small nose. Dogs have a bigger nose, no whiskers and different ears.</li>
    <li><b>Build a model:</b> the AI makes rules: "If it looks like this, it is probably a cat."</li><li><b>Learn and predict:</b> now it can look at a new picture and guess: cat or dog?</li></ol>
    ${big('Training = look, find patterns, build a model. Then the AI can predict.')}`,
  '<h2>Quick quiz</h2><p>The worksheet: fill in the blanks, then choose the correct answers. Get them all right to finish the chapter and earn 100 XP.</p>',
];
const REAL = [
  'In RoboCoders Studio, click AI & ML, then Create New Project. Name it Cat vs Dog, click Images, then Create project.',
  'On the Image Classifier screen, click the pencil next to Class 1 and type Cat. Then rename Class 2 to Dog.',
  'Click Upload under Cat and add 10 cat pictures. Then click Webcam under Dog and take 10 photos from different angles.',
  'Click Train Model in the Training section. Wait for Training Complete, then try a new picture in Testing.',
  null, null,
];
const WORDS = [['Label', 'A name for a category, like a folder'], ['Class', 'Another word for a label, like Cat or Dog'], ['Bucket', 'Another word for a class: where its examples go'],
  ['Sample', 'One picture inside a class'], ['Upload', 'Add a picture from your computer'], ['Webcam', 'Your computer\'s camera: it takes photos for a class'],
  ['Take Photo', 'Captures what the webcam sees and adds it'], ['Train Model', 'The button that starts the AI learning'], ['Training in progress', 'The AI is learning right now. Wait!'],
  ['Testing tab', 'Where you try the AI on new pictures. It unlocks after training'], ['Feature', 'Something you can see, like pointy ears'], ['Pattern', 'A feature all the examples of a class share'],
  ['Model', 'The AI\'s rules for deciding, made during training'], ['Predict', 'The AI\'s guess about a new picture']];

// --- data the activities use (exported for the tests) ---
/** step 2: the pictures to sort into the Cat and Dog folders */
const SORT = [['cat', 0], ['dog', 1], ['dog', 3], ['cat', 2], ['cat', 4], ['dog', 0]];
/** step 3: the file picker. 10 different cats (some with folded ears) and 2 dogs that do not belong in the Cat class */
const CATS = [...CAT_FUR.map((f) => cat(f)), ...CAT_FUR.slice(0, 4).map((f) => cat(f, true))];
export const FILES = [...CATS.slice(0, 3).map((x) => ['cat', x]), ['dog', dog(...DOG_FUR[2])], ...CATS.slice(3, 7).map((x) => ['cat', x]), ['dog', dog(...DOG_FUR[0])], ...CATS.slice(7).map((x) => ['cat', x])];
/** the toy dog in front of the webcam, at different angles */
const POSES = ['none', 'rotate(-14deg)', 'scaleX(-1)', 'scale(1.3)', 'scale(.7)', 'rotate(14deg) translateX(8%)'];
const TOY = dog(...DOG_FUR[3]);
/** how many pictures per class → how well the AI learns (the book's list): [from, says, how well %, colour, the book's range] */
export const LEVELS = [[1, 'Not enough: poor learning', 15, '#dc2626', '1–3'], [5, 'Basic: not very accurate', 45, '#f59e0b', '5–7'], [10, 'Good learning: reliable results', 80, '#16a34a', '10+'], [15, 'Best results: strong accuracy', 96, '#1d4ed8', '15–20+']];
export const level = (n) => LEVELS.reduce((a, [from], i) => (n >= from ? i : a), 0);
/** step 5: the features the AI finds, and whose they are (the book's list) */
export const FEATS = [['Pointy ears', 'cat'], ['A bigger nose', 'dog'], ['Whiskers', 'cat'], ['No whiskers', 'dog'], ['A small nose', 'cat'], ['Different, floppy ears', 'dog']];
const PREDS = [['cat', 94.2, cat('#9ca3af')], ['dog', 91.5, dog('#1f2937', '#111827')], ['cat', 88.7, cat('#fde68a')]];

// --- markup ---
/** a class card on the Image Classifier screen. acts: its buttons (default: Upload and Webcam, not usable yet), head: more in its header */
const card = (i, name, acts = '', head = '', thumbs = '', n = 0) => `<section class="ml-class" data-c="${i}"><header><b>${esc(name)}</b>${head}</header>
  <div class="ml-add">${acts || `<button type="button" disabled>${icon(ic.upload)}Upload</button><button type="button" disabled>${icon(ic.webcam)}Webcam</button>`}</div>
  <p class="ml-cnt"><b>${n}</b> image samples</p><div class="ml-thumbs">${thumbs}</div></section>`;
const pen = (del) => `<button type="button" class="ml-pen" aria-label="Rename this class">${icon(I.pen)}</button>${del ? `<button type="button" class="ml-del" data-del aria-label="Delete this class">${icon(I.bin)}</button>` : ''}`;
const after = (html) => `<div class="ml-after">${html}</div>`;
const FOLDER = svg('<path d="M6 16h18l5 6h29v32H6z" fill="#fbbf24"/><path d="M6 26h52" fill="none"/>');
const nodeAt = (x, y) => `<g class="ml-node"><circle cx="${x}" cy="${y}" r="13" fill="#fb923c"/><circle cx="${x - 4}" cy="${y - 3}" r="1.6" fill="#0a1f4d" stroke="none"/><circle cx="${x + 4}" cy="${y - 3}" r="1.6" fill="#0a1f4d" stroke="none"/><path d="M${x - 5} ${y + 4}q5 4 10 0" fill="none"/></g>`;
const IN = [[70, 28], [70, 80], [70, 132]], MID = [[150, 54], [150, 106]], OUT = [225, 80];
const NET = `<svg class="ml-net" viewBox="0 0 330 160" aria-hidden="true"><g stroke="#0a1f4d" stroke-width="2">
  ${IN.flatMap(([x, y]) => MID.map(([a, b]) => `<path class="ml-ln" d="M${x} ${y}L${a} ${b}" pathLength="1"/>`)).join('')}${MID.map(([a, b]) => `<path class="ml-ln" d="M${a} ${b}L${OUT[0]} ${OUT[1]}" pathLength="1"/>`).join('')}
  <path class="ml-ln" d="M240 80h24M258 74l6 6-6 6" pathLength="1" fill="none"/>${[...IN, ...MID, OUT].map(([x, y]) => nodeAt(x, y)).join('')}</g>
  ${['Ears', 'Whiskers', 'Nose'].map((t, k) => `<text x="50" y="${IN[k][1] + 4}" text-anchor="end">${t}</text>`).join('')}<text x="270" y="84">Cat or Dog</text></svg>`;
const LOOP4 = loop(['Look', 'Find patterns', 'Build a model', 'Predict'], 'Inside the AI');

// each step's missions: [key, tab title, what Robo says, the step's goals it needs, what you learned]
export const MISSIONS = [
  [['details', 'Fill in the details', 'Click <b>Create New Project</b>. Name it, like <b>Cat vs Dog</b>, then click the <b>Images</b> box.', [0, 1, 2], 'the popup asks for a <b>name</b> and the <b>type of data</b>. Images means it learns from pictures.'],
    ['create', 'Create it', 'Click the blue <b>Create project</b> button and wait a few seconds.', [3], 'after a few seconds you see the <b>Image Classifier</b> screen, where you teach your AI.']],
  [['folders', 'What is a label?', 'A label is like a <b>folder</b>. Put each picture in the right folder!', [0], 'a label is a name for a category, like a folder. The AI learns by <b>comparing</b> the folders.'],
    ['rename', 'Rename your classes', 'Click the <b>pencil</b> next to Class 1 and type <b>Cat</b>. Then do the same for Class 2: <b>Dog</b>.', [1, 2], 'Class 1 and Class 2 are only the default names. The pencil renames them.'],
    ['add', 'Add a class', 'You can teach more than two things! Click <b>+ Add a Class</b>.', [3], '<b>+ Add a Class</b> makes another label. The bin deletes it again.']],
  [['upload', 'Upload', 'Click <b>Upload</b> under Cat and choose a cat picture. Keep going until you have <b>10</b>!', [0], 'Upload adds pictures from your computer. Each one appears in a small square.'],
    ['webcam', 'Webcam', 'Click <b>Webcam</b> under Dog. Move the toy dog to a new angle, then <b>Take Photo</b>. Get 10!', [1], 'the Webcam takes photos. Different angles teach the AI more.'],
    ['howmany', 'How many?', 'How many pictures does the AI need? Slide to find out!', [2], '1–3 pictures is not enough. <b>10 or more</b> gives good results, and 15–20 is best.']],
  [['train', 'Train', 'Every class has 10 pictures. Click <b>Train Model</b> in the middle, then wait!', [0, 1], 'while it trains, the button says "Training in progress…". When it finishes, the Testing tab unlocks.'],
    ['test', 'Testing', 'Training is done and Testing is unlocked! Show your AI a <b>new picture</b>.', [2], 'your AI is trained! It can guess pictures it has never seen.']],
  [['patterns', 'Find patterns', 'Let\'s look inside the AI\'s brain! First it looks at every example, then it finds patterns.', [0, 1], 'the AI looks at all the examples and finds the <b>features</b> each class shares, like pointy ears for cats.'],
    ['model', 'Build and predict', 'Now the AI builds a model: its rules for deciding. Build it, then try new pictures.', [2, 3], 'a model is the AI\'s rules: "If it looks like this, it is probably a cat." Then it can predict!']],
];

const ACTS = [, {
  folders: `<div class="ml-folders">${['Cat', 'Dog'].map((n) => `<button type="button" data-folder="${n.toLowerCase()}">${FOLDER}<b>${n}</b><small class="ml-fn"></small></button>`).join('<div class="ml-mid"><div class="ml-now" aria-live="polite"></div><p class="ai-n"></p></div>')}</div><p class="ch-fb" aria-live="polite"></p>`,
}, {
  howmany: `<div class="ml-many"><label class="ml-rl">Pictures in each class: <b class="ml-mn">1</b><input type="range" class="ml-range" min="1" max="20" value="1" aria-label="Pictures in each class"></label><div class="ml-stack"></div>
    <div class="ml-q"><small>How well the AI learns</small><span><i></i></span><b></b></div><ul class="ml-lv">${LEVELS.map((l) => `<li>${l[4]} pictures</li>`).join('')}</ul></div><p class="ch-fb" aria-live="polite"></p>`,
}, , {
  patterns: `<div class="ml-brain">${LOOP4}<div class="ml-exs">${['cat', 'dog'].map((k) => `<div class="ml-exr"><b>${k === 'cat' ? 'Cat' : 'Dog'}</b>${Array.from({ length: 10 }, (_, j) => `<i>${pic(k, j)}</i>`).join('')}</div>`).join('')}</div>
    <div class="acts ml-scan"><button type="button" class="pill amber" data-scan>Look at all the examples</button></div>
    <div class="ml-feat" hidden><p class="ml-ftxt"></p><p class="ai-n"></p><div class="acts">${btn('data-ft="cat"', 'Cats have it', '')}${btn('data-ft="dog"', 'Dogs have it', '')}</div></div></div><p class="ch-fb" aria-live="polite"></p>`,
  model: `<div class="ml-brain">${LOOP4}<div class="ml-netw">${NET}<div class="ml-side"><div class="acts ml-bld"><button type="button" class="pill amber" data-build>Build the model</button></div>
    <ul class="ml-rules" hidden><li>If <b>pointy ears</b> + <b>whiskers</b> → probably a <b>cat</b></li><li>If <b>bigger nose</b> + <b>no whiskers</b> → probably a <b>dog</b></li></ul>
    <div class="ml-preds">${PREDS.map(([, , x], j) => `<button type="button" data-pred="${j}" disabled>${x}<small>New picture</small></button>`).join('')}</div></div></div></div><p class="ch-fb" aria-live="polite"></p>`,
}];

// the practice Studio for steps 1–4 (shared by the step's missions; hidden on a mission that has its own activity)
const AFTER = [
  after(win(`${projectsView()}<div class="ml-v" data-v="ic" hidden>${sub('Cat vs Dog')}<div class="ml-work ml-two">${card(0, 'Class 1')}${card(1, 'Class 2')}</div></div>${popup()}<div class="ml-load" hidden><i class="ml-spin"></i>Creating your project…</div>`)),
  after(win(`${sub('Cat vs Dog')}<div class="ml-work ml-labels">${card(0, 'Class 1', '', pen())}${card(1, 'Class 2', '', pen())}</div><button type="button" class="ml-addc" data-addc>+ Add a Class</button>`, undefined, true)),
  after(win(`${sub('Cat vs Dog')}<div class="ml-work ml-two">${['Cat', 'Dog'].map((n, i) => card(i, n, `<button type="button" data-up="${i}">${icon(ic.upload)}Upload</button><button type="button" data-snap="${i}">${icon(ic.webcam)}Webcam</button>`)).join('')}</div>
    <div class="ml-pop ml-files" hidden><div class="ml-dlg" role="dialog" aria-label="Choose a picture"><h4>Choose a picture</h4><small class="ml-fnote" aria-live="polite"></small>
      <div class="ml-fgrid">${FILES.map(([, x], j) => `<button type="button" data-file="${j}">${x}<small>IMG_${String(j + 1).padStart(2, '0')}.jpg</small></button>`).join('')}</div><div class="ml-acts"><button type="button" data-cancel>Done</button></div></div></div>
    <div class="ml-pop ml-cam" hidden><div class="ml-dlg" role="dialog" aria-label="Webcam"><h4>Webcam · Dog</h4><div class="ml-live"><em>Live</em><span class="ml-toy">${TOY}</span><i class="ml-flash"></i></div>
      <small class="ml-camn" aria-live="polite"></small><div class="ml-acts"><button type="button" data-cancel>Done</button><button type="button" data-move>Move the toy</button><button type="button" class="ml-go" data-shot>${icon(I.cam)}Take Photo</button></div></div></div>`, undefined, true)),
  after(win(`${sub('Cat vs Dog')}<div class="ml-work"><div class="ml-col">${['Cat', 'Dog'].map((n, i) => card(i, n, ' ', '', Array.from({ length: 10 }, (_, j) => `<i>${pic(i ? 'dog' : 'cat', j)}</i>`).join(''), 10)).join('')}</div>
    <section class="ml-panel ml-trainp"><header>Training</header>${CHART}<p class="ml-st">Not trained yet</p><button type="button" class="ml-go" data-train>${icon(I.bolt)}<span>Train Model</span></button><p class="ml-adv">Advanced ▾</p></section>
    <section class="ml-panel ml-testp locked"><header>Testing</header><p class="ml-lock">${icon(I.lock)}Train your model to unlock Testing</p><div class="ml-pic"></div><div class="ml-add"><button type="button" data-newpic>${icon(ic.upload)}New picture</button></div>${bars()}</section></div>`, undefined, true)),
];
/** where to click for each goal (the glow), per step */
const GLOW = [['[data-new]', '[data-name]', '[data-type="images"]', '[data-create]'], ['.ml-folders', '[data-c="0"] .ml-pen', '[data-c="1"] .ml-pen', '[data-addc]'],
  ['[data-up="0"]', '[data-snap="1"]', '.ml-range'], ['[data-train]', null, '[data-newpic]'], ['[data-scan]', '.ml-feat .acts', '[data-build]', '.ml-preds']];
/** a mission with its own activity hides the step's Studio window */
const SOLO = { 1: 'folders', 2: 'howmany' };

/** #/aiml/ch3. p: { done, store, finish(id), player(), book } */
export function renderAiChapter3(el, p) {
  const ch = aiChapter(el, p, { id: AI_CH3_ID, num: 3, title: 'Training Your First AI', key: 'ai3:goals', steps: AI_CH3_STEPS, learn: LEARN, real: REAL, words: WORDS, quiz: QUIZ,
    doneText: 'You created an Images project, named your classes, added pictures with Upload and the Webcam, trained your first AI and found out what happens inside it.',
    glow: (i, g) => (i === 0 && sc[0].querySelector('.ml-pop').hidden ? '[data-new]' : GLOW[i]?.[g]),
    onTab: (i, k) => { const a = sc[i]?.querySelector('.ml-after'); if (a) a.hidden = SOLO[i] === k; } }, MISSIONS, ACTS, AFTER);
  const { sc, has, t, on, fb, later, loopAt, shake, start, pane, glow } = ch;
  const box = (i) => sc[i].querySelector('.ml-after'), W = (i) => sc[i].querySelector('.ml-win');
  const dots = (m, n, all) => { m.querySelector('.ai-n').innerHTML = Array.from({ length: all }, (_, k) => `<i class="${k < n ? 'got' : k === n ? 'now' : ''}"></i>`).join(''); };
  const predict = (w, catP) => w.querySelectorAll('[data-bar]').forEach((b, i) => { const v = i ? 100 - catP : catP; b.querySelector('i').style.width = `${v}%`; b.querySelector('em').textContent = `${v.toFixed(1)}%`; b.classList.toggle('ml-top', v > 50); });

  // 1 · the Create a new ML project popup: name, Images, Create project, then a few seconds of waiting
  { const w = W(0), pop = w.querySelector('.ml-pop'), name = w.querySelector('[data-name]'), load = w.querySelector('.ml-load'); let type = null;
    const show = (n) => { w.querySelectorAll('.ml-v').forEach((x) => { x.hidden = x.dataset.v !== 'ic'; }); w.querySelector('.ml-tag').textContent = n; };
    if (has(0, 3)) show(p.store.get('ai3:proj', 'Cat vs Dog'));
    const ready = () => { w.querySelector('[data-create]').disabled = !(name.value.trim() && type); };
    on(w, '[data-new]', () => { pop.hidden = false; name.focus(); sfx.move(); fb(box(0), 'The "Create a new ML project" popup appeared!'); t(0, 0); });
    on(w, '[data-cancel]', () => { pop.hidden = true; glow(0); });
    name.addEventListener('input', () => { ready(); if (name.value.trim().length >= 3) t(0, 1); });
    w.querySelector('[data-desc]').addEventListener('change', (e) => e.target.value.trim() && fb(box(0), 'A description is optional, but it helps you remember what your AI does.', 'ok'));
    on(w, '[data-type]', (b) => {
      if (b.dataset.type !== 'images') { sfx.wrong(); shake(b); return fb(box(0), 'Today our AI learns from pictures. Click the <b>Images</b> box.', 'no'); }
      type = 'images'; w.querySelectorAll('[data-type]').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); sfx.move(); ready();
      fb(box(0), 'Images: your AI will learn from pictures.', 'ok'); t(0, 2);
    });
    on(w, '[data-create]', async () => {
      const n = name.value.trim().slice(0, 40); pop.hidden = true; load.hidden = false; sfx.move();
      await later(1600); load.hidden = true; p.store.set('ai3:proj', n); show(n); sfx.ok();
      fb(box(0), 'Your <b>Image Classifier</b> screen! Class 1 and Class 2 are waiting for pictures.', 'ok'); t(0, 3);
    }); }

  // 2 · labels: sort pictures into folders, rename the classes with the pencil, + Add a Class (and delete it again)
  { const m = pane(1, 'folders'), all = SORT.length, cnt = { cat: 0, dog: 0 }; let n = has(1, 0) ? all : 0;
    if (n) SORT.forEach(([k]) => cnt[k]++);
    const deal = () => {
      m.querySelector('.ml-now').innerHTML = n < all ? pic(...SORT[n]) : '<b>All sorted!</b>'; dots(m, n, all);
      m.querySelectorAll('[data-folder]').forEach((f) => { f.querySelector('.ml-fn').textContent = `${cnt[f.dataset.folder]} pictures`; });
    };
    deal();
    on(m, '[data-folder]', (f) => {
      if (n >= all) return; const k = SORT[n][0], K = k === 'cat' ? 'Cat' : 'Dog';
      if (f.dataset.folder !== k) { sfx.wrong(); shake(f); return fb(m, `That is a ${k}! It goes in the ${K} folder.`, 'no'); }
      cnt[k]++; n++; sfx.right(); f.classList.remove('got'); void f.offsetWidth; f.classList.add('got'); deal();
      fb(m, n < all ? `Into the ${K} folder!` : 'All sorted! The Cat folder holds cats, the Dog folder holds dogs. That is all a label is.', 'ok'); if (n === all) t(1, 0);
    }); }
  { const w = W(1), work = w.querySelector('.ml-work');
    const set = (i, v) => { const b = w.querySelector(`[data-c="${i}"] header b`); if (b) b.textContent = v; };
    if (has(1, 1)) set(0, 'Cat'); if (has(1, 2)) set(1, 'Dog');
    const add = () => { if (!w.querySelector('[data-c="2"]')) work.insertAdjacentHTML('beforeend', card(2, 'Class 3', '', pen(true))); };
    if (has(1, 3)) add();
    const save = (i, v) => {
      const want = ['cat', 'dog'][i], k = kindOf(v);
      if (!want) return sfx.move();
      if (k === want) { sfx.right(); fb(box(1), `Class ${i + 1} is now <b>${esc(v)}</b>!`, 'ok'); return t(1, i + 1); }
      fb(box(1), `Type <b>${i ? 'Dog' : 'Cat'}</b> for Class ${i + 1}.`, 'no');
    };
    const edit = (c) => {
      const b = c.querySelector('header b'); if (!b) return; const i = +c.dataset.c, inp = document.createElement('input');
      inp.value = b.textContent; inp.maxLength = 20; inp.spellcheck = false; inp.setAttribute('aria-label', 'Class name'); b.replaceWith(inp); inp.focus(); inp.select(); sfx.move();
      const done = () => { if (!inp.isConnected) return; b.textContent = inp.value.trim().slice(0, 20) || b.textContent; inp.replaceWith(b); save(i, b.textContent); };
      inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') done(); });
      inp.addEventListener('blur', done);
    };
    on(w, '.ml-pen', (b) => edit(b.closest('[data-c]')));
    on(w, '[data-c] header b', (b) => edit(b.closest('[data-c]')));
    on(w, '[data-addc]', () => { add(); sfx.ok(); fb(box(1), 'Class 3 appeared! You could teach a third animal. Today we only need Cat and Dog, so you can delete it with the bin.', 'ok'); t(1, 3); });
    on(w, '[data-del]', (b) => { b.closest('[data-c]').remove(); sfx.move(); fb(box(1), 'Class 3 is deleted. Back to Cat and Dog.'); }); }

  // 3 · Upload (a file picker: cats only) and Webcam (a new angle for every photo), then how many pictures are enough
  { const w = W(2), fp = w.querySelector('.ml-files'), cam = w.querySelector('.ml-cam'), toy = cam.querySelector('.ml-toy');
    const cats = new Set(has(2, 0) ? FILES.flatMap(([k], j) => (k === 'cat' ? [j] : [])) : []), dogs = has(2, 1) ? Array.from({ length: 10 }, (_, j) => j % POSES.length) : [];
    let pose = 0, last = -1;
    const draw = () => {
      const [c0, c1] = w.querySelectorAll('[data-c]');
      c0.querySelector('.ml-cnt b').textContent = cats.size; c0.classList.toggle('full', cats.size >= 10); c0.querySelector('.ml-thumbs').innerHTML = [...cats].map((j) => `<i>${FILES[j][1]}</i>`).join('');
      c1.querySelector('.ml-cnt b').textContent = dogs.length; c1.classList.toggle('full', dogs.length >= 10); c1.querySelector('.ml-thumbs').innerHTML = dogs.map((z) => `<i style="--pz:${POSES[z]}">${TOY}</i>`).join('');
      cam.querySelector('.ml-camn').textContent = `${dogs.length} of 10 photos`;
    };
    draw(); loopAt(w, 0);
    const note = (h) => { fp.querySelector('.ml-fnote').innerHTML = h; };
    const files = () => {
      fp.hidden = false; note(cats.size ? `${cats.size} of 10 cat pictures. Tap more cats!` : 'Pick a cat picture.');
      fp.querySelectorAll('[data-file]').forEach((b) => { const got = cats.has(+b.dataset.file); b.classList.toggle('got', got); b.disabled = got; });
    };
    on(w, '[data-up]', (b) => {
      if (b.dataset.up === '1') return fb(box(2), 'For the dogs, let\'s try the other way: the <b>Webcam</b>!');
      if (cats.size >= 10) return fb(box(2), 'Cat already has 10 pictures. Great!', 'ok');
      sfx.move(); files();
    });
    on(w, '[data-file]', (b) => {
      const j = +b.dataset.file;
      if (FILES[j][0] !== 'cat') { sfx.wrong(); shake(b); return note('That is a dog! Only cat pictures go in the Cat class.'); }
      cats.add(j); sfx.right(); draw();
      if (cats.size === 1) { fp.hidden = true; fb(box(2), 'The picture is added! It appears in a small square. Click <b>Upload</b> again for the next one.', 'ok'); }
      else if (cats.size >= 10) { fp.hidden = true; fb(box(2), '10 cat pictures! Good learning needs at least 10.', 'ok'); t(2, 0); }
      else files();
    });
    on(fp, '[data-cancel]', () => { fp.hidden = true; });
    const camSay = (h) => { cam.querySelector('.ml-camn').innerHTML = `${dogs.length} of 10 photos · ${h}`; };
    on(w, '[data-snap]', (b) => {
      if (b.dataset.snap === '0') return fb(box(2), 'For the cats we use <b>Upload</b>. Try the Webcam under <b>Dog</b>!');
      if (dogs.length >= 10) return fb(box(2), 'Dog already has 10 photos!', 'ok');
      cam.hidden = false; sfx.move(); camSay('The camera is on. This is a live preview!');
    });
    on(cam, '[data-move]', () => { pose = (pose + 1) % POSES.length; toy.style.transform = POSES[pose] === 'none' ? '' : POSES[pose]; sfx.move(); camSay('New angle! Take a photo.'); });
    on(cam, '[data-shot]', () => {
      if (pose === last) { sfx.wrong(); return camSay('Move the toy to a different angle first!'); }
      last = pose; dogs.push(pose); sfx.right(); const f = cam.querySelector('.ml-flash'); f.classList.remove('go'); void f.offsetWidth; f.classList.add('go'); draw();
      if (dogs.length >= 10) { cam.hidden = true; fb(box(2), '10 dog photos, from different angles!', 'ok'); t(2, 1); } else camSay(`Photo ${dogs.length} added! Move the toy, then take another.`);
    });
    on(cam, '[data-cancel]', () => { cam.hidden = true; }); }
  { const m = pane(2, 'howmany'), r = m.querySelector('.ml-range'), seen = new Set(has(2, 2) ? [0, 1, 2, 3] : []);
    const show = () => {
      const n = +r.value, L = level(n), [, says, acc, col] = LEVELS[L], q = m.querySelector('.ml-q');
      m.querySelector('.ml-mn').textContent = n; m.querySelector('.ml-stack').innerHTML = Array.from({ length: n }, (_, j) => `<i>${pic('cat', j)}</i>`).join('');
      q.style.setProperty('--acc', `${acc}%`); q.style.setProperty('--qc', col); q.querySelector('b').textContent = says;
      m.querySelectorAll('.ml-lv li').forEach((li, k) => li.classList.toggle('on', k === L)); seen.add(L);
      fb(m, seen.size < 4 ? `${seen.size} of 4 found. Keep sliding!` : 'All 4! 10 or more pictures in each class is the goal.', seen.size < 4 ? '' : 'ok');
      if (seen.size === 4 && !has(2, 2)) { sfx.right(); t(2, 2); }
    };
    r.addEventListener('input', show); show(); }

  // 4 · Train Model: disabled + "Training in progress…" while it learns, then Training Complete and Testing unlocks
  { const w = W(3), tp = w.querySelector('.ml-trainp'), st = w.querySelector('.ml-st'), b = w.querySelector('[data-train]'), label = b.querySelector('span'), test = w.querySelector('.ml-testp');
    let k = 0;
    const done = () => { tp.classList.add('done'); st.textContent = 'Training Complete'; label.textContent = 'Train Again'; test.classList.remove('locked'); loopAt(w, has(3, 2) ? 2 : 1); };
    if (has(3, 1)) done(); else loopAt(w, 0);
    on(w, '[data-train]', async () => {
      b.disabled = true; label.textContent = 'Training in progress…'; tp.classList.remove('done'); tp.classList.add('run'); sfx.move(); t(3, 0);
      for (let e = 1; e <= 50; e += 7) { st.textContent = `${e < 15 ? 'Looking at all 20 pictures' : e < 36 ? 'Finding patterns' : 'Building the model'}… round ${e} of 50`; await later(220); }
      tp.classList.remove('run'); b.disabled = false; done(); sfx.ok();
      fb(box(3), 'Training Complete! The button works again, and the <b>Testing</b> tab is unlocked.', 'ok'); t(3, 1);
    });
    const TESTS = [['Cat', 92.4, cat('#78716c')], ['Dog', 89.1, dog('#a16207', '#422006')]];
    on(w, '[data-newpic]', async () => {
      const [n, pc, x] = TESTS[k++ % 2]; w.querySelector('.ml-pic').innerHTML = `${x}<small>A new picture</small>`; predict(w, 50); sfx.move(); await later(600);
      predict(w, n === 'Cat' ? pc : 100 - pc); fb(box(3), `${n}: ${pc}%. Your AI has never seen this picture, and it is right!`, 'ok'); t(3, 2); loopAt(w, 2);
    }); }

  // 5 · inside the AI: look at every example, sort the features, build the model (the network), predict new pictures
  { const m = pane(4, 'patterns'), f = m.querySelector('.ml-feat'), all = FEATS.length; let fi = has(4, 1) ? all : 0;
    const feat = () => {
      f.hidden = !has(4, 0); m.querySelector('.ml-scan').hidden = has(4, 0);
      f.querySelector('.ml-ftxt').textContent = fi < all ? FEATS[fi][0] : 'All 6 patterns found!'; dots(f, fi, all); f.querySelector('.acts').hidden = fi >= all;
      loopAt(m, !has(4, 0) ? 0 : fi < all ? 1 : 2);
    };
    if (has(4, 0)) m.querySelectorAll('.ml-exr i').forEach((x) => x.classList.add('seen'));
    feat();
    on(m, '[data-scan]', async (b) => {
      b.disabled = true; sfx.move(); for (const x of m.querySelectorAll('.ml-exr i')) { x.classList.add('seen'); await later(55); }
      sfx.ok(); fb(m, 'The AI checked every cat and dog picture carefully. What do they have in common?', 'ok'); t(4, 0); feat();
    });
    on(m, '[data-ft]', (b) => {
      const right = FEATS[fi][1];
      if (b.dataset.ft !== right) { sfx.wrong(); shake(b); return fb(m, 'Look at the pictures again. Which animal has that?', 'no'); }
      fi++; sfx.right(); fb(m, `Yes! That is a ${right} pattern.`, 'ok'); feat(); if (fi === all) t(4, 1);
    }); }
  { const m = pane(4, 'model'), net = m.querySelector('.ml-netw'), all = PREDS.length; let n = 0;
    const built = () => { net.classList.add('built'); m.querySelector('.ml-rules').hidden = false; m.querySelector('.ml-bld').hidden = true; m.querySelectorAll('[data-pred]').forEach((x) => { x.disabled = x.classList.contains('got'); }); };
    const answer = (x, j) => { const [k, pc] = PREDS[j]; x.querySelector('small').textContent = `${k === 'cat' ? 'Cat' : 'Dog'} ${pc}%`; x.classList.add('got'); x.disabled = true; };
    if (has(4, 3)) m.querySelectorAll('[data-pred]').forEach((x, j) => answer(x, j));
    if (has(4, 2)) built();
    loopAt(m, has(4, 3) ? 4 : has(4, 2) ? 3 : 2);
    on(m, '[data-build]', async () => {
      net.classList.add('built'); sfx.move(); await later(900); built(); sfx.ok();
      fb(m, 'The model is built: the AI made its own rules from your examples. Now tap a new picture!', 'ok'); t(4, 2); loopAt(m, 3);
    });
    on(m, '[data-pred]', async (x) => {
      m.querySelectorAll('[data-pred]').forEach((y) => { y.disabled = true; }); net.classList.remove('think'); void net.offsetWidth; net.classList.add('think'); sfx.move();
      await later(900); answer(x, +x.dataset.pred); n = m.querySelectorAll('[data-pred].got').length; built(); sfx.right();
      fb(m, n < all ? `The AI predicts: ${x.querySelector('small').textContent}! Try another.` : 'Three new pictures, three right guesses. That is learn and predict!', 'ok');
      if (n === all) { t(4, 3); loopAt(m, 4); }
    }); }

  start();
  return [];
}
