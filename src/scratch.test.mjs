// Scratch playground interpreter: Scratch motion maths, repeat, bounce, say and stop.
import assert from 'node:assert/strict';
import { runScript, newSprite } from './scratch.js';

const B = (op, ...args) => ({ op, args }), R = (n, body) => ({ op: 'repeat', args: [n], body });
const ctx = (stopAt = Infinity) => { const c = { steps: 0, slept: [], sleep: async (ms) => { c.slept.push(ms); }, frame: async () => {}, stopped: () => c.steps >= stopAt, step: () => { c.steps++; } }; return c; };
const go = async (script, s = newSprite(), c = ctx()) => { await runScript(script, s, c); return s; };

let s = await go([B('move', 10)]);
assert.deepEqual([s.x, s.y], [10, 0], 'direction 90 points right');

s = await go([R(4, [B('move', 100), B('turnR', 90)])]);
assert.deepEqual([s.x, s.y, s.dir], [0, 0, 90], 'a square ends where it started');

s = await go([B('turnL', 270)]);
assert.equal(s.dir, 180, 'directions wrap into (-180, 180]');

s = await go([R(3, [R(4, [B('move', '1')])])]);
assert.equal(s.x, 12, 'nested repeats multiply; inputs may be strings');

s = await go([B('goto', 999, -999)]);
assert.deepEqual([s.x, s.y], [240, -180], 'the sprite stays on the stage');

s = newSprite(); s.x = 235;
await go([B('bounce')], s);
assert.deepEqual([s.dir, s.x], [-90, 210], 'bounce turns away from the edge and steps back inside');

const c = ctx();
s = await go([B('say', 'Hi', 2)], newSprite(), c);
assert.deepEqual([s.say, c.slept], ['', [2000]], 'say shows for N seconds, then clears');

s = await go([R(10, [B('move', 10)])], newSprite(), ctx(3));
assert.equal(s.x, 20, 'stop ends the run between blocks');

s = await go([B('point', -90), R(24, [B('turnR', 15)])]);
assert.equal(s.dir, -90, 'point sets the direction; 24 × 15° is one full turn');

// Chapter 1: the text-code parser behind "blocks vs text", and the chapter's data
const { parseLine, parseProgram, runGrid, LEVELS: GRID_LEVELS, RECIPE, AREAS, ABOUT, MATCH, SAVE_STEPS, OPEN_STEPS } = await import('./scratch-ch1.js');
{ const ok = parseProgram('move(50)\n\nturn(90)\nsay("Hi!")');
  assert.deepEqual([ok.blocks.length, ok.errs.length], [3, 0], 'a 3-line program is 3 blocks; blank lines skipped');
  const bad = parseProgram('move(50)\ntrun(90)\nsay(Hi)');
  assert.deepEqual(bad.errs.map((e) => e.line), [2, 3], 'errors say which line they are on');
  assert.deepEqual([...'FFF'].length && runGrid(GRID_LEVELS[0], 'FFF').result, 'win', 'level 1: straight on');
  assert.equal(runGrid(GRID_LEVELS[1], 'FFLFFF').result, 'win', 'level 2: one turn');
  assert.equal(GRID_LEVELS.length, 2, 'two levels');
  assert.equal(runGrid(GRID_LEVELS[0], 'FFFFFF').result, 'wall', 'walking off the grid stops the robot');
  assert.equal(runGrid(GRID_LEVELS[0], 'LFFF').result, 'wall', 'the edge of the grid is a wall');
  assert.equal(runGrid(GRID_LEVELS[0], 'FF').result, 'miss', 'stopping short misses the cookie'); }
assert.deepEqual(parseLine(' move(10) ').block, B('move', 10), 'move(10) is a move block');
assert.deepEqual(parseLine('turn(-90)').block, B('turnR', -90), 'turn(n) turns right, negative turns left');
assert.deepEqual(parseLine('say("Hi there")').block, B('say', 'Hi there', 2), 'say("…") says it for 2 seconds');
assert.match(parseLine('mvoe(10)').err, /^NameError: name 'mvoe'/, 'a typo is a NameError');
assert.match(parseLine('mvoe(10)').hint, /Did you mean move\?/, '…with a friendly hint');
assert.match(parseLine('Move(10)').err, /NameError/, 'names are case sensitive');
assert.match(parseLine('move(10').err, /SyntaxError/, 'a missing bracket is a SyntaxError');
assert.match(parseLine('move(ten)').err, /not a number/, 'move needs a number');
assert.match(parseLine('move()').err, /needs a number/, 'empty brackets');
assert.match(parseLine('say(Hello)').err, /quotes/, 'text needs quotes');
assert.equal(RECIPE.length, 5);
assert.deepEqual(AREAS.map(([a]) => a), ['tabs', 'code', 'stage', 'palette', 'sprites', 'ext', 'backdrops'], 'the book\'s seven parts, in its order');
for (const [, cat] of MATCH) assert.ok(ABOUT[cat], `${cat} has the book's description`);
assert.equal(SAVE_STEPS.length, 5); assert.equal(OPEN_STEPS.length, 5);

s = await go([B('size', -500), B('color', 25)]);
assert.deepEqual([s.size, s.color], [5, 25], 'size never goes below 5 %');
// Chapter 3: the rest of the Motion blocks
s = await go([B('setX', 50), B('changeX', 10), B('setY', -20), B('changeY', -5)]);
assert.deepEqual([s.x, s.y], [60, -25], 'set x/y and change x/y');
s = await go([B('changeX', 999), B('setY', -999)]);
assert.deepEqual([s.x, s.y], [240, -180], 'x and y stay on the stage');
const gc = ctx(); gc.frames = 0; gc.frame = async () => { gc.frames++; };
s = await go([B('glide', 1, 120, -60)], newSprite(), gc);
assert.deepEqual([s.x, s.y], [120, -60], 'glide ends exactly on its target');
assert.ok(gc.frames >= 20, 'glide 1 sec moves a little each frame');
s = await go([B('glide', 0.5, 120, 0), B('glide', 0.5, 0, -120), B('glide', 0.5, -120, 0), B('glide', 0.5, 0, 120), B('glide', 0.5, 120, 0)]);
assert.deepEqual([s.x, s.y], [120, 0], 'the Earth project: once round, back at the start');
s = await go([B('gotoRand')]);
assert.ok(Math.abs(s.x) <= 240 && Math.abs(s.y) <= 180 && Number.isInteger(s.x), 'a random position is on the stage');
const mc = ctx(); mc.mouse = () => ({ x: 0, y: -100 });
s = await go([B('towards')], newSprite(), mc);
assert.equal(s.dir, 180, 'point towards a mouse below: direction 180');
s = await go([B('gotoMouse')], newSprite(), mc);
assert.deepEqual([s.x, s.y], [0, -100], 'go to mouse-pointer');
s = await go([B('style', 'left-right')]);
assert.equal(s.style, 'left-right', 'rotation style');

// Chapters 4 and 5: Looks and Sound blocks
const looks = () => Object.assign(newSprite(), { costumes: ['a', 'b', 'c'], backdrops: ['blank', 'beach', 'space'] });
s = await go([B('costume', 'c'), B('nextCostume')], looks());
assert.equal(s.costume, 0, 'next costume wraps round to the first');
s = await go([B('costume', '2')], looks());
assert.equal(s.costume, 1, 'switch costume by number');
s = await go([B('backdrop', 'space'), B('nextBackdrop')], looks());
assert.equal(s.backdrop, 0, 'next backdrop wraps round');
s = await go([B('hide')]); assert.equal(s.hidden, true, 'hide');
s = await go([B('hide'), B('show')]); assert.equal(s.hidden, false, 'show');
s = await go([B('setSize', 50), B('size', 20)]); assert.equal(s.size, 70, 'set size, then change size');
s = await go([B('sayNow', 'Hi')]); assert.deepEqual([s.say, s.think], ['Hi', false], 'say without seconds stays');
s = await go([B('think', 'Hmm')]); assert.deepEqual([s.say, s.think], ['Hmm', true], 'think shows a thought bubble');
const tc = ctx();
s = await go([B('thinkFor', 'Hmm', 1)], newSprite(), tc);
assert.deepEqual([s.say, tc.slept], ['', [1000]], 'think for 1 second, then clear');
s = await go([B('changeFx', 'ghost', 30), B('changeFx', 'ghost', 90)]); assert.equal(s.ghost, 100, 'ghost stops at 100');
s = await go([B('setFx', 'brightness', -150)]); assert.equal(s.bright, -100, 'brightness stops at -100');
s = await go([B('setFx', 'color', 50), B('setFx', 'ghost', 40), B('clearFx')]);
assert.deepEqual([s.color, s.ghost, s.bright], [0, 0, 0], 'clear graphic effects');
const snd = ctx(); snd.played = []; snd.sound = (name, sp) => { snd.played.push([name, sp.volume, sp.pitch]); return 500; }; snd.stopSounds = () => snd.played.push('stop');
s = await go([B('setVol', 50), B('changeVol', -10), B('changePitch', 20), B('playUntil', 'Pop'), B('startSound', 'Drum'), B('stopSounds')], newSprite(), snd);
assert.deepEqual(snd.played, [['Pop', 40, 20], ['Drum', 40, 20], 'stop'], 'sounds play at the sprite\'s volume and pitch');
assert.deepEqual(snd.slept, [500], 'play until done waits for the sound; start sound does not');
s = await go([B('setVol', 150), B('setPitch', 500)]); assert.deepEqual([s.volume, s.pitch], [100, 360], 'volume 0–100, pitch −360–360');
s = await go([B('setPitch', 50), B('clearSoundFx')]); assert.equal(s.pitch, 0, 'clear sound effects');

// Chapters 6 and 7: events. Broadcasts and backdrop changes go through the project (ctx); the project runs scripts by their hats
const ev = ctx(); ev.sent = []; ev.broadcast = async (m, wait) => { ev.sent.push([m, !!wait]); }; ev.backdrop = (name) => ev.sent.push(['backdrop', name]);
await go([B('broadcast', 'dance'), B('broadcastWait', 'jump'), B('backdrop', 'beach'), B('nextBackdrop')], newSprite(), ev);
assert.deepEqual(ev.sent, [['dance', false], ['jump', true], ['backdrop', 'beach'], ['backdrop', null]], 'broadcast, broadcast and wait, and stage backdrops');
const { scriptsFor } = await import('./scratch.js');
const prog = [{ op: 'whenKey', args: ['space'], body: [B('move', 10)] }, { op: 'whenFlag', args: [], body: [] }, { op: 'whenKey', args: ['up arrow'], body: [] }, B('move', 5)];
assert.deepEqual(scriptsFor(prog, 'key', 'space'), [prog[0]], 'a key press starts only that key\'s scripts');
assert.deepEqual(scriptsFor(prog, 'flag'), [prog[1]], 'the green flag starts green flag scripts; loose blocks never run');
assert.deepEqual(scriptsFor([{ op: 'whenLoud', args: [30], body: [] }], 'loud', 45).length, 1, 'louder than the number starts it');
assert.deepEqual(scriptsFor([{ op: 'whenLoud', args: [30], body: [] }], 'loud', 20).length, 0, 'quieter does not');

// Chapters 8 and 9: layers go through the project; say shows the sprite's position
const lay = ctx(); lay.moves = []; lay.layer = (how, n) => lay.moves.push([how, n]);
await go([B('goLayer', 'front'), B('goLayer', 'back'), B('goLayers', 'forward', 1), B('goLayers', 'backward', '2')], newSprite(), lay);
assert.deepEqual(lay.moves, [['front', undefined], ['back', undefined], ['forward', 1], ['backward', 2]], 'layer blocks');
const { reorder } = await import('./scratch-chapter.js');
assert.deepEqual(reorder([0, 1, 2], 0, 'front'), [1, 2, 0], 'go to front layer: on top of everyone');
assert.deepEqual(reorder([0, 1, 2], 2, 'back'), [2, 0, 1], 'go to back layer: behind everyone');
assert.deepEqual(reorder([0, 1, 2], 0, 'forward', 1), [1, 0, 2], 'go forward 1 layers');
assert.deepEqual(reorder([0, 1, 2], 1, 'backward', 5), [1, 0, 2], 'backward stops at the back');
const sx = ctx(); s = newSprite(); s.x = -172.6;
await go([B('sayXFor', 1)], s, sx);
assert.deepEqual(sx.slept, [1000], 'say x position for 1 second');

// Chapter 2 and the shared chapter page: step progress, the sprite library
const { stepsDone } = await import('./scratch-chapter.js');
const { CH2_STEPS, SPRITES, BACKDROPS } = await import('./scratch-ch2.js');
const two = [{ goals: ['a', 'b'] }, { goals: ['c'] }];
assert.deepEqual(stepsDone(two, { 0: [1], 1: [0] }), [false, true], 'a step is done only when every goal is ticked');
assert.deepEqual(stepsDone(two, { 0: [0, 1] }), [true, false], 'missing steps are not done');
assert.equal(CH2_STEPS.length, 7);
for (const [k, [name, costumes]] of Object.entries(SPRITES)) assert.ok(name && costumes.length === 2 && costumes[0] !== costumes[1], `${k} has two different costumes`);
assert.ok(Object.keys(BACKDROPS).length >= 4, 'enough backdrops for the "4 backdrops" goal');
console.log('scratch ok');

// lessons index: one by one, a lesson opens when the one before it is done (Learn + Quiz)
{ const { scratchStates: lessonStates, CH1_ID, CH2_ID, CH3_ID } = await import('./scratch.js');
  let L = lessonStates(new Set(), { [CH1_ID]: [2, 5] });
  assert.deepEqual(L.slice(0, 3).map((x) => x.state), ['doing', 'locked', 'locked'], 'only lesson 1 is open at the start');
  assert.equal(L[0].quiz, 'locked', 'the quiz waits for the Learn steps');
  L = lessonStates(new Set(), { [CH1_ID]: [5, 5] });
  assert.equal(L[0].quiz, 'open', 'all Learn steps done: the quiz opens');
  L = lessonStates(new Set([CH1_ID]), { [CH1_ID]: [1, 5], [CH2_ID]: [0, 4] });
  assert.deepEqual([L[0].state, L[0].quiz, L[0].learn, L[1].state, L[2].state], ['done', 'passed', [5, 5], 'ready', 'locked'], 'finishing lesson 1 unlocks lesson 2 only');
  L = lessonStates(new Set([CH3_ID]));
  assert.equal(L[2].state, 'done', 'a lesson already done stays open'); }
console.log('scratch lessons index ok');

// kit books: a lesson with a build is complete only once it is built; only then does the next lesson open
{ const { lessonStates, lockWhy } = await import('./lesson-index.js');
  const b = (got) => ({ href: '#/rc/build/a-build', got });
  const at = (done, got, more = []) => lessonStates([{ id: 'a', href: '#/a', builds: [...more, b(got)] }, { id: 'b', href: '#/b' }, { id: 'c', href: '#/c' }], new Set(done), { a: [0, 1], b: [0, 1], c: [0, 1] });
  let L = at(['a'], null);
  assert.deepEqual([L[0].state, L[0].builds[0].got, L[0].href, L[1].state], ['doing', null, '#/rc/build/a-build', 'locked'], 'learnt but not built: its card opens the build, the next stays locked');
  assert.equal(lockWhy(L, L[1], 'Lesson', true), 'Finish Lesson 1 and its build to unlock');
  { const K = lessonStates([{ id: 'jr-kit', title: 'Explore your kit', kitbox: true }, { id: 'a' }], new Set()); // Explore your kit gates Lesson 1
    assert.equal(K[1].state, 'locked'); assert.equal(lockWhy(K, K[1], 'Lesson', true), 'Finish Explore your kit to unlock');
    assert.equal(lessonStates(K, new Set(['jr-kit']))[1].state, 'ready'); assert.equal(lessonStates(K, new Set(['a']))[1].state, 'done'); }
  assert.equal(lockWhy(L, L[1]), 'Finish Lesson 1 (Learn + Quiz + Build) to unlock');
  L = at(['a'], 'help');
  assert.deepEqual([L[0].state, L[1].state], ['done', 'ready'], 'built with help still unlocks the next');
  L = at(['a'], 'self', [{ href: '#/l3/build/parts/l3-chassis', name: 'Chassis', got: null }]);
  assert.deepEqual([L[0].state, L[0].href, L[1].state], ['doing', '#/l3/build/parts/l3-chassis', 'locked'], 'a car lesson also waits for the chassis');
  assert.equal(lockWhy(L, L[1]), 'Finish Lesson 1 (Learn + Quiz + Chassis + Build) to unlock');
  L = at(['c'], null);
  assert.equal(L[2].state, 'done', 'a lesson finished before builds were tracked stays open'); }
console.log('build unlock ok');
