// Scratch Coding · Chapter 5 of the Robo Coders book, "Sound Blocks": playing sounds, volume and pitch, the sound library
// and sound editing in the Sounds tab, recording your own sound, and the book's project: a talking character (Abby) who
// switches costumes, pops, talks and walks. Sounds are made with Web Audio; recordings stay in the browser (a blob URL).
import { CH5_ID, B, sb } from './scratch.js';
import { LIB, playSound, stopAll, wave, record } from './scratch-sound.js';
import { ABBY, BDS } from './scratch-ch4.js';
import { chapterPage, explorer, wireExplorer, play, stagebox, all, uses, esc, icon, inOrder, quizGoals, missionTabs, wireMissions } from './scratch-chapter.js';
import { sfx } from './sfx.js';

const SAMPLE = { notes: [[220, 260, 0, 0.18, 'sawtooth'], [260, 200, 0.2, 0.2, 'sawtooth'], [300, 240, 0.45, 0.25, 'sawtooth']] }; // a "hello" hum, for when there is no microphone
const EXPLORE = [
  [['sound', 's', 'play sound [Pop] until done'], B('playUntil', 'Pop'), 'Plays the sound and waits until it has finished.'],
  [['sound', 's', 'start sound [Chime]'], B('startSound', 'Chime'), 'Starts the sound; the next block runs straight away.'],
  [['sound', 's', 'stop all sounds'], B('stopSounds'), 'Stops every sound that is playing.'],
  [['sound', 's', 'change volume by (-10)'], B('changeVol', -10), 'Louder with a number above 0, quieter below 0.'],
  [['sound', 's', 'set volume to (100) %'], B('setVol', 100), 'Sets the volume: 100 is full volume, 0 is silent.'],
  [['sound', 'rep', 'volume'], (s) => s.volume, 'The volume now.'],
  [['sound', 's', 'change [pitch] effect by (10)'], B('changePitch', 10), 'Makes sounds higher (or lower with a minus number).'],
  [['sound', 's', 'set [pitch] effect to (100)'], B('setPitch', 100), 'Sets the pitch effect to a value.'],
  [['sound', 's', 'clear sound effects'], B('clearSoundFx'), 'Puts the pitch back to normal.'],
];
// A. fill in the blanks (tap the word from the word bank), B. choose the correct answer
const QUIZ = [
  { title: 'Fill in the blanks', kind: 'blank', qs: [
    { q: '___ blocks add music and sound effects to your projects.', a: 'Sound' },
    { q: 'Set ___ to 0 and a sound is silent.', a: 'volume' },
    { q: 'The ___ effect makes a sound higher or lower.', a: 'pitch' },
    { q: 'The sound ___ has music and sound effects to choose from.', a: 'library' },
    { q: 'To add your own voice, choose a sound and press ___.', a: 'Record' }] },
  { title: 'Choose the correct answer', kind: 'mcq', qs: [
    { q: 'What is the difference between "play sound until done" and "start sound"?', opts: ['Play until done waits for the sound to finish', 'Start sound is louder', 'There is no difference', 'Start sound is higher'], a: 0, why: 'Start sound lets the next block run straight away.' },
    { q: 'Which block makes every sound quieter?', opts: ['change pitch effect by 10', 'stop all sounds', 'clear sound effects', 'change volume by -10'], a: 3, why: 'A minus number turns the volume down.' },
    { q: 'Which block makes a sound higher?', opts: ['set volume to 100 %', 'change pitch effect by 10', 'clear sound effects', 'stop all sounds'], a: 1, why: 'Pitch makes a sound higher or lower.' },
    { q: 'Where do you choose a sound from the library?', opts: ['The Costumes tab', 'The File menu', 'The Sounds tab, then Choose a Sound', 'The Stage'], a: 2, why: 'Choose a Sound is at the bottom of the Sounds tab.' },
    { q: 'How do you add your own voice to a project?', opts: ['Paint a sound', 'Choose a Sound, then Record', 'Use the green flag', 'Change the pitch'], a: 1, why: 'Record, speak, then save the sound.' },
    { q: 'In the talking character project, what makes Abby change her pose?', opts: ['switch costume to', 'move 50 steps', 'start sound Pop', 'set volume to'], a: 0, why: 'Each costume is a different pose.' }] },
];
export const CH5_STEPS = [
  { name: 'What are Sound blocks?', hint: 'Click a block to hear it, and the round block to see the volume', goals: ['Play a sound', 'Run 5 different Sound blocks', 'Click volume to see its value'], ic: 'M4 9.5v5h3.5L12 18V6L7.5 9.5zM15.5 9a4.5 4.5 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11' },
  { name: 'Play a sound', hint: 'Build a script with sound blocks, then press the green flag', goals: ['Play two sounds one after another with play sound until done', 'Use start sound', 'Use stop all sounds'], ic: 'M9 17.5V6l10-2v11.5M9 17.5a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0zM19 15.5a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0z' },
  { name: 'Volume and pitch', hint: 'Change the volume and pitch, then play a sound', goals: ['Play a sound quieter than 100 %', 'Play a sound with a higher pitch', 'Climb up: repeat with change pitch effect and play sound', 'Clear sound effects'], ic: 'M4 20V10M9 20V4M14 20v-8M19 20V7' },
  { name: 'Sound library', hint: 'Open the Sounds tab: choose a sound, play it, then edit it', goals: ['Choose a sound from the library', 'Play it in the Sounds tab', 'Edit it: Faster, Slower, Louder, Softer or Reverse'], ic: 'M4 6h16M4 12h10M4 18h7M17 14v6M14 17h6' },
  { name: 'Record a sound', hint: 'Press Record, make a sound, then Stop and play it back', goals: ['Record a sound (or use the sample)', 'Play your recording', 'Run start sound recording1'], ic: 'M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21' },
  { name: 'Project: talking character', hint: 'Build the book\'s script for Abby, then press the green flag', goals: ['go to x: −100 y: 50', 'switch costume to abby-a, then start sound Pop', 'say Hello! for 2 seconds, then move 50 steps', 'abby-b, Pop, say "Hi! how are you?", move 50 steps', 'abby-c, Pop, say "I am fine, thank you."', 'Run it: Abby talks and walks'], ic: 'M4 5h16v10H9l-5 4zM8 9h8M8 12h5' },
  { name: 'Quiz', hint: 'Fill in the blanks, then choose the correct answers', goals: quizGoals(QUIZ), ic: 'M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6v.6M12 17h.01M12 2.5a9.5 9.5 0 1 0 0 19 9.5 9.5 0 0 0 0-19z' },
];
const OUTCOMES = ['What are Sound blocks?', 'To play a sound file', 'To control how music instruments are played', 'Playing sounds from the RoboCoders Studio sound library', 'Recording and importing custom sounds'];
const LEARN = [
  `<h2>What are Sound blocks?</h2><p>Sound blocks add music and sound effects to your projects. Use them to play drums, record voices, change volume, or add cool audio. They are super important for making your games and animations more exciting.</p>
    <p>Click any block to hear it. Turn your sound on!</p><h4>In this chapter you will learn</h4><ul class="feat">${OUTCOMES.map((o) => `<li>${o}</li>`).join('')}</ul>`,
  `<h2>To play a sound file</h2><ul class="feat"><li><span><b>play sound until done:</b> plays the sound and waits until it has finished</span></li><li><span><b>start sound:</b> plays the sound; the next block runs straight away</span></li>
    <li><span><b>stop all sounds:</b> stops every sound</span></li></ul><p>Try two play sound until done blocks, then two start sound blocks. Can you hear the difference?</p>`,
  `<h2>Volume and pitch</h2><ul class="feat"><li><span><b>change volume by:</b> louder above 0, quieter below 0</span></li><li><span><b>set volume to %:</b> 100 is full volume, 0 is silent</span></li>
    <li><span><b>volume:</b> the volume now</span></li><li><span><b>change / set pitch effect:</b> higher or lower sounds</span></li><li><span><b>clear sound effects:</b> back to normal</span></li></ul>`,
  `<h2>Playing sounds from the sound library</h2><p>RoboCoders Studio has a sound library with music and sound effects.</p><ul class="feat"><li>Click the Sounds tab in the sprite panel</li><li>Click Choose a Sound to pick a sound from the library</li>
    <li>Use the Start Sound block to play a sound, or Play Sound Until Done to let it finish before the next action</li></ul><p>The Sounds tab can also edit a sound: make it faster, slower, louder, softer, or play it backwards.</p>`,
  `<h2>Recording custom sounds</h2><p>Custom sounds personalize your projects. To add your own sound:</p><ul class="feat"><li>Go to the Sounds tab, click Choose a Sound, then Record</li><li>Press the record button, speak or make a sound, and save it</li>
    <li>Use the "start sound [your sound]" block to play your recording</li></ul><p>Your recording stays on this computer: nothing is uploaded.</p>`,
  `<h2>Project: talking character</h2><p><b>Aim:</b> create a character that talks and moves.</p><ul class="feat"><li>When green flag clicked: go to x: −100 y: 50</li><li>switch costume to abby-a, start sound Pop, say Hello! for 2 seconds, move 50 steps</li>
    <li>switch costume to abby-b, start sound Pop, say Hi! how are you? for 2 seconds, move 50 steps</li><li>switch costume to abby-c, start sound Pop, say I am fine, thank you. for 2 seconds</li>
    <li>Optional: add a backdrop or more blocks to make the conversation more interesting</li></ul>`,
  `<h2>Quick quiz</h2><p>Fill in the blanks, then choose the correct answers. Get them all right to finish the chapter and earn 100 XP.</p>`,
];
const REAL = [
  'In the real Studio, click Blocks, then the pink Sound circle. Click a few blocks to hear them.',
  'Build a script with play sound until done and start sound, and hear the difference.',
  'Put change pitch effect by 10 and play sound until done inside a repeat 5.',
  'Click the Sounds tab, then Choose a Sound, and pick one from the library. Try the editing buttons under the sound wave.',
  'In the Sounds tab, hover over Choose a Sound and click Record. Allow the microphone, record, then save.',
  'Build the talking character in the real Studio with the Abby sprite from the library.',
  null,
];
const WORDS = [['Sound blocks', 'Pink blocks that play and change sounds'], ['Volume', 'How loud a sound is: 0 to 100 %'], ['Pitch', 'How high or low a sound is'], ['Sound library', 'The built-in collection of sounds'],
  ['Sounds tab', 'Where a sprite\'s sounds are chosen, recorded and edited'], ['Sound wave', 'A picture of a sound: tall parts are loud'], ['Record', 'Make your own sound with the microphone'], ['Until done', 'Waits for the sound to finish']];

// a step = three short missions. [key, title, what to do, goals it ticks, what you learned, glow]
const MISSIONS = [
  [['run', 'Hear a block', 'Click <b>play sound until done</b> or <b>start sound</b>. Turn your sound on!', [0], 'clicking a Sound block plays it. Sound blocks are pink.', 'blocks'],
    ['five', 'Run five', 'Run 5 different Sound blocks.', [1], 'Sound blocks play sounds, change the volume and change the pitch.', 'blocks'],
    ['value', 'See the volume', 'Click the round <b>volume</b> block to see its value.', [2], 'volume is a reporter. 100 is full volume.', 'rep5']],
  [['two', 'Play two', 'Add a second <b>play sound until done</b>, then press the green flag.', [0], 'play sound until done waits, so the sounds play one after another.', 'pal'],
    ['start', 'Start sound', 'Use <b>start sound</b>. Drag it from the block list, then press the green flag.', [1], 'start sound plays the sound and the next block runs straight away.', 'pal'],
    ['stop', 'Stop', 'Use <b>stop all sounds</b>, then press the green flag.', [2], 'stop all sounds stops every sound that is playing.', 'pal']],
  [['quiet', 'Quieter', 'Press the green flag. The sound plays at volume 50. Try other numbers.', [0], 'set volume to makes sounds quieter below 100.', 'flag'],
    ['climb', 'Higher pitch', 'Put <b>change pitch effect by 10</b> and <b>play sound until done</b> inside a <b>repeat</b>. Press the green flag.', [1, 2], 'pitch makes sounds higher. Each change climbs a little more.', 'pal'],
    ['clear', 'Clear effects', 'Add <b>clear sound effects</b> and press the green flag.', [3], 'clear sound effects puts the pitch back to normal.', 'pal']],
  [['choose', 'Choose', 'Click the round blue button, <b>Choose a Sound</b>. Pick a sound from the library.', [0], 'the library has lots of sounds. A chosen sound joins the sprite\'s sounds.', 'choose'],
    ['hear', 'Play it', 'Click <b>Play</b> to hear your new sound.', [1], 'the Sounds tab plays any sound of the sprite.', 'playtool'],
    ['edit', 'Edit it', 'Click <b>Faster</b>, <b>Slower</b>, <b>Louder</b>, <b>Softer</b> or <b>Reverse</b>.', [2], 'you can change a sound without leaving the Sounds tab.', 'edit']],
  [['record', 'Record', 'Press <b>Record</b>, make a sound, then press <b>Stop</b>. No microphone? Use the sample.', [0], 'a recording is saved as a new sound.', 'rec'],
    ['playrec', 'Play it back', 'Click <b>Play</b> to hear your recording.', [1], 'you can play a recording right away.', 'playrec'],
    ['use', 'Use it', 'Click the <b>start sound recording1</b> block.', [2], 'start sound plays your recording like any other sound.', 'startrec']],
  [['first', 'Get ready', 'Build: <b>go to x: −100 y: 50</b>, <b>switch costume to abby-a</b>, <b>start sound Pop</b>.', [0, 1], 'a script starts by putting the character in place and choosing her pose.', 'pal'],
    ['hello', 'Say hello', 'Add <b>say Hello! for 2 seconds</b>, then <b>move 50 steps</b>. Then <b>abby-b</b>, <b>start sound Pop</b>, <b>say Hi! how are you?</b>, <b>move 50 steps</b>.', [2, 3], 'each pose has a costume, a sound, some words and a move.', 'pal'],
    ['end', 'Finish and run', 'Last: <b>abby-c</b>, <b>start sound Pop</b>, <b>say I am fine, thank you.</b> Then press the green flag.', [4, 5], 'you made a character that talks and walks.', 'flag']],
];
const MG = (i, k) => MISSIONS[i].find((m) => m[0] === k);

/** old saves: the quiz was 6 multiple-choice questions (goals 0–5). Now 5 blanks come first, so those move up by 5.
 *  A finished chapter keeps a finished quiz. */
export function fixCh5Goals(store, done) {
  if (store.get('ch5:quizv', 0) === 2) return;
  const got = store.get('ch5:goals', {}), n = quizGoals(QUIZ).length;
  if (got[6]) got[6] = got[6].map((k) => k + 5);
  if (done) got[6] = [...Array(n).keys()];
  store.set('ch5:goals', got); store.set('ch5:quizv', 2);
  store.set(`quiz:${CH5_ID}`, {}); // old first-try answers used the old numbers
}

/** #/scratch/ch5. p: { done: Set, store, finish(id), player() } */
export function renderChapter5(el, p) {
  fixCh5Goals(p.store, p.done.has(CH5_ID));
  const bank = new Map(Object.entries(LIB).map(([n, notes]) => [n, { notes }])); // this chapter's sounds, by name: the library, edits and recordings
  const sound = (name, sp) => playSound(bank.get(name) || bank.get('Pop'), sp);
  const A = ABBY[0][1], STAGE = { costumes: ABBY, backdrops: BDS, sound }, opts = (extra = {}) => ({ menus: { costume: ABBY.map(([n]) => n), backdrop: BDS.map(([n]) => n), sound: Object.keys(LIB) }, stage: { ...STAGE, ...extra } });
  const tool = (k, t, d) => `<button type="button" class="ch5-tool" data-fx="${k}">${icon(d)}<span>${t}</span></button>`;
  const scenes = [
    explorer(EXPLORE, A) + '<p class="ch3-what">Click a block to see what it does.</p>',
    `<div class="sc-play">${stagebox('', A)}</div>`,
    `<div class="sc-play">${stagebox('', A)}</div>`,
    `<div class="ch5-snd"><div class="ch5-list"><b>Sounds</b><div class="ch5-tiles"></div><button type="button" class="sl-cb ch5-choose" title="Choose a Sound" aria-label="Choose a Sound">${icon('M12 5v14M5 12h14')}</button></div>
      <div class="ch5-edit"><label>Sound <input class="ch5-name" readonly></label><div class="ch5-wave"></div>
        <div class="ch5-tools">${tool('play', 'Play', 'M8 5.5v13l10.5-6.5z')}${tool('faster', 'Faster', 'M4 6l7 6-7 6zM13 6l7 6-7 6z')}${tool('slower', 'Slower', 'M10 6L4 12l6 6M20 6l-6 6 6 6')}${tool('louder', 'Louder', 'M4 9.5v5h3.5L12 18V6L7.5 9.5zM16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11')}${tool('softer', 'Softer', 'M4 9.5v5h3.5L12 18V6L7.5 9.5zM16 10.5a2 2 0 0 1 0 3')}${tool('reverse', 'Reverse', 'M4 12a8 8 0 1 0 2.3-5.7M4 4v5h5')}</div></div>
      <div class="sl-lib" hidden><div class="sl-libin" role="dialog" aria-modal="true"><header><b>Choose a Sound</b><button type="button" class="sl-x" aria-label="Back">Back</button></header>
        <div class="sl-grid">${Object.keys(LIB).map((n) => `<div class="ch5-libitem"><button type="button" data-add="${n}"><span>${wave({ notes: LIB[n] })}</span><small>${n}</small></button><button type="button" class="ch5-hear" data-hear="${n}" aria-label="Hear ${n}" title="Hear it">${icon('M8 5.5v13l10.5-6.5z')}</button></div>`).join('')}</div></div></div></div>`,
    `<div class="ch5-rec"><div class="ch5-recbox"><div class="ch5-meter"><i></i></div><p class="ch5-msg" aria-live="polite">Press Record, then speak or make a sound.</p>
        <div class="ch5-acts"><button type="button" class="ch5-recbtn" aria-pressed="false"><i></i><span>Record</span></button><button type="button" class="pill ghost ch5-playrec" disabled>${icon('M8 5.5v13l10.5-6.5z')}Play</button></div>
        <button type="button" class="ch5-sample">No microphone? Use a sample sound instead</button></div>
      <div class="ch5-use"><p>Then use it in a block. Click to run it:</p><button type="button" class="st-run ch5-startrec" disabled>${sb(['sound', 's', 'start sound [recording1]'])}</button><div class="ch5-recwave"></div></div></div>`,
    `<div class="sc-play">${stagebox('', A)}</div>`,
  ];
  const wrapped = scenes.map((h, i) => `<div class="ch3-step">${missionTabs(MISSIONS[i].map(([k, t, what]) => [k, t, `<p>${what}</p>`]))}${h}</div>`);
  const { sc, tk, has } = chapterPage(el, p, { id: CH5_ID, num: 5, title: 'Sound Blocks', key: 'ch5:goals', steps: CH5_STEPS, learn: LEARN, real: REAL, words: WORDS, scenes: wrapped, quiz: QUIZ,
    doneText: 'You can play and stop sounds, change their volume and pitch, pick and edit sounds from the library, record your own, and you made Abby talk and walk.' });

  // the glow shows where to click, only for the open mission, and only until it is done; steps 2 and 3 start each mission with a fresh script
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
  wireExplorer(sc[0], EXPLORE, (i, ran, rep) => { sc[0].querySelector('.ch3-what').textContent = EXPLORE[i][2]; if (rep) return t(0, 2); if (i <= 1) t(0, 0); if (ran.size >= 5) t(0, 1); }, STAGE);

  // 2 · play a sound
  plays[1] = play(sc[1].querySelector('.sc-play'), ['playUntil', 'startSound', 'stopSounds', 'wait', 'sayNow', 'nextCostume', 'repeat'], [B('playUntil', 'Pop')], (m) => {
    if (all(m).filter((b) => b.op === 'playUntil').length >= 2) t(1, 0);
    if (uses(m, 'startSound')) t(1, 1);
    if (uses(m, 'stopSounds')) t(1, 2);
  }, opts());

  // 3 · volume and pitch: note how each sound was played
  { let heard = [];
    const spy = (name, sp) => { heard.push({ volume: sp.volume, pitch: sp.pitch }); return sound(name, sp); };
    plays[2] = play(sc[2].querySelector('.sc-play'), ['changeVol', 'setVol', 'changePitch', 'setPitch', 'clearSoundFx', 'playUntil', 'repeat', 'wait'], [B('setVol', 50), B('playUntil', 'Chime')], (m) => {
      if (heard.some((h) => h.volume < 100)) t(2, 0);
      if (heard.some((h) => h.pitch > 0)) t(2, 1);
      if (all(m).some((b) => b.op === 'repeat' && b.body.some((x) => x.op === 'changePitch') && b.body.some((x) => x.op === 'playUntil'))) t(2, 2);
      if (uses(m, 'clearSoundFx')) t(2, 3);
      heard = [];
    }, opts({ sound: spy }));
    sc[2].querySelector('.sc-go').addEventListener('click', () => { heard = []; }, true); }

  // 4 · the Sounds tab: the sprite's sounds, the library, and editing
  { const root = sc[3], mine = ['Pop'];
    let cur = 'Pop';
    const draw = () => {
      root.querySelector('.ch5-tiles').innerHTML = mine.map((n, i) => `<button type="button" class="sl-tile${n === cur ? ' on' : ''}" data-snd="${esc(n)}"><i>${i + 1}</i>${icon('M4 9.5v5h3.5L12 18V6L7.5 9.5zM15.5 9a4.5 4.5 0 0 1 0 6')}<small>${esc(n)}</small></button>`).join('');
      root.querySelector('.ch5-name').value = cur; root.querySelector('.ch5-wave').innerHTML = wave(bank.get(cur));
    };
    root.addEventListener('click', (e) => {
      const tg = e.target, tile = tg.closest('[data-snd]'), add = tg.closest('[data-add]'), hear = tg.closest('[data-hear]'), fx = tg.closest('[data-fx]');
      if (tg.closest('.ch5-choose')) { root.querySelector('.sl-lib').hidden = false; return; }
      if (tg.closest('.sl-x')) { root.querySelector('.sl-lib').hidden = true; return; }
      if (hear) { playSound(bank.get(hear.dataset.hear)); return; }
      if (add) { let n = add.dataset.add, k = 2; while (mine.includes(n)) n = `${add.dataset.add}${k++}`; bank.set(n, { ...bank.get(add.dataset.add) }); mine.push(n); cur = n; root.querySelector('.sl-lib').hidden = true; t(3, 0); draw(); return; }
      if (tile) { cur = tile.dataset.snd; draw(); return; }
      if (!fx) return;
      const snd = bank.get(cur), k = fx.dataset.fx;
      if (k === 'play') { stopAll(); playSound(snd); if (mine.indexOf(cur) > 0) t(3, 1); return; }
      if (k === 'faster') snd.rate = (snd.rate || 1) * 1.25; if (k === 'slower') snd.rate = (snd.rate || 1) / 1.25;
      if (k === 'louder') snd.gain = Math.min(2, (snd.gain || 1) * 1.25); if (k === 'softer') snd.gain = (snd.gain || 1) / 1.25;
      if (k === 'reverse') snd.reverse = !snd.reverse;
      stopAll(); playSound(snd); t(3, 2); draw();
    });
    draw(); }

  // 5 · record your own sound (the browser asks for the microphone); a sample stands in when there is none
  { const root = sc[4], btn = root.querySelector('.ch5-recbtn'), msg = root.querySelector('.ch5-msg'), playBtn = root.querySelector('.ch5-playrec'), use = root.querySelector('.ch5-startrec');
    let rec = null;
    const saved = (snd, how) => { bank.set('recording1', snd); msg.textContent = `${how} Saved as recording1.`; playBtn.disabled = use.disabled = false; root.querySelector('.ch5-recwave').innerHTML = wave(snd); t(4, 0); };
    btn.addEventListener('click', async () => {
      if (rec) { const r = rec; rec = null; btn.setAttribute('aria-pressed', 'false'); btn.querySelector('span').textContent = 'Record'; root.classList.remove('live'); saved(await r.stop(), 'Got it!'); return; }
      try { rec = await record(); btn.setAttribute('aria-pressed', 'true'); btn.querySelector('span').textContent = 'Stop'; root.classList.add('live'); msg.textContent = 'Recording… make a sound, then press Stop.'; }
      catch { msg.textContent = 'The microphone is not available here. Use the sample sound instead.'; }
    });
    root.querySelector('.ch5-sample').addEventListener('click', () => saved({ ...SAMPLE }, 'Here is a sample sound.'));
    playBtn.addEventListener('click', () => { stopAll(); playSound(bank.get('recording1')); t(4, 1); });
    use.addEventListener('click', () => { stopAll(); playSound(bank.get('recording1')); t(4, 2); }); }

  // 6 · the talking character project
  play(sc[5].querySelector('.sc-play'), ['goto', 'costume', 'startSound', 'say', 'move', 'playUntil', 'wait', 'nextCostume', 'backdrop'], [], (m, s) => {
    const goals = [m[0]?.op === 'goto' && +m[0].args[0] === -100 && +m[0].args[1] === 50,
      inOrder(m, [['costume', 'abby-a'], ['startSound', 'Pop']]),
      inOrder(m, [['say', 'Hello!'], ['move', 50]]),
      inOrder(m, [['costume', 'abby-b'], ['startSound', 'Pop'], ['say', 'Hi! how are you?'], ['move', 50]]),
      inOrder(m, [['costume', 'abby-c'], ['startSound', 'Pop'], ['say', 'I am fine, thank you.']])];
    goals.forEach((g, i) => { if (g) t(5, i); });
    if (goals.every(Boolean) && s.costume === 2) t(5, 5);
  }, opts());
  MISSIONS.forEach((ms, i) => { ms.forEach(([k, , , gs]) => gs.every((g) => has(i, g)) && tabDone(sc[i], k)); resume(sc[i]); });
  return [];
}
