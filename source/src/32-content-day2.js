/* ============================================================
   MODULE 3c: LEARNING CONTENT, DAY 2
   ABAP basics and ABAP Cloud, topics 15 to 21, plus the Day 2 assessment.
   Same shape as Day 1. abapTitle replaces the first heading of the ABAP tab.
   ============================================================ */
const DAYS = [
  { n: 1, name: 'Day 1: SAP HANA', text: 'How the database works, from "What is a database?" to tuning ABAP programs.' },
  { n: 2, name: 'Day 2: ABAP basics and ABAP Cloud', text: 'Write a small class, then learn the rules that keep it safe through every upgrade.' }
];
LEVELS.forEach(l => { l.day = 1; });
LEVELS.push(
  { id: 'syn', day: 2, name: 'Basic syntax', text: 'Your first class, variables, calculations, conditions and loops.', s: [15, 16, 17] },
  { id: 'cld', day: 2, name: 'ABAP Cloud', text: 'Clean core, released APIs, repairing old code, extending SAP, and the cloud around it.', s: [18, 19, 20, 21] }
);

/* ---------- code shared by texts and labs ---------- */
const D2 = {
  hello: `CLASS zcl_d2_hello DEFINITION
  PUBLIC
  FINAL
  CREATE PUBLIC.

  PUBLIC SECTION.
    INTERFACES if_oo_adt_classrun.
ENDCLASS.

CLASS zcl_d2_hello IMPLEMENTATION.

  METHOD if_oo_adt_classrun~main.
    out->write( \`Hello ABAP\` ).
  ENDMETHOD.

ENDCLASS.`,
  order: `CONSTANTS discount_percent TYPE i VALUE 10.
DATA title    TYPE string.
DATA quantity TYPE i.
DATA price    TYPE p LENGTH 8 DECIMALS 2.
DATA total    TYPE p LENGTH 8 DECIMALS 2.

title    = \`ABAP Basics\`.
quantity = 3.
price    = '450.50'.
total    = price * quantity.
out->write( |{ quantity } x { title } = { total }| ).

total = total - total * discount_percent / 100.
out->write( |After discount: { total }| ).`,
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
ENDTRY.`
};

TOPICS.push({
  id: 15, icon: 'code-xml', title: 'Your first ABAP class', short: 'First ABAP class', abapTitle: 'In class and at work',
  what: ['An <b>ABAP class</b> is a named container for code. In this course every exercise is one small class that you write in <b>Eclipse</b> and that runs on the SAP server.', 'A class has two halves. The <b>definition</b> says what the class offers. The <b>implementation</b> holds the code that does it.'],
  why: ['Modern ABAP is written in classes, not in old report programs. If you know this one frame, you can start every exercise in the same way and think only about the new part.'],
  how: ['You type the class in Eclipse and save it. The code is stored on the ABAP server, not on your computer.', 'You <b>activate</b> it with <kbd>Ctrl</kbd>+<kbd>F3</kbd>. The server checks the syntax and creates a version that can run. Then you press <kbd>F9</kbd>, the server runs the method <code>main</code>, and the text appears in the Console.'],
  analogy: 'A class is like a restaurant. The definition is the menu card, which tells guests what they can order. The implementation is the kitchen, where the work happens. Activation is the food inspection: nothing is served before it passes.',
  concepts: [
    ['Definition', 'The first half of a class. It lists what the class has.', 'From <code>CLASS ... DEFINITION</code> to <code>ENDCLASS</code>. It contains sections such as <code>PUBLIC SECTION</code> with attributes, methods and interfaces.', 'The menu card of a restaurant.'],
    ['Implementation', 'The second half. It contains the working code.', 'From <code>CLASS ... IMPLEMENTATION</code> to <code>ENDCLASS</code>. Each method is written between <code>METHOD</code> and <code>ENDMETHOD</code>.', 'The kitchen where the food is cooked.'],
    ['if_oo_adt_classrun', 'The part that lets Eclipse run your class with F9.', 'A released SAP interface with one method, <code>main</code>. It hands you the object <code>out</code>, whose method <code>write</code> prints to the Console.', 'A power plug of the right shape: with it, the machine can be switched on.'],
    ['Activation', 'The step that makes your saved code ready to run.', 'The server checks the syntax and replaces the active version with your new one. Other people and programs only ever see the active version.', 'Publishing a page. Until then, only you see the draft.'],
    ['Console', 'The place in Eclipse where the output appears.', 'A view of ABAP Development Tools. Open it with Window, Show View, Console if you cannot see it.', 'The serving counter where the finished dish arrives.'],
    ['Full stop', 'Every ABAP statement ends with a full stop.', 'A statement can run over several lines. The syntax check reads on until it finds the full stop, so a missing one is often reported one line too late.', 'The end of a sentence.']
  ],
  example: { t: 'The smallest useful class', p: 'Type this class, activate it and press F9. If you change the class name, change it in <b>both</b> places: in the definition and in the implementation.', code: D2.hello, cap: 'Output: Hello ABAP' },
  technical: ['<code>PUBLIC FINAL CREATE PUBLIC</code> means: everyone may use the class, nobody may inherit from it, and anyone may create an object of it.', 'The sign <code>~</code> joins an interface and its method, as in <code>if_oo_adt_classrun~main</code>. The sign <code>-></code> calls a method of an object, as in <code>out->write( )</code>. The sign <code>=></code> calls a method that belongs to the class itself.', 'The spaces inside the brackets are part of the syntax: <code>write( text )</code> is correct, <code>write(text)</code> is not.'],
  table: { cap: 'Keys you need every day', head: ['Key', 'What it does'], rows: [['Ctrl+S', 'Saves the code as an inactive version'], ['Ctrl+F2', 'Checks the syntax without activating'], ['Ctrl+F3', 'Activates the class'], ['F9', 'Runs the class and shows the Console'], ['Ctrl+Shift+A', 'Opens any SAP object by name'], ['Shift+F1', 'Formats the code']] },
  abap: ['Names of your own objects start with Z or Y, so they never collide with SAP names. In class, each student also adds a number, for example <code>ZCL_D2_HELLO_07</code>.', 'A class name can have at most 30 characters.'],
  mistakes: ['Pressing F9 without activating first.', 'Changing the class name in only one of the two places.', 'Forgetting the full stop at the end of a statement.', 'Writing <code>write(text)</code> without the spaces inside the brackets.'],
  myths: [['The class runs on my laptop, because Eclipse is on my laptop.', 'Eclipse is only the editor. The code is stored on the ABAP server and runs there.'], ['Saving is enough to run the new code.', 'Saving keeps an inactive version. Only activation makes it the version that runs.']],
  terms: [['ABAP class', 'A named container for data and methods, with a definition and an implementation.'], ['Method', 'A named block of code inside a class.'], ['Interface', 'A list of methods that a class promises to offer.'], ['Eclipse with ADT', 'The editor for ABAP. ADT stands for ABAP Development Tools.'], ['Activation', 'Checks the saved code and makes it the version that runs.'], ['Syntax check', 'The test that finds code which breaks the rules of the language.']],
  keys: ['A class has a definition and an implementation.', 'if_oo_adt_classrun~main is the method that F9 runs.', 'Activate with Ctrl+F3, then run with F9.', 'Every statement ends with a full stop.'],
  quiz: [
    Q('Which half of a class contains the code between METHOD and ENDMETHOD?', ['The definition', 'The implementation', 'The public section', 'The console'], 1, 'The definition only lists the methods. Their code is in the implementation.'),
    Q('You changed the text in your class and saved it, but F9 still prints the old text. What is missing?', ['A new class name', 'A restart of Eclipse', 'The activation', 'A second ENDCLASS'], 2, 'F9 runs the active version. Press Ctrl+F3, then F9 again.'),
    TF('The code of an ABAP class is stored and run on the ABAP server.', true, 'Eclipse is only the editor on your computer.'),
    Q('Which line is written correctly?', ['out->write(`Hello`).', 'out->write( `Hello` ).', 'out->write( `Hello` )', 'out=>write( `Hello` ).'], 1, 'Spaces inside the brackets and a full stop are needed. out is an object, so -> is used.')
  ]
});

TOPICS.push({
  id: 16, icon: 'calculator', title: 'Variables, types and calculations', short: 'Variables and types', abapTitle: 'In class and at work',
  what: ['A <b>variable</b> is a named place for a value. Its <b>type</b> decides what fits inside: a whole number, an amount with two decimals, a text or a date.', 'You create a variable with <code>DATA</code> and a fixed value with <code>CONSTANTS</code>.'],
  why: ['The type protects your data. It also changes results: the same calculation, 7 / 2, gives 4 in one type and 3.5 in another. Many beginner errors come from the wrong type, not from wrong logic.'],
  how: ['ABAP calculates the right side first. Then it converts the result to the type of the variable on the left side and stores it.', 'If the value does not fit the type, ABAP either rounds it or raises an exception.'],
  analogy: 'Variables are labelled boxes of different shapes. An egg box holds only whole eggs, so half an egg is rounded. A measuring cup keeps the exact amount.',
  concepts: [
    ['DATA and CONSTANTS', 'DATA creates a box whose content can change. CONSTANTS creates a box that is locked.', 'A new variable starts with the initial value of its type: 0 for numbers, empty for a string. Writing to a constant is a syntax error.', 'A whiteboard and a printed sign.'],
    ['TYPE i', 'A whole number.', 'A 4-byte integer from -2,147,483,648 to 2,147,483,647. A result with decimals is <b>rounded</b>, not cut off.', 'An egg box: only whole eggs.'],
    ['TYPE p', 'A number with a fixed count of decimals. Good for money.', 'Packed number, for example <code>TYPE p LENGTH 8 DECIMALS 2</code>. Values are rounded to the given decimals.', 'A price tag with two places after the point.'],
    ['TYPE decfloat34', 'A very exact decimal number.', 'A decimal floating point number with 34 digits. It suits calculations where rounding must happen only at the end.', 'A laboratory scale.'],
    ['TYPE string', 'A text of any length.', 'Its length changes with the content. <code>TYPE c LENGTH 10</code> has a fixed length and cuts longer texts.', 'A rubber band around as many letters as you like.'],
    ['String template', 'A text with values inside it.', 'Written between two <code>|</code> signs. ABAP replaces <code>{ total }</code> with the value. The spaces inside the braces are required.', 'A form letter with blanks that are filled in.'],
    ['Type conversion', 'Turning a value of one type into another.', 'Happens automatically in an assignment, or on request with <code>CONV</code>. The text <code>abc</code> cannot become a number, so ABAP raises <code>CX_SY_CONVERSION_NO_NUMBER</code>.', 'Changing money: it works only for a real currency.'],
    ['Inline declaration', 'Creating a variable at the moment you first use it.', '<code>DATA(today) = ...</code> takes the type from the right side. <code>DATA(x) = 7 / 2</code> creates a whole number and stores 4.', 'Writing the label on the box when you put the first thing in.']
  ],
  example: { t: 'One book order', p: 'Three books cost 1351.50. After 10 percent discount the total is 1216.35. The price is written in quotes because ABAP code has no number literal with decimals.', code: D2.order, cap: 'From the class ZCL_D2_BASICS' },
  technical: ['The rounding rule for whole numbers is commercial rounding: 7 / 2 gives 4 and 9 / 2 gives 5. Many other languages give 3 and 4. Use <code>DIV</code> if you want how many whole times a number fits, and <code>MOD</code> for what is left.', 'Which arithmetic ABAP uses depends on <b>all</b> types in the statement, including the variable on the left. That is why <code>exact = 7 / 2</code> gives 3.5 when <code>exact</code> has the type <code>decfloat34</code>.', 'Dates have their own type <code>d</code>, stored as YYYYMMDD. Adding a number to a date adds days, and ABAP takes care of the change of month and year.'],
  table: { cap: 'The types for Day 2', head: ['Type', 'Holds', 'Typical use'], rows: [['i', 'Whole numbers', 'Quantities and counters'], ['p LENGTH 8 DECIMALS 2', 'Numbers with 2 decimals', 'Prices'], ['decfloat34', 'Very exact decimals', 'Rates and scientific values'], ['string', 'Text of any length', 'Titles and messages'], ['c LENGTH n', 'Text of fixed length', 'Codes such as a status'], ['d', 'A date', 'Order date']] },
  abap: ['In business data an amount almost always belongs to a currency, and a quantity to a unit. The dictionary has special types for both. You meet them on Day 3.', 'Put fixed values such as a pass mark or a discount in a constant. The reader sees what the number means, and it is changed in one place.'],
  mistakes: ['Storing a price in <code>TYPE i</code>, which rounds it.', 'Writing <code>total=price*quantity</code>. ABAP needs spaces around the operators.', 'Writing <code>{total}</code> instead of <code>{ total }</code> in a string template.', 'Converting user input to a number without <code>TRY</code> and <code>CATCH</code>.'],
  myths: [['ABAP cuts off the decimals of a whole number, as other languages do.', 'ABAP rounds. 7 / 2 in a whole number gives 4, not 3.'], ['Single quotes and backquotes mean the same.', 'Single quotes give a text of fixed length. Backquotes give a string.']],
  terms: [['Variable', 'A named place for a value that can change.'], ['Constant', 'A named value that cannot change.'], ['Data type', 'The rule that decides which values fit and how they behave.'], ['CONV', 'Converts a value to a given type, for example CONV i( text ).'], ['DIV and MOD', 'Whole-number division and its remainder.'], ['String template', 'Text between two | signs with values in braces.'], ['Exception', 'A signal that something went wrong. TRY and CATCH handle it.']],
  keys: ['The type on the left side decides how the result is stored.', '7 / 2 gives 4 in TYPE i and 3.5 in decfloat34.', 'Use TYPE p with DECIMALS 2 for prices.', 'Catch the exception when a text may not be a number.'],
  quiz: [
    Q('What does 9 / 2 give in a variable of TYPE i?', ['4', '4.5', '5', 'An exception'], 2, 'ABAP rounds 4.5 up to 5.'),
    Q('Which type fits a book price with two decimals?', ['i', 'string', 'd', 'p LENGTH 8 DECIMALS 2'], 3, 'A packed number keeps exactly the decimals you ask for.'),
    Q('What does this code print?', ['Total: { total }', 'Total: 25', 'Total: total', 'A syntax error is shown'], 1, 'ABAP replaces the braces with the value of the variable.', { code: 'DATA total TYPE i VALUE 25.\nout->write( |Total: { total }| ).' }),
    TF('CONV i( `abc` ) returns 0.', false, 'It raises the exception CX_SY_CONVERSION_NO_NUMBER. Handle it with TRY and CATCH.')
  ]
});

TOPICS.push({
  id: 17, icon: 'repeat', title: 'Conditions and loops', short: 'Conditions and loops', abapTitle: 'In class and at work',
  what: ['<b>Conditions</b> let a program choose: <code>IF</code> tests any condition, <code>CASE</code> compares one variable with fixed values.', '<b>Loops</b> repeat code: <code>DO</code> repeats a known number of times, <code>WHILE</code> repeats as long as a condition is true.'],
  why: ['Real rules are full of choices and repetition: free delivery above 1000, a different text for each status, one label for each book. Without conditions and loops you would need a separate program for each case.'],
  how: ['In an <code>IF</code> block ABAP tests the conditions from top to bottom. It runs the <b>first</b> branch that is true and skips all others.', 'A <code>WHILE</code> loop tests its condition <b>before</b> each round. If the condition is false at the start, the loop does not run at all.'],
  analogy: 'IF is a row of doors with a guard at each one. You go through the first door that lets you in. WHILE is eating while there is food on the plate: you look at the plate before each bite.',
  concepts: [
    ['IF, ELSEIF, ELSE', 'Runs one of several branches, depending on conditions.', 'Tested from top to bottom. Only the first true branch runs. <code>ELSE</code> catches everything that is left. The block ends with <code>ENDIF</code>.', 'A row of doors: take the first one that opens.'],
    ['CASE', 'Compares one variable with a list of fixed values.', '<code>WHEN \'S\'</code> runs if the value is S. <code>WHEN OTHERS</code> catches all other values. The block ends with <code>ENDCASE</code>.', 'A lift: one button for each floor.'],
    ['DO n TIMES', 'Repeats a known number of times.', 'The system variable <code>sy-index</code> holds the number of the current round, starting at 1.', 'Climbing 10 stairs and counting each step.'],
    ['WHILE', 'Repeats as long as a condition is true.', 'The condition is tested before each round, so zero rounds are possible. Something inside the loop must change the condition.', 'Eating while there is food on the plate.'],
    ['Order of conditions', 'Put the strictest condition first.', 'If <code>marks >= 40</code> stands before <code>marks >= 90</code>, a student with 95 gets a D, because the first true branch wins.', 'Sieves: the coarse one must come first.'],
    ['RETURN', 'Leaves the method at once.', 'Useful at the start of a method: check the input, print a message, and leave if it is not valid.', 'A ticket check at the entrance.'],
    ['Endless loop', 'A loop whose condition never becomes false.', 'For example <code>WHILE stock &lt;&gt; 0</code> with steps of 2 and a start value of 5. The value jumps over 0 and the loop does not end by itself.', 'A runner who missed the finish line.']
  ],
  example: { t: 'Delivery charge', p: 'The total after discount is 1216.35. The first condition is already true, so delivery is free and ABAP does not look at the other branches. Change the quantity to 1 and the total is 405.45, so the last branch runs.', code: `IF total >= 1000.
  out->write( \`Free delivery\` ).
ELSEIF total >= 500.
  out->write( \`Delivery: 50\` ).
ELSE.
  out->write( \`Delivery: 100\` ).
ENDIF.` },
  technical: ['Comparisons use <code>=</code>, <code>&lt;&gt;</code>, <code>&lt;</code>, <code>&gt;</code>, <code>&lt;=</code> and <code>&gt;=</code>. Combine them with <code>AND</code>, <code>OR</code> and <code>NOT</code>, or test a range with <code>BETWEEN 0 AND 100</code>. A single <code>=</code> is used both to assign and to compare.', '<code>EXIT</code> leaves a loop completely. <code>CONTINUE</code> skips the rest of the current round. A loop over the rows of an internal table uses <code>LOOP AT</code>, which follows on Day 3.', '<code>ELSEIF</code> is one word. If you write <code>ELSE. IF ...</code>, you open a second IF block that needs its own <code>ENDIF</code>.'],
  table: { cap: 'Which one do I use?', head: ['Situation', 'Statement'], rows: [['Ranges or several variables', 'IF'], ['One variable, a list of fixed values', 'CASE'], ['The number of rounds is known', 'DO n TIMES'], ['Repeat until something is reached', 'WHILE'], ['Every row of an internal table', 'LOOP AT (Day 3)']] },
  abap: ['Test your conditions at the edges. For the grade calculator these are 90, 89, 40, 39 and 101. Most mistakes hide exactly there.', 'Old programs contain long IF chains. Several small methods with clear names are easier to read and to test.'],
  mistakes: ['Writing <code>ELSE IF</code> instead of <code>ELSEIF</code>.', 'Putting the widest condition first, so later branches are never reached.', 'Forgetting to change the variable in a <code>WHILE</code> loop.', 'Leaving out <code>WHEN OTHERS</code>, so an unknown value is silently ignored.'],
  myths: [['All true branches of an IF block run.', 'Only the first true branch runs. The rest is skipped.'], ['WHILE always runs at least once.', 'The condition is tested before the first round, so the loop may not run at all.']],
  terms: [['IF', 'Runs a branch when a condition is true.'], ['CASE', 'Selects a branch by comparing one variable with fixed values.'], ['DO', 'Repeats a block a given number of times.'], ['WHILE', 'Repeats a block as long as a condition is true.'], ['sy-index', 'The number of the current round in a DO or WHILE loop.'], ['RETURN', 'Leaves the current method.'], ['Boundary value', 'A value at the edge of a rule, such as 40 for a pass mark of 40.']],
  keys: ['The first true branch wins, so order matters.', 'CASE compares one variable with fixed values.', 'DO for a known count, WHILE for a condition.', 'Test the values at the edges.'],
  quiz: [
    Q('marks is 95. What does this code store in grade?', ['A', 'D', 'Both, first D and then A', 'Nothing'], 1, 'The first condition is already true for 95, so the second is never tested.', { code: "IF marks >= 40.\n  grade = `D`.\nELSEIF marks >= 90.\n  grade = `A`.\nENDIF." }),
    Q('stock is 5. Which value does it have after this loop?', ['0', '1', '-1', '5'], 2, 'At stock 1 the condition is still true, so the loop runs once more: 5, 3, 1, -1.', { code: 'WHILE stock > 0.\n  stock = stock - 2.\nENDWHILE.' }),
    Q('What does sy-index contain in the second round of DO 5 TIMES?', ['1', '2', '3', '5'], 1, 'It counts the rounds and starts at 1.'),
    TF('WHEN OTHERS runs if no other value of the CASE matches.', true, 'It is the safety net for unexpected values.')
  ]
});

TOPICS.push({
  id: 18, icon: 'cloud', title: 'Clean core and ABAP Cloud', short: 'Clean core, ABAP Cloud', abapTitle: 'In class and at work',
  what: ['<b>Clean core</b> means keeping SAP\'s own code unchanged and extending it only in safe ways.', '<b>ABAP Cloud</b> is the way of writing ABAP that follows this idea. It has two main rules: use only modern statements, and use only <b>released</b> SAP objects plus your own objects.'],
  why: ['Companies used to change SAP code and read SAP\'s internal tables directly. It worked, but every upgrade could break something, so upgrades became slow and expensive.', 'With released objects SAP promises stability. Your program keeps working when SAP changes the parts behind them.'],
  how: ['Each ABAP object has a <b>language version</b>. With <b>Standard ABAP</b> everything is allowed. With <b>ABAP for Cloud Development</b> the syntax check stops you when you use a forbidden statement or an object that is not released.', 'So you do not have to remember every rule. The system tells you.'],
  analogy: 'You rent a flat. You may use the switches and sockets the owner provides. If you break the wall and join your own wire, it works today. When the owner renovates, your wire breaks. The flat is SAP, the renovation is an upgrade, and the sockets are released APIs.',
  concepts: [
    ['Clean core', 'Keep the SAP system close to the standard, so that upgrades are easy.', 'Extensions are separated from SAP code and use stable interfaces. Modifications of SAP objects are avoided.', 'A rented flat without holes in the walls.'],
    ['ABAP Cloud', 'The modern, upgrade-safe way to develop with ABAP.', 'A development model with restricted language, released APIs, CDS and RAP, and ABAP Development Tools. It works in the cloud <b>and</b> on premise from ABAP platform 2022.', 'A building code: it applies to every house, wherever it stands.'],
    ['Released API', 'An SAP object that you are allowed to use and that SAP keeps stable.', 'Objects have a release contract. C1 means "use system-internally", which is the one you need in your classes. The API State is shown in the Properties view.', 'A wall socket: the shape stays the same, whatever happens in the wall.'],
    ['Language version', 'The setting that switches the rules on.', 'Set in the Properties view, on the General tab. The package can prescribe it, and new objects take it over.', 'The rule book the referee uses for this match.'],
    ['Restricted syntax', 'Old statements do not work in ABAP Cloud.', 'For example <code>WRITE</code>, <code>SUBMIT</code> and <code>CALL SCREEN</code> are not available. They belong to the old SAP GUI world.', 'A new kitchen without a coal oven.'],
    ['Upgrade-stable', 'Your code still works after SAP installs a new release.', 'Released APIs change only in compatible ways. Objects that are not released can change or disappear at any time.', 'A plug that still fits after the renovation.']
  ],
  example: { t: 'A receipt with released classes', p: 'This class needs today\'s date and a unique order ID. Both come from released SAP classes, so the code activates with ABAP for Cloud Development.', code: D2.receipt, cap: 'From the class ZCL_D2_RECEIPT' },
  technical: ['Release contracts have numbers. <b>C0</b>: you may extend the object. <b>C1</b>: you may use it inside the system. <b>C2</b>: you may call it from outside as a remote API.', 'Your own objects can be used freely inside the same software component. Between software components they need a release contract too.', 'Some SAP objects are marked as <b>not to be released</b> and name a successor. For the table <code>MARA</code> one successor is the CDS view <code>I_Product</code>.'],
  table: { head: ['Aspect', 'Standard ABAP', 'ABAP for Cloud Development'], rows: [['Statements', 'All, including old ones', 'Only modern ones'], ['SAP objects', 'All', 'Only released ones'], ['Screens', 'SAP GUI and Fiori', 'Fiori and services'], ['After an upgrade', 'Must be tested and often repaired', 'Expected to keep working'], ['Where', 'On premise and private edition', 'Everywhere']] },
  abap: ['An on-premise system such as SAP S/4HANA 2023 offers both language versions, so you can compare them side by side.', 'If you cannot change the language version, the package or your user does not allow it. The classes of Day 2 also run with Standard ABAP. You only miss the error messages.'],
  mistakes: ['Thinking the code is cloud-ready because it runs. Check the language version first.', 'Reading SAP tables directly because it is quicker to write.', 'Copying old examples with <code>WRITE</code> from the internet.'],
  myths: [['ABAP Cloud only works in the cloud.', 'It is a set of rules. You can use it on premise as well, for example on SAP S/4HANA 2023.'], ['In ABAP Cloud I cannot read my own tables.', 'You can. The release rule is mainly about SAP objects.']],
  terms: [['Clean core', 'Keeping SAP code unchanged and extending it through stable interfaces.'], ['ABAP Cloud', 'The development model with modern statements and released objects.'], ['Released API', 'An SAP object with a promise of stability.'], ['Language version', 'The setting that decides which statements and objects are allowed.'], ['API State', 'The property that shows whether an object is released.'], ['C1 contract', 'The release contract for use inside the system.'], ['Successor', 'The released object that replaces one you may not use.']],
  keys: ['Do not change SAP code. Extend it through released APIs.', 'ABAP Cloud: modern statements and released objects only.', 'The language version makes the system check the rules.', 'It works on premise too, not only in the cloud.'],
  quiz: [
    Q('What is a released API?', ['Any table that starts with the letter M', 'An SAP object that SAP keeps stable for your use', 'A function that you wrote and activated yourself', 'An object that was deleted in the last upgrade'], 1, 'SAP promises to change it only in compatible ways.'),
    Q('Which statement causes an error in ABAP for Cloud Development?', ['out->write( title ).', 'DATA(x) = 5.', "WRITE 'Hello'.", 'IF x = 5.'], 2, 'WRITE belongs to old list programs. Use out->write( ) instead.'),
    TF('ABAP Cloud can be used on an SAP S/4HANA 2023 system on premise.', true, 'It is a development model, not a place.'),
    Q('Why can a program that reads internal SAP tables break after an upgrade?', ['SAP may change these tables without notice', 'Upgrades delete all classes that start with Z', 'Tables cannot be read by two programs', 'The language version is reset to Standard'], 0, 'Only released objects come with a stability promise.')
  ]
});

TOPICS.push({
  id: 19, icon: 'wrench', title: 'Repairing old code', short: 'Repairing old code', abapTitle: 'In class and at work',
  what: ['<b>Adapting custom code</b> means finding each place in an old program that breaks the ABAP Cloud rules and replacing it with an allowed one.', '<b>Reuse services</b> are ready-made SAP services for common jobs, such as unique IDs, number ranges and application logs.'],
  why: ['Most companies have thousands of old programs. Nobody can write them all again. If you know how to look for a successor, you can repair them step by step.'],
  how: ['Set the language version to ABAP for Cloud Development and check the class. For each error ask: is it the <b>statement</b> or the <b>object</b>?', 'A forbidden statement needs a modern one. An object that is not released needs a successor. Its Properties view often names it.'],
  analogy: 'You move to a country with different sockets. You do not throw your lamps away. You check each plug and change those that do not fit.',
  concepts: [
    ['Custom code', 'Programs that a company wrote itself.', 'Objects in the customer namespace, usually with names that start with Z or Y.', 'Furniture you built yourself, in a house you rent.'],
    ['Successor', 'The released object that replaces an old one.', 'SAP publishes a list of released objects and successors on GitHub, and Eclipse shows the successor in the Properties view.', 'The forwarding address after a move.'],
    ['Released CDS view', 'The clean way to read SAP business data.', 'Views such as <code>I_Product</code> or <code>I_Customer</code> have readable field names and hide the tables behind them.', 'A counter clerk who brings the file, so you need not enter the archive.'],
    ['Reuse service', 'A ready-made solution for a common job.', 'Released classes, for example <code>CL_SYSTEM_UUID</code> for unique IDs, <code>CL_NUMBERRANGE_RUNTIME</code> for number ranges and <code>CL_BALI_LOG</code> for application logs.', 'Calling an electrician instead of making your own fuse.'],
    ['ABAP Test Cockpit', 'A tool that checks many programs at once.', 'ATC runs sets of checks and lists the findings with priorities. It has checks for the use of objects that are not released.', 'A health check for the whole family.'],
    ['Wrapper', 'Your own small class around an old object that has no successor.', 'The wrapper is written in Standard ABAP and released for your cloud code, so the old call stays in one place.', 'A travel adapter.']
  ],
  example: { t: 'Reading products the clean way', p: 'The old class read the table <code>MARA</code>. The repaired class reads the released view <code>I_Product</code>. An empty list is not always an error: the system may have no products, or your user may not be allowed to see them.', code: `SELECT FROM I_Product
  FIELDS Product, ProductType
  ORDER BY Product
  INTO TABLE @DATA(products)
  UP TO 5 ROWS.
out->write( products ).`, cap: 'From the class ZCL_D2_RULES' },
  technical: ['To check an object, press Ctrl+Shift+A, open it and look at <b>API State</b> in the Properties view.', 'A table can have several successors. For <code>MARA</code> SAP names <code>I_Product</code> and more views, for example for sales and storage data. Choose the one that has the fields you need.', 'A released CDS view usually also checks authorisations. The same user can therefore see fewer rows than in the table.'],
  table: { cap: 'Old and new', head: ['Old', 'Problem', 'New'], rows: [["WRITE 'Product list'", 'Statement not allowed', 'out->write( `Product list` )'], ['SELECT FROM mara', 'Table not released', 'SELECT FROM I_Product'], ['SELECT FROM kna1', 'Table not released', 'SELECT FROM I_Customer'], ['SELECT FROM t001', 'Table not released', 'SELECT FROM I_CompanyCode'], ["CALL FUNCTION 'GUID_CREATE'", 'Function not released', 'cl_system_uuid=>create_uuid_c32_static( )']] },
  abap: ['Before you repair a program, check whether anyone still uses it. Retiring code is the cheapest repair.', 'Repair one finding, activate, run, and compare the output. Then take the next one.'],
  mistakes: ['Replacing the table but keeping its old field names. <code>MATNR</code> is called <code>Product</code> in <code>I_Product</code>.', 'Calling <code>create_uuid_c32_static( )</code> without <code>TRY</code> and <code>CATCH cx_uuid_error</code>.', 'Setting the language version back to Standard ABAP to make the error disappear.'],
  myths: [['Old code must be written again from the beginning.', 'Often a few statements are enough. Many programs can also be retired.'], ['If an object is not released, there is no solution.', 'Look for a successor first. If there is none, a wrapper can be an option.']],
  terms: [['Custom code', 'Programs a company wrote itself.'], ['ATC', 'ABAP Test Cockpit, the tool for automatic code checks.'], ['Reuse service', 'A ready-made SAP service for a common task.'], ['I_Product', 'The released CDS view for basic product data.'], ['CL_SYSTEM_UUID', 'The released class that creates unique IDs.'], ['Wrapper', 'Your own object that hides an old call behind a clean interface.']],
  keys: ['Ask first: is it the statement or the object?', 'Check API State and look for the successor.', 'Read SAP data through released CDS views.', 'Use SAP services for IDs, numbers and logs.'],
  quiz: [
    Q('A cloud class must read basic product data. Which source is right?', ['MARA', 'KNA1', 'T001', 'I_Product'], 3, 'I_Product is released and is a successor of MARA.'),
    Q('Your class needs a unique ID. What do you use?', ["CALL FUNCTION 'GUID_CREATE'", 'cl_system_uuid=>create_uuid_c32_static( )', 'The current time as a text', 'A SELECT on the table T001'], 1, 'The class CL_SYSTEM_UUID is released. The function module is not.'),
    Q('Where does Eclipse show whether an SAP object is released?', ['In the Console, after F9', 'In the Properties view, under API State', 'In the class name', 'In the string template'], 1, 'The Properties view can also name the successor.'),
    TF('Switching the class back to Standard ABAP makes it cloud-ready.', false, 'It only hides the errors. The old statements are still there.')
  ]
});

TOPICS.push({
  id: 20, icon: 'puzzle', title: 'Four ways to extend SAP', short: 'Extending SAP', abapTitle: 'In class and at work',
  what: ['An <b>extension</b> adds something that SAP does not deliver: a field, a check, or a complete app.', 'There are two places for it. <b>In-app</b> extensions live inside SAP S/4HANA: key-user and developer extensibility. <b>Side-by-side</b> extensions are separate apps on SAP Business Technology Platform (BTP).'],
  why: ['Every company works a little differently. The right kind of extension solves the need with little effort and keeps the core clean. The wrong kind costs money at every upgrade.'],
  how: ['Start with the simplest option. If a trained business user can do it with a key-user tool, stop there. If it needs code close to SAP data, use developer extensibility.', 'If the app should be separate, for example for many outside users, build it side by side.'],
  analogy: 'The house is SAP. Key-user extensibility is changing the curtains. Developer extensibility is a fitted cupboard made by a carpenter. Side-by-side is a garden house with its own door.',
  concepts: [
    ['In-app extensibility', 'All extensions that live inside the SAP system.', 'The umbrella term for key-user and developer extensibility. Both run in the same system and database as SAP S/4HANA.', 'Everything you change inside the house.'],
    ['Key-user extensibility', 'A trained business user adapts the system with little or no code.', 'Fiori tools for custom fields, simple logic, forms and layouts. Example: a field "Gift message" on the order screen.', 'Changing the curtains yourself.'],
    ['Developer extensibility', 'An ABAP developer writes an extension in Eclipse.', 'Uses ABAP Cloud with released APIs, CDS and RAP, inside SAP S/4HANA. Example: a new app for order approval.', 'A carpenter builds a fitted cupboard.'],
    ['Side-by-side extensibility', 'A separate app next to SAP, connected through APIs.', 'Runs on SAP BTP, for example with the ABAP environment or SAP Build. It has its own life cycle and can serve external users.', 'A garden house with its own door.'],
    ['Clean core level', 'A grade from A to D that shows how clean an extension is.', 'A uses only released APIs. B also uses classic SAP APIs. C also uses SAP internal objects. D uses techniques that are not recommended.', 'An energy label on a fridge.'],
    ['Modification', 'A change to SAP\'s own source code.', 'Every upgrade can overwrite it, and someone must compare and repair it. It belongs to level D.', 'Moving a supporting wall.']
  ],
  example: { t: 'Three wishes of a book shop', p: 'The sales team wants a "Gift message" field: <b>key-user</b>. The manager wants an approval step with special rules on live order data: <b>developer</b>. The shop wants a portal for thousands of customers outside the company: <b>side-by-side</b>.' },
  technical: ['Developer extensibility and SAP code share one system, so the extension can read released CDS views directly and take part in the same transaction.', 'A side-by-side app calls SAP over the network. It can be scaled, updated and stopped on its own, but it must handle slow or failed connections.', 'Which options you have depends on the edition. The public edition allows only released interfaces. The private edition and on-premise systems also allow classic ABAP, so the clean core level is your own decision there.'],
  table: { cap: 'The options compared', head: ['Type', 'Who', 'Where it runs', 'Example'], rows: [['Key-user (in-app)', 'Trained business user', 'Inside SAP S/4HANA', 'New field on an order'], ['Developer (in-app)', 'ABAP developer', 'Inside SAP S/4HANA', 'Order approval app'], ['Side-by-side', 'Developer', 'On SAP BTP', 'Customer portal']] },
  abap: ['As an ABAP developer you mostly work with developer extensibility. The classes you write today are the first step to it.', 'Ask three questions: Who uses it? How close must it be to SAP data? Must it be updated independently?'],
  mistakes: ['Writing code for something a key-user tool can do in minutes.', 'Counting in-app as a third kind beside key-user and developer. It is the umbrella for both.', 'Building an app side by side although it needs thousands of small reads from SAP for each click.'],
  myths: [['Clean core means that extensions are forbidden.', 'Extensions are welcome, as long as they use stable interfaces and leave SAP code alone.'], ['Side-by-side is always the cleanest choice.', 'It can also use APIs that are not released. What counts is which interfaces are used.']],
  terms: [['Extension', 'Something you add to SAP without changing SAP code.'], ['In-app extensibility', 'Extensions inside SAP S/4HANA: key-user and developer.'], ['Key user', 'A trained business user who adapts the system for a team.'], ['Side-by-side extensibility', 'A separate app on SAP BTP, connected through APIs.'], ['SAP BTP', 'SAP Business Technology Platform, SAP\'s cloud platform for apps, data and integration.'], ['Clean core level', 'A grade from A (cleanest) to D (not recommended).'], ['Modification', 'A change to SAP source code. Avoid it.']],
  keys: ['In-app covers key-user and developer extensibility.', 'Start with key-user, then developer, then side-by-side.', 'Side-by-side apps run on SAP BTP and use APIs.', 'Aim for clean core level A.'],
  quiz: [
    Q('A trained sales clerk adds a field to the order screen without code. Which type is it?', ['Side-by-side', 'Key-user', 'Developer', 'Modification'], 1, 'Key-user tools are made for simple changes without programming.'),
    Q('An app runs on SAP BTP and reads orders through an API. Which type is it?', ['Side-by-side', 'Key-user', 'Developer', 'In-app'], 0, 'It runs outside SAP S/4HANA and connects through APIs.'),
    Q('An extension uses only released APIs. Which clean core level is it?', ['D', 'C', 'B', 'A'], 3, 'Level A is the cleanest level.'),
    TF('Developer extensibility is one kind of in-app extensibility.', true, 'In-app covers key-user and developer extensibility.')
  ]
});

TOPICS.push({
  id: 21, icon: 'globe', title: 'Cloud, REST and SAP tools', short: 'Cloud, REST, SAP tools', abapTitle: 'In class and at work',
  what: ['<b>Cloud</b> means using computers and software over the internet that a provider runs for you.', '<b>REST</b> is a common way for two systems to talk over HTTP, the protocol of the web. Each thing has an address, for example <code>/Books/101</code>, and a few standard methods work on it.'],
  why: ['A phone app, a web shop and an SAP system must exchange data although they are built with different languages. HTTP and REST are the common ground.', 'SAP publishes its business data in this style with the OData protocol, and every Fiori app you use works this way.'],
  how: ['A <b>client</b> sends a request with a method and an address. The <b>server</b> does the work and answers with a status code and, often, data in JSON format.', '<code>GET</code> reads, <code>POST</code> creates, <code>PATCH</code> or <code>PUT</code> changes, and <code>DELETE</code> removes.'],
  analogy: 'A restaurant again. You are the client, the waiter carries requests, and the kitchen is the server. The menu number is the address. The status code is the waiter\'s answer: "Here it is" (200) or "We do not have that" (404).',
  concepts: [
    ['Cloud service models', 'How much the provider does for you.', 'IaaS rents computers. PaaS rents a platform for your own apps, such as SAP BTP. SaaS rents finished software, such as SAP S/4HANA Cloud Public Edition.', 'Renting an empty kitchen, renting a kitchen with a cook\'s tools, or ordering a meal.'],
    ['REST', 'A simple style for communication over HTTP.', 'Resources have addresses. The methods have fixed meanings. Each request contains everything the server needs, so the server need not remember earlier requests.', 'Ordering by menu number.'],
    ['OData', 'The REST-based protocol that SAP uses.', 'It adds rules for filtering, sorting, paging and describing the data. RAP publishes ABAP business objects as OData services.', 'A menu in a format that every waiter knows.'],
    ['Status code', 'A number that says how the request went.', '2xx means success, 4xx means a mistake in the request, and 5xx means a problem on the server.', 'A traffic light for the answer.'],
    ['SAP Fiori', 'SAP\'s design for simple, role-based apps.', 'Fiori apps run in the browser on a computer, tablet or phone. Fiori elements creates screens from CDS annotations.', 'The same clear signs in every railway station.'],
    ['SAP Build', 'Tools to create apps and automate processes with little or no code.', 'Part of SAP BTP. It covers apps, process automation and business sites. Professional developers can use it with code too.', 'A construction kit.'],
    ['Private edition', 'SAP S/4HANA in the cloud for one customer.', 'It allows more changes than the public edition, including classic ABAP. The public edition is shared and strictly standardised.', 'Your own rented house instead of a flat in a block.'],
    ['Joule', 'SAP\'s AI assistant.', 'For ABAP developers it works in Eclipse. It explains code and suggests the next lines. Which products and releases have it changes, so check SAP\'s current pages.', 'A colleague who has read all the manuals but still needs checking.']
  ],
  example: { t: 'The book shop service', p: 'A phone app shows book 101: <code>GET /Books/101</code> returns 200 and the data. The shop changes the price: <code>PATCH /Books/101</code> sends only the new price. A request for a book that does not exist returns 404.', code: `PATCH /Books/101 HTTP/1.1
Content-Type: application/json

{ "Price": 399.00 }`, cap: 'An HTTP request (simplified)' },
  technical: ['<code>PUT</code> replaces the whole resource. <code>PATCH</code> changes only the fields that are sent. OData services in SAP mostly use PATCH.', 'Repeating a <code>GET</code>, <code>PUT</code> or <code>DELETE</code> leaves the server in the same state as sending it once. Repeating a <code>POST</code> can create a second record.', 'HTTPS is HTTP with encryption. Business systems use it always, together with a logon.'],
  table: { cap: 'HTTP methods', head: ['Method', 'Meaning', 'Book shop example', 'Usual success code'], rows: [['GET', 'Read', 'Show book 101', '200 OK'], ['POST', 'Create', 'Add a new book', '201 Created'], ['PATCH or PUT', 'Change', 'Change the price', '200 OK or 204 No Content'], ['DELETE', 'Delete', 'Remove the book', '204 No Content']] },
  abap: ['Later in the course you build a RAP app. Then SAP creates the OData service for you, and these four methods become create, read, update and delete on your own object.', 'Always read and test code that an AI assistant suggests. You are responsible for it, not the assistant.'],
  mistakes: ['Using <code>GET</code> to change data.', 'Reading only the data and ignoring the status code.', 'Mixing up SAP Fiori (the design and the apps) with SAP Build (the tools to create apps).'],
  myths: [['The cloud has no servers.', 'It has many. The provider runs them, so you do not have to.'], ['REST is a product that you install.', 'It is a style, a set of rules for using HTTP.']],
  terms: [['Cloud', 'Computers and software used over the internet and run by a provider.'], ['REST', 'A style of communication over HTTP with addresses and standard methods.'], ['OData', 'A REST-based protocol for business data, used by SAP.'], ['JSON', 'A simple text format for data.'], ['HTTP status code', 'A number in the answer that shows success or failure.'], ['SAP Fiori', 'SAP\'s design system and the apps that follow it.'], ['SAP Build', 'SAP\'s low-code and code tools on BTP.'], ['Joule', 'SAP\'s AI assistant.']],
  keys: ['GET reads, POST creates, PATCH changes, DELETE removes.', '200 is OK, 201 is created, 404 is not found.', 'SAP publishes data as OData services.', 'Fiori is the design, Build is the tool set, Joule is the assistant.'],
  quiz: [
    Q('Which HTTP method reads data?', ['POST', 'DELETE', 'GET', 'PATCH'], 2, 'GET only reads. It must not change anything.'),
    Q('An app asks for /Books/999, but this book does not exist. Which status code is right?', ['200', '201', '404', '500'], 2, '404 means "not found".'),
    Q('Which product is a set of low-code tools to create apps on SAP BTP?', ['SAP Build', 'SAP Fiori', 'Joule', 'SAP HANA'], 0, 'SAP Fiori is the design of the apps. SAP Build is used to create them.'),
    TF('SAP S/4HANA Cloud Private Edition allows classic ABAP.', true, 'It gives more freedom than the public edition. Clean core is then your own decision.')
  ]
});

/* ---------- Day 2 assessment: 21 questions, three for each topic ---------- */
const FINAL2 = [
  Q('What does F9 run in a class with the interface if_oo_adt_classrun?', ['All methods from top to bottom', 'The method main', 'The definition', 'The syntax check'], 1, 'Eclipse calls the method if_oo_adt_classrun~main.', { s: 15 }),
  Q('A student renames the class only after CLASS ... DEFINITION. Activation fails. What is the repair?', ['Delete the public section', 'Use the same name in the implementation', 'Add a second full stop', 'Remove the interface'], 1, 'The name appears in two places and must be the same.', { s: 15, type: 'Scenario' }),
  TF('Saving a class with Ctrl+S makes the new code the version that runs.', false, 'Saving stores an inactive version. Activate it with Ctrl+F3.', { s: 15 }),
  Q('What does this code print?', ['3', '3.5', '4', '1'], 2, 'whole has the type i, so 3.5 is rounded to 4.', { s: 16, type: 'Code interpretation', code: 'DATA whole TYPE i.\nwhole = 7 / 2.\nout->write( whole ).' }),
  Q('What does 7 MOD 2 return?', ['1', '3', '3.5', '4'], 0, 'MOD gives the remainder. 2 fits three times in 7, and 1 is left.', { s: 16 }),
  Q('The text in user_input may be anything. What must surround CONV i( user_input )?', ['IF and ENDIF', 'DO and ENDDO', 'TRY, CATCH and ENDTRY', 'CLASS and ENDCLASS'], 2, 'A text that is not a number raises an exception, which must be caught.', { s: 16, type: 'Scenario' }),
  Q('total is 700. What does this code print?', ['Free delivery', 'Delivery: 50', 'Delivery: 100', 'Delivery: 50 and Delivery: 100'], 1, 'The first condition is false and the second is true. ELSE is skipped.', { s: 17, type: 'Code interpretation', code: D2_IF() }),
  Q('How many rounds does this loop run?', ['0', '1', '2', '3'], 2, 'stock goes 5, 3, 1. At 1 the condition is false.', { s: 17, type: 'Code interpretation', code: 'DATA stock TYPE i VALUE 5.\nWHILE stock >= 2.\n  stock = stock - 2.\nENDWHILE.' }),
  Q('One variable must be compared with six fixed status codes. Which statement reads best?', ['DO', 'WHILE', 'CASE', 'RETURN'], 2, 'CASE is made for one variable and a list of values.', { s: 17 }),
  Q('Which two rules describe ABAP Cloud best?', ['Modern statements and released objects', 'Short names and many comments', 'Only German and English texts', 'No classes and no methods'], 0, 'Your own objects are allowed as well.', { s: 18 }),
  Q('A class reads MARA. It activates without an error. What is the most likely reason?', ['MARA is a released object', 'The class uses Standard ABAP', 'The class has no full stop', 'MARA belongs to the student'], 1, 'With ABAP for Cloud Development the check would report that MARA is not released.', { s: 18, type: 'Scenario' }),
  TF('Clean core means that a company must not write any code of its own.', false, 'Own code is fine when it leaves SAP code unchanged and uses stable interfaces.', { s: 18 }),
  Q('Which released view replaces a direct read of the customer table KNA1?', ['I_Product', 'I_Customer', 'I_CompanyCode', 'I_Country'], 1, 'SAP names I_Customer as the successor of KNA1.', { s: 19 }),
  Q('What is the cloud problem in this code?', ['The variable has no type', 'WRITE is not allowed', 'The text is too short', 'IF is not allowed'], 1, 'Print with out->write( ) instead.', { s: 19, type: 'Code interpretation', code: "DATA total TYPE i VALUE 5.\nIF total > 3.\n  WRITE 'Large order'.\nENDIF." }),
  Q('A program needs an application log. What is the best first step?', ['Create a new log table and fill it', 'Look for a released SAP service', 'Copy the code of an SAP program', 'Print the log with WRITE'], 1, 'SAP has released classes for application logs. Do not build again what already exists.', { s: 19, type: 'Scenario' }),
  Q('A company needs a portal for 50,000 outside customers, with its own updates. Which type fits?', ['Key-user', 'Developer', 'Side-by-side', 'Modification'], 2, 'A separate app on SAP BTP can be scaled and updated on its own.', { s: 20, type: 'Scenario' }),
  Q('Which clean core level does a direct change of SAP source code have?', ['A', 'B', 'C', 'D'], 3, 'Modifications are techniques that SAP does not recommend.', { s: 20 }),
  Q('Where does developer extensibility run?', ['Inside SAP S/4HANA', 'On the phone of the user', 'On SAP BTP only', 'In the browser'], 0, 'It is a kind of in-app extensibility.', { s: 20 }),
  Q('The shop adds a new book through the service. Which method and success code belong together?', ['GET and 404', 'POST and 201', 'DELETE and 200', 'PATCH and 500'], 1, 'POST creates a resource, and 201 means created.', { s: 21, type: 'Scenario' }),
  TF('PATCH changes only the fields that are sent.', true, 'PUT replaces the whole resource.', { s: 21 }),
  Q('What is SAP Fiori?', ['A database', 'SAP\'s design for role-based apps', 'A programming language', 'An AI assistant'], 1, 'Joule is the assistant, and SAP HANA is the database.', { s: 21 })
];
function D2_IF() { return "IF total >= 1000.\n  out->write( `Free delivery` ).\nELSEIF total >= 500.\n  out->write( `Delivery: 50` ).\nELSE.\n  out->write( `Delivery: 100` ).\nENDIF."; }
FINAL2.forEach(q => { q.type = q.type || 'Multiple choice'; });
