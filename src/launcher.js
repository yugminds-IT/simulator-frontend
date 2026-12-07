// Console-style entry: a row of tiles, the selected one grows, and its 3D render fills the screen behind a big title.
// ← → choose, Enter plays, Esc goes back. Used for kits (#/) and for Tech Explorers books (#/levels).
import { KITS, levelOf, badgesOf } from './home.js';
import { LEVELS, levelLessons } from './levels.js';
import { JR_LESSONS, RC_BUILD } from './kit.js';
import { scratchArt, scratchList, scratchIds } from './scratch.js';
import { canOpen, isStaff, session, dashHref, esc } from './access.js';
import { sfx, muted, setMuted } from './sfx.js';

const LOCK = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';
const MARK = '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M8 20a22 22 0 0 1 32 0M14 26a13 13 0 0 1 20 0M20 32a5 5 0 0 1 8 0"/><circle cx="24" cy="38" r="3"/></svg>';
const GRID = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>';
const COVER = { 1: '#1f78dc', 2: '#3a2c72', 3: '#5e2449' };
const BOOK_THUMB = { 1: 'led', 2: 'traffic', 3: 'chassis' };
const store = { get: (k) => { try { return sessionStorage.getItem(`lx:${k}`); } catch { return null; } }, set: (k, v) => { try { sessionStorage.setItem(`lx:${k}`, v); } catch { /* private mode */ } } };

/** footer pieces shared by the launchers and the subject page */
const trophies = (badges) => `<ul class="lx-trophies" aria-label="Trophies">${badges.map(([n, how, got, d]) => `<li class="${got ? 'got' : ''}" title="${esc(n)}: ${got ? 'unlocked' : esc(how)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg><span class="sr">${esc(n)}, ${got ? 'unlocked' : 'locked'}</span></li>`).join('')}<li class="lx-tcount">${badges.filter((b) => b[2]).length} of ${badges.length} trophies</li></ul>`;
const sysBar = (back) => `<div class="lx-sys"><button type="button" class="lx-mute" aria-pressed="${muted()}" aria-label="Mute sounds"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z"/><path class="on" d="M16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/><path class="off" d="M16 9l5 6M21 9l-5 6"/></svg></button>
      <p class="lx-keys" aria-hidden="true"><kbd>←</kbd><kbd>→</kbd> choose <kbd>Enter</kbd> play${back ? ' <kbd>Esc</kbd> back' : ''}</p></div>`;
const wireMute = (root) => { const mute = root.querySelector('.lx-mute'); mute.addEventListener('click', () => { const m = !muted(); setMuted(m); mute.setAttribute('aria-pressed', String(m)); if (!m) sfx.move(); }); };

/** Why a tile is locked, in the player's words. */
const lockText = (book) => (canOpen(book) ? null : book === 'scratch' ? 'Only admins can open Scratch for now.' : session()?.user.role === 'student' ? 'Not given to you yet. Ask your teacher for it.' : 'Not available for your account.');

/** p: { lessons, done, checks, buildChecks, jrLast, parts, scratchDone } (same as renderHome) */
export function kitItems(p) {
  const finished = p.lessons.filter((l) => p.done.has(l.id)).length;
  const robo = KITS.find((k) => k.id === 'robo-coders'), jr = KITS.find((k) => k.jr), rcb = KITS.find((k) => k.rc);
  const anyBook = ['l1', 'l2', 'l3'].some(canOpen);
  return [
    { id: 'robo', name: 'Robo Coders', title: robo.name, blurb: robo.blurb, accent: '#2563eb', thumb: 'base+', // fully assembled board
      tags: ['3 books', `${p.parts} parts`, 'Blocks and C++'], play: { label: 'Choose a book', href: '#/levels' },
      meters: [['Projects done', finished, p.lessons.length], ['Build checks', p.checks, p.buildChecks]],
      locked: anyBook ? null : lockText('l1') },
    { id: 'jr', name: 'Jr. Explorer', title: jr.name, blurb: jr.blurb, accent: '#1b9a47', thumb: jr.thumb,
      tags: ['No coding', '3 books', '2 motors'], play: { label: 'Choose a book', href: '#/jr' },
      alt: { label: 'Explore parts', href: '#/jr/part/jr_board' }, locked: lockText('jr') },
    { id: 'rc', name: 'ESP32 Board', title: rcb.name, blurb: rcb.blurb, accent: '#0d9488', thumb: rcb.thumb,
      tags: ['Battery inside', 'Type-C charging', '3 books'], play: { label: 'Choose a book', href: '#/rc' }, alt: { label: 'Open the board', href: '#/rc/part/rc_board' } },
    ...(isStaff() ? [{ id: 'dash', name: 'Dashboard', title: 'Dashboard', system: true, accent: '#5b6a88', icon: GRID,
      blurb: session().user.role === 'admin' ? 'Schools, classes and teachers. Give books and open student sign-in.' : 'Your classes. Give books to a whole section or one student at a time.',
      play: { label: 'Open dashboard', href: dashHref() } }] : []),
  ];
}

const AI = '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M14 18l18 6 18-8M14 18l18 22 18-24M14 46l18-6 18 10M14 46l18-22M32 24v16M50 16l0 34"/><circle cx="14" cy="18" r="4"/><circle cx="14" cy="46" r="4"/><circle cx="32" cy="24" r="4"/><circle cx="32" cy="40" r="4"/><circle cx="50" cy="16" r="4"/><circle cx="50" cy="50" r="4"/></svg>';

/** A book that is still being written: shown on the shelf, locked. */
const soonBook = ({ id, series, n, ac, theme, blurb, art, thumb }) => ({ id, name: `Level ${n}`, title: `Level ${n}: ${theme}`, series, cover: n, accent: ac, art, thumb,
  tags: ['Coming soon'], blurb, locked: 'Coming soon. This book is still being written.' });

/** #/jr: the Jr. Explorer books. Level 1 is the Jr. lessons we have; Levels 2 and 3 are still being written. p: { done, jrLast } */
export function jrItems(p) {
  const got = JR_LESSONS.filter((l) => p.done.has(l.id)).length;
  const soon = (n, ac, theme, blurb) => soonBook({ id: `j${n}`, series: 'Jr. Explorer', n, ac, theme, blurb, thumb: 'jr_board' });
  return [
    { id: 'j1', name: 'Level 1', title: 'Level 1: Inputs and outputs', series: 'Jr. Explorer', cover: 1, accent: '#1b9a47', thumb: 'jr_board',
      tags: [`${JR_LESSONS.length} lessons`, 'No coding', '4 inputs, 4 outputs'], blurb: 'Plug in a button and a light, press, and watch it work. Then make two inputs steer a motor.',
      play: { label: got ? 'Continue' : 'Start', href: `#/jr/lesson/${p.jrLast || JR_LESSONS[0].id}` }, alt: { label: 'Explore the parts', href: '#/jr/part/jr_board' },
      meters: [['Lessons done', got, JR_LESSONS.length]], locked: lockText('jr') },
    soon(2, '#15803d', 'Sensors', 'Add sensors that feel light, sound and touch, and make the board react on its own.'),
    soon(3, '#166534', 'Moving robots', 'Put motors and sensors together and build robots that move.'),
  ];
}

/** #/rc: the ESP32 Board kit books. Level 1 is the board and its Build projects we have; Levels 2 and 3 are still being written. */
export function rcItems() {
  const soon = (n, ac, theme, blurb) => soonBook({ id: `r${n}`, series: 'ESP32 Board', n, ac, theme, blurb, thumb: 'rc_board+' });
  return [
    { id: 'r1', name: 'Level 1', title: 'Level 1: Meet the board', series: 'ESP32 Board', cover: 1, accent: '#0d9488', thumb: 'rc_board+',
      tags: [`${RC_BUILD.length} projects`, 'Battery inside', 'Type-C charging'], blurb: 'Get to know the ESP32 board on its battery box, then wire and code your first projects one at a time.',
      play: { label: 'Open the board', href: '#/rc/part/rc_board' }, alt: { label: 'Build a project', href: `#/rc/build/${RC_BUILD[0].id}` } },
    soon(2, '#0f766e', 'Motors and sensors', 'Drive the two motors through the L293D and read sensors to make the board react.'),
    soon(3, '#115e59', 'Robot projects', 'Put it all together and build robots that move on their own.'),
  ];
}

/** #/ai: the AI & ML books. All three are still being written. */
export function aiItems() {
  const art = `<span class="lx-ai">${AI}</span>`;
  return [
    soonBook({ id: 'a1', series: 'AI & ML', n: 1, ac: '#8b5cf6', theme: 'Teach a computer', art, blurb: 'Train a model to recognise pictures, words and sounds from your own examples.' }),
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
      play: { label: next ? `${got ? 'Continue' : 'Start'}: ${next.title}` : 'Review the lessons', href: (next || list[0]).href }, alt: { label: 'All lessons', href: '#/scratch' },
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
      cover: l.n, tags: [`${l.projects.length} projects`, `New parts: ${l.parts.map((x) => p.name(x)).join(', ')}`],
      play: { label: 'Open book', href: `#/level/${l.n}` }, alt: { label: 'Explore the parts', href: `#/l${l.n}/part/${l.parts[0]}` },
      meters: [['Projects done', got, l.projects.length]], locked: lockText(`l${l.n}`) };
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
  const hud = o.hud && (() => {
    const total = o.hud.lessons.length, finished = o.hud.lessons.filter((l) => o.hud.done.has(l.id)).length, lv = levelOf(finished + (o.hud.scratchDone || 0), o.hud.checks);
    const badges = badgesOf(finished, total, o.hud.checks);
    return { lv, badges };
  })();
  el.innerHTML = `<div class="lx" style="--ac:${items[at].accent}">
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
          ${x.locked ? `<span class="lx-lock">${LOCK}</span>` : ''}<span class="lx-name">${esc(x.name)}</span></button>`).join('')}</div>
      <section class="lx-info" aria-live="polite"></section>
    </main>
    <footer class="lx-foot">
      ${o.foot ? o.foot : hud ? trophies(hud.badges) : '<span></span>'}${sysBar(o.back)}</footer></div>`;
  const root = el.querySelector('.lx'), tiles = [...root.querySelectorAll('.lx-tile')], info = root.querySelector('.lx-info');
  const show = (i, focus) => {
    if (focus !== undefined && i !== at) sfx.move(); // user moved: tick
    at = i; const x = items[i];
    store.set(o.key, x.id);
    root.style.setProperty('--ac', x.accent);
    tiles.forEach((t, j) => { t.setAttribute('aria-selected', String(j === i)); t.tabIndex = j === i ? 0 : -1; });
    root.querySelectorAll('.lx-art').forEach((a) => a.classList.toggle('on', +a.dataset.i === i));
    info.innerHTML = `<h2 class="lx-title">${esc(x.title)}</h2>
      ${x.tags ? `<ul class="lx-tags">${x.tags.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}
      <p class="lx-blurb">${esc(x.blurb)}</p>
      ${x.locked ? `<p class="lx-locked">${LOCK}<span>${esc(x.locked)}</span></p>`
        : `<div class="lx-acts"><a class="lx-play" href="${x.play.href}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l13-7.5z"/></svg>${esc(x.play.label)}</a>${x.alt ? `<a class="lx-alt" href="${x.alt.href}">${esc(x.alt.label)}</a>` : ''}</div>`}
      ${x.meters && !x.locked ? `<dl class="lx-meters">${x.meters.map(([k, n, of]) => `<div><dt>${esc(k)}</dt><dd>${n} of ${of}</dd><span><i style="width:${of ? (n / of) * 100 : 0}%"></i></span></div>`).join('')}</dl>` : ''}`;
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

/** #/level/N as a level select: the projects are the tiles, in book order. p: { done, name(partId) } */
export function renderBookHub(el, n, p) {
  const l = LEVELS.find((x) => x.n === n), lessons = levelLessons(n), ac = COVER[n];
  const [seenN, partsN] = p.parts(n), explored = seenN >= partsN; // components first: open every part, then the projects
  const kit = { id: 'kit', name: 'Explore your kit', title: 'Explore your kit', accent: ac, thumb: 'base+', done: explored,
    blurb: 'Start here: open every part in your kit in 3D to see what it does and where it plugs in. Then the projects begin.', tags: ['Start here', `${seenN} of ${partsN} parts explored`],
    play: { label: explored ? 'Explore again' : seenN ? 'Keep exploring' : 'Start', href: `#/l${n}/part/${p.firstNew(n)}` }, alt: { label: 'Open the kit box', href: `#/l${n}/lesson/kit` } };
  const items = [kit, ...l.projects.map((x, i) => {
    const href = x.build ? `#/l${n}/build/parts` : x.lesson ? `#/l${n}/lesson/${x.lesson}` : null, got = !!x.lesson && p.done.has(x.lesson);
    return { id: x.lesson || `p${i}`, seq: i + 1, name: x.title, title: x.title, accent: ac, thumb: x.uses[0], done: got,
      blurb: lessons.find((k) => k.id === x.lesson)?.lede || (x.build ? 'Put the chassis, motors and wheels together, one step at a time.' : 'This project is coming soon.'),
      tags: [`Project ${i + 1} of ${l.projects.length}`, ...x.uses.map((u) => p.name(u))],
      play: href ? { label: got ? 'Play again' : x.build ? 'Build it' : 'Start', href } : null,
      locked: href ? null : 'Coming soon. This project is still being written.' };
  })];
  const doneN = items.slice(1).filter((x) => x.done).length;
  const book = `<div class="lx-book"><span class="lx-cover lx-cover-sm" style="--ac:${ac}" aria-hidden="true"><b>Tech Explorers</b><i>Level ${n}</i></span>
    <div><h1 class="lx-bh">Level ${n}: ${esc(l.theme)}</h1><p class="lx-bp"><span class="lx-bm"><i style="width:${(doneN / l.projects.length) * 100}%"></i></span>${doneN} of ${l.projects.length} projects done</p></div></div>`;
  const foot = `<div class="lx-parts"><h2>New parts in this book</h2><ul>${l.parts.map((id) => `<li><a href="#/l${n}/part/${id}"><span class="lx-pshot" data-thumb="${id}"></span><span>${esc(p.name(id))}</span></a></li>`).join('')}</ul></div>`;
  const next = items.findIndex((x) => !x.done && !x.locked);
  return renderLauncher(el, { key: `book${n}`, heading: `Level ${n}: ${l.theme}`, items, initial: next < 0 ? 0 : next, back: '#/levels', backLabel: 'All books', book, foot });
}

/**
 * #/ after sign-in: pick a subject. Block coding → Scratch, Robotics → the kit picker (#/robotics), AI & ML is coming.
 * p: { scratchDone, scratchTotal, projectsDone, projectsTotal, lessons, done, checks } (lessons/done/checks: the trophies, as in the kit picker). Returns the 3D shot to render (the Robotics board).
 */
export function renderSubjects(el, p) {
  const meter = (n, of, what) => `<p class="sj-meter"><span><i style="width:${of ? (n / of) * 100 : 0}%"></i></span>${n} of ${of} ${what}</p>`;
  const card = (x) => {
    const inner = `<span class="sj-age">Ages ${x.age}</span><div class="sj-art">${x.art}</div>
      <div class="sj-body"><h2>${x.name}</h2><p>${x.blurb}</p>${x.meter || ''}
        ${x.locked ? `<p class="sj-lock">${LOCK}<span>${esc(x.locked)}</span></p>` : `<span class="sj-go">${x.go}<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l13-7.5z"/></svg></span>`}</div>`;
    return x.locked ? `<li class="sj-card locked" style="--ac:${x.ac}" aria-disabled="true">${inner}</li>`
      : `<li style="display:contents"><a class="sj-card" style="--ac:${x.ac}" href="${x.href}">${inner}</a></li>`;
  };
  const subjects = [
    { name: 'Block coding', age: '7+', ac: '#e8780f', href: '#/coding', go: 'Choose a book', art: `<div class="sj-blocks">${scratchArt()}</div>`,
      blurb: 'Snap colourful blocks together to make a cat talk, glide and dance. No kit needed.',
      meter: meter(p.scratchDone, p.scratchTotal, 'lessons done'), locked: lockText('scratch') },
    { name: 'Robotics', age: '10+', ac: '#2563eb', href: '#/robotics', go: 'Choose a kit', art: '<span class="sj-shot" data-big="base+"></span>',
      blurb: 'Build real robot kits in 3D, wire every pin, then code the ESP32 with blocks or C++.',
      meter: meter(p.projectsDone, p.projectsTotal, 'projects done') },
    { name: 'AI &amp; ML', age: '10+', ac: '#8b5cf6', href: '#/ai', go: 'Choose a book', art: `<span class="sj-icon">${AI}</span>`,
      blurb: 'Train a model to recognise pictures, words and sounds, then use it in your projects.', meter: '<p class="sj-meter">3 books coming soon</p>' },
  ];
  el.innerHTML = `<div class="lx sj" style="--ac:#2563eb">
    <header class="hhead lx-top"><a class="hmark" href="#/" aria-label="Robo Coders home">${MARK}<span>Robo Coders</span></a></header>
    <main class="sj-main"><h1 class="sj-h">What would you like to do?</h1><p class="sj-sub">Pick a subject to start.</p>
      <ul class="sj-row">${subjects.map(card).join('')}</ul></main>
    <footer class="lx-foot">${trophies(badgesOf(p.lessons.filter((l) => p.done.has(l.id)).length, p.lessons.length, p.checks))}${sysBar()}</footer></div>`;
  const root = el.querySelector('.sj'), cards = [...root.querySelectorAll('a.sj-card')];
  cards.forEach((a) => a.addEventListener('click', () => sfx.play()));
  wireMute(root);
  const onKey = (e) => { // ← → move between the subjects you can open; Enter on the focused one opens it (it is a link)
    if (!document.body.contains(root)) return removeEventListener('keydown', onKey);
    if (e.target.closest?.('input, textarea, select') || e.metaKey || e.ctrlKey || e.altKey) return;
    const i = cards.indexOf(document.activeElement);
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); sfx.move(); cards[i < 0 ? 0 : (i + (e.key === 'ArrowRight' ? 1 : -1) + cards.length) % cards.length].focus(); }
    else if (e.key === 'Enter' && i < 0 && e.target === document.body) { e.preventDefault(); cards[0]?.click(); }
  };
  addEventListener('keydown', onKey);
  el.querySelectorAll('.sj-card.locked').forEach((c) => c.addEventListener('click', () => sfx.locked()));
  return [...el.querySelectorAll('[data-big]')].map((d) => ({ el: d, model: d.dataset.big, size: [1100, 760, 1] }));
}

