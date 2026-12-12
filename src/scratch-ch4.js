// Scratch Coding · Chapter 4 of the Robo Coders book, "Looks Blocks": say and think, backdrops, show and hide, size and
// layers, costumes and graphic effects. The sprite is Abby, an original character with three costumes (abby-a, abby-b,
// abby-c), used again in Chapter 5's talking character project.
import { CH4_ID, B, REPEAT, sb, stageView } from './scratch.js';
import { SPRITES, BACKDROPS } from './scratch-ch2.js';
import { chapterPage, explorer, wireExplorer, play, stagebox, all, uses, quizGoals, missionTabs, wireMissions } from './scratch-chapter.js';
import { sfx } from './sfx.js';

const abby = (arms) => `<svg viewBox="0 0 96 96" aria-hidden="true"><g stroke="#2b1a10" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
  <path d="M40 64v22M56 64v22" stroke="#1e3a8a" stroke-width="8"/><path d="M34 90h10M52 90h10" stroke="#f97316" stroke-width="5"/>
  <path d="M34 66V44a8 8 0 0 1 8-8h12a8 8 0 0 1 8 8v22z" fill="#a855f7"/>${arms}
  <path d="M62 14c8 2 10 12 6 20" fill="none" stroke="#5b3416" stroke-width="5"/>
  <circle cx="48" cy="22" r="13" fill="#f5c9a3"/><path d="M35 21c0-10 8-14 14-14s13 5 13 13c-6-1-12-4-14-9-3 6-7 9-13 10z" fill="#5b3416"/>
  <circle cx="44" cy="23" r="1.6" fill="#2b1a10"/><circle cx="53" cy="23" r="1.6" fill="#2b1a10"/><path d="M44 29c3 2.5 6 2.5 9 0" fill="none"/></g></svg>`;
const ARM = 'fill="none" stroke="#f5c9a3" stroke-width="5"';
/** Abby's costumes: arms down, waving, thinking (hand on chin) */
export const ABBY = [
  ['abby-a', abby(`<path d="M36 42l-6 20M60 42l6 20" ${ARM}/>`)],
  ['abby-b', abby(`<path d="M36 42l-6 20M60 42l10-8 2-14" ${ARM}/>`)],
  ['abby-c', abby(`<path d="M36 42l-6 20M60 42l4 10-10-16" ${ARM}/>`)],
];
const BLANK = '<svg viewBox="0 0 480 360" aria-hidden="true"><rect width="480" height="360" fill="#fff"/></svg>';
export const BDS = [['blank', BLANK], ['beach', BACKDROPS.beach[1]], ['city', BACKDROPS.city[1]], ['space', BACKDROPS.space[1]]];
const STAGE = { costumes: ABBY, backdrops: BDS }, MENUS = { costume: ABBY.map(([n]) => n), backdrop: BDS.map(([n]) => n) };

const EXPLORE = [
  [['looks', 's', 'say (Hello!)'], B('sayNow', 'Hello!'), 'Shows text in a speech bubble next to the sprite.'],
  [['looks', 's', 'say (Hello!) for (2) seconds'], B('say', 'Hello!', 2), 'Shows the speech bubble for some seconds.'],
  [['looks', 's', 'think (Hmm…)'], B('think', 'Hmm…'), 'Shows text in a thought bubble.'],
  [['looks', 's', 'think (Hmm…) for (2) seconds'], B('thinkFor', 'Hmm…', 2), 'Shows the thought bubble for some seconds.'],
  [['looks', 's', 'switch backdrop to [beach]'], B('backdrop', 'beach'), 'Shows one of the backdrops.'],
  [['looks', 's', 'next backdrop'], B('nextBackdrop'), 'Shows the next backdrop.'],
  [['looks', 'rep', 'backdrop [name]'], (s) => s.backdrops[s.backdrop], 'The name of the backdrop now.'],
  [['looks', 'rep', 'backdrop [number]'], (s) => s.backdrop + 1, 'The number of the backdrop now.'],
  [['looks', 's', 'show'], B('show'), 'Shows the sprite.'],
  [['looks', 's', 'hide'], B('hide'), 'Hides the sprite.'],
  [['looks', 's', 'change size by (10)'], B('size', 10), 'Makes the sprite bigger (or smaller with a minus number).'],
  [['looks', 's', 'set size to (100) %'], B('setSize', 100), 'Sets the size: more than 100 is bigger, less is smaller.'],
  [['looks', 'rep', 'size'], (s) => s.size, 'The size of the sprite now.'],
  [['looks', 's', 'next costume'], B('nextCostume'), 'Shows the next costume.'],
  [['looks', 's', 'switch costume to [abby-b]'], B('costume', 'abby-b'), 'Shows one of the sprite\'s costumes.'],
  [['looks', 'rep', 'costume [number]'], (s) => s.costume + 1, 'The number of the costume now.'],
  [['looks', 's', 'change [color] effect by (25)'], B('changeFx', 'color', 25), 'Changes an effect by some amount.'],
  [['looks', 's', 'set [ghost] effect to (50)'], B('setFx', 'ghost', 50), 'Sets an effect to a value. 0 means no effect.'],
  [['looks', 's', 'clear graphic effects'], B('clearFx'), 'Removes all the effects.'],
];
// step 4: blocks that act on Abby beside the robot. Layers need two sprites, so they are handled here, not in the interpreter
const SHOW = [[['looks', 's', 'hide'], B('hide')], [['looks', 's', 'show'], B('show')], [['looks', 's', 'change size by (10)'], B('size', 10)], [['looks', 's', 'set size to (100) %'], B('setSize', 100)],
  [['looks', 's', 'go [backward] (1) layers'], 'back'], [['looks', 's', 'go to [front] layer'], 'front']];

// A. fill in the blanks (tap the word from the word bank), B. choose the correct answer
const QUIZ = [
  { title: 'Fill in the blanks', kind: 'blank', qs: [
    { q: '___ blocks make your sprites change how they look on the stage.', a: 'Looks' },
    { q: 'The ___ block shows text in a thought bubble.', a: 'think' },
    { q: 'The ___ block makes a sprite disappear.', a: 'hide' },
    { q: 'Switching ___ quickly makes an animation.', a: 'costumes' },
    { q: 'Ghost is an ___ that makes a sprite see-through.', a: 'effect' }] },
  { title: 'Choose the correct answer', kind: 'mcq', qs: [
    { q: 'Which block shows a thought bubble?', opts: ['say Hello!', 'think Hmm…', 'show', 'hide'], a: 1, why: 'Think shows a thought bubble; say shows a speech bubble.' },
    { q: 'What does "next backdrop" do?', opts: ['Shows the next backdrop', 'Hides the sprite', 'Changes the costume', 'Makes a sound'], a: 0, why: 'It changes the stage to its next backdrop.' },
    { q: 'Which block makes the sprite disappear?', opts: ['show', 'next costume', 'hide', 'clear graphic effects'], a: 2, why: 'Hide makes it invisible; show brings it back.' },
    { q: '"set size to 50 %" makes the sprite…', opts: ['twice as big', 'half as big', 'disappear', 'turn around'], a: 1, why: '100 is normal size, so 50 is half.' },
    { q: 'Your sprite is hidden behind another one. Which block brings it forward?', opts: ['go backward 1 layers', 'next costume', 'hide', 'go to front layer'], a: 3, why: 'The front layer is on top of every other sprite.' },
    { q: 'Which block takes away every effect, like colour and ghost?', opts: ['clear graphic effects', 'set size to 100 %', 'hide', 'next backdrop'], a: 0, why: 'It sets every graphic effect back to 0.' }] },
];
const QI = 'M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6v.6M12 17h.01M12 2.5a9.5 9.5 0 1 0 0 19 9.5 9.5 0 0 0 0-19z';
export const CH4_STEPS = [
  { name: 'What are Looks blocks?', hint: 'Click a block to run it, and a round block to see its value', goals: ['Click a block to run it', 'Run 6 different Looks blocks', 'Click a round reporter block'], ic: 'M2.5 12s3.5-6.5 9.5-6.5 9.5 6.5 9.5 6.5-3.5 6.5-9.5 6.5S2.5 12 2.5 12zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z' },
  { name: 'Say and think', hint: 'Make Abby talk and think, then press the green flag', goals: ['Say something for 2 seconds', 'Think something', 'Use 3 say or think blocks in one script'], ic: 'M4 5h16v10H9l-5 4z' },
  { name: 'Backdrops', hint: 'Change the stage\'s backdrop with blocks', goals: ['Switch to the beach backdrop', 'Use next backdrop', 'Make a slideshow: repeat with next backdrop and wait'], ic: 'M3 5h18v14H3zM3 15l5-5 4 4 3-3 6 6' },
  { name: 'Show, size and layers', hint: 'Click the blocks to change Abby; the robot stays as it is', goals: ['Hide Abby, then show her again', 'Make her bigger with change size by', 'Put her behind the robot: go backward 1 layers', 'Bring her back: go to front layer'], ic: 'M12 3l9 5-9 5-9-5zM3 13l9 5 9-5' },
  { name: 'Costumes', hint: 'Switch Abby\'s costumes, then animate her', goals: ['Switch costume to abby-b', 'Animate: repeat with next costume and wait', 'End on costume abby-c'], ic: 'M8 3l-5 4 3 3 2-1v12h8V9l2 1 3-3-5-4c-1 2-2 3-4 3s-3-1-4-3z' },
  { name: 'Effects', hint: 'Change Abby\'s colour, make her a ghost, then clear the effects', goals: ['Change the color effect', 'Make her a ghost: ghost effect 50 or more', 'Clear graphic effects'], ic: 'M12 3a9 9 0 1 0 9 9c-4 0-9-5-9-9zM12 3v18' },
  { name: 'Quiz', hint: 'Fill in the blanks, then choose the correct answers', goals: quizGoals(QUIZ), ic: QI },
];
const OUTCOMES = ['What are Looks blocks?', 'To show some text on the stage', 'To change the backdrop of the stage', 'To control how the sprite is showing on the stage', 'To change the costume of the sprite', 'To change the effects of the sprite'];
const LEARN = [
  `<h2>What are Looks blocks?</h2><p>Looks blocks make your sprites change their appearance on the stage. Use them to control how sprites look, what they say, and their visual effects. They are super important for making games, animations and stories come alive.</p>
    <p>This is Abby. Click any block to run it on her. Round blocks are reporters: click one to see its value.</p>
    <h4>In this chapter you will learn</h4><ul class="feat">${OUTCOMES.map((o) => `<li>${o}</li>`).join('')}</ul>`,
  `<h2>To show some text on the stage</h2><ul class="feat"><li><span><b>say:</b> shows text in a speech bubble next to the sprite</span></li><li><span><b>say … for … seconds:</b> shows it for some seconds, then the next block runs</span></li>
    <li><span><b>think:</b> shows text in a thought bubble</span></li><li><span><b>think … for … seconds:</b> a thought bubble for some seconds</span></li></ul>`,
  `<h2>To change the backdrop of the stage</h2><ul class="feat"><li><span><b>switch backdrop to:</b> shows one of the backdrops</span></li><li><span><b>next backdrop:</b> shows the next backdrop</span></li>
    <li><span><b>backdrop name / number:</b> the name or number of the backdrop now</span></li></ul><p>This stage has four backdrops: blank, beach, city and space.</p>`,
  `<h2>To control how the sprite is showing</h2><ul class="feat"><li><span><b>show / hide:</b> show or hide the sprite</span></li><li><span><b>size:</b> the size of the sprite</span></li>
    <li><span><b>change size by:</b> bigger with a number above 0, smaller below 0</span></li><li><span><b>set size to %:</b> bigger above 100, smaller below 100</span></li>
    <li><span><b>go backward 1 layers:</b> moves the sprite back a layer, so it may be hidden behind another sprite</span></li><li><span><b>go to front layer:</b> moves the sprite to the top layer</span></li></ul>`,
  `<h2>To change the costume of the sprite</h2><ul class="feat"><li><span><b>next costume:</b> shows the next costume</span></li><li><span><b>switch costume to:</b> shows one of the sprite's costumes</span></li>
    <li><span><b>costume number:</b> the number of the costume now</span></li></ul><p>Switching costumes quickly, with a short wait, makes an animation.</p>`,
  `<h2>To change the effects of the sprite</h2><ul class="feat"><li><span><b>change effect by:</b> changes the chosen effect by some amount</span></li><li><span><b>set effect to:</b> sets the effect to a value; 0 means no effect</span></li>
    <li><span><b>clear graphic effects:</b> removes every effect</span></li></ul><p>Colour changes the sprite's colours, brightness makes it lighter or darker, and ghost makes it see-through.</p>`,
  `<h2>Quick quiz</h2><p>Fill in the blanks, then choose the correct answers. Get them all right to finish the chapter and earn 100 XP.</p>`,
];
const REAL = [
  'In the real Studio, click Blocks, then the purple Looks circle. Click a few blocks to run them on your sprite.',
  'Build a script with say and think blocks under "when green flag clicked" and run it.',
  'Choose a few backdrops for the stage, then use next backdrop inside a repeat with a wait.',
  'Add a second sprite, overlap the two, and try go backward 1 layers and go to front layer.',
  'Pick a sprite with several costumes, open its Costumes tab, and animate it with next costume.',
  'Try every effect in the change effect block: colour, fisheye, whirl, pixelate, mosaic, brightness and ghost.',
  null,
];
const WORDS = [['Looks blocks', 'Purple blocks that change how a sprite looks'], ['Speech bubble', 'What say shows'], ['Thought bubble', 'What think shows'], ['Backdrop', 'A background for the stage'],
  ['Costume', 'One look of a sprite'], ['Animation', 'Costumes switched quickly so the sprite seems to move'], ['Layer', 'Which sprite is on top when two overlap'], ['Effect', 'A change in look: colour, brightness, ghost and more'], ['Ghost', 'An effect that makes the sprite see-through']];

// a step = three short missions. [key, title, what to do, goals it ticks, what you learned, glow]
const MISSIONS = [
  [['run', 'Run a block', 'Click a Looks block in the list. Abby runs it.', [0], 'clicking a block runs it. Abby changes how she looks.', 'blocks'],
    ['six', 'Run six', 'Run 6 different Looks blocks.', [1], 'Looks blocks can say, change backdrops, resize, switch costumes and add effects.', 'blocks'],
    ['value', 'See a value', 'Click the round <b>backdrop name</b> block to see its value.', [2], 'round blocks are reporters. They show a value, like the backdrop name.', 'rep']],
  [['say', 'Say', 'Press the green flag. Abby says Hello! Then change the words or the seconds.', [0], 'say for some seconds shows a speech bubble, then the next block runs.', 'flag'],
    ['think', 'Think', 'Use <b>think</b> or <b>think for 2 seconds</b>. Drag it from the block list, then press the green flag.', [1], 'think shows a thought bubble instead of a speech bubble.', 'pal'],
    ['three', 'Talk three times', 'Make a script with 3 say or think blocks, then press the green flag.', [2], 'blocks run one after another, from top to bottom.', 'pal']],
  [['beach', 'Beach', 'Change <b>switch backdrop to</b> to <b>beach</b>. Press the green flag.', [0], 'switch backdrop to shows the backdrop you choose.', 'flag'],
    ['next', 'Next backdrop', 'Use <b>next backdrop</b>. Drag it from the block list, then press the green flag.', [1], 'next backdrop shows the next one in the list.', 'pal'],
    ['slide', 'Slideshow', 'Put <b>next backdrop</b> and <b>wait</b> inside a <b>repeat</b>. Press the green flag.', [2], 'a repeat with next backdrop and wait makes a slideshow.', 'pal']],
  [['hide', 'Hide and show', 'Click <b>hide</b>, then click <b>show</b>.', [0], 'hide and show make a sprite vanish and come back.', 'show'],
    ['size', 'Bigger', 'Click <b>change size by 10</b> to make Abby bigger.', [1], 'change size by makes a sprite bigger, or smaller with a minus number.', 'size'],
    ['layers', 'Layers', 'Click <b>go backward 1 layers</b> to hide Abby behind the robot. Then click <b>go to front layer</b>.', [2, 3], 'layers decide which sprite is on top when two overlap.', 'layers']],
  [['switch', 'Switch', 'Change <b>switch costume to</b> to <b>abby-b</b>. Press the green flag.', [0], 'switch costume to shows the costume you choose.', 'flag'],
    ['animate', 'Animate', 'Put <b>next costume</b> and <b>wait</b> inside a <b>repeat</b>. Press the green flag.', [1], 'switching costumes quickly with a wait makes an animation.', 'pal'],
    ['end', 'End on abby-c', 'Make Abby end on costume <b>abby-c</b>.', [2], 'the costume you finish on stays on the stage.', 'pal']],
  [['colour', 'Colour', 'Press the green flag. The colour changes ten times.', [0], 'change color effect changes the sprite\'s colours.', 'flag'],
    ['ghost', 'Ghost', 'Use <b>set effect to</b>. Choose <b>ghost</b> and type 50 or more. Press the green flag.', [1], 'ghost makes a sprite see-through. A bigger number shows less of her.', 'pal'],
    ['clear', 'Clear', 'Add <b>clear graphic effects</b> and press the green flag.', [2], 'clear graphic effects takes away every effect.', 'pal']],
];
const MG = (i, k) => MISSIONS[i].find((m) => m[0] === k);

/** old saves: the quiz was 6 multiple-choice questions (goals 0–5). Now 5 blanks come first, so those move up by 5.
 *  A finished chapter keeps a finished quiz. */
export function fixCh4Goals(store, done) {
  if (store.get('ch4:quizv', 0) === 2) return;
  const got = store.get('ch4:goals', {}), n = quizGoals(QUIZ).length;
  if (got[6]) got[6] = got[6].map((k) => k + 5);
  if (done) got[6] = [...Array(n).keys()];
  store.set('ch4:goals', got); store.set('ch4:quizv', 2);
  store.set(`quiz:${CH4_ID}`, {}); // old first-try answers used the old numbers
}

/** #/scratch/ch4. p: { done: Set, store, finish(id), player() } */
export function renderChapter4(el, p) {
  fixCh4Goals(p.store, p.done.has(CH4_ID));
  const A = ABBY[0][1], LOOKS = ['sayNow', 'say', 'think', 'thinkFor', 'wait', 'move'];
  const scenes = [
    explorer(EXPLORE, A) + '<p class="ch3-what">Click a block to see what it does.</p>',
    `<div class="sc-play">${stagebox('', A)}</div>`,
    `<div class="sc-play">${stagebox('', A)}</div>`,
    `<div class="ch3-x"><ul class="ch3-blocks">${SHOW.map(([b], i) => `<li><button type="button" class="st-run" data-s="${i}">${sb(b)}</button></li>`).join('')}</ul>
      <div class="ch3-xs"><div class="sc-stage ch3-two ch4-layers"><div class="ch3-layer" data-k="robot" style="z-index:2"><div class="sc-sprite"></div><div class="sc-say" hidden></div></div><div class="ch3-layer" data-k="abby" style="z-index:1"><div class="sc-sprite"></div><div class="sc-say" hidden></div></div></div>
        <p class="sc-pos ch4-layer"></p></div></div>`,
    `<div class="sc-play">${stagebox('', A)}</div>`,
    `<div class="sc-play">${stagebox('', A)}</div>`,
  ];
  const wrapped = scenes.map((h, i) => `<div class="ch3-step">${missionTabs(MISSIONS[i].map(([k, t, what]) => [k, t, `<p>${what}</p>`]))}${h}</div>`);
  const { sc, tk, has } = chapterPage(el, p, { id: CH4_ID, num: 4, title: 'Looks Blocks', key: 'ch4:goals', steps: CH4_STEPS, learn: LEARN, real: REAL, words: WORDS, scenes: wrapped, quiz: QUIZ,
    doneText: 'You can make a sprite talk and think, change backdrops, show, hide and resize it, put it in front or behind, switch its costumes and add effects.' });
  const opts = { menus: MENUS, stage: STAGE };
  // the glow shows where to click, only for the open mission, and only until it is done; a play step starts each mission with a fresh script
  const plays = {};
  const glow = (scene, k) => { const i = sc.indexOf(scene), m = MG(i, k); if (m) scene.querySelector('.ch3-step').dataset.glow = m[3].every((g) => has(i, g)) ? '' : m[5]; };
  const opened = (scene, k) => { const i = sc.indexOf(scene); if (plays[i]) plays[i].fresh(MISSIONS[i][0][0] === k ? undefined : []); glow(scene, k); };
  const { finish, tabDone, resume } = wireMissions(el, opened);
  // a mission is done when all its goals are ticked: tick its tab, say what you learned
  const check = (i) => MISSIONS[i].forEach(([k, , , gs, learnt]) => {
    if (!gs.every((g) => has(i, g)) || sc[i].querySelector(`[data-mt="${k}"]`).classList.contains('done')) return;
    finish(sc[i], k, learnt); sfx.right();
    const open = sc[i].querySelector('[data-mt][aria-selected="true"]'); if (open) glow(sc[i], open.dataset.mt);
  });
  const t = (i, g) => { tk(i, g); check(i); };

  // 1 · the explorer
  wireExplorer(sc[0], EXPLORE, (i, ran, rep) => { sc[0].querySelector('.ch3-what').textContent = EXPLORE[i][2]; if (rep) return t(0, 2); t(0, 0); if (ran.size >= 6) t(0, 1); }, STAGE);

  // 2 · say and think
  plays[1] = play(sc[1].querySelector('.sc-play'), LOOKS, [B('say', 'Hello!', 2)], (m) => {
    const talk = all(m).filter((b) => ['say', 'sayNow', 'think', 'thinkFor'].includes(b.op));
    if (uses(m, 'say')) t(1, 0);
    if (uses(m, 'think') || uses(m, 'thinkFor')) t(1, 1);
    if (talk.length >= 3) t(1, 2);
  }, opts);

  // 3 · backdrops
  plays[2] = play(sc[2].querySelector('.sc-play'), ['backdrop', 'nextBackdrop', 'wait', 'repeat', 'sayNow'], [B('backdrop', 'blank')], (m, s) => {
    if (s.backdrops[s.backdrop] === 'beach' || all(m).some((b) => b.op === 'backdrop' && b.args[0] === 'beach')) t(2, 0);
    if (uses(m, 'nextBackdrop')) t(2, 1);
    if (all(m).some((b) => b.op === 'repeat' && b.body.some((x) => x.op === 'nextBackdrop') && b.body.some((x) => x.op === 'wait'))) t(2, 2);
  }, opts);

  // 4 · show, hide, size and layers: Abby in front of the robot
  { const sc4 = sc[3], layer = (k) => sc4.querySelector(`.ch3-layer[data-k="${k}"]`), info = sc4.querySelector('.ch4-layer');
    const abbyV = stageView(layer('abby'), null, STAGE), robot = stageView(layer('robot'), null, { costumes: [['robo', SPRITES.robot[1][0]]] });
    Object.assign(robot.s, { x: 25, y: -10, size: 260 }); Object.assign(abbyV.s, { x: -5, y: -10, size: 260 }); robot.draw(); abbyV.draw();
    let front = 'abby'; const used = new Set();
    const layers = () => { layer('abby').style.zIndex = front === 'abby' ? 2 : 1; layer('robot').style.zIndex = front === 'abby' ? 1 : 2; info.innerHTML = `Abby is <b>${front === 'abby' ? 'in front of' : 'behind'}</b> the robot · size <b>${abbyV.s.size}</b>`; };
    layers();
    sc4.querySelector('.ch3-blocks').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-s]');
      if (!btn) return;
      const [, run] = SHOW[+btn.dataset.s];
      if (run === 'back') { front = 'robot'; t(3, 2); } else if (run === 'front') { front = 'abby'; if (used.has('back')) t(3, 3); } else abbyV.go([run]).then(layers);
      used.add(typeof run === 'string' ? run : run.op);
      if (used.has('hide') && run.op === 'show') t(3, 0);
      if (run.op === 'size') t(3, 1);
      layers();
    }); }

  // 5 · costumes
  plays[4] = play(sc[4].querySelector('.sc-play'), ['costume', 'nextCostume', 'wait', 'repeat', 'sayNow'], [B('costume', 'abby-a')], (m, s) => {
    if (all(m).some((b) => b.op === 'costume' && b.args[0] === 'abby-b')) t(4, 0);
    if (all(m).some((b) => b.op === 'repeat' && b.body.some((x) => x.op === 'nextCostume') && b.body.some((x) => x.op === 'wait'))) t(4, 1);
    if (s.costume === 2) t(4, 2);
  }, opts);

  // 6 · effects
  plays[5] = play(sc[5].querySelector('.sc-play'), ['changeFx', 'setFx', 'clearFx', 'wait', 'repeat'], [REPEAT(10, [B('changeFx', 'color', 25), B('wait', 0.1)])], (m) => {
    if (all(m).some((b) => /Fx$/.test(b.op) && b.op !== 'clearFx' && b.args[0] === 'color')) t(5, 0);
    if (all(m).some((b) => (b.op === 'setFx' || b.op === 'changeFx') && b.args[0] === 'ghost' && +b.args[1] >= 50)) t(5, 1);
    if (uses(m, 'clearFx')) t(5, 2);
  }, opts);
  MISSIONS.forEach((ms, i) => { ms.forEach(([k, , , gs]) => gs.every((g) => has(i, g)) && tabDone(sc[i], k)); resume(sc[i]); });
  return [];
}
