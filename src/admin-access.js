// Admin access: push books to schools / grades / sections (#/admin/push), and the list of pushes to edit or take back
// (#/admin/access, and each school's page). The book picker shows each book as a small printed cover you switch on and off.
import { api, esc, session } from './access.js';

/** Printed cover colours and short names, per book id (catalog in backend/src/books.ts). */
export const COLOR = { l1: '#1f78dc', l2: '#3a2c72', l3: '#5e2449', jr: '#1b9a47', j2: '#15803d', j3: '#166534', scratch: '#e8780f', c2: '#c2410c', c3: '#9a3412',
  r1: '#0d9488', r2: '#0f766e', r3: '#115e59', a1: '#8b5cf6', a2: '#7c3aed', a3: '#6d28d9' };
export const SHORT = { l1: 'Robo Coders L1', l2: 'Robo Coders L2', l3: 'Robo Coders L3', jr: 'Jr. Explorer L1', j2: 'Jr. Explorer L2', j3: 'Jr. Explorer L3',
  scratch: 'Scratch L1', c2: 'Scratch L2', c3: 'Scratch L3', r1: 'ESP32 Board L1', r2: 'ESP32 Board L2', r3: 'ESP32 Board L3', a1: 'AI & ML L1', a2: 'AI & ML L2', a3: 'AI & ML L3' };
const catalog = () => session().catalog;
const plural = (n, w) => `${n.toLocaleString('en-IN')} ${w}${n === 1 ? '' : /(s|sh|ch)$/.test(w) ? 'es' : 's'}`;
const up = (s) => s.toUpperCase();
/** "Whole school" / "Grade 5" / "Grade 5, Section A" from a grant's normalised grade and section. */
export const targetName = (t) => (!t.grade ? 'Whole school' : `Grade ${up(t.grade)}${t.section ? `, Section ${up(t.section)}` : ''}`);
export const ago = (t) => {
  const s = (new Date(t) - Date.now()) / 1000, f = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });
  for (const [u, n] of [['day', 86400], ['hour', 3600], ['minute', 60]]) if (Math.abs(s) >= n) return f.format(Math.round(s / n), u);
  return 'just now';
};
/**
 * A small modal in place of confirm(): title, text (HTML) and buttons. Resolves with the chosen value, or null (Esc / Cancel).
 * actions: [{ label, value, kind: 'amber' | 'danger' | 'ghost' }]; the first one gets focus.
 */
export function ask({ title, text = '', actions }) {
  const d = document.createElement('dialog');
  d.className = 'dlg';
  d.innerHTML = `<form method="dialog"><h2>${esc(title)}</h2>${text ? `<div class="ask-text">${text}</div>` : ''}
    <div class="ask-acts">${actions.map((a, i) => `<button class="pill ${a.kind ?? 'ghost'}" value="${i}">${esc(a.label)}</button>`).join('')}<button class="pill ghost" value="">Cancel</button></div></form>`;
  document.body.append(d);
  d.showModal();
  d.addEventListener('click', (e) => { if (e.target === d) d.close(''); }); // click outside the box
  return new Promise((done) => d.addEventListener('close', () => { d.remove(); done(d.returnValue === '' ? null : actions[+d.returnValue].value ?? true); }));
}

/** One line of feedback at the bottom of the screen for a few seconds. */
export function toast(text, bad = false) {
  let t = document.querySelector('.toast');
  if (!t) { t = document.createElement('p'); t.className = 'toast'; t.setAttribute('role', 'status'); document.body.append(t); }
  t.textContent = text; t.classList.toggle('bad', bad); t.classList.add('on');
  clearTimeout(t.timer); t.timer = setTimeout(() => t.classList.remove('on'), 3500);
}

const chip = (b) => `<li class="book-chip" style="--c:${COLOR[b]}">${esc(SHORT[b] ?? b)}</li>`;

// --- book picker: module → kit → covers ------------------------------------------------------------------------------
/** Fills el with the catalog as toggleable covers. picked: Set of book ids, changed in place; onChange() after each click. */
export function bookPicker(el, picked, onChange = () => {}) {
  const levelOf = (b) => b.title.match(/^Level (\d+)/)?.[1] ?? '';
  el.innerHTML = session().modules.map((m) => {
    const kits = [...Map.groupBy(catalog().filter((b) => b.module === m.id), (b) => b.kit)];
    return `<fieldset class="bp-mod"><legend>${esc(m.name)}</legend>${kits.map(([kit, bs]) => `<div class="bp-kit">
      <div class="bp-kh"><b>${esc(kit)}</b><button type="button" class="bp-all" data-kit="${esc(kit)}"></button></div>
      <div class="bp-row">${bs.map((b) => `<button type="button" class="bp-cover${b.soon ? ' soon' : ''}" data-b="${b.id}" style="--c:${COLOR[b.id]}" aria-pressed="false"
        title="${esc(b.title)}"><span class="bp-n">L${levelOf(b)}</span><span class="bp-t">${esc(b.title.replace(/^Level \d+: /, ''))}</span>${b.soon ? '<span class="bp-soon">Coming soon</span>' : ''}<span class="bp-tick" aria-hidden="true"></span></button>`).join('')}</div></div>`).join('')}</fieldset>`;
  }).join('');
  const sync = () => {
    el.querySelectorAll('.bp-cover').forEach((c) => c.setAttribute('aria-pressed', String(picked.has(c.dataset.b))));
    el.querySelectorAll('.bp-all').forEach((a) => {
      const all = catalog().filter((b) => b.kit === a.dataset.kit).every((b) => picked.has(b.id));
      a.textContent = all ? 'Clear' : 'All levels'; a.dataset.on = all;
    });
  };
  el.addEventListener('click', (e) => {
    const c = e.target.closest('.bp-cover'), a = e.target.closest('.bp-all');
    if (c) picked.has(c.dataset.b) ? picked.delete(c.dataset.b) : picked.add(c.dataset.b);
    else if (a) catalog().filter((b) => b.kit === a.dataset.kit).forEach((b) => (a.dataset.on === 'true' ? picked.delete(b.id) : picked.add(b.id)));
    else return;
    sync(); onChange();
  });
  sync();
}

// --- #/admin/push[/<schoolId>]: the composer ---------------------------------------------------------------------------
/** el: the page body (the dashboard shell gives the title). schoolId / book: picked to start with (from a school page or the overview grid). */
export async function renderPush(el, schoolId, book) {
  el.innerHTML = `
    <div class="push"><div class="push-main">
      <section class="push-step" aria-labelledby="p1"><h2 id="p1"><span>1</span>Who gets them</h2>
        <div class="dash-bar"><input type="search" placeholder="Find a school by name or city" aria-label="Find a school"></div>
        <ul class="sch-list"><li class="dash-empty">Loading schools…</li></ul></section>
      <section class="push-step" aria-labelledby="p2"><h2 id="p2"><span>2</span>Which books</h2><div class="bp"></div></section></div>
    <aside class="slip card" aria-labelledby="p3"><h2 id="p3"><span>3</span>Check and push</h2><div class="slip-body"></div>
      <button type="button" class="pill amber big slip-go" disabled>Push access</button><p class="dash-st" role="status"></p></aside></div>`;
  const list = el.querySelector('.sch-list'), slip = el.querySelector('.slip-body'), go = el.querySelector('.slip-go'), st = el.querySelector('.slip .dash-st');
  const books = new Set(catalog().some((b) => b.id === book) ? [book] : []), picked = new Map(), info = new Map(); // picked: schoolId → { all, grades: Set, sections: Set('g|s') }
  bookPicker(el.querySelector('.bp'), books, () => summary());
  let schools;
  try { ({ schools } = await api('/admin/schools')); } catch (e) { list.innerHTML = `<li class="dash-empty">${esc(e.message)}</li>`; return; }
  const name = new Map(schools.map((s) => [s.id, s]));
  const load = async (id) => info.get(id) ?? info.set(id, (await api(`/admin/schools/${encodeURIComponent(id)}`)).grades).get(id);

  /** The smallest set of targets for one school: whole school, else ticked grades, else single sections. */
  const targetsOf = (id) => {
    const p = picked.get(id);
    if (p.all) return [{ schoolId: id, grade: '', section: '' }];
    return [...[...p.grades].map((g) => ({ schoolId: id, grade: g, section: '' })),
      ...[...p.sections].map((k) => k.split('|')).filter(([g]) => !p.grades.has(g)).map(([grade, section]) => ({ schoolId: id, grade, section }))];
  };
  const reach = (t) => { // students a target reaches, from the school's grade/section counts
    if (!t.grade) return name.get(t.schoolId)?.students ?? 0;
    const g = info.get(t.schoolId)?.find((x) => x.key === t.grade);
    return t.section ? g?.sections.find((s) => s.key === t.section)?.students ?? 0 : g?.students ?? 0;
  };
  function summary() {
    const targets = [...picked.keys()].flatMap(targetsOf), students = targets.reduce((n, t) => n + reach(t), 0);
    slip.innerHTML = `<h3>Books</h3>${books.size ? `<ul class="chips books">${[...books].map(chip).join('')}</ul>` : '<p class="slip-none">No books chosen yet.</p>'}
      <h3>Goes to</h3>${targets.length ? `<ul class="slip-to">${targets.map((t) => `<li><span><b>${esc(name.get(t.schoolId)?.name ?? t.schoolId)}</b>${esc(targetName(t))}</span><small>${plural(reach(t), 'student')}</small></li>`).join('')}</ul>`
        : '<p class="slip-none">No classes chosen yet.</p>'}
      ${targets.length && books.size ? `<p class="slip-sum">${plural(books.size, 'book')} for about <b>${plural(students, 'student')}</b> in ${plural(picked.size, 'school')}.</p>` : ''}`;
    go.disabled = !targets.length || !books.size;
    return targets;
  }

  const tree = (id, grades) => {
    const p = picked.get(id);
    return `<div class="tree"><label class="tr-all"><input type="checkbox" data-all="${esc(id)}"${p.all ? ' checked' : ''}> Whole school <small>${plural(name.get(id).students, 'student')}, every grade</small></label>
      ${grades.length ? `<ul>${grades.map((g) => { const gOn = p.all || p.grades.has(g.key);
        return `<li><label class="tr-g"><input type="checkbox" data-g="${esc(g.key)}" data-s="${esc(id)}"${gOn ? ' checked' : ''}${p.all ? ' disabled' : ''}> Grade ${esc(up(g.key))} <small>${plural(g.students, 'student')}</small></label>
          ${g.sections.length ? `<div class="tr-secs" role="group" aria-label="Sections of Grade ${esc(up(g.key))}">${g.sections.map((s) => `<label class="tr-sec"><input type="checkbox" data-g="${esc(g.key)}" data-sec="${esc(s.key)}" data-s="${esc(id)}" aria-label="Grade ${esc(up(g.key))}, Section ${esc(up(s.key))}, ${plural(s.students, 'student')}"${gOn || p.sections.has(`${g.key}|${s.key}`) ? ' checked' : ''}${gOn ? ' disabled' : ''}><span>${esc(up(s.key))}</span><small>${s.students}</small></label>`).join('')}</div>` : ''}</li>`; }).join('')}</ul>`
        : '<p class="dash-note">No grades set up for this school in YugMinds yet. You can still push to the whole school.</p>'}</div>`;
  };
  const row = (s) => `<li data-id="${esc(s.id)}" data-q="${esc(`${s.name} ${s.city ?? ''}`.toLowerCase())}" class="${picked.has(s.id) ? 'on' : ''}">
    <label class="sch"><input type="checkbox" data-pick="${esc(s.id)}"${picked.has(s.id) ? ' checked' : ''}><span><b>${esc(s.name)}</b><small>${esc(s.city ?? '')}${s.isActive ? '' : ' (deactivated)'}</small></span>
      <small class="sch-n">${plural(s.students, 'student')}${s.grants ? `, ${plural(s.grants, 'push')}` : ''}</small></label><div class="sch-tree"></div></li>`;
  list.innerHTML = schools.length ? schools.map(row).join('') : '<li class="dash-empty">No schools in YugMinds yet.</li>';
  const redraw = async (id) => {
    const li = list.querySelector(`li[data-id="${CSS.escape(id)}"]`), box = li.querySelector('.sch-tree');
    li.classList.toggle('on', picked.has(id));
    if (!picked.has(id)) { box.innerHTML = ''; return summary(); }
    if (!info.has(id)) box.innerHTML = '<p class="dash-note">Loading grades…</p>';
    try { box.innerHTML = tree(id, await load(id)); } catch (e) { box.innerHTML = `<p class="dash-note">${esc(e.message)}</p>`; }
    summary();
  };
  list.addEventListener('change', (e) => {
    const x = e.target, id = x.dataset.pick ?? x.dataset.all ?? x.dataset.s;
    if (x.dataset.pick) { x.checked ? picked.set(id, { all: true, grades: new Set(), sections: new Set() }) : picked.delete(id); } // a new school starts as the whole school
    else if (x.dataset.all) picked.get(id).all = x.checked;
    else if (x.dataset.sec) { const k = `${x.dataset.g}|${x.dataset.sec}`, p = picked.get(id); x.checked ? p.sections.add(k) : p.sections.delete(k); }
    else if (x.dataset.g) { const p = picked.get(id); x.checked ? p.grades.add(x.dataset.g) : p.grades.delete(x.dataset.g); }
    redraw(id);
  });
  el.querySelector('input[type=search]').addEventListener('input', (e) => {
    const t = e.target.value.trim().toLowerCase();
    list.querySelectorAll('li[data-q]').forEach((r) => { r.hidden = !!t && !r.dataset.q.includes(t) && !r.classList.contains('on'); });
  });
  go.addEventListener('click', async () => {
    const targets = summary();
    go.disabled = true; st.textContent = 'Pushing…';
    try {
      const { created } = await api('/admin/grants', { method: 'POST', body: JSON.stringify({ targets, books: [...books] }) });
      st.innerHTML = `Pushed. ${created ? `${plural(created, 'new book')} given` : 'They already had these books'}. <a href="#/admin/access">See all pushes</a>`;
      toast(created ? `Pushed ${plural(created, 'book')}.` : 'They already had these books.');
      picked.clear(); books.clear(); list.innerHTML = schools.map(row).join(''); bookPicker(el.querySelector('.bp'), books, () => summary()); summary();
    } catch (x) { st.textContent = `Not pushed: ${x.message}`; go.disabled = false; if (x.status === 401) location.reload(); }
  });
  if (schoolId && name.has(schoolId)) { picked.set(schoolId, { all: true, grades: new Set(), sections: new Set() }); list.querySelector(`[data-pick="${CSS.escape(schoolId)}"]`).checked = true; redraw(schoolId); }
  summary();
}

// --- the list of pushes (#/admin/access, and one school's page) ------------------------------------------------------
/** el gets every push (or one school's): filter, edit a target's books, revoke one or many. */
export async function grantList(el, schoolId) {
  el.innerHTML = '<p class="dash-empty">Loading pushes…</p>';
  let targets;
  try { ({ targets } = await api(`/admin/grants${schoolId ? `?schoolId=${encodeURIComponent(schoolId)}` : ''}`)); }
  catch (e) { el.innerHTML = `<p class="dash-empty">${esc(e.message)}</p>`; return; }
  if (!targets.length) {
    el.innerHTML = `<p class="dash-empty">${schoolId ? 'Nothing pushed to this school yet. Its teachers and students see no books until you push some.' : 'Nothing pushed yet. Teachers and students see no books until you push some.'}
      <a class="pill amber" href="#/admin/push${schoolId ? `/${encodeURIComponent(schoolId)}` : ''}">Push access</a></p>`;
    return;
  }
  const key = (t) => `${t.schoolId}|${t.grade}|${t.section}`;
  const latest = (t) => t.books.reduce((a, b) => (a.at > b.at ? a : b));
  const sel = new Set();
  el.innerHTML = `<div class="dash-bar"><input type="search" placeholder="${schoolId ? 'Find a grade or section' : 'Find a school, grade or section'}" aria-label="Find a push">
      <select aria-label="Book"><option value="">Every book</option>${catalog().map((b) => `<option value="${b.id}">${esc(SHORT[b.id])}</option>`).join('')}</select>
      <span class="dash-st" role="status"></span></div>
    <div class="tbl-wrap card"><table class="list grants"><thead><tr><th scope="col"><input type="checkbox" aria-label="Select all shown"></th><th scope="col">Who</th><th scope="col">Books</th><th scope="col">Students</th><th scope="col">Last pushed</th><th scope="col"><span class="vh">Actions</span></th></tr></thead>
    <tbody>${targets.map((t) => { const l = latest(t);
      return `<tr data-k="${esc(key(t))}" data-q="${esc(`${t.school} ${targetName(t)}`.toLowerCase())}" data-books="${t.books.map((b) => b.book).join(' ')}">
        <td><input type="checkbox" data-sel aria-label="Select ${esc(t.school)}, ${esc(targetName(t))}"></td>
        <th scope="row">${schoolId ? `<b>${esc(targetName(t))}</b>` : `<a href="#/admin/school/${esc(t.schoolId)}">${esc(t.school)}</a><small>${esc(targetName(t))}</small>`}</th>
        <td><ul class="chips books">${t.books.map((b) => b.book).sort((a, b) => catalog().findIndex((x) => x.id === a) - catalog().findIndex((x) => x.id === b)).map(chip).join('')}</ul></td>
        <td>${t.students.toLocaleString('en-IN')}</td>
        <td><small>${esc(l.by)}</small><br><time datetime="${l.at}">${ago(l.at)}</time></td>
        <td class="acts"><button type="button" class="lnk" data-edit>Edit</button><button type="button" class="lnk danger" data-rev>Revoke</button></td></tr>`; }).join('')}</tbody></table></div>
    <div class="bulk" hidden><span></span><button type="button" class="pill ghost" data-clear>Clear</button><button type="button" class="pill danger" data-bulk>Revoke selected</button></div>`;
  const st = el.querySelector('.dash-st'), bulk = el.querySelector('.bulk'), byKey = new Map(targets.map((t) => [key(t), t]));
  const rows = () => [...el.querySelectorAll('tbody tr[data-k]')];
  const refreshBulk = () => {
    bulk.hidden = !sel.size;
    bulk.querySelector('span').textContent = `${plural(sel.size, 'push')} selected`;
  };
  const revoke = async (keys, what) => {
    const ids = keys.flatMap((k) => byKey.get(k).books.map((b) => b.id));
    if (!(await ask({ title: `Revoke ${what}?`, text: '<p>Students there lose these books at once, unless another push still covers them. Their progress is kept.</p>',
      actions: [{ label: 'Revoke', kind: 'danger' }] }))) return;
    try { const { removed } = await api('/admin/grants', { method: 'DELETE', body: JSON.stringify({ ids }) }); toast(`Revoked ${plural(removed, 'book')}.`); grantList(el, schoolId); }
    catch (x) { toast(`Not revoked: ${x.message}`, true); }
  };
  const filter = () => {
    const q = el.querySelector('input[type=search]').value.trim().toLowerCase(), b = el.querySelector('select').value; let n = 0;
    rows().forEach((r) => { r.hidden = (!!q && !r.dataset.q.includes(q)) || (!!b && !r.dataset.books.split(' ').includes(b)); n += !r.hidden; });
    st.textContent = plural(n, 'push');
  };
  el.querySelector('input[type=search]').addEventListener('input', filter);
  el.querySelector('select').addEventListener('change', filter);
  el.querySelector('thead input').addEventListener('change', (e) => {
    rows().filter((r) => !r.hidden).forEach((r) => { r.querySelector('[data-sel]').checked = e.target.checked; e.target.checked ? sel.add(r.dataset.k) : sel.delete(r.dataset.k); });
    refreshBulk();
  });
  el.addEventListener('change', (e) => { if (!e.target.matches('[data-sel]')) return; const k = e.target.closest('tr').dataset.k; e.target.checked ? sel.add(k) : sel.delete(k); refreshBulk(); });
  bulk.querySelector('[data-clear]').addEventListener('click', () => { sel.clear(); el.querySelectorAll('[data-sel], thead input').forEach((c) => { c.checked = false; }); refreshBulk(); });
  bulk.querySelector('[data-bulk]').addEventListener('click', () => revoke([...sel], plural(sel.size, 'push')));
  el.addEventListener('click', async (e) => {
    const tr = e.target.closest('tr[data-k]'), t = tr && byKey.get(tr.dataset.k);
    if (e.target.matches('[data-rev]')) return revoke([tr.dataset.k], `${t.school}, ${targetName(t)}`);
    if (!e.target.matches('[data-edit]')) return;
    if (tr.nextElementSibling?.classList.contains('edit-row')) return tr.nextElementSibling.remove();
    const picked = new Set(t.books.map((b) => b.book));
    tr.insertAdjacentHTML('afterend', `<tr class="edit-row"><td colspan="6"><div class="edit-box"><p>Books for <b>${esc(t.school)}, ${esc(targetName(t))}</b>. Switch a cover on to give it, off to take it back.</p>
      <div class="bp"></div><div class="edit-acts"><button type="button" class="pill amber" data-save>Save books</button><button type="button" class="pill ghost" data-cancel>Cancel</button><span class="dash-st" role="status"></span></div></div></td></tr>`);
    const box = tr.nextElementSibling;
    bookPicker(box.querySelector('.bp'), picked);
    box.querySelector('[data-cancel]').addEventListener('click', () => box.remove());
    box.querySelector('[data-save]').addEventListener('click', async () => {
      if (!picked.size && !(await ask({ title: 'Take every book back?', text: `<p>No covers are switched on, so ${esc(t.school)}, ${esc(targetName(t))} loses all its books.</p>`,
        actions: [{ label: 'Take them back', kind: 'danger' }] }))) return;
      const s = box.querySelector('.dash-st'); s.textContent = 'Saving…';
      try { await api('/admin/grants', { method: 'PUT', body: JSON.stringify({ schoolId: t.schoolId, grade: t.grade, section: t.section, books: [...picked] }) }); toast('Books saved.'); grantList(el, schoolId); }
      catch (x) { s.textContent = `Not saved: ${x.message}`; }
    });
  });
  filter();
}
