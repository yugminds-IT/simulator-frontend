// The AI & ML book (Level 1): its chapters in book order and its lessons page (#/aiml). Chapters are built one at a time;
// the ones still to come are listed under the lessons, from the book's table of contents.
import { lessonStates, renderLessonIndex } from './lesson-index.js';
import { stepsDone } from './scratch-chapter.js';
import { head } from './levels.js';
import { AI_CH2_ID, AI_CH2_STEPS } from './ai-ch2.js';
import { AI_CH3_ID, AI_CH3_STEPS } from './ai-ch3.js';
import { AI_CH4_ID, AI_CH4_STEPS } from './ai-ch4.js';
import { AI_CH5_ID, AI_CH5_STEPS } from './ai-ch5.js';
import { AI_CH6_ID, AI_CH6_STEPS } from './ai-ch6.js';
import { AI_CH7_ID, AI_CH7_STEPS } from './ai-ch7.js';
import { AI_CH8_ID, AI_CH8_STEPS } from './ai-ch8.js';
import { AI_CH9_ID, AI_CH9_STEPS } from './ai-ch9.js';
import { AI_CH10_ID, AI_CH10_STEPS } from './ai-ch10.js';
import { AI_CH1_ID, AI_CH1_STEPS } from './ai-ch1.js';

export const AI_ART = '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M14 18l18 6 18-8M14 18l18 22 18-24M14 46l18-6 18 10M14 46l18-22M32 24v16M50 16l0 34"/><circle cx="14" cy="18" r="4"/><circle cx="14" cy="46" r="4"/><circle cx="32" cy="24" r="4"/><circle cx="32" cy="40" r="4"/><circle cx="50" cy="16" r="4"/><circle cx="50" cy="50" r="4"/></svg>';
/** the chapters built so far: [{ id, href, title, sub, steps, key (where its goals are saved) }] */
const BUILT = [{ id: AI_CH1_ID, href: '#/aiml/ch1', title: 'What is AI?', steps: AI_CH1_STEPS, key: 'ai1:v2',
  sub: 'AI in daily life, normal programs vs AI programs, how a computer learns, and AI that controls your sprites' },
{ id: AI_CH2_ID, href: '#/aiml/ch2', title: 'Meet RoboCoders Studio', steps: AI_CH2_STEPS, key: 'ai2:goals',
  sub: 'Open the Studio, create your first AI project, Train → Test → Use, and the 4 types of AI' },
{ id: AI_CH3_ID, href: '#/aiml/ch3', title: 'Training Your First AI', steps: AI_CH3_STEPS, key: 'ai3:goals',
  sub: 'Labels, uploading and webcam pictures, Train Model, and what happens inside the AI while it trains' },
{ id: AI_CH4_ID, href: '#/aiml/ch4', title: 'Bringing AI into RoboCoders Studio', steps: AI_CH4_STEPS, key: 'ai4:goals',
  sub: 'Export Model, the AI blocks, two ways to use AI, and a program that names cats and dogs' },
{ id: AI_CH5_ID, href: '#/aiml/ch5', title: 'Good Data, Better AI', steps: AI_CH5_STEPS, key: 'ai5:goals',
  sub: 'Why an AI needs many different pictures, badly trained AIs, and re-training to fix mistakes' },
{ id: AI_CH6_ID, href: '#/aiml/ch6', title: 'Multi-Class Image Recognition', steps: AI_CH6_STEPS, key: 'ai6:goals',
  sub: 'Three classes, balanced pictures, the highest score wins, the confidence guide, and a Fruit Sorter Game' },
{ id: AI_CH7_ID, href: '#/aiml/ch7', title: 'AI for Faces and Expressions', steps: AI_CH7_STEPS, key: 'ai7:goals',
  sub: 'The face pattern, a Happy or Sad AI, smile cameras and filters, and being kind and safe with face data' },
{ id: AI_CH8_ID, href: '#/aiml/ch8', title: 'AI That Triggers Animations', steps: AI_CH8_STEPS, key: 'ai8:goals',
  sub: 'The AI label switches costumes and starts sounds, then the AI Mood Mirror project' },
{ id: AI_CH9_ID, href: '#/aiml/ch9', title: 'Testing Your AI', steps: AI_CH9_STEPS, key: 'ai9:goals',
  sub: 'Fair test pictures, a score sheet, fixing mistakes, accuracy vs confidence, and the Interactive Pet Trainer' },
{ id: AI_CH10_ID, href: '#/aiml/ch10', title: 'Real-World AI Around You', steps: AI_CH10_STEPS, key: 'ai10:goals',
  sub: 'How photo apps group pictures, how face filters work, and spotting AI in apps, homes and the world' }];
/** the rest of the book's table of contents, still to be built */

export const aiList = () => BUILT.map(({ id, href, title }) => ({ id, href, title }));
export const aiIds = BUILT.map((x) => x.id);
/** store → { id: [Learn steps done, Learn steps, first Learn step still to do] } (the same sums as the Scratch lessons) */
export const aiLearn = (store) => Object.fromEntries(BUILT.map((x) => {
  const d = stepsDone(x.steps, store.get(x.key, {})).slice(0, -1);
  return [x.id, [d.filter(Boolean).length, d.length, x.steps[d.indexOf(false)]?.name]];
}));
export const aiStates = (done, learn) => lessonStates(aiList(), done, learn);

/** #/aiml: the book's lessons. p: { done, store, staff } */
export function renderAiHome(el, p) {
  const list = aiStates(p.done, aiLearn(p.store)).map((x) => ({ ...x, sub: BUILT.find((b) => b.id === x.id).sub, art: `<span class="sc-thumb ai-thumb">${AI_ART}</span>` }));
  renderLessonIndex(el, { cls: 'ai-page', head: head('<a class="pill ghost" href="#/ai">All books</a>'), art: `<div class="ai-hero">${AI_ART}</div>`, title: 'AI & ML', list, staff: p.staff,
    lede: 'Teach a computer with your own examples, then use it to control your sprites. Lessons open one by one: do the Learn steps, pass the quiz, and the next lesson unlocks.' });
}
