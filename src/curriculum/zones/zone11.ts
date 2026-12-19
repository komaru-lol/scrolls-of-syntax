import type { Zone } from '../types';

export const zone11: Zone = {
  id: 'zone-11',
  chapter: 'Chapter 11',
  chapterTitle: 'Function Overloading and Function Templates',
  codename: 'The Pattern Loom',
  summary:
    'Overload resolution and ambiguity, default arguments, function templates, template argument deduction, and non-type template parameters.',
  story:
    'The Loom wove one pattern into a thousand fabrics. ARCHON used it to write a function once and have the compiler spin a version for every type that asked.',
  badge: {
    id: 'badge-loom-weaver',
    name: 'Loom Weaver',
    glyph: '🧵',
    description: 'Mastered overloading, default arguments and function templates.',
  },
  crystals: 35,
  missions: [
    {
      id: 'z11-m1',
      title: 'Overload Resolution',
      lesson: '11.2 / 11.3 — Overload differentiation and resolution',
      kind: 'concept',
      xp: 60,
      tagline: 'How the compiler chooses between candidates.',
      briefing: `Given several overloads, the compiler works through a fixed sequence until exactly one candidate stands out:

1. **Exact match** — including trivial adjustments such as \`int\` → \`const int\`.
2. **Promotion** — \`char\`/\`short\` → \`int\`, \`float\` → \`double\`.
3. **Standard conversion** — \`int\` → \`double\`, \`int\` → \`char\`, any numeric → \`bool\`.
4. **User-defined conversion** — a constructor or conversion operator.
5. **Ellipsis** — \`...\`, the last resort.

At the first step that yields exactly one best candidate, that one wins. Two equally good candidates at the same step is an **ambiguous call** — a compile error, not a coin toss.

\`\`\`cpp
void log(int);
void log(double);

log(5);       // exact match → log(int)
log(5.0);     // exact match → log(double)
log('a');     // promotion to int → log(int)
log(5.0f);    // promotion to double → log(double)
\`\`\`

### Ambiguity in practice

\`\`\`cpp
void log(long);
void log(double);

log(5);       // ERROR: int → long and int → double are both standard conversions
\`\`\`

Resolve it by adding a better overload, or casting at the call site.

### What does *not* differentiate overloads

- The return type.
- Top-level \`const\` on a by-value parameter: \`f(int)\` and \`f(const int)\` are the same function.
- A type alias: \`using Id = int;\` means \`f(Id)\` and \`f(int)\` clash.

### Deleting an overload

\`\`\`cpp
void log(char) = delete;    // calling it is now a compile error
\`\`\`

A precise way to forbid a conversion you consider a bug.`,
      objectives: [
        'Walk through overload resolution step by step',
        'Recognise and fix an ambiguous call',
      ],
      questions: [
        {
          id: 'z11-m1-q1',
          kind: 'choice',
          prompt: 'Given `void log(int);` and `void log(double);`, which is chosen for `log(\'a\')`?',
          options: ['log(int)', 'log(double)', 'Ambiguous', 'A compile error'],
          answerIndex: 0,
          explanation:
            '`char` → `int` is a *promotion*, which ranks above the `char` → `double` standard conversion. Promotions are tried first.',
        },
        {
          id: 'z11-m1-q2',
          kind: 'choice',
          prompt: 'Why is `log(5)` ambiguous when the overloads are `log(long)` and `log(double)`?',
          options: [
            'Because 5 could be either type',
            'Because int→long and int→double are both standard conversions of equal rank',
            'Because long and double are the same size',
            'It is not ambiguous — long wins',
          ],
          answerIndex: 1,
          explanation:
            'Neither candidate is better at the same resolution step, so the compiler refuses to choose. Adding `log(int)` or writing `log(5L)` resolves it.',
        },
        {
          id: 'z11-m1-q3',
          kind: 'multi',
          prompt: 'Which pairs are NOT valid overloads? (Choose all that apply.)',
          options: [
            '`int f(int);` and `double f(int);`',
            '`void f(int);` and `void f(const int);`',
            '`void f(int);` and `void f(int, int);`',
            '`void f(int);` and `void f(double);`',
          ],
          answerIndices: [0, 1],
          explanation:
            'Return type never differentiates, and top-level `const` on a by-value parameter is ignored because the parameter is a copy either way.',
        },
      ],
    },
    {
      id: 'z11-m2',
      title: 'Default Arguments',
      lesson: '11.5 — Default arguments',
      kind: 'code',
      xp: 95,
      tagline: 'Sensible defaults, fewer overloads.',
      briefing: `A parameter can carry a default value, used when the caller omits it:

\`\`\`cpp
void report(int value, int width = 8, char fill = '.');

report(42);              // width 8, fill '.'
report(42, 4);           // width 4, fill '.'
report(42, 4, '0');      // all three supplied
\`\`\`

### Rules

- Defaults must be **rightmost**: once a parameter has one, every parameter after it must too.
- Specify each default **once**, in the **declaration** (the header), not again in the definition.
- A call cannot skip a middle argument — \`report(42, , '0')\` is not legal C++.

\`\`\`cpp
// header
void report(int value, int width = 8);
// source
void report(int value, int width) { … }   // no default repeated here
\`\`\`

### Defaults vs overloads

\`\`\`cpp
void print(int v, int width = 8);              // one function, flexible
void print(int v);                             // or two overloads…
void print(int v, int width);
\`\`\`

Defaults keep one implementation; overloads let the behaviours genuinely differ. **Never mix both for the same signature** — the call \`print(5)\` would then match the single-parameter overload *and* the defaulted one, and that is ambiguous.

### Your mission

Write \`void showReading(int value, char unit = 'K', int width = 5)\` that prints the value **right-aligned** in a field of \`width\` characters, followed by the unit.

\`main\` reads an integer and calls the function three ways:

\`\`\`text
Input:  42
Output:
   42K
   42C
  42C
\`\`\`

Line 1: defaults. Line 2: \`'C'\`, default width. Line 3: \`'C'\` and width 4.

Right-alignment in a fixed field is \`std::setw(width)\` from \`<iomanip>\` (right alignment is the default).`,
      objectives: [
        'Declare and use default arguments correctly',
        'Format output with `std::setw`',
      ],
      challenge: {
        starter: `#include <iomanip>
#include <iostream>

// void showReading(int value, char unit = 'K', int width = 5)


int main()
{
    int value {};
    std::cin >> value;

    showReading(value);
    showReading(value, 'C');
    showReading(value, 'C', 4);

    return 0;
}
`,
        solution: `#include <iomanip>
#include <iostream>

void showReading(int value, char unit = 'K', int width = 5)
{
    std::cout << std::setw(width) << value << unit << '\\n';
}

int main()
{
    int value {};
    std::cin >> value;

    showReading(value);
    showReading(value, 'C');
    showReading(value, 'C', 4);

    return 0;
}
`,
        tests: [
          {
            name: 'Two-digit value',
            stdin: '42',
            expected: '   42K\n   42C\n  42C\n',
            match: 'exact',
            failureHint:
              '`std::setw` pads on the left to reach the field width. A 2-digit number in a field of 5 gets 3 spaces.',
          },
          {
            name: 'Single digit',
            stdin: '7',
            expected: '    7K\n    7C\n   7C\n',
            match: 'exact',
          },
          {
            name: 'Wider than the field',
            stdin: '123456',
            expected: '123456K\n123456C\n123456C\n',
            match: 'exact',
          },
        ],
        sourceRules: [
          {
            description: 'declares default arguments',
            pattern: 'char\\s+unit\\s*=',
            mustMatch: true,
            violationMessage:
              "Give the parameters defaults in the declaration: `char unit = 'K', int width = 5`.",
          },
          {
            description: 'uses std::setw',
            pattern: 'setw',
            mustMatch: true,
            violationMessage: 'Right-align with `std::setw(width)` rather than padding by hand.',
          },
        ],
        hints: [
          'Defaults go in the parameter list: `void showReading(int value, char unit = \'K\', int width = 5)`.',
          '`std::setw` affects only the *next* item inserted into the stream.',
          'A value wider than the field is never truncated — `setw` is a minimum.',
        ],
      },
    },
    {
      id: 'z11-m3',
      title: 'Function Templates',
      lesson: '11.6 / 11.7 — Function templates and instantiation',
      kind: 'code',
      xp: 115,
      tagline: 'Write it once. The compiler writes the rest.',
      briefing: `Writing \`maxOf\` for \`int\`, then \`double\`, then \`char\` is three copies of one idea. A **function template** is the idea itself:

\`\`\`cpp
template <typename T>
T maxOf(T a, T b)
{
    return (a > b) ? a : b;
}

maxOf(3, 7);        // T = int
maxOf(2.5, 1.5);    // T = double
maxOf('a', 'z');    // T = char
\`\`\`

\`template <typename T>\` introduces a **type parameter**. \`T\` is a placeholder the compiler fills in.

### Instantiation

A template is not code — it is a recipe. When you call \`maxOf(3, 7)\`, the compiler **instantiates** it, generating a concrete \`int\` version. Call it with three different types and you get three functions in the binary. Never call it and no code is generated at all.

That is why template definitions normally live in **headers**: the compiler needs the body at the point of instantiation.

### Deduction and explicit arguments

\`\`\`cpp
maxOf(3, 7);               // T deduced as int
maxOf<double>(3, 7);       // forced: converts both to double
maxOf(3, 7.5);             // ERROR: T cannot be both int and double
maxOf<double>(3, 7.5);     // fine
\`\`\`

A single \`T\` must match every argument that uses it. Either cast at the call site, specify \`T\` explicitly, or use two type parameters.

### Multiple parameters

\`\`\`cpp
template <typename T, typename U>
auto add(T a, U b) { return a + b; }    // return type deduced
\`\`\`

### Constraints are duck-typed

Nothing stops you instantiating \`maxOf\` with a type that has no \`>\` operator — but the error then appears deep *inside* the template, which is the classic wall of template errors. C++20 concepts exist to move those errors to the call site.

### Your mission

Write a template \`template <typename T> T clampValue(T value, T low, T high)\` returning \`value\` limited to \`[low, high]\`.

\`main\` reads an int and a double and clamps both:

\`\`\`text
Input:  150 0.4
Output:
100
0.50
\`\`\`

The int is clamped to 0–100; the double to 0.5–1.5 and printed with two decimal places.`,
      objectives: [
        'Write a function template with one type parameter',
        'Let the compiler deduce `T` from the arguments',
      ],
      challenge: {
        starter: `#include <iomanip>
#include <iostream>

// template <typename T> T clampValue(T value, T low, T high)


int main()
{
    int reading {};
    double ratio {};
    std::cin >> reading >> ratio;

    std::cout << clampValue(reading, 0, 100) << '\\n';
    std::cout << std::fixed << std::setprecision(2)
              << clampValue(ratio, 0.5, 1.5) << '\\n';

    return 0;
}
`,
        solution: `#include <iomanip>
#include <iostream>

template <typename T>
T clampValue(T value, T low, T high)
{
    if (value < low)
        return low;
    if (value > high)
        return high;
    return value;
}

int main()
{
    int reading {};
    double ratio {};
    std::cin >> reading >> ratio;

    std::cout << clampValue(reading, 0, 100) << '\\n';
    std::cout << std::fixed << std::setprecision(2)
              << clampValue(ratio, 0.5, 1.5) << '\\n';

    return 0;
}
`,
        tests: [
          { name: 'Both clamped', stdin: '150 0.4', expected: '100\n0.50', match: 'lines' },
          { name: 'Neither clamped', stdin: '50 1.0', expected: '50\n1.00', match: 'lines' },
          { name: 'Clamped low', stdin: '-20 0.1', expected: '0\n0.50', match: 'lines' },
          { name: 'Clamped high', stdin: '999 9.9', expected: '100\n1.50', match: 'lines' },
        ],
        sourceRules: [
          {
            description: 'declares a function template',
            pattern: 'template\\s*<\\s*typename\\s+\\w+\\s*>',
            mustMatch: true,
            violationMessage:
              'Write a real template: `template <typename T> T clampValue(T value, T low, T high)`.',
          },
          {
            description: 'does not hard-code int',
            pattern: 'int\\s+clampValue',
            mustMatch: false,
            violationMessage:
              'The function must be a template, not an `int`-only version — one definition serving both calls is the point.',
          },
        ],
        hints: [
          'The declaration is `template <typename T>` on its own line, then the function using `T`.',
          'Two guards and a fallthrough return are enough.',
          'Both calls pass arguments of a single consistent type, so `T` is deduced cleanly.',
        ],
      },
    },
    {
      id: 'z11-m4',
      title: 'Templates with Multiple Types',
      lesson: '11.8 / 11.9 — Multiple template types and non-type parameters',
      kind: 'concept',
      xp: 60,
      tagline: 'Two placeholders, or a value instead of a type.',
      briefing: `### Multiple type parameters

\`\`\`cpp
template <typename T, typename U>
auto add(T a, U b)
{
    return a + b;          // return type deduced from T + U
}

add(3, 4.5);               // T = int, U = double → 7.5
\`\`\`

Before C++14's return-type deduction this required a trailing return type:

\`\`\`cpp
template <typename T, typename U>
auto add(T a, U b) -> decltype(a + b) { return a + b; }
\`\`\`

### \`auto\` parameters (C++20)

\`\`\`cpp
auto add(auto a, auto b) { return a + b; }   // an abbreviated function template
\`\`\`

Exactly equivalent to the two-parameter template above, just shorter.

### Non-type template parameters

A template parameter can be a **value** known at compile time, not a type:

\`\`\`cpp
template <int Size>
int bufferCapacity() { return Size * 2; }

bufferCapacity<10>();      // returns 20, computed at compile time
\`\`\`

This is how \`std::array<int, 5>\` works: the 5 is a non-type parameter, which is why the size is part of the type and why it must be a constant.

### Specialization

A specific type can get its own implementation:

\`\`\`cpp
template <typename T>
void describe(T value) { std::cout << "generic\\n"; }

template <>
void describe<bool>(bool value) { std::cout << "boolean\\n"; }
\`\`\`

Use sparingly — overloading is usually clearer.

### Where template errors come from

An error inside a template instantiation reports the template's internals, several frames deep. Read the **last** "in instantiation of" line to find *your* call site.`,
      objectives: [
        'Use multiple type parameters and deduced return types',
        'Explain non-type template parameters',
      ],
      questions: [
        {
          id: 'z11-m4-q1',
          kind: 'choice',
          prompt: 'Why does `maxOf(3, 7.5)` fail for `template <typename T> T maxOf(T, T)`?',
          options: [
            'Templates cannot take two arguments',
            'T would have to be both int and double at once',
            'Mixed types require a specialization',
            'Deduction never works with literals',
          ],
          answerIndex: 1,
          explanation:
            'A single parameter must deduce to a single type, and the two arguments disagree. Fix it with `maxOf<double>(3, 7.5)` or two type parameters.',
        },
        {
          id: 'z11-m4-q2',
          kind: 'choice',
          prompt: 'In `std::array<int, 5>`, what is the `5`?',
          options: [
            'A type parameter',
            'A non-type template parameter — a compile-time value',
            'A default argument',
            'A runtime size',
          ],
          answerIndex: 1,
          explanation:
            'It is a value baked into the type, which is why `std::array<int,5>` and `std::array<int,6>` are different types and why the size must be a constant expression.',
        },
        {
          id: 'z11-m4-q3',
          kind: 'choice',
          prompt: 'Why do template definitions usually live in headers?',
          options: [
            'Convention',
            'The compiler needs the full definition at each point of instantiation',
            'Templates cannot be compiled separately by any compiler',
            'Headers compile faster',
          ],
          answerIndex: 1,
          explanation:
            'Instantiation generates code from the body, so the body must be visible wherever the template is used. A template in a `.cpp` produces undefined-symbol errors elsewhere.',
        },
        {
          id: 'z11-m4-q4',
          kind: 'fill',
          prompt:
            'Complete the template header for a function with two independent type parameters:\n\n`template <typename T, ______ U>`',
          accepted: ['typename', 'class'],
          explanation:
            'Each parameter needs its own `typename` (or the equivalent `class`). `template <typename T, U>` is a syntax error.',
        },
      ],
    },
    {
      id: 'z11-m5',
      title: 'The Loom Test',
      lesson: 'Chapter 11 summary and quiz',
      kind: 'code',
      xp: 125,
      tagline: 'Templates, overloads and defaults in one weave.',
      briefing: `### Your mission

Build a small generic toolkit:

1. \`template <typename T> T sumOf(T a, T b, T c)\` — returns the sum of three values.
2. \`template <typename T> void show(std::string_view label, T value)\` — prints \`label=value\`.
3. An overload \`void show(std::string_view label, bool value)\` — prints \`label=true\` / \`label=false\`.

\`main\` reads an int, a double and an int flag (0 or 1), then prints:

\`\`\`text
Input:  1 2 3  1.5 2.5 3.5  1

Output:
ints=6
doubles=7.50
flag=true
\`\`\`

The doubles line is printed with two decimal places.

*(Note: the \`bool\` overload is preferred over the template for a \`bool\` argument — a non-template function wins against a template when both match equally well.)*`,
      objectives: [
        'Combine a function template with a non-template overload',
        'Observe that an exact non-template match beats a template',
      ],
      challenge: {
        starter: `#include <iomanip>
#include <iostream>
#include <string_view>

// template <typename T> T sumOf(T a, T b, T c)

// template <typename T> void show(std::string_view label, T value)

// void show(std::string_view label, bool value)


int main()
{
    int a {};
    int b {};
    int c {};
    double x {};
    double y {};
    double z {};
    int flag {};
    std::cin >> a >> b >> c >> x >> y >> z >> flag;

    show("ints", sumOf(a, b, c));
    std::cout << std::fixed << std::setprecision(2);
    show("doubles", sumOf(x, y, z));
    show("flag", flag != 0);

    return 0;
}
`,
        solution: `#include <iomanip>
#include <iostream>
#include <string_view>

template <typename T>
T sumOf(T a, T b, T c)
{
    return a + b + c;
}

template <typename T>
void show(std::string_view label, T value)
{
    std::cout << label << '=' << value << '\\n';
}

void show(std::string_view label, bool value)
{
    std::cout << label << '=' << (value ? "true" : "false") << '\\n';
}

int main()
{
    int a {};
    int b {};
    int c {};
    double x {};
    double y {};
    double z {};
    int flag {};
    std::cin >> a >> b >> c >> x >> y >> z >> flag;

    show("ints", sumOf(a, b, c));
    std::cout << std::fixed << std::setprecision(2);
    show("doubles", sumOf(x, y, z));
    show("flag", flag != 0);

    return 0;
}
`,
        tests: [
          {
            name: 'Flag true',
            stdin: '1 2 3 1.5 2.5 3.5 1',
            expected: 'ints=6\ndoubles=7.50\nflag=true',
            match: 'lines',
          },
          {
            name: 'Flag false',
            stdin: '10 20 30 0.1 0.2 0.3 0',
            expected: 'ints=60\ndoubles=0.60\nflag=false',
            match: 'lines',
          },
          {
            name: 'Negatives',
            stdin: '-1 -2 -3 -1.0 -2.0 -3.0 1',
            expected: 'ints=-6\ndoubles=-6.00\nflag=true',
            match: 'lines',
          },
        ],
        sourceRules: [
          {
            description: 'defines the sumOf template',
            pattern: 'template\\s*<\\s*typename\\s+\\w+\\s*>\\s*\\w+\\s+sumOf',
            flags: 's',
            mustMatch: true,
            violationMessage: 'Define `sumOf` as a template, not as separate int and double versions.',
          },
          {
            description: 'provides a bool overload of show',
            pattern: 'void\\s+show\\s*\\([^)]*bool\\s+\\w+\\s*\\)',
            mustMatch: true,
            violationMessage:
              'Add the non-template `void show(std::string_view label, bool value)` overload.',
          },
        ],
        hints: [
          'The two `show` definitions have the same name; the compiler prefers the non-template for a `bool`.',
          '`sumOf` is a one-liner: `return a + b + c;`.',
          "Print the words with a conditional: `(value ? \"true\" : \"false\")`.",
        ],
      },
    },
    {
      id: 'z11-m6',
      title: 'Pattern Review',
      lesson: 'Chapter 11 review',
      kind: 'concept',
      xp: 55,
      tagline: 'When to overload, when to default, when to template.',
      briefing: `| Need | Tool |
| --- | --- |
| Same logic, several types | **function template** |
| Genuinely different logic per type | **overloads** |
| One logic, optional extra settings | **default arguments** |
| Forbid a particular call | **\`= delete\`** |

### Priority in resolution

For a given call the compiler prefers, in order: an exact non-template match → a better-matching non-template → a template instantiation. A non-template function beats a template when both match equally well.

### Pitfalls recap

- Return type never differentiates overloads.
- A single \`T\` must deduce to one type across all arguments.
- Defaults go in the declaration only, and must be rightmost.
- Never give a defaulted parameter *and* an overload of the shorter signature.
- Template definitions belong in headers.`,
      objectives: ['Choose the right generic mechanism for a problem'],
      questions: [
        {
          id: 'z11-m6-q1',
          kind: 'choice',
          prompt:
            'You have `template <typename T> void log(T);` and `void log(int);`. Which runs for `log(5)`?',
          options: [
            'The template, instantiated for int',
            'The non-template `log(int)`',
            'Ambiguous',
            'Depends on declaration order',
          ],
          answerIndex: 1,
          explanation:
            'An exact non-template match wins. The template is only instantiated when no non-template candidate matches as well.',
        },
        {
          id: 'z11-m6-q2',
          kind: 'choice',
          prompt: 'Which is invalid?',
          options: [
            'void f(int a, int b = 2);',
            'void f(int a = 1, int b);',
            'void f(int a = 1, int b = 2);',
            'void f(int a, int b, int c = 3);',
          ],
          answerIndex: 1,
          explanation:
            'Defaults must be rightmost: once a parameter has one, every parameter to its right needs one too — otherwise a single argument could not be matched unambiguously.',
        },
        {
          id: 'z11-m6-q3',
          kind: 'choice',
          prompt: 'Two functions that do completely different things should…',
          options: [
            'be overloads of one name',
            'have different names',
            'be a template with a specialization',
            'use default arguments',
          ],
          answerIndex: 1,
          explanation:
            'Overloading means "the same operation on different types". Reusing one name for unrelated behaviour misleads every future reader.',
        },
      ],
    },
  ],
};
