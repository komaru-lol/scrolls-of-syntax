import type { Zone } from '../types';

export const zone02: Zone = {
  id: 'zone-02',
  chapter: 'Chapter 2',
  chapterTitle: 'Functions and Files',
  codename: 'The Modular Foundry',
  summary:
    'Function parameters and return values, forward declarations, splitting code across files, headers, header guards, namespaces and the preprocessor.',
  story:
    'The Foundry once built ARCHON\'s subsystems in separate moulds and fused them at the end. Its scrolls explain how one program can be assembled from many files — and why the linker is the one doing the assembling.',
  badge: {
    id: 'badge-foundry-smith',
    name: 'Foundry Smith',
    glyph: '⚒',
    description: 'Learned to split a program across functions, headers and files.',
  },
  crystals: 25,
  missions: [
    {
      id: 'z02-m1',
      title: 'Parameters and Arguments',
      lesson: '2.2 / 2.3 — Function parameters and arguments',
      kind: 'code',
      xp: 90,
      tagline: 'Feed the machine, take the output.',
      briefing: `A **parameter** is a variable declared in a function's header. An **argument** is the value the caller supplies. On every call, the arguments initialize the parameters — by **copy**.

\`\`\`cpp
int addPower(int a, int b)   // a and b are parameters
{
    return a + b;
}

addPower(3, 4);              // 3 and 4 are arguments
\`\`\`

Because parameters are copies, changing one inside the function does not touch the caller's variable:

\`\`\`cpp
void tamper(int value) { value = 999; }

int reading { 5 };
tamper(reading);
// reading is still 5
\`\`\`

(The Mirror Deck will show you references, which *can* reach back and change the original.)

### \`void\` functions

A function returning \`void\` hands nothing back. Using its "result" is an error:

\`\`\`cpp
void report() { std::cout << "ok\\n"; }
int x { report() };   // ERROR: void is not a value
\`\`\`

### Returning vs printing

A function that *returns* a value is reusable; one that *prints* is not. Prefer returning and let the caller decide what to do with it.

### Your mission

Write two functions and use both:

- \`int maxOf(int a, int b)\` — returns the larger of the two (equal values: return either).
- \`int clampPercent(int value)\` — returns \`value\` limited to the range 0–100.

\`main\` reads two integers and prints the clamped maximum:

\`\`\`text
Input:  40 150
Output: 100
\`\`\``,
      objectives: [
        'Write functions that take parameters and return values',
        'Compose one function call inside another',
      ],
      challenge: {
        starter: `#include <iostream>

// int maxOf(int a, int b) — return the larger value


// int clampPercent(int value) — limit value to 0..100


int main()
{
    int first {};
    int second {};
    std::cin >> first >> second;

    // Print clampPercent(maxOf(first, second))
    
    return 0;
}
`,
        solution: `#include <iostream>

int maxOf(int a, int b)
{
    if (a > b)
        return a;
    return b;
}

int clampPercent(int value)
{
    if (value < 0)
        return 0;
    if (value > 100)
        return 100;
    return value;
}

int main()
{
    int first {};
    int second {};
    std::cin >> first >> second;

    std::cout << clampPercent(maxOf(first, second)) << '\\n';

    return 0;
}
`,
        tests: [
          { name: 'Clamps above 100', stdin: '40 150', expected: '100', match: 'lines' },
          { name: 'Picks the larger', stdin: '63 12', expected: '63', match: 'lines' },
          { name: 'Clamps below 0', stdin: '-20 -5', expected: '0', match: 'lines' },
          { name: 'Equal values', stdin: '50 50', expected: '50', match: 'lines' },
        ],
        sourceRules: [
          {
            description: 'defines maxOf',
            pattern: 'int\\s+maxOf\\s*\\(\\s*int\\s+\\w+\\s*,\\s*int\\s+\\w+\\s*\\)',
            mustMatch: true,
            violationMessage: 'Define `int maxOf(int a, int b)` exactly as specified.',
          },
          {
            description: 'defines clampPercent',
            pattern: 'int\\s+clampPercent\\s*\\(\\s*int\\s+\\w+\\s*\\)',
            mustMatch: true,
            violationMessage: 'Define `int clampPercent(int value)` exactly as specified.',
          },
        ],
        hints: [
          '`if (a > b) return a;` followed by `return b;` is enough for `maxOf`.',
          'For the clamp, handle the two out-of-range cases first, then return the value unchanged.',
          'Nest the calls: `clampPercent(maxOf(first, second))`.',
        ],
      },
    },
    {
      id: 'z02-m2',
      title: 'Forward Declarations',
      lesson: '2.7 — Forward declarations and definitions',
      kind: 'concept',
      xp: 60,
      tagline: 'Promise now, deliver later.',
      briefing: `The compiler reads a translation unit from top to bottom and must know about a name *before* it is used. So this fails:

\`\`\`cpp
int main()
{
    std::cout << boost(2);   // ERROR: use of undeclared identifier 'boost'
}

int boost(int n) { return n * 10; }
\`\`\`

Two fixes. Move the definition above \`main\` — or write a **forward declaration**, also called a **function prototype**:

\`\`\`cpp
int boost(int n);   // declaration: the shape, no body, ends with ;

int main()
{
    std::cout << boost(2);   // fine — the compiler knows the shape
}

int boost(int n) { return n * 10; }   // definition: the body
\`\`\`

### Declaration vs definition

- A **declaration** introduces a name and its type. It satisfies the *compiler*.
- A **definition** also provides the body or storage. It satisfies the *linker*.
- Every definition is also a declaration.

Declare as often as you like; define exactly once. That is the **One Definition Rule (ODR)**.

### The payoff

Forward declarations let functions in different files call each other, and let two functions call each other at all. They are the reason "undefined symbol" exists as an error category: you promised a definition, and the linker went looking for it.`,
      objectives: [
        'Write a forward declaration',
        'Explain the One Definition Rule and which tool enforces what',
      ],
      questions: [
        {
          id: 'z02-m1-q1',
          kind: 'choice',
          prompt: 'Which of these is a forward declaration?',
          options: [
            'int boost(int n) { return n * 10; }',
            'int boost(int n);',
            '#include "boost.h"',
            'int boost = 10;',
          ],
          answerIndex: 1,
          explanation:
            'A declaration gives the shape — return type, name, parameter types — and ends with a semicolon instead of a body.',
        },
        {
          id: 'z02-m1-q2',
          kind: 'choice',
          prompt:
            'You forward-declare `int boost(int);`, call it, but never define it anywhere. What happens?',
          options: [
            'Compiler error',
            'Linker error',
            'It compiles and links; `boost` returns 0',
            'A crash when `boost` is called',
          ],
          answerIndex: 1,
          explanation:
            'The compiler is satisfied by the declaration. The linker then cannot find the body and reports an undefined symbol. This is exactly the error this game shows you when it audits the linked module.',
        },
        {
          id: 'z02-m1-q3',
          kind: 'choice',
          prompt: 'The One Definition Rule says that in one program…',
          options: [
            'each function may be declared only once',
            'each function may be defined only once',
            'each file may contain only one function',
            'each variable must be initialized exactly once',
          ],
          answerIndex: 1,
          explanation:
            'Declare freely, define once. Breaking the ODR gives "duplicate symbol" errors from the linker — the mirror image of "undefined symbol".',
        },
        {
          id: 'z02-m1-q4',
          kind: 'fill',
          prompt:
            'Complete the forward declaration for a function that takes two `int`s and returns a `double`, named `ratio`:\n\n`double ratio(int a, int b)______`',
          accepted: [';'],
          explanation:
            'A declaration ends with a semicolon where a definition would have `{ … }`. Parameter *names* are optional in a declaration — `double ratio(int, int);` is equally valid.',
        },
      ],
    },
    {
      id: 'z02-m3',
      title: 'Many Files, One Program',
      lesson: '2.8 — Programs with multiple code files',
      kind: 'concept',
      xp: 60,
      tagline: 'The Foundry casts each part in its own mould.',
      briefing: `Real programs are split across many \`.cpp\` files. Each is compiled **independently** into its own object file, and the linker joins them.

\`\`\`cpp
// navigation.cpp
int driftCorrection(int reading) { return reading / 2; }
\`\`\`

\`\`\`cpp
// main.cpp
#include <iostream>

int driftCorrection(int reading);   // forward declaration — essential

int main()
{
    std::cout << driftCorrection(10) << '\\n';
    return 0;
}
\`\`\`

The compiler handling \`main.cpp\` never looks inside \`navigation.cpp\`. Without that declaration it has no idea \`driftCorrection\` exists.

### A translation unit

One \`.cpp\` file, plus everything its \`#include\`s pull in, is a **translation unit**. That is the unit the compiler actually processes.

### Why split at all?

- **Build time** — change one file, recompile one file.
- **Organisation** — related code stays together.
- **Reuse** — the same file can be linked into several programs.

### The two errors you will meet

| Message | Meaning |
| --- | --- |
| \`undefined symbol: f()\` | You declared and called it, but no definition was linked in. |
| \`duplicate symbol: f()\` | Two files each defined it. |

*(The archive terminal compiles a single file, so you will write forward declarations in the same file — the mechanism is identical.)*`,
      objectives: [
        'Explain what a translation unit is',
        'Diagnose undefined vs duplicate symbol errors',
      ],
      questions: [
        {
          id: 'z02-m3-q1',
          kind: 'choice',
          prompt: 'Why does `main.cpp` need a declaration for a function defined in `engine.cpp`?',
          options: [
            'Because the linker runs before the compiler',
            'Because each .cpp file is compiled on its own and cannot see the others',
            'Because functions are private to their file by default',
            'It does not — the compiler scans every file in the project',
          ],
          answerIndex: 1,
          explanation:
            'Separate compilation is the whole point: each translation unit is processed in isolation. The declaration is how you tell this unit about code living in another.',
        },
        {
          id: 'z02-m3-q2',
          kind: 'choice',
          prompt: 'A translation unit is…',
          options: [
            'the whole project',
            'one .cpp file plus everything it includes',
            'one function',
            'the linker output',
          ],
          answerIndex: 1,
          explanation:
            'After the preprocessor has pasted in every `#include`, what remains is one self-contained translation unit — and that is what the compiler compiles.',
        },
        {
          id: 'z02-m3-q3',
          kind: 'choice',
          prompt: 'Two .cpp files both define `int helper() { return 1; }`. What goes wrong?',
          options: [
            'Nothing — the duplicate is ignored',
            'A compiler error in the second file',
            'A linker error: duplicate symbol',
            'A runtime crash',
          ],
          answerIndex: 2,
          explanation:
            'Each file compiles fine on its own; the collision only becomes visible when the linker tries to merge them. That is an ODR violation.',
        },
      ],
    },
    {
      id: 'z02-m4',
      title: 'Namespaces',
      lesson: '2.9 — Naming collisions and namespaces',
      kind: 'concept',
      xp: 55,
      tagline: 'Two scrolls may share a name if they live in different halls.',
      briefing: `When two pieces of code use the same name, the linker reports a collision. **Namespaces** prevent that by giving names a region to live in.

\`\`\`cpp
namespace navigation
{
    int drift() { return 1; }
}

namespace sensors
{
    int drift() { return 2; }
}

navigation::drift();   // 1
sensors::drift();      // 2
\`\`\`

\`::\` is the **scope resolution operator**.

### The \`std\` namespace

Everything in the standard library lives in \`std\`: \`std::cout\`, \`std::string\`, \`std::vector\`.

### Why not \`using namespace std;\`

\`\`\`cpp
using namespace std;   // dumps every std name into the global scope
cout << "shorter!\\n";
\`\`\`

It saves five characters and costs you safety. The standard library contains thousands of names — \`count\`, \`data\`, \`size\`, \`left\`, \`end\`, \`distance\`. Any one can silently collide with yours, and the resulting error messages are famously unhelpful. Worse, which one the compiler picks can change when you add an \`#include\`.

Write \`std::\` explicitly. It also *documents* where the name comes from, which is worth more than the keystrokes.

### The global namespace

Anything declared outside every namespace is in the **global namespace**. \`::drift()\` names it explicitly.`,
      objectives: [
        'Use `::` to qualify a name',
        'Explain concretely why `using namespace std;` is discouraged',
      ],
      questions: [
        {
          id: 'z02-m4-q1',
          kind: 'choice',
          prompt: 'What does `::` do in `std::cout`?',
          options: [
            'Calls a function named cout',
            'Looks up `cout` inside the namespace `std`',
            'Declares `cout` as a new name',
            'Marks `cout` as a type',
          ],
          answerIndex: 1,
          explanation:
            'The scope resolution operator says "find this name in that scope". `std::cout` means the `cout` belonging to namespace `std`.',
        },
        {
          id: 'z02-m4-q2',
          kind: 'choice',
          prompt: 'The strongest argument against `using namespace std;` is that…',
          options: [
            'it makes the program slower',
            'it can introduce ambiguous or wrongly-resolved names as the code grows',
            'it is not supported by all compilers',
            'it increases the size of the executable',
          ],
          answerIndex: 1,
          explanation:
            'It has no runtime cost at all — the problem is purely one of names. Pulling thousands of identifiers into your scope makes collisions a matter of time, and the failure can appear far from the directive that caused it.',
        },
        {
          id: 'z02-m4-q3',
          kind: 'fill',
          prompt:
            'Given `namespace sensors { int read(); }`, write the call to that function:\n\n`______read();`',
          accepted: ['sensors::', 'sensors ::'],
          explanation:
            'Qualify the name with its namespace and `::`. Without the prefix the compiler looks in the current and global scopes, finds nothing, and reports an undeclared identifier.',
        },
      ],
    },
    {
      id: 'z02-m5',
      title: 'The Preprocessor',
      lesson: '2.10 — Introduction to the preprocessor',
      kind: 'concept',
      xp: 55,
      tagline: 'A blunt instrument that runs before the compiler wakes up.',
      briefing: `Before the compiler sees anything, the **preprocessor** performs pure text substitution on your file. It understands **directives** — lines starting with \`#\` — and nothing else about C++.

### \`#include\`

Replaced by the entire contents of the named file. That is all it does.

\`\`\`cpp
#include <iostream>   // standard library — angle brackets
#include "engine.h"   // your own header — quotes
\`\`\`

### \`#define\`

Creates a macro, then replaces every later occurrence of its name:

\`\`\`cpp
#define MAX_PODS 12
int pods { MAX_PODS };   // becomes: int pods { 12 };
\`\`\`

**Do not use \`#define\` for constants in modern C++.** It ignores scope and types entirely. Use \`constexpr\` instead — the Immutable Archive covers it:

\`\`\`cpp
constexpr int maxPods { 12 };   // typed, scoped, visible to the debugger
\`\`\`

### Conditional compilation

\`\`\`cpp
#ifdef DEBUG_BUILD
    std::cout << "diagnostics on\\n";
#endif
\`\`\`

Code inside a false branch is deleted before compilation — it does not even have to be valid.

### Scope of a macro

A macro is active from its \`#define\` to the end of that file. It does not respect functions, blocks or namespaces, which is precisely why macros are a last resort.`,
      objectives: [
        'Describe what the preprocessor does and when',
        'Prefer `constexpr` over `#define` for constants',
      ],
      questions: [
        {
          id: 'z02-m5-q1',
          kind: 'choice',
          prompt: 'What does `#include <iostream>` do, mechanically?',
          options: [
            'Links the iostream library into the program',
            'Pastes the contents of the iostream header into your file',
            'Imports the std namespace',
            'Tells the compiler to enable console output',
          ],
          answerIndex: 1,
          explanation:
            'Pure text substitution — the header\'s declarations end up in your translation unit. The library *code* is attached later, by the linker.',
        },
        {
          id: 'z02-m5-q2',
          kind: 'choice',
          prompt: 'Why prefer `constexpr int maxPods { 12 };` to `#define MAX_PODS 12`?',
          options: [
            'constexpr is faster at runtime',
            'constexpr has a type and obeys scope; a macro has neither',
            'Macros are not supported in C++20',
            'constexpr values can be changed later',
          ],
          answerIndex: 1,
          explanation:
            'Both cost nothing at runtime. The difference is that `constexpr` participates in the language — it has a type, lives in a scope, respects namespaces and shows up in a debugger. A macro is a find-and-replace that cannot be reasoned about.',
        },
        {
          id: 'z02-m5-q3',
          kind: 'choice',
          prompt: 'Code inside an `#ifdef` whose macro is not defined…',
          options: [
            'is compiled but skipped at runtime',
            'is removed before compilation and need not even be valid C++',
            'causes a compiler warning',
            'is compiled into the program but never called',
          ],
          answerIndex: 1,
          explanation:
            'The preprocessor physically removes it. This is how one source file supports several platforms — the branches for other platforms never reach the compiler.',
        },
      ],
    },
    {
      id: 'z02-m6',
      title: 'Headers and Header Guards',
      lesson: '2.11 / 2.12 — Header files and header guards',
      kind: 'concept',
      xp: 65,
      tagline: 'One blueprint, included everywhere, exactly once.',
      briefing: `Writing forward declarations by hand in every file does not scale. Put them in a **header file** (\`.h\`) and include it:

\`\`\`cpp
// engine.h
int driftCorrection(int reading);
int boost(int n);
\`\`\`

\`\`\`cpp
// engine.cpp
#include "engine.h"    // the definitions' own header, so they are checked
int driftCorrection(int reading) { return reading / 2; }
int boost(int n) { return n * 10; }
\`\`\`

\`\`\`cpp
// main.cpp
#include "engine.h"    // now main.cpp knows both functions
\`\`\`

**Rule: headers declare, source files define.** Putting a function *definition* in a header means every file that includes it defines it again — an ODR violation.

### The duplicate-include problem

\`\`\`cpp
// a.h includes common.h
// b.h includes common.h
// main.cpp includes a.h and b.h  →  common.h arrives twice
\`\`\`

Declaring a function twice is harmless; declaring a *type* twice is an error. The fix is a **header guard**:

\`\`\`cpp
#ifndef ENGINE_H
#define ENGINE_H

int driftCorrection(int reading);

#endif
\`\`\`

First include: \`ENGINE_H\` is not defined, so the body is kept and the macro gets defined. Second include: the macro exists, so everything between is removed.

\`#pragma once\` does the same thing in one line. It is not standard, but every mainstream compiler supports it.

### Angle brackets vs quotes

- \`<header>\` — search the system/standard include paths.
- \`"header"\` — search your project directory first.`,
      objectives: [
        'Split declarations into headers and definitions into source files',
        'Write a header guard and explain the mechanism',
      ],
      questions: [
        {
          id: 'z02-m6-q1',
          kind: 'choice',
          prompt: 'What belongs in a header file?',
          options: [
            'Function definitions',
            'Function declarations and type definitions',
            'The `main` function',
            'Anything, as long as there is a header guard',
          ],
          answerIndex: 1,
          explanation:
            'Headers declare; source files define. A header guard stops *double inclusion in one translation unit* — it cannot stop the same definition appearing in several translation units, which is what causes duplicate-symbol errors.',
        },
        {
          id: 'z02-m6-q2',
          kind: 'choice',
          prompt: 'A header guard protects against…',
          options: [
            'the same header being included twice in one translation unit',
            'two source files defining the same function',
            'missing forward declarations',
            'circular function calls',
          ],
          answerIndex: 0,
          explanation:
            'Exactly — it is a per-translation-unit mechanism. Many beginners expect it to prevent duplicate symbols across files; that needs the declare-in-header discipline instead.',
        },
        {
          id: 'z02-m6-q3',
          kind: 'fill',
          prompt:
            'Complete the first line of a classic header guard for `sensors.h`:\n\n`#______ SENSORS_H`',
          accepted: ['ifndef'],
          explanation:
            '`#ifndef SENSORS_H` means "if this macro is *not* defined". The next line defines it, so a second inclusion skips the whole file.',
        },
        {
          id: 'z02-m6-q4',
          kind: 'choice',
          prompt: 'When do you use `#include "engine.h"` rather than `#include <engine.h>`?',
          options: [
            'For headers you wrote yourself',
            'For standard library headers',
            'When the header has a guard',
            'They are interchangeable',
          ],
          answerIndex: 0,
          explanation:
            'Quotes search your project directory first, angle brackets search the system include paths. Use quotes for your own code.',
        },
      ],
    },
    {
      id: 'z02-m7',
      title: 'Assembling the Subsystem',
      lesson: 'Chapter 2 summary and quiz',
      kind: 'code',
      xp: 120,
      tagline: 'Declare up top, define down below — like a real project.',
      briefing: `Headers exist to carry forward declarations between files. The archive terminal compiles one file at a time, so you will arrange that structure *within* the file: declarations at the top, \`main\` in the middle, definitions at the bottom. This is exactly how a header and its \`.cpp\` relate, minus the \`#include\`.

### Your mission

Build a tiny diagnostics subsystem inside a namespace called \`diagnostics\`:

- \`int diagnostics::statusCode(int temperature)\` — returns \`0\` below 100, \`1\` from 100 to 199, \`2\` at 200 or above.
- \`int diagnostics::severityScore(int temperature, int shields)\` — returns \`statusCode(temperature) * 10 + (shields < 50 ? 5 : 0)\`.

Requirements:

- **Forward-declare both functions above \`main\`** and **define them below \`main\`**.
- Keep both inside \`namespace diagnostics\`.

\`main\` reads a temperature and a shield percentage, then prints the severity score.

\`\`\`text
Input:  150 20
Output: 15
\`\`\`

(Status code 1 → 10, shields below 50 → +5.)`,
      objectives: [
        'Use forward declarations so functions can be defined after their caller',
        'Declare and define functions inside a namespace',
      ],
      challenge: {
        starter: `#include <iostream>

namespace diagnostics
{
    // Forward-declare statusCode and severityScore here.
    
}

int main()
{
    int temperature {};
    int shields {};
    std::cin >> temperature >> shields;

    // Print diagnostics::severityScore(temperature, shields)
    
    return 0;
}

namespace diagnostics
{
    // Define both functions here, below main.
    
}
`,
        solution: `#include <iostream>

namespace diagnostics
{
    int statusCode(int temperature);
    int severityScore(int temperature, int shields);
}

int main()
{
    int temperature {};
    int shields {};
    std::cin >> temperature >> shields;

    std::cout << diagnostics::severityScore(temperature, shields) << '\\n';

    return 0;
}

namespace diagnostics
{
    int statusCode(int temperature)
    {
        if (temperature >= 200)
            return 2;
        if (temperature >= 100)
            return 1;
        return 0;
    }

    int severityScore(int temperature, int shields)
    {
        return statusCode(temperature) * 10 + (shields < 50 ? 5 : 0);
    }
}
`,
        tests: [
          { name: 'Hot core, weak shields', stdin: '150 20', expected: '15', match: 'lines' },
          { name: 'Critical core, strong shields', stdin: '250 90', expected: '20', match: 'lines' },
          { name: 'All nominal', stdin: '40 100', expected: '0', match: 'lines' },
          { name: 'Cool core, weak shields', stdin: '99 49', expected: '5', match: 'lines' },
          { name: 'Boundary at 200', stdin: '200 50', expected: '20', match: 'lines' },
        ],
        sourceRules: [
          {
            description: 'forward-declares statusCode before main',
            pattern: 'int\\s+statusCode\\s*\\(\\s*int[^)]*\\)\\s*;',
            mustMatch: true,
            violationMessage:
              'Write a forward declaration `int statusCode(int temperature);` above `main`, and keep the definition below it.',
          },
          {
            description: 'uses the diagnostics namespace',
            pattern: 'namespace\\s+diagnostics',
            mustMatch: true,
            violationMessage: 'Both functions must live inside `namespace diagnostics`.',
          },
          {
            description: 'calls through the namespace',
            pattern: 'diagnostics\\s*::\\s*severityScore',
            mustMatch: true,
            violationMessage:
              'Call it as `diagnostics::severityScore(...)` so the namespace is doing real work.',
          },
        ],
        hints: [
          'A forward declaration is the function header followed by `;` — no body.',
          'Check the highest threshold first: `if (temperature >= 200) return 2;`.',
          '`(shields < 50 ? 5 : 0)` is the conditional operator — it yields 5 when the test is true, otherwise 0.',
        ],
      },
    },
    {
      id: 'z02-boss',
      title: 'The Tangled Assembly',
      lesson: 'Chapter 2 — boss fight',
      kind: 'boss',
      xp: 190,
      tagline: 'The Foundry will build whatever you give it. That is the problem.',
      briefing: `The Foundry does not fail loudly. It builds exactly what you wrote, three times over, and the fault only shows up when one of the three copies drifts out of step with the others.

This fight is about the two tools Chapter 2 gave you for that: a **function**, so a piece of logic exists once, and a **namespace**, so its name cannot collide with anyone else's.

### How the fight works

- Three points of **hull**. A failed submission costs one, and so does a hint.
- Run the hull out and the fight restarts from the top — you lose nothing you had before it, only the bonus.
- Finish inside par for a time bonus. The clock cannot end the fight.

Phase one takes a program that repeats itself and makes it stop. Phase two puts the result behind a namespace and calls it by its qualified name — the form you will be using for the rest of the game.`,
      objectives: [
        'Extract repeated logic into a function with parameters and a return value',
        'Declare a `namespace` and call into it with a qualified name',
        'See why `using namespace` is a habit worth not forming',
      ],
      boss: {
        name: 'The Tangled Assembly',
        threat: 'The same four lines, written three times, drifting apart as you read them.',
        hull: 3,
        parSeconds: 480,
        victory:
          'The Foundry runs one mould instead of three. ARCHON logs the change without comment, which from ARCHON is a compliment.',
        phases: [
          {
            name: 'Cut the duplication',
            brief:
              'Three plates arrive as width/height pairs on stdin. Report each plate\'s mass — and compute it in exactly one place.',
            challenge: {
              starter: `#include <iostream>

int main()
{
    // Three plates arrive on stdin as width height width height width height.
    // A plate's mass is width * height * 3.
    //
    // Print one line per plate:
    //   Plate 1 mass <mass>
    //   Plate 2 mass <mass>
    //   Plate 3 mass <mass>
    //
    // Compute the mass in a function, not three times by hand.

    return 0;
}
`,
              solution: `#include <iostream>

int plateMass(int width, int height)
{
    return width * height * 3;
}

int main()
{
    int width {};
    int height {};

    for (int plate { 1 }; plate <= 3; ++plate)
    {
        std::cin >> width >> height;
        std::cout << "Plate " << plate << " mass " << plateMass(width, height) << '\\n';
    }

    return 0;
}
`,
              tests: [
                {
                  name: 'Three plates off the line',
                  stdin: '2 3 4 5 6 7',
                  expected: 'Plate 1 mass 18\nPlate 2 mass 60\nPlate 3 mass 126',
                  match: 'lines',
                  failureHint:
                    'Mass is width * height * 3, so 2 by 3 is 18. The plates are numbered from 1.',
                },
                {
                  name: 'Identical plates',
                  stdin: '1 1 1 1 1 1',
                  expected: 'Plate 1 mass 3\nPlate 2 mass 3\nPlate 3 mass 3',
                  match: 'lines',
                  failureHint: 'The plate number still counts up even when the masses are equal.',
                },
              ],
              sourceRules: [
                {
                  description: 'defines a `plateMass` function',
                  pattern: 'int\\s+plateMass\\s*\\(\\s*int',
                  mustMatch: true,
                  violationMessage:
                    'Define `int plateMass(int width, int height)`. The whole phase is about the formula living in one place.',
                },
                {
                  description: 'works out the mass once, not three times',
                  pattern: '\\*\\s*3[\\s\\S]*\\*\\s*3',
                  mustMatch: false,
                  violationMessage:
                    'The `* 3` appears more than once, which means the formula is still duplicated. Call `plateMass` instead.',
                },
              ],
              hints: [
                'A loop reads the pairs one at a time: `for (int plate { 1 }; plate <= 3; ++plate)`.',
                '`std::cin >> width >> height;` inside the loop refills both variables each time round.',
                'The function takes the two measurements and gives back one number — nothing is printed inside it.',
              ],
            },
          },
          {
            name: 'Seal the foundry',
            brief:
              'Put the Foundry\'s helpers inside `namespace foundry`, add a cost calculation, and call both by their qualified names.',
            challenge: {
              starter: `#include <iostream>

int main()
{
    // Same three plates on stdin. This time:
    //   * put plateMass and a new plateCost(int mass) -> mass * 7
    //     inside "namespace foundry"
    //   * call them as foundry::plateMass(...) and foundry::plateCost(...)
    //   * after the three plate lines, print
    //       Total mass <sum of the masses>
    //       Total cost <cost of that total>
    // Do not write "using namespace foundry;".

    return 0;
}
`,
              solution: `#include <iostream>

namespace foundry
{
    int plateMass(int width, int height)
    {
        return width * height * 3;
    }

    int plateCost(int mass)
    {
        return mass * 7;
    }
}

int main()
{
    int width {};
    int height {};
    int total { 0 };

    for (int plate { 1 }; plate <= 3; ++plate)
    {
        std::cin >> width >> height;
        const int mass { foundry::plateMass(width, height) };
        total += mass;
        std::cout << "Plate " << plate << " mass " << mass << '\\n';
    }

    std::cout << "Total mass " << total << '\\n';
    std::cout << "Total cost " << foundry::plateCost(total) << '\\n';

    return 0;
}
`,
              tests: [
                {
                  name: 'Three plates, costed',
                  stdin: '2 3 4 5 6 7',
                  expected:
                    'Plate 1 mass 18\nPlate 2 mass 60\nPlate 3 mass 126\nTotal mass 204\nTotal cost 1428',
                  match: 'lines',
                  failureHint:
                    '18 + 60 + 126 is 204, and the cost is charged on that total — 204 * 7 — not per plate.',
                },
                {
                  name: 'Identical plates, costed',
                  stdin: '1 1 1 1 1 1',
                  expected:
                    'Plate 1 mass 3\nPlate 2 mass 3\nPlate 3 mass 3\nTotal mass 9\nTotal cost 63',
                  match: 'lines',
                  failureHint: 'Accumulate the masses as you print them, then cost the sum once.',
                },
              ],
              sourceRules: [
                {
                  description: 'declares `namespace foundry`',
                  pattern: 'namespace\\s+foundry',
                  mustMatch: true,
                  violationMessage:
                    'Wrap the two helpers in `namespace foundry { ... }`. That is what the phase is testing.',
                },
                {
                  description: 'calls the helpers by their qualified names',
                  pattern: 'foundry::plate(Mass|Cost)\\s*\\(',
                  mustMatch: true,
                  violationMessage:
                    'Call them as `foundry::plateMass(...)` and `foundry::plateCost(...)`, so the name says where it comes from.',
                },
                {
                  description: 'does not pull the whole namespace into scope',
                  pattern: 'using\\s+namespace\\s+foundry',
                  mustMatch: false,
                  violationMessage:
                    '`using namespace foundry;` undoes the point of the namespace — it drops every name back into the global scope. Qualify the calls instead.',
                },
              ],
              hints: [
                'A namespace is a block: `namespace foundry { /* functions go here */ }` — no semicolon after the closing brace.',
                'Keep a running `int total { 0 };` in `main` and add each mass to it as you go.',
                '`foundry::plateCost(total)` is called once, after the loop.',
              ],
            },
          },
        ],
      },
    },
  ],
};
