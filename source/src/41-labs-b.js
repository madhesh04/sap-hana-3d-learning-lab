/* ============================================================
   MODULE 5: INTERACTIVE LABS, TOPICS 8 TO 14
   ============================================================ */

/* ---------- Topic 8: where each technology lives and runs ---------- */
const TECH = {
  absql: { n: 'ABAP SQL', where: 'Written in ABAP. Executed in HANA through the database interface.', when: 'Always the first choice for reading and writing data in ABAP.', rel: 'Reads tables and CDS view entities. Used inside RAP implementations.', path: ['absql', 'dbi', 'eng', 'tab'], code: `SELECT FROM zemployee
  FIELDS employee_id,
         name,
         department
  WHERE department = @lv_department
  INTO TABLE @DATA(lt_employees).`, notes: ['<b>FROM</b> comes first, so code completion knows the columns.', '<b>FIELDS</b> lists only the needed columns (from release 7.50).', '<b>@</b> marks ABAP variables (host variables).', '<b>INTO</b> is the last clause. <b>@DATA(...)</b> declares the result table inline.', 'The client is handled automatically.'] },
  native: { n: 'Native SQL', where: 'Text passed unchanged to HANA, here with ADBC classes.', when: 'Exception: a HANA feature that ABAP SQL, CDS and AMDP cannot reach. Not available in ABAP for Cloud Development.', rel: 'Goes around the ABAP SQL checks and the table buffer.', path: ['native', 'dbi', 'eng', 'tab'], code: `DATA lv_count TYPE i.
DATA(lo_statement) = NEW cl_sql_statement( ).
DATA(lo_result) = lo_statement->execute_query(
  |SELECT COUNT(*) FROM "ZEMPLOYEE" | &&
  |WHERE "CLIENT" = '{ sy-mandt }'| ).
lo_result->set_param( REF #( lv_count ) ).
lo_result->next( ).
lo_result->close( ).`, notes: ['The statement is only a string. The ABAP compiler does not check it.', '<b>The client must be filtered by hand.</b>', 'Handle <code>cx_sql_exception</code> in real code.', 'Never build the string from user input. Use parameters (set_param on the statement).'] },
  script: { n: 'SQLScript', where: 'Stored and executed completely in HANA.', when: 'Several set-based steps that are hard to express in one SQL statement.', rel: 'In ABAP systems it is normally written inside an AMDP, not as a separate procedure.', path: ['proc', 'eng', 'tab'], code: `CREATE PROCEDURE get_totals (
  IN  iv_year   NVARCHAR(4),
  OUT et_totals TABLE ( region NVARCHAR(10),
                        total  DECIMAL(31,2) ) )
LANGUAGE SQLSCRIPT
SQL SECURITY INVOKER
READS SQL DATA AS
BEGIN
  lt_sales  = SELECT region, amount
                FROM zsales
               WHERE sales_year = :iv_year;
  et_totals = SELECT region, SUM(amount) AS total
                FROM :lt_sales
               GROUP BY region;
END;`, notes: ['<b>lt_sales</b> is a table variable. HANA can combine both steps into one plan.', 'A colon marks the use of a variable: <b>:iv_year</b>.', 'This is not ABAP: different syntax, ends with semicolons.', '<b>READS SQL DATA</b> declares that nothing is changed.'] },
  cds: { n: 'CDS view entity', where: 'Defined in ADT and activated in the ABAP Dictionary. Executed in HANA as a generated SQL view.', when: 'A data model is reused, needs associations, annotations or access control.', rel: 'Foundation of RAP and OData services. Read with ABAP SQL.', path: ['cds', 'view', 'eng', 'tab'], code: `define view entity ZI_Employee
  as select from zemployee
{
  key employee_id as EmployeeId,
      name        as Name,
      department  as Department
}`, notes: ['<b>define view entity</b> is available from ABAP release 7.55. Older releases use <b>define view</b>.', 'Technical column names get readable names.', '<b>key</b> marks the identifying element.', 'The view stores no data. It is a definition.'] },
  amdp: { n: 'AMDP', where: 'The class lives in ABAP. The method body runs in HANA as a procedure.', when: 'SQLScript is really needed and must be transported and versioned with ABAP code.', rel: 'Brings SQLScript into ABAP. CDS table functions are also implemented with AMDP.', path: ['amdp', 'dbi', 'proc', 'tab'], code: `CLASS zcl_sales_amdp DEFINITION PUBLIC FINAL
  CREATE PUBLIC.
  PUBLIC SECTION.
    INTERFACES if_amdp_marker_hdb.
    TYPES: BEGIN OF ty_total,
             region TYPE zsales-region,
             total  TYPE p LENGTH 16 DECIMALS 2,
           END OF ty_total,
           tt_total TYPE STANDARD TABLE OF ty_total
                    WITH EMPTY KEY.
    METHODS get_totals
      IMPORTING VALUE(iv_client) TYPE sy-mandt
                VALUE(iv_year)   TYPE zsales-sales_year
      EXPORTING VALUE(et_totals) TYPE tt_total.
ENDCLASS.

CLASS zcl_sales_amdp IMPLEMENTATION.
  METHOD get_totals BY DATABASE PROCEDURE
                    FOR HDB
                    LANGUAGE SQLSCRIPT
                    OPTIONS READ-ONLY
                    USING zsales.
    et_totals = SELECT region,
                       SUM( amount ) AS total
                  FROM zsales
                 WHERE client     = :iv_client
                   AND sales_year = :iv_year
                 GROUP BY region;
  ENDMETHOD.
ENDCLASS.`, notes: ['<b>if_amdp_marker_hdb</b> marks the class as an AMDP class.', 'Parameters are passed by <b>VALUE</b>.', 'Between METHOD and ENDMETHOD the language is <b>SQLScript, not ABAP SQL</b>.', '<b>USING</b> lists the ABAP-managed tables and views that are used.', 'The client is filtered explicitly. Newer releases offer additional syntax for client safety.'] },
  rap: { n: 'RAP', where: 'Runs in the ABAP application server. Uses HANA for data.', when: 'You build a transactional Fiori app or a Web API with create, update, delete, checks and actions.', rel: 'Combines CDS (data), behaviour definition (rules), ABAP classes (code) and OData (service).', path: ['rap', 'absql', 'dbi', 'eng', 'tab'], code: `managed implementation in class zbp_i_employee unique;
strict ( 2 );

define behavior for ZI_Employee alias Employee
persistent table zemployee
lock master
authorization master ( instance )
{
  create;
  update;
  delete;
  field ( mandatory : create, readonly : update ) EmployeeId;
  validation validateSalary on save { create; update; }

  mapping for zemployee
  {
    EmployeeId = employee_id;
    Name       = name;
    Department = department;
  }
}`, notes: ['Shortened example. RAP needs a <b>root view entity</b> (define root view entity) as its base.', '<b>managed</b>: the framework handles reading, buffering and saving.', '<b>validateSalary</b> is coded in ABAP, because it is a business rule.', 'A service definition and a service binding publish the object.'] },
  odata: { n: 'OData', where: 'HTTP requests are processed in the ABAP application server.', when: 'Clients outside the ABAP server need data: Fiori apps, mobile apps, other systems.', rel: 'Usually generated from a RAP service binding. It does not replace SQL.', path: ['cli', 'odata', 'rap', 'dbi', 'eng'], code: `@EndUserText.label: 'Employee service'
define service ZUI_Employee {
  expose ZC_Employee as Employee;
}

// Request from the browser:
GET .../Employee?$filter=Department eq 'IT'
                &$select=EmployeeId,Name
                &$top=20`, notes: ['The <b>service definition</b> lists what is published.', 'The <b>service binding</b> (created in ADT) selects the protocol version, V2 or V4.', '<b>$filter</b>, <b>$select</b> and <b>$top</b> are turned into SQL, so HANA returns only what is needed.'] }
};
LABS[8] = [{
  title: 'Where does it run?', build(c, dock) {
    c.view([.6, 9.4, 15.6], [0, .5, .2]); c.root.add(c.slab(7.6, 7, 0x231f4a, { at: [-2.4, 0, 0], edge: COL.app }), c.slab(5.4, 7, COL.base, { at: [5.4, 0, 0], edge: COL.db })); c.label('ABAP application server', V(-4.7, .1, 3.4), { cls: 'ttl', color: COL.app }); c.label('SAP HANA', V(3.6, .1, 3.4), { cls: 'ttl', color: COL.db });
    const N = (id, o, l, col, b) => c.node(id, o, { label: l, color: col, title: l, body: b, dy: .12 }), bk = (x, z, col, w = 1.6, hh = .7) => c.block(w, hh, 1.1, col, { at: [x, hh / 2, z] });
    N('cli', c.monitor(COL.text, { w: 1.6, h: 1, at: [-8, 0, 0] }), 'Browser client', COL.text, 'Fiori app or another HTTP client.');
    N('odata', bk(-5.2, 0, COL.net), 'OData service', COL.net, TECH.odata.where); N('rap', bk(-3.2, -1.9, 0xb29cff, 1.7, 1), 'RAP', COL.app, TECH.rap.where); N('cds', bk(-5.2, -2.2, 0x6aa8ff), 'CDS definition', 0x6aa8ff, TECH.cds.where); N('absql', bk(-2.6, 1, COL.sql), 'ABAP SQL', COL.sql, TECH.absql.where); N('amdp', bk(-4.8, 2.1, COL.cpu), 'AMDP class', COL.cpu, TECH.amdp.where); N('native', bk(-2.4, 2.6, COL.sto), 'Native SQL', COL.sto, TECH.native.where); N('dbi', c.block(.5, 1.5, 4.4, 0x5d52b8, { at: [.4, .75, .4] }), 'Database interface', COL.app, 'Translates ABAP SQL into HANA SQL and passes Native SQL and procedure calls on.');
    N('eng', c.cpu(1.25, { at: [4.2, 0, .2] }), 'SQL engine', COL.sql, 'Executes statements, views and procedures.'); N('view', bk(4.3, -2.3, 0x6aa8ff), 'Generated SQL view', 0x6aa8ff, 'Created in HANA when a CDS view entity is activated.'); N('proc', bk(4.4, 2.4, COL.cpu), 'SQLScript procedure', COL.cpu, 'Created in HANA from the AMDP method.'); const t = new THREE.Group(); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) t.add(c.block(.32, .26, 1.6, COLC[i], { r: .03, at: [6.4 + i * .37, .15 + j * .3, 0] })); N('tab', t, 'Tables', COL.mem, 'The data in the column store.');
    const box = h('div'); let cur = 'absql'; const map = { odata: 'odata', rap: 'rap', cds: 'cds', view: 'cds', absql: 'absql', amdp: 'amdp', proc: 'script', native: 'native' };
    const play = () => { c.finish(); c.clear(); c.stage.setPlaying(true); const p = TECH[cur].path; c.glow(...p); p.slice(1).forEach((x, i) => c.send(p[i], x, { n: 3, delay: i * .8, dur: 1, lift: .9, color: COL.sql })); c.send(p[p.length - 1], p[0], { n: 3, delay: (p.length - 1) * .8 + .3, dur: 1.6, lift: 2.6 }); };
    const show = k => { cur = k; const x = TECH[k]; seg.set(k); box.replaceChildren(h('dl.facts', h('dt', 'Where it runs'), h('dd', x.where), h('dt', 'When to choose it'), h('dd', x.when), h('dt', 'How it relates'), h('dd', x.rel)), h('div.split', codeBlock(x.code, x.n + ' example'), h('ul.notes', x.notes.map(n => h('li', { html: n }))))); play(); };
    const seg = ui.seg('Technology', Object.entries(TECH).map(([k, x]) => [k, x.n]), 'absql', show); c.onSelect = id => map[id] && map[id] !== cur && show(map[id]);
    const help = [['I need rows from a table in my ABAP class', 'absql'], ['Several apps need the same data model', 'cds'], ['I build a Fiori app with create, update and checks', 'rap'], ['A partner system must read data over HTTP', 'odata'], ['I need a HANA function that ABAP SQL and CDS do not offer', 'amdp']];
    dock.append(ui.row(seg, ui.btn('Play call path', play, '', 'play')), box, h('h4', 'Which one should I use?'), h('div.row.wrapq', help.map(([q, k]) => ui.btn(q, () => show(k), 'ghost'))), ui.note(CONCEPT)); show('absql');
  }
}];

/* ---------- Topic 9: code pushdown simulator ---------- */
LABS[9] = [{
  title: 'Pushdown simulator', build(c, dock) {
    c.view([0, 9.6, 15.2], [0, .7, 0]); const Z = { a: -2.5, b: 2.5 }; let rows = 1e5, width = 100, running;
    const lane = (k, name) => {
      const z = Z[k]; c.root.add(c.slab(5, 4, COL.base, { at: [-5, 0, z], edge: COL.db }), c.slab(5, 4, 0x231f4a, { at: [5, 0, z], edge: COL.app })); c.label(name, V(0, .1, z + .7), { cls: 'ttl', color: k === 'a' ? COL.bad : COL.net });
      const t = new THREE.Group(); for (let i = 0; i < 6; i++) for (let j = 0; j < 5; j++) t.add(c.block(.3, .22, 1.3, i === 3 ? COL.cpu : COL.mem, { r: .03, at: [-7.1 + i * .34, .13 + j * .27, z - .3] })); c.node(k + 't', t, { label: 'zsales in HANA', color: COL.mem, title: 'Sales table', body: 'The amber column is amount, the only one needed for the total.' });
      c.node(k + 'e', c.cpu(1.05, { at: [-3.8, 0, z - .3] }), { label: 'HANA engine', color: COL.sql, title: 'HANA engine', body: k === 'a' ? 'Only delivers the rows.' : 'Scans the amount column and adds up in parallel.' });
      c.node(k + 's', c.rack(COL.app, { w: 1.4, h: 1.9, units: 5, at: [6.4, 0, z - .3] }), { label: 'ABAP server', color: COL.app, title: 'ABAP application server', body: k === 'a' ? 'Stores all records in an internal table and loops over them.' : 'Receives one value.' });
      c.node(k + 'm', c.group(c.dimm({ at: [4.2, 0, z - .3], len: 1.8 }), c.dimm({ at: [4.6, 0, z - .3], len: 1.8 })), { label: 'Internal table memory', color: COL.mem, title: 'ABAP memory', body: 'Holds the data that was transferred.' });
    }; lane('a', 'A: loop in ABAP'); lane('b', 'B: SUM in HANA');
    const calc = () => { const va = rows * width, vb = 16; return { va, vb, pk: Math.ceil(va / 1e5) }; };
    const S = { va: ui.stat('estimated transfer', ''), ra: ui.stat('SELECT statements', '1'), pa: ui.stat('fetch packages of 100 KB', ''), la: ui.stat('ABAP loop passes', ''), vb: ui.stat('estimated transfer', ''), rb: ui.stat('SELECT statements', '1'), pb: ui.stat('fetch packages', '1'), lb: ui.stat('ABAP loop passes', '0') }, bars = ui.bars([['', 1, '']]), why = h('p.result');
    const paint = () => { const x = calc(); S.va.set(bytes(x.va)); S.pa.set(fmt(x.pk)); S.la.set(fmt(rows)); S.vb.set('about ' + bytes(x.vb)); bars.set([['A: rows to ABAP', x.va, bytes(x.va), 'bad'], ['B: result only', x.vb, bytes(x.vb), 'net']]); why.innerHTML = `Calculation: ${fmt(rows)} records x ${width} bytes = <b>${bytes(x.va)}</b> for A. B returns one packed number, assumed to be 16 bytes. The transfer of B does not grow with the table. The scan inside HANA still does.`; };
    const run = () => { c.finish(); c.clear(); c.stage.setPlaying(true); const n = Math.round(clamp(Math.log10(rows) * 9 - 14, 8, 44)), dur = 1.6 + Math.log10(rows) * .55; c.glow('at', 'bt', 'ae', 'be'); ['a', 'b'].forEach(k => c.send(k + 's', k + 'e', { n: 1, color: COL.sql, dur: .9, text: k === 'a' ? 'SELECT rows' : 'SELECT SUM' })); c.send('at', 'ae', { n: 12, color: COL.mem, delay: .9, dur: 1.6, lift: .5 }); c.send('bt', 'be', { n: 6, color: COL.cpu, delay: .9, dur: 1.2, lift: .5 }); c.send('ae', 'am', { n, delay: 1.7, dur, spread: .3, lift: 1.1, done: () => { c.glow('as', 'am'); const o = c.nodes.get('as').obj; c.tween({ dur: 2, update: k => { o.position.y = Math.abs(Math.sin(k * 22)) * .05 * (1 - k); }, done: () => { o.position.y = 0; c.glow(); } }); } }); c.send('be', 'bm', { n: 1, size: .34, delay: 2.2, dur: 1.2, text: '1 value' }); };
    const A = `SELECT FROM zsales\n  FIELDS sales_id, customer_id, region,\n         product_id, amount\n  INTO TABLE @DATA(lt_sales).\n\nDATA lv_total TYPE zsales-amount.\nLOOP AT lt_sales INTO DATA(ls_sales).\n  lv_total = lv_total + ls_sales-amount.\nENDLOOP.`, B = `SELECT FROM zsales\n  FIELDS SUM( amount ) AS total_amount\n  INTO @DATA(total_amount).`;
    const q = (t, ...s) => h('section.lane', h('h4', t), h('div.row', s));
    dock.append(ui.row(ui.slider('Sales records', 0, 8, 4, v => [1e3, 5e3, 1e4, 5e4, 1e5, 5e5, 1e6, 5e6, 1e7][v], v => { rows = v; paint(); }, fmt), ui.slider('Bytes per record', 1, 20, 5, v => v * 20, v => { width = v; paint(); }, v => v + ' B'), ui.btn('Run both', run, 'pri', 'play')), bars, h('div.split', q('A: application server processing', S.va, S.ra, S.pa, S.la), q('B: code pushdown', S.vb, S.rb, S.pb, S.lb)), why, h('div.split', codeBlock(A, 'A: transfer, then loop', 'bad'), codeBlock(B, 'B: aggregate in HANA', 'good')), h('div.result', { html: '<b>Why it helps.</b> Fewer bytes cross the network, HANA reads one column instead of five, cores work in parallel, and ABAP needs no large internal table. <b>When it does not:</b> if every record is needed anyway, if the data is already in the table buffer, or if the logic is a business decision.' }), ui.note('<b>Simulated metrics.</b> Volumes are calculated from your inputs, animation speed has no meaning, and no run times are claimed. Measure real programs with ST05, SQLM or the ABAP Profiler.')); paint(); run();
  }
}];

/* ---------- Topic 10: drag and drop classification ---------- */
LABS[10] = [{
  title: 'Sort the work', tall: true, build(c, dock) {
    c.view([0, 6.8, 14.5], [0, 1.4, 0]); c.extra = [[0, 2.9, 0]]; c.root.add(c.slab(6.8, 4.6, COL.base, { at: [-3.8, 0, 0], edge: COL.sql }), c.slab(6.8, 4.6, 0x231f4a, { at: [3.8, 0, 0], edge: COL.app }));
    c.label('SAP HANA SQL engine', V(-4.6, .1, 2.2), { cls: 'ttl', color: COL.sql }); c.label('ABAP application server', V(4.6, .1, 2.2), { cls: 'ttl', color: COL.app });
    c.node('eng', c.cpu(1.4, { at: [-6, 0, -1] }), { label: 'SQL engine', color: COL.sql, title: 'SQL engine', body: 'SELECT, JOIN, WHERE, GROUP BY, SUM, COUNT: finding, combining and summarising sets of data.' }); c.node('app', c.rack(COL.app, { h: 2.2, units: 6, at: [6, 0, -1] }), { label: 'ABAP server', color: COL.app, title: 'ABAP application server', body: 'Classes, methods, validations, loops, workflows: deciding and coordinating.' }); c.stream('eng', 'app', { n: 4, dur: 4, lift: 2.4 });
    const OPS = [['Filter orders by year', 'db', 'A <code>WHERE</code> condition reduces the rows at the source.'], ['Join orders with customers', 'db', 'Joining sets is a core task of the SQL engine.'], ['SUM of amounts per region', 'db', 'Aggregation with <code>GROUP BY</code> returns few rows.'], ['COUNT of open items', 'db', 'One number instead of all items.'], ['Read three columns of a table', 'db', '<code>SELECT</code> is executed by the database, although it is written in ABAP.'], ['Start an approval workflow', 'app', 'Workflows coordinate people and steps.'], ['Check if the user may post', 'app', '<code>AUTHORITY-CHECK</code> needs the business user\'s context.'], ['Decide on a special discount', 'app', 'A business rule that changes often and must be testable.'], ['Call a method of a class', 'app', 'ABAP objects live in the application server.'], ['Loop over 20 result rows to build messages', 'app', 'A small loop with application logic is normal ABAP work.'], ['Call an external tax service', 'app', 'Integration is orchestrated by the application server.'], ['Remove rows with status "deleted" from millions', 'db', 'Mass filtering belongs in the <code>WHERE</code> clause.']];
    let sel = null, left, ok, tries, cnt; const pool = h('div.pool', { role: 'group', 'aria-label': 'Operations to classify' }), fb = h('p.result', { 'aria-live': 'polite' }), score = ui.stat('correct at first try', '0');
    const zone = (k, t) => { const list = h('ul'); const z = h('div.zone.' + k, { 'data-zone': k }, h('h4', t), list, ui.btn('Place selected here', () => sel && drop(sel, k), 'ghost')); z.list = list; return z; }; const zd = zone('db', 'SQL engine'), za = zone('app', 'Application server');
    const pickC = ch => { sel = ch; $$('.chip', pool).forEach(x => x.setAttribute('aria-pressed', x === ch)); };
    function drop(ch, k) { const o = ch.op; tries[o[0]] = (tries[o[0]] || 0) + 1; if (o[1] !== k) { fb.innerHTML = `<b>Not quite.</b> "${esc(o[0])}" mainly belongs on the other side. ${o[2]}`; fb.className = 'result no'; ch.classList.add('shake'); setTimeout(() => ch.classList.remove('shake'), 400); return; } if (tries[o[0]] === 1) ok++; score.set(`${ok} of ${OPS.length}`); fb.innerHTML = `<b>Correct.</b> ${o[2]}`; fb.className = 'result yes'; (k === 'db' ? zd : za).list.append(h('li', o[0])); ch.remove(); sel = null; left--; const i = cnt[k]++, b = c.block(1.25, .55, 1, k === 'db' ? COL.sql : COL.app, { emi: .2 }); c.dyn.add(b); b.position.set(k === 'db' ? -3 : 3, 5.5, 0); c.move(b, [(k === 'db' ? -4.3 : 1.7) + (i % 3) * 1.35, .3 + Math.floor(i / 3) * .62, .4], .8); if (!left) fb.innerHTML = `<b>All sorted.</b> ${ok} of ${OPS.length} at the first try. Remember that this split is conceptual: one ABAP SQL statement already involves both servers.`; }
    const drag = ch => { ch.addEventListener('pointerdown', e => { pickC(ch); const x0 = e.clientX, y0 = e.clientY; let g = null; const mv = ev => { if (!g && Math.hypot(ev.clientX - x0, ev.clientY - y0) > 6) { g = ch.cloneNode(true); g.classList.add('ghosted'); document.body.append(g); ch.classList.add('src'); } if (g) { g.style.left = ev.clientX + 'px'; g.style.top = ev.clientY + 'px'; const z = zoneAt(ev); [zd, za].forEach(q => q.classList.toggle('over', q === z)); } }; const up = ev => { document.removeEventListener('pointermove', mv); document.removeEventListener('pointerup', up); document.removeEventListener('pointercancel', up); [zd, za].forEach(q => q.classList.remove('over')); ch.classList.remove('src'); if (g) { g.remove(); const z = zoneAt(ev); z && drop(ch, z.dataset.zone); } }; document.addEventListener('pointermove', mv); document.addEventListener('pointerup', up); document.addEventListener('pointercancel', up); }); };
    const zoneAt = e => { const t = document.elementFromPoint(e.clientX, e.clientY); return t && t.closest('[data-zone]'); };
    const start = () => { c.finish(); c.clear(); left = OPS.length; ok = 0; tries = {}; cnt = { db: 0, app: 0 }; sel = null; zd.list.replaceChildren(); za.list.replaceChildren(); score.set(`0 of ${OPS.length}`); fb.className = 'result'; fb.innerHTML = 'Drag an operation to a side. With the keyboard or on a phone: select an operation, then press "Place selected here".'; pool.replaceChildren(...shuffle(OPS).map(o => { const ch = h('button.chip', { type: 'button', 'aria-pressed': 'false', onclick: () => pickC(ch) }, o[0]); ch.op = o; drag(ch); return ch; })); };
    dock.append(h('div', pool, fb), h('div.sort', zd, za), ui.row(score, ui.btn('Start again', start, 'ghost', 'rotate-ccw')), ui.note('<b>Conceptual division.</b> Actual execution can involve several layers: the database interface translates each ABAP SQL statement, and buffered tables are read without HANA.')); start();
  }
}];

/* ---------- Topic 11: monitoring dashboard and execution plan ---------- */
LABS[11] = [{
  title: 'Administrator view', tall: true, build(c, dock) {
    c.view([0, 6.2, 12.6], [0, 1.2, 0]); c.root.add(c.slab(12, 5)); const cores = [];
    const cg = new THREE.Group(); for (let i = 0; i < 8; i++) { const b = c.block(.42, 1, .42, COL.cpu, { at: [-5 + (i % 4) * .6, .5, i < 4 ? -.5 : .4] }); cores.push(b); cg.add(b); } c.node('cpu', cg, { label: 'CPU cores', color: COL.cpu, title: 'CPU usage', body: 'Each bar is one core. Short peaks are normal because HANA works in parallel.', dy: 1, anchor: [-4.1, .6, 0] });
    const mem = []; const mg = new THREE.Group(); for (let i = 0; i < 10; i++) { const b = c.block(.16, 1.1, 1.7, COL.mem, { r: .02, at: [-1.5 + i * .28, .56, 0] }); mem.push(b); mg.add(b); } c.node('mem', mg, { label: 'Memory in use', color: COL.mem, title: 'Memory consumption', body: 'Lit modules show used memory compared with the global allocation limit.' });
    c.node('dsk', c.group(c.disk({ at: [2.7, 0, 0], r: .6 }), c.disk({ at: [4.1, 0, 0], r: .6, n: 2 })), { label: 'Data and log volumes', color: COL.sto, title: 'Disk I/O', body: 'Savepoints and log writes. A full log volume can bring the system to a standstill.' }); c.node('con', c.block(.9, .6, 2.4, COL.app, { at: [5.4, .3, 0] }), { label: 'Connections', color: COL.app, title: 'Connections', body: 'Sessions from application servers and tools.' }); c.stream('con', 'mem', { n: 5, dur: 3, lift: 1.6 });
    const SC = { ok: { n: 'Normal day', cpu: [28, 12], mem: [58, 1.5], io: [22, 14], con: [140, 8], al: [['ok', 'All services are running. No open alerts.']] }, runq: { n: 'Runaway query', cpu: [94, 4], mem: [81, 3], io: [25, 10], con: [150, 6], al: [['bad', 'CPU usage above 90% for several minutes.'], ['warn', 'Long-running statement: 14 min, 2.1 billion rows scanned.']] }, mem: { n: 'Memory pressure', cpu: [52, 10], mem: [96, 1], io: [58, 14], con: [160, 8], al: [['bad', 'Used memory close to the global allocation limit.'], ['warn', 'Column unloads detected. Reloads cause disk reads.']] }, log: { n: 'Log volume filling', cpu: [20, 8], mem: [60, 1], io: [88, 6], con: [210, 10], al: [['bad', 'Log volume 95% full. Log backups are failing.'], ['warn', 'Commits are waiting for the log.']] } };
    const adv = { ok: 'Nothing to do. This is the baseline to compare with.', runq: 'Administrator: find the statement in the active statements list and cancel it if necessary. Developer: analyse its plan and add filters.', mem: 'Administrator: check the largest tables and services. Developer: check statements that build huge intermediate results.', log: 'Administrator: repair the log backup at once. A developer tool would not show this problem at all.' };
    let cur = 'ok', hist, acc = 0; const M = [['cpu', 'CPU', '%', COL.cpu, 100], ['mem', 'Memory', '%', COL.mem, 100], ['io', 'Disk I/O load', '%', COL.sto, 100], ['con', 'Connections', '', COL.app, 260]]; const cards = M.map(([k, n, u, col]) => { const v = h('strong'), cv = h('canvas', { width: 320, height: 88, role: 'img', 'aria-label': n + ' over time, sample data' }); return { k, u, v, cv, el: h('div.mon', h('span', n), v, cv) }; }); const al = h('ul.alerts', { 'aria-live': 'polite' }), ad = h('p.result');
    const samp = k => { const [m, s] = SC[cur][k]; return clamp(m + (Math.random() - .5) * 2 * s, 2, k === 'con' ? 260 : 99); };
    const draw = () => { cards.forEach((x, i) => { const [k, , u, col, mx] = M[i], g = x.cv.getContext('2d'), W = 320, H = 88, a = hist[k]; g.clearRect(0, 0, W, H); g.strokeStyle = '#2b3d62'; g.lineWidth = 1; [.25, .5, .75].forEach(q => { g.beginPath(); g.moveTo(0, H * q); g.lineTo(W, H * q); g.stroke(); }); g.beginPath(); a.forEach((v, j) => { const X = j / (a.length - 1) * W, Y = H - 3 - v / mx * (H - 8); j ? g.lineTo(X, Y) : g.moveTo(X, Y); }); g.strokeStyle = hex(col); g.lineWidth = 2.5; g.lineJoin = 'round'; g.stroke(); g.lineTo(W, H); g.lineTo(0, H); g.fillStyle = hex(col) + '26'; g.fill(); x.v.textContent = Math.round(a[a.length - 1]) + u; }); const p = hist.cpu[hist.cpu.length - 1], m = hist.mem[hist.mem.length - 1]; cores.forEach(b => { const v = clamp(p / 100 + (Math.random() - .5) * .25, .05, 1); b.scale.y = v * 2; b.position.y = v; b.material.emissiveIntensity = .05 + v * .35; }); mem.forEach((b, i) => { const on = i < m / 10; b.material.color.setHex(on ? (m > 92 ? COL.bad : COL.mem) : 0x24344f); b.material.emissive.setHex(on ? (m > 92 ? COL.bad : COL.mem) : 0x24344f); }); c.stage.dirty = true; };
    const push = () => { M.forEach(([k]) => { hist[k].push(samp(k)); hist[k].shift(); }); draw(); };
    const set = k => { cur = k; if (!hist) { hist = {}; M.forEach(([m]) => hist[m] = Array.from({ length: 48 }, () => samp(m))); } for (let i = 0; i < 14; i++) push(); al.replaceChildren(...SC[k].al.map(([t, x]) => h('li.' + t, x))); ad.innerHTML = `<b>What to do.</b> ${adv[k]}`; };
    c.frames.push(dt => { acc += dt; if (acc > .45) { acc = 0; push(); } }); const srv = ui.table(['Service', 'Role', 'Status'], [['indexserver', 'Data and SQL', 'Running'], ['nameserver', 'Topology', 'Running'], ['compileserver', 'Procedures', 'Running'], ['preprocessor', 'Text analysis', 'Running']], 'Database services (sample)');
    dock.append(ui.row(ui.seg('Situation', Object.entries(SC).map(([k, v]) => [k, v.n]), 'ok', set)), h('div.mons', cards.map(x => x.el)), h('div.split', h('div', h('h4', 'Alerts'), al, ad), srv), ui.note('<b>Sample data generated in your browser.</b> Real systems are monitored with SAP HANA cockpit or DBACOCKPIT.')); set('ok');
  }
}, {
  title: 'Developer view', build(c, dock) {
    c.view([1.5, 7.5, 15.4], [0, 1.9, 0]); c.extra = [[0, 3.1, 0]]; c.root.add(c.slab(14, 5.4));
    const P = { slow: { t: 'Slow version: everything travels', sql: `SELECT FROM zorder AS o\n  INNER JOIN zcustomer AS c\n    ON c~customer_id = o~customer_id\n  FIELDS o~order_id, o~order_date, o~region,\n         o~amount, c~name\n  INTO TABLE @DATA(lt_orders).\n" the year filter and the sum follow in ABAP`, n: [['s1', 'Scan orders', 1e6, 'All years, five columns', -5.2, .2, 1.8], ['s2', 'Scan customers', 5e4, 'All customers', -5.2, .2, -1.7], ['j', 'Hash join', 1e6, 'One million joined rows', -.8, 0, 0], ['r', 'Send to ABAP', 1e6, 'One million rows leave HANA', 4.6, 0, 0]], e: [['s1', 'j'], ['s2', 'j'], ['j', 'r']] }, fast: { t: 'Improved version: filter and aggregate early', sql: `SELECT FROM zorder AS o\n  INNER JOIN zcustomer AS c\n    ON c~customer_id = o~customer_id\n  FIELDS c~name, SUM( o~amount ) AS total\n  WHERE o~order_date BETWEEN '20260101' AND '20261231'\n  GROUP BY c~customer_id, c~name\n  INTO TABLE @DATA(lt_totals).`, n: [['s1', 'Scan and filter orders', 8e4, 'WHERE keeps 80,000 of 1,000,000 rows', -5.2, .2, 1.8], ['s2', 'Scan customers', 5e4, 'Three columns or fewer', -5.2, .2, -1.7], ['j', 'Hash join', 8e4, 'Smaller input, smaller join', -2, 0, 0], ['g', 'Aggregate', 9e3, 'One row per customer', 1.4, 0, 0], ['r', 'Send to ABAP', 9e3, '9,000 rows leave HANA', 4.8, 0, 0]], e: [['s1', 'j'], ['s2', 'j'], ['j', 'g'], ['g', 'r']] } };
    let cur = 'slow'; const code = h('div'), tb = h('div'), b = ui.bars([['', 1, '']]);
    const build = k => { c.finish(); cur = k; [...c.nodes.values()].forEach(n => { n.lab && c.unlabel(n.lab); c.remove(n.obj); }); c.nodes.clear(); c.stage.select(null); const p = P[k]; p.n.forEach(([id, n, r, d, x, , z]) => { const s = .5 + Math.log10(r) * .17, hh = .35 + r / 1e6 * 2.6, col = id === 'r' ? COL.net : id === 'g' ? COL.cpu : id === 'j' ? COL.sql : COL.mem, y0 = k === 'fast' && id === 's1' ? 1 : 1; const g = c.group(c.block(s * 1.6, hh, s * 1.3, col, { at: [x, hh / 2 * y0, z] })); c.node(id, g, { label: `${n}: ${fmt(r)} rows`, color: col, title: n, body: `${d}. Estimated rows: ${fmt(r)} (sample).`, dy: .25 }); }); play(); code.replaceChildren(codeBlock(p.sql, p.t, k === 'slow' ? 'bad' : 'good')); tb.replaceChildren(ui.table(['Operator', 'Rows (sample)', 'What it does'], p.n.map(n => [n[1], fmt(n[2]), n[3]]), 'Plan, read from the sources to the result')); };
    const play = () => { c.clear(); P[cur].e.forEach(([x, y], i) => c.send(x, y, { n: Math.round(clamp(Math.log10(P[cur].n.find(n => n[0] === x)[2]) * 4 - 13, 2, 12)), delay: i < 2 ? 0 : (i - 1) * 1.2, dur: 1.5, lift: 1, spread: .1 })); };
    b.set([['Slow: rows sent to ABAP', 1e6, '1,000,000', 'bad'], ['Improved: rows sent', 9e3, '9,000', 'net']]);
    dock.append(ui.row(ui.seg('Query version', [['slow', 'Slow query'], ['fast', 'Improved query']], 'slow', build), ui.btn('Play data flow', () => { c.finish(); c.stage.setPlaying(true); play(); }, '', 'play')), h('div.split', code, tb), b, h('div.result', { html: '<b>How to read it.</b> Taller blocks mean more rows. Look for operators that produce far more rows than the final result needs. Here the filter and the aggregation were missing in SQL.' }), ui.note('Row counts are sample values. Explain Plan shows the optimiser\'s <b>estimates</b>. Use the SQL analyzer or a trace for measured values.')); build('slow');
  }
}];

/* ---------- Topic 12: security gates ---------- */
LABS[12] = [{
  title: 'Security checkpoint', build(c, dock) {
    c.view([.4, 6.6, 16.6], [.2, 1.3, 0]); c.root.add(c.slab(9.4, 5, COL.base, { at: [4.4, 0, 0] })); c.label('SAP HANA with fictional employee data', V(2.6, .1, 2.4), { cls: 'ttl', color: COL.db });
    const N = (id, o, l, col, b) => c.node(id, o, { label: l, color: col, title: l, body: b });
    N('usr', c.user(COL.text, { at: [-9, 0, 0] }), 'User', COL.text, 'A person or tool that connects directly to HANA in this example.'); const tn = c.cyl(.62, 2.4, COL.sec, { op: .28, at: [-6.6, 1.2, 0] }); tn.rotation.z = Math.PI / 2; N('tls', c.group(tn, c.block(.12, 1.3, 1.3, COL.sec, { at: [-7.8, 1.2, 0], op: .5 }), c.block(.12, 1.3, 1.3, COL.sec, { at: [-5.4, 1.2, 0], op: .5 })), 'Encryption in transit', COL.sec, 'TLS protects the connection. Like a sealed letter.');
    N('aun', c.shield(COL.sec, 1, { at: [-3.6, 1.3, 0], icon: 'ID' }), 'Authentication', COL.sec, 'Who are you? Like showing a passport.'); N('auz', c.shield(0xffa25e, 1, { at: [-1.1, 1.3, 0], icon: 'OK?' }), 'Authorisation', 0xffa25e, 'What may you do? Like a hotel key card.');
    const t = new THREE.Group(), sal = []; EMP.slice(0, 4).forEach((r, i) => [1, 2, 3].forEach((k, j) => { const x = c.cell(k === 3 ? fmt(r[3]) : r[k], COLC[k], { w: 1.3, h: .5, d: .4, at: [2 + j * 1.36, 2.35 - i * .6, 0] }); t.add(x); x.k = k; x.v = k === 3 ? fmt(r[3]) : r[k]; x.r = i; sal.push(x); })); N('tab', t, 'Employee table', COL.mem, 'Fictional names and salaries.');
    N('aud', c.group(c.block(1.5, 1.6, .5, 0x3a4f78, { at: [2.6, .8, -2] }), [0, 1, 2, 3].map(i => c.block(1.1, .08, .04, COL.sec, { emi: .5, noShadow: true, at: [2.6, .4 + i * .3, -1.72] }))), 'Audit trail', COL.sec, 'Records selected actions. Like a security camera.'); N('dsk', c.group(c.disk({ at: [7.8, 0, 0], r: .7 }), c.shield(COL.sec, .42, { at: [7.8, .75, .85] })), 'Encryption at rest', COL.sto, 'Data volume, log volume and backups are encrypted. Like a safe.');
    const setT = f => { sal.forEach(x => { const v = f ? f(x) : x.v; x.txt.set(v); x.body.material.color.setHex(v === x.v ? COLC[x.k] : 0x4a5570); x.body.material.emissive.setHex(v === x.v ? COLC[x.k] : 0x4a5570); }); }; const trail = h('ol.log'); let clock = 540; const rec = (u, a, r) => { clock += 3; trail.prepend(h('li.' + (r === 'Success' ? 'ok' : 'warn'), `${String(Math.floor(clock / 60)).padStart(2, '0')}:${String(clock % 60).padStart(2, '0')}  ${u}: ${a}. ${r}`)); while (trail.children.length > 6) trail.lastChild.remove(); };
    const mark = (id, ok) => { const n = c.nodes.get(id); n.mats.forEach(m => { if (m.emissive && !m.map) { m.color.setHex(ok ? COL.net : COL.bad); m.emissive.setHex(ok ? COL.net : COL.bad); } }); c.look(n); }; const orig = {}; ['aun', 'auz'].forEach(i => orig[i] = c.nodes.get(i).mats.map(m => m.color.getHex()));
    const reset = () => { c.clear(); ['aun', 'auz'].forEach(i => { const n = c.nodes.get(i); n.mats.forEach((m, k) => { if (m.emissive) { m.color.setHex(orig[i][k]); m.emissive.setHex(orig[i][k]); } }); c.look(n); }); setT(); };
    const S = (a, b, o) => c.send(a, b, { n: 2, lift: .15, ...o }), pre = u => [{ t: 'Encrypted connection', d: 'All traffic runs through TLS. Someone who listens on the network sees only unreadable data.', act() { c.glow('tls'); S('usr', 'aun', { color: COL.sec, n: 4 }); } }], auth = (u) => ({ t: 'Authentication succeeds', d: `${u} proves the identity, for example through single sign-on. This does not yet allow any data access.`, act() { c.glow('aun'); mark('aun', true); S('aun', 'auz', { color: COL.net }); } });
    const SC = {
      hr: ['HR manager reads data', () => [...pre(), auth('Priya, HR manager,'), { t: 'Authorisation succeeds', d: 'Her role contains the SELECT privilege on the table and the UNMASKED privilege for salaries.', act() { c.glow('auz'); mark('auz', true); S('auz', 'tab', {}); } }, { t: 'Permitted data is returned', d: 'She sees names, departments and salaries in clear text.', act() { c.glow('tab'); S('tab', 'usr', { n: 4, lift: 2.2, text: 'rows' }); rec('PRIYA_HR', 'SELECT on EMPLOYEE', 'Success'); } }], 'CREATE ROLE hr_manager;\nGRANT SELECT ON employee TO hr_manager;\nGRANT UNMASKED ON employee TO hr_manager;'],
      no: ['Sales user without permission', () => [...pre(), auth('Vikram, sales,'), { t: 'Authorisation fails', d: 'Vikram is a real, known user, but no role gives him access to this table. HANA rejects the statement and returns no data.', act() { c.glow('auz'); mark('auz', false); S('auz', 'usr', { color: COL.bad, lift: 1.6, text: 'insufficient privilege' }); } }, { t: 'Auditing records the attempt', d: 'The audit policy covers unsuccessful access, so security staff can see it.', act() { c.glow('aud'); S('auz', 'aud', { color: COL.sec }); rec('VIKRAM_SALES', 'SELECT on EMPLOYEE', 'Rejected'); } }], ''],
      bad: ['Unknown person', () => [...pre(), { t: 'Authentication fails', d: 'The password is wrong. The request ends at the first gate and never reaches authorisation.', act() { c.glow('aun'); mark('aun', false); S('aun', 'usr', { color: COL.bad, lift: 1.4, text: 'logon failed' }); rec('UNKNOWN', 'CONNECT', 'Rejected'); } }], ''],
      mask: ['Support agent sees masked data', () => [...pre(), auth('Joel, support,'), { t: 'Authorisation: read, but masked', d: 'Joel may read the table but does not have the UNMASKED privilege.', act() { c.glow('auz'); mark('auz', true); S('auz', 'tab', {}); } }, { t: 'Salaries are masked', d: 'He can help employees by name, but salaries appear as asterisks. The stored values have not changed.', act() { setT(x => x.k === 3 ? '*****' : x.v); c.glow('tab'); S('tab', 'usr', { n: 4, lift: 2.2, text: 'masked rows' }); rec('JOEL_SUPPORT', 'SELECT on EMPLOYEE (masked)', 'Success'); } }], `ALTER TABLE employee ADD MASK ( salary USING '*****' );\n-- the mask must fit the column type; here salary is a text column`],
      anon: ['Analyst sees anonymised data', () => [...pre(), auth('Sara, analyst,'), { t: 'Access to a view only', d: 'Sara has no access to the table. She may read an anonymised view.', act() { c.glow('auz'); mark('auz', true); S('auz', 'tab', {}); } }, { t: 'Names disappear, values become ranges', d: 'Names are removed and salaries grouped. With k-anonymity each combination must occur at least k times. This tiny sample shows the idea only.', act() { setT(x => x.k === 1 ? '(hidden)' : x.k === 2 ? 'All' : x.r === 1 || x.r === 0 ? '35-40k' : '45-50k'); c.glow('tab'); S('tab', 'usr', { n: 4, lift: 2.2, text: 'anonymised' }); rec('SARA_ANALYST', 'SELECT on EMPLOYEE_ANON', 'Success'); } }], '']
    };
    const cb = h('div'); const sp = ui.stepper(c, SC.hr[1](), reset, { title: SC.hr[0] }); const pick = k => { sp.set(SC[k][1](), { title: SC[k][0], intro: 'Follow the request through the gates.' }); cb.replaceChildren(...(SC[k][2] ? [codeBlock(SC[k][2], 'HANA SQL (simplified)')] : [])); };
    dock.append(ui.row(ui.seg('Scenario', Object.entries(SC).map(([k, v]) => [k, v[0]]), 'hr', pick)), sp, h('div.split', h('div', h('h4', 'Audit trail'), trail), cb), h('div.result', { html: '<b>ABAP systems work differently.</b> The ABAP server connects with one technical database user. These business users would then be checked in ABAP, with <code>AUTHORITY-CHECK</code> or CDS access control, before or while HANA is asked.' }), ui.note('All persons and data are fictional. ' + CONCEPT)); rec('SYSTEM', 'Audit policy enabled', 'Success'); pick('hr');
  }
}];

/* ---------- Topic 13: migration pipeline and before/after view ---------- */
const MIG = [
  ['Existing database', 'The SAP system runs on a traditional database. Measure key reports and jobs now, as a baseline.', 'Record run times of the most important programs with SAT, ST05 and SQLM.', 'dsk'], ['System assessment', 'Size, releases, interfaces, add-ons and business calendar are collected. Memory for HANA is sized with SAP\'s sizing reports.', 'List custom developments and who owns them.', 'mon'], ['Compatibility checks', 'Do operating system, Unicode status, add-ons and the target release fit together?', 'Check that used add-ons and custom Native SQL have a path to HANA.', 'shd'], ['Custom code analysis', 'ATC finds database-dependent code. Usage data shows what is still needed.', 'Run ATC with the FUNCTIONAL_DB checks. Fix missing ORDER BY, Native SQL and hints. Retire unused code.', 'cpu'], ['Target HANA preparation', 'Hardware or cloud capacity, installation, backup, security and network are prepared.', 'Get access to a sandbox on HANA and test the fixes there.', 'rck'], ['Database migration', 'SUM with DMO updates the software and copies the data to HANA. The source database stays available as a fallback.', 'Follow the code freeze. Adjust modified objects (SPDD and SPAU) if the software is updated.', 'pkt'], ['Data validation', 'Row counts, sums and business reports are compared with the old system.', 'Provide comparison reports for custom tables.', 'tab'], ['Application testing', 'Business users test complete processes from start to end.', 'Look for wrong sort order, missing rows and changed messages.', 'mon'], ['Performance testing', 'Key processes run with production-like data and users. Results are compared with the baseline.', 'Tune the top statements from SQLM and ATC PERFORMANCE_DB. Push down where it pays off.', 'cpu'], ['Go-live', 'The final run happens in a planned downtime. After approval, users work on HANA, with close monitoring in the first weeks.', 'Be available for support and watch ST22, SQLM and the job log.', 'flg']
];
LABS[13] = [{
  title: 'Migration pipeline', build(c, dock) {
    c.view([0, 9.4, 15.6], [0, .4, .4]); const at = i => i < 5 ? [-7.2 + i * 3.6, 0, -2.4] : [7.2 - (i - 5) * 3.6, 0, 2.6];
    const MK = { dsk: () => c.disk({ r: .65, n: 3 }), mon: () => c.monitor(COL.app, { w: 1.6, h: 1 }), shd: () => c.shield(COL.sec, .8, { at: [0, .95, 0], icon: '?' }), cpu: () => c.cpu(1.05), rck: () => c.rack(COL.db, { w: 1.3, h: 1.8, units: 5 }), pkt: () => c.group([0, 1, 2, 3, 4, 5].map(i => c.block(.36, .36, .36, COL.net, { at: [-.5 + (i % 3) * .5, .2 + Math.floor(i / 3) * .42, 0] }))), tab: () => c.group([0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => c.block(.46, .3, .7, COLC[i % 3], { r: .03, at: [-.5 + (i % 3) * .5, .16 + Math.floor(i / 3) * .34, 0] }))), flg: () => c.group(c.block(.08, 1.8, .08, 0xc9d6f2, { at: [-.4, .9, 0] }), c.block(1, .6, .05, COL.net, { at: [.12, 1.45, 0], emi: .3 })) };
    MIG.forEach((m, i) => { const [x, , z] = at(i); c.root.add(c.slab(2.7, 2.5, COL.base, { at: [x, 0, z], edge: i < 5 ? COL.sto : COL.db })); const g = c.group(MK[m[3]]()); g.position.set(x, 0, z - .25); c.node('m' + i, g, { label: `${i + 1}. ${m[0]}`, color: i < 5 ? COL.sto : COL.db, title: m[0], role: m[1], body: 'ABAP developer: ' + m[2] }); });
    const path = MIG.map((_, i) => { const p = at(i); return V(p[0], .12, p[2] + .95); }); path.splice(5, 0, V(9.6, .12, 0)); c.root.add(c.tube(path, COL.net, { op: .35, r: .05 })); const sys = c.block(.6, .5, .5, COL.app, { emi: .5 }); c.root.add(sys); const park = i => V(at(i)[0], .42, at(i)[2] + .95);
    sys.position.copy(park(0)); let cur = 0;
    const go = i => { const from = cur; cur = i; c.glow('m' + i); if (from === i) { sys.position.copy(park(i)); return; } if (from === 4 && i === 5) c.move(sys, [9.6, .42, 0], .6, 0, () => c.move(sys, park(5), .6)); else c.move(sys, park(i), .9); c.tween({ dur: .5, delay: .5, update: k => { if (i >= 5) { sys.material.color.setHex(COL.db); sys.material.emissive.setHex(COL.db); } } }); };
    const sp = ui.stepper(c, MIG.map((m, i) => ({ t: m[0], d: m[1] + '<br><b>ABAP developer:</b> ' + m[2], act: () => go(i) })), () => { c.clear(); cur = 0; sys.position.copy(park(0)); sys.material.color.setHex(COL.app); sys.material.emissive.setHex(COL.app); }, { title: 'Ten stations from old to new', intro: 'The small block is your SAP system. Move it through the project.' });
    const chk = ['Add ORDER BY or SORT where a sorted result is expected', 'Replace or review Native SQL and database hints', 'Check code that reads pool or cluster tables directly', 'Check FOR ALL ENTRIES for an empty driver table', 'Remove SELECT inside loops in critical programs', 'Replace SELECT * in frequently used statements', 'Compare results and run times with the baseline'];
    dock.append(sp, h('h4', 'Developer checklist'), h('ul.checks', chk.map(x => h('li', h('label.check', h('input', { type: 'checkbox' }), x)))), ui.note('Sequence and tools vary by project, release and target. A move to SAP S/4HANA includes further conversion steps. ' + CONCEPT));
  }
}, {
  title: 'Before and after', build(c, dock) {
    c.view([0, 6.2, 14.6], [0, 1.4, 0]); const A = new THREE.Group(), B = new THREE.Group(); c.root.add(A, B); const ap = (g, x) => { const r = c.rack(COL.app, { at: [x, 0, 0] }); g.add(r); return r; };
    c.root.add(c.slab(13.4, 4.8)); A.add(c.rack(COL.sto, { w: 1.6, h: 2.6, at: [1, 0, 0] }), c.disk({ at: [3, 0, 0], r: .8, n: 4 }), c.disk({ at: [5.2, 0, 0], r: .6, n: 2 })); B.add(c.rack(COL.db, { w: 1.6, h: 2.6, at: [1, 0, 0] }), c.group([0, 1, 2, 3, 4, 5].map(i => c.dimm({ at: [2.4 + i * .36, 0, 0], len: 2.4 }))), c.disk({ at: [5.4, 0, 0], r: .6, n: 2 })); const app = ap(c.root, -4.4); c.node('app', app, { label: 'ABAP application server', color: COL.app, title: 'ABAP application server', body: 'Stays in the architecture. Its code is checked and adapted.' });
    const la = [c.label('Traditional database', V(1, 3, 0), { color: COL.sto }), c.label('Data files (main home of the data)', V(3.2, 2.3, 0), { color: COL.sto }), c.label('Reporting copy', V(5.3, 1.4, 0), { color: COL.sto })], lb = [c.label('SAP HANA', V(1, 3, 0), { color: COL.db }), c.label('Column store in memory', V(3.3, 1.3, 0), { color: COL.mem }), c.label('Persistence', V(5.4, 1.4, 0), { color: COL.sto })]; c.nodes.set('d', { a: V(1, 1.6, 0), id: 'd', obj: app, mats: [], g: 0 }); const box = h('div');
    const set = v => { c.finish(); c.clear(); const b = v === 'b'; A.visible = !b; B.visible = b; la.forEach(l => l.on = !b); lb.forEach(l => l.on = b); c.send(b ? 'app' : 'd', b ? 'd' : 'app', { n: b ? 2 : 14, dur: 2, spread: .2, color: b ? COL.sql : COL.sto }); if (b) c.send('d', 'app', { n: 2, delay: 1.6, dur: 1.4 }); box.replaceChildren(ui.table(['Topic', 'Before', 'After'], [['Main home of the data', 'Disk files with a cache', 'Memory, persisted on disk'], ['Heavy calculations', 'Often in ABAP loops', 'Pushed down where it pays off'], ['Reporting', 'Separate copy, often nightly', 'Can run on live data'], ['Sort order without ORDER BY', 'Often accidentally sorted', 'Not guaranteed'], ['Secondary indexes', 'Many', 'Few, only after analysis'], ['Business logic', 'ABAP', 'ABAP']])); };
    dock.append(ui.row(ui.seg('Architecture', [['a', 'Before migration'], ['b', 'After migration']], 'a', set)), box, ui.note(CONCEPT)); set('a');
  }
}];

/* ---------- Topic 14: coding laboratory ---------- */
const CASES = [
  { n: 'SELECT in LOOP or JOIN', bad: `SELECT FROM zorder
  FIELDS order_id, customer_id, amount
  WHERE order_date = @lv_date
  INTO TABLE @DATA(lt_orders).

LOOP AT lt_orders INTO DATA(ls_order).
  SELECT SINGLE FROM zcustomer
    FIELDS name
    WHERE customer_id = @ls_order-customer_id
    INTO @DATA(lv_name).
  " output of the order with the name
ENDLOOP.`, good: `SELECT FROM zorder AS o
  INNER JOIN zcustomer AS c
    ON c~customer_id = o~customer_id
  FIELDS o~order_id,
         o~amount,
         c~name
  WHERE o~order_date = @lv_date
  INTO TABLE @DATA(lt_orders).`, prob: 'One statement for the orders plus one per order. 1,000 orders mean 1,001 round trips.', why: 'One statement returns everything. HANA combines the tables, and the network is used once. If customers may be missing, use a LEFT OUTER JOIN so that orders do not disappear.', rel: 'FIELDS needs release 7.50. The ~ separator and @ work from 7.40.', f: { bad: { trips: 1001, rows: 2000, bpr: 40 }, good: { trips: 1, rows: 1000, bpr: 60 } }, q: Q('How many statements does the first version send for 500 orders?', ['1', '2', '501', '500,000'], 2, 'One for the orders and one per order.') },
  { n: 'SELECT * or named fields', bad: `SELECT * FROM zemployee
  WHERE department = @lv_dept
  INTO TABLE @DATA(lt_emp).

" only the ID and the name are used later`, good: `SELECT FROM zemployee
  FIELDS employee_id,
         name
  WHERE department = @lv_dept
  INTO TABLE @DATA(lt_emp).`, prob: 'All columns are read and put back together, although two are needed. With 80 columns this multiplies the transferred data.', why: 'HANA reads two columns instead of 80. Less is decoded, transferred and stored in ABAP memory.', rel: 'SELECT * remains correct when really all fields are needed.', f: { bad: { trips: 1, rows: 1000, bpr: 800 }, good: { trips: 1, rows: 1000, bpr: 50 } }, q: Q('Why does SELECT * cost more on column tables?', ['It locks the table', 'Each column is stored separately and must be read and combined', 'It needs a commit', 'It disables the WHERE clause'], 1, 'Every additional column is an additional read.') },
  { n: 'Unfiltered SELECT or WHERE', bad: `SELECT FROM zsales
  FIELDS sales_id, sales_year, amount
  INTO TABLE @DATA(lt_sales).

DELETE lt_sales WHERE sales_year <> @lv_year.`, good: `SELECT FROM zsales
  FIELDS sales_id, sales_year, amount
  WHERE sales_year = @lv_year
  INTO TABLE @DATA(lt_sales).`, badFix: true, prob: 'All years are transferred, then most rows are deleted in ABAP.', why: 'HANA skips the unneeded rows, so they are never transferred. On partitioned tables whole partitions may be skipped.', rel: 'Check for empty selection criteria: an empty range means no restriction.', f: { bad: { trips: 1, rows: 100000, bpr: 40 }, good: { trips: 1, rows: 9000, bpr: 40 } }, q: Q('Where should rows be filtered?', ['As early as possible, in the WHERE clause', 'After the output', 'In the SAP GUI', 'In a second program'], 0, 'Early filtering reduces all following work.') },
  { n: 'Sum in ABAP or in SQL', bad: `SELECT FROM zsales
  FIELDS region, amount
  WHERE sales_year = @lv_year
  INTO TABLE @DATA(lt_sales).

LOOP AT lt_sales INTO DATA(ls_sales).
  " COLLECT-like summing per region
  READ TABLE lt_sum ASSIGNING FIELD-SYMBOL(<ls_sum>)
    WITH TABLE KEY region = ls_sales-region.
  IF sy-subrc <> 0.
    INSERT VALUE #( region = ls_sales-region )
      INTO TABLE lt_sum ASSIGNING <ls_sum>.
  ENDIF.
  <ls_sum>-total = <ls_sum>-total + ls_sales-amount.
ENDLOOP.`, good: `SELECT FROM zsales
  FIELDS region,
         SUM( amount ) AS total
  WHERE sales_year = @lv_year
  GROUP BY region
  INTO TABLE @DATA(lt_sum).`, prob: 'All rows travel to ABAP only to be reduced to a few totals.', why: 'HANA groups and adds up in parallel. Only one row per region is returned. If there are several currencies, add the currency to FIELDS and GROUP BY.', rel: 'Aggregates and GROUP BY are available in all ABAP SQL releases.', f: { bad: { trips: 1, rows: 9000, bpr: 24 }, good: { trips: 1, rows: 4, bpr: 26 } }, q: Q('Which columns must be in GROUP BY?', ['All columns of the table', 'The non-aggregated columns in the field list', 'Only the amount', 'None'], 1, 'Every selected column without an aggregate function must be grouped.') },
  { n: 'Single rows or array operation', bad: `LOOP AT lt_log INTO DATA(ls_log).
  INSERT zlog FROM @ls_log.
ENDLOOP.
COMMIT WORK.`, good: `IF lt_log IS NOT INITIAL.
  INSERT zlog FROM TABLE @lt_log.
  COMMIT WORK.
ENDIF.`, prob: 'Each row is its own database call. The same happens with single updates and with repeated reads of identical data.', why: 'The rows are sent in packages by one array operation. Fewer round trips, and HANA can write them to delta storage together.', rel: 'A duplicate key causes a runtime error. Use ACCEPTING DUPLICATE KEYS and check sy-subrc if duplicates are possible.', f: { bad: { trips: 2000, rows: 2000, bpr: 100, up: true }, good: { trips: 1, rows: 2000, bpr: 100, up: true } }, q: Q('What does INSERT ... FROM TABLE mainly reduce?', ['The number of columns', 'The number of round trips', 'The size of the redo log to zero', 'The number of users'], 1, 'Many rows are sent with one statement.') },
  { n: 'Choosing an internal table', tab: true, bad: `DATA lt_customers TYPE STANDARD TABLE OF ty_customer
                  WITH EMPTY KEY.

LOOP AT lt_orders INTO DATA(ls_order).
  READ TABLE lt_customers INTO DATA(ls_customer)
    WITH KEY customer_id = ls_order-customer_id.
ENDLOOP.`, good: `DATA lt_customers TYPE HASHED TABLE OF ty_customer
                  WITH UNIQUE KEY customer_id.

LOOP AT lt_orders INTO DATA(ls_order).
  READ TABLE lt_customers INTO DATA(ls_customer)
    WITH TABLE KEY customer_id = ls_order-customer_id.
ENDLOOP.`, prob: 'A standard table is searched from the top. On average half of the table is compared for each read.', why: 'A hashed table calculates the position from the key. Choose a sorted table for ranges, partial keys or sorted loops. Choose a standard table for small tables and index access.', rel: 'Secondary table keys (from 7.02) add a second access path to a table.', q: Q('You often loop over all entries of one customer, using part of the key. Which type fits best?', ['Hashed table', 'Sorted table with the customer first in the key', 'Standard table without a key', 'A database table'], 1, 'Sorted tables support partial keys from the left. Hashed tables need the full key.') }
];
CASES[2].bad = CASES[2].bad.replace('<> @lv_year', '<> lv_year');
LABS[14] = [{
  title: 'Coding laboratory', tall: true, build(c, dock) {
    c.view([0, 5.6, 12.6], [0, 1.2, 0]); c.root.add(c.slab(4.6, 4, 0x231f4a, { at: [-4.4, 0, 0], edge: COL.app }), c.slab(4.6, 4, COL.base, { at: [4.4, 0, 0], edge: COL.db }));
    c.node('app', c.rack(COL.app, { at: [-5.2, 0, 0], h: 2.3, units: 6 }), { label: 'ABAP server', color: COL.app, title: 'ABAP application server', body: 'Runs the program and holds the internal tables.' }); const itab = new THREE.Group(), slots = []; for (let i = 0; i < 24; i++) { const b = c.block(.3, .2, .5, 0x3d4f7a, { r: .02, at: [-3.7 + (i % 4) * .36, .12 + Math.floor(i / 4) * .25, 0] }); slots.push(b); itab.add(b); } c.node('itab', itab, { label: 'Internal table', color: COL.app, title: 'Internal table', body: 'ABAP memory for the result.' });
    const tb = new THREE.Group(); for (let i = 0; i < 6; i++) for (let j = 0; j < 5; j++) tb.add(c.block(.3, .26, 1.4, i % 2 ? 0x2fa8c9 : COL.mem, { r: .03, at: [4.9 + i * .33, .15 + j * .31, 0] })); c.node('tab', tb, { label: 'Tables in HANA', color: COL.mem, title: 'Tables in HANA', body: 'Column store.' }); c.node('eng', c.cpu(1, { at: [3.4, 0, 0] }), { label: 'SQL engine', color: COL.sql, title: 'SQL engine', body: 'Executes the statement.' });
    let k = 0, v = 'bad', n = 10000; const st = { t: ui.stat('round trips', '', 'sql'), r: ui.stat('rows transferred', '', 'net'), b: ui.stat('estimated volume', '', 'net') }, body = h('div'), msg = h('p.result', { 'aria-live': 'polite' }), slot = h('div'), qz = h('div');
    const fill = q => slots.forEach((b, i) => { const on = i < q; b.material.color.setHex(on ? COL.net : 0x3d4f7a); b.material.emissive.setHex(on ? COL.net : 0x3d4f7a); });
    const run = which => {
      v = which; vs.set(v); c.finish(); c.clear(); fill(0); c.stage.setPlaying(true); const C = CASES[k];
      if (C.tab) { const steps = v === 'bad' ? 14 : 1; c.glow('itab'); fill(0); for (let i = 0; i < steps; i++) c.tween({ dur: .16, delay: i * .16, update: q => { const s = v === 'bad' ? i : 13; if (q > 0) { slots.forEach((b, j) => { const col = j === s ? (s === 13 ? COL.net : COL.cpu) : 0x3d4f7a; b.material.color.setHex(col); b.material.emissive.setHex(col); }); c.stage.dirty = true; } } }); msg.innerHTML = v === 'bad' ? '<b>Linear search.</b> Entries are compared one after the other until the customer is found.' : '<b>Hashed access.</b> The key leads directly to the entry.'; return; }
      const f = C.f[v], tr = Math.min(f.trips, 9), big = f.rows * f.bpr, num = f.trips > 1 ? 1 : Math.round(clamp(Math.log10(big) * 6 - 12, 2, 26)); st.t.set(fmt(f.trips)); st.r.set(fmt(f.rows)); st.b.set(bytes(big)); c.glow('app', 'eng', 'tab');
      for (let i = 0; i < tr; i++) { const d = i * .62; if (f.up) c.send('app', 'eng', { n: f.trips > 1 ? 1 : 10, delay: d, dur: f.trips > 1 ? .6 : 1.8, spread: f.trips > 1 ? 0 : .15 }); else { c.send('app', 'eng', { n: 1, color: COL.sql, delay: d, dur: .55, lift: 1.6 }); c.send('eng', 'itab', { n: num, delay: d + .5, dur: f.trips > 1 ? .55 : 2, lift: .9, spread: num > 6 ? .22 : 0, done: () => fill(f.trips > 1 ? (i + 1) * 2 : Math.round(clamp(Math.log10(big) * 5 - 9, 2, 24))) }); } }
      msg.innerHTML = f.trips > 1 ? `<b>${fmt(f.trips)} round trips.</b> The animation shows only the first ${tr}.` : `<b>One round trip.</b> ${f.up ? 'All rows are sent together' : fmt(f.rows) + ' rows come back'}.`;
    };
    const vs = ui.seg('Version', [['bad', 'Play inefficient version'], ['good', 'Play improved version']], 'bad', run);
    const show = i => {
      k = i; const C = CASES[i]; cs.set(i); st.t.style.display = st.r.style.display = st.b.style.display = C.tab ? 'none' : ''; slot.replaceChildren(); if (C.tab) { const b = ui.bars([['', 1, '']]), p = () => b.set([['Standard table', n / 2, fmt(n / 2), 'bad'], ['Sorted table', Math.ceil(Math.log2(n)), 'about ' + Math.ceil(Math.log2(n)), 'cpu'], ['Hashed table', 1, 'about 1', 'net']]); p(); slot.append(h('h4', 'Average comparisons per key read (calculated)'), ui.slider('Entries in the table', 1, 6, 4, x => 10 ** x, x => { n = x; p(); }, fmt), b); }
      body.replaceChildren(h('div.split', h('div', codeBlock(C.bad, 'Inefficient', 'bad'), h('p.result.no', { html: '<b>Problem.</b> ' + C.prob })), h('div', codeBlock(C.good, 'Improved', 'good'), h('p.result.yes', { html: '<b>Why it is better.</b> ' + C.why }))), ui.note('<b>Release and usage.</b> ' + C.rel)); qz.replaceChildren(h('h4', 'Quick check'), quizCard(C.q)); run('bad');
    };
    const cs = ui.seg('Comparison', CASES.map((x, i) => [i, x.n]), 0, i => show(+i));
    dock.append(cs, ui.row(vs, st.t, st.r, st.b), msg, slot, body, qz, ui.note('Round trips and volumes are <b>calculated from sample sizes</b>, not measured.')); show(0);
  }
}];
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
