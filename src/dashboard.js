// Staff dashboards. #/admin…: YugMinds admins (every school). #/teach: teachers (own sections). School admins have no access.
// The signature piece is the shelf: one spine per book, filled by the share of students who hold it. Admins push books to
// schools / grades / sections (admin-access.js) and choose each teacher's levels (Teachers page). Teachers open the levels chosen for
// them and can switch a pushed book off (or back on) for a whole section or one student.
// Only students are tracked: staff progress is not kept.
import { api, esc, session, signOut } from './access.js';
import { COLOR, SHORT, ago, ask, grantList, renderPush, targetName, toast } from './admin-access.js';
import { levelLessons, levelParts } from './levels.js';
import { JR_LESSONS, RC_LESSONS, bookBuilds } from './kit.js';
import { scratchIds } from './scratch.js';

const PREVIEW = { l1: '#/level/1', l2: '#/level/2', l3: '#/level/3', jr: '#/jr/lesson/jr-meet', scratch: '#/scratch', r1: '#/rc/part/rc_board' };
const MARK = '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M14 17h20a8 8 0 0 1 8 8v9a8 8 0 0 1-8 8H14a8 8 0 0 1-8-8v-9a8 8 0 0 1 8-8zM24 17v-7M2.5 26v7M45.5 26v7M15 25.5l5 4-5 4M28 33.5h7"/><circle cx="24" cy="7" r="3.6"/></svg>';
const IC = { // 24px line icons for the side navigation
  overview: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z', access: 'M4 4h4v16H4zM10 4h4v16h-4zM15.5 5l3.5-1 3.5 15-3.5 1z',
  schools: 'M3 10l9-6 9 6M5 10v10h14V10M10 20v-5h4v5', progress: 'M5 20v-8M11 20V5M17 20v-5M3 20h18', signin: 'M14 4h5v16h-5M10 8l4 4-4 4M14 12H3',
  classes: 'M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM3 20a6 6 0 0 1 12 0M16 11a3 3 0 1 0 0-6M21 20a6 6 0 0 0-4-5.6',
  preview: 'M3 5h6a3 3 0 0 1 3 3v12a2 2 0 0 0-2-2H3zM21 5h-6a3 3 0 0 0-3 3v12a2 2 0 0 1 2-2h7z', lab: 'M7 4.5v15l13-7.5z',
};
const icon = (k) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${IC[k]}"/></svg>`;
const ROLE_NAME = { teacher: 'Teacher', admin: 'Admin' };

/**
 * The dashboard frame: navy side navigation (top bar on phones) and a page header with one main action.
 * nav: [{ href, icon, label, cur }]. lede and action are HTML. Returns the page body.
 */
function shell(el, { nav, title, lede = '', action = '', crumb = '' }) {
  const me = session().user;
  el.innerHTML = `<div class="dsh">
    <aside class="dsh-side"><a class="dsh-brand" href="#/" aria-label="Robo Coders home">${MARK}<span>Robo Coders</span></a>
      <nav class="dsh-nav" aria-label="Dashboard"><p class="dsh-label">Menu</p>${nav.map((n) => `<a href="${n.href}"${n.cur ? ' aria-current="page"' : ''}>${icon(n.icon)}<span>${n.label}</span></a>`).join('')}</nav>
      <div class="dsh-me"><span class="dsh-who"><i aria-hidden="true">${esc((me.name || '?').trim().charAt(0).toUpperCase())}</i><span><b>${esc(me.name)}</b><small>${ROLE_NAME[me.role] ?? ''}</small></span></span>
        <a class="dsh-lab" href="#/">${icon('lab')}<span>Open the lab</span></a><button type="button" class="dsh-out">Sign out</button></div></aside>
    <main class="dsh-main dash"><header class="dsh-head"><div>${crumb ? `<a class="dsh-crumb" href="${crumb[0]}">${esc(crumb[1])}</a>` : ''}<h1>${esc(title)}</h1>${lede ? `<p class="dsh-lede">${lede}</p>` : ''}</div>${action}</header>
      <div class="dsh-body"></div></main></div>`;
  el.querySelector('.dsh-out').addEventListener('click', signOut);
  return el.querySelector('.dsh-body');
}
const plural = (n, w) => `${n.toLocaleString('en-IN')} ${w}${n === 1 ? '' : 's'}`;
const isAdmin = () => session().user.role === 'admin';
/** Books that exist today and this account can open (admins: all of them). */
const books = () => session().catalog.filter((b) => !b.soon && session().books.has(b.id));

/** One spine. have/total → fill height. attrs makes it a button (section shelves) or a plain figure (overview). */
function spine(b, have, total, attrs = '') {
  const pct = total ? Math.round((have / total) * 100) : 0, tag = attrs ? 'button' : 'div';
  return `<${tag} class="spine${have === total && total ? ' full' : ''}" style="--c:${COLOR[b.id]};--f:${pct}%" ${attrs}>
    <span class="spine-fill" aria-hidden="true"></span><span class="spine-name">${esc(SHORT[b.id])}</span>
    <span class="spine-n"><b>${have.toLocaleString('en-IN')}</b>/${total.toLocaleString('en-IN')}</span></${tag}>`;
}

// --- classes: section shelves + per-student table (teacher page and admin school page) ---------------------------
const sectionName = (s) => `${/^grade/i.test(s.grade ?? '') ? s.grade : `Grade ${s.grade ?? '?'}`}, ${/^section/i.test(s.section ?? '') ? s.section : `Section ${s.section ?? '?'}`}`;

/** el gets the section cards for these students; changes are saved through PUT /assignments. */
function classes(el, students, { schools = false } = {}) {
  if (!students.length) {
    el.innerHTML = `<p class="dash-empty">No students yet. Students show up here once they are placed in a grade and section in YugMinds.</p>`;
    return;
  }
  const groups = [...Map.groupBy(students, (s) => `${s.school}|${sectionName(s)}`)].map(([k, ss]) => ({ k, school: ss[0].school, name: sectionName(ss[0]), ss,
    books: session().catalog.filter((b) => !b.soon && (isAdmin() || ss.some((s) => s.granted.includes(b.id)))) })); // every book pushed to the section, whatever the teacher's own levels
  const may = (s, b) => isAdmin() || s.granted.includes(b); // teachers switch only books pushed to the student's section
  const bySchool = Map.groupBy(groups, (g) => g.school);
  // One wide card per section: the shelf (whole section at once) beside the student ticks (one at a time).
  const card = (g, i) => `<article class="cls" data-i="${i}">
      <header><h3>${esc(g.name)}</h3><small>${plural(g.ss.length, 'student')}</small></header>
      ${g.books.length ? `<div class="cls-body"><div class="shelf" role="group" aria-label="Books for ${esc(g.name)}">${shelfOf(g)}</div>
      <div class="tbl-wrap cls-list"><table class="tick">
        <thead><tr><th scope="col">Student</th>${g.books.map((b) => `<th scope="col"><i style="--c:${COLOR[b.id]}"></i>${esc(SHORT[b.id])}</th>`).join('')}</tr></thead>
        <tbody>${g.ss.map((s) => `<tr data-q="${esc(`${s.name} ${s.email}`.toLowerCase())}"><th scope="row"><b>${esc(s.name)}</b><small>${esc(s.email)}</small></th>${g.books.map((b) => `<td><input type="checkbox" data-s="${s.id}" data-b="${b.id}"${s.books.includes(b.id) ? ' checked' : ''}${may(s, b.id) ? '' : ' disabled title="Not pushed to this student\'s section"'} aria-label="${esc(SHORT[b.id])} for ${esc(s.name)}"></td>`).join('')}</tr>`).join('')}</tbody></table></div></div>`
      : '<p class="dash-note cls-none">No books pushed to this section yet. YugMinds pushes books to schools, grades and sections.</p>'}</article>`;
  const shelfOf = (g) => g.books.map((b) => {
    const ss = g.ss.filter((s) => may(s, b.id)), have = ss.filter((s) => s.books.includes(b.id)).length, all = have === ss.length;
    return spine(b, have, ss.length, `type="button" data-g="${groups.indexOf(g)}" data-b="${b.id}" aria-label="${esc(SHORT[b.id])}: ${have} of ${ss.length} students. ${all ? 'Switch it off for' : 'Give it to'} the whole section"`);
  }).join('');
  el.innerHTML = `<div class="dash-bar"><input type="search" placeholder="Find a student by name or email" aria-label="Find a student"></div>
    ${[...bySchool].map(([school, gs]) => `${schools || bySchool.size > 1 ? `<h2 class="cls-school">${esc(school)}</h2>` : ''}<div class="cls-grid">${gs.map((g) => card(g, groups.indexOf(g))).join('')}</div>`).join('')}`;
  const byId = new Map(students.map((s) => [s.id, s]));
  const redraw = (gi) => { el.querySelector(`.cls[data-i="${gi}"] .shelf`).innerHTML = shelfOf(groups[gi]); };
  async function save(ss, book, on) {
    const before = ss.map((s) => [...s.books]);
    const apply = () => ss.forEach((s) => { const x = el.querySelector(`[data-s="${s.id}"][data-b="${book}"]`); if (x) x.checked = s.books.includes(book); });
    ss.forEach((s) => { s.books = on ? [...new Set([...s.books, book])] : s.books.filter((x) => x !== book); });
    apply(); groups.forEach((g, i) => { if (g.ss.some((s) => ss.includes(s))) redraw(i); });
    try {
      await api('/assignments', { method: 'PUT', body: JSON.stringify({ studentIds: ss.map((s) => s.id), add: on ? [book] : [], remove: on ? [] : [book] }) });
      toast(`${on ? 'Gave' : 'Switched off'} ${SHORT[book]} ${on ? 'to' : 'for'} ${ss.length === 1 ? ss[0].name : plural(ss.length, 'student')}.`);
    } catch (x) {
      ss.forEach((s, i) => { s.books = before[i]; }); apply(); groups.forEach((g, i) => { if (g.ss.some((s) => ss.includes(s))) redraw(i); });
      toast(`Not saved: ${x.message}`, true);
      if (x.status === 401) location.reload();
    }
  }
  el.addEventListener('click', async (e) => {
    const sp = e.target.closest('.spine[data-g]');
    if (!sp) return;
    const g = groups[sp.dataset.g], book = sp.dataset.b, ss = g.ss.filter((s) => may(s, book)), all = ss.every((s) => s.books.includes(book));
    if (all && !(await ask({ title: `Switch ${SHORT[book]} off for ${g.name}?`, text: `<p>All ${plural(ss.length, 'student')} there stop seeing it until you switch it back on. Their progress is kept.</p>`,
      actions: [{ label: 'Switch it off', kind: 'danger' }] }))) return;
    save(all ? ss : ss.filter((s) => !s.books.includes(book)), book, !all);
  });
  el.addEventListener('change', (e) => { const c = e.target; if (c.dataset.s) save([byId.get(+c.dataset.s)], c.dataset.b, c.checked); });
  el.querySelector('input[type=search]').addEventListener('input', (e) => {
    const t = e.target.value.trim().toLowerCase();
    el.querySelectorAll('.cls').forEach((c) => {
      let hit = 0;
      c.querySelectorAll('tbody tr').forEach((r) => { r.hidden = !!t && !r.dataset.q.includes(t); hit += !r.hidden; });
      c.hidden = !!t && !hit;
    });
  });
}

/** Books tab: a cover per book (opens it as a student would) and how many of these students can open it. */
function bookCovers(body, students) {
  body.innerHTML = `<ul class="covers">${books().map((b) => `<li><a class="cover" href="${PREVIEW[b.id]}" style="--c:${COLOR[b.id]}"><b>${esc(SHORT[b.id])}</b><span>${esc(b.blurb)}</span></a>
    <p class="cover-n"><b>${students.filter((s) => s.books.includes(b.id)).length}</b> of ${plural(students.length, 'student')} can open it</p></li>`).join('')}</ul>`;
}

// --- #/teach, #/teach/progress, #/teach/books ------------------------------------------------------------------------
// A teacher can teach in two or three schools: like the YugMinds LMS, a School switch on every page (shown only with more than one),
// with "All schools (combined)", the choice remembered in this browser (default: the first school).
const TEACH = [['', 'classes', 'Classes'], ['progress', 'progress', 'Progress'], ['books', 'preview', 'Books']];
const ALL_SCHOOLS = 'all', SCHOOL_KEY = 'teacherSelectedSchoolId';
export async function renderTeach(el, path = '') {
  const tab = TEACH.some(([k]) => k === path) ? path : '';
  const none = 'No levels have been given to you yet. A YugMinds admin chooses them, and they show up here straight away.';
  const body = shell(el, { nav: TEACH.map(([k, ic, label]) => ({ href: `#/teach${k ? `/${k}` : ''}`, icon: ic, label, cur: k === tab })), ...{
    '': { title: 'Your classes', lede: books().length ? '' : none },
    progress: { title: 'Progress', lede: 'Lessons each student has finished, what they built (and how much by themselves) and parts they have explored, per book.' },
    books: { title: 'Books', lede: books().length ? `The levels you can open. Open one to see it the way your students do.` : none },
  }[tab] });
  body.innerHTML = '<p class="dash-empty">Loading your students…</p>';
  try {
    const [{ students: everyone }, prog] = await Promise.all([api('/roster'), tab === 'progress' ? api('/progress/students') : null]);
    const schools = [...new Map(everyone.map((s) => [s.schoolId, s.school]))].sort((a, b) => a[1].localeCompare(b[1]));
    let pick = localStorage.getItem(SCHOOL_KEY);
    if (schools.length < 2 || (pick !== ALL_SCHOOLS && !schools.some(([id]) => id === pick))) pick = schools[0]?.[0] ?? ALL_SCHOOLS;
    const here = (x) => pick === ALL_SCHOOLS || x.schoolId === pick, students = everyone.filter(here);
    if (schools.length > 1) {
      el.querySelector('.dsh-head').insertAdjacentHTML('beforeend', `<label class="dsh-school">School<select>
        <option value="${ALL_SCHOOLS}"${pick === ALL_SCHOOLS ? ' selected' : ''}>All schools (combined)</option>
        ${schools.map(([id, name]) => `<option value="${esc(id)}"${id === pick ? ' selected' : ''}>${esc(name)}</option>`).join('')}</select></label>`);
      el.querySelector('.dsh-school select').addEventListener('change', (e) => { localStorage.setItem(SCHOOL_KEY, e.target.value); renderTeach(el, path); });
      if (pick === ALL_SCHOOLS) el.querySelector('.dsh-head > div').insertAdjacentHTML('beforeend', `<p class="dsh-lede">Showing all ${schools.length} of your schools together.</p>`);
    }
    if (tab === 'progress') return progressTable(body, prog.people.filter(here), { track: TRACK.filter((t) => students.some((s) => s.books.includes(t.id))) }); // a column for every book these students can open
    if (tab === 'books') return books().length ? bookCovers(body, students) : body.replaceChildren();
    classes(body, students);
    const n = new Set(students.map((s) => `${s.school}|${sectionName(s)}`)).size;
    const given = students.some((s) => s.granted.length); // a book was pushed to one of these sections
    if (books().length && n) el.querySelector('.dsh-head > div').insertAdjacentHTML('beforeend', `<p class="dsh-lede">${plural(n, 'section')}, ${plural(students.length, 'student')}. ${given
      ? 'Click a spine to switch a book off or on for a whole section, or tick one student at a time.'
      : 'YugMinds has not pushed any books to these students yet. Once it does, you can switch them off or on here.'}</p>`);
  } catch (e) { body.innerHTML = `<p class="dash-empty">${esc(e.message)}</p>`; }
}

// --- #/admin, #/admin/schools, #/admin/settings, #/admin/school/<id> -------------------------------------------------
const TABS = [['', 'overview', 'Overview'], ['access', 'access', 'Access'], ['schools', 'schools', 'Schools'], ['teachers', 'classes', 'Teachers'], ['progress', 'progress', 'Progress'], ['settings', 'signin', 'Student sign-in']];
const PUSH = (id) => `<a class="pill amber" href="#/admin/push${id ? `/${encodeURIComponent(id)}` : ''}">${id ? 'Push to this school' : 'Push access'}</a>`;
/** Admin pages: title, one line, main action. */
const PAGES = {
  '': ['Overview', 'Who can open what, school by school.', PUSH()],
  access: ['Access', 'Each row is one push: a whole school, a grade or a section, and its books. Students who join later get them too.', PUSH()],
  push: ['Push access', 'Choose who gets the books, then which books. Students there can open them straight away, and so can students who join later. Teachers get their levels on the Teachers page.'],
  schools: ['Schools', 'Every school in YugMinds. Open one to see its pushes, classes and teachers.', PUSH()],
  teachers: ['Teachers', 'Choose which levels each teacher can open. Every lesson in those levels is open to them, and their progress is not tracked.'],
  progress: ['Progress', 'Every student who has started: lessons finished, builds finished and parts explored, per book. Teachers and admins are not tracked.'],
  settings: ['Student sign-in', 'Teachers and admins can always sign in. Students only when this is on. School admins cannot sign in.'],
};
const adminShell = (el, tab, page) => shell(el, { ...page, nav: TABS.map(([k, ic, label]) => ({ href: `#/admin${k ? `/${k}` : ''}`, icon: ic, label, cur: k === tab })) });

export async function renderAdmin(el, path) {
  const [tab = '', id, book] = path.split('/');
  if (tab === 'school' && id) return adminSchool(el, decodeURIComponent(id));
  const [title, lede, action] = PAGES[tab] ?? PAGES[''];
  const body = adminShell(el, tab === 'push' ? 'access' : tab, { title, lede, action, crumb: tab === 'push' && ['#/admin/access', 'Access'] });
  body.innerHTML = '<p class="dash-empty">Loading…</p>';
  try {
    if (tab === 'push') return await renderPush(body, id && decodeURIComponent(id), book);
    if (tab === 'schools') return await adminSchools(body);
    if (tab === 'access') return await grantList(body);
    if (tab === 'settings') return await adminSettings(body);
    if (tab === 'teachers') return await adminTeachers(body);
    if (tab === 'progress') return await adminProgress(body);
    return await adminOverview(body);
  } catch (e) { body.innerHTML = `<p class="dash-empty">${esc(e.message)}</p>`; }
}

/**
 * Overview: one row per school, one column per book; each cell fills with the share of the school's students who can open it.
 * Click a cell to give that book to the whole school, take a whole-school push back, or choose grades and sections.
 */
let showEmpty = false; // schools with no students stay folded unless opened (kept across redraws)
async function adminOverview(body) {
  const o = await api('/admin/overview'), c = o.counts, bs = books();
  const schools = [...o.coverage].sort((a, b) => b.students - a.students || a.name.localeCompare(b.name)), byId = new Map(schools.map((x) => [x.id, x]));
  const full = schools.filter((x) => x.students), empty = schools.filter((x) => !x.students);
  const cell = (sc, b) => {
    const have = sc.books[b.id] ?? 0, whole = sc.whole.includes(b.id), part = !whole && sc.classes.includes(b.id);
    const f = sc.students ? Math.round((have / sc.students) * 100) : whole ? 100 : part ? 35 : 0;
    const state = whole ? 'pushed to the whole school' : part ? 'pushed to some classes' : 'not pushed';
    return `<td><button type="button" class="cv${f === 100 ? ' full' : f ? '' : ' none'}${whole ? ' whole' : ''}" style="--c:${COLOR[b.id]};--f:${f}%" data-s="${esc(sc.id)}" data-b="${b.id}"
      aria-label="${esc(`${SHORT[b.id]} at ${sc.name}: ${have} of ${plural(sc.students, 'student')}, ${state}`)}" title="${esc(`${have} of ${plural(sc.students, 'student')} can open ${SHORT[b.id]}`)}"><i></i></button></td>`;
  };
  const row = (sc) => `<tr data-q="${esc(`${sc.name} ${sc.city ?? ''}`.toLowerCase())}"><th scope="row"><a href="#/admin/school/${esc(sc.id)}">${esc(sc.name)}</a>
    <small>${esc(sc.city ?? '')}${sc.city ? ', ' : ''}${plural(sc.students, 'student')}${sc.isActive ? '' : ', deactivated'}</small></th>${bs.map((b) => cell(sc, b)).join('')}</tr>`;
  const total = (b) => { const have = o.perBook[b.id] ?? 0, f = c.students ? Math.round((have / c.students) * 100) : 0;
    return `<td><span class="cv${f === 100 ? ' full' : have ? '' : ' none'}" style="--c:${COLOR[b.id]};--f:${f}%" title="${esc(`${have.toLocaleString('en-IN')} of ${plural(c.students, 'student')}`)}"><i></i></span><small>${have.toLocaleString('en-IN')}</small></td>`; };
  body.innerHTML = `<div class="ov">
    <section class="ov-grid" aria-labelledby="cov-h">
      <div class="ov-gh"><h2 id="cov-h">Coverage</h2><p><b>${c.studentsWithBooks.toLocaleString('en-IN')}</b> of ${plural(c.students, 'active student')} can open at least one book.</p></div>
      <div class="dash-bar"><input type="search" placeholder="Find a school" aria-label="Find a school"><p class="cv-key"><span class="cv full" style="--c:var(--blue);--f:100%"><i></i></span>every student
        <span class="cv" style="--c:var(--blue);--f:45%"><i></i></span>some <span class="cv none" style="--c:var(--blue);--f:0%"><i></i></span>none</p></div>
      <div class="tbl-wrap card"><table class="cov"><caption class="vh">Share of each school's students who can open each book. Select a cell to change it.</caption>
        <thead><tr><th scope="col">School <small>Select a cell to give or take back a book</small></th>${bs.map((b) => `<th scope="col" class="cv-h" style="--c:${COLOR[b.id]}"><span>${esc(SHORT[b.id])}</span></th>`).join('')}</tr></thead>
        <tbody>${full.map(row).join('')}</tbody>
        ${empty.length ? `<tbody class="cov-empty"${showEmpty ? '' : ' hidden'}>${empty.map(row).join('')}</tbody>` : ''}
        <tfoot><tr><th scope="row">All schools<small>${plural(c.students, 'student')}</small></th>${bs.map(total).join('')}</tr></tfoot></table>
        ${empty.length ? `<button type="button" class="cov-more" aria-expanded="${showEmpty}">${showEmpty ? 'Hide' : 'Show'} ${plural(empty.length, 'school')} with no students yet</button>` : ''}</div></section>
    <aside class="ov-side">
      <div class="card sw-row"></div>
      <p class="ov-sum">${plural(c.schools, 'active school')} and ${plural(c.teachers, 'teacher')} in YugMinds. ${plural(c.staffSignedIn, 'teacher')} signed in here so far.</p>
      <h2>Latest pushes</h2>
      ${o.recent.length ? `<ol class="feed">${o.recent.map((r) => `<li><i style="--c:${COLOR[r.book]}"></i><p><b>${esc(SHORT[r.book] ?? r.book)}</b> to ${esc(r.school)}, ${esc(targetName(r))}<small>${esc(r.by)}, <time datetime="${r.at}">${ago(r.at)}</time></small></p></li>`).join('')}</ol>
        <a class="lnk" href="#/admin/access">See every push</a>`
        : '<p class="dash-empty">Nothing pushed yet. Select a cell in the grid, or use Push access to choose grades and sections.</p>'}</aside></div>`;
  signInSwitch(body.querySelector('.sw-row'), o.studentsOpen);
  const q = body.querySelector('input[type=search]'), more = body.querySelector('.cov-more'), emptyBody = body.querySelector('.cov-empty');
  const filter = () => {
    const t = q.value.trim().toLowerCase();
    body.querySelectorAll('.cov tbody tr').forEach((r) => { r.hidden = !!t && !r.dataset.q.includes(t); });
    if (emptyBody) emptyBody.hidden = !t && !showEmpty;
  };
  q.addEventListener('input', filter);
  more?.addEventListener('click', () => { showEmpty = !showEmpty; more.setAttribute('aria-expanded', showEmpty); more.textContent = `${showEmpty ? 'Hide' : 'Show'} ${plural(empty.length, 'school')} with no students yet`; filter(); });
  body.querySelector('.cov').addEventListener('click', async (e) => {
    const btn = e.target.closest('button.cv'); if (!btn) return;
    const sc = byId.get(btn.dataset.s), b = btn.dataset.b, name = SHORT[b], have = sc.books[b] ?? 0;
    const whole = sc.whole.includes(b);
    const v = await ask(whole ? {
      title: `${name} at ${sc.name}`,
      text: `<p>Pushed to the whole school, so all ${plural(sc.students, 'student')} can open it, and students who join later too.</p>`,
      actions: [{ label: 'Take it back from the whole school', value: 'back', kind: 'danger' }, { label: 'Open the school', value: 'open' }],
    } : {
      title: `${name} at ${sc.name}`,
      text: `<p>${have ? `${have} of ${plural(sc.students, 'student')} can open it through pushes to some classes.` : `Nobody at ${esc(sc.name)} can open it yet.`}</p>`,
      actions: [{ label: `Give it to the whole school${sc.students ? ` (${plural(sc.students, 'student')})` : ''}`, value: 'all', kind: 'amber' }, { label: 'Choose grades or sections', value: 'pick' }],
    });
    if (v === 'open') location.hash = `#/admin/school/${encodeURIComponent(sc.id)}`;
    if (v === 'pick') location.hash = `#/admin/push/${encodeURIComponent(sc.id)}/${b}`;
    if (v !== 'all' && v !== 'back') return;
    try {
      if (v === 'all') await api('/admin/grants', { method: 'POST', body: JSON.stringify({ targets: [{ schoolId: sc.id, grade: '', section: '' }], books: [b] }) });
      else await api('/admin/grants', { method: 'PUT', body: JSON.stringify({ schoolId: sc.id, grade: '', section: '', books: sc.whole.filter((x) => x !== b) }) });
      toast(v === 'all' ? `Gave ${name} to ${sc.name}.` : `Took ${name} back from ${sc.name}.`);
      await adminOverview(body);
      body.querySelector(`button.cv[data-s="${CSS.escape(sc.id)}"][data-b="${b}"]`)?.focus();
    } catch (x) { toast(`Not saved: ${x.message}`, true); }
  });
}

async function adminSchools(body) {
  const { schools } = await api('/admin/schools');
  body.innerHTML = `<div class="dash-bar"><input type="search" placeholder="Find a school by name or city" aria-label="Find a school"><span class="dash-st">${plural(schools.length, 'school')}</span></div>
    <div class="tbl-wrap card"><table class="list"><thead><tr><th scope="col">School</th><th scope="col">Students</th><th scope="col">Teachers</th><th scope="col">Pushes</th><th scope="col"><span class="vh">Actions</span></th></tr></thead>
    <tbody>${schools.map((s) => `<tr data-q="${esc(`${s.name} ${s.city ?? ''}`.toLowerCase())}"><th scope="row"><a href="#/admin/school/${esc(s.id)}">${esc(s.name)}</a><small>${esc(s.city ?? '')}${s.isActive ? '' : `${s.city ? ', ' : ''}deactivated`}</small></th>
        <td>${s.students}</td><td>${s.teachers}</td><td>${s.grants || '<small>None</small>'}</td><td class="acts"><a class="lnk" href="#/admin/push/${esc(s.id)}">Push</a></td></tr>`).join('')}</tbody></table></div>`;
  body.querySelector('input').addEventListener('input', (e) => { const t = e.target.value.trim().toLowerCase(); body.querySelectorAll('tbody tr').forEach((r) => { r.hidden = !!t && !r.dataset.q.includes(t); }); });
}

// Progress: students only (staff are not tracked), per book: lessons finished, builds finished and parts explored
const book = (id, L, more) => ({ id, lessons: L.map((l) => l.id), builds: bookBuilds(L), ...more }); // a kit book: each lesson's build is tracked too
const TRACK = [
  ...[1, 2, 3].map((n) => book(`l${n}`, levelLessons(n), { parts: levelParts(n) })),
  book('jr', JR_LESSONS), book('r1', RC_LESSONS.filter((l) => !l.book)), book('r2', RC_LESSONS.filter((l) => l.book === 2)), { id: 'scratch', lessons: scratchIds },
];
const who = (n) => plural(n, 'student'); // the progress tables list students only
const bar = (got, all, what) => `<span class="meter" style="--f:${all ? Math.round((got / all) * 100) : 0}%"><i></i></span>${got}/${all} <small>${what}</small>`;
async function adminProgress(body) {
  const { people } = await api('/admin/progress');
  progressTable(body, people, { all: true });
}
/** people: [{ name, school?, grade?, section?, last, lessons, parts, builds, selfBuilds }] (students only). all: every school (admins), so rows show the school. */
function progressTable(body, people, { all = false, track = TRACK } = {}) {
  if (!track.length) { body.innerHTML = `<p class="dash-empty">${all ? 'No books with lessons yet, so there is no progress to show.' : 'None of your students has a book with lessons yet, so there is no progress to show.'}</p>`; return; }
  if (!people.length) { body.innerHTML = `<p class="dash-empty">${all ? 'No student has finished a lesson or opened a part yet. Progress shows up here as soon as one does.' : 'No students in your sections yet.'}</p>`; return; }
  const sub = (p) => all ? p.school ?? 'No school' : sectionName(p);
  body.innerHTML = `<div class="dash-bar"><input type="search" placeholder="${all ? 'Find a student or school' : 'Find a student or class'}" aria-label="Search">
      <span class="dash-st">${who(people.length)}</span></div>
    <div class="tbl-wrap card"><table class="list prog"><thead><tr><th scope="col">Student</th>${track.map((t) => `<th scope="col">${SHORT[t.id]}</th>`).join('')}<th scope="col">Last active</th></tr></thead>
    <tbody>${people.map((p) => `<tr data-q="${esc(`${p.name} ${sub(p)}`.toLowerCase())}">
      <th scope="row"><b>${esc(p.name)}</b><small>${esc(sub(p))}</small></th>
      ${track.map((t) => { const l = t.lessons.filter((id) => p.lessons.includes(id)).length, pt = t.parts?.filter((id) => p.parts.includes(id)).length;
        const b = t.builds?.filter((id) => p.builds?.includes(id)).length, bs = t.builds?.filter((id) => p.selfBuilds?.includes(id)).length;
        return `<td>${bar(l, t.lessons.length, 'lessons')}${t.builds?.length ? `<br>${bar(b, t.builds.length, bs ? `built, ${bs} by themselves` : 'built')}` : ''}${t.parts ? `<br>${bar(pt, t.parts.length, 'parts')}` : ''}</td>`; }).join('')}
      <td>${p.last ? `<time datetime="${p.last}">${ago(p.last)}</time>` : '<small>Not started</small>'}</td></tr>`).join('')}</tbody></table></div>`;
  const q = body.querySelector('input'), st = body.querySelector('.dash-st');
  const filter = () => { const t = q.value.trim().toLowerCase(); let n = 0;
    body.querySelectorAll('tbody tr').forEach((r) => { r.hidden = !!t && !r.dataset.q.includes(t); n += !r.hidden; });
    st.textContent = who(n); };
  q.addEventListener('input', filter);
}

/**
 * Teachers: one row per teacher with their own level ladder (changes are a draft until that teacher's Save), every level of every kit (coming-soon ones too: a level switched on
 * opens once it ships). A teacher nobody has changed yet starts from the stored default (the Robotics levels); the first change
 * gives them their own list.
 */
async function adminTeachers(body) {
  const d = await api('/admin/teachers'), all = session().catalog, mods = session().modules;
  const live = (list) => all.filter((b) => list.includes(b.id)).length;
  // Clicks change a draft; nothing reaches the server until Save. saved = what the teacher has now.
  const drafts = new Map(), saved = (t) => t.books ?? d.all;
  const current = (t) => drafts.get(t.id) ?? saved(t);
  const dirty = (t) => { const a = current(t), b = saved(t); return a.length !== b.length || a.some((x) => !b.includes(x)); };
  const redraw = (t) => { const li = body.querySelector(`.tch[data-t="${t.id}"]`), hidden = li.hidden; li.outerHTML = row(t);
    body.querySelector(`.tch[data-t="${t.id}"]`).hidden = hidden; };
  const save = async (t, btn) => {
    btn.disabled = true; btn.textContent = 'Saving…';
    try {
      const r = await api('/admin/teachers/books', { method: 'PUT', body: JSON.stringify({ teacherId: t.id, books: current(t) }) });
      t.books = r.books; drafts.delete(t.id); toast(`Saved. ${t.name} can open ${plural(live(saved(t)), 'level')}.`);
    } catch (x) { toast(`Not saved: ${x.message}`, true); }
    redraw(t);
  };
  const lvl = (b) => +(b.title.match(/^Level (\d+)/)?.[1] ?? 1);
  const toggles = (have, who) => `<div class="lad">${mods.map((m) => { const kits = [...Map.groupBy(all.filter((b) => b.module === m.id), (b) => b.kit)];
    return kits.length ? `<div class="lad-mod"><h3>${esc(m.name)}</h3>${kits.map(([kit, bs]) => { const on = bs.every((b) => have.includes(b.id));
      return `<div class="lad-kit"><b class="lad-kn">${esc(kit)}</b><div class="lad-lv">${[1, 2, 3].map((n) => { const b = bs.find((x) => lvl(x) === n);
        if (!b) return '<span class="lad-gap" aria-hidden="true"></span>';
        const got = have.includes(b.id);
        return `<button type="button" class="lv${b.soon ? ' soon' : ''}" data-b="${b.id}" style="--c:${COLOR[b.id]}" aria-pressed="${got}"
          aria-label="${esc(`${kit} level ${n}${b.soon ? ', coming soon' : ''}, for ${who}`)}"><span class="lv-n">${n}</span>
          <span class="lv-t">${esc(b.title.replace(/^Level \d+: /, ''))}${b.soon ? '<small>Coming soon</small>' : ''}</span>
          <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 8.5l3 3 6-7"/></svg></button>`; }).join('')}</div>
        <button type="button" class="lnk lad-all" data-kit="${esc(kit)}" aria-label="${esc(`${on ? 'Clear' : 'All levels of'} ${kit} for ${who}`)}">${on ? 'Clear' : 'All levels'}</button></div>`; }).join('')}</div>` : ''; }).join('')}</div>`;
  const row = (t) => { const have = current(t), ch = dirty(t);
    return `<li class="tch" data-t="${t.id}" data-q="${esc(`${t.name} ${t.email} ${t.schools.join(' ')}`.toLowerCase())}">
      <div class="tch-h"><div class="tch-who"><b>${esc(t.name)}</b><small>${esc(t.schools.join(', ') || 'No school yet')}${t.lastSeen ? `. Signed in ${ago(t.lastSeen)}` : '. Not signed in yet'}</small></div>
        <span class="tch-n">${live(have) ? `Can open ${plural(live(have), 'level')}` : 'Can open nothing yet'}</span></div>${toggles(have, t.name)}
      <div class="tch-save${ch ? ' on' : ''}"><p role="status">${ch ? 'You have changes that are not saved yet.' : 'All changes saved.'}</p>
        ${ch ? '<button type="button" class="lnk tch-undo">Undo changes</button>' : ''}
        <button type="button" class="pill amber tch-go"${ch ? '' : ' disabled'} aria-label="${esc(`Save access for ${t.name}`)}">Save</button></div></li>`;
  };
  const draw = () => {
    const q = body.querySelector('.tch-q')?.value ?? '';
    body.innerHTML = `<div class="tch-bar"><input class="tch-q" type="search" placeholder="Find a teacher or school" aria-label="Find a teacher or school" value="${esc(q)}">
        <p class="tch-sum">${plural(d.teachers.length, 'teacher')}. Changes apply the next time a teacher loads a page.</p></div>
      ${d.teachers.length ? `<ul class="tch-list">${d.teachers.map(row).join('')}</ul><p class="dash-empty tch-none" hidden>No teacher matches that.</p>`
        : '<p class="dash-empty">No active teachers in YugMinds yet. They show up here once they are added there.</p>'}`;
    const input = body.querySelector('.tch-q');
    const filter = () => { const v = input.value.trim().toLowerCase(); let n = 0;
      body.querySelectorAll('.tch').forEach((r) => { r.hidden = !!v && !r.dataset.q.includes(v); n += !r.hidden; });
      const none = body.querySelector('.tch-none'); if (none) none.hidden = !!n; };
    input.addEventListener('input', filter); filter();
  };
  const onClick = (e) => {
    const row = e.target.closest('[data-t]'); if (!row) return;
    const id = +row.dataset.t, t = d.teachers.find((x) => x.id === id);
    if (e.target.closest('.tch-go')) return save(t, e.target.closest('.tch-go'));
    if (e.target.closest('.tch-undo')) { drafts.delete(id); return redraw(t); }
    const cell = e.target.closest('button.lv, button.lad-all'); if (!cell) return;
    const list = new Set(current(t));
    if (cell.dataset.kit) { const kit = all.filter((b) => b.kit === cell.dataset.kit).map((b) => b.id), on = kit.every((b) => list.has(b));
      kit.forEach((b) => (on ? list.delete(b) : list.add(b))); }
    else list.has(cell.dataset.b) ? list.delete(cell.dataset.b) : list.add(cell.dataset.b);
    drafts.set(id, [...list]); redraw(t);
    body.querySelector(`.tch[data-t="${id}"] ${cell.dataset.kit ? `.lad-all[data-kit="${CSS.escape(cell.dataset.kit)}"]` : `.lv[data-b="${cell.dataset.b}"]`}`)?.focus(); // keep keyboard place
  };
  body.addEventListener('click', onClick);
  // Don't lose unsaved access: ask before closing the tab or leaving through the dashboard's links
  const unsaved = () => d.teachers.some((t) => drafts.has(t.id) && dirty(t));
  const onUnload = (e) => { if (unsaved()) e.preventDefault(); };
  const onLeave = (e) => { const a = e.target.closest('a[href^="#"]');
    if (a && unsaved() && !confirm('Some teachers have changes that are not saved. Leave without saving?')) e.preventDefault(); };
  addEventListener('beforeunload', onUnload); document.addEventListener('click', onLeave, true);
  addEventListener('hashchange', () => { removeEventListener('beforeunload', onUnload); document.removeEventListener('click', onLeave, true); }, { once: true });
  draw();
}

/** Student sign-in switch with its label (settings page and overview). Asks before opening sign-in. */
function signInSwitch(el, open) {
  const draw = () => {
    el.innerHTML = `<div><b>Student sign-in</b><small>${open ? 'Open. Students see the books pushed to their class.' : 'Closed. Only teachers and admins can sign in.'}</small></div>
      <button type="button" role="switch" class="switch" aria-checked="${open}" aria-label="Students can sign in"><span></span></button>`;
    el.querySelector('.switch').addEventListener('click', async (e) => {
      if (!open && !(await ask({ title: 'Let students sign in?', text: '<p>Every YugMinds student can then sign in. They see only the books pushed to their class.</p>',
        actions: [{ label: 'Open sign-in', kind: 'amber' }] }))) return;
      e.target.closest('.switch').disabled = true;
      try { ({ studentsOpen: open } = await api('/admin/settings', { method: 'PUT', body: JSON.stringify({ studentsOpen: !open }) })); toast(open ? 'Students can sign in now.' : 'Student sign-in is closed.'); }
      catch (x) { toast(`Not saved: ${x.message}`, true); }
      draw();
    });
  };
  draw();
}

async function adminSettings(body) {
  const { studentsOpen } = await api('/admin/settings');
  body.innerHTML = `<div class="card sw-row"></div><p class="dash-note gate-note">Books you push while sign-in is closed are kept, and students see them as soon as you open it.</p>`;
  signInSwitch(body.querySelector('.sw-row'), studentsOpen);
}

async function adminSchool(el, id) {
  let body = adminShell(el, 'schools', { title: 'Loading…', crumb: ['#/admin/schools', 'Schools'] });
  let d, roster;
  try { [d, roster] = await Promise.all([api(`/admin/schools/${encodeURIComponent(id)}`), api(`/roster?schoolId=${encodeURIComponent(id)}`)]); }
  catch (e) { el.querySelector('h1').textContent = e.status === 404 ? 'School not found' : e.message; return; }
  const students = d.grades.reduce((n, g) => n + g.students, 0);
  body = adminShell(el, 'schools', { title: d.school.name, crumb: ['#/admin/schools', 'Schools'], action: PUSH(id),
    lede: esc(`${d.school.city ? `${d.school.city}. ` : ''}${plural(students, 'student')} in ${plural(d.grades.length, 'grade')}, ${plural(d.teachers.length, 'teacher')}.${d.school.isActive ? '' : ' This school is deactivated in YugMinds, so nobody from it can sign in.'}`) });
  el = body;
  el.innerHTML = `<section aria-labelledby="a-h"><h2 id="a-h" class="sec-h">Access</h2><div id="acc"></div></section>
    <section class="dash-sec" aria-labelledby="c-h"><h2 id="c-h" class="sec-h">Classes</h2><p class="dash-note">Tick a box to switch one book on or off for one student, even outside a push.</p><div id="cls"></div></section>
    <section class="dash-sec" aria-labelledby="t-h"><h2 id="t-h" class="sec-h">Teachers</h2>${d.teachers.length ? `<div class="tbl-wrap card"><table class="list">
      <thead><tr><th scope="col">Teacher</th><th scope="col">Sections</th><th scope="col">Last signed in here</th></tr></thead>
      <tbody>${d.teachers.map((t) => `<tr><th scope="row"><b>${esc(t.name)}</b><small>${esc(t.email)}</small></th>
        <td>${t.sections.length ? `<ul class="chips">${t.sections.map((s) => `<li>${esc(sectionName(s))} <small>${plural(s.students, 'student')}</small></li>`).join('')}</ul>` : '<small>No sections yet</small>'}</td>
        <td>${t.lastSeen ? `<time datetime="${t.lastSeen}">${ago(t.lastSeen)}</time>` : '<small>Never</small>'}</td></tr>`).join('')}</tbody></table></div>`
      : '<p class="dash-empty">No teachers linked to this school in YugMinds.</p>'}</section>`;
  classes(el.querySelector('#cls'), roster.students);
  grantList(el.querySelector('#acc'), id);
}
