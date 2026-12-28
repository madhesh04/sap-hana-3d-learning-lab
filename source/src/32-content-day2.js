/* ============================================================
   MODULE 3c: LEARNING CONTENT, DAY 2
   ABAP Cloud and clean core principles, topics 15 to 25, plus the Day 2 assessment.
   The topics follow the Day 2 row of the course planner, in the same order.
   Same shape as Day 1. abapTitle replaces the first heading of the ABAP tab.
   ============================================================ */
const DAYS = [
  { n: 1, name: 'Day 1: SAP HANA', text: 'How the database works, from "What is a database?" to tuning ABAP programs.' },
  { n: 2, name: 'Day 2: ABAP Cloud and clean core', text: 'The rules that keep your code safe through every upgrade, the ways to extend SAP, and the cloud around it.' }
];
LEVELS.forEach(l => { l.day = 1; });
LEVELS.push(
  { id: 'cor', day: 2, name: 'Clean core', text: 'The rules for cloud-ready code, and three ways to extend SAP.', s: [15, 16, 17, 18] },
  { id: 'cus', day: 2, name: 'Your own code', text: 'Repair old programs and use the services SAP already offers.', s: [19, 20] },
  { id: 'cld', day: 2, name: 'The cloud around ABAP', text: 'REST, Fiori, SAP Build, the private edition and Joule.', s: [21, 22, 23, 24] },
  { id: 'rec', day: 2, name: 'Recap', text: 'Restricted syntax and released objects, once more.', s: [25] }
);

/* ---------- code shared by texts and labs ---------- */
const D2 = {
  receipt: `DATA(today) = cl_abap_context_info=>get_system_date( ).

DATA return_by TYPE d.
return_by = today + 7.

out->write( |Order date: { today DATE = ISO }| ).
out->write( |Return by:  { return_by DATE = ISO }| ).

TRY.
    DATA(order_id) = cl_system_uuid=>create_uuid_c32_static( ).
    out->write( |Order ID:   { order_id }| ).
  CATCH cx_uuid_error.
    out->write( \`Could not create an order ID\` ).
ENDTRY.`,
  number: `TRY.
    cl_numberrange_runtime=>number_get(
      EXPORTING
        nr_range_nr = '01'
        object      = 'ZBOOKORD'
      IMPORTING
        number      = DATA(order_number) ).
  CATCH cx_nr_object_not_found cx_number_ranges.
    out->write( \`No number available\` ).
ENDTRY.`
};

TOPICS.push({
  id: 15, icon: 'shield-check', title: 'Cloud-ready development rules', short: 'Cloud-ready rules', abapTitle: 'In class and at work',
  what: ['<b>Clean core</b> means keeping SAP\'s own code unchanged and extending it only in safe ways.', '<b>ABAP Cloud</b> is the way of writing ABAP that follows this idea. It has two main rules: use only modern statements, and use only <b>released</b> SAP objects plus your own objects. Code that follows both rules is <b>upgrade-stable</b>.'],
  why: ['Companies used to change SAP code and read SAP\'s internal tables directly. It worked, but every upgrade could break something, so upgrades became slow and expensive.', 'With released objects SAP promises stability. Your program keeps working when SAP changes the parts behind them.'],
  how: ['Each ABAP object has a <b>language version</b>. With <b>Standard ABAP</b> everything is allowed. With <b>ABAP for Cloud Development</b> the syntax check stops you when you use a forbidden statement or an object that is not released.', 'So you do not have to remember every rule. The system tells you.'],
  analogy: 'You rent a flat. You may use the switches and sockets the owner provides. If you break the wall and join your own wire, it works today. When the owner renovates, your wire breaks. The flat is SAP, the renovation is an upgrade, and the sockets are released APIs.',
  concepts: [
    ['Clean core', 'Keep the SAP system close to the standard, so that upgrades are easy.', 'Extensions are separated from SAP code and use stable interfaces. Modifications of SAP objects are avoided.', 'A rented flat without holes in the walls.'],
    ['ABAP Cloud', 'The modern, upgrade-safe way to develop with ABAP.', 'A development model with a restricted language, released APIs, CDS and RAP, and ABAP Development Tools. It works in the cloud <b>and</b> on premise.', 'A building code: it applies to every house, wherever it stands.'],
    ['Released API', 'An SAP object that you are allowed to use and that SAP keeps stable.', 'The object has a release contract. In Eclipse you see it in the Properties view, under API State.', 'A wall socket: the shape stays the same, whatever happens in the wall.'],
    ['Language version', 'The setting that switches the rules on.', 'Set in the Properties view, on the General tab. The package can prescribe it, and new objects take it over.', 'The rule book the referee uses for this match.'],
    ['Restricted syntax', 'Old statements do not work in ABAP Cloud.', 'For example <code>WRITE</code>, <code>SUBMIT</code> and <code>CALL SCREEN</code> are not available. They belong to the old SAP GUI world.', 'A new kitchen without a coal oven.'],
    ['Upgrade-stable', 'Your code still works after SAP installs a new release.', 'Released APIs change only in compatible ways. Objects that are not released can change or disappear at any time.', 'A plug that still fits after the renovation.']
  ],
  example: { t: 'Two programs, one upgrade', p: 'Both programs print a product list. Program A reads the released view <code>I_Product</code>. Program B reads the table <code>MARA</code>. On the day of writing nobody sees a difference. The difference appears when SAP reorganises its tables: only Program A is protected by a promise.', code: 'SELECT FROM I_Product\n  FIELDS Product, ProductType\n  ORDER BY Product\n  INTO TABLE @DATA(products)\n  UP TO 5 ROWS.', cap: 'Program A, upgrade-stable' },
  technical: ['The checks happen at two moments. The <b>syntax check</b> rejects forbidden statements and objects while you write. The <b>ABAP Test Cockpit</b> checks many objects together, for example before a transport.', 'Your own objects can be used freely inside the same software component. Between software components they need a release contract too.', 'In ABAP Cloud a program has no SAP GUI screens. Users work with SAP Fiori apps, and other systems work with services.'],
  table: { cap: 'The two language versions', head: ['Aspect', 'Standard ABAP', 'ABAP for Cloud Development'], rows: [['Statements', 'All, including old ones', 'Only modern ones'], ['SAP objects', 'All', 'Only released ones'], ['User interface', 'SAP GUI and Fiori', 'Fiori and services'], ['After an upgrade', 'Must be tested and often repaired', 'Expected to keep working'], ['Where', 'On premise and private edition', 'Everywhere']] },
  abap: ['An on-premise system such as SAP S/4HANA 2023 offers both language versions, so you can compare them side by side.', 'If you cannot change the language version, the package or your user does not allow it. Your code can still follow the rules. You only miss the error messages.'],
  mistakes: ['Thinking the code is cloud-ready because it runs. Check the language version first.', 'Reading SAP tables directly because it is quicker to write.', 'Copying old examples with <code>WRITE</code> from the internet.'],
  myths: [['ABAP Cloud only works in the cloud.', 'It is a set of rules. You can use it on premise as well, for example on SAP S/4HANA 2023.'], ['In ABAP Cloud I cannot read my own tables.', 'You can. The release rule is mainly about SAP objects.']],
  terms: [['Clean core', 'Keeping SAP code unchanged and extending it through stable interfaces.'], ['ABAP Cloud', 'The development model with modern statements and released objects.'], ['Released API', 'An SAP object with a promise of stability.'], ['Language version', 'The setting that decides which statements and objects are allowed.'], ['Upgrade-stable', 'Still works after SAP installs a new release.'], ['API State', 'The property that shows whether an object is released.']],
  keys: ['Do not change SAP code. Extend it through released APIs.', 'ABAP Cloud: modern statements and released objects only.', 'The language version makes the system check the rules.', 'It works on premise too, not only in the cloud.'],
  quiz: [
    Q('What is a released API?', ['Any table that starts with the letter M', 'An SAP object that SAP keeps stable for your use', 'A function that you wrote and activated yourself', 'An object that was deleted in the last upgrade'], 1, 'SAP promises to change it only in compatible ways.'),
    Q('Which statement causes an error in ABAP for Cloud Development?', ['out->write( title ).', 'DATA(x) = 5.', "WRITE 'Hello'.", 'IF x = 5.'], 2, 'WRITE belongs to old list programs. Use out->write( ) instead.'),
    TF('ABAP Cloud can be used on an SAP S/4HANA 2023 system on premise.', true, 'It is a development model, not a place.'),
    Q('Why can a program that reads internal SAP tables break after an upgrade?', ['SAP may change these tables without notice', 'Upgrades delete all classes that start with Z', 'Tables cannot be read by two programs at once', 'The language version is reset to Standard ABAP'], 0, 'Only released objects come with a stability promise.')
  ]
});

TOPICS.push({
  id: 16, icon: 'square-pen', title: 'In-app and key-user extensibility', short: 'In-app and key-user', abapTitle: 'In class and at work',
  what: ['An <b>extension</b> adds something that SAP does not deliver: a field, a check, or a complete app. <b>In-app</b> extensions live inside the SAP system itself.', '<b>Key-user extensibility</b> is the simplest kind of in-app extension. A trained business user adds fields, small rules and layouts with SAP Fiori apps, with little or no code.'],
  why: ['Many wishes are small: one more field, one hidden column, one check. If a developer had to do each of them, the waiting list would never end.', 'The key-user tools place each extension at a point that SAP has prepared for it. So the change survives the next upgrade.'],
  how: ['The key user opens a tool, for example the app <b>Custom Fields</b>, and describes the field: name, type and length. The tool creates everything behind it, from the database column to the field in the view.', 'Then the field is placed on the screen with <b>Adapt UI</b>. When it is tested, the extension is transported from the development system to test and production.'],
  analogy: 'The house is SAP. The builder has prepared places where shelves can be fixed. A key user hangs a shelf there with a simple kit. No wall is touched, and no carpenter is needed.',
  concepts: [
    ['In-app extensibility', 'All extensions that live inside the SAP system.', 'The umbrella term for key-user and developer extensibility. Both run in the same system and database as SAP S/4HANA.', 'Everything you change inside the house.'],
    ['Key user', 'A business user who knows the process well and adapts the system for the team.', 'Works in the browser with SAP Fiori apps and needs a special role. No Eclipse and no ABAP certificate are needed.', 'The colleague everyone asks first.'],
    ['Custom Fields', 'The app that adds a new field to an SAP business object.', 'Creates the column in a prepared extension place of the SAP table and offers the field to the matching views, services and forms.', 'A new line on a printed form.'],
    ['Custom Logic', 'The app for small rules, such as a check or a default value.', 'The key user implements a released enhancement point, a BAdI, in a web editor with a restricted ABAP. SAP calls it at the right moment.', 'A note for the clerk: "Before you file this, check the date."'],
    ['Adapt UI', 'Changes the layout of a Fiori app while you look at it.', 'Runtime adaptation: show, hide, move and rename fields. The change is stored separately from the SAP app.', 'Moving the furniture, not the walls.'],
    ['Custom CDS Views', 'The app that builds a new view for a report.', 'Combines released CDS views in the browser and can offer the result to a report or as a service.', 'A new list made from existing files.']
  ],
  example: { t: 'A gift message on the sales order', p: 'A book shop wants to print a short message with each gift. The key user creates the field "Gift message" as text with 60 characters, switches it on for the order app, places it with Adapt UI, and adds a rule: a gift order needs a message. Nobody opened Eclipse.' },
  technical: ['SAP tables that can be extended contain an <b>extension include</b>. The new column is added there, so the delivered part of the table is not modified.', 'The logic of a key user runs with the language version <b>ABAP for Key Users</b>. It is even smaller than ABAP for Cloud Development.', 'On premise and in the private edition the app <b>Register Extensions for Transport</b> assigns key-user extensions to a package, and they travel through the normal transport system.'],
  table: { cap: 'Which key-user tool?', head: ['Wish', 'Tool'], rows: [['A new field on the order', 'Custom Fields'], ['A check or a default value', 'Custom Logic'], ['Hide or move a field on the screen', 'Adapt UI'], ['A new list for a report', 'Custom CDS Views'], ['A small table of your own with a screen', 'Custom Business Objects']] },
  abap: ['Developers should know these tools too. The best answer to a request is sometimes: "Your key user can do this today."', 'A field from Custom Fields can be read in your ABAP code through the released view of the business object.'],
  mistakes: ['Writing a program for something a key-user tool can do in minutes.', 'Counting in-app as a third kind beside key-user and developer. It is the umbrella for both.', 'Creating extensions directly in the production system, without a test.'],
  myths: [['A key user changes SAP\'s program.', 'The tools store the extension separately, at a place SAP has prepared.'], ['Key-user tools are only for colours and layouts.', 'They also create fields in the database, rules, views and small business objects.']],
  terms: [['Extension', 'Something you add to SAP without changing SAP code.'], ['In-app extensibility', 'Extensions inside the SAP system: key-user and developer.'], ['Key user', 'A trained business user who adapts the system for a team.'], ['Custom Fields', 'The Fiori app that adds fields to SAP business objects.'], ['BAdI', 'Business Add-In: a place in SAP code where your own logic is called.'], ['Adapt UI', 'Changing the layout of a Fiori app without code.']],
  keys: ['In-app covers key-user and developer extensibility.', 'Key users work in Fiori apps, not in Eclipse.', 'Custom Fields for data, Custom Logic for rules, Adapt UI for layout.', 'Extensions are transported like other changes.'],
  quiz: [
    Q('A sales clerk wants a new field "Gift message" on the order. Which tool creates it?', ['Adapt UI', 'Custom Fields', 'Custom CDS Views', 'ABAP Development Tools'], 1, 'Adapt UI only places fields that already exist. Custom Fields creates the new one.'),
    TF('Key-user extensibility is one kind of in-app extensibility.', true, 'In-app is the umbrella for key-user and developer extensibility.'),
    Q('Why does a key-user field survive an SAP upgrade?', ['SAP deletes and creates it again', 'It is stored only in the browser', 'It uses a place that SAP prepared', 'Upgrades never change tables'], 2, 'The extension place is part of the design, so SAP keeps it stable.'),
    Q('A field must be hidden on one screen. What is the simplest way?', ['Delete the column in the table', 'Write a new app', 'Change the SAP program', 'Use Adapt UI'], 3, 'Layout changes are made with Adapt UI, without code.')
  ]
});

TOPICS.push({
  id: 17, icon: 'code-xml', title: 'Developer extensibility', short: 'Developer extensibility', abapTitle: 'In class and at work',
  what: ['<b>Developer extensibility</b> means that an ABAP developer builds an extension inside the SAP system, in Eclipse, with the rules of ABAP Cloud.', 'It is the second kind of in-app extensibility. The result can be a new app, a new service or logic that SAP calls.'],
  why: ['Some wishes are too big for key-user tools: an approval with special rules, a new business object, an app that works with live orders.', 'They need code, and the code needs to be close to SAP data. Inside the same system there is no network between them.'],
  how: ['The developer creates own objects in a package with the language version ABAP for Cloud Development. A typical app has five layers: a table, a CDS view, the behaviour, a service and a Fiori screen.', 'SAP data comes from released CDS views. SAP data is changed through released business objects, never by writing to SAP tables.'],
  analogy: 'A carpenter builds a fitted cupboard in the house. It fits the room exactly and uses the sockets that are there. It is more work than a shelf from a kit, but it can do much more.',
  concepts: [
    ['Developer extensibility', 'ABAP code of your own, inside the SAP system, by clean rules.', 'Uses ABAP Cloud with released APIs, CDS and RAP on the same application server and database as SAP S/4HANA. Also called on-stack extensibility.', 'A fitted cupboard made by a carpenter.'],
    ['RAP', 'The standard way to build apps and services in ABAP Cloud.', 'The ABAP RESTful Application Programming Model. CDS describes the data, a behaviour definition says what users may do, and a service publishes it.', 'A building plan that every carpenter in the company knows.'],
    ['Same transaction', 'Your data and SAP data are saved together or not at all.', 'Both run in one logical unit of work. If one part fails, the whole change is rolled back.', 'One signature for the whole contract.'],
    ['Released business object', 'The clean door for changing SAP data.', 'For example <code>I_SalesOrderTP</code>. Your code calls it with EML statements, and SAP runs all its checks.', 'The front desk, which checks every form.'],
    ['Release contract', 'A label that says for which kind of use an object is stable.', '<b>C0</b>: you may extend the object. <b>C1</b>: you may use it inside the system. <b>C2</b>: you may call it from outside as a remote API.', 'Signs on a door: staff, visitors, deliveries.'],
    ['Software component', 'The big box that holds your packages.', 'Objects in one component can use each other freely. From outside they need a release contract.', 'Your own workshop with your own tools.']
  ],
  example: { t: 'An approval for big orders', p: 'Orders above 100,000 need the approval of a manager. The developer creates a table for the approvals, a CDS view that joins it with the released view <code>I_SalesOrder</code>, and an action "Approve". When the manager clicks it, the approval and the change of the order are saved in one transaction.' },
  technical: ['Reading: <code>SELECT</code> on released CDS views such as <code>I_SalesOrder</code> or <code>I_Product</code>. These views normally check authorisations as well.', 'Changing: <code>MODIFY ENTITIES</code> on a released business object. In RAP the framework saves at the end, so you do not write <code>COMMIT WORK</code> inside the behaviour.', 'Extensions in the same system also share its resources and its upgrade date. A program that uses too much memory slows down other users.'],
  table: { cap: 'Key user or developer?', head: ['Aspect', 'Key user', 'Developer'], rows: [['Tool', 'Fiori apps in the browser', 'ABAP Development Tools in Eclipse'], ['Language', 'ABAP for Key Users, very small', 'ABAP for Cloud Development'], ['Typical result', 'Field, rule, layout', 'App, service, business object'], ['Skills', 'Knows the business process', 'Knows ABAP, CDS and RAP'], ['Runs', 'Inside the SAP system', 'Inside the SAP system']] },
  abap: ['This is the kind of extension the course prepares you for. CDS views and RAP follow on the next days.', 'Before you write code, ask two questions: can a key-user tool do it, and is there already an SAP app for it?'],
  mistakes: ['Writing to an SAP table with <code>UPDATE</code> instead of using a released business object.', 'Putting everything into one class instead of using the layers of RAP.', 'Starting in a package with Standard ABAP and planning to clean up later.'],
  myths: [['Developer extensibility means changing SAP programs.', 'Your code stays in your own objects. SAP code is only used through released interfaces.'], ['An extension in the same system is never clean.', 'It is clean when it uses only released APIs. The place does not decide it.']],
  terms: [['Developer extensibility', 'Extensions written in ABAP Cloud inside the SAP system.'], ['RAP', 'ABAP RESTful Application Programming Model, the standard for apps and services.'], ['EML', 'Entity Manipulation Language: ABAP statements that read and change business objects.'], ['Release contract C1', 'The object may be used inside the system.'], ['Release contract C2', 'The object may be called from outside as a remote API.'], ['Logical unit of work', 'Changes that are saved together or not at all.']],
  keys: ['Your own code, inside SAP, with ABAP Cloud rules.', 'Read with released views, change with released business objects.', 'Your data and SAP data can share one transaction.', 'C0 extend, C1 use inside, C2 call from outside.'],
  quiz: [
    Q('Where does developer extensibility run?', ['Only on SAP BTP', 'In the browser of the user', 'Inside the SAP system', 'On the computer of the developer'], 2, 'It is a kind of in-app extensibility.'),
    Q('Your class needs to change a sales order. What is the clean way?', ['UPDATE on the SAP table', 'A released business object', 'A change in the SAP program', 'A direct insert with SQL'], 1, 'The business object runs all checks of SAP.'),
    Q('Which release contract do you need to use an object in your own class in the same system?', ['C0', 'C1', 'C2', 'None is ever needed'], 1, 'C1 stands for use inside the system.'),
    TF('An approval and the order it belongs to can be saved in one transaction.', true, 'Both live in the same system, so they are saved together or not at all.')
  ]
});

TOPICS.push({
  id: 18, icon: 'split', title: 'Side-by-side extensibility', short: 'Side-by-side', abapTitle: 'In class and at work',
  what: ['A <b>side-by-side</b> extension is a separate app that runs next to the SAP system, usually on <b>SAP BTP</b>, SAP\'s cloud platform.', 'It talks to SAP only through remote APIs and events.'],
  why: ['Some apps do not belong inside the core system: a portal for thousands of customers, an app with a new version every week, or a solution that joins SAP with other systems.', 'If such an app is overloaded or stopped, the orders and invoices in SAP go on.'],
  how: ['The app has its own server, its own database and its own release dates. When it needs SAP data, it calls a released remote API, for example an OData service.', 'SAP can also tell the app that something happened by sending an <b>event</b>, such as "order created".'],
  analogy: 'The garden house has its own door. Guests can come and go without walking through your living room. But if you need sugar from the kitchen, you have to walk across the garden, and sometimes the kitchen is closed.',
  concepts: [
    ['Side-by-side extensibility', 'A separate app next to SAP, connected through APIs.', 'Runs on SAP BTP, for example in the ABAP environment or with SAP Build. It has its own life cycle.', 'A garden house with its own door.'],
    ['SAP BTP', 'SAP\'s cloud platform for apps, data and integration.', 'Business Technology Platform. It offers runtimes, databases, integration and security services as a platform service.', 'A business park with electricity, security and parking.'],
    ['Remote API', 'The door in SAP for programs from outside.', 'A service that is released for remote use, contract C2. Usually OData or SOAP over HTTPS.', 'A service window at the side of the building.'],
    ['Loose coupling', 'The two systems need little knowledge about each other.', 'They share only the API. Each side can be changed, stopped or scaled on its own as long as the API stays the same.', 'Two firms with a clear contract.'],
    ['Event', 'A short message that something has happened.', 'SAP publishes it, for example "sales order changed". Every app that is interested receives it and can react.', 'A bell instead of asking every minute "Are you ready?"'],
    ['Local copy', 'Data from SAP that the app keeps for quick reading.', 'Updated by events or at fixed times. It makes the app fast and independent, but it can be a little old.', 'A price list on the wall of the garden house.']
  ],
  example: { t: 'A portal for 50,000 readers', p: 'The book shop wants a portal where readers follow their orders. The readers have no user in SAP. The portal runs on SAP BTP, keeps a copy of the order status, and updates it when SAP sends an event. A new order goes to SAP through the API.' },
  technical: ['A call over the network can be slow or can fail. The app needs a time limit, a second attempt for safe requests, and a clear message for the user.', 'One transaction cannot easily cover both systems. If step two fails, the app must undo step one with a second call. This is the main reason to choose developer extensibility for closely linked changes.', 'Side-by-side does not make an app clean by itself. An app that calls an interface that is not released has the same upgrade risk as a program inside the system.'],
  table: { cap: 'Inside or beside SAP?', head: ['Question', 'Developer (in-app)', 'Side-by-side'], rows: [['Where does it run?', 'In the SAP system', 'On SAP BTP'], ['How does it reach SAP data?', 'Directly, with released views', 'Over the network, with remote APIs'], ['One transaction with SAP?', 'Yes', 'No'], ['Own release dates?', 'Tied to the SAP system', 'Free'], ['Many outside users?', 'Load on the core system', 'Load stays outside']] },
  abap: ['Side-by-side apps can be written in ABAP too. SAP BTP has an ABAP environment that knows only ABAP for Cloud Development.', 'In class you can discuss each request with three questions: Who uses it? How close must it be to SAP data? Must it be updated on its own?'],
  mistakes: ['Building an app beside SAP although each click needs hundreds of small reads from SAP.', 'Forgetting that the network or SAP can be down.', 'Reading everything again and again instead of using events or a copy.'],
  myths: [['Side-by-side is always the cleanest choice.', 'What counts is which interfaces are used. An app inside SAP can be just as clean.'], ['A side-by-side app is a copy of the SAP system.', 'It is a small app of its own that uses SAP through APIs.']],
  terms: [['Side-by-side extensibility', 'A separate app next to SAP, usually on SAP BTP.'], ['SAP BTP', 'SAP Business Technology Platform, SAP\'s cloud platform for apps, data and integration.'], ['Remote API', 'An interface that programs outside the system may call.'], ['Event', 'A message that something happened, sent to everyone who is interested.'], ['Loose coupling', 'Systems that depend on each other only through a stable interface.'], ['Life cycle', 'The dates on which an app is built, updated and switched off.']],
  keys: ['Side-by-side apps run on SAP BTP and use remote APIs.', 'Good for outside users and for their own release dates.', 'Plan for slow and failed calls.', 'Closely linked changes belong inside the system.'],
  quiz: [
    Q('An app runs on SAP BTP and reads orders through an API. Which type is it?', ['Side-by-side', 'Key-user', 'Developer', 'Modification'], 0, 'It runs beside SAP and is connected through APIs.'),
    Q('SAP is stopped for maintenance. When can a side-by-side portal still show the order status?', ['Never', 'If it keeps its own copy', 'If it calls the API twice', 'If it is written in ABAP'], 1, 'The copy may be a little old, but it is there.'),
    Q('Two changes must be saved together or not at all: one in a new table and one in an SAP order. What fits best?', ['Side-by-side', 'Adapt UI', 'Developer extensibility', 'An event'], 2, 'Inside one system both changes share one transaction.'),
    TF('A side-by-side app is always clean, whatever it calls.', false, 'It must use released APIs. Otherwise it has the same upgrade risk.')
  ]
});

TOPICS.push({
  id: 19, icon: 'wrench', title: 'Adapting custom code', short: 'Adapting custom code', abapTitle: 'In class and at work',
  what: ['<b>Custom code</b> is everything a company wrote itself. Most SAP customers have thousands of such programs.', '<b>Adapting</b> means bringing this code to the clean core: remove what nobody uses, replace what SAP now delivers, and repair the rest.'],
  why: ['Old programs often use forbidden statements and internal SAP tables. They are the main reason why upgrades take months.', 'Nobody can write all of them again. A clear order of work makes the task possible.'],
  how: ['First <b>sort</b>: which programs are still used? Then <b>check</b> the ones you keep with the ABAP Test Cockpit. Then <b>repair</b> one finding after the other.', 'For each finding ask: is it the <b>statement</b> or the <b>object</b>? A forbidden statement needs a modern one. An object that is not released needs a successor.'],
  analogy: 'You move to a country with different sockets. You do not pack the broken lamps. You check each plug and change those that do not fit. For the one old machine that cannot be changed, you buy an adapter.',
  concepts: [
    ['Custom code', 'Programs that a company wrote itself.', 'Objects in the customer namespace, usually with names that start with Z or Y.', 'Furniture you built yourself, in a house you rent.'],
    ['Usage data', 'Shows which programs are really used.', 'SAP collects the calls of custom objects over a long time. Choose a period that contains the end of the year, because some programs run only then.', 'Looking at which books in the library were ever borrowed.'],
    ['ABAP Test Cockpit', 'A tool that checks many programs at once.', 'ATC runs sets of checks and lists the findings with priorities. It has checks for objects that are not released and for cloud readiness.', 'A health check for the whole family.'],
    ['Successor', 'The released object that replaces an old one.', 'Eclipse shows it in the Properties view, and SAP publishes a list on GitHub. One old table can have several successors.', 'The forwarding address after a move.'],
    ['Wrapper', 'Your own small class around an old object that has no successor.', 'The wrapper is written in Standard ABAP and released for your cloud code. The old call stays in one place and is easy to replace later.', 'A travel adapter.'],
    ['Retire', 'Delete a program that nobody needs.', 'The cheapest repair. Transport the deletion like any other change, and keep the old version in the version history.', 'Giving away clothes you have not worn for years.']
  ],
  example: { t: 'One class, three repairs', p: 'The old class prints with <code>WRITE</code>, reads <code>MARA</code> and calls the function <code>GUID_CREATE</code>. The first is a statement, the other two are objects. After the repair the list comes from the released view.', code: 'SELECT FROM I_Product\n  FIELDS Product, ProductType\n  ORDER BY Product\n  INTO TABLE @DATA(products)\n  UP TO 5 ROWS.\nout->write( products ).', cap: 'The second repair' },
  technical: ['To check an object, press Ctrl+Shift+A, open it and look at <b>API State</b> in the Properties view.', 'A successor is not a copy. The view <code>I_Product</code> calls the field <code>Product</code>, not <code>MATNR</code>, and it checks authorisations. So the same user can see fewer rows than in the table.', 'Repair in small steps: one finding, activate, run, compare the output. A unit test written <b>before</b> the repair shows whether the result is still the same.'],
  table: { cap: 'Old and new', head: ['Old', 'Problem', 'New'], rows: [["WRITE 'Product list'", 'Statement not allowed', 'out->write( `Product list` )'], ['SELECT FROM mara', 'Table not released', 'SELECT FROM I_Product'], ['SELECT FROM kna1', 'Table not released', 'SELECT FROM I_Customer'], ['SELECT FROM t001', 'Table not released', 'SELECT FROM I_CompanyCode'], ["CALL FUNCTION 'GUID_CREATE'", 'Function not released', 'cl_system_uuid=>create_uuid_c32_static( )']] },
  abap: ['Not every old program must reach the highest level at once. Start with the ones that break most often at upgrades.', 'Write new code with ABAP Cloud from today on. Otherwise the pile grows faster than you can repair it.'],
  mistakes: ['Repairing a program before checking whether anyone uses it.', 'Replacing the table but keeping its old field names.', 'Setting the language version back to Standard ABAP to make the errors disappear.'],
  myths: [['Old code must be written again from the beginning.', 'Often a few statements are enough. Many programs can also be retired.'], ['If an object is not released, there is no solution.', 'Look for a successor first. If there is none, a wrapper can be an option.']],
  terms: [['Custom code', 'Programs a company wrote itself.'], ['ATC', 'ABAP Test Cockpit, the tool for automatic code checks.'], ['Finding', 'One problem that a check has reported.'], ['Successor', 'The released object that replaces one you may not use.'], ['Wrapper', 'Your own object that hides an old call behind a clean interface.'], ['Retire', 'Remove a program that is no longer used.']],
  keys: ['Sort first, then check, then repair.', 'Ask: is it the statement or the object?', 'Look for the successor under API State.', 'No successor? A wrapper keeps the old call in one place.'],
  quiz: [
    Q('What is the first step with 5,000 old programs?', ['Write them all again', 'Find out which are used', 'Delete them all', 'Set them to Standard ABAP'], 1, 'Unused programs can be retired. That saves the most work.'),
    Q('A cloud class must read basic product data. Which source is right?', ['MARA', 'KNA1', 'T001', 'I_Product'], 3, 'I_Product is released and is a successor of MARA.'),
    Q('An old function has no released successor, but you still need it. What is the usual way?', ['Copy the SAP code', 'Change the SAP function', 'Call it through a wrapper', 'Read its tables directly'], 2, 'The wrapper keeps the old call in one place, so it is easy to replace later.'),
    TF('Switching the class back to Standard ABAP makes it cloud-ready.', false, 'It only hides the errors. The old statements are still there.')
  ]
});

TOPICS.push({
  id: 20, icon: 'boxes', title: 'Reuse services', short: 'Reuse services', abapTitle: 'In class and at work',
  what: ['<b>Reuse services</b> are ready-made SAP services for jobs that almost every program has: a unique ID, the next document number, a log, an e-mail, a job in the background.', 'In ABAP Cloud you use the <b>released classes</b> for these jobs.'],
  why: ['These jobs look easy, but the details are hard. What happens when two users ask for the next number in the same second? Who deletes old logs?', 'SAP has solved this once for everybody, tested it and promised to keep it stable. Your time is better spent on the rules of your own business.'],
  how: ['You look for the service, for example in SAP\'s documentation or in the list of released objects in Eclipse. Then you call a method of its class.', 'Many services can fail, so they raise exceptions. You call them between <code>TRY</code> and <code>ENDTRY</code> and react in <code>CATCH</code>.'],
  analogy: 'A house needs electricity, water and post. You do not build a power station in the garden. You order the service, and if the power fails, the supplier repairs it.',
  concepts: [
    ['Unique ID', 'A long key that exists only once.', '<code>CL_SYSTEM_UUID</code> creates a UUID, for example with 32 characters. No table and no lock are needed. RAP can also fill UUID keys by itself.', 'A fingerprint.'],
    ['Number range', 'Hands out the next document number, safely for many users.', '<code>CL_NUMBERRANGE_RUNTIME</code> reads from a number range object with intervals. Each caller gets a different number. Gaps are normal, for example when a user cancels.', 'The ticket machine at a counter.'],
    ['Application log', 'Keeps messages about what a program did.', '<code>CL_BALI_LOG</code> collects messages, and <code>CL_BALI_LOG_DB</code> saves them. Users can read them later in a Fiori app.', 'The log book of a ship.'],
    ['Context information', 'Tells you the date, the time and the user.', '<code>CL_ABAP_CONTEXT_INFO</code> replaces the system fields such as <code>sy-datum</code> and <code>sy-uname</code>, which ABAP Cloud does not want you to read.', 'The clock and the name badge on the wall.'],
    ['E-mail', 'Sends a message from a program.', '<code>CL_BCS_MAIL_MESSAGE</code> takes sender, receiver, subject and text. The administrator must have connected a mail server.', 'Handing a letter to the post office.'],
    ['Application job', 'Runs a class in the background, for example every night.', 'You write a class with a released job interface, and users schedule it in a Fiori app. It takes the place of old reports started with <code>SUBMIT</code>.', 'A dishwasher with a timer.']
  ],
  example: { t: 'A receipt with two services', p: 'The receipt needs today\'s date and a unique order ID. Both come from released classes. The ID service can fail in theory, so the call stands between <code>TRY</code> and <code>ENDTRY</code>.', code: D2.receipt, cap: 'From the class ZCL_D2_RECEIPT' },
  technical: ['Many beginners read the highest number in the table and add 1. Two users who do this at the same time get the <b>same</b> number. A number range locks and updates its counter for each request, so that cannot happen.', 'A number range may keep a block of numbers in memory to be faster. After a restart some of them are lost, so there can be gaps. If the law demands numbers without gaps, this must be set up on purpose.', 'Other released services cover change documents, factory calendars, currency conversion and calls to web services.'],
  table: { cap: 'Which service for which job?', head: ['Job', 'Released class'], rows: [['Unique key', 'CL_SYSTEM_UUID'], ['Next document number', 'CL_NUMBERRANGE_RUNTIME'], ['Date, time, user', 'CL_ABAP_CONTEXT_INFO'], ['Application log', 'CL_BALI_LOG'], ['Send an e-mail', 'CL_BCS_MAIL_MESSAGE'], ['Random number', 'CL_ABAP_RANDOM_INT'], ['Call a web service', 'CL_WEB_HTTP_CLIENT_MANAGER']] },
  abap: ['Before you write a helper class, search for a released one: Ctrl+Shift+A in Eclipse, or the list of released objects in the Project Explorer.', 'The first call of a service often needs a set-up object, for example a number range object or a log object. Create it in Eclipse in your own package.'],
  mistakes: ['Finding the next number with <code>SELECT MAX( )</code> plus 1.', 'Calling a service without <code>TRY</code> and <code>CATCH</code>.', 'Building an own log table, although the application log exists.'],
  myths: [['A number range never leaves gaps.', 'Gaps are normal. The promise is that no number is handed out twice.'], ['A UUID and a document number are the same.', 'A UUID is a technical key for the computer. A document number is short and made for people.']],
  terms: [['Reuse service', 'A ready-made SAP service for a common task.'], ['UUID', 'Universally Unique Identifier: a key that exists only once.'], ['Number range', 'The service that hands out document numbers.'], ['Application log', 'Stored messages about what a program did.'], ['Application job', 'A class that runs in the background at a planned time.'], ['CL_ABAP_CONTEXT_INFO', 'The released class for date, time and user.']],
  keys: ['Search for a released service before you build one.', 'Number ranges prevent duplicate numbers. Gaps are normal.', 'UUID for technical keys, number range for people.', 'Services can fail: use TRY and CATCH.'],
  quiz: [
    Q('Two users save an order in the same second. Both programs use SELECT MAX plus 1. What can happen?', ['Both get the same number', 'The database adds a gap', 'One user is logged off', 'SAP creates a UUID'], 0, 'Both read the same highest number before the other one has saved.'),
    Q('Your class needs a unique technical key. What do you use?', ["CALL FUNCTION 'GUID_CREATE'", 'cl_system_uuid=>create_uuid_c32_static( )', 'The current time as a text', 'A SELECT on the table T001'], 1, 'The class CL_SYSTEM_UUID is released. The function module is not.'),
    Q('Which service lets an administrator see tomorrow what your program did tonight?', ['Number range', 'Random number', 'Application log', 'Context information'], 2, 'The log is saved in the database and can be read later.'),
    TF('A gap in the order numbers proves that the number range is broken.', false, 'Gaps are normal, for example after a cancelled order or a restart.')
  ]
});

TOPICS.push({
  id: 21, icon: 'cloud', title: 'Cloud and REST basics', short: 'Cloud and REST', abapTitle: 'In class and at work',
  what: ['<b>Cloud</b> means using computers and software over the internet that a provider runs for you.', '<b>REST</b> is a common way for two systems to talk over HTTP, the protocol of the web. Each thing has an address, for example <code>/Books/101</code>, and a few standard methods work on it.'],
  why: ['A phone app, a web shop and an SAP system must exchange data although they are built with different languages. HTTP and REST are the common ground.', 'SAP publishes its business data in this style with the OData protocol, and every Fiori app you use works this way.'],
  how: ['A <b>client</b> sends a request with a method and an address. The <b>server</b> does the work and answers with a status code and, often, data in JSON format.', '<code>GET</code> reads, <code>POST</code> creates, <code>PATCH</code> or <code>PUT</code> changes, and <code>DELETE</code> removes.'],
  analogy: 'A restaurant. You are the client, the waiter carries requests, and the kitchen is the server. The menu number is the address. The status code is the waiter\'s answer: "Here it is" (200) or "We do not have that" (404).',
  concepts: [
    ['IaaS', 'You rent computers.', 'Infrastructure as a Service. The provider runs the hardware and the network. You install and care for the operating system and everything above it.', 'Renting an empty kitchen.'],
    ['PaaS', 'You rent a platform for your own apps.', 'Platform as a Service. The provider also runs the operating system, databases and runtimes. You bring your app. SAP BTP is an example.', 'Renting a kitchen with all the equipment.'],
    ['SaaS', 'You rent finished software.', 'Software as a Service. The provider runs everything, and you use it in the browser. SAP S/4HANA Cloud Public Edition is an example.', 'Eating in a restaurant.'],
    ['REST', 'A simple style for communication over HTTP.', 'Resources have addresses. The methods have fixed meanings. Each request contains everything the server needs, so the server need not remember earlier requests.', 'Ordering by menu number.'],
    ['OData', 'The REST-based protocol that SAP uses.', 'It adds rules for filtering, sorting, paging and describing the data. RAP publishes ABAP business objects as OData services.', 'A menu in a format that every waiter knows.'],
    ['Status code', 'A number that says how the request went.', '2xx means success, 4xx means a mistake in the request, and 5xx means a problem on the server.', 'A traffic light for the answer.']
  ],
  example: { t: 'The book shop service', p: 'A phone app shows book 101: <code>GET /Books/101</code> returns 200 and the data. The shop changes the price: <code>PATCH /Books/101</code> sends only the new price. A request for a book that does not exist returns 404.', code: `PATCH /Books/101 HTTP/1.1
Content-Type: application/json

{ "Price": 399.00 }`, cap: 'An HTTP request (simplified)' },
  technical: ['<code>PUT</code> replaces the whole resource. <code>PATCH</code> changes only the fields that are sent. OData services in SAP mostly use PATCH.', 'Repeating a <code>GET</code>, <code>PUT</code> or <code>DELETE</code> leaves the server in the same state as sending it once. Repeating a <code>POST</code> can create a second record.', 'HTTPS is HTTP with encryption. Business systems use it always, together with a logon.'],
  table: { cap: 'HTTP methods', head: ['Method', 'Meaning', 'Book shop example', 'Usual success code'], rows: [['GET', 'Read', 'Show book 101', '200 OK'], ['POST', 'Create', 'Add a new book', '201 Created'], ['PATCH or PUT', 'Change', 'Change the price', '200 OK or 204 No Content'], ['DELETE', 'Delete', 'Remove the book', '204 No Content']] },
  abap: ['Later in the course you build a RAP app. Then SAP creates the OData service for you, and these four methods become create, read, update and delete on your own object.', 'Even in SaaS the customer keeps some duties: the users, their rights and the quality of the data.'],
  mistakes: ['Using <code>GET</code> to change data.', 'Reading only the data and ignoring the status code.', 'Sending a <code>POST</code> again after a time-out without checking whether the first one worked.'],
  myths: [['The cloud has no servers.', 'It has many. The provider runs them, so you do not have to.'], ['REST is a product that you install.', 'It is a style, a set of rules for using HTTP.']],
  terms: [['Cloud', 'Computers and software used over the internet and run by a provider.'], ['IaaS, PaaS, SaaS', 'Three service models: rent computers, a platform or finished software.'], ['REST', 'A style of communication over HTTP with addresses and standard methods.'], ['OData', 'A REST-based protocol for business data, used by SAP.'], ['JSON', 'A simple text format for data.'], ['HTTP status code', 'A number in the answer that shows success or failure.']],
  keys: ['IaaS: computers. PaaS: platform. SaaS: finished software.', 'GET reads, POST creates, PATCH changes, DELETE removes.', '200 is OK, 201 is created, 404 is not found.', 'SAP publishes data as OData services.'],
  quiz: [
    Q('Which HTTP method reads data?', ['POST', 'DELETE', 'GET', 'PATCH'], 2, 'GET only reads. It must not change anything.'),
    Q('An app asks for /Books/999, but this book does not exist. Which status code is right?', ['200', '201', '404', '500'], 2, '404 means "not found".'),
    Q('Your team brings only its own app. The provider runs servers, operating system and database. Which model is it?', ['IaaS', 'PaaS', 'SaaS', 'On premise'], 1, 'SAP BTP works like this.'),
    TF('Sending the same POST twice can create two records.', true, 'POST creates something new each time. Repeating a GET, PUT or DELETE is safer.')
  ]
});

TOPICS.push({
  id: 22, icon: 'layout-grid', title: 'SAP Fiori and SAP Build', short: 'Fiori and SAP Build', abapTitle: 'In class and at work',
  what: ['<b>SAP Fiori</b> is SAP\'s design for simple, role-based apps in the browser. It is also the name people use for the apps that follow it.', '<b>SAP Build</b> is a set of tools on SAP BTP to create apps, automate processes and build business sites, with little code or with full code.'],
  why: ['Old SAP screens show everything to everybody. A warehouse worker had to search for three fields on a screen with sixty.', 'Fiori shows each person only what the task needs. SAP Build lets the people who know the process create simple solutions themselves.'],
  how: ['The user opens the <b>launchpad</b> and sees tiles for the apps of the own role. Each app reads and writes data through an OData service.', 'In SAP Build you put screens and steps together with the mouse, connect them to SAP through APIs, and publish the result.'],
  analogy: 'Fiori is the clear system of signs in a railway station: the same style everywhere, and each traveller finds the right platform. SAP Build is a construction kit for adding a new kiosk that uses the same signs.',
  concepts: [
    ['SAP Fiori', 'SAP\'s design system for business apps.', 'Its principles are role-based, adaptive, coherent, simple and delightful. Apps run on a computer, tablet or phone.', 'The same clear signs in every station.'],
    ['Launchpad', 'The start page with a tile for each app.', 'Which tiles appear depends on the business roles that the administrator gives to the user.', 'The home screen of a phone, prepared by the company.'],
    ['Fiori elements', 'Screens that are created from descriptions.', 'ABAP developers describe the screen with annotations in CDS. SAP draws the list and the detail page, so no JavaScript is needed for standard apps.', 'A form that prints itself from a list of fields.'],
    ['SAPUI5', 'The technology for screens that need full control.', 'A JavaScript framework from SAP. Developers use it for special screens that Fiori elements cannot create.', 'Hand-made furniture instead of the kit.'],
    ['SAP Build', 'Tools to create apps and automate work on SAP BTP.', 'It includes <b>SAP Build Process Automation</b> for workflows and software robots, <b>SAP Build Work Zone</b> for business sites, and <b>SAP Build Code</b> for developers.', 'A construction kit with instructions.'],
    ['Low-code', 'Building software mainly with the mouse.', 'Suits forms, approvals and small apps. Complex rules, large data volumes and careful testing still need developers.', 'Ready-made parts instead of raw wood.']
  ],
  example: { t: 'Returned books', p: 'The shop wants to handle returned books. A clerk enters the return in a small form, the manager gets a task and approves it, and the credit note is created in SAP. The process is built with SAP Build Process Automation. The manager finds the task on the same launchpad as the Fiori apps.' },
  technical: ['A Fiori app has two parts: the user interface in the browser and an OData service in the SAP system. In RAP you build the service, and Fiori elements builds the interface.', 'Roles matter twice. The launchpad role decides which tile you see. The authorisation check in the back end decides which data you get.', 'SAP changes the parts and names of SAP Build from time to time. Check SAP\'s website for the current list.'],
  table: { cap: 'Fiori or Build?', head: ['Aspect', 'SAP Fiori', 'SAP Build'], rows: [['What is it?', 'A design and its apps', 'A set of tools'], ['Who uses it?', 'Every business user', 'Business experts and developers'], ['Where?', 'In the browser, apps from SAP or your own', 'On SAP BTP'], ['Typical question', 'What does the user see?', 'How do we create it quickly?']] },
  abap: ['On the RAP days you will see a Fiori elements app appear from your CDS annotations, without one line of JavaScript.', 'When you design an app, start with the role and the task, not with the table and its columns.'],
  mistakes: ['Mixing up SAP Fiori (the design and the apps) with SAP Build (the tools to create apps).', 'Hiding a tile and thinking the data is protected.', 'Putting all fields of a table on one screen.'],
  myths: [['Fiori is a programming language.', 'It is a design system. The apps are built with Fiori elements or SAPUI5.'], ['With low-code tools nobody needs developers any more.', 'Developers build the APIs, the complex rules and the clean core extensions behind them.']],
  terms: [['SAP Fiori', 'SAP\'s design system and the apps that follow it.'], ['SAP Fiori launchpad', 'The start page that shows the apps of a user\'s roles.'], ['Fiori elements', 'Ready-made screen types that are filled from annotations.'], ['SAPUI5', 'SAP\'s JavaScript framework for web screens.'], ['SAP Build', 'SAP\'s tools on BTP to create apps and automate processes.'], ['Low-code', 'Creating software with visual tools and little code.']],
  keys: ['Fiori is the design, Build is the tool set.', 'Tiles depend on the role of the user.', 'Fiori elements creates screens from CDS annotations.', 'Hiding a tile does not protect data.'],
  quiz: [
    Q('What decides which tiles a user sees on the launchpad?', ['The screen size', 'The business roles', 'The language', 'The number of orders'], 1, 'The administrator gives roles to the user, and each role brings its apps.'),
    Q('Which product is a set of tools to create apps and automate processes on SAP BTP?', ['SAP Build', 'SAP Fiori', 'SAPUI5', 'SAP HANA'], 0, 'SAP Fiori is the design of the apps. SAP Build is used to create them.'),
    Q('What does an ABAP developer write to get a Fiori elements list?', ['JavaScript', 'HTML pages', 'Annotations in CDS', 'SAP GUI screens'], 2, 'The annotations describe the columns and filters. SAP draws the screen.'),
    TF('If a user does not see the tile, the data behind the app is safe.', false, 'Data is protected by authorisation checks in the back end, not by hidden tiles.')
  ]
});

TOPICS.push({
  id: 23, icon: 'warehouse', title: 'SAP S/4HANA private edition', short: 'Private edition', abapTitle: 'In class and at work',
  what: ['<b>SAP S/4HANA Cloud Private Edition</b> is an SAP system in the cloud for one customer only.', 'It is one of three ways to run SAP S/4HANA. The others are the <b>public edition</b>, which is shared and strictly standardised, and <b>on premise</b>, where the company runs everything itself.'],
  why: ['Many companies already have an SAP system with their own programs. They want the cloud, but they cannot give up all these programs in one day.', 'The private edition lets them move the existing system and clean it step by step.'],
  how: ['A provider runs the hardware and the technical operation. The customer has an own system and decides, within the maintenance rules, when an upgrade is installed.', 'Both classic ABAP and ABAP Cloud are possible. So nobody forces you to keep the core clean. You have to decide it yourself.'],
  analogy: 'The public edition is a flat in a block: cheap, modern, same plan for everyone. The private edition is a rented house: more freedom, and a landlord who looks after the heating. On premise is your own house: you may do everything, and you repair everything.',
  concepts: [
    ['Private edition', 'Your own SAP S/4HANA, run for you in the cloud.', 'One system for one customer. Classic extensions are possible, and existing systems can be converted. SAP often sells it as part of the offer RISE with SAP.', 'A rented house.'],
    ['Public edition', 'One standard SAP S/4HANA for many customers.', 'Software as a Service. SAP installs two major releases each year. Only key-user tools, ABAP Cloud and side-by-side apps can extend it.', 'A flat in a modern block.'],
    ['On premise', 'The company runs SAP S/4HANA itself.', 'Own hardware or rented servers, own administrators, own dates for upgrades.', 'Your own house.'],
    ['Upgrade date', 'The big practical difference between the editions.', 'Public: fixed dates for everybody. Private: the customer plans it, and must upgrade from time to time to stay in maintenance. On premise: the customer decides alone.', 'A bus with a timetable, a taxi, or your own car.'],
    ['Clean core level', 'A grade from A to D that shows how clean an extension is.', 'A uses only released APIs. B also uses classic SAP APIs. C also uses SAP internal objects. D uses techniques that are not recommended.', 'An energy label on a fridge.'],
    ['Modification', 'A change to SAP\'s own source code.', 'Every upgrade can overwrite it, and someone must compare and repair it. It belongs to level D.', 'Moving a supporting wall.']
  ],
  example: { t: 'The book shop moves', p: 'The shop has run SAP on its own servers for 15 years and has 800 own programs. It converts the system to the private edition. 500 programs are not used and are deleted. 200 are adapted. 100 stay as classic code for now, with a plan to replace them.' },
  technical: ['SAP brings out a new major release for the private edition and on premise every two years, with feature packs in between. The public edition gets two major releases a year.', 'The clean core level of an extension is set by its <b>worst</b> part. One read of an internal table is enough to leave level A.', 'The levels help to compare: a company can say "New extensions must be A or B" and check this with the ABAP Test Cockpit.'],
  table: { cap: 'Three ways to run SAP S/4HANA', head: ['Aspect', 'Public edition', 'Private edition', 'On premise'], rows: [['Runs the system', 'SAP', 'SAP or a partner', 'The customer'], ['Customers in one system', 'Many, separated', 'One', 'One'], ['Upgrades', 'Fixed, twice a year', 'Planned by the customer', 'Decided by the customer'], ['Classic ABAP', 'No', 'Yes', 'Yes'], ['ABAP Cloud', 'Yes', 'Yes', 'Yes']] },
  abap: ['ABAP Cloud code runs in all three. That is a good reason to learn it, whatever system you meet later.', 'In the private edition nobody stops you from writing old code. Good teams set their own rule and switch on the check.'],
  mistakes: ['Thinking "private" means that the system stands in the company building.', 'Moving all old programs to the cloud without checking which are used.', 'Assuming that the cloud makes a system clean by itself.'],
  myths: [['In the cloud you can never use classic ABAP.', 'In the private edition you can. In the public edition you cannot.'], ['The private edition has no upgrades.', 'It has. The customer plans the date, but cannot wait for ever.']],
  terms: [['Private edition', 'SAP S/4HANA in the cloud, with an own system for one customer.'], ['Public edition', 'SAP S/4HANA as shared, standardised software from the cloud.'], ['On premise', 'The company runs the system itself.'], ['System conversion', 'Turning an existing SAP system into SAP S/4HANA.'], ['Clean core level', 'A grade from A (cleanest) to D (not recommended).'], ['Modification', 'A change to SAP source code. Avoid it.']],
  keys: ['Private edition: own system, run by a provider.', 'Classic ABAP is allowed, so clean core is your decision.', 'Public edition: two fixed major releases each year.', 'Level A uses only released APIs. The worst part counts.'],
  quiz: [
    TF('SAP S/4HANA Cloud Private Edition allows classic ABAP.', true, 'It gives more freedom than the public edition. Clean core is then your own decision.'),
    Q('Which edition gets major releases on fixed dates for all customers?', ['Private edition', 'Public edition', 'On premise', 'All three'], 1, 'SAP installs them twice a year.'),
    Q('An extension uses 20 released APIs and reads one internal SAP table. Which clean core level is it?', ['A', 'B', 'C', 'D'], 2, 'The worst part counts, and internal objects belong to level C.'),
    Q('A company has 800 own programs and wants to move its system to the cloud. Which edition fits best at first?', ['Public edition', 'Private edition', 'On premise', 'None of them'], 1, 'The private edition can take over the existing system and its classic code.')
  ]
});

TOPICS.push({
  id: 24, icon: 'sparkles', title: 'Coding with Joule', short: 'Coding with Joule', abapTitle: 'In class and at work',
  what: ['<b>Joule</b> is SAP\'s AI assistant. For ABAP developers it works inside Eclipse as <b>Joule for Developers</b>.', 'It can explain code, suggest the next lines, and draft unit tests or parts of a RAP app. It gives <b>suggestions</b>. The decision stays with you.'],
  why: ['Developers spend much time on reading old code and on typing code they have written many times before. An assistant can speed up both.', 'It also helps beginners: you can ask what a line does, in your own words.'],
  how: ['You open the Joule view in Eclipse and write a question, or you pause while typing and a grey suggestion appears. You accept it, change it or ignore it.', 'Then you do what you always do: read, activate, test. An AI model writes what is <b>likely</b>, not what is proven.'],
  analogy: 'Joule is a fast, well-read colleague on the first day at your company. The colleague knows a lot about ABAP, but not your business rules, and is never shy to answer, even when wrong.',
  concepts: [
    ['Prompt', 'The question or task you give to the assistant.', 'A good prompt names the goal, the input, the rule and the limits, for example "Use only released APIs."', 'A clear order at the counter.'],
    ['Explain', 'Joule describes what a piece of code does.', 'Select the code and choose Joule, Explain in the context menu, or type <code>/explain</code> in the chat. You can ask for more detail or an example.', 'Asking a colleague: "What does this do?"'],
    ['Code completion', 'Grey text that suggests the next lines.', 'It appears when you pause. You accept or ignore it. It can be switched on and off in the toolbar.', 'The word suggestions on a phone.'],
    ['Test generation', 'Joule drafts unit tests for a class.', 'Useful to start quickly. Check that the tests cover the edges and that the expected values come from the <b>rule</b>, not from the code.', 'A colleague who writes exam questions.'],
    ['Hallucination', 'An answer that sounds right but is invented.', 'For example a method that does not exist. The syntax check finds invented names. It does not find a wrong business rule.', 'A confident guide who has never been to the city.'],
    ['Responsibility', 'You own every line you accept.', 'Read it, test it, and be able to explain it. Follow the rules of your company on what may be sent to an AI service.', 'Your signature under a letter that someone else has typed.']
  ],
  example: { t: 'A small mistake with a big effect', p: 'The rule is "Free delivery from 1000". Joule suggests <code>IF total > 1000.</code> The code activates and looks right. A test with exactly 1000 shows the error: the customer would have to pay. The correct condition is <code>>=</code>.', code: 'IF total >= 1000.\n  delivery = 0.\nELSE.\n  delivery = 50.\nENDIF.', cap: 'After the test' },
  technical: ['The syntax check and ABAP for Cloud Development are a good safety net. They reject old statements and objects that are not released, no matter who wrote the code.', 'They cannot check whether the code does what the business wants. For that you need tests with values at the edges: 999, 1000 and 1001.', 'Which functions exist and on which systems they run changes often, and the use may need an extra licence. Check SAP\'s current pages for your release.'],
  table: { cap: 'What finds which mistake?', head: ['Mistake in the suggestion', 'Found by'], rows: [['A method that does not exist', 'Syntax check'], ['WRITE or SELECT FROM mara', 'Cloud syntax check'], ['> instead of >=', 'Test with the value at the edge'], ['A slow SELECT inside a loop', 'Code review or ABAP Test Cockpit'], ['A rule nobody asked for', 'Your own reading']] },
  abap: ['Use Joule to learn: write your own solution first, then ask for an explanation or another way, and compare.', 'If your class system has no Joule, the same habit works with every AI tool: ask clearly, read, test.'],
  mistakes: ['Accepting code you cannot explain.', 'Asking "Is this correct?" instead of running a test.', 'Sending passwords or customer data in a prompt.'],
  myths: [['Code from Joule is always cloud-ready, because it comes from SAP.', 'It is a suggestion. Check the language version, the released objects and the rule.'], ['With Joule you need not learn ABAP.', 'You need ABAP to see whether the answer is right.']],
  terms: [['Joule', 'SAP\'s AI assistant.'], ['Prompt', 'The instruction you give to an AI assistant.'], ['Code completion', 'A suggestion for the next lines while you type.'], ['Hallucination', 'An AI answer that sounds right but is invented.'], ['Unit test', 'A small program that checks one part of your code.'], ['Boundary value', 'A value at the edge of a rule, such as 1000 for "from 1000".']],
  keys: ['Joule suggests, you decide.', 'Give a goal, the rule and the limits in the prompt.', 'The syntax check finds wrong names, tests find wrong rules.', 'Never accept code you cannot explain.'],
  quiz: [
    Q('Joule suggests a method that does not exist. What finds this first?', ['The user in production', 'The syntax check', 'The Fiori launchpad', 'The next upgrade'], 1, 'Names that do not exist cannot be activated.'),
    Q('The rule is "discount from 10 books". Which test value is the most useful?', ['1', '10', '500', '1000'], 1, 'The value at the edge shows whether > or >= is right.'),
    Q('Which prompt is best?', ['Write good code', 'Do my homework, please', 'Return the total price for a table of items, use only released APIs', 'ABAP'], 2, 'It names the goal, the input and the limit.'),
    TF('If AI code activates without an error, it does what the business wants.', false, 'The syntax check knows the language, not your business rule.')
  ]
});

TOPICS.push({
  id: 25, icon: 'clipboard-check', title: 'Recap: syntax and released APIs', short: 'Recap: syntax and APIs', abapTitle: 'In class and at work',
  what: ['This topic brings the two main rules of the day together: <b>restricted ABAP syntax</b> and <b>released API usage</b>.', 'With both you can judge any piece of code in a minute: is it cloud-ready, and if not, what is the repair?'],
  why: ['In a project and in a test you rarely get the question "What is clean core?" You get a piece of code and must see the problem.', 'Two questions are enough for most cases, so it is worth practising them until they come by themselves.'],
  how: ['Read the code line by line. First look at the <b>statement</b>: is it allowed? Then look at each <b>SAP object</b> in it: is it released?', 'If the statement is forbidden, use the modern one. If the object is not released, look for its successor. Your own objects are fine.'],
  analogy: 'A security check at the airport has two parts. First your ticket: are you allowed to travel at all? Then your bag: is there anything in it that must stay behind? You pass only when both are fine.',
  concepts: [
    ['Forbidden: lists and screens', 'Output for SAP GUI is not possible.', '<code>WRITE</code>, <code>CALL SCREEN</code>, <code>SELECTION-SCREEN</code> and <code>MESSAGE</code> boxes in old reports. Use Fiori apps, or <code>out->write( )</code> while you learn.', 'No coal oven in the new kitchen.'],
    ['Forbidden: old program calls', 'Programs are not started from code any more.', '<code>SUBMIT</code> and <code>CALL TRANSACTION</code>. Put the logic into a class, and use an application job for work in the background.', 'Call the person, not the building.'],
    ['Forbidden: direct work on the system', 'Files, the operating system and database commands are closed.', '<code>OPEN DATASET</code>, <code>EXEC SQL</code> and <code>CALL \'SYSTEM\'</code>. Use services and ABAP SQL.', 'Guests do not enter the engine room.'],
    ['Allowed: modern ABAP', 'Everything you need for clean programs.', 'Classes, inline declarations, <code>VALUE</code>, <code>COND</code>, <code>LOOP AT</code>, ABAP SQL, CDS and RAP. The cheat sheet on this site shows them.', 'A full set of new tools.'],
    ['Released views', 'Read SAP data through them.', 'The names often start with <code>I_</code>, but check the API State. Not every view with this name is released.', 'The service counter instead of the archive.'],
    ['Released classes', 'Use SAP functions through them.', 'For example <code>CL_ABAP_CONTEXT_INFO</code> for the date and <code>CL_SYSTEM_UUID</code> for IDs.', 'The sockets in the wall.']
  ],
  example: { t: 'Judge this code', p: 'Line 1 to 3: the statement <code>SELECT</code> is fine, but the table <code>KNA1</code> is not released. Use <code>I_Customer</code>. Line 5: <code>WRITE</code> is forbidden. Use <code>out->write( )</code>. One problem with an object, one with a statement.', code: "SELECT FROM kna1\n  FIELDS kunnr, name1\n  INTO TABLE @DATA(customers).\n\nWRITE lines( customers ).", cap: 'Two problems' },
  technical: ['The repaired version is <code>SELECT FROM I_Customer FIELDS Customer, CustomerName</code> with <code>out->write( lines( customers ) )</code>.', 'A released object can be marked as <b>deprecated</b>. It still works, but SAP names a better one. Use the new one in new code.', 'The list of released objects grows with every release. A view that is missing in your system may exist in a newer one, so always check in your own system.'],
  table: { cap: 'Two questions, four answers', head: ['Statement', 'Object', 'What you do'], rows: [['Allowed', 'Released or your own', 'Nothing, the code is cloud-ready'], ['Allowed', 'Not released', 'Find the successor'], ['Forbidden', 'Released or your own', 'Use the modern statement'], ['Forbidden', 'Not released', 'Repair both']] },
  abap: ['This way of reading code helps in the practical exam too, because the tasks are solved with ABAP Cloud.', 'Open the cheat sheet for the modern form of a statement. Open Eclipse for the state of an object. Do not learn lists of tables by heart.'],
  mistakes: ['Looking only at the statement and forgetting the object.', 'Trusting the name: a view that starts with <code>I_</code> is not always released.', 'Reporting your own Z table as a problem.'],
  myths: [['SELECT is forbidden in ABAP Cloud.', 'SELECT is welcome. The question is what you read with it.'], ['Restricted syntax means that you can do less.', 'You reach the same goals with modern statements and services.']],
  terms: [['Restricted ABAP syntax', 'The set of statements that ABAP Cloud allows.'], ['Released object', 'An SAP object with a stability promise.'], ['Successor', 'The released object that replaces one you may not use.'], ['Deprecated', 'Still works, but should not be used in new code.'], ['Cloud-ready', 'Follows both rules: allowed statements and released objects.']],
  keys: ['Two questions: statement allowed? object released?', 'WRITE, SUBMIT and CALL SCREEN are out.', 'SELECT is fine on released views and on your own tables.', 'Check the API State in your own system.'],
  quiz: [
    Q('What is the problem in this line?', ['SELECT is forbidden', 'The table is not released', 'The @ sign is wrong', 'There is no problem'], 1, 'The statement is allowed. MARA has the successor I_Product.', { code: 'SELECT SINGLE FROM mara FIELDS matnr INTO @DATA(product).' }),
    Q('What replaces SUBMIT for work that runs every night?', ['An application job', 'A WRITE list', 'A key user', 'A new table'], 0, 'You write a class, and it is scheduled as a job.'),
    Q('Which line is cloud-ready?', ["WRITE 'Done'.", 'SELECT FROM t001 FIELDS bukrs INTO TABLE @DATA(codes).', 'SUBMIT zreport.', 'out->write( `Done` ).'], 3, 'The first and third use forbidden statements, and the table T001 is not released.'),
    TF('Every CDS view whose name starts with I_ is released.', false, 'Many are, but not all. Check the API State.')
  ]
});

/* ---------- Day 2 assessment: 22 questions, two for each topic ---------- */
const FINAL2 = [
  Q('A class reads MARA. It activates without an error. What is the most likely reason?', ['MARA is a released object', 'The class uses Standard ABAP', 'The class has no full stop', 'MARA belongs to the student'], 1, 'With ABAP for Cloud Development the check would report that MARA is not released.', { s: 15, type: 'Scenario' }),
  Q('Which two rules describe ABAP Cloud best?', ['Modern statements and released objects', 'Short names and many comments', 'Only German and English texts', 'No classes and no methods'], 0, 'Your own objects are allowed as well.', { s: 15 }),
  Q('The sales team wants a check: "A gift order needs a gift message." No Eclipse is available. Which tool fits?', ['Adapt UI', 'Custom Logic', 'SUBMIT', 'Custom CDS Views'], 1, 'Custom Logic holds small rules that SAP calls at a prepared point.', { s: 16, type: 'Scenario' }),
  TF('Developer extensibility and key-user extensibility both run inside the SAP system.', true, 'Together they are called in-app extensibility.', { s: 16 }),
  Q('An approval app must save its own data and change an SAP order in one transaction. What do you choose?', ['Adapt UI', 'Side-by-side extensibility', 'Developer extensibility', 'A modification'], 2, 'Inside the same system both changes are saved together or not at all.', { s: 17, type: 'Scenario' }),
  Q('What does the release contract C2 allow?', ['Extending the object', 'Calling it from outside the system', 'Changing its source code', 'Deleting it after an upgrade'], 1, 'C0 is for extending, C1 for use inside the system.', { s: 17 }),
  Q('A company needs a portal for 50,000 outside customers, with its own updates. Which type fits?', ['Key-user', 'Developer', 'Side-by-side', 'Modification'], 2, 'A separate app on SAP BTP can be scaled and updated on its own.', { s: 18, type: 'Scenario' }),
  Q('How does an app on SAP BTP learn quickly that an order has changed, without asking all the time?', ['It reads the SAP table', 'It receives an event', 'It waits for the upgrade', 'It sends an e-mail'], 1, 'SAP publishes the event, and each interested app reacts.', { s: 18 }),
  Q('What is the cloud problem in this code?', ['The variable has no type', 'WRITE is not allowed', 'The text is too short', 'IF is not allowed'], 1, 'Print with out->write( ) instead.', { s: 19, type: 'Code interpretation', code: "DATA total TYPE i VALUE 5.\nIF total > 3.\n  WRITE 'Large order'.\nENDIF." }),
  Q('A check reports 900 findings in a program. Nobody has started it for three years. What is the best step?', ['Repair all findings', 'Retire the program', 'Build a wrapper around it', 'Move it to SAP BTP'], 1, 'Unused code is removed, not repaired.', { s: 19, type: 'Scenario' }),
  Q('What does this code need to be safe?', ['A SELECT in front of it', 'TRY and CATCH around it', 'A second UUID', 'WRITE after it'], 1, 'The service can raise cx_uuid_error, which must be handled.', { s: 20, type: 'Code interpretation', code: 'DATA(key) = cl_system_uuid=>create_uuid_c32_static( ).' }),
  Q('A program needs the next invoice number for many users at once. What is right?', ['SELECT MAX plus 1', 'The time as a number', 'A number range', 'A random number'], 2, 'It never hands out the same number twice.', { s: 20 }),
  Q('The shop adds a new book through the service. Which method and success code belong together?', ['GET and 404', 'POST and 201', 'DELETE and 200', 'PATCH and 500'], 1, 'POST creates a resource, and 201 means created.', { s: 21, type: 'Scenario' }),
  Q('In which service model does the provider run everything, including the application?', ['IaaS', 'PaaS', 'SaaS', 'On premise'], 2, 'The customer only uses the software and manages users and data.', { s: 21 }),
  Q('What is SAP Fiori?', ['A database', 'SAP\'s design for role-based apps', 'A programming language', 'An AI assistant'], 1, 'Joule is the assistant, and SAP HANA is the database.', { s: 22 }),
  Q('A manager wants an approval step for returned books, built with little code. Which product fits?', ['SAP HANA', 'SAPUI5', 'ABAP Test Cockpit', 'SAP Build'], 3, 'SAP Build contains process automation for workflows and approvals.', { s: 22, type: 'Scenario' }),
  Q('Who decides on the date of an upgrade in the private edition?', ['SAP, for all customers together', 'The customer plans it', 'The key user', 'There are no upgrades'], 1, 'In the public edition the dates are fixed for everybody.', { s: 23 }),
  Q('Which clean core level does a direct change of SAP source code have?', ['A', 'B', 'C', 'D'], 3, 'Modifications are techniques that SAP does not recommend.', { s: 23 }),
  Q('The rule is "Free delivery from 1000". Joule suggests this code. What do you do?', ['Accept it, it activates', 'Change > to >=', 'Replace IF by WRITE', 'Delete the variable'], 1, 'A total of exactly 1000 must be free. Only a test at the edge shows this.', { s: 24, type: 'Code interpretation', code: 'IF total > 1000.\n  delivery = 0.\nENDIF.' }),
  TF('You are responsible for the code you accept from an AI assistant.', true, 'Read it, test it, and be able to explain it.', { s: 24 }),
  Q('How many cloud problems does this code have?', ['0', '1', '2', '3'], 2, 'The table KNA1 is not released, and WRITE is not allowed. SELECT itself is fine.', { s: 25, type: 'Code interpretation', code: 'SELECT FROM kna1\n  FIELDS kunnr\n  INTO TABLE @DATA(customers).\nWRITE lines( customers ).' }),
  Q('The statement is allowed, but the SAP table is not released. What is the next step?', ['Look for the successor', 'Use a shorter statement', 'Copy the table', 'Ask for a new user'], 0, 'The API State in Eclipse often names the released object to use.', { s: 25 })
];
FINAL2.forEach(q => { q.type = q.type || 'Multiple choice'; });
