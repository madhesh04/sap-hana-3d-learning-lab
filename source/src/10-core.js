/* ============================================================
   MODULE 1: CORE HELPERS
   DOM builder, local progress store, code highlighter, small UI parts
   ============================================================ */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const fmt = n => Math.round(n).toLocaleString('en-US');

/** Tiny DOM builder: h('button.primary', {onclick}, 'Text', childNode) */
function h(sel, attrs, ...kids) {
  const [tag, ...cls] = sel.split('.');
  const el = document.createElement(tag || 'div');
  if (cls.length) el.className = cls.join(' ');
  if (attrs && (attrs.nodeType || typeof attrs !== 'object' || Array.isArray(attrs))) { kids.unshift(attrs); attrs = null; }
  for (const k in attrs || {}) {
    const v = attrs[k];
    if (v == null || v === false) continue;
    if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k === 'html') el.innerHTML = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  kids.flat(3).forEach(k => k != null && k !== false && el.append(k.nodeType ? k : document.createTextNode(k)));
  return el;
}
const icon = (n, size = 18) => { const s = h('span.ic', { 'aria-hidden': 'true', html: ICONS[n] || '' }); const g = s.firstElementChild; if (g) { g.setAttribute('width', size); g.setAttribute('height', size); } return s; };

/** Formats bytes for the calculated (never measured) transfer figures. */
function bytes(b) {
  if (b < 1024) return Math.round(b) + ' B';
  const u = ['KB', 'MB', 'GB', 'TB']; let i = -1;
  do { b /= 1024; i++; } while (b >= 1024 && i < 3);
  return (b >= 100 ? b.toFixed(0) : b.toFixed(1)) + ' ' + u[i];
}

/* ---------- Progress store: only learning progress, never personal data ---------- */
const Store = (() => {
  const KEY = 'hana-lab-v1';
  const blank = () => ({ done: {}, marks: {}, quiz: {}, final: null, final2: null, final3: null, last: null, light: false, v: 2 });
  let d = blank();
  try { const old = JSON.parse(localStorage.getItem(KEY) || '{}'); d = Object.assign(blank(), old); if (old.v !== 2) { for (const k of ['done', 'marks', 'quiz']) for (let i = 15; i < 22; i++) delete d[k][i]; d.final2 = null; if (d.last > 14) d.last = null; d.v = 2; } /* the first Day 2 had other topics under these numbers */ } catch (e) { /* storage blocked: progress lasts for this visit only */ }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) { } };
  return { get d() { return d; }, save, reset() { const light = d.light; d = blank(); d.light = light; save(); } };
})();

const mqReduced = window.matchMedia('(prefers-reduced-motion: reduce)');
const reduced = () => mqReduced.matches;

/* ---------- Code highlighter for ABAP, CDS, SQL and SQLScript ---------- */
const KW = new Set(('SELECT FROM FIELDS WHERE INTO TABLE DATA INNER LEFT OUTER JOIN ON AS AND OR NOT IN GROUP BY ORDER HAVING SUM COUNT AVG MIN MAX LOOP AT ENDLOOP IF ENDIF ELSE ELSEIF IS INITIAL INSERT UPDATE DELETE MODIFY COMMIT WORK CLASS ENDCLASS METHOD ENDMETHOD METHODS DEFINITION IMPLEMENTATION PUBLIC PRIVATE SECTION FINAL CREATE INTERFACES TYPES BEGIN OF END TYPE STANDARD SORTED HASHED WITH UNIQUE NON-UNIQUE DEFAULT EMPTY KEY IMPORTING EXPORTING VALUE RETURNING RAISING DATABASE PROCEDURE FOR HDB LANGUAGE SQLSCRIPT OPTIONS READ-ONLY USING NEW READ SINGLE UP TO ROWS APPEND SET VALUES CORRESPONDING ASSIGNING OPTIONAL EXISTS DISTINCT CASE WHEN THEN ALL ENTRIES OUT READS SQL SECURITY INVOKER DATE ADD COLUMN MASK GRANT REVOKE UNMASKED USER ROLE AUTHORITY-CHECK OBJECT ID FIELD SY-SUBRC DECLARE CONSTANTS DO TIMES ENDDO WHILE ENDWHILE ENDCASE OTHERS TRY CATCH ENDTRY CONV DIV MOD RETURN WRITE CALL FUNCTION SUBMIT LENGTH DECIMALS REDUCE INIT NEXT MAPPING COND SWITCH EXIT CONTINUE CLEAR APPEND FIELD-SYMBOL SORT ASCENDING DESCENDING RAISE EXCEPTION INHERITING REDEFINITION INTERFACE ENDINTERFACE PROTECTED CONSTRUCTOR CLASS-DATA REF BETWEEN HAVING SPLIT LINES TESTING DURATION SHORT RISK LEVEL HARMLESS ENTITIES ENTITY LOCAL MODE RESULT READ ' +
  'define root view entity as select from key where inner join association to on service expose managed implementation in class unique strict behavior alias persistent table lock master authorization instance create update delete field mandatory readonly validation save mapping for grant role aspect pfcg_auth group by with parameters sum GET').split(/\s+/));
function hi(code) {
  return code.split('\n').map(line => {
    if (/^\s*(\*|--|\/\/)/.test(line)) return `<span class="c-c">${esc(line)}</span>`;
    let out = '', re = /("[^"\n]*$|--.*$|\/\/.*$)|('[^']*'|`[^`]*`|\|[^|]*\|)|(@[A-Z][A-Za-z.]+|@DATA|@)|([A-Za-z_][\w-]*)|(\d+)|([\s\S])/g, m;
    while ((m = re.exec(line))) {
      const t = esc(m[0]);
      out += m[1] ? `<span class="c-c">${t}</span>` : m[2] ? `<span class="c-s">${t}</span>` : m[3] ? `<span class="c-a">${t}</span>`
        : m[4] ? (KW.has(m[4]) ? `<span class="c-k">${t}</span>` : t) : m[5] ? `<span class="c-n">${t}</span>` : t;
    }
    return out;
  }).join('\n');
}
const codeBlock = (code, cap, tone) => h('figure.code' + (tone ? '.' + tone : ''), cap && h('figcaption', cap), h('pre', { tabindex: 0 }, h('code', { html: hi(code.trim()) })));

/* ---------- Dock UI parts shared by all labs ---------- */
const ui = {
  btn: (label, onclick, cls = '', ic) => h('button.btn' + (cls ? '.' + cls : ''), { type: 'button', onclick }, ic && icon(ic, 16), label),
  row: (...k) => h('div.row', ...k),
  /** Segmented control. opts: [[value,label],...] */
  seg(label, opts, val, cb) {
    const w = h('div.seg', { role: 'group', 'aria-label': label });
    const set = v => $$('button', w).forEach(b => b.setAttribute('aria-pressed', b.dataset.v === String(v)));
    opts.forEach(([v, t]) => w.append(h('button', { type: 'button', 'data-v': v, onclick: () => { set(v); cb(v); } }, t)));
    set(val); w.set = set; return w;
  },
  slider(label, min, max, val, map, cb, show) {
    const out = h('output', show(map(val)));
    const inp = h('input', { type: 'range', min, max, value: val, 'aria-label': label, oninput: () => { out.textContent = show(map(+inp.value)); cb(map(+inp.value)); } });
    return h('label.slider', h('span', label, out), inp);
  },
  stat(label, val, tone) { const v = h('strong', val); const el = h('div.stat' + (tone ? '.' + tone : ''), v, h('span', label)); el.set = x => { v.textContent = x; }; return el; },
  table: (head, rows, cap) => h('div.tw', h('table', cap && h('caption', cap), h('thead', h('tr', head.map(x => h('th', { scope: 'col' }, x)))), h('tbody', rows.map(r => h('tr', r.map((c, i) => h(i ? 'td' : 'th', { html: c, ...(i ? {} : { scope: 'row' }) }))))))),
  note: (html) => h('p.note', { html }),
  /** Proportional comparison bars. items: [[label, value, shownText, tone]] */
  bars(items) {
    const el = h('div.bars'); el.set = its => {
      const m = Math.max(...its.map(i => i[1]), 1e-9);
      el.replaceChildren(...its.map(i => h('div.bar', h('span', i[0]), h('div.track', h('i.' + (i[3] || 'net'), { style: `width:${Math.max(.4, i[1] / m * 100)}%` })), h('b', i[2]))));
    }; el.set(items); return el;
  },
  /** Step player bound to a scene. steps: [{t,d,act,code}] */
  stepper(ctx, steps, reset, opts = {}) {
    const el = h('div.stepper'); let i = -1, auto = false;
    const ttl = h('h3'), txt = h('p'), pos = h('span.pos'), ticks = h('ol.ticks'), extra = h('div.stepx');
    const bPrev = ui.btn('Back', () => { auto = false; go(i - 1); }, '', 'chevron-left'), bNext = ui.btn('Next step', () => { auto = false; go(i + 1); }, 'pri', 'chevron-right');
    const bAuto = ui.btn('Play all', () => { auto = !auto; if (auto) { ctx.stage.setPlaying(true); go(i >= steps.length - 1 || i < 0 ? 0 : i, true); } else { ctx.timers = []; paint(); } }, '', 'play');
    function paint() {
      const s = steps[i];
      ttl.textContent = s ? s.t : (opts.title || 'Ready'); txt.innerHTML = s ? s.d : (opts.intro || 'Press Next step to walk through it, or Play all to watch.');
      pos.textContent = s ? `Step ${i + 1} of ${steps.length}` : `${steps.length} steps`;
      extra.replaceChildren(...(s && s.code ? [codeBlock(s.code)] : []), ...(s && s.dom ? [s.dom()] : []));
      [...ticks.children].forEach((li, k) => { li.className = k < i ? 'was' : k === i ? 'now' : ''; });
      bPrev.disabled = i <= 0; bNext.disabled = i >= steps.length - 1;
      bAuto.replaceChildren(icon(auto ? 'square' : 'play', 16), auto ? 'Stop' : i >= steps.length - 1 ? 'Replay' : 'Play all');
    }
    function go(k, replay) {
      if (k < 0 || k >= steps.length) return;
      ctx.stage.setPlaying(true); ctx.finish();
      if (k !== i + 1 || replay) { reset && reset(); for (let j = 0; j < k; j++) { steps[j].act && steps[j].act(); ctx.finish(); } }
      i = k; steps[k].act && steps[k].act(); paint(); ctx.stage.dirty = true;
      opts.onstep && opts.onstep(k);
      if (auto) { if (k < steps.length - 1) ctx.after(Math.max(3.2, steps[k].d.replace(/<[^>]+>/g, '').length / 24), () => go(k + 1)); else { auto = false; paint(); } }
    }
    steps.forEach((s, k) => ticks.append(h('li', h('button', { type: 'button', title: s.t, 'aria-label': `Step ${k + 1}: ${s.t}`, onclick: () => { auto = false; go(k); } }))));
    el.append(h('div.st-head', h('div.st-ctl', bPrev, bAuto, bNext), pos, ticks), h('div', { 'aria-live': 'polite' }, ttl, txt), extra);
    el.set = (ns, o) => { ctx.finish(); auto = false; steps = ns; opts = Object.assign({}, opts, o); i = -1; ticks.replaceChildren(...steps.map((s, k) => h('li', h('button', { type: 'button', title: s.t, 'aria-label': `Step ${k + 1}: ${s.t}`, onclick: () => { auto = false; go(k); } })))); reset && reset(); paint(); };
    el.go = go; el.play = () => bAuto.click(); paint(); return el;
  }
};
