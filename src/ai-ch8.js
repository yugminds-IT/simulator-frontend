// AI & ML · Chapter 8 of the Robo Coders book, "AI That Triggers Animations": the AI's label switches a sprite's
// costume and starts its sounds. Costumes tab (cat icon), Sounds tab (speaker icon), the switch costume and sound blocks,
// then the book's project, the AI Mood Mirror: train Happy and Sad, set up the sprite, code it, run it.
import { sb } from './scratch.js';
import { playSound, length } from './scratch-sound.js';
import { IC, quizGoals, icon } from './scratch-chapter.js';
import { svg, cat, btn, aiChapter } from './ai-common.js';
import { ic } from './ai-ch2.js';
import { mb } from './ai-ch4.js';
import { person, isName } from './ai-ch7.js';
import { sfx, muted } from './sfx.js';

export const AI_CH8_ID = 'ai-ch8';

// --- pictures and sounds ---
const EYES = '<circle cx="24" cy="27" r="3.4" fill="#0a1f4d" stroke="none"/><circle cx="40" cy="27" r="3.4" fill="#0a1f4d" stroke="none"/>';
const MOUTH = { happy: '<path d="M20 37c5 9 19 9 24 0" fill="none"/>', sad: '<path d="M22 46c5-7 15-7 20 0" fill="none"/>', meh: '<path d="M23 42h18" fill="none"/>' };
const FILL = { happy: ['#facc15', '#fb923c'], sad: ['#818cf8', '#7dd3fc'], meh: ['#fde68a'] };
/** a round face costume like the book's: happy (yellow), sad (blue, j odd: a tear) or meh */
export const emo = (mood, j = 0) => svg(`<circle cx="32" cy="32" r="24" fill="${FILL[mood][j % FILL[mood].length]}"/>${EYES}${MOUTH[mood]}${mood === 'sad' && j % 2 ? '<path d="M42 33c-2.5 4-2.5 6 0 7 2.5-1 2.5-3 0-7z" fill="#0ea5e9" stroke="none"/>' : ''}`);
/** [key, the costume's name] (the book: Happy Costume, Sad Costume) */
export const COSTUMES = [['happy', 'Happy Costume'], ['sad', 'Sad Costume']];
const COS = { meh: 'costume1', happy: 'Happy Costume', sad: 'Sad Costume' };
/** the sound library: key → [name, synth notes, the name it gets in your project] (the book: Cheer → happy_sound, Sad trombone → sad_sound) */
export const SOUNDS = {
  cheer: ['Cheer', [[523, 523, 0, 0.12, 'triangle'], [659, 659, 0.12, 0.12, 'triangle'], [784, 784, 0.24, 0.12, 'triangle'], [1047, 1150, 0.36, 0.45, 'triangle']], 'happy_sound'],
  trombone: ['Sad trombone', [[392, 370, 0, 0.35, 'sawtooth'], [370, 349, 0.4, 0.35, 'sawtooth'], [349, 330, 0.8, 0.35, 'sawtooth'], [330, 290, 1.2, 0.9, 'sawtooth']], 'sad_sound'],
  drum: ['Drum', [[160, 55, 0, 0.16, 'sine'], [160, 55, 0.3, 0.16, 'sine'], [160, 55, 0.45, 0.16, 'sine']], null],
  meow: ['Meow', [[620, 980, 0, 0.14, 'sawtooth'], [980, 560, 0.14, 0.3, 'sawtooth']], null],
};
/** plays a sound (quiet when muted) → how long it lasts, in ms */
const hear = (k) => { const s = { notes: SOUNDS[k][1] }; if (!muted()) playSound(s, { volume: 40 }); return length(s) * 1000; };
const SPK = icon(ic.sounds);
const CATI = svg('<path d="M14 50V22l9 8h18l9-8v28c0 5-4 8-8 8H22c-4 0-8-3-8-8z" fill="#fff"/><circle cx="26" cy="40" r="2.5" fill="#0a1f4d" stroke="none"/><circle cx="38" cy="40" r="2.5" fill="#0a1f4d" stroke="none"/><path d="M50 12v12M44 18h12" stroke="#fff" stroke-width="4"/>');

// --- step 1: the AI label switches the costume ---
/** what the AI detects each round → the costume to switch to */
export const SWITCH = [[0, 'happy'], [1, 'sad'], [3, 'sad'], [2, 'happy']];

// --- step 3: the book's program (costume and sound), with gaps to fill ---
/** palette key → [what it looks like, the gap kind it fits: c class, s sound, k costume] */
const PAL = {
  hf: [mb('rep', 'Happy Faces'), 'c'], sf: [mb('rep', 'Sad Faces'), 'c'], hs: [sb(['sound', 'rep', 'happy_sound']), 's'], ss: [sb(['sound', 'rep', 'sad_sound']), 's'],
  hc: [sb(['looks', 'rep', 'Happy Costume']), 'k'], sc: [sb(['looks', 'rep', 'Sad Costume']), 'k'],
};
/** gaps in the order they are filled: [key, the block that fits] (happy: start sound, then switch costume; sad: the other way round, as in the book) */
export const GAPS8 = [['c1', 'hf'], ['s1', 'hs'], ['k1', 'hc'], ['c2', 'sf'], ['k2', 'sc'], ['s2', 'ss']];
/** why a block does not fit a gap */
export function gapHint8(gap, k) {
  const kind = gap[0], happy = gap[1] === '1', mood = happy ? 'Happy' : 'Sad', [, fits] = PAL[k];
  const what = { c: 'a <b>class name</b>: the AI\'s label', s: 'a <b>sound</b>', k: 'a <b>costume</b>' }[kind];
  if (fits !== kind) return `This gap needs ${what}.`;
  return `This is the <b>${mood}</b> check: pick the ${mood.toLowerCase()} one!`;
}

// --- step 4: the AI Mood Mirror ---
/** the pictures you can upload: [mood, which] */
export const MIRROR = [['happy', 0], ['sad', 0], ['happy', 1], ['sad', 1]];
export const NEED = 10; // the book: at least 10 images for each class
const PAL4 = { h: [mb('rep', 'Happy'), 'c'], s: [mb('rep', 'Sad'), 'c'], ih: ['<span class="c8-tx">I am Happy</span>', 'y'], is: ['<span class="c8-tx">I am Sad</span>', 'y'], nc: [sb(['looks', 's', 'next costume']), 'n'] };
export const GAPS4 = [['c1', 'h'], ['y1', 'ih'], ['c2', 's'], ['y2', 'is'], ['n', 'nc']];
export function gapHint4(gap, k) {
  const kind = gap[0], [, fits] = PAL4[k], mood = gap[1] === '1' ? 'Happy' : 'Sad';
  if (kind === 'n') return 'When Space is pressed, switch to the <b>next costume</b>.';
  if (fits !== kind) return kind === 'c' ? 'This gap needs a <b>class name</b>: the AI\'s label.' : 'This gap is what the sprite <b>says</b>.';
  return kind === 'c' ? `This is the <b>${mood}</b> check.` : `When the label is ${mood}, the sprite says "I am ${mood}".`;
}

// the quiz: the book's worksheet
const QUIZ = [
  { title: 'Fill in the blanks', kind: 'blank', qs: [
    { q: 'In RoboCoders Studio, every sprite can have multiple ___: different looks for the same character.', a: 'costumes' },
    { q: 'The \'switch costume to\' block is found in the ___ section of the coding blocks.', a: 'Looks' },
    { q: 'To add new sounds to a sprite, you click the ___ icon at the bottom left of the Sounds tab.', a: 'speaker' },
    { q: 'When the AI detects a happy face, the sprite can ___ to a happy costume automatically.', a: 'switch' },
    { q: 'The \'play sound\' and \'start sound\' blocks are found in the ___ section.', a: 'Sound' }] },
  { title: 'Choose the correct answer', kind: 'mcq', qs: [
    { q: 'What does the \'switch costume to\' block do in an AI project?', opts: ['Changes the background music', 'Instantly changes the sprite\'s appearance', 'Stops the AI from running', 'Moves the sprite to a new position'], a: 1, why: 'It switches the sprite\'s look.' },
    { q: 'In the AI Mood Mirror project, what happens when the AI sees a sad face?', opts: ['The sprite dances', 'The sprite says "I am Sad"', 'The sprite disappears', 'The sprite grows bigger'], a: 1, why: 'Label = Sad → say "I am Sad".' },
    { q: 'How do you add more costumes to a sprite?', opts: ['Click the Sounds tab', 'Click the Costumes tab and click the cat icon at the bottom left', 'Click the Code tab', 'Right-click the sprite'], a: 1, why: 'Costumes tab → cat icon.' },
    { q: 'When you combine AI image recognition with the \'switch costume\' block, your sprite can:', opts: ['Train itself', 'Connect to the internet', 'Automatically change appearance based on what the AI detects', 'Delete old training data'], a: 2, why: 'The AI\'s label picks the costume.' },
    { q: 'Which event block starts the AI Mood Mirror project running?', opts: ['When Space key pressed', 'When backdrop changes', 'When Green Flag clicked', 'When sprite clicked'], a: 2, why: 'Space only switches the costume.' }] },
];
export const AI_CH8_STEPS = [
  { name: 'Switch costumes', hint: 'Add costumes, then let the AI label pick one', goals: ['Add 2 costumes', 'Switch costume 4 times'], ic: 'M8 4l4 2 4-2 4 3-2 4h-2v9H8v-9H6L4 7z' },
  { name: 'Trigger sounds', hint: 'Add 2 sounds, then try the 2 sound blocks', goals: ['Add happy_sound', 'Add sad_sound', 'Try both sound blocks'], ic: ic.sounds },
  { name: 'Code the reaction', hint: 'Fill the gaps, then show the AI some faces', goals: ['Code the Happy check', 'Code the Sad check', 'Show a happy and a sad face'], ic: ic.blocks },
  { name: 'AI Mood Mirror', hint: 'Train, set up the sprite, code it, run it', goals: ['Train and export', 'Set up the sprite', 'Code it', 'Run the Mood Mirror'], ic: 'M12 3a6 8 0 1 0 0 16 6 8 0 1 0 0-16zM12 19v2M8 21h8' },
  { name: 'Quiz', hint: 'Fill in the blanks, then choose the correct answers', goals: quizGoals(QUIZ), ic: IC.quiz },
];

const big = (t) => `<p class="ai-big"><b>Big idea</b>${t}</p>`;
const LEARN = [
  `<h2>Make your sprite react</h2><p>So far, your AI can see and recognise things. But what if your sprite could also <b>react</b> to what the AI sees? Imagine a sprite that:</p>
    <ul class="feat"><li>Dances and cheers when it sees a happy face</li><li>Cries and plays sad music when it sees a sad face</li></ul>
    <p>Every sprite can have many <b>costumes</b>: different looks for the same character.</p><ol class="ai-steps"><li>Click the <b>Costumes</b> tab at the top.</li><li>You'll see all the costumes on the left side.</li><li>Click the <b>cat icon</b> at the bottom left.</li><li>Add the costumes.</li></ol>
    <h4>How it works</h4><div class="c8-flow">AI detects: "Happy Faces"<br>↓<br>${sb(['looks', 's', 'switch costume to [Happy Costume]'])}↓<br>The sprite instantly changes to the happy face!</div>
    ${big('The <b>switch costume to</b> block is in the <b>Looks</b> section.')}<h4>In this chapter you will learn</h4><ul class="feat"><li>Using the AI label to switch costumes</li><li>Using the AI label to trigger sounds</li></ul>`,
  `<h2>Using the AI label to trigger sounds</h2><p>Every sprite can also have its own sounds!</p><ol class="ai-steps"><li>Click the <b>Sounds</b> tab at the top.</li><li>Click the <b>speaker icon</b> at the bottom left to add sounds.</li>
    <li>For Happy detection: "Cheer", name it <b>happy_sound</b>.</li><li>For Sad detection: "Sad trombone", name it <b>sad_sound</b>.</li></ol><p>The blocks are in the <b>Sound</b> section:</p>
    <div class="c8-blks">${sb(['sound', 's', 'play sound [Meow] until done'])}${sb(['sound', 's', 'start sound [Meow]'])}</div>${big('<b>start sound</b> goes on at once, so the costume changes while the sound plays.')}`,
  `<h2>Code the reaction</h2><p>Put the <b>switch costume to</b> and <b>start sound</b> blocks inside the AI checks:</p><ul class="feat"><li>If the label is Happy Faces: happy sound, Happy Costume</li><li>If the label is Sad Faces: Sad Costume, sad sound</li></ul>
    <p>The <b>forever</b> loop keeps asking the AI, again and again.</p>${big('Your sprite now looks different and sounds different, based on what the AI sees.')}`,
  `<h2>Project: AI Mood Mirror</h2><p><b>Aim:</b> train an AI to recognise Happy and Sad faces, then make it react.</p><ol class="ai-steps"><li><b>Set up:</b> Artificial Intelligence &amp; Machine Learning → Create New Project → "AI Mood Mirror" → Images.</li>
    <li><b>Train:</b> rename the classes Happy and Sad, upload at least ${NEED} images each, Train Model, then Export Model.</li><li><b>Sprite:</b> delete the cat, upload one image as a sprite, the others as costumes.</li>
    <li><b>Code:</b> green flag, forever: if the label is Happy, say "I am Happy"; if Sad, say "I am Sad". Space: next costume.</li><li><b>Run:</b> click the green flag, press Space to switch faces.</li></ol>${big('Watch the AI detect the mood and react!')}`,
  '<h2>Quick quiz</h2><p>The worksheet: fill in the blanks, then choose the correct answers. Get them all right to finish the chapter and earn 100 XP.</p>',
];
const REAL = [
  'Open a sprite\'s Costumes tab, click the cat icon at the bottom left, and add a happy and a sad costume.',
  'Open the Sounds tab, click the speaker icon, and add "Cheer" (name it happy_sound) and "Sad trombone" (name it sad_sound).',
  'Export your Happy and Sad Faces model, then build this script with switch costume and start sound.',
  `Make the AI Mood Mirror: train Happy and Sad with at least ${NEED} images each, export, set up the sprite and code it.`,
  null,
];
const WORDS = [['Costume', 'A different look for the same sprite'], ['Costumes tab', 'Where you see and add costumes'], ['switch costume to', 'A Looks block that changes the sprite\'s costume'],
  ['next costume', 'Switches to the next costume in the list'], ['Sounds tab', 'Where you see and add sounds'], ['play sound until done', 'Plays a sound and waits until it ends'], ['start sound', 'Starts a sound and goes on at once'],
  ['Label', 'The class name the AI gives, like Happy Faces'], ['Trigger', 'To make something happen'], ['Export Model', 'Opens the coding environment with your AI inside'], ['AI Mood Mirror', 'A sprite that shows the mood the AI detects']];

const MISSIONS = [
  [['cos', 'Add costumes', 'Every sprite can have many looks: <b>costumes</b>. Open the <b>Costumes</b> tab and add a happy and a sad costume.', [0], 'Costumes tab → <b>cat icon</b> at the bottom left → add a costume.'],
    ['switch', 'Switch costume', 'The AI detects a face. Pick the costume for the <b>switch costume to</b> block!', [1], 'AI detects "Happy Faces" → switch costume to [Happy Costume] → the sprite changes instantly!']],
  [['snd', 'Add sounds', 'Open the <b>Sounds</b> tab and click the <b>speaker icon</b>. Add a sound for Happy and one for Sad.', [0, 1], 'Sounds tab → <b>speaker icon</b> at the bottom left. Cheer is happy_sound, Sad trombone is sad_sound.'],
    ['two', 'Play or start?', 'Two sound blocks! Click each script and watch <b>when</b> the costume changes.', [2], '<b>play sound until done</b> waits for the end of the sound. <b>start sound</b> goes on at once.']],
  [['code', 'Code it', 'Fill each glowing gap: tap the block that fits!', [0, 1], 'each <b>if</b> asks the AI for the label, then switches the costume and starts the sound.'],
    ['try', 'Try it', 'Show the AI a face and watch your sprite react!', [2], 'happy face: it dances and cheers. Sad face: it cries and plays sad music.']],
  [['train', 'Train the model', `Rename the classes <b>Happy</b> and <b>Sad</b>. Upload at least <b>${NEED}</b> images for each, then <b>Train Model</b> and <b>Export Model</b>.`, [0], `at least ${NEED} images for each class. <b>Export Model</b> opens the ML coding environment.`],
    ['sprite', 'Set up the sprite', 'Delete the default cat with the <b>bin</b>. Upload one image as a new sprite, then the others as <b>costumes</b>.', [1], 'one sprite with 4 costumes: the faces the AI will look at.'],
    ['code', 'Code it', 'Fill each glowing gap: tap the block that fits!', [2], 'the green flag starts the forever loop. <b>Space</b> switches to the next costume.'],
    ['run', 'Run it', 'Click the <b>green flag</b>. Press <b>Space</b> to switch faces. Watch the AI detect the mood and react!', [3], 'the AI Mood Mirror looks at each face and says the mood!']],
];

// --- markup ---
const fbp = '<p class="ch-fb" aria-live="polite"></p>';
const stage = (cls = '') => `<div class="c4-stage ${cls}"><div class="c4-sprite c8-spr"></div><span class="c4-say" hidden></span></div>`;
/** the sprite editor: Code, Costumes and Sounds tabs; the add button sits at the bottom left */
const ED = (kind) => `<div class="c8-ed"><div class="c8-tabs">${[['code', 'Code'], ['cos', 'Costumes'], ['snd', 'Sounds']].map(([k, n]) => `<button type="button" data-etab="${k}" aria-pressed="${k === 'code'}">${n}</button>`).join('')}</div>
  <div class="c8-body"><div class="c8-side"><div class="c8-list"></div><button type="button" class="c8-add" data-add aria-label="${kind === 'cos' ? 'Choose a costume' : 'Choose a sound'}">${kind === 'cos' ? CATI : SPK}</button></div><div class="c8-view"></div>
  <div class="c4-pick c8-pick" hidden><p>${kind === 'cos' ? 'Choose a costume' : 'Choose a sound'}</p><div>${kind === 'cos' ? COSTUMES.map(([k]) => `<button type="button" data-pk="${k}">${emo(k)}<small>${k === 'happy' ? 'Happy face' : 'Sad face'}</small></button>`).join('')
    : ['cheer', 'trombone', 'drum'].map((k) => `<button type="button" data-pk="${k}">${SPK}<small>${SOUNDS[k][0]}</small></button>`).join('')}</div></div></div></div><p class="c8-job"></p>`;
const coding = (pal) => `<div class="c6-coding"><div class="c4-p5 c6-pal">${Object.entries(pal).map(([k, [h]]) => `<button type="button" data-pb="${k}">${h}</button>`).join('')}</div><div class="c4-script c6-main"></div></div>${fbp}`;
const TWO = [['play', 'play sound [happy_sound] until done'], ['start', 'start sound [happy_sound]']];
const TRY = [[0, 'happy'], [1, 'sad'], [3, 'happy'], [2, 'sad']];
const ACTS = [{
  cos: `${ED('cos')}${fbp}`,
  switch: `<div class="c8-how"><div class="c8-det"><span class="c8-in"></span><small>AI detects:</small><b class="c8-lab"></b></div><span class="c8-arr">→</span>
    <div class="c8-blk">${sb(['looks', 's', 'switch costume to <span class="c8-dd">?</span>'])}<p class="ai-n"></p><div class="acts c8-opts">${Object.entries(COS).map(([k, n]) => btn(`data-cos="${k}"`, n, '')).join('')}</div></div><span class="c8-arr">→</span>${stage('sm')}</div>${fbp}`,
}, {
  snd: `${ED('snd')}${fbp}`,
  two: `<div class="c8-two"><div class="c8-scr">${TWO.map(([k, t]) => `<button type="button" class="c8-run" data-two="${k}">${sb(['sound', 's', t])}${sb(['looks', 's', 'switch costume to [Happy Costume]'])}<small class="c8-when"></small></button>`).join('')}</div>${stage()}</div>${fbp}`,
}, {
  code: coding(PAL),
  try: `<div class="c8-try"><div class="c8-faces">${TRY.map(([j, md], n) => `<button type="button" data-show="${n}" aria-label="Show a ${md} face">${person(j, md)}</button>`).join('')}</div>${stage()}<p class="c4-sees"></p></div>${fbp}`,
}, {
  train: `<div class="c8-train"><div class="c8-cards">${[0, 1].map((i) => `<section class="ml-class" data-c="${i}"><header><input class="c6-nm" value="Class ${i + 1}" aria-label="Name of class ${i + 1}" spellcheck="false" autocomplete="off"></header>
    <p class="ml-cnt"><span><b>4</b> image samples</span><button type="button" class="pill ghost" data-up="${i}">${icon(ic.upload)}Upload</button></p><div class="ml-thumbs"></div></section>`).join('')}</div>
    <div class="c8-tbtn"><p class="ml-st">Not trained yet</p><button type="button" class="ml-go" data-train>Train Model</button><button type="button" class="ml-go" data-export disabled>Export Model</button></div></div>${fbp}`,
  sprite: `<div class="c4-setup">${stage('sm')}<div class="c4-pane"><h5>Sprites</h5><div class="c4-tiles"></div><button type="button" class="pill ghost" data-upsprite>${icon(ic.upload)}Upload sprite</button></div>
    <div class="c4-pane"><h5>Costumes</h5><div class="c4-ctiles"></div><button type="button" class="pill ghost" data-upcos disabled>${icon(ic.upload)}Upload costume</button></div>
    <div class="c4-pick" hidden><p>Choose a picture</p><div>${MIRROR.map(([md, j], n) => `<button type="button" data-pk="${n}">${emo(md, j)}</button>`).join('')}</div></div></div>${fbp}`,
  code: coding(PAL4),
  run: `<div class="c4-runw">${stage('lg')}<div class="c4-ctl"><button type="button" class="pill amber" data-flag>Green flag</button><button type="button" class="pill ghost" data-stop>Stop</button>
    <button type="button" class="pill ghost" data-space>Press Space</button><p class="c4-sees" aria-live="polite"></p></div></div>${fbp}`,
}];


/** a script with gaps (ch: the chapter's has, t, on, fb, shake): pal (key → [html, kind]), gaps ([gap, key]), goalOf(gap) → goal, script(gap) → html, hint(gap, key), says(gap) → feedback when filled */
export function coder({ has, t, on, fb, shake }, i, m, pal, gaps, goalOf, script, hint, says) {
  const main = m.querySelector('.c6-main'), got = new Set(gaps.filter(([g]) => has(i, goalOf(g))).map(([g]) => g));
  const next = () => gaps.find(([g]) => !got.has(g))?.[0];
  const gap = (g) => { const w = gaps.find(([x]) => x === g)[1]; return `<span role="button" tabindex="0" class="c4-hole${got.has(g) ? ' full' : ''}${g === next() ? ' now' : ''}" data-hole="${g}" aria-label="${got.has(g) ? 'Take out this block' : 'An empty gap'}">${got.has(g) ? pal[w][0] : ''}</span>`; };
  const draw = () => { main.innerHTML = script(gap, next()); };
  draw();
  on(m, '[data-pb]', (b) => {
    const g = next(); if (!g) return fb(m, 'Every gap is filled! Open the next tab.', 'ok');
    const want = gaps.find(([x]) => x === g)[1];
    if (b.dataset.pb !== want) { sfx.wrong(); shake(b); return fb(m, hint(g, b.dataset.pb), 'no'); }
    got.add(g); sfx.right(); draw(); fb(m, says(g), 'ok');
    const goal = goalOf(g); if (gaps.every(([x]) => goalOf(x) !== goal || got.has(x))) t(i, goal);
  });
  on(m, '[data-hole]', (h) => {
    const g = h.dataset.hole; if (!got.has(g) || has(i, goalOf(g))) return;
    got.delete(g); sfx.move(); draw(); fb(m, 'Block taken out. Fill the glowing gap again.');
  });
  m.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.matches('[data-hole]')) e.target.click(); });
  return draw;
}
export const flag = sb(['events', 'hat', 'when ⚑ clicked']);
export const forever = (inner) => `<div class="sb c cap" style="--c:#ffab19;--e:#cf8b17"><div class="sb-top">forever</div><div class="sb-in">${inner}</div><div class="sb-bot"></div></div>`;
/** an if block asking the AI about img; shut: folded to one line (click it to open) */
export const ifb = (gap, c, body, shut = false, img = 'costume image') => `<div class="sb c${shut ? ' c6-shut' : ''}" style="--c:#ffab19;--e:#cf8b17" data-if="${c[1]}"><div class="sb-top">if ${sb(['operators', 'bool', `${mb('rep', `recognise image ${mb('rep', img, true)} (label)`)} = ${gap(c)}`])} then</div><div class="sb-in">${shut ? '' : body}</div><div class="sb-bot"></div></div>`;
export const dd = (pre, gap, g) => sb([pre[0], 's', `${pre[1]} ${gap(g)}`]);


/** #/aiml/ch8. p: { done, store, finish(id), player(), book } */
export function renderAiChapter8(el, p) {
  const dyn = {}; // glow selectors that follow what is on screen
  const GLOW = [[() => dyn.cos, '.c8-opts'], [() => dyn.snd, () => dyn.snd, '.c8-scr'], ['.c4-p5', '.c4-p5', '.c8-faces'], [() => dyn.train, () => dyn.sprite, '.c4-p5', '[data-flag]']];
  const ch = aiChapter(el, p, { id: AI_CH8_ID, num: 8, title: 'AI That Triggers Animations', key: 'ai8:goals', steps: AI_CH8_STEPS, learn: LEARN, real: REAL, words: WORDS, quiz: QUIZ,
    doneText: 'Your sprites now react to what the AI sees: they switch costumes, play sounds, and you built the AI Mood Mirror.',
    glow: (i, g) => { const x = GLOW[i]?.[g]; return typeof x === 'function' ? x() : x; } }, MISSIONS, ACTS);
  const { has, t, on, fb, later, shake, start, pane, glow } = ch;
  const dots = (m, n, all) => { m.querySelector('.ai-n').innerHTML = Array.from({ length: all }, (_, k) => `<i class="${k < n ? 'got' : k === n ? 'now' : ''}"></i>`).join(''); };
  /** the sprite reacts: its costume (dancing when happy, crying when sad) */
  const wear = (spr, mood) => { spr.innerHTML = emo(mood, mood === 'sad' ? 1 : 0); spr.className = `c4-sprite c8-spr ${mood === 'happy' ? 'c8-dance' : mood === 'sad' ? 'c8-cry' : ''}`; };

  // 1 and 2 · the sprite editor: add costumes (step 1) or sounds (step 2)
  const editor = (i, kind) => {
    const m = pane(i, kind), isC = kind === 'cos', pick = m.querySelector('.c8-pick');
    const lists = { cos: [['meh', 'costume1']], snd: [['meow', 'Meow']] };
    if (!isC) lists.cos.push(...COSTUMES);
    if (isC && has(0, 0)) lists.cos.push(...COSTUMES);
    if (!isC) ['cheer', 'trombone'].forEach((k, g) => { if (has(1, g)) lists.snd.push([k, SOUNDS[k][2]]); });
    let tab = 'code', sel = 0;
    const done = () => (isC ? has(0, 0) : has(1, 0) && has(1, 1));
    const draw = () => {
      m.querySelectorAll('[data-etab]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.etab === tab)));
      const list = lists[tab] || [];
      m.querySelector('.c8-side').hidden = tab === 'code'; m.querySelector('[data-add]').hidden = tab !== kind;
      m.querySelector('.c8-list').innerHTML = list.map(([k, n], j) => `<button type="button" class="c4-tile${j === sel ? ' on' : ''}" data-sel="${j}">${tab === 'cos' ? emo(k) : SPK}<small>${n}</small></button>`).join('');
      const [k, n] = list[sel] || list[0] || [];
      m.querySelector('.c8-view').innerHTML = tab === 'code' ? `<p class="c8-code">The <b>Code</b> tab holds your blocks. Costumes and Sounds are the other tabs at the top.</p>`
        : tab === 'cos' ? `${emo(k)}<b>${n}</b>` : `<span class="c8-big">${SPK}</span><b>${n}</b><small>Click a sound to hear it</small>`;
      m.querySelector('.c8-job').innerHTML = done() ? (isC ? 'Two new costumes: Happy Costume and Sad Costume!' : 'happy_sound and sad_sound are ready!')
        : isC ? `Add the costumes: ${lists.cos.length - 1} of 2.` : `Add a sound for <b>${has(1, 0) ? 'Sad' : 'Happy'}</b> detection.`;
      dyn[kind] = done() ? null : tab !== kind ? `[data-etab="${kind}"]` : pick.hidden ? '[data-add]' : '.c8-pick';
      glow(i);
    };
    draw();
    on(m, '[data-etab]', (b) => { tab = b.dataset.etab; sel = 0; pick.hidden = true; sfx.move(); draw(); if (tab !== kind && !done()) fb(m, `This step is about ${isC ? 'costumes' : 'sounds'}: open the <b>${isC ? 'Costumes' : 'Sounds'}</b> tab.`); });
    on(m, '[data-sel]', (b) => { sel = +b.dataset.sel; if (tab === 'snd') hear(lists.snd[sel][0]); draw(); });
    on(m, '[data-add]', () => { pick.hidden = false; pick.querySelectorAll('[data-pk]').forEach((x) => { x.disabled = lists[kind].some(([k]) => k === x.dataset.pk); }); sfx.move(); draw(); });
    on(m, '[data-pk]', (b) => {
      const k = b.dataset.pk;
      if (isC) {
        lists.cos.push([k, COS[k]]); sel = lists.cos.length - 1; pick.hidden = true; sfx.right();
        if (lists.cos.length === 3) { t(0, 0); fb(m, 'One sprite, three looks: costume1, Happy Costume and Sad Costume.', 'ok'); } else fb(m, `${COS[k]} added! Click the cat icon again for the other one.`, 'ok');
        return draw();
      }
      hear(k); const want = has(1, 0) ? 'trombone' : 'cheer';
      if (k !== want) { sfx.wrong(); shake(b); return fb(m, k === 'drum' ? 'A drum is not happy or sad. Listen to the others!' : want === 'cheer' ? 'That sounds sad! Pick a cheerful sound for Happy.' : 'That sounds happy! Pick a sad sound for Sad.', 'no'); }
      lists.snd.push([k, SOUNDS[k][2]]); sel = lists.snd.length - 1; pick.hidden = true; sfx.right();
      fb(m, `"${SOUNDS[k][0]}" added and named <b>${SOUNDS[k][2]}</b>.`, 'ok'); t(1, want === 'cheer' ? 0 : 1); draw();
    });
  };
  editor(0, 'cos');
  editor(1, 'snd');

  // 1 · the AI label picks the costume
  { const m = pane(0, 'switch'), spr = m.querySelector('.c8-spr'); let k = has(0, 1) ? SWITCH.length : 0;
    const deal = () => {
      dots(m, k, SWITCH.length); const end = k >= SWITCH.length, [j, mood] = SWITCH[Math.min(k, SWITCH.length - 1)];
      m.querySelector('.c8-in').innerHTML = person(j, mood); m.querySelector('.c8-lab').textContent = end ? 'All done!' : mood === 'happy' ? '"Happy Faces"' : '"Sad Faces"';
      m.querySelector('.c8-dd').textContent = end ? `${COS[mood]} ▾` : '? ▾'; m.querySelector('.c8-opts').hidden = end; wear(spr, end ? mood : 'meh');
    };
    deal();
    on(m, '[data-cos]', (b) => {
      if (k >= SWITCH.length) return;
      if (!has(0, 0)) { sfx.wrong(); return fb(m, 'First add the costumes: open <b>Add costumes</b>.', 'no'); }
      const mood = SWITCH[k][1];
      if (b.dataset.cos !== mood) { sfx.wrong(); shake(b); return fb(m, `The AI detected <b>${mood === 'happy' ? 'Happy' : 'Sad'} Faces</b>. Which costume matches?`, 'no'); }
      wear(spr, mood); m.querySelector('.c8-dd').textContent = `${COS[mood]} ▾`; k++; sfx.right();
      fb(m, `switch costume to [${COS[mood]}]: the sprite changed instantly!`, 'ok');
      setTimeout(() => { if (m.isConnected) deal(); }, 900); dots(m, k, SWITCH.length);
      if (k === SWITCH.length) t(0, 1);
    }); }

  // 2 · play sound until done, or start sound
  { const m = pane(1, 'two'), spr = m.querySelector('.c8-spr'), tried = new Set(has(1, 2) ? ['play', 'start'] : []); let run = 0;
    wear(spr, 'meh');
    on(m, '[data-two]', async (b) => {
      if (!has(1, 0)) { sfx.wrong(); return fb(m, 'First add happy_sound: open <b>Add sounds</b>.', 'no'); }
      const my = ++run, k = b.dataset.two, when = b.querySelector('.c8-when'), [s1, s2] = b.querySelectorAll('.sb');
      when.textContent = ''; wear(spr, 'meh'); s1.classList.add('c8-on');
      const ms = hear('cheer'), t0 = performance.now();
      if (k === 'play') { fb(m, 'Playing… the next block waits for the sound to end.'); await later(ms); if (my !== run) return s1.classList.remove('c8-on'); }
      s1.classList.remove('c8-on'); s2.classList.add('c8-on'); wear(spr, 'happy');
      when.textContent = k === 'play' ? `Costume changed after ${((performance.now() - t0) / 1000).toFixed(1)} seconds` : 'Costume changed at once!';
      fb(m, k === 'play' ? 'The costume changed when the sound <b>ended</b>.' : 'The costume changed <b>while</b> the sound played!', 'ok');
      setTimeout(() => s2.classList.remove('c8-on'), 600); tried.add(k);
      if (tried.size === 2 && !has(1, 2)) t(1, 2);
    }); }
  // 3 · the book's program: costume and sound (only the if you are working on is open)
  { let open = null, last;
  const m3 = pane(2, 'code'), draw3 = coder(ch, 2, m3, PAL, GAPS8, (g) => (g[1] === '1' ? 0 : 1),
    (gap, cur) => { if (cur !== last) { open = null; last = cur; } const n = open ?? (cur ? cur[1] : '2');
      return `<div class="c4-stack">${flag}${forever(ifb(gap, 'c1', dd(['sound', 'start sound'], gap, 's1') + dd(['looks', 'switch costume to'], gap, 'k1'), n !== '1') + ifb(gap, 'c2', dd(['looks', 'switch costume to'], gap, 'k2') + dd(['sound', 'start sound'], gap, 's2'), n !== '2'))}</div>`; },
    gapHint8, (g) => ({ c1: 'Now: which sound for Happy?', s1: 'And the costume for Happy?', k1: 'The Happy check is done! Now the Sad check.', c2: 'Which costume for Sad?', k2: 'And the sound for Sad?', s2: 'The whole program is ready. Open <b>Try it</b>!' }[g]));
  on(m3, '.c6-shut', (b, _, e) => { if (e.target.closest('[data-hole]')) return; open = b.dataset.if; sfx.move(); draw3(); }); }
  { const m = pane(2, 'try'), spr = m.querySelector('.c8-spr'), seen = new Set(has(2, 2) ? ['happy', 'sad'] : []);
    wear(spr, 'meh');
    on(m, '[data-show]', (b) => {
      if (!has(2, 0) || !has(2, 1)) { sfx.wrong(); return fb(m, 'Finish the code first: open <b>Code it</b>.', 'no'); }
      const [, mood] = TRY[+b.dataset.show], lab = mood === 'happy' ? 'Happy Faces' : 'Sad Faces';
      m.querySelector('.c4-sees').innerHTML = `recognise image = <b>${lab}</b> → ${COS[mood]} and ${mood}_sound`;
      wear(spr, mood); hear(mood === 'happy' ? 'cheer' : 'trombone'); seen.add(mood);
      fb(m, mood === 'happy' ? 'Happy face: the sprite dances and cheers!' : 'Sad face: the sprite cries and plays sad music.', 'ok');
      if (seen.size === 2 && !has(2, 2)) t(2, 2);
    }); }

  // 4 · the AI Mood Mirror: train and export
  { const m = pane(3, 'train'), n = has(3, 0) ? [NEED, NEED] : [4, 4]; let trained = has(3, 0);
    const names = () => [...m.querySelectorAll('.c6-nm')].map((x) => x.value);
    if (has(3, 0)) m.querySelectorAll('.c6-nm').forEach((x, i) => { x.value = i ? 'Sad' : 'Happy'; });
    const named = () => { const [a, b] = names(); return isName(a, 'happy') && isName(b, 'sad'); };
    const draw = () => {
      m.querySelectorAll('.ml-class').forEach((c, i) => {
        c.querySelector('.ml-cnt b').textContent = n[i]; c.classList.toggle('full', n[i] >= NEED);
        c.querySelector('.ml-thumbs').innerHTML = Array.from({ length: Math.min(n[i], 6) }, (_, j) => `<i>${emo(i ? 'sad' : 'happy', j)}</i>`).join('') + (n[i] > 6 ? `<small>+${n[i] - 6}</small>` : '');
      });
      m.querySelector('[data-export]').disabled = !trained || has(3, 0);
      if (trained) m.querySelector('.ml-st').textContent = 'Training Complete';
      dyn.train = has(3, 0) ? null : !named() ? `.c6-nm` : n.some((x) => x < NEED) ? `[data-up="${n[0] < NEED ? 0 : 1}"]` : !trained ? '[data-train]' : '[data-export]';
      glow(3);
    };
    draw();
    m.addEventListener('input', (e) => { if (e.target.matches('.c6-nm')) { trained = false; draw(); } });
    on(m, '[data-up]', (b) => { const i = +b.dataset.up; if (n[i] >= NEED) return fb(m, `${NEED} images is enough for this class.`, 'ok'); n[i] = Math.min(NEED, n[i] + 3); trained = false; sfx.ping(); draw(); if (n[i] >= NEED) fb(m, `${n[i]} images: enough for this class!`, 'ok'); });
    on(m, '[data-train]', async (b) => {
      if (!named()) { sfx.wrong(); return fb(m, 'First rename the classes: <b>Happy</b> and <b>Sad</b>.', 'no'); }
      if (n.some((x) => x < NEED)) { sfx.wrong(); return fb(m, `Upload at least <b>${NEED}</b> images for each class first.`, 'no'); }
      b.disabled = true; m.querySelector('.ml-st').textContent = 'Training…'; sfx.move(); await later(900);
      b.disabled = false; trained = true; sfx.ok(); fb(m, 'Training Complete! Now click <b>Export Model</b>.', 'ok'); draw();
    });
    on(m, '[data-export]', () => { sfx.right(); t(3, 0); fb(m, 'Export Model opened the ML coding environment, with your Happy and Sad blocks inside!', 'ok'); draw(); }); }

  // 4 · set up the sprite
  const cos = has(3, 1) ? [0, 1, 2, 3] : [];
  { const m = pane(3, 'sprite'), pick = m.querySelector('.c4-pick'); let del = has(3, 1), mode = null;
    const draw = () => {
      m.querySelector('.c4-tiles').innerHTML = del ? (cos.length ? `<span class="c4-tile on">${emo(...MIRROR[cos[0]])}<small>Sprite1</small></span>` : '<small>No sprites</small>')
        : `<span class="c4-tile on">${cat('#fb923c')}<small>Sprite1</small><button type="button" class="c4-bin" data-delsp aria-label="Delete Sprite1">${icon('M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13')}</button></span>`;
      m.querySelector('.c4-ctiles').innerHTML = cos.map((j, k) => `<span class="c4-tile">${emo(...MIRROR[j])}<small>costume${k + 1}</small></span>`).join('');
      m.querySelector('.c8-spr').innerHTML = cos.length ? emo(...MIRROR[cos[0]]) : del ? '' : cat('#fb923c');
      m.querySelector('[data-upsprite]').disabled = !del || cos.length > 0; m.querySelector('[data-upcos]').disabled = !cos.length || cos.length >= 4;
      dyn.sprite = has(3, 1) ? null : !del ? '[data-delsp]' : !cos.length ? '[data-upsprite]' : pick.hidden ? '[data-upcos]' : '.c4-pick';
      glow(3);
    };
    const open = (md) => { mode = md; pick.hidden = false; pick.querySelectorAll('[data-pk]').forEach((b) => { b.disabled = cos.includes(+b.dataset.pk); }); sfx.move(); draw(); };
    draw();
    on(m, '[data-delsp]', () => { del = true; sfx.move(); draw(); fb(m, 'The default cat is deleted. Now <b>Upload sprite</b>.', 'ok'); });
    on(m, '[data-upsprite]', () => open('sprite'));
    on(m, '[data-upcos]', () => open('costume'));
    on(m, '[data-pk]', (b) => {
      cos.push(+b.dataset.pk); pick.hidden = true; sfx.right();
      if (mode === 'sprite') fb(m, 'Your face picture is the new sprite! Now upload the others as <b>costumes</b>.', 'ok');
      else if (cos.length < 4) fb(m, `Costume ${cos.length} added. ${4 - cos.length} more!`, 'ok');
      else { fb(m, 'One sprite, 4 costumes: 2 happy faces and 2 sad faces. Ready to code!', 'ok'); t(3, 1); }
      draw();
    }); }

  // 4 · code it: the book's program
  coder(ch, 3, pane(3, 'code'), PAL4, GAPS4, () => 2,
    (gap) => `<div class="c4-stack">${flag}${forever(ifb(gap, 'c1', sb(['looks', 's', `say ${gap('y1')} for (1) seconds`])) + ifb(gap, 'c2', sb(['looks', 's', `say ${gap('y2')} for (1) seconds`])))}</div>
      <div class="c4-stack">${sb(['events', 'hat', 'when [space] key pressed'])}${gap('n')}</div>`,
    gapHint4, (g) => ({ c1: 'What does the sprite say for Happy?', y1: 'Now the Sad check.', c2: 'What does it say for Sad?', y2: 'Last one: what happens when Space is pressed?', n: 'The AI Mood Mirror is coded. Open <b>Run it</b>!' }[g]));

  // 4 · run it
  { const m = pane(3, 'run'), spr = m.querySelector('.c8-spr'), bub = m.querySelector('.c4-say'), sees = m.querySelector('.c4-sees'), seen = new Set(has(3, 3) ? ['happy', 'sad'] : []);
    let cur = 0, run = 0;
    const face = () => MIRROR[(cos.length ? cos : [0, 1, 2, 3])[cur % 4]];
    const show = () => { spr.innerHTML = emo(...face()); };
    show();
    const loop = async (my) => {
      while (my === run && m.isConnected) {
        const [mood] = face(), lab = mood === 'happy' ? 'Happy' : 'Sad';
        sees.innerHTML = `recognise image (costume image) (label) = <b>${lab}</b>`; bub.textContent = `I am ${lab}`; bub.hidden = false;
        if (!seen.has(mood)) { seen.add(mood); sfx.ping(); if (seen.size === 2 && !has(3, 3)) { sfx.levelup(); fb(m, 'Happy and sad: the AI Mood Mirror detected each mood and reacted!', 'ok'); t(3, 3); } }
        await later(1000); if (my !== run) return; bub.hidden = true; await later(250);
      }
    };
    on(m, '[data-flag]', (b) => {
      if (![0, 1, 2].every((g) => has(3, g))) { sfx.wrong(); return fb(m, `Finish the project first: open <b>${!has(3, 0) ? 'Train the model' : !has(3, 1) ? 'Set up the sprite' : 'Code it'}</b>.`, 'no'); }
      b.classList.add('on'); sfx.play(); fb(m, 'Running! Press <b>Space</b> to switch to the next face.', 'ok'); loop(++run);
    });
    on(m, '[data-stop]', () => { run++; bub.hidden = true; m.querySelector('[data-flag]').classList.remove('on'); sees.textContent = ''; fb(m, 'Stopped.'); });
    on(m, '[data-space]', () => { cur++; show(); sfx.move(); if (!m.querySelector('[data-flag]').classList.contains('on')) fb(m, 'Next costume! Click the green flag to start the mirror.'); });
    document.addEventListener('keydown', (e) => {
      if (e.key !== ' ' || !m.isConnected || !m.offsetParent || e.target.closest('input, textarea, button')) return;
      e.preventDefault(); m.querySelector('[data-space]').click();
    }); }

  start();
  return [];
}
