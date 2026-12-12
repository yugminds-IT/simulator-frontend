// AI & ML Chapter 1: the word reader behind "Learning from words" (it learns from the kid's examples), and the chapter's data.
import assert from 'node:assert/strict';
const { learnWords, readSentence, MSGS, NEW_MSGS, VS, FIND, VOICE, PATTERNS, ACTIONS, AI_CH1_STEPS } = await import('./ai-ch1.js');

const known = learnWords(MSGS);
assert.ok(known.h.has('great') && known.m.has('bad'), 'happy and mean words come from the labelled messages');
assert.ok(!known.h.has('i') && !known.m.has('i'), 'a word in both kinds of message tells the AI nothing');
assert.deepEqual(NEW_MSGS.map((s) => readSentence(known, s).mood), ['h', 'm', 'h', null], 'the idea messages: 2 happy, 1 mean, 1 it must be taught');
assert.equal(readSentence(known, 'You are kind').mood, 'm', '"you" was only in a mean example, so the AI gets this wrong…');
assert.equal(readSentence(learnWords([...MSGS, ['You are kind', 'h']]), 'You are kind').mood, 'h', '…until the kid teaches it');

assert.equal(VS.filter(([, s]) => s === 'n').length, 4, 'the big difference: 4 cards a side');
assert.equal(FIND.filter(([, , ai]) => ai).length, 3, 'AI or not: 3 of the 6 use AI');
assert.ok(FIND.every(([, , , why]) => why), 'every answer says why');
assert.ok(VOICE.every(([c, keys]) => keys.every((k) => c.toLowerCase().includes(k))), 'the important words are in what you say');
assert.ok(PATTERNS.every(([, opts, a]) => opts[a]), 'every pattern question has its answer');
assert.ok(ACTIONS.every(([, , , say], i) => i > 1 || say), 'the say blocks say something');
assert.deepEqual(AI_CH1_STEPS.map((s) => s.goals.length), [4, 4, 7, 7, 5, 10], 'goals per step (the quiz: 5 blanks + 5 choices)');

// Chapter 2: the practice Studio's data
const c2 = await import('./ai-ch2.js');
assert.deepEqual(c2.AI_CH2_STEPS.map((s) => s.goals.length), [4, 3, 3, 4, 2, 10], 'ch2 goals per step');
c2.MISSIONS.forEach((ms, i) => assert.deepEqual(ms.flatMap(([, , , gs]) => gs).sort(), c2.AI_CH2_STEPS[i].goals.map((_, g) => g), `ch2 step ${i + 1}: every goal belongs to one mission`));
assert.deepEqual(['Cat', ' dogs ', 'CATS', 'Class 1', 'Bird'].map(c2.kindOf), ['cat', 'dog', 'cat', null, null], 'class names the classes step accepts');
assert.ok(c2.KINDS.every(([k]) => c2.JOBS.filter(([, t]) => t === k).length === 2), 'two jobs for each of the 4 types');
assert.deepEqual(c2.TYPES.filter((t) => t[3]).map(([k]) => k), ['numbers'], 'only Numbers is "coming soon", as in the book');

// Chapter 3: training your first AI
const c3 = await import('./ai-ch3.js');
assert.deepEqual(c3.AI_CH3_STEPS.map((s) => s.goals.length), [4, 4, 3, 3, 4, 10], 'ch3 goals per step');
c3.MISSIONS.forEach((ms, i) => assert.deepEqual(ms.flatMap(([, , , gs]) => gs).sort(), c3.AI_CH3_STEPS[i].goals.map((_, g) => g), `ch3 step ${i + 1}: every goal belongs to one mission`));
assert.deepEqual([1, 3, 4, 5, 7, 9, 10, 14, 15, 20].map(c3.level), [0, 0, 0, 1, 1, 1, 2, 2, 3, 3], 'how many pictures: 1–3 poor, 5–7 basic, 10+ good, 15–20 best');
assert.equal(c3.FILES.filter(([k]) => k === 'cat').length, 10, 'the file picker has exactly 10 cats to upload');
assert.equal(new Set(c3.FILES.map(([, x]) => x)).size, c3.FILES.length, 'every picture in the file picker looks different');
assert.deepEqual(['cat', 'dog'].map((k) => c3.FEATS.filter(([, w]) => w === k).length), [3, 3], 'the book\'s 3 cat and 3 dog features');

// Chapter 4: AI blocks in the Coding Editor
const c4 = await import('./ai-ch4.js');
assert.deepEqual(c4.AI_CH4_STEPS.map((s) => s.goals.length), [4, 5, 4, 4, 5, 10], 'ch4 goals per step');
assert.ok(c4.JOBS.every(([, right, others]) => c4.BLOCKS[right] && others.every((k) => c4.BLOCKS[k] && k !== right)), 'every job has its block and two other real blocks');
assert.deepEqual(c4.SURE.map(([, pc]) => c4.isSure(pc)), [true, false, true, false], 'the book: 91% sure, 55% not sure');
assert.deepEqual(c4.GAPS.map(([, k]) => k), ['rl', 'cimg', 'cat', 'rl', 'cimg', 'dog', 'next'], 'the book\'s program: recognise image (costume image) (label) = Cat / Dog, next costume');
assert.match(c4.gapHint('r1', 'rc'), /label/, 'the confidence block gets a hint about the label');
assert.match(c4.gapHint('i2', 'bimg'), /costume/, 'the backdrop block gets a hint about the costume');
assert.ok(c4.mb('rep', 'identified class').includes('--c:#3f4a5c') && !c4.mb('rep', 'costume image', true).includes('mlg'), 'AI blocks are dark with the logo; image blocks are teal without it');
assert.deepEqual(['cat', 'dog'].map((k) => c4.PICS.filter(([x]) => x === k).length), [2, 2], 'the sprite gets 2 cat and 2 dog costumes');

// Chapter 5: good data, better AI
const c5 = await import('./ai-ch5.js');
assert.deepEqual(c5.AI_CH5_STEPS.map((s) => s.goals.length), [3, 5, 3, 4, 5, 10], 'ch5 goals per step');
assert.deepEqual(c5.TEST1.map(([, , , ok]) => ok), [false, false, false, true], 'the sister only knows the orange sitting cat');
assert.deepEqual(c5.PRED.filter(([o, yes]) => yes !== !Object.keys(o).length), [], 'the AI says Cat only for a picture exactly like its training');
assert.ok(c5.SPOT.every(([k, a, b]) => Object.keys({ ...a, ...b }).filter((x) => a[x] !== b[x]).join() === k), 'each pair differs in exactly the thing asked');
assert.deepEqual([1, 4, 5, 9, 10, 14, 15, 19, 20, 25].map(c5.lvl), [0, 0, 1, 1, 2, 2, 3, 3, 4, 4], 'the book\'s table: 1–3 weak … 20+ expert');
assert.deepEqual(c5.MISS, [1, 4, 6], 'the test: 7 of 10 right, 3 mistakes (black cats, small dog)');
assert.deepEqual(c5.PACKS.filter((x) => x[4]).reduce((s, [, k, n]) => ({ ...s, [k]: s[k] + n }), { cat: 10, dog: 10 }), { cat: 18, dog: 18 }, 'the book: 18 pictures per class after adding');
assert.deepEqual(Object.keys(c5.BAD), c5.WHY.map(([k]) => k), 'one bad example per problem');
assert.deepEqual(c5.STUDY.map(([, s]) => s).sort(), [0, 1, 2], 'each student once');

// Chapter 6: multi-class
const c6 = await import('./ai-ch6.js');
assert.deepEqual(c6.AI_CH6_STEPS.map((s) => s.goals.length), [4, 3, 2, 5, 10], 'ch6 goals per step');
assert.deepEqual(c6.PICKS.map(([, s]) => c6.winner(s)), [0, 2, 1, 0], 'the book: Apple 89.2%, Orange 52.1%, … the pale orange gets Apple');
assert.ok([...c6.PICKS, ...c6.TRICKY].every(([, s]) => Math.abs(s.reduce((a, b) => a + b) - 100) < 0.2), 'every set of scores adds up to 100%');
assert.ok(c6.PIZZA.every(([sl, miss, opts]) => sl.reduce((a, b) => a + b) === 100 && opts.includes(sl[miss])), 'each pizza is 100% and has its answer');
assert.deepEqual([100, 90, 89, 75, 74, 60, 59, 40, 39, 0].map(c6.guideRow), [0, 0, 1, 1, 2, 2, 3, 3, 4, 4], 'the book\'s confidence guide');
assert.ok(c6.balanced([20, 15, 15]) && !c6.balanced([20, 10, 10]), 'balanced: a similar number of pictures');
assert.deepEqual(Object.values(c6.BOWLS), [[168, -125], [4, -125], [-148, -125]], 'the book\'s bowl table');
assert.deepEqual(c6.GAPS6.filter(([g]) => g[0] === 'x').map(([, x], i) => +x === c6.BOWLS[c6.FRUITS[i]][0]), [true, true, true], 'each fruit glides to its bowl\'s x');
assert.match(c6.gapHint6('x1', '-125'), /y/, '-125 gets a hint about y'); assert.match(c6.gapHint6('x1', '4'), /Banana/, 'a wrong x names whose bowl it is');
assert.equal(c6.norm(' Apples '), 'apple', 'class names: case, spaces and plurals do not matter');

// Chapter 7: faces and expressions
const c7 = await import('./ai-ch7.js');
assert.deepEqual(c7.AI_CH7_STEPS.map((s) => s.goals.length), [2, 4, 3, 2, 10], 'ch7 goals per step');
assert.deepEqual(c7.BUILD.map(([, , z]) => z), ['top', 'middle', 'bottom'], 'the book: eyes at the top, nose in the middle, mouth at the bottom');
assert.ok(c7.SCAN.every(([, isFace, f]) => isFace === f.every(Boolean)), 'a face has the whole pattern, a non-face does not');
assert.ok(c7.isName(' happy  FACES', 'happy') && c7.isName('Sad Face', 'sad') && !c7.isName('Class 1', 'happy'), 'class names: case, spaces and plurals do not matter');
assert.deepEqual(['happy', 'sad'].map((m) => c7.SORT.filter(([, x]) => x === m).length), [4, 4], '8 new faces: 4 happy, 4 sad');
assert.equal(c7.TESTS[0][1], 81, 'the book: Happy Faces 81%');
assert.deepEqual([...c7.MATCH].sort(), [0, 1, 2, 3], 'each use matched once');
assert.deepEqual(c7.SAFE.map(([, ok]) => ok), [true, false, true, false, true, false], 'safe and unsafe choices');
assert.deepEqual(c7.PROJECTS.map(([, a]) => c7.goodToGo(a)), [true, false, false], 'all YES: good to go; any NO: stop');
const c8 = await import('./ai-ch8.js');
assert.deepEqual(c8.AI_CH8_STEPS.map((s) => s.goals.length), [2, 3, 3, 4, 10], 'ch8 goals per step');
assert.deepEqual(c8.COSTUMES.map(([, n]) => n), ['Happy Costume', 'Sad Costume'], 'the book: Happy Costume and Sad Costume');
assert.deepEqual([c8.SOUNDS.cheer[2], c8.SOUNDS.trombone[2]], ['happy_sound', 'sad_sound'], 'the book: Cheer is happy_sound, Sad trombone is sad_sound');
assert.ok(['happy', 'sad'].every((m) => c8.SWITCH.some(([, x]) => x === m)), 'the AI label switches to both costumes');
assert.deepEqual(c8.GAPS8.map(([g, k]) => (g[1] === '1') === k.startsWith('h')), Array(6).fill(true), 'happy gaps take happy blocks, sad gaps sad ones');
for (const [g, k] of c8.GAPS8) for (const w of ['hf', 'sf', 'hs', 'ss', 'hc', 'sc'].filter((x) => x !== k)) assert.ok(c8.gapHint8(g, w), `a hint for ${w} in ${g}`);
for (const [g, k] of c8.GAPS4) for (const w of ['h', 's', 'ih', 'is', 'nc'].filter((x) => x !== k)) assert.ok(c8.gapHint4(g, w), `a hint for ${w} in ${g}`);
assert.equal(c8.NEED, 10, 'the book: at least 10 images for each class');
assert.equal(new Set(c8.MIRROR.map(([m]) => m)).size, 2, 'mirror costumes: happy and sad');
const c9 = await import('./ai-ch9.js');
assert.deepEqual(c9.AI_CH9_STEPS.map((s) => s.goals.length), [2, 3, 2, 4, 10], 'ch9 goals per step');
assert.deepEqual([c9.accuracy(8, 10), c9.accuracy(9, 10), c9.accuracy(5, 10), c9.accuracy(7, 10)], [80, 90, 50, 70], 'the book: accuracy = correct ÷ total × 100');
assert.equal(c9.SHEET.filter(([s, a]) => s === a).length, 7, 'the book: 7 correct and 3 wrong');
assert.equal(c9.mostWrong(c9.SHEET), 'banana', 'the book: the AI is confused about banana the most');
assert.equal(c9.PATTERN[0][2].toLowerCase(), c9.mostWrong(c9.SHEET), 'the pattern answer matches the sheet');
assert.deepEqual([true, false].map((g) => c9.TESTPICS.filter(([, x]) => x === g).length), [4, 4], '4 good and 4 bad test pictures');
assert.equal(c9.said(c9.READ[0][2]), 'Dog', 'the highest % wins');
assert.equal(c9.said(c9.WRONG), 'Orange', 'the book: apples, but the AI said Orange');
assert.ok(c9.CALC.every(([c], k) => c9.accOpts(c, k).filter((o) => o === `${c9.accuracy(c, 10)}%`).length === 1 && new Set(c9.accOpts(c, k)).size === 3), 'accuracy options: 3 different, one right');
assert.deepEqual([true, false].map((g) => c9.VS.filter(([, x]) => x === g).length), [4, 4], 'confidence vs accuracy: 4 each');
assert.deepEqual(c9.CMDS.map((k) => c9.REACT[k][0]), ['c', 'b', 'a'], 'the book: Sit panther-c, Stay panther-b, Come panther-a');
for (const [g, k] of c9.GAPS9) for (const w of ['sit', 'stay', 'come', 'pa', 'pb', 'pc', 'nb', 'nc'].filter((x) => x !== k)) assert.ok(c9.gapHint9(g, w), `a hint for ${w} in ${g}`);
const c10 = await import('./ai-ch10.js');
assert.deepEqual(c10.AI_CH10_STEPS.map((s) => s.goals.length), [2, 3, 3, 2, 10], 'ch10 goals per step');
assert.equal(c10.MAP.reduce((a, [, , p]) => a + p.length, 0), 68, 'the book: around 68 facial landmark points');
assert.ok(c10.SEARCHES.every((q) => c10.PHOTOS.some(([, t]) => t.includes(q))), 'every search finds a photo');
assert.deepEqual(c10.GROUPS.map(([g]) => c10.ALBUMS.filter(([, x]) => x === g).length), [2, 2, 2, 2], '2 albums per group');
assert.ok(c10.ITEMS.every(([, , at]) => c10.SPOTS.some(([k]) => k === at)), 'every filter item has its spot');
assert.ok([''].concat(Object.values(c10.NEXT).flat()).every((w) => c10.suggest(w).length === 3), '3 word suggestions always');
assert.deepEqual(c10.feed({ cats: 2 }).filter((k) => k === 'cats').length, 3, 'liked twice: 3 of 4 videos');
assert.deepEqual(new Set(c10.feed({})).size, 4, 'no likes: 4 different topics');
assert.deepEqual(c10.KINDS.map(([k]) => c10.FEATURES.filter(([, x]) => x === k).length), [2, 2, 2, 2], '2 features per kind of AI');
assert.deepEqual([...c10.HELP_ORDER].sort(), [0, 1, 2, 3, 4], 'every way AI helps is asked once');
console.log('ai.test: ok');
