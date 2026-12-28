/* ============================================================
   MODULE 3d: CHEAT SHEET
   ABAP syntax from the basics to RAP. One entry for each section.
   Blocks: h heading, p text, w warning, c code, o ordered list, t table [head, rows].
   Texts and table cells are HTML, code is plain text.
   ============================================================ */
const CHEAT = [
  { id: "basics", icon: 'code-xml', t: "Basics", d: "Program shell, variables, types, operators, text", b: [
    ["h", "Program shell"],
    ["p", "Put your code inside <code>main</code>, activate with Ctrl+F3, then run with F9."],
    ["c", `CLASS zcl_demo DEFINITION PUBLIC FINAL CREATE PUBLIC.
  PUBLIC SECTION.
    INTERFACES if_oo_adt_classrun.
ENDCLASS.

CLASS zcl_demo IMPLEMENTATION.
  METHOD if_oo_adt_classrun~main.
    out->write( \`Hello\` ).
  ENDMETHOD.
ENDCLASS.`],
    ["h", "Variables"],
    ["c", `DATA name   TYPE string.                          " declare
DATA marks  TYPE i VALUE 82.                      " declare with a start value
DATA amount TYPE p LENGTH 8 DECIMALS 2.           " exact decimals
CONSTANTS max_marks TYPE i VALUE 100.             " cannot change
DATA(city) = \`Surat\`.                             " type taken from the value
CLEAR marks.                                      " back to the initial value`],
    ["h", "Types"],
    ["t", ["Type","Holds","Initial value"], [["<code>i</code>","Whole number","0"],["<code>int8</code>","Very large whole number","0"],["<code>p LENGTH n DECIMALS m</code>","Exact decimals, such as money","0"],["<code>decfloat34</code>","Decimals with many digits","0"],["<code>string</code>","Text of any length","empty"],["<code>c LENGTH n</code>","Text up to a fixed length","spaces"],["<code>n LENGTH n</code>","Digits stored as text, such as an ID","zeros"],["<code>d</code>","Date, YYYYMMDD","00000000"],["<code>t</code>","Time, HHMMSS","000000"],["<code>abap_bool</code>","<code>abap_true</code> or <code>abap_false</code>","<code>abap_false</code>"]]],
    ["h", "Operators"],
    ["t", ["Use","Write"], [["Calculate","<code>+  -  *  /  **</code>"],["Whole part, remainder","<code>17 DIV 5</code> gives 3, <code>17 MOD 5</code> gives 2"],["Add to a variable","<code>total += 5.</code>"],["Compare","<code>=  &lt;&gt;  &lt;  &gt;  &lt;=  &gt;=</code>"],["Range","<code>marks BETWEEN 40 AND 60</code>"],["Combine","<code>AND  OR  NOT</code>"],["Is it empty?","<code>IS INITIAL</code>, <code>IS NOT INITIAL</code>"],["Contains text","<code>text CS 'Cloud'</code>"]]],
    ["w", "<code>7 / 2</code> stored in an integer gives <b>4</b>, because ABAP rounds. Use a decimal type to keep 3.5."],
    ["h", "Text"],
    ["t", ["Task","Code"], [["Put values in text","<code>|{ name } got { marks }|</code>"],["Join","<code>first &amp;&amp; last</code>"],["Length","<code>strlen( text )</code>"],["Upper, lower case","<code>to_upper( text )</code>, <code>to_lower( text )</code>"],["Part of a text","<code>substring( val = text off = 0 len = 4 )</code>"],["Replace","<code>replace( val = text sub = 'old' with = 'new' )</code>"],["Split","<code>SPLIT text AT ',' INTO TABLE DATA(parts).</code>"],["Join table rows","<code>concat_lines_of( table = parts sep = '-' )</code>"],["Add leading zeros","<code>|{ num WIDTH = 4 ALIGN = RIGHT PAD = '0' }|</code>"],["Convert type","<code>CONV i( '12' )</code>"]]]
  ] },
  { id: "control", icon: 'repeat', t: "Decisions and loops", d: "IF, CASE, DO, WHILE, COND, SWITCH", b: [
    ["c", `IF marks >= 75.
  grade = \`A\`.
ELSEIF marks >= 40.
  grade = \`B\`.
ELSE.
  grade = \`C\`.
ENDIF.

CASE day.
  WHEN 1.      text = \`Monday\`.
  WHEN 2 OR 3. text = \`Tuesday or Wednesday\`.
  WHEN OTHERS. text = \`Another day\`.
ENDCASE.

DO 3 TIMES.                      " sy-index holds the round number
  out->write( sy-index ).
ENDDO.

WHILE count > 0.
  count = count - 1.
ENDWHILE.`],
    ["p", "<b>Short forms that return a value:</b>"],
    ["c", `DATA(grade) = COND string( WHEN marks >= 75 THEN \`A\`
                           WHEN marks >= 40 THEN \`B\`
                           ELSE \`C\` ).

DATA(day_name) = SWITCH string( day WHEN 1 THEN \`Monday\`
                                    WHEN 7 THEN \`Sunday\`
                                    ELSE \`Other\` ).`],
    ["t", ["Word","What it does"], [["<code>CONTINUE.</code>","Skip to the next round"],["<code>EXIT.</code>","Leave the loop"],["<code>RETURN.</code>","Leave the method"]]]
  ] },
  { id: "tables", icon: 'table-2', t: "Internal tables", d: "Fill, read, loop, change, table types", b: [
    ["h", "Declare and fill"],
    ["c", `TYPES: BEGIN OF ty_student,
         id    TYPE i,
         name  TYPE string,
         city  TYPE string,
         marks TYPE i,
       END OF ty_student.
TYPES tt_students TYPE STANDARD TABLE OF ty_student WITH EMPTY KEY.
DATA students TYPE tt_students.

students = VALUE #( ( id = 1 name = \`Asha\` city = \`Surat\`    marks = 82 )
                    ( id = 2 name = \`Ravi\` city = \`Vadodara\` marks = 58 ) ).
APPEND VALUE #( id = 3 name = \`Meena\` city = \`Surat\` marks = 67 ) TO students.`],
    ["h", "Read"],
    ["c", `DATA(first) = students[ 1 ].                      " by position
DATA(ravi)  = students[ name = \`Ravi\` ].          " by value
DATA(marks) = students[ id = 2 ]-marks.           " one column

" No error if the row is missing
DATA(safe) = VALUE #( students[ id = 99 ] OPTIONAL ).

IF line_exists( students[ id = 3 ] ).
  out->write( \`Found\` ).
ENDIF.

READ TABLE students INTO DATA(row) WITH KEY id = 3.
IF sy-subrc = 0.                                  " 0 means found
  out->write( row-name ).
ENDIF.`],
    ["w", "<code>students[ id = 99 ]</code> raises <code>cx_sy_itab_line_not_found</code> when no row matches."],
    ["h", "Loop and change"],
    ["c", `LOOP AT students INTO DATA(student) WHERE city = \`Surat\`.
  out->write( student-name ).                     " student is a copy
ENDLOOP.

LOOP AT students ASSIGNING FIELD-SYMBOL(<student>).
  <student>-marks = <student>-marks + 5.          " changes the real row
ENDLOOP.

students[ id = 2 ]-marks = 60.
DELETE students WHERE marks < 40.
SORT students BY city ASCENDING marks DESCENDING.
DATA(rows) = lines( students ).`],
    ["h", "One-line tools"],
    ["c", `" Total
DATA(total) = REDUCE i( INIT sum = 0
                        FOR s IN students
                        NEXT sum = sum + s-marks ).

" Filter into a new table
DATA(good) = VALUE tt_students( FOR s IN students WHERE ( marks >= 70 ) ( s ) ).

" Copy columns with the same name, and rename one
short = CORRESPONDING #( students MAPPING score = marks ).`],
    ["h", "Which table type?"],
    ["t", ["Type","Use it when","Declare"], [["Standard","You read all rows, or by position","<code>STANDARD TABLE OF t WITH EMPTY KEY</code>"],["Sorted","You read by key or key range","<code>SORTED TABLE OF t WITH UNIQUE KEY id</code>"],["Hashed","You read single rows by full key from large tables","<code>HASHED TABLE OF t WITH UNIQUE KEY id</code>"]]],
    ["p", "Use <code>INSERT row INTO TABLE itab.</code> for sorted and hashed tables. A duplicate key sets <code>sy-subrc</code> to 4."]
  ] },
  { id: "sql", icon: 'database', t: "ABAP SQL", d: "Read, join, count and change data", b: [
    ["p", "Put <code>@</code> before every ABAP variable inside SQL. The examples use SAP’s <code>/DMO/</code> flight sample tables."],
    ["c", `" Many rows
SELECT FROM /dmo/flight
  FIELDS carrier_id, connection_id, flight_date, price
  WHERE carrier_id = @carrier
  ORDER BY flight_date DESCENDING
  INTO TABLE @DATA(flights)
  UP TO 10 ROWS.

" One row
SELECT SINGLE FROM /dmo/carrier
  FIELDS name, currency_code
  WHERE carrier_id = @carrier
  INTO @DATA(airline).
IF sy-subrc <> 0.
  out->write( \`Not found\` ).
ENDIF.

" Join two tables
SELECT FROM /dmo/flight AS f
  INNER JOIN /dmo/carrier AS c ON c~carrier_id = f~carrier_id
  FIELDS f~connection_id, f~flight_date, c~name
  INTO TABLE @DATA(joined).

" Totals for each airline
SELECT FROM /dmo/flight
  FIELDS carrier_id,
         COUNT( * )            AS flights,
         SUM( seats_occupied ) AS seats
  GROUP BY carrier_id
  HAVING COUNT( * ) > 5
  INTO TABLE @DATA(totals).

" Calculate and decide inside SQL
SELECT FROM /dmo/flight
  FIELDS carrier_id,
         seats_max - seats_occupied AS free_seats,
         CASE WHEN seats_occupied >= seats_max THEN 'Full'
              ELSE 'Open'
         END AS status
  INTO TABLE @DATA(seats).`],
    ["t", ["Join","Keeps"], [["<code>INNER JOIN</code>","Only rows with a match on both sides"],["<code>LEFT OUTER JOIN</code>","All left rows, with blanks where the right has no match"]]],
    ["p", "<b>Change data</b> in your own table, here called <code>zstudent</code>:"],
    ["c", `INSERT zstudent FROM @( VALUE #( id = 1 name = 'Asha' marks = 82 ) ).
UPDATE zstudent SET marks = 90 WHERE id = 1.
MODIFY zstudent FROM @( VALUE #( id = 1 name = 'Asha' marks = 95 ) ).  " insert or update
DELETE FROM zstudent WHERE id = 1.`],
    ["w", "<code>UPDATE</code> or <code>DELETE FROM</code> without <code>WHERE</code> affects every row. In RAP applications, change data through the business object, not directly."]
  ] },
  { id: "classes", icon: 'puzzle', t: "Classes and exceptions", d: "Classes, interfaces, exceptions, unit tests", b: [
    ["h", "A complete class"],
    ["c", `CLASS zcl_account DEFINITION PUBLIC CREATE PUBLIC.
  PUBLIC SECTION.
    INTERFACES zif_printable.
    CLASS-DATA count TYPE i READ-ONLY.            " shared by all objects
    METHODS constructor IMPORTING owner TYPE string.
    METHODS deposit     IMPORTING amount TYPE i.
    METHODS withdraw    IMPORTING amount TYPE i
                        RAISING   zcx_low_balance.
  PROTECTED SECTION.
    DATA balance TYPE i.                          " subclasses can use it
  PRIVATE SECTION.
    DATA owner TYPE string.                       " only this class
ENDCLASS.

CLASS zcl_account IMPLEMENTATION.
  METHOD constructor.
    me->owner = owner.                            " me = this object
    count = count + 1.
  ENDMETHOD.

  METHOD deposit.
    balance = balance + amount.
  ENDMETHOD.

  METHOD withdraw.
    IF amount > balance.
      RAISE EXCEPTION NEW zcx_low_balance( ).
    ENDIF.
    balance = balance - amount.
  ENDMETHOD.

  METHOD zif_printable~get_text.
    text = |{ owner }: { balance }|.
  ENDMETHOD.
ENDCLASS.`],
    ["h", "Interface, subclass and exception class"],
    ["c", `INTERFACE zif_printable PUBLIC.
  METHODS get_text RETURNING VALUE(text) TYPE string.
ENDINTERFACE.

CLASS zcl_savings DEFINITION PUBLIC INHERITING FROM zcl_account CREATE PUBLIC.
  PUBLIC SECTION.
    METHODS deposit REDEFINITION.
ENDCLASS.

CLASS zcl_savings IMPLEMENTATION.
  METHOD deposit.
    super->deposit( amount ).                     " run the parent version first
    balance = balance + 10.
  ENDMETHOD.
ENDCLASS.

CLASS zcx_low_balance DEFINITION PUBLIC INHERITING FROM cx_static_check FINAL CREATE PUBLIC.
ENDCLASS.
CLASS zcx_low_balance IMPLEMENTATION.
ENDCLASS.`],
    ["h", "Use them"],
    ["c", `DATA account TYPE REF TO zcl_account.
account = NEW zcl_savings( owner = \`Asha\` ).      " parent variable, child object
account->deposit( 100 ).

TRY.
    account->withdraw( 500 ).
  CATCH zcx_low_balance INTO DATA(error).
    out->write( \`Not enough money\` ).
ENDTRY.

DATA printable TYPE REF TO zif_printable.
printable = account.
out->write( printable->get_text( ) ).             " Asha: 110
out->write( |{ zcl_account=>count } account(s)| ).`],
    ["t", ["Symbol","Use","Example"], [["<code>-&gt;</code>","Object member","<code>account-&gt;deposit( 100 )</code>"],["<code>=&gt;</code>","Class member","<code>zcl_account=&gt;count</code>"],["<code>~</code>","Interface member in a class, or a table column in a join","<code>zif_printable~get_text</code>"],["<code>-</code>","Column of a row","<code>student-marks</code>"]]],
    ["t", ["Parameter","Meaning"], [["<code>IMPORTING</code>","The method receives it"],["<code>RETURNING VALUE( )</code>","One result, usable inside expressions"],["<code>EXPORTING</code>","One or more results"],["<code>CHANGING</code>","Received, changed and sent back"],["<code>RAISING</code>","Exceptions the caller may get"]]],
    ["t", ["Exception parent","When to use"], [["<code>cx_static_check</code>","The caller must handle or declare it"],["<code>cx_dynamic_check</code>","The caller could have prevented it, such as dividing by zero"],["<code>cx_no_check</code>","It can happen almost anywhere"]]],
    ["h", "Unit test"],
    ["c", `CLASS ltc_account DEFINITION FINAL FOR TESTING
  DURATION SHORT RISK LEVEL HARMLESS.
  PRIVATE SECTION.
    METHODS deposit_adds_money FOR TESTING.
ENDCLASS.

CLASS ltc_account IMPLEMENTATION.
  METHOD deposit_adds_money.
    DATA(account) = NEW zcl_account( owner = \`Asha\` ).
    account->deposit( 100 ).
    cl_abap_unit_assert=>assert_equals( act = account->zif_printable~get_text( )
                                        exp = \`Asha: 100\` ).
  ENDMETHOD.
ENDCLASS.`]
  ] },
  { id: "cds-rap", icon: 'layers', t: "CDS views and RAP", d: "CDS view entities, behaviour, services", b: [
    ["h", "CDS view entity"],
    ["c", `@AccessControl.authorizationCheck: #NOT_REQUIRED
@EndUserText.label: 'Flights with airline'
define view entity ZR_Flight
  with parameters
    p_from : abap.dats
  as select from /dmo/flight
  association [1..1] to /dmo/carrier as _Carrier
    on $projection.CarrierId = _Carrier.carrier_id
{
  key carrier_id                 as CarrierId,
  key connection_id              as ConnectionId,
  key flight_date                as FlightDate,
      @Semantics.amount.currencyCode: 'Currency'
      price                      as Price,
      currency_code              as Currency,
      seats_max - seats_occupied as FreeSeats,
      case when seats_occupied >= seats_max then 'Full'
           else 'Open'
      end                        as Status,
      _Carrier
}
where flight_date >= $parameters.p_from`],
    ["p", "Read it from ABAP. <code>\\_Carrier-name</code> follows the association to the airline:"],
    ["c", `SELECT FROM ZR_Flight( p_from = '20260101' )
  FIELDS CarrierId, FlightDate, FreeSeats, \\_Carrier-name AS AirlineName
  INTO TABLE @DATA(flights).`],
    ["p", "<b>Association or join?</b> A join always runs. An association runs only when someone uses its fields."],
    ["h", "RAP in order"],
    ["o", ["Database table","Root CDS view entity (<code>define root view entity</code>)","Behavior definition: what users can do","Behavior class: your logic","Projection view and projection behavior","Service definition: what to expose","Service binding: publish as OData V4 and open the preview"]],
    ["h", "Behavior definition"],
    ["c", `managed implementation in class zbp_r_student unique;
strict ( 2 );

define behavior for ZR_Student alias Student
persistent table zstudent
lock master
authorization master ( global )
{
  create;
  update;
  delete;

  field ( numbering : managed, readonly ) StudentUuid;
  field ( mandatory ) Name;

  determination setStatus on modify { create; }
  validation checkMarks on save { create; field Marks; }

  mapping for zstudent corresponding
  {
    StudentUuid = student_uuid;
  }
}`],
    ["t", ["Part","Purpose","Example"], [["Determination","Fills or changes a value automatically","Set status to New"],["Validation","Checks data and can stop the save","Marks must be 0 to 100"],["Action","A button that does something","Mark as passed"]]],
    ["h", "Behavior logic"],
    ["c", `METHOD setStatus.
  MODIFY ENTITIES OF zr_student IN LOCAL MODE
    ENTITY student
    UPDATE FIELDS ( status )
    WITH VALUE #( FOR key IN keys ( %tky   = key-%tky
                                    status = 'N' ) ).
ENDMETHOD.

METHOD checkMarks.
  READ ENTITIES OF zr_student IN LOCAL MODE
    ENTITY student
    FIELDS ( marks ) WITH CORRESPONDING #( keys )
    RESULT DATA(students).

  LOOP AT students INTO DATA(student) WHERE marks < 0 OR marks > 100.
    APPEND VALUE #( %tky = student-%tky ) TO failed-student.
    APPEND VALUE #( %tky           = student-%tky
                    %element-marks = if_abap_behv=>mk-on
                    %msg           = new_message_with_text(
                      severity = if_abap_behv_message=>severity-error
                      text     = 'Marks must be 0 to 100' )
                  ) TO reported-student.
  ENDLOOP.
ENDMETHOD.`],
    ["p", "<code>failed</code> stops the save, and <code>reported</code> shows the message to the user."]
  ] },
  { id: "eclipse", icon: 'wrench', t: "Eclipse and mistakes", d: "Shortcuts, common mistakes, old and modern syntax", b: [
    ["h", "Eclipse shortcuts"],
    ["t", ["Keys","Action"], [["Ctrl+Space","Suggest code"],["Ctrl+1","Quick fix"],["Ctrl+F2","Check syntax"],["Ctrl+F3","Activate"],["F9","Run the class in the console"],["Shift+F1","Format code"],["F1","ABAP help for the word at the cursor"],["F2","Details of a variable, table or method"],["F3","Go to the definition"],["Ctrl+Shift+A","Open any object by name"],["Ctrl+Shift+G","Where is this used?"],["Ctrl+7","Comment or uncomment"]]],
    ["p", "<b>Debugging:</b> double-click the left margin to set a breakpoint, then run. F5 steps into a method, F6 goes to the next line, F7 leaves the method, and F8 continues."],
    ["h", "Common mistakes"],
    ["t", ["Mistake","Correct"], [["No full stop at the end","<code>marks = 82.</code>"],["<code>a=b+c</code>","<code>a = b + c</code>"],["<code>VALUE #(id = 1)</code>","<code>VALUE #( id = 1 )</code>"],["<code>IF a == b.</code>","<code>IF a = b.</code>"],["<code>WHERE id = my_id</code> in SQL","<code>WHERE id = @my_id</code>"],["<code>SELECT</code> inside a <code>LOOP</code>","One <code>SELECT</code> with a join"],["Changing the <code>INTO DATA(row)</code> copy","Use <code>ASSIGNING FIELD-SYMBOL(&lt;row&gt;)</code>"],["Forgetting to activate before running","Ctrl+F3, then F9"]]],
    ["h", "Old syntax you may see"],
    ["t", ["Old","Modern"], [["<code>WRITE 'Hello'.</code>","<code>out-&gt;write( 'Hello' ).</code>"],["<code>CREATE OBJECT obj.</code>","<code>obj = NEW #( ).</code>"],["<code>CALL METHOD obj-&gt;run.</code>","<code>obj-&gt;run( ).</code>"],["<code>CONCATENATE a b INTO c.</code>","<code>c = a &amp;&amp; b.</code>"],["<code>MOVE a TO b.</code>","<code>b = a.</code>"],["<code>SELECT * FROM t INTO TABLE itab.</code>","<code>SELECT FROM t FIELDS a, b INTO TABLE @itab.</code>"],["<code>define view</code>","<code>define view entity</code>"],["<code>REPORT</code> with a selection screen","Class with <code>if_oo_adt_classrun</code>, or a Fiori app through RAP"]]],
    ["p", "<code>WRITE</code> lists, <code>REPORT</code> programs and selection screens are not available in ABAP Cloud, so students should not use them in the exam."]
  ] }
];
