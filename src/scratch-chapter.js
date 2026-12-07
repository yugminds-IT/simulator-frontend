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
 *  cfg: { id, num, title, key (where the goals are saved), steps: [{ name, hint, goals, ic }] (the quiz last), learn: [html], real: [text | null],
 *         words: [[word, meaning]], scenes: [html] (every step but the quiz), quiz: [{ q, opts, a, why }], doneText, goalsHtml?(i, li) }
 *  → { $, $$, sc (stage scenes), pn (panel panes), tk(step, goal) ticks a goal, has(step, goal) } */
export function chapterPage(el, p, cfg) {
  const { steps } = cfg, N = steps.length, got = p.store.get(cfg.key, {}), key = `step:${cfg.id}`;
  const list = scratchList(), next = list[list.findIndex((x) => x.id === cfg.id) + 1];
  const li = (i, from, to) => steps[i].goals.slice(from, to).map((g) => `<li>${esc(g)}</li>`).join('');
  const goals = (i) => `<h4 class="ch-gh">Your goals <em></em></h4>${cfg.goalsHtml?.(i, li) || `<ol class="ch-check">${li(i)}</ol>`}${cfg.real[i] ? `<div class="ch-real-task"><h4>${icon(IC.window)}In the real Studio</h4><p>${cfg.real[i]}</p><div class="ch-real-acts"><button type="button" class="pill ghost" data-real="1">Show it on the stage</button><a class="pill ghost" href="${STUDIO_URL}" target="_blank" rel="noopener">Open in a new tab</a></div></div>` : ''}${i < N - 1 ? `<button type="button" class="pill amber ch-next" data-move="1">Next: ${esc(steps[i + 1].name)}</button>` : ''}`;
  const quiz = `<div class="ch-act ch-quiz"><p class="ch-n"></p><h3 class="ch-qq"></h3><div class="sc-opts"></div><p class="sc-fb" aria-live="polite"></p>
      <button type="button" class="pill amber big ch-fin" hidden>Finish chapter</button></div>
      <div class="sc-done" hidden><b>Chapter complete!</b><p>${esc(cfg.doneText)}</p>
        <div class="acts"><a class="pill amber" href="${next ? next.href : '#/scratch'}">${next ? `Next: ${esc(next.title)}` : 'Scratch lessons'}</a><a class="pill ghost" href="#/scratch">Scratch lessons</a></div></div>`;
  el.innerHTML = `<div class="app ch-app">
  <header class="top"><a class="mark" href="#/scratch" title="Back to the Scratch lessons"><svg viewBox="0 0 48 48" aria-hidden="true"><path d="M8 20a22 22 0 0 1 32 0M14 26a13 13 0 0 1 20 0M20 32a5 5 0 0 1 8 0" /><circle cx="24" cy="38" r="3" /></svg><span>Robo Coders</span></a>
    <div class="brand"><h1>Scratch Coding <span>Chapter ${cfg.num}</span></h1></div>
    <nav class="rail" aria-label="Sections"><a class="navbtn" href="#/scratch">${icon(IC.book)}Lessons</a>
      <button type="button" class="navbtn" data-rail="learn">${icon(IC.grid)}Learn</button><button type="button" class="navbtn" data-rail="quiz">${icon(IC.quiz)}Quiz</button></nav>
    <div class="status"><span>Steps done</span><div class="bar"><i></i></div><b class="count">0/${N}</b></div>
    <div class="xpc" title="Your player level: every finished lesson earns XP"><span class="xpc-lv"><svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="18.5" /></svg><span class="ch-lvn"></span></span><span class="xpc-n"><span class="ch-xp"></span><i><b class="ch-xpf"></b></i></span></div>
    <button type="button" class="lx-mute" aria-pressed="${muted()}" aria-label="Mute sounds"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" /><path class="on" d="M16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11" /><path class="off" d="M16 9l5 6M21 9l-5 6" /></svg></button></header>
  <section class="strip" aria-labelledby="ch-st"><div class="strip-head"><h2 id="ch-st">Chapter ${cfg.num} · ${esc(cfg.title)}</h2></div>
    <ol class="cards">${steps.map((s, i) => `<li><a href="${location.hash}" data-go="${i}"><i class="nd">${i + 1}</i><span class="ph">${icon(s.ic)}</span><span>${esc(s.name)}</span><span class="done seen" role="img" aria-label="Done" hidden></span></a></li>`).join('')}</ol>
    <div class="cards-nav"><button type="button" class="arrow" data-scroll="-1" aria-label="Previous">${arrow('M15 5l-7 7 7 7')}Previous</button><button type="button" class="arrow" data-scroll="1" aria-label="Next">Next${arrow('M9 5l7 7-7 7')}</button></div></section>
  <main class="stage ch-stage">${[...cfg.scenes, quiz].map((h, i) => `<section class="ch-scene" data-i="${i}" aria-label="${esc(steps[i].name)}">${h}</section>`).join('')}
    <div class="ch-realbox" hidden><iframe title="RoboCoders Studio" allow="camera; microphone; serial; usb; bluetooth; fullscreen"></iframe></div>
    <p class="hint"></p>
    <div class="viewbar" role="toolbar" aria-label="Steps"><button type="button" data-move="-1" title="Back" aria-label="Back">${arrow('M15 5l-7 7 7 7')}</button><span class="ch-count"></span><button type="button" data-move="1" title="Next step" aria-label="Next step">${arrow('M9 5l7 7-7 7')}</button>
      <button type="button" class="sep ch-realbtn" data-real="toggle" aria-pressed="false" title="Switch between the practice Studio and the real RoboCoders Studio">${icon(IC.window)}<span>Real Studio</span></button></div></main>
  <aside class="panel"><section class="card info"><div class="tabs" role="tablist"><button type="button" role="tab" data-pt="learn" aria-selected="true">Learn</button><button type="button" role="tab" data-pt="words" aria-selected="false">Words</button></div>
    <div class="tab-body"><div class="ch-panes">${cfg.learn.map((h, i) => `<div class="ch-pane" data-i="${i}">${h}${goals(i)}</div>`).join('')}</div>
      <div class="ch-words" hidden><h2>Words to know</h2><dl>${cfg.words.map(([w, d]) => `<dt>${w}</dt><dd>${d}</dd>`).join('')}</dl></div></div></section></aside></div>`;
  const $ = (s) => el.querySelector(s), $$ = (s) => [...el.querySelectorAll(s)], sc = $$('.ch-scene'), pn = $$('.ch-pane'), stageEl = $('.ch-stage');

  // progress: goals tick as you do them, a step is done when all its goals are; saved per student
  const liOf = (i, k) => pn[i].querySelectorAll('.ch-check li')[k];
  const has = (i, k) => !!got[i]?.includes(k);
  const xp = () => { const lv = p.player(); $('.ch-lvn').textContent = lv.level; $('.ch-xp').textContent = `${lv.xp.toLocaleString('en-US')} XP`; $('.ch-xpf').style.width = `${(lv.into / (lv.into + lv.next)) * 100}%`; };
  const prog = () => {
    const d = stepsDone(steps, got), n = d.filter(Boolean).length;
    $('.count').textContent = `${n}/${N}`; $('.status .bar i').style.width = `${(n / N) * 100}%`;
    $$('.cards .done').forEach((x, i) => { x.hidden = !d[i]; });
    pn.forEach((x, i) => { x.querySelector('.ch-gh em').textContent = `${got[i]?.length || 0} / ${steps[i].goals.length}`; x.classList.toggle('ok', d[i]); });
  };
  const tk = (i, k) => {
    if (has(i, k)) return;
    got[i] = [...(got[i] || []), k]; p.store.set(cfg.key, got); liOf(i, k)?.classList.add('got');
    stepsDone(steps, got)[i] ? sfx.ok() : sfx.move();
    prog();
  };
  Object.entries(got).forEach(([i, ks]) => ks.forEach((k) => liOf(+i, k)?.classList.add('got')));

  // one step at a time: the stage shows its activity, the panel explains it, the strip and the header show where you are
  let cur = 0, real = false;
  const setReal = (on) => { // the stage shows the real Studio (loaded the first time it is asked for) or this step's practice activity
    real = on; const box = $('.ch-realbox'), f = box.querySelector('iframe');
    if (on && !f.src) f.src = STUDIO_URL;
    box.hidden = !on; stageEl.classList.toggle('real', on); $('.ch-realbtn').setAttribute('aria-pressed', String(on));
    $('.ch-realbtn span').textContent = on ? 'Practice' : 'Real Studio'; show(cur);
  };
  const show = (i) => {
    cur = Math.max(0, Math.min(N - 1, i)); p.store.set(key, cur);
    sc.forEach((x, k) => { x.hidden = k !== cur; }); pn.forEach((x, k) => { x.hidden = k !== cur; });
    $$('.cards [data-go]').forEach((a, k) => a.setAttribute('aria-current', String(k === cur)));
    $('[data-rail="learn"]').setAttribute('aria-current', String(cur < N - 1)); $('[data-rail="quiz"]').setAttribute('aria-current', String(cur === N - 1));
    $('.hint').textContent = real ? 'The real RoboCoders Studio: try this step here too' : steps[cur].hint; $('.ch-count').textContent = `Step ${cur + 1} of ${N}`;
    $('.viewbar [data-move="-1"]').disabled = cur === 0; $('.viewbar [data-move="1"]').disabled = cur === N - 1;
    sc[cur].scrollTop = 0; $('.tab-body').scrollTop = 0;
    const ol = $('.cards'), c = ol.children[cur]; ol.scrollLeft = c.offsetLeft - ol.offsetLeft - (ol.clientWidth - c.offsetWidth) / 2;
  };
  $('.ch-app').addEventListener('click', (e) => {
    const t = e.target, go = t.closest('[data-go]'), mv = t.closest('[data-move]'), rail = t.closest('[data-rail]'), scr = t.closest('[data-scroll]'), tab = t.closest('[data-pt]'), rl = t.closest('[data-real]');
    if (go) { e.preventDefault(); sfx.move(); show(+go.dataset.go); }
    if (mv) { sfx.move(); show(cur + +mv.dataset.move); }
    if (rail) show(rail.dataset.rail === 'quiz' ? N - 1 : cur < N - 1 ? cur : Math.max(0, stepsDone(steps, got).findIndex((d) => !d)));
    if (scr) $('.cards').scrollBy({ left: +scr.dataset.scroll * 280 });
    if (rl) setReal(rl.dataset.real === 'toggle' ? !real : true);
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

  // the quiz, one question at a time; all right → Finish chapter → +100 XP
  { const Q = cfg.quiz, qs = N - 1, box = sc[qs].querySelector('.ch-quiz'), opts = box.querySelector('.sc-opts'), fb = box.querySelector('.sc-fb'), fin = box.querySelector('.ch-fin'), doneCard = sc[qs].querySelector('.sc-done');
    let qi = stepsDone(steps, got)[qs] ? Q.length : 0; // all answered before: straight to Finish
    const ask = () => {
      if (qi >= Q.length) { box.querySelector('.ch-n').textContent = 'All done'; box.querySelector('.ch-qq').textContent = `All ${Q.length} right!`; opts.innerHTML = ''; fb.textContent = 'Finish the chapter to earn your XP.'; fin.hidden = false; return; }
      const x = Q[qi];
      box.querySelector('.ch-n').textContent = `Question ${qi + 1} of ${Q.length}`; box.querySelector('.ch-qq').textContent = x.q;
      opts.innerHTML = x.opts.map((o, oi) => `<button type="button" data-o="${oi}">${esc(o)}</button>`).join(''); fb.textContent = '';
    };
    opts.addEventListener('click', (e) => {
      const b = e.target.closest('[data-o]'), x = Q[qi];
      if (!b || b.disabled || !x) return;
      const right = +b.dataset.o === x.a;
      b.classList.add(right ? 'right' : 'wrong'); b.disabled = true;
      fb.textContent = right ? `Yes! ${x.why}` : 'Not quite. Try another one.';
      if (!right) return;
      opts.querySelectorAll('button').forEach((o) => { o.disabled = true; });
      tk(qs, qi); qi++; setTimeout(ask, 1400);
    });
    fin.addEventListener('click', () => {
      const before = p.player(); p.finish(cfg.id); const after = p.player(), gained = after.xp - before.xp, up = after.level > before.level;
      banner(gained ? `<b>${up ? 'Level up!' : 'Chapter complete'}<em>+${gained} XP</em></b><small>${up ? `Player level ${after.level}` : `${after.next} XP to player level ${after.level + 1}`}</small>`
        : '<b>Chapter complete</b><small>You already earned the XP for this chapter.</small>', up);
      (up ? sfx.levelup : sfx.ok)(); xp();
      const lv = $('.xpc-lv'); lv.classList.remove('pop'); void lv.offsetWidth; lv.classList.add('pop');
      box.hidden = true; doneCard.hidden = false;
    });
    if (p.done.has(cfg.id) && stepsDone(steps, got)[qs]) { box.hidden = true; doneCard.hidden = false; } else ask(); }

  xp(); prog(); show(p.store.get(key, 0));
  return { $, $$, sc, pn, tk, has };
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
  const main = structuredClone(start), { elOf } = mountEditor(root, main, { ops, menus: opts.menus }), view = stageView(root.querySelector('.sc-stage'), root.querySelector('.sc-pos'), opts.stage);
  let lit = null;
  root.querySelector('.sc-go').onclick = async () => {
    view.reset();
    await view.go(main, (b) => { lit?.classList.remove('run'); lit = elOf(b); lit?.classList.add('run'); });
    lit?.classList.remove('run');
    onRun(main, view.s);
  };
  root.querySelector('.sc-stop').onclick = view.stop;
  root.querySelector('.sc-home').onclick = view.reset;
  return { main, view };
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
  return { views, fire, setBackdrop, backdrop: () => names[bd], stop, reset, order: () => order,
    /** loudness now (0–100): starts "when loudness >" scripts as it rises past their number */
    loudness: (v) => { const was = loud; let n = 0; loud = v; sprites.forEach((p, i) => p.scripts.filter((b) => b.op === 'whenLoud' && v > +b.args[0] && was <= +b.args[0]).forEach((sc) => { n++; start(i, sc); })); if (n) opts.onFire?.('loud', v, n); } };
}
