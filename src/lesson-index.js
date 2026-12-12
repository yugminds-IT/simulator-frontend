// A book's lessons index (Scratch and the Tech Explorers books): lessons open one by one, each is Learn then Quiz,
// and the index tracks where every lesson stands. Also the quiz page for books whose lessons have no quiz of their own.
import { sfx } from './sfx.js';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

/** Where each lesson stands. A lesson unlocks when the one before it is done (Learn + Quiz).
 *  list: [{ id, href, title }] in book order. done: Set of finished lesson ids. learn: { id: [learn steps done, learn steps] }.
 *  → [{ ...lesson, n, state: done | doing | ready | locked, learn: [done, of], quiz: passed | open | locked }] */
export const lessonStates = (list, done, learn = {}) => list.map((x, i) => {
  const fin = done.has(x.id), [d = 0, t = 0, todo] = learn[x.id] || [], open = fin || i === 0 || done.has(list[i - 1].id);
  return { ...x, n: i + 1, learn: [fin ? t : d, t], todo: fin ? '' : todo, quiz: fin ? 'passed' : open && d >= t ? 'open' : 'locked',
    state: fin ? 'done' : !open ? 'locked' : d ? 'doing' : 'ready' };
});

const ST = { done: 'Completed', doing: 'In progress', ready: 'Ready to start', locked: 'Locked' };
const QZ = { passed: 'Quiz passed', open: 'Quiz ready', locked: 'Quiz locked' };
const LOCK = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';

/** o: { cls (page class), head (header html), art (hero html), title, lede, list: lessonStates + { sub, art }, staff (locked lessons open as a preview),
 *       unit ('Lesson' | 'Project'), acts (more hero buttons, html), foot (html under the list) } */
export function renderLessonIndex(el, o) {
  const { list, unit = 'Lesson' } = o, count = (s) => list.filter((x) => x.state === s).length, got = count('done'), next = list.find((x) => x.state !== 'done');
  const steps = list.reduce((a, x) => [a[0] + x.learn[0] + (x.quiz === 'passed'), a[1] + x.learn[1] + 1], [0, 0]), pct = Math.round((steps[0] / steps[1]) * 100);
  const card = (x, i) => {
    const shut = x.state === 'locked' && !o.staff, [d, t] = x.learn, tag = shut ? 'div' : 'a';
    const go = x.state === 'locked' ? (o.staff ? 'Preview' : 'Locked') : { done: 'Review', doing: 'Continue', ready: 'Start' }[x.state];
    return `<li class="proj sc-l${x === next ? ' cur' : ''}" data-state="${x.state}"><${tag} class="proj-in"${shut ? ' aria-disabled="true"' : ` href="${x.href}"`}>${x.art || ''}
      <span class="proj-txt"><i class="proj-n">${unit} ${x.n} · <em>${ST[x.state]}</em></i><b>${esc(x.title)}</b>
        <small>${x.state === 'locked' ? `Finish ${unit} ${i} (Learn + Quiz) to unlock` : esc(x.sub || '')}</small>
        <span class="sc-trk"><span class="sc-lrn">Learn <span class="m" aria-hidden="true"><i style="width:${t ? (d / t) * 100 : 0}%"></i></span> ${d}/${t}</span>
          <span class="sc-qz" data-q="${x.quiz}">${QZ[x.quiz]}</span></span>${x.todo && x.state === 'doing' ? `<small class="sc-todo">Still to finish: ${esc(x.todo)}</small>` : ''}</span>
      <span class="proj-st">${x.state === 'locked' ? LOCK : ''}${go}</span></${tag}></li>`;
  };
  el.innerHTML = `<div class="hwash sc-page ${o.cls || ''}">${o.head}
    <section class="bhero hwrap sc-hero"><div class="kc-art sc-art-wrap">${o.art}</div>
      <div><h1>${esc(o.title)}</h1><p class="lede">${esc(o.lede)}</p>
        <dl class="sc-sum"><div data-s="done"><dt>Completed</dt><dd>${got}</dd></div><div data-s="doing"><dt>In progress</dt><dd>${count('doing')}</dd></div><div data-s="todo"><dt>Pending</dt><dd>${count('ready') + count('locked')}</dd></div></dl>
        <dl class="meters"><div><dt>Book progress · ${got} of ${list.length} ${unit.toLowerCase()}s</dt><dd>${pct}%</dd><span class="m"><i style="width:${pct}%"></i></span></div></dl>
        <div class="acts"><a class="pill amber big" href="${(next || list[0]).href}">${next ? (next.state === 'doing' ? 'Continue' : 'Start') : 'Review'}: ${unit} ${(next || list[0]).n}</a>${o.acts || ''}</div></div></section>
    <section class="hwrap bsec" aria-labelledby="sc-ls"><h2 id="sc-ls">${unit}s</h2>
      <ol class="projs sc-idx">${list.map(card).join('')}</ol>${o.foot || ''}</section></div>`;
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
