// AI & ML · Chapter 2 of the Robo Coders book, "Meet RoboCoders Studio": opening the Studio, My Projects, creating a
// project, the three steps Train → Test → Use (classes and examples, training, testing, export) and the 4 types of AI.
// Every Learn step runs in a practice copy of the Studio's Machine Learning Environment (same look as the Scratch
// chapters' practice Studio), with the real Studio one click away. A glow shows where to click for the open mission.
import { esc, icon, IC, quizGoals } from './scratch-chapter.js';
import { cat, pic, btn, loop, aiChapter } from './ai-common.js';
import { sfx } from './sfx.js';

export const AI_CH2_ID = 'ai-ch2';
export const ic = {
  blocks: 'M4 4h7v7H4zM13 13h7v7h-7zM13 4h7v7h-7z', robot: 'M7 8h10v9H7zM12 4v4M9 12h.01M15 12h.01M5 11v4M19 11v4', ai: 'M12 3a4 4 0 0 1 4 4 4 4 0 0 1 0 8 4 4 0 0 1-8 0 4 4 0 0 1 0-8 4 4 0 0 1 4-4zM12 7v10M8 11h8',
  images: 'M3 5h18v14H3zM3 15l5-5 4 4 3-3 6 6M15 9h.01', text: 'M4 6h16M4 10h16M4 14h10M4 18h7', numbers: 'M4 4h16v16H4zM8 9l2-1v8M13 10a2 2 0 1 1 3.5 1.3L13 16h4',
  sounds: 'M4 9h4l5-4v14l-5-4H4zM16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11', upload: 'M12 16V4M7 9l5-5 5 5M4 16v4h16v-4', webcam: 'M3 7h12v10H3zM15 10l6-3v10l-6-3',
  back: 'M15 5l-7 7 7 7', search: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM20 20l-4-4', save: 'M5 3h11l3 3v15H5zM8 3v5h7M8 14h8v7H8z', export: 'M12 4v11M7 10l5 5 5-5M5 20h14',
};

// the quiz: the book's worksheet
const QUIZ = [
  { title: 'Fill in the blanks', kind: 'blank', qs: [
    { q: 'RoboCoders Studio is an all-in-one learning lab where you can Code, Build AI, and program real ___.', a: 'robots' },
    { q: 'To start an AI project, you click the "Create New ___" button.', a: 'Project' },
    { q: 'The three steps to build any AI in RoboCoders Studio are Train, ___, and Use.', a: 'Test' },
    { q: 'An Audio Classifier is an AI that learns to recognise different ___.', a: 'sounds' },
    { q: 'A Text Classifier is an AI model that understands and categorises ___ text.', a: 'written' }] },
  { title: 'Choose the correct answer', kind: 'mcq', qs: [
    { q: 'What are the three main options on the RoboCoders Studio home screen?', opts: ['Math, Science, Art', 'Block Coding, Robotics, AI & Machine Learning', 'Images, Sounds, Text', 'Train, Test, Use'], a: 1, why: 'The home screen asks "What would you like to do?" with those three.' },
    { q: 'After you create a project, what is the FIRST of the three steps?', opts: ['Use', 'Test', 'Export', 'Train'], a: 3, why: 'Train first, then Test, then Use.' },
    { q: 'Which type of AI project would you use to tell apart a cat from a dog using photos?', opts: ['Audio Classifier', 'Text Classifier', 'Image Classifier', 'Numbers Classifier'], a: 2, why: 'Photos are images, so it is an Image Classifier.' },
    { q: 'Which type of AI project would you build to tell the difference between a clap and a snap?', opts: ['Image Classifier', 'Audio Classifier', 'Text Classifier', 'Numbers Classifier'], a: 1, why: 'Claps and snaps are sounds: an Audio Classifier.' },
    { q: 'Where are all your saved AI projects shown in RoboCoders Studio?', opts: ['Export Screen', 'Testing Section', 'My Projects', 'Training Tab'], a: 2, why: 'My Projects lists every AI project you made.' }] },
];
export const AI_CH2_STEPS = [
  { name: 'Open RoboCoders Studio', hint: 'Look at the 3 options, then open AI & Machine Learning', goals: ['Find out what the 3 options do', 'Click AI & Machine Learning', 'Find where your projects are saved', 'Click Create New Project'], ic: ic.ai },
  { name: 'Your first project', hint: 'Name it, choose the type, create it', goals: ['Give your project a name', 'Choose what type of AI', 'Click Create project'], ic: 'M12 5v14M5 12h14' },
  { name: 'Classes and examples', hint: 'Step 1 of Train: name the classes, add 10 examples each', goals: ['Name the classes Cat and Dog', 'Add 10 cat examples', 'Add 10 dog examples'], ic: ic.images },
  { name: 'Train, Test, Use', hint: 'Train the model, test it, fix a wrong guess, export it', goals: ['Train the model', 'Test with a new picture', 'Fix a wrong guess', 'Export your model'], ic: 'M4 18l5-6 4 3 7-9' },
  { name: 'The 4 types of AI', hint: 'Images, sounds, text and numbers', goals: ['Look at all 4 types', 'Match 8 jobs to the right type'], ic: ic.blocks },
  { name: 'Quiz', hint: 'Fill in the blanks, then choose the correct answers', goals: quizGoals(QUIZ), ic: IC.quiz },
];

const big = (t) => `<p class="ai-big"><b>Big idea</b>${t}</p>`;
const OUTCOMES = ['Opening RoboCoders Studio', 'Creating your first project', 'The three steps: Train → Test → Use', 'The 4 types of AI projects'];
const LEARN = [
  `<h2>Opening RoboCoders Studio</h2><p>RoboCoders Studio is your all-in-one learning lab where you can:</p>
    <ul class="feat"><li><span><b>Code:</b> build games with blocks.</span></li><li><span><b>Build AI:</b> teach computers to recognise things.</span></li><li><span><b>Robotics:</b> program real robots.</span></li></ul>
    <p>All in one software! No switching between websites.</p><h4>Getting started</h4><ol class="ai-steps"><li>Open RoboCoders Studio</li><li>On the home screen, click "AI &amp; Machine Learning"</li><li>"My Projects" is where all your AI projects are saved</li><li>Click the blue "Create New Project" button</li></ol>
    ${big('One app for everything: code, AI and robots.')}<h4>In this chapter you will learn</h4><ul class="feat">${OUTCOMES.map((o) => `<li>${o}</li>`).join('')}</ul>`,
  `<h2>Creating your first project</h2><p>When you click "Create New Project", a popup asks you two things:</p>
    <ol class="ai-steps"><li>A <b>name</b>, like "Detect Cats and Dogs". A description is optional: what your AI will do.</li><li>What <b>type</b> of AI you want to build: Images, Text, Numbers or Sounds.</li><li>Then click the blue "Create project" button.</li></ol>
    ${big('Every AI project starts with a name and a type.')}`,
  `<h2>Step 1: Classes and examples</h2><p>Every AI you build follows the same 3 steps: <b>Train → Test → Use</b>. Training starts with classes.</p>
    <ul class="feat"><li><span>A <b>class</b> is a label you want the AI to recognise, like "Cat" and "Dog".</span></li><li><span>Add at least <b>10 examples</b> to each class.</span></li><li><span>Use <b>different</b> examples, so the AI learns different patterns.</span></li><li><span>Check every class has 10 before you move on.</span></li></ul>
    ${big('Classes are the answers your AI can give. Examples teach it each one.')}`,
  `<h2>Step 2: Train · Step 3: Test</h2><ul class="feat"><li><span><b>Train:</b> click Train Model and wait. When training is complete, the model is ready.</span></li>
    <li><span><b>Test:</b> give it a new example that was NOT used in training. Look at its prediction.</span></li><li><span><b>Wrong?</b> Add more examples to the classes and train again.</span></li>
    <li><span><b>Use:</b> export your model, then use it in your projects.</span></li></ul>${big('Train → Test → Use. A wrong guess? Add examples and train again.')}`,
  `<h2>The 4 types of AI projects</h2><ul class="feat"><li><span><b>Image Classifier:</b> learns from photos. Cat vs Dog, Apple vs Banana.</span></li><li><span><b>Audio Classifier:</b> learns from sounds. Clap vs Snap, Loud vs Quiet.</span></li>
    <li><span><b>Text Classifier:</b> learns from sentences. Happy vs Sad, Question vs Answer.</span></li><li><span><b>Numbers Classifier:</b> learns from numbers. Hours of sleep → Tired or Fresh.</span></li></ul>
    ${big('Pick the type from what your AI looks at: pictures, sounds, words or numbers.')}`,
  '<h2>Quick quiz</h2><p>The worksheet: fill in the blanks, then choose the correct answers. Get them all right to finish the chapter and earn 100 XP.</p>',
];
const REAL = [
  'Open RoboCoders Studio. On the home screen, click AI & ML (Artificial Intelligence and Machine Learning).',
  'In My Projects, click the blue Create New Project button. Type a name, choose Images, then click Create project.',
  'Open your project. Name two classes Cat and Dog, then add 10 pictures to each with Upload or Webcam.',
  'Click Train Model and wait for "Training Complete". Then test with a new picture in the Testing section.',
  'Click Create New Project and look at the kinds of data: Images, Text, Numbers and Sounds.',
  null,
];
const WORDS = [['RoboCoders Studio', 'One app to code with blocks, build AI and program robots'], ['Home screen', 'The first screen: Block Coding, Robotics or AI & Machine Learning'],
  ['My Projects', 'The list of all your saved AI projects'], ['Project', 'One AI you are building, with a name and a type'], ['Class', 'A label you want the AI to recognise, like Cat'],
  ['Example', 'One picture, sound or sentence you add to a class'], ['Train', 'The AI learns the patterns from your examples'], ['Test', 'Try the AI on a new example it has never seen'],
  ['Prediction', 'The AI\'s answer, and how sure it is'], ['Export', 'Save your model so you can use it in your projects'],
  ['Image Classifier', 'AI that learns from pictures'], ['Audio Classifier', 'AI that learns from sounds'], ['Text Classifier', 'AI that learns from sentences'], ['Numbers Classifier', 'AI that learns from numbers']];

// --- the practice Studio ---------------------------------------------------------------------------------
export const TYPES = [['images', 'Images', 'Train a model to recognise pictures from your camera or files'], ['text', 'Text', 'Train a model to understand different kinds of phrases or sentences'],
  ['numbers', 'Numbers', 'Train a model to make decisions from number values', true], ['sounds', 'Sounds', 'Train a model to recognise different sounds from your microphone']];
const PROJECTS = [['Happy or Sad', 'Text Classifier', 2], ['Fruit Finder', 'Image Classifier', 2], ['Clap or Snap', 'Sound Classifier', 2]];
export const TYPE_NAME = { images: 'Image Classifier', text: 'Text Classifier', numbers: 'Numbers Classifier', sounds: 'Sound Classifier' };
/** the home screen's options: [key, age, icon, name, what it says, what it is for (book)] */
const HOME = [['blocks', '7+', ic.blocks, 'Blocks', 'Code with playful puzzle-shaped blocks', 'Code: build games with blocks.'],
  ['robotics', '10+', ic.robot, 'Robotics', 'Program and control real robots and microcontrollers', 'Robotics: program real robots.'],
  ['ai', '10+', ic.ai, 'AI & ML', 'Train custom AI models to recognise images, text and sounds', 'Build AI: teach computers to recognise things.']];
/** step 5: the 4 types [key, name, what it learns from, the book's examples] and the jobs to match [job, type] */
export const KINDS = [['images', 'Image Classifier', 'Photos from a camera or uploaded files', 'Cat vs Dog, Apple vs Banana, Happy vs Sad Face'],
  ['sounds', 'Audio Classifier', 'Sounds from a microphone (record Background Noise too)', 'Clap vs Snap, Loud vs Quiet'],
  ['text', 'Text Classifier', 'Written sentences', 'Positive vs Negative, Happy vs Sad, Question vs Answer'],
  ['numbers', 'Numbers Classifier', 'Number values (coming soon in the Studio)', 'Hours of Sleep → Tired or Fresh, Study Time → Pass or Fail']];
export const JOBS = [['Cat or dog, from photos', 'images'], ['Clap or snap', 'sounds'], ['Happy or sad sentences', 'text'], ['Hours of sleep → Tired or Fresh', 'numbers'],
  ['Apple or banana, from photos', 'images'], ['Loud or quiet', 'sounds'], ['Question or answer', 'text'], ['Study time → Pass or Fail', 'numbers']];
/** a class name → the kind of picture it takes ('cat' | 'dog' | null) */
export const kindOf = (name) => { const n = String(name).trim().toLowerCase().replace(/s$/, ''); return n === 'cat' || n === 'dog' ? n : null; };

export const bar = (sub = 'Machine Learning Environment', back = false) => `<header class="st-bar"><b class="st-logo">ROBOCODERS</b><span class="ml-env">${sub}</span><span class="st-mb">File</span><span class="st-mb">Help</span>
  ${back ? `<button type="button" class="ml-back" data-back>${icon(ic.back)}Back</button>` : ''}</header>`;
const homeView = () => `<div class="st-home ml-v" data-v="home"><h3>What would you like to do?</h3><div class="st-picks"><p>Block Coding</p><p>Robotics</p>
  ${HOME.map(([k, age, d, t, s], i) => `${i === 2 ? '<p class="st-wide">Artificial Intelligence and Machine Learning</p>' : ''}<button type="button" class="st-pick${i === 2 ? ' st-wide' : ''}" data-home="${k}"><i class="st-age">Ages ${age}</i>${icon(d)}<b>${t}</b><small>${s}</small></button>`).join('')}</div></div>`;
export const projectsView = () => `<div class="ml-v ml-projects" data-v="projects"><div class="ml-ph"><button type="button" class="ml-mine" data-mine>My Projects</button><span class="ml-search">${icon(ic.search)}Search projects…</span><button type="button" class="ml-new" data-new>Create New Project</button></div>
  <table class="ml-tbl"><thead><tr><th>Project details</th><th>Type</th><th>Classes</th></tr></thead><tbody>${PROJECTS.map((r) => row(r)).join('')}</tbody></table></div>`;
export const row = ([n, t, c], nu) => `<tr${nu ? ' class="ml-nu"' : ''}><td><b>${esc(n)}</b><small>${nu ? 'Just created' : '+ Add description'}</small></td><td><span class="ml-type">${t}</span></td><td>${c}</td></tr>`;
export const popup = () => `<div class="ml-pop" hidden><div class="ml-dlg" role="dialog" aria-label="Create a new ML project"><h4>Create a new ML project</h4><small>Choose a name and the type of data your model will learn from.</small>
  <label>Project name<input data-name maxlength="40" placeholder="e.g. Detect Cats and Dogs" autocomplete="off"></label>
  <label>Description <i>(optional)</i><input data-desc maxlength="80" placeholder="Briefly describe what your model will do…" autocomplete="off"></label>
  <p>What kind of data will you use to train your model?</p>
  <div class="ml-types">${TYPES.map(([k, t, d, soon]) => `<button type="button" data-type="${k}" aria-pressed="false"${soon ? ' class="soon"' : ''}>${soon ? '<em>Coming soon</em>' : ''}${icon(ic[k])}<b>${t}</b><small>${d}</small></button>`).join('')}</div>
  <div class="ml-acts"><button type="button" data-cancel>Cancel</button><button type="button" class="ml-go" data-create disabled>Create project</button></div></div></div>`;
export const win = (body, sub, back) => `<div class="st-win ml-win">${bar(sub, back)}${body}</div><p class="ch-fb" aria-live="polite"></p>`;
const classCard = (i, name, edit) => `<section class="ml-class" data-c="${i}"><header>${edit ? `<input value="${esc(name)}" maxlength="20" aria-label="Class ${i + 1} name" spellcheck="false" autocomplete="off">` : `<b>${esc(name)}</b>`}</header>
  <div class="ml-add">${edit ? `<button type="button" data-up="${i}">${icon(ic.upload)}Upload</button><button type="button" data-snap="${i}">${icon(ic.webcam)}Webcam</button>` : `<button type="button" data-more="${i}">${icon(ic.upload)}Upload more</button>`}</div>
  <p class="ml-cnt"><b>0</b> / 10 image samples</p><div class="ml-thumbs"></div></section>`;
export const sub = (name = 'Cat Vs Dog') => `<div class="ml-sub"><b>Image Classifier</b><span class="ml-tag">${esc(name)}</span><span class="ml-up">Upload Classes from Folder</span>${loop(['Train', 'Test', 'Use'], 'The three steps')}</div>`;
export const CHART = '<svg class="ml-chart" viewBox="0 0 160 80" aria-hidden="true"><path class="ml-ax" d="M14 6v62h140"/><path class="ml-acc" d="M14 66 L22 60 L30 48 L38 40 L46 22 L60 18 L80 14 L100 12 L130 10 L154 9" pathLength="1"/><text x="80" y="78">Accuracy as it learns</text></svg>';
export const bars = () => `<div class="ml-bars">${['Cat', 'Dog'].map((n, i) => `<p data-bar="${i}"><b>${n}</b><span><i></i></span><em>–</em></p>`).join('')}</div>`;

// each step's missions: [key, tab title, what Robo says, the step's goals it needs, what you learned]
export const MISSIONS = [
  [['three', 'Three options', 'This is RoboCoders Studio! Tap each of the <b>3 options</b> to find out what it does.', [0], 'RoboCoders Studio is one app to <b>code</b>, <b>build AI</b> and program <b>robots</b>.'],
    ['open', 'Open AI & ML', 'Click <b>AI &amp; ML</b>. Then find where your projects are saved, and click <b>Create New Project</b>.', [1, 2, 3], '<b>My Projects</b> keeps every AI project you make. <b>Create New Project</b> starts a new one.']],
  [['create', 'Create a project', 'Click <b>Create New Project</b>. Give it a name, choose <b>Images</b>, then click <b>Create project</b>.', [0, 1, 2], 'every project has a <b>name</b> and a <b>type</b>. Your new project is now in My Projects.']],
  [['classes', 'Create classes', 'Name the first class <b>Cat</b> and the second class <b>Dog</b>. Tap a name to change it.', [0], 'a <b>class</b> is a label the AI will learn, like Cat or Dog.'],
    ['examples', 'Add examples', 'Add at least <b>10 pictures</b> to each class. Use <b>Upload</b> or <b>Webcam</b>.', [1, 2], 'every class needs at least 10 examples, and different-looking ones help the AI learn.']],
  [['train', 'Train', 'Your classes have 10 examples each. Click <b>Train Model</b> and watch it learn!', [0], 'training is when the AI finds the patterns in your examples.'],
    ['test', 'Test', 'Test with a picture the AI has never seen. Then try the <b>tricky cat</b>. Wrong? Fix it!', [1, 2], 'testing shows if the AI is right. If it is wrong, <b>add more examples and train again</b>.'],
    ['use', 'Use', 'Your AI works! Click <b>Export Model</b> so you can use it in your projects.', [3], 'export saves your model, so your sprites can use it. You will do that in Chapter 4.']],
  [['types', 'The 4 types', 'Tap each card to find out what that AI learns from.', [0], 'Images, Sounds, Text and Numbers: the 4 types of AI you can build.'],
    ['match', 'Which type?', 'Which type of AI would you build for this job?', [1], 'look at what the AI gets: a picture, a sound, a sentence or a number. That tells you the type.']],
];

// the practice Studio for each Learn step (shared by the step's missions)
const AFTER = [
  win(`${homeView()}${projectsView()}${popup()}<div class="ml-info" hidden></div>`, 'RoboCoders Studio'),
  win(`${projectsView()}${popup()}`),
  win(`${sub()}<div class="ml-work ml-two">${classCard(0, 'Class 1', true)}${classCard(1, 'Class 2', true)}</div>`, undefined, true),
  win(`${sub()}<div class="ml-work"><div class="ml-col">${classCard(0, 'Cat')}${classCard(1, 'Dog')}</div>
    <section class="ml-panel ml-trainp"><header>Training</header>${CHART}<p class="ml-st">Not trained yet</p><button type="button" class="ml-go" data-train>Train Model</button></section>
    <section class="ml-panel ml-testp"><header>Testing<button type="button" class="ml-exp" data-export disabled>${icon(ic.export)}Export Model</button></header><div class="ml-pic"></div>
      <div class="ml-add"><button type="button" data-newpic disabled>${icon(ic.upload)}New picture</button><button type="button" data-tricky disabled>${icon(ic.upload)}Tricky cat</button></div>${bars()}</section></div>`, undefined, true)
];
/** step 5's two missions each have their own activity */
const ACTS = [, , , , {
  types: `<div class="ml-tcards">${KINDS.map(([k, n, from, ex]) => `<button type="button" class="ml-tc" data-kind="${k}" aria-expanded="false">${icon(ic[k])}<b>${n}</b><span><small>Learns from: ${from}</small><small>Examples: ${ex}</small></span></button>`).join('')}</div><p class="ch-fb" aria-live="polite"></p>`,
  match: `<div class="ml-jobs"><p class="ml-job" aria-live="polite"></p><p class="ai-n"></p><div class="acts ml-jbtn">${KINDS.map(([k, n]) => btn(`data-job="${k}"`, `${icon(ic[k])}${n.replace(' Classifier', '')}`, '')).join('')}</div></div><p class="ch-fb" aria-live="polite"></p>` }];
/** where to click for each goal (the glow), per step */
const GLOW = [['.st-picks', '[data-home="ai"]', '[data-mine]', '[data-new]'], ['[data-name]', '.ml-types', '[data-create]'],
  ['[data-c] input', '[data-c="0"] .ml-add', '[data-c="1"] .ml-add'], ['[data-train]', '[data-newpic]', '[data-tricky]', '[data-export]'], ['.ml-tcards', '.ml-jbtn']];

/** #/aiml/ch2. p: { done, store, finish(id), player(), book } */
export function renderAiChapter2(el, p) {
  let glowFix = null; // step 4: the next thing to click while fixing a wrong guess
  const ch = aiChapter(el, p, { id: AI_CH2_ID, num: 2, title: 'Meet RoboCoders Studio', key: 'ai2:goals', steps: AI_CH2_STEPS, learn: LEARN, real: REAL, words: WORDS, quiz: QUIZ,
    doneText: 'You can open RoboCoders Studio, create an AI project, train, test and export it, and you know the 4 types of AI projects.',
    glow: (i, g) => (i === 1 && sc[1].querySelector('.ml-pop').hidden ? '[data-new]' : i === 3 && g === 2 && glowFix ? glowFix : GLOW[i]?.[g]) }, MISSIONS, ACTS, AFTER);
  const { sc, has, t, on, fb, later, lock, loopAt, shake, start, pane, glow } = ch;
  const box = (i) => sc[i].querySelector('.ai-step'), W = (i) => sc[i].querySelector('.ml-win');
  const view = (w, v) => w.querySelectorAll('.ml-v').forEach((x) => { x.hidden = x.dataset.v !== v; });

  // 1 · the home screen: each option says what it is for; AI & ML opens My Projects once all three are known
  { const w = W(0), seen = new Set(has(0, 0) ? HOME.map(([k]) => k) : []), info = w.querySelector('.ml-info');
    view(w, has(0, 1) ? 'projects' : 'home');
    on(w, '[data-home]', (b) => {
      const k = b.dataset.home; seen.add(k); b.classList.add('seen'); sfx.move();
      if (k === 'ai' && seen.size === 3 && has(0, 0)) { view(w, 'projects'); info.hidden = true; fb(box(0), 'This is the AI &amp; Machine Learning screen.', 'ok'); return t(0, 1); }
      info.hidden = false; info.innerHTML = `<b>${HOME.find((x) => x[0] === k)[3]}</b>${HOME.find((x) => x[0] === k)[5]}`;
      fb(box(0), seen.size < 3 ? `${seen.size} of 3 options found.` : 'All 3 found! Now open AI &amp; ML.', seen.size < 3 ? '' : 'ok'); if (seen.size === 3) t(0, 0);
    });
    on(w, '[data-mine]', () => { sfx.right(); fb(box(0), 'Yes! <b>My Projects</b> is where all your AI projects are saved.', 'ok'); t(0, 2); });
    on(w, '[data-new]', () => {
      if (!has(0, 2)) { sfx.wrong(); return fb(box(0), 'First find where your projects are saved. Look at the top left.', 'no'); }
      w.querySelector('.ml-pop').hidden = false; sfx.ok(); fb(box(0), 'The popup opened! You will fill it in, in the next step.', 'ok'); t(0, 3);
      setTimeout(() => { w.querySelector('.ml-pop').hidden = true; }, 2500);
    });
    on(w, '.ml-pop [data-cancel]', () => { w.querySelector('.ml-pop').hidden = true; }); }

  // 2 · the Create a new ML project popup: name, type, Create project. Numbers is coming soon.
  { const w = W(1), pop = w.querySelector('.ml-pop'), name = w.querySelector('[data-name]'), saved = p.store.get('ai2:proj', null); let type = null;
    const ready = () => { w.querySelector('[data-create]').disabled = !(name.value.trim() && type); };
    if (saved && has(1, 2)) w.querySelector('tbody').insertAdjacentHTML('afterbegin', row([saved.name, TYPE_NAME[saved.type], 0], true));
    on(w, '[data-new]', () => { pop.hidden = false; name.focus(); sfx.move(); glow(1); });
    on(w, '[data-cancel]', () => { pop.hidden = true; glow(1); });
    name.addEventListener('input', () => { ready(); if (name.value.trim().length >= 3) t(1, 0); });
    on(w, '[data-type]', (b) => {
      if (b.classList.contains('soon')) { sfx.wrong(); shake(b); return fb(box(1), 'Numbers is coming soon. Pick another type.', 'no'); }
      type = b.dataset.type; w.querySelectorAll('[data-type]').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); sfx.move(); ready();
      fb(box(1), type === 'images' ? 'Images: it will learn from pictures. Perfect for cats and dogs!' : `${b.querySelector('b').textContent}: good choice! For cats and dogs, Images works best.`, 'ok'); t(1, 1);
    });
    on(w, '[data-create]', () => {
      const n = name.value.trim().slice(0, 40); p.store.set('ai2:proj', { name: n, type });
      w.querySelector('.ml-nu')?.remove(); w.querySelector('tbody').insertAdjacentHTML('afterbegin', row([n, TYPE_NAME[type], 0], true));
      pop.hidden = true; sfx.ok(); fb(box(1), `Your project "${esc(n)}" is saved in My Projects!`, 'ok'); t(1, 2);
    }); }

  // 3 · classes and examples: name the classes, then Upload (4 pictures) or Webcam (1) until each has 10
  { const w = W(2), names = has(2, 0) ? ['Cat', 'Dog'] : ['Class 1', 'Class 2'], n = has(2, 0) ? [has(2, 1) ? 10 : 0, has(2, 2) ? 10 : 0] : [0, 0];
    const draw = () => {
      w.querySelectorAll('[data-c]').forEach((c, i) => {
        c.querySelector('input').value = names[i]; const k = kindOf(names[i]);
        c.querySelector('.ml-cnt').innerHTML = `<b>${n[i]}</b> / 10 image samples`; c.classList.toggle('full', n[i] >= 10);
        c.querySelector('.ml-thumbs').innerHTML = k ? Array.from({ length: n[i] }, (_, j) => `<i>${pic(k, j)}</i>`).join('') : '';
      });
    };
    draw(); loopAt(w, 0);
    w.querySelectorAll('[data-c] input').forEach((inp, i) => inp.addEventListener('change', () => {
      names[i] = inp.value.trim().slice(0, 20) || `Class ${i + 1}`; draw();
      const k = names.map(kindOf);
      if (k.includes('cat') && k.includes('dog')) { sfx.right(); fb(box(2), 'Two classes: <b>Cat</b> and <b>Dog</b>. These are the answers your AI can give.', 'ok'); t(2, 0); }
      else if (k[i]) sfx.move(); else fb(box(2), 'Name them <b>Cat</b> and <b>Dog</b>, so the AI knows what to learn.');
    }));
    const add = (i, many) => {
      const k = kindOf(names[i]);
      if (!k) { sfx.wrong(); return fb(box(2), 'Name this class <b>Cat</b> or <b>Dog</b> first.', 'no'); }
      n[i] += many; sfx.move(); draw();
      const other = n[1 - i] >= 10 ? '' : ` ${names[1 - i]} needs ${10 - n[1 - i]} more.`;
      fb(box(2), n[i] >= 10 ? `${esc(names[i])} has ${n[i]} examples.${other || ' Every class has 10. Ready to train!'}` : `${esc(names[i])}: ${n[i]} of 10. Keep going!`, n[i] >= 10 ? 'ok' : '');
      names.forEach((x, j) => { if (n[j] >= 10) t(2, kindOf(x) === 'cat' ? 1 : 2); });
    };
    on(w, '[data-up]', (b) => add(+b.dataset.up, 4));
    on(w, '[data-snap]', (b) => { const c = b.closest('[data-c]'); c.classList.remove('flash'); void c.offsetWidth; c.classList.add('flash'); add(+b.dataset.snap, 1); }); }

  // 4 · train (a chart draws as it learns), test (new picture, then a tricky cat it gets wrong until it has more cat examples), export
  { const w = W(3), n = [10, 10], st = w.querySelector('.ml-st'); let trainedCats = has(3, 0) ? 10 : 0, wrong = false;
    if (has(3, 2)) { n[0] = 14; trainedCats = 14; }
    const draw = () => {
      w.querySelectorAll('[data-c]').forEach((c, i) => { c.querySelector('.ml-cnt').innerHTML = `<b>${n[i]}</b> image samples`; c.querySelector('.ml-thumbs').innerHTML = Array.from({ length: n[i] }, (_, j) => `<i>${j >= 10 && !i ? cat('#d6d3d1', true) : pic(i ? 'dog' : 'cat', j)}</i>`).join(''); });
      const ready = trainedCats > 0; lock(w, '[data-newpic], [data-tricky]', !ready); w.querySelector('[data-export]').disabled = !has(3, 2);
      if (ready) { w.querySelector('.ml-trainp').classList.add('done'); st.textContent = 'Training complete'; w.querySelector('[data-train]').textContent = 'Train Again'; }
      loopAt(w, !ready ? 0 : !has(3, 2) ? 1 : !has(3, 3) ? 2 : 3);
    };
    draw();
    const predict = (catP) => w.querySelectorAll('[data-bar]').forEach((b, i) => { const v = i ? 100 - catP : catP; b.querySelector('i').style.width = `${v}%`; b.querySelector('em').textContent = `${v.toFixed(1)}%`; b.classList.toggle('ml-top', v > 50); });
    on(w, '[data-train]', async (b) => {
      lock(w, 'button', true); const tp = w.querySelector('.ml-trainp'); tp.classList.remove('done'); tp.classList.add('run'); sfx.move();
      for (let e = 1; e <= 50; e += 7) { st.textContent = `Training… round ${Math.min(e, 50)} of 50`; await later(160); }
      tp.classList.replace('run', 'done'); trainedCats = n[0]; lock(w, 'button', false); draw(); sfx.ok();
      fb(box(3), wrong && n[0] > 10 ? 'Trained again with your new cat examples. Test the tricky cat again!' : 'Training complete! The model learned from your examples. Now test it.', 'ok');
      if (wrong && n[0] > 10) glowFix = '[data-tricky]';
      t(3, 0); b.blur();
    });
    on(w, '[data-newpic]', async () => {
      w.querySelector('.ml-pic').innerHTML = `${cat('#a8a29e')}<small>A new picture</small>`; predict(50); sfx.move(); await later(600); predict(88.6);
      fb(box(3), 'Cat: 88.6%. It is right, and it has never seen this picture before!', 'ok'); t(3, 1);
    });
    on(w, '[data-tricky]', async () => {
      w.querySelector('.ml-pic').innerHTML = `${cat('#d6d3d1', true)}<small>A cat with folded ears</small>`; predict(50); sfx.move(); await later(600);
      if (trainedCats < 14) {
        predict(42); wrong = true; sfx.wrong(); glowFix = '[data-more="0"]';
        fb(box(3), 'Oops! It says <b>Dog</b>, but it is a cat. None of its cat examples had folded ears. Click <b>Upload more</b> on Cat, then train again.', 'no');
      } else { predict(86.2); wrong = false; glowFix = null; sfx.right(); fb(box(3), 'Cat: 86.2%. More examples fixed it!', 'ok'); t(3, 2); draw(); }
      glow(3);
    });
    on(w, '[data-more]', () => {
      if (!wrong) { sfx.wrong(); return fb(box(3), 'Test the tricky cat first.', 'no'); }
      n[0] = 14; draw(); sfx.move(); glowFix = '[data-train]'; glow(3); fb(box(3), 'You added 4 cats with folded ears. Now click <b>Train Again</b>.');
    });
    on(w, '[data-export]', () => { sfx.ok(); fb(box(3), 'Model exported! You can now use it with blocks in your projects. You will do that in Chapter 4.', 'ok'); t(3, 3); draw(); }); }

  // 5 · the 4 types: flip the cards, then match jobs to types
  { const b5 = pane(4, 'types'), b6 = pane(4, 'match'), seen = new Set(has(4, 0) ? KINDS.map(([k]) => k) : []); let ji = has(4, 1) ? JOBS.length : 0;
    b5.querySelectorAll('[data-kind]').forEach((c) => c.setAttribute('aria-expanded', String(seen.has(c.dataset.kind))));
    on(b5, '[data-kind]', (c) => {
      c.setAttribute('aria-expanded', 'true'); seen.add(c.dataset.kind); sfx.move();
      fb(b5, seen.size < 4 ? `${seen.size} of 4 types.` : 'All 4 types! Now try "Which type?".', seen.size < 4 ? '' : 'ok'); if (seen.size === 4) t(4, 0);
    });
    const deal = () => {
      b6.querySelector('.ml-job').textContent = ji < JOBS.length ? JOBS[ji][0] : 'All 8 matched!';
      b6.querySelector('.ai-n').innerHTML = JOBS.map((_, k) => `<i class="${k < ji ? 'got' : k === ji ? 'now' : ''}"></i>`).join(''); b6.querySelector('.ml-jbtn').hidden = ji >= JOBS.length;
    };
    deal();
    on(b6, '[data-job]', (b) => {
      const right = JOBS[ji][1];
      if (b.dataset.job !== right) { sfx.wrong(); shake(b); return fb(b6, 'Not quite. What does the AI get here: a picture, a sound, a sentence or a number?', 'no'); }
      sfx.right(); fb(b6, `Yes: ${KINDS.find(([k]) => k === right)[1]}!`, 'ok'); ji++; deal(); if (ji === JOBS.length) t(4, 1);
    }); }

  start();
  return [];
}
