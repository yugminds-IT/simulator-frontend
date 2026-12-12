// AI & ML · Chapter 1 of the Robo Coders book, "What is AI?": what AI is, AI in daily life, normal programs vs AI programs,
// how a computer learns from pictures, words and sounds, and why we build AI that controls our sprites. Same workspace as
// the Scratch chapters (scratch-chapter.js). Kids do the teaching themselves: every learning mission walks the same loop,
// Examples → Learn → Guess, with Robo the guide saying what to do. Simulations: nothing uses the camera or mic.
// Pictures are original drawings.
import { ROBOT, sb } from './scratch.js';
import { playSound } from './scratch-sound.js';
import { esc, icon, IC, quizGoals } from './scratch-chapter.js';
import { svg, cat, dog, face, ME, FRIEND, btn, loop, aiChapter } from './ai-common.js';
import { sfx, muted } from './sfx.js';

export const AI_CH1_ID = 'ai-ch1';
const SPEAKER = svg('<path d="M14 20v28c0 4 8 7 18 7s18-3 18-7V20" fill="#475569"/><ellipse cx="32" cy="20" rx="18" ry="6" fill="#334155"/><ellipse class="ai-ring" cx="32" cy="20" rx="13" ry="3.5" fill="none" stroke="#7dd3fc"/><path d="M18 33h28M18 40h28M18 47h28" stroke="#334155" stroke-width="1.5" fill="none"/>');
const HEART = svg('<path d="M32 54S10 40 10 25a11 11 0 0 1 22-3 11 11 0 0 1 22 3c0 15-22 29-22 29z" fill="#f43f5e"/>');
// face filters, drawn in the same box as the face with room above the head for ears and a crown
const FVB = '0 -24 64 88';
const FILTERS = {
  ears: ['Bunny ears', svg('<path d="M22 16c-7-10-7-36 0-38s10 26 6 38z" fill="#fff"/><path d="M42 16c7-10 7-36 0-38s-10 26-6 38z" fill="#fff"/><path d="M22 10c-3-8-3-22 0-26M42 10c3-8 3-22 0-26" stroke="#f9a8d4" fill="none"/><circle cx="32" cy="39" r="3" fill="#f9a8d4"/>', FVB)],
  glasses: ['Sunglasses', svg('<rect x="15" y="30" width="15" height="10" rx="4" fill="#0a1f4d"/><rect x="34" y="30" width="15" height="10" rx="4" fill="#0a1f4d"/><path d="M30 34h4" fill="none"/>', FVB)],
  crown: ['Crown', svg('<path d="M17 16l-3-18 10 9 8-14 8 14 10-9-3 18z" fill="#fbbf24"/><circle cx="32" cy="5" r="2.5" fill="#ef4444"/>', FVB)],
};
const ic = {
  speaker: 'M8 3h8a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM12 12a3 3 0 1 0 0 .01M12 7h.01', calc: 'M6 3h12v18H6zM9 6h6v3H9zM9 13h.01M12 13h.01M15 13h.01M9 17h.01M12 17h.01M15 17h.01',
  camera: 'M4 8h3l2-3h6l2 3h3v11H4zM12 10a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7z', bulb: 'M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z',
  mic: 'M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM5 11a7 7 0 0 0 14 0M12 18v3', clock: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3 2',
  lock: 'M5 11h14v10H5zM8 11V8a4 4 0 0 1 8 0v3', open: 'M5 11h14v10H5zM8 11V8a4 4 0 0 1 7.5-2', shot: 'M4 8h3l2-3h6l2 3h3v11H4zM12 10a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7z',
  sun: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4',
  rain: 'M7 15a4 4 0 0 1 .5-8 5 5 0 0 1 9.5 1.5A3.5 3.5 0 0 1 17 15zM8 18l-1 3M12 18l-1 3M16 18l-1 3', snow: 'M7 14a4 4 0 0 1 .5-8 5 5 0 0 1 9.5 1.5A3.5 3.5 0 0 1 17 14zM8 18h.01M12 20h.01M16 18h.01M10 22h.01M14 22h.01',
  rainbow: 'M3 18a9 9 0 0 1 18 0M6.5 18a5.5 5.5 0 0 1 11 0M10 18a2 2 0 0 1 4 0', arrow: 'M4 12h15M14 7l5 5-5 5', bell: 'M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 20a2 2 0 0 0 4 0',
  umbrella: 'M12 3a9 9 0 0 0-9 9h18a9 9 0 0 0-9-9zM12 12v7a2 2 0 0 0 4 0', lotion: 'M10 2h4v3h-4zM8 5h8l1 4v12H7V9zM10 13h4', coat: 'M8 3l4 3 4-3 4 4-2 4v10H6V11L4 7zM12 6v15',
  play: 'M7 4.5v15l13-7.5z',
};

// the quiz: the book's worksheet. A. fill in the blanks (tap the word from the bank), B. choose the correct answer
const QUIZ = [
  { title: 'Fill in the blanks', kind: 'blank', qs: [
    { q: 'AI stands for ___ Intelligence.', a: 'Artificial' },
    { q: 'When you say "Alexa, play my favourite song" and it plays the right one, that is an example of a ___ assistant.', a: 'voice' },
    { q: 'A normal program follows ___ instructions that you write.', a: 'exact' },
    { q: 'An AI program learns from ___ instead of being given every rule.', a: 'examples' },
    { q: 'Snapchat and TikTok filters that put bunny ears on your face use ___ recognition.', a: 'face' }] },
  { title: 'Choose the correct answer', kind: 'mcq', qs: [
    { q: 'What does AI stand for?', opts: ['Automated Intelligence', 'Artificial Intelligence', 'Advanced Internet', 'Amazing Invention'], a: 1, why: 'AI is short for Artificial Intelligence.' },
    { q: 'Which of the following is an example of a voice assistant?', opts: ['Google Maps', 'Snapchat filter', 'Siri on iPhone', 'Netflix'], a: 2, why: 'Siri listens to what you say and answers. That is a voice assistant.' },
    { q: 'A normal computer program gets confused when:', opts: ['It has too many rules', 'It meets a situation it has no rule for', 'It is turned on', 'It is connected to the internet'], a: 1, why: 'It only knows the rules you wrote, like rain and sun at the same time.' },
    { q: 'How does an AI program learn the difference between cats and dogs?', opts: ['A programmer writes every rule about each animal', 'It is shown thousands of pictures and finds patterns', 'It reads a dictionary', 'It is connected to Google'], a: 1, why: 'It finds the patterns itself: pointy ears, floppy ears.' },
    { q: 'What can an AI program do that a normal program cannot?', opts: ['Follow instructions', 'Run on a computer', 'Handle new situations it has never seen before', 'Play music'], a: 2, why: 'It learned from examples, so it can guess about something new.' }] },
];
export const AI_CH1_STEPS = [
  { name: 'What is AI?', hint: 'Teach the phone your face, then spot the AI', goals: ['Show the phone 3 photos of your face', 'Unlock it with your face', 'Try a friend\'s face', 'Answer "AI or not?" for 6 things'], ic: 'M9 3h6M12 3v3M5 6h14v12H5zM9 11h.01M15 11h.01M9 15h6M2 10v4M22 10v4' },
  { name: 'AI in daily life', hint: 'A voice assistant, a face filter and a smart camera', goals: ['Give the smart speaker 2 commands', 'Put a filter on the face', 'Move your head: the filter follows', 'Try all 3 smart camera tricks'], ic: ic.mic },
  { name: 'Normal vs AI programs', hint: 'Write rules yourself, then find patterns like an AI', goals: ['Write the 3 weather rules', 'Run your program', 'Find the weather with no rule', 'Find the cat pattern', 'Find the dog pattern', 'Guess a new picture', 'Sort the 8 cards'], ic: 'M3 5h8v14H3zM13 5h8v14h-8zM6 9h2M6 13h2M16 10l2 2-2 2' },
  { name: 'How a computer learns', hint: 'Teach the AI with pictures, words and sounds', goals: ['Label 6 pictures', 'Test it on a new picture', 'Label 6 messages', 'The AI reads your message', 'Teach the AI a new example', 'Record claps and snaps', 'Guess a mystery sound'], ic: 'M4 5h16v11H4zM8 20h8M12 16v4M8 10l2 2 4-4' },
  { name: 'AI and your sprites', hint: 'Code the Cat-or-Dog game, then try the Mood Mirror', goals: ['Code the sprite for a cat and a dog', 'Show the webcam a cat', 'Show the webcam a dog', 'Make a happy face', 'Make a sad face'], ic: ic.camera },
  { name: 'Quiz', hint: 'Fill in the blanks, then choose the correct answers', goals: quizGoals(QUIZ), ic: IC.quiz },
];

const big = (t) => `<p class="ai-big"><b>Big idea</b>${t}</p>`;
const OUTCOMES = ['What is AI?', 'AI in daily life', 'Difference between a normal program and an AI program', 'How a computer learns from pictures, words and sounds', 'Why this year we will build AI that uses our Scratch sprites'];
const LEARN = [
  `<h2>What is AI?</h2><p>Have you ever talked to Siri or Alexa? Or seen a phone unlock just by looking at it? That's <b>AI</b>, short for <b>Artificial Intelligence</b>.</p>
    <p>AI is when a computer is smart enough to <b>learn</b> and <b>make decisions</b> on its own.</p>${big('AI learns from examples, just like you do. Then it decides by itself.')}
    <h4>In this chapter you will learn</h4><ul class="feat">${OUTCOMES.map((o) => `<li>${o}</li>`).join('')}</ul>`,
  `<h2>AI in daily life</h2><p>You already use AI every day. You just didn't know it had a name!</p>
    <ul class="feat"><li><span><b>Voice assistants:</b> Siri, Alexa and Google Assistant listen to you and understand what you want.</span></li>
    <li><span><b>Photo filters and face recognition:</b> filters find your face and add bunny ears. Your phone unlocks when it sees you. Face Blur hides faces for privacy.</span></li>
    <li><span><b>Smart cameras:</b> they spot a dog walking past, fix the picture in the dark, and take the photo when everyone looks.</span></li></ul>${big('AI is hiding all around you: it listens, it sees faces, and it watches.')}`,
  `<h2>Normal programs vs AI programs</h2><p>A <b>normal program</b> is like a recipe: it follows the exact rules YOU write. If something happens that you never wrote a rule for, like rain and sun together, it gets confused.</p>
    <p>An <b>AI program</b> is shown thousands of examples instead. It finds the patterns by itself, like "pointy ears = probably a cat".</p>
    <div class="ai-vs"><div><h4>Normal program</h4><ul class="feat"><li>We write the rules</li><li>Needs exact instructions</li><li>Gets confused by new situations</li><li>Fast to build for simple tasks</li></ul></div>
    <div><h4>AI program</h4><ul class="feat"><li>AI finds the rules</li><li>Learns from examples</li><li>Can handle new situations</li><li>Takes longer to train, but smarter</li></ul></div></div>
    ${big('Normal program: YOU write the rules. AI program: it finds the rules from examples.')}`,
  `<h2>How a computer learns</h2><p>Teaching an AI is like teaching a friend to spot a cat. Every time, it is the same 3 steps:</p>
    <ol class="ai-loop ai-loop-lg"><li>Show examples</li><li>It learns the pattern</li><li>It guesses something new</li></ol>
    <ul class="feat"><li><span><b>Pictures:</b> after many cats it learns sharp ears, whiskers and four legs.</span></li>
    <li><span><b>Words:</b> after many happy and mean messages it learns which words are happy and which are mean.</span></li>
    <li><span><b>Sounds:</b> after 20 claps and 20 snaps it hears the difference in the sound patterns.</span></li></ul>${big('More examples make a smarter AI.')}`,
  `<h2>Why AI and our sprites?</h2><p>In Coding class you moved sprites with blocks: <b>Motion</b>, <b>Looks</b>, <b>Sound</b> and <b>Events</b>. Now AI can CONTROL your sprites!</p>
    <ul class="feat"><li>You already know Scratch blocks. No need to learn new things.</li><li>Your sprites can now see, understand and react to the real world.</li>
    <li>It's fun! Your sprites become interactive and alive.</li><li>You're building REAL AI: actual machine learning, not pretend code.</li></ul>${big('The AI sees and understands. Your blocks make the sprite move.')}`,
  '<h2>Quick quiz</h2><p>The worksheet: fill in the blanks, then choose the correct answers. Get them all right to finish the chapter and earn 100 XP.</p>',
];
const WORDS = [['AI', 'Artificial Intelligence: a computer that can learn and make decisions on its own'], ['Voice assistant', 'AI that listens to what you say and understands it, like Siri or Alexa'],
  ['Face recognition', 'AI that finds a face in a picture and knows whose it is'], ['Smart camera', 'A camera with AI that sees what is happening'],
  ['Normal program', 'Follows the exact rules that you write'], ['AI program', 'Finds the rules by itself from examples'], ['Example', 'One picture, message or sound you show the AI'],
  ['Pattern', 'Something that keeps showing up, like pointy ears on cats'], ['Training', 'Teaching an AI with lots of examples'], ['Guess', 'What the AI decides about something new'],
  ['Sure', 'How sure the AI is about its guess, from 0% to 100%'], ['Machine learning', 'How a computer learns from examples instead of rules'], ['Webcam', 'The camera on your computer']];

// --- the activities' data ---------------------------------------------------------------------------------
/** step 1: AI or not? [icon, thing, uses AI, why] */
export const FIND = [[ic.mic, 'Siri answers your question', true, 'Siri learned to understand voices.'], [ic.calc, 'A calculator adds 2 + 2', false, 'A calculator just follows rules someone wrote. It never learns.'],
  [ic.camera, 'A camera takes the photo when you smile', true, 'It learned what a smile looks like.'], [ic.bulb, 'A switch turns on a lamp', false, 'A switch always does the same thing. No learning, no deciding.'],
  [ic.speaker, 'Alexa plays your favourite song', true, 'It understands your words and decides which song to play.'], [ic.clock, 'An alarm clock rings at 7:00', false, 'It rings at the time you set. That is a fixed rule, not AI.']];
/** step 2: [what you say, the words that matter, the answer] */
export const VOICE = [['Alexa, play my favourite song', ['play', 'song'], 'Playing your favourite song.'], ['Alexa, what\'s the weather today?', ['weather', 'today'], 'It\'s sunny and 28 degrees today.'],
  ['Alexa, set a timer for 5 minutes', ['timer', '5 minutes'], 'Timer set for 5 minutes.']];
const RULES = [['rain', 'raining', ic.rain], ['sun', 'sunny', ic.sun], ['snow', 'snowing', ic.snow]];
const ITEMS = { umbrella: ['bring an umbrella', ic.umbrella], sunscreen: ['wear sunscreen', ic.lotion], coat: ['wear a warm coat', ic.coat] };
const BOOK_RULES = { rain: 'umbrella', sun: 'sunscreen', snow: 'coat' };
/** step 3 sort: [card, 'n' normal program | 'a' AI program] in the order they are dealt */
export const VS = [['Learns from examples', 'a'], ['We write the rules', 'n'], ['Gets confused by new situations', 'n'], ['Can handle new situations', 'a'],
  ['AI finds the rules', 'a'], ['Needs exact instructions', 'n'], ['Takes longer to train, but smarter', 'a'], ['Fast to build for simple tasks', 'n']];
/** step 3 patterns: [question, options, right option] */
export const PATTERNS = [['What do ALL the cats have?', ['Floppy ears', 'Pointy ears', 'A blue nose'], 1], ['What do ALL the dogs have?', ['Pointy ears', 'Wings', 'Floppy ears'], 2], ['A new animal! Is it a cat or a dog?', ['Cat', 'Dog'], 0]];
const CATS4 = ['#fb923c', '#9ca3af', '#fde68a', '#475569'].map((c) => cat(c)), DOGS4 = [['#d6a35c', '#7c4a1e'], ['#f5f5f4', '#57534e'], ['#78350f', '#3f1d0b'], ['#fcd34d', '#b45309']].map((c) => dog(...c));
/** step 4: the pictures to label [cat | dog, picture], then new ones to test [kind, picture, why, how sure] */
const PICS = [['cat', cat('#fb923c')], ['dog', dog('#d6a35c', '#7c4a1e')], ['dog', dog('#f5f5f4', '#57534e')], ['cat', cat('#9ca3af')], ['cat', cat('#fde68a')], ['dog', dog('#78350f', '#3f1d0b')]];
const NEW_PICS = [['cat', cat('#475569'), 'pointy ears and whiskers', 94], ['dog', dog('#fcd34d', '#b45309'), 'floppy ears and a big nose', 91]];
/** step 4 words: the book's messages [text, 'h' happy | 'm' mean], then ideas for new messages */
export const MSGS = [['Great job!', 'h'], ['That\'s bad.', 'm'], ['I love this!', 'h'], ['You failed.', 'm'], ['You\'re awesome!', 'h'], ['I don\'t like it.', 'm']];
export const NEW_MSGS = ['What a great day!', 'That\'s a bad idea.', 'This is awesome!', 'Have a super day!'];
const words = (t) => t.toLowerCase().match(/[a-z0-9']+/g) || [];
/** the words of the labelled messages: a word seen only in happy messages is a happy word, only in mean ones a mean word */
export const learnWords = (msgs) => {
  const seen = { h: new Set(), m: new Set() };
  msgs.forEach(([t, k]) => words(t).forEach((w) => seen[k].add(w)));
  return { h: new Set([...seen.h].filter((w) => !seen.m.has(w))), m: new Set([...seen.m].filter((w) => !seen.h.has(w))) };
};
/** a new message → 'h' | 'm' | null (no words it knows), and the happy and mean words it found */
export const readSentence = (known, text) => {
  const ws = words(text), h = ws.filter((w) => known.h.has(w)), m = ws.filter((w) => known.m.has(w));
  return { mood: h.length > m.length ? 'h' : m.length > h.length ? 'm' : null, h, m };
};
/** claps and snaps, made with Web Audio, and their sound patterns: claps are fat bursts, snaps are thin sharp spikes */
const SND = { clap: { notes: [[1400, 250, 0, 0.07, 'sawtooth'], [900, 180, 0.012, 0.09, 'square']] }, snap: { notes: [[3200, 1800, 0, 0.025, 'square']] } };
const hear = (k) => { if (!muted()) playSound(SND[k]); };
const wave = (kind, n = 4) => `<svg class="ai-wave" viewBox="0 0 120 40" aria-hidden="true">${Array.from({ length: n }, (_, i) => {
  const x = 8 + i * (112 / n);
  return kind === 'clap' ? [0, 3, 6, 9].map((d, k) => `<rect x="${x + d}" y="${20 - [14, 18, 10, 5][k]}" width="2.4" height="${[28, 36, 20, 10][k]}" rx="1"/>`).join('') : `<rect x="${x + 4}" y="3" width="1.6" height="34" rx=".8"/>`;
}).join('')}</svg>`;
/** step 5: the blocks for the Cat-or-Dog game [id, block text, category, what the sprite does] */
export const ACTIONS = [['meow', 'say (MEOW!) for (1) seconds', 'looks', 'MEOW!'], ['woof', 'say (WOOF!) for (1) seconds', 'looks', 'WOOF!'], ['dance', 'dance', 'myblocks'], ['jump', 'jump', 'myblocks']];
const BOOK_CODE = { cat: ['meow', 'dance'], dog: ['woof', 'jump'] };

// each step's missions: [key, tab title, what Robo says to do, the step's goals it needs, what you learned]
const MISSIONS = [
  [['unlock', 'Teach the phone', 'Your phone can <b>learn</b> your face! Take 3 photos of you. Then try to unlock it.', [0, 1, 2], 'the phone <b>learned</b> your face from 3 examples. Now it knows you, but not your friend. That is AI.'],
    ['find', 'AI or not?', 'Does it <b>learn</b> and <b>decide</b>? Then it is AI. Answer for each one.', [3], 'AI <b>learns</b> and <b>decides</b> on its own. A calculator or a switch only follows fixed rules.']],
  [['voice', 'Voice assistant', 'Tap something to say to the speaker. Watch it find the <b>important words</b>. Try 2.', [0], 'the speaker picks out the important words, so it <b>understands</b> what you want.'],
    ['filter', 'Face filter', 'Pick a filter. Then move your head. Does the filter follow you?', [1, 2], 'the AI <b>finds the face</b> first, wherever it is. Then it puts the filter in the right place.'],
    ['camera', 'Smart camera', 'Try all 3: a dog walks past, it gets dark, everyone looks.', [3], 'a smart camera <b>sees</b> what is happening and decides what to do.']],
  [['rules', 'You are the programmer', 'Write the rules: pick what to do in each weather. Then run your program.', [0, 1, 2], 'a normal program does <b>exactly</b> what you wrote. If there is no rule for something, it gets confused.'],
    ['learn', 'Find the pattern', 'Be the AI! Look at the cats and the dogs. What is the same in all of them?', [3, 4, 5], 'you found the pattern from examples, just like an AI: pointy ears = cat, floppy ears = dog.'],
    ['sort', 'The big difference', 'Is it a <b>normal program</b> or an <b>AI program</b>? Tap the right side.', [6], 'normal program: we write the rules. AI program: the AI finds the rules from examples.']],
  [['pictures', 'Pictures', 'Teach the AI: is it a cat or a dog? Watch its brain grow with every example.', [0, 1], 'after your examples, the AI can spot a cat in a picture it has never seen.'],
    ['words', 'Words', 'Teach the AI happy and mean messages. Then type your own message!', [2, 3, 4], 'the AI learned happy and mean <b>words</b> from your examples. Every new example makes it smarter.'],
    ['sounds', 'Sounds', 'Record claps and snaps. Then play a mystery sound: can you and the AI guess it?', [5, 6], 'claps and snaps make different sound patterns. The AI learns the difference.']],
  [['catdog', 'Cat-or-Dog game', 'First code it: tap a script, then tap blocks to add. Then hold up a picture!', [0, 1, 2], 'the AI looks at the picture, and <b>your blocks</b> decide what the sprite does.'],
    ['mood', 'Mood Mirror', 'Make a face at the webcam: happy, then sad. Your sprite reacts!', [3, 4], 'the AI reads your face, and your sprite reacts to how you feel.']],
];

// --- the activities' HTML ---------------------------------------------------------------------------------
const LOOP = loop();
const flow = (acts, cls = '') => `<div class="ai-flow ${cls}"><figure class="ai-box ai-webcam"><figcaption>Webcam</figcaption><div class="ai-pic"></div></figure>${icon(ic.arrow)}
  <figure class="ai-box ai-brain"><figcaption>AI</figcaption><b class="ai-think">Waiting…</b></figure>${icon(ic.arrow)}
  <figure class="ai-box ai-spr"><figcaption>Sprite</figcaption><div class="ai-bot">${ROBOT}<i class="ai-heart">${HEART}</i></div><span class="ai-say" hidden></span></figure></div><div class="acts">${acts}</div>`;
const ACTS = [
  { unlock: `<div class="ai-row"><div class="ai-phone"><div class="ai-scr"><span class="ai-lk">${icon(ic.lock)}</span><div class="ai-pf"></div><b class="ai-pt">Locked</b></div></div>
      <div class="ai-col">${LOOP}<div class="ai-shots" aria-label="Photos the phone learns from"><i></i><i></i><i></i></div>
        <div class="acts">${btn('data-shot', `${icon(ic.shot)}Take a photo`, 'amber')}</div>
        <div class="acts">${btn('data-face="me" disabled', 'You look at it')}${btn('data-face="friend" disabled', 'A friend looks')}</div><p class="ch-fb" aria-live="polite"></p></div></div>`,
    find: `<div class="ai-row"><div class="ai-col"><div class="ai-card" aria-live="polite"></div><p class="ai-n"></p></div>
      <div class="ai-col"><div class="acts ai-yn">${btn('data-ai="1"', 'Yes, it is AI', '')}${btn('data-ai="0"', 'No, not AI', '')}</div><p class="ch-fb" aria-live="polite"></p></div></div>` },
  { voice: `<div class="ai-row"><div class="ai-spk">${SPEAKER}<p class="ai-bub" hidden></p></div>
      <div class="ai-col ai-cmds">${VOICE.map(([c], i) => `<button type="button" class="ai-chip" data-voice="${i}">${icon(ic.mic)}"${esc(c)}"</button>`).join('')}<p class="ch-fb" aria-live="polite"></p></div></div>`,
    filter: `<div class="ai-row"><div class="ai-phone ai-selfie"><div class="ai-scr"><div class="ai-fil">${face(ME, FVB)}<svg class="ai-dots" viewBox="${FVB}" aria-hidden="true"><rect x="11" y="13" width="42" height="44" rx="6"/><circle cx="25" cy="35" r="2"/><circle cx="39" cy="35" r="2"/><circle cx="32" cy="40" r="2"/><circle cx="24" cy="44" r="2"/><circle cx="40" cy="44" r="2"/></svg><i class="ai-ov"></i></div><b class="ai-pt">Camera</b></div></div>
      <div class="ai-col"><div class="acts">${Object.entries(FILTERS).map(([k, [t]]) => btn(`data-fil="${k}" aria-pressed="false"`, t)).join('')}</div><div class="acts">${btn('data-move disabled', 'Move your head', 'amber')}</div><p class="ch-fb" aria-live="polite"></p></div></div>`,
    camera: `<div class="ai-row"><div class="ai-cam"><div class="ai-view"><span class="ai-cdog">${dog()}</span><span class="ai-group">${[ME, FRIEND, { skin: '#e0ac69', hair: '#7c2d12' }].map((f) => `<i>${face(f)}</i>`).join('')}</span></div><b class="ai-rec">Smart camera</b><p class="ai-note" hidden>${icon(ic.bell)}<span></span></p></div>
      <div class="ai-col"><div class="acts ai-stack">${btn('data-cam="dog"', 'A dog walks past')}${btn('data-cam="dark"', 'It gets dark')}${btn('data-cam="look"', 'Everyone looks')}</div><p class="ch-fb" aria-live="polite"></p></div></div>` },
  { rules: `<div class="ai-row"><div class="ai-col"><h4 class="ai-h">Your program</h4><ol class="ai-prog">${RULES.map(([k, t]) => `<li data-r="${k}"><span>If it's ${t} →</span><span class="ai-picks">${Object.entries(ITEMS).map(([id, [what, d]]) => `<button type="button" data-pick="${id}" aria-pressed="false" title="${what}" aria-label="${what}">${icon(d)}</button>`).join('')}</span><em></em></li>`).join('')}</ol></div>
      <div class="ai-col"><h4 class="ai-h">Run it: what's the weather?</h4><div class="ai-wx">${[...RULES, ['both', 'rain and sun', ic.rainbow]].map(([k, t, d]) => `<button type="button" data-wx="${k}" disabled>${icon(d)}<b>${t[0].toUpperCase()}${t.slice(1)}</b></button>`).join('')}</div><p class="ai-out" aria-live="polite">Write your 3 rules first.</p></div></div>`,
    learn: `<div class="ai-row"><div class="ai-pgrid"><div data-row="cat"><b>Cats</b><span>${CATS4.join('')}</span></div><div data-row="dog"><b>Dogs</b><span>${DOGS4.join('')}</span></div></div>
      <div class="ai-col">${LOOP}<div class="ai-newpic"></div><p class="ai-qt"></p><div class="acts ai-qo"></div><p class="ch-fb" aria-live="polite"></p></div></div>`,
    sort: `<div class="ch1-card" aria-live="polite"></div><div class="acts ch1-sides">${btn('data-side="n"', 'Normal program', '')}${btn('data-side="a"', 'AI program', '')}</div><p class="ch-fb" aria-live="polite"></p>
      <div class="ch1-cols"><div><h4>Normal program</h4><ul data-col="n"></ul></div><div><h4>AI program</h4><ul data-col="a"></ul></div></div>` },
  { pictures: `<div class="ai-row"><div class="ai-ex"></div><div class="ai-col">${LOOP}<p class="ai-meter"><span><i></i></span><b></b></p>
      <div class="acts ai-lab">${btn('data-lab="cat"', 'Cat', '')}${btn('data-lab="dog"', 'Dog', '')}</div><div class="acts">${btn('data-test hidden', 'Test with a new picture', 'amber')}</div><ul class="ai-shelf" aria-label="Your examples"></ul><div class="ai-guess" aria-live="polite"></div><p class="ch-fb" aria-live="polite"></p></div></div>`,
    words: `<div class="ai-row"><div class="ai-col"><p class="ai-msg"></p><div class="acts ai-lab">${btn('data-lab="h"', 'Happy', '')}${btn('data-lab="m"', 'Mean', '')}</div>
      <div class="ai-new" hidden><form class="ai-type"><input maxlength="60" placeholder="Type a message…" aria-label="Your message" autocomplete="off"><button type="submit" class="pill amber">Ask the AI</button></form>
        <div class="ai-cmds ai-ideas">${NEW_MSGS.map((t, i) => `<button type="button" class="ai-chip" data-say="${i}">"${esc(t)}"</button>`).join('')}</div>
        <div class="ai-teach" hidden><span>Teach the AI: this message is</span>${btn('data-teach="h"', 'Happy', '')}${btn('data-teach="m"', 'Mean', '')}</div></div></div>
      <div class="ai-col">${LOOP}<p class="ch-fb" aria-live="polite"></p><ul class="ai-shelf ai-msgs" aria-label="Your examples"></ul></div></div>`,
    sounds: `<div class="ai-row"><div class="ai-col">${LOOP}${['clap', 'snap'].map((k) => `<div class="ai-rec2" data-rk="${k}">${btn(`data-rec="${k}"`, `Record 20 ${k}s`)}<b>0 / 20</b>${wave(k)}</div>`).join('')}</div>
      <div class="ai-col"><div class="acts">${btn('data-mystery disabled', `${icon(ic.play)}Play a mystery sound`, 'amber')}</div><p class="ai-tip" hidden>What was it? You guess first!</p>
        <div class="acts ai-yn" hidden>${btn('data-guess="clap"', 'Clap', '')}${btn('data-guess="snap"', 'Snap', '')}</div><div class="ai-guess" aria-live="polite"></div></div></div>` },
  { catdog: `<div class="ai-row ai-top"><div class="ai-code"><div class="ai-scripts">${['cat', 'dog'].map((k, i) => `<div class="ai-script" data-sk="${k}" role="button" tabindex="0" aria-pressed="${!i}">${sb(['sensing', 'hat', `when AI sees [${k}]`])}<div class="ai-body"></div></div>`).join('')}</div>
      <div class="ai-pal">${ACTIONS.map(([id, t, c]) => `<button type="button" class="st-run" data-act="${id}">${sb([c, 's', t])}</button>`).join('')}</div></div>
      <div>${flow(`${btn('data-hold="cat" disabled', 'Show a cat', 'amber')}${btn('data-hold="dog" disabled', 'Show a dog', 'amber')}`, 'sm')}</div></div>`,
    mood: flow(`${btn('data-mood="happy"', 'Smile', 'amber')}${btn('data-mood="sad"', 'Look sad', 'amber')}`) },
];

/** #/aiml/ch1. p: { done, store, finish(id), player(), book: { name, home, list } } */
export function renderAiChapter1(el, p) {
  const { has, t, pane, on: onBox, fb, later, lock, loopAt, shake, start } = aiChapter(el, p, { id: AI_CH1_ID, num: 1, title: 'What is AI?', key: 'ai1:v2', steps: AI_CH1_STEPS, studio: false,
    learn: LEARN, real: LEARN.map(() => null), words: WORDS, quiz: QUIZ, doneText: 'You know what AI is, where it hides in daily life, how it differs from a normal program, and how it learns from pictures, words and sounds.' }, MISSIONS, ACTS);
  const on = (i, k, sel, fn) => onBox(pane(i, k), sel, fn);

  // 1a · teach the phone: 3 photos are its examples, then it unlocks only for the face it learned
  { const m = pane(0, 'unlock'), ph = m.querySelector('.ai-phone'), pt = m.querySelector('.ai-pt'); let shots = has(0, 0) ? 3 : 0;
    const ready = () => {
      m.querySelectorAll('.ai-shots i').forEach((x, k) => { x.innerHTML = k < shots ? face({ ...ME, look: [-3, 0, 3][k] }) : ''; });
      m.querySelector('[data-shot]').disabled = shots >= 3; lock(m, '[data-face]', shots < 3); loopAt(m, shots < 3 ? 0 : has(0, 1) && has(0, 2) ? 3 : 2);
    };
    ready();
    on(0, 'unlock', '[data-shot]', async () => {
      shots++; m.querySelector('.ai-pf').innerHTML = face({ ...ME, look: [-3, 0, 3][shots - 1] }); ph.className = 'ai-phone snap'; pt.textContent = `Photo ${shots}`; sfx.move(); ready();
      if (shots < 3) return fb(m, `Photo ${shots} of 3. Take another one!`);
      lock(m, '[data-face]', true); loopAt(m, 1); pt.textContent = 'Learning your face…'; fb(m, 'The phone is learning from your 3 photos…');
      await later(1400); ph.className = 'ai-phone'; m.querySelector('.ai-pf').innerHTML = ''; pt.textContent = 'Locked'; ready(); sfx.ok(); t(0, 0);
      fb(m, 'Learned! Now look at the phone to unlock it.', 'ok');
    });
    on(0, 'unlock', '[data-face]', async (b) => {
      const me = b.dataset.face === 'me';
      lock(m, '[data-face]', true); ph.className = 'ai-phone scan'; m.querySelector('.ai-pf').innerHTML = face(me ? ME : FRIEND); pt.textContent = 'Is it you?'; sfx.move();
      await later(1100);
      ph.className = `ai-phone ${me ? 'open' : 'nope'}`; m.querySelector('.ai-lk').innerHTML = icon(me ? ic.open : ic.lock);
      pt.textContent = me ? 'Unlocked. Hi, it\'s you!' : 'Not you. Still locked.';
      fb(m, me ? 'Yes! It matches the face it learned.' : 'It never learned this face, so it stays locked.', me ? 'ok' : '');
      (me ? sfx.right : sfx.wrong)(); t(0, me ? 1 : 2);
      await later(1600); ph.className = 'ai-phone'; m.querySelector('.ai-pf').innerHTML = ''; m.querySelector('.ai-lk').innerHTML = icon(ic.lock); pt.textContent = 'Locked'; ready();
    }); }
  // 1b · AI or not: one thing at a time, and why
  { const m = pane(0, 'find'); let fi = has(0, 3) ? FIND.length : 0;
    const deal = () => {
      const end = fi >= FIND.length; m.querySelector('.ai-card').innerHTML = end ? '<b>All 6 answered!</b>' : `${icon(FIND[fi][0])}<b>${FIND[fi][1]}</b>`;
      m.querySelector('.ai-n').innerHTML = FIND.map((_, k) => `<i class="${k < fi ? 'got' : k === fi ? 'now' : ''}"></i>`).join(''); m.querySelector('.ai-yn').hidden = end;
    };
    deal();
    on(0, 'find', '[data-ai]', async (b) => {
      const [, , ai, why] = FIND[fi];
      if ((b.dataset.ai === '1') !== ai) { sfx.wrong(); shake(m.querySelector('.ai-card')); return fb(m, `Not quite. ${why}`, 'no'); }
      sfx.right(); fb(m, `${ai ? 'Yes, it is AI!' : 'Right, not AI.'} ${why}`, 'ok'); lock(m, '[data-ai]', true);
      await later(1700); fi++; deal(); lock(m, '[data-ai]', false); if (fi < FIND.length) fb(m, '');
      if (fi === FIND.length) t(0, 3);
    }); }

  // 2a · voice assistant: the ring lights up while it listens, it marks the important words, then it answers
  { const said = new Set();
    on(1, 'voice', '[data-voice]', async (b, m) => {
      const [c, keys, a] = VOICE[+b.dataset.voice], spk = m.querySelector('.ai-spk'), bub = m.querySelector('.ai-bub');
      lock(m, '[data-voice]', true); spk.classList.add('listen'); bub.hidden = false; bub.textContent = 'Listening…'; fb(m, ''); sfx.move();
      await later(800); let h = esc(c); keys.forEach((k) => { h = h.replace(new RegExp(`\\b${k}\\b`, 'i'), (x) => `<mark>${x}</mark>`); }); bub.innerHTML = `Heard: "${h}"`;
      fb(m, `Important words: <b>${keys.join('</b> and <b>')}</b>. Now it knows what you want.`);
      await later(1600); spk.classList.replace('listen', 'talk'); bub.textContent = a; sfx.ok();
      await later(900); spk.classList.remove('talk'); lock(m, '[data-voice]', false);
      b.classList.add('done'); said.add(b.dataset.voice); if (said.size >= 2) t(1, 0);
    }); }
  // 2b · face filter: the AI finds the face (dots), then puts the filter on; move the head and it finds it again
  { const m = pane(1, 'filter'), f = m.querySelector('.ai-fil'), pt = m.querySelector('.ai-pt'); let cur = null;
    const put = async () => {
      lock(m, 'button', true); f.classList.remove('on'); f.classList.add('find'); pt.textContent = 'Finding the face…'; sfx.move();
      await later(1000); m.querySelector('.ai-ov').innerHTML = FILTERS[cur][1]; f.classList.replace('find', 'on'); pt.textContent = `${FILTERS[cur][0]} on`; sfx.ok(); lock(m, 'button', false);
    };
    on(1, 'filter', '[data-fil]', async (b) => {
      cur = b.dataset.fil; m.querySelectorAll('[data-fil]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      await put(); fb(m, 'The AI found the eyes, nose and mouth first. Then it put the filter in the right place.', 'ok'); t(1, 1);
    });
    on(1, 'filter', '[data-move]', async () => { f.classList.toggle('moved'); await put(); fb(m, 'You moved, and the AI found your face again. The filter follows you!', 'ok'); t(1, 2); }); }
  // 2c · smart camera: three tricks
  { const done = new Set();
    on(1, 'camera', '[data-cam]', async (b, m) => {
      const k = b.dataset.cam, cam = m.querySelector('.ai-cam'), note = m.querySelector('.ai-note');
      lock(m, '[data-cam]', true); note.hidden = true; cam.className = `ai-cam ${k}`; fb(m, ''); sfx.move();
      const say = (s) => { note.hidden = false; note.querySelector('span').textContent = s; sfx.ok(); };
      if (k === 'dog') { await later(1300); say('Notification: a dog walked past the door!'); }
      if (k === 'dark') { await later(1000); cam.classList.add('fixed'); say('It got dark, so the camera made the picture brighter.'); }
      if (k === 'look') { await later(1000); cam.classList.add('front'); await later(500); cam.classList.add('flash'); say('Everyone is looking, so it took the photo!'); }
      b.classList.add('done'); done.add(k); lock(m, '[data-cam]', false);
      fb(m, done.size < 3 ? `${done.size} of 3 tricks tried.` : 'All 3 tricks tried!', done.size < 3 ? '' : 'ok');
      if (done.size === 3) t(1, 3);
    }); }

  // 3a · you are the programmer: write the rules, run them, then meet a situation with no rule
  { const m = pane(2, 'rules'), prog = has(2, 0) ? { ...BOOK_RULES } : {}, out = m.querySelector('.ai-out');
    const draw = () => {
      m.querySelectorAll('[data-r]').forEach((li) => { const r = prog[li.dataset.r]; li.querySelectorAll('[data-pick]').forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.pick === r))); li.querySelector('em').textContent = r ? ITEMS[r][0] : '?'; });
      lock(m, '[data-wx]', Object.keys(prog).length < 3);
    };
    draw();
    on(2, 'rules', '[data-pick]', (b) => {
      prog[b.closest('[data-r]').dataset.r] = b.dataset.pick; sfx.move(); draw();
      if (Object.keys(prog).length === 3 && !has(2, 0)) { out.className = 'ai-out ok'; out.textContent = 'Your program is ready. Pick the weather to run it!'; t(2, 0); }
    });
    on(2, 'rules', '[data-wx]', (b) => {
      const k = b.dataset.wx;
      m.querySelectorAll('[data-wx]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      m.querySelectorAll('[data-r]').forEach((li) => li.classList.toggle('on', li.dataset.r === k)); m.querySelector('.ai-prog').classList.toggle('lost', k === 'both');
      if (k === 'both') { out.className = 'ai-out no'; out.textContent = 'Raining AND sunny? You never wrote a rule for that. The program is confused!'; sfx.wrong(); return t(2, 2); }
      out.className = 'ai-out ok'; out.textContent = `Your rule says: ${ITEMS[prog[k]][0]}.${prog[k] === BOOK_RULES[k] ? '' : ' Silly? The program does exactly what YOU wrote!'}`; sfx.right(); t(2, 1);
    }); }
  // 3b · find the pattern: the kid finds what all the cats (and dogs) share, then guesses a new animal, like an AI
  { const m = pane(2, 'learn'); let pq = [3, 4, 5].filter((g) => has(2, g)).length;
    const ask = () => {
      loopAt(m, pq < 2 ? 1 : pq < 3 ? 2 : 3);
      m.querySelector('[data-row="cat"]').classList.toggle('ok', pq > 0); m.querySelector('[data-row="dog"]').classList.toggle('ok', pq > 1);
      m.querySelector('.ai-newpic').innerHTML = pq >= 2 ? NEW_PICS[0][1] : '';
      if (pq >= 3) { m.querySelector('.ai-qt').textContent = 'Pattern found, new picture guessed!'; m.querySelector('.ai-qo').innerHTML = ''; return; }
      const [q, opts] = PATTERNS[pq]; m.querySelector('.ai-qt').textContent = q;
      m.querySelector('.ai-qo').innerHTML = opts.map((o, i) => btn(`data-pq="${i}"`, o, '')).join('');
    };
    ask();
    on(2, 'learn', '[data-pq]', async (b) => {
      if (+b.dataset.pq !== PATTERNS[pq][2]) { sfx.wrong(); shake(b); return fb(m, pq < 2 ? 'Look at every one of them. What do they ALL have?' : 'Look at the ears!', 'no'); }
      sfx.right(); fb(m, ['Yes! All cats have pointy ears. That is a pattern.', 'Yes! All dogs have floppy ears.', 'Right, a cat! The AI says <b>cat</b> too. You both used the pattern: pointy ears.'][pq], 'ok');
      t(2, 3 + pq); pq++; ask();
    }); }
  // 3c · the big difference: sort the cards, one at a time
  { const m = pane(2, 'sort'); let si = has(2, 6) ? VS.length : 0;
    const deal = () => { m.querySelector('.ch1-card').textContent = si < VS.length ? VS[si][0] : 'All sorted!'; m.querySelector('.ch1-sides').hidden = si >= VS.length; };
    if (si) VS.forEach(([c, s]) => m.querySelector(`[data-col="${s}"]`).insertAdjacentHTML('beforeend', `<li>${esc(c)}</li>`));
    deal();
    on(2, 'sort', '[data-side]', (b) => {
      const [c, s] = VS[si];
      if (b.dataset.side !== s) { sfx.wrong(); return fb(m, s === 'a' ? 'Not quite. Who finds the rules here? The AI does.' : 'Not quite. Here a person writes every rule.', 'no'); }
      m.querySelector(`[data-col="${s}"]`).insertAdjacentHTML('beforeend', `<li class="right">${esc(c)}</li>`); sfx.right(); fb(m, ''); si++; deal();
      if (si === VS.length) t(2, 6);
    }); }

  // 4a · pictures: label the examples (right labels only), the AI's brain grows, then it guesses new pictures and says how sure it is
  { const m = pane(3, 'pictures'); let pi = has(3, 0) ? PICS.length : 0, ti = 0;
    const show = () => {
      m.querySelector('.ai-shelf').innerHTML = PICS.slice(0, pi).map(([k, pic]) => `<li>${pic}<b>${k}</b></li>`).join('');
      m.querySelector('.ai-meter i').style.width = `${(pi / PICS.length) * 100}%`; m.querySelector('.ai-meter b').textContent = `AI brain: ${pi} of ${PICS.length} examples`;
      const end = pi >= PICS.length; m.querySelector('.ai-ex').innerHTML = end ? '' : `${PICS[pi][1]}<b>Example ${pi + 1} of ${PICS.length}</b>`;
      m.querySelector('.ai-lab').hidden = end; m.querySelector('[data-test]').hidden = !end; loopAt(m, !end ? 0 : has(3, 1) ? 3 : 2);
      if (end && !has(3, 1)) fb(m, 'The AI learned from your 6 examples. Now test it!');
    };
    show();
    on(3, 'pictures', '[data-lab]', (b) => {
      if (b.dataset.lab !== PICS[pi][0]) { sfx.wrong(); return fb(m, 'Look again: are the ears pointy or floppy? The AI needs right examples.', 'no'); }
      sfx.right(); fb(m, ''); pi++; show(); if (pi === PICS.length) t(3, 0);
    });
    on(3, 'pictures', '[data-test]', async (b) => {
      const [k, pic, why, sure] = NEW_PICS[ti++ % 2], g = m.querySelector('.ai-guess');
      b.disabled = true; m.querySelector('.ai-ex').innerHTML = `${pic}<b>A new picture</b>`; g.innerHTML = '<span class="ai-busy">The AI is looking…</span>'; fb(m, ''); loopAt(m, 2); sfx.move();
      await later(900); g.innerHTML = `<b>AI: "It's a ${k}!"</b><span class="ai-sure"><i style="width:${sure}%"></i></span><small>${sure}% sure: it has ${why}, like your ${k} examples.</small>`;
      sfx.right(); b.disabled = false; loopAt(m, 3); t(3, 1);
    }); }
  // 4b · words: label the book's messages, then the kid types a message; the AI reads it with the words it learned, and the kid can teach it more
  { const m = pane(3, 'words'), train = MSGS.slice(0, has(3, 2) ? MSGS.length : 0); let wi = train.length, last = '';
    const list = () => { m.querySelector('.ai-msgs').innerHTML = train.map(([s, k]) => `<li class="${k}"><b>${k === 'h' ? 'Happy' : 'Mean'}</b>${esc(s)}</li>`).join(''); };
    const show = () => {
      list(); const end = wi >= MSGS.length;
      if (!end) m.querySelector('.ai-msg').textContent = `"${MSGS[wi][0]}"`; else if (!last) m.querySelector('.ai-msg').textContent = `Your AI learned from ${train.length} messages. Now type a message!`;
      m.querySelector('.ai-lab').hidden = end; m.querySelector('.ai-new').hidden = !end; loopAt(m, end ? 2 : 0);
    };
    show();
    on(3, 'words', '[data-lab]', (b) => {
      if (b.dataset.lab !== MSGS[wi][1]) { sfx.wrong(); return fb(m, 'Read it again. Would it make you feel good?', 'no'); }
      sfx.right(); fb(m, ''); train.push(MSGS[wi]); wi++; show(); if (wi === MSGS.length) t(3, 2);
    });
    const read = (s) => {
      s = s.trim().slice(0, 60); if (!words(s).length) return;
      last = s; const r = readSentence(learnWords(train), s);
      const mark = s.split(/\s+/).map((w) => { const x = w.toLowerCase().replace(/[^a-z0-9']/g, ''); return r.h.includes(x) ? `<mark class="h">${esc(w)}</mark>` : r.m.includes(x) ? `<mark class="m">${esc(w)}</mark>` : esc(w); }).join(' ');
      m.querySelector('.ai-msg').innerHTML = `${mark}<small class="${r.mood || 'q'}">AI: ${r.mood === 'h' ? '"A happy message!"' : r.mood === 'm' ? '"A mean message!"' : '"I don\'t know these words yet. Teach me!"'}</small>`;
      fb(m, r.mood ? `It knows ${[...r.h, ...r.m].map((w) => `<b>${esc(w)}</b>`).join(' and ')} from your examples. Wrong? Teach it!` : 'None of these words are in its examples yet.', r.mood ? 'ok' : '');
      m.querySelector('.ai-teach').hidden = false; loopAt(m, 3); (r.mood ? sfx.right : sfx.move)(); if (r.mood) t(3, 3);
    };
    m.querySelector('.ai-type').addEventListener('submit', (e) => { e.preventDefault(); const inp = e.currentTarget.querySelector('input'); read(inp.value); inp.value = ''; });
    on(3, 'words', '[data-say]', (b) => read(NEW_MSGS[+b.dataset.say]));
    on(3, 'words', '[data-teach]', (b) => {
      train.push([last, b.dataset.teach]); list(); m.querySelector('.ai-teach').hidden = true; loopAt(m, 0); sfx.ok(); t(3, 4);
      fb(m, `Thanks! Now it has ${train.length} examples. Ask it again!`, 'ok');
    }); }
  // 4c · sounds: record both (you hear them), then a mystery sound: the kid guesses, then the AI
  { const m = pane(3, 'sounds'), got = new Set(has(3, 5) ? ['clap', 'snap'] : []); let myst = null;
    const ready = () => { got.forEach((k) => { const r = m.querySelector(`[data-rk="${k}"]`); r.classList.add('full'); r.querySelector('b').textContent = '20 / 20'; }); m.querySelector('[data-mystery]').disabled = got.size < 2; loopAt(m, got.size < 2 ? 0 : has(3, 6) ? 3 : 2); };
    ready();
    on(3, 'sounds', '[data-rec]', (b) => {
      const k = b.dataset.rec, r = m.querySelector(`[data-rk="${k}"]`); let n = 0;
      lock(m, '[data-rec]', true); r.classList.add('rec');
      const id = setInterval(() => { n++; r.querySelector('b').textContent = `${n} / 20`; if (n % 2) hear(k); if (n < 20) return;
        clearInterval(id); r.classList.remove('rec'); lock(m, '[data-rec]', false); got.add(k); ready(); sfx.ok(); if (got.size === 2) { loopAt(m, 1); setTimeout(ready, 700); t(3, 5); } }, 110);
    });
    on(3, 'sounds', '[data-mystery]', (b) => {
      myst ||= Math.random() < 0.5 ? 'clap' : 'snap'; hear(myst); setTimeout(() => hear(myst), 250);
      b.innerHTML = `${icon(ic.play)}Hear it again`; m.querySelector('.ai-tip').hidden = false; m.querySelector('.ai-yn').hidden = false; m.querySelector('.ai-guess').innerHTML = '';
    });
    on(3, 'sounds', '[data-guess]', (b) => {
      const g = b.dataset.guess, right = g === myst;
      m.querySelector('.ai-guess').innerHTML = `${wave(myst, 1)}<b>AI: "That's a ${myst}!"</b> ${right ? 'You both got it!' : `You said ${g}. Listen again: ${myst === 'clap' ? 'a fat burst of sound' : 'a short, sharp click'}.`}`;
      (right ? sfx.right : sfx.wrong)(); m.querySelector('.ai-yn').hidden = true; m.querySelector('.ai-tip').hidden = true;
      m.querySelector('[data-mystery]').innerHTML = `${icon(ic.play)}Play another mystery sound`; myst = null; loopAt(m, 3); t(3, 6);
    }); }

  // 5 · webcam → AI → sprite. steps: what the sprite does, in order (a word to say, or dance | jump | hug)
  const react = async (m, pic, think, steps) => {
    lock(m, '.acts button', true);
    const bot = m.querySelector('.ai-bot'), say = m.querySelector('.ai-say'), th = m.querySelector('.ai-think');
    m.querySelector('.ai-pic').innerHTML = pic; th.textContent = 'Looking…'; th.className = 'ai-think busy'; bot.className = 'ai-bot'; say.hidden = true; sfx.move();
    await later(900); th.textContent = think; th.className = 'ai-think'; sfx.ok();
    for (const s of steps) {
      if (['dance', 'jump', 'hug'].includes(s)) { bot.className = `ai-bot ${s}`; await later(1400); bot.className = 'ai-bot'; } else { say.hidden = false; say.textContent = s; await later(1000); }
    }
    say.hidden = true; lock(m, '.acts button', false);
  };
  // 5a · Cat-or-Dog game: code each "when AI sees" script with blocks (tap one in a script to remove it), then play
  { const m = pane(4, 'catdog'), code = has(4, 0) ? structuredClone(BOOK_CODE) : { cat: [], dog: [] }; let sel = 'cat';
    const draw = () => {
      m.querySelectorAll('[data-sk]').forEach((s) => { const k = s.dataset.sk; s.setAttribute('aria-pressed', String(k === sel));
        s.querySelector('.ai-body').innerHTML = code[k].map((id, i) => { const [, txt, c] = ACTIONS.find((a) => a[0] === id); return `<button type="button" class="st-run" data-rm="${i}" title="Tap to remove">${sb([c, 's', txt])}</button>`; }).join('') || '<span class="ai-empty">Add blocks here</span>'; });
      lock(m, '[data-hold]', !code.cat.length || !code.dog.length);
    };
    draw();
    m.querySelector('.ai-scripts').addEventListener('click', (e) => {
      const s = e.target.closest('[data-sk]'); if (!s) return; const rm = e.target.closest('[data-rm]');
      if (rm) { code[s.dataset.sk].splice(+rm.dataset.rm, 1); sfx.move(); } sel = s.dataset.sk; draw();
    });
    on(4, 'catdog', '[data-act]', (b) => {
      if (code[sel].length >= 2) { sfx.wrong(); return; }
      code[sel].push(b.dataset.act); sfx.move();
      if (code[sel].length === 1 && !code[sel === 'cat' ? 'dog' : 'cat'].length) sel = sel === 'cat' ? 'dog' : 'cat'; // first block in: hop to the other script
      draw(); if (code.cat.length && code.dog.length) t(4, 0);
    });
    on(4, 'catdog', '[data-hold]', async (b) => {
      const k = b.dataset.hold, steps = code[k].map((id) => ACTIONS.find((a) => a[0] === id)[3] || id);
      await react(m, k === 'cat' ? cat() : dog(), `It's a ${k}!`, steps); t(4, k === 'cat' ? 1 : 2);
    }); }
  // 5b · Mood Mirror (the book's example): happy → dance, sad → a virtual hug
  on(4, 'mood', '[data-mood]', async (b, m) => {
    const h = b.dataset.mood === 'happy';
    await react(m, face({ ...ME, mood: b.dataset.mood }), h ? 'You look happy!' : 'You look sad.', h ? ['Let\'s dance!', 'dance'] : ['Here\'s a virtual hug!', 'hug']); t(4, h ? 3 : 4);
  });

  start();
  return [];
}
