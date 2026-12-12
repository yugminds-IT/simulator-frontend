// AI & ML · Chapter 7 of the Robo Coders book, "AI for Faces and Expressions": the face pattern (two eyes, nose,
// mouth, an oval), face vs non-face, the Happy and Sad Faces project, real-world uses of face AI (smile camera,
// filters, Face ID, emotion detection), and being kind and safe with face data.
import { IC, quizGoals, icon } from './scratch-chapter.js';
import { svg, face, ME, btn, aiChapter } from './ai-common.js';
import { ic, win, sub, CHART } from './ai-ch2.js';
import { fruit } from './ai-ch6.js';
import { sfx } from './sfx.js';

export const AI_CH7_ID = 'ai-ch7';

// --- pictures ---
const PEOPLE = [ME, { skin: '#c68642', hair: '#111827' }, { skin: '#8d5524', hair: '#1c1917' }, { skin: '#ffdbac', hair: '#a16207' }, { skin: '#e0ac69', hair: '#7c2d12' }, { skin: '#f1c27d', hair: '#d6d3d1' }];
/** the j-th person, happy or sad */
export const person = (j, mood = 'happy') => face({ ...PEOPLE[j % PEOPLE.length], mood });
/** the face pattern, built part by part: an oval, then eyes, nose, mouth */
const PARTS = { eyes: '<circle cx="25" cy="27" r="3" fill="#0a1f4d"/><circle cx="39" cy="27" r="3" fill="#0a1f4d"/>', nose: '<path d="M32 31v8h-3" fill="none"/>', mouth: '<path d="M24 45c4 5 12 5 16 0" fill="none"/>' };
const oval = (got) => svg(`<ellipse cx="32" cy="34" rx="19" ry="25" fill="#fde7c7"/>${got.map((k) => PARTS[k]).join('')}`);
/** [part, name, where it goes] (the book's pattern) */
export const BUILD = [['eyes', 'Two eyes', 'top'], ['nose', 'A nose', 'middle'], ['mouth', 'A mouth', 'bottom']];
const ball = svg('<circle cx="32" cy="32" r="22" fill="#f97316"/><path d="M10 32h44M32 10c-8 8-8 36 0 44M32 10c8 8 8 36 0 44" fill="none"/>');
const house = svg('<path d="M12 30L32 12l20 18v24H12z" fill="#fde68a"/><rect x="27" y="40" width="10" height="14" fill="#92400e"/><rect x="17" y="33" width="7" height="7" fill="#bae6fd"/><rect x="40" y="33" width="7" height="7" fill="#bae6fd"/>');
const clock = svg('<circle cx="32" cy="32" r="22" fill="#fff"/><path d="M32 18v14l9 6" fill="none"/><g fill="#0a1f4d" stroke="none"><circle cx="32" cy="13" r="1.5"/><circle cx="51" cy="32" r="1.5"/><circle cx="32" cy="51" r="1.5"/><circle cx="13" cy="32" r="1.5"/></g>');
/** [picture, is it a face?, what the AI found: [eyes, nose, mouth, oval]] */
export const SCAN = [[person(1), true, [1, 1, 1, 1]], [fruit('apple'), false, [0, 0, 0, 1]], [house, false, [0, 0, 0, 0]], [person(3, 'sad'), true, [1, 1, 1, 1]], [clock, false, [0, 0, 0, 1]], [person(5), true, [1, 1, 1, 1]], [ball, false, [0, 0, 0, 1]]];
const FEAT = ['Two eyes at the top', 'A nose in the middle', 'A mouth at the bottom', 'An oval shape'];

// --- step 2: the Happy and Sad Faces project ---
export const nm7 = (v) => String(v).trim().toLowerCase().replace(/\s+/g, ' ').replace(/s$/, '');
export const isName = (v, k) => [`${k} face`, k].includes(nm7(v));
/** new pictures to sort: [person, mood] */
export const SORT = [[1, 'happy'], [2, 'sad'], [4, 'sad'], [0, 'happy'], [3, 'happy'], [5, 'sad'], [2, 'happy'], [1, 'sad']];
const START = 8;
/** tests: [picture, Happy %] (the book: a happy face, 81%) */
export const TESTS = [[person(3), 81.0], [person(4, 'sad'), 12.4], [face({ ...ME, mood: 'happy' }), 93.5]];

// --- step 3: real-world uses ---
export const USES = [['Smile-triggered camera', 'Detects faces and smiles. When you smile, the camera takes a photo by itself.'], ['Photo filters', 'Finds your face and places bunny ears, glasses or hats that move with you.'],
  ['Face ID', 'Scans your face, makes a unique face map, and unlocks your phone securely.'], ['Emotion detection', 'Spots happiness, sadness, anger or surprise: for customer feedback, baby monitoring and online learning.']];
export const MATCH = [2, 3, 0, 1];
const FILTERS = { ears: ['Bunny ears', '<ellipse cx="22" cy="5" rx="4" ry="10" fill="#fff"/><ellipse cx="22" cy="6" rx="1.8" ry="6" fill="#f9a8d4" stroke="none"/><ellipse cx="42" cy="5" rx="4" ry="10" fill="#fff"/><ellipse cx="42" cy="6" rx="1.8" ry="6" fill="#f9a8d4" stroke="none"/>'],
  glasses: ['Glasses', '<circle cx="25" cy="35" r="6" fill="#bae6fd" fill-opacity=".6"/><circle cx="39" cy="35" r="6" fill="#bae6fd" fill-opacity=".6"/><path d="M31 35h2M19 34l-6-2M45 34l6-2" fill="none"/>'],
  hat: ['Party hat', '<path d="M32 -1L22 16h20z" fill="#a855f7"/><circle cx="32" cy="-1" r="3" fill="#facc15"/><path d="M25 11h14" fill="none" stroke="#facc15"/>'] };

// --- step 4: kind and safe ---
export const RULES = ['Only use YOUR OWN photos.', 'Never train on someone else\'s face without permission.', 'Delete face data after your project.', 'Use face AI for good purposes only.'];
/** [what someone does, is it kind and safe?, which rule] */
export const SAFE = [['Training a Happy/Sad AI with your own selfies', true, 0], ['Training on a friend\'s face without asking them', false, 1], ['Deleting all the face pictures when the project is done', true, 2],
  ['Using face AI to make fun of someone\'s face', false, 3], ['Asking your sister first, then using her photo', true, 1], ['Keeping your classmates\' face photos forever', false, 2]];
export const CHECKS = ['Am I only using my own face?', 'Did I ask permission for anyone else\'s face?', 'Am I using this for a good, fun purpose?', 'Will I delete the data when I\'m done?', 'Am I keeping everyone\'s privacy safe?'];
/** [a project, the answer to each check] */
export const PROJECTS = [['Ravi trains a smile camera with his own selfies, for a fun game. He deletes them afterwards.', [1, 1, 1, 1, 1]],
  ['Mia copies her classmates\' photos from the school website, without asking anyone.', [0, 0, 1, 1, 0]],
  ['Sam asks his brother, and they use their own faces for a filter game. Sam wants to keep the photos online forever.', [1, 1, 1, 0, 0]]];
export const goodToGo = (ans) => ans.every(Boolean);

// the quiz: the book's worksheet
const QUIZ = [
  { title: 'Fill in the blanks', kind: 'blank', qs: [
    { q: 'Face AI looks for features like two ___, a nose, and a mouth inside an oval shape.', a: 'eyes' },
    { q: 'Face ID on your phone creates a unique ___ map of your face to unlock the device.', a: 'face' },
    { q: 'Snapchat and Instagram use Face AI to place ___ like bunny ears or glasses on your face.', a: 'filters' },
    { q: 'When using Face AI, you should only use ___ own photos without permission from others.', a: 'your' },
    { q: 'Face AI can identify emotions like happiness, sadness, anger, or ___ from photos.', a: 'surprise' }] },
  { title: 'Choose the correct answer', kind: 'mcq', qs: [
    { q: 'How does a computer know something is a face?', opts: ['It searches the internet', 'It looks for two eyes, a nose and a mouth inside an oval shape', 'It reads the photo\'s file name', 'A human tells it'], a: 1, why: 'Faces follow the same pattern.' },
    { q: 'Which of these is a real-world use of Face AI?', opts: ['Spell checking documents', 'Smile-triggered cameras that take a photo when you smile', 'Predicting the weather', 'Sorting emails'], a: 1, why: 'The camera detects your smile.' },
    { q: 'What is Rule 1 for using Face AI safely?', opts: ['Only use pictures from the internet', 'Only use YOUR OWN photos', 'Share face data with friends', 'Never delete face data'], a: 1, why: 'Rule 1: only your own photos.' },
    { q: 'Emotion Detection AI is used in:', opts: ['Self-driving cars', 'Weather prediction', 'Customer feedback and baby monitoring', 'Spam email filters'], a: 2, why: 'It reads feelings from faces.' },
    { q: 'After you finish a Face AI project, you should:', opts: ['Keep all the face data forever', 'Share it online', 'Delete the face data', 'Upload it to social media'], a: 2, why: 'Rule 3: delete face data after your project.' }] },
];
export const AI_CH7_STEPS = [
  { name: 'Face or not a face?', hint: 'Build the face pattern, then scan pictures', goals: ['Build the face pattern', 'Find the faces in 7 pictures'], ic: 'M12 3a8 9 0 1 0 0 18 8 9 0 1 0 0-18zM9 10h.01M15 10h.01M9 15c2 1.5 4 1.5 6 0' },
  { name: 'Happy or Sad AI', hint: 'Name the classes, sort the faces, train, test', goals: ['Name the classes', 'Sort 8 new faces', 'Train the model', 'Test 3 faces'], ic: ic.images },
  { name: 'Face AI in real life', hint: 'Smile camera, photo filters, and 4 uses', goals: ['Take 2 smile photos', 'Try 3 filters and move', 'Match 4 real-world uses'], ic: ic.webcam },
  { name: 'Kind and safe', hint: 'The 4 rules, then check before you train', goals: ['Sort 6 choices', 'Check 3 projects'], ic: 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z' },
  { name: 'Quiz', hint: 'Fill in the blanks, then choose the correct answers', goals: quizGoals(QUIZ), ic: IC.quiz },
];

const big = (t) => `<p class="ai-big"><b>Big idea</b>${t}</p>`;
const LEARN = [
  `<h2>How AI recognises a face</h2><p>Have you used a filter that puts sunglasses on your face, or unlocked a phone just by looking at it? That is <b>Face AI</b>: an AI that can look at a face and understand it!</p>
    <p>You instantly know a face. A computer looks for a special set of features that almost every face has:</p><ul class="feat"><li>Two eyes at the top</li><li>A nose in the middle</li><li>A mouth at the bottom</li><li>All inside an oval shape</li></ul>
    ${big('The AI learns this pattern and uses it to find faces.')}<h4>In this chapter you will learn</h4><ul class="feat"><li>How AI recognises a face vs. a non-face</li><li>Training an AI to tell happy from sad faces</li><li>Real-world uses of face AI</li><li>Being kind and safe with face data</li></ul>`,
  `<h2>Happy or Sad Faces</h2><ol class="ai-steps"><li>Create an Images project: Happy and Sad Faces.</li><li>Rename Class 1 → Happy Faces and Class 2 → Sad Faces.</li><li>Add happy face pictures: upload them, or use your webcam.</li>
    <li>Do the same for sad faces.</li><li>Click <b>Train Model</b>.</li><li>Test your AI: the Testing section lights up on the right.</li></ol><p>The book's result: the AI said <b>Happy Faces, 81%</b> confident.</p>${big('Same steps as cats and dogs: this time the AI learns expressions.')}`,
  `<h2>Face AI in real life</h2><ul class="feat"><li><span><b>Smile-triggered cameras:</b> when you smile, the camera takes a photo.</span></li><li><span><b>Photo filters:</b> bunny ears, glasses or hats that move with your face.</span></li>
    <li><span><b>Face ID:</b> your phone makes a unique face map to unlock securely.</span></li><li><span><b>Emotion detection:</b> happiness, sadness, anger or surprise, for customer feedback, baby monitoring and online learning.</span></li></ul>
    ${big('You just built what big companies use in their products every day!')}`,
  `<h2>Being kind and safe with face data</h2><p>Your face is part of who you are: it is as private as your name and address.</p><ol class="ai-steps">${RULES.map((r) => `<li>${r}</li>`).join('')}</ol>
    <h4>Before training, check</h4><ul class="feat">${CHECKS.map((c) => `<li>${c}</li>`).join('')}</ul>${big('All YES: you\'re good to go. Any NO: stop and fix it first.')}`,
  '<h2>Quick quiz</h2><p>The worksheet: fill in the blanks, then choose the correct answers. Get them all right to finish the chapter and earn 100 XP.</p>',
];
const REAL = [
  'Look at photos with your family: point to the eyes, nose, mouth and oval. Which pictures follow the face pattern?',
  'Create an Images project "Happy and Sad Faces". Use your webcam to add your own happy and sad faces, then train and test.',
  'With a grown-up, find a camera app with a smile shutter or a face filter. Watch the filter follow your face.',
  'Before any face project, read the 5 checks out loud. Only use your own face, and delete the pictures afterwards.',
  null,
];
const WORDS = [['Face AI', 'An AI that can look at a face and understand it'], ['Face pattern', 'Two eyes, a nose and a mouth inside an oval'], ['Non-face', 'A picture without the face pattern'],
  ['Expression', 'How a face looks: happy, sad, surprised…'], ['Smile-triggered camera', 'Takes a photo when you smile'], ['Filter', 'A picture placed on your face that moves with you'], ['Face ID', 'Unlocks a phone with a unique face map'],
  ['Emotion detection', 'Finding happiness, sadness, anger or surprise in a face'], ['Face data', 'Pictures of faces: very special and personal'], ['Permission', 'Asking someone, and them saying yes'], ['Privacy', 'Keeping personal things safe'], ['Delete', 'Remove the pictures for good']];

const MISSIONS = [
  [['build', 'The face pattern', 'Every face follows the same pattern. Put each part where it belongs!', [0], 'two eyes at the top, a nose in the middle, a mouth at the bottom, all inside an oval.'],
    ['scan', 'Face or not?', 'Is it a face? Answer, then watch what the AI finds.', [1], 'the AI looks for the face pattern. No pattern: not a face.']],
  [['classes', 'Name the classes', 'Rename <b>Class 1</b> to Happy Faces and <b>Class 2</b> to Sad Faces.', [0], 'the classes are named after the expressions the AI will learn.'],
    ['pics', 'Add pictures', 'New pictures came in! Put each face in the right class. Look at the mouth!', [1], 'happy pictures go in Happy Faces, sad pictures in Sad Faces. You can upload them, or use your webcam.'],
    ['train', 'Train and test', 'Click <b>Train Model</b>. Then test with <b>Upload</b> and <b>Webcam</b> in Testing.', [2, 3], 'after training, the Testing section lights up. The AI said Happy Faces with 81% confidence.']],
  [['smile', 'Smile camera', 'This camera shoots when people smile. Make it take <b>2</b> photos!', [0], 'face AI finds your face and your smile, then the camera takes a photo by itself.'],
    ['filter', 'Photo filters', 'Try every filter. Then move your head: does the filter follow?', [1], 'filters find your face, then place things on it that move with you in real time.'],
    ['uses', '4 uses', 'Which face AI does this?', [2], 'smile cameras, filters, Face ID and emotion detection all use face AI.']],
  [['rules', 'The 4 rules', 'Is it kind and safe? Use the 4 rules!', [0], 'face data is very special and personal. Follow the 4 rules.'],
    ['check', 'Check first', 'Before training, check: all YES, good to go. Any NO, stop and fix it first.', [1], 'if ANY answer is NO, stop and fix it first.']],
];

// --- markup ---
const fbp = '<p class="ch-fb" aria-live="polite"></p>';
const card = (i, name) => `<section class="ml-class" data-c="${i}"><header><input class="c6-nm" value="${name}" aria-label="Name of class ${i + 1}" spellcheck="false" autocomplete="off"></header>
  <p class="ml-cnt"><span><b>${START}</b> image samples</span></p><div class="ml-thumbs"></div></section>`;
const bars2 = '<div class="ml-bars c7-bars">' + ['Happy Faces', 'Sad Faces'].map((n, i) => `<p data-bar="${i}"><b>${n}</b><span><i></i></span><em>–</em></p>`).join('') + '</div>';
const STUDIO = `${sub('Happy and Sad Faces')}<div class="c7-work"><div class="c7-cards">${card(0, 'Class 1')}${card(1, 'Class 2')}</div>
  <section class="ml-panel ml-trainp"><header>Training</header>${CHART}<p class="ml-st">Not trained yet</p><button type="button" class="ml-go" data-train>Train Model</button></section>
  <section class="ml-panel ml-testp locked"><header>Testing</header><div class="ml-lock">Train your model first</div><div class="ml-pic c7-tp"><small>Upload a picture or use your webcam</small></div>
    <div class="c7-tb"><button type="button" data-test="up">${icon(ic.upload)}Upload</button><button type="button" data-test="cam">${icon(ic.webcam)}Webcam</button></div>${bars2}</section></div>`;
const ov = (body) => svg(body);
const ACTS = [{
  build: `<div class="c7-build"><div class="c7-ov"><span class="c7-oval">${oval([])}</span><div class="c7-zones">${['top', 'middle', 'bottom'].map((z) => `<button type="button" data-zone="${z}" aria-label="The ${z} of the oval"><span>${z}</span></button>`).join('')}</div></div>
    <div class="c7-bq"><p class="ml-job"></p><p class="ai-n"></p><ul class="feat c7-got"></ul></div></div>${fbp}`,
  scan: `<div class="c7-scan"><div class="c7-sp"><span class="c7-spic"></span><i class="c7-beam"></i></div><div class="c7-sq"><p class="ml-job"></p><p class="ai-n"></p><div class="acts c7-fq">${btn('data-face="1"', 'Face', '')}${btn('data-face="0"', 'Not a face', '')}</div>
    <ul class="c7-feat">${FEAT.map((f) => `<li>${f}</li>`).join('')}</ul></div></div>${fbp}`,
}, {
  pics: `<div class="c7-sort"><span class="ml-pic c7-cur"></span><div class="c7-sq"><p class="ml-job"></p><p class="ai-n"></p><div class="acts c7-sortb">${btn('data-to="0"', 'Happy Faces', '')}${btn('data-to="1"', 'Sad Faces', '')}</div></div></div>${fbp}`,
}, {
  smile: `<div class="c7-smile"><div class="c7-phone"><span class="c7-tag">Shoot when people smile</span><div class="c7-scr"><span class="c7-me"></span><i class="c7-flash"></i></div><span class="c7-shut"></span></div>
    <div class="c7-sq"><p class="ml-job">Make a face for the camera:</p><div class="acts c7-smb">${btn('data-mood="happy"', 'Smile', '')}${btn('data-mood="sad"', 'Frown', '')}</div><small>Photos taken: <b class="c7-n">0</b></small><div class="c7-roll"></div></div></div>${fbp}`,
  filter: `<div class="c7-filt"><div class="c7-cam"><div class="c7-mv"><span class="c7-fw">${face(ME)}<span class="c7-ovl"></span></span><i class="c7-box"></i></div></div>
    <div class="c7-sq"><p class="ml-job">Choose a filter:</p><div class="acts c7-fb">${Object.entries(FILTERS).map(([k, [n]]) => btn(`data-filt="${k}" aria-pressed="false"`, n, '')).join('')}</div>${btn('data-head', 'Move your head', 'amber')}</div></div>${fbp}`,
  uses: `<div class="c7-uses"><p class="c7-desc"></p><p class="ai-n"></p><div class="c7-ub">${USES.map(([n], i) => `<button type="button" data-use="${i}">${n}</button>`).join('')}</div></div>${fbp}`,
}, {
  rules: `<div class="c7-rules"><ol class="c7-rl">${RULES.map((r) => `<li>${r}</li>`).join('')}</ol><div class="c7-sq"><p class="ml-job"></p><p class="ai-n"></p><div class="acts c7-ok">${btn('data-ok="1"', 'Kind and safe', '')}${btn('data-ok="0"', 'Not OK', '')}</div></div></div>${fbp}`,
  check: `<div class="c7-check"><div class="c7-sq"><p class="ml-job c7-pj"></p><p class="ai-n"></p><div class="acts c7-go">${btn('data-verdict="1"', 'Good to go', '')}${btn('data-verdict="0"', 'Stop and fix it first', '')}</div></div><ul class="c7-cl">${CHECKS.map((c) => `<li>${c}</li>`).join('')}</ul></div>${fbp}`,
}];
const AFTER = [, `<div class="ml-after">${win(STUDIO)}</div>`];

/** #/aiml/ch7. p: { done, store, finish(id), player(), book } */
export function renderAiChapter7(el, p) {
  let glow2 = [];
  const GLOW = [['.c7-zones', '.c7-fq'], null, ['.c7-smb', '.c7-fb', '.c7-ub'], ['.c7-ok', '.c7-go']];
  const ch = aiChapter(el, p, { id: AI_CH7_ID, num: 7, title: 'AI for Faces and Expressions', key: 'ai7:goals', steps: AI_CH7_STEPS, learn: LEARN, real: REAL, words: WORDS, quiz: QUIZ,
    doneText: 'You found the face pattern, trained a Happy or Sad AI, tried smile cameras and filters, and learned to be kind and safe with face data.',
    glow: (i, g) => (i === 1 ? glow2[g] : GLOW[i]?.[g]) }, MISSIONS, ACTS, AFTER);
  const { sc, has, t, on, fb, later, shake, start, pane, glow } = ch;
  const dots = (m, n, all) => { m.querySelector('.ai-n').innerHTML = Array.from({ length: all }, (_, k) => `<i class="${k < n ? 'got' : k === n ? 'now' : ''}"></i>`).join(''); };
  /** a round-by-round activity: deal(k) draws round k; answer(k, b) returns true when right */
  const rounds = (m, all, g, deal, answer, sel) => {
    let k = has(...g) ? all : 0; const go = () => { dots(m, k, all); deal(k); }; go();
    on(m, sel, (b) => { if (k >= all) return; if (!answer(k, b)) { sfx.wrong(); shake(b); return; } k++; sfx.right(); go(); if (k === all) t(...g); });
  };

  const at = (z) => `${z === 'middle' ? 'in' : 'at'} the ${z}`;
  // 1 · build the face pattern; then face or not a face
  { const m = pane(0, 'build'), got = [];
    rounds(m, BUILD.length, [0, 0], (k) => {
      if (k >= BUILD.length) BUILD.forEach(([part]) => got.includes(part) || got.push(part));
      m.querySelector('.c7-oval').innerHTML = oval(got);
      m.querySelector('.ml-job').textContent = k < BUILD.length ? `Where do ${BUILD[k][1].toLowerCase()} go?` : 'That is the face pattern!';
      m.querySelector('.c7-got').innerHTML = got.map((x) => { const [, n, z] = BUILD.find(([y]) => y === x); return `<li>${n} ${at(z)}</li>`; }).join('') + (k >= BUILD.length ? '<li>All inside an oval shape</li>' : '');
      m.querySelector('.c7-zones').hidden = k >= BUILD.length;
    }, (k, b) => {
      const [part, n, where] = BUILD[k];
      if (b.dataset.zone !== where) { fb(m, `Look at your own face: where are your ${n.toLowerCase().replace(/^(two|a) /, '')}?`, 'no'); return false; }
      got.push(part); fb(m, `Yes: ${n.toLowerCase()} ${at(where)}!`, 'ok'); return true;
    }, '[data-zone]'); }
  { const m = pane(0, 'scan'), beam = m.querySelector('.c7-beam'), lis = [...m.querySelectorAll('.c7-feat li')];
    rounds(m, SCAN.length, [0, 1], (k) => {
      const done = k >= SCAN.length; m.querySelector('.c7-spic').innerHTML = done ? person(0) : SCAN[k][0]; m.querySelector('.c7-fq').hidden = done;
      m.querySelector('.ml-job').textContent = done ? 'All 7 scanned!' : 'Is it a face?'; lis.forEach((li) => { li.className = done ? 'yes' : ''; });
    }, (k, b) => {
      const [, isFace, found] = SCAN[k], ok = (b.dataset.face === '1') === isFace;
      lis.forEach((li, j) => { li.className = found[j] ? 'yes' : 'no'; }); beam.classList.remove('go'); void beam.offsetWidth; beam.classList.add('go');
      fb(m, ok ? (isFace ? 'A face: the AI found the whole face pattern.' : `Not a face: ${found.some(Boolean) ? 'it is round, but' : ''} there are no eyes, nose or mouth.`) : `Look at what the AI found: ${isFace ? 'the whole face pattern!' : 'no eyes, no nose, no mouth.'}`, ok ? 'ok' : 'no');
      return ok;
    }, '[data-face]'); }

  // 2 · the Happy and Sad Faces project: name, sort, train, test
  { const box = sc[1].querySelector('.ml-after'), w = box.querySelector('.ml-win'), n = [START, START], add = [[], []], tp = w.querySelector('.ml-trainp'), test = w.querySelector('.ml-testp'), seen = new Set(has(1, 3) ? [0, 1, 2] : []);
    let up = 0;
    const names = () => [...w.querySelectorAll('.c6-nm')].map((x) => x.value);
    const draw = () => {
      w.querySelectorAll('.ml-class').forEach((c, i) => {
        c.querySelector('.ml-cnt b').textContent = n[i];
        const pics = [...add[i], ...Array.from({ length: START }, (_, j) => person(j + i, i ? 'sad' : 'happy'))];
        c.querySelector('.ml-thumbs').innerHTML = pics.slice(0, 6).map((x) => `<i>${x}</i>`).join('') + `<small>+${n[i] - 6}</small>`;
      });
      const nm = names(); glow2 = [`[data-c="${isName(nm[0], 'happy') ? 1 : 0}"] .c6-nm`, '.c7-sortb', '[data-train]', '.c7-tb']; glow(1);
    };
    const trained = () => { tp.classList.add('done'); w.querySelector('.ml-st').textContent = 'Training Complete'; w.querySelector('[data-train]').textContent = 'Train Again'; test.classList.remove('locked'); };
    if (has(1, 0)) w.querySelectorAll('.c6-nm').forEach((x, i) => { x.value = i ? 'Sad Faces' : 'Happy Faces'; });
    if (has(1, 1)) { SORT.forEach(([j, mood]) => { const i = mood === 'sad' ? 1 : 0; n[i]++; add[i].push(person(j, mood)); }); }
    if (has(1, 2)) trained();
    draw();
    w.addEventListener('input', (e) => {
      if (!e.target.matches('.c6-nm') || has(1, 0)) return; const nm = names();
      if (isName(nm[0], 'happy') && isName(nm[1], 'sad')) { sfx.right(); fb(box, 'Happy Faces and Sad Faces! Now open <b>Add pictures</b>.', 'ok'); t(1, 0); }
      draw();
    });
    // sort new pictures into the classes
    const m = pane(1, 'pics');
    rounds(m, SORT.length, [1, 1], (kk) => {
      const done = kk >= SORT.length; m.querySelector('.c7-cur').innerHTML = done ? '' : person(SORT[kk][0], SORT[kk][1]);
      m.querySelector('.ml-job').textContent = done ? 'All 8 sorted! Now train the model.' : 'Which class does this face go in?'; m.querySelector('.c7-sort').hidden = done;
    }, (kk, b) => {
      if (!has(1, 0)) { fb(m, 'First name the classes: Happy Faces and Sad Faces.', 'no'); return false; }
      const [j, mood] = SORT[kk], i = mood === 'sad' ? 1 : 0;
      if (+b.dataset.to !== i) { fb(m, `Look at the mouth: is it smiling, or turned down? This face looks ${mood}.`, 'no'); return false; }
      n[i]++; add[i].unshift(person(j, mood)); draw(); fb(m, `Added to ${i ? 'Sad' : 'Happy'} Faces: ${n[i]} image samples.`, 'ok'); return true;
    }, '[data-to]');
    on(w, '[data-train]', async (b) => {
      if (!has(1, 1)) { sfx.wrong(); return fb(box, 'Add the new pictures first: open <b>Add pictures</b>.', 'no'); }
      b.disabled = true; b.textContent = 'Training in progress…'; tp.classList.remove('done'); tp.classList.add('run'); sfx.move();
      for (let e = 10; e <= 50; e += 10) { w.querySelector('.ml-st').textContent = `Training… round ${e} of 50`; await later(240); }
      tp.classList.replace('run', 'done'); b.disabled = false; trained(); sfx.ok(); fb(box, 'Training Complete! The Testing section lit up: try <b>Upload</b> and <b>Webcam</b>.', 'ok'); t(1, 2);
    });
    on(w, '[data-test]', (b) => {
      if (test.classList.contains('locked')) return;
      const j = b.dataset.test === 'cam' ? 2 : up++ % 2, [art, hp] = TESTS[j];
      w.querySelector('.c7-tp').innerHTML = `${art}<small>${j === 2 ? 'Webcam: you, smiling' : `test${j + 1}.png`}</small>`;
      w.querySelectorAll('.c7-bars [data-bar]').forEach((x, i) => { const v = i ? 100 - hp : hp; x.querySelector('i').style.width = `${v}%`; x.querySelector('em').textContent = `${v.toFixed(1)}%`; x.classList.toggle('ml-top', v > 50); });
      seen.add(j); sfx.ping(); fb(box, `The AI says: <b>${hp > 50 ? 'Happy' : 'Sad'} Faces</b>, ${Math.max(hp, 100 - hp).toFixed(1)}% confident.`, 'ok');
      if (seen.size === 3 && !has(1, 3)) t(1, 3);
    }); }

  // 3 · smile camera, filters that follow your face, match the 4 uses
  { const m = pane(2, 'smile'), me = m.querySelector('.c7-me'), flash = m.querySelector('.c7-flash'), roll = m.querySelector('.c7-roll'); let mood = 'sad', shots = has(2, 0) ? 2 : 0, wait = 0;
    const draw = () => { me.innerHTML = face({ ...ME, mood }); m.querySelector('.c7-n').textContent = shots; roll.innerHTML = Array.from({ length: Math.min(shots, 6) }, () => `<i>${face({ ...ME, mood: 'happy' })}</i>`).join(''); };
    draw();
    on(m, '[data-mood]', async (b) => {
      const was = mood; mood = b.dataset.mood; draw(); sfx.move();
      if (mood === 'sad') return fb(m, 'No smile: the camera waits…');
      if (was === 'happy') return fb(m, 'Still smiling: the camera already took this one. Frown, then smile again!');
      const my = ++wait; fb(m, 'Smile detected…'); await later(500); if (my !== wait || mood !== 'happy') return;
      shots++; flash.classList.remove('go'); void flash.offsetWidth; flash.classList.add('go'); sfx.ok(); draw();
      fb(m, 'Click! The camera took a photo by itself when you smiled.', 'ok'); if (shots >= 2 && !has(2, 0)) t(2, 0);
    }); }
  { const m = pane(2, 'filter'), ovl = m.querySelector('.c7-ovl'), mv = m.querySelector('.c7-mv'), tried = new Set(has(2, 1) ? Object.keys(FILTERS) : []); let moved = has(2, 1), pos = 0;
    const check = () => { if (tried.size === 3 && moved && !has(2, 1)) { sfx.right(); fb(m, 'Every filter followed your face as you moved: face AI finds your face again and again, in real time!', 'ok'); t(2, 1); } };
    on(m, '[data-filt]', (b) => {
      const k = b.dataset.filt; ovl.innerHTML = ov(FILTERS[k][1]); tried.add(k); sfx.move();
      m.querySelectorAll('[data-filt]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      fb(m, `${FILTERS[k][0]}! The AI found your eyes and the top of your head to place it.${tried.size < 3 ? '' : moved ? '' : ' Now move your head!'}`, 'ok'); check();
    });
    on(m, '[data-head]', () => {
      pos = (pos + 1) % 3; mv.style.setProperty('--x', ['0%', '-30%', '30%'][pos]); sfx.move();
      if (!ovl.innerHTML) return fb(m, 'Choose a filter first, then move.');
      moved = true; fb(m, 'The filter moved with your face!', 'ok'); check();
    }); }
  { const m = pane(2, 'uses');
    rounds(m, MATCH.length, [2, 2], (k) => {
      m.querySelector('.c7-desc').textContent = k < MATCH.length ? USES[MATCH[k]][1] : 'All 4 matched!'; m.querySelectorAll('[data-use]').forEach((b) => { b.disabled = k >= MATCH.length; });
    }, (k, b) => {
      const ok = +b.dataset.use === MATCH[k]; fb(m, ok ? `Yes: <b>${USES[MATCH[k]][0]}</b>!` : `Not ${USES[+b.dataset.use][0].toLowerCase()}. Read it again!`, ok ? 'ok' : 'no'); return ok;
    }, '[data-use]'); }

  // 4 · kind and safe: sort choices with the 4 rules; check projects before training
  { const m = pane(3, 'rules'), lis = [...m.querySelectorAll('.c7-rl li')];
    rounds(m, SAFE.length, [3, 0], (k) => {
      m.querySelector('.ml-job').textContent = k < SAFE.length ? SAFE[k][0] : 'All 6 sorted!'; m.querySelector('.c7-ok').hidden = k >= SAFE.length; lis.forEach((li) => li.classList.remove('on'));
    }, (k, b) => {
      const [, okay, r] = SAFE[k], ok = (b.dataset.ok === '1') === okay; lis.forEach((li, j) => li.classList.toggle('on', j === r));
      fb(m, ok ? `${okay ? 'Kind and safe' : 'Not OK'}: Rule ${r + 1}, "${RULES[r]}"` : `Look at Rule ${r + 1}: "${RULES[r]}"`, ok ? 'ok' : 'no'); return ok;
    }, '[data-ok]'); }
  { const m = pane(3, 'check'), lis = [...m.querySelectorAll('.c7-cl li')];
    rounds(m, PROJECTS.length, [3, 1], (k) => {
      m.querySelector('.c7-pj').textContent = k < PROJECTS.length ? PROJECTS[k][0] : 'All 3 checked!'; m.querySelector('.c7-go').hidden = k >= PROJECTS.length; if (k < PROJECTS.length) lis.forEach((li) => { li.className = ''; });
    }, (k, b) => {
      const ans = PROJECTS[k][1], good = goodToGo(ans), ok = (b.dataset.verdict === '1') === good;
      lis.forEach((li, j) => { li.className = ans[j] ? 'yes' : 'no'; });
      fb(m, ok ? (good ? 'All YES: good to go!' : 'Some answers are NO: stop and fix it first.') : `Check the answers: ${good ? 'they are all YES.' : 'some are NO.'}`, ok ? 'ok' : 'no'); return ok;
    }, '[data-verdict]'); }

  start();
  return [];
}
