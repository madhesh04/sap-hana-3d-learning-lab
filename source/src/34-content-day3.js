/* ============================================================
   MODULE 3e: LEARNING CONTENT, DAY 3
   Advanced CDS and calculation views, part 1: topics 26 to 39, plus the Day 3 assessment.
   The topics cover the Day 3 row of the course planner. The CDS part comes first, in the order of the class.
   All examples use the same Book Shop: three customers and six orders.
   ============================================================ */
DAYS.push({ n: 3, name: 'Day 3: CDS and calculation views', text: 'Views that calculate, link and filter: first in ABAP with CDS, then inside SAP HANA with calculation views.' });
LEVELS.push(
  { id: 'cds', day: 3, name: 'CDS views', text: 'Calculate, filter and link data in a view entity.', s: [26, 27, 28, 29] },
  { id: 'ext', day: 3, name: 'Extend a view', text: 'Add fields and screen settings without touching the original.', s: [30, 31] },
  { id: 'cvw', day: 3, name: 'Calculation views', text: 'The graphical views of SAP HANA, their types and settings.', s: [32, 33, 34] },
  { id: 'nod', day: 3, name: 'Nodes', text: 'Choose, join and combine data sets.', s: [35, 36, 37] },
  { id: 'col', day: 3, name: 'Columns and filters', text: 'New columns, and the right place for a filter.', s: [38, 39] }
);

/* ---------- code shared by texts and labs. Replace ## with your own number. ---------- */
const D3 = {
  cust: `@EndUserText.label : 'Book Shop customers'
@AbapCatalog.enhancement.category : #NOT_EXTENSIBLE
@AbapCatalog.tableCategory : #TRANSPARENT
@AbapCatalog.deliveryClass : #A
@AbapCatalog.dataMaintenance : #RESTRICTED
define table zd3_cust_## {
  key client      : abap.clnt not null;
  key customer_id : zd3_e_custid_## not null;
  customer_name   : abap.char(40);
  city            : abap.char(30);
}`,
  fk: `  customer_id  : zd3_e_custid_##
    with foreign key [0..*,1] zd3_cust_##
      where client = zd3_order_##.client
        and customer_id = zd3_order_##.customer_id;`,
  cview: `@AccessControl.authorizationCheck: #NOT_REQUIRED
@EndUserText.label: 'Book Shop customers'
define view entity ZD3_I_CUSTOMER_##
  as select from zd3_cust_##
{
  key customer_id   as CustomerId,
      customer_name as CustomerName,
      city          as City
}`,
  view: `@AbapCatalog.viewEnhancementCategory: [#PROJECTION_LIST]
@AccessControl.authorizationCheck: #NOT_REQUIRED
@EndUserText.label: 'Book Shop orders'
@Metadata.allowExtensions: true
define view entity ZD3_I_ORDER_##
  as select from zd3_order_## as Ord
  association [0..1] to ZD3_I_CUSTOMER_## as _Customer
    on $projection.CustomerId = _Customer.CustomerId
{
  key Ord.order_id           as OrderId,
      Ord.customer_id        as CustomerId,
      _Customer.CustomerName as CustomerName,
      Ord.book_title         as BookTitle,
      Ord.quantity           as Quantity,
      Ord.price              as Price,
      Ord.quantity * Ord.price as Amount,
      case Ord.order_status
        when 'N' then 'New'
        when 'S' then 'Shipped'
        else 'Other'
      end                    as StatusText,
      _Customer
}
where Ord.order_status <> 'C'`,
  calc: `      Ord.quantity * Ord.price as Amount,
      case Ord.order_status
        when 'N' then 'New'
        when 'S' then 'Shipped'
        else 'Other'
      end                    as StatusText`,
  read: `SELECT FROM zd3_i_order_##
  FIELDS OrderId, CustomerName, \\_Customer-City AS City, Amount
  WHERE StatusText = 'New'
  ORDER BY OrderId
  INTO TABLE @DATA(orders).`,
  ext: `extend view entity ZD3_I_ORDER_## with
{
  Ord.order_date as OrderDate
}`,
  mde: `@Metadata.layer: #CORE
annotate entity ZD3_I_ORDER_## with
{
  @UI.lineItem: [{ position: 10, label: 'Order' }]
  OrderId;
  @UI.lineItem: [{ position: 20, label: 'Customer' }]
  CustomerName;
  @UI.lineItem: [{ position: 30, label: 'Amount' }]
  Amount;
}`,
  root: `define root view entity ZD3_R_ORDER_##
  as select from zd3_order_##
  composition [0..*] of ZD3_R_LINE_## as _Line
{
  key order_id    as OrderId,
      customer_id as CustomerId,
      _Line
}`,
  child: `define view entity ZD3_R_LINE_##
  as select from zd3_line_##
  association to parent ZD3_R_ORDER_## as _Order
    on $projection.OrderId = _Order.OrderId
{
  key order_id   as OrderId,
  key line_no    as LineNumber,
      book_title as BookTitle,
      _Order
}`
};
const HNOTE = 'Calculation views are built inside SAP HANA, in a graphical editor. You need a user for SAP HANA modeling. ABAP Development Tools alone is not enough.';

TOPICS.push({
  id: 26, icon: 'table-2', title: 'CDS entities and SQL views', short: 'CDS entities vs SQL views', abapTitle: 'In class and at work',
  what: ['A <b>view</b> is a saved question to the database. It looks like a table, but it stores no data. Each time you read it, the database reads the tables behind it.', 'A <b>CDS view entity</b> is the modern view in ABAP. You write it as text in Eclipse. A classic <b>SQL view</b> comes from the old ABAP Dictionary and can do much less.'],
  why: ['Tables have short technical names, codes and raw numbers. Without a view, every program must join, calculate and translate them again, and each program may do it a little differently.', 'With a view the rule is written once. All programs, apps and reports read the same result, and SAP HANA does the calculation.'],
  how: ['First come the tables. The Book Shop has <code>zd3_cust_##</code> for customers and <code>zd3_order_##</code> for orders. Replace <code>##</code> with your own number.', 'Then a <b>data definition</b> describes the view with <code>define view entity</code>. When you activate it, the system creates the view in SAP HANA. With F8 you see the rows.'],
  analogy: 'The tables are the store room of the book shop: everything is there, in boxes with codes. The view is the shop window. It shows chosen books with clear names and prices. When something changes in the store room, the window shows it at once, because the window keeps no copy.',
  concepts: [
    ['View', 'A saved question that looks like a table.', 'The database stores only the definition. The rows are read from the tables each time the view is used.', 'A shop window in front of the store room.'],
    ['CDS view entity', 'The current kind of view in ABAP.', 'Defined with <code>define view entity</code> in a data definition. It can hold calculations, conditions, associations and annotations.', 'A modern shop window with labels, lights and links.'],
    ['Classic SQL view', 'The old kind of view, made in the ABAP Dictionary.', 'A database view from transaction SE11. It can choose columns and join tables with an inner join, but it cannot calculate.', 'A plain window. You see the boxes, nothing more.'],
    ['DDIC-based CDS view', 'The first generation of CDS views.', 'Defined with <code>define view</code> and the annotation <code>@AbapCatalog.sqlViewName</code>. It creates a second object, a view in the dictionary. It is obsolete for new work.', 'A window that needs a second frame behind it.'],
    ['Data element and domain', 'The meaning of a field and its technical rule.', 'The domain says "4 digits". The data element says "Customer number" and brings the labels. Many tables can use the same data element.', 'The size of a box, and the sticker on it.'],
    ['Foreign key', 'Says that a field points to the key of another table.', 'The customer number of an order refers to the customer table. It is used for checks and value helps on classic screens. It does not stop a wrong <code>INSERT</code> in ABAP SQL.', 'A note on the order: "For the name, see the customer file."']
  ],
  example: { t: 'The customer view', p: 'The table has the fields <code>customer_id</code>, <code>customer_name</code> and <code>city</code>. The view gives them clear names. It also leaves out the client, because the system handles it for you.', code: D3.cview, cap: 'The first view of the day' },
  technical: ['A view entity creates exactly one view in SAP HANA and no extra object in the ABAP Dictionary. That makes activation faster and removes the second name.', 'In a view entity the rules are stricter than in the old CDS views. For example, annotations stand before the field, and an amount field needs its currency field.', 'The client is handled automatically. You do not see it in the field list, and each user reads only the data of the own client.'],
  table: { cap: 'Three kinds of view', head: ['Aspect', 'Classic SQL view', 'DDIC-based CDS view', 'CDS view entity'], rows: [['Written in', 'Dictionary screens (SE11)', 'Eclipse, as text', 'Eclipse, as text'], ['First words', 'None, it is a form', '<code>define view</code>', '<code>define view entity</code>'], ['Calculations and CASE', 'No', 'Yes', 'Yes'], ['Associations and annotations', 'No', 'Yes', 'Yes'], ['Extra dictionary view', 'It is one', 'Yes', 'No'], ['Use it for', 'Only old programs', 'Only existing views', 'All new work']] },
  abap: ['Order of work in Eclipse: domain, data element, customer table, order table, test data, customer view, order view. Activate each object before you create the next one.', 'Use the same ABAP language version for all objects of the exercise. Otherwise a class may not be allowed to use your table.', 'In real projects money is stored as a currency amount with a currency field next to it. The Book Shop uses a plain decimal number to keep the view simple.'],
  mistakes: ['Using <code>define view</code> from an old example. Write <code>define view entity</code>.', 'Creating the order table before the customer table is active.', 'Thinking the view is empty because of an error. First press F8 on the table. If the table has no rows, the view has none.'],
  myths: [['A view makes a copy of the data.', 'It stores only the question. A changed price in the table is visible in the view at once.'], ['A foreign key makes wrong data impossible.', 'In ABAP it is used for checks on screens. An ABAP SQL INSERT with an unknown customer still works.']],
  terms: [['View', 'A saved question to the database. It stores no data.'], ['CDS view entity', 'The current kind of ABAP view, defined with define view entity.'], ['DDIC-based CDS view', 'The first generation of CDS views, defined with define view. Obsolete for new work.'], ['Data definition', 'The object in Eclipse that contains the source text of a CDS view.'], ['Domain', 'The technical rule of a field, such as four digits.'], ['Data element', 'The meaning of a field, with its labels. It can use a domain.'], ['Foreign key', 'A field that points to the key of another table.']],
  keys: ['A view stores no data. It reads the tables each time.', 'New views start with define view entity.', 'Classic SQL views can choose and join, but not calculate.', 'Domain, data element, table, view: activate them in this order.'],
  quiz: [
    Q('The price in the order table changes. What does the CDS view show at the next read?', ['The old price until the view is activated again', 'The new price', 'Both prices', 'An error'], 1, 'The view stores no data. It reads the table each time.'),
    Q('Which words start a CDS view of the current generation?', ['define view entity', 'create sql view', 'define view with sqlViewName', 'select into view'], 0, 'define view belongs to the older, DDIC-based generation.'),
    TF('A foreign key stops every INSERT with a customer who does not exist.', false, 'It is used for checks on classic screens. An ABAP SQL INSERT is not stopped.'),
    Q('What does a data element add to a domain?', ['Rows of data', 'A second key', 'Meaning and labels', 'A calculated value'], 2, 'The domain holds the technical rule. The data element says what the field means.')
  ]
});

TOPICS.push({
  id: 27, icon: 'calculator', title: 'Calculated fields and filters', short: 'Calculated fields, filters', abapTitle: 'In class and at work',
  what: ['A <b>calculated field</b> is a column that exists only in the view. The database works it out for each row, for example <code>quantity * price</code>.', 'A <b>filter</b> is the <code>where</code> part of the view. It decides which rows the view shows at all.'],
  why: ['Users want the amount, not quantity and price. They want "Shipped", not "S". And they do not want cancelled orders in the list.', 'If the view does this work, no program needs to repeat it, and only useful rows leave the database.'],
  how: ['Write the formula in the field list and give it a name with <code>as</code>. For words instead of codes use <code>case ... when ... then ... else ... end</code>.', 'The filter stands after the closing bracket: <code>where Ord.order_status &lt;&gt; \'C\'</code>. The sign <code>&lt;&gt;</code> means "not equal".'],
  analogy: 'The waiter brings a bill. The kitchen list says "2 x 450.50". The bill shows 901.00, because the total is worked out when the bill is printed. A dish that was cancelled is not on the bill, but the kitchen still has it on its list.',
  concepts: [
    ['Calculated field', 'A column worked out by the view.', 'An expression in the field list with a name after <code>as</code>. It is not stored in any table and is calculated at each read.', 'The total on a bill.'],
    ['CASE', 'Turns a code into a word or another value.', '<code>case field when \'N\' then \'New\' else \'Other\' end</code>. Without an <code>else</code>, rows that match no branch get a null value.', 'A translation list on the wall.'],
    ['WHERE in the view', 'A filter for everyone who uses the view.', 'Rows that do not pass are never part of the result. A program that reads the view cannot bring them back.', 'A door that some rows cannot pass.'],
    ['WHERE in the SELECT', 'A filter for one program only.', 'It is added to the filter of the view when a program reads it. Other programs still see all rows of the view.', 'A question from one customer in the shop.'],
    ['Alias', 'A new name for a field or a table.', '<code>zd3_order_## as Ord</code> names the source, <code>order_id as OrderId</code> names the field. Programs that read the view use only the new field name.', 'A nickname.'],
    ['Code pushdown', 'The database calculates, not the ABAP program.', 'SAP HANA works on the rows where they are stored and sends only the finished result to the application server.', 'The kitchen cuts the cake, and only the slice is brought to the table.']
  ],
  example: { t: 'Amount and status', p: 'Order 001001 has 2 books for 450.50 each and the status N. The view shows Amount 901.00 and StatusText "New". Order 001005 has the status C, so it does not appear. The table still has six orders, and the view shows five.', code: D3.calc + "\n}\nwhere Ord.order_status <> 'C'", cap: 'Part of the order view' },
  technical: ['Inside the same view you can use a calculated field again with <code>$projection</code>, for example <code>$projection.Amount * 2 as DoubleAmount</code>. This works in view entities of newer ABAP releases.', 'In the <code>where</code> part use the field of the source, such as <code>Ord.order_status</code>, not the new name.', 'A comparison with a null value is never true. A row without a status would also disappear with <code>&lt;&gt; \'C\'</code>.', 'For totals there are <code>sum( )</code>, <code>avg( )</code>, <code>min( )</code>, <code>max( )</code> and <code>count( )</code> with <code>group by</code>.'],
  table: { cap: 'Six orders in the table, five in the view', head: ['Order', 'Quantity', 'Price', 'Status', 'Amount', 'StatusText'], rows: [['001001', '2', '450.50', 'N', '901.00', 'New'], ['001002', '1', '620.00', 'S', '620.00', 'Shipped'], ['001003', '3', '299.00', 'S', '897.00', 'Shipped'], ['001004', '1', '350.00', 'N', '350.00', 'New'], ['001005', '4', '450.50', 'C', 'hidden', 'hidden'], ['001006', '2', '540.00', 'N', '1080.00', 'New']] },
  abap: ['Your ABAP program reads <code>Amount</code> like a normal column. It does not multiply anything.', 'Put a rule into the view when it is true for everyone, such as "cancelled orders do not count". Put it into the SELECT when only one program needs it.'],
  mistakes: ['Forgetting <code>as</code> and a name after a formula.', 'Forgetting <code>end</code> after <code>case</code>.', 'Using the new name in the where part of the view, for example <code>where StatusText = \'New\'</code>.', 'Writing a filter for one report into a view that many programs use.'],
  myths: [['The amount is saved in the table when I activate the view.', 'It is saved nowhere. The database calculates it when somebody reads the view.'], ['The filter deletes the cancelled orders.', 'It only hides them. The row stays in the table.']],
  terms: [['Calculated field', 'A column that the view works out for each row. It is not stored.'], ['CASE expression', 'Gives a different value for each case, for example a word for a code.'], ['Filter', 'A condition that decides which rows are shown.'], ['Alias', 'Another name for a field or a data source, given with as.'], ['$projection', 'Refers to a field of the view itself.'], ['Null value', 'No value at all. It is not the same as zero or blank.']],
  keys: ['Formula plus as plus a name gives a calculated field.', 'CASE turns codes into words. Do not forget end.', 'The where of the view is valid for every reader.', 'Calculated fields are stored nowhere.'],
  quiz: [
    Q('Where is the field Amount of the order view stored?', ['In the order table', 'In the customer table', 'In the class that reads it', 'Nowhere'], 3, 'The database calculates it each time the view is read.'),
    Q('The table has 6 orders and one of them has the status C. How many rows does the view show?', ['5', '6', '1', '0'], 0, 'The filter hides the cancelled order. The table still has all six.', { code: "where Ord.order_status <> 'C'" }),
    Q('An order has the status R. Which text does the view show?', ['New', 'Shipped', 'Other', 'R'], 2, 'No WHEN fits, so ELSE is used.', { code: "case Ord.order_status\n  when 'N' then 'New'\n  when 'S' then 'Shipped'\n  else 'Other'\nend as StatusText" }),
    TF('A program can bring back rows that the filter of the view has removed.', false, 'It can only filter further. To see all rows it must read another view or the table.')
  ]
});

TOPICS.push({
  id: 28, icon: 'git-merge', title: 'Associations and path expressions', short: 'Associations and paths', abapTitle: 'In class and at work',
  what: ['An <b>association</b> is a named link from one view to another. The order view has the link <code>_Customer</code> to the customer view.', 'A <b>path expression</b> follows this link to a field: <code>_Customer.CustomerName</code> means "go to the customer of this order and take the name".'],
  why: ['With a join you must write the condition again in every SELECT. With an association you write it once, give it a name, and everybody uses the name.', 'The link is also cheap. As long as nobody asks for a field behind it, the database does not have to read the second table for it.'],
  how: ['Define the link after the source: <code>association [0..1] to ZD3_I_CUSTOMER_## as _Customer on ...</code>. The name starts with an underscore by custom.', 'Use it in the field list, or <b>expose</b> it by writing <code>_Customer</code> as an own entry. Then others can follow the link too, for example your ABAP program.'],
  analogy: 'An order form says "Customer: 0001". You could copy the whole customer file onto each order. It is better to write down where the file is. The association is this note. The path expression is walking to the file and reading one line in it.',
  concepts: [
    ['Association', 'A named link to another view.', 'It has a cardinality, a target, a name and an ON condition. It is a definition only and moves no data by itself.', 'A note that says in which drawer the file is.'],
    ['Path expression', 'Follows the link to a field.', 'In CDS the path uses a dot: <code>_Customer.City</code>. In ABAP SQL it starts with a backslash and uses a hyphen: <code>\\_Customer-City</code>.', 'Walking to the drawer and reading one line.'],
    ['Exposed association', 'A link that others may use.', 'The name of the association stands as an own entry in the field list. Without it, only the view itself can use the link.', 'Handing over the note, not only the answer.'],
    ['Cardinality', 'How many partners one row can have.', '<code>[0..1]</code> means none or one, <code>[1..1]</code> exactly one, <code>[0..*]</code> any number. The system trusts you and does not check the data.', 'One order has one customer. One customer has many orders.'],
    ['$projection', 'A field of the view you are writing.', 'In the ON condition <code>$projection.CustomerId</code> is the field CustomerId of the order view.', 'Pointing at yourself.'],
    ['Join on demand', 'The second table is read only when it is needed.', 'The path is turned into a join when a field behind it is selected. In the field list this is a left outer join, so orders without a customer stay in the result.', 'You go to the drawer only when someone asks for the name.']
  ],
  example: { t: 'The city of the customer', p: 'The order view has no column for the city. It exposes <code>_Customer</code>, so the program can follow the link itself. The three new orders belong to Asha and Meena, and both live in Vadodara.', code: D3.read, cap: 'A path expression in ABAP SQL' },
  technical: ['An association with the cardinality <code>[0..*]</code> can multiply rows. If you follow it from a customer to the orders, a customer with two orders appears twice.', 'A wrong cardinality is dangerous. The database may use it to skip work, and the result can be wrong without any error message.', 'Associations can be followed step by step, for example <code>_Order._Customer.City</code>.', 'The ON condition of an association must use fields that are part of the view. That is why the order view contains CustomerId.'],
  table: { cap: 'Association or join?', head: ['Aspect', 'Join', 'Association'], rows: [['Condition is written', 'In every SELECT again', 'Once, in the view'], ['Second table is read', 'As part of the statement', 'When a field behind the link is used'], ['Fields of the partner', 'Listed one by one', 'Reached with a path'], ['Can be offered to others', 'No', 'Yes, by exposing it'], ['Good for', 'Fields that are always needed', 'Fields that are sometimes needed']] },
  abap: ['Remember the two spellings. CDS: <code>_Customer.City</code>. ABAP: <code>\\_Customer-City</code>.', 'In the data preview (F8) you can right-click a row and follow an association to see the partner rows.', 'SAP\'s released views work in the same way. They offer many associations, so you often need no join of your own.'],
  mistakes: ['Forgetting to expose the association. Then the program reports that it does not know it.', 'Writing a dot in ABAP or a hyphen in CDS.', 'Using <code>[0..1]</code> although there can be many partners.'],
  myths: [['An association is only another word for a join.', 'A join is carried out. An association is a definition that becomes a join only when it is used.'], ['An order without a matching customer disappears.', 'In the field list a path works like a left outer join. The order stays, and the name is empty.']],
  terms: [['Association', 'A named link from one CDS view to another.'], ['Path expression', 'Follows an association to a field of the partner.'], ['Cardinality', 'How many partners a row can have, for example [0..1].'], ['Expose', 'List an association in the view so that others can use it.'], ['Left outer join', 'Keeps all rows of the left side, also without a partner.'], ['ON condition', 'Says which fields must be equal for two rows to belong together.']],
  keys: ['An association is a named link, written once.', 'CDS path: _Customer.City. ABAP path: \\_Customer-City.', 'Expose the association so that others can follow it.', 'No field asked behind the link, no join needed.'],
  quiz: [
    Q('In <code>_Customer.CustomerName</code>, what is <code>_Customer</code>?', ['A database table', 'An association', 'A constant', 'A domain'], 1, 'The path follows the association and takes one field.'),
    Q('How do you write the path to the city in ABAP SQL?', ['_Customer.City', '\\_Customer-City', '@_Customer=>City', '_Customer->City'], 1, 'ABAP SQL uses a backslash at the start and a hyphen. The dot belongs to CDS.'),
    TF('An association that nobody uses always reads the second table.', false, 'It is only a definition. The join is made when a field behind the link is needed.'),
    Q('One customer can have any number of orders, or none. Which cardinality describes the link from customer to orders?', ['[1..1]', '[0..1]', '[0..*]', '[1..0]'], 2, 'The first number is the minimum, the second the maximum. The star means any number.')
  ]
});

TOPICS.push({
  id: 29, icon: 'boxes', title: 'Compositions', short: 'Compositions', abapTitle: 'In class and at work',
  what: ['A <b>composition</b> is a special association between a whole and its parts. An order is the <b>parent</b>, and its order lines are the <b>children</b>.', 'The children have no life of their own. An order line without its order makes no sense.'],
  why: ['The customer and the order are partners, and each can exist alone. An order and its lines belong together: they are created, locked, checked and deleted as one unit.', 'If the system knows this, it can treat them as one <b>business object</b>. RAP, the subject of Day 7, is built on it.'],
  how: ['The parent says: <code>composition [0..*] of ZD3_R_LINE_## as _Line</code>. The child answers: <code>association to parent ZD3_R_ORDER_## as _Order on ...</code>. Both sides are needed.', 'The view at the top is the <b>root</b> and starts with <code>define root view entity</code>.'],
  analogy: 'A book and its pages. The pages are printed with the book and thrown away with the book. The shelf is different: it holds the book, but if you throw away the book, the shelf stays. Pages are a composition, the shelf is an association.',
  concepts: [
    ['Composition', 'A link from the whole to its parts.', 'Written in the parent view with <code>composition [min..max] of child as _Name</code>. It has no ON condition, because the condition comes from the child.', 'A book and its pages.'],
    ['Association to parent', 'The way back from a part to the whole.', 'Written in the child view. The ON condition must contain all key fields of the parent.', 'The book title at the bottom of each page.'],
    ['Root', 'The top of the tree.', 'The one entity that is a child of nobody. It is defined with <code>define root view entity</code>.', 'The cover of the book.'],
    ['Business object', 'The whole tree as one unit.', 'Root and children are saved, locked and checked together. In RAP a behaviour definition describes what users may do with it.', 'The complete book, not single sheets.'],
    ['Existence', 'A child cannot live without its parent.', 'If the order is deleted through the business object, its lines are deleted too. The customer is not deleted, because it is only associated.', 'No book, no pages.'],
    ['Composition tree', 'Parents, children and grandchildren.', 'A child can have own compositions. Each level needs an association to its direct parent.', 'Book, chapter, page.']
  ],
  example: { t: 'An order with lines', p: 'Until now each order of the Book Shop has exactly one book. With order lines, one order can contain many books. The line needs the key of the order, so that it knows where it belongs. This code is only for reading today. The class builds such an object on Day 7.', code: D3.root, cap: 'The parent view, idea only' },
  technical: ['The parent and the child refer to each other. A common order of work is: activate the child with its association to the parent, then add the composition to the parent and activate it.', 'Fields of a child cannot be used inside the parent view, for example in a formula. The composition is only listed there, so that others can follow it.', 'The composition describes the structure. The deleting of the children happens in the business object. A plain <code>DELETE FROM</code> on the order table does not touch the lines.'],
  table: { cap: 'Association or composition?', head: ['Question', 'Association', 'Composition'], rows: [['Relationship', 'Two partners', 'A whole and its parts'], ['Can the partner live alone?', 'Yes', 'No'], ['Delete the first one', 'The partner stays', 'The parts go too'], ['ON condition', 'You write it', 'Comes from the child'], ['Book Shop example', 'Order and customer', 'Order and order lines']] },
  abap: ['Ask one question: "Does the second thing make sense without the first one?" If yes, use an association. If no, use a composition.', 'The child view looks like this: <code>association to parent ZD3_R_ORDER_## as _Order on $projection.OrderId = _Order.OrderId</code>.', 'Today you only need the idea. On Day 7 the tree gets a behaviour and becomes an app.'],
  mistakes: ['Using a composition for the customer. A customer exists without the order.', 'Writing <code>root</code> also on the child view.', 'Forgetting a key field of the parent in the condition of the child.'],
  myths: [['A composition is only a stronger join.', 'It says something about life and death: parts are created and deleted with the whole.'], ['With a composition, a DELETE on the table also removes the lines.', 'Only the business object does that. ABAP SQL deletes exactly the rows you name.']],
  terms: [['Composition', 'A link from a parent to children that cannot exist alone.'], ['Association to parent', 'The link from a child back to its parent.'], ['Root entity', 'The top entity of a composition tree.'], ['Business object', 'Data that belongs together and is handled as one unit, for example an order with its lines.'], ['Child entity', 'A part that belongs to exactly one parent.']],
  keys: ['Composition: a whole and its parts.', 'The parent has composition of, the child has association to parent.', 'Customer and order are only associated.', 'Compositions are the base of RAP business objects.'],
  quiz: [
    Q('Which pair is a composition?', ['Order and customer', 'Book and author', 'Order and order lines', 'Customer and city'], 2, 'A line cannot exist without its order. The other partners can live alone.'),
    Q('What does the child view need?', ['association to parent', 'define root view entity', 'An own service', 'A foreign key with a star'], 0, 'The composition in the parent and the association to the parent in the child belong together.'),
    TF('If an order is deleted through its business object, the customer is deleted too.', false, 'The customer is only associated. The order lines are deleted.'),
    Q('Where does a composition tree start?', ['At the smallest child', 'At the service', 'At the metadata extension', 'At the root entity'], 3, 'The root is the one entity that is nobody\'s child.')
  ]
});

TOPICS.push({
  id: 30, icon: 'puzzle', title: 'Extend view', short: 'Extend view', abapTitle: 'In class and at work',
  what: ['With <code>extend view entity</code> you <b>add fields</b> to an existing CDS view from a separate object. The source text of the original view is not changed.', 'After activation, everybody who reads the original view also sees the new field.'],
  why: ['Often the view belongs to someone else: to SAP, a partner or another team. If you changed it directly, the next upgrade could overwrite your change.', 'With an extension your field lives in your own object. This is the clean core idea of Day 2, used for views.'],
  how: ['The owner of the view must allow it: <code>@AbapCatalog.viewEnhancementCategory: [#PROJECTION_LIST]</code>. The field list may then be extended.', 'You create a new data definition with <code>extend view entity ZD3_I_ORDER_## with</code> and list the new fields. Use the alias of the source, here <code>Ord</code>.'],
  analogy: 'A bus has a hook at the back for a trailer. You do not rebuild the bus. You hang your trailer on the hook, and from now on it goes everywhere the bus goes. Without the hook you cannot attach anything.',
  concepts: [
    ['CDS view extension', 'A separate object that adds fields to a view.', 'A data definition with <code>extend view entity ... with { ... }</code>. One view can have several extensions, for example from different teams.', 'The trailer behind the bus.'],
    ['Enhancement category', 'The permission of the owner.', '<code>@AbapCatalog.viewEnhancementCategory</code> with the value <code>#PROJECTION_LIST</code> for the field list. <code>#NONE</code> forbids extensions. For views with totals or unions there are <code>#GROUP_BY</code> and <code>#UNION</code>.', 'The hook on the bus.'],
    ['Alias of the source', 'The name you use for the table inside the extension.', 'If the view says <code>zd3_order_## as Ord</code>, the extension writes <code>Ord.order_date</code>. That is why the original view should give its table an alias.', 'The name on the door.'],
    ['What you can add', 'Fields, formulas and associations.', 'New columns of the tables the view already reads, calculated fields, and new associations with their paths.', 'More luggage on the trailer.'],
    ['What stays fixed', 'Everything the owner has written.', 'You cannot remove or rename fields, and you cannot change the where part of the view.', 'You cannot repaint the bus.'],
    ['Extending SAP views', 'Possible only where SAP allows it.', 'The view must be released for extension, contract C0. Often SAP offers a special extension view for it, whose name starts with <code>E_</code>.', 'Only buses with an official hook.']
  ],
  example: { t: 'The order date', p: 'The order view shows no date, although the table has the field <code>order_date</code>. The extension adds it. Open the original view with F8, and the column OrderDate is there. The text of the original view is the same as before.', code: D3.ext, cap: 'Data definition ZD3_X_ORDER_##' },
  technical: ['The new field becomes part of the original view for all readers. An error in an extension can therefore disturb the original view, so activate and test it carefully.', 'In customer projects new field names start with a prefix such as <code>ZZ</code>, so that they never meet a field that the owner adds later.', 'Older views with <code>define view</code> are extended with <code>extend view</code>. For view entities the statement is <code>extend view entity</code>.'],
  table: { cap: 'Three ways to get a new field', head: ['Way', 'When', 'After an upgrade'], rows: [['Change the view', 'Only if the view is yours', 'Your own view: no problem. SAP view: a modification'], ['Extend the view', 'The owner allows it, and all readers may see the field', 'Stays'], ['Own view on top', 'Only your program needs the field', 'Stays, if the view below is released']] },
  abap: ['In class this is a short demo at the end. Press F8 on the order view before and after you activate the extension.', 'If only your own report needs the field, write an own view on top. Extend a view when everybody should see the field.'],
  mistakes: ['Writing the table name instead of the alias <code>Ord</code>.', 'Starting the extension while the original view has <code>#NONE</code>.', 'Trying to hide a field with an extension. An extension only adds.'],
  myths: [['An extension creates a second view that I must read.', 'You keep reading the original view. The new field appears there.'], ['With an extension I can correct a wrong filter in an SAP view.', 'The filter belongs to the owner. Write an own view if you need another one.']],
  terms: [['CDS view extension', 'A separate object that adds fields to an existing view.'], ['Enhancement category', 'The annotation that says whether and how a view may be extended.'], ['#PROJECTION_LIST', 'Allows new entries in the field list.'], ['Release contract C0', 'The object is released for extension.'], ['Modification', 'A direct change of an object that belongs to SAP.']],
  keys: ['extend view entity adds fields from a separate object.', 'The owner must allow it with #PROJECTION_LIST.', 'Use the alias of the source, such as Ord.', 'An extension can add, but not remove or change.'],
  quiz: [
    Q('Where do you see the new field after the extension is active?', ['Only in the extension', 'In the original view', 'Only in the table', 'In a copy of the view'], 1, 'The field becomes part of the original view for all readers.'),
    Q('Which value allows new fields in the field list?', ['#NONE', '#CORE', '#PROJECTION_LIST', '#NOT_REQUIRED'], 2, 'It is a value of the annotation viewEnhancementCategory.'),
    TF('With an extension you can delete a field from the original view.', false, 'An extension only adds. The rest belongs to the owner of the view.'),
    Q('The original view says <code>zd3_order_## as Ord</code>. How do you add the date?', ['Ord.order_date as OrderDate', 'order_date into OrderDate', '@Ord-order_date', 'zd3_order_##=>order_date'], 0, 'Inside the extension you use the alias of the source.')
  ]
});

TOPICS.push({
  id: 31, icon: 'tag', title: 'Metadata extensions', short: 'Metadata extensions', abapTitle: 'In class and at work',
  what: ['An <b>annotation</b> is a note on a view or a field, for example "show this column first". It starts with <code>@</code>.', 'A <b>metadata extension</b> is a separate object that holds such notes. The view stays short, and the screen settings are in one place.'],
  why: ['A good Fiori list needs many notes: position, label, search field, group. If all of them stand in the view, nobody can read the view any more.', 'Different teams also have different wishes. With layers a customer can change a label without touching the original.'],
  how: ['The view allows it with <code>@Metadata.allowExtensions: true</code>. The metadata extension says <code>annotate entity ZD3_I_ORDER_## with</code> and lists fields with their notes.', 'It also names a <b>layer</b>, such as <code>@Metadata.layer: #CORE</code>. If two layers say something different about the same field, the higher layer wins.'],
  analogy: 'A book goes to print. The author writes the text. The designer puts sticky notes on it: "large title", "picture on the left". The text is not changed. If the editor-in-chief adds an own sticky note on top, this one counts.',
  concepts: [
    ['Annotation', 'A note for tools and screens.', 'Starts with <code>@</code> and stands before the field. For example <code>@UI.lineItem</code> puts a field into a list.', 'A sticky note.'],
    ['Metadata extension', 'A separate object with notes for a view.', 'Written with <code>annotate entity ... with { ... }</code>. It lists only the fields that get a note.', 'A sheet with all sticky notes.'],
    ['@Metadata.allowExtensions', 'The permission of the view.', 'The value must be <code>true</code> in the header of the view. Otherwise the metadata extension cannot be used with it.', '"Notes welcome" on the cover.'],
    ['Layer', 'The rank of the notes.', 'From low to high: <code>#CORE</code>, <code>#LOCALIZATION</code>, <code>#INDUSTRY</code>, <code>#PARTNER</code>, <code>#CUSTOMER</code>. The highest layer wins for the same note on the same field.', 'The boss\'s note lies on top.'],
    ['@UI.lineItem', 'Makes a field a column of the Fiori list.', '<code>position</code> gives the order, <code>label</code> the heading. Lower numbers stand further left.', 'The seating plan for the columns.'],
    ['Fiori elements', 'Builds the screen from the annotations.', 'Nobody programs the list. The framework reads the notes and the service and creates the page.', 'A printer that follows the sticky notes.']
  ],
  example: { t: 'Three columns for the list', p: 'The order view has eight fields. The metadata extension puts three of them into the list and gives them short headings. Steps of ten leave space for a new column later.', code: D3.mde, cap: 'Metadata extension for the order view' },
  technical: ['Metadata extensions can hold only annotations that are meant for them, mainly for screens, labels and value helps. They cannot change data, formulas or filters.', 'An annotation in a metadata extension is stronger than the same annotation in the view.', 'You see no difference in the data preview with F8. The notes become visible in a Fiori app, for example in the preview of a service on Day 9.'],
  table: { cap: 'Two kinds of extension', head: ['Question', 'Extend view', 'Metadata extension'], rows: [['What does it add?', 'Fields', 'Notes, mostly for the screen'], ['First words', '<code>extend view entity</code>', '<code>annotate entity</code>'], ['Permission in the view', '<code>#PROJECTION_LIST</code>', '<code>allowExtensions: true</code>'], ['Visible with F8?', 'Yes, a new column', 'No'], ['Changes the data?', 'It shows more data', 'No']] },
  abap: ['In Eclipse: right-click the package, New, Other ABAP Repository Object, Core Data Services, Metadata Extension.', 'The order view already has <code>@Metadata.allowExtensions: true</code>, so you can add the extension without changing the view.'],
  mistakes: ['Looking for the new labels in the F8 preview.', 'Forgetting the semicolon after each field. The view uses commas, the metadata extension uses semicolons.', 'Giving two columns the same position.'],
  myths: [['Annotations are comments, so they do nothing.', 'Tools and frameworks read them. They decide how the app looks.'], ['A metadata extension can add a new field.', 'It can only describe fields that already exist. New fields come with extend view.']],
  terms: [['Annotation', 'A note on a view or a field. It starts with @.'], ['Metadata extension', 'A separate object that holds annotations for a view.'], ['Layer', 'The rank of a metadata extension, from #CORE to #CUSTOMER.'], ['@UI.lineItem', 'The annotation that makes a field a list column.'], ['Fiori elements', 'A framework that builds screens from annotations.']],
  keys: ['annotate entity puts screen notes into an own object.', 'The view needs @Metadata.allowExtensions: true.', 'The higher layer wins: #CUSTOMER beats #CORE.', 'No change in the F8 preview. The effect is in the app.'],
  quiz: [
    Q('Which object adds UI annotations to a CDS view from a separate file?', ['Domain', 'Metadata extension', 'Foreign key', 'Composition'], 1, 'It starts with annotate entity and holds the notes for the screen.'),
    Q('The layer #CORE says label "Amount". The layer #CUSTOMER says label "Total". What does the app show?', ['Amount', 'Both labels', 'Total', 'No label'], 2, 'The higher layer wins for the same annotation on the same field.'),
    TF('After you activate a metadata extension, the F8 preview shows the new labels.', false, 'The effect is visible in a Fiori app, not in the data preview.'),
    Q('What must stand in the view so that the extension is allowed?', ['@UI.lineItem', '@Metadata.layer: #CORE', 'define root view entity', '@Metadata.allowExtensions: true'], 3, 'The layer belongs into the metadata extension, the permission into the view.')
  ]
});

TOPICS.push({
  id: 32, icon: 'layers', title: 'Introduction to calculation views', short: 'Calculation views', abapTitle: 'For ABAP developers',
  what: ['A <b>calculation view</b> is a view that you build <b>inside SAP HANA</b>, mostly by drawing. You place boxes, called <b>nodes</b>, and connect them.', 'Data flows from the bottom to the top: from the tables, through the nodes, to the result.'],
  why: ['Reports add up millions of rows in many ways: by city, by month, by book. SAP HANA can do this very fast if the steps are described well.', 'A drawing makes a long calculation easy to follow. Each node does one job, and you can look at the result after each step.'],
  how: ['You create the view in a tool for SAP HANA modeling: SAP Business Application Studio, or SAP Web IDE for SAP HANA. The file is deployed to the database.', 'A typical view has a projection for each table, a join, and an aggregation on top. Above everything stands the <b>Semantics</b> node, which gives the columns their meaning.'],
  analogy: 'A juice factory. Crates of fruit come in at the bottom. The first machine sorts, the next one presses, the next one mixes, and at the top the bottle gets a label. No juice is kept in the machines. They run when someone orders a bottle.',
  concepts: [
    ['Calculation view', 'A view drawn from nodes, inside SAP HANA.', 'Stored as a design file and deployed to the database. It keeps no data and is calculated at each request.', 'The plan of the factory.'],
    ['Node', 'One box with one job.', 'Projection, join, union, aggregation, rank and others. The output of one node is the input of the next.', 'One machine in the line.'],
    ['Data source', 'Where the data comes from.', 'A table, or another calculation view. Views on views make it possible to use a good part again.', 'The crates at the entrance.'],
    ['Semantics node', 'The top box with the meaning of the columns.', 'Every calculation view has it. Here you decide what is a text and what is a number to add up, and which columns are hidden.', 'The label on the bottle.'],
    ['Attribute and measure', 'A description, and a number to add up.', 'City and book title are attributes. Amount and quantity are measures. A report groups by attributes and adds up measures.', 'The kind of fruit, and the litres.'],
    ['Only what is asked', 'The database leaves out unused work.', 'If a report asks for City and Amount only, SAP HANA can skip columns, and sometimes whole nodes, that do not matter for the answer.', 'No order for orange juice, so the orange line stands still.']
  ],
  example: { t: 'Sales by city', p: 'The orders know the customer number, and the customers know the city. The view reads both tables, removes the cancelled order, calculates the amount, joins the city and adds up. Result: Vadodara 3,228.00 and Surat 620.00.' },
  technical: ['Calculation views belong to the database, not to ABAP. They are transported and secured with the tools of SAP HANA.', 'ABAP can reach a calculation view, for example through an AMDP method with SQLScript. This is part of the next days.', 'In new ABAP projects CDS views are the first choice. Calculation views are common in SAP HANA data warehouses and in reports outside the ABAP system.'],
  table: { cap: 'CDS view or calculation view?', head: ['Question', 'CDS view entity', 'Calculation view'], rows: [['Where is it made?', 'In the ABAP system, with Eclipse', 'In SAP HANA, with a modeling tool'], ['How?', 'You write text', 'You draw and connect nodes'], ['Who calculates?', 'SAP HANA', 'SAP HANA'], ['Transport', 'ABAP transport', 'SAP HANA project'], ['Typical use', 'Apps, services, RAP, reports in SAP S/4HANA', 'Large reports and data warehouses on SAP HANA']] },
  abap: ['Compare each node with the CDS view you built today. A projection is the field list and the filter. A join is what <code>_Customer</code> does. An aggregation is <code>sum( )</code> with <code>group by</code>.', HNOTE],
  mistakes: ['Looking for calculation views in ABAP Development Tools.', 'Putting everything into one big view. Small views on top of each other are easier to test and to use again.', 'Taking all columns of a table, although the report needs three.'],
  myths: [['A calculation view stores the results.', 'By default it calculates them at each request. Special features such as a cache are optional.'], ['CDS views replace SAP HANA, so they are slower.', 'Both let SAP HANA do the work. They differ in the place where they are developed.']],
  terms: [['Calculation view', 'A view built from nodes inside SAP HANA.'], ['Node', 'One step in a calculation view, such as a projection or a join.'], ['Semantics node', 'The top node, where columns get their type, label and other settings.'], ['Attribute', 'A column that describes something, such as city.'], ['Measure', 'A number that can be added up, such as amount.'], ['SAP Business Application Studio', 'The development tool in the browser that is used for SAP HANA modeling.']],
  keys: ['Built inside SAP HANA by connecting nodes.', 'Data flows from the bottom to the top.', 'Attributes describe, measures are added up.', 'It stores no data, just like a CDS view.'],
  quiz: [
    Q('Where is a calculation view developed?', ['In the ABAP Dictionary', 'In SAP HANA', 'In the browser of the user', 'In the SAP GUI'], 1, 'It belongs to the database. CDS views belong to the ABAP system.'),
    Q('Which column is a measure?', ['City', 'Book title', 'Quantity', 'Customer name'], 2, 'A measure is a number that makes sense when you add it up.'),
    TF('CDS views and calculation views both let SAP HANA do the calculation.', true, 'The place of development is different, but the work is done in the database.'),
    Q('What is the job of the node at the very top, Semantics?', ['It deletes old rows', 'It joins two tables', 'It starts the ABAP program', 'It gives the columns their meaning'], 3, 'Type, label, hidden or visible: all this is set in the Semantics node.')
  ]
});

TOPICS.push({
  id: 33, icon: 'layout-grid', title: 'Types of calculation views', short: 'View types', abapTitle: 'For ABAP developers',
  what: ['When you create a calculation view, you choose its type. There are four: <b>dimension</b>, <b>cube</b>, <b>cube with star join</b> and <b>SQL access only</b>.', 'The type tells SAP HANA and the reporting tools what the view is for.'],
  why: ['A list of customers and a sum of sales are different things. A customer list is not added up. Sales are always added up in some way.', 'If the type is right, a reporting tool knows what it can do with the view, and SAP HANA can choose a good way to calculate it.'],
  how: ['Start with the dimensions: customers, books, days. Then build the cube with the numbers. A <b>star join</b> connects the numbers in the middle with the dimensions around them.', 'The type decides which node stands on top: a projection for a dimension, an aggregation for a cube, a star join for a cube with star join.'],
  analogy: 'A telephone book, a cash register and a shop report. The telephone book lists people: a dimension. The cash register adds up money: a cube. The shop report puts both together, "sales by city of the customer": a cube with star join.',
  concepts: [
    ['Dimension', 'Describes things. Master data.', 'Contains attributes, for example customer, name and city. It is mostly used inside a star join and has no numbers to add up.', 'A telephone book.'],
    ['Cube', 'Numbers to add up, with attributes to group by.', 'Has at least one measure and an aggregation on top. The numbers are added up by the attributes a report asks for.', 'A cash register.'],
    ['Cube with star join', 'A cube connected with dimensions.', 'The numbers come from the middle, and the descriptions come from dimension views joined around it.', 'A shop report by city and month.'],
    ['SQL access only', 'A general view that is read with SQL.', 'Not offered to reporting tools as a cube or dimension. Useful as a building block for other views or for programs.', 'A tool in the workshop, not in the shop window.'],
    ['Star schema', 'Numbers in the middle, descriptions around them.', 'The table in the middle is the fact table with keys and measures. Each key leads to one dimension.', 'A sun with its rays.'],
    ['Fact table', 'The table with the events and numbers.', 'One row for each order, payment or delivery. It is usually long, while the dimensions are short.', 'The roll of all receipts.']
  ],
  example: { t: 'Three views for the Book Shop', p: '<b>DIM_CUSTOMER</b> is a dimension with customer, name and city. <b>CUBE_ORDERS</b> is a cube with quantity and amount by book and customer number. <b>SALES_BY_CITY</b> is a cube with star join. It connects the orders with the dimension and answers: how much did we sell in Vadodara?' },
  technical: ['A cube must have at least one measure. A dimension normally has only attributes.', 'In a star join, columns that come from the dimension views are called <b>shared</b>. Columns defined in the view itself are called <b>private</b>.', 'You will use the star join in practice on Day 4, together with aggregation and rank.'],
  table: { cap: 'The four types', head: ['Type', 'Node on top', 'Contains', 'Book Shop example'], rows: [['Dimension', 'Projection', 'Attributes', 'Customers with their cities'], ['Cube', 'Aggregation', 'Measures and attributes', 'Order amounts by book'], ['Cube with star join', 'Star join', 'Measures, plus dimension views', 'Order amounts by city'], ['SQL access only', 'You choose', 'Whatever is needed', 'A helper view for other views']] },
  abap: ['CDS knows the same idea. On Day 4 you will mark CDS views as cube or dimension with annotations.', HNOTE],
  mistakes: ['Creating a cube for a plain customer list.', 'Joining tables directly in the star join. It needs dimension views around the data in the middle.', 'Using SQL access only and wondering why the reporting tool does not list the view.'],
  myths: [['A cube has exactly three sides.', 'The word is only a picture. A cube can have two or twenty attributes.'], ['A dimension view can never be read alone.', 'You can read it with SQL. It is only not made for adding up numbers.']],
  terms: [['Dimension', 'A view with attributes that describe things, such as customers.'], ['Cube', 'A view with measures that are added up by attributes.'], ['Star join', 'Joins numbers in the middle with dimension views around them.'], ['SQL access only', 'A calculation view that is not offered to reporting tools.'], ['Star schema', 'A data model with one fact table and dimensions around it.'], ['Fact table', 'The table with the events and the numbers.']],
  keys: ['Dimension describes, cube adds up.', 'Cube with star join connects both.', 'SQL access only is for programs and other views.', 'The type decides which node stands on top.'],
  quiz: [
    Q('Which type describes master data, such as customers?', ['Cube', 'Cube with star join', 'Dimension', 'Rank'], 2, 'It holds attributes and no numbers to add up. Rank is a node, not a view type.'),
    Q('A report needs the order amounts by city of the customer. Which type fits best?', ['Cube with star join', 'Dimension', 'SQL access only', 'Metadata extension'], 0, 'The amounts are in the middle, and the city comes from the customer dimension.'),
    TF('A cube needs at least one measure.', true, 'Without a number there is nothing to add up.'),
    Q('Which node stands on top of a cube?', ['Projection', 'Union', 'Join', 'Aggregation'], 3, 'The aggregation adds up the measures by the attributes of the report.')
  ]
});

TOPICS.push({
  id: 34, icon: 'palette', title: 'Common design features', short: 'Common design features', abapTitle: 'For ABAP developers',
  what: ['Some settings are the same in every type of calculation view. Most of them are in the <b>Semantics</b> node: the type of a column, its label, hidden columns, sorting and empty values.', 'They do not change the tables. They decide how the result looks and how it can be used.'],
  why: ['A column called <code>CUST_ID</code> with the value 0001 is correct, but nobody in the sales team wants to read it. "Asha" is better.', 'A wrong type is worse than a wrong name. If the price is a measure, the report adds up prices, and the total means nothing.'],
  how: ['Open the Semantics node. Go through the columns one by one: attribute or measure? Which name and label? Visible or hidden? What should be shown for empty values?', 'Then look at the result with the data preview. If it is hard to read, change the settings, not the calculation.'],
  analogy: 'You have cooked the meal, and now you serve it. You choose the plate, cut off the bone, and write the name of the dish on the menu. The food is the same, but now the guest can enjoy it.',
  concepts: [
    ['Column type', 'Attribute or measure.', 'Attributes are used to group and filter. Measures are added up, or combined with minimum, maximum or average.', 'Words and numbers.'],
    ['Name and label', 'A readable heading.', 'The column can get another name than in the table, and a label for the users. Programs use the name, people read the label.', 'The name of the dish on the menu.'],
    ['Label column', 'Shows a text beside a code.', 'The customer number is linked to the customer name. The tool can show the number, the name, or both.', 'A name badge beside a staff number.'],
    ['Hidden column', 'Used inside, but not shown.', 'A column that is needed for a calculation or a join can be hidden from the reporting tools.', 'An ingredient that is not on the menu.'],
    ['Sort order', 'The order of the rows if nobody asks for another.', 'It is a default. A report or an SQL query with an own sort order has priority.', 'Newest letter on top, unless you ask otherwise.'],
    ['Null handling', 'What to show when there is no value.', 'Can be switched on for each column. Without an own default value, numbers show 0 and texts show blanks.', '"Not given" instead of an empty line.']
  ],
  example: { t: 'From raw to readable', p: 'The raw result has the columns CUST_ID, CUST_NAME, CITY, QTY, PRICE and AMOUNT. After the settings the user sees Customer, City, Quantity and Amount. The customer number is hidden, the price is an attribute and hidden, and a customer without a city shows "Not given".' },
  technical: ['If the same table is used twice in one view, each use gets an own <b>alias</b>. Choose a meaningful one, such as SHIP_TO and BILL_TO.', 'A column can also get a semantic type, such as date or currency. The reporting tool can then format it correctly.', 'The view itself has properties too, for example the data category (its type), the default client, and whether access rules are checked.'],
  table: { cap: 'The settings and their effect', head: ['Setting', 'Before', 'After'], rows: [['Type', 'PRICE is added up', 'PRICE only describes the row'], ['Label', 'CUST_NAME', 'Customer'], ['Hidden', 'CUST_ID is visible', 'The number is not in the report'], ['Sort order', 'No fixed order', 'By amount, largest first'], ['Null handling', 'Empty city', 'Not given']] },
  abap: ['CDS has the same ideas in another form: the alias with <code>as</code> is the name, <code>@EndUserText.label</code> is the label, and <code>@UI.hidden</code> hides a field.', HNOTE],
  mistakes: ['Leaving a unit price or a year as a measure. Then the report adds up prices or years.', 'Relying on the default sort order in a program. Add an own <code>ORDER BY</code>.', 'Keeping technical names, so that every user must ask what they mean.'],
  myths: [['Every column with a number is a measure.', 'A customer number, a year or a unit price is a number too, but the sum of it makes no sense.'], ['A hidden column cannot be used any more.', 'It is hidden from the reporting tools. Inside the view it can still be used in calculations.']],
  terms: [['Column type', 'Attribute or measure.'], ['Label column', 'A text column that is shown for a code column.'], ['Hidden column', 'A column that is used in the view but not shown in reports.'], ['Null handling', 'Shows a default when there is no value.'], ['Data category', 'The property that holds the type of a calculation view.'], ['Data preview', 'Shows the result of a view or of a single node.']],
  keys: ['The Semantics node decides how the result looks.', 'Not every number is a measure.', 'Hidden columns still work inside the view.', 'The sort order is only a default.'],
  quiz: [
    Q('The report shows a total of all unit prices, which makes no sense. What do you change?', ['The sort order', 'The label', 'The type of the column', 'The alias of the table'], 2, 'The price must be an attribute. Then it is not added up.'),
    Q('A column is needed for a calculation, but users should not see it. What do you do?', ['Hide it', 'Delete it', 'Rename it', 'Sort by it'], 0, 'A hidden column can still be used inside the view.'),
    TF('A customer number is a measure, because it consists of digits.', false, 'Adding up customer numbers makes no sense. It is an attribute.'),
    Q('Some customers have no city. How can the report show "Not given"?', ['With a star join', 'With null handling', 'With a second table', 'With the sort order'], 1, 'Null handling shows a default when there is no value.')
  ]
});

TOPICS.push({
  id: 35, icon: 'arrow-down-to-line', title: 'Projection nodes', short: 'Projection nodes', abapTitle: 'For ABAP developers',
  what: ['A <b>projection</b> node is the simplest node. It takes one data source and passes on only what you want.', 'It can do three things: choose columns, filter rows and add calculated columns.'],
  why: ['A table can have a hundred columns, and a report needs four. Every column and row that is removed early does not have to be carried through the next nodes.', 'It is also the best place to give columns clear names before the drawing becomes large.'],
  how: ['Add the table to the node. In the mapping, choose the columns for the output. Add a filter expression if some rows are not needed. Add a calculated column if a formula works row by row.', 'Then connect the projection with the next node, for example a join.'],
  analogy: 'You pack a suitcase for a two-day trip. You do not take the whole wardrobe. You choose a few things, leave out the broken ones, and fold them so that they are ready to use. The rest of the trip is easier.',
  concepts: [
    ['Projection node', 'Passes on a chosen part of one source.', 'One input, one output. Columns are selected in the mapping, rows with a filter expression.', 'Packing a suitcase.'],
    ['Mapping', 'Connects input columns with output columns.', 'Only mapped columns go to the next node. A column can get a new name here.', 'The packing list.'],
    ['Filter expression', 'A condition for the rows.', 'Written in SQL, for example <code>"ORDER_STATUS" &lt;&gt; \'C\'</code>. If the column was renamed in the node, use the new name.', 'Leaving broken things at home.'],
    ['Calculated column', 'A new column from a formula.', 'For example <code>"QUANTITY" * "PRICE"</code>. In a projection it works on each single row, before anything is added up.', 'Folding the shirts so that they are ready.'],
    ['Column store', 'The reason why fewer columns help so much.', 'SAP HANA stores each column on its own. A column nobody asks for does not have to be read at all.', 'Drawers you never open.'],
    ['Input for the next node', 'The result of one node feeds the next.', 'A projection often stands directly above a table, before joins and aggregations.', 'The packed suitcase goes to the car.']
  ],
  example: { t: 'Orders for the sales report', p: 'The order table has seven columns without the client. The report needs four: customer number, book title, quantity and price. The projection also removes the cancelled order. From 6 rows with 7 columns, 5 rows with 4 columns are left: 20 values instead of 42.' },
  technical: ['SAP HANA removes unused columns by itself in many cases. A clear projection still helps, because it shows the reader what the view needs.', 'A projection cannot add up rows. For totals you need an aggregation node.', 'Projections can also use input parameters, so that a user can type a value at the start. This follows on Day 4.'],
  table: { cap: 'The projection and the CDS view', head: ['Task', 'Projection node', 'CDS view of today'], rows: [['Choose columns', 'Mapping', 'The field list in <code>{ }</code>'], ['Rename a column', 'Output name', '<code>order_id as OrderId</code>'], ['Filter rows', 'Filter expression', '<code>where Ord.order_status &lt;&gt; \'C\'</code>'], ['Calculate', 'Calculated column', '<code>Ord.quantity * Ord.price as Amount</code>']] },
  abap: ['You already know a projection. The order view of this morning does the same: field list, filter and formula.', 'Do not confuse it with a <b>CDS projection view</b>, which you meet in RAP on Day 7. The word is the same, the object is different.'],
  mistakes: ['Selecting all columns "to be safe".', 'Using the old column name in the filter after renaming it.', 'Trying to build a sum in a projection.'],
  myths: [['A projection copies the table.', 'It copies nothing. It describes which part is passed on when the view is read.'], ['A projection always needs a filter.', 'A filter is optional. Choosing columns is often reason enough.']],
  terms: [['Projection node', 'Chooses columns and rows of one source and can add formulas.'], ['Mapping', 'Connects the columns of the input with the output.'], ['Filter expression', 'A condition in a node that removes rows.'], ['Output column', 'A column that a node passes on to the next node.']],
  keys: ['One source in, a smaller result out.', 'Choose columns, filter rows, calculate row by row.', 'It cannot add up rows.', 'Fewer columns early means less work later.'],
  quiz: [
    Q('What can a projection node <b>not</b> do?', ['Choose columns', 'Filter rows', 'Add up rows to a total', 'Add a calculated column'], 2, 'Totals need an aggregation node.'),
    Q('Which part of the CDS view does the same as the mapping of a projection?', ['The field list', 'The label annotation', 'The cardinality', 'The metadata extension'], 0, 'Both decide which columns are in the result and how they are called.'),
    TF('A projection node has exactly one data source.', true, 'Joining two sources is the job of a join node.'),
    Q('The table has 6 rows and 7 columns. The projection passes on 5 rows and 4 columns. How many values are left?', ['42', '35', '24', '20'], 3, '5 times 4 is 20. The next node has less than half of the work.')
  ]
});

TOPICS.push({
  id: 36, icon: 'git-merge', title: 'Join nodes', short: 'Join nodes', abapTitle: 'For ABAP developers',
  what: ['A <b>join</b> node puts two sources <b>side by side</b>. Rows belong together when a common field has the same value, here the customer number.', 'The <b>join type</b> decides what happens to rows that have no partner.'],
  why: ['The order knows only the customer number. The name and the city are in another table. A report "sales by city" needs both.', 'Real data has gaps: an order with an unknown customer, or a customer without orders. You must decide whether these rows are important.'],
  how: ['Add both sources, connect the common columns with a line, choose the join type and the cardinality, and select the output columns.', 'Inner keeps only pairs. Left outer keeps all rows of the left side. Right outer keeps all rows of the right side. Full outer keeps everything.'],
  analogy: 'A dance class with two rows of people. Inner: only couples may dance. Left outer: everyone from the left row dances, some of them alone. Full outer: all people are on the floor, with or without a partner.',
  concepts: [
    ['Inner join', 'Only rows with a partner on both sides.', 'An order with an unknown customer disappears, and so does a customer without orders.', 'Only couples dance.'],
    ['Left outer join', 'All rows of the left side stay.', 'If there is no partner, the columns of the right side are empty (null). This is the safe choice when no order may get lost.', 'Everyone from the left row dances.'],
    ['Right outer join', 'All rows of the right side stay.', 'The mirror image of the left outer join. Many developers avoid it and simply swap the sides.', 'Everyone from the right row dances.'],
    ['Full outer join', 'All rows of both sides stay.', 'Rows without a partner are filled with null on the other side.', 'Everyone is on the floor.'],
    ['Referential join', 'A fast join for clean data.', 'It works like an inner join, but SAP HANA may skip it when no column of the other side is requested. It trusts you that every row has a partner.', 'You trust the guest list and do not check the door.'],
    ['Cardinality', 'How many partners a row can have.', 'For example n..1: many orders, one customer. If it is wrong, results can be wrong. Set it only when you are sure about the data.', 'How many dances a person can have.']
  ],
  example: { t: 'Two rows without a partner', p: 'For this lesson the shop gets two more rows: order 001007 has the unknown customer 0009, and customer 0004, Kabir, has no order. With an inner join both are missing. With a left outer join the order stays, and its city is empty. With a full outer join both stay.' },
  technical: ['If the partner side has two rows for the same key, each order appears twice, and its amount is counted twice. Check the key before you join.', 'Joins on long texts are slow. Join on short keys.', 'There are more types for special cases: a <b>text join</b> takes the text in the language of the user, and a <b>temporal join</b> looks for the row that is valid on a date.'],
  table: { cap: 'Four orders, four customers, three pairs', head: ['Join type', 'Rows', 'Order 001007 (unknown customer)', 'Kabir (no order)'], rows: [['Inner', '3', 'missing', 'missing'], ['Left outer', '4', 'stays, city empty', 'missing'], ['Right outer', '4', 'missing', 'stays, amount empty'], ['Full outer', '5', 'stays', 'stays']] },
  abap: ['ABAP SQL has the same types: <code>INNER JOIN</code>, <code>LEFT OUTER JOIN</code>, <code>RIGHT OUTER JOIN</code>. The association <code>_Customer</code> in the field list works like a left outer join.', 'The left side is normally the one that counts: the orders. The right side only adds descriptions.'],
  mistakes: ['Using an inner join and not noticing that some orders are gone.', 'Joining on a column that is not unique on the partner side. The totals become too high.', 'Choosing a referential join although some orders have no customer.'],
  myths: [['A left outer join has always as many rows as the left table.', 'Only if each row has at most one partner. With two partners the row appears twice.'], ['A join puts rows below each other.', 'That is a union. A join puts columns side by side.']],
  terms: [['Join', 'Puts two sources side by side by a common field.'], ['Inner join', 'Keeps only rows with a partner on both sides.'], ['Left outer join', 'Keeps all rows of the left side, also without a partner.'], ['Full outer join', 'Keeps all rows of both sides.'], ['Referential join', 'Like an inner join, but it can be skipped when the other side is not needed.'], ['Null value', 'No value at all. It is not the same as zero or blank.']],
  keys: ['A join puts columns side by side.', 'Inner keeps pairs, left outer keeps the whole left side.', 'Two partners for one row mean double amounts.', 'Referential joins need clean data.'],
  quiz: [
    Q('An order has a customer number that does not exist. Which join keeps the order? Orders are on the left.', ['Inner', 'Left outer', 'Right outer', 'None'], 1, 'All rows of the left side stay. The customer columns are empty.'),
    Q('The customer table contains Asha twice. What happens to her order of 901.00 after the join?', ['It is missing', 'It appears once', 'It appears twice', 'It is divided by two'], 2, 'Each partner row creates a result row, so the total is too high.'),
    TF('An inner join shows customers who have no orders.', false, 'Only rows with a partner on both sides are in the result.'),
    Q('When may SAP HANA skip a referential join?', ['When no column of the other side is requested', 'When the table is empty', 'On every second read', 'When the user is a key user'], 0, 'This works because you have promised that every row has a partner.')
  ]
});

TOPICS.push({
  id: 37, icon: 'copy', title: 'Working with data sets', short: 'Working with data sets', abapTitle: 'For ABAP developers',
  what: ['A <b>data set</b> is simply a set of rows. Some nodes compare or combine whole sets that have the same kind of columns.', '<b>Union</b> puts rows below each other. <b>Intersect</b> keeps the rows that are in both sets. <b>Minus</b> keeps the rows of the first set that are not in the second.'],
  why: ['A company has a shop and an online shop, and each has an own list of sold books. The manager asks: Which books did we sell at all? Which in both shops? Which only in one?', 'These questions have nothing to do with a join. No columns are added. The rows themselves are compared.'],
  how: ['Add both sources to the node and map their columns to common output columns. The names may differ, but the meaning must be the same.', 'For minus, the order is important: the first source minus the second.'],
  analogy: 'Two friends compare their music lists. Union: one long list with all songs. Intersect: the songs both of them have. Minus: the songs only the first friend has. Swap the friends, and the answer to minus is another one.',
  concepts: [
    ['Union', 'Puts the rows of all sources below each other.', 'By default nothing is removed, so equal rows appear twice. In SQL this is <code>UNION ALL</code>.', 'Two lists glued together.'],
    ['Union with distinct rows', 'Each row appears only once.', 'Put an aggregation node on top of the union. In SQL this is <code>UNION</code> without <code>ALL</code>.', 'The glued list, without repeated songs.'],
    ['Intersect', 'Only rows that are in both sets.', 'You choose the columns that are compared. A row must be equal in all of them.', 'Songs both friends have.'],
    ['Minus', 'Rows of the first set that are missing in the second.', 'The order of the sources matters. If you switch them, the result changes.', 'Songs only the first friend has.'],
    ['Union with constant values', 'Each source fills its own column.', 'Plan numbers go into PLAN, real numbers into ACTUAL, and the other column gets 0. After adding up, both stand in one row.', 'Two columns in one notebook, instead of two notebooks.'],
    ['Aggregation node', 'Adds up rows by groups.', 'Often stands directly above a union to add up the combined rows. More about it on Day 4.', 'Counting the money after both cash boxes are emptied on one table.']
  ],
  example: { t: 'Shop and online shop', p: 'The shop sold ABAP Basics, SQL Guide and HANA Story. The online shop sold ABAP Basics, SQL Guide and Fiori Design. Union gives 6 rows, or 4 different books. Intersect gives ABAP Basics and SQL Guide. Shop minus online gives HANA Story.' },
  technical: ['A union can have more than two sources. If a source has no fitting column, you can map a constant or leave it empty.', 'For plan and actual numbers a union with constant values followed by an aggregation is often better than a full outer join, because no partner has to be searched.', 'Intersect and minus compare the columns that a query asks for. If a query asks for fewer columns, the result can change.'],
  table: { cap: 'Which node answers the question?', head: ['Question', 'Node', 'Result'], rows: [['What did we sell in total, shop by shop?', 'Union', '6 rows'], ['Which different books did we sell?', 'Union and aggregation', '4 rows'], ['Which books were sold in both?', 'Intersect', 'ABAP Basics, SQL Guide'], ['Which only in the shop?', 'Minus, shop first', 'HANA Story'], ['Which only online?', 'Minus, online first', 'Fiori Design']] },
  abap: ['ABAP SQL has <code>UNION ALL</code>, <code>UNION DISTINCT</code>, <code>INTERSECT</code> and <code>EXCEPT</code> in current releases. EXCEPT is the ABAP word for minus.', 'In CDS views you can write <code>union</code> and <code>union all</code>.'],
  mistakes: ['Using a join when the rows should stand below each other.', 'Forgetting that a union keeps equal rows, and counting them twice.', 'Mapping two columns with different meanings, such as price and amount.', 'Mixing up the order of the sources in minus.'],
  myths: [['Union and join are the same.', 'A union makes the list longer. A join makes the rows wider.'], ['A union removes equal rows by itself.', 'In a calculation view it keeps them. An aggregation on top removes them.']],
  terms: [['Data set', 'A set of rows with the same columns.'], ['Union', 'Puts the rows of several sources below each other.'], ['Intersect', 'Keeps rows that are in both sets.'], ['Minus', 'Keeps rows of the first set that are not in the second.'], ['Union with constant values', 'Gives each source its own measure column and fills the others with a constant.']],
  keys: ['Join: wider rows. Union: longer list.', 'Intersect is "in both", minus is "only in the first".', 'Minus depends on the order of the sources.', 'A union keeps equal rows until you aggregate.'],
  quiz: [
    Q('Which books were sold in the shop <b>and</b> online? Which node answers this?', ['Union', 'Minus', 'Intersect', 'Projection'], 2, 'Intersect keeps the rows that are in both sets.'),
    Q('The shop sold A, B, C. Online sold B, C, D. What is shop minus online?', ['A', 'D', 'B and C', 'A and D'], 0, 'Minus keeps the rows of the first set that are not in the second.'),
    TF('The union node of a calculation view removes equal rows by default.', false, 'It works like UNION ALL. An aggregation on top removes the doubles.'),
    Q('Set 1 has 3 rows, set 2 has 3 rows, and two rows are equal. How many rows does a plain union have?', ['4', '6', '2', '9'], 1, 'Nothing is removed: 3 plus 3. Only the distinct result has 4 rows.')
  ]
});

TOPICS.push({
  id: 38, icon: 'calculator', title: 'Restricted and calculated columns', short: 'Restricted columns', abapTitle: 'For ABAP developers',
  what: ['A <b>calculated column</b> creates a new value with a formula, for example Amount = Quantity x Price.', 'A <b>restricted column</b> takes an existing measure and counts it <b>only for some rows</b>, for example "Vadodara sales" = Amount where the city is Vadodara.'],
  why: ['Managers like to compare: all sales beside the sales of one city, this year beside last year. A filter cannot do this, because it removes the other rows for the whole report.', 'With a restricted column both numbers stand side by side in one report.'],
  how: ['Calculated column: choose a name and a data type, decide whether it is an attribute or a measure, and write the formula.', 'Restricted column: choose the measure, then add one or more conditions, such as CITY equal to Vadodara. Rows that do not fit count as nothing in this column.'],
  analogy: 'A shopkeeper writes all sales into a book. A calculated column is the extra column "quantity times price". A restricted column is a second total with a green pen: only the sales to customers from Vadodara. The other sales stay in the book.',
  concepts: [
    ['Calculated column', 'A new value from a formula.', 'Can be a measure or an attribute. It can use numbers, texts and conditions. The result is not stored.', 'An extra column with quantity times price.'],
    ['Restricted column', 'The same measure, for a smaller group.', 'Built from a measure and conditions on other columns. Rows outside the conditions add nothing to it.', 'A second total with a green pen.'],
    ['Base measure', 'The number that is restricted.', 'For Vadodara sales it is Amount. If the base measure changes, the restricted column changes too.', 'The total you start from.'],
    ['Condition', 'Says which rows count.', 'Several values for the same column mean OR. Conditions on different columns mean AND.', '"From Vadodara or Surat, and shipped."'],
    ['Before or after adding up', 'The place of a formula can change the result.', 'Quantity x Price must be calculated for each row, <b>before</b> the rows are added up. A share in percent is calculated <b>after</b> adding up.', 'First work out each bill, then add up the bills.'],
    ['Columns on columns', 'New columns can use other new columns.', 'A calculated column "Vadodara share" can divide the restricted column by the total.', 'A percentage from two totals.']
  ],
  example: { t: 'Total and Vadodara side by side', p: 'The five valid orders have the amounts 901, 620, 897, 350 and 1,080. The total is 3,848. Four of them belong to customers from Vadodara: 3,228. Both numbers stand in one row, and a calculated column shows the share: 84 percent.' },
  technical: ['Restricted columns are defined where measures are added up: in an aggregation node or a star join.', 'If Quantity and Price are added up first and multiplied afterwards, the result is 9 x 2,259.50 = 20,335.50. The correct total is 3,848.00.', 'Give a restricted column a clear label. The reader sees only a number and cannot see the condition behind it.'],
  table: { cap: 'Two kinds of new column', head: ['Question', 'Calculated column', 'Restricted column'], rows: [['What does it do?', 'Makes a new value with a formula', 'Counts a measure only for some rows'], ['Needs', 'A formula', 'A measure and a condition'], ['Example', 'Amount = Quantity x Price', 'Vadodara sales'], ['In CDS or SQL', '<code>quantity * price</code>', '<code>sum( case when ... then ... end )</code>'], ['Remember', 'A new sum', 'The same number, for a smaller group']] },
  abap: ['The calculated column is the field Amount from this morning.', 'A restricted column in CDS is a <code>sum</code> around a <code>case</code>: <code>sum( case when City = \'Vadodara\' then Amount else 0 end )</code>.', HNOTE],
  mistakes: ['Multiplying totals: sum of quantities x sum of prices.', 'Using a filter, although the report also needs the other rows.', 'Calling the column "Sales 2" instead of "Vadodara sales".'],
  myths: [['A restricted column removes rows from the report.', 'All rows stay. Only this one column does not count some of them.'], ['The place of a formula does not matter, because the formula is the same.', 'Row by row and after adding up can give very different numbers.']],
  terms: [['Calculated column', 'A new column from a formula.'], ['Restricted column', 'A measure that is counted only for rows that meet a condition.'], ['Base measure', 'The measure a restricted column starts from.'], ['Aggregation', 'Adding up many rows to a few, for example by city.'], ['Expression', 'A formula, for example QUANTITY * PRICE.']],
  keys: ['Calculated: a new sum. Restricted: the same number for a smaller group.', 'Multiply row by row first, then add up.', 'A filter hits the whole view, a restricted column hits one column.', 'Give restricted columns a clear label.'],
  quiz: [
    Q('"Total sales" and "Vadodara sales" should stand side by side. What do you use for the second one?', ['A filter on the view', 'A union', 'A restricted column', 'A foreign key'], 2, 'A filter would remove the other cities from the total as well.'),
    Q('Where must Quantity x Price be calculated?', ['Before the rows are added up', 'After the rows are added up', 'In the reporting tool only', 'It does not matter'], 0, 'Totals multiplied with totals give a meaningless number.'),
    TF('A restricted column is based on an existing measure.', true, 'It counts this measure only for the rows that meet the condition.'),
    Q('A restricted column has the conditions CITY = Vadodara and CITY = Surat. Which orders count?', ['Orders from none of them', 'Only orders with both cities', 'Only orders from Surat', 'Orders from either city'], 3, 'Several values for the same column are combined with OR.')
  ]
});

TOPICS.push({
  id: 39, icon: 'split', title: 'Filtering data', short: 'Filtering data', abapTitle: 'For ABAP developers',
  what: ['A <b>filter</b> removes rows that are not needed. In a calculation view a filter can stand in almost every node, and it can also come from the report.', 'The question is not only <b>what</b> to filter, but also <b>where</b>.'],
  why: ['Each row that is removed at the bottom does not have to be joined, calculated or added up. Early filters make a view fast.', 'But a filter in the wrong place answers another question. "Orders above 600" and "customers with more than 600 in total" are not the same.'],
  how: ['Write a filter expression in SQL into the node, for example <code>"ORDER_STATUS" &lt;&gt; \'C\'</code>. Filter as early as possible.', 'Conditions on totals must stand <b>after</b> the aggregation, because the total does not exist before it.'],
  analogy: 'You make soup for guests. You throw away the bad vegetables before you cook, not after. But you can only taste whether the soup is salty when it is cooked. Some checks belong at the start, some at the end.',
  concepts: [
    ['Filter expression', 'A fixed condition in a node.', 'Written when the view is built and valid for everyone. It can combine columns with AND and OR.', 'Bad vegetables always go out.'],
    ['Filter from the report', 'A condition the user or program sends.', 'For example <code>WHERE CITY = \'Surat\'</code>. SAP HANA tries to use it as early as possible.', 'The wish of one guest.'],
    ['Filter pushdown', 'SAP HANA moves a filter down to the tables.', 'The fewer rows are read, the faster the view. Some designs block it, for example a node that feeds two other nodes.', 'Checking the ticket at the entrance, not at the seat.'],
    ['Filter after aggregation', 'A condition on a total.', 'Used for questions such as "customers with more than 1,000 in total". In SQL this is <code>HAVING</code>.', 'Tasting the finished soup.'],
    ['Client filter', 'Only data of one client.', 'The setting for the default client in the Semantics node decides it: the client of the user, a fixed client, or all clients.', 'Only the post for your own flat.'],
    ['Flexible filters', 'The user chooses the value.', 'Variables and input parameters ask for a value at the start of the report. They are part of Day 4.', 'Asking the guest: "With chilli or without?"']
  ],
  example: { t: 'Before or after adding up?', p: 'The condition is "more than 600". Used on single orders, the order of 350.00 is removed first, and Meena gets 1,080.00. Used on totals, both orders of Meena are added up first, and she gets 1,430.00. Both answers are correct, but for different questions.' },
  technical: ['A filter in the node at the very top is applied before this node adds up. In other nodes it is applied to the output of the node.', 'A row with a null value never passes a comparison. If such rows are important, add <code>OR "CITY" IS NULL</code>.', 'If a column was renamed in the node, the filter must use the new name.'],
  table: { cap: 'Filter, restricted column or HAVING?', head: ['Wish', 'Solution'], rows: [['Cancelled orders never count', 'Filter expression, as low as possible'], ['The user wants only Surat today', 'Filter from the report'], ['All sales beside the sales of Surat', 'Restricted column'], ['Only customers with more than 1,000 in total', 'Filter after the aggregation'], ['The user types the city at the start', 'Variable or input parameter, Day 4']] },
  abap: ['The same idea in ABAP SQL: <code>WHERE</code> works on rows before adding up, <code>HAVING</code> works on groups after adding up.', 'The best filter is in the SELECT. Do not read all rows into an internal table to delete most of them afterwards.'],
  mistakes: ['Filtering at the top, after everything has been joined and calculated.', 'Using a filter on rows when the question is about totals.', 'Forgetting rows with empty values.'],
  myths: [['The place of a filter changes only the speed.', 'Around an aggregation it can change the result.'], ['SAP HANA is so fast that filters do not matter.', 'Every row that is not read saves work, also for a fast database.']],
  terms: [['Filter pushdown', 'The database moves a filter close to the tables.'], ['HAVING', 'The SQL word for a condition on groups after adding up.'], ['Session client', 'The client of the user who runs the view.'], ['Variable', 'Asks the user for a filter value when the report starts.'], ['Input parameter', 'Passes a value into the view, for a filter or a formula.']],
  keys: ['Filter as early as possible.', 'Conditions on totals stand after the aggregation.', 'WHERE for rows, HAVING for groups.', 'A filter removes rows for the whole view.'],
  quiz: [
    Q('Cancelled orders never count. Where is the best place for this filter?', ['In the lowest node', 'In the Semantics node', 'After the last join', 'In the label'], 0, 'Then no later node has to work with these rows.'),
    Q('You want only customers whose <b>total</b> is above 1,000. Where does the condition belong?', ['Before the projection', 'In the table', 'In the foreign key', 'After the aggregation'], 3, 'The total exists only after the rows are added up.'),
    TF('The place of a filter can change the result, not only the speed.', true, 'Before and after an aggregation it answers different questions.'),
    Q('Which SQL word filters groups after they are added up?', ['WHERE', 'HAVING', 'ORDER BY', 'JOIN'], 1, 'WHERE works on single rows before the groups are built.')
  ]
});

/* ---------- Day 3 assessment: 28 questions, two for each topic ---------- */
const FINAL3 = [
  Q('A colleague copies an old example that contains @AbapCatalog.sqlViewName. What kind of view is it?', ['A CDS view entity', 'A DDIC-based CDS view', 'A calculation view', 'A metadata extension'], 1, 'View entities create no extra dictionary view, so they do not need this name.', { s: 26, type: 'Scenario' }),
  Q('In which order do you activate the objects?', ['Domain, data element, table, view', 'View, table, data element, domain', 'Table, domain, view, data element', 'Data element, view, domain, table'], 0, 'Each object uses the one before it.', { s: 26 }),
  Q('An order has Quantity 3 and Price 299.00. What does the view show in the field Total?', ['302.00', '299.00', '897.00', '3'], 2, 'The database multiplies the two fields of the row.', { s: 27, type: 'Code interpretation', code: 'Ord.quantity * Ord.price as Total' }),
  Q('Only one report must leave out orders from Surat. Many programs use the view. Where do you filter?', ['In the where part of the view', 'In the SELECT of the report', 'In the table', 'In the domain'], 1, 'A filter in the view would hide the rows from all programs.', { s: 27, type: 'Scenario' }),
  Q('What does this path return?', ['The city of the customer of the order', 'All cities in the table', 'The number of customers', 'The name of the view'], 0, 'It follows the association to the customer and takes one field.', { s: 28, type: 'Code interpretation', code: '_Customer.City' }),
  Q('A class cannot use <code>\\_Customer-City</code>, although the order view defines the association. What is missing?', ['A foreign key', 'A second view', 'The entry _Customer in the field list', 'A metadata extension'], 2, 'The association must be exposed so that others can follow it.', { s: 28, type: 'Scenario' }),
  Q('A hotel booking has guests, a room and booked nights. Which part is a composition of the booking?', ['The room', 'The hotel', 'The city', 'The booked nights'], 3, 'The nights have no meaning without the booking. Room, hotel and city exist alone.', { s: 29, type: 'Scenario' }),
  TF('In a composition, the child view contains an association to parent.', true, 'Both sides are needed: composition of in the parent, association to parent in the child.', { s: 29 }),
  Q('Why is an extension better than changing an SAP view directly?', ['It is shorter', 'It survives the upgrade', 'It deletes unused fields', 'It needs no activation'], 1, 'Your field lives in your own object, at a place the owner has allowed.', { s: 30 }),
  Q('This statement gives an error. The original view has viewEnhancementCategory [#NONE]. What is the reason?', ['The field has no name', 'The table is empty', 'The owner does not allow extensions', 'The date is in the past'], 2, 'The value must be #PROJECTION_LIST to allow new fields.', { s: 30, type: 'Code interpretation', code: 'extend view entity ZD3_I_ORDER_## with\n{\n  Ord.order_date as OrderDate\n}' }),
  Q('In which order do the columns appear in the app?', ['Amount, OrderId', 'OrderId, Amount', 'Only OrderId', 'By the alphabet'], 1, 'The lower position stands further left.', { s: 31, type: 'Code interpretation', code: '@UI.lineItem: [{ position: 30 }]\nAmount;\n@UI.lineItem: [{ position: 10 }]\nOrderId;' }),
  Q('Which layer has the highest priority?', ['#CORE', '#INDUSTRY', '#PARTNER', '#CUSTOMER'], 3, 'The customer has the last word.', { s: 31 }),
  Q('In which direction does the data flow in the drawing of a calculation view?', ['From the bottom to the top', 'From the top to the bottom', 'In a circle', 'From the report to the table'], 0, 'The tables are at the bottom, the result is at the top.', { s: 32 }),
  Q('You develop a new app in SAP S/4HANA with RAP. What do you use for the data model?', ['Calculation views', 'CDS view entities', 'Classic SQL views', 'Excel files'], 1, 'RAP is built on CDS. Calculation views belong to reports inside SAP HANA.', { s: 32, type: 'Scenario' }),
  Q('A view contains book, title and author, and no numbers to add up. Which type is it?', ['Cube', 'Cube with star join', 'Dimension', 'Fact table'], 2, 'It describes things. A cube needs at least one measure.', { s: 33, type: 'Scenario' }),
  Q('What stands in the middle of a star schema?', ['The fact table', 'The customer dimension', 'The metadata extension', 'The label column'], 0, 'It holds the numbers and the keys that lead to the dimensions.', { s: 33 }),
  Q('A report shows "Total year: 6078". What went wrong?', ['The filter is missing', 'The join is too slow', 'The year is a measure', 'The label is hidden'], 2, 'The years were added up. A year must be an attribute.', { s: 34, type: 'Scenario' }),
  TF('A report can use another sort order than the one set in the Semantics node.', true, 'The setting is only a default for readers that do not ask for an order.', { s: 34 }),
  Q('Which node do you place directly above a large table to pass on four columns and only valid rows?', ['Union', 'Rank', 'Semantics', 'Projection'], 3, 'It chooses columns and filters rows of one source.', { s: 35, type: 'Scenario' }),
  Q('In a projection the column ORDER_STATUS is renamed to STATUS. Which filter is right?', ['"STATUS" <> \'C\'', '"ORDER_STATUS" <> \'C\'', '"C" <> STATUS_OLD', 'No filter is possible'], 0, 'The filter uses the name of the output column.', { s: 35 }),
  Q('The total of all orders is 3,848 before the join and 5,646 after it. What is the most likely reason?', ['The join is an inner join', 'A customer exists twice', 'The filter is too early', 'The city is empty'], 1, 'Each order of this customer appears twice. An inner join could only lose rows.', { s: 36, type: 'Scenario' }),
  Q('Left: 4 orders, one with an unknown customer. Right: customers, each only once. How many rows does the left outer join have?', ['3', '4', '5', '16'], 1, 'All four orders stay, and no order has more than one partner.', { s: 36 }),
  Q('The marketing team wants customers who bought in the shop but never online. Which node fits?', ['Union', 'Intersect', 'Minus, shop first', 'Minus, online first'], 2, 'Minus keeps the rows of the first set that are missing in the second.', { s: 37, type: 'Scenario' }),
  Q('Twelve monthly files have the same columns. You need one long list. Which node fits?', ['Join', 'Union', 'Intersect', 'Projection'], 1, 'Rows are placed below each other. A join would make the rows wider.', { s: 37, type: 'Scenario' }),
  Q('Order A: 2 books for 100. Order B: 1 book for 300. What does "sum of quantities x sum of prices" give, and what is correct?', ['500 and 500', '1,200 and 500', '500 and 1,200', '400 and 300'], 1, 'Wrong: 3 x 400 = 1,200. Correct: 200 + 300 = 500. Multiply row by row first.', { s: 38 }),
  Q('What does this expression do?', ['It deletes all other cities', 'It joins the city', 'It counts the orders', 'It adds up only the sales of Surat'], 3, 'It is a restricted column, written in SQL. Other cities add 0.', { s: 38, type: 'Code interpretation', code: "sum( case when City = 'Surat' then Amount else 0 end )" }),
  Q('Asha has orders of 400 and 500. The filter "above 450" works on single orders, before adding up. Which total do you see?', ['900', '500', '400', '0'], 1, 'The order of 400 is removed first. On the total, 900 would pass.', { s: 39 }),
  TF('An early filter usually makes a calculation view faster.', true, 'The later nodes have fewer rows to join, calculate and add up.', { s: 39 })
];
FINAL3.forEach(q => { q.type = q.type || 'Multiple choice'; });
