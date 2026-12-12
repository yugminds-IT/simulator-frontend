// Scratch Coding · Chapter 6 of the Robo Coders book, "Event Blocks": the green flag, key presses and sprite clicks,
// broadcasting messages to other sprites, reacting when the sound gets louder, when the backdrop changes, and using
// events with other blocks. Every step is a small project (wireProject): scripts under event hats, started by real events.
import { CH6_ID, B, scriptsFor } from './scratch.js';
import { SPRITES } from './scratch-ch2.js';
import { ABBY, BDS } from './scratch-ch4.js';
import { chapterPage, projectBox, wireProject, all, quizGoals, missionTabs, wireMissions } from './scratch-chapter.js';
import { LIB, playSound } from './scratch-sound.js';
import { sfx } from './sfx.js';

const H = (op, arg, body) => ({ op, args: arg == null ? [] : [arg], body }); // an event hat with its script
const ROBO = [['robo-a', SPRITES.robot[1][0]], ['robo-b', SPRITES.robot[1][1]]];
const abby = (scripts, start = { x: -60, y: -20, size: 150 }) => ({ key: 'abby', name: 'Abby', costumes: ABBY, start, scripts });
const MENUS = { costume: ABBY.map(([n]) => n), backdrop: BDS.map(([n]) => n), sound: Object.keys(LIB), message: ['dance', 'jump', 'message1'] };
const sound = (name, sp) => playSound({ notes: LIB[name] || LIB.Pop }, sp);
const LOUD = `<div class="ch6-loud"><label>Loudness <input type="range" class="ch6-lv" min="0" max="100" value="0" aria-label="Loudness"></label><output class="ch6-lvo">0</output>
  <button type="button" class="pill ghost ch6-clap">Clap</button><button type="button" class="pill ghost ch6-mic">Use my microphone</button></div>`;

// A. fill in the blanks (tap the word from the word bank), B. choose the correct answer
const QUIZ = [
  { title: 'Fill in the blanks', kind: 'blank', qs: [
    { q: '___ blocks start actions when something happens in your project.', a: 'Event' },
    { q: 'An event block is a ___: it sits on top of a script and starts it.', a: 'hat' },
    { q: 'The ___ block sends a message to other sprites.', a: 'broadcast' },
    { q: '"when ___ > 10" listens to the microphone.', a: 'loudness' },
    { q: '"when I ___ message1" starts a script when that message arrives.', a: 'receive' }] },
  { title: 'Choose the correct answer', kind: 'mcq', qs: [
    { q: 'Which block starts a script when you click the green flag?', opts: ['when this sprite clicked', 'broadcast message1', 'when green flag clicked', 'when space key pressed'], a: 2, why: 'The green flag starts every "when green flag clicked" script.' },
    { q: 'Which block runs a script when you press a key?', opts: ['when space key pressed', 'when I receive message1', 'when loudness > 10', 'when green flag clicked'], a: 0, why: 'Pick the key in its dropdown: space, an arrow, or a letter.' },
    { q: 'How does one sprite tell another sprite to start?', opts: ['It moves closer', 'It changes costume', 'It says hello', 'It broadcasts a message'], a: 3, why: 'The other sprite listens with "when I receive".' },
    { q: 'What is different about "broadcast and wait"?', opts: ['It is louder', 'It waits until the scripts that received the message have finished', 'It only works with the green flag', 'It hides the sprite'], a: 1, why: 'The next block runs after the receivers are done.' },
    { q: '"when loudness > 10" listens to…', opts: ['the keyboard', 'the mouse', 'the microphone', 'the stage'], a: 2, why: 'It starts when the microphone hears something louder than the number.' },
    { q: 'Which block runs a script when the backdrop changes to "beach"?', opts: ['when backdrop switches to beach', 'switch backdrop to beach', 'next backdrop', 'broadcast beach'], a: 0, why: 'The other blocks change the backdrop; the hat block reacts to it.' }] },
];
const QI = 'M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6v.6M12 17h.01M12 2.5a9.5 9.5 0 1 0 0 19 9.5 9.5 0 0 0 0-19z';
export const CH6_STEPS = [
  { name: 'What are Event blocks?', hint: 'Abby has four scripts. Start each one with its event', goals: ['Click the green flag', 'Press the space key', 'Click Abby', 'Make a loud sound: clap, slide or use the microphone'], ic: 'M13 2L4 14h7l-1 8 9-12h-7z' },
  { name: 'Keys and clicks', hint: 'Build your own scripts under event blocks, then start them', goals: ['A green flag script, and run it', 'A key script, and press that key', 'A "when this sprite clicked" script, and click Abby'], ic: 'M4 7h16v10H4zM7 10h.01M10 10h.01M13 10h.01M16 10h.01M8 14h8' },
  { name: 'Broadcast messages', hint: 'Make Robo dance when Abby broadcasts "dance"', goals: ['Robo: "when I receive dance" with blocks under it', 'Run it: Abby\'s broadcast starts Robo', 'Use "broadcast and wait"'], ic: 'M4 12a8 8 0 0 1 16 0M7.5 12a4.5 4.5 0 0 1 9 0M12 12v8' },
  { name: 'When it gets louder', hint: 'Make Abby react to sound, then make a loud sound', goals: ['A "when loudness >" script with a block under it', 'Make a loud sound to start it', 'Try a bigger number, like 70'], ic: 'M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21' },
  { name: 'When the backdrop changes', hint: 'React when the backdrop switches, and switch it with a key', goals: ['"when backdrop switches to beach" with blocks under it', 'Switch to the beach backdrop to start it', 'Use next backdrop in a key script, and press the key'], ic: 'M3 5h18v14H3zM3 15l5-5 4 4 3-3 6 6' },
  { name: 'Events with other blocks', hint: 'Join event blocks with Motion, Looks, Sound and Control blocks', goals: ['Green flag: repeat with move inside', 'A key: say something', 'Click the sprite: start a sound'], ic: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z' },
  { name: 'Quiz', hint: 'Fill in the blanks, then choose the correct answers', goals: quizGoals(QUIZ), ic: QI },
];
const OUTCOMES = ['What are Event blocks?', 'When the sprite or backdrop is clicked, or a key is pressed', 'To let other sprites or backdrops know when something happens', 'To let a sprite react when the sound gets louder', 'When the backdrop changes', 'Using Event blocks with other blocks'];
const LEARN = [
  `<h2>What are Event blocks?</h2><p>Event blocks start actions when something happens in your project. Use them to begin code when you click the green flag, press a key, or click a sprite. They are super important for making your projects interactive and fun.</p>
    <p>An event block is a hat: it sits on top of a script and starts it. Abby already has four scripts. Make each event happen and watch her react.</p>
    <h4>In this chapter you will learn</h4><ul class="feat">${OUTCOMES.map((o) => `<li>${o}</li>`).join('')}</ul>`,
  `<h2>The flag, a key, or a click</h2><ul class="feat"><li><span><b>when green flag clicked:</b> runs when the green flag is clicked</span></li><li><span><b>when key pressed:</b> runs when that key is pressed on the keyboard</span></li>
    <li><span><b>when this sprite clicked:</b> runs when you click on this sprite</span></li></ul><p>Drag an event block into the code area, then snap blocks under it. Click the stage first, so your key presses go to it.</p>`,
  `<h2>Letting other sprites know</h2><ul class="feat"><li><span><b>broadcast:</b> sends a message with a name</span></li><li><span><b>when I receive:</b> runs when that message is sent</span></li>
    <li><span><b>broadcast and wait:</b> sends the message and waits until every script that received it is done</span></li></ul><p>Abby says "Robo, dance!" and broadcasts <b>dance</b>. Pick Robo above the editor and give him a "when I receive dance" script.</p>`,
  `<h2>When the sound gets louder</h2><p><b>when loudness &gt; 10</b> runs its script when the microphone hears a sound louder than the number. Bigger numbers need louder sounds.</p>
    <p>Use the slider or the Clap button to make a pretend sound, or let the page use your microphone.</p>`,
  `<h2>When the backdrop changes</h2><p><b>when backdrop switches to</b> runs its script when the stage changes to that backdrop. Use it to start a new scene in a story.</p><p>The stage has four backdrops: blank, beach, city and space.</p>`,
  `<h2>Using Event blocks with other blocks</h2><p>Event blocks work with every kind of block to make projects interactive and fun.</p>
    <ul class="feat"><li><span><b>Motion:</b> when the green flag is clicked, the sprite can move or turn</span></li><li><span><b>Looks:</b> when a key is pressed, the sprite can say something or change its costume</span></li>
    <li><span><b>Sound:</b> when the sprite is clicked, it can play a sound</span></li><li><span><b>Control:</b> when the green flag is clicked, the sprite can repeat an action many times</span></li>
    <li><span><b>Sensing, Operators and Variables:</b> react to touching, check answers and keep a score. You will meet these blocks in later chapters.</span></li></ul>`,
  `<h2>Quick quiz</h2><p>Fill in the blanks, then choose the correct answers. Get them all right to finish the chapter and earn 100 XP.</p>`,
];
const REAL = [
  'In the real Studio, click the yellow Events circle and drag "when this sprite clicked" into the code area. Snap a block under it and click your sprite.',
  'Add "when space key pressed" with a block under it, click the stage and press space.',
  'Add a second sprite. In one, broadcast a new message; in the other, add "when I receive" that message.',
  'Add "when loudness > 10" with a say block. The Studio asks to use the microphone; allow it and clap.',
  'Add two backdrops, then "when backdrop switches to" one of them. Change backdrops to start it.',
  'Combine event blocks with Motion, Looks, Sound and Control blocks in one project.',
  null,
];
const WORDS = [['Event', 'Something that happens: a click, a key press, a message'], ['Hat block', 'A block with a round top that starts a script'], ['Green flag', 'Starts every "when green flag clicked" script'],
  ['Broadcast', 'Send a message to every sprite'], ['Message', 'A name that sprites can listen for'], ['Receive', 'Hear a message and start a script'], ['Loudness', 'How loud the microphone hears: 0 to 100'], ['Trigger', 'What makes a script start']];

// a step = three short missions. [key, title, what to do, goals it ticks, what you learned, glow]
const MISSIONS = [
  [['flag', 'Green flag', 'Click the green flag. Abby\'s flag script runs.', [0], 'the green flag starts every "when green flag clicked" script.', 'flag'],
    ['keyclick', 'Key and click', 'Click the stage, then press the space key. Then click Abby.', [1, 2], 'a key press or a click on a sprite can start a script too.', 'evkeys'],
    ['loud', 'Loud sound', 'Make a loud sound: use the slider, the Clap button or your microphone.', [3], 'when loudness > starts a script when the sound is louder than its number.', 'loud']],
  [['flag', 'Flag script', 'Drag <b>when green flag clicked</b> into the code area. Snap a block under it. Click the green flag.', [0], 'a hat block starts the script under it.', 'pal'],
    ['key', 'Key script', 'Drag <b>when space key pressed</b> with a block under it. Click the stage and press that key.', [1], 'you can pick any key in the dropdown.', 'pal'],
    ['click', 'Click script', 'Drag <b>when this sprite clicked</b> with a block under it. Click Abby.', [2], 'a sprite can react when you click it.', 'pal']],
  [['receive', 'Robo listens', 'Click <b>Robo</b> above the editor. Add <b>when I receive dance</b> with blocks under it. Then click the green flag.', [0], 'when I receive runs when that message is broadcast.', 'robo'],
    ['start', 'Start it', 'Click the green flag. Abby says "Robo, dance!" and broadcasts <b>dance</b>.', [1], 'a broadcast starts every script that is listening.', 'flag'],
    ['wait', 'Broadcast and wait', 'Use <b>broadcast and wait</b> in a script. Then click the green flag.', [2], 'broadcast and wait waits until the receivers are done.', 'pal']],
  [['when', 'Loudness script', 'Drag <b>when loudness &gt;</b> into the code area. Snap a block under it. Then click the green flag.', [0], 'the number is how loud the sound must be.', 'pal'],
    ['sound', 'Make a sound', 'Make a loud sound: use the slider, the Clap button or your microphone.', [1], 'the script starts when the sound gets louder than the number.', 'loud'],
    ['bigger', 'Bigger number', 'Change the number to 70 or more. Make a loud sound again.', [2], 'a bigger number needs a louder sound.', 'loud']],
  [['when', 'Backdrop script', 'Drag <b>when backdrop switches to beach</b> with a block under it. Then click the green flag.', [0], 'it runs its script when the stage changes to that backdrop.', 'pal'],
    ['switch', 'Switch it', 'Change the flag script to <b>switch backdrop to beach</b>. Click the green flag.', [1], 'switching the backdrop fires the hat block.', 'flag'],
    ['key', 'Key and next', 'Make a key script with <b>next backdrop</b>. Click the stage and press that key.', [2], 'next backdrop moves to the next backdrop each time.', 'pal']],
  [['motion', 'Motion and Control', 'Make a flag script with <b>repeat</b> and a <b>move</b> block inside. Click the green flag.', [0], 'events work with Motion and Control blocks.', 'pal'],
    ['looks', 'Looks', 'Make a key script with a <b>say</b> block. Click the stage and press the key.', [1], 'a key press can make a sprite say something.', 'pal'],
    ['sound', 'Sound', 'Make a click script with <b>start sound</b>. Click Abby.', [2], 'a click can play a sound.', 'pal']],
];
const MG = (i, k) => MISSIONS[i].find((m) => m[0] === k);

/** old saves: the quiz was 6 multiple-choice questions (goals 0–5). Now 5 blanks come first, so those move up by 5.
 *  A finished chapter keeps a finished quiz. */
export function fixCh6Goals(store, done) {
  if (store.get('ch6:quizv', 0) === 2) return;
  const got = store.get('ch6:goals', {}), n = quizGoals(QUIZ).length;
  if (got[6]) got[6] = got[6].map((k) => k + 5);
  if (done) got[6] = [...Array(n).keys()];
  store.set('ch6:goals', got); store.set('ch6:quizv', 2);
  store.set(`quiz:${CH6_ID}`, {}); // old first-try answers used the old numbers
}

/** the loudness controls under a stage: a slider, a Clap button and the microphone. onLevel(0–100) as it changes */
function loudness(root, onLevel) {
  const lv = root.querySelector('.ch6-lv'), out = root.querySelector('.ch6-lvo'), mic = root.querySelector('.ch6-mic');
  const set = (v) => { v = Math.round(v); lv.value = v; out.value = v; onLevel(v); };
  lv.addEventListener('input', () => set(+lv.value));
  root.querySelector('.ch6-clap').addEventListener('click', () => { set(85); playSound({ notes: [[300, 120, 0, 0.08, 'square']] }); let v = 85; const t = setInterval(() => { v -= 12; set(Math.max(0, v)); if (v <= 0) clearInterval(t); }, 60); });
  mic.addEventListener('click', async () => { // the browser asks for the microphone; nothing is recorded or sent
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true }), ac = new AudioContext(), an = ac.createAnalyser(), buf = new Float32Array(an.fftSize);
      ac.createMediaStreamSource(stream).connect(an); mic.disabled = true; mic.textContent = 'Microphone on';
      const read = () => { if (!root.isConnected) { stream.getTracks().forEach((t) => t.stop()); ac.close(); return; } an.getFloatTimeDomainData(buf); set(Math.min(100, Math.sqrt(buf.reduce((n, x) => n + x * x, 0) / buf.length) * 400)); requestAnimationFrame(read); };
      read();
    } catch { mic.textContent = 'No microphone: use Clap'; mic.disabled = true; }
  });
}

/** #/scratch/ch6. p: { done: Set, store, finish(id), player() } */
export function renderChapter6(el, p) {
  fixCh6Goals(p.store, p.done.has(CH6_ID));
  const S = [
    [abby([H('whenFlag', null, [B('say', 'Hello!', 2)]), H('whenKey', 'space', [B('nextCostume'), B('startSound', 'Pop')]), H('whenClicked', null, [B('thinkFor', 'That tickles!', 2)]), H('whenLoud', 30, [B('say', 'Too loud!', 2)])])],
    [abby([])],
    [abby([H('whenFlag', null, [B('say', 'Robo, dance!', 2), B('broadcast', 'dance')])], { x: -110, y: -20, size: 150 }), { key: 'robo', name: 'Robo', costumes: ROBO, start: { x: 100, y: -20, size: 150 }, scripts: [] }],
    [abby([])],
    [abby([H('whenFlag', null, [B('backdrop', 'blank')])])],
    [abby([])],
  ];
  const scenes = S.map((sp, i) => `<div class="ch3-step ch6-step">${missionTabs(MISSIONS[i].map(([k, t, what]) => [k, t, `<p>${what}</p>`]))}${projectBox(sp, i === 0 || i === 3 ? LOUD : '')}</div>`);
  const { sc, tk, has } = chapterPage(el, p, { id: CH6_ID, num: 6, title: 'Event Blocks', key: 'ch6:goals', steps: CH6_STEPS, learn: LEARN, real: REAL, words: WORDS, scenes, quiz: QUIZ,
    doneText: 'You can start scripts with the green flag, keys, clicks, messages, loud sounds and backdrop changes, and join events with other blocks.' });
  const base = { menus: MENUS, backdrops: BDS, sound };
  const OPS = ['whenFlag', 'whenKey', 'whenClicked', 'sayNow', 'say', 'thinkFor', 'move', 'turnR', 'nextCostume', 'startSound', 'changeFx', 'wait', 'repeat'];
  // the glow shows where to click, only for the open mission, and only until it is done; step 2 starts each mission with an empty script
  const projs = {};
  const glow = (scene, k) => { const i = sc.indexOf(scene), m = MG(i, k); if (m) scene.querySelector('.ch3-step').dataset.glow = m[3].every((g) => has(i, g)) ? '' : m[5]; };
  const opened = (scene, k) => { const i = sc.indexOf(scene); if (i === 1 && projs[1]) { S[1][0].scripts.splice(0); projs[1].reset(); projs[1].edit(); } glow(scene, k); };
  const { finish, tabDone, resume } = wireMissions(el, opened);
  // a mission is done when all its goals are ticked: tick its tab, say what you learned
  const check = (i) => MISSIONS[i].forEach(([k, , , gs, learnt]) => {
    if (!gs.every((g) => has(i, g)) || sc[i].querySelector(`[data-mt="${k}"]`).classList.contains('done')) return;
    finish(sc[i], k, learnt); sfx.right();
    const open = sc[i].querySelector('[data-mt][aria-selected="true"]'); if (open) glow(sc[i], open.dataset.mt);
  });
  const t = (i, g) => { tk(i, g); check(i); };
  const body = (sprite, op, arg) => scriptsFor(sprite.scripts, op, arg).some((b) => b.body.length);

  // 1 · try the four events
  { const proj = wireProject(sc[0].querySelector('.ch3-proj'), S[0], { ...base, ops: OPS.concat('whenLoud'), onFire: (ev, arg, n) => { if (!n) return; ({ flag: () => t(0, 0), key: () => arg === 'space' && t(0, 1), click: () => t(0, 2), loud: () => t(0, 3) })[ev]?.(); } });
    loudness(sc[0], proj.loudness); }

  // 2 · your own flag, key and click scripts
  projs[1] = wireProject(sc[1].querySelector('.ch3-proj'), S[1], { ...base, ops: OPS, onFire: (ev, arg) => {
    const a = S[1][0];
    if (ev === 'flag' && body(a, 'flag')) t(1, 0);
    if (ev === 'key' && body(a, 'key', arg)) t(1, 1);
    if (ev === 'click' && body(a, 'click')) t(1, 2);
  } });

  // 3 · broadcast: Abby tells Robo to dance
  wireProject(sc[2].querySelector('.ch3-proj'), S[2], { ...base, ops: ['whenFlag', 'whenKey', 'whenReceive', 'broadcast', 'broadcastWait', 'say', 'turnR', 'move', 'nextCostume', 'repeat', 'wait', 'startSound'], onFire: (ev, arg, n) => {
    const robo = S[2][1];
    if (body(robo, 'receive', 'dance')) t(2, 0);
    if (ev === 'receive' && arg === 'dance' && n && body(robo, 'receive', 'dance')) t(2, 1);
    if (ev === 'receive' && S[2].some((sp) => all(sp.scripts).some((b) => b.op === 'broadcastWait' && b.args[0] === arg))) t(2, 2);
  } });

  // 4 · when the sound gets louder
  { const a = S[3][0], proj = wireProject(sc[3].querySelector('.ch3-proj'), S[3], { ...base, ops: ['whenLoud', 'whenFlag', 'say', 'sayNow', 'thinkFor', 'nextCostume', 'changeFx', 'startSound', 'move', 'turnR'], onFire: (ev, v, n) => {
      const ls = a.scripts.filter((b) => b.op === 'whenLoud' && b.body.length);
      if (ls.length) t(3, 0);
      if (ev === 'loud' && n) { t(3, 1); if (ls.some((b) => +b.args[0] >= 70)) t(3, 2); }
    } });
    loudness(sc[3], proj.loudness); }

  // 5 · when the backdrop changes
  wireProject(sc[4].querySelector('.ch3-proj'), S[4], { ...base, ops: ['whenBackdrop', 'whenFlag', 'whenKey', 'backdrop', 'nextBackdrop', 'say', 'sayNow', 'nextCostume', 'move', 'wait'], onFire: (ev, arg, n) => {
    const a = S[4][0];
    if (body(a, 'backdrop', 'beach')) t(4, 0);
    if (ev === 'backdrop' && arg === 'beach' && n && body(a, 'backdrop', 'beach')) t(4, 1);
    if (ev === 'key' && scriptsFor(a.scripts, 'key', arg).some((b) => all(b.body).some((x) => x.op === 'nextBackdrop'))) t(4, 2);
  } });

  // 6 · events with other blocks
  wireProject(sc[5].querySelector('.ch3-proj'), S[5], { ...base, ops: OPS.concat('playUntil', 'costume'), onFire: (ev, arg) => {
    const a = S[5][0], inside = (list, op) => all(list).some((b) => b.op === op);
    if (ev === 'flag' && scriptsFor(a.scripts, 'flag').some((b) => all(b.body).some((x) => x.op === 'repeat' && x.body.some((y) => y.op === 'move')))) t(5, 0);
    if (ev === 'key' && scriptsFor(a.scripts, 'key', arg).some((b) => inside(b.body, 'say') || inside(b.body, 'sayNow'))) t(5, 1);
    if (ev === 'click' && scriptsFor(a.scripts, 'click').some((b) => inside(b.body, 'startSound') || inside(b.body, 'playUntil'))) t(5, 2);
  } });
  MISSIONS.forEach((ms, i) => { ms.forEach(([k, , , gs]) => gs.every((g) => has(i, g)) && tabDone(sc[i], k)); resume(sc[i]); });
  return [];
}
