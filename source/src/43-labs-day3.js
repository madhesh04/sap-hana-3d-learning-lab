/* ============================================================
   MODULE 5c: INTERACTIVE LABS, DAY 3 (TOPICS 26 TO 39)
   One Book Shop for all labs: three customers and six orders.
   Every number is calculated here from these rows.
   ============================================================ */
const BS = {
  cust: [['0001', 'Asha', 'Vadodara'], ['0002', 'Ravi', 'Surat'], ['0003', 'Meena', 'Vadodara']],
  ord: [['001001', '0001', 'ABAP Basics', 2, 450.5, 'N'], ['001002', '0002', 'CDS Made Easy', 1, 620, 'S'], ['001003', '0001', 'SQL Guide', 3, 299, 'S'], ['001004', '0003', 'HANA Story', 1, 350, 'N'], ['001005', '0002', 'ABAP Basics', 4, 450.5, 'C'], ['001006', '0003', 'Fiori Design', 2, 540, 'N']]
};
const D3NOTE = 'Teaching model with the Book Shop data. The results are calculated in your browser, not by an SAP system.';
const m2 = n => n.toFixed(2), m3 = n => n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const amtOf = o => o[3] * o[4], custOf = id => BS.cust.find(x => x[0] === id), stText = s => ({ N: 'New', S: 'Shipped' }[s] || 'Other'), valid = () => BS.ord.filter(o => o[5] !== 'C');
const sum = a => a.reduce((x, y) => x + y, 0);
/** Adds up rows by a key: [[key, total], ...] in the order of first appearance. */
const totals = (rows, key, val) => { const t = new Map(); rows.forEach(r => t.set(key(r), (t.get(key(r)) || 0) + val(r))); return [...t]; };
const HEADC = 0x223a66, ROWC = 0x2a55a6;

/** A table standing in the scene. o: {at: [centre x, bottom y, z], w: [widths], head, rows, col, rh, size, tint(r, c)} */
function sheet(c, o) {
  const rh = o.rh ?? .5, gp = .06, d = o.d ?? .26, W = sum(o.w) + gp * (o.w.length - 1), g = new THREE.Group(), n = o.slots ?? o.rows.length; let x0 = -W / 2; const X = o.w.map(w => { const x = x0 + w / 2; x0 += w + gp; return x; });
  const y = i => (n - i) * (rh + gp) + rh / 2, mk = (t, w, col) => c.cell(t, col, { w, h: rh, d, size: o.size ?? .3 }); // i = 0 is the heading
  const line = (r, i, col) => { const q = new THREE.Group(); q.cells = r.map((t, k) => { const z = mk(String(t), o.w[k], typeof col === 'function' ? col(i - 1, k) : col); z.position.x = X[k]; q.add(z); return z; }); q.position.y = y(i); g.add(q); return q; };
  const H = o.head && line(o.head, 0, o.hcol ?? HEADC), R = o.rows.map((r, i) => line(r, i + 1, (a, k) => (o.tint && o.tint(a, k)) ?? o.col ?? ROWC)); g.position.set(...o.at);
  return { g, H, R, X, y, W, h: (n + 1) * (rh + gp), rowAt: i => V(o.at[0], o.at[1] + y(i + 1), o.at[2] + .3), rowTint: (i, col) => R[i].cells.forEach(z => tint(z, col)) };
}
/** A dark board behind a table. It is the part that can be selected. */
function board(c, id, name, col, body, x, w, hh, z = 0, y = 0) {
  return c.node(id, c.group(c.block(w, hh, .14, 0x14213c, { at: [x, y + hh / 2, z - .3] }), c.block(w, .08, .3, col, { emi: .5, at: [x, y + .02, z - .22] })), { label: name, title: name, color: col, body, cls: 'ttl', lp: [x, y + hh + .82, z - .3] });
}
/** A table that can be drawn again with other rows. */
const live = c => { let T; return o => { if (T) c.remove(T.g); T = sheet(c, o); c.root.add(T.g); c.stage.dirty = true; return T; }; };
const chipRow = (label, ...k) => h('div.crow', h('h4', label), h('div.picks', k));
const toggle = (label, on, cb) => { const b = h('button.chip', { type: 'button', 'aria-pressed': String(on), onclick: () => { const v = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', v); cb(v); } }, label); b.set = v => b.setAttribute('aria-pressed', v); return b; };
const named = (label, el) => h('div.crow', h('h4', label), el);
const say = () => h('p.result', { 'aria-live': 'polite' });
const tell = (el, ok, html) => { el.className = 'result' + (ok == null ? '' : ok ? ' yes' : ' no'); el.innerHTML = html; };

/* ---------- Topic 26: the view as a shop window, activation order, three generations ---------- */
LABS[26] = [{
  title: 'Shop window', build(c, dock) {
    c.view([0, 5.4, 15], [0, 2, 0]); c.root.add(c.slab(17.2, 2)); const col = [COL.mem, COL.app];
    board(c, 'ord', 'Table: orders', col[0], 'The store room. Technical names, codes and all six orders, also the cancelled one.', -5.6, 5.4, 4.4); board(c, 'cus', 'Table: customers', col[0], 'Number, name and city of each customer.', 0, 4.2, 2.5); board(c, 'vw', 'CDS view', col[1], 'The shop window. It stores no rows, only the question.', 5.6, 5.4, 4.4);
    let price; const oT = live(c), vT = live(c), cT = sheet(c, { at: [0, .25, 0], w: [1.7, 1.9], head: ['customer_id', 'name'], rows: BS.cust.map(x => x.slice(0, 2)) }); c.root.add(cT.g); const st = [ui.stat('rows in the order table', '6', 'mem'), ui.stat('rows stored in the view', '0', 'app'), ui.stat('rows shown', '0', 'net')];
    const O = t => oT({ at: [-5.6, .35, 0], w: [1.5, 1.05, 1.25, 1.1], head: ['order_id', 'quantity', 'price', 'status'], rows: BS.ord.map(o => [o[0], o[3], m2(o[0] === '001004' ? price : o[4]), o[5]]), tint: t });
    const P = p => vT({ at: [5.6, .35, 0], slots: 6, w: [1.4, 1.3, 1.3, 1.2], head: ['OrderId', 'Customer', 'Amount', 'Status'], hcol: 0x43358f, rows: p ? valid().map(o => [o[0], custOf(o[1])[1], m2(o[0] === '001004' ? p : amtOf(o)), stText(o[5])]) : [], col: 0x7d6ae0 });
    const S = (x = {}) => { c.send('ord', 'vw', { n: 6, color: COL.mem, lift: 2.2, ...x }); c.send('cus', 'vw', { n: 3, color: COL.mem, lift: 1, ...x }); }, set = (p, shown, t) => { price = p; O(t); P(shown); st[2].set(shown ? '5' : '0'); };
    const steps = [
      { t: 'The store room', d: 'Two tables with short names and codes. An order knows only the number of its customer. Order 001005 has the status C: it was cancelled.', act() { set(350, 0); c.glow('ord', 'cus'); } },
      { t: 'The view is a question', d: 'You activate the view. SAP HANA stores the <b>text of the question</b>, but not a single row.', code: 'define view entity ZD3_I_ORDER_##\n  as select from zd3_order_## as Ord', act() { set(350, 0); c.glow('vw'); } },
      { t: 'Press F8', d: 'Now somebody asks. SAP HANA reads both tables, calculates the amount, finds the names and shows five rows.', act() { set(350, 0); c.glow('ord', 'cus', 'vw'); S({ done: () => { P(350); st[2].set('5'); } }); } },
      { t: 'Where is order 001005?', d: 'It is still in the table. The filter of the view hides it, because it was cancelled.', act() { set(350, 350, r => BS.ord[r][5] === 'C' ? COL.bad : null); c.glow('ord'); } },
      { t: 'A price changes', d: 'The price of HANA Story rises from 350 to 400 in the table. Nobody touches the view. The window on the right still shows the last reading.', act() { set(400, 350, r => r === 3 ? COL.cpu : null); c.glow('ord'); } },
      { t: 'Read again', d: 'The next reading shows 400.00. No copy had to be repaired, because there is no copy.', act() { set(400, 350, r => r === 3 ? COL.cpu : null); c.glow('vw'); S({ done: () => P(400) }); } }
    ];
    const reset = () => { c.clear(); set(350, 0); }; dock.append(ui.stepper(c, steps, reset, { title: 'Two tables and one view', intro: 'Before you start, ask the class: where will the five rows of the view be stored?' }), ui.row(...st), ui.note(D3NOTE)); reset();
  }
}, {
  title: 'Activate', build(c, dock) {
    c.view([0, 11, 11], [0, .5, 0]); c.root.add(c.slab(16.4, 5.4)); const W = {
      dom: ['Domain', 'ZD3_D_CUSTID_##', [], -6.4, 1.2, 'NUMC, length 4', 'The technical rule: four digits. NUMC keeps the zeros at the front, so 0001 stays 0001.'],
      ele: ['Data element', 'ZD3_E_CUSTID_##', ['dom'], -3.2, 1.2, 'Customer number', 'The meaning of the field, with its labels. It uses the domain.'],
      cus: ['Customer table', 'zd3_cust_##', ['ele'], .1, -1.2, 'Asha, Ravi, Meena', 'Number, name and city. The customer number uses the data element.'],
      ord: ['Order table', 'zd3_order_##', ['ele', 'cus'], .1, 1.6, 'six orders', 'It uses the same data element, and its foreign key points to the customer table.'],
      cvw: ['Customer view', 'ZD3_I_CUSTOMER_##', ['cus'], 3.5, -1.2, 'clear names', 'Reads the customer table.'],
      ovw: ['Order view', 'ZD3_I_ORDER_##', ['ord', 'cvw'], 6.6, .4, 'amount and name', 'Reads the order table and has an association to the customer view.']
    }, CODE = { dom: null, ele: null, cus: D3.cust, ord: D3.fk, cvw: D3.cview, ovw: D3.view }, CAP = { cus: 'Customer table', ord: 'Order table: the field with the foreign key', cvw: 'Customer view', ovw: 'Order view' };
    const box = {}, on = {}, ids = Object.keys(W); ids.forEach(k => { const [n, , , x, z, , b] = W[k], q = box[k] = c.cell(n, GREY, { w: 2.7, h: 1, d: 1.1, size: .32, at: [x, .5, z] }); c.node(k, q, { title: n, color: COL.net, body: b }); });
    const wires = ids.flatMap(k => W[k][2].map(p => { const a = V(W[p][3], .5, W[p][4]), b = V(W[k][3], .5, W[k][4]); const t = c.tube([a, a.clone().lerp(b, .5).add(V(0, .5, 0)), b], COL.net, { op: .7, r: .05 }); c.root.add(t); return { t, k }; }));
    const msg = say(), code = h('div'), cnt = ui.stat('objects active', '0 of 6', 'net'), btn = {};
    const paintAll = () => { ids.forEach(k => { setCell(box[k], W[k][0] + (on[k] ? '\nactive' : ''), on[k] ? COL.net : GREY); btn[k].disabled = !!on[k]; }); wires.forEach(w => { w.t.visible = !!on[w.k]; }); cnt.set(`${Object.keys(on).length} of 6`); c.stage.dirty = true; };
    const go = k => { c.finish(); c.clear(); const [n, tech, need] = W[k], miss = need.filter(p => !on[p]); code.replaceChildren(...(CODE[k] ? [codeBlock(CODE[k], CAP[k])] : [])); if (miss.length) { tint(box[k], COL.bad); c.tween({ dur: .5, update: t => { box[k].position.x = W[k][3] + Math.sin(t * 18) * .15 * (1 - t); }, done: () => { box[k].position.x = W[k][3]; tint(box[k], GREY); } }); tell(msg, false, `<b>${n} cannot be activated.</b> It needs ${miss.map(p => `the ${W[p][0].toLowerCase()}`).join(' and ')} first.`); return; } on[k] = 1; paintAll(); c.glow(k); need.forEach(p => c.send(p, k, { n: 2, lift: 1 })); const all = Object.keys(on).length === 6; tell(msg, true, `<b>${n} <code>${tech}</code> is active.</b> ${W[k][6]}` + (all ? ' <b>All six objects are active. Fill the tables with your test class, then press F8 on the order view.</b>' : '')); };
    ids.slice().sort((a, b) => W[a][0] < W[b][0] ? -1 : 1).forEach(k => { btn[k] = ui.btn(W[k][0], () => go(k)); }); const restart = () => { c.finish(); c.clear(); ids.forEach(k => delete on[k]); paintAll(); code.replaceChildren(); tell(msg, null, 'Nothing is active yet. Which object can be first?'); };
    dock.append(h('h3', 'Activate the six objects of the class'), ui.row(...Object.values(btn), ui.btn('Start again', restart, 'ghost', 'rotate-ccw'), cnt), msg, code, ui.note('Replace ## with your own number everywhere. Then nobody opens the object of another person. Names and code as in the class exercise.')); restart();
  }
}, {
  title: 'Generations', build(c, dock) {
    sortLab(c, dock, {
      bins: [['sql', 'Classic SQL view', COL.sto, 'Made in the ABAP Dictionary. It can choose columns and join, but not calculate.'], ['old', 'DDIC-based CDS view', COL.cpu, 'The first CDS views, with define view. They create an extra dictionary view.'], ['ent', 'CDS view entity', COL.net, 'The current generation, with define view entity.']],
      items: [
        { n: 'define view entity', a: 'ent', q: 'The source text starts with <code>define view entity</code>.', why: 'These are the words of the current generation.', hint: 'Look at the last word.' },
        { n: 'sqlViewName', a: 'old', q: 'The header contains <code>@AbapCatalog.sqlViewName</code>.', why: 'Only DDIC-based CDS views need a name for the extra dictionary view.', hint: 'Who needs a second name?' },
        { n: 'Made in SE11', a: 'sql', q: 'The view was created with a form in the transaction SE11.', why: 'That is the old way, without source text.', hint: 'Is there any source text?' },
        { n: 'New project', a: 'ent', q: 'You start a new exercise today and need a view.', why: 'New views are always view entities.', hint: 'Which generation is for new work?' },
        { n: 'No CASE possible', a: 'sql', q: 'The view can join two tables, but it cannot calculate an amount.', why: 'Classic views only choose and join.', hint: 'All CDS views can calculate.' },
        { n: 'define view', a: 'old', q: 'An example from an old blog starts with <code>define view Z_BOOKS as select from ...</code>', why: 'Without the word "entity" it belongs to the first generation.', hint: 'One word is missing.' }
      ], node: ['The next clue', 'Read the clue and decide which kind of view it describes.'], note: 'All three kinds still exist in real systems. You should recognise the old ones, and write only the new one.'
    });
  }
}];

/* ---------- Topic 27: one row through the view, and three places for a filter ---------- */
LABS[27] = [{
  title: 'One row at a time', build(c, dock) {
    c.view([0, 5.6, 14.6], [0, 2, 0]); c.root.add(c.slab(16.2, 2)); board(c, 'tab', 'Order table', COL.mem, 'Raw values: quantity, price and a status code.', -5.5, 5, 4.4); board(c, 'vw', 'Result of the view', COL.app, 'What users and programs see.', 5.5, 5, 4.4);
    const T = sheet(c, { at: [-5.5, .35, 0], w: [1.4, 1, 1.2, .9], head: ['order', 'quantity', 'price', 'status'], rows: BS.ord.map(o => [o[0], o[3], m2(o[4]), o[5]]) }); c.root.add(T.g); const vT = live(c);
    const M = [['calc', 'Quantity x Price', COL.cpu, 3.3, 'The calculated field Amount.'], ['cas', 'CASE', COL.sql, 2.1, 'Turns the code into a word.'], ['fil', 'WHERE', COL.sec, .9, 'The filter. Cancelled orders stop here.']], mach = {}; M.forEach(([k, n, col, y, b]) => { mach[k] = c.cell(n, col, { w: 3.3, h: .9, d: .9, size: .34, at: [0, y, 0] }); c.node(k, mach[k], { title: n, color: col, body: b }); });
    let i = 0; const show = (rows, hi2) => vT({ at: [5.5, .35, 0], slots: 6, w: [1.4, 1.5, 1.6], head: ['OrderId', 'Amount', 'StatusText'], hcol: 0x43358f, rows, col: 0x7d6ae0 }), lab = (a, b, f) => { setCell(mach.calc, a || 'Quantity x Price'); setCell(mach.cas, b || 'CASE'); setCell(mach.fil, f || 'WHERE', f === 'stop' ? COL.bad : COL.sec); }, mark = r => BS.ord.forEach((_, k) => T.rowTint(k, r === k ? COL.net : ROWC)), row = o => [o[0], m2(amtOf(o)), stText(o[5])];
    const steps = () => { const o = BS.ord[i], a = m2(amtOf(o)), ok = o[5] !== 'C', q = `${o[3]} x ${m2(o[4])}`; return [
      { t: `Take order ${o[0]}`, d: `The table says: quantity ${o[3]}, price ${m2(o[4])}, status ${o[5]}. A user cannot do much with that.`, act() { lab(); mark(i); show([]); c.glow('tab'); } },
      { t: 'Test the filter', d: ok ? `The status is ${o[5]}, not C. The order may pass.` : 'The status is C, so the order stops here. For users of this view it does not exist.', code: "where Ord.order_status <> 'C'", act() { lab(0, 0, ok ? 'pass' : 'stop'); mark(i); c.glow('fil'); c.send(T.rowAt(i), 'fil', { n: 3, color: ok ? COL.net : COL.bad, lift: .6 }); } },
      ...(ok ? [{ t: 'Calculate the amount', d: `${q} = <b>${a}</b>. The number exists only while the view is read.`, code: 'Ord.quantity * Ord.price as Amount', act() { lab(q, 0, 'pass'); mark(i); c.glow('calc'); c.send('fil', 'calc', { n: 3, color: COL.cpu, lift: .3 }); } },
        { t: 'Translate the code', d: `${o[5]} becomes <b>${stText(o[5])}</b>.`, code: "case Ord.order_status\n  when 'N' then 'New'\n  when 'S' then 'Shipped'\n  else 'Other'\nend as StatusText", act() { lab(q, `${o[5]} = ${stText(o[5])}`, 'pass'); mark(i); c.glow('cas'); show([]); c.send('cas', 'vw', { n: 3, color: COL.app, lift: .8, done: () => show([row(o)]) }); } }] : []),
      { t: 'The same for every row', d: 'SAP HANA does this for all orders at once. Five orders appear, and the cancelled one is missing. Nothing of it is stored.', act() { lab(); mark(-1); T.rowTint(4, COL.bad); show(valid().map(row)); c.glow('tab', 'vw'); c.send('tab', 'vw', { n: 7, lift: 3, color: COL.app }); } }
    ]; };
    const reset = () => { c.clear(); lab(); mark(-1); show([]); }, sp = ui.stepper(c, steps(), reset, { title: 'Follow one order', intro: 'Choose an order, then follow it. Try 001005 as well.' }); dock.append(ui.seg('Order', BS.ord.map((o, k) => [k, o[0]]), 0, k => { i = +k; sp.set(steps()); }), sp, ui.note(D3NOTE + ' The database may work in another order, but the result is the same.')); reset();
  }
}, {
  title: 'Two places for a filter', build(c, dock) {
    c.view([0, 5.4, 15], [0, 2, 0]); c.root.add(c.slab(17, 2)); const B = [['tab', 'Table', COL.mem, 'All orders are stored here.', -5.8], ['vw', 'CDS view', COL.app, 'Its filter is valid for every reader.', 0], ['prg', 'Your program', COL.net, 'Its filter is valid only for this program.', 5.8]]; B.forEach(([k, n, col, b, x]) => board(c, k, n, col, b, x, 5, 4.4));
    const A = live(c), Bv = live(c), C = live(c), FV = { all: ['No filter', '', () => true], nc: ['Without cancelled', "\nwhere Ord.order_status <> 'C'", o => o[5] !== 'C'], sh: ['Only shipped', "\nwhere Ord.order_status = 'S'", o => o[5] === 'S'], q2: ['Quantity 2 or more', '\nwhere Ord.quantity >= 2', o => o[3] >= 2] }, FP = { all: ['No filter', '', () => true], new: ['Status is New', "\n  WHERE StatusText = 'New'", o => stText(o[5]) === 'New'], big: ['Amount above 600', '\n  WHERE Amount > 600', o => amtOf(o) > 600], can: ['Order 001005', "\n  WHERE OrderId = '001005'", o => o[0] === '001005'] };
    let v = 'nc', p = 'all'; const st = [ui.stat('rows in the table', '6', 'mem'), ui.stat('rows in the view', '', 'app'), ui.stat('rows in the program', '', 'net')], cd = h('div.split'), msg = say(), row = o => [o[0], m2(amtOf(o)), stText(o[5])], G = (d, x, rows, col, hc) => d({ at: [x, .35, 0], slots: 6, w: [1.35, 1.45, 1.6], head: ['OrderId', 'Amount', 'StatusText'], rows: rows.map(row), col, hcol: hc });
    const draw = () => { c.finish(); c.clear(); const R1 = BS.ord.filter(FV[v][2]), R2 = R1.filter(FP[p][2]); A({ at: [-5.8, .35, 0], w: [1.35, 1, 1.15, .9], head: ['order', 'quantity', 'price', 'status'], rows: BS.ord.map(o => [o[0], o[3], m2(o[4]), o[5]]), tint: r => FV[v][2](BS.ord[r]) ? null : GREY }); G(Bv, 0, R1, 0x7d6ae0, 0x43358f); G(C, 5.8, R2, 0x35b48a, 0x1d5a48); c.send('tab', 'vw', { n: Math.max(1, R1.length), color: COL.app, lift: 2.4 }); if (R2.length) c.send('vw', 'prg', { n: R2.length, color: COL.net, lift: 2.4, delay: .5 }); st[1].set(String(R1.length)); st[2].set(String(R2.length)); cd.replaceChildren(codeBlock(`define view entity ZD3_I_ORDER_##\n  as select from zd3_order_## as Ord\n{ ... }${FV[v][1]}`, 'In the view: for everyone'), codeBlock(`SELECT FROM zd3_i_order_##\n  FIELDS OrderId, Amount, StatusText${FP[p][1]}\n  INTO TABLE @DATA(orders).`, 'In the program: only here')); const lost = p === 'can' && !R2.length; tell(msg, lost ? false : null, lost ? '<b>No row.</b> The view has already removed order 001005. The program cannot bring it back.' : `The view passes ${R1.length} of 6 rows. The program keeps ${R2.length} of them.`); };
    dock.append(named('Filter in the view, for everyone', ui.seg('Filter in the view', Object.entries(FV).map(([k, x]) => [k, x[0]]), v, k => { v = k; draw(); })), named('Filter in the program, only here', ui.seg('Filter in the program', Object.entries(FP).map(([k, x]) => [k, x[0]]), p, k => { p = k; draw(); })), ui.row(...st), msg, cd, ui.note('Task for the class: find a combination that shows order 001005.')); draw();
  }
}];

/* ---------- Topic 28: following an association, and the join on demand ---------- */
LABS[28] = [{
  title: 'Follow the link', build(c, dock) {
    c.view([0, 5.4, 14.6], [0, 2, 0]); c.root.add(c.slab(16.2, 2)); board(c, 'ord', 'Order view', COL.app, 'It has the customer number and the association _Customer.', -3.8, 7.6, 3.9); board(c, 'cus', 'Customer view', COL.mem, 'The target of the association. Name and city are here.', 5.1, 5, 2.6);
    const T = sheet(c, { at: [-3.8, .35, 0], w: [1.5, 1.6, 2, 1.8], head: ['OrderId', 'CustomerId', 'CustomerName', 'City'], hcol: 0x43358f, rows: valid().map(o => [o[0], o[1], '', '']), col: 0x7d6ae0 }), K = sheet(c, { at: [5.1, .35, 0], w: [1.5, 1.4, 1.7], head: ['CustomerId', 'Name', 'City'], rows: BS.cust }); c.root.add(T.g, K.g);
    const tubes = valid().map((o, i) => { const k = BS.cust.findIndex(x => x[0] === o[1]), a = T.rowAt(i).add(V(3.5, 0, 0)), b = K.rowAt(k).add(V(-2.35, 0, 0)), t = c.tube([a, a.clone().lerp(b, .5).add(V(0, .05, .5)), b], COL.net, { op: .8, r: .04 }); t.visible = false; c.root.add(t); return { t, k }; });
    const put = (nm, ct, links) => { valid().forEach((o, i) => { const x = custOf(o[1]); setCell(T.R[i].cells[2], nm === true || nm === i ? x[1] : '', nm === true || nm === i ? COL.net : GREY); setCell(T.R[i].cells[3], ct === true ? x[2] : '', ct === true ? COL.cpu : GREY); tubes[i].t.visible = links === true || links === i; }); BS.cust.forEach((_, k) => K.rowTint(k, ROWC)); };
    const steps = [
      { t: 'The order knows only a number', d: 'Order 001001 belongs to customer 0001. Who is that? The name is in another view.', act() { put(-1, 0, -1); c.glow('ord'); } },
      { t: 'The association describes the way', d: 'It says: my CustomerId is the CustomerId over there, and there is at most one partner. No row has been read yet.', code: 'association [0..1] to ZD3_I_CUSTOMER_## as _Customer\n  on $projection.CustomerId = _Customer.CustomerId', act() { put(-1, 0, true); c.glow('ord', 'cus'); } },
      { t: 'Follow the path once', d: '<code>_Customer.CustomerName</code>: go from order 001001 to customer 0001 and take the name. It is Asha.', code: '_Customer.CustomerName as CustomerName', act() { put(-1, 0, 0); K.rowTint(0, COL.net); c.glow('cus'); c.send(K.rowAt(0), T.rowAt(0), { n: 3, lift: .8, text: 'Asha', done: () => { put(0, 0, 0); K.rowTint(0, COL.net); } }); } },
      { t: 'The same path for every order', d: 'Asha and Meena appear twice, because each of them has two valid orders. The customer data is stored only once.', act() { put(true, 0, true); c.glow('ord', 'cus'); } },
      { t: 'Expose the link', d: 'The view lists <code>_Customer</code> as an own entry. Now a program can follow the link too, for example to the city, which is no field of the order view.', code: D3.read, act() { put(true, 0, true); c.glow('cus'); c.send('cus', 'ord', { n: 5, color: COL.cpu, lift: 1.4, text: 'City', done: () => put(true, true, true) }); } },
      { t: 'Two spellings', d: 'In CDS you write a dot. In ABAP you write a backslash at the start and a hyphen. The way is the same.', dom: () => ui.table(['Place', 'Spelling'], [['CDS view', '<code>_Customer.City</code>'], ['ABAP SQL', '<code>\\_Customer-City</code>']]), act() { put(true, true, true); c.glow('ord', 'cus'); } }
    ];
    const reset = () => { c.clear(); put(-1, 0, -1); }; dock.append(ui.stepper(c, steps, reset, { title: 'From the order to the customer', intro: 'The two empty columns are filled by following one link.' }), ui.note(D3NOTE)); reset();
  }
}, {
  title: 'Join on demand', build(c, dock) {
    c.view([0, 5.6, 13.6], [0, 1.5, 0]); c.root.add(c.slab(14.4, 6)); c.node('ord', c.disk({ at: [-5, 0, 1], color: COL.mem, r: 1.05 }), { label: 'Order table', color: COL.mem, title: 'Order table', body: 'Always read, because each question is about orders.' }); const cd = c.disk({ at: [-2.9, 0, -2], color: GREY, r: .85 }); c.node('cus', cd, { label: 'Customer table', color: COL.sto, title: 'Customer table', body: 'Read only when a field behind the association is requested.' });
    const vw = c.cell('Order view', COL.app, { w: 3, h: 1.6, d: 1.6, size: .4, at: [0, .8, 0] }); c.node('vw', vw, { label: 'CDS view', color: COL.app, title: 'Order view', body: 'Contains fields of its own table and the association _Customer.' }); c.node('prg', c.monitor(COL.net, { at: [5, 0, 0], w: 3, h: 1.9, text: 'Program' }), { label: 'Your program', color: COL.net, title: 'Your program', body: 'It chooses the fields.' });
    const F = [['OrderId', 'OrderId', 0], ['BookTitle', 'BookTitle', 0], ['Amount', 'Amount', 0], ['CustomerName', 'CustomerName', 1], ['\\_Customer-City', '\\_Customer-City AS City', 1]], on = { 0: 1, 2: 1 }, msg = say(), code = h('div'), st = ui.stat('tables read', '1', 'mem');
    const draw = () => { c.finish(); c.clear(); const f = F.filter((_, i) => on[i]), j = f.some(x => x[2]); paint(cd, j ? COL.mem : GREY); st.set(f.length ? (j ? '2' : '1') : '0'); c.stage.dirty = true; if (!f.length) { code.replaceChildren(); tell(msg, false, 'Choose at least one field.'); return; } c.glow('ord', 'vw', ...(j ? ['cus'] : [])); c.send('ord', 'vw', { n: 5, color: COL.mem }); if (j) c.send('cus', 'vw', { n: 3, color: COL.cpu, text: 'join' }); c.send('vw', 'prg', { n: 4, delay: 1 }); code.replaceChildren(codeBlock(`SELECT FROM zd3_i_order_##\n  FIELDS ${f.map(x => x[1]).join(',\n         ')}\n  INTO TABLE @DATA(orders).`)); tell(msg, !j, j ? '<b>The customer table is needed.</b> At least one field stands behind the association, so SAP HANA joins the two tables.' : '<b>No join.</b> All fields come from the order table. The association is there, but nobody follows it.'); };
    dock.append(chipRow('Which fields does the program need?', ...F.map((x, i) => toggle(x[0], !!on[i], v => { if (v) on[i] = 1; else delete on[i]; draw(); }))), ui.row(st), msg, code, ui.note('CustomerName is a field of the view, but the view gets it with the path _Customer.CustomerName. The database decides at the end whether it can skip a join. It normally can, when each order has at most one customer.')); draw();
  }
}];

/* ---------- Topic 29: what is deleted with the order ---------- */
LABS[29] = [{
  title: 'Delete the order', build(c, dock) {
    c.view([0, 6.2, 13.2], [0, 1.7, 0]); c.root.add(c.slab(14, 6)); const cu = c.user(COL.mem, { at: [-5, 0, 0] }); c.node('cus', cu, { label: 'Customer: Asha', color: COL.mem, title: 'Customer', body: 'A partner. Only associated with the order, so it can exist alone.', always: true });
    const or = c.cell('Order 001001', COL.app, { w: 3.4, h: 1, d: 1.3, size: .38 }); const LN = [['10', 'ABAP Basics'], ['20', 'SQL Guide'], ['30', 'HANA Story']], ln = LN.map(([n, t]) => c.cell(`Line ${n}\n${t}`, COL.cpu, { w: 2.5, h: 1, d: 1.2, size: .3 })), O0 = V(1.5, 3.2, 0), L0 = LN.map((_, i) => V(-1.3 + i * 2.8, .9, 0)); or.position.copy(O0); ln.forEach((x, i) => x.position.copy(L0[i])); c.root.add(or, ...ln);
    c.node('ord', or, { title: 'Order (parent, root)', color: COL.app, body: 'The top of the tree. Its lines belong to it.' }); ln.forEach((x, i) => c.node('l' + i, x, { title: `Order line ${LN[i][0]} (child)`, color: COL.cpu, body: 'A part of the order. Without the order it has no meaning.' })); c.label('association', V(-2.2, 2.9, 0), { color: COL.mem });
    const tb = (a, b, col, r) => { const t = c.tube([a, a.clone().lerp(b, .5), b], col, { op: .85, r }); c.root.add(t); return t; }, wa = tb(V(-4.6, 1.5, 0), V(-.2, 3.2, 0), COL.mem, .04), wl = L0.map(p => tb(V(1.5, 2.7, 0), p.clone().add(V(0, .5, 0)), COL.cpu, .09));
    let how = 'bo', S; const msg = say(), st = [ui.stat('orders', '1', 'app'), ui.stat('order lines', '3', 'cpu'), ui.stat('customers', '1', 'mem')], drop = (o, d = 0) => c.tween({ dur: .7, delay: d, update: k => { o.scale.setScalar(Math.max(.001, 1 - k)); }, done: () => { o.visible = false; } });
    const sync = () => { wa.visible = S.o && S.c; wl.forEach((w, i) => { w.visible = S.o && S.l[i]; }); st[0].set(S.o ? '1' : '0'); st[1].set(String(S.l.filter(Boolean).length)); st[2].set(S.c ? '1' : '0'); B[0].disabled = !S.o; B[1].disabled = !S.l[1]; B[2].disabled = !S.c; };
    const reset = () => { c.finish(); c.clear(); S = { o: 1, c: 1, l: [1, 1, 1] }; [or, cu, ...ln].forEach(x => { x.scale.setScalar(1); x.visible = true; }); ln.forEach(x => tint(x, COL.cpu)); sync(); tell(msg, null, 'One order with three lines, and one customer. What happens if the order is deleted?'); };
    const act = k => { c.finish(); c.clear(); if (k === 'o') { S.o = 0; drop(or); if (how === 'bo') { ln.forEach((x, i) => S.l[i] && drop(x, .15 + i * .15)); S.l = [0, 0, 0]; tell(msg, true, '<b>The lines are gone too.</b> They are parts of the order. The customer stays, because she is only associated.'); } else { ln.forEach((x, i) => S.l[i] && tint(x, COL.bad)); tell(msg, false, S.l.some(Boolean) ? '<b>The lines are left behind.</b> A plain DELETE on the order table knows nothing about the composition. These lines now belong to nobody.' : 'The order is gone. It had no lines left.'); } } if (k === 'l') { S.l[1] = 0; drop(ln[1]); tell(msg, true, '<b>Only the line is gone.</b> A whole can lose one part and still exist.'); } if (k === 'c') { S.c = 0; drop(cu); tell(msg, false, S.o ? '<b>The order stays, but its link leads nowhere.</b> The customer name is empty now. In real life a rule in the business object forbids this.' : 'The customer is gone.'); } sync(); };
    const B = [ui.btn('Delete the order', () => act('o')), ui.btn('Delete line 20', () => act('l')), ui.btn('Delete the customer', () => act('c'))]; dock.append(ui.seg('How do you delete?', [['bo', 'Through the business object'], ['sql', 'DELETE FROM on the table']], how, k => { how = k; reset(); }), ui.row(...B, ui.btn('Start again', reset, 'ghost', 'rotate-ccw')), ui.row(...st), msg, h('div.split', codeBlock(D3.root, 'Parent: the order'), codeBlock(D3.child, 'Child: the order line')), ui.note('Idea only. The Book Shop of today has no table for order lines. You build a business object on Day 7.')); reset();
  }
}, {
  title: 'Partner or part?', build(c, dock) {
    sortLab(c, dock, {
      bins: [['a', 'Association', COL.mem, 'Two partners. Each can exist alone.'], ['c', 'Composition', COL.cpu, 'A whole and its part. The part cannot exist alone.']],
      items: [
        { n: 'Order, customer', a: 'a', q: 'An order and its customer', why: 'The customer exists before and after the order.', hint: 'Delete the order in your mind. Is the customer gone?' },
        { n: 'Order, order line', a: 'c', q: 'An order and its order lines', why: 'A line without an order makes no sense.', hint: 'Can a line stand alone?' },
        { n: 'Book, author', a: 'a', q: 'A book and its author', why: 'The author exists without this book.', hint: 'Is the author a part of the book?' },
        { n: 'Invoice, tax line', a: 'c', q: 'An invoice and its tax lines', why: 'The tax lines are created with the invoice and deleted with it.', hint: 'Who would need a tax line without the invoice?' },
        { n: 'Employee, office', a: 'a', q: 'An employee and an office building', why: 'Both exist on their own.', hint: 'The employee leaves. Is the building torn down?' },
        { n: 'Trip, booking', a: 'c', q: 'A trip in a travel app and the bookings inside this trip', why: 'In this app a booking always belongs to exactly one trip.', hint: 'The bookings are inside the trip.' },
        { n: 'Order, currency', a: 'a', q: 'An order and its currency', why: 'The currency is used by many orders and lives alone.', hint: 'Does the currency belong to one order only?' }
      ], node: ['The next pair', 'Ask: does the second thing make sense without the first?'], note: 'In a real project the answer depends on the business. Discuss the doubtful cases in class.'
    });
  }
}];

/* ---------- Topic 30: a field from a separate object ---------- */
LABS[30] = [{
  title: 'Add a field', build(c, dock) {
    c.view([0, 6, 14.4], [0, 1.8, 0]); c.root.add(c.slab(16, 5)); const F = ['OrderId', 'CustomerName', 'Amount', 'StatusText'], X = i => -6.4 + i * 2.25; const cols = F.map((t, i) => c.cell(t, COL.app, { w: 2.1, h: 1, d: 1.1, size: .3, at: [X(i), 2.9, 0] })); c.node('vw', c.group(...cols), { label: 'Original view ZD3_I_ORDER_##', cls: 'ttl', lp: [-3, 4.7, 0], color: COL.app, title: 'Original view', body: 'It belongs to somebody else. You do not change its text. Four of its fields are shown.' });
    const hook = c.block(.5, .3, .6, GREY, { at: [2, 2.9, 0] }); c.node('hook', hook, { label: 'Permission', lp: [2, 3.55, 0], color: COL.cpu, title: 'Enhancement category', body: 'The owner decides whether fields may be added.' }); const E1 = c.cell('OrderDate', COL.net, { w: 2.1, h: 1, d: 1.1, size: .3 }), E2 = c.cell('ZZGiftNote', COL.sec, { w: 2.1, h: 1, d: 1.1, size: .3 }); c.root.add(E1, E2); const A1 = V(3.4, 2.9, 0), A2 = V(5.6, 2.9, 0), P1 = V(5.4, .62, 2), P2 = V(7, .62, -1.4); c.extra = [[7.4, 3.6, 0]];
    const tf = ['order_id', 'customer_id', 'quantity', 'price', 'order_status', 'order_date'].map((t, i) => c.cell(t, COL.mem, { w: 1.65, h: .6, d: .9, size: .24, at: [-6.6 + i * 1.75, .4, .4] })); c.node('tab', c.group(...tf), { label: 'Order table (some fields)', cls: 'ttl', lp: [-2.3, 1.75, .4], color: COL.mem, title: 'Order table', body: 'The date is already here. Only the view does not show it.' });
    let ok = 1; const st = ui.stat('columns with F8 on the original view', '8', 'app'), place = (a, b) => { E1.visible = a > 0; E2.visible = b > 0; E1.position.copy(a === 2 ? A1 : P1); E2.position.copy(b === 2 ? A2 : P2); tint(E1, COL.net); paint(hook, a ? (ok ? COL.net : COL.bad) : GREY); st.set(String(8 + (a === 2) + (b === 2))); tint(tf[5], a ? COL.net : COL.mem); };
    const steps = () => [
      { t: 'A wish', d: 'A report needs the order date. The table has the field <code>order_date</code>, but the order view does not show it.', act() { place(0, 0); tint(tf[5], COL.cpu); c.glow('tab', 'vw'); } },
      { t: 'Ask for permission', d: ok ? 'The header of the view says <code>#PROJECTION_LIST</code>: the field list may be extended.' : 'The header of the view says <code>#NONE</code>: nobody may extend it.', code: `@AbapCatalog.viewEnhancementCategory: [${ok ? '#PROJECTION_LIST' : '#NONE'}]`, act() { place(0, 0); paint(hook, ok ? COL.net : COL.bad); c.glow('hook'); } },
      { t: 'Write the extension', d: 'A new data definition with an own name. It uses the alias <code>Ord</code> from the original view.', code: D3.ext, act() { place(1, 0); c.glow('tab'); c.send('tab', P1, { n: 3, color: COL.net }); } },
      ...(ok ? [{ t: 'Activate it', d: 'The field is attached to the original view. The text of the original view has not changed by one letter.', act() { place(1, 0); c.glow('hook', 'vw'); c.move(E1, A1, 1, 0, () => place(2, 0)); } },
        { t: 'Everybody sees it', d: 'Open the <b>original</b> view with F8: there are nine columns now. All programs that read this view can use OrderDate.', act() { place(2, 0); c.glow('vw'); } },
        { t: 'A second team', d: 'Another team attaches an own field with an own extension. The two extensions do not disturb each other. The prefix ZZ avoids a clash of names.', act() { place(2, 1); c.glow('hook'); c.move(E2, A2, 1, 0, () => place(2, 2)); } },
        { t: 'After the next upgrade', d: 'The owner delivers a new version of the view. The extensions are separate objects, so they are still there and are attached again.', act() { place(2, 2); c.glow('vw', 'hook'); cols.forEach((x, i) => c.tween({ dur: .8, delay: i * .1, update: k => { x.position.y = 2.9 + Math.sin(k * Math.PI) * .5; } })); } }] : [
        { t: 'The activation fails', d: 'The view does not accept the field. If the view is yours, change the annotation. If not, write an own view on top of it, provided the view is released for use.', act() { place(1, 0); c.glow('hook'); tint(E1, COL.bad); c.move(E1, [3.6, 2.4, 1], .6, 0, () => c.move(E1, P1, .6)); } }])
    ];
    const reset = () => { c.clear(); place(0, 0); }, sp = ui.stepper(c, steps(), reset, { title: 'A new column without touching the view', intro: 'The order view has eight fields. Add a ninth one from outside.' }); dock.append(ui.seg('The owner of the view', [[1, 'allows extensions'], [0, 'does not allow them']], 1, k => { ok = +k; sp.set(steps()); }), sp, ui.row(st), ui.note('The second team and its field are invented. The code of the extension is the one from the class.')); reset();
  }
}, {
  title: 'Possible or not?', build(c, dock) {
    sortLab(c, dock, {
      bins: [['y', 'An extension can do this', COL.net, 'It adds something to the view.'], ['n', 'An extension cannot', COL.bad, 'It would change what the owner has written.']],
      items: [
        { n: 'Add OrderDate', a: 'y', q: 'Add the field <code>order_date</code>, which is already in the table.', why: 'This is the normal case.', hint: 'Is something added or changed?' },
        { n: 'Remove Price', a: 'n', q: 'Remove the field Price from the original view.', why: 'Fields of the owner cannot be removed.', hint: 'Other programs may read this field.' },
        { n: 'Add a formula', a: 'y', q: 'Add <code>Ord.quantity * 2 as DoubleQuantity</code>.', why: 'New calculated fields are allowed.', hint: 'It is a new column.' },
        { n: 'Change the filter', a: 'n', q: 'Change the where part so that cancelled orders appear.', why: 'The filter belongs to the owner. Write an own view.', hint: 'Who has written the filter?' },
        { n: 'Add an association', a: 'y', q: 'Add a new association to another view.', why: 'Associations and their paths can be added.', hint: 'It is an addition.' },
        { n: 'Rename Amount', a: 'n', q: 'Rename Amount to Total in the original view.', why: 'Existing names are fixed, because others use them.', hint: 'What happens to programs that read Amount?' },
        { n: 'New screen label', a: 'n', q: 'Only give Amount another heading in the app.', why: 'That is the job of a metadata extension, not of extend view.', hint: 'No data is added. Think of the next topic.' }
      ], node: ['The next wish', 'Can extend view entity do it?'], note: 'An extension adds. It never removes or changes.'
    });
  }
}];

/* ---------- Topic 31: annotations change the app, layers decide who wins ---------- */
const MD = {
  no: ['No extension', [], '', 'The app opens, but it does not know which columns to show.'],
  std: ['From the class', [['OrderId', 'Order'], ['CustomerName', 'Customer'], ['Amount', 'Amount']], D3.mde, 'Three columns, in the order of their positions.'],
  oth: ['Other positions', [['Amount', 'Amount'], ['CustomerName', 'Customer'], ['OrderId', 'Order']], D3.mde.replace('position: 10', 'position: 40'), 'Order has the position 40 now, so it moves to the right end: 20, 30, 40.'],
  lab: ['Another label', [['OrderId', 'Order'], ['CustomerName', 'Buyer'], ['Amount', 'Amount']], D3.mde.replace("label: 'Customer'", "label: 'Buyer'"), 'Only the heading changes. The field is still CustomerName.']
}; MD.oth[1] = [['CustomerName', 'Customer'], ['Amount', 'Amount'], ['OrderId', 'Order']];
LABS[31] = [{
  title: 'Notes for the screen', build(c, dock) {
    c.view([0, 5.2, 14.6], [0, 2, 0]); c.root.add(c.slab(16, 2)); board(c, 'f8', 'Data preview (F8)', COL.mem, 'Shows the fields of the view. It ignores the notes for the screen.', -4.2, 7.4, 3.9); board(c, 'app', 'Fiori app', COL.app, 'Fiori elements reads the annotations and builds the list.', 4.4, 6.4, 3.9);
    const get = { OrderId: o => o[0], CustomerName: o => custOf(o[1])[1], Amount: o => m2(amtOf(o)), StatusText: o => stText(o[5]) }, L = sheet(c, { at: [-4.2, .35, 0], w: [1.5, 2.1, 1.5, 1.6], head: Object.keys(get), rows: valid().map(o => Object.values(get).map(f => f(o))) }); c.root.add(L.g); const A = live(c); let k = 'no'; const code = h('div'), msg = say();
    const draw = () => { c.finish(); c.clear(); const [, cs, src, why] = MD[k]; if (cs.length) A({ at: [4.4, .35, 0], w: cs.map(() => 1.9), head: cs.map(x => x[1]), hcol: 0x43358f, rows: valid().map(o => cs.map(x => get[x[0]](o))), col: 0x7d6ae0 }); else A({ at: [4.4, 1.9, 0], slots: 1, w: [4.6], rows: [['no columns']], col: GREY }); c.glow('app'); if (cs.length) c.send('f8', 'app', { n: 4, color: COL.app, lift: 2, text: 'annotations' }); code.replaceChildren(...(src ? [codeBlock(src, 'Metadata extension')] : [])); tell(msg, null, `<b>${why}</b> The data preview on the left stays the same.`); };
    dock.append(ui.seg('Metadata extension', Object.entries(MD).map(([a, x]) => [a, x[0]]), k, v => { k = v; draw(); }), msg, code, ui.note('Model of a Fiori list. To see it in a real system, you need a service with a preview, which is part of Day 9. The preview on the left shows four of the eight fields.')); draw();
  }
}, {
  title: 'Which layer wins?', build(c, dock) {
    c.view([0, 6.4, 13.6], [0, 2.2, 0]); c.root.add(c.slab(13, 5)); const LY = [['#CORE', 'Amount', 'SAP, the base'], ['#LOCALIZATION', 'Amount (INR)', 'A country version'], ['#INDUSTRY', 'Net sales', 'An industry solution'], ['#PARTNER', 'Deal value', 'A partner'], ['#CUSTOMER', 'Total', 'The customer']], CL = [COL.db, COL.mem, COL.cpu, COL.sql, COL.net], on = { 0: 1, 4: 1 };
    const bl = LY.map(([l, t, w], i) => { const b = c.cell(l, CL[i], { w: 5.2, h: .62, d: 2, size: .34, at: [-2.4, .4 + i * .82, 0] }); c.node('y' + i, b, { title: l, color: CL[i], body: `${w}. Says: label "${t}".` }); return b; }), out = c.cell('', COL.app, { w: 4, h: 1.4, d: .6, size: .5, at: [4, 1.6, 0] }); c.node('out', out, { label: 'Heading in the app', color: COL.app, title: 'Heading in the app', body: 'The label that the user sees for the field Amount.' }); c.label('highest', V(-5.6, 3.7, 0), {}); c.label('lowest', V(-5.6, .4, 0), {});
    const msg = say(), draw = () => { c.finish(); c.clear(); const a = LY.map((_, i) => i).filter(i => on[i]), w = a[a.length - 1]; bl.forEach((b, i) => { tint(b, on[i] ? CL[i] : GREY); b.scale.y = on[i] ? 1 : .55; }); if (w == null) { setCell(out, 'Amount'); tell(msg, null, 'No metadata extension is active. The label comes from the view or from the data element.'); return; } setCell(out, LY[w][1]); c.glow('y' + w, 'out'); c.send('y' + w, 'out', { n: 3, color: CL[w], lift: 1 }); tell(msg, true, `<b>${LY[w][0]} wins.</b> The heading is "${LY[w][1]}".` + (a.length > 1 ? ` ${a.slice(0, -1).map(i => LY[i][0]).join(', ')} ${a.length > 2 ? 'are' : 'is'} lower and is covered for this one note.`.replace('are lower and is', 'are lower and are') : '')); };
    dock.append(chipRow('Which layers have a note for the label of Amount?', ...LY.map((x, i) => toggle(x[0], !!on[i], v => { if (v) on[i] = 1; else delete on[i]; draw(); }))), msg, codeBlock("@Metadata.layer: #CUSTOMER\nannotate entity ZD3_I_ORDER_## with\n{\n  @UI.lineItem: [{ position: 30, label: 'Total' }]\n  Amount;\n}", 'The note of the customer'), ui.note('The rank of the layers is fixed by SAP. The labels are invented for this lesson.')); draw();
  }
}];

/* ---------- Topic 32: from the tables through the nodes to the report ---------- */
LABS[32] = [{
  title: 'Through the nodes', build(c, dock) {
    c.view([0, 6.6, 15.4], [0, 3, 0]); c.root.add(c.slab(13.4, 4)); const N = [['t1', 'Order table', COL.mem, -3.2, .5, '6 rows. The raw data.'], ['t2', 'Customer table', COL.mem, 3.2, .5, '3 rows with name and city.'], ['p1', 'Projection', COL.db, -3.2, 1.75, 'Chooses columns, removes the cancelled order and calculates the amount.'], ['p2', 'Projection', COL.db, 3.2, 1.75, 'Takes only the number and the city.'], ['j', 'Join', COL.cpu, 0, 3, 'Finds the city for each order.'], ['ag', 'Aggregation', COL.sql, 0, 4.2, 'Adds up the amounts by city.'], ['sem', 'Semantics', COL.net, 0, 5.4, 'City is an attribute, Amount is a measure.']], E = [['t1', 'p1'], ['t2', 'p2'], ['p1', 'j'], ['p2', 'j'], ['j', 'ag'], ['ag', 'sem']];
    N.forEach(([k, n, col, x, y, b]) => c.node(k, c.cell(n, col, { w: 3.4, h: .72, d: 1.1, size: .36, at: [x, y, 0] }), { title: n, color: col, body: b })); const P = Object.fromEntries(N.map(n => [n[0], V(n[3], n[4], 0)])); E.forEach(([a, b]) => c.root.add(c.tube([P[a], P[a].clone().lerp(P[b], .5), P[b]], 0x8fa8d8, { op: .55, r: .05 })));
    const S = (a, b, x = {}) => c.send(P[a].clone().add(V(0, 0, .7)), P[b].clone().add(V(0, 0, .7)), { n: 4, lift: .1, dur: 1, ...x }), st = [ui.stat('rows', '', 'mem'), ui.stat('columns', '', 'app')], set = (r, k) => { st[0].set(String(r)); st[1].set(String(k)); }, J = valid().map(o => [o[0], custOf(o[1])[2], amtOf(o)]), T = (hd, rows) => () => ui.table(hd, rows.map(r => r.map(x => typeof x === 'number' && x % 1 === 0 && x < 10 ? String(x) : typeof x === 'number' ? m3(x) : x)));
    const steps = [
      { t: 'The tables', d: 'The data starts at the bottom: six orders and three customers. For the client one more column exists, which SAP handles by itself.', dom: T(['Order', 'Customer', 'Book', 'Quantity', 'Price', 'Status'], BS.ord), act() { set(6, 7); c.glow('t1', 't2'); } },
      { t: 'Projection: only what we need', d: 'The left projection removes the cancelled order, calculates the amount and passes on three columns. The right one passes on number and city.', dom: T(['Order', 'Customer', 'Amount'], valid().map(o => [o[0], o[1], amtOf(o)])), act() { set(5, 3); c.glow('p1', 'p2'); S('t1', 'p1'); S('t2', 'p2', { n: 3 }); } },
      { t: 'Join: find the city', d: 'The customer number connects both sides. Each order gets the city of its customer.', dom: T(['Order', 'City', 'Amount'], J), act() { set(5, 3); c.glow('j'); S('p1', 'j'); S('p2', 'j', { n: 3 }); } },
      { t: 'Aggregation: add up', d: 'Five rows become two, one for each city. The order number is no longer needed.', dom: T(['City', 'Amount'], totals(J, r => r[1], r => r[2])), act() { set(2, 2); c.glow('ag'); S('j', 'ag'); } },
      { t: 'Semantics: give it a meaning', d: 'City is an attribute, Amount is a measure. Both get clear labels. The report can be read by everyone.', dom: T(['Customer city', 'Sales'], totals(J, r => r[1], r => r[2])), act() { set(2, 2); c.glow('sem'); S('ag', 'sem', { n: 2 }); } },
      { t: 'Nothing was stored', d: 'All steps happen while the report waits for its answer. If an order changes, the next report shows it.', act() { set(2, 2); c.glow('t1', 't2', 'sem'); E.forEach(([a, b], i) => S(a, b, { n: 2, delay: Math.floor(i / 2) * .5 })); } }
    ];
    const reset = () => { c.clear(); st.forEach(x => x.set('0')); }; dock.append(ui.stepper(c, steps, reset, { title: 'How much did we sell in each city?', intro: 'Follow the data from the bottom to the top. The table below shows the result of each node.' }), ui.row(...st), ui.note(D3NOTE + ' SAP HANA may combine several nodes into one step.')); reset();
  }
}, {
  title: 'Which view?', build(c, dock) {
    sortLab(c, dock, {
      bins: [['cds', 'CDS view entity', COL.app, 'Developed in the ABAP system.'], ['cv', 'Calculation view', COL.db, 'Developed inside SAP HANA.'], ['b', 'Both', COL.net, 'True for both kinds of view.']],
      items: [
        { n: 'Written in Eclipse', a: 'cds', q: 'You write it as text with ABAP Development Tools.', why: 'CDS views are ABAP objects.', hint: 'Which one is an ABAP object?' },
        { n: 'Drawn with nodes', a: 'cv', q: 'You connect nodes in a graphical editor.', why: 'That is the editor for SAP HANA modeling.', hint: 'Boxes and lines.' },
        { n: 'Stores no data', a: 'b', q: 'It stores only the definition, not the rows.', why: 'Both are views.', hint: 'What is a view?' },
        { n: 'Base for RAP', a: 'cds', q: 'You need it as data model for a RAP app.', why: 'RAP is built on CDS.', hint: 'RAP belongs to ABAP.' },
        { n: 'HANA calculates', a: 'b', q: 'The work is done by SAP HANA, not by the application server.', why: 'Code pushdown works in both cases.', hint: 'Think of Day 1.' },
        { n: 'Semantics node', a: 'cv', q: 'Its columns get their type in the Semantics node.', why: 'CDS uses annotations for this.', hint: 'Only one of them has nodes.' },
        { n: 'ABAP transport', a: 'cds', q: 'It moves to production with an ABAP transport.', why: 'Calculation views are moved with the tools of SAP HANA.', hint: 'Where is the object stored?' }
      ], node: ['The next sentence', 'Is it true for CDS views, for calculation views, or for both?'], note: 'You can use both in one project. New ABAP developments normally start with CDS.'
    });
  }
}];

/* ---------- Topic 33: a star with dimensions around the numbers ---------- */
LABS[33] = [{
  title: 'Build a star', build(c, dock) {
    c.view([0, 13, 10], [0, .5, 0]); c.root.add(c.slab(15, 8.4)); const f = c.cell('Orders\nquantity, amount', GREY, { w: 3.4, h: 1.5, d: 2, size: .4, at: [0, .75, -.4] }); c.node('fact', f, { color: COL.cpu, title: 'Orders (fact table, cube)', body: 'One row for each order, with quantity and amount, and keys to the dimensions.' });
    const DM = { city: ['Customers', [-5.2, -1.8], 'name, city', 'Dimension with name and city.'], book: ['Books', [5.2, -1.8], 'title', 'Dimension with the title of each book.'], stat: ['Status', [0, 3], 'New, Shipped', 'Dimension with the text for each status.'] }, dm = {}, tb = {}; Object.entries(DM).forEach(([k, [n, [x, z], a, b]]) => { dm[k] = c.cell(`${n}\n${a}`, GREY, { w: 3, h: 1.1, d: 1.4, size: .34, at: [x, .55, z] }); c.node(k, dm[k], { color: COL.mem, title: n, body: b }); const p = V(x, .5, z), q = V(0, .6, 0); tb[k] = c.tube([p, p.clone().lerp(q, .5).add(V(0, .3, 0)), q], COL.net, { op: .8, r: .08 }); c.root.add(tb[k]); });
    const st = (d, cu, star, one) => { Object.keys(DM).forEach(k => { tint(dm[k], d ? COL.mem : GREY); tb[k].visible = !!star && (!one || one === k); }); tint(f, cu ? COL.cpu : GREY); }, BY = { city: ['City', o => custOf(o[1])[2]], book: ['Book', o => o[2]], stat: ['Status', o => stText(o[5])] }, res = k => ui.table([BY[k][0], 'Quantity', 'Sales'], totals(valid(), BY[k][1], o => o[3]).map(([n, q], i) => [n, String(q), m3(totals(valid(), BY[k][1], amtOf)[i][1])]));
    const steps = [
      { t: 'Dimensions describe', d: 'Customers, books and status texts. They contain only attributes. You could read them alone, but there is nothing to add up.', act() { st(1, 0, 0); c.glow('city', 'book', 'stat'); } },
      { t: 'The cube counts', d: 'The orders have the numbers: quantity and amount. The cube adds them up. It knows the customer only as a number.', act() { st(0, 1, 0); c.glow('fact'); } },
      { t: 'The question of the manager', d: '"How much did we sell in each city?" The amount is in the cube, and the city is in the customer dimension. Each view alone cannot answer.', act() { st(1, 1, 0); c.glow('fact', 'city'); } },
      { t: 'The star join', d: 'The numbers stay in the middle, and the dimensions are joined around them. This is a <b>cube with star join</b>.', act() { st(1, 1, 1); c.glow('fact', 'city', 'book', 'stat'); Object.keys(DM).forEach(k => c.send(k, 'fact', { n: 2, lift: .8 })); } },
      { t: 'Only the needed ray', d: 'For sales by city SAP HANA needs the orders and the customers. The other dimensions can stay out of the work.', dom: () => res('city'), act() { st(1, 1, 1, 'city'); c.glow('fact', 'city'); c.send('city', 'fact', { n: 4, lift: .8 }); } }
    ];
    const reset = () => { c.clear(); st(0, 0, 0); }, box = h('div'), out = h('div'), sp = ui.stepper(c, steps, reset, { title: 'Dimension, cube, star join', intro: 'Build the three types of view one after the other.' }), ask = k => { c.finish(); c.clear(); st(1, 1, 1, k); c.glow('fact', k); c.send(k, 'fact', { n: 4, lift: .8 }); out.replaceChildren(res(k), h('p.result', `Total: ${m3(sum(valid().map(amtOf)))}. It is the same for every question, because only the grouping changes.`)); };
    const q = h('div', ui.seg('Sales by', [['city', 'Sales by city'], ['book', 'Sales by book'], ['stat', 'Sales by status']], 'city', ask), out); dock.append(ui.seg('Mode', [['b', 'Build the star'], ['q', 'Ask the star']], 'b', m => { c.finish(); box.replaceChildren(m === 'b' ? sp : q); if (m === 'b') sp.set(steps); else ask('city'); }), box, ui.note(D3NOTE + ' You practise the star join on Day 4.')); box.append(sp); reset();
  }
}, {
  title: 'Which type?', build(c, dock) {
    sortLab(c, dock, {
      bins: [['d', 'Dimension', COL.mem, 'Describes things. Attributes only.'], ['c', 'Cube', COL.cpu, 'Numbers to add up, with attributes from the same data.'], ['s', 'Star join', COL.net, 'Cube with star join: numbers plus dimension views.'], ['q', 'SQL access only', COL.sto, 'For programs and other views, not for reporting tools.']],
      items: [
        { n: 'Books, authors', a: 'd', q: 'A list of all books with title and author, to be used in many reports.', why: 'It describes things and has no numbers to add up.', hint: 'Is there a number to add up?' },
        { n: 'Quantity by book', a: 'c', q: 'Sold quantity by book title. Both columns are in the order table.', why: 'A measure and an attribute from the same data are enough for a cube.', hint: 'Do you need descriptions from another view?' },
        { n: 'Sales by city', a: 's', q: 'Order amounts by city. The city comes from the existing customer dimension.', why: 'The numbers are connected with a dimension view.', hint: 'Two views must work together.' },
        { n: 'Helper view', a: 'q', q: 'A helper view that only one SQL program reads. It should not appear in the reporting tool.', why: 'That is the purpose of this type.', hint: 'Who should not see it?' },
        { n: 'City list', a: 'd', q: 'All cities with state and country.', why: 'Master data without measures.', hint: 'What would you add up?' },
        { n: 'By city and month', a: 's', q: 'Sales by city, month and publisher, with three dimension views.', why: 'Several dimensions around the numbers form a star.', hint: 'Count the dimension views.' }
      ], node: ['The next request', 'Which type of calculation view fits?'], note: 'A cube with star join is also a cube. Choose it when descriptions come from dimension views.'
    });
  }
}];

/* ---------- Topic 34: the settings of the Semantics node ---------- */
LABS[34] = [{
  title: 'Serve the result', build(c, dock) {
    c.view([0, 4.8, 12.6], [0, 2, 0]); c.root.add(c.slab(12.8, 2)); board(c, 'rep', 'What the user sees', COL.app, 'The report. Its data is always the same. Only the settings change.', 0, 12, 4.25); const T = live(c), R = [['0001', 'Asha', 'Vadodara', 2, 450.5], ['0002', 'Ravi', 'Surat', 1, 620], ['0003', 'Meena', 'Vadodara', 2, 540], ['0005', 'Zoya', null, 1, 500]], C = [['CUST_ID', 'Customer number', r => r[0]], ['CUST_NAME', 'Customer', r => r[1]], ['CITY', 'City', r => r[2]], ['QTY', 'Quantity', r => r[3], 1], ['PRICE', 'Unit price', r => r[4], 1], ['AMOUNT', 'Sales', r => r[3] * r[4], 1]], on = {}, msg = say(), st = ui.stat('settings done', '0 of 5', 'net');
    const S = [['type', 'Price is an attribute', 'The report no longer adds up the unit prices.'], ['label', 'Clear labels', 'Everybody can read the headings now.'], ['hide', 'Hide number and price', 'Two columns disappear from the report. The view can still use them.'], ['sort', 'Largest sales first', 'The default order puts the most important row on top.'], ['nul', 'Default for an empty city', 'Zoya has no city. The report says so instead of showing nothing.']];
    const draw = last => { c.finish(); c.clear(); const rows = on.sort ? [...R].sort((a, b) => b[3] * b[4] - a[3] * a[4]) : R, cs = C.filter(x => !(on.hide && /CUST_ID|PRICE/.test(x[0]))), f = (x, v) => v == null ? (on.nul ? 'Not given' : '') : x[0] === 'QTY' ? String(v) : typeof v === 'number' ? m2(v) : v, tot = x => !x[3] ? (x[0] === cs[0][0] ? 'Total' : '') : x[0] === 'PRICE' && on.type ? '' : f(x, sum(R.map(x[2]))); T({ at: [0, .35, 0], w: cs.map(() => on.hide ? 2.5 : 1.85), rh: .56, size: .27, head: cs.map(x => on.label ? x[1] : x[0]), hcol: 0x43358f, rows: [...rows.map(r => cs.map(x => f(x, x[2](r)))), cs.map(tot)], tint: (r, k) => r === R.length ? (cs[k][0] === 'PRICE' && !on.type ? COL.bad : 0x2b4a86) : rows[r][2] == null && cs[k][0] === 'CITY' ? (on.nul ? COL.net : COL.bad) : 0x7d6ae0 }); c.glow('rep'); const n = Object.keys(on).length; st.set(`${n} of 5`); tell(msg, n === 5 ? true : null, (last ? S.find(x => x[0] === last)[2] : n ? '' : 'The numbers are right, but the report is hard to use. The red cells are misleading.') + (n === 5 ? ' <b>All five settings are done. The data itself has not changed.</b>' : !on.type ? ' The sum of the unit prices, 2110.50, means nothing.' : '')); };
    const chips = S.map(([k, n]) => toggle(n, false, v => { if (v) on[k] = 1; else delete on[k]; draw(v ? k : null); })); dock.append((x => { x.classList.add('plain'); return x; })(chipRow('Settings in the Semantics node', ...chips)), ui.row(st, ui.btn('Start again', () => { S.forEach(([k], i) => { delete on[k]; chips[i].set(false); }); draw(); }, 'ghost', 'rotate-ccw')), msg, ui.note('One order for each customer. Zoya and her order were added for this lab, so that one city is empty. A real report hides nulls and formats numbers in its own way.')); draw();
  }
}, {
  title: 'Attribute or measure?', build(c, dock) {
    sortLab(c, dock, {
      bins: [['a', 'Attribute', COL.mem, 'Describes the row. Used to group and filter.'], ['m', 'Measure', COL.cpu, 'A number that makes sense when it is added up.']],
      items: [
        { n: 'City', a: 'a', q: 'City of the customer', why: 'A text can only describe.', hint: 'Can you add up cities?' },
        { n: 'Quantity', a: 'm', q: 'Number of books in an order', why: 'The sum is the number of all sold books.', hint: 'Try the sum: 2 books plus 3 books.' },
        { n: 'Customer number', a: 'a', q: 'Customer number, for example 0001', why: 'It has digits, but 0001 plus 0002 is not a customer.', hint: 'Does the sum make sense?' },
        { n: 'Order amount', a: 'm', q: 'Amount of an order', why: 'The sum is the turnover.', hint: 'What does the sum say?' },
        { n: 'Year', a: 'a', q: 'Year of the order, for example 2026', why: 'You group by year. The sum of years means nothing.', hint: '2026 plus 2026 is 4052.' },
        { n: 'Unit price', a: 'a', q: 'Price of one book, only for display', why: 'The sum of unit prices has no meaning.', hint: 'Would you pay the sum of all unit prices?' },
        { n: 'Weight of the parcel', a: 'm', q: 'Weight of each parcel in kilograms', why: 'The sum tells you how much the van must carry.', hint: 'Think of the van.' }
      ], node: ['The next column', 'Add it up in your mind. Does the sum mean something?'], note: 'A unit price can be a measure if you show the average or the maximum instead of the sum.'
    });
  }
}];

/* ---------- Topic 35: choose columns and rows ---------- */
LABS[35] = [{
  title: 'Pack the suitcase', build(c, dock) {
    c.view([0, 5.6, 16], [0, 3.6, 0]); c.root.add(c.slab(13.2, 2)); board(c, 'tab', 'Input: order table', COL.mem, 'Six rows and seven columns. The client column is not shown.', 0, 12.6, 3.25); board(c, 'prj', 'Output of the projection', COL.db, 'Only this part goes to the next node.', 0, 12.6, 3.25, 0, 4.1);
    const CN = ['order_id', 'customer_id', 'book_title', 'quantity', 'price', 'order_date', 'status'], W = [1.6, 1.6, 2.2, 1.4, 1.4, 1.8, 1.2], D = BS.ord.map(o => [o[0], o[1], o[2], o[3], m2(o[4]), '2026-12-30', o[5]]), need = [1, 2, 3, 4], on = Object.fromEntries(CN.map((_, i) => [i, 1])), msg = say(), st = [ui.stat('of 42 values passed on', '42', 'mem'), ui.stat('rows', '6', 'app'), ui.stat('columns', '7', 'app')], code = h('div'), I = live(c), O = live(c); let fil = 0;
    const draw = () => { c.finish(); c.clear(); const cs = CN.map((_, i) => i).filter(i => on[i]), rs = D.filter(r => !fil || r[6] !== 'C'); I({ at: [0, .2, 0], rh: .37, size: .22, w: W, head: CN, rows: D, tint: (r, k) => on[k] && (!fil || D[r][6] !== 'C') ? null : GREY }); if (cs.length) O({ at: [0, 4.3, 0], slots: 6, rh: .37, size: .22, w: cs.map(i => W[i]), head: cs.map(i => CN[i]), rows: rs.map(r => cs.map(i => r[i])), col: 0x4f8df5 }); else O({ at: [0, 5.2, 0], slots: 1, w: [4], rows: [['no columns']], col: GREY }); st[0].set(String(cs.length * rs.length)); st[1].set(String(rs.length)); st[2].set(String(cs.length)); if (cs.length) c.send('tab', 'prj', { n: Math.min(6, cs.length), lift: .4 }); c.glow('prj'); const miss = need.filter(i => !on[i]), extra = cs.filter(i => !need.includes(i)); code.replaceChildren(...(cs.length ? [codeBlock(`SELECT ${cs.map(i => CN[i] === 'status' ? 'order_status' : CN[i]).join(', ')}\n  FROM zd3_order_##${fil ? "\n  WHERE order_status <> 'C'" : ''}`, 'The same as SQL')] : [])); tell(msg, miss.length ? false : !extra.length && fil ? true : null, miss.length ? `<b>Something is missing.</b> The report needs ${miss.map(i => CN[i]).join(', ')}.` : extra.length ? `It works, but ${extra.length} column${extra.length > 1 ? 's are' : ' is'} carried along for nothing: ${extra.map(i => CN[i]).join(', ')}.` : fil ? '<b>Well packed.</b> 20 values instead of 42, less than half of the work for all nodes above.' : 'The columns are right. Now remove the cancelled order.'); };
    dock.append(h('h3', 'The report needs customer number, book title, quantity and price of valid orders'), chipRow('Columns in the mapping', ...CN.map((n, i) => toggle(n, true, v => { if (v) on[i] = 1; else delete on[i]; draw(); }))), chipRow('Filter expression', toggle('"ORDER_STATUS" <> \'C\'', false, v => { fil = +v; draw(); })), ui.row(...st), msg, code, ui.note('In the drawing of a calculation view the data flows upwards, as here. The filter also works when the status column is not passed on, because it reads the column in the source.')); draw();
  }
}];

/* ---------- Topic 36: join types, a double customer, and the join that is skipped ---------- */
const JD = { ord: [['001001', '0001', 901], ['001002', '0002', 620], ['001004', '0003', 350], ['001007', '0009', 500]], cus: [['0001', 'Asha', 'Vadodara'], ['0002', 'Ravi', 'Surat'], ['0003', 'Meena', 'Vadodara'], ['0004', 'Kabir', 'Pune']] };
/** Joins orders (left) and customers (right). Returns rows as [order or null, customer or null]. */
const joinRows = (type, L, R) => { const out = []; L.forEach(l => { const m = R.filter(r => r[0] === l[1]); m.forEach(r => out.push([l, r])); if (!m.length && /left|full/.test(type)) out.push([l, null]); }); if (/right|full/.test(type)) R.forEach(r => { if (!L.some(l => l[1] === r[0])) out.push([null, r]); }); return out; };
LABS[36] = [{
  title: 'Four join types', build(c, dock) {
    c.view([0, 5.2, 15.4], [0, 2, 0]); c.root.add(c.slab(17.6, 2)); board(c, 'l', 'Left: orders', COL.mem, 'Four orders. The customer 0009 of the last order does not exist.', -6.3, 4.8, 4.4); board(c, 'r', 'Right: customers', COL.cpu, 'Four customers. Kabir has no order.', -.9, 5, 4.4); board(c, 'res', 'Result', COL.net, 'The output of the join node.', 5.7, 6.6, 4.4);
    const A = live(c), B = live(c), C = live(c); let type = 'inner', two = 0; const st = [ui.stat('rows in the result', '', 'net'), ui.stat('sum of the amounts', '', 'cpu')], msg = say(), code = h('div'), TX = { inner: 'Only pairs. The order with the unknown customer and Kabir are both missing.', left: 'All orders stay. The unknown customer has an empty name and city. Kabir is missing.', right: 'All customers stay. Kabir has an empty order. Order 001007 is missing.', full: 'Everything stays. Empty cells show where a partner is missing.' };
    const draw = () => { c.finish(); c.clear(); const L = JD.ord, R = two ? [JD.cus[0], ...JD.cus] : JD.cus, out = joinRows(type, L, R), kl = l => out.some(o => o[0] === l), kr = r => out.some(o => o[1] === r); A({ at: [-6.3, .35, 0], slots: 6, w: [1.4, 1.6, 1.2], head: ['order', 'customer_id', 'amount'], rows: L.map(x => [x[0], x[1], m2(x[2])]), tint: i => kl(L[i]) ? null : COL.bad }); B({ at: [-.9, .35, 0], slots: 6, w: [1.6, 1.3, 1.5], head: ['customer_id', 'name', 'city'], rows: R, tint: i => kr(R[i]) ? 0xc98a2e : COL.bad }); C({ at: [5.7, .35, 0], slots: 6, w: [1.4, 1.3, 1.5, 1.7], head: ['order', 'amount', 'name', 'city'], hcol: 0x1d5a48, rows: out.map(([l, r]) => [l ? l[0] : 'null', l ? m2(l[2]) : 'null', r ? r[1] : 'null', r ? r[2] : 'null']), tint: (i, k) => out[i][k < 2 ? 0 : 1] ? 0x35b48a : GREY }); c.glow('res'); c.send('l', 'res', { n: 4, color: COL.mem, lift: 2.6 }); c.send('r', 'res', { n: 4, color: COL.cpu, lift: 1.6 }); const t = sum(out.map(o => o[0] ? o[0][2] : 0)), ok = sum(L.filter(kl).map(l => l[2])); st[0].set(String(out.length)); st[1].set(m3(t)); code.replaceChildren(codeBlock(`FROM orders ${{ inner: 'INNER', left: 'LEFT OUTER', right: 'RIGHT OUTER', full: 'FULL OUTER' }[type]} JOIN customers\n  ON orders.customer_id = customers.customer_id`, 'The same as SQL')); tell(msg, two ? false : null, TX[type] + (two ? ` <b>Asha is stored twice, so her order appears twice.</b> The sum should be ${m3(ok)}, but it is ${m3(t)}.` : '')); };
    dock.append(ui.seg('Join type', [['inner', 'Inner'], ['left', 'Left outer'], ['right', 'Right outer'], ['full', 'Full outer']], type, v => { type = v; draw(); }), ui.seg('Customer 0001', [[0, 'Asha is stored once'], [1, 'Asha is stored twice']], 0, v => { two = +v; draw(); }), ui.row(...st), msg, code, ui.note('Red rows are lost. Order 001007 and the customer Kabir were added for this lab. They are not in the class tables.')); draw();
  }
}, {
  title: 'The join that is skipped', build(c, dock) {
    c.view([0, 6, 13.4], [0, 1.4, 0]); c.root.add(c.slab(14, 5)); c.node('l', c.cell('Orders\n4 rows', COL.mem, { w: 2.8, h: 1.3, d: 1.3, size: .38, at: [-5, .65, 1.4] }), { title: 'Orders', color: COL.mem, body: 'Four orders with a total of 2,371.00. One of them has an unknown customer.' }); const cu = c.cell('Customers\n4 rows', COL.cpu, { w: 2.8, h: 1.3, d: 1.3, size: .38, at: [-3.4, .65, -1.7] }); c.node('r', cu, { title: 'Customers', color: COL.cpu, body: 'Each customer number appears only once.' }); const jn = c.cell('Join', COL.db, { w: 2.8, h: 1.2, d: 1.6, size: .4, at: [0, .6, 0] }); c.node('j', jn, { title: 'Join node', color: COL.db, body: 'SAP HANA skips it if the result cannot depend on it, or if you have promised that the data is clean.' }); const rp = c.monitor(COL.net, { at: [5, 0, 0], w: 3.4, h: 2.1, size: .4, text: ' ' }); c.node('rep', rp, { label: 'Report', color: COL.net, title: 'Report', body: 'Asks for the amount, or for amount and city.' });
    let ty = 'ref', ct = 0; const msg = say(), NM = { inner: 'Inner join', left: 'Left outer join', ref: 'Referential join' }, calc = (t, k) => { const run = t === 'inner' || !!k; return { run, rows: joinRows(!run ? 'left' : t === 'left' ? 'left' : 'inner', JD.ord, JD.cus) }; }, tot = r => sum(r.rows.map(x => x[0][2])), tb = h('div');
    const draw = () => { c.finish(); c.clear(); const r = calc(ty, ct); setCell(jn, r.run ? 'Join runs' : 'Skipped', r.run ? COL.db : GREY); tint(cu, r.run ? COL.cpu : GREY); rp.txt.set(`${r.rows.length} orders\n${m3(tot(r))}`); c.glow('rep', ...(r.run ? ['j', 'r'] : [])); c.send('l', r.run ? 'j' : 'rep', { n: 4, color: COL.mem, lift: r.run ? .6 : 2 }); if (r.run) { c.send('r', 'j', { n: 4, color: COL.cpu, lift: .6 }); c.send('j', 'rep', { n: 3, delay: 1, lift: .6 }); } tb.replaceChildren(ui.table(['Join type', 'Amount only', 'Amount and city'], Object.keys(NM).map(t => [NM[t], ...[0, 1].map(k => { const q = calc(t, k); return `${m3(tot(q))} (${q.rows.length} rows, join ${q.run ? 'runs' : 'skipped'})`; })]))); tell(msg, ty === 'ref' ? false : null, ty === 'ref' ? '<b>The total depends on the columns you ask for.</b> With "Amount only" the join is skipped, and all four orders count. With the city it runs like an inner join and loses order 001007. The promise "every order has a customer" was not true.' : ty === 'left' ? 'The total is always the same, because no order can get lost. The join can still be skipped when the city is not needed.' : 'The join always runs, because it may remove orders. The total is the same for both questions, but order 001007 is missing.'); };
    dock.append(ui.seg('Join type', Object.entries(NM), ty, v => { ty = v; draw(); }), named('The report asks for', ui.seg('The report asks for', [[0, 'Amount only'], [1, 'Amount and city']], 0, v => { ct = +v; draw(); })), msg, tb, ui.note('Assumption: the cardinality is set to n..1, so each order has at most one customer. Whether SAP HANA really skips a join is decided by its optimizer.')); draw();
  }
}];

/* ---------- Topic 37: union, intersect, minus, and plan with actual ---------- */
const SETS = { a: ['ABAP Basics', 'SQL Guide', 'HANA Story'], b: ['ABAP Basics', 'SQL Guide', 'Fiori Design'] };
const setOp = { all: (a, b) => [...a.map(x => [x, 'a']), ...b.map(x => [x, 'b'])], dis: (a, b) => [...a.map(x => [x, b.includes(x) ? 'ab' : 'a']), ...b.filter(x => !a.includes(x)).map(x => [x, 'b'])], int: (a, b) => a.filter(x => b.includes(x)).map(x => [x, 'ab']), mab: (a, b) => a.filter(x => !b.includes(x)).map(x => [x, 'a']), mba: (a, b) => b.filter(x => !a.includes(x)).map(x => [x, 'b']) };
LABS[37] = [{
  title: 'Compare two lists', build(c, dock) {
    c.view([0, 5.4, 14.4], [0, 2, 0]); c.root.add(c.slab(15.6, 2)); board(c, 'a', 'Sold in the shop', COL.mem, 'The first set: three books.', -5.6, 4, 4.4); board(c, 'b', 'Sold online', COL.cpu, 'The second set: three books.', 5.6, 4, 4.4); board(c, 'res', 'Result', COL.net, 'The output of the node.', 0, 5, 4.4); const CO = { a: COL.mem, b: COL.cpu, ab: COL.net }, Y = (i, n = 3) => .55 + (n - 1 - i) * .62, mk = (t, x, i, col) => { const q = c.cell(t, col, { w: 3.4, h: .52, d: .4, size: .32, at: [x, Y(i), 0] }); c.root.add(q); return q; }; const L = SETS.a.map((t, i) => mk(t, -5.6, i, COL.mem)), R = SETS.b.map((t, i) => mk(t, 5.6, i, COL.cpu)); let out = [];
    const OP = { all: ['Union', 'UNION ALL', 'Both lists below each other. Two books appear twice, because nothing is removed.'], dis: ['Union, distinct', 'UNION', 'Each book appears once. In a calculation view you put an aggregation node on top of the union.'], int: ['Intersect', 'INTERSECT', 'Only the books that were sold in both places.'], mab: ['Shop minus online', 'EXCEPT', 'Only the books that were sold in the shop and never online.'], mba: ['Online minus shop', 'EXCEPT', 'The same node with the sources switched. The answer is another book.'] }, st = ui.stat('rows in the result', '', 'net'), msg = say(), code = h('div');
    const run = k => { c.finish(); c.clear(); out.forEach(x => c.remove(x)); const r = setOp[k](SETS.a, SETS.b), sw = k === 'mba'; c.glow('res'); out = r.map(([t, w], i) => { const src = w === 'b' ? [5.6, R[SETS.b.indexOf(t)].position.y] : [-5.6, L[SETS.a.indexOf(t)].position.y], q = c.cell(t, CO[w], { w: 3.8, h: .52, d: .4, size: .32, at: [src[0], src[1], .3] }); c.root.add(q); c.move(q, [0, Y(i, r.length), .1], .9, i * .12); return q; }); st.set(String(r.length)); code.replaceChildren(codeBlock(`SELECT book_title FROM ${sw ? 'online_orders' : 'shop_orders'}\n${OP[k][1]}\nSELECT book_title FROM ${sw ? 'shop_orders' : 'online_orders'}`, 'The same as SQL')); tell(msg, null, `<b>${OP[k][0]}.</b> ${OP[k][2]}`); };
    dock.append(ui.seg('Node', Object.entries(OP).map(([k, x]) => [k, x[0]]), 'all', run), ui.row(st), msg, code, ui.note('Ask the class for the result before you click. Blue: only in the shop. Orange: only online. Green: in both. The online shop was added for this lab.')); run('all');
  }
}, {
  title: 'Plan and actual', build(c, dock) {
    c.view([0, 5.6, 14.8], [0, 2.2, 0]); c.root.add(c.slab(16.2, 2)); board(c, 'pl', 'Plan', COL.sql, 'What the manager wants to sell in each city.', -5.8, 4.4, 2.6); board(c, 'ac', 'Actual', COL.mem, 'What was really sold. Pune has no sales.', 5.8, 4.4, 2.6); board(c, 'un', 'Output', COL.net, 'The result of the node.', 0, 6.4, 4.7); const PL = [['Vadodara', 3000], ['Surat', 1000], ['Pune', 500]], AC = totals(valid(), o => custOf(o[1])[2], amtOf), S = (d, x, rows, col) => { const q = sheet(c, { at: [x, .35, 0], slots: 3, w: [1.9, 1.7], head: ['City', 'Value'], rows: rows.map(r => [r[0], m2(r[1])]), col }); c.root.add(q.g); }; S(0, -5.8, PL, 0xa968b8); S(0, 5.8, AC, ROWC); const U = live(c), st = ui.stat('rows in the output', '0', 'net');
    const std = [...PL.map(r => [r[0], 'Plan', m2(r[1])]), ...AC.map(r => [r[0], 'Actual', m2(r[1])])], con = [...PL.map(r => [r[0], m2(r[1]), '0.00']), ...AC.map(r => [r[0], '0.00', m2(r[1])])], agg = PL.map(r => [r[0], m2(r[1]), m2((AC.find(x => x[0] === r[0]) || [0, 0])[1])]), show = (hd, rows, t) => { U({ at: [0, .35, 0], slots: 6, w: [1.9, 1.9, 1.9], head: hd, hcol: 0x1d5a48, rows, tint: t }); st.set(String(rows.length)); }, two = n => (r, k) => k && +(n[r][k]) === 0 ? GREY : k === 1 ? 0xa968b8 : k === 2 ? ROWC : 0x35b48a, go = f => { c.send('pl', 'un', { n: 3, color: COL.sql, lift: 1.6 }); c.send('ac', 'un', { n: 2, color: COL.mem, lift: 1.6, done: f }); };
    const steps = [
      { t: 'Two lists, one question', d: 'Did each city reach its plan? The plan has three cities, and the sales have two.', act() { show(['City', '', ''], []); c.glow('pl', 'ac'); } },
      { t: 'Standard union', d: 'All rows stand below each other, with one column for the value. The column TYPE says where a row comes from. It is correct, but plan and actual are hard to compare.', act() { c.glow('un'); go(() => show(['City', 'TYPE', 'Value'], std, r => r < 3 ? 0xa968b8 : ROWC)); } },
      { t: 'Union with constant values', d: 'Now each source has an own column. The plan fills PLAN and puts 0 into ACTUAL. The sales do the opposite.', act() { c.glow('un'); go(() => show(['City', 'PLAN', 'ACTUAL'], con, two(con))); } },
      { t: 'Add up', d: 'An aggregation above the union adds up the rows by city. The zeros do not disturb. Both numbers stand side by side.', act() { c.glow('un'); show(['City', 'PLAN', 'ACTUAL'], agg, two(agg)); } },
      { t: 'Pune is not lost', d: 'Pune has a plan but no sales. An inner join would drop it. The union keeps it, and the manager sees the 0.', act() { c.glow('un'); show(['City', 'PLAN', 'ACTUAL'], agg, (r, k) => r === 2 ? COL.cpu : two(agg)(r, k)); } }
    ];
    const reset = () => { c.clear(); show(['City', '', ''], []); }; dock.append(ui.stepper(c, steps, reset, { title: 'Union instead of join', intro: 'A classic task for reports: plan and actual numbers in one row.' }), ui.row(st), ui.note('The plan numbers are invented. The actual numbers are the valid orders of the Book Shop.')); reset();
  }
}];

/* ---------- Topic 38: restricted and calculated columns, and the order of multiply and add ---------- */
LABS[38] = [{
  title: 'Two totals', build(c, dock) {
    c.view([0, 5, 13.4], [0, 2.2, 0]); c.root.add(c.slab(13.6, 2)); board(c, 'rep', 'Aggregation node', COL.sql, 'Five valid orders and a total line.', 0, 13, 4.85); const T = live(c), V5 = valid(); let city = 'Vadodara'; const ct = o => custOf(o[1])[2], tot = () => sum(V5.map(amtOf)), part = () => sum(V5.filter(o => ct(o) === city).map(amtOf)), pc = () => (part() / tot() * 100).toFixed(0) + '%';
    const show = (a, r, s, p, f) => { const rows = f ? V5.filter(o => ct(o) === city) : V5, hd = ['Order', 'City', 'Quantity', 'Price'], w = [1.6, 1.9, 1.6, 1.6]; if (a) { hd.push('Amount'); w.push(1.8); } if (r) { hd.push(city + ' sales'); w.push(2.5); } const body = rows.map(o => [o[0], ct(o), o[3], m2(o[4]), ...(a ? [m2(amtOf(o))] : []), ...(r ? [ct(o) === city ? m2(amtOf(o)) : '0.00'] : [])]); if (s) body.push([p ? 'Share ' + pc() : 'Total', '', String(sum(rows.map(o => o[3]))), '', m2(sum(rows.map(amtOf))), ...(r ? [m2(part())] : [])]); T({ at: [0, .35, 0], slots: 6, rh: .56, size: .28, w, head: hd, rows: body, tint: (i, k) => i === rows.length ? (p && k === 0 ? COL.net : 0x2b4a86) : k === 4 ? COL.cpu : k === 5 ? (ct(rows[i]) === city ? COL.net : GREY) : null }); };
    const steps = () => [
      { t: 'Five valid orders', d: 'Quantity and price are in the table. The city comes from the customer.', act() { show(); c.glow('rep'); } },
      { t: 'A calculated column', d: 'Amount = Quantity x Price, worked out for each row.', code: 'QUANTITY * PRICE', act() { show(1); c.glow('rep'); } },
      { t: 'Add up', d: `The total of all cities is <b>${m3(tot())}</b>.`, act() { show(1, 0, 1); c.glow('rep'); } },
      { t: 'A restricted column', d: `The same measure, but only for rows with the city ${city}. The other rows count 0 in this column, and they stay in the report.`, code: `sum( case when CITY = '${city}' then AMOUNT else 0 end )`, act() { show(1, 1, 1); c.glow('rep'); } },
      { t: 'A share in percent', d: `A calculated column can use the restricted one: ${m3(part())} of ${m3(tot())} is <b>${pc()}</b>. This is calculated after adding up.`, act() { show(1, 1, 1, 1); c.glow('rep'); } },
      { t: 'What if we had used a filter?', d: `The other rows are gone, and so is the total of all cities. The report knows only ${city} now, and the share cannot be calculated.`, code: `CITY = '${city}'`, act() { show(1, 0, 1, 0, 1); c.glow('rep'); } }
    ];
    const reset = () => { c.clear(); show(); }, sp = ui.stepper(c, steps(), reset, { title: 'All sales beside the sales of one city', intro: 'Question of the manager: how much of our sales comes from one city?' }); dock.append(ui.seg('City', [['Vadodara', 'Vadodara'], ['Surat', 'Surat']], city, k => { city = k; sp.set(steps()); }), sp, ui.note(D3NOTE)); reset();
  }
}, {
  title: 'Multiply first', build(c, dock) {
    c.view([0, 11, 9], [0, 0, 0]); const G = new THREE.Group(); c.root.add(G); c.root.add(c.slab(15, 8.4)); c.extra = [[-7, .5, 4], [7, .5, -4]]; const v = { q1: 2, p1: 100, q2: 1, p2: 300 }, st = [ui.stat('correct: first multiply, then add', '', 'net'), ui.stat('wrong: first add, then multiply', '', 'sec')], msg = say(); let labs = [];
    c.node('ok', c.block(6.6, .05, 7.6, 0x173a33, { at: [-3.6, .02, 0] }), { label: 'Correct: two bills', cls: 'ttl', lp: [-3.6, .1, 4.3], color: COL.net, title: 'Correct', body: 'Each order is a rectangle: quantity times price. The total is both areas together.' }); c.node('no', c.block(6.6, .05, 7.6, 0x3a1f2a, { at: [3.6, .02, 0] }), { label: 'Wrong: totals multiplied', cls: 'ttl', lp: [3.6, .1, 4.3], color: COL.sec, title: 'Wrong', body: 'One large rectangle: all quantities times all prices. The red parts belong to no order.' });
    const draw = () => { c.finish(); [...G.children].forEach(x => c.remove(x)); labs.forEach(l => c.unlabel(l)); labs = []; const Q = v.q1 + v.q2, P = v.p1 + v.p2, sx = 5.6 / Math.max(Q, 1), sz = 6.6 / Math.max(P, 1), rc = (x, z, q, p, col, t) => { const b = c.block(+(q * sx - .06).toFixed(3), .5, +(p * sz - .06).toFixed(3), col, { sharp: true, at: [x + q * sx / 2, .3, z + p * sz / 2] }); G.add(b); if (t) labs.push(c.label(t, V(x + q * sx / 2, .7, z + p * sz / 2), { color: col })); }, a = v.q1 * v.p1, b = v.q2 * v.p2, w = Q * P, X = -6.4, X2 = .8, Z = -3.3; rc(X, Z, v.q1, v.p1, COL.net, `A: ${v.q1} x ${v.p1} = ${fmt(a)}`); rc(X + v.q1 * sx, Z + v.p1 * sz, v.q2, v.p2, COL.mem, `B: ${v.q2} x ${v.p2} = ${fmt(b)}`); rc(X2, Z, v.q1, v.p1, COL.net); rc(X2 + v.q1 * sx, Z + v.p1 * sz, v.q2, v.p2, COL.mem); rc(X2 + v.q1 * sx, Z, v.q2, v.p1, COL.bad, `${v.q2} x ${v.p1}: nobody bought this`); rc(X2, Z + v.p1 * sz, v.q1, v.p2, COL.bad, `${v.q1} x ${v.p2}: nobody bought this`); st[0].set(fmt(a + b)); st[1].set(fmt(w)); tell(msg, false, `Correct: ${v.q1} x ${v.p1} + ${v.q2} x ${v.p2} = <b>${fmt(a + b)}</b>. Wrong: (${v.q1} + ${v.q2}) x (${v.p1} + ${v.p2}) = <b>${fmt(w)}</b>. The red area is ${fmt(w - a - b)} too much.`); c.stage.dirty = true; };
    const sl = (k, l, a, b, f, s) => ui.slider(l, a, b, v[k] / f, x => x * f, x => { v[k] = x; draw(); }, s || String); dock.append(h('div.split', h('div', sl('q1', 'Order A: quantity', 1, 5, 1), sl('p1', 'Order A: price', 2, 10, 50)), h('div', sl('q2', 'Order B: quantity', 1, 5, 1), sl('p2', 'Order B: price', 2, 10, 50))), ui.row(...st), msg, ui.note('Width is the quantity, depth is the price, so the area is the amount. In a calculation view the formula must stand below the aggregation node. For the five Book Shop orders the wrong way gives 20,335.50 instead of 3,848.00.')); draw();
  }
}];

/* ---------- Topic 39: a filter before or after adding up, and the right tool ---------- */
LABS[39] = [{
  title: 'Before or after adding up', build(c, dock) {
    c.view([0, 5.2, 14.8], [0, 2, 0]); c.root.add(c.slab(16.6, 2)); board(c, 'ord', 'Single orders', COL.mem, 'Five valid orders.', -5.8, 4.6, 4); board(c, 'ag', 'Added up by customer', COL.sql, 'The aggregation node. One row for each customer.', 0, 4.6, 4); board(c, 'res', 'Report', COL.net, 'What the user sees.', 5.8, 4.6, 4); const A = live(c), B = live(c), C = live(c), V5 = valid(), nm = o => custOf(o[1])[1]; let wh = 'pre', lim = 600; const msg = say(), code = h('div'), st = [ui.stat('customers in the report', '', 'net'), ui.stat('sum in the report', '', 'cpu')];
    const draw = () => { c.finish(); c.clear(); const pre = wh === 'pre', o1 = pre ? V5.filter(o => amtOf(o) > lim) : V5, t = totals(o1, nm, amtOf), r = pre ? t : t.filter(x => x[1] > lim), G = (d, x, w, hd, rows, col, tn) => d({ at: [x, .35, 0], slots: 5, w, head: hd, rows, col, tint: tn }); G(A, -5.8, [1.4, 1.3, 1.4], ['Order', 'Customer', 'Amount'], V5.map(o => [o[0], nm(o), m2(amtOf(o))]), null, i => o1.includes(V5[i]) ? null : COL.bad); G(B, 0, [2, 2], ['Customer', 'Total'], t.map(x => [x[0], m2(x[1])]), 0xa968b8, i => r.includes(t[i]) ? null : COL.bad); G(C, 5.8, [2, 2], ['Customer', 'Total'], r.map(x => [x[0], m2(x[1])]), 0x35b48a); c.glow(pre ? 'ord' : 'ag'); c.send('ord', 'ag', { n: Math.max(1, o1.length), color: COL.mem, lift: 2.2 }); if (r.length) c.send('ag', 'res', { n: r.length, lift: 2.2, delay: .6 }); st[0].set(String(r.length)); st[1].set(m3(sum(r.map(x => x[1])))); code.replaceChildren(codeBlock(pre ? `SELECT customer, SUM( amount )\n  FROM orders\n  WHERE amount > ${lim}\n  GROUP BY customer` : `SELECT customer, SUM( amount )\n  FROM orders\n  GROUP BY customer\n  HAVING SUM( amount ) > ${lim}`, 'The same as SQL')); tell(msg, null, pre ? `Question: "Add up only the <b>single orders</b> above ${fmt(lim)}." The red orders are removed first, so they are missing in the totals.` : `Question: "Which <b>customers</b> have more than ${fmt(lim)} in total?" All orders are added up first. Then the red totals are removed.`); };
    dock.append(ui.seg('Place of the filter', [['pre', 'Before adding up'], ['post', 'After adding up']], wh, v => { wh = v; draw(); }), ui.slider('Limit', 0, 20, 6, x => x * 100, v => { lim = v; draw(); }, v => 'more than ' + fmt(v)), ui.row(...st), msg, code, ui.note('Set the limit to 600 and compare Meena: 1,080 before, 1,430 after. Both numbers are correct, but they answer different questions.')); draw();
  }
}, {
  title: 'Which tool?', build(c, dock) {
    sortLab(c, dock, {
      bins: [['n', 'Filter in a low node', COL.mem, 'Fixed, and as early as possible.'], ['h', 'Filter after adding up', COL.sql, 'A condition on a total.'], ['r', 'Restricted column', COL.net, 'Only one column is limited. All rows stay.'], ['v', 'Variable', COL.cpu, 'The user chooses the value. More on Day 4.']],
      items: [
        { n: 'No cancelled orders', a: 'n', q: 'Cancelled orders never count, for nobody.', why: 'A fixed rule for rows belongs as low as possible.', hint: 'Does it depend on the user or on a total?' },
        { n: 'Total above 1,000', a: 'h', q: 'Show only customers with more than 1,000 in total.', why: 'The total exists only after the aggregation.', hint: 'When is the total known?' },
        { n: 'All and Surat', a: 'r', q: 'Show all sales and beside them the sales of Surat.', why: 'The other cities must stay in the report.', hint: 'May the other rows disappear?' },
        { n: 'User types a city', a: 'v', q: 'At the start the user chooses the city.', why: 'The value is not known when the view is built.', hint: 'Who knows the value?' },
        { n: 'New and shipped', a: 'r', q: 'Two columns: sales of new orders and sales of shipped orders.', why: 'Two restricted columns on the same measure.', hint: 'Two numbers side by side.' },
        { n: 'Only valid rows', a: 'n', q: 'Test orders with the customer number 9999 must be ignored.', why: 'Fixed and for everyone, so remove them at the bottom.', hint: 'It is the same for all users.' },
        { n: 'More than 5 orders', a: 'h', q: 'Show books that were ordered more than five times.', why: 'The number of orders is counted first, then compared.', hint: 'What must be counted first?' }
      ], node: ['The next wish', 'Rows, totals, one column, or the choice of the user?'], note: 'The same thinking helps in ABAP SQL: WHERE, HAVING, CASE inside SUM, and a parameter.'
    });
  }
}];
