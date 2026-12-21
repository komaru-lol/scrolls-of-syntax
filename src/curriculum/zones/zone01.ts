import type { Zone } from '../types';

export const zone01: Zone = {
  id: 'zone-01',
  chapter: 'Chapter 1',
  chapterTitle: 'C++ Basics',
  codename: 'Signal Bay',
  summary:
    'Statements, functions, variables, initialization, input and output, naming, and your first encounter with the compiler as a collaborator.',
  story:
    'Signal Bay is where ARCHON once listened to the stars. The consoles are dark and the scrolls here are the most fundamental of all — without them, nothing else on the ship can be rebuilt.',
  badge: {
    id: 'badge-signal-keeper',
    name: 'Signal Keeper',
    glyph: '📡',
    description: 'Mastered statements, variables, initialization and console I/O.',
  },
  crystals: 25,
  missions: [
    {
      id: 'z01-m1',
      title: 'Statements and Structure',
      lesson: '1.1 — Statements and the structure of a program',
      kind: 'concept',
      xp: 50,
      tagline: 'Every scroll is written one statement at a time.',
      briefing: `A **statement** is the smallest complete instruction in C++. Most statements end with a semicolon:

\`\`\`cpp
int drift { 42 };            // a declaration statement
std::cout << drift << '\\n';  // an expression statement
return 0;                    // a jump statement
\`\`\`

Statements live inside **functions**, and a function is a named sequence of statements. Every program has one called \`main\` — execution starts at its first statement and proceeds downward.

\`\`\`cpp
#include <iostream>   // preprocessor directive — NO semicolon

int main()            // function header
{                     // function body begins
    std::cout << "Signal Bay\\n";
    return 0;
}                     // function body ends
\`\`\`

### Three things beginners mix up

1. **\`#include\` takes no semicolon.** It is handled by the *preprocessor* before the compiler proper ever runs.
2. **Braces \`{}\` define a block**, not a statement. No semicolon after a function's closing brace.
3. **Whitespace is free.** The compiler does not care about indentation or blank lines — but the next human to read your code does.

### Comments

\`\`\`cpp
// a single-line comment, to the end of the line

/* a multi-line comment
   spanning several lines */
\`\`\`

Comments are stripped before compiling. Use them to explain *why*, not *what* — the code already says what.`,
      objectives: [
        'Identify statements, functions and blocks',
        'Know where semicolons do and do not belong',
      ],
      questions: [
        {
          id: 'z01-m1-q1',
          kind: 'choice',
          prompt: 'Which line is written correctly?',
          options: [
            '#include <iostream>;',
            '#include <iostream>',
            'include <iostream>',
            '#include "iostream";',
          ],
          answerIndex: 1,
          explanation:
            'Preprocessor directives begin with `#` and take no semicolon. Angle brackets are used for the standard library; double quotes are for your own project headers.',
        },
        {
          id: 'z01-m1-q2',
          kind: 'choice',
          prompt: 'Where does execution of a C++ program begin?',
          options: [
            'At the first line of the file',
            'At the first `#include`',
            'At the first statement inside `main`',
            'At whichever function is defined first',
          ],
          answerIndex: 2,
          explanation:
            'Regardless of where `main` sits in the file, the program starts at its first statement. Functions defined above it are not run until something calls them.',
        },
        {
          id: 'z01-m1-q3',
          kind: 'multi',
          prompt: 'Select every statement that is true about comments. (Choose all that apply.)',
          options: [
            '`//` comments run to the end of the line',
            'Comments are removed before compilation',
            'Comments slow the program down slightly',
            '`/* */` comments can span multiple lines',
          ],
          answerIndices: [0, 1, 3],
          explanation:
            'Comments exist only in the source text — the compiler strips them, so they have exactly zero runtime cost. Write as many as the reader needs.',
        },
      ],
    },
    {
      id: 'z01-m2',
      title: 'Objects and Variables',
      lesson: '1.3 — Introduction to objects and variables',
      kind: 'concept',
      xp: 55,
      tagline: 'Give a piece of memory a name, and it becomes yours.',
      briefing: `Your program's data lives in RAM. An **object** is a region of storage with a type; a **variable** is an object with a name.

You bring one into existence with a **definition**:

\`\`\`cpp
int coreTemp;   // defines a variable named coreTemp, of type int
\`\`\`

That line asks the compiler for enough memory to hold an \`int\` and lets you refer to it as \`coreTemp\`.

You can define several at once, but **don't**:

\`\`\`cpp
int a, b, c;        // legal, but harder to read and easy to get wrong
int a;              // prefer one definition per line
int b;
int c;
\`\`\`

### Assignment

\`=\` copies a value into an existing variable:

\`\`\`cpp
int coreTemp;
coreTemp = 91;      // assignment
coreTemp = 93;      // the old value is simply gone
\`\`\`

A variable holds exactly one value at a time. Assigning a new one overwrites the old.

### The danger

\`\`\`cpp
int coreTemp;                      // no value given!
std::cout << coreTemp << '\\n';     // undefined behaviour
\`\`\`

An **uninitialized** variable contains whatever bits happened to be at that address. Reading it is *undefined behaviour* — the program may print garbage, print zero, or do something far stranger. The next mission is the fix.`,
      objectives: [
        'Define variables and assign to them',
        'Recognise why reading an uninitialized variable is a bug',
      ],
      questions: [
        {
          id: 'z01-m2-q1',
          kind: 'choice',
          prompt: 'What does `int shields;` do?',
          options: [
            'Creates `shields` and sets it to 0',
            'Creates `shields` with no defined value in it',
            'Declares that `shields` exists elsewhere',
            'Nothing until `shields` is assigned',
          ],
          answerIndex: 1,
          explanation:
            'It allocates storage for an `int` but puts nothing meaningful in it. Local variables are *not* zeroed for you. Reading `shields` before assigning is undefined behaviour.',
        },
        {
          id: 'z01-m2-q2',
          kind: 'choice',
          prompt: 'After these lines, what does `power` hold?\n',
          code: 'int power;\npower = 10;\npower = 25;',
          options: ['10', '25', '35', 'Undefined — it was assigned twice'],
          answerIndex: 1,
          explanation:
            'Assignment replaces. `power` holds 25; the 10 is gone without trace. A variable is one box, not a list.',
        },
        {
          id: 'z01-m2-q3',
          kind: 'fill',
          prompt: 'The term for a named region of storage with a type is a ______.',
          accepted: ['variable'],
          explanation:
            'An *object* is storage with a type; a *variable* is an object that has a name. In C++ "object" does not imply "class instance" — an `int` is an object too.',
        },
      ],
    },
    {
      id: 'z01-m3',
      title: 'Initialization Forms',
      lesson: '1.4 — Variable assignment and initialization',
      kind: 'code',
      xp: 90,
      tagline: 'Fill the box the moment you make it.',
      briefing: `**Initialization** gives a variable a value *as it is created*. **Assignment** changes it afterwards. Prefer initialization — it is one step instead of two, and it removes any window in which the variable holds garbage.

Modern C++ gives you several forms:

\`\`\`cpp
int a;             // default-initialization — value is indeterminate
int b = 5;         // copy-initialization
int c ( 5 );       // direct-initialization
int d { 5 };       // direct-list-initialization  ← prefer this
int e {};          // value-initialization — zero
\`\`\`

### Why braces win

Brace initialization refuses to silently lose data:

\`\`\`cpp
int narrow = 4.9;   // compiles! narrow becomes 4 — the .9 vanishes quietly
int safe { 4.9 };   // ERROR: narrowing conversion — the compiler stops you
\`\`\`

That error is a feature. A conversion that throws away information is nearly always a mistake, and you want to hear about it at compile time.

### Unused variables

\`\`\`cpp
int unusedThing { 7 };   // warning: unused variable
\`\`\`

A warning is the compiler telling you something looks wrong, while still producing a program. Treat warnings as errors you have not fixed yet.

### Your mission

Define three variables using **brace initialization** and print them on one line, separated by single spaces:

- \`reactorId\` — \`int\`, value \`7\`
- \`coreTemp\` — \`int\`, value \`91\`
- \`shields\` — \`int\`, value \`0\`, using **value-initialization** (empty braces)

Expected output:

\`\`\`text
7 91 0
\`\`\``,
      objectives: [
        'Use direct-list-initialization `{ }` and value-initialization `{}`',
        'Print several values on one line with `std::cout`',
      ],
      challenge: {
        starter: `#include <iostream>

int main()
{
    // Define reactorId (7), coreTemp (91) and shields (value-initialized)
    // using brace initialization, then print: 7 91 0
    
    return 0;
}
`,
        solution: `#include <iostream>

int main()
{
    int reactorId { 7 };
    int coreTemp { 91 };
    int shields {};

    std::cout << reactorId << ' ' << coreTemp << ' ' << shields << '\\n';

    return 0;
}
`,
        tests: [
          {
            name: 'Prints the three readings',
            expected: '7 91 0',
            match: 'lines',
            failureHint: 'Separate the values with a single space and end the line with a newline.',
          },
          {
            name: 'One line, single spaces, nothing extra',
            expected: '7 91 0\n',
            match: 'exact',
            failureHint:
              'Exactly one space between the values, one newline at the end, and no other output.',
          },
        ],
        sourceRules: [
          {
            description: 'initializes with braces, not `=`',
            pattern: '(int|auto)\\s+\\w+\\s*\\{',
            mustMatch: true,
            violationMessage:
              'Use brace initialization: `int reactorId { 7 };`. This mission is specifically about the `{ }` form.',
          },
          {
            description: 'value-initializes shields with empty braces',
            pattern: 'shields\\s*\\{\\s*\\}',
            mustMatch: true,
            violationMessage:
              'Value-initialize `shields` with empty braces — `int shields {};` — which zero-initializes it.',
          },
        ],
        hints: [
          'Brace initialization looks like `int name { value };`.',
          'Empty braces value-initialize: `int shields {};` gives 0.',
          "Chain output with `<<`: `std::cout << a << ' ' << b << ' ' << c << '\\n';`",
        ],
      },
    },
    {
      id: 'z01-m4',
      title: 'Streams In and Out',
      lesson: '1.5 / 1.6 — iostream: cout, cin and endl',
      kind: 'code',
      xp: 95,
      tagline: 'Let the crew talk back.',
      briefing: `\`<iostream>\` gives you three streams worth knowing now:

| Stream | Direction | Use |
| --- | --- | --- |
| \`std::cout\` | out | normal output |
| \`std::cin\` | in | keyboard input |
| \`std::cerr\` | out | error messages |

### Output

\`\`\`cpp
std::cout << "Core at " << coreTemp << " degrees\\n";
\`\`\`

\`<<\` is the **insertion operator**, and it chains: each one returns the stream so the next can use it.

### \`'\\n'\` vs \`std::endl\`

Both end a line. \`std::endl\` *also* flushes the stream, which costs time. Prefer \`'\\n'\`:

\`\`\`cpp
std::cout << "fast\\n";          // newline only
std::cout << "slow" << std::endl;  // newline + flush
\`\`\`

### Input

\`>>\` is the **extraction operator**:

\`\`\`cpp
int pods {};
std::cout << "How many pods? ";
std::cin >> pods;
\`\`\`

\`std::cin >> pods\` skips leading whitespace, reads as many characters as can form an \`int\`, and stops at the first one that cannot. It chains too:

\`\`\`cpp
int a {};
int b {};
std::cin >> a >> b;   // reads two numbers, whitespace or newline separated
\`\`\`

### Your mission

Read **two integers** from input — a pod count and the crew per pod — and report the total:

\`\`\`text
Input:  4 6
Output: Total crew: 24
\`\`\`

Do not print a prompt: the grader compares your output exactly.`,
      objectives: [
        'Read values with `std::cin >>`',
        'Combine text and values in one `std::cout` chain',
      ],
      challenge: {
        starter: `#include <iostream>

int main()
{
    // Read two integers: pods and crewPerPod.
    // Print: Total crew: <pods * crewPerPod>
    
    return 0;
}
`,
        solution: `#include <iostream>

int main()
{
    int pods {};
    int crewPerPod {};
    std::cin >> pods >> crewPerPod;

    std::cout << "Total crew: " << pods * crewPerPod << '\\n';

    return 0;
}
`,
        tests: [
          { name: '4 pods of 6', stdin: '4 6', expected: 'Total crew: 24', match: 'lines' },
          { name: '0 pods', stdin: '0 9', expected: 'Total crew: 0', match: 'lines' },
          { name: 'Large crew', stdin: '12 25', expected: 'Total crew: 300', match: 'lines' },
        ],
        sourceRules: [
          {
            description: 'reads input with std::cin',
            pattern: 'std\\s*::\\s*cin',
            mustMatch: true,
            violationMessage:
              'Read the numbers with `std::cin >> …` rather than hard-coding them — the grader runs your program with several different inputs.',
          },
        ],
        hints: [
          'Define two `int` variables first, value-initialized with `{}`.',
          'You can read both in one statement: `std::cin >> pods >> crewPerPod;`.',
          'Print with `std::cout << "Total crew: " << pods * crewPerPod << \'\\n\';`',
        ],
      },
    },
    {
      id: 'z01-m5',
      title: 'Functions and Return Values',
      lesson: '1.7 / 2.1 — Functions and return values',
      kind: 'code',
      xp: 100,
      tagline: 'A scroll you can call by name.',
      briefing: `A **function** is a reusable, named block of statements. You already use one: \`main\`.

\`\`\`cpp
int doubleIt(int value)   // return type, name, parameter list
{
    return value * 2;     // hand a value back to the caller
}
\`\`\`

- The **return type** says what kind of value comes back. \`void\` means "nothing".
- **Parameters** are variables initialized from the **arguments** the caller passes.
- \`return\` immediately ends the function and sends a value back.

\`\`\`cpp
int main()
{
    std::cout << doubleIt(21) << '\\n';   // prints 42
    return 0;
}
\`\`\`

### Definition order matters

The compiler reads top to bottom. Calling \`doubleIt\` before it has seen it is an error — unless you give it a **forward declaration** first (next deck covers this properly):

\`\`\`cpp
int doubleIt(int value);   // declaration: "this exists, here's its shape"
\`\`\`

### \`main\` is special

Only \`main\` may omit its \`return\`; if it reaches the end, \`return 0;\` is implied. Write it anyway — it is clearer.

### Your mission

Write a function \`int celsiusToKelvin(int celsius)\` that converts a temperature by adding 273, then use it in \`main\` to read one integer and print:

\`\`\`text
Input:  27
Output: 300 K
\`\`\``,
      objectives: [
        'Define a function with a parameter and a return value',
        'Call your own function from `main`',
      ],
      challenge: {
        starter: `#include <iostream>

// Define celsiusToKelvin here, above main.


int main()
{
    int celsius {};
    std::cin >> celsius;

    // Print: <kelvin> K
    
    return 0;
}
`,
        solution: `#include <iostream>

int celsiusToKelvin(int celsius)
{
    return celsius + 273;
}

int main()
{
    int celsius {};
    std::cin >> celsius;

    std::cout << celsiusToKelvin(celsius) << " K\\n";

    return 0;
}
`,
        tests: [
          { name: 'Room temperature', stdin: '27', expected: '300 K', match: 'lines' },
          { name: 'Absolute-ish zero', stdin: '-273', expected: '0 K', match: 'lines' },
          { name: 'Freezing', stdin: '0', expected: '273 K', match: 'lines' },
        ],
        sourceRules: [
          {
            description: 'defines a function named celsiusToKelvin',
            pattern: 'int\\s+celsiusToKelvin\\s*\\(',
            mustMatch: true,
            violationMessage:
              'Define a function with exactly this signature: `int celsiusToKelvin(int celsius)`.',
          },
          {
            description: 'calls the function from main',
            pattern: 'celsiusToKelvin\\s*\\([^)]*\\)\\s*(;|<<|\\))',
            mustMatch: true,
            violationMessage:
              'Call `celsiusToKelvin(...)` in `main` rather than repeating the arithmetic inline.',
          },
        ],
        hints: [
          'A function that takes an `int` and returns an `int` starts: `int celsiusToKelvin(int celsius)`.',
          'Inside it, `return celsius + 273;`.',
          'In `main`: `std::cout << celsiusToKelvin(celsius) << " K\\n";`',
        ],
      },
    },
    {
      id: 'z01-m6',
      title: 'Naming the Scrolls',
      lesson: '1.7 — Keywords and naming identifiers',
      kind: 'concept',
      xp: 50,
      tagline: 'A name is documentation that cannot go stale.',
      briefing: `An **identifier** is a name you choose. The rules are strict:

- Letters, digits and underscores only; **no** spaces or punctuation.
- Must not start with a digit.
- Must not be a **keyword** (\`int\`, \`return\`, \`class\`, \`if\`, \`while\`, …) — there are about 90.
- Case matters: \`coreTemp\` and \`coretemp\` are two different names.

### Conventions, not rules

- Start variable and function names with a **lowercase** letter. Types you define start uppercase.
- **Do not** begin an identifier with an underscore — those are reserved for the implementation.
- Pick a style and hold it: \`coreTemp\` (camelCase) or \`core_temp\` (snake_case), not both.

### Length should match scope

A loop counter living for three lines can be \`i\`. A variable that threads through fifty lines deserves \`remainingFuelKilograms\`. The further a name travels, the more it must explain itself.

\`\`\`cpp
int d {};    // elapsed what? days? distance? drift?
int elapsedDays {};  // no comment needed
\`\`\``,
      objectives: ['Apply C++ identifier rules', 'Choose names whose length matches their scope'],
      questions: [
        {
          id: 'z01-m6-q1',
          kind: 'choice',
          prompt: 'Which of these is NOT a legal C++ identifier?',
          options: ['_core2', 'core_2', '2core', 'Core2'],
          answerIndex: 2,
          explanation:
            '`2core` starts with a digit, which is illegal. `_core2` is legal but a bad idea — leading underscores are reserved for the standard library and compiler.',
        },
        {
          id: 'z01-m6-q2',
          kind: 'choice',
          prompt: 'Why will `int class { 3 };` not compile?',
          options: [
            '`class` is a keyword',
            'Identifiers cannot be five letters long',
            '`class` needs a capital letter',
            'It would compile — `class` is fine as a variable name',
          ],
          answerIndex: 0,
          explanation:
            'Keywords are reserved for the language. Try to use one as a name and the compiler reports a syntax error, which can look baffling until you spot the keyword.',
        },
        {
          id: 'z01-m6-q3',
          kind: 'choice',
          prompt: 'A variable used across 60 lines of a function should be named…',
          options: [
            'as briefly as possible, like `x`',
            'descriptively, like `remainingFuelKilograms`',
            'in ALL_CAPS to stand out',
            'with a type prefix, like `iFuel`',
          ],
          answerIndex: 1,
          explanation:
            'Name length should scale with the distance between definition and use. `i` is fine in a three-line loop and awful across sixty lines. (Hungarian prefixes like `iFuel` are long out of fashion — the type is right there in the definition.)',
        },
      ],
    },
    {
      id: 'z01-m7',
      title: 'Expressions and Side Effects',
      lesson: '1.10 — Introduction to expressions',
      kind: 'concept',
      xp: 55,
      tagline: 'Everything that produces a value is an expression.',
      briefing: `An **expression** is a combination of literals, variables, operators and function calls that computes a value:

\`\`\`cpp
2 + 3                 // value: 5
coreTemp              // value: whatever coreTemp holds
doubleIt(21)          // value: 42
coreTemp = 91         // value: 91 — and a side effect!
\`\`\`

The last one matters. \`=\` produces a value *and* changes something. That change is a **side effect**, and it is why this compiles:

\`\`\`cpp
int a {};
int b {};
a = b = 5;    // b = 5 evaluates to 5, which is then assigned to a
\`\`\`

### Expression statements

Put a semicolon after an expression and it becomes a statement, discarding the value:

\`\`\`cpp
2 + 3;            // legal, computes 5, throws it away — warning-worthy
std::cout << x;   // the value is discarded; the side effect is the point
\`\`\`

### Literals

A **literal** is a value written directly in the source: \`42\`, \`3.14\`, \`'A'\`, \`"text"\`, \`true\`. Unlike a variable, a literal has no name and no address you can take.`,
      objectives: [
        'Tell an expression from a statement',
        'Recognise side effects and why they matter',
      ],
      questions: [
        {
          id: 'z01-m7-q1',
          kind: 'choice',
          prompt: 'What is the value of the expression `drift = 7`?',
          options: ['It has no value', '7', 'true', 'The previous value of drift'],
          answerIndex: 1,
          explanation:
            'Assignment evaluates to the value assigned. That is precisely what makes `a = b = 7;` work, and also what makes `if (x = 5)` a classic bug — it assigns and then tests 5, which is truthy.',
        },
        {
          id: 'z01-m7-q2',
          kind: 'choice',
          prompt: 'Which of these is a *literal*?',
          options: ['coreTemp', '42', 'doubleIt', 'std::cout'],
          answerIndex: 1,
          explanation:
            'A literal is a value written straight into the source. The others are identifiers — names that refer to something.',
        },
        {
          id: 'z01-m7-q3',
          kind: 'choice',
          prompt: 'Why does the compiler warn about the statement `coreTemp + 1;`?',
          options: [
            'The syntax is wrong',
            'It computes a value and then discards it, so it does nothing',
            'Addition on an `int` is undefined',
            '`coreTemp` has not been initialized',
          ],
          answerIndex: 1,
          explanation:
            'The expression has no side effect and its value is thrown away, so the whole statement is dead code. Almost always the author meant `coreTemp = coreTemp + 1;` or `++coreTemp;`.',
        },
      ],
    },
    {
      id: 'z01-m8',
      title: 'Full Diagnostic Report',
      lesson: 'Chapter 1 summary and quiz',
      kind: 'code',
      xp: 120,
      tagline: 'Everything in Signal Bay, in one program.',
      briefing: `Time to put the whole deck together: a function, input, initialization, and formatted output.

### Your mission

Write a program that reads **three integers** — a reactor ID, a core temperature in Celsius, and a shield percentage — then prints a three-line report:

\`\`\`text
Input:
7 91 68

Output:
Reactor 7
Core 364 K
Shields 68%
\`\`\`

Requirements:

- Define and use a function \`int celsiusToKelvin(int celsius)\` (add 273).
- Read all three values with \`std::cin\`.
- Use brace initialization for your variables.

Watch the exact formatting: \`Core 364 K\` has a space before \`K\`, and \`Shields 68%\` has none before \`%\`.`,
      objectives: [
        'Combine functions, input, initialization and output',
        'Produce precisely formatted multi-line output',
      ],
      challenge: {
        starter: `#include <iostream>

int celsiusToKelvin(int celsius)
{
    return celsius + 273;
}

int main()
{
    // Read reactorId, coreTemp (Celsius) and shields, then print the report.
    
    return 0;
}
`,
        solution: `#include <iostream>

int celsiusToKelvin(int celsius)
{
    return celsius + 273;
}

int main()
{
    int reactorId {};
    int coreTemp {};
    int shields {};
    std::cin >> reactorId >> coreTemp >> shields;

    std::cout << "Reactor " << reactorId << '\\n';
    std::cout << "Core " << celsiusToKelvin(coreTemp) << " K\\n";
    std::cout << "Shields " << shields << "%\\n";

    return 0;
}
`,
        tests: [
          {
            name: 'Nominal readings',
            stdin: '7 91 68',
            expected: 'Reactor 7\nCore 364 K\nShields 68%',
            match: 'lines',
          },
          {
            name: 'Cold core, no shields',
            stdin: '1 -273 0',
            expected: 'Reactor 1\nCore 0 K\nShields 0%',
            match: 'lines',
          },
          {
            name: 'Full shields',
            stdin: '42 27 100',
            expected: 'Reactor 42\nCore 300 K\nShields 100%',
            match: 'lines',
          },
        ],
        sourceRules: [
          {
            description: 'uses celsiusToKelvin',
            pattern: 'celsiusToKelvin\\s*\\(\\s*\\w+\\s*\\)',
            mustMatch: true,
            violationMessage: 'Call `celsiusToKelvin(...)` instead of adding 273 inline.',
          },
        ],
        hints: [
          'Read all three in one go: `std::cin >> reactorId >> coreTemp >> shields;`.',
          'Three separate `std::cout` statements are clearer than one giant chain.',
          'Mind the spaces: `"Core "`, then the number, then `" K\\n"`.',
        ],
      },
    },
    {
      id: 'z01-duel',
      title: 'Read It Before You Run It',
      lesson: 'Chapter 1 — prediction duel',
      kind: 'predict',
      xp: 110,
      tagline: 'ARCHON wants to know whether you are reading the code or just hoping.',
      briefing: `There is one habit that separates people who get good at C++ quickly from people who do not, and it is this: **decide what the program will print before you run it.**

It sounds like extra work. It is the opposite. When you run first and read after, a surprising result just gets patched until the output looks right, and whatever you misunderstood stays misunderstood. When you predict first, a surprise is *information* — it tells you precisely which of your beliefs about the language is wrong, while you still remember what you believed.

### How a duel works

You will be shown four short programs. For each one you type the output you expect, and then the real clang in this browser compiles and runs it, and your answer is put next to the truth.

- **Getting one wrong is fine and useful.** The duel pays most of its XP regardless; the bonus is for a clean sweep.
- Leading and trailing spaces are forgiven. The lines themselves are not.
- Every explanation is shown whether you were right or wrong, because being right for the wrong reason is worth catching too.

Read each program line by line. Do not skim.`,
      objectives: [
        'Trace a short program by hand before running it',
        'Tell integer division from floating-point division on sight',
        'Explain why a copy is not a link to the thing it was copied from',
      ],
      duel: {
        opponent: 'ARCHON, running a comprehension check',
        premise: 'Four programs. Say what each one prints before it is allowed to run.',
        rounds: [
          {
            id: 'z01-duel-r1',
            code: `#include <iostream>

int main()
{
    std::cout << 7 / 2 << '\\n';
    std::cout << 7 % 2 << '\\n';

    return 0;
}
`,
            output: '3\n1\n',
            trap: 'Integer division throws the remainder away',
            explanation: `Both operands of \`7 / 2\` are \`int\`, so C++ does **integer** division: the result is an \`int\`, and the fractional part is discarded rather than rounded. 3.5 becomes 3, and 7 / 2 with a *negative* numerator would truncate toward zero as well.

The remainder has not vanished — \`%\` is how you ask for it. \`7 / 2\` and \`7 % 2\` together tell you that 7 is two twos with one left over.`,
            hint: 'Neither operand is a floating-point number. What type can the answer possibly be?',
          },
          {
            id: 'z01-duel-r2',
            code: `#include <iostream>

int main()
{
    std::cout << 7 / 2.0 << '\\n';
    std::cout << 1.0 / 3.0 << '\\n';

    return 0;
}
`,
            output: '3.5\n0.333333\n',
            trap: 'One floating-point operand changes the whole operation',
            explanation: `\`2.0\` is a \`double\`, so the \`int\` 7 is converted to \`double\` before the division and the result is \`3.5\`. A single \`.0\` is the whole difference between this round and the last one.

The second line is the one people get half right. The value is 0.3333… repeating, but \`std::cout\` prints floating-point numbers to **six significant digits** by default, so it comes out as \`0.333333\` — not the full value, and not rounded to fewer digits either.`,
            hint: 'The first line is easy. For the second, ask how many digits `std::cout` shows by default.',
          },
          {
            id: 'z01-duel-r3',
            code: `#include <iostream>

void chargeUp(int cells)
{
    cells = cells + 10;
    std::cout << "inside " << cells << '\\n';
}

int main()
{
    int cells { 5 };
    chargeUp(cells);
    std::cout << "outside " << cells << '\\n';

    return 0;
}
`,
            output: 'inside 15\noutside 5\n',
            trap: 'A parameter is a copy, not the caller\'s variable',
            explanation: `\`chargeUp\` takes its parameter **by value**, which means \`cells\` inside the function is a brand-new variable holding a copy of 5. Assigning to it changes the copy and nothing else, so \`main\`'s \`cells\` is still 5 when the function returns.

The two variables sharing a name makes it feel like they must be connected. They are not — the name inside the function is simply hiding the outer one for the length of the call. Changing the caller's variable needs a reference or a pointer, which is what the Mirror Deck is about.`,
            hint: 'How many variables called `cells` exist while the function is running?',
          },
          {
            id: 'z01-duel-r4',
            code: `#include <iostream>

int main()
{
    int x { 5 };
    int y { x };
    x = 10;

    std::cout << x << ' ' << y << '\\n';

    return 0;
}
`,
            output: '10 5\n',
            trap: 'Initializing from a variable copies its value, once',
            explanation: `\`int y { x };\` reads the value \`x\` has **at that moment** and puts a copy of it into \`y\`. It does not record that \`y\` came from \`x\`, and it does not keep them in step afterwards. Changing \`x\` on the next line leaves \`y\` exactly where it was.

Spreadsheets train the opposite intuition — a cell with \`=A1\` in it does follow A1 around — and that intuition is worth unlearning early. In C++ a variable is a box with a value in it, not a formula pointing at another box.`,
          },
        ],
      },
    },
    {
      id: 'z01-boss',
      title: 'The Mute Relay',
      lesson: 'Chapter 1 — boss fight',
      kind: 'boss',
      xp: 180,
      tagline: 'Signal Bay has one console left alive, and it will not answer you.',
      briefing: `Everything Signal Bay taught you now has to work *together*, under a clock.

A boss fight is two programs, back to back, with no new material in it. If you have been following the zone, you already know every line you need. What is different is the cost of being wrong:

- **Hull integrity.** You start the fight with three points. A failed submission costs one. **So does a hint** — help is still there, it simply is not free.
- **Losing the hull is not losing anything.** Run it to zero and the fight restarts from phase one. Your XP, your badges and every mission you have cleared are untouched. The only thing at stake is the bonus.
- **The clock never fails you.** Finish inside par and you get a time bonus. Go over and you just do not get it.

### What you will be asked for

Phase one is input and output: read three readings from the relay and report them in the exact format ARCHON expects. Phase two adds a function with a return value, because a report nobody can verify is not a report.

Take a breath, re-read the format strings carefully, and engage when you are ready.`,
      objectives: [
        'Read several values from `std::cin` in one statement',
        'Produce output that matches an exact specification',
        'Define a function with parameters and a return value, and call it',
      ],
      boss: {
        name: 'The Mute Relay',
        threat: 'Three readings, one console, and a format it will not negotiate on.',
        hull: 3,
        parSeconds: 420,
        victory:
          'The relay answers. Somewhere four decks up, a speaker crackles and ARCHON hears its own voice for the first time since the fracture.',
        phases: [
          {
            name: 'Carrier wave',
            brief:
              'Read the relay id, the core temperature and the shield level from stdin — in that order — and report all three, one per line.',
            challenge: {
              starter: `#include <iostream>

int main()
{
    // Read three integers from stdin: relay id, core temperature, shield level.
    // Then print, on three lines:
    //   Relay <id> online
    //   Core <temp> C
    //   Shields <shields>%

    return 0;
}
`,
              solution: `#include <iostream>

int main()
{
    int relayId {};
    int coreTemp {};
    int shields {};
    std::cin >> relayId >> coreTemp >> shields;

    std::cout << "Relay " << relayId << " online\\n";
    std::cout << "Core " << coreTemp << " C\\n";
    std::cout << "Shields " << shields << "%\\n";

    return 0;
}
`,
              tests: [
                {
                  name: 'Nominal readings',
                  stdin: '7 91 0',
                  expected: 'Relay 7 online\nCore 91 C\nShields 0%',
                  match: 'lines',
                  failureHint:
                    'Three lines, in the order id / temperature / shields. Mind the capital letters and the % sign.',
                },
                {
                  name: 'A relay under load',
                  stdin: '12 305 64',
                  expected: 'Relay 12 online\nCore 305 C\nShields 64%',
                  match: 'lines',
                  failureHint:
                    'The values come from stdin — nothing in the output should be hard-coded.',
                },
              ],
              sourceRules: [
                {
                  description: 'reads the readings from `std::cin`',
                  pattern: 'std::cin\\s*>>',
                  mustMatch: true,
                  violationMessage:
                    'The readings arrive on stdin. Pull them in with `std::cin >> relayId >> coreTemp >> shields;`.',
                },
              ],
              hints: [
                'One statement can read all three: `std::cin >> relayId >> coreTemp >> shields;`.',
                "End every line with `'\\\\n'` — the grader compares line by line.",
                'The `%` is a plain character in the output, not a format specifier.',
              ],
            },
          },
          {
            name: 'Checksum',
            brief:
              'ARCHON will not trust a report it cannot verify. Add a fourth line carrying a checksum, computed by a function of its own.',
            challenge: {
              starter: `#include <iostream>

int main()
{
    // Keep the three report lines from phase one, then add a fourth:
    //   Checksum <value>
    // where <value> comes from a function
    //   int checksum(int a, int b, int c)
    // returning a + b * 2 + c * 3.

    return 0;
}
`,
              solution: `#include <iostream>

int checksum(int a, int b, int c)
{
    return a + b * 2 + c * 3;
}

int main()
{
    int relayId {};
    int coreTemp {};
    int shields {};
    std::cin >> relayId >> coreTemp >> shields;

    std::cout << "Relay " << relayId << " online\\n";
    std::cout << "Core " << coreTemp << " C\\n";
    std::cout << "Shields " << shields << "%\\n";
    std::cout << "Checksum " << checksum(relayId, coreTemp, shields) << '\\n';

    return 0;
}
`,
              tests: [
                {
                  name: 'Nominal readings, verified',
                  stdin: '7 91 0',
                  expected: 'Relay 7 online\nCore 91 C\nShields 0%\nChecksum 189',
                  match: 'lines',
                  failureHint: '7 + 91 * 2 + 0 * 3 is 189. Multiplication happens before addition.',
                },
                {
                  name: 'A relay under load, verified',
                  stdin: '12 305 64',
                  expected: 'Relay 12 online\nCore 305 C\nShields 64%\nChecksum 814',
                  match: 'lines',
                  failureHint: '12 + 305 * 2 + 64 * 3 is 814.',
                },
              ],
              sourceRules: [
                {
                  description: 'defines a `checksum` function',
                  pattern: 'int\\s+checksum\\s*\\(',
                  mustMatch: true,
                  violationMessage:
                    'Define `int checksum(int a, int b, int c)` above `main`. The point of the phase is the function, not the arithmetic.',
                },
                {
                  description: 'calls `checksum` instead of inlining the sum',
                  pattern: 'checksum\\s*\\(\\s*\\w+\\s*,',
                  mustMatch: true,
                  violationMessage:
                    'Call your function — `checksum(relayId, coreTemp, shields)` — rather than repeating the formula inside `std::cout`.',
                },
              ],
              hints: [
                'A function that gives a value back is declared by its return type: `int checksum(int a, int b, int c)`.',
                'Define it *above* `main`, or `main` will not know the name yet.',
                'You can call it straight inside the output: `std::cout << "Checksum " << checksum(a, b, c) << \'\\\\n\';`',
              ],
            },
          },
        ],
      },
    },
  ],
};
