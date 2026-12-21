// A book's lessons index (Scratch and the Tech Explorers books): lessons open one by one, each is Learn then Quiz,
// and the index tracks where every lesson stands. Also the quiz page for books whose lessons have no quiz of their own.
import { sfx, muted, setMuted } from './sfx.js';
import { isStaff } from './access.js';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

/** Where each lesson stands. A lesson unlocks when the one before it is complete: Learn (+ Quiz) and, if it has one, its build.
 *  list: [{ id, href, title, builds?: [{ href, got: self | help | null, name? ('Chassis'; none = the lesson's own wiring build) }] }] in book order. done: Set of finished lesson ids. learn: { id: [learn steps done, learn steps] }.
 *  A lesson finished before builds were tracked stays open. Staff (teachers, admins) have every lesson and quiz open.
 *  → [{ ...lesson, n, state: done | doing | ready | locked, learn: [done, of], quiz: passed | open | locked, builds }] */
export const lessonStates = (list, done, learn = {}) => list.map((x, i) => {
  const whole = (y) => done.has(y.id) && (y.builds || []).every((b) => b.got), learnt = done.has(x.id), fin = whole(x);
  const [d = 0, t = 0, todo] = learn[x.id] || [], staff = isStaff(), open = staff || learnt || i === 0 || done.has(list[i - 1].id); // learning opens the next lesson; builds are a choice, reminded at the book's end
  return { ...x, n: i + 1, learn: [learnt ? t : d, t], todo: fin ? '' : learnt ? 'its build' : todo, quiz: learnt ? 'passed' : open && (staff || d >= t) ? 'open' : 'locked',
    builds: x.builds || [], href: x.href,
    state: fin ? 'done' : !open ? 'locked' : d || learnt ? 'doing' : 'ready' };
});
/** why lesson x is locked, for the card and the notice: what is still to do in the lesson before it */
export const lockWhy = (list, x, unit = 'Lesson', noQuiz = false) => {
  const p = list[x.n - 2];
  if (p?.kitbox) return `Finish ${p.title} to unlock`; // the book's first chapter: open every part, or Done exploring
  return `Finish ${unit} ${x.n - 1}${noQuiz ? '' : ' (Learn + Quiz)'} to unlock`;
};

/** the mute button and the key hints, as on the pickers. arrows: the move keys shown; go: what Enter does */
export const sysBar = (back, arrows = '<kbd>←</kbd><kbd>→</kbd>', go = 'play') => `<div class="lx-sys"><button type="button" class="lx-mute" aria-pressed="${muted()}" aria-label="Mute sounds"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z"/><path class="on" d="M16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/><path class="off" d="M16 9l5 6M21 9l-5 6"/></svg></button>
      <p class="lx-keys" aria-hidden="true">${arrows} choose <kbd>Enter</kbd> ${go}${back ? ' <kbd>Esc</kbd> back' : ''}</p></div>`;
export const wireMute = (root) => { const mute = root.querySelector('.lx-mute'); mute.addEventListener('click', () => { const m = !muted(); setMuted(m); mute.setAttribute('aria-pressed', String(m)); if (!m) sfx.move(); }); };

const ST = { done: 'Completed', doing: 'In progress', ready: 'Ready to start', locked: 'Locked' };
const QZ = { passed: 'Quiz passed', open: 'Quiz ready', locked: 'Quiz locked' };
const LIST = new Intl.ListFormat('en');
const LOCK = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';

/** o: { cls (page class), head (header html), art (hero html), title, lede, list: lessonStates + { sub, art }, staff (locked lessons open as a preview),
 *       unit ('Lesson' | 'Project'), noQuiz, acts (more hero buttons, html), foot (html under the list) } */
export function renderLessonIndex(el, o) {
  const { list, unit = 'Lesson' } = o, count = (s) => list.filter((x) => x.state === s).length, got = count('done'), next = list.find((x) => x.state !== 'done');
  const q = o.noQuiz ? 0 : 1, steps = list.reduce((a, x) => [a[0] + x.learn[0] + q * (x.quiz === 'passed') + x.builds.filter((b) => b.got).length, a[1] + x.learn[1] + q + x.builds.length], [0, 0]), pct = Math.round((steps[0] / steps[1]) * 100);
  const bl = [...new Map(list.flatMap((x) => x.builds).map((b) => [b.href, b])).values()], bGot = bl.filter((b) => b.got).length, bSelf = bl.filter((b) => b.got === 'self').length; // the chassis counts once for its car lessons
  const card = (x) => {
    const shut = x.state === 'locked' && !o.staff, [d, t] = x.learn, tag = shut ? 'div' : 'a';
    const go = x.state === 'locked' ? (o.staff ? 'Preview' : 'Locked') : { done: 'Review', doing: 'Continue', ready: 'Start' }[x.state];
    return `<li class="proj sc-l${x === next ? ' cur' : ''}" data-state="${x.state}"><${tag} class="proj-in"${shut ? ' aria-disabled="true"' : ` href="${x.href}"`}>${x.art || ''}
      <span class="proj-txt"><i class="proj-n">${unit} ${x.n}${o.staff ? '' : ` · <em>${ST[x.state]}</em>`}</i><b>${esc(x.title)}</b>
        <small>${x.state === 'locked' ? lockWhy(list, x, unit, o.noQuiz) : esc(x.sub || '')}</small>
        ${o.staff ? '' : `<span class="sc-trk"><span class="sc-lrn">Learn <span class="m" aria-hidden="true"><i style="width:${t ? (d / t) * 100 : 0}%"></i></span> ${d}/${t}</span>
          ${o.noQuiz ? '' : `<span class="sc-qz" data-q="${x.quiz}">${QZ[x.quiz]}</span>`}</span>${x.todo && x.state === 'doing' ? `<small class="sc-todo">Still to finish: ${esc(x.todo)}</small>` : ''}`}</span>
      <span class="proj-st">${x.state === 'locked' ? LOCK : ''}${go}</span></${tag}></li>`;
  };
  const of = (b) => list.filter((x) => x.builds.some((y) => y.href === b.href)); // the lessons a build belongs to (a car's chassis serves several)
  const bcard = (b) => { // a build tile on the navy workbench: its status light (lit green: built yourself, amber: with help, dark: not yet)
    const xs = of(b), x = xs[0], locked = x.state === 'locked', shut = locked && !o.staff, tag = shut ? 'div' : 'a', st = b.got || (locked ? 'locked' : 'todo');
    const what = locked ? lockWhy(list, x, unit, o.noQuiz) : `${unit}${xs.length > 1 ? 's' : ''} ${LIST.format(xs.map((y) => `${y.n}`))} ${(b.name || 'circuit').toLowerCase()}`;
    return `<li class="bt" data-b="${st}"><${tag} class="bt-in"${shut ? ' aria-disabled="true"' : ` href="${b.href}"`}><span class="bt-art">${x.art || ''}</span>
      <span class="bt-txt"><b>${esc(xs.length > 1 ? b.name : x.title)}</b><small>${esc(what)}</small>
        ${o.staff ? '' : `<span class="bt-led"><i aria-hidden="true"></i>${{ self: 'Built yourself', help: 'Built with help', todo: 'Not built yet', locked: 'Locked' }[st]}</span>`}</span>
      <span class="bt-go${st === 'todo' ? ' act' : ''}">${locked ? LOCK : ''}${b.got ? 'Review' : locked ? (o.staff ? 'Preview' : 'Locked') : 'Build'}</span></${tag}></li>`;
  };
  el.innerHTML = `<div class="hwash sc-page bk-page ${o.cls || ''}">${o.head}
    <section class="bhero hwrap sc-hero"><div class="kc-art sc-art-wrap">${o.art}</div>
      <div><h1>${esc(o.title)}</h1><p class="lede">${esc(o.staff ? `${o.lede.replace(/ ?Lessons open one by one.*$/, "")} Every lesson is open for you.`.trim() : o.lede)}</p>
        ${o.staff ? '' : `<dl class="sc-sum"><div data-s="done"><dt>Completed</dt><dd>${got}</dd></div><div data-s="doing"><dt>In progress</dt><dd>${count('doing')}</dd></div><div data-s="todo"><dt>Pending</dt><dd>${count('ready') + count('locked')}</dd></div></dl>
        <dl class="meters"><div><dt>Book progress · ${got} of ${list.length} ${unit.toLowerCase()}s</dt><dd>${pct}%</dd><span class="m"><i style="width:${pct}%"></i></span></div>${bl.length ? `
          <div><dt>Builds · ${bGot} of ${bl.length} built${bSelf ? `, ${bSelf} by yourself` : ''}</dt><dd>${Math.round((bGot / bl.length) * 100)}%</dd><span class="m b"><i style="width:${(bGot / bl.length) * 100}%"></i></span></div>` : ''}</dl>`}
        <div class="acts"><a class="pill amber big" href="${(next || list[0]).href}">${next ? (next.state === 'doing' ? 'Continue' : 'Start') : 'Review'}: ${unit} ${(next || list[0]).n}</a>${o.acts || ''}</div></div></section>
    <section class="hwrap bsec${bl.length ? ' two' : ''}" aria-labelledby="sc-ls"><h2 id="sc-ls">${unit}s</h2>
      <ol class="projs sc-idx">${list.map(card).join('')}</ol>${bl.length ? `
      <div class="bench"><div class="bench-h"><h2 id="sc-bs">Builds</h2><span class="bench-n">${bGot} of ${bl.length} built</span>
        <span class="bench-leds" aria-hidden="true">${bl.map((b) => `<i data-b="${b.got || 'todo'}"></i>`).join('')}</span></div>
        <ol class="bench-l" aria-labelledby="sc-bs">${bl.map(bcard).join('')}</ol></div>` : ''}${o.foot || ''}</section>
    <footer class="lx-foot"><span></span>${sysBar(true, '<kbd>←</kbd><kbd>↑</kbd><kbd>↓</kbd><kbd>→</kbd>', 'open')}</footer></div>`; // bottom right, where the pickers keep it
  keys(el.firstElementChild);
}

/** The lessons page plays like the pickers: arrow keys move between the lessons and builds (the cutting marks follow), Enter opens, Esc goes back to the books.
 *  Clicks get their sounds: open, locked, back. */
function keys(root) {
  const cards = () => [...root.querySelectorAll('.proj-in, .bt-in')], back = root.querySelector('.hhead a.pill.ghost'); // back: "All books"
  root.querySelectorAll('div.proj-in, div.bt-in').forEach((d) => { d.tabIndex = -1; }); // a locked card can be moved to (Enter says it is locked)
  const DIR = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowDown: [0, 1], ArrowUp: [0, -1] };
  const near = (from, key) => { // the closest card that way: the two grids (lessons, builds) are one board
    const a = from.getBoundingClientRect(), [dx, dy] = DIR[key];
    let best = null, bd = Infinity;
    for (const c of cards()) {
      const b = c.getBoundingClientRect(), x = b.left + b.width / 2 - a.left - a.width / 2, y = b.top + b.height / 2 - a.top - a.height / 2, along = x * dx + y * dy;
      const d = along + 2 * Math.abs(dx ? y : x); // straight ahead beats diagonal
      if (c !== from && along > 1 && d < bd) { bd = d; best = c; }
    }
    return best;
  };
  const onKey = (e) => {
    if (!root.isConnected) return removeEventListener('keydown', onKey); // left the page
    if (e.target.closest?.('input, textarea, select') || e.metaKey || e.ctrlKey || e.altKey) return;
    const cs = cards(), at = cs.includes(document.activeElement) ? document.activeElement : null;
    if (DIR[e.key]) {
      e.preventDefault();
      const i = cs.indexOf(at), to = !at ? root.querySelector('.sc-l.cur .proj-in') || cs[0] // the first key press picks up where you are
        : near(at, e.key) || { ArrowRight: cs[i + 1], ArrowLeft: cs[i - 1] }[e.key]; // the end of a row runs on to the next
      if (to) { to.focus(); to.scrollIntoView({ block: 'nearest' }); sfx.move(); }
    } else if (e.key === 'Enter' && (at || e.target === document.body)) { e.preventDefault(); (at || root.querySelector('.sc-l.cur .proj-in'))?.click(); }
    else if (e.key === 'Escape' && back) { sfx.back(); location.hash = back.getAttribute('href'); }
  };
  addEventListener('keydown', onKey);
  root.addEventListener('click', (e) => {
    const t = e.target.closest('a, div.proj-in, div.bt-in');
    if (!t || t.closest('.lx-sys')) return;
    if (t === back) sfx.back(); else if (t.matches('div')) sfx.locked(); else if (t.matches('.proj-in, .bt-in, .acts a')) sfx.play();
  });
  wireMute(root);
}

/** A lesson's quiz page, one question at a time; all right → Finish → the lesson is done.
 *  o: { head, kicker, title, quiz: [{ q, opts, a, why }], passed (already done), finish(), index (href), next: { href, title } | null } */
export function renderLessonQuiz(el, o) {
  const Q = o.quiz;
  el.innerHTML = `<div class="hwash sc-page lq-page">${o.head}
    <main class="hwrap lq"><p class="lq-k">${esc(o.kicker)}</p><h1>${esc(o.title)}</h1>
      <div class="ch-quiz"><p class="ch-n"></p><h3 class="ch-qq"></h3><div class="sc-opts"></div><p class="sc-fb" aria-live="polite"></p>
        <button type="button" class="pill amber big ch-fin" hidden>Finish lesson</button></div>
      <div class="sc-done" hidden><b>Lesson complete!</b><p>${o.next ? 'The next lesson is now unlocked.' : 'You finished every lesson in this book.'}</p>
        <div class="acts"><a class="pill amber" href="${o.index}">See your progress</a>${o.next ? `<a class="pill ghost" href="${o.next.href}">Next: ${esc(o.next.title)}</a>` : ''}</div></div></main></div>`;
  const $ = (s) => el.querySelector(s), box = $('.ch-quiz'), opts = $('.sc-opts'), fb = $('.sc-fb'), fin = $('.ch-fin');
  let qi = 0;
  const ask = () => {
    if (qi >= Q.length) { $('.ch-n').textContent = 'All done'; $('.ch-qq').textContent = `All ${Q.length} right!`; opts.innerHTML = ''; fb.textContent = 'Finish the lesson to unlock the next one.'; fin.hidden = false; return; }
    const x = Q[qi];
    $('.ch-n').textContent = `Question ${qi + 1} of ${Q.length}`; $('.ch-qq').textContent = x.q;
    opts.innerHTML = x.opts.map((t, i) => `<button type="button" data-o="${i}">${esc(t)}</button>`).join(''); fb.textContent = '';
  };
  opts.addEventListener('click', (e) => {
    const b = e.target.closest('[data-o]'), x = Q[qi];
    if (!b || b.disabled || !x) return;
    const right = +b.dataset.o === x.a;
    b.classList.add(right ? 'right' : 'wrong'); b.disabled = true; (right ? sfx.right : sfx.wrong)();
    fb.textContent = right ? `Yes! ${x.why}` : 'Not quite. Try another one.';
    if (!right) return;
    opts.querySelectorAll('button').forEach((t) => { t.disabled = true; });
    qi++; setTimeout(ask, 1400);
  });
  fin.addEventListener('click', () => { o.finish(); box.hidden = true; $('.sc-done').hidden = false; });
  if (o.passed) { box.hidden = true; $('.sc-done').hidden = false; } else ask();
}
