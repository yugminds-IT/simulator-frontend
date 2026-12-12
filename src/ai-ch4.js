// AI & ML · Chapter 4 of the Robo Coders book, "Bringing AI into RoboCoders Studio": Export Model opens the Coding Editor,
// the AI blocks (recognition, status, training, image), the two ways to use AI in a program (react / ask) and how sure it is,
// then the book's project: a block program that names a cat or a dog. AI blocks are drawn like the book's: dark, with the logo.
import { CATS, ROBOT, sb, kv } from './scratch.js';
import { playSound } from './scratch-sound.js';
import { esc, icon, IC, quizGoals } from './scratch-chapter.js';
import { cat, dog, pic, btn, aiChapter, DOG_FUR } from './ai-common.js';
import { ic, win, sub, CHART } from './ai-ch2.js';
import { sfx, muted } from './sfx.js';

export const AI_CH4_ID = 'ai-ch4';

// --- AI blocks ---
const LOGO = '<svg class="mlg" viewBox="0 0 20 20" aria-hidden="true"><g fill="#f97316"><circle cx="10" cy="3.6" r="2.5"/><circle cx="4.5" cy="6.8" r="2.5"/><circle cx="15.5" cy="6.8" r="2.5"/><circle cx="4.5" cy="13.2" r="2.5"/><circle cx="15.5" cy="13.2" r="2.5"/><circle cx="10" cy="16.4" r="2.5"/></g><circle cx="10" cy="10" r="2.2" fill="#fbbf24"/></svg>';
const ML = '--c:#3f4a5c;--e:#2b3442', IMG = '--c:#14b8a6;--e:#0f9488';
/** an AI block: shape as in sb, text with (inputs) and [dropdowns]. img: an image block (teal, no logo) */
export const mb = (shape, text, img = false) => sb(['events', shape, img ? text : `${LOGO}<span class="mls"></span>${text}`]).replace(kv('events'), img ? IMG : ML);
/** every AI block: key → [shape, text, group, what it does (the book), image block?] */
export const BLOCKS = {
  rl: ['rep', 'recognise image (image) (label)', 'recognition', 'Shows the AI a picture and tells you what it found: the class name.'],
  rc: ['rep', 'recognise image (image) (confidence %)', 'recognition', 'Shows the AI a picture and tells you how sure the AI is, as a percentage.'],
  start: ['s', 'start recognition', 'recognition', 'Turns the AI ON: it starts looking through the camera.'],
  stop: ['s', 'stop recognition', 'recognition', 'Turns the AI OFF: it stops looking.'],
  video: ['s', 'turn video [on] on stage', 'recognition', 'Shows the live camera feed on your stage, so you can see what the AI sees!'],
  idc: ['rep', 'identified class', 'recognition', 'Tells you the name of the class the AI just recognised.'],
  conf: ['rep', 'confidence of class [Cat] %', 'recognition', 'Tells you how confident the AI is about a specific class.'],
  isc: ['bool', 'is identified class [Cat] ?', 'recognition', 'Asks "Is this the class?" and answers yes (true) or no (false).'],
  when: ['hat', 'when [Cat] is predicted', 'recognition', 'Automatically runs your code the moment the AI recognises that class.'],
  cat: ['rep', 'Cat', 'recognition', 'A class name block, ready to use in comparisons.'],
  dog: ['rep', 'Dog', 'recognition', 'A class name block, ready to use in comparisons.'],
  istr: ['bool', 'is training [ready] ?', 'status', 'Checks if the training is finished.'],
  ismod: ['bool', 'is the model [ready] ?', 'status', 'Checks if the AI model is loaded and ready to use.'],
  mstat: ['rep', 'model status', 'status', 'Shows the current status of your AI model: loading, ready or error.'],
  add: ['s', 'add training data (image) [Class 1]', 'training', 'Adds a new training example to a class, straight from your code.'],
  train: ['s', 'train new machine learning model', 'training', 'Starts training the AI, just like clicking "Train Model".'],
  clear: ['s', 'clear all training data', 'training', 'Deletes all the training examples and starts fresh.'],
  cimg: ['rep', 'costume image', 'image', 'Gives the AI a picture of the sprite\'s current costume.', true],
  bimg: ['rep', 'backdrop image', 'image', 'Gives the AI a picture of the current stage backdrop.', true],
  shot: ['s', 'save screenshot to costume', 'image', 'Takes a picture of the stage and saves it as a new costume for your sprite.', true],
  wimg: ['rep', 'webcam image', 'image', 'Gives the AI a picture from the live webcam.', true],
};
const blk = (k, text) => { const [shape, t, , , img] = BLOCKS[k]; return mb(shape, text || t, img); };
const GROUPS = [['status', 'Status blocks', 'These check if the AI is ready.'], ['training', 'Training blocks', 'These let you train the AI from inside your code.'], ['image', 'Image blocks', 'These give the AI pictures to use!']];
/** what a block says when you click it in Explore (a pretend run) */
const DEMO = { istr: 'true', ismod: 'true', mstat: 'ready', add: 'Cat now has 11 examples', train: 'Training… done!', clear: 'Cat: 0, Dog: 0 examples', cimg: 'the costume picture', bimg: 'the backdrop picture', shot: 'New costume: screenshot1', wimg: 'what the webcam sees' };

const SND = { meow: { notes: [[620, 980, 0, 0.14, 'sawtooth'], [980, 560, 0.14, 0.3, 'sawtooth']] }, woof: { notes: [[320, 170, 0, 0.11, 'square'], [300, 150, 0.2, 0.13, 'square']] } };
const hear = (k) => { if (!muted()) playSound(SND[k], { volume: 40 }); };

// the quiz: the book's worksheet
const QUIZ = [
  { title: 'Fill in the blanks', kind: 'blank', qs: [
    { q: 'To open the coding editor with your AI model, you click "___ Model" after training.', a: 'Export' },
    { q: 'The "start recognition" block turns the AI ___ so it begins looking through the camera.', a: 'ON' },
    { q: 'The "identified class" block tells you the ___ of the class the AI just recognised.', a: 'name' },
    { q: 'The confidence value tells us how ___ the AI is about its prediction.', a: 'certain' },
    { q: 'The "add training data" block lets you add a new ___ example to a class from inside your code.', a: 'training' }] },
  { title: 'Choose the correct answer', kind: 'mcq', qs: [
    { q: 'What do the special AI blocks in the coding editor allow your Scratch project to do?', opts: ['Play music automatically', 'Use the trained machine learning model', 'Connect to the internet', 'Draw pictures'], a: 1, why: 'AI blocks let your program use the model you trained.' },
    { q: 'What does the "stop recognition" block do?', opts: ['Deletes your AI model', 'Starts the camera', 'Turns the AI OFF so it stops looking', 'Saves your project'], a: 2, why: 'stop recognition turns the AI off.' },
    { q: 'What does a confidence value of 91% mean?', opts: ['The AI is 91% confused', 'The AI is 91% sure about its answer', 'The AI made 91 mistakes', 'The AI needs 91 more pictures'], a: 1, why: 'Confidence is how sure the AI is.' },
    { q: 'Which block automatically runs your code the moment the AI recognises a class?', opts: ['identified class', 'stop recognition', 'when [Class] is predicted', 'is identified class'], a: 2, why: 'The "when … is predicted" hat block starts your code by itself.' },
    { q: 'What does the "turn video on stage" block do?', opts: ['Records a video and saves it', 'Shows the live camera feed on your stage', 'Plays a video file', 'Turns off the camera'], a: 1, why: 'It shows what the camera sees on the stage.' }] },
];
export const AI_CH4_STEPS = [
  { name: 'Open the Coding Editor', hint: 'Open your project, train, export, find the AI blocks', goals: ['Open the Cat Vs Dog project', 'Train the model', 'Click Export Model', 'Find your AI blocks'], ic: IC.window || ic.ai },
  { name: 'Recognition blocks', hint: 'Click blocks to run them: turn the AI on, ask it, turn it off', goals: ['Click start recognition', 'Turn the video on', 'Ask the identified class', 'Ask how confident it is', 'Click stop recognition'], ic: ic.webcam },
  { name: 'Status, training, image', hint: 'Explore 3 groups of AI blocks, then match blocks to jobs', goals: ['Try the status blocks', 'Try the training blocks', 'Try the image blocks', 'Match 6 jobs to their blocks'], ic: ic.blocks },
  { name: 'Two ways to use AI', hint: 'Let the AI react, then see how sure it is', goals: ['Code what happens for a cat', 'Code what happens for a dog', 'Show the AI a cat and a dog', 'Sort 4 answers: sure or not sure'], ic: ic.ai },
  { name: 'Project: Cat or Dog', hint: 'Set up the sprite, code it, run it', goals: ['Set up the sprite with 4 costumes', 'Build the Cat check', 'Build the Dog check', 'Add the Space key script', 'Run it: see Cat and Dog'], ic: 'M5 3l14 9-14 9z' },
  { name: 'Quiz', hint: 'Fill in the blanks, then choose the correct answers', goals: quizGoals(QUIZ), ic: IC.quiz },
];

const big = (t) => `<p class="ai-big"><b>Big idea</b>${t}</p>`;
const OUTCOMES = ['Opening the Coding Editor', 'Meet the AI blocks', 'Blocks for image classification', 'How AI blocks connect to coding blocks'];
const LEARN = [
  `<h2>Opening the Coding Editor</h2><ol class="ai-steps"><li>Open your project, for example "Cat Vs Dog".</li><li>Train your AI model and wait for the training to complete.</li><li>Click <b>Export Model</b>.</li><li>The RoboCoders Coding Editor opens, and you can start coding!</li></ol>
    <p>Your coding blocks go in the middle. Your AI blocks are in their own category at the bottom of the list, named after your project.</p>${big('Export Model puts your trained AI into the Coding Editor as blocks.')}
    <h4>In this chapter you will learn</h4><ul class="feat">${OUTCOMES.map((o) => `<li>${o}</li>`).join('')}</ul>`,
  `<h2>The recognition blocks</h2><p>These ask the AI: "What do you see?"</p><ul class="feat"><li><span><b>start recognition</b> turns the AI ON. <b>stop recognition</b> turns it OFF.</span></li>
    <li><span><b>turn video on stage</b> shows the live camera on your stage.</span></li><li><span><b>identified class</b> tells you the class name the AI just recognised.</span></li>
    <li><span><b>confidence of class</b> tells you how sure the AI is about a class.</span></li><li><span><b>recognise image</b> shows the AI a picture and tells you the label or the confidence.</span></li></ul>
    ${big('Click a block to run it, just like any Scratch block.')}`,
  `<h2>Status, training and image blocks</h2><ul class="feat"><li><span><b>Status blocks</b> check if the AI is ready: is training ready? is the model ready? model status.</span></li>
    <li><span><b>Training blocks</b> train the AI from your code: add training data, train new model, clear all training data.</span></li>
    <li><span><b>Image blocks</b> give the AI pictures: costume image, backdrop image, webcam image, and save screenshot to costume.</span></li></ul>${big('Each AI block has one job.')}`,
  `<h2>How AI works inside a program</h2><p>The AI looks at the picture, works out what it is, and helps the program decide what to do next.</p>
    <ul class="feat"><li><span><b>1. Let the AI react:</b> it starts an action as soon as it recognises something. Cat detected → "Meow!"</span></li>
    <li><span><b>2. Ask the AI what it sees:</b> your program asks "What do you see?" and uses the answer to decide.</span></li></ul>
    <h4>How sure is the AI?</h4><p>91% confidence: "I'm sure that's a dog!" 55%: "Hmm… I'm not sure." The higher the confidence, the more certain the AI is.</p>${big('AI blocks give the answer. Coding blocks decide what to do with it.')}`,
  `<h2>Project: Cat or Dog</h2><p><b>Aim:</b> train an AI to recognise cats and dogs, then name each picture.</p><ol class="ai-steps"><li><b>Set up the project:</b> Cats vs Dogs, Images, 10 pictures per class, Train Model, Export Model.</li>
    <li><b>Set up the sprite:</b> delete the default sprite, upload one picture as a new sprite, then upload the others as costumes.</li>
    <li><b>Code it:</b> forever, if recognise image (costume image) (label) = Cat, say Cat. The same for Dog. When Space is pressed, next costume.</li><li><b>Run it:</b> click the green flag and press Space to switch pictures.</li></ol>
    ${big('Your program asks the AI about each costume, then says its answer.')}`,
  '<h2>Quick quiz</h2><p>The worksheet: fill in the blanks, then choose the correct answers. Get them all right to finish the chapter and earn 100 XP.</p>',
];
const REAL = [
  'Open your Cat Vs Dog project, click Train Model, then Export Model. In the Coding Editor, click your project\'s category at the bottom of the list.',
  'In the Coding Editor, click start recognition, then turn video on stage. Click identified class to see what the AI sees.',
  'Click your AI category and find the status, training and image blocks. Click one to see what it reports.',
  'Drag in when [Cat] is predicted and add say Meow! Do the same for Dog. Hold a cat picture up to the webcam.',
  'Delete the default sprite, upload a cat picture as a sprite and the others as costumes, then build the forever script from the book.',
  null,
];
const WORDS = [['Export Model', 'Opens the Coding Editor with your trained AI inside'], ['Coding Editor', 'Where you build programs with blocks'], ['AI blocks', 'Special blocks that use your trained model'],
  ['start recognition', 'Turns the AI on: it looks through the camera'], ['stop recognition', 'Turns the AI off'], ['identified class', 'The name of the class the AI just recognised'],
  ['Confidence', 'How sure the AI is, as a percentage'], ['when [Cat] is predicted', 'Runs code the moment the AI recognises that class'], ['costume image', 'A picture of the sprite\'s costume, for the AI'],
  ['Label', 'The class name the AI gives as its answer'], ['Costume', 'One of a sprite\'s pictures'], ['next costume', 'Switches the sprite to its next picture']];

// --- pictures ---
/** step 5: the pictures to upload as the sprite and its costumes */
export const PICS = [['cat', cat('#78716c')], ['dog', dog('#a16207', '#422006')], ['cat', cat('#fb923c')], ['dog', dog('#1f2937', '#111827')]];
const TOYS = { cat: cat('#fde68a'), dog: dog(...DOG_FUR[3]) };
const Cap = (k) => k[0].toUpperCase() + k.slice(1);

// --- step 1: the trained project, then the Coding Editor ---
const ED_CATS = [...CATS.map((k) => [k.id, k.name, k.c]), ['images', 'Images', '#14b8a6'], ['ml', 'Cat Vs Dog']];
const EDITOR = `<div class="ml-v c4-ed" data-v="editor" hidden><header class="c4-edbar"><b class="st-logo">ROBOCODERS</b><span>File</span><span>Edit</span><span class="c4-proj">RoboCoders Project</span><span>Tutorials</span></header>
  <div class="c4-edw"><div class="c4-cats">${ED_CATS.map(([k, n, c]) => `<button type="button" data-cat="${k}">${k === 'ml' ? LOGO : `<i style="background:${c}"></i>`}${n}</button>`).join('')}</div>
    <div class="c4-pal"></div><div class="c4-code"><p>Your coding blocks go here</p></div><div class="c4-stg">${ROBOT}</div></div></div>`;
const OPEN = `<div class="ml-v ml-projects" data-v="projects"><div class="ml-ph"><span class="ml-mine">My Projects</span><span class="ml-search">${icon(ic.search)}Search projects…</span><span class="ml-new">Create New Project</span></div>
  <table class="ml-tbl"><thead><tr><th>Project details</th><th>Type</th><th>Classes</th></tr></thead><tbody>
  <tr><td><button type="button" class="c4-pname" data-open><b>Cat Vs Dog</b><small>AI that recognises cats and dogs</small></button></td><td><span class="ml-type">Image Classifier</span></td><td>2</td></tr>
  <tr><td><b>Happy or Sad</b><small>+ Add description</small></td><td><span class="ml-type">Text Classifier</span></td><td>2</td></tr></tbody></table></div>
  <div class="ml-v" data-v="ic" hidden>${sub('Cat Vs Dog')}<div class="ml-work"><div class="ml-col">${['Cat', 'Dog'].map((n, i) => `<section class="ml-class" data-c="${i}"><header><b>${n}</b></header><p class="ml-cnt"><b>10</b> image samples</p><div class="ml-thumbs">${Array.from({ length: 10 }, (_, j) => `<i>${pic(i ? 'dog' : 'cat', j)}</i>`).join('')}</div></section>`).join('')}</div>
    <section class="ml-panel ml-trainp"><header>Training</header>${CHART}<p class="ml-st">Not trained yet</p><button type="button" class="ml-go" data-train>Train Model</button></section>
    <section class="ml-panel ml-testp"><header>Testing<button type="button" class="ml-exp" data-export disabled>${icon(ic.export)}Export Model</button></header><div class="ml-pic">${dog(...DOG_FUR[3])}<small>Dog 91.3%</small></div></section></div></div>
  ${EDITOR}<div class="ml-load" hidden><i class="ml-spin"></i>Opening the Coding Editor…</div>`;

// --- step 2: the live recognition panel: click a block to run it ---
const RUNS = ['start', 'video', 'idc', 'conf', 'isc', 'stop'];
const LIVE = `<div class="c4-live"><div class="c4-runs">${RUNS.map((k) => `<div class="c4-run"><button type="button" data-run="${k}" aria-label="Run ${esc(BLOCKS[k][1])}">${blk(k)}</button><span class="c4-res" hidden></span></div>`).join('')}</div>
  <div class="c4-side"><div class="c4-stage"><span class="c4-ai">AI OFF</span><div class="c4-feed" hidden>${TOYS.cat}</div><div class="c4-sprite">${ROBOT}</div></div>
    <p class="c4-hold">In front of the camera: ${btn('data-hold="cat" aria-pressed="true"', 'Toy cat', '')}${btn('data-hold="dog" aria-pressed="false"', 'Toy dog', '')}</p></div></div><p class="ch-fb" aria-live="polite"></p>`;

// --- step 3: explore the groups, then which block for which job ---
/** [the job (the book), the right block, two others] */
export const JOBS = [['Turn the AI ON so it starts looking through the camera', 'start', ['stop', 'video']], ['Show the live camera feed on the stage', 'video', ['wimg', 'start']],
  ['Tell you the name of the class the AI just recognised', 'idc', ['conf', 'mstat']], ['Run your code the moment the AI recognises a class', 'when', ['isc', 'idc']],
  ['Give the AI a picture of the sprite\'s costume', 'cimg', ['bimg', 'shot']], ['Start training the AI, like clicking "Train Model"', 'train', ['add', 'clear']]];

// --- step 4: let the AI react, and how sure it is ---
const REACT = [['meow', 'looks', 's', 'say (Meow!)'], ['woof', 'looks', 's', 'say (Woof!)'], ['costume', 'looks', 's', 'next costume']];
/** the AI's answers: [class, confidence %] (the book: 91% sure, 55% not sure) */
export const SURE = [['Dog', 91], ['Cat', 55], ['Cat', 97], ['Dog', 58]];
export const isSure = (pc) => pc >= 80;

// --- step 5: the book's program, with gaps to fill ---
/** gaps in the order they are filled: [key, the block that fits] */
export const GAPS = [['r1', 'rl'], ['i1', 'cimg'], ['c1', 'cat'], ['r2', 'rl'], ['i2', 'cimg'], ['c2', 'dog'], ['nc', 'next']];
const PAL5 = ['rl', 'rc', 'cimg', 'bimg', 'wimg', 'cat', 'dog', 'next'];
const pal5 = (k) => (k === 'next' ? sb(['looks', 's', 'next costume']) : blk(k));
/** why a block does not fit a gap: gap kind (r, i, c, nc) → picked block → hint */
export function gapHint(gap, k) {
  const g = gap[0] === 'n' ? 'nc' : gap[0];
  if (g === 'r') return k === 'rc' ? 'That one gives how sure the AI is (a number). We need the <b>label</b>: the class name.' : 'This gap needs the AI block that <b>recognises</b> a picture and gives its label.';
  if (g === 'i') return k === 'bimg' ? 'That is a picture of the backdrop. We want the sprite\'s <b>costume</b>.' : k === 'wimg' ? 'That is the webcam. Our pictures are the sprite\'s <b>costumes</b>.' : 'This gap needs a picture to show the AI.';
  if (g === 'c') return `This check is for the <b>${gap === 'c1' ? 'Cat' : 'Dog'}</b>: compare with the ${gap === 'c1' ? 'Cat' : 'Dog'} class block.`;
  return 'When Space is pressed, switch to the <b>next costume</b>.';
}

const MISSIONS = [
  [['open', 'Open and export', 'Click your <b>Cat Vs Dog</b> project. Train it, then click <b>Export Model</b>.', [0, 1, 2], '<b>Export Model</b> opens the <b>Coding Editor</b> with your AI model inside.'],
    ['editor', 'Find the AI blocks', 'This is the Coding Editor! Your AI blocks are at the bottom of the list. Click <b>Cat Vs Dog</b>.', [3], 'your AI blocks have their own category, named after your project.']],
  [['on', 'Turn the AI on', 'Click a block to run it! Click <b>start recognition</b>, then <b>turn video on stage</b>.', [0, 1], '<b>start recognition</b> turns the AI ON. <b>turn video on stage</b> shows what the camera sees.'],
    ['ask', 'Ask what it sees', 'Ask the AI! Click <b>identified class</b>, then <b>confidence of class</b>. Swap the toy and ask again.', [2, 3], '<b>identified class</b> tells you the class name. <b>confidence</b> tells you how sure the AI is.'],
    ['off', 'Turn it off', 'Finished looking? Click <b>stop recognition</b>.', [4], '<b>stop recognition</b> turns the AI OFF, so it stops looking.']],
  [['explore', 'Explore the blocks', 'Tap a group, then tap each of its blocks to see what it does.', [0, 1, 2], '<b>status</b> blocks check if the AI is ready, <b>training</b> blocks teach it from code, <b>image</b> blocks give it pictures.'],
    ['match', 'Which block?', 'Which block does this job?', [3], 'every AI block has one job. Pick the block whose job you need.']],
  [['auto', 'Let the AI react', 'When the AI sees a cat, the sprite says <b>Meow!</b> For a dog: <b>Woof!</b> Tap a block to put it in the glowing gap.', [0, 1, 2], '<b>when [Cat] is predicted</b> runs your code the moment the AI recognises a cat. Quick and easy!'],
    ['sure', 'How sure is it?', 'The AI always says how sure it is. Is it <b>sure</b>, or <b>not sure</b>?', [3], 'confidence tells how certain the AI is. 91%: "I\'m sure!" 55%: "Hmm… I\'m not sure."']],
  [['sprite', 'Set up the sprite', 'Delete the default sprite with the <b>bin</b>. Upload a picture as a new sprite, then add the others as <b>costumes</b>.', [0], 'one sprite with 4 costumes: each costume is a picture to show the AI.'],
    ['code', 'Code it', 'Fill each glowing gap: tap the block that fits!', [1, 2, 3], '<b>recognise image (costume image) (label)</b> asks the AI what the costume shows. The <b>if</b> block decides what to say.'],
    ['run', 'Run it', 'Click the <b>green flag</b>, then press <b>Space</b> to switch pictures. Watch the AI name each one!', [4], 'your program uses AI! It looks at each picture and says what it is.']],
];

const fbp = '<p class="ch-fb" aria-live="polite"></p>';
const stage5 = (cls = '') => `<div class="c4-stage ${cls}"><div class="c4-sprite c4-cos"></div><span class="c4-say" hidden></span></div>`;
const ACTS = [, , {
  explore: `<div class="c4-grps">${GROUPS.map(([k, n]) => btn(`data-grp="${k}" aria-pressed="false"`, n, '')).join('')}</div><div class="c4-blist"></div><div class="c4-what" aria-live="polite"><p>Tap a group to see its blocks.</p></div>${fbp}`,
  match: `<div class="c4-match"><p class="ml-job" aria-live="polite"></p><p class="ai-n"></p><div class="c4-opts"></div></div>${fbp}`,
}, {
  auto: `<div class="c4-auto"><div class="c4-scrs">${['cat', 'dog'].map((k) => `<div class="c4-scr" data-s="${k}">${blk('when', `when [${Cap(k)}] is predicted`)}<button type="button" class="c4-gap" data-slot="${k}" aria-label="The gap under when ${Cap(k)} is predicted"></button></div>`).join('')}</div>
    <div class="c4-rpal">${REACT.map(([k, ...b]) => `<button type="button" data-react="${k}">${sb(b)}</button>`).join('')}</div>
    <div class="c4-side">${stage5('c4-cam')}<p class="c4-show">${btn('data-show="cat" disabled', 'Show a cat', '')}${btn('data-show="dog" disabled', 'Show a dog', '')}</p></div></div>${fbp}`,
  sure: `<div class="c4-sure"><div class="ml-panel ml-testp"><header>Testing</header><div class="ml-pic"></div><div class="ml-bars"><p data-bar="0"><b>Cat</b><span><i></i></span><em></em></p><p data-bar="1"><b>Dog</b><span><i></i></span><em></em></p></div></div>
    <div class="c4-sq"><p class="ml-job"></p><p class="ai-n"></p><div class="acts c4-sure-b">${btn('data-sure="1"', '"I\'m sure!"', '')}${btn('data-sure="0"', '"Hmm… not sure"', '')}</div></div></div>${fbp}`,
}, {
  sprite: `<div class="c4-setup">${stage5('sm')}<div class="c4-pane"><h5>Sprites</h5><div class="c4-tiles"></div><button type="button" class="pill ghost" data-upsprite>${icon(ic.upload)}Upload sprite</button></div>
    <div class="c4-pane"><h5>Costumes</h5><div class="c4-ctiles"></div><button type="button" class="pill ghost" data-upcos disabled>${icon(ic.upload)}Upload costume</button></div>
    <div class="c4-pick" hidden><p>Choose a picture</p><div>${PICS.map(([, x], j) => `<button type="button" data-pk="${j}">${x}</button>`).join('')}</div></div></div>${fbp}`,
  code: `<div class="c4-coding"><div class="c4-left"><div class="c4-p5">${PAL5.map((k) => `<button type="button" data-pb="${k}">${pal5(k)}</button>`).join('')}</div><div class="c4-script c4-spc"></div></div><div class="c4-script c4-main"></div></div>${fbp}`,
  run: `<div class="c4-runw">${stage5('lg')}<div class="c4-ctl"><button type="button" class="pill amber" data-flag>Green flag</button><button type="button" class="pill ghost" data-stop>Stop</button>
    <button type="button" class="pill ghost" data-space>Press Space</button><p class="c4-sees" aria-live="polite"></p></div></div>${fbp}`,
}];
const AFTER = [`<div class="ml-after">${win(OPEN, undefined, false)}</div>`, LIVE];
const GLOW = [['[data-open]', '[data-train]', '[data-export]', '[data-cat="ml"]'], RUNS.filter((k) => k !== 'isc').map((k) => `[data-run="${k}"]`),
  ['[data-grp="status"]', '[data-grp="training"]', '[data-grp="image"]', '.c4-opts'], ['.c4-rpal', '.c4-rpal', '.c4-show', '.c4-sure-b'], [null, '.c4-p5', '.c4-p5', '.c4-p5', '[data-flag]']];

/** #/aiml/ch4. p: { done, store, finish(id), player(), book } */
export function renderAiChapter4(el, p) {
  let glow5 = null; // step 5, set up the sprite: the next thing to click
  const ch = aiChapter(el, p, { id: AI_CH4_ID, num: 4, title: 'Bringing AI into RoboCoders Studio', key: 'ai4:goals', steps: AI_CH4_STEPS, learn: LEARN, real: REAL, words: WORDS, quiz: QUIZ,
    doneText: 'You opened the Coding Editor, used the AI blocks, made the AI react and ask, and built a program that names cats and dogs.',
    glow: (i, g) => (i === 4 && g === 0 ? glow5 : i === 1 && g === 4 && !sc[1].querySelector('.c4-ai.on') ? '[data-run="start"]' : GLOW[i]?.[g]) }, MISSIONS, ACTS, AFTER);
  const { sc, has, t, on, fb, later, loopAt, shake, start, pane, glow } = ch;
  const dots = (m, n, all) => { m.querySelector('.ai-n').innerHTML = Array.from({ length: all }, (_, k) => `<i class="${k < n ? 'got' : k === n ? 'now' : ''}"></i>`).join(''); };
  const say = (bub, text, ms = 2000) => { bub.textContent = text; bub.hidden = false; clearTimeout(bub.t); if (ms) bub.t = setTimeout(() => { bub.hidden = true; }, ms); };

  // 1 · open the project, train, Export Model → the Coding Editor; then find the AI category
  { const box = sc[0].querySelector('.ml-after'), w = box.querySelector('.ml-win'), tp = w.querySelector('.ml-trainp'), st = w.querySelector('.ml-st'), pal = w.querySelector('.c4-pal');
    const view = (v) => { w.querySelectorAll('.ml-v').forEach((x) => { x.hidden = x.dataset.v !== v; }); w.classList.toggle('c4-in-ed', v === 'editor'); };
    const trained = () => { tp.classList.add('done'); st.textContent = 'Training Complete'; w.querySelector('[data-train]').textContent = 'Train Again'; w.querySelector('[data-export]').disabled = false; };
    const showCat = (k) => {
      w.querySelectorAll('[data-cat]').forEach((b) => b.classList.toggle('on', b.dataset.cat === k));
      pal.innerHTML = `<h6>${ED_CATS.find(([x]) => x === k)[1]}</h6>${k === 'ml' ? ['rl', 'start', 'idc', 'when', 'cat'].map((x) => blk(x)).join('') : k === 'images' ? ['cimg', 'wimg'].map((x) => blk(x)).join('') : CATS.find((c) => c.id === k).blocks.slice(0, 4).map(sb).join('')}`;
    };
    showCat('motion');
    if (has(0, 2)) { view('editor'); if (has(0, 3)) showCat('ml'); } else if (has(0, 0)) { view('ic'); if (has(0, 1)) trained(); }
    on(w, '[data-open]', () => { view('ic'); sfx.move(); fb(box, 'Your Cat Vs Dog project, with 10 pictures in each class. Now train it.', 'ok'); t(0, 0); });
    on(w, '[data-train]', async (b) => {
      b.disabled = true; b.textContent = 'Training in progress…'; tp.classList.add('run'); sfx.move();
      for (let e = 1; e <= 50; e += 10) { st.textContent = `Training… round ${e} of 50`; await later(200); }
      tp.classList.replace('run', 'done'); b.disabled = false; trained(); sfx.ok(); fb(box, 'Training Complete! Now click <b>Export Model</b>, at the top of Testing.', 'ok'); t(0, 1);
    });
    on(w, '[data-export]', async () => {
      const load = w.querySelector('.ml-load'); load.hidden = false; sfx.move(); await later(1300); load.hidden = true; view('editor'); sfx.ok();
      fb(box, 'The <b>Coding Editor</b> opened! Your coding blocks go in the middle. Where are your AI blocks?', 'ok'); t(0, 2);
    });
    on(w, '[data-cat]', (b) => {
      showCat(b.dataset.cat); sfx.move();
      if (b.dataset.cat === 'ml') { fb(box, 'Here they are: your <b>AI blocks</b>, in a category named after your project!', 'ok'); t(0, 3); }
      else fb(box, `${b.textContent} blocks. Your AI blocks are further down: look for your project's name.`);
    }); }

  // 2 · click recognition blocks to run them; the toy in front of the camera can be swapped
  { const box = sc[1].querySelector('.c4-live').parentNode, ai = box.querySelector('.c4-ai'), feed = box.querySelector('.c4-feed'); let on1 = false, toy = 'cat', video = false;
    const CONF = { cat: 93.4, dog: 91.2 };
    const res = (k, v) => { const r = box.querySelector(`[data-run="${k}"]`).nextElementSibling; r.textContent = v; r.hidden = false; };
    const power = (x) => { on1 = x; ai.textContent = x ? 'AI ON: looking' : 'AI OFF'; ai.classList.toggle('on', x); };
    if (has(1, 0) && !has(1, 4)) power(true);
    if (has(1, 1)) { video = true; feed.hidden = false; }
    on(box, '[data-hold]', (b) => {
      toy = b.dataset.hold; feed.innerHTML = TOYS[toy]; box.querySelectorAll('[data-hold]').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); sfx.move();
      fb(box, `Now a toy ${toy} is in front of the camera.${video ? '' : ' Turn the video on to see it.'}`);
    });
    on(box, '[data-run]', (b) => {
      const k = b.dataset.run; b.firstElementChild.classList.add('run'); setTimeout(() => b.firstElementChild.classList.remove('run'), 400); sfx.move();
      if (k === 'start') { power(true); fb(box, 'The AI is ON: it is looking through the camera.', 'ok'); return t(1, 0); }
      if (k === 'video') { video = true; feed.hidden = false; fb(box, 'The live camera is on the stage. Now you can see what the AI sees!', 'ok'); return t(1, 1); }
      if (k === 'stop') {
        if (!on1) return fb(box, 'The AI is already OFF.');
        power(false); box.querySelectorAll('.c4-res').forEach((r) => { r.hidden = true; }); fb(box, 'The AI is OFF: it stopped looking.', 'ok'); return t(1, 4);
      }
      if (!on1) { sfx.wrong(); res(k, k === 'isc' ? 'false' : k === 'idc' ? 'nothing' : '0'); return fb(box, 'No answer: the AI is OFF. Click <b>start recognition</b> first.', 'no'); }
      if (k === 'idc') { res(k, Cap(toy)); fb(box, `The AI says: <b>${Cap(toy)}</b>. That is the class name it just recognised.`, 'ok'); return t(1, 2); }
      if (k === 'conf') { const v = toy === 'cat' ? CONF.cat : (100 - CONF.dog).toFixed(1); res(k, v); fb(box, toy === 'cat' ? `${v}%: the AI is very sure it is a Cat.` : `${v}%: the AI is sure it is NOT a Cat. Try "Cat" with the toy cat!`, 'ok'); return t(1, 3); }
      res(k, String(toy === 'cat')); fb(box, `Is it a Cat? ${toy === 'cat' ? '<b>true</b>: yes!' : '<b>false</b>: no, it is a dog.'}`, 'ok');
    }); }

  // 3 · explore status / training / image blocks; then match jobs to blocks
  { const m = pane(2, 'explore'), seen = { status: new Set(), training: new Set(), image: new Set() };
    GROUPS.forEach(([g], k) => { if (has(2, k)) Object.keys(BLOCKS).filter((x) => BLOCKS[x][2] === g).forEach((x) => seen[g].add(x)); });
    const tick = (g) => m.querySelector(`[data-grp="${g}"]`).classList.toggle('done', Object.keys(BLOCKS).filter((x) => BLOCKS[x][2] === g).every((x) => seen[g].has(x)));
    GROUPS.forEach(([g]) => tick(g));
    on(m, '[data-grp]', (b) => {
      const g = b.dataset.grp, [, n, what] = GROUPS.find(([x]) => x === g); m.querySelectorAll('[data-grp]').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); sfx.move();
      m.querySelector('.c4-blist').innerHTML = Object.keys(BLOCKS).filter((x) => BLOCKS[x][2] === g).map((x) => `<button type="button" data-blk="${x}" class="${seen[g].has(x) ? 'seen' : ''}">${blk(x)}</button>`).join('');
      m.querySelector('.c4-what').innerHTML = `<p><b>${n}</b>: ${what}</p>`;
    });
    on(m, '[data-blk]', (b) => {
      const k = b.dataset.blk, g = BLOCKS[k][2]; seen[g].add(k); b.classList.add('seen'); sfx.move();
      m.querySelector('.c4-what').innerHTML = `<p>${BLOCKS[k][3]}</p><p class="c4-demo">Clicked: <b>${DEMO[k]}</b></p>`;
      tick(g); const all = Object.keys(BLOCKS).filter((x) => BLOCKS[x][2] === g);
      if (all.every((x) => seen[g].has(x))) { fb(m, `All the ${g} blocks!`, 'ok'); t(2, GROUPS.findIndex(([x]) => x === g)); } else fb(m, `${seen[g].size} of ${all.length} ${g} blocks.`);
    }); }
  { const m = pane(2, 'match'); let ji = has(2, 3) ? JOBS.length : 0;
    const deal = () => {
      m.querySelector('.ml-job').textContent = ji < JOBS.length ? JOBS[ji][0] : 'All 6 matched!'; dots(m, ji, JOBS.length);
      if (ji >= JOBS.length) { m.querySelector('.c4-opts').innerHTML = ''; return; }
      const [, right, others] = JOBS[ji], opts = [...others]; opts.splice(ji % 3, 0, right);
      m.querySelector('.c4-opts').innerHTML = opts.map((k) => `<button type="button" data-opt="${k}">${blk(k)}</button>`).join('');
    };
    deal();
    on(m, '[data-opt]', (b) => {
      const k = b.dataset.opt;
      if (k !== JOBS[ji][1]) { sfx.wrong(); shake(b); return fb(m, `Not that one: it ${BLOCKS[k][3].replace(/^./, (c) => c.toLowerCase())}`, 'no'); }
      ji++; sfx.right(); fb(m, 'Yes! That block does that job.', 'ok'); deal(); if (ji === JOBS.length) t(2, 3);
    }); }

  // 4 · let the AI react: when [Cat] is predicted → say Meow!; then how sure: sort confident and unsure answers
  { const m = pane(3, 'auto'), bub = m.querySelector('.c4-say'), cos = m.querySelector('.c4-cos'), slot = { cat: has(3, 0) ? 'meow' : null, dog: has(3, 1) ? 'woof' : null }, shown = new Set(has(3, 2) ? ['cat', 'dog'] : []);
    const WANT = { cat: 'meow', dog: 'woof' };
    cos.innerHTML = ROBOT;
    const draw = () => {
      ['cat', 'dog'].forEach((k) => { const g = m.querySelector(`[data-slot="${k}"]`); g.innerHTML = slot[k] ? sb(REACT.find(([x]) => x === slot[k]).slice(1)) : ''; g.classList.toggle('now', !slot[k] && (k === 'cat' || slot.cat)); });
      m.querySelectorAll('[data-show]').forEach((b) => { b.disabled = !(slot.cat && slot.dog); });
    };
    draw();
    on(m, '[data-react]', (b) => {
      const k = ['cat', 'dog'].find((x) => !slot[x]); if (!k) return fb(m, 'Both scripts are done. Tap a block in a script to take it out.');
      if (b.dataset.react !== WANT[k]) { sfx.wrong(); shake(b); return fb(m, k === 'cat' ? 'When the AI sees a <b>cat</b>, the sprite should say <b>Meow!</b>' : 'When the AI sees a <b>dog</b>, the sprite should say <b>Woof!</b>', 'no'); }
      slot[k] = WANT[k]; sfx.right(); draw(); fb(m, k === 'cat' ? 'Cat script done! Now the Dog script.' : 'Both scripts done! Now show the camera a cat or a dog.', 'ok'); t(3, k === 'cat' ? 0 : 1);
    });
    on(m, '[data-slot]', (b) => { if (!slot[b.dataset.slot]) return; slot[b.dataset.slot] = null; sfx.move(); draw(); });
    on(m, '[data-show]', async (b) => {
      const k = b.dataset.show, hat = m.querySelector(`[data-s="${k}"] .sb`); cos.innerHTML = TOYS[k]; sfx.move(); await later(500);
      hat.classList.add('run'); setTimeout(() => hat.classList.remove('run'), 900); say(bub, k === 'cat' ? 'Meow!' : 'Woof!'); hear(k === 'cat' ? 'meow' : 'woof'); shown.add(k);
      fb(m, `The AI predicted <b>${Cap(k)}</b>, so the "when ${Cap(k)} is predicted" script ran by itself!`, 'ok'); if (shown.size === 2) t(3, 2);
    }); }
  { const m = pane(3, 'sure'); let si = has(3, 3) ? SURE.length : 0;
    const deal = () => {
      dots(m, si, SURE.length); m.querySelector('.c4-sure-b').hidden = si >= SURE.length;
      if (si >= SURE.length) { m.querySelector('.ml-job').textContent = 'All 4 sorted!'; return; }
      const [k, pc] = SURE[si], catP = k === 'Cat' ? pc : 100 - pc;
      m.querySelector('.ml-pic').innerHTML = k === 'Cat' ? cat(si ? '#fb923c' : '#9ca3af', pc < 80) : dog(...DOG_FUR[si % DOG_FUR.length]);
      m.querySelectorAll('[data-bar]').forEach((b, i) => { const v = i ? 100 - catP : catP; b.querySelector('i').style.width = `${v}%`; b.querySelector('em').textContent = `${v.toFixed(1)}%`; b.classList.toggle('ml-top', v > 50); });
      m.querySelector('.ml-job').textContent = `The AI says: ${k}, ${pc}% confident. What does it mean?`;
    };
    deal();
    on(m, '[data-sure]', (b) => {
      const [k, pc] = SURE[si], right = isSure(pc);
      if ((b.dataset.sure === '1') !== right) { sfx.wrong(); shake(b); return fb(m, right ? `${pc}% is high: the AI is very sure.` : `${pc}% is only a bit more than half: the AI is not sure.`, 'no'); }
      si++; sfx.right(); fb(m, right ? `"I'm sure that's a ${k.toLowerCase()}!"` : '"Hmm… I\'m not sure."', 'ok'); deal(); if (si === SURE.length) t(3, 3);
    }); }

  // 5 · the project: sprite with 4 costumes → fill the program's gaps → run it with the green flag and Space
  const cos5 = has(4, 0) ? [0, 1, 2, 3] : [];
  let cur5 = 0;
  { const m = pane(4, 'sprite'), pick = m.querySelector('.c4-pick'); let del = has(4, 0), mode = null;
    const draw = () => {
      m.querySelector('.c4-tiles').innerHTML = del ? (cos5.length ? `<span class="c4-tile on">${PICS[cos5[0]][1]}<small>Sprite1</small></span>` : '<small>No sprites</small>') : `<span class="c4-tile on">${ROBOT}<small>Sprite1</small><button type="button" class="c4-bin" data-delsp aria-label="Delete Sprite1">${icon('M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13')}</button></span>`;
      m.querySelector('.c4-ctiles').innerHTML = cos5.map((j, n) => `<span class="c4-tile">${PICS[j][1]}<small>costume${n + 1}</small></span>`).join('');
      m.querySelector('.c4-cos').innerHTML = cos5.length ? PICS[cos5[0]][1] : del ? '' : ROBOT;
      m.querySelector('[data-upsprite]').disabled = !del || cos5.length > 0; m.querySelector('[data-upcos]').disabled = !cos5.length || cos5.length >= 4;
      glow5 = has(4, 0) ? null : !del ? '[data-delsp]' : !cos5.length ? '[data-upsprite]' : pick.hidden ? '[data-upcos]' : '.c4-pick';
      glow(4);
    };
    const open = (md) => { mode = md; pick.hidden = false; pick.querySelectorAll('[data-pk]').forEach((b) => { b.disabled = cos5.includes(+b.dataset.pk); }); sfx.move(); draw(); };
    draw();
    on(m, '[data-delsp]', () => { del = true; sfx.move(); draw(); fb(m, 'The default sprite is deleted. Now <b>Upload sprite</b>.', 'ok'); });
    on(m, '[data-upsprite]', () => open('sprite'));
    on(m, '[data-upcos]', () => open('costume'));
    on(m, '[data-pk]', (b) => {
      cos5.push(+b.dataset.pk); pick.hidden = true; sfx.right();
      if (mode === 'sprite') fb(m, 'Your picture is the new sprite! Now open <b>Costumes</b> and upload the other pictures.', 'ok');
      else if (cos5.length < 4) fb(m, `Costume ${cos5.length} added. ${4 - cos5.length} more!`, 'ok');
      else { fb(m, 'One sprite, 4 costumes: 2 cats and 2 dogs. Ready to code!', 'ok'); t(4, 0); }
      draw();
    }); }
  { const m = pane(4, 'code'), sc5 = m.querySelector('.c4-main'), got = new Set();
    if (has(4, 1)) ['r1', 'i1', 'c1'].forEach((g) => got.add(g)); if (has(4, 2)) ['r2', 'i2', 'c2'].forEach((g) => got.add(g)); if (has(4, 3)) got.add('nc');
    const next = () => GAPS.find(([g]) => !got.has(g))?.[0];
    const gap = (g, inner) => `<span role="button" tabindex="0" class="c4-hole${got.has(g) ? ' full' : ''}${g === next() ? ' now' : ''}" data-hole="${g}" aria-label="${got.has(g) ? 'Take out this block' : 'An empty gap'}">${got.has(g) ? inner() : ''}</span>`;
    const check = (n) => `if ${sb(['operators', 'bool', `${gap(`r${n}`, () => mb('rep', `recognise image ${gap(`i${n}`, () => blk('cimg'))} (label)`))} = ${gap(`c${n}`, () => blk(n === 1 ? 'cat' : 'dog'))}`])} then`;
    const ifb = (n) => `<div class="sb c" style="${kv('control')}"><div class="sb-top">${check(n)}</div><div class="sb-in">${sb(['looks', 's', `say (${n === 1 ? 'Cat' : 'Dog'}) for (2) seconds`])}</div><div class="sb-bot"></div></div>`;
    const draw = () => {
      sc5.innerHTML = `<div class="c4-stack">${sb(['events', 'hat', 'when ⚑ clicked'])}<div class="sb c cap" style="${kv('control')}"><div class="sb-top">forever</div><div class="sb-in">${ifb(1)}${ifb(2)}</div><div class="sb-bot"></div></div></div>`;
      m.querySelector('.c4-spc').innerHTML = `<div class="c4-stack">${sb(['events', 'hat', 'when [space] key pressed'])}${gap('nc', () => sb(['looks', 's', 'next costume']))}</div>`;
    };
    draw();
    const done = () => { [[1, ['r1', 'i1', 'c1']], [2, ['r2', 'i2', 'c2']], [3, ['nc']]].forEach(([g, gs]) => gs.every((x) => got.has(x)) && t(4, g)); };
    on(m, '[data-pb]', (b) => {
      const g = next(); if (!g) return fb(m, 'Every gap is filled! Go to <b>Run it</b>.', 'ok');
      const want = GAPS.find(([x]) => x === g)[1];
      if (b.dataset.pb !== want) { sfx.wrong(); shake(b); return fb(m, gapHint(g, b.dataset.pb), 'no'); }
      got.add(g); sfx.right(); draw(); done();
      fb(m, { r1: 'Now give it a picture: which image block?', i1: 'It recognises the costume. Is it a…?', c1: 'The Cat check is done! Now the Dog check.', r2: 'Now the picture to recognise.', i2: 'And compare it with…?', c2: 'The Dog check is done! Last: when Space is pressed?', nc: 'The whole program is ready. Go to <b>Run it</b>!' }[g], 'ok');
    });
    on(m, '[data-hole]', (b, _, e) => {
      e.stopPropagation(); const g = b.dataset.hole; if (!got.has(g) || e.target.closest('[data-hole]') !== b) return;
      got.delete(g); if (g[0] === 'r') got.delete(`i${g[1]}`); sfx.move(); draw(); fb(m, 'Block taken out. Fill the glowing gap again.');
    });
    m.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.matches('[data-hole]')) e.target.click(); }); }
  { const m = pane(4, 'run'), bub = m.querySelector('.c4-say'), sp = m.querySelector('.c4-cos'), sees = m.querySelector('.c4-sees'), saw = new Set(has(4, 4) ? ['cat', 'dog'] : []);
    let timer = null, last = null;
    const show = () => { const c = cos5.length ? cos5 : [0, 1, 2, 3]; sp.innerHTML = PICS[c[cur5 % c.length]][1]; };
    show();
    const tick = () => {
      const c = cos5[cur5 % cos5.length], k = PICS[c][0]; sees.innerHTML = `recognise image (costume image) (label) = <b>${Cap(k)}</b>`;
      if (last === cur5) return; last = cur5; say(bub, Cap(k)); hear(k === 'cat' ? 'meow' : 'woof'); saw.add(k);
      if (saw.size === 2 && !has(4, 4)) { fb(m, 'The AI named a Cat and a Dog! Your program uses AI.', 'ok'); t(4, 4); }
    };
    const stop = () => { clearInterval(timer); timer = null; last = null; m.querySelector('[data-flag]').classList.remove('on'); };
    on(m, '[data-flag]', () => {
      if (!has(4, 0)) { sfx.wrong(); return fb(m, 'Set up the sprite first: go to <b>Set up the sprite</b>.', 'no'); }
      if (![1, 2, 3].every((g) => has(4, g))) { sfx.wrong(); return fb(m, 'Finish the program first: go to <b>Code it</b>.', 'no'); }
      stop(); show(); sfx.play(); m.querySelector('[data-flag]').classList.add('on'); timer = setInterval(() => { if (!m.isConnected) return stop(); tick(); }, 600); tick();
      fb(m, 'Running! Press <b>Space</b> to switch to the next picture.', 'ok');
    });
    on(m, '[data-stop]', () => { stop(); bub.hidden = true; sees.textContent = ''; fb(m, 'Stopped.'); });
    on(m, '[data-space]', () => {
      cur5++; show(); sfx.move();
      if (!timer) fb(m, 'Next costume! Click the green flag to let the AI name it.');
    });
    document.addEventListener('keydown', (e) => {
      if (e.key !== ' ' || m.hidden || !m.isConnected || !m.offsetParent || e.target.closest('input, textarea, button')) return;
      e.preventDefault(); m.querySelector('[data-space]').click();
    }); }

  start();
  return [];
}
