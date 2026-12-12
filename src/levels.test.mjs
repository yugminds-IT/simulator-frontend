// Every ready book project must resolve to a full lesson record; Level 1 uses only its own lessons.
import assert from 'node:assert/strict';
import { LEVELS, levelLessons } from './levels.js';

for (const l of LEVELS) {
  const ls = levelLessons(l.n);
  assert.equal(ls.length, l.projects.filter((p) => p.lesson).length);
  for (const x of ls) assert.ok(x.id && x.heading && (x.blocks?.loop.length || x.blocks?.setup.length) && (x.kit.length || x.chassis), `level ${l.n}: ${x.cardTitle} is incomplete`);
}
assert.deepEqual(levelLessons(1).map((x) => x.id), ['l1-blink', 'l1-chase', 'l1-doorbell', 'l1-button-led']);
console.log('levels ok');
assert.deepEqual(levelLessons(2).map((x) => x.id), ['l2-night-light', 'l2-light-display', 'l2-hand-wave', 'l2-smart-traffic']);
assert.deepEqual(levelLessons(3).map((x) => x.id), ['l3-pattern', 'l3-manual', 'l3-distance-alarm', 'l3-obstacle', 'l3-line']);
console.log('levels 1–3 ok');

// every book lesson ends with a quiz (Learn → Quiz → the next lesson unlocks): 3+ questions, the answer is one of the options
{ const { TE_QUIZ } = await import('./te-quiz.js'), { allLessons } = await import('./levels.js');
  for (const l of allLessons()) {
    const Q = TE_QUIZ[l.id];
    assert.ok(Q?.length >= 3, `${l.id} has a quiz`);
    Q.forEach((x, i) => assert.ok(x.q && x.why && x.opts.length >= 2 && x.opts[x.a] !== undefined, `${l.id} question ${i + 1}`));
  }
  assert.deepEqual(Object.keys(TE_QUIZ).sort(), allLessons().map((l) => l.id).sort(), 'no quiz without a lesson'); }
console.log('book quizzes ok');
