import type { Zone } from '../types';

export const zone07: Zone = {
  id: 'zone-07',
  chapter: 'Chapter 7',
  chapterTitle: 'Scope, Duration, and Linkage',
  codename: 'The Warded Halls',
  summary:
    'Blocks and local scope, global variables, `static` duration, internal and external linkage, unnamed namespaces, `inline`, and why global state is a hazard.',
  story:
    'Every hall in this wing is warded: a name spoken inside cannot be heard outside. ARCHON built these wards after a single global variable brought down the navigation core.',
  badge: {
    id: 'badge-ward-keeper',
    name: 'Ward Keeper',
    glyph: '🜨',
    description: 'Mastered scope, lifetime and linkage.',
  },
  crystals: 30,
  missions: [
    {
      id: 'z07-m1',
      title: 'Blocks and Local Scope',
      lesson: '7.1 / 7.2 — Compound statements and local variables',
      kind: 'concept',
      xp: 55,
      tagline: 'A name lives and dies between its braces.',
      briefing: `A **block** is zero or more statements inside \`{ }\`. A variable defined in a block is **local** to it: visible from its definition to the closing brace, and destroyed there.

\`\`\`cpp
int main()
{
    int outer { 1 };
    {
        int inner { 2 };
        std::cout << outer;   // fine — outer is still in scope
    }
    std::cout << inner;       // ERROR — inner no longer exists
}
\`\`\`

Three properties describe every variable:

- **Scope** — *where* the name is visible.
- **Duration** — *when* the object exists.
- **Linkage** — whether the name can be referred to from other translation units.

A local variable has *block scope*, *automatic duration* (created on entry, destroyed on exit) and *no linkage*.

### Shadowing

An inner name can hide an outer one of the same name:

\`\`\`cpp
int value { 1 };
{
    int value { 2 };        // shadows the outer value
    std::cout << value;     // 2
}
std::cout << value;         // 1
\`\`\`

Legal, confusing, and a frequent source of "my assignment did nothing" bugs. Most compilers warn with \`-Wshadow\`. Avoid it.

### Define variables as late as possible

Declaring everything at the top of a function is a habit inherited from old C. Define each variable in the smallest scope that needs it, initialized with its real value. Shorter lifetimes mean fewer states to reason about.`,
      objectives: [
        'Describe scope, duration and linkage for a local variable',
        'Recognise shadowing',
      ],
      questions: [
        {
          id: 'z07-m1-q1',
          kind: 'choice',
          prompt: 'When is a local variable destroyed?',
          options: [
            'When the program ends',
            'When execution leaves the block it is defined in',
            'When it is last used',
            'When it is assigned a new value',
          ],
          answerIndex: 1,
          explanation:
            'Automatic duration: created where defined, destroyed at the closing brace — however the block is left, including via `return`.',
        },
        {
          id: 'z07-m1-q2',
          kind: 'choice',
          prompt: 'What does this print?',
          code: 'int value { 1 };\n{\n    int value { 2 };\n}\nstd::cout << value;',
          options: ['1', '2', '3', 'Compiler error'],
          answerIndex: 0,
          explanation:
            'The inner `value` is a *different* variable that shadows the outer one only inside that block. The outer variable was never touched.',
        },
        {
          id: 'z07-m1-q3',
          kind: 'choice',
          prompt: 'Why define variables in the smallest scope that needs them?',
          options: [
            'It uses less memory',
            'It limits how much code can affect them, making the program easier to reason about',
            'The compiler requires it',
            'It makes the program start faster',
          ],
          answerIndex: 1,
          explanation:
            'The gain is comprehension, not bytes. A variable visible to three lines has three lines of possible interference; one visible to a whole function has the whole function.',
        },
      ],
    },
    {
      id: 'z07-m2',
      title: 'Global Variables',
      lesson: '7.4 / 7.5 — Global variables and shadowing',
      kind: 'concept',
      xp: 60,
      tagline: 'Visible everywhere. Changeable everywhere. That is the problem.',
      briefing: `A variable defined outside every function is **global**: file (or global) scope, *static* duration (it lives for the whole program) and, by default, *external* linkage.

\`\`\`cpp
int shipPower { 100 };   // global

void drain() { shipPower -= 10; }   // any function can change it
\`\`\`

Globals are **zero-initialized** by default, unlike locals.

### Why they are discouraged

1. **Any code can change them**, so a wrong value has no obvious culprit.
2. **They make functions non-reusable** — the function depends on hidden state.
3. **They break testability** — tests leak into one another.
4. **Initialization order across translation units is unspecified** — the "static initialization order fiasco", where one global's initializer reads another that has not been constructed yet.

### The acceptable use

Global **constants** are fine — they cannot be changed, so none of the above applies:

\`\`\`cpp
namespace constants
{
    constexpr double gravity { 9.81 };
    constexpr int maxPods { 12 };
}
\`\`\`

Put them in a namespace so they do not pollute the global scope.

### \`::\` for the global scope

When a local shadows a global you can still reach the global explicitly:

\`\`\`cpp
int value { 10 };   // global
int main()
{
    int value { 20 };          // shadows it
    std::cout << ::value;      // 10 — the global one
}
\`\`\`

Needing this is a sign you should rename something.`,
      objectives: [
        'Explain concretely why mutable globals are discouraged',
        'Use a namespace for global constants',
      ],
      questions: [
        {
          id: 'z07-m2-q1',
          kind: 'choice',
          prompt: 'An uninitialized *global* `int` holds…',
          options: ['garbage', '0', 'undefined behaviour if read', 'the last value written to that address'],
          answerIndex: 1,
          explanation:
            'Static-duration objects are zero-initialized. Only *local* (automatic) variables are left holding garbage — one of the few asymmetries worth memorising.',
        },
        {
          id: 'z07-m2-q2',
          kind: 'choice',
          prompt: 'Which global declaration is generally considered acceptable?',
          options: [
            'int currentScore {};',
            'constexpr double gravity { 9.81 };',
            'std::string lastError {};',
            'bool isRunning { false };',
          ],
          answerIndex: 1,
          explanation:
            'A constant cannot be modified from anywhere, so the usual objections evaporate. The three mutable ones are exactly the shared-state traps.',
        },
        {
          id: 'z07-m2-q3',
          kind: 'choice',
          prompt: 'The "static initialization order fiasco" is about…',
          options: [
            'static variables being initialized twice',
            'globals in different translation units being initialized in an unspecified order',
            'static functions running before main',
            'static variables never being destroyed',
          ],
          answerIndex: 1,
          explanation:
            'Within one translation unit the order is top to bottom; *across* translation units it is unspecified. A global whose initializer reads another file\'s global may read it before it exists.',
        },
      ],
    },
    {
      id: 'z07-m3',
      title: 'Static Duration',
      lesson: '7.11 — Static local variables',
      kind: 'code',
      xp: 100,
      tagline: 'A local that remembers.',
      briefing: `\`static\` on a *local* variable changes its **duration**, not its scope:

\`\`\`cpp
int nextId()
{
    static int counter { 0 };   // created once, survives every call
    ++counter;
    return counter;
}

nextId();   // 1
nextId();   // 2
nextId();   // 3
\`\`\`

- Still only visible inside the function (block scope).
- Created and initialized **once**, on the first call.
- Destroyed when the program ends.
- Zero-initialized if you do not say otherwise.

By convention these are often named with an \`s_\` prefix (\`s_counter\`) to make the lifetime obvious at the point of use.

### The trade-off

A static local is hidden state. The same arguments can produce different results on different calls, which makes a function harder to test and reason about — a global in disguise, with a smaller blast radius. Use it for genuine once-only work (ID generation, caching, lazy initialization), not as a convenient drawer.

### Two meanings of \`static\`

This is one of C++'s unfortunate keyword overloads:

- On a **local** variable → static duration (lives for the program).
- On a **global** variable or function → internal linkage (next mission).

### Your mission

Write \`int nextSequence()\` that returns 1 on its first call, 2 on its second, and so on, using a \`static\` local. Read an integer \`n\` and print the first \`n\` sequence numbers separated by spaces.

\`\`\`text
Input:  4
Output: 1 2 3 4
\`\`\`

(The counter must live in the function — no globals, no parameters.)`,
      objectives: [
        'Use a `static` local to preserve state between calls',
        'Distinguish duration from scope',
      ],
      challenge: {
        starter: `#include <iostream>

int nextSequence()
{
    // A static local that survives between calls.
    
}

int main()
{
    int n {};
    std::cin >> n;

    // Print the first n sequence numbers, space separated, then a newline.
    
    return 0;
}
`,
        solution: `#include <iostream>

int nextSequence()
{
    static int s_counter { 0 };
    ++s_counter;
    return s_counter;
}

int main()
{
    int n {};
    std::cin >> n;

    for (int i { 0 }; i < n; ++i)
    {
        if (i > 0)
            std::cout << ' ';
        std::cout << nextSequence();
    }
    std::cout << '\\n';

    return 0;
}
`,
        tests: [
          { name: 'Four values', stdin: '4', expected: '1 2 3 4', match: 'lines' },
          { name: 'One value', stdin: '1', expected: '1', match: 'lines' },
          { name: 'Ten values', stdin: '10', expected: '1 2 3 4 5 6 7 8 9 10', match: 'lines' },
        ],
        sourceRules: [
          {
            description: 'uses a static local',
            pattern: 'static\\s+int',
            mustMatch: true,
            violationMessage:
              'The counter must be a `static` local inside `nextSequence` — that is the mechanism this mission teaches.',
          },
        ],
        hints: [
          '`static int s_counter { 0 };` is initialized only on the first call.',
          'Increment before returning so the first call yields 1.',
          'Print a space *before* every value except the first to avoid a trailing space.',
        ],
      },
    },
    {
      id: 'z07-m4',
      title: 'Linkage',
      lesson: '7.6 / 7.7 — Internal and external linkage',
      kind: 'concept',
      xp: 60,
      tagline: 'Who outside this file is allowed to know your name?',
      briefing: `**Linkage** decides whether a name can be referred to from other translation units.

| Linkage | Meaning |
| --- | --- |
| **No linkage** | the name refers only to itself — all local variables |
| **Internal** | visible within this translation unit only |
| **External** | visible to other translation units |

### Defaults

\`\`\`cpp
int globalCounter { 0 };          // external linkage
static int fileCounter { 0 };     // internal — static on a GLOBAL means this
const int limit { 10 };           // const globals are INTERNAL by default
constexpr int cap { 20 };         // also internal

void publicHelper() { }           // external
static void privateHelper() { }   // internal
\`\`\`

So on a global, \`static\` means "private to this file" — a completely different meaning from \`static\` on a local.

### \`extern\` for sharing

To use a global defined in another file, declare it \`extern\`:

\`\`\`cpp
// power.cpp
int shipPower { 100 };            // definition

// main.cpp
extern int shipPower;             // declaration — no initializer
\`\`\`

A \`const\` global that genuinely must be shared needs \`extern\` on the definition too, because const globals default to internal linkage.

### Unnamed namespaces

The modern way to give everything internal linkage:

\`\`\`cpp
namespace   // unnamed
{
    int fileCounter { 0 };        // internal linkage
    void privateHelper() { }      // internal linkage
}
\`\`\`

Preferred over \`static\` because it works uniformly for variables, functions and types.`,
      objectives: [
        'State the default linkage of globals, const globals and functions',
        'Use an unnamed namespace for file-private code',
      ],
      questions: [
        {
          id: 'z07-m4-q1',
          kind: 'choice',
          prompt: 'What does `static` mean on a *global* variable?',
          options: [
            'It lives for the whole program',
            'It has internal linkage — only this file can see it',
            'It cannot be modified',
            'It is initialized only once',
          ],
          answerIndex: 1,
          explanation:
            'All globals already have static *duration*. On a global, `static` adds internal *linkage*. The keyword means two different things depending on where it appears.',
        },
        {
          id: 'z07-m4-q2',
          kind: 'choice',
          prompt: 'What linkage does `const int limit { 10 };` at file scope have?',
          options: ['External', 'Internal', 'No linkage', 'Depends on the compiler'],
          answerIndex: 1,
          explanation:
            'Const globals default to internal linkage, so each translation unit gets its own copy — which is usually what you want for a constant in a header.',
        },
        {
          id: 'z07-m4-q3',
          kind: 'choice',
          prompt: 'What is the modern replacement for file-scope `static`?',
          options: [
            'An unnamed namespace',
            'The `private` keyword',
            '`extern`',
            '`constexpr`',
          ],
          answerIndex: 0,
          explanation:
            'An unnamed namespace gives internal linkage to everything inside, including types, which `static` cannot do.',
        },
        {
          id: 'z07-m4-q4',
          kind: 'fill',
          prompt:
            'Declare (not define) a global `int shipPower` that lives in another file:\n\n`______ int shipPower;`',
          accepted: ['extern'],
          explanation:
            '`extern` with no initializer is a declaration. Adding an initializer would make it a definition and produce a duplicate symbol at link time.',
        },
      ],
    },
    {
      id: 'z07-m5',
      title: 'inline and Header Constants',
      lesson: '7.9 / 7.10 — Inline functions and variables',
      kind: 'concept',
      xp: 55,
      tagline: 'One definition, many files, no complaints.',
      briefing: `\`inline\` once meant "paste this function's body at the call site". Compilers now decide that for themselves. In modern C++ \`inline\` means something else:

> **"Multiple identical definitions of this entity are allowed across translation units."**

That is what makes it possible to define a function *in a header*:

\`\`\`cpp
// maths.h
inline int square(int n) { return n * n; }   // included by many .cpp files — fine
\`\`\`

Without \`inline\`, every file including the header would define \`square\` and the linker would report duplicate symbols.

### Inline variables (C++17)

The same applies to variables, which finally solved the header-constant problem:

\`\`\`cpp
// constants.h
namespace constants
{
    inline constexpr double gravity { 9.81 };   // one shared object
}
\`\`\`

Before C++17 you had to choose between a copy per translation unit (plain \`constexpr\`) or the \`extern\` dance with a separate definition in a \`.cpp\`.

### Member functions

A function defined inside a class body is implicitly \`inline\`, which is why class definitions can live in headers.

### What it does *not* do

It does not force the optimiser's hand, does not make code faster by itself, and marking a large function \`inline\` can make things worse by growing the binary.`,
      objectives: [
        'Explain what `inline` means in modern C++',
        'Use `inline constexpr` for header constants',
      ],
      questions: [
        {
          id: 'z07-m5-q1',
          kind: 'choice',
          prompt: 'In modern C++, `inline` primarily means…',
          options: [
            'the compiler must expand the function at the call site',
            'multiple identical definitions across translation units are permitted',
            'the function is faster',
            'the function has internal linkage',
          ],
          answerIndex: 1,
          explanation:
            'It is a linkage relaxation, not an optimisation hint. Whether a call is actually expanded is entirely the optimiser\'s decision.',
        },
        {
          id: 'z07-m5-q2',
          kind: 'choice',
          prompt: 'Why does a function defined in a header normally need `inline`?',
          options: [
            'Headers cannot contain function bodies otherwise',
            'Every including file would define it, giving duplicate symbols at link time',
            'It makes compilation faster',
            'The preprocessor requires it',
          ],
          answerIndex: 1,
          explanation:
            'The header is pasted into every includer, so without `inline` the ODR is violated and the linker reports duplicate definitions.',
        },
        {
          id: 'z07-m5-q3',
          kind: 'choice',
          prompt: 'What does C++17 `inline constexpr double gravity { 9.81 };` in a header give you?',
          options: [
            'A separate copy in every translation unit',
            'A single shared object across the whole program',
            'A runtime-initialized global',
            'A macro',
          ],
          answerIndex: 1,
          explanation:
            'One object, one address, no duplicate symbols — the clean modern solution for constants that must be shared.',
        },
      ],
    },
    {
      id: 'z07-m6',
      title: 'Scope Discipline',
      lesson: '7.12 — Using declarations and scope best practices',
      kind: 'code',
      xp: 105,
      tagline: 'Build something that keeps its secrets.',
      briefing: `Putting the deck to work. You will build a small counter module where:

- The constants live in a **named namespace**.
- The mutable state is a **static local** rather than a global.
- The helper that should not be public lives in an **unnamed namespace**.

### Your mission

Read a number of pulses \`n\`, then for each pulse call \`recordPulse()\`. Print the number of pulses recorded and whether the limit was exceeded.

Requirements:

- \`namespace config { constexpr int pulseLimit { 5 }; }\`
- An unnamed namespace containing \`int recordPulse()\`, which uses a **static local** counter and returns the new total.
- \`main\` calls \`recordPulse()\` \`n\` times.

\`\`\`text
Input:  7
Output:
pulses=7
over-limit=true
\`\`\`

\`over-limit\` is \`true\` when the final total exceeds \`config::pulseLimit\`.`,
      objectives: [
        'Combine named namespaces, unnamed namespaces and static locals',
        'Keep mutable state out of the global scope',
      ],
      challenge: {
        starter: `#include <iostream>

namespace config
{
    // constexpr int pulseLimit { 5 };
}

namespace
{
    // int recordPulse() with a static local counter
}

int main()
{
    int n {};
    std::cin >> n;

    // Call recordPulse() n times, then report.
    
    return 0;
}
`,
        solution: `#include <iostream>

namespace config
{
    constexpr int pulseLimit { 5 };
}

namespace
{
    int recordPulse()
    {
        static int s_pulses { 0 };
        ++s_pulses;
        return s_pulses;
    }
}

int main()
{
    int n {};
    std::cin >> n;

    int total { 0 };
    for (int i { 0 }; i < n; ++i)
        total = recordPulse();

    std::cout << "pulses=" << total << '\\n';
    std::cout << "over-limit=" << std::boolalpha << (total > config::pulseLimit) << '\\n';

    return 0;
}
`,
        tests: [
          { name: 'Over the limit', stdin: '7', expected: 'pulses=7\nover-limit=true', match: 'lines' },
          { name: 'At the limit', stdin: '5', expected: 'pulses=5\nover-limit=false', match: 'lines' },
          { name: 'Just over', stdin: '6', expected: 'pulses=6\nover-limit=true', match: 'lines' },
          { name: 'No pulses', stdin: '0', expected: 'pulses=0\nover-limit=false', match: 'lines' },
        ],
        sourceRules: [
          {
            description: 'declares pulseLimit in namespace config',
            pattern: 'namespace\\s+config',
            mustMatch: true,
            violationMessage: 'Put `pulseLimit` inside `namespace config`.',
          },
          {
            description: 'uses a static local counter',
            pattern: 'static\\s+int',
            mustMatch: true,
            violationMessage:
              'The pulse count must be a `static` local inside `recordPulse`, not a global variable.',
          },
          {
            description: 'avoids a mutable global counter',
            pattern: '^\\s*int\\s+s_?pulses\\s*\\{',
            flags: 'm',
            mustMatch: false,
            violationMessage:
              'Keep the counter out of the global scope — move it inside `recordPulse` as a `static` local.',
          },
        ],
        hints: [
          'When `n` is 0 the loop never runs, so `total` must start at 0.',
          'The static local is initialized once; `++` it on every call and return it.',
          'Reference the constant through its namespace: `config::pulseLimit`.',
        ],
      },
    },
    {
      id: 'z07-m7',
      title: 'Warded Halls Review',
      lesson: 'Chapter 7 summary and quiz',
      kind: 'concept',
      xp: 60,
      tagline: 'Three properties, every variable.',
      briefing: `| | Scope | Duration | Linkage |
| --- | --- | --- | --- |
| Local variable | block | automatic | none |
| \`static\` local | block | static | none |
| Global | file | static | external |
| \`static\` global | file | static | internal |
| \`const\` global | file | static | internal |
| \`inline constexpr\` global | file | static | external (shared) |

Remember the overload: on a **local**, \`static\` changes *duration*; on a **global**, it changes *linkage*.`,
      objectives: ['Consolidate scope, duration and linkage'],
      questions: [
        {
          id: 'z07-m7-q1',
          kind: 'choice',
          prompt: 'A `static` local variable has which combination?',
          options: [
            'block scope, automatic duration, no linkage',
            'block scope, static duration, no linkage',
            'file scope, static duration, internal linkage',
            'block scope, static duration, internal linkage',
          ],
          answerIndex: 1,
          explanation:
            'Only its duration changes — the name is still confined to the block, and no other translation unit can name it.',
        },
        {
          id: 'z07-m7-q2',
          kind: 'choice',
          prompt: 'Which pair of declarations would cause a duplicate-symbol link error?',
          options: [
            'A function marked `inline` defined in a header included twice',
            'A non-inline function defined in a header included by two .cpp files',
            'A `static` function defined in two .cpp files',
            'A `constexpr` variable in a header included by two .cpp files',
          ],
          answerIndex: 1,
          explanation:
            'Two translation units each get a definition with external linkage — a classic ODR violation. `inline`, `static` and `constexpr` each avoid it in their own way.',
        },
        {
          id: 'z07-m7-q3',
          kind: 'multi',
          prompt: 'Which practices does this chapter recommend? (Choose all that apply.)',
          options: [
            'Define variables in the smallest scope that needs them',
            'Prefer `constexpr` namespace constants to mutable globals',
            'Use an unnamed namespace for file-private helpers',
            'Declare all variables at the top of each function',
          ],
          answerIndices: [0, 1, 2],
          explanation:
            'Declaring everything up front is a C habit that forces variables to exist (often uninitialized) long before they have a meaningful value.',
        },
      ],
    },
  ],
};
