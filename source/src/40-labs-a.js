/* ============================================================
   MODULE 4: INTERACTIVE LABS, TOPICS 1 TO 7
   A lab builds its scene in ctx and its controls in dock.
   ============================================================ */
const LABS = {}; // topic id -> [{title, build, tall}]
const EMP = [[101, 'Arun', 'IT', 40000], [102, 'Priya', 'HR', 35000], [103, 'Karthik', 'IT', 45000], [104, 'Divya', 'Finance', 50000], [105, 'Rahul', 'HR', 38000]];
const EMPH = ['Employee ID', 'Name', 'Department', 'Salary'];
const COLC = [0x4f7fd9, 0x2fa8c9, 0x7f74e0, 0x35b48a]; // one tint per employee column
const CONCEPT = 'Conceptual teaching model. Counts and volumes are illustrative or calculated, never measured.';

/* ---------- Landing hero: compute board with memory, columns, CPUs and persistence ---------- */
function heroScene(c) {
  const g = new THREE.Group(); c.root.add(g);
  g.add(c.slab(10.5, 7, 0x16243f, { edge: COL.db }));
  for (const [x, z] of [[-1.3, 1.5], [1.3, 1.5]]) g.add(c.cpu(1.05, { at: [x, 0, z] }));
  for (let i = 0; i < 6; i++) g.add(c.dimm({ at: [-4.6 + i * .36, 0, 1.5], len: 2.7, chips: 6 }), c.dimm({ at: [2.85 + i * .36, 0, 1.5], len: 2.7, chips: 6 }));
  const cols = []; for (let x = 0; x < 9; x++) { const n = 3 + ((x * 5 + 2) % 6); for (let y = 0; y < n; y++) { const b = c.block(.78, .3, .95, x % 3 === 1 ? 0x2a6fdb : COL.mem, { emi: .12, r: .04, at: [-4 + x, .2 + y * .37, -1.35] }); b.userData.y = b.position.y; b.userData.k = x * .6 + y * .1; cols.push(b); g.add(b); } }
  const app = c.rack(COL.app, { h: 3.3, units: 8, at: [-8, 0, 1] }); g.add(app);
  for (const z of [-1.4, .2]) g.add(c.disk({ at: [7.4, 0, z], n: 3, r: .72 }));
  c.nodes.set('app', { a: V(-7.4, 2, 1.2), obj: app }); c.nodes.set('col', { a: V(-1, 1.8, -.8), obj: app }); c.nodes.set('dsk', { a: V(7, .9, -.4), obj: app }); c.nodes.set('cpu', { a: V(1.2, .5, 1.5), obj: app });
  c.stream('app', 'col', { n: 7, dur: 4, lift: 1.6 }); c.stream('col', 'cpu', { n: 4, dur: 2.6, color: COL.sql, lift: 1.4 }); c.stream('col', 'dsk', { n: 3, dur: 4.6, color: COL.sto, lift: 1.5 });
  c.nodes.clear(); let t = 0; c.frames.push(dt => { t += dt; c.root.rotation.y = Math.sin(t * .22) * .1; cols.forEach(b => { const s = Math.max(0, Math.sin(t * 1.1 - b.userData.k)); b.material.emissiveIntensity = .08 + s * s * s * .5; }); });
  c.view([10.5, 8, 15.5], [0, .9, 0]);
}

/* ---------- Topic 1: the same query on two kinds of database ---------- */
LABS[1] = [{
  title: 'One query, two databases', build(c, dock) {
    c.view([0, 9.2, 15.5], [0, .7, .2]); let warm = false; const ln = { t: -3.3, h: 3.1 };
    for (const k of ['t', 'h']) {
      const z = ln[k], H = k === 'h'; c.root.add(c.slab(15.6, 4, COL.base, { at: [0, 0, z], edge: H ? COL.db : COL.sto }));
      c.label(H ? 'SAP HANA: in-memory' : 'Traditional: disk-oriented', V(H ? -5.6 : -.9, .1, z + 2), { cls: 'ttl', color: H ? COL.db : COL.sto });
      c.node(k + 'q', c.monitor(COL.app, { w: 1.6, h: 1, at: [-6.2, 0, z - .3] }), { label: 'Application', color: COL.app, title: 'Application', body: 'Sends the same SQL query to both databases and waits for the result.' });
      const cg = c.group(H ? [c.cpu(.75, { at: [-2.9, 0, z - .8] }), c.cpu(.75, { at: [-1.5, 0, z - .8] }), c.cpu(.75, { at: [-2.9, 0, z + .5] }), c.cpu(.75, { at: [-1.5, 0, z + .5] })] : [c.cpu(1.05, { at: [-2.2, 0, z - .1] })]);
      c.node(k + 'c', cg, { label: H ? 'CPU cores in parallel' : 'CPU', color: COL.cpu, title: 'CPU processing', body: H ? 'Several cores scan parts of the columns at the same time.' : 'Filters rows and adds up values. Modern traditional databases can also use several cores.' });
      const m = new THREE.Group(); for (let i = 0; i < (H ? 8 : 3); i++) m.add(c.dimm({ at: [(H ? .75 : 1.4) + i * .36, 0, z - .1], len: 2.2 }));
      c.node(k + 'm', m, { label: H ? 'Columns in memory' : 'Buffer cache (memory)', color: COL.mem, title: H ? 'Column store in memory' : 'Buffer cache', body: H ? 'The working data lives here in compressed columns.' : 'A limited memory area that keeps recently used disk pages. If the page is here, no disk read is needed.' });
      const d = c.group([0, 1].map(i => c.disk({ at: [5.4 + i * 1.6, 0, z - .1], n: H ? 1 : 3, r: .7 })));
      c.node(k + 'd', d, { label: H ? 'Disk: savepoints and logs' : 'Disk: data pages', color: COL.sto, title: 'Disk storage', body: H ? 'Used for durability: redo log and savepoints. Not needed to answer a query on loaded data.' : 'The main home of the data. Pages are read into the buffer cache when a query needs them.' });
    }
    const st = [ui.stat('disk page reads, traditional', '0', 'sto'), ui.stat('disk page reads, HANA', '0', 'db')];
    const steps = () => [
      { t: 'The same query reaches both databases', d: 'The application asks for total sales by region. Neither database knows the answer yet.', act() { st.forEach(s => s.set('0')); c.glow('tq', 'hq'); c.send('tq', 'tc', { color: COL.sql, text: 'SQL' }); c.send('hq', 'hc', { color: COL.sql, text: 'SQL' }); } },
      { t: 'Where is the data?', d: warm ? 'The traditional database finds the pages in its buffer cache, because someone read them recently. HANA finds the needed columns in memory.' : 'The traditional database checks its buffer cache, but the pages are not there. HANA finds the needed columns in memory.', act() { c.glow('tm', 'hm'); c.send('tc', 'tm', { n: 2, color: COL.cpu }); c.send('hc', 'hm', { n: 4, color: COL.cpu }); } },
      warm ? { t: 'No disk access on either side', d: 'With a warm cache the traditional database also works from memory. Its pages still contain complete rows, so unneeded fields are read too.', act() { c.glow('tm', 'tc', 'hm', 'hc'); c.send('tm', 'tc', { n: 9, color: COL.mem, dur: 2 }); c.send('hm', 'hc', { n: 5, color: COL.mem }); } }
        : { t: 'Disk access against memory access', d: 'The traditional database loads pages from disk into its cache first. HANA\'s cores already scan the two columns they need.', act() { c.glow('td', 'tm', 'hm', 'hc'); st[0].set('12'); c.send('td', 'tm', { n: 12, color: COL.sto, dur: 3.2, text: 'pages' }); c.send('hm', 'hc', { n: 5, color: COL.mem }); } },
      { t: 'CPU processing', d: 'Both databases filter and add up. HANA reads compressed column values and divides the work between cores. The other side works through rows.', act() { c.glow('tc', 'hc'); if (!warm) c.send('tm', 'tc', { n: 9, color: COL.mem, dur: 2 }); c.send('hm', 'hc', { n: 6, color: COL.mem }); } },
      { t: 'The result returns', d: 'Both return the same four totals. In this example HANA had less data to move. Real speed also depends on workload, query design and system resources.', act() { c.glow('tq', 'hq'); c.send('tc', 'tq', { n: 2, delay: warm ? .2 : .8, text: 'result' }); c.send('hc', 'hq', { n: 2, text: 'result' }); } },
      { t: 'And the disk in HANA?', d: 'It is still essential. Commits write the redo log, and savepoints write changed pages. After a restart HANA rebuilds memory from here.', act() { c.glow('hd', 'hm'); c.send('hm', 'hd', { n: 4, color: COL.sto, text: 'log, savepoint' }); } }
    ];
    const sp = ui.stepper(c, steps(), () => { c.clear(); st.forEach(s => s.set('0')); }, { title: 'Total sales by region', intro: 'Follow one query through both designs. Then switch the cache state and compare again.' });
    dock.append(sp, ui.row(ui.seg('Cache state', [['cold', 'Traditional cache is cold'], ['warm', 'Traditional cache is warm']], 'cold', v => { warm = v === 'warm'; sp.set(steps()); }), ...st), codeBlock(`SELECT FROM zsales\n  FIELDS region, SUM( amount ) AS total\n  GROUP BY region\n  INTO TABLE @DATA(lt_totals).`), ui.note(CONCEPT));
  }
}];

/* ---------- Topic 2: architecture explorer ---------- */
LABS[2] = [{
  title: 'Architecture explorer', build(c, dock) {
    c.view([1.2, 13.2, 16], [-.6, 1.3, 0]); c.head = 92;
    c.root.add(c.slab(15.4, 10.4, COL.base, { at: [2.6, 0, -.6] })); c.label('SAP HANA system', V(-3.4, .1, 4.6), { cls: 'ttl', color: COL.db });
    const N = (id, o, x) => c.node(id, o, x);
    N('user', c.user(COL.text, { at: [-10.6, 0, 2] }), { label: 'User', color: COL.text, title: 'User', body: 'Works in SAP Fiori or SAP GUI. Never talks to HANA directly in a typical ABAP system.', talks: 'ABAP application server' });
    N('app', c.rack(COL.app, { h: 3, at: [-7.4, 0, .8] }), { label: 'ABAP application server', color: COL.app, title: 'ABAP application server', body: 'Runs business logic and sends SQL to HANA through its database interface.', talks: 'User, index server' });
    const shell = c.block(7.6, 4.6, 5.2, COL.db, { op: .1, r: .15, at: [1.1, 2.35, .6] }); const sh = c.group(shell);
    const ix = N('index', sh, { label: 'Index server', color: COL.db, ghost: true, title: 'Index server', role: 'Holds the data in memory and processes all SQL.', body: 'The main HANA process. The blocks inside it, from SQL processing to persistence, are parts of this server.', talks: 'All other components', cls: 'ttl', lp: [1.1, -.1, 3.3] });
    N('sql', c.group(c.block(2.5, 1, 1.5, COL.sql, { at: [-.9, 3.4, 1] }), c.cpu(.6, { at: [-.9, 3.9, 1] })), { label: 'SQL processing engine', color: COL.sql, title: 'SQL processing engine', role: 'Parses, optimises and executes SQL statements.', body: 'Checks syntax and privileges, looks for a ready plan in the SQL plan cache, otherwise creates one, then runs it on several cores.', talks: 'Transaction management, storage components, compile server' });
    N('txn', c.group(c.block(2.5, 1, 1.5, 0x5b7cf5, { at: [-.9, 1.1, 1] }), [0, 1, 2].map(i => c.block(.5, .16, .9, COL.net, { emi: .3, at: [-1.6 + i * .7, 1.7, 1] }))), { label: 'Transaction management', color: 0x5b7cf5, title: 'Transaction management', role: 'Guarantees consistent, isolated transactions.', body: 'Assigns snapshots for reading (MVCC), manages locks, and coordinates commit and rollback.', talks: 'SQL engine, storage components, persistence layer' });
    const cs = new THREE.Group(); for (let x = 0; x < 5; x++) for (let y = 0; y < 3 + x % 2; y++) cs.add(c.block(.42, .3, 1.1, COL.mem, { r: .03, at: [2 + x * .52, 2.75 + y * .36, .9] })); for (let y = 0; y < 3; y++) cs.add(c.block(2.5, .24, 1.1, 0x4aa3d9, { r: .03, at: [3.04, .85 + y * .34, .9] }));
    N('store', cs, { label: 'Storage components', color: COL.mem, title: 'Storage components: column and row store', role: 'Keep tables in memory.', body: 'Top: the column store with main and delta parts. Bottom: the row store for special cases.', talks: 'SQL engine, transaction management, persistence layer' });
    N('pers', c.group(c.block(3.4, .5, 2.2, 0x40567f, { at: [8, .25, .8] }), c.disk({ at: [7.2, .5, .8], r: .62, n: 3 }), c.disk({ at: [8.8, .5, .8], r: .62, n: 2, color: 0xb9c6dc })), { label: 'Persistence layer', color: COL.sto, title: 'Persistence layer', role: 'Makes data durable on disk.', body: 'Left: data volume, filled by savepoints. Right: log volume, written at commit. After a crash HANA loads the last savepoint and replays the log.', talks: 'Transaction management, storage components' });
    N('name', c.rack(0x5aa0ff, { w: 1.7, h: 1.9, units: 4, at: [-3.4, 0, -4.4] }), { label: 'Name server', color: 0x5aa0ff, title: 'Name server', role: 'Owns the topology of the HANA system.', body: 'Knows hosts, services and tenant databases. In HANA 2.0 it runs in the system database.', talks: 'Index server and other services' });
    N('prep', c.rack(0x4fd6a2, { w: 1.7, h: 1.9, units: 4, at: [2.4, 0, -4.4] }), { label: 'Preprocessor server', color: 0x4fd6a2, title: 'Preprocessor server', role: 'Analyses text for search.', body: 'Splits documents into words, detects language and extracts information. Keeps no data.', talks: 'Index server' });
    N('comp', c.rack(COL.cpu, { w: 1.7, h: 1.9, units: 4, at: [7.6, 0, -4.4] }), { label: 'Compile server', color: COL.cpu, title: 'Compile server', role: 'Compiles stored procedures and programs.', body: 'Translates SQLScript procedures into executable form. Keeps no business data.', talks: 'Index server (SQL engine)' });
    const inner = ['sql', 'txn', 'store'];
    const setView = v => { const o = v === 'over'; inner.forEach(i => c.nodes.get(i).obj.visible = !o); ix.ghost = !o; shell.material.userData.op = o ? .96 : .1; shell.castShadow = o; c.look(ix); c.stage.select(null); };
    const F = (from, to, t, d, o = {}) => ({ t, d, act() { c.glow(from, to); c.send(from, to, { n: 4, ...o }); } });
    const flows = {
      read: ['Read request', [F('user', 'app', 'User to application server', 'The user opens an employee list. The browser sends a request to the ABAP server.', { color: COL.app }), F('app', 'index', 'SQL request to the index server', 'The database interface translates ABAP SQL and sends it over the network.', { color: COL.sql, text: 'SELECT' }), F('index', 'sql', 'SQL processing', 'The engine parses the statement, checks privileges and finds or creates an execution plan.', { color: COL.sql, lift: .4 }), F('sql', 'txn', 'Which version may I see?', 'Transaction management assigns a consistent snapshot, so parallel changes do not disturb the query.', { lift: .3 }), F('sql', 'store', 'Storage access', 'The needed columns are scanned in memory, in main and delta storage.', { color: COL.mem, lift: .5 }), F('store', 'sql', 'Result is built', 'Matching values are combined into result rows.', { color: COL.mem, lift: .5 }), F('index', 'app', 'Result to the application server', 'Only the result rows cross the network.', { text: 'result' }), F('app', 'user', 'Answer on the screen', 'ABAP applies its rules and returns the list to the user.', { color: COL.app })]],
      write: ['Write and commit', [F('app', 'index', 'INSERT arrives', 'ABAP sends an <code>INSERT</code> for a new employee.', { color: COL.sql, text: 'INSERT' }), F('sql', 'txn', 'Transaction starts', 'The change belongs to one transaction and is still invisible to others.', { lift: .3 }), F('txn', 'store', 'Record goes to delta storage', 'The new row is added to the write-optimised delta in memory.', { color: COL.mem, lift: .4 }), F('txn', 'pers', 'COMMIT writes the redo log', 'The log entry must be on disk before success is reported.', { color: COL.sto, text: 'redo log' }), F('index', 'app', 'Commit confirmed', 'Now the change is durable and visible to other users.', { text: 'OK' }), F('store', 'pers', 'Later: savepoint', 'Every five minutes by default, changed pages are written to the data volume.', { color: COL.sto, n: 8, text: 'savepoint' })]],
      index: ['Index server', [F('app', 'index', 'Session and request', 'The index server accepts the connection, authenticates it and receives the statement.', { color: COL.sql }), F('index', 'app', 'Response', 'It coordinates its inner parts and returns the result.', {})]],
      name: ['Name server', [F('index', 'name', 'Services register', 'At startup services report to the name server.', { color: 0x5aa0ff }), F('name', 'index', 'Topology information', 'It tells services which hosts, services and tenants exist. Table locations are kept in the tenant\'s catalog.', { color: 0x5aa0ff, text: 'topology' })]],
      prep: ['Preprocessor server', [F('index', 'prep', 'Text is handed over', 'A document column with a full-text index receives a new text.', { text: 'document' }), F('prep', 'index', 'Tokens come back', 'Words, language and extracted information return and are stored by the index server.', { text: 'tokens' })]],
      comp: ['Compile server', [F('app', 'index', 'A procedure is created', 'For example when an AMDP method is used for the first time.', { color: COL.sql, text: 'CREATE PROCEDURE' }), F('sql', 'comp', 'Compilation', 'The SQL engine passes the procedure to the compile server.', { color: COL.cpu }), F('comp', 'sql', 'Executable form returns', 'Later calls reuse the compiled result.', { color: COL.cpu })]],
      pers: ['Persistence layer', [F('txn', 'pers', 'Commit', 'Redo log entries are written to the log volume.', { color: COL.sto, text: 'redo log' }), F('store', 'pers', 'Savepoint', 'Changed pages are written to the data volume.', { color: COL.sto, n: 8, text: 'pages' }), F('pers', 'store', 'Restart', 'HANA loads the last savepoint and replays newer log entries.', { color: COL.net, n: 8, text: 'recovery' })]],
      sql: ['SQL processing engine', [F('index', 'sql', 'Statement arrives', 'Parse, check, then look in the plan cache.', { color: COL.sql, lift: .4 }), F('sql', 'store', 'Plan is executed', 'Operators such as scan, join and aggregation run in parallel.', { color: COL.sql, lift: .5 })]],
      txn: ['Transaction management', [F('sql', 'txn', 'Snapshot requested', 'Each statement or transaction reads a consistent state.', { lift: .3 }), F('txn', 'store', 'Version check', 'Rows that are not visible in the snapshot are ignored.', { lift: .4 }), F('txn', 'pers', 'Commit', 'The commit is recorded in the redo log.', { color: COL.sto })]],
      store: ['Storage components', [F('store', 'sql', 'Read', 'Column values are delivered from memory.', { color: COL.mem, lift: .5 }), F('txn', 'store', 'Write', 'Changes are added to delta storage.', { color: COL.mem, lift: .4 }), F('store', 'pers', 'Persist', 'Savepoints copy changed pages to disk.', { color: COL.sto })]]
    };
    const vseg = ui.seg('Level of detail', [['over', 'Overview'], ['det', 'Detailed view']], 'det', v => { setView(v); });
    const pick = h('select', { 'aria-label': 'Request flow', onchange: e => load(e.target.value) }, Object.entries(flows).map(([k, v]) => h('option', { value: k }, (k === 'read' || k === 'write' ? 'Flow: ' : 'Component: ') + v[0])));
    const sp = ui.stepper(c, flows.read[1], () => c.clear(), { title: 'Read request', intro: 'Follow a request from the user to HANA and back, or select a component to see its own flow.' });
    const load = k => { vseg.set('det'); setView('det'); pick.value = k; sp.set(flows[k][1], { title: flows[k][0], intro: 'Press Next step or Play all to see how it communicates.' }); };
    c.cardAction = id => flows[id] ? ['Show its request flow', () => { load(id); sp.go(0); }] : null;
    dock.append(ui.row(vseg, h('label.sel', 'Flow', pick)), sp, ui.note('<b>Conceptual teaching model, not an exact deployment diagram.</b> SQL processing, transaction management, storage and persistence are parts of the index server. Placement and architecture vary by SAP HANA version and deployment type.'));
  }
}];

/* ---------- Topic 3: row and column layouts ---------- */
LABS[3] = [{
  title: 'Rearrange the table', build(c, dock) {
    c.view([1.2, 5.4, 13.2], [0, 2.25, 0]); c.extra = [[0, 5.3, 0], [-4.9, 2, 0]]; let mode = 'row'; c.root.add(c.slab(11.6, 3.4));
    const cells = [], plates = []; EMP.forEach((r, i) => r.forEach((v, j) => { const b = c.cell(j === 3 ? fmt(v) : v, COLC[j], { w: 1.5, h: .58, d: .55 }); b.r = i; b.c = j; c.root.add(b); cells.push(b); }));
    for (let i = 0; i < 5; i++) { const p = c.block(1, .72, .3, 0x27406f, { op: .45, r: .05 }); c.root.add(p); plates.push(p); p.lab = c.label('', V(0, 0, 0), { cls: 'left' }); }
    const pos = (r, k) => mode === 'row' ? V((k - 1.5) * 1.54 + .7, 4.25 - r * .86, 0) : V((r - 2) * 1.54 + .8, 4.05 - k * 1.05, 0);
    const lay = anim => {
      cells.forEach((b, i) => { const q = pos(b.r, b.c); if (!anim) { b.position.copy(q); return; } const f = b.position.clone(); c.tween({ dur: 1, delay: (mode === 'row' ? b.r : b.c) * .16 + i * .008, update: k => { const e = ease(k); b.position.lerpVectors(f, q, e); b.position.z = Math.sin(e * Math.PI) * 1.3; } }); });
      plates.forEach((p, i) => { const R = mode === 'row', on = R || i < 4; p.visible = on; p.lab.on = on; if (!on) return; p.scale.set(R ? 6.35 : 7.9, 1, 1); p.position.set(R ? .7 : .8, R ? 4.25 - i * .86 : 4.05 - i * 1.05, -.36); p.lab.pos = V(R ? -3.35 : -4.1, p.position.y - .05, 0); p.lab.el.textContent = R ? `Record ${EMP[i][0]}` : EMPH[i]; });
      c.stage.dirty = true;
    };
    const paint = f => cells.forEach(b => { const s = f ? f(b) : 1; const m = b.body.material; m.emissiveIntensity = s === 2 ? .6 : .06; m.opacity = s ? 1 : .2; if (m.transparent === !!s) { m.transparent = !s; m.needsUpdate = true; } b.txt.material.opacity = s ? 1 : .35; });
    lay(false); const out = h('div.result'), code = h('div');
    const s1 = ui.stat('cells read', '0', 'mem'), s2 = ui.stat('cells needed', '0', 'net'), s3 = ui.stat('separate memory areas', '0', 'cpu'); let op = 'agg';
    const ops = {
      agg: { n: 'Salary per department', sql: `SELECT FROM zemployee\n  FIELDS department, SUM( salary ) AS total\n  GROUP BY department\n  INTO TABLE @DATA(lt_totals).`, need: b => b.c >= 2, read: b => mode === 'row' || b.c >= 2, areas: () => mode === 'row' ? 5 : 2, res: () => mode === 'row' ? 'IDs and names lie between the needed values, so the scan passes all 20 cells.' : 'Only the department and salary columns are scanned: 10 cells in two continuous areas.', tail: ' Result: IT 85,000, HR 73,000, Finance 50,000.' },
      one: { n: 'Read employee 103', sql: `SELECT SINGLE FROM zemployee\n  FIELDS employee_id, name, department, salary\n  WHERE employee_id = '103'\n  INTO @DATA(ls_employee).`, need: b => b.r === 2, read: b => b.r === 2, areas: () => mode === 'row' ? 1 : 4, res: () => mode === 'row' ? 'The whole record lies in one place: one jump, four cells.' : 'The four values lie in four columns and are put back together (tuple reconstruction).', tail: ' The step of finding the record is left out here.' },
      ins: { n: 'Insert a record', sql: `INSERT zemployee FROM @( VALUE #(\n  employee_id = '106' name = 'Meena'\n  department = 'IT' salary = 42000 ) ).`, need: b => false, read: b => false, areas: () => mode === 'row' ? 1 : 4, res: () => mode === 'row' ? 'The new record is appended in one place.' : 'Each column gets one value, so four places are written. HANA makes this cheap by writing to delta storage first (next topic).', tail: '' }
    };
    const run = () => { c.finish(); const o = ops[op]; code.replaceChildren(codeBlock(o.sql)); paint(b => o.need(b) ? 2 : o.read(b) ? 1 : op === 'ins' ? 1 : 0); s1.set(String(cells.filter(o.read).length)); s2.set(String(cells.filter(o.need).length)); s3.set(String(o.areas())); out.innerHTML = `<b>${o.n}, ${mode} store.</b> ${o.res()}${o.tail}`; const beam = c.block(.12, mode === 'row' ? 4.6 : 4, .9, COL.net, { op: .5, emi: .8 }); if (op === 'agg') { c.dyn.add(beam); c.tween({ dur: 1.7, update: k => beam.position.set(-3.2 + k * 7.6, 2.5, .2), done: () => c.remove(beam) }); } if (op === 'ins') { const R = mode === 'row'; [106, 'Meena', 'IT', '42,000'].forEach((v, j) => { const n = c.cell(v, COL.net, { w: 1.5, h: .58, d: .55 }); c.dyn.add(n); n.position.set(6.6, 5.4, 1); c.move(n, R ? [(j - 1.5) * 1.54 + .7, 5.11, 0] : [5.4, 4.05 - j * 1.05, 0], .9, j * .12); }); } };
    const set = v => { c.finish(); c.clear(); mode = v; paint(); lay(true); s1.set('0'); s2.set('0'); s3.set('0'); out.innerHTML = v === 'row' ? '<b>Row store.</b> Each complete record is stored together, one after the other.' : '<b>Column store.</b> All IDs, then all names, all departments and all salaries.'; };
    dock.append(ui.row(ui.seg('Storage layout', [['row', 'Row store'], ['col', 'Column store']], 'row', set)), ui.row(...Object.entries(ops).map(([k, o]) => ui.btn(o.n, () => { c.clear(); op = k; run(); }))), h('div.row', s1, s2, s3), out, code, ui.note('Counts refer to this five-row sample and show the principle. ' + CONCEPT)); set('row'); c.finish();
  }
}, {
  title: 'Dictionary encoding', build(c, dock) {
    c.view([0, 5, 13.4], [0, 2.1, 0]); c.extra = [[0, 4.6, 0]]; c.root.add(c.slab(12.4, 3.4)); const vals = EMP.map(e => e[2]), dic = ['Finance', 'HR', 'IT'], tint = { Finance: 0xc98a3a, HR: 0x7f74e0, IT: 0x2fa8c9 }; const y = i => 3.9 - i * .8;
    c.label('Original column', V(-4.2, 4.75, 0), { cls: 'ttl' }); c.label('Dictionary (sorted)', V(0, 4.75, 0), { cls: 'ttl' }); c.label('Value ID vector', V(4.2, 4.75, 0), { cls: 'ttl' });
    vals.forEach((v, i) => c.root.add(c.cell(v, tint[v], { w: 1.9, h: .62, at: [-4.2, y(i), 0] })));
    const D = dic.map((v, i) => { const g = c.group(c.cell(i, 0x33476e, { w: .6, h: .62, at: [-1.05, 0, 0] }), c.cell(v, tint[v], { w: 1.8, h: .62, at: [.25, 0, 0] })); g.position.set(0, y(i), 0); c.root.add(g); return g; });
    const I = vals.map((v, i) => { const g = c.cell(dic.indexOf(v), tint[v], { w: .7, h: .62, at: [4.2, y(i), 0] }); c.root.add(g); return g; });
    const show = (d, i) => { D.forEach((g, k) => g.visible = k < d); I.forEach((g, k) => g.visible = k < i); c.stage.dirty = true; }; const P = (a, b, o) => c.send(a, b, { n: 1, lift: .5, dur: .8, ...o });
    const sp = ui.stepper(c, [
      { t: 'The column as people see it', d: 'Five department names. "IT" and "HR" appear twice. In a real table they may appear millions of times.', act() { show(0, 0); } },
      { t: 'Collect each different value once', d: 'The dictionary holds only distinct values. In main storage it is sorted, and the position is the value ID.', act() { show(3, 0); dic.forEach((v, k) => P([-3.2, y(vals.indexOf(v)), 0], [-1.4, y(k), 0], { delay: k * .2, color: tint[v] })); } },
      { t: 'Replace each value by its ID', d: 'Three values need only 2 bits per row, because 2 bits can represent up to four IDs.', act() { show(3, 5); vals.forEach((v, k) => P([1.3, y(dic.indexOf(v)), 0], [3.8, y(k), 0], { delay: k * .15, color: tint[v] })); } },
      { t: 'Filtering compares numbers', d: 'For <code>WHERE department = \'IT\'</code> HANA looks up "IT" once (ID 2) and then compares small integers.', act() { show(3, 5); I.forEach((g, k) => { g.body.material.emissiveIntensity = vals[k] === 'IT' ? .8 : .03; }); } },
      { t: 'What about delta storage?', d: 'The delta uses an unsorted dictionary. New values are simply appended, which keeps inserts cheap. The delta merge builds the sorted version again.', act() { show(3, 5); } }
    ], () => { c.clear(); show(0, 0); I.forEach(g => g.body.material.emissiveIntensity = .06); }, { title: 'How a column becomes small numbers' });
    let rows = 1e6, dist = 200, len = 12; const bars = ui.bars([['', 1, '']]), res = h('p.result');
    const calc = () => { const bit = Math.max(1, Math.ceil(Math.log2(dist))), raw = rows * len, enc = rows * bit / 8 + dist * len; bars.set([['Plain text', raw, bytes(raw), 'sto'], ['Encoded', enc, bytes(enc), 'mem']]); res.innerHTML = `${fmt(dist)} distinct values need <b>${bit} bits</b> per row. Plain: ${fmt(rows)} x ${len} bytes. Encoded: ${fmt(rows)} x ${bit} bits plus the dictionary.`; }; calc();
    dock.append(sp, h('h4', 'Size calculator'), ui.row(ui.slider('Rows', 3, 8, 6, v => 10 ** v, v => { rows = v; calc(); }, fmt), ui.slider('Distinct values', 1, 16, 8, v => v === 8 ? 200 : 2 ** v, v => { dist = v; calc(); }, fmt), ui.slider('Text length', 2, 40, 12, v => v, v => { len = v; calc(); }, v => v + ' bytes')), bars, res, ui.note('Simplified calculation: dictionary plus bit-packed IDs. Real HANA adds further compression and management data.')); show(0, 0);
  }
}];

/* ---------- Topic 4: delta merge simulator ---------- */
LABS[4] = [{
  title: 'Delta merge simulator', build(c, dock) {
    c.view([.6, 6.4, 13.6], [0, 1.6, 0]); c.extra = [[0, 3.6, 0]]; c.root.add(c.slab(6.2, 4, COL.base, { at: [-3.4, 0, 0], edge: COL.mem }), c.slab(5.8, 4, COL.base, { at: [3.5, 0, 0], edge: COL.sql }));
    const lm = c.label('Main storage: compressed, read-optimised', V(-3.4, .1, 1.95), { cls: 'ttl', color: COL.mem }), ld = c.label('Delta storage: write-optimised', V(3.5, .1, 1.95), { cls: 'ttl', color: COL.sql });
    const names = ['Meena', 'Vikram', 'Sara', 'Imran', 'Nisha', 'Joel', 'Anita', 'Dev', 'Farah', 'Kiran', 'Lakshmi', 'Omar'], dep = ['IT', 'HR', 'Finance']; let next, main, delta, busy, auto = false; const TH = 8, MAXM = 18;
    const mk = (rec, inMain) => { rec.b = [0, 1, 2, 3].map(j => { const b = c.block(1.05, inMain ? .15 : .24, .9, inMain ? COLC[j] : COL.sql, { r: .03, emi: .1 }); c.root.add(b); return b; }); return rec; };
    const P = { m: (i, j) => V(-5.1 + j * 1.14, .12 + i * .17, 0), d: (i, j) => V(1.75 + j * 1.18, .16 + i * .33, 0) };
    const log = h('ol.log', { 'aria-live': 'polite' }), say = (t, k = '') => { log.prepend(h('li' + (k ? '.' + k : ''), { html: t })); while (log.children.length > 7) log.lastChild.remove(); };
    const sm = ui.stat('rows in main', '5', 'mem'), sd = ui.stat('rows in delta', '0', 'sql'), si = ui.stat('outdated versions', '0', 'bad'), meter = h('div.meter', h('i'), h('span'));
    const paint = () => { sm.set(String(main.length)); sd.set(String(delta.length)); si.set(String([...main, ...delta].filter(r => r.old).length)); meter.firstChild.style.width = Math.min(100, delta.length / TH * 100) + '%'; meter.lastChild.textContent = `Delta fill for this demo: ${delta.length} of ${TH}`; [...main, ...delta].forEach(r => r.b.forEach(b => { if (r.old) { b.material.color.setHex(COL.bad); b.material.opacity = .4; if (!b.material.transparent) { b.material.transparent = true; b.material.needsUpdate = true; } } })); c.stage.dirty = true; };
    const reset = () => { c.finish(); [...(main || []), ...(delta || [])].forEach(r => r.b.forEach(b => c.remove(b))); busy = false; next = 106; main = EMP.map(([id, n, d, s]) => mk({ id, n, d, s }, true)); delta = []; main.forEach((r, i) => r.b.forEach((b, j) => b.position.copy(P.m(i, j)))); log.replaceChildren(); say('Main storage holds five employees. Delta storage is empty.'); paint(); };
    const add = r => { mk(r, false); const i = delta.push(r) - 1; r.b.forEach((b, j) => { b.position.set(8.5, 5, 1); c.move(b, P.d(i, j), .7, j * .07); }); };
    const full = () => delta.length >= 12 && (say('Delta storage is full in this demo. Run a merge first.', 'warn'), true);
    const check = () => { if (auto && delta.length >= TH && !busy) { say('The automatic check found a large delta and starts a merge.', 'ok'); c.after(.9, merge); } };
    const ins = () => { if (busy2() || full()) return; const k = next - 106; add({ id: next++, n: names[k % names.length], d: dep[k % 3], s: 36000 + (k * 3700) % 21000 }); const r = delta[delta.length - 1]; say(`<b>INSERT</b> ${r.id} ${r.n}, ${r.d}, ${fmt(r.s)} goes to delta storage.`); paint(); check(); };
    const busy2 = () => busy && (say('A merge is running. In HANA, new writes would go to a second delta. This demo waits until it has finished.', 'warn'), true);
    const upd = () => { if (busy2() || full()) return; const r = [...main, ...delta].find(x => !x.old); r.old = true; add({ id: r.id, n: r.n, d: r.d, s: r.s + 2000 }); say(`<b>UPDATE</b> salary of ${r.id} ${r.n}. The old version is marked as outdated, the new version is added to delta.`); paint(); check(); };
    const query = () => { if (busy2()) return; c.finish(); const all = [...main, ...delta].filter(r => !r.old), sum = all.reduce((a, r) => a + r.s, 0), bm = c.block(.1, 3.4, 1.6, COL.net, { op: .45, emi: .9 }); c.dyn.add(bm); c.tween({ dur: 2.2, update: k => bm.position.set(-6.2 + k * 12.4, 1.8, 0), done: () => c.remove(bm) }); const v = x => x.filter(r => !r.old).length; say(`<b>SELECT</b> reads ${v(main)} valid rows from main and ${v(delta)} from delta. Together: ${all.length} employees, salary total ${fmt(sum)}.`, 'ok'); };
    function merge() {
      if (busy) return; if (!delta.length) { say('Delta storage is empty. There is nothing to merge.', 'warn'); return; } c.finish(); busy = true; c.stage.setPlaying(true); lm.el.textContent = 'Main storage: new version is being built';
      say('<b>Merge, phase 1.</b> The current delta is closed for writing. HANA opens a second, empty delta for new changes.'); const gone = [...main, ...delta].filter(r => r.old), keep = [...main, ...delta].filter(r => !r.old).slice(-MAXM);
      const drop = [...main, ...delta].filter(r => !keep.includes(r)); drop.forEach(r => r.b.forEach(b => c.tween({ dur: .6, update: k => { b.scale.setScalar(1 - k * .98); } })));
      c.tween({ dur: 1, update() { }, done: () => {
        say('<b>Phase 2.</b> Main and delta are combined into a new main storage: sorted dictionary, new value IDs, compression.'); drop.forEach(r => r.b.forEach(b => c.remove(b))); const nd = delta; main = keep; delta = [];
        main.forEach((r, i) => r.b.forEach((b, j) => { const fr = b.material.color.clone(), to = new THREE.Color(COLC[j]), isD = nd.includes(r); c.move(b, P.m(i, j), 1.2, isD ? .1 + j * .08 : 0); c.tween({ dur: 1.4, update: k => { b.material.color.lerpColors(fr, to, k); b.material.emissive.copy(b.material.color); if (isD) b.scale.y = 1 - k * .37; } }); }));
        c.tween({ dur: 1.7, update() { }, done: () => { busy = false; lm.el.textContent = 'Main storage: compressed, read-optimised'; say(`<b>Phase 3.</b> HANA switches to the new main storage and removes the old one. ${gone.length ? gone.length + ' outdated version(s) removed.' : 'Delta is empty again.'}`, 'ok'); paint(); } });
      } });
    }
    const aut = h('input', { type: 'checkbox', onchange: e => { auto = e.target.checked; say(auto ? 'Auto merge is on, as in normal HANA operation. This demo merges at 8 delta rows.' : 'Auto merge is off, so you can watch the delta grow.'); check(); } });
    dock.append(ui.row(ui.btn('Insert employee', ins, 'pri', 'plus'), ui.btn('Insert 4', () => { for (let i = 0; i < 4; i++) ins(); }), ui.btn('Update a salary', upd), ui.btn('Run read query', query, '', 'search'), ui.btn('Trigger delta merge', () => merge(), '', 'git-merge'), ui.btn('Start over', reset, 'ghost')), h('label.check', aut, 'Auto merge (HANA\'s normal behaviour)'), h('div.row', sm, sd, si, meter), log, ui.note('The merge button exists so you can watch the process. <b>In normal operation HANA starts delta merges automatically</b>, based on delta size, row counts, system load and other criteria. The limit of 8 rows is only for this demo.')); reset();
  }
}];

/* ---------- Topic 5: OLTP, OLAP, HTAP scenarios ---------- */
LABS[5] = [{
  title: 'Workload scenarios', build(c, dock) {
    c.view([0, 8, 15.5], [0, 1.3, 0]); c.root.add(c.slab(10, 6.4)); c.label('SAP HANA', V(-3.9, .1, 3.1), { cls: 'ttl', color: COL.db });
    c.node('shop', c.group(c.user(COL.text, { at: [-8.4, 0, .4] }), c.monitor(COL.app, { w: 1.5, h: .95, at: [-7, 0, 1.2] })), { label: 'Web shop', color: COL.app, title: 'Web shop (OLTP client)', body: 'Creates many small transactions.' });
    c.node('mgr', c.group(c.monitor(COL.sql, { w: 2.2, h: 1.4, at: [7.4, 0, -.6] }), c.user(0xc9d6f2, { at: [8.6, 0, 1.2] })), { label: 'Management dashboard', color: COL.sql, title: 'Management dashboard (OLAP client)', body: 'Asks for totals over many rows.' });
    const orders = new THREE.Group(), base = [3, 4, 2, 3]; const mkO = i => { const b = c.block(2.4, .17, 1.3, i % 2 ? 0x2fa8c9 : COL.mem, { r: .03, at: [-2.8, .12 + i * .2, -.8] }); orders.add(b); return b; }; for (let i = 0; i < 9; i++) mkO(i);
    c.node('ord', orders, { label: 'Orders table', color: COL.mem, title: 'Orders table', body: 'Grows with every new order. The same table is scanned by the analytical query.', anchor: [-2.8, 1.5, -.8], dy: .9 });
    const inv = c.group(c.block(1.9, 1.3, 1.3, 0x3a8fd0, { at: [-2.6, .68, 1.9] })), it = c.text('Stock 120', { w: 1.8, h: .8, size: .32, at: [-2.6, .7, 2.57] }); inv.add(it); c.node('inv', inv, { label: 'Inventory table', color: COL.mem, title: 'Inventory table', body: 'One row per product. The stock is reduced in the same transaction as the order insert.' });
    c.node('agg', c.cpu(1.2, { at: [.7, 0, .2] }), { label: 'Aggregation', color: COL.cpu, title: 'CPU: aggregation', body: 'Scans region and amount and adds up values per region.' });
    c.node('log', c.disk({ at: [.7, 0, 2.3], r: .55, n: 2 }), { label: 'Redo log', color: COL.sto, title: 'Redo log', body: 'Written at commit so the transaction is durable.' });
    const bars = new THREE.Group(), reg = ['North', 'South', 'East', 'West'], bb = reg.map((r, i) => { const b = c.block(.5, 1, .8, COL.sql, { at: [1.9 + i * .92, .5, -.2] }); bars.add(b); c.label(r, V(1.9 + i * .92, -.45, .75), { cls: 'sm' }); return b; }); c.node('res', bars, { label: 'Sales by region', color: COL.sql, title: 'Result: sales by region', body: 'Four numbers calculated from the orders table.', anchor: [3.2, 1, -.2], dy: 1.4 });
    let stock, nO, val; const setBars = (v, an) => { bb.forEach((b, i) => { const s0 = b.scale.y, s1 = Math.max(.03, v[i] * .42); c.tween({ dur: an ? .9 : .01, update: k => { b.scale.y = s0 + (s1 - s0) * ease(k); b.position.y = b.scale.y / 2; } }); }); };
    const reset = () => { c.clear(); while (orders.children.length > 9) c.remove(orders.children[orders.children.length - 1]); stock = 120; nO = 9; val = [...base]; it.set('Stock 120'); setBars([0, 0, 0, 0]); c.finish(); };
    const addO = () => { const b = mkO(nO++); b.material.color.setHex(COL.net); b.material.emissive.setHex(COL.net); const y = b.position.y; c.tween({ dur: .7, delay: .8, update: k => { b.visible = k > 0; b.position.y = y + (1 - ease(k)) * 2; } }); };
    const oltp = `INSERT zorder FROM @ls_order.\n\nUPDATE zinventory\n  SET stock = stock - @ls_order-quantity\n  WHERE product_id = @ls_order-product_id.\n\nCOMMIT WORK.`, olap = `SELECT FROM zorder\n  FIELDS region, SUM( amount ) AS total\n  WHERE order_date >= @lv_start\n  GROUP BY region\n  INTO TABLE @DATA(lt_sales).`;
    const sc = {
      oltp: [[{ t: 'A customer places an order', d: 'Order 5001: two units of product P-10 for the region South.', act() { c.glow('shop'); c.send('shop', 'ord', { n: 1, size: .3, color: COL.app, text: 'order 5001' }); } }, { t: 'The order record is inserted', d: 'One new row is written. Nobody else can see it yet.', act() { c.glow('ord'); addO(); } }, { t: 'Inventory is updated', d: 'The stock of P-10 goes from 120 to 118 in the same transaction.', act() { c.glow('inv'); c.send('ord', 'inv', { n: 1, color: COL.mem }); stock = 118; it.set('Stock 118'); } }, { t: 'The transaction is committed', d: 'The redo log is written. Now both changes are durable and visible together. If anything had failed, both would be rolled back.', act() { c.glow('log', 'ord', 'inv'); c.send('ord', 'log', { n: 2, color: COL.sto }); c.send('inv', 'log', { n: 2, color: COL.sto }); } }, { t: 'Confirmation', d: 'The customer sees the order number. Few rows were touched, and the transaction was short.', act() { c.glow('shop'); c.send('log', 'shop', { n: 1, text: 'OK' }); } }], oltp],
      olap: [[{ t: 'Management asks a question', d: 'What are total sales by region this year?', act() { c.glow('mgr'); c.send('mgr', 'agg', { n: 2, color: COL.sql, text: 'SELECT' }); } }, { t: 'HANA scans the relevant data', d: 'Only the columns region, amount and order date are read, but for many rows.', act() { c.glow('ord'); c.send('ord', 'agg', { n: 14, color: COL.mem, dur: 2.2, spread: .25 }); } }, { t: 'Aggregation', d: 'Cores add up partial totals in parallel and combine them.', act() { c.glow('agg', 'res'); c.send('agg', 'res', { n: 4, color: COL.sql }); setBars(val, true); } }, { t: 'The analytical result is returned', d: 'Many rows were read, but only four rows travel to the dashboard.', act() { setBars(val, true); c.glow('mgr'); c.send('res', 'mgr', { n: 4, text: '4 rows' }); } }], olap],
      htap: [[{ t: 'Both workloads start', d: 'The shop keeps selling while the dashboard refreshes. Both use the same orders table.', act() { c.glow('shop', 'mgr'); setBars(val, true); c.send('shop', 'ord', { n: 3, color: COL.app }); c.send('mgr', 'agg', { n: 2, color: COL.sql }); } }, { t: 'Writes and reads side by side', d: 'New orders go to delta storage. The query reads a consistent snapshot, so neither blocks the other.', act() { c.glow('ord', 'agg'); addO(); c.send('shop', 'ord', { n: 3, color: COL.app, dur: 2 }); c.send('ord', 'agg', { n: 10, color: COL.mem, dur: 2, spread: .2 }); } }, { t: 'The next refresh includes the new orders', d: 'South has grown because the last order is already committed. No nightly copy was needed.', act() { val = [3, 5.2, 2, 3.4]; c.glow('res', 'mgr'); setBars(val, true); c.send('agg', 'res', { n: 4, color: COL.sql }); c.send('res', 'mgr', { n: 4 }); } }, { t: 'Shared platform, shared resources', d: 'Both workloads use the same CPU and memory. Good query design and workload management keep the shop responsive.', act() { c.glow('agg'); setBars([3, 5.2, 2, 3.4], false); } }], olap]
    };
    const code = h('div'), sp = ui.stepper(c, sc.oltp[0], reset, {}); const pick = k => { sp.set(sc[k][0], { title: { oltp: 'OLTP: an order is placed', olap: 'OLAP: sales by region', htap: 'HTAP: both on one platform' }[k], intro: 'Press Next step or Play all.' }); code.replaceChildren(codeBlock(sc[k][1], k === 'oltp' ? 'Transaction in ABAP SQL' : 'Analytical query in ABAP SQL')); };
    dock.append(ui.row(ui.seg('Scenario', [['oltp', 'OLTP'], ['olap', 'OLAP'], ['htap', 'HTAP']], 'oltp', pick)), sp, code, ui.note(CONCEPT)); reset(); pick('oltp');
  }
}];

/* ---------- Topic 6: warehouse pipeline ---------- */
LABS[6] = [{
  title: 'From source to report', build(c, dock) {
    c.view([0, 7.4, 17.5], [0, 1, 0]); const X = [-9.2, -5.6, -2, 1.6, 5.4, 9.2], ids = ['src', 'ext', 'tra', 'loa', 'dwh', 'rep']; X.forEach((x, i) => c.root.add(c.slab(3.1, 3.4, COL.base, { at: [x, 0, 0], edge: [COL.app, COL.net, COL.cpu, COL.net, COL.db, COL.sql][i] })));
    const T = {
      src: ['Source systems', 'Where the data is born: ERP, web shop, CRM, files, sensors. Each has its own keys, units and quality.', 'Watch out: sources change without asking the warehouse team.'],
      ext: ['Extract', 'Reads data from the sources, fully or only what changed since the last run (delta extraction).', 'Watch out: extraction must not slow down the operational system.'],
      tra: ['Transform', 'Cleans, converts and harmonises: one customer key, one currency, no duplicates.', 'Watch out: rules must be documented, otherwise nobody trusts the numbers.'],
      loa: ['Load', 'Writes the prepared data into the warehouse in packages.', 'Watch out: plan delta merges and restarts for large loads.'],
      dwh: ['Data warehouse', 'Keeps integrated history in layers and models such as star schemas. HANA is the database below, and SAP BW/4HANA is one possible application on top.', 'Watch out: HANA and BW/4HANA are different products.'],
      rep: ['Reporting', 'Queries, dashboards and planning use the prepared data.', 'Watch out: push aggregation to HANA instead of downloading details.']
    };
    const obj = {
      src: c.group([0, 1, 2].map(i => c.rack([COL.app, 0x5aa0ff, 0xc98a3a][i], { w: .8, h: 1.5 + i * .3, d: .8, units: 4, at: [X[0] - .95 + i * .95, 0, 0] }))),
      ext: c.group(c.block(1.6, .5, 1.6, 0x2c5a55, { at: [X[1], .25, 0] }), c.cyl(.3, 1.2, COL.net, { r2: .8, at: [X[1], 1.1, 0] })),
      tra: c.group(c.cpu(1.3, { at: [X[2], 0, 0] }), c.block(1.9, .14, .14, COL.cpu, { at: [X[2], 1.5, 0] }), c.block(.12, 1.2, .12, COL.cpu, { at: [X[2] - .9, .85, 0] }), c.block(.12, 1.2, .12, COL.cpu, { at: [X[2] + .9, .85, 0] })),
      loa: c.group(c.block(1.6, .5, 1.6, 0x2c5a55, { at: [X[3], .25, 0] }), c.cyl(.8, 1.2, COL.net, { r2: .3, at: [X[3], 1.1, 0] })),
      rep: c.group(c.monitor(COL.sql, { w: 2.3, h: 1.5, at: [X[5], 0, 0] }), [.5, .8, .4, .95].map((q, i) => c.block(.28, q, .05, COL.sql, { emi: .6, noShadow: true, at: [X[5] - .62 + i * .42, .78 + q / 2, .12] })))
    };
    const bw = c.group(c.block(2.4, .55, 1.9, COL.app, { at: [X[4], 2.1, 0] }), c.text('SAP BW/4HANA', { w: 2.2, h: .5, size: .26, at: [X[4], 2.1, .97] })), hn = c.group(c.block(2.4, .55, 1.9, COL.db, { at: [X[4], .3, 0] }), c.text('SAP HANA', { w: 2.2, h: .5, size: .28, at: [X[4], .3, .97] })), mid = c.group([0, 1, 2, 3, 4].map(i => c.block(i === 2 ? .7 : .38, i === 2 ? .8 : .5, i === 2 ? .7 : .38, i === 2 ? COL.mem : 0x7ad0e8, { at: [X[4] + [-.85, .85, 0, -.85, .85][i], i === 2 ? 1.1 : .95, [-.6, -.6, 0, .6, .6][i]] })));
    obj.dwh = c.group(hn, mid, bw); const detail = h('div.result', { 'aria-live': 'polite' });
    ids.forEach(i => c.node(i, obj[i], { label: T[i][0], color: { src: COL.app, tra: COL.cpu, dwh: COL.db, rep: COL.sql }[i] || COL.net, title: T[i][0], body: T[i][1], role: T[i][2] }));
    c.onSelect = id => { const t = T[id]; if (t) detail.innerHTML = `<b>${t[0]}.</b> ${t[1]} ${t[2]}`; };
    const mixed = [COL.app, 0x5aa0ff, 0xc98a3a], S = (a, b, o) => c.send(a, b, { lift: 1.1, ...o });
    const steps = [
      { t: 'Source systems', d: 'Three systems describe the same customer in three different ways: 0000104711, anna@example.com and C-4711.', act() { c.glow('src'); } },
      { t: 'Extract', d: 'New and changed records are read from all sources. They still look different.', act() { c.glow('src', 'ext'); mixed.forEach((m, i) => S([X[0] - .95 + i * .95, 1.6, 0], 'ext', { n: 3, color: m, delay: i * .2 })); } },
      { t: 'Transform', d: 'Keys are mapped, currencies converted, duplicates marked. Different colours go in, one colour comes out.', act() { c.glow('tra'); mixed.forEach((m, i) => S('ext', 'tra', { n: 2, color: m, delay: i * .15 })); S('tra', 'loa', { n: 5, delay: 1.1 }); } },
      { t: 'Load', d: 'Clean records are written to the warehouse in packages.', act() { c.glow('loa', 'dwh'); S('loa', 'dwh', { n: 8 }); } },
      { t: 'Data warehouse', d: 'A fact table in the centre is surrounded by dimensions. HANA stores and calculates. BW/4HANA, if used, manages models, loads and authorisations.', act() { c.glow('dwh'); } },
      { t: 'Reporting', d: 'A report asks for revenue per customer. HANA aggregates, and only the result goes to the screen.', act() { c.glow('rep', 'dwh'); S('rep', 'dwh', { n: 1, color: COL.sql }); S('dwh', 'rep', { n: 4, delay: .9 }); } }
    ];
    dock.append(ui.stepper(c, steps, () => c.clear(), { title: 'Follow the data', intro: 'Walk through the pipeline, or click any station.' }), detail, ui.row(ui.seg('Warehouse on HANA', [['bw', 'With SAP BW/4HANA'], ['native', 'HANA only (native SQL warehouse)']], 'bw', v => { bw.visible = v === 'bw'; c.stage.dirty = true; detail.innerHTML = v === 'bw' ? '<b>SAP BW/4HANA</b> is an application with ready-made warehouse functions. It runs on the HANA database.' : '<b>SAP HANA</b> alone is a database. You can build your own warehouse with SQL, views and procedures, but you also build scheduling, history and authorisation concepts yourself.'; })), ui.note('Many modern designs load first and transform inside the database (ELT), or access data virtually. ' + CONCEPT));
  }
}];

/* ---------- Topic 7: three-tier architecture ---------- */
LABS[7] = [{
  title: 'Three layers, one request', build(c, dock) {
    c.view([3.4, 8.2, 16.4], [0, 3.1, 0]); c.extra = [[-9.6, 5, 0]]; const Y = { p: 5.6, a: 2.8, d: 0 };
    c.root.add(c.slab(12, 3.6, 0x24305a, { at: [0, Y.d, 0], edge: COL.db }), c.slab(12, 3.6, 0x2c2a58, { at: [0, Y.a, 0], edge: COL.app, op: .93 }), c.slab(12, 3.6, 0x22365a, { at: [0, Y.p, 0], edge: COL.text, op: .93 }));
    c.label('Presentation layer', V(-7.9, Y.p + .5, 0), { cls: 'ttl', color: COL.text }); c.label('Application layer', V(-7.9, Y.a + .5, 0), { cls: 'ttl', color: COL.app }); c.label('Database layer', V(-7.9, Y.d + .5, 0), { cls: 'ttl', color: COL.db });
    const bl = (x, y, col, w = 1.7) => c.block(w, .9, 1.3, col, { at: [x, y + .46, 0] }), N = (id, o, l, col, b) => c.node(id, o, { label: l, color: col, title: l, body: b, dy: .18 });
    N('user', c.user(COL.text, { at: [-4.6, Y.p, 0] }), 'User', COL.text, 'Asks for information about employee 103.'); N('fiori', c.monitor(COL.app, { w: 1.9, h: 1.1, at: [-1.4, Y.p, 0] }), 'SAP Fiori', COL.app, 'Web apps in the browser. Call OData services on the ABAP server.'); N('gui', c.monitor(COL.sto, { w: 1.7, h: 1, at: [2.6, Y.p, 0] }), 'SAP GUI', COL.sto, 'Classic desktop client. Shows screens that are controlled by the ABAP server.');
    N('abap', c.rack(COL.app, { w: 1.5, h: 1.5, d: 1.1, units: 4, at: [-4.4, Y.a, 0] }), 'ABAP application server', COL.app, 'Receives requests and assigns a work process.'); N('prog', bl(-2, Y.a, 0x7a6be0), 'ABAP program', COL.app, 'Classes and methods that handle the request.'); N('val', bl(.2, Y.a, COL.sec), 'Validations', COL.sec, 'Checks input and authorisation before data is read.'); N('logic', bl(2.4, Y.a, 0x9a86ff), 'Business logic', COL.app, 'Rules of the company, for example who may see a salary.'); N('wf', bl(4.6, Y.a, 0x6a5fc9), 'Workflows', COL.app, 'Multi-step processes such as approvals. Not needed for a simple read.');
    N('sql', c.cpu(1, { at: [-4.2, Y.d, 0] }), 'SQL execution', COL.sql, 'Parses, optimises and runs the statement.'); const tb = new THREE.Group(); for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) tb.add(c.block(.4, .26, 1.1, COLC[i], { r: .03, at: [-2.2 + i * .45, .15 + j * .3, 0] })); N('tab', tb, 'Tables', COL.mem, 'zemployee in the column store.'); N('agg', bl(1.7, Y.d, COL.cpu, 1.5), 'Aggregation', COL.cpu, 'Sums and counts close to the data. Not needed for this single record.'); N('per', c.disk({ at: [4.4, Y.d, 0], r: .65, n: 2 }), 'Persistence', COL.sto, 'Redo log and savepoints. A pure read does not write here.');
    const F = (a, b, t, d, o = {}) => ({ t, d, code: o.code, act() { c.glow(a, b); a !== b && c.send(a, b, { n: 3, lift: .5, ...o }); } });
    dock.append(ui.stepper(c, [
      F('user', 'fiori', 'The user searches for employee 103', 'The request starts in the presentation layer.', { color: COL.text }),
      F('fiori', 'abap', 'HTTP request to the ABAP server', 'The Fiori app calls an OData service.', { color: COL.app, text: 'GET Employee(103)' }),
      F('abap', 'prog', 'A work process runs the program', 'The ABAP server assigns the request and calls the service implementation.', { color: COL.app }),
      F('prog', 'val', 'Validation and authorisation', 'Is the number valid? May this user see HR data? If not, the request ends here and HANA is never asked.', { color: COL.sec }),
      F('val', 'sql', 'ABAP SQL goes to HANA', 'One statement crosses from the application layer to the database layer.', { color: COL.sql, text: 'SELECT', code: `SELECT SINGLE FROM zemployee\n  FIELDS employee_id, name, department\n  WHERE employee_id = '103'\n  INTO @DATA(ls_employee).` }),
      F('sql', 'tab', 'HANA reads the table', 'The filter finds one row, and three column values are put together.', { color: COL.mem }),
      F('tab', 'logic', 'One row returns to ABAP', '103, Karthik, IT.', { text: '1 row' }),
      F('logic', 'abap', 'Business logic', 'ABAP adds texts, hides fields the user may not see and builds the response.', { color: COL.app }),
      F('abap', 'fiori', 'Response to the app', 'The data travels as JSON.', { text: 'JSON' }),
      F('fiori', 'user', 'The user sees the employee', 'Three layers worked together, and only one database round trip was needed.', { color: COL.text })
    ], () => c.clear(), { title: 'A user asks for employee 103', intro: 'Use Next step for step-by-step execution. Click any component to read about it.' }), ui.note('Workflows, aggregation and persistence are shown because they belong to these layers, but this read request does not use them. ' + CONCEPT));
  }
}];
