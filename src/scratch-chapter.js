// A Scratch book chapter in the robotics workspace layout: app bar (steps done, XP), a stage that holds one step's activity
// at a time (or the real RoboCoders Studio), a dark info panel that explains the step and ticks its goals, a strip of steps,
// and a quiz as the last step. Each chapter file gives the content and wires its own activities.
import { scratchList, FLAG, STOP_ICON, ROBOT, sb, mountEditor, stageView, runScript, runner, scriptsFor } from './scratch.js';
import { stopAll } from './scratch-sound.js';
import { sfx, muted, setMuted } from './sfx.js';

export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
export const icon = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
export const STUDIO_URL = 'https://rcstudio.yugminds.org/';
export const IC = {
  window: 'M3 5h18v14H3zM3 9h18M6.5 7h.01M9 7h.01',
  grid: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',
  quiz: 'M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6v.6M12 17h.01M12 2.5a9.5 9.5 0 1 0 0 19 9.5 9.5 0 0 0 0-19z',
  book: 'M3 5h7a3 3 0 0 1 2 1 3 3 0 0 1 2-1h7v14h-7a2 2 0 0 0-2 1 2 2 0 0 0-2-1H3zM12 6v14',
};
const STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l2.9 6 6.6.8-4.9 4.6 1.2 6.6L12 17.3l-5.8 3.2 1.2-6.6-4.9-4.6 6.6-.8z"/></svg>';
const arrow = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;

/** saved goals { step: [goal index…] } → for each step, are all its goals ticked? */
export const stepsDone = (steps, got) => steps.map((s, i) => s.goals.every((_, k) => !!got[i]?.includes(k)));

/** el: the page. p: { done, store, finish(id), player() → { xp, level, into, next } }.
 *  cfg: { id, num, title, book?: { name, home, list } (default: Scratch), studio?: false (no Real Studio toggle), key (where the goals are saved), steps: [{ name, hint, goals, ic }] (the quiz last), learn: [html], real: [text | null],
 *         words: [[word, meaning, iconPath?]], scenes: [html] (every step but the quiz), quiz: [{ q, opts, a, why }] or sections [{ title, kind: 'blank' | 'mcq', qs }] (see quizSections), doneText, goalsHtml?(i, li) }
 *  → { $, $$, sc (stage scenes), pn (panel panes), tk(step, goal) ticks a goal, has(step, goal) } */
export function chapterPage(el, p, cfg) {
  const { steps } = cfg, N = steps.length, got = p.store.get(cfg.key, {}), key = `step:${cfg.id}`;
  const bk = cfg.book || { name: 'Scratch Coding', home: '#/scratch', list: scratchList() }; // which book: its name, lessons page and chapters (the AI & ML book passes its own)
  const list = bk.list, next = list[list.findIndex((x) => x.id === cfg.id) + 1];
  const li = (i, from, to) => steps[i].goals.slice(from, to).map((g) => `<li>${esc(g)}</li>`).join('');
  const qGoals = () => { let at = 0; return quizSections(cfg.quiz).map((x, si) => `<section class="ch-qgoal" data-si="${si}"><h3><b>${'ABCDEFGH'[si]}</b>${esc(x.title)}<em></em></h3><ol class="ch-check ch-qrow">${li(N - 1, at, at += x.qs.length)}</ol><p class="ch-qscore"></p></section>`).join(''); };
  const goals = (i) => `<h4 class="ch-gh">Your goals <em></em></h4>${cfg.goalsHtml?.(i, li) || (i === N - 1 && quizSections(cfg.quiz).length > 1 && qGoals()) || `<ol class="ch-check">${li(i)}</ol>`}${cfg.real[i] ? `<div class="ch-real-task"><h4>${icon(IC.window)}In the real Studio</h4><p>${cfg.real[i]}</p><div class="ch-real-acts"><button type="button" class="pill ghost" data-real="1">Show it on the stage</button><a class="pill ghost" href="${STUDIO_URL}" target="_blank" rel="noopener">Open in a new tab</a></div></div>` : ''}${i < N - 1 ? `<button type="button" class="pill amber ch-next" data-move="1">Next: ${esc(steps[i + 1].name)}</button>` : ''}`;
  const quiz = `<div class="ch-act ch-quiz"><ol class="ch-qsec"></ol><div class="ch-qbody"><p class="ch-tip"></p><div class="sc-opts ch-bank" hidden></div><p class="ch-n"></p><h3 class="ch-qq"></h3><div class="sc-opts"></div><p class="sc-fb" aria-live="polite"></p>
      <div class="ch-qend" hidden></div>
</div></div>
      <div class="sc-done" hidden><b>Chapter complete!</b><p>${esc(cfg.doneText)}${next ? ` Lesson ${cfg.num + 1} is now unlocked.` : ''}</p>
        <div class="acts"><button type="button" class="pill ghost" data-retry>Try the quiz again</button><a class="pill amber" href="${bk.home}">See your progress</a>${next ? `<a class="pill ghost" href="${next.href}">Next: ${esc(next.title)}</a>` : ''}</div></div>
      <div class="sc-done ch-qlock" hidden><b>Quiz locked</b><p></p><div class="acts"><button type="button" class="pill amber" data-go="0">Go to the next Learn step</button></div></div>`;
  el.innerHTML = `<div class="app ch-app">
  <header class="top"><a class="mark" href="${bk.home}" title="Back to the lessons"><svg viewBox="0 0 48 48" aria-hidden="true"><path d="M14 17h20a8 8 0 0 1 8 8v9a8 8 0 0 1-8 8H14a8 8 0 0 1-8-8v-9a8 8 0 0 1 8-8zM24 17v-7M2.5 26v7M45.5 26v7M15 25.5l5 4-5 4M28 33.5h7"/><circle cx="24" cy="7" r="3.6"/></svg><span>Robo Coders</span></a>
    <div class="brand"><h1>${esc(bk.name)} <span>Chapter ${cfg.num}</span></h1></div>
    <nav class="rail" aria-label="Sections"><a class="navbtn" href="${bk.home}">${icon(IC.book)}Lessons</a>
      <button type="button" class="navbtn" data-rail="learn">${icon(IC.grid)}Learn</button><button type="button" class="navbtn" data-rail="quiz">${icon(IC.quiz)}Quiz</button></nav>
    <div class="status"><span>Steps done</span><div class="bar"><i></i></div><b class="count">0/${N}</b></div>
    <div class="xpc" title="Your player level: every finished lesson earns XP"><span class="xpc-lv"><svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="18.5" /></svg><span class="ch-lvn"></span></span><span class="xpc-n"><span class="ch-xp"></span><i><b class="ch-xpf"></b></i></span></div>
    <button type="button" class="lx-mute" aria-pressed="${muted()}" aria-label="Mute sounds"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" /><path class="on" d="M16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11" /><path class="off" d="M16 9l5 6M21 9l-5 6" /></svg></button></header>
  <section class="strip" aria-labelledby="ch-st"><div class="strip-head"><h2 id="ch-st">Chapter ${cfg.num} · ${esc(cfg.title)}</h2></div>
    <ol class="cards">${steps.map((s, i) => `<li><a href="${location.hash}" data-go="${i}"><i class="nd">${i + 1}</i><span class="ph">${icon(s.ic)}</span><span>${esc(s.name)}</span><span class="done seen" role="img" aria-label="Done" hidden></span></a></li>`).join('')}</ol>
    <div class="cards-nav"><button type="button" class="arrow" data-scroll="-1" aria-label="Previous">${arrow('M15 5l-7 7 7 7')}Previous</button><button type="button" class="arrow" data-scroll="1" aria-label="Next">Next${arrow('M9 5l7 7-7 7')}</button></div></section>
  <main class="stage ch-stage">${[...cfg.scenes, quiz].map((h, i) => `<section class="ch-scene" data-i="${i}" aria-label="${esc(steps[i].name)}">${h}</section>`).join('')}
    <div class="ch-realbox" hidden><div class="ch-realfit"><iframe title="RoboCoders Studio" allow="camera; microphone; serial; usb; bluetooth; fullscreen"></iframe></div></div>
    <p class="hint"></p>
    <div class="viewbar" role="toolbar" aria-label="Steps"><button type="button" data-move="-1" title="Back" aria-label="Back">${arrow('M15 5l-7 7 7 7')}</button><span class="ch-count"></span><button type="button" data-move="1" title="Next step" aria-label="Next step">${arrow('M9 5l7 7-7 7')}</button>
      <div class="sep ch-mode" role="radiogroup" aria-label="What the stage shows"><i aria-hidden="true"></i><button type="button" role="radio" aria-checked="true" data-real="0">Practice</button><button type="button" role="radio" aria-checked="false" data-real="1">${icon(IC.window)}Real Studio</button></div></div></main>
  <aside class="panel"><section class="card info"><div class="tabs" role="tablist"><button type="button" role="tab" data-pt="learn" aria-selected="true">Learn</button><button type="button" role="tab" data-pt="words" aria-selected="false">Words</button></div>
    <div class="tab-body"><div class="ch-panes">${cfg.learn.map((h, i) => `<div class="ch-pane" data-i="${i}">${h}${goals(i)}</div>`).join('')}</div>
      <div class="ch-words" hidden><h2>Words to know</h2>
        <ul class="ch-wl">${cfg.words.map(([w, d, ic]) => `<li>${ic ? icon(ic) : ''}<b>${w}</b><span>${d}</span></li>`).join('')}</ul></div></div></section></aside></div>`;
  const $ = (s) => el.querySelector(s), $$ = (s) => [...el.querySelectorAll(s)], sc = $$('.ch-scene'), pn = $$('.ch-pane'), stageEl = $('.ch-stage');

  // progress: goals tick as you do them, a step is done when all its goals are; saved per student
  const liOf = (i, k) => pn[i].querySelectorAll('.ch-check li')[k];
  const has = (i, k) => !!got[i]?.includes(k);
  const xp = () => { const lv = p.player(); $('.ch-lvn').textContent = lv.level; $('.ch-xp').textContent = `${lv.xp.toLocaleString('en-US')} XP`; $('.ch-xpf').style.width = `${(lv.into / (lv.into + lv.next)) * 100}%`; };
  const prog = () => {
    const d = stepsDone(steps, got), n = d.filter(Boolean).length;
    $('.count').textContent = `${n}/${N}`; $('.status .bar i').style.width = `${(n / N) * 100}%`;
    $$('.cards .done').forEach((x, i) => { x.hidden = !d[i]; });
    pn.forEach((x, i) => { x.querySelector('.ch-gh em').textContent = `${steps[i].goals.filter((_, k) => has(i, k)).length} / ${steps[i].goals.length}`; x.classList.toggle('ok', d[i]); });
  };
  const tk = (i, k) => {
    if (has(i, k)) return;
    got[i] = [...(got[i] || []), k]; p.store.set(cfg.key, got); liOf(i, k)?.classList.add('got');
    stepsDone(steps, got)[i] ? sfx.ok() : sfx.move();
    prog();
  };
  Object.entries(got).forEach(([i, ks]) => ks.forEach((k) => liOf(+i, k)?.classList.add('got')));

  // one step at a time: the stage shows its activity, the panel explains it, the strip and the header show where you are
  let cur = 0, real = false, gate = () => {};
  // the real Studio is drawn at a desktop width (1280px) and scaled down to fill the stage, so it fits with no scrolling
  const STUDIO_W = 1280, fit = () => {
    const box = $('.ch-realbox'), inner = $('.ch-realfit'), w = box.clientWidth, h = box.clientHeight; if (!w || !h) return;
    const k = Math.min(1, w / STUDIO_W);
    Object.assign(inner.style, { width: `${w / k}px`, height: `${h / k}px`, transform: `scale(${k})` });
  };
  new ResizeObserver(() => real && fit()).observe(stageEl);
  // every step fits the stage with no scrolling: first the practice Studio shrinks to the room left, then (last resort) the whole activity
  // A shrunk piece is also widened by the same amount, so it keeps filling the stage's width (and gets shorter, so it shrinks less).
  const fitScene = () => {
    const sc1 = sc[cur]; if (!sc1 || real) return;
    const win = sc1.querySelector('.st-win'), kids = [...sc1.children];
    sc1.style.removeProperty('--fit'); [...kids, win].forEach((x) => x && Object.assign(x.style, { zoom: '', width: '', maxWidth: '' }));
    const fits = () => sc1.scrollHeight <= sc1.clientHeight + 1;
    if (fits()) return;
    const inner = (x) => { const c = getComputedStyle(x); return Math.min(1000, x.clientWidth - parseFloat(c.paddingLeft) - parseFloat(c.paddingRight)); };
    const widen = (x, z) => Object.assign(x.style, { width: `${inner(x.parentElement) / z}px`, maxWidth: 'none' });
    const largest = (set, min) => { // the biggest size from min to 100% that fits (binary search)
      let lo = min, hi = 1; set(lo); if (!fits()) return false;
      for (let n = 0; n < 7; n++) { const mid = (lo + hi) / 2; set(mid); if (fits()) lo = mid; else hi = mid; }
      set(lo); return true;
    };
    const setWin = (k) => { win.style.zoom = k; widen(win, k); };
    if (win && largest(setWin, 0.6)) return; // first only the practice Studio shrinks (to 60% at most)
    const kw = win ? +win.style.zoom : 1;
    largest((k) => {
      sc1.style.setProperty('--fit', k); kids.forEach((x) => x !== win && widen(x, k));
      if (win) { const z = kids.includes(win) ? kw * k : kw; win.style.zoom = z; widen(win, z); } // a Studio sitting right on the stage shrinks with the rest
    }, 0.3); // no scrolling, ever: it shrinks as far as it must
  };
  const refit = () => setTimeout(fitScene, 30);
  addEventListener('resize', refit);
  // re-fit whenever a step's content changes: tabs, feedback, a finished mission's box, new rows (debounced)
  let fitT; const soon = () => { clearTimeout(fitT); fitT = setTimeout(fitScene, 40); };
  new MutationObserver(soon).observe(stageEl, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['hidden'] });
  const setReal = (on) => { // the stage shows the real Studio (loaded the first time it is asked for) or this step's practice activity
    real = on; const box = $('.ch-realbox'), f = box.querySelector('iframe');
    if (on && !f.src) f.src = STUDIO_URL;
    box.hidden = !on; stageEl.classList.toggle('real', on);
    $$('.ch-mode [data-real]').forEach((b) => b.setAttribute('aria-checked', String((b.dataset.real === '1') === on)));
    if (on) fit(); show(cur); refit();
  };
  const show = (i) => {
    cur = Math.max(0, Math.min(N - 1, i)); p.store.set(key, cur); if (cur === N - 1) gate();
    $('.ch-mode').hidden = cur === N - 1 || cfg.studio === false; // studio: false, a chapter with no Studio work if (cur === N - 1 && real) return setReal(false); // the quiz has no Studio
    sc.forEach((x, k) => { x.hidden = k !== cur; }); pn.forEach((x, k) => { x.hidden = k !== cur; });
    $$('.cards [data-go]').forEach((a, k) => a.setAttribute('aria-current', String(k === cur)));
    $('[data-rail="learn"]').setAttribute('aria-current', String(cur < N - 1)); $('[data-rail="quiz"]').setAttribute('aria-current', String(cur === N - 1));
    $('.hint').textContent = real ? 'The real RoboCoders Studio: try this step here too' : steps[cur].hint; $('.ch-count').textContent = `Step ${cur + 1} of ${N}`;
    $('.viewbar [data-move="-1"]').disabled = cur === 0; $('.viewbar [data-move="1"]').disabled = cur === N - 1;
    sc[cur].scrollTop = 0; $('.tab-body').scrollTop = 0; refit();
    const ol = $('.cards'), c = ol.children[cur]; ol.scrollLeft = c.offsetLeft - ol.offsetLeft - (ol.clientWidth - c.offsetWidth) / 2;
  };
  $('.ch-app').addEventListener('click', (e) => {
    const t = e.target, go = t.closest('[data-go]'), mv = t.closest('[data-move]'), rail = t.closest('[data-rail]'), scr = t.closest('[data-scroll]'), tab = t.closest('[data-pt]'), rl = t.closest('[data-real]');
    if (go) { e.preventDefault(); sfx.move(); show(+go.dataset.go); }
    if (mv) { sfx.move(); show(cur + +mv.dataset.move); }
    if (rail) show(rail.dataset.rail === 'quiz' ? N - 1 : cur < N - 1 ? cur : Math.max(0, stepsDone(steps, got).findIndex((d) => !d)));
    if (scr) $('.cards').scrollBy({ left: +scr.dataset.scroll * 280 });
    if (rl && (rl.dataset.real === '1') !== real) { sfx.move(); setReal(rl.dataset.real === '1'); }
    if (tab) { $$('[data-pt]').forEach((b) => b.setAttribute('aria-selected', String(b === tab))); $('.ch-panes').hidden = tab.dataset.pt !== 'learn'; $('.ch-words').hidden = tab.dataset.pt !== 'words'; }
  });
  $('.lx-mute').addEventListener('click', (e) => { const m = !muted(); setMuted(m); e.currentTarget.setAttribute('aria-pressed', String(m)); if (!m) sfx.move(); });
  const banner = (html, up) => {
    stageEl.querySelector('.reward')?.remove();
    const b = Object.assign(document.createElement('div'), { className: `reward${up ? ' up' : ''}`, innerHTML: `<i>${STAR}</i><div>${html}</div>` });
    b.setAttribute('role', 'status');
    const close = () => { b.classList.add('out'); setTimeout(() => b.remove(), 300); };
    b.addEventListener('click', close); setTimeout(close, 4000);
    stageEl.append(b);
  };

  // the quiz, section by section, one question at a time. Fill in the blanks: tap the word from the bank at the top.
  // Every question must be answered right to finish (wrong tries are allowed); the score counts the ones right the first time.
  { const S = quizSections(cfg.quiz), qs = N - 1, box = sc[qs].querySelector('.ch-quiz'), opts = box.querySelector('.sc-opts:not(.ch-bank)'), bank = box.querySelector('.ch-bank'),
      fb = box.querySelector('.sc-fb'), end = box.querySelector('.ch-qend'), doneCard = sc[qs].querySelector('.sc-done');
    const Q = S.flatMap((x, si) => x.qs.map((q) => ({ ...q, si }))), skey = `quiz:${cfg.id}`, first = p.store.get(skey, {}); // question → right the first time?
    const L = (si) => 'ABCDEFGH'[si], sQ = (si) => Q.map((x, i) => [x, i]).filter(([x]) => x.si === si);
    const score = (si) => sQ(si).filter(([, i]) => first[i] === true).length;
    let again = null; const ans = (i) => (again ? again.has(i) : has(qs, i)); // again: the questions answered in a retry
    const bkey = `quizbest:${cfg.id}`, total = () => S.reduce((t, _, si) => t + score(si), 0);
    let qi = stepsDone(steps, got)[qs] ? Q.length : Q.findIndex((_, i) => !has(qs, i)); if (qi < 0) qi = Q.length;
    const head = () => { box.querySelector('.ch-qsec').innerHTML = S.length < 2 ? '' : S.map((x, si) => { const n = sQ(si).filter(([, i]) => ans(i)).length, on = qi < Q.length && Q[qi].si === si;
      return `<li class="${on ? 'on' : ''}${n === x.qs.length ? ' done' : ''}"><b>${L(si)}</b>${esc(x.title)}<em>${n}/${x.qs.length}</em></li>`; }).join('');
      pn[qs].querySelectorAll('.ch-qgoal').forEach((g) => { const si = +g.dataset.si, mine = sQ(si), n = mine.filter(([, i]) => ans(i)).length, tried = mine.filter(([, i]) => first[i] !== undefined).length;
        g.querySelector('em').textContent = `${n}/${mine.length}`; g.classList.toggle('done', n === mine.length); g.classList.toggle('on', qi < Q.length && Q[qi].si === si);
        g.querySelectorAll('li').forEach((l, k) => { l.classList.toggle('now', mine[k][1] === qi); l.classList.toggle('got', ans(mine[k][1])); });
        g.querySelector('.ch-qscore').textContent = tried ? `Right first time: ${score(si)} of ${mine.length}` : 'Not started yet'; }); };
    const tip = box.querySelector('.ch-tip'), say = (t, c = '') => { fb.textContent = t; fb.className = `sc-fb ${c}`; };
    // the score card: the total and each section's first-time score (shown in the quiz, then in the Chapter complete card)
    const scoreHtml = () => { const best = p.store.get(bkey, 0); return `<p class="ch-qtot">Your score: ${total()} / ${Q.length}${best > total() ? `<small>Best: ${best} / ${Q.length}</small>` : ''}</p><ul>${S.map((x, si) => `<li><b>${S.length > 1 ? `${L(si)}. ` : ''}${esc(x.title)}</b><span>${score(si)} / ${x.qs.length} right the first time</span></li>`).join('')}</ul>`; };
    const scored = () => { p.store.set(bkey, Math.max(p.store.get(bkey, 0), total())); doneCard.querySelector('.ch-qend')?.remove(); doneCard.querySelector('.acts').insertAdjacentHTML('beforebegin', `<div class="ch-qend">${scoreHtml()}</div>`); };
    const clear = () => { bank.hidden = true; bank.innerHTML = opts.innerHTML = tip.textContent = ''; say(''); end.hidden = true; };
    const ask = () => {
      head(); clear();
      if (qi >= Q.length) {
        const tot = S.reduce((t, _, si) => t + score(si), 0);
        box.querySelector('.ch-n').textContent = 'All done'; box.querySelector('.ch-qq').textContent = `Your score: ${tot} / ${Q.length}`;
        end.hidden = false; end.innerHTML = `<ul>${S.map((x, si) => `<li><b>${L(si)}. ${esc(x.title)}</b><span>${score(si)} / ${x.qs.length} right the first time</span></li>`).join('')}</ul>`;
        say(''); if (again) { again = null; setTimeout(() => { sfx.ok(); scored(); box.hidden = true; doneCard.hidden = false; }, 600); } else if (!p.done.has(cfg.id)) setTimeout(complete, 600); return; // all right: the chapter finishes by itself
      }
      const x = Q[qi], sec = S[x.si], n = sQ(x.si).findIndex(([, i]) => i === qi) + 1;
      box.querySelector('.ch-n').innerHTML = `<span class="ch-dots" aria-hidden="true">${sQ(x.si).map(([, i]) => `<i class="${i === qi ? 'now' : ans(i) ? 'got' : ''}"></i>`).join('')}</span>Question ${n} of ${sec.qs.length}`;
      tip.textContent = sec.kind === 'blank' ? 'Tap the word that fits the gap' : 'Tap the right answer';
      if (sec.kind === 'blank') { // the sentence with a gap; the bank holds every answer of the section, used words greyed out
        box.querySelector('.ch-qq').innerHTML = esc(x.q).replace('___', '<span class="ch-gap" aria-label="blank">&nbsp;</span>');
        const used = new Set(sQ(x.si).filter(([, i]) => ans(i)).map(([q]) => q.a));
        bank.hidden = false; bank.innerHTML = `${[...sec.bank || sec.qs.map((q) => q.a)].sort((m, n) => m.localeCompare(n, undefined, { sensitivity: "base" })).map((w) => `<button type="button" data-w="${esc(w)}"${used.has(w) ? ' class="used" disabled' : ''}>${esc(w)}</button>`).join('')}`;
      } else {
        box.querySelector('.ch-qq').textContent = x.q;
        opts.innerHTML = x.opts.map((o, oi) => `<button type="button" data-o="${oi}"><i>${'abcd'[oi]}</i>${esc(o)}</button>`).join('');
      }
    };
    const answer = (b, right) => {
      const x = Q[qi];
      if (first[qi] === undefined) { first[qi] = right; p.store.set(skey, first); }
      (right ? sfx.right : sfx.wrong)();
      if (!right) { b.classList.remove('wrong'); void b.offsetWidth; b.classList.add('wrong'); if (b.dataset.o) b.disabled = true; else setTimeout(() => b.classList.remove('wrong'), 600); say('Not quite. Try another one.', 'no'); return; }
      b.classList.add('right'); box.querySelectorAll('.ch-quiz .sc-opts button').forEach((o) => { o.disabled = true; });
      const gap = box.querySelector('.ch-gap'); if (gap) { gap.textContent = x.a; gap.classList.add('filled'); }
      say(x.why ? `Yes! ${x.why}` : 'Yes!', 'ok');
      tk(qs, qi); again?.add(qi); qi++; head();
      const last = qi < Q.length && Q[qi].si !== x.si; // the end of a section: show its score, then move on
      if (!last) return setTimeout(ask, 1300);
      setTimeout(() => { clear(); box.querySelector('.ch-n').textContent = `Section ${L(x.si)} done`; box.querySelector('.ch-qq').textContent = `${score(x.si)} of ${S[x.si].qs.length} right the first time!`;
        end.hidden = false; end.innerHTML = `<button type="button" class="pill amber" data-qnext>Next: ${L(Q[qi].si)}. ${esc(S[Q[qi].si].title)} →</button>`; sfx.ok?.(); }, 1100);
    };
    box.addEventListener('click', (e) => {
      if (e.target.closest('[data-qnext]')) return ask();
      const b = e.target.closest('[data-o], [data-w]'), x = Q[qi];
      if (!b || b.disabled || !x || !box.contains(b)) return;
      answer(b, b.dataset.w !== undefined ? b.dataset.w === x.a : +b.dataset.o === x.a);
    });
    doneCard.querySelector('[data-retry]').addEventListener('click', () => {
      again = new Set(); Object.keys(first).forEach((k) => delete first[k]); p.store.set(skey, first); qi = 0;
      doneCard.hidden = true; box.hidden = false; sfx.move(); ask();
    });
    const complete = () => {
      const before = p.player(); p.finish(cfg.id); const after = p.player(), gained = after.xp - before.xp, up = after.level > before.level;
      banner(gained ? `<b>${up ? 'Level up!' : 'Chapter complete'}<em>+${gained} XP</em></b><small>${up ? `Player level ${after.level}` : `${after.next} XP to player level ${after.level + 1}`}</small>`
        : '<b>Chapter complete</b><small>You already earned the XP for this chapter.</small>', up);
      (up ? sfx.levelup : sfx.ok)(); xp();
      const lv = $('.xpc-lv'); lv.classList.remove('pop'); void lv.offsetWidth; lv.classList.add('pop');
      scored(); box.hidden = true; doneCard.hidden = false;
    };
    // Learn first: the quiz opens when every Learn step is done (a finished chapter, or staff previewing, skip this)
    const lock = sc[qs].querySelector('.ch-qlock');
    gate = () => {
      if (!doneCard.hidden) return;
      const d = stepsDone(steps, got).slice(0, -1), left = p.done.has(cfg.id) || p.staff ? 0 : d.filter((x) => !x).length;
      lock.hidden = !left; box.hidden = !!left;
      if (left) { lock.querySelector('p').textContent = `Finish the Learn steps first: ${left} of ${d.length} still to do. Then the quiz opens.`; lock.querySelector('[data-go]').dataset.go = d.indexOf(false); }
    };
    if (p.done.has(cfg.id) && stepsDone(steps, got)[qs]) { box.hidden = true; doneCard.hidden = false; head(); if (Object.keys(first).length) scored(); } else ask(); }

  xp(); prog(); show(p.store.get(key, 0));
  return { $, $$, sc, pn, tk, has };
}

/** the quiz as sections: [{ title, kind, qs, bank? }]. A plain list of { q, opts, a, why } is one multiple-choice section.
 *  kind 'blank': q has ___ where the word goes, a is the word; the word bank shows every a of the section (plus bank: extra words). */
export const quizSections = (quiz) => (quiz[0]?.qs ? quiz : [{ title: 'Questions', kind: 'mcq', qs: quiz }]);
/** one goal per question, for a chapter's steps list */
export const quizGoals = (quiz) => quizSections(quiz).flatMap((x) => x.qs.map((_, i) => `${x.title}: ${i + 1}`));

// --- missions: a step's short tasks as tabs. Finishing one ticks its tab and shows "What you learned" and a Next button ---
/** list: [[key, title, html]]. Only the first shows at the start */
export const missionTabs = (list) => `<div class="ch1-mis"><div class="ch1-tabs" role="tablist">${list.map(([k, t], i) => `<button type="button" role="tab" data-mt="${k}" aria-selected="${!i}"><i>${i + 1}</i>${t}</button>`).join('')}</div>
  ${list.map(([k, , h], i) => `<section class="ch1-pane" data-mp="${k}"${i ? ' hidden' : ''}>${h}</section>`).join('')}</div>`;
/** clicks on mission tabs in el. onTab(scene, key) after a tab opens. → { finish(scene, key, learnt html), tabDone(scene, key), resume(scene) opens the first unfinished mission } */
export function wireMissions(el, onTab) {
  const open = (b, quiet) => {
    const m = b.closest('.ch1-mis'); if (!quiet) sfx.move();
    m.querySelectorAll('[data-mt]').forEach((x) => x.setAttribute('aria-selected', String(x === b)));
    m.querySelectorAll('[data-mp]').forEach((x) => { x.hidden = x.dataset.mp !== b.dataset.mt; });
    onTab?.(b.closest('.ch-scene'), b.dataset.mt);
  };
  // on the page chapterPage put in el (not el itself, which outlives the route), so an old chapter's tab handlers go with its page
  el.firstElementChild.addEventListener('click', (e) => {
    const go = e.target.closest('[data-goto]'); if (go) return go.closest('.ch1-mis').querySelector(`[data-mt="${go.dataset.goto}"]`).click();
    const b = e.target.closest('[data-mt]'); if (b) open(b, hush);
  });
  const tabDone = (scene, k) => scene.querySelector(`[data-mt="${k}"]`)?.classList.add('done');
  const finish = (scene, k, learnt) => {
    tabDone(scene, k);
    const all = [...scene.querySelectorAll('[data-mt]')], nx = all[all.findIndex((b) => b.dataset.mt === k) + 1], pane = scene.querySelector(`[data-mp="${k}"]`);
    pane.querySelector('.ch1-learnt')?.remove();
    pane.insertAdjacentHTML('beforeend', `<div class="ch1-learnt"><p><b>What you learned:</b> ${learnt}</p>${nx
      ? `<button type="button" class="pill amber" data-goto="${nx.dataset.mt}">Next: ${esc(nx.textContent.replace(/^\d+/, ''))} →</button>`
      : '<button type="button" class="pill amber" data-move="1">Next step →</button>'}</div>`);
  };
  // a real click, so each step's own tab listeners run too (fresh script, glow), but with no sound
  let hush = false;
  const resume = (scene) => { const b = [...scene.querySelectorAll('[data-mt]')]; hush = true; (b.find((x) => !x.classList.contains('done')) || b[0]).click(); hush = false; };
  return { finish, tabDone, resume };
}

// --- activities shared by the chapters ---------------------------------------------------------------------
const HOME = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.3-5.7M4 4v5h5"/></svg>';
/** a yellow target at stage position [x, y] */
export const target = ([x, y]) => `<i class="sl-target" style="left:${((x + 240) / 480) * 100}%;top:${((180 - y) / 360) * 100}%"></i>`;
/** a stage with the green flag, stop and reset buttons. inner: more layers (a target); sprite: the sprite's picture */
export const stagebox = (inner = '', sprite = ROBOT) => `<div class="sc-stagebox"><div class="sc-sbar"><button type="button" class="sc-go" title="Green flag: run the script">${FLAG}</button><button type="button" class="sc-stop" title="Stop" aria-label="Stop">${STOP_ICON}</button>
  <button type="button" class="sc-home" title="Put the sprite back as it started" aria-label="Put the sprite back as it started">${HOME}</button></div>
  <div class="sc-stage"><div class="sc-bd"></div>${inner}<div class="sc-sprite">${sprite}</div><div class="sc-say" hidden></div></div><p class="sc-pos"></p></div>`;

/** every block in a script, inside C blocks too */
export const all = (list) => list.flatMap((b) => [b, ...(b.body ? all(b.body) : [])]);
export const uses = (list, op) => all(list).some((b) => b.op === op);
export const near = (s, [x, y], d = 15) => Math.hypot(s.x - x, s.y - y) <= d;
const norm = (t) => String(t).toLowerCase().replace(/[^a-z0-9-]/g, '');
/** are these blocks in the list, in this order (others may sit between)? pattern: [[op, ...args to match (null = any; text ignores case and punctuation)]] */
export const inOrder = (list, pattern) => {
  let k = 0;
  for (const b of list) if (k < pattern.length) { const [op, ...a] = pattern[k]; if (b.op === op && a.every((v, i) => v == null || norm(b.args[i]) === norm(v))) k++; }
  return k === pattern.length;
};

/** a drag-and-snap editor and stage in root (.sc-play with a stagebox). opts: { menus (costume, backdrop, sound names), stage (stageView opts) }.
 *  onRun(script, sprite) after each green flag run. → { main (the script), view } */
export function play(root, ops, start, onRun, opts = {}) {
  const main = structuredClone(start); let host, ed; const mount = () => { host?.remove(); host = document.createElement('div'); host.className = 'sc-ed'; root.prepend(host); ed = mountEditor(host, main, { ops, menus: opts.menus }); }; mount(); const elOf = (b) => ed.elOf(b), view = stageView(root.querySelector('.sc-stage'), root.querySelector('.sc-pos'), opts.stage);
  let lit = null;
  root.querySelector('.sc-go').onclick = async () => {
    view.reset();
    await view.go(main, (b) => { lit?.classList.remove('run'); lit = elOf(b); lit?.classList.add('run'); });
    lit?.classList.remove('run');
    onRun(main, view.s);
  };
  root.querySelector('.sc-stop').onclick = view.stop;
  root.querySelector('.sc-home').onclick = view.reset;
  // a fresh script (the step's own start, or `again`) for a new mission
  const fresh = (again = start) => { main.splice(0, main.length, ...structuredClone(again)); mount(); view.reset(); };
  return { main, view, fresh };
}

/** the block explorer: a list of blocks to click beside a stage. list: [[block drawing, block to run | (sprite) → value for a reporter, what it does]] */
export const explorer = (list, sprite) => `<div class="ch3-x"><ul class="ch3-blocks">${list.map(([b, , what], i) => `<li><button type="button" class="st-run" data-x="${i}" title="${esc(what)}">${sb(b)}</button><span>${esc(what)}</span><output class="ch3-val" hidden></output></li>`).join('')}</ul>
  <div class="ch3-xs">${stagebox('', sprite)}</div></div>`;
/** clicking a block runs it on the sprite; a reporter shows its value. on(index, ran: Set of blocks run so far, reporter?) after each click. → the stage view */
export function wireExplorer(scene, list, on, stageOpts) {
  const view = stageView(scene.querySelector('.sc-stage'), scene.querySelector('.sc-pos'), stageOpts), ran = new Set();
  let last = list.find(([, r]) => typeof r === 'object')[1];
  scene.querySelector('.sc-go').onclick = () => view.go([last]); // the green flag runs the last block you clicked again
  scene.querySelector('.sc-stop').onclick = view.stop; scene.querySelector('.sc-home').onclick = view.reset;
  scene.querySelector('.ch3-blocks').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-x]');
    if (!btn) return;
    const i = +btn.dataset.x, [, run] = list[i], out = btn.parentElement.querySelector('.ch3-val');
    if (typeof run === 'function') {
      const v = run(view.s); out.value = typeof v === 'number' ? Math.round(v) : v; out.hidden = false;
      clearTimeout(out.t); out.t = setTimeout(() => { out.hidden = true; }, 2500); return on(i, ran, true);
    }
    last = run; view.go([run]); ran.add(i); on(i, ran, false);
  });
  return view;
}

// --- event projects (Chapters 6 and 7): sprites with several scripts, each started by its event hat ----------------
/** layer order (sprite indexes, back to front) after sprite i goes to the front or back, or forward or backward n layers */
export const reorder = (order, i, how, n = 1) => {
  const o = order.filter((x) => x !== i), at = order.indexOf(i);
  const to = how === 'front' ? o.length : how === 'back' ? 0 : Math.max(0, Math.min(o.length, at + (how === 'forward' ? n : -n)));
  o.splice(to, 0, i); return o;
};
const KEYS = { ' ': 'space', ArrowUp: 'up arrow', ArrowDown: 'down arrow', ArrowLeft: 'left arrow', ArrowRight: 'right arrow' };
/** sprites: [{ key, name, costumes: [[name, svg]], start: { x, y, size, … }, scripts: [hat blocks] }]. extra: html under the stage */
export const projectBox = (sprites, extra = '') => `<div class="ch3-proj">${sprites.length > 1 ? `<div class="ch3-who" role="tablist" aria-label="Sprite to code">${sprites.map((p, i) => `<button type="button" role="tab" data-who="${i}" aria-selected="${i === 0}">${p.costumes[0][1]}<b>${esc(p.name)}</b></button>`).join('')}<span>Code the sprite you pick</span></div>` : ''}
  <div class="sc-play"><div class="ch3-ed"></div><div class="sc-stagebox"><div class="sc-sbar"><button type="button" class="sc-go" title="Green flag">${FLAG}</button><button type="button" class="sc-stop" title="Stop" aria-label="Stop">${STOP_ICON}</button>
    <button type="button" class="sc-home" title="Put every sprite back as it started" aria-label="Put every sprite back as it started">${HOME}</button><span class="ch6-key" aria-live="polite">Click the stage, then press keys</span></div>
    <div class="sc-stage ch3-two" tabindex="0" aria-label="Stage: press keys here"><div class="sc-bd"></div>${sprites.map((p) => `<div class="ch3-layer" data-k="${p.key}"><div class="sc-sprite"></div><div class="sc-say" hidden></div></div>`).join('')}</div>
    <div class="ch-keys" role="group" aria-label="Keys to press">${[['left arrow', 'M15 6l-6 6 6 6'], ['up arrow', 'M6 15l6-6 6 6'], ['down arrow', 'M6 9l6 6 6-6'], ['right arrow', 'M9 6l6 6-6 6']].map(([k, d]) => `<button type="button" data-key="${k}" aria-label="${k}">${icon(d)}</button>`).join('')}<button type="button" data-key="space" class="sp">space</button></div>${extra}</div></div></div>`;

/** Run a project in root (a projectBox): the editor codes the picked sprite; the green flag, keys (while this step is showing),
 *  clicks on a sprite, broadcasts, backdrop switches and loudness start the scripts whose hats match.
 *  opts: { ops, menus, backdrops: [[name, svg]], sound, onFire(event, arg, n scripts started), onBefore(event, arg) before they start, onDone(event, arg, n) once they have all finished, onFlag() after a green flag run }
 *  → { views, fire(event, arg, only?), setBackdrop(name | null), backdrop() → name, stop(), reset() } */
export function wireProject(root, sprites, opts) {
  const stageEl = root.querySelector('.sc-stage'), names = opts.backdrops.map(([n]) => n), runs = new Map();
  const views = sprites.map((p) => stageView(stageEl.querySelector(`.ch3-layer[data-k="${p.key}"]`), null, { costumes: p.costumes, sound: opts.sound }));
  let bd = 0, loud = 0, raf = 0, order = sprites.map((_, i) => i); // order: back to front
  const drawBd = () => { stageEl.querySelector('.sc-bd').innerHTML = opts.backdrops[bd][1]; };
  const layers = () => order.forEach((i, z) => { stageEl.querySelector(`.ch3-layer[data-k="${sprites[i].key}"]`).style.zIndex = z + 1; });
  const draw = () => views.forEach((v) => v.draw());
  const tick = () => { draw(); raf = runs.size ? requestAnimationFrame(tick) : 0; };
  const start = (i, script) => { // the same script started again restarts it, as in the Studio
    if (runs.has(script)) runs.get(script).stop = true;
    const me = runner(); runs.set(script, me);
    if (!raf) raf = requestAnimationFrame(tick);
    return runScript(script.body, views[i].s, { stopped: () => me.stop, sleep: me.wait, frame: () => me.wait(1000 / 30), sound: opts.sound, stopSounds: stopAll,
      broadcast: (m, wait) => { const all = fire('receive', m); return wait ? all : undefined; }, backdrop: (n) => setBackdrop(n), layer: (how, n) => { order = reorder(order, i, how, n); layers(); } })
      .catch((e) => console.error(e)).finally(() => { if (runs.get(script) === me) runs.delete(script); draw(); });
  };
  const fire = (event, arg, only) => {
    opts.onBefore?.(event, arg); // before any script moves a sprite
    const started = [];
    sprites.forEach((p, i) => { if (only == null || only === i) scriptsFor(p.scripts, event, arg).forEach((sc) => started.push(start(i, sc))); });
    opts.onFire?.(event, arg, started.length);
    const done = Promise.all(started);
    done.then(() => opts.onDone?.(event, arg, started.length));
    return done;
  };
  const setBackdrop = (n) => { const i = n == null ? (bd + 1) % names.length : names.indexOf(n); if (i < 0) return; bd = i; drawBd(); fire('backdrop', names[bd]); };
  const stop = () => { runs.forEach((r) => { r.stop = true; }); runs.clear(); stopAll(); };
  const reset = () => { stop(); sprites.forEach((p, i) => { Object.assign(views[i].s, { ...views[i].s, ...newState(views[i].s), ...p.start }); }); bd = 0; order = sprites.map((_, i) => i); layers(); drawBd(); draw(); };
  const newState = (s) => ({ x: 0, y: 0, dir: 90, size: 100, say: '', think: false, hidden: false, costume: 0, color: 0, bright: 0, ghost: 0, style: s.style, volume: 100, pitch: 0 });
  reset();

  // the editor codes one sprite at a time
  let who = 0;
  const edit = () => { const old = root.querySelector('.ch3-ed'), ed = document.createElement('div'); ed.className = 'ch3-ed'; old.replaceWith(ed); mountEditor(ed, sprites[who].scripts, { ops: opts.ops, menus: { ...opts.menus, costume: sprites[who].costumes.map(([n]) => n) }, hats: true }); }; // each sprite's own costumes
  root.querySelector('.ch3-who')?.addEventListener('click', (e) => { const b = e.target.closest('[data-who]'); if (!b) return; who = +b.dataset.who; root.querySelectorAll('[data-who]').forEach((x) => x.setAttribute('aria-selected', String(x === b))); edit(); });
  edit();

  // events from the person: the green flag, sprite clicks and keys (only while this step is on screen, and not while typing)
  root.querySelector('.sc-go').addEventListener('click', async (e) => { e.currentTarget.blur(); stop(); await fire('flag'); opts.onFlag?.(); });
  root.querySelector('.sc-stop').addEventListener('click', (e) => { e.currentTarget.blur(); stop(); });
  root.querySelector('.sc-home').addEventListener('click', (e) => { e.currentTarget.blur(); reset(); });
  root.querySelector('.ch-keys').addEventListener('click', (e) => { const b = e.target.closest('[data-key]'); if (!b) return; root.querySelector('.ch6-key').textContent = `Key: ${b.dataset.key}`; fire('key', b.dataset.key); }); // phones and tablets: no keyboard
  stageEl.addEventListener('pointerdown', (e) => { const l = e.target.closest('.sc-sprite')?.parentElement; if (l) fire('click', null, sprites.findIndex((p) => p.key === l.dataset.k)); });
  const onKey = (e) => {
    if (root.closest('.ch-scene')?.hidden || !root.isConnected) return;
    if (e.target !== document.body && e.target !== stageEl && e.target.closest('input, select, textarea, button, a, .sc-pal, .sc-code, [role="button"]')) return;
    const k = KEYS[e.key] || (/^[a-z]$/i.test(e.key) ? e.key.toLowerCase() : null);
    if (!k || e.repeat && k === 'space') return;
    if (KEYS[e.key]) e.preventDefault();
    root.querySelector('.ch6-key').textContent = `Key: ${k}`;
    fire('key', k);
  };
  addEventListener('keydown', onKey);
  addEventListener('hashchange', () => { removeEventListener('keydown', onKey); stop(); }, { once: true });
  return { views, fire, setBackdrop, backdrop: () => names[bd], stop, reset, edit, order: () => order,
    /** loudness now (0–100): starts "when loudness >" scripts as it rises past their number */
    loudness: (v) => { const was = loud; let n = 0; loud = v; sprites.forEach((p, i) => p.scripts.filter((b) => b.op === 'whenLoud' && v > +b.args[0] && was <= +b.args[0]).forEach((sc) => { n++; start(i, sc); })); if (n) opts.onFire?.('loud', v, n); } };
}
