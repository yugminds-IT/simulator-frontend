// Console-style entry: a row of tiles, the selected one grows, and its 3D render fills the screen behind a big title.
// ← → choose, Enter plays, Esc goes back. Used for kits (#/) and for Tech Explorers books (#/levels).
import { KITS, levelOf, badgesOf } from './home.js';
import { LEVELS, levelLessons, head } from './levels.js';
import { renderLessonIndex, sysBar, wireMute } from './lesson-index.js';
import { JR_LESSONS, RC_LESSONS, bookBuilds } from './kit.js';
import { scratchArt, scratchList, scratchIds } from './scratch.js';
import { aiIds, AI_ART as AI } from './ai.js';
import { canOpen, openIn, isStaff, session, dashHref, esc } from './access.js';
import { sfx } from './sfx.js';

const LOCK = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';
const MARK = '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M14 17h20a8 8 0 0 1 8 8v9a8 8 0 0 1-8 8H14a8 8 0 0 1-8-8v-9a8 8 0 0 1 8-8zM24 17v-7M2.5 26v7M45.5 26v7M15 25.5l5 4-5 4M28 33.5h7"/><circle cx="24" cy="7" r="3.6"/></svg>';
const GRID = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>';
const LOCKED = '#5b6a88'; // a locked tile's colour: the screen goes grey instead of lighting up
const COVER = { 1: '#1f78dc', 2: '#3a2c72', 3: '#5e2449' };
const BOOK_THUMB = { 1: 'l1_parts', 2: 'l2_parts', 3: 'l3_car' };
const store = { get: (k) => { try { return sessionStorage.getItem(`lx:${k}`); } catch { return null; } }, set: (k, v) => { try { sessionStorage.setItem(`lx:${k}`, v); } catch { /* private mode */ } } };

/** footer pieces shared by the launchers and the subject page */
const trophies = (badges) => `<ul class="lx-trophies" aria-label="Trophies">${badges.map(([n, how, got, d]) => `<li class="${got ? 'got' : ''}" title="${esc(n)}: ${got ? 'unlocked' : esc(how)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg><span class="sr">${esc(n)}, ${got ? 'unlocked' : 'locked'}</span></li>`).join('')}<li class="lx-tcount">${badges.filter((b) => b[2]).length} of ${badges.length} trophies</li></ul>`;

/** Why a tile is locked, in the player's words. */
const lockText = (book) => (canOpen(book) ? null : session()?.user.role === 'teacher' ? 'Not given to you yet. A YugMinds admin chooses your levels.' : 'Not given to you yet. Ask your teacher for it.');
/** a shelf meter: how many of these builds are finished (p.built: Set of build ids) */
const builds = (ids, p) => ['Builds done', ids.filter((b) => p.built?.has(b)).length, ids.length];
const RC1 = RC_LESSONS.filter((l) => !l.book), RC2 = RC_LESSONS.filter((l) => l.book === 2);
/** Lock for a module or kit: open when any of its books is. */
const lockAll = (key, value, book) => (openIn(key, value).length ? null : lockText(book));

/** p: { lessons, done, built, checks, buildChecks, jrLast, parts, scratchDone } (same as renderHome) */
export function kitItems(p) {
  const finished = p.lessons.filter((l) => p.done.has(l.id)).length;
  const robo = KITS.find((k) => k.id === 'robo-coders'), jr = KITS.find((k) => k.jr), rcb = KITS.find((k) => k.rc);
  return [
    { id: 'robo', name: 'Robo Coders', title: robo.name, blurb: robo.blurb, accent: '#2563eb', thumb: 'base+', // fully assembled board
      tags: ['3 books', `${p.parts} parts`, 'Blocks and C++'], play: { label: 'Choose a book', href: '#/levels' },
      meters: [['Projects done', finished, p.lessons.length], builds([1, 2, 3].flatMap((n) => bookBuilds(levelLessons(n))), p), ['Build checks', p.checks, p.buildChecks]],
      locked: lockAll('kit', 'Robo Coders kit', 'l1') },
    { id: 'jr', name: 'Jr. Explorer', title: jr.name, blurb: jr.blurb, accent: '#1b9a47', thumb: jr.thumb,
      tags: ['No coding', '3 books', '2 motors'], play: { label: 'Choose a book', href: '#/jr' },
      meters: [['Lessons done', JR_LESSONS.filter((l) => p.done.has(l.id)).length, JR_LESSONS.length], builds(bookBuilds(JR_LESSONS), p)],
      alt: { label: 'Explore parts', href: '#/jr/part/jr_board' }, locked: lockText('jr') },
    { id: 'rc', name: 'ESP32 Board', title: rcb.name, blurb: rcb.blurb, accent: '#0d9488', thumb: rcb.thumb,
      tags: ['Battery inside', 'Type-C charging', '3 books'], play: { label: 'Choose a book', href: '#/rc' },
      meters: [['Lessons done', RC_LESSONS.filter((l) => p.done.has(l.id)).length, RC_LESSONS.length], builds(bookBuilds(RC_LESSONS), p)], alt: { label: 'Open the board', href: '#/rc/part/rc_board' }, locked: lockText('r1') },
    ...(isStaff() ? [{ id: 'dash', name: 'Dashboard', title: 'Dashboard', system: true, accent: '#5b6a88', icon: GRID,
      blurb: session().user.role === 'admin' ? 'Push kits and books to schools, grades and sections. Open student sign-in.' : 'Your classes and the books your school was given. Switch a book off for one student.',
      play: { label: 'Open dashboard', href: dashHref() } }] : []),
  ];
}

/** A book that is still being written: shown on the shelf, locked. */
const soonBook = ({ id, series, n, ac, theme, blurb, art, thumb }) => ({ id, name: `Level ${n}`, title: `Level ${n}: ${theme}`, series, cover: n, accent: ac, art, thumb,
  tags: ['Coming soon'], blurb, locked: 'Coming soon. This book is still being written.' });

/** #/jr: the Jr. Explorer books. Level 1 is the Jr. lessons we have; Levels 2 and 3 are still being written. p: { done, jrLast } */
export function jrItems(p) {
  const got = JR_LESSONS.filter((l) => p.done.has(l.id)).length;
  const soon = (n, ac, theme, blurb) => soonBook({ id: `j${n}`, series: 'Jr. Explorer', n, ac, theme, blurb, thumb: 'jr_board' });
  return [
    { id: 'j1', name: 'Level 1', title: 'Level 1: Inputs and outputs', series: 'Jr. Explorer', cover: 1, accent: '#1b9a47', thumb: 'grid:2:button,touch,led,buzzer', // two inputs above, two outputs below
      tags: [`${JR_LESSONS.length} lessons`, 'No coding', '4 inputs, 4 outputs'], blurb: 'Plug in a button and a light, press, and watch it work. Then make two inputs steer a motor.',
      play: { label: 'Open book', href: '#/jr/1' }, alt: { label: 'Explore the parts', href: '#/jr/part/jr_board' },
      meters: [['Lessons done', got, JR_LESSONS.length], builds(bookBuilds(JR_LESSONS), p)], locked: lockText('jr') },
    soon(2, '#15803d', 'Sensors', 'Add sensors that feel light, sound and touch, and make the board react on its own.'),
    soon(3, '#166534', 'Moving robots', 'Put motors and sensors together and build robots that move.'),
  ];
}

/** #/rc: the ESP32 Board kit books. Levels 1 and 2 are the lessons we have (lesson `book`); Level 3 is still being written. p: { done, rcLast, rcLast2 } */
export function rcItems(p = { done: new Set() }) {
  const L2 = RC_LESSONS.filter((l) => l.book === 2), L1 = RC_LESSONS.filter((l) => !l.book), got = L1.filter((l) => p.done.has(l.id)).length, got2 = L2.filter((l) => p.done.has(l.id)).length;
  const n = (k) => `${k} lesson${k === 1 ? '' : 's'}`;
  const soon = (n, ac, theme, blurb) => soonBook({ id: `r${n}`, series: 'ESP32 Board', n, ac, theme, blurb, thumb: 'rc_board+' });
  return [
    { id: 'r1', name: 'Level 1', title: 'Level 1: Meet the board', series: 'ESP32 Board', cover: 1, accent: '#0d9488', thumb: 'grid:2:leds,hcsr04,ldr_mod,fc51', // its first projects' modules
      tags: [n(L1.length), 'Blocks and C++', 'Jumper wires'], blurb: 'Get to know the ESP32 board on its battery box, then wire and code your first projects one at a time.',
      play: { label: 'Open book', href: '#/rc/1' }, alt: { label: 'Open the board', href: '#/rc/part/rc_board' },
      meters: [['Lessons done', got, L1.length], builds(bookBuilds(RC1), p)], locked: lockText('r1') },
    { id: 'r2', name: 'Level 2', title: 'Level 2: Motors and sensors', series: 'ESP32 Board', cover: 2, accent: '#0f766e', thumb: 'rc_car',
      tags: [n(L2.length), 'Sensors and alarms', 'Blocks and C++'], blurb: 'Read sensors and make the board react on its own: lights and a buzzer that warn when something comes close.',
      play: { label: 'Open book', href: '#/rc/2' }, alt: { label: 'Open the board', href: '#/rc/part/rc_board' },
      meters: [['Lessons done', got2, L2.length], builds(bookBuilds(RC2), p)], locked: lockText('r2') },
    soon(3, '#115e59', 'Robot projects', 'Put it all together and build robots that move on their own.'),
  ];
}

/** #/ai: the AI & ML books. Level 1 is the AI lessons we have (#/aiml); Levels 2 and 3 are still being written. p: { done } */
export function aiItems(p) {
  const art = `<span class="lx-ai">${AI}</span>`, got = aiIds.filter((x) => p.done.has(x)).length;
  return [
    { id: 'a1', name: 'Level 1', title: 'Level 1: Teach a computer', series: 'AI & ML', cover: 1, accent: '#8b5cf6', art,
      tags: [`${aiIds.length} of 11 lessons ready`, 'No kit needed'], blurb: 'Find out what AI is, then train a model to recognise pictures, words and sounds from your own examples.',
      play: { label: got < aiIds.length ? 'Open lessons' : 'Review the lessons', href: '#/aiml' }, meters: [['Lessons done', got, aiIds.length]], locked: lockText('a1') },
    soonBook({ id: 'a2', series: 'AI & ML', n: 2, ac: '#7c3aed', theme: 'Smart projects', art, blurb: 'Use your trained models inside your own projects so they react to what they see and hear.' }),
    soonBook({ id: 'a3', series: 'AI & ML', n: 3, ac: '#6d28d9', theme: 'AI robots', art, blurb: 'Give a robot eyes and ears: let it follow, sort and respond using AI.' }),
  ];
}

/** #/coding: the Block coding books. Level 1 is the Scratch lessons we have; Levels 2 and 3 are still being written. p: { done } */
export function codingItems(p) {
  const list = scratchList(), got = list.filter((x) => p.done.has(x.id)).length, next = list.find((x) => !p.done.has(x.id));
  const soon = (n, ac, theme, blurb) => soonBook({ id: `c${n}`, series: 'Block Coding', n, ac, theme, blurb, art: scratchArt() });
  return [
    { id: 'c1', name: 'Level 1', title: 'Level 1: Scratch basics', series: 'Block Coding', cover: 1, accent: '#e8780f', art: scratchArt(),
      tags: [`${scratchIds.length} lessons`, 'No kit needed'], blurb: 'Snap colourful blocks together and make a cat talk, glide, dance and tell stories.',
      play: { label: next ? 'Open lessons' : 'Review the lessons', href: '#/scratch' }, // the book opens on its lessons index
      meters: [['Lessons done', got, scratchIds.length]], locked: lockText('scratch') },
    soon(2, '#c2410c', 'Games and stories', 'Make your own games and animated stories with variables, loops and messages.'),
    soon(3, '#9a3412', 'Bigger projects', 'Plan and build bigger projects from start to finish.'),
  ];
}

/** p: { done, name(partId) } → one tile per Tech Explorers book */
export function bookItems(p) {
  return LEVELS.map((l) => {
    const ready = l.projects.filter((x) => x.lesson), got = ready.filter((x) => p.done.has(x.lesson)).length;
    return { id: `l${l.n}`, name: `Level ${l.n}`, title: `Level ${l.n}: ${l.theme}`, blurb: l.blurb, accent: COVER[l.n], thumb: BOOK_THUMB[l.n],
      cover: l.n, tags: [`${l.projects.length} projects`, `${l.parts.length} new parts`], note: `New parts: ${l.parts.map((x) => p.name(x)).join(', ')}`,
      play: { label: 'Open book', href: `#/level/${l.n}` }, alt: { label: 'Explore the parts', href: `#/l${l.n}/part/${l.parts[0]}` },
      meters: [['Projects done', got, l.projects.length], builds(bookBuilds(levelLessons(l.n)), p)], locked: lockText(`l${l.n}`) };
  });
}

/**
 * el: #home. o: { key, heading, items, initial?, back?: href, backLabel?, hud?: { lessons, done, checks }, book?: html, foot?: html }.
 * Returns the thumbnails to render: small ones for tiles, big ones for the backdrop.
 */
export function renderLauncher(el, o) {
  const { items } = o;
  const saved = items.findIndex((x) => x.id === store.get(o.key));
  let at = saved >= 0 ? saved : Math.max(0, o.initial ?? 0);
  if (items[at]?.locked) at = Math.max(0, items.findIndex((x) => !x.locked));
  const hud = o.hud && !isStaff() && (() => { // staff are not tracked: no XP or trophies
    const total = o.hud.lessons.length, finished = o.hud.lessons.filter((l) => o.hud.done.has(l.id)).length, lv = levelOf(finished + (o.hud.scratchDone || 0), o.hud.xpChecks ?? o.hud.checks);
    const badges = badgesOf(finished, total, o.hud.xpChecks ?? o.hud.checks);
    return { lv, badges };
  })();
  el.innerHTML = `<div class="lx" style="--ac:${items[at].locked ? LOCKED : items[at].accent}">
    <div class="lx-bg" aria-hidden="true">${items.map((x, i) => `<div class="lx-art${i === at ? ' on' : ''}${x.locked ? ' locked' : ''}" data-i="${i}" style="--ac:${x.accent}">${x.art ? `<div class="lx-art-html">${x.art}</div>` : x.thumb ? `<span data-big="${x.thumb}" data-fit="${x.thumb === 'base+' || /board/.test(x.thumb) ? 1 : 1.4}"></span>` : ''}</div>`).join('')}</div>
    <header class="hhead lx-top"><a class="hmark" href="#/" aria-label="Robo Coders home">${MARK}<span>Robo Coders</span></a>
      ${o.back ? `<a class="lx-back" href="${o.back}">${esc(o.backLabel || 'Back')}</a>` : ''}
      ${hud ? `<div class="lx-lvl" aria-label="Level ${hud.lv.level}, ${hud.lv.xp} XP"><b>${hud.lv.level}</b><span><i style="width:${(hud.lv.into / (hud.lv.into + hud.lv.next)) * 100}%"></i></span><small>${hud.lv.xp.toLocaleString('en-IN')} XP</small></div>` : ''}</header>
    <main class="lx-main">
      ${o.book ? o.book : `<h1 class="lx-h">${esc(o.heading)}</h1>`}
      <div class="lx-row" role="listbox" aria-label="${esc(o.heading)}" aria-orientation="horizontal">${items.map((x, i) => `${x.system && !items[i - 1]?.system ? '<span class="lx-sep" aria-hidden="true"></span>' : ''}
        <button class="lx-tile${x.locked ? ' locked' : ''}${x.system ? ' sys' : ''}" role="option" data-i="${i}" aria-selected="${i === at}" tabindex="${i === at ? 0 : -1}" style="--ac:${x.accent}">
          ${x.cover ? `<span class="lx-cover"><b>${esc(x.series || 'Tech Explorers')}</b><i>Level ${x.cover}</i></span>` : x.icon ? `<span class="lx-icon">${x.icon}</span>` : x.art ? `<span class="lx-mini">${x.art}</span>` : `<span class="lx-shot" data-thumb="${x.thumb}"></span>`}
          ${x.seq ? `<span class="lx-seq">${x.seq}</span>` : ''}${x.done ? '<span class="lx-done" title="Done"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span>' : ''}
          ${x.locked ? `<span class="lx-lock">${LOCK}</span>` : x.meters?.[0]?.[2] && !isStaff() ? `<span class="lx-prog" aria-hidden="true"><i style="width:${(x.meters[0][1] / x.meters[0][2]) * 100}%"></i></span>` : ''}<span class="lx-name">${esc(x.name)}</span></button>`).join('')}</div>
      <section class="lx-info" aria-live="polite"></section>
    </main>
    <footer class="lx-foot">
      ${o.foot ? o.foot : hud ? trophies(hud.badges) : '<span></span>'}${sysBar(o.back)}</footer></div>`;
  const root = el.querySelector('.lx'), tiles = [...root.querySelectorAll('.lx-tile')], info = root.querySelector('.lx-info');
  const show = (i, focus) => {
    if (focus !== undefined && i !== at) sfx.move(); // user moved: tick
    at = i; const x = items[i];
    store.set(o.key, x.id);
    root.style.setProperty('--ac', x.locked ? LOCKED : x.accent);
    tiles.forEach((t, j) => { t.setAttribute('aria-selected', String(j === i)); t.tabIndex = j === i ? 0 : -1; });
    root.querySelectorAll('.lx-art').forEach((a) => a.classList.toggle('on', +a.dataset.i === i));
    info.innerHTML = `<h2 class="lx-title">${esc(x.title)}</h2>
      ${x.tags ? `<ul class="lx-tags">${x.tags.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}
      <p class="lx-blurb">${esc(x.blurb)}</p>${x.note ? `<p class="lx-note">${esc(x.note)}</p>` : ''}
      ${x.locked ? `<p class="lx-locked">${LOCK}<span>${esc(x.locked)}</span></p>`
        : `<div class="lx-acts"><a class="lx-play" href="${x.play.href}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l13-7.5z"/></svg>${esc(x.play.label)}</a>${x.alt ? `<a class="lx-alt" href="${x.alt.href}">${esc(x.alt.label)}</a>` : ''}</div>`}
      ${x.meters && !x.locked && !isStaff() ? `<dl class="lx-meters">${x.meters.map(([k, n, of]) => `<div><dt>${esc(k)}</dt><dd>${n} of ${of}</dd><span><i style="width:${of ? (n / of) * 100 : 0}%"></i></span></div>`).join('')}</dl>` : ''}`;
    if (focus) tiles[i].focus();
  };
  show(at);
  // a long row of tiles (a book's projects) reaches over the 3D art on the right: then the art moves below the row instead of behind it
  const row = root.querySelector('.lx-row'), place = () => {
    if (!root.isConnected) return ro.disconnect(); // this launcher was replaced: stop watching it
    const box = root.getBoundingClientRect(), r = row.getBoundingClientRect(), end = Math.min(r.right, tiles.at(-1).getBoundingClientRect().right);
    const low = end > box.left + box.width * 0.5;
    root.classList.toggle('lx-low', low);
    root.style.setProperty('--art-top', `${Math.round(r.bottom - box.top + 8)}px`);
  };
  const ro = new ResizeObserver(place);
  ro.observe(root); // also runs place() once now
  const go = (href, sound = sfx.play) => { sound(); location.hash = href; };
  const press = () => (items[at].locked ? sfx.locked() : go(items[at].play.href)); // the selected tile pressed again, or Enter
  tiles.forEach((t, i) => t.addEventListener('click', () => (i === at ? press() : show(i, false))));
  info.addEventListener('click', (e) => { if (e.target.closest('.lx-play, .lx-alt')) sfx.play(); });
  root.querySelector('.lx-back')?.addEventListener('click', () => sfx.back());
  wireMute(root);
  const onKey = (e) => {
    if (!document.body.contains(root)) return removeEventListener('keydown', onKey); // left the launcher
    if (e.target.closest?.('input, textarea, select') || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); show((at + (e.key === 'ArrowRight' ? 1 : -1) + items.length) % items.length, true); }
    else if (e.key === 'Enter' && (e.target === document.body || e.target.classList?.contains('lx-tile'))) { e.preventDefault(); press(); }
    else if (e.key === 'Escape' && o.back) go(o.back, sfx.back);
  };
  addEventListener('keydown', onKey);
  return [...root.querySelectorAll('[data-thumb]')].map((d) => ({ el: d, model: d.dataset.thumb }))
    .concat([...root.querySelectorAll('[data-big]')].map((d) => ({ el: d, model: d.dataset.big, size: [1400, 900, +d.dataset.fit] })));
}

/** #/level/n: a Tech Explorers book's lessons index. Lessons open one by one (Learn in the workspace, then its build).
 *  p: { states (lessonStates of the book), staff, name(partId), firstNew(n) } → the 3D shots to render */
export function renderBookHub(el, n, p) {
  const l = LEVELS.find((x) => x.n === n), uses = Object.fromEntries(l.projects.filter((x) => x.lesson).map((x) => [x.lesson, x.uses]));
  const list = p.states.map((x) => (x.kitbox ? { ...x, sub: 'Meet every part in your kit box', art: '<span class="sc-thumb te-thumb" data-thumb="base"></span>' }
    : { ...x, sub: `Uses: ${uses[x.id].map((u) => p.name(u)).join(', ')}`, art: `<span class="sc-thumb te-thumb" data-thumb="${uses[x.id][0]}"></span>` }));
  const acts = `${n === 3 ? '<a class="pill ghost" href="#/l3/build/parts">Chassis assembly</a>' : ''}`;
  renderLessonIndex(el, { cls: 'te-page', head: head('<a class="pill ghost" href="#/levels">All books</a>'), art: `<span class="te-hero" data-big="${BOOK_THUMB[n]}" data-fit="1"></span>`,
    title: `Level ${n}: ${l.theme}`, lede: 'Lessons open one by one: build and code the project, and the next lesson unlocks.', noQuiz: true, list, staff: p.staff, acts });
  return [...el.querySelectorAll('[data-thumb]')].map((d) => ({ el: d, model: d.dataset.thumb })).concat([...el.querySelectorAll('[data-big]')].map((d) => ({ el: d, model: d.dataset.big, size: [1100, 760, 1] })));
}

/** #/jr/1, #/rc/1, #/rc/2: a Jr. Explorer or ESP32 Board book's lessons index. No quiz: lessons open one by one, each when the one before it is finished.
 *  p: { states (lessonStates + { uses, thumb }), staff (locked lessons open as a preview) } → the 3D shots to render */
export function renderKitHub(el, kit, n, p) {
  const b = (kit === 'jr' ? jrItems : rcItems)({ done: new Set() }).find((x) => x.cover === n);
  const list = p.states.map((x) => ({ ...x, sub: x.uses.length ? `Uses: ${x.uses.join(', ')}` : '', art: `<span class="sc-thumb te-thumb" data-thumb="${x.thumb}"></span>` }));
  renderLessonIndex(el, { cls: 'te-page', noQuiz: true, head: head(`<a class="pill ghost" href="#/${kit}">All books</a>`), art: `<span class="te-hero" data-big="${b.thumb}" data-fit="1"></span>`,
    title: b.title, lede: `${b.blurb} Lessons open one by one: finish a lesson and the next one unlocks.`, list, staff: p.staff, acts: `<a class="pill ghost" href="#/${kit}/part/${kit}_board">Explore the parts</a>` });
  return [...el.querySelectorAll('[data-thumb]')].map((d) => ({ el: d, model: d.dataset.thumb })).concat([...el.querySelectorAll('[data-big]')].map((d) => ({ el: d, model: d.dataset.big, size: [1100, 760, 1] })));
}

/**
 * #/ after sign-in: pick a subject. Block coding → Scratch, Robotics → the kit picker (#/robotics), AI & ML is coming.
 * p: { scratchDone, scratchTotal, projectsDone, projectsTotal, lessons, done, checks } (lessons/done/checks: the trophies, as in the kit picker). Returns the 3D shot to render (the Robotics board).
 */
export function renderSubjects(el, p) {
  const meter = (n, of, what) => isStaff() ? '' : `<p class="sj-meter"><span><i style="width:${of ? (n / of) * 100 : 0}%"></i></span>${n} of ${of} ${what}</p>`;
  // each subject is its object lying on the cutting mat, with a taped paper label under it (tilted a little, each its own way)
  const card = (x, i) => {
    const look = `--ac:${x.ac};--i:${i};--tilt:${[-1.6, 0.7, 1.3][i]}deg`;
    const inner = `<div class="sj-art" aria-hidden="true">${x.art}</div>
      <div class="sj-body"><span class="sj-age">Ages ${x.age}</span><h2>${x.name}</h2><p>${x.blurb}</p>${x.locked ? '' : x.meter || ''}
        ${x.locked ? `<p class="sj-lock">${LOCK}<span>${esc(x.locked)}</span></p>` : `<span class="sj-go">${x.go}<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l13-7.5z"/></svg></span>`}</div>`;
    return x.locked ? `<li class="sj-card locked" style="${look}" aria-disabled="true">${inner}</li>`
      : `<li style="display:contents"><a class="sj-card" style="${look}" href="${x.href}">${inner}</a></li>`;
  };
  const subjects = [
    { name: 'Block coding', age: '7+', ac: '#ff8c1a', href: '#/coding', go: 'Choose a book', art: `<span class="sj-shot sj-cat" data-big="cat" data-size="760,760,0.9"></span><div class="sj-blocks">${scratchArt()}</div>`,
      blurb: 'Snap colourful blocks together to make a cat talk, glide and dance. No kit needed.',
      meter: meter(p.scratchDone, p.scratchTotal, 'lessons done'), locked: lockAll('module', 'coding', 'scratch') },
    { name: 'Robotics', age: '10+', ac: '#2459d6', href: '#/robotics', go: 'Choose a kit', art: '<span class="sj-shot" data-big="l3_car"></span>',
      blurb: 'Build real robot kits in 3D, wire every pin, then code the ESP32 with blocks or C++.',
      meter: meter(p.projectsDone, p.projectsTotal, 'projects done'), locked: lockAll('module', 'robotics', 'l1') },
    { name: 'AI &amp; ML', age: '10+', ac: '#8b5cf6', href: '#/ai', go: 'Choose a book', art: '<div class="sj-ai"></div>', // the cat and dog trays, drawn once ai-common.js loads
      blurb: 'Train a model to recognise pictures, words and sounds, then use it in your projects.',
      meter: meter(aiIds.filter((x) => p.done.has(x)).length, aiIds.length, 'lessons done'), locked: lockAll('module', 'ai', 'a1') },
  ];
  // Students: "Your books", one cover per book their teacher gave them, straight into it (the same tiles as the book pickers).
  const student = session()?.user.role === 'student';
  const mine = student ? [...codingItems(p), ...aiItems(p), ...bookItems({ ...p, name: () => '' }), ...rcItems(p), ...jrItems(p)].filter((x) => !x.locked && x.play) : [];
  const shelf = mine.length ? `<nav class="sj-mine" aria-labelledby="sj-mine-h"><h2 id="sj-mine-h">Your books</h2><ul>${mine.map((x) => {
    const [, n, of] = x.meters?.[0] ?? [], what = x.meters?.[0]?.[0].replace(/ done$/, '').toLowerCase(), [, bn, bof] = x.meters?.find((m) => m[0] === 'Builds done') ?? [];
    return `<li><a href="${x.play.href}" style="--ac:${x.accent}"><span class="lx-cover lx-cover-sm" aria-hidden="true"><b>${esc(x.series || 'Tech Explorers')}</b><i>Level ${x.cover}</i></span>
      <span class="sj-mt"><b>${esc(x.title.replace(/^Level \d+: /, ''))}</b><small>${esc(x.series || 'Robo Coders')}, Level ${x.cover}</small>
      ${of ? `<span class="sj-meter"><span><i style="width:${(n / of) * 100}%"></i></span>${n} of ${of} ${esc(what)}${bof ? `, ${bn} of ${bof} built` : ''}</span>` : ''}</span></a></li>`;
  }).join('')}</ul></nav>` : '';
  const first = session()?.user.name.split(' ')[0];
  const head = !student ? '<h1 class="sj-h">What would you like to do?</h1><p class="sj-sub">Pick a subject to start.</p>'
    : `<h1 class="sj-h">Hi ${esc(first)}.</h1><p class="sj-sub">${mine.length ? 'Jump back into one of your books, or pick a subject.' : 'Your teacher hasn’t given you a book yet. Ask them, and it shows up here.'}</p>`;
  const land = !store.get('sjLanded'); store.set('sjLanded', '1'); // the labels land on the mat once a visit, not on every return
  el.innerHTML = `<div class="lx sj${land ? ' land' : ''}" style="--ac:#2563eb">
    <header class="hhead lx-top"><a class="hmark" href="#/" aria-label="Robo Coders home">${MARK}<span>Robo Coders</span></a></header>
    <main class="sj-main"><div class="sj-top"><div>${head}</div>${shelf}</div>
      <ul class="sj-row">${subjects.map(card).join('')}</ul></main>
    <footer class="lx-foot">${isStaff() ? '<span></span>' : trophies(badgesOf(p.lessons.filter((l) => p.done.has(l.id)).length, p.lessons.length, p.checks))}${sysBar()}</footer></div>`;
  const root = el.querySelector('.sj'), cards = [...root.querySelectorAll('a.sj-card')];
  cards.forEach((a) => a.addEventListener('click', () => sfx.play()));
  // picking a subject up: pointing at it or moving to it with the keys lifts its label off the mat
  const react = { // each subject's thing answers being picked up (the motion is in CSS: .sj-card.on)
    '#/coding': () => sfx.pick(), // the cat hops
    '#/robotics': () => sfx.pick(), // the car revs and rolls
    '#/ai': (c) => { // the new picture is sorted into the cat tray
      const n = c.querySelector('.sj-new'), t = c.querySelector('.sj-tray.cat');
      sfx.pick(); if (!n || !t) return;
      const a = n.getBoundingClientRect(), b = t.getBoundingClientRect();
      n.style.setProperty('--dx', `${b.x + b.width / 2 - a.x - a.width / 2}px`); n.style.setProperty('--dy', `${b.y + b.height / 2 - a.y - a.height / 2}px`);
    },
  };
  const pick = (c) => { if (c.classList.contains('on')) return; cards.forEach((x) => x.classList.toggle('on', x === c)); (react[c.getAttribute('href')] ?? sfx.pick)(c); }; // one soft sound for every subject
  cards.forEach((a) => { a.addEventListener('pointerenter', () => pick(a)); a.addEventListener('focus', () => pick(a)); });
  root.querySelector('.sj-row').addEventListener('pointerleave', () => { if (!cards.includes(document.activeElement)) cards.forEach((x) => x.classList.remove('on')); });
  import('./ai-common.js').then((art) => { // AI & ML: examples sorted into the cat and dog trays, and a new picture the model is sure about
    const box = root.querySelector('.sj-ai');
    if (box) box.innerHTML = `<span class="sj-new">${art.pic('cat', 3)}<b>Cat 96%</b></span>
      <span class="sj-trays"><span class="sj-tray cat">${art.pic('cat', 0)}${art.pic('cat', 1)}<b>Cat</b></span><span class="sj-tray dog">${art.pic('dog', 0)}${art.pic('dog', 1)}<b>Dog</b></span></span>`;
  }).catch(() => {});
  wireMute(root);
  const onKey = (e) => { // ← → move between the subjects you can open; Enter on the focused one opens it (it is a link)
    if (!document.body.contains(root)) return removeEventListener('keydown', onKey);
    if (e.target.closest?.('input, textarea, select') || e.metaKey || e.ctrlKey || e.altKey) return;
    const i = cards.indexOf(document.activeElement) >= 0 ? cards.indexOf(document.activeElement) : cards.findIndex((c) => c.classList.contains('on')); // the focused subject, or the one pointed at
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); cards[i < 0 ? 0 : (i + (e.key === 'ArrowRight' ? 1 : -1) + cards.length) % cards.length].focus(); }
    else if (e.key === 'Enter' && e.target === document.body) { e.preventDefault(); cards[Math.max(0, i)]?.click(); }
  };
  addEventListener('keydown', onKey);
  el.querySelectorAll('.sj-card.locked').forEach((c) => c.addEventListener('click', () => sfx.locked()));
  return [...el.querySelectorAll('[data-big]')].map((d) => ({ el: d, model: d.dataset.big, size: d.dataset.size?.split(',').map(Number) ?? [1100, 760, 1] }));
}

