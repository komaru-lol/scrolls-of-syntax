import type { Zone } from '../types';

export const zone04: Zone = {
  id: 'zone-04',
  chapter: 'Chapter 4',
  chapterTitle: 'Fundamental Data Types',
  codename: 'The Elemental Vault',
  summary:
    'Bits and bytes, void, integer sizes and ranges, signed and unsigned, fixed-width types, floating point, bool, char, and `sizeof`.',
  story:
    'Deep in the Vault, ARCHON stored the elements from which all data is made. Every scroll here describes one primitive type — how wide it is, what it can hold, and how it breaks when you ask too much of it.',
  badge: {
    id: 'badge-type-shaper',
    name: 'Type Shaper',
    glyph: '◈',
    description: 'Mastered the fundamental types, their ranges and their failure modes.',
  },
  crystals: 30,
  missions: [
    {
      id: 'z04-m1',
      title: 'Bits, Bytes and Types',
      lesson: '4.1 / 4.2 — Introduction to fundamental data types',
      kind: 'concept',
      xp: 50,
      tagline: 'Memory is just numbered boxes. Types say how to read them.',
      briefing: `Memory is a long row of **bytes**, each with its own address. A byte is 8 **bits**, and a bit is one 0 or 1.

A byte holding \`01000001\` is just a pattern. Its meaning comes entirely from the **type** you use to read it:

- as a \`char\` → the letter \`'A'\`
- as an \`unsigned char\` → the number 65
- as part of a 4-byte \`int\` → one quarter of some larger value

That is the whole purpose of a type: it tells the compiler how many bytes an object occupies and how to interpret them.

### The fundamental types

| Category | Types |
| --- | --- |
| Integral | \`short\`, \`int\`, \`long\`, \`long long\` |
| Character | \`char\`, \`wchar_t\`, \`char8_t\`, \`char16_t\`, \`char32_t\` |
| Floating point | \`float\`, \`double\`, \`long double\` |
| Boolean | \`bool\` |
| Null pointer | \`std::nullptr_t\` |
| No type | \`void\` |

### \`void\`

\`void\` means "no type". Its only everyday use is a function that returns nothing:

\`\`\`cpp
void logStatus() { std::cout << "ok\\n"; }
\`\`\`

You cannot define \`void x;\` — a variable with no type would occupy no space and hold nothing.`,
      objectives: [
        'Explain how a type gives meaning to a pattern of bits',
        'List the fundamental type categories',
      ],
      questions: [
        {
          id: 'z04-m1-q1',
          kind: 'choice',
          prompt: 'How many bits are in one byte?',
          options: ['4', '8', '16', 'It depends on the compiler'],
          answerIndex: 1,
          explanation:
            'A byte is 8 bits on every platform you are likely to meet (C++ guarantees *at least* 8). The size of an `int` in bytes, by contrast, genuinely does vary.',
        },
        {
          id: 'z04-m1-q2',
          kind: 'choice',
          prompt: 'What is the main job of a data type?',
          options: [
            'To give the variable a name',
            'To tell the compiler how much memory to use and how to interpret it',
            'To decide where in memory the variable is stored',
            'To prevent the variable from changing',
          ],
          answerIndex: 1,
          explanation:
            'Size plus interpretation. The same bits are a number, a character or part of something larger depending purely on the type used to read them.',
        },
        {
          id: 'z04-m1-q3',
          kind: 'choice',
          prompt: 'Which is a legal use of `void`?',
          options: [
            'void reading;',
            'void logStatus();',
            'void array[10];',
            'int x { void };',
          ],
          answerIndex: 1,
          explanation:
            '`void` is only meaningful as "this function returns nothing" (and, later, in `void*` pointers). A `void` variable cannot exist.',
        },
      ],
    },
    {
      id: 'z04-m2',
      title: 'Signed Integers and Overflow',
      lesson: '4.4 — Signed integers',
      kind: 'concept',
      xp: 60,
      tagline: 'Every box has a lid. Push past it and the number wraps.',
      briefing: `An integer type is **signed** by default — it holds negatives as well as positives. The width decides the range.

| Type | Typical size | Typical range |
| --- | --- | --- |
| \`short\` | 2 bytes | −32,768 … 32,767 |
| \`int\` | 4 bytes | −2,147,483,648 … 2,147,483,647 |
| \`long\` | 4 or 8 bytes | at least as wide as \`int\` |
| \`long long\` | 8 bytes | about ±9.2 × 10¹⁸ |

C++ guarantees only *minimum* sizes, and that each is at least as wide as the one before. An \`int\` is 4 bytes on every mainstream desktop platform, but the standard does not promise it.

### Overflow

Exceed the range of a **signed** integer and you get **undefined behaviour**:

\`\`\`cpp
int big { 2147483647 };   // the maximum int
big = big + 1;            // UB — in practice often -2147483648
\`\`\`

In practice it usually wraps to the most negative value, but because it is UB the compiler is entitled to assume it never happens — and will optimise on that assumption. \`if (big + 1 < big)\` can be compiled to \`false\` unconditionally.

### Integer division truncates

\`\`\`cpp
std::cout << 7 / 2;     // 3, not 3.5
std::cout << -7 / 2;    // -3 — truncates toward zero
\`\`\`

When both operands are integers, the result is an integer and the fractional part is discarded. This is the single most common semantic error in beginner C++.`,
      objectives: [
        'State the practical ranges of the signed integer types',
        'Recognise signed overflow and integer division as bug sources',
      ],
      questions: [
        {
          id: 'z04-m2-q1',
          kind: 'choice',
          prompt: 'What does `std::cout << 9 / 4;` print?',
          options: ['2.25', '2', '3', '2.0'],
          answerIndex: 1,
          explanation:
            'Both operands are `int`, so the division is integer division: the result is 2 and the remainder is discarded. To get 2.25 at least one operand must be floating point — `9.0 / 4`.',
        },
        {
          id: 'z04-m2-q2',
          kind: 'choice',
          prompt: 'Adding 1 to the largest possible `int` is…',
          options: [
            'guaranteed to wrap to the smallest int',
            'undefined behaviour',
            'a compiler error',
            'automatically widened to a long long',
          ],
          answerIndex: 1,
          explanation:
            'Signed overflow is UB. It commonly *looks* like wrapping, but the compiler may legally assume overflow never happens and optimise accordingly — which is how overflow checks written as `a + 1 < a` get silently deleted.',
        },
        {
          id: 'z04-m2-q3',
          kind: 'choice',
          prompt: 'Which statement about integer sizes is accurate?',
          options: [
            '`int` is always exactly 4 bytes',
            'C++ guarantees minimum sizes; actual sizes are implementation-defined',
            '`long` is always larger than `int`',
            '`short` is always 1 byte',
          ],
          answerIndex: 1,
          explanation:
            'The standard sets minimums and an ordering (`short` ≤ `int` ≤ `long` ≤ `long long`). On 64-bit Linux `long` is 8 bytes; on 64-bit Windows it is 4. When the exact width matters, use a fixed-width type.',
        },
      ],
    },
    {
      id: 'z04-m3',
      title: 'Unsigned and Fixed-Width',
      lesson: '4.5 / 4.6 — Unsigned integers and fixed-width integers',
      kind: 'concept',
      xp: 60,
      tagline: 'Non-negative sounds safer. It is not.',
      briefing: `An **unsigned** integer holds only values ≥ 0, trading the negative half of the range for twice the positive reach.

\`\`\`cpp
unsigned int pods { 10 };   // 0 … 4,294,967,295
\`\`\`

### Why unsigned is a trap

**Wrap-around is defined, and it is silent:**

\`\`\`cpp
unsigned int pods { 3 };
pods = pods - 5;            // not -2: 4294967294
\`\`\`

**Mixed comparisons convert the signed operand to unsigned:**

\`\`\`cpp
unsigned int count { 5 };
int delta { -1 };
if (delta < count)          // false! -1 becomes 4294967295
    std::cout << "never printed\\n";
\`\`\`

Guidance from the C++ Core Guidelines and learncpp alike: **prefer signed integers**, even for quantities that cannot be negative. Use unsigned only for bit manipulation and where wrap-around is genuinely wanted.

(The standard library's \`.size()\` returns unsigned, which is widely considered a historical mistake. Mind the comparison when you use it.)

### Fixed-width integers

\`<cstdint>\` provides types whose widths are exact:

\`\`\`cpp
#include <cstdint>
std::int16_t  small { 1000 };    // exactly 16 bits, signed
std::int32_t  medium { 70000 };  // exactly 32 bits, signed
std::uint8_t  flags { 0b1010 };  // exactly 8 bits, unsigned
std::int64_t  huge {};           // exactly 64 bits, signed
\`\`\`

Use these when the width matters — file formats, network protocols, hardware registers. For ordinary counting, plain \`int\` is the right default.

Also useful: \`std::int_fast32_t\` (at least 32 bits, fastest available) and \`std::int_least32_t\` (at least 32 bits, smallest available).`,
      objectives: [
        'Explain why mixing signed and unsigned is hazardous',
        'Choose fixed-width types when exact size matters',
      ],
      questions: [
        {
          id: 'z04-m3-q1',
          kind: 'choice',
          prompt: 'What does this print?',
          code: 'unsigned int pods { 3 };\nstd::cout << pods - 5;',
          options: ['-2', '0', 'A very large positive number', 'Undefined behaviour'],
          answerIndex: 2,
          explanation:
            'Unsigned arithmetic wraps *by definition* — it is modulo 2ⁿ, not UB. The result is 4294967294 on a 32-bit `unsigned int`. Defined, silent, and almost never what you wanted.',
        },
        {
          id: 'z04-m3-q2',
          kind: 'choice',
          prompt: 'Why is `if (-1 < someUnsignedValue)` dangerous?',
          options: [
            'It is a compiler error',
            'The -1 is converted to a huge unsigned value, so the test can be false',
            'Unsigned values cannot be compared',
            'It always evaluates to true',
          ],
          answerIndex: 1,
          explanation:
            'The usual arithmetic conversions turn the signed operand unsigned, and −1 becomes the maximum unsigned value. Good compilers warn ("comparison of integer expressions of different signedness") — another reason to keep warnings on.',
        },
        {
          id: 'z04-m3-q3',
          kind: 'fill',
          prompt:
            'You need an integer that is exactly 32 bits wide and signed, on every platform. Write the type (as `std::…`):\n\n`______ value {};`',
          accepted: ['std::int32_t', 'int32_t', 'std::int32_t '],
          explanation:
            '`std::int32_t` from `<cstdint>` is exactly 32 bits. Plain `int` is *usually* 32 bits but the standard does not promise it.',
        },
        {
          id: 'z04-m3-q4',
          kind: 'choice',
          prompt: 'For a variable counting crew members (never negative), the recommended type is…',
          options: [
            '`unsigned int`, since it cannot be negative',
            '`int`, because signed arithmetic fails loudly rather than silently',
            '`std::uint8_t`, to save memory',
            '`short`, as crews are small',
          ],
          answerIndex: 1,
          explanation:
            'Modern guidance prefers signed integers for quantities. A negative count is a *bug worth seeing*; with unsigned it becomes four billion and the bug hides.',
        },
      ],
    },
    {
      id: 'z04-m4',
      title: 'Floating Point',
      lesson: '4.8 — Floating point numbers',
      kind: 'code',
      xp: 100,
      tagline: 'Fractions, approximately.',
      briefing: `Floating-point types hold numbers with a fractional part:

| Type | Typical size | Significant digits |
| --- | --- | --- |
| \`float\` | 4 bytes | ~7 |
| \`double\` | 8 bytes | ~16 |
| \`long double\` | 8–16 bytes | varies |

**Default to \`double\`.** \`float\` runs out of precision quickly and rarely saves anything worth having.

\`\`\`cpp
double ratio { 3.5 };      // literals are double by default
float small { 3.5f };      // f suffix makes a float literal
double tiny { 1.2e-6 };    // scientific notation
\`\`\`

### They are approximations

A fixed number of bits cannot represent every real number, so most values are stored *approximately*:

\`\`\`cpp
std::cout << 0.1 + 0.2;    // 0.3 — but not exactly 0.3 internally
\`\`\`

**Never compare floating-point values with \`==\`.** Compare the difference against a small tolerance instead:

\`\`\`cpp
if (std::abs(a - b) < 0.0001) { /* close enough */ }
\`\`\`

### Printing precision

\`std::cout\` shows 6 significant digits by default. Change it with \`std::setprecision\` from \`<iomanip>\`:

\`\`\`cpp
#include <iomanip>
std::cout << std::fixed << std::setprecision(2) << 3.14159;   // 3.14
\`\`\`

\`std::fixed\` means "digits after the decimal point"; without it, \`setprecision\` counts *significant* digits.

### Your mission

Read two integers — a distance in metres and a time in seconds — and print the speed in metres per second to **exactly two decimal places**.

\`\`\`text
Input:  100 7
Output: 14.29 m/s
\`\`\`

Watch for integer division: cast at least one operand to \`double\` first.`,
      objectives: [
        'Use `double` and avoid integer division when a fraction is wanted',
        'Format output with `std::fixed` and `std::setprecision`',
      ],
      challenge: {
        starter: `#include <iomanip>
#include <iostream>

int main()
{
    int metres {};
    int seconds {};
    std::cin >> metres >> seconds;

    // Print the speed to two decimal places, followed by " m/s"
    
    return 0;
}
`,
        solution: `#include <iomanip>
#include <iostream>

int main()
{
    int metres {};
    int seconds {};
    std::cin >> metres >> seconds;

    double speed { static_cast<double>(metres) / seconds };

    std::cout << std::fixed << std::setprecision(2) << speed << " m/s\\n";

    return 0;
}
`,
        tests: [
          { name: 'Repeating decimal', stdin: '100 7', expected: '14.29 m/s', match: 'lines' },
          { name: 'Exact division', stdin: '100 4', expected: '25.00 m/s', match: 'lines' },
          { name: 'Slower than 1 m/s', stdin: '3 8', expected: '0.38 m/s', match: 'lines' },
          { name: 'Zero distance', stdin: '0 5', expected: '0.00 m/s', match: 'lines' },
        ],
        sourceRules: [
          {
            description: 'uses std::setprecision',
            pattern: 'setprecision\\s*\\(\\s*2\\s*\\)',
            mustMatch: true,
            violationMessage:
              'Use `std::setprecision(2)` (with `std::fixed`) to control the number of decimal places.',
          },
          {
            description: 'avoids integer division',
            pattern: 'static_cast\\s*<\\s*double\\s*>|double\\s+\\w+\\s*\\{\\s*\\w+\\s*\\}\\s*;|1\\.0\\s*\\*',
            mustMatch: true,
            violationMessage:
              '`metres / seconds` with two `int`s truncates. Convert one operand first, e.g. `static_cast<double>(metres) / seconds`.',
          },
        ],
        hints: [
          '`std::fixed` plus `std::setprecision(2)` gives exactly two digits after the point.',
          'Convert before dividing: `static_cast<double>(metres) / seconds`.',
          'Both manipulators come from `<iomanip>`, already included for you.',
        ],
      },
    },
    {
      id: 'z04-m5',
      title: 'Booleans',
      lesson: '4.9 — Boolean values',
      kind: 'code',
      xp: 85,
      tagline: 'True, false, and the trap of printing them.',
      briefing: `\`bool\` holds exactly \`true\` or \`false\`.

\`\`\`cpp
bool shieldsUp { true };
bool breached { false };
\`\`\`

### Printing a bool

\`std::cout\` prints bools as \`1\` and \`0\` by default. For words, use \`std::boolalpha\`:

\`\`\`cpp
std::cout << shieldsUp;                     // 1
std::cout << std::boolalpha << shieldsUp;   // true
\`\`\`

The manipulator is **sticky** — it stays in effect until you set \`std::noboolalpha\`.

### Reading a bool

\`std::cin >> myBool\` expects \`0\` or \`1\` by default; with \`std::boolalpha\` set on \`std::cin\`, it expects the words \`true\`/\`false\`.

### Conversions

Any non-zero number converts to \`true\`; zero converts to \`false\`.

\`\`\`cpp
if (coreTemp)      // true whenever coreTemp != 0
\`\`\`

Legal, but be explicit — \`if (coreTemp != 0)\` says what you mean.

### Functions returning bool

Name them as questions, so the call site reads like English:

\`\`\`cpp
bool isCritical(int temperature) { return temperature >= 200; }

if (isCritical(coreTemp)) { /* … */ }
\`\`\`

### Your mission

Write \`bool isCritical(int temperature)\` returning \`true\` when the temperature is **200 or above**. Read one integer and print:

\`\`\`text
Input:  210
Output: critical: true

Input:  199
Output: critical: false
\`\`\`

Print the words, not 1 and 0.`,
      objectives: [
        'Return and use a `bool` from a predicate function',
        'Print bools as words with `std::boolalpha`',
      ],
      challenge: {
        starter: `#include <iostream>

// bool isCritical(int temperature) — true at 200 or above


int main()
{
    int temperature {};
    std::cin >> temperature;

    // Print: critical: true   (or false)
    
    return 0;
}
`,
        solution: `#include <iostream>

bool isCritical(int temperature)
{
    return temperature >= 200;
}

int main()
{
    int temperature {};
    std::cin >> temperature;

    std::cout << "critical: " << std::boolalpha << isCritical(temperature) << '\\n';

    return 0;
}
`,
        tests: [
          { name: 'Above threshold', stdin: '210', expected: 'critical: true', match: 'lines' },
          { name: 'Just below', stdin: '199', expected: 'critical: false', match: 'lines' },
          { name: 'Exactly 200', stdin: '200', expected: 'critical: true', match: 'lines' },
          { name: 'Negative', stdin: '-40', expected: 'critical: false', match: 'lines' },
        ],
        sourceRules: [
          {
            description: 'defines a bool-returning isCritical',
            pattern: 'bool\\s+isCritical\\s*\\(\\s*int\\s+\\w+\\s*\\)',
            mustMatch: true,
            violationMessage: 'Define `bool isCritical(int temperature)` — it must return `bool`.',
          },
          {
            description: 'uses std::boolalpha',
            pattern: 'boolalpha',
            mustMatch: true,
            violationMessage:
              'Print the words with `std::boolalpha` rather than converting to text by hand.',
          },
        ],
        hints: [
          'A comparison already *is* a bool: `return temperature >= 200;`.',
          '"200 or above" means `>=`, not `>`.',
          "`std::cout << \"critical: \" << std::boolalpha << isCritical(temperature) << '\\n';`",
        ],
      },
    },
    {
      id: 'z04-m6',
      title: 'Characters',
      lesson: '4.11 — Chars',
      kind: 'concept',
      xp: 55,
      tagline: 'One byte, two personalities.',
      briefing: `A \`char\` holds a single character — stored as its numeric **ASCII** code.

\`\`\`cpp
char grade { 'A' };     // single quotes: one character
char digit { '7' };     // the character 7, whose code is 55
\`\`\`

**Single quotes make a \`char\`; double quotes make a string.** \`'A'\` is one byte; \`"A"\` is two (the letter plus a terminating null).

### It is a number wearing a hat

\`\`\`cpp
char letter { 'A' };
std::cout << letter;                        // A
std::cout << static_cast<int>(letter);      // 65
std::cout << static_cast<char>(letter + 1); // B
\`\`\`

Because \`'a'\`–\`'z'\` are consecutive in ASCII, \`letter - 'a'\` gives a 0-based position in the alphabet — a trick you will use often.

### Reading characters

\`std::cin >> ch\` skips whitespace and reads one character. To read a space or newline too, use \`std::cin.get(ch)\`.

### Escape sequences

| Escape | Meaning |
| --- | --- |
| \`\\n\` | newline |
| \`\\t\` | tab |
| \`\\'\` | single quote |
| \`\\"\` | double quote |
| \`\\\\\` | backslash |
| \`\\0\` | null character |

### \`char\` signedness

Whether plain \`char\` is signed is implementation-defined. When you want a byte of data rather than a character, say \`std::int8_t\` or \`unsigned char\` explicitly.`,
      objectives: [
        'Distinguish `char` literals from string literals',
        'Convert between a character and its numeric code',
      ],
      questions: [
        {
          id: 'z04-m6-q1',
          kind: 'choice',
          prompt: "What is the difference between `'A'` and `\"A\"`?",
          options: [
            'None — both are a char',
            "`'A'` is a single char; `\"A\"` is a string of two bytes including a null terminator",
            "`\"A\"` is a char; `'A'` is a string",
            "`'A'` only works inside std::cout",
          ],
          answerIndex: 1,
          explanation:
            "Single quotes make a one-byte `char`. Double quotes make a C-style string literal — an array of `char` ending in `'\\0'`.",
        },
        {
          id: 'z04-m6-q2',
          kind: 'choice',
          prompt: 'What does this print?',
          code: "char letter { 'C' };\nstd::cout << static_cast<int>(letter);",
          options: ['C', '67', '3', '0'],
          answerIndex: 1,
          explanation:
            "A `char` *is* its numeric code; casting to `int` just stops `std::cout` from formatting it as a character. `'A'` is 65, so `'C'` is 67.",
        },
        {
          id: 'z04-m6-q3',
          kind: 'fill',
          prompt:
            "Given `char c` holding a lowercase letter, complete the expression giving its 0-based position in the alphabet:\n\n`int position { c - ______ };`",
          accepted: ["'a'", "'a' ", '97'],
          explanation:
            "Subtracting `'a'` maps `'a'`→0, `'b'`→1 and so on, because the lowercase letters are consecutive in ASCII. Writing `'a'` is far clearer than writing 97.",
        },
        {
          id: 'z04-m6-q4',
          kind: 'choice',
          prompt: 'How many characters does the string literal `"a\\nb"` contain (excluding the null)?',
          options: ['2', '3', '4', '5'],
          answerIndex: 1,
          explanation:
            '`\\n` is a single escape sequence representing one newline character, so the literal is `a`, newline, `b` — three characters.',
        },
      ],
    },
    {
      id: 'z04-m7',
      title: 'Measuring the Elements',
      lesson: '4.3 — Object sizes and the sizeof operator',
      kind: 'code',
      xp: 90,
      tagline: 'Ask the compiler how big things really are.',
      briefing: `\`sizeof\` returns the size **in bytes** of a type or object. It is evaluated entirely at compile time.

\`\`\`cpp
std::cout << sizeof(int);       // 4 on most platforms
std::cout << sizeof(double);    // 8
std::cout << sizeof(char);      // 1, always — by definition
\`\`\`

\`sizeof\` yields an unsigned type (\`std::size_t\`), which is why it provokes sign-comparison warnings when mixed with \`int\`.

### Why sizes matter

- A \`short\` cannot hold 100,000.
- An \`int\` cannot hold the world's population.
- Copying a large object costs more than copying a small one.

### Ranges from the library

\`<limits>\` reports the actual range of any arithmetic type on the platform you are compiling for:

\`\`\`cpp
#include <limits>
std::cout << std::numeric_limits<int>::max();    // 2147483647
std::cout << std::numeric_limits<int>::min();    // -2147483648
\`\`\`

Always prefer this to a hard-coded constant — it is correct by construction on every platform.

### Your mission

Print a table of sizes, exactly:

\`\`\`text
char=1
int=4
double=8
\`\`\`

Use \`sizeof\` for each — do not hard-code the numbers. The archive terminal compiles for a 32-bit WebAssembly target, where \`int\` is 4 bytes and \`double\` is 8.`,
      objectives: ['Use `sizeof` on fundamental types', 'Know that `<limits>` reports real ranges'],
      challenge: {
        starter: `#include <iostream>

int main()
{
    // Print char=, int= and double= sizes using sizeof
    
    return 0;
}
`,
        solution: `#include <iostream>

int main()
{
    std::cout << "char=" << sizeof(char) << '\\n';
    std::cout << "int=" << sizeof(int) << '\\n';
    std::cout << "double=" << sizeof(double) << '\\n';

    return 0;
}
`,
        tests: [
          {
            name: 'Reports the three sizes',
            expected: 'char=1\nint=4\ndouble=8',
            match: 'lines',
          },
          {
            name: 'Three lines, exactly as specified',
            expected: 'char=1\nint=4\ndouble=8\n',
            match: 'exact',
            failureHint:
              'One line per type, in the order char, int, double — no spaces around the `=`, nothing else printed.',
          },
        ],
        sourceRules: [
          {
            description: 'uses sizeof',
            pattern: 'sizeof',
            mustMatch: true,
            violationMessage:
              'Ask the compiler with `sizeof(int)` rather than typing the number — that is the whole point of the operator.',
          },
        ],
        hints: [
          '`sizeof(char)` can be streamed straight into `std::cout`.',
          'One `std::cout` line per type keeps it readable.',
          '`std::cout << "int=" << sizeof(int) << \'\\n\';`',
        ],
      },
    },
    {
      id: 'z04-m8',
      title: 'Vault Inventory',
      lesson: 'Chapter 4 summary and quiz',
      kind: 'code',
      xp: 125,
      tagline: 'Pick the right type, every time.',
      briefing: `A final test of type selection and arithmetic care.

### Your mission

Read three values:

1. an \`int\` — the number of sensor pods
2. an \`int\` — total faults recorded
3. an \`int\` — a core temperature in Celsius

Print exactly three lines:

\`\`\`text
faults-per-pod=<double, 2 decimal places>
over-threshold=<true|false, as words>
grade=<a char>
\`\`\`

Rules:

- **faults-per-pod** is faults ÷ pods as a true fraction (if pods is 0, print \`0.00\`).
- **over-threshold** is \`true\` when the temperature is above 150.
- **grade** is \`'A'\` when faults-per-pod is below 1.0, \`'B'\` when below 3.0, otherwise \`'C'\`.

\`\`\`text
Input:  4 10 160
Output:
faults-per-pod=2.50
over-threshold=true
grade=B
\`\`\``,
      objectives: [
        'Select appropriate types for each quantity',
        'Combine floating-point formatting, bools and chars in one program',
      ],
      challenge: {
        starter: `#include <iomanip>
#include <iostream>

int main()
{
    int pods {};
    int faults {};
    int temperature {};
    std::cin >> pods >> faults >> temperature;

    // Produce the three report lines.
    
    return 0;
}
`,
        solution: `#include <iomanip>
#include <iostream>

int main()
{
    int pods {};
    int faults {};
    int temperature {};
    std::cin >> pods >> faults >> temperature;

    double perPod { 0.0 };
    if (pods != 0)
        perPod = static_cast<double>(faults) / pods;

    char grade { 'C' };
    if (perPod < 1.0)
        grade = 'A';
    else if (perPod < 3.0)
        grade = 'B';

    std::cout << std::fixed << std::setprecision(2);
    std::cout << "faults-per-pod=" << perPod << '\\n';
    std::cout << "over-threshold=" << std::boolalpha << (temperature > 150) << '\\n';
    std::cout << "grade=" << grade << '\\n';

    return 0;
}
`,
        tests: [
          {
            name: 'Grade B, hot core',
            stdin: '4 10 160',
            expected: 'faults-per-pod=2.50\nover-threshold=true\ngrade=B',
            match: 'lines',
          },
          {
            name: 'Grade A, cool core',
            stdin: '10 3 90',
            expected: 'faults-per-pod=0.30\nover-threshold=false\ngrade=A',
            match: 'lines',
          },
          {
            name: 'Grade C',
            stdin: '2 9 151',
            expected: 'faults-per-pod=4.50\nover-threshold=true\ngrade=C',
            match: 'lines',
          },
          {
            name: 'No pods',
            stdin: '0 5 150',
            expected: 'faults-per-pod=0.00\nover-threshold=false\ngrade=A',
            match: 'lines',
          },
        ],
        sourceRules: [
          {
            description: 'uses boolalpha for the threshold line',
            pattern: 'boolalpha',
            mustMatch: true,
            violationMessage: 'Print `true`/`false` with `std::boolalpha`.',
          },
          {
            description: 'avoids integer division for faults-per-pod',
            pattern: 'static_cast\\s*<\\s*double\\s*>|1\\.0\\s*\\*',
            mustMatch: true,
            violationMessage:
              'Convert to `double` before dividing, or `faults / pods` will truncate to a whole number.',
          },
        ],
        hints: [
          'Guard the division: if `pods` is 0, leave `perPod` at 0.0.',
          'Set `std::fixed` and `std::setprecision(2)` once — they are sticky.',
          'Chain the grade tests with `if` / `else if`, checking the smallest bound first.',
        ],
      },
    },
    {
      id: 'z04-duel',
      title: 'The Vault Assayer',
      lesson: 'Chapter 4 — prediction duel',
      kind: 'predict',
      xp: 130,
      tagline: 'Four programs that are not lying to you. They are just not saying what you think.',
      briefing: `Every round here is a place where a fundamental type behaves exactly as specified and not at all as expected.

That combination is what makes these particular bugs expensive. Nothing crashes, nothing warns, and the output looks plausible — so the program ships and the wrong number travels downstream until something far away stops making sense.

Predict each one before it runs. The rounds you get wrong are, precisely, the assumptions worth correcting now rather than at two in the morning six months from now.`,
      objectives: [
        'Predict what arithmetic on a `char` produces',
        'Explain why a floating-point value can print as `0.3` and still not equal `0.3`',
        'Recognise unsigned wraparound for what it is',
      ],
      duel: {
        opponent: 'The Vault Assayer',
        premise: 'Four readings from the Vault, every one of them technically correct.',
        rounds: [
          {
            id: 'z04-duel-r1',
            code: `#include <iostream>

int main()
{
    char grade { 'A' };

    std::cout << grade << '\\n';
    std::cout << grade + 1 << '\\n';

    return 0;
}
`,
            output: 'A\n66\n',
            trap: 'Arithmetic on a `char` promotes it to `int`',
            explanation: `A \`char\` holds a small integer — \`'A'\` is 65 in ASCII — and \`std::cout\` has a special overload that prints it as a character. That is the first line.

The moment you do arithmetic on it, though, the \`char\` is **integer-promoted** to \`int\`, so \`grade + 1\` is the \`int\` 66 and \`std::cout\` prints it as a number. To get \`'B'\` you have to convert the result back: \`static_cast<char>(grade + 1)\`.`,
            hint: 'What is the *type* of `grade + 1`? `std::cout` prints a `char` and an `int` very differently.',
          },
          {
            id: 'z04-duel-r2',
            code: `#include <iostream>

int main()
{
    double a { 0.1 };
    double b { 0.2 };

    std::cout << (a + b == 0.3) << '\\n';
    std::cout << (a + b) << '\\n';

    return 0;
}
`,
            output: '0\n0.3\n',
            trap: 'The printed value is not the stored value',
            explanation: `This is the single most useful round in the duel, because the two lines appear to contradict each other.

\`0.1\`, \`0.2\` and \`0.3\` cannot be represented exactly in binary floating point, so \`a + b\` comes out as 0.30000000000000004 — genuinely a different value from the nearest \`double\` to 0.3. The comparison is therefore \`false\`, and a \`bool\` prints as \`0\` unless you ask for \`std::boolalpha\`.

The second line prints \`0.3\` anyway, because \`std::cout\` shows six significant digits by default and the difference is hiding in the seventeenth. **The output is a rounded view of the value, not the value.** Compare floating-point numbers by checking whether the difference is small enough, never with \`==\`.`,
            hint: 'The two lines are both about the same sum. If they disagree, which one is telling you about the stored value?',
          },
          {
            id: 'z04-duel-r3',
            code: `#include <iostream>

int main()
{
    std::cout << 10 / 3 << '\\n';
    std::cout << 10 % 3 << '\\n';
    std::cout << 10.0 / 3 << '\\n';

    return 0;
}
`,
            output: '3\n1\n3.33333\n',
            trap: 'Six significant digits, not six decimal places',
            explanation: `The first two lines are integer division and its remainder. The third is the one to watch: \`10.0 / 3\` is 3.3333… and the default stream precision is **six significant digits in total**, which leaves five after the point — \`3.33333\`, not \`3.333333\`.

If it had been \`1.0 / 3\` you would have got \`0.333333\`: still six significant digits, but the leading zero is not one of them. Default output precision counts digits, not decimal places.`,
          },
          {
            id: 'z04-duel-r4',
            code: `#include <cstdint>
#include <iostream>

int main()
{
    std::uint32_t reserve { 0 };
    reserve = reserve - 1;

    std::cout << reserve << '\\n';
    std::cout << (reserve < 0) << '\\n';

    return 0;
}
`,
            output: '4294967295\n0\n',
            trap: 'Unsigned types wrap around instead of going negative',
            explanation: `An unsigned type has no way to represent −1, so subtracting one from zero wraps around to the largest value it can hold: 2³² − 1, or 4294967295.

The second line is the part that bites. \`reserve < 0\` is \`false\` — and it is *always* false, for every possible value of an unsigned variable, which is why compilers warn about that comparison. A loop written as \`for (std::uint32_t i { n }; i >= 0; --i)\` never ends.

This is why plain \`int\` is the right default for ordinary counting, even for quantities that cannot logically be negative.`,
            hint: 'What is the smallest value a `std::uint32_t` can hold? Where does it go when you subtract one from that?',
          },
        ],
      },
    },
    {
      id: 'z04-boss',
      title: 'The Overflow Wraith',
      lesson: 'Chapter 4 — boss fight',
      kind: 'boss',
      xp: 210,
      tagline: 'It does not crash your program. It quietly hands you the wrong number.',
      briefing: `The Vault's two most dangerous lessons are the ones where C++ answers confidently and wrongly.

An \`int\` that runs past its maximum does not stop and does not warn at run time — it wraps around into negatives. A \`double\` that looks like \`0.3\` is very often \`0.30000000000000004\`, so \`==\` says no when every human in the room says yes.

### How the fight works

- Three points of **hull**. A failed submission costs one, and so does a hint.
- Run the hull out and the fight restarts from the top — nothing you earned before it is lost, only the bonus.
- Finish inside par for a time bonus. The clock cannot end the fight.

Phase one asks for a product that will not fit in 32 bits. Phase two asks whether two floating-point values are the same, which is a question you have to answer carefully rather than literally.`,
      objectives: [
        'Pick a fixed-width type wide enough for the values it has to hold',
        'Recognise silent integer overflow before it happens',
        'Compare floating-point values with a tolerance instead of `==`',
      ],
      boss: {
        name: 'The Overflow Wraith',
        threat: 'A number too wide for its box, and a decimal that is not the decimal you typed.',
        hull: 3,
        parSeconds: 480,
        victory:
          'The Vault\'s counters hold. ARCHON recalculates nine years of telemetry and finds, to its visible discomfort, that it had been slightly wrong the whole time.',
        phases: [
          {
            name: 'Too wide for the box',
            brief:
              'Two values arrive on stdin. Multiply them and report the product — which for the real telemetry does not fit in a 32-bit integer.',
            challenge: {
              starter: `#include <iostream>

int main()
{
    // Read two values from stdin and print:
    //   Product <a * b>
    //
    // The real readings reach 60000 each. A 32-bit int tops out a little
    // above 2.1 billion, so pick a type that can hold the answer.

    return 0;
}
`,
              solution: `#include <cstdint>
#include <iostream>

int main()
{
    std::int64_t a {};
    std::int64_t b {};
    std::cin >> a >> b;

    std::cout << "Product " << a * b << '\\n';

    return 0;
}
`,
              tests: [
                {
                  name: 'A product that overflows 32 bits',
                  stdin: '60000 60000',
                  expected: 'Product 3600000000',
                  match: 'lines',
                  failureHint:
                    'A negative answer here means the multiplication happened in 32 bits and wrapped around. Both operands need to be 64-bit.',
                },
                {
                  name: 'A product that fits anywhere',
                  stdin: '2 3',
                  expected: 'Product 6',
                  match: 'lines',
                  failureHint: 'The wide type has to give ordinary answers too.',
                },
              ],
              sourceRules: [
                {
                  description: 'uses a 64-bit fixed-width integer type',
                  pattern: '(std::)?int64_t',
                  mustMatch: true,
                  violationMessage:
                    'Use `std::int64_t` (from `<cstdint>`) for the values. `int` is 32 bits here, and 60000 * 60000 does not fit in it.',
                },
                {
                  description: 'includes `<cstdint>`',
                  pattern: '#include\\s*<cstdint>',
                  mustMatch: true,
                  violationMessage:
                    'The fixed-width type names live in `<cstdint>`. Include it alongside `<iostream>`.',
                },
              ],
              hints: [
                'The fixed-width types are named for the bits they carry: `std::int64_t` holds roughly ±9.2 quintillion.',
                'It is not enough to widen the *result* — if `a` and `b` are both `int`, the multiplication has already overflowed before anything is assigned.',
                '`std::cin >> a >> b;` reads straight into `std::int64_t` variables.',
              ],
            },
          },
          {
            name: 'The decimal that is not',
            brief:
              'Three values arrive: two to add together, and the sum you expect. Report `match` or `mismatch` — and get 0.1 + 0.2 right.',
            challenge: {
              starter: `#include <iostream>

int main()
{
    // Read three values: a, b, and the expected sum.
    // Print "match" if a + b equals the expected sum, "mismatch" otherwise.
    //
    // Careful: 0.1 + 0.2 is 0.30000000000000004 in binary floating point,
    // so a straight == comparison answers "mismatch" for input that any
    // human would call a match. Compare within a small tolerance instead.

    return 0;
}
`,
              solution: `#include <cmath>
#include <iostream>

int main()
{
    double a {};
    double b {};
    double expected {};
    std::cin >> a >> b >> expected;

    constexpr double tolerance { 1e-9 };
    const double sum { a + b };

    std::cout << (std::abs(sum - expected) < tolerance ? "match" : "mismatch") << '\\n';

    return 0;
}
`,
              tests: [
                {
                  name: 'The classic 0.1 + 0.2',
                  stdin: '0.1 0.2 0.3',
                  expected: 'match',
                  match: 'lines',
                  failureHint:
                    'This is the case `==` gets wrong. The difference is about 5.5e-17 — far below any sensible tolerance.',
                },
                {
                  name: 'A genuine disagreement',
                  stdin: '1.0 1.0 3.0',
                  expected: 'mismatch',
                  match: 'lines',
                  failureHint:
                    'The tolerance must not be so wide that real differences slip through. 2.0 and 3.0 are a full unit apart.',
                },
                {
                  name: 'A small but real difference',
                  stdin: '0.5 0.25 0.75001',
                  expected: 'mismatch',
                  match: 'lines',
                  failureHint: 'A difference of 1e-5 is far bigger than floating-point noise — report it.',
                },
              ],
              sourceRules: [
                {
                  description: 'compares with a magnitude, not with `==`',
                  pattern: 'std::(abs|fabs)\\s*\\(',
                  mustMatch: true,
                  violationMessage:
                    'Compare the size of the difference: `std::abs(sum - expected) < tolerance`. Include `<cmath>` for it.',
                },
                {
                  description: 'does not test the values for exact equality',
                  pattern: '==',
                  mustMatch: false,
                  violationMessage:
                    '`==` on floating-point values is the bug this phase exists to show you. Take the difference and compare it against a tolerance.',
                },
              ],
              hints: [
                'Add the two values into a variable of their own first — it makes the comparison much easier to read.',
                '`std::abs(x)` from `<cmath>` gives the magnitude, so one comparison covers a difference in either direction.',
                'A tolerance of `1e-9` is comfortably above the noise and comfortably below any difference that matters here.',
              ],
            },
          },
        ],
      },
    },
  ],
};
