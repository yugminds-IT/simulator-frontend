// Scratch Coding · Chapter 7 of the Robo Coders book, "Keyboard-Controlled Movement": moving a sprite with the arrow keys,
// combining Motion and Event blocks, jumping on a key press, and the book's project: the Frog Prince story (a cursed
// wizard toad, a princess, a castle). The toad, prince, princess and castle are original drawings.
import { CH7_ID, B } from './scratch.js';
import { SPRITES } from './scratch-ch2.js';
import { ABBY } from './scratch-ch4.js';
import { chapterPage, projectBox, wireProject, all, near, inOrder, quizGoals, missionTabs, wireMissions } from './scratch-chapter.js';
import { LIB, playSound } from './scratch-sound.js';
import { sfx } from './sfx.js';

const H = (op, arg, body) => ({ op, args: arg == null ? [] : [arg], body });
const OUT = 'stroke="#1f2a1a" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"';
const person = (hair, skin, body, extra) => `<svg viewBox="0 0 96 96" aria-hidden="true"><g ${OUT}>
  <path d="M40 66v20M56 66v20" stroke="#334155" stroke-width="7"/>${body}<circle cx="48" cy="24" r="12" fill="${skin}"/>${hair}
  <circle cx="44" cy="25" r="1.5" fill="#1f2a1a"/><circle cx="52" cy="25" r="1.5" fill="#1f2a1a"/><path d="M44 30c3 2 5 2 8 0" fill="none"/>${extra}</g></svg>`;
/** the toad's costumes: a wizard toad (under a curse), then a prince */
export const TOAD = [
  ['wizard-toad-a', `<svg viewBox="0 0 96 96" aria-hidden="true"><g ${OUT}><ellipse cx="48" cy="66" rx="24" ry="18" fill="#65a30d"/><path d="M28 80c-6 4-12 4-14 2M68 80c6 4 12 4 14 2" fill="none" stroke="#3f6212" stroke-width="5"/>
    <ellipse cx="48" cy="50" rx="20" ry="15" fill="#84cc16"/><circle cx="38" cy="40" r="7" fill="#fff"/><circle cx="58" cy="40" r="7" fill="#fff"/><circle cx="39" cy="40" r="3" fill="#1f2a1a"/><circle cx="59" cy="40" r="3" fill="#1f2a1a"/>
    <path d="M38 56c6 4 14 4 20 0" fill="none"/><path d="M30 34l18-30 18 30z" fill="#6d28d9"/><path d="M26 34h44" stroke="#4c1d95" stroke-width="5"/><path d="M46 16l2-4 2 4-2 3z" fill="#fde047" stroke="none"/></g></svg>`],
  ['prince', person('<path d="M36 22c0-9 6-13 12-13s12 4 12 13c-4-4-8-5-12-5s-8 1-12 5z" fill="#3b2314"/><path d="M38 12l3-7 4 5 3-6 3 6 4-5 3 7z" fill="#facc15"/>', '#d9a37a',
    '<path d="M34 68V46a8 8 0 0 1 8-8h12a8 8 0 0 1 8 8v22z" fill="#1d4ed8"/><path d="M48 40v26M42 48h12" stroke="#facc15" stroke-width="2"/><path d="M36 44l-6 18M60 44l6 18" fill="none" stroke="#d9a37a" stroke-width="5"/>', '')],
];
export const PRINCESS = [['princess', person('<path d="M34 26c-2-12 6-17 14-17s16 5 14 17c-3 8 2 14 4 20-6 2-10-6-10-14-3-2-6-6-8-10-2 4-6 8-10 10 0 8-4 16-10 14 2-6 7-12 6-20z" fill="#7c2d12"/><path d="M40 11l3-5 5 4 5-4 3 5z" fill="#facc15"/>', '#8d5a3b',
  '<path d="M40 40h16l12 46H28z" fill="#5eead4"/><path d="M36 46l-8 14M60 46l8 14" fill="none" stroke="#8d5a3b" stroke-width="5"/>', '')]];
const sky = (top, bottom) => `<defs><linearGradient id="g${top.slice(1)}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/><stop offset="1" stop-color="${bottom}"/></linearGradient></defs><rect width="480" height="360" fill="url(#g${top.slice(1)})"/>`;
export const CASTLE = `<svg viewBox="0 0 480 360" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${sky('#fde68a', '#fecaca')}
  <g fill="#94a3b8" stroke="#64748b" stroke-width="3"><rect x="150" y="90" width="180" height="140"/><rect x="120" y="60" width="50" height="170"/><rect x="310" y="60" width="50" height="170"/><rect x="215" y="40" width="50" height="190"/></g>
  <g fill="#7c3aed"><path d="M115 60l30-40 30 40zM305 60l30-40 30 40zM210 40l30-40 30 40z"/></g><path d="M215 230v-50a25 25 0 0 1 50 0v50z" fill="#78350f"/>
  <rect y="230" width="480" height="130" fill="#4d7c0f"/><path d="M200 360c10-60 30-100 40-130 10 30 30 70 40 130z" fill="#a16207"/>
  <g fill="#166534"><circle cx="40" cy="220" r="45"/><circle cx="440" cy="215" r="50"/></g></svg>`;
const BLANK = '<svg viewBox="0 0 480 360" aria-hidden="true"><rect width="480" height="360" fill="#fff"/></svg>';
const SPACE = '<svg viewBox="0 0 480 360" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="480" height="360" fill="#0b1226"/><g fill="#fff">' + Array.from({ length: 60 }, (_, i) => `<circle cx="${(i * 97) % 480}" cy="${(i * 53 + (i % 7) * 31) % 360}" r="${i % 5 ? 1 : 1.8}" opacity=".8"/>`).join('') + '</g></svg>';
const ROCKET = [['rocket', SPRITES.rocket[1][1].replace('<g stroke', '<g transform="rotate(90 32 32)" stroke')]]; // turned to face right, like every sprite at direction 90
const sound = (name, sp) => playSound({ notes: LIB[name] || LIB.Pop }, sp);
const KEYS4 = [['up arrow', 0], ['down arrow', 180], ['right arrow', 90], ['left arrow', -90]];
const TARGETS = [[150, 110], [-170, 100], [120, -120]];
const target = ([x, y], i) => `<i class="sl-target ch7-t" data-t="${i}" style="left:${((x + 240) / 480) * 100}%;top:${((180 - y) / 360) * 100}%"></i>`;

// A. fill in the blanks (tap the word from the word bank), B. choose the correct answer
const QUIZ = [
  { title: 'Fill in the blanks', kind: 'blank', qs: [
    { q: 'Use an ___ block to detect when a key is pressed.', a: 'Event' },
    { q: 'A ___ block makes the sprite move.', a: 'Motion' },
    { q: 'To move up, point the sprite in direction ___.', a: '0' },
    { q: 'Change ___ by 30 to make a sprite jump up.', a: 'y' },
    { q: 'For a smoother jump, ___ up and then glide back down.', a: 'glide' }] },
  { title: 'Choose the correct answer', kind: 'mcq', qs: [
    { q: 'Which two kinds of blocks move a sprite with the arrow keys?', opts: ['Sound and Looks blocks', 'Only Looks blocks', 'Event and Motion blocks', 'Sensing and Variables blocks'], a: 2, why: 'An Event block hears the key; a Motion block moves the sprite.' },
    { q: 'To move up with the up arrow, which direction should the sprite point in?', opts: ['90', '0', '180', '-90'], a: 1, why: '0 is up, 90 is right, 180 is down and −90 is left.' },
    { q: 'Which script makes the simplest jump on the space key?', opts: ['when green flag clicked, move 10 steps', 'when space key pressed, change x by 30', 'when space key pressed, say hello', 'when space key pressed, change y by 30'], a: 3, why: 'Changing y moves the sprite up.' },
    { q: 'How do you make a smoother jump?', opts: ['Use a bigger change y', 'Glide up, then glide back down', 'Press the key faster', 'Hide the sprite'], a: 1, why: 'Two glides move it up and down smoothly.' },
    { q: 'In the Frog Prince story, which key starts the princess\'s part?', opts: ['the space key', 'the up arrow', 'the green flag', 'the left arrow'], a: 0, why: 'when space key pressed: the princess arrives.' }] },
];
const QI = 'M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6v.6M12 17h.01M12 2.5a9.5 9.5 0 1 0 0 19 9.5 9.5 0 0 0 0-19z';
export const CH7_STEPS = [
  { name: 'Arrow keys', hint: 'Finish the four arrow-key scripts, click the stage and fly the rocket', goals: ['Down arrow: point in direction 180, move 10', 'Right arrow: point in direction 90, move 10', 'Left arrow: point in direction −90, move 10', 'Fly with all four arrow keys'], ic: 'M12 4l4 4H8zM12 20l-4-4h8zM4 12l4-4v8zM20 12l-4 4V8z' },
  { name: 'Fly to the stars', hint: 'Click the stage, then fly the rocket onto each yellow target', goals: ['Reach the first target', 'Reach the second target', 'Reach the third target'], ic: 'M12 3l2.6 5.6 6 .6-4.5 4 1.3 6L12 16.3 6.6 19.2l1.3-6-4.5-4 6-.6z' },
  { name: 'Jump on a key press', hint: 'Make Abby jump when you press space', goals: ['Simple jump: when space key pressed, change y by 30', 'Smoother jump: glide up, then glide down', 'Make it cooler: a Boing sound, next costume or say "Wheee!"'], ic: 'M12 20V8M7 13l5-5 5 5M5 4h14' },
  { name: 'Project: the Frog Prince', hint: 'Code the toad and the princess, then tell the story with the flag and the keys', goals: ['Toad, green flag: wizard-toad-a, go to x: −150 y: −50, say "Help! I am cursed", Croak, move 30 three times', 'Toad, up arrow: Magic Spell, switch to prince, glide to x: 0 y: 0, say "Oh my curse is broken, thank you"', 'Princess, space: go to x: 150 y: −50, say "Oh my! A talking frog", glide to x: −100 y: −50, say "I\'ll help you", Magic Spell', 'Princess, down arrow: glide to x: 40 y: 0, say "Happily ever after!!" for 3 seconds', 'Choose the castle backdrop', 'Tell the story: the flag, then space, up arrow and down arrow'], ic: 'M4 20h16M6 20V9l3 2 3-6 3 6 3-2v11' },
  { name: 'Quiz', hint: 'Fill in the blanks, then choose the correct answers', goals: quizGoals(QUIZ), ic: QI },
];
const OUTCOMES = ['Get ready to control your sprites', 'Moving sprites with the arrow keys', 'Combining Motion and Event blocks', 'Making a character jump on a key press'];
const LEARN = [
  `<h2>Moving sprites with the arrow keys</h2><p>Remember playing video games where you press arrow keys to move your character? Now you can make that happen in RoboCoders Studio, just like a real game designer.</p>
    <ul class="feat"><li>Use an Event block (yellow) to detect when a key is pressed</li><li>Combine it with a Motion block (blue) to make the sprite move</li></ul>
    <p>The up arrow script is done: it points the rocket up (direction 0) and moves it 10 steps. Make the other three, then click the stage and fly.</p>
    <h4>In this chapter you will learn</h4><ul class="feat">${OUTCOMES.map((o) => `<li>${o}</li>`).join('')}</ul>`,
  `<h2>Combining Motion and Event blocks</h2><p>Motion blocks and Event blocks are like best friends: they work together to create awesome controls!</p><p>The rocket has all four arrow scripts now. Fly it onto each yellow target. Hold a key down to keep flying.</p>`,
  `<h2>Making a character jump</h2><p>Jumping makes your character go up quickly. Use the space key to make it jump.</p>
    <ul class="feat"><li><span><b>Simple jump:</b> when space key pressed, change y by 30. (She stays up! Add change y by −30 after a short wait to land.)</span></li>
    <li><span><b>Smoother jump:</b> glide 1 secs to x: 0 y: 50, then glide 1 secs to x: 0 y: −50</span></li></ul>
    <h4>You can make it even cooler</h4><ul class="feat"><li>Add a Boing sound when jumping</li><li>Use next costume to show a jumping pose</li><li>Make your sprite say "Wheee!"</li></ul>`,
  `<h2>Project: the Frog Prince</h2><p><b>Aim:</b> a story where the frog's curse is broken and he becomes a prince.</p>
    <h4>The toad</h4><ul class="feat"><li>When green flag clicked: switch costume to wizard-toad-a, go to x: −150 y: −50, say Help! I am cursed for 2 seconds, start sound Croak, move 30 steps three times</li>
      <li>When up arrow key pressed: start sound Magic Spell, switch costume to prince, glide 1 secs to x: 0 y: 0, say Oh my curse is broken, thank you for 2 seconds</li></ul>
    <h4>The princess</h4><ul class="feat"><li>When space key pressed: go to x: 150 y: −50, say Oh my! A talking frog for 2 seconds, glide 1 secs to x: −100 y: −50, say I'll help you for 2 seconds, start sound Magic Spell</li>
      <li>When down arrow key pressed: glide 1 secs to x: 40 y: 0, say HAPPILY EVER AFTER!! for 3 seconds</li></ul>
    <p>Choose the castle backdrop, click the green flag, then press space, the up arrow and the down arrow.</p>`,
  `<h2>Quick quiz</h2><p>Fill in the blanks, then choose the correct answers. Get them all right to finish the chapter and earn 100 XP.</p>`,
];
const REAL = [
  'In the real Studio, choose a sprite and build the four arrow-key scripts. Click the stage and use the arrow keys.',
  'Add a few sprites as targets and fly your sprite to each one.',
  'Make a sprite jump with "when space key pressed" and two glide blocks. Add a sound from the library.',
  'Build the Frog Prince in the real Studio: choose the Wizard Toad and Princess sprites, add the Prince costume to the toad, and pick a castle backdrop.',
  null,
];
const WORDS = [['Arrow keys', 'The four keys that point up, down, left and right'], ['Key press', 'An event: a key on the keyboard is pressed'], ['Direction', '0 up, 90 right, 180 down, −90 left'],
  ['Jump', 'Moving up quickly, then back down'], ['Smooth', 'Moving a little at a time, like glide'], ['Story', 'Sprites taking turns to talk and move'], ['Costume', 'A sprite\'s look: the toad has a prince costume too']];

// a step = three short missions. [key, title, what to do, goals it ticks, what you learned, glow]
const MISSIONS = [
  [['down', 'Down arrow', 'Drag <b>when down arrow key pressed</b>. Add <b>point in direction 180</b> and <b>move 10</b>. Click the stage and press the down arrow.', [0], 'direction 180 points down, so the rocket moves down.', 'pal'],
    ['sides', 'Right and left', 'Make the right arrow script (direction 90) and the left arrow script (direction -90). Press both keys.', [1, 2], 'direction 90 is right and -90 is left.', 'pal'],
    ['fly', 'Fly!', 'Click the stage and fly the rocket with all four arrow keys.', [3], 'an Event block plus a Motion block make a keyboard control.', 'keys']],
  [['t1', 'First star', 'Click the stage and fly the rocket onto the first yellow target.', [0], 'holding a key keeps the rocket flying.', 'tgt'],
    ['t2', 'Second star', 'Fly the rocket onto the second yellow target.', [1], 'you can steer in any direction.', 'tgt'],
    ['t3', 'Third star', 'Fly the rocket onto the third yellow target.', [2], 'the arrow keys give you full control.', 'tgt']],
  [['simple', 'Simple jump', 'Drag <b>when space key pressed</b> and <b>change y by 30</b>. Press space.', [0], 'change y moves a sprite up.', 'pal'],
    ['smooth', 'Smooth jump', 'Make a space script with two <b>glide</b> blocks: up to y: 50, then back down. Press space.', [1], 'two glides make a smooth jump.', 'pal'],
    ['cool', 'Make it cooler', 'Add a Boing sound, <b>next costume</b> or <b>say Wheee!</b> to a space script. Press space.', [2], 'sound, costumes and speech make a jump more fun.', 'pal']],
  [['toad', 'The toad', 'Pick <b>Toad</b>. Build its green flag script and its up arrow script. Then click the green flag and press the up arrow.', [0, 1], 'the toad starts under a curse and turns into a prince.', 'pal'],
    ['princess', 'The princess', 'Pick <b>Princess</b>. Build her space script and her down arrow script. Press space, then the down arrow.', [2, 3], 'each character takes its turn on its own key.', 'robo'],
    ['story', 'Tell the story', 'Choose the <b>Castle</b> backdrop. Click the green flag, then press space, the up arrow and the down arrow.', [4, 5], 'events let you tell a story in order.', 'bd']],
];
const MG = (i, k) => MISSIONS[i].find((m) => m[0] === k);

/** old saves: the quiz was 5 multiple-choice questions (goals 0-4). Now 5 blanks come first, so those move up by 5.
 *  A finished chapter keeps a finished quiz. */
export function fixCh7Goals(store, done) {
  if (store.get('ch7:quizv', 0) === 2) return;
  const got = store.get('ch7:goals', {}), n = quizGoals(QUIZ).length;
  if (got[4]) got[4] = got[4].map((k) => k + 5);
  if (done) got[4] = [...Array(n).keys()];
  store.set('ch7:goals', got); store.set('ch7:quizv', 2);
  store.set(`quiz:${CH7_ID}`, {}); // old first-try answers used the old numbers
}

/** #/scratch/ch7. p: { done: Set, store, finish(id), player() } */
export function renderChapter7(el, p) {
  fixCh7Goals(p.store, p.done.has(CH7_ID));
  const arrows = (done) => KEYS4.filter((_, i) => done || i === 0).map(([k, d]) => H('whenKey', k, [B('point', d), B('move', 10)]));
  const S = [
    [{ key: 'rocket', name: 'Rocket', costumes: ROCKET, start: { x: 0, y: 0, size: 150 }, scripts: arrows(false) }],
    [{ key: 'rocket', name: 'Rocket', costumes: ROCKET, start: { x: 0, y: 0, size: 150 }, scripts: arrows(true).map((h) => ({ ...h, body: [h.body[0], B('move', 20)] })) }],
    [{ key: 'abby', name: 'Abby', costumes: ABBY, start: { x: 0, y: -50, size: 150 }, scripts: [] }],
    [{ key: 'toad', name: 'Toad', costumes: TOAD, start: { x: -150, y: -50, size: 140 }, scripts: [] }, { key: 'princess', name: 'Princess', costumes: PRINCESS, start: { x: 150, y: -50, size: 150 }, scripts: [] }],
  ];
  const story = '<div class="ch3-pane"><label>Backdrop <select class="ch7-bd"><option value="blank">Blank</option><option value="castle">Castle</option></select></label></div>';
  const scenes = [projectBox(S[0]), projectBox(S[1]), projectBox(S[2]), projectBox(S[3], story)].map((h, i) => `<div class="ch3-step ch6-step">${missionTabs(MISSIONS[i].map(([k, t, what]) => [k, t, `<p>${what}</p>`]))}${h}</div>`);
  const { sc, tk, has } = chapterPage(el, p, { id: CH7_ID, num: 7, title: 'Keyboard-Controlled Movement', key: 'ch7:goals', steps: CH7_STEPS, learn: LEARN, real: REAL, words: WORDS, scenes, quiz: QUIZ,
    doneText: 'You can move sprites with the arrow keys, make a character jump, and you told the Frog Prince story with events.' });
  // the glow shows where to act, only for the open mission and only until it is done; the jump step starts each mission with an empty script
  const projs = {};
  const glow = (scene, k) => { const i = sc.indexOf(scene), m = MG(i, k); if (m) scene.querySelector('.ch3-step').dataset.glow = m[3].every((g) => has(i, g)) ? '' : m[5]; };
  const opened = (scene, k) => { const i = sc.indexOf(scene); if (i === 2 && projs[2]) { S[2][0].scripts.splice(0); projs[2].reset(); projs[2].edit(); } glow(scene, k); };
  const { finish, tabDone, resume } = wireMissions(el, opened);
  const check = (i) => MISSIONS[i].forEach(([k, , , gs, learnt]) => {
    if (!gs.every((g) => has(i, g)) || sc[i].querySelector(`[data-mt="${k}"]`).classList.contains('done')) return;
    finish(sc[i], k, learnt); sfx.right();
    const open = sc[i].querySelector('[data-mt][aria-selected="true"]'); if (open) glow(sc[i], open.dataset.mt);
  });
  const t = (i, g) => { tk(i, g); check(i); };
  const menus = { costume: [], backdrop: ['blank', 'castle'], sound: Object.keys(LIB), message: ['message1'] };
  const MOVE = ['whenKey', 'whenFlag', 'point', 'move', 'turnR', 'turnL', 'changeX', 'changeY', 'glide', 'goto'];

  // 1 · the four arrow keys
  { const flown = new Set(), keyScript = (k, d) => S[0][0].scripts.some((b) => b.op === 'whenKey' && b.args[0] === k && inOrder(b.body, [['point', d], ['move', 10]]));
    wireProject(sc[0].querySelector('.ch3-proj'), S[0], { ops: MOVE, menus, backdrops: [['space', SPACE]], sound, onFire: (ev, k, n) => {
      if (ev !== 'key') return;
      KEYS4.slice(1).forEach(([kk, d], i) => { if (keyScript(kk, d)) t(0, i); });
      if (n && KEYS4.some(([kk]) => kk === k)) flown.add(k);
      if (flown.size === 4) t(0, 3);
    } }); }

  // 2 · fly onto the targets
  { const root = sc[1], stageEl = root.querySelector('.sc-stage');
    stageEl.insertAdjacentHTML('afterbegin', TARGETS.map(target).join(''));
    const proj = wireProject(root.querySelector('.ch3-proj'), S[1], { ops: MOVE, menus, backdrops: [['space', SPACE]], sound });
    const iv = setInterval(() => { // the rocket is on a target when its centre is within 30 steps
      if (!root.isConnected) return clearInterval(iv);
      TARGETS.forEach((xy, i) => { if (near(proj.views[0].s, xy, 30)) { t(1, i); stageEl.querySelector(`[data-t="${i}"]`).classList.add('got'); } });
    }, 150); }

  // 3 · jump on the space key
  { const a = S[2][0], space = () => a.scripts.filter((b) => b.op === 'whenKey' && b.args[0] === 'space');
    projs[2] = wireProject(sc[2].querySelector('.ch3-proj'), S[2], { ops: ['whenKey', 'whenFlag', 'changeY', 'glide', 'wait', 'goto', 'startSound', 'playUntil', 'nextCostume', 'sayNow', 'say'], menus: { ...menus, costume: ABBY.map(([n]) => n) },
      backdrops: [['blank', BLANK]], sound, onFire: (ev, k, n) => {
        if (ev !== 'key' || k !== 'space' || !n) return;
        const body = space().flatMap((b) => all(b.body));
        if (body.some((b) => b.op === 'changeY' && +b.args[0] > 0)) t(2, 0);
        if (body.filter((b) => b.op === 'glide').length >= 2) t(2, 1);
        if (body.some((b) => (['startSound', 'playUntil'].includes(b.op) && b.args[0] === 'Boing') || b.op === 'nextCostume' || (/say/.test(b.op) && /whe+/i.test(b.args[0])))) t(2, 2);
      } }); }

  // 4 · the Frog Prince
  { const [toad, princess] = S[3], fired = new Set(), hat = (sp, op, arg) => sp.scripts.filter((b) => b.op === op && (arg == null || b.args[0] === arg)).map((b) => b.body);
    const any = (bodies, pattern) => bodies.some((body) => inOrder(body, pattern));
    const check = () => [
      any(hat(toad, 'whenFlag'), [['costume', 'wizard-toad-a'], ['goto', -150, -50], ['say', 'Help! I am cursed'], ['startSound', 'Croak'], ['move', 30], ['move', 30], ['move', 30]]),
      any(hat(toad, 'whenKey', 'up arrow'), [['startSound', 'Magic Spell'], ['costume', 'prince'], ['glide', null, 0, 0], ['say', 'Oh my curse is broken, thank you']]),
      any(hat(princess, 'whenKey', 'space'), [['goto', 150, -50], ['say', 'Oh my! A talking frog'], ['glide', null, -100, -50], ['say', "I'll help you"], ['startSound', 'Magic Spell']]),
      any(hat(princess, 'whenKey', 'down arrow'), [['glide', null, 40, 0], ['say', 'HAPPILY EVER AFTER!!', 3]]),
    ];
    const proj = wireProject(sc[3].querySelector('.ch3-proj'), S[3], { ops: ['whenFlag', 'whenKey', 'costume', 'goto', 'say', 'startSound', 'move', 'glide', 'wait', 'nextCostume'],
      menus: { ...menus, costume: [...TOAD, ...PRINCESS].map(([n]) => n) }, backdrops: [['blank', BLANK], ['castle', CASTLE]], sound, onFire: (ev, k, n) => {
        const ok = check();
        ok.forEach((g, i) => { if (g) t(3, i); });
        if (n) fired.add(ev === 'key' ? k : ev);
        if (ok.every(Boolean) && proj.backdrop() === 'castle' && ['flag', 'space', 'up arrow', 'down arrow'].every((x) => fired.has(x))) t(3, 5);
      } });
    sc[3].querySelector('.ch7-bd').addEventListener('change', (e) => { proj.setBackdrop(e.target.value); if (e.target.value === 'castle') t(3, 4); }); }
  MISSIONS.forEach((ms, i) => { ms.forEach(([k, , , gs]) => gs.every((g) => has(i, g)) && tabDone(sc[i], k)); resume(sc[i]); });
  return [];
}
