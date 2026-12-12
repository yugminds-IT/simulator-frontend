// AI & ML · Chapter 10 of the Robo Coders book, "Real-World AI Around You": how a photo app groups your pictures
// (who, where, when, what's happening), how face filters work (detect, 68 points, place, track, update), and spotting AI
// in everyday apps: predictive text, "For You" feeds, smart homes, and AI helping the world.
import { IC, quizGoals } from './scratch-chapter.js';
import { svg, cat, dog, btn, aiChapter } from './ai-common.js';
import { person } from './ai-ch7.js';
import { sfx } from './sfx.js';

export const AI_CH10_ID = 'ai-ch10';

// --- step 1: the photo app groups and searches your pictures ---
const BEACH = (sky = '#7dd3fc') => svg(`<rect x="4" y="6" width="56" height="52" rx="4" fill="${sky}" stroke="none"/><circle cx="46" cy="18" r="6" fill="#fde047" stroke="none"/><path d="M4 36h56v10H4z" fill="#0ea5e9" stroke="none"/><path d="M4 46h56v8a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4z" fill="#fcd34d" stroke="none"/>`);
const CAKE = svg('<rect x="14" y="32" width="36" height="20" rx="3" fill="#f9a8d4"/><path d="M14 40h36" stroke="#fff"/><path d="M24 32v-8M32 32v-8M40 32v-8"/><path d="M24 20v-2M32 20v-2M40 20v-2" stroke="#f97316" stroke-width="4"/>');
const MOUNT = svg('<rect x="4" y="6" width="56" height="52" rx="4" fill="#e0f2fe" stroke="none"/><path d="M4 54l18-28 12 16 8-10 18 22z" fill="#64748b"/><path d="M22 26l5 8-5-2-5 2z" fill="#fff"/>');
const CITY = svg('<rect x="4" y="6" width="56" height="52" rx="4" fill="#c7d2fe" stroke="none"/><path d="M8 58V30h12v28M22 58V18h14v40M38 58V34h18v24" fill="#475569"/><path d="M26 24h2M30 24h2M26 30h2M30 30h2M42 40h2M48 40h2" stroke="#fde047"/>');
/** the gallery: [picture, what the AI found] */
export const PHOTOS = [[dog(), ['dog']], [BEACH(), ['beach']], [CAKE, ['birthday']], [person(3), ['birthday', 'people']], [MOUNT, ['mountains']],
  [cat('#fb923c'), ['cat']], [BEACH('#fdba74'), ['beach']], [dog('#1f2937', '#111827'), ['dog']], [CITY, ['city']]];
export const SEARCHES = ['dog', 'beach', 'birthday'];
export const GROUPS = [['who', 'Who is in them?'], ['where', 'Where were they taken?'], ['when', 'When were they taken?'], ['what', 'What\'s happening?']];
/** [album, its group] */
export const ALBUMS = [['Mia', 'who'], ['Goa beach', 'where'], ['12 June', 'when'], ['Birthday party', 'what'], ['Grandpa', 'who'], ['Last winter', 'when'], ['Hiking trip', 'what'], ['The mountains', 'where']];

// --- step 2: how face filters work ---
/** n points on an ellipse, from angle a0 to a1 */
const ell = (cx, cy, rx, ry, n, a0 = 0, a1 = 2 * Math.PI) => { const full = a1 - a0 > 6.28; return Array.from({ length: n }, (_, i) => { const t = a0 + ((a1 - a0) * i) / (full ? n : n - 1); return [cx + rx * Math.cos(t), cy + ry * Math.sin(t)]; }); };
/** the 68 facial landmark points (the book: around 68): [key, name, points] */
export const MAP = [['jaw', 'Jawline and chin', ell(50, 58, 30, 36, 17, 0.08, Math.PI - 0.08)], ['brows', 'Eyebrows', [...ell(38, 47, 8, 3, 5, Math.PI + 0.3, 2 * Math.PI - 0.3), ...ell(62, 47, 8, 3, 5, Math.PI + 0.3, 2 * Math.PI - 0.3)]],
  ['nose', 'Nose (tip and bridge)', [[50, 54], [50, 58], [50, 62], [50, 66], [44, 70], [47, 71], [50, 72], [53, 71], [56, 70]]], ['eyes', 'Eyes', [...ell(38, 55, 5, 2.5, 6), ...ell(62, 55, 5, 2.5, 6)]],
  ['mouth', 'Mouth corners and lips', [...ell(50, 82, 11, 5, 12), ...ell(50, 82, 6, 2, 8)]]];
const FACE = (smile) => `<ellipse cx="50" cy="58" rx="30" ry="36" fill="#f1c27d"/><path d="M20 52c-2-28 14-36 30-36s32 8 30 36c-6-12-18-16-30-16s-24 4-30 16z" fill="#3b2716"/>
  <circle cx="38" cy="55" r="2.6" fill="#0a1f4d" stroke="none"/><circle cx="62" cy="55" r="2.6" fill="#0a1f4d" stroke="none"/><path d="M50 58v10h-4" fill="none"/><path d="M40 82q10 ${smile ? 9 : 2} 20 0" fill="none"/>`;
/** filter items: [key, name, where it goes (MAP key), its drawing] (the book: ears above the eyebrows, whiskers near the nose, nose effects on the tip) */
export const ITEMS = [['ears', 'Cat ears', 'brows', '<path d="M24 36l4-24 14 14zM76 36l-4-24-14 14z" fill="#fb923c"/><path d="M29 30l2-11 6 7zM71 30l-2-11-6 7z" fill="#f9a8d4" stroke="none"/>'],
  ['whiskers', 'Whiskers', 'nose', '<path d="M40 72l-18-4M40 75l-18 2M60 72l18-4M60 75l18 2" fill="none"/>'], ['nose', 'A pink cat nose', 'tip', '<path d="M45 69h10l-5 6z" fill="#ec4899"/>']];
export const SPOTS = [['brows', 'Above the eyebrow points'], ['nose', 'Near the nose points'], ['tip', 'Locked to the nose tip'], ['jaw', 'On the jawline']];
const MOVES = [['turn', 'Turn your head', 'the filter turns with you'], ['smile', 'Smile', 'the effects adjust naturally'], ['nod', 'Nod', 'everything stays aligned']];

// --- step 3: AI in your apps ---
/** predictive text: a word → the 3 words most likely to come next */
export const NEXT = { '': ['I', 'Good', 'Can'], I: ['am', 'love', 'like'], am: ['happy', 'going', 'learning'], love: ['robots', 'pizza', 'coding'], like: ['cats', 'football', 'games'],
  Good: ['morning', 'night', 'job'], Can: ['we', 'you', 'I'], we: ['play', 'go', 'code'], you: ['help', 'play', 'come'], going: ['home', 'to', 'out'], learning: ['AI', 'robots', 'coding'], to: ['school', 'the', 'play'], play: ['football', 'games', 'outside'] };
export const suggest = (w) => NEXT[w] || ['and', 'today', 'everyone'];
const BALL = svg('<circle cx="32" cy="32" r="20" fill="#fff"/><path d="M32 22l8 6-3 10H27l-3-10z" fill="#0a1f4d"/>');
const ROCKET = svg('<path d="M32 8c10 8 12 22 8 34H24c-4-12-2-26 8-34z" fill="#e2e8f0"/><circle cx="32" cy="26" r="5" fill="#38bdf8"/><path d="M24 42l-6 10 10-4M40 42l6 10-10-4" fill="#ef4444"/><path d="M28 48l4 10 4-10" fill="#f97316"/>');
export const TOPICS = { cats: ['Funny cats', cat('#fb923c')], football: ['Football goals', BALL], space: ['Space rockets', ROCKET], dogs: ['Clever dogs', dog()] };
/** the feed: 4 videos. Once you like one topic twice, 3 of the 4 are that topic */
export const feed = (likes) => {
  const order = Object.keys(TOPICS).sort((a, b) => (likes[b] || 0) - (likes[a] || 0)), top = order[0];
  return (likes[top] || 0) >= 2 ? [top, top, order[1], top] : order;
};
/** [feature, kind of AI] (the book's lists) */
export const KINDS = [['image', 'Image AI'], ['voice', 'Voice AI'], ['text', 'Text AI'], ['habits', 'Learns your habits']];
export const FEATURES = [['Face unlock', 'image'], ['"Hey Siri" voice assistant', 'voice'], ['Predictive text', 'text'], ['"Recommended for you" videos', 'habits'], ['Doorbell that detects people', 'image'],
  ['Spell check and grammar correction', 'text'], ['Smart speaker obeying commands', 'voice'], ['Game difficulty that adjusts to your skill', 'habits']];

// --- step 4: smart homes and AI helping the world ---
const DEV = { tv: '<rect x="8" y="14" width="48" height="30" rx="3" fill="#1e293b"/><path d="M24 52h16M32 44v8"/>', speaker: '<rect x="20" y="10" width="24" height="44" rx="10" fill="#334155"/><circle cx="32" cy="38" r="7" fill="#64748b"/><circle cx="32" cy="20" r="3" fill="#22d3ee" stroke="none"/>',
  door: '<rect x="20" y="8" width="24" height="48" rx="6" fill="#e2e8f0"/><circle cx="32" cy="22" r="6" fill="#1e293b"/><circle cx="32" cy="42" r="5" fill="#38bdf8"/>', vacuum: '<circle cx="32" cy="36" r="18" fill="#334155"/><circle cx="32" cy="36" r="6" fill="#22d3ee"/>',
  thermo: '<circle cx="32" cy="32" r="20" fill="#fff"/><path d="M32 18v14l8 6" fill="none" stroke="#f97316"/>' };
/** [device, name, what its AI does] (the book's smart home list) */
export const HOME = [['tv', 'Smart TV', 'Suggests content you may like: "Because you watched cartoons…"'], ['speaker', 'Smart speaker', 'Understands voice commands: "Turn on the lights!"'],
  ['door', 'Doorbell', 'Detects people using image AI: "A person is at the door!"'], ['vacuum', 'Robot vacuum', 'Maps the room and plans its cleaning route.'], ['thermo', 'Thermostat', 'Adjusts the temperature automatically: 24° → 22°.']];
/** [who, what AI does there] (the book: AI helping the world) */
export const HELP = [['Hospitals', 'Scans X-rays and detects diseases early.'], ['Weather systems', 'Predicts storms and disasters.'], ['Farming', 'Detects plant diseases from images.'],
  ['Ocean science', 'Tracks animals and ecosystems.'], ['Self-driving cars', 'Detects roads, lanes and obstacles.']];
export const HELP_ORDER = [2, 0, 4, 1, 3];

// the quiz: the book's worksheet
const QUIZ = [
  { title: 'Fill in the blanks', kind: 'blank', qs: [
    { q: 'Google Photos uses AI to automatically group your pictures by who is in them, where, when, and what ___ is happening.', a: 'event' },
    { q: 'Face filters work by detecting your face and turning it into a ___ of key points.', a: 'map' },
    { q: 'Netflix uses AI to ___ shows based on your viewing habits.', a: 'suggest' },
    { q: 'In video games, the game ___ adjusts automatically based on your skill level.', a: 'difficulty' },
    { q: 'Hospitals use AI to scan ___ and detect diseases early.', a: 'X-rays' }] },
  { title: 'Choose the correct answer', kind: 'mcq', qs: [
    { q: 'Google Photos groups your pictures without you telling it what to do because it uses:', opts: ['GPS only', 'AI and image recognition', 'The file names of photos', 'The date only'], a: 1, why: 'It figures it out on its own.' },
    { q: 'Approximately how many facial landmark points does AI mark when applying a face filter?', opts: ['10', '68', '200', '5'], a: 1, why: 'Around 68: the face map.' },
    { q: 'Which app uses AI to create a \'For You\' feed based on every scroll and watch?', opts: ['Google Maps', 'Calculator', 'TikTok / Instagram', 'Weather app'], a: 2, why: 'It learns from what you watch.' },
    { q: 'Smart doorbells use which type of AI?', opts: ['Text AI', 'Number AI', 'Image AI to detect people', 'Sound AI'], a: 2, why: 'The camera sees who is there.' },
    { q: 'Which of the following is an example of AI helping the world?', opts: ['Playing music louder', 'Farming: detecting plant diseases from images', 'Sorting books alphabetically', 'Turning off lights'], a: 1, why: 'AI spots sick plants early.' }] },
];
export const AI_CH10_STEPS = [
  { name: 'Photo grouping', hint: 'Search your photos, then sort the albums', goals: ['Search 3 things', 'Sort 8 albums'], ic: 'M3 5h18v14H3zM3 15l5-5 4 4 3-3 6 6M15 9h.01' },
  { name: 'Face filters', hint: 'Detect, map 68 points, place, track', goals: ['Detect and map 68 points', 'Place 3 filter items', 'Turn, smile and nod'], ic: 'M12 3a8 9 0 1 0 0 18 8 9 0 1 0 0-18zM9 10h.01M15 10h.01M9 15c2 1.5 4 1.5 6 0M5 4l2 4M19 4l-2 4' },
  { name: 'AI in your apps', hint: 'Predictive text, a For You feed, kinds of AI', goals: ['Write a 4-word message', 'Train your For You feed', 'Sort 8 AI features'], ic: 'M7 3h10v18H7zM11 18h2' },
  { name: 'AI everywhere', hint: 'A smart home, and AI helping the world', goals: ['Try 5 smart home devices', 'Match 5 ways AI helps'], ic: 'M3 11l9-7 9 7v9H3zM10 20v-6h4v6' },
  { name: 'Quiz', hint: 'Fill in the blanks, then choose the correct answers', goals: quizGoals(QUIZ), ic: IC.quiz },
];

const big = (t) => `<p class="ai-big"><b>Big idea</b>${t}</p>`;
const LEARN = [
  `<h2>How does a photo app group your pictures?</h2><p><b>Google Photos</b> is an AI-powered photo app. It backs up, organises and searches your photos. It uses <b>image recognition</b> to find people, objects, places and events.</p>
    <p>It groups ALL your photos by:</p><ul class="feat">${GROUPS.map(([k, q]) => `<li>${q} (${{ who: 'people', where: 'places', when: 'dates', what: 'events' }[k]})</li>`).join('')}</ul>
    ${big('You never told it what to do: it figured it out on its own, using AI.')}<h4>In this chapter you will learn</h4><ul class="feat"><li>How a photo app groups your pictures</li><li>How a phone unlocks with your face</li><li>How video calls add cat ears or bunny filters</li><li>Spotting AI in everyday apps</li></ul>`,
  `<h2>How face filters work</h2><ol class="ai-steps"><li><b>Detect your face:</b> the camera scans each frame and finds your face.</li><li><b>Map facial points:</b> AI marks around 68 points: eyes, nose, mouth, jawline and chin. This is a <b>face map</b>.</li>
    <li><b>Place filter items:</b> cat ears above the eyebrow points, whiskers near the nose points, nose effects locked to the nose tip.</li><li><b>Track movement:</b> turn, smile or nod, and the filter moves with you.</li>
    <li><b>Update instantly:</b> this repeats many times per second, so the filter looks smooth and real.</li></ol><p>Face unlock uses the same idea: image recognition AI checks your face map.</p>
    ${big('Snapchat lenses, Instagram effects, beauty cameras and Zoom backgrounds all use this.')}`,
  `<h2>Spotting AI in everyday apps</h2><p>AI is already everywhere: you just need to know where to look.</p><ul class="feat"><li><span><b>Your phone:</b> face unlock, voice assistants, predictive text, photo grouping, spam filters, screen time reports.</span></li>
    <li><span><b>Music and video:</b> "Recommended for you", Netflix suggestions, "For You" feeds that learn from every scroll and watch.</span></li><li><span><b>Video games:</b> enemy AI, smart NPCs, difficulty that adjusts to your skill, cheat detection.</span></li>
    <li><span><b>School:</b> spell check, translation, learning apps that adapt, search engines.</span></li></ul>${big('AI learns from what you do, then predicts what you want next.')}`,
  `<h2>Smart homes and AI helping the world</h2><ul class="feat">${HOME.map(([, n, w]) => `<li><span><b>${n}:</b> ${w.split(':')[0]}</span></li>`).join('')}</ul><h4>AI helping the world</h4>
    <ul class="feat">${HELP.map(([n, w]) => `<li><span><b>${n}:</b> ${w.toLowerCase()}</span></li>`).join('')}</ul>${big('AI helps doctors, farmers, scientists and drivers every day.')}`,
  '<h2>Quick quiz</h2><p>The worksheet: fill in the blanks, then choose the correct answers. Get them all right to finish the chapter and earn 100 XP.</p>',
];
const REAL = [
  'With a grown-up, open a photo app and search "dog" or "beach". Did it find the pictures without you labelling them?',
  'Try a face filter with a grown-up. Turn, smile and nod: does the filter follow every move?',
  'Look at your keyboard\'s word suggestions while you type a message. Can you write a whole sentence with them?',
  'Walk around your home: which devices might use AI? Draw a map of your "smart home".',
  null,
];
const WORDS = [['Image recognition', 'AI that finds people, objects and places in pictures'], ['Face map', 'Around 68 points on your face'], ['Landmark', 'A key point, like the tip of your nose'], ['Filter', 'An effect attached to your face map'],
  ['Track', 'Follow your face as it moves'], ['Predictive text', 'Suggests your next word'], ['Recommendation', 'AI suggesting what you might like'], ['NPC', 'A non-player character in a game'],
  ['Smart home', 'Devices that use AI to help at home'], ['Spam filter', 'AI that hides unwanted messages']];

const MISSIONS = [
  [['search', 'Search', 'You never labelled these photos! Search for <b>dog</b>, <b>beach</b> and <b>birthday</b>: the AI finds them.', [0], 'image recognition finds what is IN each photo, so you can search without labels.'],
    ['groups', 'Albums', 'The AI made these albums by itself. Which question does each one answer?', [1], 'photos are grouped by who, where, when and what\'s happening.']],
  [['detect', 'Detect and map', 'Step 1: scan the frame to <b>detect</b> the face. Step 2: <b>map</b> the facial points.', [0], 'the AI marks around 68 points: a face map!'],
    ['place', 'Place items', 'Step 3: where does each filter item go on the face map?', [1], 'cat ears above the eyebrows, whiskers near the nose, nose effects on the nose tip.'],
    ['track', 'Track', 'Step 4: move! Turn, smile and nod. Does the filter follow?', [2], 'the face map is found again many times per second, so the filter moves with you.']],
  [['type', 'Predictive text', 'Tap the suggested words to write a message. The AI predicts your next word!', [0], 'predictive text guesses the next word from patterns in lots of sentences.'],
    ['foryou', 'For You', 'Like the videos you enjoy. Watch the feed learn what you like!', [1], 'a "For You" feed learns from every like, scroll and watch.'],
    ['kind', 'Which AI?', 'Which kind of AI is this?', [2], 'image AI sees, voice AI listens, text AI reads and writes, and some AI learns your habits.']],
  [['home', 'Smart home', 'Tap each device to see its AI at work!', [0], 'smart homes use AI to see, listen, map rooms and save energy.'],
    ['world', 'Helping the world', 'Where does AI do this?', [1], 'AI helps hospitals, weather forecasts, farms, oceans and cars.']],
];

// --- markup ---
const fbp = '<p class="ch-fb" aria-live="polite"></p>';
const ACTS = [{
  search: `<div class="c10-gal"><div class="c10-bar"><span class="c10-q">Search your photos</span><div class="acts c10-chips">${SEARCHES.map((s) => btn(`data-q="${s}"`, s, '')).join('')}</div></div><div class="c10-grid">${PHOTOS.map(([art], j) => `<span data-ph="${j}">${art}</span>`).join('')}</div></div>${fbp}`,
  groups: `<div class="c10-alb"><p class="c10-name"></p><p class="ai-n"></p><div class="acts c10-gb">${GROUPS.map(([k, q]) => btn(`data-grp="${k}"`, q, '')).join('')}</div></div>${fbp}`,
}, {
  detect: `<div class="c10-ff"><span class="c10-face"></span><div class="c10-side"><p class="c10-cnt"></p><div class="acts c10-db">${btn('data-scan', 'Scan the frame', 'amber')}</div><div class="acts c10-mb">${MAP.map(([k, n]) => btn(`data-map="${k}"`, n, '')).join('')}</div></div></div>${fbp}`,
  place: `<div class="c10-ff"><span class="c10-face"></span><div class="c10-side"><p class="ml-job"></p><p class="ai-n"></p><div class="acts c10-pb">${SPOTS.map(([k, n]) => btn(`data-at="${k}"`, n, '')).join('')}</div></div></div>${fbp}`,
  track: `<div class="c10-ff"><span class="c10-face"></span><div class="c10-side"><p class="c10-fps">Finding the face map again: <b>30</b> times every second</p><div class="acts c10-tb">${MOVES.map(([k, n]) => btn(`data-mv="${k}"`, n, '')).join('')}</div></div></div>${fbp}`,
}, {
  type: `<div class="c10-phone"><p class="c10-msg"></p><div class="c10-sug"></div><button type="button" class="pill ghost c10-clr" data-clear>Clear</button></div>${fbp}`,
  foryou: `<div class="c10-fy"><p class="c10-rec"></p><div class="c10-feed"></div></div>${fbp}`,
  kind: `<div class="c10-alb"><p class="c10-name"></p><p class="ai-n"></p><div class="acts c10-kb">${KINDS.map(([k, n]) => btn(`data-kind="${k}"`, n, '')).join('')}</div></div>${fbp}`,
}, {
  home: `<div class="c10-home"><div class="c10-room">${HOME.map(([k, n]) => `<button type="button" class="c10-dev c10-${k}" data-dev="${k}" aria-label="${n}">${svg(DEV[k])}</button>`).join('')}<span class="c10-path"></span></div><div class="c10-info"><b></b><p>Tap a device!</p></div></div>${fbp}`,
  world: `<div class="c10-alb"><p class="c10-name"></p><p class="ai-n"></p><div class="acts c10-hb">${HELP.map(([n], i) => btn(`data-help="${i}"`, n, '')).join('')}</div></div>${fbp}`,
}];

/** #/aiml/ch10. p: { done, store, finish(id), player(), book } */
export function renderAiChapter10(el, p) {
  const dyn = {};
  const GLOW = [['.c10-chips', '.c10-gb'], [() => dyn.detect, '.c10-pb', '.c10-tb'], ['.c10-sug', '.c10-feed', '.c10-kb'], ['.c10-room', '.c10-hb']];
  const ch = aiChapter(el, p, { id: AI_CH10_ID, num: 10, title: 'Real-World AI Around You', key: 'ai10:goals', steps: AI_CH10_STEPS, learn: LEARN, real: REAL, words: WORDS, quiz: QUIZ,
    doneText: 'You found AI in photo apps, face filters, keyboards, feeds, smart homes and in the world around you. You finished the AI & ML book!',
    glow: (i, g) => { const x = GLOW[i]?.[g]; return typeof x === 'function' ? x() : x; } }, MISSIONS, ACTS);
  const { has, t, on, fb, shake, start, pane, glow } = ch;
  const dots = (m, n, all) => { m.querySelector('.ai-n').innerHTML = Array.from({ length: all }, (_, k) => `<i class="${k < n ? 'got' : k === n ? 'now' : ''}"></i>`).join(''); };
  const rounds = (m, all, g, deal, answer, sel) => {
    let k = has(...g) ? all : 0; const go = () => { dots(m, k, all); deal(k); }; go();
    on(m, sel, (b) => { if (k >= all) return; if (!answer(k, b)) { sfx.wrong(); shake(b); return; } k++; sfx.right(); go(); if (k === all) t(...g); });
  };

  // 1 · search the gallery
  { const m = pane(0, 'search'), done = new Set(has(0, 0) ? SEARCHES : []);
    on(m, '[data-q]', (b) => {
      const q = b.dataset.q, hits = PHOTOS.map(([, tags], j) => (tags.includes(q) ? j : -1)).filter((j) => j >= 0);
      m.querySelectorAll('[data-ph]').forEach((x) => x.classList.toggle('hit', hits.includes(+x.dataset.ph)));
      m.querySelectorAll('[data-q]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      done.add(q); sfx.ping(); fb(m, `Found ${hits.length} ${q} photo${hits.length > 1 ? 's' : ''}. You never labelled them: image recognition found what is in each picture!`, 'ok');
      if (done.size === SEARCHES.length && !has(0, 0)) t(0, 0);
    }); }
  { const m = pane(0, 'groups');
    rounds(m, ALBUMS.length, [0, 1], (k) => { const end = k >= ALBUMS.length; m.querySelector('.c10-name').innerHTML = end ? 'All 8 albums sorted!' : `Album: <b>${ALBUMS[k][0]}</b>`; m.querySelector('.c10-gb').hidden = end; },
      (k, b) => { const [n, g] = ALBUMS[k], ok = b.dataset.grp === g, q = GROUPS.find(([x]) => x === g)[1]; fb(m, ok ? `"${n}" answers: ${q}` : `Is "${n}" a person, a place, a date, or an event?`, ok ? 'ok' : 'no'); return ok; }, '[data-grp]'); }

  // 2 · face filters: the same face drawing in all 3 missions
  const faceSvg = ({ box = false, pts = [], items = [], smile = false }) => `<svg viewBox="0 0 100 110" aria-hidden="true"><g class="c10-fg" stroke="#0a1f4d" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round">${FACE(smile)}
    ${items.map((k) => ITEMS.find(([x]) => x === k)[3]).join('')}${pts.map((k) => MAP.find(([x]) => x === k)[2].map(([x, y]) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="1.3" fill="#22c55e" stroke="none"/>`).join('')).join('')}
    ${box ? '<rect x="14" y="14" width="72" height="84" rx="4" fill="none" stroke="#22c55e" stroke-width="1.8"/>' : ''}</g></svg>`;
  { const m = pane(1, 'detect'), pts = has(1, 0) ? MAP.map(([k]) => k) : []; let box = has(1, 0);
    const draw = () => {
      m.querySelector('.c10-face').innerHTML = faceSvg({ box, pts }); const n = MAP.filter(([k]) => pts.includes(k)).reduce((a, [, , p]) => a + p.length, 0);
      m.querySelector('.c10-cnt').innerHTML = box ? `Face found! Points mapped: <b>${n}</b>` : 'Step 1: find the face in the frame.';
      m.querySelector('.c10-db').hidden = box; m.querySelector('.c10-mb').hidden = !box;
      m.querySelectorAll('[data-map]').forEach((x) => { x.disabled = pts.includes(x.dataset.map); });
      dyn.detect = has(1, 0) ? null : box ? '.c10-mb' : '[data-scan]'; glow(1);
    };
    draw();
    on(m, '[data-scan]', () => { box = true; sfx.ping(); fb(m, 'Step 1 done: the camera scanned the frame and found the face!', 'ok'); draw(); });
    on(m, '[data-map]', (b) => {
      pts.push(b.dataset.map); sfx.right(); draw();
      const total = MAP.filter(([k]) => pts.includes(k)).reduce((a, [, , p]) => a + p.length, 0);
      if (pts.length === MAP.length) { fb(m, `${total} points: a face map the system can understand!`, 'ok'); t(1, 0); } else fb(m, `${MAP.find(([k]) => k === b.dataset.map)[1]}: mapped. ${MAP.length - pts.length} more!`, 'ok');
    }); }
  const placed = has(1, 1) ? ITEMS.map(([k]) => k) : [];
  { const m = pane(1, 'place');
    rounds(m, ITEMS.length, [1, 1], (k) => {
      const end = k >= ITEMS.length; m.querySelector('.c10-face').innerHTML = faceSvg({ pts: end ? [] : [ITEMS[k][2] === 'tip' ? 'nose' : ITEMS[k][2], 'eyes', 'brows', 'mouth'], items: placed });
      m.querySelector('.ml-job').textContent = end ? 'Your cat filter is ready!' : `Where do the ${ITEMS[k][1].toLowerCase()} go?`; m.querySelector('.c10-pb').hidden = end;
    }, (k, b) => {
      const [key, n, at] = ITEMS[k], ok = b.dataset.at === at;
      if (ok) placed.push(key);
      fb(m, ok ? `${n}: ${SPOTS.find(([x]) => x === at)[1].toLowerCase()}.` : `Think where ${n.toLowerCase()} go on a real cat!`, ok ? 'ok' : 'no'); return ok;
    }, '[data-at]'); }
  { const m = pane(1, 'track'), tried = new Set(has(1, 2) ? MOVES.map(([k]) => k) : []); let smile = false;
    const draw = (mv) => { const f = m.querySelector('.c10-face'); f.innerHTML = faceSvg({ items: ITEMS.map(([k]) => k), pts: ['eyes', 'nose', 'mouth'], smile }); f.className = `c10-face ${mv ? `c10-${mv}` : ''}`; };
    draw();
    on(m, '[data-mv]', (b) => {
      const [k, n, what] = MOVES.find(([x]) => x === b.dataset.mv); if (k === 'smile') smile = !smile;
      draw(); void m.querySelector('.c10-face').offsetWidth; draw(k === 'smile' ? '' : k); tried.add(k); sfx.move();
      fb(m, `${n} → ${what}.`, 'ok'); if (tried.size === MOVES.length && !has(1, 2)) { sfx.right(); fb(m, 'Turn, smile, nod: the filter followed every move!', 'ok'); t(1, 2); }
    }); }

  // 3 · predictive text
  { const m = pane(2, 'type'), words = has(2, 0) ? ['I', 'love', 'coding', 'today'] : [];
    const draw = () => {
      m.querySelector('.c10-msg').textContent = words.length ? `${words.join(' ')}` : 'Start typing…';
      m.querySelector('.c10-sug').innerHTML = suggest(words.at(-1) || '').map((w) => `<button type="button" data-w="${w}">${w}</button>`).join('');
    };
    draw();
    on(m, '[data-w]', (b) => { words.push(b.dataset.w); sfx.ping(); draw(); if (words.length >= 4 && !has(2, 0)) { sfx.right(); fb(m, 'A whole message, and the AI guessed every next word!', 'ok'); t(2, 0); } else fb(m, `After "${b.dataset.w}", the AI predicts these 3 words.`); });
    on(m, '[data-clear]', () => { words.length = 0; sfx.move(); draw(); }); }
  // 3 · the For You feed
  { const m = pane(2, 'foryou'), likes = {}; let n = 0;
    const draw = () => {
      const f = feed(likes), top = f[0];
      m.querySelector('.c10-rec').innerHTML = (likes[top] || 0) >= 2 ? `Recommended for you: <b>more ${TOPICS[top][0].toLowerCase()}</b>` : 'Your feed: like what you enjoy!';
      m.querySelector('.c10-feed').innerHTML = f.map((k, j) => `<div class="c10-vid"><span>${TOPICS[k][1]}</span><small>${TOPICS[k][0]} #${n + j + 1}</small><button type="button" class="pill ghost" data-like="${k}">Like</button></div>`).join('');
    };
    draw();
    on(m, '[data-like]', (b) => {
      const k = b.dataset.like; likes[k] = (likes[k] || 0) + 1; n += 4; sfx.ping(); draw();
      if (likes[k] >= 2) { fb(m, `You liked ${TOPICS[k][0].toLowerCase()} twice: now 3 of your 4 videos are ${TOPICS[k][0].toLowerCase()}!`, 'ok'); if (!has(2, 1)) t(2, 1); } else fb(m, 'Liked! The feed is learning. Like the same kind again…');
    }); }
  { const m = pane(2, 'kind');
    rounds(m, FEATURES.length, [2, 2], (k) => { const end = k >= FEATURES.length; m.querySelector('.c10-name').innerHTML = end ? 'All 8 sorted!' : `<b>${FEATURES[k][0]}</b>`; m.querySelector('.c10-kb').hidden = end; },
      (k, b) => { const [n, g] = FEATURES[k], ok = b.dataset.kind === g; fb(m, ok ? `${n}: ${KINDS.find(([x]) => x === g)[1]}.` : 'Does it see, listen, read and write, or learn what you do?', ok ? 'ok' : 'no'); return ok; }, '[data-kind]'); }

  // 4 · a smart home
  { const m = pane(3, 'home'), seen = new Set(has(3, 0) ? HOME.map(([k]) => k) : []);
    const mark = () => m.querySelectorAll('[data-dev]').forEach((x) => x.classList.toggle('seen', seen.has(x.dataset.dev)));
    mark();
    on(m, '[data-dev]', (b) => {
      const [k, n, what] = HOME.find(([x]) => x === b.dataset.dev);
      m.querySelector('.c10-info b').textContent = n; m.querySelector('.c10-info p').textContent = what;
      m.querySelectorAll('[data-dev]').forEach((x) => x.classList.remove('run')); void b.offsetWidth; b.classList.add('run');
      seen.add(k); sfx.ping(); mark();
      if (seen.size === HOME.length && !has(3, 0)) { sfx.right(); fb(m, 'Five devices, five kinds of help: that is a smart home!', 'ok'); t(3, 0); }
    }); }
  { const m = pane(3, 'world');
    rounds(m, HELP_ORDER.length, [3, 1], (k) => { const end = k >= HELP_ORDER.length; m.querySelector('.c10-name').innerHTML = end ? 'All 5 matched!' : `<b>${HELP[HELP_ORDER[k]][1]}</b>`; m.querySelectorAll('[data-help]').forEach((x) => { x.disabled = end; }); },
      (k, b) => { const i = HELP_ORDER[k], ok = +b.dataset.help === i; fb(m, ok ? `Yes: ${HELP[i][0]}!` : 'Read it again: who needs this help?', ok ? 'ok' : 'no'); return ok; }, '[data-help]'); }

  start();
  return [];
}
