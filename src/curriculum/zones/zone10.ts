import type { Zone } from '../types';

export const zone10: Zone = {
  id: 'zone-10',
  chapter: 'Chapter 10',
  chapterTitle: 'Type Conversion, Type Aliases, and Type Deduction',
  codename: 'The Transmutation Chamber',
  summary:
    'Implicit conversions, numeric promotions and conversions, the usual arithmetic conversions, `static_cast`, type aliases with `using`, and `auto`.',
  story:
    'In the Transmutation Chamber, ARCHON turned one kind of value into another. Most transmutations are safe. Some lose part of what they touch — and the Chamber never warns you unless you ask it to.',
  badge: {
    id: 'badge-transmuter',
    name: 'Transmuter',
    glyph: '⚗',
    description: 'Mastered type conversion, aliases and type deduction.',
  },
  crystals: 30,
  missions: [
    {
      id: 'z10-m1',
      title: 'Implicit Conversion',
      lesson: '10.1 / 10.2 — Implicit type conversion and numeric promotions',
      kind: 'concept',
      xp: 60,
      tagline: 'The compiler converts for you. Quietly.',
      briefing: `When a value of one type is used where another is expected, the compiler inserts a conversion automatically. That is **implicit conversion**.

\`\`\`cpp
double ratio { 5 };        // int 5 → double 5.0
int truncated = 3.9;       // double 3.9 → int 3   (the .9 is gone)
\`\`\`

### Numeric promotion — always safe

A narrower type widens to \`int\` or \`double\` with no loss:

\`\`\`cpp
char c { 'A' };
int code { c };            // char → int: every char value fits
float f { 1.5f };
double d { f };            // float → double: every float value fits
\`\`\`

This is why \`std::cout << someChar + 0\` prints a number: the \`char\` was promoted.

### Numeric conversion — possibly lossy

Anything else is a *conversion* rather than a promotion, and may lose data:

\`\`\`cpp
int big { 300 };
char small = big;          // 300 does not fit in a char — value is implementation-defined
double precise { 3.99 };
int rough = precise;       // 3 — truncation, not rounding
long long huge { 5'000'000'000 };
int overflowed = huge;     // does not fit
\`\`\`

### Brace initialization refuses to lose data

\`\`\`cpp
int a = 3.9;      // compiles, a is 3 — silent
int b { 3.9 };    // ERROR: narrowing conversion
\`\`\`

This is the single best reason to default to \`{ }\`: lossy conversions become compile errors instead of silent surprises.

### Conversion to bool

Any non-zero number becomes \`true\`, zero becomes \`false\`. Handy, and a frequent source of confusion — prefer an explicit comparison.`,
      objectives: [
        'Distinguish numeric promotion from numeric conversion',
        'Use brace initialization to catch narrowing',
      ],
      questions: [
        {
          id: 'z10-m1-q1',
          kind: 'choice',
          prompt: 'Which of these is a numeric *promotion* (never lossy)?',
          options: ['int → char', 'double → int', 'char → int', 'long long → int'],
          answerIndex: 2,
          explanation:
            'Promotion widens: every `char` value fits in an `int`. The other three narrow and may lose information.',
        },
        {
          id: 'z10-m1-q2',
          kind: 'choice',
          prompt: 'What happens with `int value { 3.9 };`?',
          options: [
            'value becomes 3',
            'value becomes 4',
            'A compile error — narrowing conversion',
            'Undefined behaviour',
          ],
          answerIndex: 2,
          explanation:
            'Brace initialization forbids narrowing conversions. Writing `int value = 3.9;` instead would compile and silently give 3 — which is exactly the bug braces were designed to catch.',
        },
        {
          id: 'z10-m1-q3',
          kind: 'choice',
          prompt: 'Converting `double` to `int` does what with the fractional part?',
          options: ['Rounds to nearest', 'Truncates toward zero', 'Rounds up', 'Is undefined'],
          answerIndex: 1,
          explanation:
            'It truncates: 3.9 becomes 3, and −3.9 becomes −3. For rounding, use `std::round` from `<cmath>`.',
        },
      ],
    },
    {
      id: 'z10-m2',
      title: 'The Usual Arithmetic Conversions',
      lesson: '10.5 — Arithmetic conversions',
      kind: 'concept',
      xp: 60,
      tagline: 'Mixed operands get converted before anything is computed.',
      briefing: `When a binary operator receives two different types, the compiler converts one operand so both match. The ranking, highest first:

1. \`long double\`
2. \`double\`
3. \`float\`
4. \`unsigned long long\`
5. \`long long\`
6. \`unsigned long\`
7. \`long\`
8. \`unsigned int\`
9. \`int\`

Anything narrower than \`int\` is promoted to \`int\` first.

\`\`\`cpp
int a { 3 };
double b { 2.0 };
auto result { a / b };     // a → double, result is 1.5 (a double)
\`\`\`

### The trap: signed meets unsigned

\`unsigned int\` outranks \`int\`, so the **signed** operand is converted:

\`\`\`cpp
int signedValue { -1 };
unsigned int unsignedValue { 1 };

if (signedValue < unsignedValue)      // FALSE — -1 becomes 4294967295
    std::cout << "never reached\\n";
\`\`\`

This is the concrete reason to prefer signed integers for ordinary quantities, and to be careful comparing against \`.size()\`.

### Forcing floating-point division

\`\`\`cpp
int total { 7 };
int count { 2 };

total / count;                              // 3 — both int
static_cast<double>(total) / count;         // 3.5 — one operand converted
\`\`\`

Converting **one** operand is enough; the other follows.`,
      objectives: [
        'Predict which operand is converted in a mixed expression',
        'Force floating-point division deliberately',
      ],
      questions: [
        {
          id: 'z10-m2-q1',
          kind: 'choice',
          prompt: 'What is the type and value of `7 / 2.0`?',
          options: ['int 3', 'double 3.5', 'double 3.0', 'float 3.5'],
          answerIndex: 1,
          explanation:
            '`2.0` is a `double`, which outranks `int`, so `7` is converted to `7.0` and the division is floating point.',
        },
        {
          id: 'z10-m2-q2',
          kind: 'choice',
          prompt: 'In `signedInt < unsignedInt`, which operand is converted?',
          options: [
            'The unsigned one becomes signed',
            'The signed one becomes unsigned',
            'Both become long long',
            'Neither — the comparison is done on the raw bits',
          ],
          answerIndex: 1,
          explanation:
            '`unsigned int` has the higher rank, so the signed value converts — and a negative value becomes an enormous positive one. Compilers warn about this; listen to them.',
        },
        {
          id: 'z10-m2-q3',
          kind: 'fill',
          prompt:
            'Make this produce 3.5 by converting one operand:\n\n`double r { ______(total) / count };`  // total = 7, count = 2',
          accepted: ['static_cast<double>', 'static_cast <double>', 'static_cast<double> '],
          explanation:
            '`static_cast<double>(total) / count` converts the left operand, and the usual arithmetic conversions bring `count` along with it.',
        },
      ],
    },
    {
      id: 'z10-m3',
      title: 'static_cast',
      lesson: '10.6 — Explicit type conversion',
      kind: 'code',
      xp: 100,
      tagline: 'Say what you mean, and the compiler stops guessing.',
      briefing: `\`static_cast<T>(value)\` performs an explicit, checked-at-compile-time conversion.

\`\`\`cpp
int total { 7 };
int count { 2 };
double average { static_cast<double>(total) / count };   // 3.5

char letter { 'A' };
std::cout << static_cast<int>(letter);                   // 65
\`\`\`

### Why not the C-style cast?

\`\`\`cpp
double x = (double)total;       // C-style — avoid
double y = static_cast<double>(total);   // C++ — prefer
\`\`\`

A C-style cast silently performs whichever conversion makes the line compile, including dangerous ones that discard \`const\` or reinterpret unrelated pointer types. \`static_cast\` only performs *reasonable* conversions and refuses the rest. It is also greppable — you can search a codebase for casts.

### The other named casts

- \`const_cast\` — removes \`const\`. Almost always a design smell.
- \`dynamic_cast\` — safe downcast in a class hierarchy (a later deck).
- \`reinterpret_cast\` — reinterprets bits. Rare, and dangerous.

### A cast is a statement of intent

Code that needs many casts usually has the wrong types somewhere. A cast should document a deliberate conversion, not paper over a mismatch.

### Your mission

Read two integers — \`passed\` and \`total\` — and print the pass rate as a percentage with **one** decimal place, followed by \`%\`.

\`\`\`text
Input:  17 23
Output: 73.9%
\`\`\`

If \`total\` is 0, print \`0.0%\`.`,
      objectives: [
        'Use `static_cast` to force a floating-point calculation',
        'Combine casting with output formatting',
      ],
      challenge: {
        starter: `#include <iomanip>
#include <iostream>

int main()
{
    int passed {};
    int total {};
    std::cin >> passed >> total;

    // Print the percentage with one decimal place, then %
    
    return 0;
}
`,
        solution: `#include <iomanip>
#include <iostream>

int main()
{
    int passed {};
    int total {};
    std::cin >> passed >> total;

    double rate { 0.0 };
    if (total != 0)
        rate = static_cast<double>(passed) * 100.0 / total;

    std::cout << std::fixed << std::setprecision(1) << rate << "%\\n";

    return 0;
}
`,
        tests: [
          { name: 'Repeating fraction', stdin: '17 23', expected: '73.9%', match: 'lines' },
          { name: 'Perfect score', stdin: '10 10', expected: '100.0%', match: 'lines' },
          { name: 'Zero passed', stdin: '0 8', expected: '0.0%', match: 'lines' },
          { name: 'Zero total', stdin: '0 0', expected: '0.0%', match: 'lines' },
          { name: 'Half', stdin: '1 2', expected: '50.0%', match: 'lines' },
        ],
        sourceRules: [
          {
            description: 'uses static_cast',
            pattern: 'static_cast\\s*<',
            mustMatch: true,
            violationMessage:
              'Use `static_cast<double>(...)` — this mission is about explicit conversion, not C-style casts.',
          },
          {
            description: 'avoids C-style casts',
            pattern: '\\(\\s*double\\s*\\)\\s*\\w',
            mustMatch: false,
            violationMessage:
              'Avoid the C-style cast `(double)x`. `static_cast<double>(x)` is checked and searchable.',
          },
        ],
        hints: [
          'Guard `total == 0` before dividing.',
          'Multiply by 100.0 to get a percentage, converting one operand first.',
          '`std::fixed` with `std::setprecision(1)` gives exactly one decimal place.',
        ],
      },
    },
    {
      id: 'z10-m4',
      title: 'Type Aliases',
      lesson: '10.7 — Typedefs and type aliases',
      kind: 'concept',
      xp: 55,
      tagline: 'A second name for a type you already have.',
      briefing: `\`using\` creates an **alias** — a new name for an existing type:

\`\`\`cpp
using CrewId = int;
using Temperature = double;

CrewId captain { 1 };          // identical to int captain { 1 };
\`\`\`

The older \`typedef int CrewId;\` means the same thing. Prefer \`using\`: it reads left-to-right and works with templates.

### It is not a new type

\`\`\`cpp
using CrewId = int;
using PodId = int;

CrewId crew { 1 };
PodId pod { crew };    // compiles — both are just int
\`\`\`

An alias documents intent; it does not enforce it. For real type safety you need a distinct class or a scoped enum.

### Where aliases earn their keep

**Taming long names:**

\`\`\`cpp
using ReadingList = std::vector<std::pair<std::string, int>>;
ReadingList readings {};
\`\`\`

**Naming a concept once:**

\`\`\`cpp
using Distance = double;   // change to long double in one place
\`\`\`

**Platform portability:** \`std::int32_t\` is itself an alias — for whichever built-in type is 32 bits on this platform.

### Naming convention

Capitalise aliases (\`CrewId\`), as you would any other type you introduce. Avoid the old \`_t\` suffix — the standard library reserves it.`,
      objectives: [
        'Create aliases with `using`',
        'Understand that an alias is not a distinct type',
      ],
      questions: [
        {
          id: 'z10-m4-q1',
          kind: 'choice',
          prompt: 'Given `using CrewId = int;` and `using PodId = int;`, does `CrewId c { 1 }; PodId p { c };` compile?',
          options: [
            'No — they are different types',
            'Yes — both are aliases for int, so they are the same type',
            'Only with a static_cast',
            'Only if CrewId is declared first',
          ],
          answerIndex: 1,
          explanation:
            'Aliases create names, not types. If you need the compiler to keep two integer-like concepts apart, use distinct `enum class` types or small wrapper classes.',
        },
        {
          id: 'z10-m4-q2',
          kind: 'choice',
          prompt: 'Why prefer `using X = Y;` over `typedef Y X;`?',
          options: [
            'typedef is deprecated',
            '`using` reads left-to-right and also works for template aliases',
            '`using` creates a genuinely new type',
            'typedef cannot alias class types',
          ],
          answerIndex: 1,
          explanation:
            '`typedef` still works, but its declaration order is backwards for complex types and it cannot express an alias template.',
        },
        {
          id: 'z10-m4-q3',
          kind: 'fill',
          prompt:
            'Write an alias named `ReadingList` for `std::vector<int>`:\n\n`______ ReadingList = std::vector<int>;`',
          accepted: ['using'],
          explanation:
            'The `using` alias form is `using NewName = ExistingType;` — the name you are introducing always comes first.',
        },
      ],
    },
    {
      id: 'z10-m5',
      title: 'auto and Type Deduction',
      lesson: '10.8 / 10.9 — Type deduction for objects and functions',
      kind: 'concept',
      xp: 60,
      tagline: 'Let the compiler work out what it already knows.',
      briefing: `\`auto\` asks the compiler to deduce a variable's type from its initializer:

\`\`\`cpp
auto count { 5 };            // int
auto ratio { 3.5 };          // double
auto letter { 'A' };         // char
auto name { "Theseus" };     // const char* — NOT std::string
\`\`\`

An \`auto\` variable **must** be initialized — there is nothing to deduce from otherwise.

### \`auto\` drops \`const\` and references

\`\`\`cpp
const int limit { 10 };
auto copy { limit };            // int — the const is dropped
const auto kept { limit };      // const int — ask for it back
\`\`\`

### Where it clearly helps

\`\`\`cpp
auto it { readings.begin() };   // beats std::vector<int>::iterator
for (auto& reading : readings)  // no type repetition
\`\`\`

### Where it hurts

\`\`\`cpp
auto value { readSensor() };    // what type is this? the reader cannot tell
\`\`\`

Use \`auto\` when the type is obvious from the right-hand side or genuinely unwieldy. Spell the type out when it is the important information on the line.

### Function return type deduction

\`\`\`cpp
auto add(int a, int b) { return a + b; }   // deduced as int
\`\`\`

Legal from C++14, but it forces callers to read the body to learn the return type, and the function must be fully defined before it is called. Prefer explicit return types in interfaces.

### Trailing return types

\`\`\`cpp
auto divide(int a, int b) -> double { return static_cast<double>(a) / b; }
\`\`\`

Useful when the return type depends on the parameters — essential in template code.`,
      objectives: [
        'Use `auto` where it improves clarity',
        'Know that `auto` drops `const` and references',
      ],
      questions: [
        {
          id: 'z10-m5-q1',
          kind: 'choice',
          prompt: 'What type is deduced for `auto name { "Theseus" };`?',
          options: ['std::string', 'const char*', 'char[8]', 'std::string_view'],
          answerIndex: 1,
          explanation:
            'A string literal is an array of `const char` that decays to `const char*`. To get a `std::string`, write the type explicitly or use the `s` literal suffix from `std::string_literals`.',
        },
        {
          id: 'z10-m5-q2',
          kind: 'choice',
          prompt: 'Given `const int limit { 10 };`, what is the type of `auto copy { limit };`?',
          options: ['const int', 'int', 'const int&', 'A compile error'],
          answerIndex: 1,
          explanation:
            '`auto` deduction drops top-level `const` and references, because a fresh copy need not inherit them. Write `const auto` if you want it preserved.',
        },
        {
          id: 'z10-m5-q3',
          kind: 'choice',
          prompt: 'Which is the weakest use of `auto`?',
          options: [
            '`auto it { v.begin() };`',
            '`for (auto& item : items)`',
            '`auto result { computeDrift() };`',
            '`auto count { 5 };`',
          ],
          answerIndex: 2,
          explanation:
            'The reader has to go and find `computeDrift` to learn what `result` is. The other three have types that are obvious or verbose-but-uninformative.',
        },
        {
          id: 'z10-m5-q4',
          kind: 'choice',
          prompt: 'Why must an `auto` variable be initialized?',
          options: [
            'To avoid undefined behaviour',
            'Because there is nothing for the compiler to deduce the type from',
            'Because `auto` implies `const`',
            'It need not be',
          ],
          answerIndex: 1,
          explanation:
            'Deduction works from the initializer. With no initializer there is no information, so `auto x;` is a compile error — a pleasant side effect being that `auto` variables are never uninitialized.',
        },
      ],
    },
    {
      id: 'z10-m6',
      title: 'Overloading, First Contact',
      lesson: '11.1 — Introduction to function overloading',
      kind: 'code',
      xp: 100,
      tagline: 'One name, several shapes.',
      briefing: `C++ lets several functions share a name as long as their **parameter lists differ**. This is **function overloading**.

\`\`\`cpp
int maxOf(int a, int b)             { return (a > b) ? a : b; }
double maxOf(double a, double b)    { return (a > b) ? a : b; }
int maxOf(int a, int b, int c)      { return maxOf(maxOf(a, b), c); }
\`\`\`

The compiler picks by matching the arguments at each call — **overload resolution**.

### What counts as a difference

- Different **number** of parameters ✔
- Different parameter **types** ✔
- Different **return type only** ✘ — not an overload, a compile error

\`\`\`cpp
int  read();
double read();     // ERROR: cannot overload on return type alone
\`\`\`

The return type cannot disambiguate a call, since \`read();\` on its own gives no clue which one you meant.

### Ambiguity

\`\`\`cpp
void log(int value);
void log(double value);

log(5u);   // ambiguous? unsigned int converts equally well to both
\`\`\`

When no candidate is clearly best, the compiler reports an ambiguous call and lists the candidates. Fix it with an explicit cast or a better-matching overload.

### Overload only for the same concept

Overloads should do the *same thing* to different types. Two functions named \`process\` doing unrelated work are two badly named functions.

### Your mission

Write three overloads of \`describe\`:

- \`void describe(int value)\` → prints \`int:<value>\`
- \`void describe(double value)\` → prints \`double:<value with one decimal place>\`
- \`void describe(char value)\` → prints \`char:<value>\`

\`main\` calls all three with values read from input (an int, a double, then a char):

\`\`\`text
Input:  42 3.5 A
Output:
int:42
double:3.5
char:A
\`\`\``,
      objectives: [
        'Write overloads differing by parameter type',
        'Observe overload resolution choosing between them',
      ],
      challenge: {
        starter: `#include <iomanip>
#include <iostream>

// Three overloads of describe


int main()
{
    int i {};
    double d {};
    char c {};
    std::cin >> i >> d >> c;

    describe(i);
    describe(d);
    describe(c);

    return 0;
}
`,
        solution: `#include <iomanip>
#include <iostream>

void describe(int value)
{
    std::cout << "int:" << value << '\\n';
}

void describe(double value)
{
    std::cout << "double:" << std::fixed << std::setprecision(1) << value << '\\n';
}

void describe(char value)
{
    std::cout << "char:" << value << '\\n';
}

int main()
{
    int i {};
    double d {};
    char c {};
    std::cin >> i >> d >> c;

    describe(i);
    describe(d);
    describe(c);

    return 0;
}
`,
        tests: [
          {
            name: 'All three overloads',
            stdin: '42 3.5 A',
            expected: 'int:42\ndouble:3.5\nchar:A',
            match: 'lines',
          },
          {
            name: 'Negative and zero',
            stdin: '-7 0.0 z',
            expected: 'int:-7\ndouble:0.0\nchar:z',
            match: 'lines',
          },
          {
            name: 'Rounds to one decimal',
            stdin: '1 2.25 Q',
            expected: 'int:1\ndouble:2.2\nchar:Q',
            match: 'lines',
          },
        ],
        sourceRules: [
          {
            description: 'defines an int overload',
            pattern: 'void\\s+describe\\s*\\(\\s*int\\s+\\w+\\s*\\)',
            mustMatch: true,
            violationMessage: 'Define `void describe(int value)`.',
          },
          {
            description: 'defines a double overload',
            pattern: 'void\\s+describe\\s*\\(\\s*double\\s+\\w+\\s*\\)',
            mustMatch: true,
            violationMessage: 'Define `void describe(double value)`.',
          },
          {
            description: 'defines a char overload',
            pattern: 'void\\s+describe\\s*\\(\\s*char\\s+\\w+\\s*\\)',
            mustMatch: true,
            violationMessage: 'Define `void describe(char value)`.',
          },
        ],
        hints: [
          'All three have the same name and return type — only the parameter type differs.',
          'The double version needs `std::fixed` and `std::setprecision(1)`.',
          '2.25 printed to one decimal place gives 2.2 (banker-style rounding to even).',
        ],
      },
    },
    {
      id: 'z10-m7',
      title: 'Chamber Calibration',
      lesson: 'Chapter 10 summary and quiz',
      kind: 'code',
      xp: 120,
      tagline: 'Conversion, aliasing and deduction together.',
      briefing: `### Your mission

Read three integers: \`distance\` (metres), \`seconds\`, and \`fuelGrams\`.

Print exactly:

\`\`\`text
speed=<m/s to 2 dp>
efficiency=<metres per gram to 3 dp>
verdict=<efficient|wasteful>
\`\`\`

Requirements:

- Declare \`using Metres = int;\` and use it for the distance variable.
- Use \`static_cast\` for both divisions (never integer division).
- If \`seconds\` is 0, speed is \`0.00\`; if \`fuelGrams\` is 0, efficiency is \`0.000\`.
- \`verdict\` is \`efficient\` when efficiency is at least 1.0, otherwise \`wasteful\`.

\`\`\`text
Input:  1500 60 900
Output:
speed=25.00
efficiency=1.667
verdict=efficient
\`\`\``,
      objectives: [
        'Apply `static_cast`, aliases and precision formatting in one program',
        'Guard every division',
      ],
      challenge: {
        starter: `#include <iomanip>
#include <iostream>

// using Metres = int;

int main()
{
    int distance {};
    int seconds {};
    int fuelGrams {};
    std::cin >> distance >> seconds >> fuelGrams;

    // speed, efficiency, verdict
    
    return 0;
}
`,
        solution: `#include <iomanip>
#include <iostream>

using Metres = int;

int main()
{
    Metres distance {};
    int seconds {};
    int fuelGrams {};
    std::cin >> distance >> seconds >> fuelGrams;

    double speed { 0.0 };
    if (seconds != 0)
        speed = static_cast<double>(distance) / seconds;

    double efficiency { 0.0 };
    if (fuelGrams != 0)
        efficiency = static_cast<double>(distance) / fuelGrams;

    std::cout << std::fixed;
    std::cout << "speed=" << std::setprecision(2) << speed << '\\n';
    std::cout << "efficiency=" << std::setprecision(3) << efficiency << '\\n';
    std::cout << "verdict=" << ((efficiency >= 1.0) ? "efficient" : "wasteful") << '\\n';

    return 0;
}
`,
        tests: [
          {
            name: 'Efficient run',
            stdin: '1500 60 900',
            expected: 'speed=25.00\nefficiency=1.667\nverdict=efficient',
            match: 'lines',
          },
          {
            name: 'Wasteful run',
            stdin: '100 50 500',
            expected: 'speed=2.00\nefficiency=0.200\nverdict=wasteful',
            match: 'lines',
          },
          {
            name: 'Stationary, no fuel',
            stdin: '0 0 0',
            expected: 'speed=0.00\nefficiency=0.000\nverdict=wasteful',
            match: 'lines',
          },
          {
            name: 'Exactly efficient',
            stdin: '500 10 500',
            expected: 'speed=50.00\nefficiency=1.000\nverdict=efficient',
            match: 'lines',
          },
        ],
        sourceRules: [
          {
            description: 'declares the Metres alias',
            pattern: 'using\\s+Metres\\s*=\\s*int\\s*;',
            mustMatch: true,
            violationMessage: 'Declare `using Metres = int;` and use it for the distance variable.',
          },
          {
            description: 'uses static_cast',
            pattern: 'static_cast\\s*<\\s*double\\s*>',
            mustMatch: true,
            violationMessage: 'Convert with `static_cast<double>` before each division.',
          },
        ],
        hints: [
          '`std::fixed` is sticky, so set it once; `setprecision` must change between the two lines.',
          'Guard both divisions separately — either denominator can be zero.',
          'With efficiency 0.000, the verdict is `wasteful`.',
        ],
      },
    },
  ],
};
