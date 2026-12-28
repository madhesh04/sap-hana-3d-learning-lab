TOPICS.push({
  id: 8, icon: 'braces', title: 'Application development on SAP HANA', short: 'Development options',
  what: ['ABAP developers have several ways to work with HANA. They are not competitors. <b>ABAP SQL</b> reads and writes data, <b>CDS view entities</b> define reusable data models, <b>AMDP</b> runs SQLScript from ABAP, <b>RAP</b> builds business objects, and <b>OData</b> publishes them to the outside.'],
  why: ['Each technology solves a different problem. Picking the simplest one that does the job keeps code portable, readable and easy to upgrade.'],
  how: ['Choose a technology in the lab. The model shows where it is defined, where it executes and the path of a call. The dock shows code with line-by-line notes.'],
  analogy: 'Ordering food: ABAP SQL is a standard order form every kitchen understands. A CDS view is a named dish on the menu. AMDP is a private recipe handed to one particular kitchen. RAP is the restaurant\'s whole service process. OData is the delivery service that brings dishes to customers\' doors.',
  concepts: [
    ['ABAP SQL', 'The SQL that is built into ABAP. First choice for data access.', 'Database-independent, checked by the compiler, with automatic client handling and table buffer support. Formerly called Open SQL. Executes in the database.', 'A standard form accepted everywhere.'],
    ['Native SQL', 'SQL in the database\'s own dialect, sent as it is.', 'Through ADBC classes or <code>EXEC SQL</code>. No automatic client handling and few checks. Not available in ABAP for Cloud Development.', 'Speaking the local dialect: powerful, but only understood there.'],
    ['SQLScript', 'HANA\'s own language for procedures and functions.', 'Extends SQL with variables, table variables and control flow. Runs entirely inside HANA. It is not ABAP.', 'Instructions written for the kitchen staff.'],
    ['CDS view entities', 'Named data models with meaning, associations and annotations.', 'Defined with <code>define view entity</code> (ABAP release 7.55 and later) in ADT. HANA executes the generated SQL view.', 'A dish on the menu that anyone can order by name.'],
    ['AMDP', 'An ABAP method whose body is written in SQLScript.', 'ABAP-managed database procedure: the class is transported like other ABAP code, and the procedure is created in HANA when needed. The class implements <code>if_amdp_marker_hdb</code>.', 'A sealed recipe envelope: ABAP carries it, HANA cooks it.'],
    ['OData', 'A web protocol for reading and changing data.', 'REST-based and used by Fiori apps and other clients. Handled in the application server, not in HANA.', 'The delivery service.'],
    ['RAP', 'The ABAP RESTful application programming model.', 'Combines CDS data models, behaviour definitions, ABAP implementations and service bindings into transactional apps. Runs in the application server and uses HANA for data.', 'The complete house rules of the restaurant.']
  ],
  example: { t: 'An employee app from bottom to top', p: 'The table <code>zemployee</code> is described by a CDS view entity. RAP behaviour adds create, update and delete with a salary check in ABAP. A service definition and binding publish it as OData. The Fiori app uses the service. A yearly statistic with complex steps is added as an AMDP only after CDS turned out not to be enough.' },
  technical: ['<b>ABAP SQL</b> is translated by the database interface into HANA SQL. <b>SQLScript</b> inside an AMDP is passed to HANA and is not checked against ABAP SQL rules. That is why client handling must be written explicitly in most AMDP methods.', 'CDS table functions connect the two worlds: a CDS entity whose implementation is an AMDP function.', 'In ABAP Cloud (SAP BTP ABAP environment and SAP S/4HANA with cloud-ready development), only released APIs may be used, and classic Native SQL is not available.'],
  table: { head: ['Technology', 'Defined in', 'Executes in', 'Choose it when'], rows: [['ABAP SQL', 'ABAP program', 'HANA (via database interface)', 'You need data in ABAP: the default'], ['CDS view entity', 'ADT, data definition', 'HANA', 'A model is reused, exposed or annotated'], ['AMDP', 'ABAP class', 'HANA', 'SQLScript features are really needed'], ['SQLScript', 'AMDP or HANA procedure', 'HANA', 'Multi-step, set-based logic near the data'], ['Native SQL', 'ABAP program', 'HANA', 'Rare: a HANA feature with no other access'], ['RAP', 'CDS, behaviour definition, ABAP', 'ABAP server', 'You build a transactional app or API'], ['OData', 'Service definition and binding', 'ABAP server', 'Clients need access over HTTP']] },
  abap: ['Decide in this order: ABAP SQL or CDS first, then CDS table functions or AMDP, and Native SQL only as an exception.', 'Use ABAP Development Tools (ADT) in Eclipse. CDS view entities, behaviour definitions and AMDP cannot be edited fully in SE80.'],
  mistakes: ['Writing an AMDP for something a simple <code>GROUP BY</code> can do.', 'Forgetting the client column in AMDP or Native SQL and reading data of other clients.', 'Creating new classic DDIC-based CDS views (<code>define view</code>) where view entities are available.'],
  myths: [['AMDP is just a faster form of ABAP SQL.', 'AMDP contains SQLScript, a different language that is specific to HANA. ABAP SQL is often equally fast.'], ['RAP and CDS are the same.', 'CDS describes data. RAP adds behaviour, transactions and services on top.'], ['OData is a database language.', 'OData is an HTTP-based protocol between client and application server.']],
  terms: [['ABAP SQL', 'Database-independent SQL integrated into ABAP, formerly Open SQL.'], ['Native SQL', 'Database-specific SQL passed directly to the database.'], ['ADBC', 'ABAP Database Connectivity: classes for executing Native SQL.'], ['SQLScript', 'HANA\'s SQL-based language for procedures and functions.'], ['CDS', 'Core Data Services: definition of semantic data models.'], ['AMDP', 'ABAP-managed database procedure: SQLScript managed by an ABAP class.'], ['OData', 'Open Data Protocol: REST-based protocol for data services.'], ['RAP', 'ABAP RESTful application programming model.'], ['Behaviour definition', 'RAP object that declares which operations, checks and actions a business object has.'], ['ADT', 'ABAP Development Tools in Eclipse.']],
  keys: ['ABAP SQL and CDS are the default choices.', 'AMDP runs SQLScript in HANA and is managed by ABAP.', 'RAP builds business objects. OData publishes them.', 'Native SQL is an exception and not available in ABAP Cloud.'],
  quiz: [
    Q('Which language is written in the body of an AMDP method for HANA?', ['ABAP SQL', 'SQLScript', 'JavaScript', 'OData'], 1, 'The method is declared in ABAP, but its body is SQLScript.'),
    Q('You need a reusable, annotated data model for several apps. What fits best?', ['A Native SQL string', 'A CDS view entity', 'A LOOP in ABAP', 'An SAP GUI screen'], 1, 'CDS view entities define reusable semantic models.'),
    Q('Where is an OData request handled in an ABAP system?', ['In the HANA SQL engine', 'In the ABAP application server', 'In the browser of the user', 'In the HANA compile server'], 1, 'The application server processes the HTTP request and then asks HANA for data.'),
    TF('ABAP SQL is specific to SAP HANA and cannot run on other databases.', false, 'ABAP SQL is database-independent. SQLScript is the HANA-specific language.')
  ]
});

TOPICS.push({
  id: 9, icon: 'arrow-down-to-line', title: 'Code pushdown', short: 'Code pushdown',
  what: ['<b>Code pushdown</b> means doing data-intensive work where the data is. Instead of bringing 100,000 records to the ABAP server to add them up, you ask HANA for the total and receive one value.'],
  why: ['Moving data costs time in the network, in memory and in ABAP processing. HANA can scan and aggregate columns in parallel, so sending the question to the data is usually cheaper than sending the data to the program.'],
  how: ['Compare the two approaches in the lab. Both return the same total. Change the number of records and watch how the transferred volume grows for approach A and stays constant for approach B.'],
  analogy: 'You want to know how many books in a library are about India. You can have every book delivered to your home and count, or you can phone the librarian and ask. Both give the right number. Only one fills your house with books.',
  concepts: [
    ['Data-to-code', 'All records travel to the application server, and ABAP does the work.', 'Simple to write, but transfer volume and internal table size grow with the data.', 'Having all books delivered.'],
    ['Code-to-data', 'The calculation runs in HANA, and the result travels.', 'Expressed with ABAP SQL aggregates, joins and expressions, CDS, or AMDP.', 'Phoning the librarian.'],
    ['What to push down', 'Filters, joins, sums, counts, simple calculations on many rows.', 'Set-based operations that reduce the number of rows or columns returned.', 'Questions the librarian can answer alone.'],
    ['What to keep in ABAP', 'Business decisions, authorisation, workflows, messages, calls to other systems.', 'Logic that needs application context, reuse, unit tests or user interaction.', 'Deciding what to do with the answer.']
  ],
  example: { t: 'Total sales with 100,000 records', p: 'With about 100 bytes per record, approach A transfers roughly 10 MB and loops 100,000 times. Approach B transfers one number. Both send one SQL statement. If the table holds several currencies, the correct query groups by currency, because rupees and euros must not be added together.', code: `SELECT FROM zsales
  FIELDS currency,
         SUM( amount ) AS total_amount
  GROUP BY currency
  INTO TABLE @DATA(lt_totals).`, cap: 'Pushdown that respects currencies' },
  technical: ['Pushdown helps for three reasons: fewer bytes cross the network, HANA reads only the needed columns, and aggregation runs in parallel close to memory.', 'It has limits. If the program needs every record anyway, the transfer cannot be avoided. Complex logic in one giant SQL statement can be hard to optimise and maintain. HANA\'s CPU is shared by all users, while application servers can be added more easily.', '<b>The lab calculates data volumes from the record count and record size. It does not predict run times.</b> Measure real programs with ST05, SQLM and the ABAP Profiler.'],
  abap: ['Start with ABAP SQL: <code>WHERE</code>, <code>GROUP BY</code>, joins, <code>CASE</code> and arithmetic expressions already cover most cases.', 'Aggregates such as <code>SUM</code> usually bypass the table buffer (details depend on the release). For small, fully buffered tables, ABAP-side processing can be the better option.'],
  mistakes: ['Adding amounts in different currencies or units.', 'Moving validation messages and workflow decisions into database procedures.', 'Reading everything "in case it is needed later".'],
  myths: [['Code pushdown means that every business rule belongs in the database.', 'Only data-intensive, set-based work should move. Business rules mostly stay in ABAP.'], ['Database execution is always faster.', 'Often, but not always. Buffered tables, tiny data sets or overloaded databases can behave differently. Measure.'], ['Pushdown requires AMDP.', 'Most pushdown is done with ordinary ABAP SQL and CDS.']],
  terms: [['Code pushdown', 'Executing data-intensive logic in the database instead of the application server.'], ['Code-to-data', 'The paradigm of sending the calculation to the data.'], ['Transfer volume', 'The amount of data sent from the database to the application server.'], ['Set-based', 'Processing a whole set of rows with one statement rather than row by row.'], ['Aggregate function', 'SUM, COUNT, AVG, MIN or MAX over a group of rows.']],
  keys: ['Send the question to the data, not the data to the program.', 'Push down filters, joins and aggregation. Keep business decisions in ABAP.', 'ABAP SQL and CDS are enough for most cases.', 'Volumes can be calculated. Run times must be measured.'],
  quiz: [
    Q('Which part of a report is the best candidate for pushdown?', ['Sending an approval e-mail', 'Summing 5 million line items by plant', 'Showing an error message', 'Calling an external tax service'], 1, 'It is set-based and reduces many rows to a few.'),
    Q('Approach A reads 100,000 rows and sums them in ABAP. Approach B uses SUM in SQL. What clearly differs?', ['The total that is shown to the user in the end', 'The amount of data transferred to the application server', 'The number of SELECT statements that are executed', 'The number of rows that are stored in the sales table'], 1, 'Both return the same total, but B transfers one value.'),
    TF('Code pushdown means moving all business logic to HANA.', false, 'Business rules, authorisations and workflows mostly remain in ABAP.'),
    Q('How do you find out whether a pushdown really improved the run time?', ['Compare the number of code lines before and after', 'Measure both versions with trace and profiling tools', 'Check that the new version contains no ABAP loop', 'Run the new version once with ten test records'], 1, 'Only measurement on realistic data shows the effect.')
  ]
});

TOPICS.push({
  id: 10, icon: 'split', title: 'SQL engine and application server', short: 'SQL engine vs ABAP server',
  what: ['Two powerful machines share the work. The <b>HANA SQL engine</b> is best at finding, combining and summarising data. The <b>ABAP application server</b> is best at decisions, rules, sequences and communication.'],
  why: ['Good programs give each side the work it is good at. If you mix this up, you either move too much data or bury business rules where nobody finds them.'],
  how: ['Drag each operation to the side where it mainly belongs. The lab explains every answer and adds the block to the 3D model.'],
  analogy: 'A warehouse team and an office. The warehouse finds, counts and packs goods. The office decides who gets a discount, writes letters and calls the carrier. An office worker counting boxes one by one is slow, and a warehouse worker deciding on discounts is risky.',
  concepts: [
    ['Work for the SQL engine', 'SELECT, JOIN, WHERE, GROUP BY, SUM, COUNT.', 'Declarative and set-based. You say what you need, and the optimiser decides how to get it.', 'Ask for "all blue boxes", not "walk to shelf 4".'],
    ['Work for the application server', 'ABAP classes, methods, validations, loops, workflows, orchestration.', 'Procedural and object-oriented, with access to user context, messages, locks and other systems.', 'The office that runs the process.'],
    ['Shared territory', 'Some work can happen on either side.', 'Currency conversion, string handling or simple checks can run in SQL, CDS or ABAP. Decide by data volume, reuse and clarity.', 'Labelling can be done in the warehouse or in the office.']
  ],
  example: { t: 'Order approval', p: 'HANA delivers the customer\'s open order total with one aggregated query. ABAP compares it with the credit limit, checks the user\'s authorisation, starts the approval workflow and writes the message. Each side does one kind of work.' },
  technical: ['ABAP SQL is written in ABAP but executed by the database. The statement crosses both layers: the database interface in the work process translates it, and HANA runs it.', 'Some steps happen in the application server even though they look like SQL: reads served from the table buffer, or parts of <code>FOR ALL ENTRIES</code> such as removing duplicates.', '<b>This split is conceptual. Actual execution can involve several layers.</b>'],
  abap: ['Ask for each block of code: does it reduce data, or does it decide something? Reducing goes to SQL, deciding stays in ABAP.', 'Methods with clear parameters are easier to unit-test than logic hidden in long SQL statements.'],
  mistakes: ['Filtering with <code>IF</code> or <code>CHECK</code> inside a loop after reading everything.', 'Sorting in ABAP and in SQL without need, or relying on an order without <code>ORDER BY</code>.'],
  myths: [['Loops in ABAP are always bad.', 'Loops over a reasonable result set are normal. The problem is loops that filter or aggregate mass data, or that contain SQL.'], ['The SQL engine executes ABAP classes.', 'ABAP classes run in the ABAP server. Only AMDP method bodies run in HANA.']],
  terms: [['Declarative', 'Describing the result you want, not the steps.'], ['Procedural', 'Describing the steps one after another.'], ['Database interface', 'Part of the ABAP work process that translates ABAP SQL for the database.'], ['Orchestration', 'Coordinating several steps, services or systems.'], ['Optimiser', 'The database component that selects an execution plan.']],
  keys: ['Reduce and combine data in SQL.', 'Decide and coordinate in ABAP.', 'ABAP SQL is written in ABAP and executed in the database.', 'The split is a guideline, not a law.'],
  quiz: [
    Q('Where should "keep only orders of the current year" be done?', ['In a LOOP with IF', 'In the WHERE clause', 'In the user interface', 'In a workflow'], 1, 'Filtering early in the database avoids transferring unneeded rows.'),
    Q('Which task belongs in the application server?', ['Joining two large tables by customer', 'Counting all open items per plant', 'Starting an approval workflow', 'Grouping sales by region and year'], 2, 'Workflows need application context and coordination.'),
    Q('Who executes the SELECT statement written in an ABAP class?', ['The ABAP work process, which reads the data files itself', 'The database, after the database interface translated it', 'The compile server, after it created a stored procedure', 'The user\'s browser, after the OData service returned it'], 1, 'The statement is translated in the work process and executed in HANA, unless the table buffer can answer it.'),
    TF('A LOOP in ABAP is always a performance error.', false, 'Loops over moderate result sets are normal. Avoid SQL inside loops and mass aggregation in loops.')
  ]
});

TOPICS.push({
  id: 11, icon: 'activity', title: 'Monitoring and performance', short: 'Monitoring',
  what: ['Monitoring answers two different questions. The <b>administrator</b> asks: is the whole system healthy? The <b>developer</b> asks: why is this program or statement slow?'],
  why: ['Without measurements, tuning is guessing. A system can be healthy while one report is slow, and a perfect report can be slow because the system is overloaded.'],
  how: ['In the first lab you watch a simulated HANA host in four situations. In the second lab you compare the execution plan of a slow and an improved query.'],
  analogy: 'The administrator is a doctor on a ward watching all patients\' vital signs. The developer is a specialist examining one patient with a scan. Both look at health, with different instruments.',
  concepts: [
    ['CPU usage', 'How busy the processors are.', 'HANA uses many cores for one query, so short peaks are normal. Long saturation is a warning sign.', 'Engine revs.'],
    ['Memory consumption', 'How much RAM HANA uses.', 'Look at used memory against the global allocation limit, and at the largest tables and services.', 'How full the desk is.'],
    ['Disk I/O', 'Reading and writing the data and log volumes.', 'Slow log writes delay commits. Savepoints cause regular write peaks.', 'The speed of the archive clerk.'],
    ['SQL execution', 'Which statements are expensive or frequent.', 'Expensive statements trace, SQL plan cache, active statements.', 'The list of the longest phone calls.'],
    ['Services, connections, alerts', 'Are all processes running, how many sessions exist, and what has crossed a threshold?', 'Visible in SAP HANA cockpit and, for ABAP systems, in transaction DBACOCKPIT.', 'The warning lights in a car.'],
    ['ST05: SQL Trace', 'Records the SQL statements of one run.', 'Shows duration, records and identical statements, and leads to the execution plan.', 'A call recording.'],
    ['SQLM: SQL Monitor', 'Collects SQL statistics in production over days or weeks.', 'Links each statement to its program and business process. SWLT combines SQLM data with code checks.', 'The annual phone bill.'],
    ['ABAP Profiler (SAT and ADT)', 'Shows where run time is spent in ABAP.', 'Separates ABAP time from database time and shows call hierarchies.', 'A stopwatch for each step.'],
    ['Explain Plan', 'The route HANA intends to take for a statement.', 'Operators such as column search, join and aggregation with estimated rows. The SQL analyzer shows the actual execution.', 'The route preview in a navigation app.'],
    ['ADT analysis tools', 'Profiling, SQL console and code checks inside Eclipse.', 'ABAP Test Cockpit (ATC) finds typical problems before the program runs.', 'A spell checker for performance.']
  ],
  example: { t: 'A slow open-orders report', p: 'Users complain about report ZOPEN. SAT shows that most of the time is database time. ST05 shows one identical <code>SELECT SINGLE</code> executed 8,000 times. The developer replaces it with a join. A new trace confirms one statement instead of 8,001. The administrator\'s monitors never showed a problem, because the system itself was healthy.' },
  technical: ['Explain Plan shows estimates made by the optimiser. The SQL analyzer (formerly PlanViz) executes the statement and shows real row counts and times per operator. Large differences point to missing statistics or unusual data.', 'Read a plan from the data sources towards the result. Look for operators that produce far more rows than the final result needs.', 'The first execution can be slower because columns must be loaded and the plan compiled. Compare several runs with realistic data.'],
  table: { cap: 'Administrator and developer views', head: ['Question', 'Administrator', 'Developer'], rows: [['Scope', 'Whole system', 'One program or statement'], ['Typical question', 'Is the host out of memory?', 'Why does this SELECT read so much?'], ['Tools', 'SAP HANA cockpit, DBACOCKPIT, alerts', 'ST05, SQLM, SAT, ABAP Profiler in ADT, Explain Plan, ATC'], ['Typical action', 'Adjust limits, move or unload tables, stop a session', 'Change the query, the data model or the program logic']] },
  abap: ['Find candidates with SQLM or ATC, find the time with SAT or the ABAP Profiler, and find the statement with ST05.', 'Test with production-like data volumes. A program that is fine with 100 rows says nothing about 10 million.'],
  mistakes: ['Tuning without measuring first.', 'Leaving an ST05 trace switched on.', 'Judging a program by a single run.'],
  myths: [['100% CPU for a second means that something is wrong.', 'HANA parallelises on purpose. Sustained saturation is the concern.'], ['Explain Plan shows how long the query took.', 'It shows the planned operators and estimates, not measured times.']],
  terms: [['SAP HANA cockpit', 'Web-based administration tool for HANA.'], ['DBACOCKPIT', 'ABAP transaction for database monitoring.'], ['ST05', 'Transaction for SQL trace and other traces.'], ['SQLM', 'SQL Monitor: collects SQL statistics in production.'], ['SAT', 'Transaction for ABAP runtime analysis.'], ['Explain Plan', 'The planned execution steps of an SQL statement.'], ['Global allocation limit', 'Maximum memory a HANA instance may use.'], ['ATC', 'ABAP Test Cockpit: static checks for ABAP code.'], ['Expensive statement', 'A statement that exceeds a configured threshold for run time or resources.']],
  keys: ['Administrators watch the system, developers analyse statements.', 'SQLM finds candidates, SAT locates time, ST05 shows statements.', 'Explain Plan shows estimates, not measurements.', 'Measure before and after every change.'],
  quiz: [
    Q('Which tool records the individual SQL statements of one program run?', ['ST05', 'SAP GUI', 'The name server', 'SU01'], 0, 'The SQL trace in ST05 lists each statement with duration and records.'),
    Q('Which tool collects SQL statistics in production over a longer period?', ['SE11', 'SQLM', 'The debugger', 'SPRO'], 1, 'The SQL Monitor aggregates data over days or weeks and links it to programs.'),
    Q('The HANA host is close to its memory limit. Whose view is this first?', ['The administrator\'s', 'Only the end user\'s', 'The ABAP compiler\'s', 'Nobody\'s'], 0, 'System-wide resources are monitored by administrators. Developers may then be asked to improve statements.'),
    TF('Explain Plan shows the measured run time of each step.', false, 'It shows planned operators with estimates. Use the SQL analyzer for actual execution data.')
  ]
});

TOPICS.push({
  id: 12, icon: 'shield-check', title: 'Security and data privacy', short: 'Security and privacy',
  what: ['Security controls who gets in, what they may do, and what others could read if they got hold of the data. Privacy goes further: even permitted users should see only as much personal data as they need.'],
  why: ['HR, payment and customer data are sensitive and protected by law. One missing check can expose thousands of people.'],
  how: ['A request passes several gates: encrypted connection, authentication, authorisation, then masking or anonymisation. Every important action is recorded. Run the five scenarios in the lab.'],
  analogy: 'An office building: you travel in an armoured car (encryption in transit), show your ID at the door (authentication), your badge opens only certain rooms (authorisation), papers show blacked-out lines (masking), statistics contain no names (anonymisation), the archive is in a safe (encryption at rest) and a camera records visits (auditing).',
  concepts: [
    ['Authentication', 'Proving who you are.', 'HANA supports user and password, SAML, JWT, X.509 certificates, Kerberos and more.', 'Showing your passport at the border.'],
    ['Authorisation', 'Deciding what you may do.', 'Privileges on objects and data, normally grouped in roles. In ABAP: authorisation objects and CDS access control.', 'A hotel key card that opens only your room.'],
    ['Encryption at rest', 'Data on disk is unreadable without the key.', 'HANA can encrypt data volumes, redo log volumes and backups. Data in memory is processed unencrypted.', 'A locked safe.'],
    ['Encryption in transit', 'Data is protected while it travels.', 'TLS between client, application server and database.', 'A sealed letter instead of a postcard.'],
    ['Auditing', 'Recording who did what and when.', 'Audit policies select actions, for example failed logons, privilege changes or reads of a salary table.', 'A security camera.'],
    ['Data masking', 'Showing only part of a value.', 'A column mask changes what unprivileged users see. The stored data does not change. Users with the UNMASKED privilege see the original.', 'A card receipt that shows only the last four digits.'],
    ['Anonymisation', 'Changing data so that individuals cannot reasonably be identified.', 'HANA offers k-anonymity, l-diversity and differential privacy through views.', 'A survey that reports "20 to 30 years" instead of a name and birthday.']
  ],
  example: { t: 'One table, four views', p: 'The HR manager sees Karthik with salary 45,000. The support agent sees Karthik with salary masked. The analyst sees "IT, 2 employees, salary band 40,000 to 45,000" and no names. A sales user sees nothing at all. The audit trail records all four attempts.' },
  technical: ['In ABAP systems, business users are normally not HANA users. All requests use the technical database user of the application server, so HANA cannot tell Priya from Rahul. <b>Business authorisations must therefore be checked in ABAP</b> with <code>AUTHORITY-CHECK</code>, or with CDS access control for ABAP SQL on CDS entities.', 'HANA privileges, masking and anonymisation apply to people and tools that connect directly to HANA, such as SQL users and native applications.', 'Anonymisation is hard: combining harmless attributes can still identify a person. K-anonymity makes each combination appear at least <i>k</i> times.'],
  abap: ['Check authorisations in the service or business object, not only in the user interface.', 'Use parameters and host variables, never concatenate user input into dynamic SQL. Otherwise SQL injection is possible.', 'CDS access control (DCL) filters rows automatically for ABAP SQL. It is not applied inside AMDP or Native SQL.'],
  mistakes: ['Using a powerful technical user for everything.', 'Confusing masking with encryption.', 'Copying productive personal data to a test system without anonymising it.'],
  myths: [['An authenticated user may see everything.', 'Authentication only proves identity. Authorisation decides access.'], ['Masked data is changed in the database.', 'Masking changes only the output. The stored value stays the same.']],
  terms: [['Authentication', 'Verification of a user\'s identity.'], ['Authorisation', 'Rules that decide which actions and data a user may access.'], ['Privilege', 'A single permission in HANA, for example SELECT on a table.'], ['Role', 'A named collection of privileges.'], ['TLS', 'Transport Layer Security: encrypts network connections.'], ['Data masking', 'Hiding parts of a value in the output.'], ['Anonymisation', 'Processing data so that individuals cannot reasonably be identified.'], ['K-anonymity', 'Property that each combination of identifying attributes occurs at least k times.'], ['Audit policy', 'Rule that defines which database actions are recorded.'], ['CDS access control', 'Access rules (DCL) for CDS entities, evaluated by ABAP SQL.']],
  keys: ['Authentication: who are you? Authorisation: what may you do?', 'Encrypt data in transit and at rest.', 'Masking hides values in output. Anonymisation protects identities.', 'In ABAP systems, business authorisations are checked in ABAP.'],
  quiz: [
    Q('A user logs on correctly but may not read the salary table. Which control stops the access?', ['Authentication', 'Authorisation', 'Encryption at rest', 'Delta merge'], 1, 'Identity is proven, but the privilege is missing.'),
    Q('What does data masking change?', ['The stored value in the table and in all backups', 'Only the displayed result for users without the privilege', 'The access rights of users who read the column', 'The encryption key that is used for the data volume'], 1, 'The original stays in the table.'),
    Q('What protects a stolen backup or disk?', ['Encryption at rest', 'Encryption in transit', 'Column masking', 'Audit policies'], 0, 'Without the key, the files cannot be read.'),
    TF('CDS access control is applied automatically inside AMDP methods.', false, 'It is applied by ABAP SQL. SQLScript in AMDP must implement its own restrictions or be protected by checks around it.')
  ]
});

TOPICS.push({
  id: 13, icon: 'truck', title: 'Migration to SAP HANA', short: 'Migration',
  what: ['Migration moves an existing SAP system from another database to SAP HANA. The data moves, and the custom ABAP code must be checked, because some habits that worked on the old database are not safe or not efficient on HANA.'],
  why: ['Organisations migrate to use real-time analytics, to simplify their landscape, or to prepare for SAP S/4HANA, which runs only on HANA.'],
  how: ['The project runs through ten stations, from assessment to go-live. Follow the system along the pipeline in the lab and see what ABAP developers do at each station.'],
  analogy: 'Moving a library to a new building: you list the books, check which shelves fit, repair damaged volumes, prepare the building, move everything, count again, test the lending desk, and only then open the doors.',
  concepts: [
    ['SAP SUM', 'Software Update Manager: SAP\'s tool for updates, upgrades and conversions.', 'SUM 2.0 is used for targets based on SAP Basis 7.50 and higher.', 'The removal company.'],
    ['DMO', 'Database Migration Option: a function of SUM.', 'Combines the software update and the database migration in one procedure for ABAP systems. The source database keeps its application data unchanged, which allows a fallback.', 'Renovating and moving in one go.'],
    ['Database migration', 'Copying table structures and content to a new database type.', 'Because the database type changes, this is a heterogeneous migration. The classical alternative to DMO uses Software Provisioning Manager with export and import.', 'Transporting the books.'],
    ['Custom code adaptation', 'Correcting and improving your own programs.', 'ATC with checks such as the FUNCTIONAL_DB variant finds database-dependent code. PERFORMANCE_DB finds tuning candidates. S/4HANA conversions need additional checks.', 'Rewriting signs that point to old shelf numbers.'],
    ['Data consistency', 'Proving that nothing was lost or changed.', 'Tool checks, row counts, sums per company code or period, and business reports before and after.', 'Counting the books again.'],
    ['Performance validation', 'Checking that key processes meet their targets.', 'Compare measured baselines from before with tests on production-like data afterwards.', 'Timing the lending desk before opening day.']
  ],
  example: { t: 'The report that lost its order', p: 'A custom report reads documents without <code>ORDER BY</code> and then uses <code>READ TABLE ... BINARY SEARCH</code>. On the old database the rows happened to arrive in primary key order. On HANA they do not, and the search misses records. The program does not dump. It is silently wrong. Adding <code>ORDER BY</code> or a <code>SORT</code> fixes it.' },
  technical: ['Without <code>ORDER BY</code>, no database guarantees an order. Older databases often returned index order, and pool and cluster tables were returned sorted. After the change to transparent column tables this side effect disappears.', 'Native SQL, database hints and programs that check for the existence of secondary indexes depend on the old database and need attention.', '<b>A database migration to HANA is not the same as a conversion to SAP S/4HANA.</b> The conversion also changes the application and data model, for example in finance and logistics. DMO can be part of it when the source is not yet on HANA.'],
  abap: ['Mandatory: correct missing <code>ORDER BY</code>, Native SQL, hints and use of old pool or cluster tables.', 'Recommended: optimise the most important statements found with SQLM and ATC, for example SELECT in loops.', 'Retire unused code first. Usage data shows what has not run for a long time.'],
  mistakes: ['Testing only with a small copy of data.', 'Trying to optimise every program before go-live instead of the important ones.', 'Skipping measurements before the migration, so that no comparison is possible.'],
  myths: [['Migrating to HANA automatically converts the system to SAP S/4HANA.', 'Suite on HANA and S/4HANA are different products. The conversion is an additional step.'], ['All ABAP code has to be rewritten for HANA.', 'Most ABAP SQL runs unchanged. A limited set of patterns must be corrected.']],
  terms: [['SUM', 'Software Update Manager.'], ['DMO', 'Database Migration Option of SUM: update and migration in one procedure.'], ['Heterogeneous migration', 'System copy in which the operating system or database type changes.'], ['Custom code', 'Programs written by the customer, usually in the Z or Y namespace.'], ['Go-live', 'The moment the new system is used productively.'], ['Pool and cluster tables', 'Old table types that stored several logical tables in one physical table.'], ['Baseline', 'A measurement taken before a change, used for comparison.']],
  keys: ['DMO of SUM combines update and migration.', 'Never rely on a row order without ORDER BY.', 'Fix functional issues first, then tune important statements.', 'Validate data and performance before go-live.'],
  quiz: [
    Q('What does DMO combine?', ['System backup and disaster recovery', 'Software update and database migration', 'User migration and role conversion', 'Data archiving and table partitioning'], 1, 'The Database Migration Option of SUM does both in one procedure.'),
    Q('Which ABAP pattern is a functional risk after migration?', ['ORDER BY on a column that is not part of the key', 'BINARY SEARCH on a result read without ORDER BY or SORT', 'Reading only named fields from a transparent table', 'Using a WHERE clause without a secondary index'], 1, 'Without an explicit order the table may not be sorted, so the binary search can miss rows.'),
    TF('A database migration to HANA and a conversion to SAP S/4HANA are the same thing.', false, 'S/4HANA also changes the application and its data model.'),
    Q('Why record performance measurements before the migration?', ['To calculate the HANA licence fee', 'To compare with the results afterwards', 'To let SUM choose the target release', 'To decide which users are migrated'], 1, 'Without a baseline you cannot tell whether a process became faster or slower.')
  ]
});

TOPICS.push({
  id: 14, icon: 'flask-conical', title: 'ABAP performance best practices', short: 'Performance coding lab',
  what: ['Most slow ABAP programs repeat the same few patterns: SQL in loops, too many columns, missing filters, sums in ABAP, single-row database operations and unsuitable internal tables. This lab shows each one with a better alternative.'],
  why: ['These patterns look harmless with ten test records. In production with a million records, the same code can block work processes for minutes.'],
  how: ['Pick a comparison. Read the inefficient code, play its flow, then switch to the improved version. Finish with the short quiz for each case.'],
  analogy: 'Shopping for a recipe: drive to the shop once per ingredient, or write a list and go once. Buy the entire shelf, or only what you need. Search an unsorted drawer, or use one with labels.',
  concepts: [
    ['Five rules for database access', 'Keep the result set small, keep the transferred data small, keep the number of accesses small, keep the search effort small, and keep unnecessary load off the database.', 'SAP\'s classic "golden rules". On HANA the first three gain most importance, and secondary indexes matter less.', 'Pack light, travel once, know the way.'],
    ['Round trips', 'Each statement in a loop travels to HANA and back.', 'Even a short statement has a fixed cost for network and processing. Multiplied by thousands it dominates.', 'One call per question instead of one call with a list.'],
    ['Internal table types', 'Standard, sorted and hashed tables find entries differently.', 'Key access: standard is linear (or binary if sorted by you), sorted is logarithmic, hashed is constant on average.', 'A pile, a phone book, and numbered lockers.'],
    ['Release dependencies', 'Modern syntax needs a modern release.', 'Inline declarations: 7.40. <code>FIELDS</code> clause: 7.50. <code>INTO</code> last is required in the 7.50 strict mode. CDS view entities: 7.55.', 'A new key only fits a new lock.']
  ],
  example: { t: 'From 8,001 statements to one', p: 'A report lists 8,000 orders with customer names. It reads the orders with one statement and then each name with a <code>SELECT SINGLE</code>. A join returns the same list with one statement. The code is also shorter and easier to read.' },
  technical: ['<code>FOR ALL ENTRIES</code> is an alternative when a join is not possible. Always check that the driver table is not empty, otherwise the whole <code>WHERE</code> condition is ignored and every row is read. It also removes duplicate rows from the result.', 'A join is not automatically better. Joining many large tables without filters can be expensive too. Look at the execution plan.', '<b>The counters in this lab are calculated from the shown code and sample sizes. They are not benchmarks.</b>'],
  abap: ['Use ATC in your daily work: it reports SELECT in loops, SELECT * and missing WHERE clauses.', 'Write readable code first, measure, and then tune what matters.'],
  mistakes: ['Replacing a loop by <code>FOR ALL ENTRIES</code> without the empty check.', 'Using a hashed table when you need partial keys or sorted processing.', 'Selecting fields one after the other from the same row.'],
  myths: [['SELECT * is fine because HANA is in memory.', 'Every extra column must be read, decoded, put together and transferred.'], ['A hashed table is always the best choice.', 'It is best for access with the full unique key. Sorted tables are better for ranges and partial keys.']],
  terms: [['Internal table', 'A table in ABAP program memory.'], ['Hashed table', 'Internal table with a unique key and near-constant access time.'], ['Sorted table', 'Internal table kept in key order, with binary search.'], ['FOR ALL ENTRIES', 'ABAP SQL addition that uses an internal table as a filter list.'], ['Array operation', 'Sending many rows in one database statement.'], ['Inline declaration', 'Declaring a variable where it is first used, with DATA(...).']],
  keys: ['No SQL inside loops.', 'Read only the fields and rows you need.', 'Aggregate in SQL, write with array operations.', 'Match the internal table type to the access.'],
  quiz: [
    Q('An internal table is read 50,000 times with its full unique key. Which type fits best?', ['Standard table without sorting', 'Hashed table', 'A string', 'A database cursor'], 1, 'Hashed access time is nearly independent of the table size.'),
    Q('What happens with FOR ALL ENTRIES when the driver table is empty?', ['No rows are returned, because no entry matches', 'The whole WHERE condition is ignored and all rows are read', 'The statement ends with a short dump at run time', 'Only the first row of the database table is returned'], 1, 'That is why an IS NOT INITIAL check is required.'),
    Q('What is the main problem of SELECT inside LOOP?', ['The loop reads the internal table twice', 'One database round trip per loop pass', 'The result cannot be sorted afterwards', 'It locks each row until the loop ends'], 1, 'The number of round trips grows with the number of loop passes.'),
    TF('The FIELDS clause in ABAP SQL is available from ABAP release 7.50.', true, 'It was introduced together with placing FROM before the column list.')
  ]
});

/* ---------- Final assessment: 36 questions, six types ---------- */
const FINAL = [
  Q('What is the main reason SAP HANA can read data with low latency?', ['All reports are calculated in advance', 'Working data is held in main memory', 'It does not write any data to disk', 'Every column has a secondary index'], 1, 'RAM access is far quicker than disk access.', { s: 1 }),
  TF('SAP HANA can serve transactional and analytical workloads on the same platform.', true, 'This is the HTAP idea.', { s: 1 }),
  Q('A manager needs figures that include orders posted one minute ago. The current report uses a nightly copy. What solves the freshness problem?', ['Running the nightly copy earlier and with more processes', 'Querying the live tables, provided the query is well designed', 'Adding a totals table that is filled at the end of the day', 'Storing the copy in the row store instead of the column store'], 1, 'Live queries see committed data immediately. Design still matters for speed.', { s: 1, type: 'Scenario' }),
  Q('Which HANA server process executes SQL statements on business data?', ['Preprocessor server', 'Name server', 'Index server', 'Compile server'], 2, 'The index server holds data and engines.', { s: 2 }),
  Q('HANA restarts after a power failure. How is committed work since the last savepoint recovered?', ['It is lost', 'By replaying the redo log', 'By asking the users', 'By the preprocessor server'], 1, 'The savepoint is loaded and the log is replayed.', { s: 2, type: 'Scenario' }),
  TF('The compile server stores the tables of all tenant databases.', false, 'It compiles stored procedures and stores no business data.', { s: 2 }),
  Q('Which query benefits most from column storage?', ['Read all 200 fields of one order', 'Average price over 50 million items', 'Insert one row', 'Lock one record'], 1, 'One column over many rows is the ideal case.', { s: 3 }),
  Q('A department column contains IT, HR and Finance, repeated in a million rows. What does dictionary encoding do?', ['Removes employees with the same department', 'Stores three names once and small IDs per row', 'Shortens each name to its first two letters', 'Moves the column from main to delta storage'], 1, 'Two bits per row are enough for three values.', { s: 3, type: 'Scenario' }),
  TF('SELECT * is especially wasteful on wide column tables because full rows must be reconstructed.', true, 'Each additional column is read and decoded separately.', { s: 3 }),
  Q('What does a read on a column table look at?', ['Main storage only', 'Delta storage only', 'Main and delta storage together', 'The data volume on disk'], 2, 'Results of both parts are combined.', { s: 4 }),
  Q('After a large load, one table\'s delta is unusually big and queries on it slow down. What will normally happen?', ['The oldest records are moved to disk until the delta is small again', 'HANA will start an automatic delta merge when its criteria are met', 'All writes to the table stop until an administrator runs a merge', 'The table is converted to a row table to make reading faster'], 1, 'Auto merge handles it. An administrator checks only if it does not run.', { s: 4, type: 'Scenario' }),
  TF('A delta merge is what makes a committed transaction durable.', false, 'The redo log makes it durable. The merge reorganises memory.', { s: 4 }),
  Q('An app inserts an order and must reduce the stock. Where does COMMIT WORK belong?', ['After the insert and again after the update', 'After both changes', 'Before the insert', 'Nowhere'], 1, 'Both changes form one logical unit of work.', { s: 5, type: 'Scenario' }),
  Q('What describes OLAP best?', ['Many short writes by many users', 'Reading and aggregating many rows', 'Reading one record by its full key', 'Locking records during data entry'], 1, 'Analytical processing summarises large data sets.', { s: 5 }),
  Q('What is the relationship between SAP HANA and SAP BW/4HANA?', ['They are two names for the same product in different releases', 'BW/4HANA is a data warehouse application on the HANA database', 'HANA is the reporting tool that belongs to the BW/4HANA server', 'BW/4HANA is the cloud edition of the SAP HANA database itself'], 1, 'Database and application are different products.', { s: 6 }),
  Q('Which order is correct for classic ETL?', ['Load, extract, transform', 'Extract, transform, load', 'Transform, load, extract', 'Extract, load, delete'], 1, 'Data is collected, prepared and then stored.', { s: 6 }),
  Q('In which layer is this executed? <br>Rendering a Fiori list in the browser', ['Presentation layer', 'Application layer', 'Database layer'], 0, 'The browser renders the user interface.', { s: 7, type: 'Execution layer' }),
  Q('In which layer is this executed? <br>AUTHORITY-CHECK OBJECT \'P_ORGIN\' ...', ['Presentation layer', 'Application layer', 'Database layer'], 1, 'ABAP authorisation checks run in the application server.', { s: 7, type: 'Execution layer' }),
  Q('In which layer is this mainly executed? <br>GROUP BY region with SUM( amount )', ['Presentation layer', 'Application layer', 'Database layer'], 2, 'HANA performs the aggregation.', { s: 10, type: 'Execution layer' }),
  Q('In which layer is the body of this AMDP method executed? <br>METHOD get_totals BY DATABASE PROCEDURE FOR HDB LANGUAGE SQLSCRIPT', ['Presentation layer', 'Application layer', 'Database layer'], 2, 'The SQLScript body runs in HANA. The class itself is managed in ABAP.', { s: 8, type: 'Execution layer' }),
  Q('What does this code return?', ['All fields of the employees in the department in lv_dept', 'ID and name of employees in the department stored in lv_dept', 'ID and name of all employees, sorted by their department', 'A syntax error, because INTO must come directly after FROM'], 1, 'FIELDS lists two columns and WHERE filters by the host variable. INTO comes last in strict mode.', { s: 8, type: 'Code interpretation', code: `SELECT FROM zemployee
  FIELDS employee_id, name
  WHERE department = @lv_dept
  INTO TABLE @DATA(lt_result).` }),
  Q('What does this definition create?', ['A database table that is filled when it is activated', 'A reusable CDS data model without its own stored data', 'A buffered copy of zemployee on the application server', 'An OData service that can be called from the browser'], 1, 'A view entity describes data. It stores nothing itself and needs a service to be published.', { s: 8, type: 'Code interpretation', code: `define view entity ZI_Employee
  as select from zemployee
{
  key employee_id as EmployeeId,
      name        as Name
}` }),
  Q('A team needs a filtered sum for one report. Which approach should be tried first?', ['Native SQL', 'AMDP', 'ABAP SQL with WHERE and SUM', 'A new HANA procedure outside ABAP'], 2, 'The simplest portable option comes first.', { s: 8, type: 'Scenario' }),
  Q('How many rows does this statement transfer to ABAP if zsales has 100,000 rows with one currency?', ['100,000', '1', '0', 'It depends on the user'], 1, 'The aggregate without GROUP BY returns exactly one row.', { s: 9, type: 'Code interpretation', code: `SELECT FROM zsales
  FIELDS SUM( amount ) AS total_amount
  INTO @DATA(total_amount).` }),
  Q('Which logic should normally stay in ABAP?', ['Counting open items for each customer', 'Joining order header and order items', 'Deciding about approval and sending messages', 'Filtering documents by date and company code'], 2, 'Decisions and communication need application context.', { s: 9 }),
  TF('Moving a calculation to the database is always faster, so measuring is unnecessary.', false, 'It is often faster but depends on data, buffering and load. Always measure.', { s: 9 }),
  Q('What is the performance issue in this code?', ['The loop variable is declared inline', 'All rows are read and then filtered in ABAP', 'There is no COMMIT WORK', 'The table name starts with Z'], 1, 'The filter belongs in the WHERE clause.', { s: 10, type: 'Performance issue', code: `SELECT FROM zsales
  FIELDS order_id, region, amount
  INTO TABLE @DATA(lt_sales).
LOOP AT lt_sales INTO DATA(ls_sales).
  IF ls_sales-region = 'SOUTH'.
    lv_total = lv_total + ls_sales-amount.
  ENDIF.
ENDLOOP.` }),
  Q('You want to know which SQL statements in production cause the most load over two weeks. Which tool fits?', ['ABAP debugger', 'SQL Monitor (SQLM)', 'SE11', 'Fiori launchpad'], 1, 'SQLM collects statistics over time in production.', { s: 11, type: 'Scenario' }),
  Q('Which statement about Explain Plan is correct?', ['It shows the exact run time of each operator', 'It shows planned operators and estimated rows', 'It lists all users who ran the statement', 'It rewrites the statement to make it faster'], 1, 'Measured values come from the SQL analyzer or a trace.', { s: 11 }),
  Q('A user\'s identity is confirmed, then the system checks whether the salary table may be read. Name the two steps in order.', ['Authorisation, authentication', 'Authentication, authorisation', 'Auditing, masking', 'Encryption, auditing'], 1, 'First who you are, then what you may do.', { s: 12 }),
  Q('Support staff must find employees but should see only asterisks instead of salaries. Which feature fits?', ['Data masking', 'Encryption at rest', 'Delta merge', 'Savepoint'], 0, 'Masking changes the displayed value for users without the privilege.', { s: 12, type: 'Scenario' }),
  TF('In a typical ABAP system, HANA privileges alone decide which business user may see which row.', false, 'The ABAP server connects with a technical user. Business authorisations are checked in ABAP.', { s: 12 }),
  Q('After the migration, a report with READ TABLE ... BINARY SEARCH misses records. What is the likely cause?', ['DMO did not copy records without a primary key to the target', 'The result is not sorted, because ORDER BY or SORT is missing', 'The delta merge has not yet moved the records to main storage', 'The column store cannot be read with a binary search in ABAP'], 1, 'The old database happened to deliver sorted rows. The order was never guaranteed.', { s: 13, type: 'Scenario' }),
  Q('What is the performance issue in this code?', ['One database access per order', 'Too few fields', 'The join is too large', 'The hashed key is not unique'], 0, 'SELECT SINGLE in the loop causes one round trip per row. A join avoids this.', { s: 14, type: 'Performance issue', code: `LOOP AT lt_orders INTO DATA(ls_order).
  SELECT SINGLE FROM zcustomer
    FIELDS name
    WHERE customer_id = @ls_order-customer_id
    INTO @DATA(lv_name).
ENDLOOP.` }),
  Q('What is the performance issue in this code?', ['The COMMIT WORK is missing after each inserted row in the loop', 'Each row is sent in its own statement instead of one array insert', 'The rows are written to main storage instead of delta storage', 'The loop should use a field symbol instead of a work area only'], 1, 'INSERT zlog FROM TABLE @lt_log sends the rows in packages.', { s: 14, type: 'Performance issue', code: `LOOP AT lt_log INTO DATA(ls_log).
  INSERT zlog FROM @ls_log.
ENDLOOP.` }),
  Q('What does this code need to be safe?', ['A check that lt_orders is not initial', 'A SORT of lt_customers before the read', 'An ORDER BY on the customer name', 'A COMMIT WORK before the statement'], 0, 'With an empty driver table the condition is ignored and all customers are read.', { s: 14, type: 'Code interpretation', code: `SELECT FROM zcustomer
  FIELDS customer_id, name
  FOR ALL ENTRIES IN @lt_orders
  WHERE customer_id = @lt_orders-customer_id
  INTO TABLE @DATA(lt_customers).` })
];
FINAL.forEach(q => { q.type = q.type || 'Multiple choice'; });
