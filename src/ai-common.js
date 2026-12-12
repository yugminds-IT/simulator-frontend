// Shared by the AI & ML chapters (ai-chN.js): original drawings (cats, dogs, faces), Robo the guide, the loop strip
// (Examples → Learn → Guess, Train → Test → Use) and the mission wiring on top of the Scratch chapter shell.
import { ROBOT } from './scratch.js';
import { chapterPage, missionTabs, wireMissions } from './scratch-chapter.js';
import { sfx } from './sfx.js';

export const svg = (body, vb = '0 0 64 64') => `<svg viewBox="${vb}" aria-hidden="true"><g stroke="#0a1f4d" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">${body}</g></svg>`;
/** a cat face; fold: small folded ears (a tricky cat for the AI) */
export const cat = (fur = '#fb923c', fold = false) => svg(`${fold ? `<path d="M14 27c-4-8 3-13 10-10z" fill="${fur}"/><path d="M50 27c4-8-3-13-10-10z" fill="${fur}"/>` : `<path d="M13 26L12 5l17 12z" fill="${fur}"/><path d="M51 26l1-21-17 12z" fill="${fur}"/>`}<ellipse cx="32" cy="37" rx="21" ry="19" fill="${fur}"/><circle cx="24" cy="33" r="2.6" fill="#0a1f4d"/><circle cx="40" cy="33" r="2.6" fill="#0a1f4d"/><path d="M29 40h6l-3 3z" fill="#f472b6"/><path d="M32 43v3M6 38l13 1M7 45l12-2M58 38l-13 1M57 45l-12-2" fill="none"/>`);
export const dog = (fur = '#d6a35c', ear = '#7c4a1e') => svg(`<ellipse cx="32" cy="35" rx="18" ry="20" fill="${fur}"/><path d="M17 18c-9 1-12 19-5 28 5-2 7-14 7-22z" fill="${ear}"/><path d="M47 18c9 1 12 19 5 28-5-2-7-14-7-22z" fill="${ear}"/><circle cx="25" cy="31" r="2.6" fill="#0a1f4d"/><circle cx="39" cy="31" r="2.6" fill="#0a1f4d"/><ellipse cx="32" cy="42" rx="5" ry="3.5" fill="#0a1f4d"/><path d="M32 45v3M27 50c3 2 7 2 10 0" fill="none"/>`);
export const face = ({ skin = '#f1c27d', hair = '#3b2716', mood = 'happy', look = 0 } = {}, vb) => svg(`<circle cx="32" cy="35" r="20" fill="${skin}"/><path d="M12 33c-1-16 9-22 20-22s21 6 20 22c-4-7-12-10-20-10s-16 3-20 10z" fill="${hair}"/><circle cx="${25 + look}" cy="35" r="2.4" fill="#0a1f4d"/><circle cx="${39 + look}" cy="35" r="2.4" fill="#0a1f4d"/><path d="${mood === 'sad' ? 'M25 47c4-4 10-4 14 0' : 'M24 43c4 5 12 5 16 0'}" fill="none"/>`, vb);
export const ME = { skin: '#f1c27d', hair: '#3b2716' }, FRIEND = { skin: '#c68642', hair: '#111827' };
/** fur colours for many different-looking examples */
export const CAT_FUR = ['#fb923c', '#9ca3af', '#fde68a', '#475569', '#f5f5f4', '#c2410c'];
export const DOG_FUR = [['#d6a35c', '#7c4a1e'], ['#f5f5f4', '#57534e'], ['#78350f', '#3f1d0b'], ['#fcd34d', '#b45309'], ['#1f2937', '#111827'], ['#e7e5e4', '#a16207']];
/** the k-th example picture of a kind ('cat' | 'dog'), so a set of examples all look a bit different */
export const pic = (kind, k) => (kind === 'cat' ? cat(CAT_FUR[k % CAT_FUR.length]) : dog(...DOG_FUR[k % DOG_FUR.length]));

export const btn = (attrs, text, cls = 'ghost') => `<button type="button" class="pill ${cls}" ${attrs}>${text}</button>`;
/** Robo the guide says what to do */
export const buddy = (what) => `<div class="ai-buddy"><span>${ROBOT}</span><p>${what}</p></div>`;
/** the numbered loop strip; light a stage with loopAt */
export const loop = (labels = ['Examples', 'Learn', 'Guess'], label = 'How AI learns') => `<ol class="ai-loop" aria-label="${label}">${labels.map((l) => `<li>${l}</li>`).join('')}</ol>`;

/** An AI chapter: chapterPage plus missions in tabs. missions[i]: [[key, tab title, what Robo says, the step's goals it needs, what you learned]].
 *  acts[i]?.[key]: the activity inside that mission's tab; after[i]: html under the tabs, shared by all of the step's missions.
 *  onTab(i, key) after a tab opens and after every goal. glow(i, goal) → a selector to outline: where to click next for the first goal
 *  still to do in the open mission (null: nothing). Call start() once everything is wired. */
export function aiChapter(el, p, cfg, missions, acts = [], after = []) {
  const scenes = missions.map((ms, i) => `<div class="ai-step">${missionTabs(ms.map(([k, t, what]) => [k, t, `${buddy(what)}${acts[i]?.[k] || ''}`]))}${after[i] || ''}</div>`);
  const page = chapterPage(el, p, { ...cfg, scenes, book: p.book }), { sc, tk, has } = page;
  const openTab = (i) => sc[i].querySelector('[data-mt][aria-selected="true"]')?.dataset.mt;
  const { finish, tabDone, resume } = wireMissions(el, (scene, k) => { const i = sc.indexOf(scene); glow(i); cfg.onTab?.(i, k); });
  function glow(i) {
    if (!cfg.glow || !missions[i]) return;
    sc[i].querySelectorAll('.ml-glow').forEach((x) => x.classList.remove('ml-glow'));
    const g = missions[i].find(([k]) => k === openTab(i))?.[3].find((x) => !has(i, x)), sel = g == null ? null : cfg.glow(i, g);
    if (sel) sc[i].querySelector(sel)?.classList.add('ml-glow');
  }
  const check = (i) => missions[i].forEach(([k, , , gs, learnt]) => {
    if (!gs.every((g) => has(i, g)) || sc[i].querySelector(`[data-mt="${k}"]`).classList.contains('done')) return;
    finish(sc[i], k, learnt); sfx.right();
  });
  const t = (i, g) => { tk(i, g); check(i); glow(i); cfg.onTab?.(i, openTab(i)); };
  const pane = (i, k) => sc[i].querySelector(`[data-mp="${k}"]`);
  /** clicks on sel inside box (a mission's pane, or any element) */
  const on = (box, sel, fn) => box.addEventListener('click', (e) => { const b = e.target.closest(sel); if (b && !b.disabled && box.contains(b)) fn(b, box, e); });
  const fb = (m, text, c = '') => { const f = m.querySelector('.ch-fb'); f.innerHTML = text; f.className = `ch-fb ${c}`; };
  const later = (ms) => new Promise((r) => setTimeout(r, ms));
  const lock = (m, sel, off) => m.querySelectorAll(sel).forEach((x) => { x.disabled = off; });
  /** light the loop strip in m: n = the stage now (its length: all done) */
  const loopAt = (m, n) => m.querySelectorAll('.ai-loop li').forEach((li, k) => { li.classList.toggle('on', k === n); li.classList.toggle('ok', k < n); });
  const shake = (x) => { x.classList.remove('no'); void x.offsetWidth; x.classList.add('no'); };
  const start = () => missions.forEach((ms, i) => { ms.forEach(([k, , , gs]) => gs.every((g) => has(i, g)) && tabDone(sc[i], k)); resume(sc[i]); glow(i); });
  return { ...page, t, pane, on, fb, later, lock, loopAt, shake, start, openTab, glow };
}
