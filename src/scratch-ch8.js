// Scratch Coding · Chapter 8 of the Robo Coders book, "Layering, Coordination and Costume Design": layer blocks (go to
// front/back, go forward/backward), the Paint Editor for your own costumes, frame-by-frame animation, and the book's
// Birthday Wishes project (a cake and a star on a party backdrop). Every picture here is an original drawing.
import { CH8_ID, B } from './scratch.js';
import { BACKDROPS } from './scratch-ch2.js';
import { ABBY } from './scratch-ch4.js';
import { chapterPage, projectBox, wireProject, all, inOrder, quizGoals, missionTabs, wireMissions } from './scratch-chapter.js';
import { paintBox, wirePaint } from './scratch-paint.js';
import { LIB, playSound } from './scratch-sound.js';
import { sfx } from './sfx.js';

const H = (op, arg, body) => ({ op, args: arg == null ? [] : [arg], body });
const g = (body, vb = '0 0 96 96') => `<svg viewBox="${vb}" aria-hidden="true"><g stroke="#3b2314" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">${body}</g></svg>`;
const BEAR = g('<ellipse cx="50" cy="60" rx="32" ry="20" fill="#92400e"/><path d="M26 70v16M38 74v12M62 74v12M74 70v16" stroke="#78350f" stroke-width="8"/><circle cx="20" cy="48" r="14" fill="#a16207"/><circle cx="12" cy="36" r="5" fill="#a16207"/><circle cx="26" cy="35" r="5" fill="#a16207"/><circle cx="15" cy="47" r="1.8" fill="#1c1917"/><ellipse cx="9" cy="53" rx="5" ry="4" fill="#d6b48a"/>');
const EASEL = g('<path d="M30 92l18-80 18 80M48 12v80" fill="none" stroke="#b45309" stroke-width="5"/><rect x="22" y="22" width="52" height="44" rx="2" fill="#fef3c7"/><path d="M18 66h60" stroke="#92400e" stroke-width="5"/>');
const PAINT = g('<rect x="6" y="6" width="84" height="84" rx="4" fill="#fbcfe8"/><ellipse cx="48" cy="60" rx="24" ry="15" fill="#92400e"/><circle cx="28" cy="46" r="10" fill="#a16207"/><path d="M30 72v10M44 74v8M56 74v8M68 72v10" stroke="#78350f" stroke-width="6"/>');
const legs = (l, r, sl, sr) => ABBY[0][1].replace('M40 64v22M56 64v22', `M40 64L${l} 86M56 64L${r} 86`).replace('M34 90h10M52 90h10', `M${sl} 90h10M${sr} 90h10`);
/** a walk cycle: left leg forward, legs together, right leg forward, together */
const WALK = [['costume1', legs(30, 60, 26, 56)], ['costume2', legs(42, 54, 37, 49)], ['costume3', legs(36, 66, 31, 62)], ['costume4', legs(44, 52, 39, 47)]];
const cake = (flame) => g(`<ellipse cx="48" cy="84" rx="40" ry="7" fill="#94a3b8"/><path d="M14 56h68v26H14z" fill="#9f1239"/><path d="M14 56c4 10 10 0 14 8s10-4 14 4 10-6 14 2 10-6 14 2 8-4 12-6V48H14z" fill="#f472b6"/>
  ${[24, 36, 48, 60, 72].map((x) => `<path d="M${x} 48V34" stroke="#2563eb" stroke-width="4"/><path d="M${x} ${flame ? 32 : 30}c-4-4 0-9 0-9s4 5 0 9z" fill="${flame ? '#f97316' : '#facc15'}"/>`).join('')}`);
const star = (fill) => g(`<path d="M48 8l11 24 26 3-19 18 5 26-23-13-23 13 5-26L11 35l26-3z" fill="${fill}"/><path d="M42 44l4 4 8-8" fill="none" stroke="#fff" stroke-width="3"/>`);
const CAKE = [['cake-a', cake(false)], ['cake-b', cake(true)]], STAR = [['star', star('#facc15')], ['star2', star('#fb923c')], ['star3', star('#22d3ee')]];
const PARTY = `<svg viewBox="0 0 480 360" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="480" height="360" fill="#fff"/><rect y="290" width="480" height="70" fill="#7e22ce"/>
  ${[[40, 70, '#0ea5e9'], [110, 50, '#22c55e'], [180, 80, '#ec4899'], [250, 45, '#a855f7'], [320, 75, '#f97316'], [390, 55, '#facc15'], [450, 85, '#ef4444'], [70, 160, '#f472b6'], [430, 170, '#22d3ee']].map(([x, y, c]) => `<path d="M${x} ${y + 40}c-6 30 8 50-2 80" fill="none" stroke="#94a3b8" stroke-width="2"/><ellipse cx="${x}" cy="${y}" rx="30" ry="38" fill="${c}"/><ellipse cx="${x - 10}" cy="${y - 14}" rx="6" ry="10" fill="#fff" opacity=".45"/>`).join('')}</svg>`;
const BLANK = '<svg viewBox="0 0 480 360" aria-hidden="true"><rect width="480" height="360" fill="#fff"/></svg>';
const sound = (name, sp) => playSound({ notes: LIB[name] || LIB.Pop }, sp);

// A. fill in the blanks (tap the word from the word bank), B. choose the correct answer
const QUIZ = [
  { title: 'Fill in the blanks', kind: 'blank', qs: [
    { q: '___ control which sprite is in front when two sprites overlap.', a: 'Layers' },
    { q: 'The ___ layer block puts a sprite behind every other sprite.', a: 'back' },
    { q: 'Click a shape with the ___ tool to colour it in.', a: 'Fill' },
    { q: 'The ___ Editor is where you draw your own costumes.', a: 'Paint' },
    { q: 'Showing slightly different costumes one after another is frame-by-frame ___.', a: 'animation' }] },
  { title: 'Choose the correct answer', kind: 'mcq', qs: [
    { q: 'Which block puts a sprite behind every other sprite?', opts: ['go to front layer', 'go forward 1 layers', 'go to back layer', 'hide'], a: 2, why: 'The back layer is behind everyone.' },
    { q: 'What does "go forward 1 layers" do?', opts: ['Moves the sprite 1 step right', 'Moves the sprite one step closer to the front', 'Hides the sprite', 'Moves it to the back'], a: 1, why: 'It moves one layer towards the front.' },
    { q: 'Which tool fills a shape with colour?', opts: ['Brush', 'Eraser', 'Line', 'Fill'], a: 3, why: 'Click a shape with the Fill tool to colour it in.' },
    { q: 'How do you open the Paint Editor for a new costume?', opts: ['Costumes tab, then Choose a Costume, then Paint', 'File, then Save', 'The green flag', 'The Sound tab'], a: 0, why: 'Paint starts a new, empty costume.' },
    { q: 'How does frame-by-frame animation work?', opts: ['Making the sprite bigger', 'Changing the backdrop', 'Playing a sound', 'Showing slightly different costumes one after another, quickly'], a: 3, why: 'Like a flip book: each costume is one page.' },
    { q: 'In the Birthday Wishes project, what makes the cake look animated?', opts: ['Moving the cake', 'Switching between cake-a and cake-b', 'Hiding the cake', 'Changing its size'], a: 1, why: 'Its candle flames change between the two costumes.' }] },
];
const QI = 'M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6v.6M12 17h.01M12 2.5a9.5 9.5 0 1 0 0 19 9.5 9.5 0 0 0 0-19z';
export const CH8_STEPS = [
  { name: 'Layering sprites', hint: 'Run the painting scene, then change who is in front', goals: ['Run the scene: the bear goes to the back, the paint to the front', 'Put the bear in front of everyone with go to front layer', 'Use go backward 1 layers on a key press, and press it'], ic: 'M12 3l9 5-9 5-9-5zM3 13l9 5 9-5' },
  { name: 'The Paint Editor', hint: 'Draw a costume with the tools, then save it', goals: ['Draw with the brush', 'Draw a line, circle or rectangle', 'Colour a shape with the Fill tool', 'Save it as a costume'], ic: 'M4 20c3 0 5-2 5-5l10-10-3-3L6 12c-3 0-4 2-4 4z' },
  { name: 'Frame-by-frame animation', hint: 'Press space to watch Abby walk, then change the script', goals: ['Press space: watch her walk', 'Make her walk faster: glide in less than 1 second', 'Walk on the spot: repeat with next costume and wait, on the green flag'], ic: 'M4 5h16v14H4zM9 5v14M15 5v14' },
  { name: 'Project: Birthday Wishes', hint: 'Code the cake and the star, choose the party backdrop, then press the green flag', goals: ['Cake: go to x: 0 y: 0, switch to cake-a, say "HAPPY BIRTHDAY !!" for 2 seconds', 'Cake: cake-b, start sound Birthday, then switch cake-a and cake-b again and again', 'Star: go to x: −180 y: 100, then glide to x: 0 y: 150, x: 180 y: 100 and x: 0 y: −100, switching star, star2, star, star3', 'Star: say "Make a wish!!" for 2 seconds', 'Choose the party backdrop', 'Run it: Happy birthday!'], ic: 'M4 20h16M6 20v-8h12v8M9 12V9M12 12V8M15 12V9' },
  { name: 'Quiz', hint: 'Fill in the blanks, then choose the correct answers', goals: quizGoals(QUIZ), ic: QI },
];
const OUTCOMES = ['Layering sprites with "go to front/back"', 'Designing your own costume in the Paint Editor', 'Frame-by-frame animation using multiple hand-drawn costumes'];
const LEARN = [
  `<h2>Layering sprites</h2><p>When you have several sprites on the stage, they can cover each other up. Layering controls which sprite is in front and which one stays at the back.</p>
    <ul class="feat"><li><span><b>go to back layer:</b> behind everyone</span></li><li><span><b>go to front layer:</b> in front of everyone</span></li><li><span><b>go forward 1 layers:</b> one step closer to the front</span></li><li><span><b>go backward 1 layers:</b> one step closer to the back</span></li></ul>
    <p>A painting scene: a bear, an easel and a painting of the bear. The bear goes to the back, the painting to the front, and the easel stays in the middle.</p>
    <h4>In this chapter you will learn</h4><ul class="feat">${OUTCOMES.map((o) => `<li>${o}</li>`).join('')}</ul>`,
  `<h2>Designing your own costume</h2><p>The Costume Editor is like a digital art studio where you can draw anything you imagine. In the Studio: click your sprite, click the Costumes tab, click Choose a Costume, then Paint.</p>
    <ul class="feat"><li><span><b>Brush:</b> freehand lines</span></li><li><span><b>Line:</b> straight lines</span></li><li><span><b>Circle:</b> circles and ovals (hold Shift for a perfect circle)</span></li><li><span><b>Rectangle:</b> rectangles and squares</span></li>
      <li><span><b>Fill:</b> colour a shape in</span></li><li><span><b>Eraser:</b> rub out mistakes</span></li><li><span><b>Select:</b> move your drawing</span></li><li><span><b>Text:</b> add words</span></li><li><span><b>Duplicate:</b> copy a shape</span></li></ul>
    <p>The real Studio also has a Reshape tool, to bend lines and curves.</p>`,
  `<h2>Frame-by-frame animation</h2><p>Animation is just showing different pictures very quickly! Think of a flip book: each page has a slightly different drawing. When you flip fast, it looks like it's moving.</p>
    <ul class="feat"><li>Costume 1: left leg forward</li><li>Costume 2: legs together</li><li>Costume 3: right leg forward</li><li>Costume 4: legs together</li></ul>
    <p>Every time you press space, Abby switches costume and glides a little. It looks like she is walking.</p>`,
  `<h2>Project: Birthday Wishes</h2><p><b>Aim:</b> an easy birthday wishes animation.</p>
    <h4>The cake</h4><ul class="feat"><li>When green flag clicked: go to x: 0 y: 0, switch costume to cake-a, say HAPPY BIRTHDAY !! for 2 seconds</li><li>switch costume to cake-b, start sound Birthday, then cake-a, cake-b, cake-a, cake-b, cake-a</li></ul>
    <h4>The star</h4><ul class="feat"><li>When green flag clicked: go to x: −180 y: 100, switch costume to star</li><li>glide 1 secs to x: 0 y: 150, switch costume to star2, glide 1 secs to x: 180 y: 100, switch costume to star, glide 1 secs to x: 0 y: −100, switch costume to star3</li><li>say Make a wish!! for 2 seconds</li></ul>
    <p>The star's three costumes are the same star in three colours. Choose the party backdrop, then press the green flag.</p>`,
  `<h2>Quick quiz</h2><p>Fill in the blanks, then choose the correct answers. Get them all right to finish the chapter and earn 100 XP.</p>`,
];
const REAL = [
  'In the real Studio, add three sprites that overlap. Use go to front layer and go to back layer to change which one is on top.',
  'Click your sprite, open the Costumes tab, then Choose a Costume and Paint. Draw a costume with the tools.',
  'Draw 2 to 4 costumes that show the steps of a walk, then switch between them with a key.',
  'Build Birthday Wishes in the real Studio with the Cake and Star sprites and a Party backdrop.',
  null,
];
const WORDS = [['Layer', 'Which sprite is in front when two overlap'], ['Front', 'On top of every other sprite'], ['Back', 'Behind every other sprite'], ['Paint Editor', 'Where you draw your own costumes and backdrops'],
  ['Brush', 'Draws freehand lines'], ['Fill', 'Colours a shape in'], ['Frame', 'One picture in an animation'], ['Animation', 'Pictures shown quickly so they seem to move']];

// a step = three short missions. [key, title, what to do, goals it ticks, what you learned, glow]
const MISSIONS = [
  [['run', 'Run the scene', 'Click the green flag. The bear goes to the back and the painting to the front.', [0], 'go to back layer and go to front layer set who is on top.', 'flag'],
    ['front', 'Bear in front', 'Change the bear\'s script to <b>go to front layer</b>. Click the green flag.', [1], 'the front layer is in front of every other sprite.', 'pal'],
    ['back', 'One layer back', 'Make a key script with <b>go backward 1 layers</b>. Click the stage and press that key.', [2], 'go backward moves a sprite one layer towards the back.', 'pal']],
  [['draw', 'Draw', 'Pick the Brush and draw. Then pick Line, Circle or Rectangle and draw a shape.', [0, 1], 'each tool draws a different kind of line or shape.', 'tools'],
    ['fill', 'Fill', 'Pick the Fill tool, then click a shape to colour it.', [2], 'the Fill tool colours a whole shape.', 'fillt'],
    ['save', 'Save', 'Click <b>Save as a costume</b>.', [3], 'a saved drawing becomes a costume for your sprite.', 'psave']],
  [['walk', 'Watch her walk', 'Click the stage and press the space key. Abby walks across.', [0], 'each costume is one frame of the walk.', 'evkeys'],
    ['fast', 'Walk faster', 'Change the glide blocks so each takes less than 1 second. Press space.', [1], 'shorter glides make the animation faster.', 'pal'],
    ['spot', 'Walk on the spot', 'Make a green flag script: <b>repeat</b> with <b>next costume</b> and <b>wait</b> inside. Click the green flag.', [2], 'repeat with next costume and wait is a flip book.', 'pal']],
  [['cake', 'The cake', 'Pick <b>Cake</b>. Build its green flag script: go to, cake-a, say, then cake-b, a sound, and cake-a and cake-b again.', [0, 1], 'switching costumes makes the candles flicker.', 'pal'],
    ['star', 'The star', 'Pick <b>Star</b>. Build its green flag script: go to, glide around the stage changing costumes, then say "Make a wish!!".', [2, 3], 'glide and costumes together make a moving animation.', 'robo'],
    ['party', 'Party time', 'Choose the <b>Party</b> backdrop. Click the green flag.', [4, 5], 'backdrop, costumes and sprites make a full scene.', 'bd']],
];
const MG = (i, k) => MISSIONS[i].find((m) => m[0] === k);

/** old saves: the quiz was 6 multiple-choice questions (goals 0-5). Now 5 blanks come first, so those move up by 5.
 *  A finished chapter keeps a finished quiz. */
export function fixCh8Goals(store, done) {
  if (store.get('ch8:quizv', 0) === 2) return;
  const got = store.get('ch8:goals', {}), n = quizGoals(QUIZ).length;
  if (got[4]) got[4] = got[4].map((k) => k + 5);
  if (done) got[4] = [...Array(n).keys()];
  store.set('ch8:goals', got); store.set('ch8:quizv', 2);
  store.set(`quiz:${CH8_ID}`, {}); // old first-try answers used the old numbers
}

/** #/scratch/ch8. p: { done: Set, store, finish(id), player() } */
export function renderChapter8(el, p) {
  fixCh8Goals(p.store, p.done.has(CH8_ID));
  const S = [
    [{ key: 'easel', name: 'Easel', costumes: [['easel', EASEL]], start: { x: 132, y: -69, size: 280 }, scripts: [H('whenFlag', null, [B('goto', 132, -69)])] },
      { key: 'paint', name: 'Bear paint', costumes: [['paint', PAINT]], start: { x: 124, y: -34, size: 110 }, scripts: [H('whenFlag', null, [B('goLayer', 'front'), B('goto', 124, -34)])] },
      { key: 'bear', name: 'Bear', costumes: [['bear', BEAR]], start: { x: -72, y: -21, size: 330 }, scripts: [H('whenFlag', null, [B('goLayer', 'back'), B('goto', -72, -21)])] }],
    null,
    [{ key: 'abby', name: 'Abby', costumes: WALK, start: { x: -190, y: 0, size: 160 }, scripts: [H('whenKey', 'space', [B('costume', 'costume1'), B('glide', 1, -137, 9), B('costume', 'costume2'), B('glide', 1, -85, 6),
      B('costume', 'costume3'), B('glide', 1, -20, 2), B('costume', 'costume4'), B('glide', 1, 78, 5), B('costume', 'costume1'), B('glide', 1, 183, 5)])] }],
    [{ key: 'cake', name: 'Cake', costumes: CAKE, start: { x: 0, y: 0, size: 220 }, scripts: [] }, { key: 'star', name: 'Star', costumes: STAR, start: { x: -180, y: 100, size: 110 }, scripts: [] }],
  ];
  const story = '<div class="ch3-pane"><label>Backdrop <select class="ch8-bd"><option value="blank">Blank</option><option value="party">Party</option></select></label></div>';
  const scenes = [projectBox(S[0]), paintBox(), projectBox(S[2]), projectBox(S[3], story)].map((h, i) => `<div class="ch3-step ch6-step">${missionTabs(MISSIONS[i].map(([k, t, what]) => [k, t, `<p>${what}</p>`]))}${h}</div>`);
  const { sc, tk, has } = chapterPage(el, p, { id: CH8_ID, num: 8, title: 'Layering, Coordination and Costume Design', key: 'ch8:goals', steps: CH8_STEPS, learn: LEARN, real: REAL, words: WORDS, scenes, quiz: QUIZ,
    doneText: 'You can put sprites in front or behind, draw your own costumes, animate them frame by frame, and you made Birthday Wishes.' });
  // the glow shows where to act, only for the open mission and only until it is done; the walk-on-the-spot mission starts with an empty script
  const projs = {};
  const glow = (scene, k) => { const i = sc.indexOf(scene), m = MG(i, k); if (m) scene.querySelector('.ch3-step').dataset.glow = m[3].every((g) => has(i, g)) ? '' : m[5]; };
  const opened = (scene, k) => { const i = sc.indexOf(scene); if (i === 2 && k === 'spot' && projs[2]) { S[2][0].scripts.splice(0); projs[2].reset(); projs[2].edit(); } glow(scene, k); };
  const { finish, tabDone, resume } = wireMissions(el, opened);
  const check8 = (i) => MISSIONS[i].forEach(([k, , , gs, learnt]) => {
    if (!gs.every((g) => has(i, g)) || sc[i].querySelector(`[data-mt="${k}"]`).classList.contains('done')) return;
    finish(sc[i], k, learnt); sfx.right();
    const open = sc[i].querySelector('[data-mt][aria-selected="true"]'); if (open) glow(sc[i], open.dataset.mt);
  });
  const t = (i, g) => { tk(i, g); check8(i); };
  const menus = { backdrop: [], sound: Object.keys(LIB), message: ['message1'] };

  // 1 · layering: the bear, the easel and the bear paint
  { const [, paint, bear] = S[0];
    const proj = wireProject(sc[0].querySelector('.ch3-proj'), S[0], { ops: ['whenFlag', 'whenKey', 'whenClicked', 'goLayer', 'goLayers', 'goto', 'glide', 'move', 'wait'], menus, backdrops: [['jungle', BACKDROPS.jungle[1]]], sound,
      onDone: (ev, k, n) => {
        const o = proj.order(), at = (sp) => o.indexOf(S[0].indexOf(sp));
        if (ev === 'flag' && at(bear) === 0 && at(paint) === 2) t(0, 0);
        if (ev === 'flag' && at(bear) === 2) t(0, 1);
        if (ev === 'key' && n && S[0].some((sp) => sp.scripts.some((b) => b.op === 'whenKey' && b.args[0] === k && all(b.body).some((x) => x.op === 'goLayers' && x.args[0] === 'backward')))) t(0, 2);
      } }); }

  // 2 · the Paint Editor
  wirePaint(sc[1].querySelector('.pe'), (ev) => { const k = { brush: 0, shape: 1, fill: 2, save: 3 }[ev]; if (k != null) t(1, k); });

  // 3 · frame-by-frame: a walk on the space key
  { const a = S[2][0];
    projs[2] = wireProject(sc[2].querySelector('.ch3-proj'), S[2], { ops: ['whenKey', 'whenFlag', 'costume', 'nextCostume', 'glide', 'move', 'wait', 'repeat', 'goto'], menus: { ...menus, costume: WALK.map(([n]) => n) }, backdrops: [['blank', BLANK]], sound,
      onFire: (ev, k, n) => {
        if (!n) return;
        const bodies = a.scripts.filter((b) => (ev === 'flag' ? b.op === 'whenFlag' : b.op === 'whenKey' && b.args[0] === k)).flatMap((b) => all(b.body));
        if (ev === 'key' && k === 'space' && bodies.some((b) => b.op === 'costume' || b.op === 'nextCostume')) t(2, 0);
        const glides = bodies.filter((b) => b.op === 'glide');
        if (ev === 'key' && glides.length && glides.every((b) => +b.args[0] < 1)) t(2, 1);
        if (ev === 'flag' && bodies.some((b) => b.op === 'repeat' && b.body.some((x) => x.op === 'nextCostume') && b.body.some((x) => x.op === 'wait'))) t(2, 2);
      } }); }

  // 4 · Birthday Wishes
  { const [cakeS, starS] = S[3], flag = (sp) => sp.scripts.filter((b) => b.op === 'whenFlag').map((b) => b.body), any = (sp, pattern) => flag(sp).some((body) => inOrder(body, pattern));
    const check = () => [
      any(cakeS, [['goto', 0, 0], ['costume', 'cake-a'], ['say', 'HAPPY BIRTHDAY !!']]),
      any(cakeS, [['costume', 'cake-b'], ['startSound', 'Birthday'], ['costume', 'cake-a'], ['costume', 'cake-b'], ['costume', 'cake-a'], ['costume', 'cake-b']]),
      any(starS, [['goto', -180, 100], ['costume', 'star'], ['glide', null, 0, 150], ['costume', 'star2'], ['glide', null, 180, 100], ['costume', 'star'], ['glide', null, 0, -100], ['costume', 'star3']]),
      any(starS, [['glide', null, 0, -100], ['say', 'Make a wish!!']]),
    ];
    const proj = wireProject(sc[3].querySelector('.ch3-proj'), S[3], { ops: ['whenFlag', 'goto', 'costume', 'say', 'startSound', 'glide', 'wait', 'nextCostume', 'repeat'], menus, backdrops: [['blank', BLANK], ['party', PARTY]], sound,
      onFire: () => check().forEach((ok, i) => { if (ok) t(3, i); }),
      onDone: (ev) => { if (ev === 'flag' && check().every(Boolean) && proj.backdrop() === 'party') t(3, 5); } });
    sc[3].querySelector('.ch8-bd').addEventListener('change', (e) => { proj.setBackdrop(e.target.value); if (e.target.value === 'party') t(3, 4); }); }
  MISSIONS.forEach((ms, i) => { ms.forEach(([k, , , gs]) => gs.every((g) => has(i, g)) && tabDone(sc[i], k)); resume(sc[i]); });
  return [];
}
