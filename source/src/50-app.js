/* ============================================================
   MODULE 6: APPLICATION SHELL
   Routing, navigation, topic page, search, glossary, revision,
   assessment, presentation mode, keyboard shortcuts
   ============================================================ */
const topic = id => TOPICS.find(t => t.id === +id);
const levelOf = id => LEVELS.find(l => l.s.includes(+id));
const main = $('#main'); let stage, view = {};
function toast(m) { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('on'), 2600); }

/* ---------- navigation ---------- */
function paintNav() {
  const cur = location.hash || '#/home', d = Store.d, n = Object.keys(d.done).length;
  const link = (href, label, ic, extra) => h('a', { href, 'aria-current': cur.startsWith(href) ? 'page' : null }, ic, h('span.t', label), extra);
  $('#side').replaceChildren(link('#/home', 'Index', icon('house')), link('#/cheatsheet', 'ABAP cheat sheet', icon('braces')),
    ...LEVELS.flatMap((l, i) => [!i || LEVELS[i - 1].day !== l.day ? h('p.day', DAYS[l.day - 1].name) : null, h('h2', l.name, h('span', `${l.s.filter(s => d.done[s]).length}/${l.s.length}`)), ...l.s.map(s => { const t = topic(s); const a = link(`#/topic/${s}`, t.short, h('span.n', String(s)), [d.marks[s] && h('span.bm', { title: 'Bookmarked' }, icon('bookmark', 15)), d.done[s] && h('span.st', { title: 'Completed' }, icon('check', 17))]); a.toggleAttribute('aria-current', cur.split('?')[0] === `#/topic/${s}`); if (a.hasAttribute('aria-current')) a.setAttribute('aria-current', 'page'); return a; })].filter(Boolean)),
    h('p.day', 'All days'), h('h2', 'Practice and reference'), link('#/assessment', 'Day 1 assessment', icon('clipboard-check')), link('#/day2-assessment', 'Day 2 assessment', icon('clipboard-check')), link('#/day3-assessment', 'Day 3 assessment', icon('clipboard-check')), link('#/revision', 'Quick revision', icon('zap')), link('#/glossary', 'Glossary', icon('book-open')));
  const p = Math.round(n / TOPICS.length * 100); $('#prog').replaceChildren(h('span', `${n} of ${TOPICS.length} topics`), h('i', { style: `--p:${p}%`, role: 'progressbar', 'aria-valuenow': p, 'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-label': 'Learning progress' }));
  const on = $('#side a[aria-current]'); if (on) on.scrollIntoView({ block: 'nearest' }); // the topics do not fit on one screen
}
const setDone = (id, v) => { if (v) Store.d.done[id] = 1; else delete Store.d.done[id]; Store.save(); paintNav(); view.paintHead && view.paintHead(); };

/* ---------- quiz card with immediate feedback (knowledge checks) ---------- */
function quizCard(q, onAnswer) {
  const el = h('fieldset.q'), order = q.o.length > 2 && q.type !== 'Execution layer' ? shuffle(q.o.map((_, i) => i)) : q.o.map((_, i) => i), fb = h('div', { 'aria-live': 'polite' });
  const btns = order.map(i => h('button.opt', { type: 'button', onclick: () => { btns.forEach((b, k) => { b.disabled = true; if (order[k] === q.a) { b.classList.add('good'); b.prepend(icon('check', 17)); } else if (order[k] === i) { b.classList.add('wrong'); b.prepend(icon('x', 17)); } }); const ok = i === q.a; fb.replaceChildren(h('p.result.' + (ok ? 'yes' : 'no'), { html: `<b>${ok ? 'Correct.' : 'Not correct.'}</b> ${q.why}` })); onAnswer && onAnswer(ok); } }, q.o[i]));
  el.append(h('legend', { html: q.q }), ...(q.code ? [codeBlock(q.code)] : []), h('div.opts', btns), fb); return el;
}

/* ---------- topic page ---------- */
const TABS = [['learn', 'Learn'], ['concepts', 'Concepts'], ['deep', 'Technical'], ['abap', 'ABAP'], ['terms', 'Terms'], ['check', 'Check']];
function panelBody(t, tab) {
  const P = a => a.map(x => h('p', { html: x })), H = x => h('h2', x), UL = a => h('ul', a.map(x => h('li', { html: x })));
  if (tab === 'learn') return [H('What is it?'), ...P(t.what), H('Why do we need it?'), ...P(t.why), H('How does it work?'), ...P(t.how), H('An everyday comparison'), h('p.ana', t.analogy), H('Example: ' + t.example.t), h('p', { html: t.example.p }), t.example.code && codeBlock(t.example.code, t.example.cap), H('Key points'), UL(t.keys)];
  if (tab === 'concepts') return t.concepts.map(([n, s, x, a], i) => h('details.con', { open: i === 0, 'data-c': n }, h('summary', n, icon('chevron-right', 17)), h('dl', h('dt', 'In simple words'), h('dd', { html: s }), h('dt', 'Technically'), h('dd', { html: x }), h('dt', 'Like'), h('dd', a))));
  if (tab === 'deep') return [H('Technical explanation'), ...P(t.technical), t.table && H(t.table.cap || 'Comparison'), t.table && ui.table(t.table.head, t.table.rows)];
  if (tab === 'abap') return [H(t.abapTitle || 'Why ABAP developers care'), ...P(t.abap), H('Common mistakes'), UL(t.mistakes), H('Common misconceptions'), ...t.myths.map(([m, f]) => h('div.myth', h('p.m', { html: '<b>Myth:</b> ' + m }), h('p.f', { html: '<b>Fact:</b> ' + f })))];
  if (tab === 'terms') return [h('dl.terms', t.terms.flatMap(([a, b]) => [h('dt', a), h('dd', b)]))];
  const res = {}, out = h('div', { 'aria-live': 'polite' }), box = h('div');
  const start = () => { for (const k in res) delete res[k]; out.replaceChildren(); box.replaceChildren(...t.quiz.map((q, i) => quizCard(q, ok => { res[i] = ok; if (Object.keys(res).length < t.quiz.length) return; const s = Object.values(res).filter(Boolean).length, pass = s / t.quiz.length >= .75; Store.d.quiz[t.id] = Math.max(Store.d.quiz[t.id] || 0, s); Store.save(); if (pass) setDone(t.id, true); out.replaceChildren(h('p.result.' + (pass ? 'yes' : 'no'), { html: `<b>${s} of ${t.quiz.length} correct.</b> ${pass ? 'Topic completed.' : 'Read the explanations and try again. Three correct answers complete the topic.'}` }), ui.btn('Try again', start, '', 'rotate-ccw')); }))); }; start();
  return [H('Knowledge check'), box, out];
}
function showTopic(id, o) {
  const t = topic(id), labs = LABS[id]; Store.d.last = id; Store.save(); document.title = `${t.title} | SAP HANA 3D Learning Lab`;
  const dock = h('section.dock', { 'aria-label': 'Lab controls' }), st = h('div.stage'), comps = h('div.comps', { role: 'group', 'aria-label': 'Components in this scene' }), card = h('div.card3', { hidden: true, role: 'region', 'aria-label': 'Component details' }), body = h('div.pbody', { role: 'tabpanel', tabindex: 0 });
  const T = (ic, label, fn, x = {}) => h('button.ibtn', { type: 'button', title: label, 'aria-label': label, onclick: fn, ...x }, icon(ic));
  const bPlay = T('pause', 'Pause animations (Space)', () => stage.setPlaying(!stage.playing)), bIso = T('box', 'Isolate the selected component', () => { const s = stage.ctx && stage.ctx.sel || stage.ctx && stage.ctx.iso; if (s) { stage.ctx.isolate(s); paintTools(); } }), bFoc = T('crosshair', 'Focus the selected component (or double-click it)', () => stage.ctx && stage.ctx.sel && stage.focus(stage.ctx.sel)), bLab = T('tag', 'Show or hide labels (L)', () => { stage.setLabels(!stage.showLabels); paintTools(); });
  const legend = h('div.legend', { hidden: true }, ROLE.map(([k, n]) => h('span', { style: `--c:var(--${k})` }, n))), bLeg = T('palette', 'Colour key', () => { legend.hidden = !legend.hidden; bLeg.setAttribute('aria-pressed', !legend.hidden); });
  const tools = h('div.tools', { role: 'toolbar', 'aria-label': '3D view' }, bPlay, T('rotate-ccw', 'Reset the camera (0)', () => { stage.touched = false; stage.resetView(); paintTools(); }), T('zoom-in', 'Zoom in (+)', () => stage.zoom(.82)), T('zoom-out', 'Zoom out (-)', () => stage.zoom(1.22)), bFoc, bIso, bLab, bLeg, T('maximize', 'Presentation mode (P)', () => present()));
  function paintTools() { if (!stage.ctx) return; bPlay.replaceChildren(icon(stage.playing ? 'pause' : 'play')); const l = stage.playing ? 'Pause animations (Space)' : 'Play animations (Space)'; bPlay.title = l; bPlay.setAttribute('aria-label', l); bLab.setAttribute('aria-pressed', stage.showLabels); const s = stage.ctx.sel; bFoc.disabled = !s; bIso.disabled = !s && !stage.ctx.iso; bIso.setAttribute('aria-pressed', !!stage.ctx.iso); $$('button', comps).forEach(b => b.setAttribute('aria-pressed', b.dataset.id === s)); }
  if (stage) { stage.onPlay = paintTools; stage.onIso = paintTools; stage.onSelect = n => { card.hidden = !n; if (n) { const x = stage.ctx.cardAction && stage.ctx.cardAction(n.id); card.replaceChildren(h('button.ibtn.x', { type: 'button', 'aria-label': 'Close details', onclick: () => stage.select(null) }, icon('x')), h('h3', n.title), ...(n.role ? [h('p.role', n.role)] : []), h('p', { html: n.body }), ...(n.talks ? [h('p.talk', { html: '<b>Communicates with:</b> ' + n.talks })] : []), h('div.row', ui.btn('Focus', () => stage.focus(n.id), 'ghost', 'crosshair'), ui.btn('Isolate', () => { stage.ctx.isolate(n.id); paintTools(); }, 'ghost', 'box'), x && ui.btn(x[0], x[1], '', 'play'))); } paintTools(); }; }
  function loadLab(i) {
    dock.className = 'dock' + (labs[i].tall ? ' tall' : ''); dock.replaceChildren(); dock.scrollTop = 0; card.hidden = true; if (lt) lt.set(i); document.body.classList.toggle('nolab', !HAS3D);
    if (!HAS3D) { st.replaceChildren(h('p.dockerr', 'The 3D library could not be loaded, so this lab is unavailable. The explanations, quizzes and glossary still work. Download the file again if the problem stays.')); return; }
    try { stage.load(c => { labs[i].build(c, dock); }); } catch (e) { console.error(e); dock.replaceChildren(h('p.result.no', 'This lab could not start. Reload the page, or switch on light graphics under Help. The explanations on the right still work.')); }
    const seen = [...stage.ctx.nodes.values()].filter(n => n.title); comps.replaceChildren(...seen.map(n => h('button', { type: 'button', 'data-id': n.id, 'aria-pressed': 'false', style: `--c:${n.color != null ? hex(n.color) : '#cfe0ff'}`, onclick: () => stage.select(stage.ctx.sel === n.id ? null : n.id) }, n.label || n.title))); paintTools();
    if (stage.ctx) stage.ctx.rebuildChips = () => loadChips();
  }
  const loadChips = () => { };
  const lt = labs.length > 1 ? ui.seg('Lab', labs.map((l, i) => [i, l.title]), 0, i => loadLab(+i)) : null, acts = h('div.row');
  view.paintHead = () => { const bm = !!Store.d.marks[id], dn = !!Store.d.done[id]; acts.replaceChildren(h('button.tbtn', { type: 'button', title: bm ? 'Remove bookmark' : 'Bookmark this topic', 'aria-label': 'Bookmark this topic', 'aria-pressed': String(bm), onclick: () => { if (bm) delete Store.d.marks[id]; else Store.d.marks[id] = 1; Store.save(); paintNav(); view.paintHead(); } }, icon(bm ? 'bookmark-check' : 'bookmark')), (b => { b.classList.add('mk'); b.title = dn ? 'Completed. Click to undo.' : 'Mark this topic as complete'; b.setAttribute('aria-label', b.title); return b; })(ui.btn(h('span', dn ? 'Completed' : 'Mark complete'), () => setDone(id, !dn), 'ghost', dn ? 'circle-check' : 'circle')), h('button.btn.exitp', { type: 'button', onclick: () => present(false) }, icon('minimize', 16), 'Leave presentation')); }; view.paintHead();
  const tabs = h('div.ptabs', { role: 'tablist', 'aria-label': 'Explanation' }, TABS.map(([k, n]) => h('button', { type: 'button', role: 'tab', 'data-k': k, onclick: () => openTab(k), onkeydown: e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { const j = (TABS.findIndex(x => x[0] === k) + d + TABS.length) % TABS.length; openTab(TABS[j][0]); tabs.children[j].focus(); } } }, n)));
  function openTab(k, focus) { $$('button', tabs).forEach(b => { const s = b.dataset.k === k; b.setAttribute('aria-selected', s); b.tabIndex = s ? 0 : -1; }); body.replaceChildren(...panelBody(t, k).filter(Boolean)); body.scrollTop = 0; if (focus) { const d = $$('.con', body).find(x => x.dataset.c === focus); if (d) { $$('.con', body).forEach(x => x.open = x === d); d.scrollIntoView({ block: 'nearest' }); } } } view.openTab = openTab;
  const i = TOPICS.indexOf(t), pv = TOPICS[i - 1], nx = TOPICS[i + 1], dy = levelOf(id).day, toExam = !nx || levelOf(nx.id).day !== dy, go = x => () => { location.hash = x; };
  st.append(card, legend);
  main.replaceChildren(h('div.topic', h('section.work', h('div.thead' + (lt ? '.multi' : ''), h('h1', t.title), lt, acts), st, h('div.strip', comps, tools), dock), h('aside.panel', { 'aria-label': 'Explanation' }, tabs, body, h('div.pfoot', pv ? ui.btn('Previous', go('#/topic/' + pv.id), 'ghost', 'chevron-left') : h('span'), toExam ? ui.btn(`Go to the Day ${dy} assessment`, go(EXAMS[dy].url), 'pri') : ui.btn('Next: ' + nx.short, go('#/topic/' + nx.id), 'pri')))));
  if (stage && HAS3D) { stage.mount(st); } loadLab(clamp(+(o.lab || 0), 0, labs.length - 1)); openTab(TABS.some(x => x[0] === o.tab) ? o.tab : 'learn', o.c); main.scrollTop = 0;
}

/* ---------- index page: a link to everything on this site ---------- */
function showHome() {
  document.title = 'SAP HANA 3D Learning Lab'; const d = Store.d, last = d.last && topic(d.last), vis = h('div.vis'), jump = id => () => { $('#' + id).scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth' }); };
  const card = (ic, name, text, go) => h(typeof go === 'string' ? 'a.icard' : 'button.icard', typeof go === 'string' ? { href: go } : { type: 'button', onclick: go }, icon(ic, 26), h('span', h('b', name), h('small', text)));
  const dayOf = n => LEVELS.filter(l => l.day === n), ids = n => dayOf(n).flatMap(l => l.s), labs = n => ids(n).reduce((a, i) => a + LABS[i].length, 0), row = (href, n, name, small, st) => h('li', h('a', { href }, n, h('span', h('b', name), small && h('small', small)), st && h('span.s', st)));
  main.replaceChildren(h('section.hero', vis, h('div.copy', h('h1', 'SAP HANA and ABAP, step by step'), h('p', 'Every topic, 3D lab, test and code example of the course, on one page.'), h('div.row', last ? h('a.btn.pri.big', { href: '#/topic/' + last.id }, 'Continue with ' + last.short) : h('a.btn.pri.big', { href: '#/topic/1' }, 'Start Day 1')))),
    h('div.page.index', h('h1', 'Index'), h('nav.icards', { 'aria-label': 'Index' }, ...DAYS.map(x => card(['database', 'cloud', 'layers'][x.n - 1], x.name, `${ids(x.n).length} topics, ${labs(x.n)} labs`, jump('day' + x.n))), card('braces', 'ABAP cheat sheet', 'Syntax from variables to RAP', '#/cheatsheet'), card('clipboard-check', 'Assessments', Object.values(EXAMS).map(x => `Day ${x.day}: ${x.qs.length} questions`).join(', '), jump('practice')), card('zap', 'Quick revision', 'Key points and flashcards', '#/revision'), card('book-open', 'Glossary', `${GLOSS().length} terms explained`, '#/glossary')),
      ...DAYS.map(x => h('section.iday', { id: 'day' + x.n }, h('div.dayh', h('h2', x.name), h('p', x.text), h('p.cnt', `${ids(x.n).filter(i => d.done[i]).length} of ${ids(x.n).length} topics completed`)), h('div.igrid', dayOf(x.n).map(l => h('section', h('h3', l.name), h('ol.ilist', l.s.map(i => { const t = topic(i); return row('#/topic/' + i, h('span.n', String(i)), t.title, LABS[i].map(q => q.title).join(', '), d.done[i] && icon('check', 17)); }))))))),
      h('section.iday', { id: 'cheat' }, h('div.dayh', h('h2', 'ABAP cheat sheet'), h('p', 'Look up how a statement is written. Copy the code and try it in Eclipse.')), h('ul.ilist.cols', CHEAT.map(x => row('#/cheatsheet?s=' + x.id, icon(x.icon, 20), x.t, x.d)))),
      h('section.iday', { id: 'practice' }, h('div.dayh', h('h2', 'Practice and reference'), h('p', 'Check what you know, then repeat what is weak.')), h('ul.ilist.cols', Object.values(EXAMS).map(x => row(x.url, icon('clipboard-check', 20), x.name, `${x.qs.length} questions, results with explanations at the end`, d[x.key] && `Best: ${d[x.key].best}%`)), row('#/revision', icon('zap', 20), 'Quick revision', 'Key points of each topic, and flashcards'), row('#/glossary', icon('book-open', 20), 'Glossary', 'Every key term, with a link to its topic'))),
      h('div.rolebar', h('b', 'One colour, one role, in the labs of Day 1:'), h('ul.roles', ROLE.map(([k, n]) => h('li', { style: `--c:var(--${k})` }, n))))));
  if (stage && HAS3D) { stage.onSelect = null; stage.onPlay = null; stage.onIso = null; const wide = innerWidth > 1040; vis.classList.toggle('wide', wide); stage.load(heroScene); stage.mount(vis, { zoom: false, shift: wide ? .2 : 0 }); stage.touched = false; stage.resetView(true); } else if (!HAS3D) vis.append(h('p.dockerr', 'The 3D library could not be loaded. The text parts still work.'));
  main.scrollTop = 0;
}

/* ---------- ABAP cheat sheet ---------- */
/** Splits a section into cards: each heading starts a new one. */
const cheatCards = x => x.b.reduce((a, b) => { if (b[0] === 'h' || !a.length) a.push({ t: b[0] === 'h' ? b[1] : x.t, b: [] }); if (b[0] !== 'h') a[a.length - 1].b.push(b); return a; }, []);
const plain = s => { const e = document.createElement('i'); e.innerHTML = s; return e.textContent; }, cheatText = c => [c.t, ...c.b.flatMap(b => b[0] === 'c' ? [b[1]] : b[0] === 't' ? [b[1], ...b[2]].flat().map(plain) : b[0] === 'o' ? b[1].map(plain) : [plain(b[1])])].join(' ').replace(/\s+/g, ' ');
function showCheat(o) {
  document.title = 'ABAP cheat sheet | SAP HANA 3D Learning Lab'; const cnt = h('span.note', { 'aria-live': 'polite' }), none = h('p.result', { hidden: true }, 'Nothing found. Try one word, for example "loop" or "join".');
  const copy = c => { const ok = () => toast('Code copied.'), no = () => toast('Copying is blocked here. Select the code and press Ctrl+C.'); if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(c).then(ok, no); else no(); };
  const D = { p: b => h('p', { html: b[1] }), w: b => h('p.warn', { html: b[1] }), c: b => h('div.cp', codeBlock(b[1]), h('button.ibtn', { type: 'button', title: 'Copy the code', 'aria-label': 'Copy the code', onclick: () => copy(b[1]) }, icon('copy', 17))), o: b => h('ol', b[1].map(x => h('li', { html: x }))), t: b => ui.table(b[1], b[2]) };
  const cards = [], secs = CHEAT.map((x, i) => h('section.csec', { id: 'cs-' + x.id }, h('h2', `${i + 1}. ${x.t}`), cheatCards(x).map(c => { const el = h('article', { 'data-t': c.t }, c.t !== x.t && h('h3', c.t), c.b.map(b => D[b[0]](b))); cards.push([el, (x.t + ' ' + cheatText(c)).toLowerCase()]); return el; })));
  const go = id => { const e = $('#cs-' + id), p = $('.cheat'); p.style.setProperty('--bar', $('.cbar').offsetHeight + 'px'); e && e.scrollIntoView(); }, toc = h('nav.ctoc', { 'aria-label': 'Sections of the cheat sheet' }, CHEAT.map(x => h('button.chip', { type: 'button', onclick: () => { inp.value = ''; draw(''); go(x.id); } }, x.t)));
  const draw = q => { const ws = q.trim().toLowerCase().split(/\s+/).filter(Boolean); let n = 0; cards.forEach(([el, t]) => { el.hidden = !ws.every(w => t.includes(w)); if (!el.hidden) n++; }); secs.forEach(s => { s.hidden = ![...s.querySelectorAll('article')].some(e => !e.hidden); }); none.hidden = !!n; cnt.textContent = ws.length ? `${n} of ${cards.length} entries` : ''; };
  const inp = h('input.field', { type: 'search', placeholder: 'Filter, for example: loop', 'aria-label': 'Filter the cheat sheet', oninput: e => draw(e.target.value) });
  main.replaceChildren(h('div.page.cheat', h('h1', 'ABAP cheat sheet'), h('p.lead', 'Modern ABAP Cloud syntax, from variables to RAP. Every statement ends with a full stop, and the spaces inside brackets are required.'), h('div.cbar', h('div.tools2', inp, cnt), toc), none, secs, ui.note('The basic examples were run in an open-source ABAP runner. The SQL, CDS and RAP examples had only a syntax check, and the behaviour definition was not checked by a tool. Try them in your own system before you rely on them.')));
  draw(''); main.scrollTop = 0; if (o.s) { go(o.s); const a = o.h && $$('#cs-' + o.s + ' article').find(e => e.dataset.t === o.h); a && a.scrollIntoView(); }
}

/* ---------- glossary ---------- */
const GLOSS = () => { const m = new Map(); TOPICS.forEach(t => t.terms.forEach(([a, b]) => { if (!m.has(a)) m.set(a, [a, b, t.id]); })); return [...m.values()].sort((a, b) => a[0].localeCompare(b[0])); };
function showGlossary() {
  document.title = 'Glossary | SAP HANA 3D Learning Lab'; const all = GLOSS(), list = h('dl.gl-list'), cnt = h('span.note');
  const draw = q => { const r = all.filter(x => (x[0] + x[1]).toLowerCase().includes(q.toLowerCase())); cnt.textContent = `${r.length} terms`; list.replaceChildren(...(r.length ? r.map(([a, b, s]) => h('div', h('dt', a), h('dd', b, ' ', h('a', { href: `#/topic/${s}?tab=terms` }, topic(s).short)))) : [h('p', 'No term matches. Try a shorter word.')])); };
  main.replaceChildren(h('div.page', h('h1', 'Glossary'), h('p.lead', 'Every key term from all days. The link opens the topic where it is explained.'), h('div.tools2', h('input.field', { type: 'search', placeholder: 'Filter terms', 'aria-label': 'Filter terms', oninput: e => draw(e.target.value) }), cnt), list)); draw('');
}

/* ---------- quick revision ---------- */
function showRevision() {
  document.title = 'Quick revision | SAP HANA 3D Learning Lab'; const box = h('div'), weak = Object.values(EXAMS).flatMap(x => (Store.d[x.key] && Store.d[x.key].weak) || []);
  const draw = f => { const l = TOPICS.filter(t => f === 'all' || (/^d\d/.test(f) ? levelOf(t.id).day === +f[1] : f === 'mark' ? Store.d.marks[t.id] : f === 'weak' ? weak.includes(t.id) : !Store.d.done[t.id])); box.replaceChildren(...(l.length ? l.map(t => h('section.rev', h('h2', h('a', { href: '#/topic/' + t.id }, `${t.id}. ${t.title}`)), h('ul', t.keys.map(k => h('li', k))), h('div.flips', t.terms.slice(0, 6).map(([a, b]) => { const e = h('button.flip', { type: 'button', 'aria-pressed': 'false', onclick: () => { const o = e.getAttribute('aria-pressed') !== 'true'; e.setAttribute('aria-pressed', o); e.textContent = o ? b : a; } }, a); return e; })))) : [h('p.result', { mark: 'No topics are bookmarked yet. Use Bookmark at the top of a topic.', weak: 'Nothing to repeat. Take an assessment to find your weak topics.', open: 'You have completed every topic.' }[f])])); };
  main.replaceChildren(h('div.page', h('h1', 'Quick revision'), h('p.lead', 'The key points of each topic. Click a card to turn a term into its explanation.'), h('div.tools2', ui.seg('Topics', [['all', 'All topics'], ['open', 'Not completed'], ['mark', 'Bookmarked'], ['d1', 'Day 1'], ['d2', 'Day 2'], ['d3', 'Day 3'], ['weak', 'Weak in an assessment']], 'all', draw)), box)); draw('all');
}

/* ---------- final assessment: answers are shown only after submission ---------- */
const EXAMS = {
  1: { day: 1, name: 'Day 1 assessment', url: '#/assessment', key: 'final', qs: FINAL, on: 'the fourteen SAP HANA topics', good: 'Very good. You understand HANA from the architecture to ABAP performance.' },
  2: { day: 2, name: 'Day 2 assessment', url: '#/day2-assessment', key: 'final2', qs: FINAL2, on: 'the eleven topics on ABAP Cloud and clean core', good: 'Very good. You know the ABAP Cloud rules and the ways to extend SAP.' },
  3: { day: 3, name: 'Day 3 assessment', url: '#/day3-assessment', key: 'final3', qs: FINAL3, on: 'the fourteen topics on CDS views and calculation views', good: 'Very good. You can read a CDS view, extend it, and choose the right node in a calculation view.' }
};
let exam = null;
const newExam = X => { exam = { X, qs: shuffle(X.qs).map(q => ({ q, ord: q.o.length > 2 && q.type !== 'Execution layer' ? shuffle(q.o.map((_, i) => i)) : q.o.map((_, i) => i), pick: null })), i: 0, done: false }; };
function showAssessment(day = 1) {
  const X = EXAMS[day]; if (exam && exam.X !== X) exam = null; // each day has its own run
  document.title = X.name + ' | SAP HANA 3D Learning Lab'; const pg = h('div.page'); main.replaceChildren(pg); main.scrollTop = 0; const types = [...new Set(X.qs.map(q => q.type))];
  if (!exam) { pg.append(h('h1', X.name), h('p.lead', `${X.qs.length} questions on ${X.on}: ${types.map(x => x.toLowerCase()).join(', ')}. You can move between questions and change answers. Correct answers and explanations appear after you submit.`), Store.d[X.key] ? h('p', `Your best result so far: ${Store.d[X.key].best}%.`) : '', h('div.tools2', ui.btn('Start the assessment', () => { newExam(X); showAssessment(day); }, 'pri.big'))); return; }
  if (exam.done) return showResult(pg);
  const box = h('div.qbox'), nav = h('ol.qnav'), msg = h('div', { 'aria-live': 'polite' }); let asked = false;
  const draw = () => {
    const e = exam.qs[exam.i], left = exam.qs.filter(x => x.pick === null).length;
    nav.replaceChildren(...exam.qs.map((x, k) => h('li', h('button' + (x.pick !== null ? '.ans' : ''), { type: 'button', 'aria-label': `Question ${k + 1}${x.pick !== null ? ', answered' : ''}`, 'aria-current': k === exam.i ? 'step' : null, onclick: () => { exam.i = k; draw(); } }, String(k + 1)))));
    box.replaceChildren(h('p.qtype', `Question ${exam.i + 1} of ${exam.qs.length}, ${e.q.type.toLowerCase()}`), h('fieldset.q', h('legend', { html: e.q.q }), e.q.code && codeBlock(e.q.code), h('div.opts', e.ord.map(o => h('button.opt', { type: 'button', 'aria-pressed': String(e.pick === o), onclick: ev => { e.pick = o; draw(); const b = $$('.opt', box)[e.ord.indexOf(o)]; b && b.focus(); } }, e.q.o[o])))), h('div.row', ui.btn('Back', () => { exam.i--; draw(); }, '', 'chevron-left'), ui.btn('Next question', () => { exam.i++; draw(); }, left ? 'pri' : ''), ui.btn('Submit answers', submit, left ? 'ghost' : 'pri')), msg);
    const b = $$('.row .btn', box); b[0].disabled = !exam.i; b[1].disabled = exam.i === exam.qs.length - 1; if (!asked) msg.replaceChildren();
  };
  const submit = () => { const left = exam.qs.filter(x => x.pick === null).length; if (left && !asked) { asked = true; msg.replaceChildren(h('p.result', { html: `<b>${left} question${left > 1 ? 's are' : ' is'} still open.</b> Open questions count as wrong.` }), h('div.row', ui.btn('Submit anyway', finish, ''), ui.btn('Go to the next open question', () => { asked = false; exam.i = exam.qs.findIndex(x => x.pick === null); draw(); }, 'pri'))); return; } finish(); };
  const finish = () => { exam.done = true; const s = scoreExam(exam.qs); Store.d[X.key] = { best: Math.max(s.pct, Store.d[X.key] ? Store.d[X.key].best : 0), last: s.pct, weak: s.weak }; Store.save(); showAssessment(day); };
  pg.append(h('h1', X.name), nav, box); draw();
}
/** Pure scoring function: correct answers, percentage and topics below 70%. */
function scoreExam(qs) { const by = {}; let ok = 0; qs.forEach(({ q, pick }) => { const b = by[q.s] = by[q.s] || [0, 0]; b[1]++; if (pick === q.a) { ok++; b[0]++; } }); return { ok, total: qs.length, pct: Math.round(ok / qs.length * 100), by, weak: Object.keys(by).map(Number).filter(s => by[s][0] / by[s][1] < .7) }; }
function showResult(pg) {
  const s = scoreExam(exam.qs), list = h('div'), draw = f => list.replaceChildren(...exam.qs.map((e, i) => [e, i]).filter(([e]) => f === 'all' || e.pick !== e.q.a).map(([e, i]) => h('div.q', h('p.qtype', `Question ${i + 1}, ${topic(e.q.s).short}`), h('div.qt', { html: e.q.q }), e.q.code && codeBlock(e.q.code), h('div.opts', e.ord.map(o => h('div.opt' + (o === e.q.a ? '.good' : o === e.pick ? '.wrong' : ''), o === e.q.a ? icon('check', 17) : o === e.pick ? icon('x', 17) : null, h('span', e.q.o[o] + (o === e.pick ? ' (your answer)' : ''))))), h('p.result', { html: (e.pick === null ? '<b>Not answered.</b> ' : '') + e.q.why }))));
  pg.append(h('h1', 'Your result'), h('div.score', h('strong', s.pct + '%'), h('span', `${s.ok} of ${s.total} correct`)), h('p.lead', s.pct >= 85 ? exam.X.good : s.pct >= 60 ? 'A solid base. Repeat the topics below and try again.' : 'Go back to the topics below, play the labs again, then retry.'),
    h('h2', 'Topics to revise'), h('div.weak', s.weak.length ? s.weak.map(w => h('a', { href: '#/topic/' + w }, `${topic(w).title}: ${s.by[w][0]} of ${s.by[w][1]} correct`)) : 'None. Every topic reached at least 70%.'), h('div.tools2', ui.btn('Take it again', () => { const X = exam.X; newExam(X); showAssessment(X.day); }, 'pri', 'rotate-ccw'), ui.seg('Show', [['all', 'All questions'], ['bad', 'Only wrong or open']], 'all', draw)), list); draw('all');
}

/* ---------- search ---------- */
const INDEX = () => TOPICS.flatMap(t => [{ t: t.title, d: t.what[0].replace(/<[^>]+>/g, ''), u: `#/topic/${t.id}`, w: 9 }, ...LABS[t.id].map((l, i) => ({ t: 'Lab: ' + l.title, d: t.title, u: `#/topic/${t.id}?lab=${i}`, w: 2 })), ...t.concepts.map(c => ({ t: c[0], d: c[1], u: `#/topic/${t.id}?tab=concepts&c=${encodeURIComponent(c[0])}`, w: 2, in: t.short })), ...t.terms.map(c => ({ t: c[0], d: c[1], u: `#/topic/${t.id}?tab=terms`, w: 1, in: t.short })), ...t.myths.map(c => ({ t: 'Misconception: ' + c[0], d: c[1], u: `#/topic/${t.id}?tab=abap`, w: 0, in: t.short }))]).concat(CHEAT.flatMap(x => cheatCards(x).map(c => ({ t: 'Cheat sheet: ' + c.t, d: cheatText(c), u: `#/cheatsheet?s=${x.id}&h=${encodeURIComponent(c.t)}`, w: 1, in: x.t }))));
let idx;
function openSearch() {
  idx = idx || INDEX(); const D = $('#search'), inp = $('input', D), res = $('.sres', D); let on = 0;
  const draw = () => { const q = inp.value.trim().toLowerCase(), ws = q.split(/\s+/); const r = !q ? TOPICS.slice(0, 6).map(t => idx.find(x => x.u === '#/topic/' + t.id)) : idx.map(x => { const T = x.t.toLowerCase(), S = T + ' ' + x.d.toLowerCase(); return ws.every(w => S.includes(w)) ? { x, k: x.w + (T.startsWith(q) ? 6 : T.includes(q) ? 4 : 0) } : null; }).filter(Boolean).sort((a, b) => b.k - a.k).slice(0, 14).map(o => o.x); on = 0; res.replaceChildren(...(r.length ? r.map((x, i) => h('a' + (i ? '' : '.on'), { href: x.u, onclick: () => D.close() }, h('b', x.t), h('small', (x.in ? x.in + ': ' : '') + x.d.slice(0, 110) + (x.d.length > 110 ? '…' : '')))) : [h('p', 'Nothing found. Try one word, for example "merge" or "join".')])); };
  inp.value = ''; inp.oninput = draw; inp.onkeydown = e => { const a = $$('a', res); if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); a[on] && a[on].classList.remove('on'); on = clamp(on + (e.key === 'ArrowDown' ? 1 : -1), 0, a.length - 1); a[on] && (a[on].classList.add('on'), a[on].scrollIntoView({ block: 'nearest' })); } else if (e.key === 'Enter' && a[on]) { e.preventDefault(); a[on].click(); } }; draw(); D.showModal(); inp.focus();
}

/* ---------- help, light graphics, reset ---------- */
function openHelp() {
  const D = $('#help'); let sure = false; const rs = ui.btn('Reset my progress', () => { if (!sure) { sure = true; rs.lastChild.textContent = 'Click again to delete progress'; return; } Store.reset(); exam = null; D.close(); paintNav(); route(); toast('Progress deleted.'); }, 'ghost', 'rotate-ccw');
  const lg = h('input', { type: 'checkbox', onchange: e => { Store.d.light = e.target.checked; Store.save(); if (stage && HAS3D) { stage.failed = false; stage.makeRenderer(); D.close(); route(); } } }); lg.checked = Store.d.light;
  $('.dl', D).replaceChildren(h('button.ibtn.x', { type: 'button', 'aria-label': 'Close', onclick: () => D.close() }, icon('x')), h('h2', 'Help and settings'), h('h3', '3D view'), h('dl.keys', [['Drag', 'Rotate'], ['Wheel or pinch', 'Zoom'], ['Right-drag or two fingers', 'Move'], ['Click', 'Select a component'], ['Double-click', 'Focus a component']].flatMap(([a, b]) => [h('dt', a), h('dd', b)])), h('h3', 'Keyboard'), h('dl.keys', [['/', 'Search'], ['Space', 'Pause or play animations'], ['P', 'Presentation mode, Esc to leave'], ['L', 'Labels on or off'], ['[ and ]', 'Previous and next topic'], ['Arrow keys, + and -', 'Rotate and zoom when the 3D view has focus']].flatMap(([a, b]) => [h('dt', h('kbd', a)), h('dd', b)])),
    h('h3', 'Settings'), h('label.check', lg, h('span', 'Light graphics. Draws the labs with a simple 2D canvas, for slow computers or when 3D does not appear.' + (stage && stage.failed ? ' It is active now because WebGL is not available.' : ''))), h('p.note', { style: 'margin:14px 0 8px' }, 'Progress, bookmarks and results are stored only in this browser. No personal data is collected.'), rs, h('h3', 'About the content'), h('p.note', 'Diagrams and simulations are conceptual. The ABAP examples were not activated on an SAP system here, so try them in yours first. Numbers in the labs are sample or calculated values, not benchmarks. Check SAP documentation for the behaviour of your exact release.')); D.showModal();
}

/* ---------- presentation mode ---------- */
function present(v) {
  const on = v ?? !document.body.classList.contains('present'); if (on && !$('.topic')) { toast('Open a topic first, then start presentation mode.'); return; }
  document.body.classList.toggle('present', on); try { if (on && document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(() => { }); else if (!on && document.fullscreenElement) document.exitFullscreen(); } catch (e) { /* full screen is optional */ }
}

/* ---------- router and start-up ---------- */
function route() {
  const [p, qs] = (location.hash || '#/home').slice(2).split('?'), [a, b] = p.split('/'), o = Object.fromEntries(new URLSearchParams(qs || '')); view = {}; document.body.classList.remove('nav-open'); if (a !== 'topic') document.body.classList.remove('present');
  if (stage && stage.ctx && a !== 'topic' && a !== 'home') { stage.el.remove(); } // leaving 3D pages stops the render loop
  if (a === 'topic' && topic(b)) showTopic(+b, o); else if (a === 'cheatsheet') showCheat(o); else if (a === 'glossary') showGlossary(); else if (a === 'revision') showRevision(); else if (a === 'assessment') showAssessment(1); else if (a === 'day2-assessment') showAssessment(2); else if (a === 'day3-assessment') showAssessment(3); else showHome();
  paintNav(); if (innerWidth <= 1040) window.scrollTo(0, 0);
}
function start() {
  $$('[data-i]').forEach(e => e.prepend(icon(e.dataset.i))); stage = new Stage(); window.addEventListener('hashchange', route);
  $('#bSearch').onclick = openSearch; $('#bHelp').onclick = openHelp; $('#bPres').onclick = () => present(); $('#bMenu').onclick = () => document.body.classList.toggle('nav-open'); $('.scrim').onclick = () => document.body.classList.remove('nav-open');
  $$('dialog').forEach(d => d.addEventListener('click', e => { if (e.target === d) d.close(); }));
  document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement) document.body.classList.remove('present'); });
  document.addEventListener('keydown', e => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); openSearch(); return; } if (e.ctrlKey || e.metaKey || e.altKey || document.querySelector('dialog[open]')) return; const tg = e.target, typ = /INPUT|SELECT|TEXTAREA/.test(tg.tagName) && !/checkbox/.test(tg.type); if (e.key === 'Escape') { present(false); document.body.classList.remove('nav-open'); return; } if (typ) return;
    if (e.key === '/') { e.preventDefault(); openSearch(); } else if (e.key === ' ' && !/BUTTON|A|SUMMARY|INPUT/.test(tg.tagName) && $('.topic')) { e.preventDefault(); stage.setPlaying(!stage.playing); } else if (e.key.toLowerCase() === 'p') present(); else if (e.key.toLowerCase() === 'l') { stage.setLabels(!stage.showLabels); stage.onPlay && stage.onPlay(); } else if (e.key === '[' || e.key === ']') { const m = location.hash.match(/topic\/(\d+)/), n = m ? +m[1] + (e.key === ']' ? 1 : -1) : 0; if (topic(n)) location.hash = '#/topic/' + n; }
  });
  route(); const b = $('#boot'); if (b) b.remove(); if (stage.failed) toast('WebGL is not available. The labs use light graphics.');
}
const boot = () => { try { start(); } catch (e) { console.error(e); $('#boot').innerHTML = '<p>The lab could not start in this browser.<br>Use a current version of Chrome, Edge, Firefox or Safari.</p>'; } };
(document.fonts && document.fonts.load ? Promise.race([Promise.all([document.fonts.load('600 20px "Archivo Variable"'), document.fonts.load('450 13px "JetBrains Mono Variable"')]), new Promise(r => setTimeout(r, 1500))]) : Promise.resolve()).then(boot, boot);
