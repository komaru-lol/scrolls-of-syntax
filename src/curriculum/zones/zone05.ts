import type { Zone } from '../types';

export const zone05: Zone = {
  id: 'zone-05',
  chapter: 'Chapter 5',
  chapterTitle: 'Constants and Strings',
  codename: 'The Immutable Archive',
  summary:
    '`const`, `constexpr`, literal suffixes, numeral systems, `std::string`, `std::getline`, and `std::string_view`.',
  story:
    'The Immutable Archive holds the values ARCHON swore never to change: physical constants, call signs, the ship\'s name. Here you learn how C++ makes a promise the compiler will enforce.',
  badge: {
    id: 'badge-archive-keeper',
    name: 'Archive Keeper',
    glyph: '🔒',
    description: 'Mastered constants, string handling and `std::string_view`.',
  },
  crystals: 30,
  missions: [
    {
      id: 'z05-m1',
      title: 'const and constexpr',
      lesson: '5.1 / 5.6 — Constant variables and constexpr',
      kind: 'concept',
      xp: 60,
      tagline: 'A promise the compiler keeps for you.',
      briefing: `\`const\` means "this will not change after initialization":

\`\`\`cpp
const int maxPods { 12 };
maxPods = 13;             // ERROR — assignment to a const
\`\`\`

A \`const\` variable **must** be initialized, since there is no later opportunity.

### Why bother

- The compiler catches accidental modification.
- Readers know the value is stable without tracing the code.
- The optimiser can act on the guarantee.

Make everything \`const\` that can be — including function parameters you do not intend to modify.

### \`constexpr\`

\`const\` means "cannot change". \`constexpr\` means "cannot change **and** the value is known at compile time":

\`\`\`cpp
constexpr int maxPods { 12 };        // compile-time constant
constexpr double gravity { 9.81 };

int readInput();
const int pods { readInput() };      // fine: const, runtime value
constexpr int bad { readInput() };   // ERROR: not knowable at compile time
\`\`\`

Only a \`constexpr\` value can be used where the language demands a compile-time constant, such as an array size.

**Guidance:** if the value is known at compile time, use \`constexpr\`. Otherwise use \`const\`.

### Naming

Do not shout. \`constexpr int maxPods\` reads better than \`MAX_PODS\`, and ALL_CAPS is conventionally reserved for macros — exactly the thing \`constexpr\` replaces.

### \`constexpr\` functions

A \`constexpr\` function *may* run at compile time when its arguments are themselves constants:

\`\`\`cpp
constexpr int square(int n) { return n * n; }
constexpr int area { square(5) };   // computed during compilation
\`\`\``,
      objectives: [
        'Choose between `const` and `constexpr`',
        'Explain what "known at compile time" buys you',
      ],
      questions: [
        {
          id: 'z05-m1-q1',
          kind: 'choice',
          prompt: 'Why does `const int limit;` fail to compile?',
          options: [
            '`const` needs `constexpr` too',
            'A const variable must be initialized, since it can never be assigned later',
            '`const` cannot be used with `int`',
            'It compiles — `limit` is simply 0',
          ],
          answerIndex: 1,
          explanation:
            'Initialization is the only chance a `const` object gets. Leaving it out would guarantee an object permanently holding garbage, so the compiler rejects it.',
        },
        {
          id: 'z05-m1-q2',
          kind: 'choice',
          prompt: 'Which line is valid?',
          code: 'int readSensor();',
          options: [
            'constexpr int reading { readSensor() };',
            'const int reading { readSensor() };',
            'Both are valid',
            'Neither is valid',
          ],
          answerIndex: 1,
          explanation:
            '`const` only promises the value will not change after initialization, so a runtime value is fine. `constexpr` additionally requires the value to be computable during compilation, which a sensor read is not.',
        },
        {
          id: 'z05-m1-q3',
          kind: 'choice',
          prompt: 'When should you prefer `constexpr` over `const`?',
          options: [
            'Whenever the value is known at compile time',
            'Only for floating-point values',
            'Only inside functions',
            'Never — they are identical',
          ],
          answerIndex: 0,
          explanation:
            '`constexpr` is the stronger guarantee and enables compile-time use, so it is the better default when the value is a literal or computable from literals.',
        },
      ],
    },
    {
      id: 'z05-m2',
      title: 'Literals and Numeral Systems',
      lesson: '5.2 / 5.3 — Literals and numeral systems',
      kind: 'concept',
      xp: 55,
      tagline: 'The same number, written four ways.',
      briefing: `A **literal** is a value written directly in source. Suffixes control its type:

| Literal | Type |
| --- | --- |
| \`42\` | \`int\` |
| \`42u\` | \`unsigned int\` |
| \`42L\` | \`long\` |
| \`42LL\` | \`long long\` |
| \`3.14\` | \`double\` |
| \`3.14f\` | \`float\` |
| \`'A'\` | \`char\` |
| \`"text"\` | C-style string |
| \`true\` | \`bool\` |

### Four bases

\`\`\`cpp
int decimal     { 42 };
int octal       { 052 };     // leading 0 — rarely wanted, easy to hit by accident
int hexadecimal { 0x2A };    // 0x prefix
int binary      { 0b101010 }; // 0b prefix (C++14)
\`\`\`

All four are the number 42. A leading zero means *octal*, which is why \`int code { 0755 };\` is not seven hundred and fifty-five.

### Digit separators

\`\`\`cpp
int population { 1'234'567 };     // C++14 — the ' is ignored
int mask { 0b1011'0010 };
\`\`\`

### Printing in another base

\`\`\`cpp
std::cout << std::hex << 42;    // 2a
std::cout << std::oct << 42;    // 52
std::cout << std::dec << 42;    // 42
\`\`\`

These are sticky — set \`std::dec\` back when you are done. (There is no \`std::bin\`; use \`std::bitset\` from \`<bitset>\`.)

### Magic numbers

\`\`\`cpp
if (temperature > 150)                      // 150 what? why?
if (temperature > criticalThreshold)        // self-documenting
\`\`\`

Give meaningful literals a \`constexpr\` name. \`0\` and \`1\` are usually fine bare.`,
      objectives: [
        'Read and write literals in decimal, hex, octal and binary',
        'Replace magic numbers with named constants',
      ],
      questions: [
        {
          id: 'z05-m2-q1',
          kind: 'choice',
          prompt: 'What value does `int code { 010 };` hold?',
          options: ['10', '8', '2', '16'],
          answerIndex: 1,
          explanation:
            'A leading zero makes it octal, so `010` is 8 in decimal. This is a genuine source of bugs when zero-padding values for alignment.',
        },
        {
          id: 'z05-m2-q2',
          kind: 'choice',
          prompt: 'Which literal has type `float`?',
          options: ['3.14', '3.14f', '3.14L', '314e-2'],
          answerIndex: 1,
          explanation:
            'Floating-point literals default to `double`; the `f` suffix makes a `float` and `L` makes a `long double`.',
        },
        {
          id: 'z05-m2-q3',
          kind: 'fill',
          prompt: 'Write the hexadecimal literal for decimal 255:\n\n`int mask { ______ };`',
          accepted: ['0xFF', '0xff', '0Xff', '0XFF'],
          explanation:
            '`0xFF` is 15×16 + 15 = 255. Hex is the natural notation for bit masks because each digit covers exactly four bits.',
        },
        {
          id: 'z05-m2-q4',
          kind: 'choice',
          prompt: 'The problem with a "magic number" like `150` buried in a condition is that…',
          options: [
            'it is slower than a named constant',
            'it conveys no meaning and must be changed in every place it appears',
            'the compiler cannot optimise it',
            'it only works for integers',
          ],
          answerIndex: 1,
          explanation:
            'There is no runtime difference at all — `constexpr` costs nothing. The win is meaning and a single point of change.',
        },
      ],
    },
    {
      id: 'z05-m3',
      title: 'std::string',
      lesson: '5.7 — Introduction to std::string',
      kind: 'code',
      xp: 100,
      tagline: 'Text that manages its own memory.',
      briefing: `\`std::string\` from \`<string>\` holds text of any length and handles the memory for you.

\`\`\`cpp
#include <string>

std::string callsign { "Theseus" };
std::string empty {};                     // empty string, not garbage
std::cout << callsign << '\\n';
\`\`\`

### Useful operations

\`\`\`cpp
callsign.length();          // number of characters (same as .size())
callsign.empty();           // true when there are none
callsign[0];                // 'T' — zero-based indexing
callsign + " Station";      // concatenation, producing a new string
callsign += "!";            // append in place
\`\`\`

\`.length()\` returns an **unsigned** type, so comparing it against a negative or against a signed variable can warn. Cast with \`static_cast<int>(s.length())\` when you need a signed count.

### Reading text

\`\`\`cpp
std::string word {};
std::cin >> word;            // one whitespace-delimited word
\`\`\`

\`>>\` **stops at the first space.** For a whole line, use \`std::getline\`:

\`\`\`cpp
std::string line {};
std::getline(std::cin >> std::ws, line);   // the whole line
\`\`\`

\`std::ws\` discards leading whitespace — crucially, the newline left behind by a previous \`>>\`. Without it, a \`getline\` right after a \`std::cin >> n\` reads an empty line.

### Your mission

Read a **whole line** containing a ship name (it may include spaces) and print:

\`\`\`text
Input:  Theseus Deep Range
Output: ship=Theseus Deep Range
        length=18
\`\`\`

Exact output:

\`\`\`text
ship=Theseus Deep Range
length=18
\`\`\``,
      objectives: [
        'Read a full line with `std::getline`',
        'Query a string with `.length()`',
      ],
      challenge: {
        starter: `#include <iostream>
#include <string>

int main()
{
    // Read an entire line (it may contain spaces) and report it.
    
    return 0;
}
`,
        solution: `#include <iostream>
#include <string>

int main()
{
    std::string ship {};
    std::getline(std::cin, ship);

    std::cout << "ship=" << ship << '\\n';
    std::cout << "length=" << ship.length() << '\\n';

    return 0;
}
`,
        tests: [
          {
            name: 'Multi-word name',
            stdin: 'Theseus Deep Range',
            expected: 'ship=Theseus Deep Range\nlength=18',
            match: 'lines',
          },
          { name: 'Single word', stdin: 'Theseus', expected: 'ship=Theseus\nlength=7', match: 'lines' },
          {
            name: 'Two words',
            stdin: 'Archive Ship',
            expected: 'ship=Archive Ship\nlength=12',
            match: 'lines',
          },
        ],
        sourceRules: [
          {
            description: 'uses std::getline',
            pattern: 'getline',
            mustMatch: true,
            violationMessage:
              '`std::cin >> ship` stops at the first space. Read the whole line with `std::getline(std::cin, ship)`.',
          },
        ],
        hints: [
          'Define `std::string ship {};` first.',
          '`std::getline(std::cin, ship);` reads to the end of the line, spaces included.',
          '`ship.length()` gives the character count.',
        ],
      },
    },
    {
      id: 'z05-m4',
      title: 'std::string_view',
      lesson: '5.8 / 5.9 — Introduction to std::string_view',
      kind: 'concept',
      xp: 65,
      tagline: 'Look, but do not copy.',
      briefing: `Passing a \`std::string\` **by value** copies every character:

\`\`\`cpp
void announce(std::string name);   // copies the whole string on every call
\`\`\`

\`std::string_view\` (from \`<string_view>\`) is a read-only *window* onto characters someone else owns. Copying a view copies a pointer and a length — nothing more.

\`\`\`cpp
#include <string_view>

void announce(std::string_view name)   // no copy
{
    std::cout << name << '\\n';
}

announce("Theseus");               // works with a literal
std::string s { "Theseus" };
announce(s);                       // works with a std::string
\`\`\`

**Rule of thumb: a function parameter that only reads text should be \`std::string_view\`.**

### The danger: dangling

A view does not own its characters. If they disappear, the view points at nothing:

\`\`\`cpp
std::string_view bad {};
{
    std::string temporary { "gone soon" };
    bad = temporary;               // view onto temporary's buffer
}                                  // temporary is destroyed here
std::cout << bad;                  // undefined behaviour — dangling view
\`\`\`

Equally dangerous:

\`\`\`cpp
std::string_view dangling { std::string{"temp"} };   // temporary dies immediately
\`\`\`

Keep views as **parameters and locals** that do not outlive what they look at. Store a \`std::string\` when you need ownership.

### What a view cannot do

It is read-only and not guaranteed null-terminated, so it cannot be handed to C APIs expecting \`const char*\`. Convert with \`std::string{view}\` when you must.`,
      objectives: [
        'Use `std::string_view` for read-only text parameters',
        'Recognise and avoid dangling views',
      ],
      questions: [
        {
          id: 'z05-m4-q1',
          kind: 'choice',
          prompt: 'What does a `std::string_view` actually hold?',
          options: [
            'A copy of the characters',
            'A pointer to characters plus a length',
            'A reference-counted handle to a string',
            'A null-terminated C string',
          ],
          answerIndex: 1,
          explanation:
            'Just a pointer and a length — cheap to copy and cheap to pass. It owns nothing, which is both its advantage and its hazard.',
        },
        {
          id: 'z05-m4-q2',
          kind: 'choice',
          prompt: 'Which parameter type is best for a function that only prints the text it is given?',
          options: [
            'std::string',
            'std::string_view',
            'const char*',
            'std::string&',
          ],
          answerIndex: 1,
          explanation:
            '`std::string_view` accepts string literals, `std::string`s and substrings with no copying and no overloads. It is the modern default for read-only text parameters.',
        },
        {
          id: 'z05-m4-q3',
          kind: 'choice',
          prompt: 'Why is this undefined behaviour?',
          code: 'std::string_view view { std::string{"temp"} };\nstd::cout << view;',
          options: [
            'string_view cannot be initialized from a std::string',
            'The temporary string is destroyed at the end of that statement, leaving the view dangling',
            'string_view requires a null-terminated source',
            'The view copies the characters but not the length',
          ],
          answerIndex: 1,
          explanation:
            'The temporary dies at the end of the full expression; the view outlives the characters it points at. Views must never outlive their source.',
        },
        {
          id: 'z05-m4-q4',
          kind: 'choice',
          prompt: 'Which operation is NOT available on a `std::string_view`?',
          options: [
            'Reading a character by index',
            'Asking for its length',
            'Modifying the characters it views',
            'Creating a sub-view with `.substr()`',
          ],
          answerIndex: 2,
          explanation:
            'A view is read-only. You can narrow it or inspect it, but changing the underlying characters requires access to the owner.',
        },
      ],
    },
    {
      id: 'z05-m5',
      title: 'Text Operations',
      lesson: '5.7 — std::string operations',
      kind: 'code',
      xp: 105,
      tagline: 'Slice, measure, rebuild.',
      briefing: `A short tour of the string operations you will actually reach for:

\`\`\`cpp
std::string callsign { "Theseus" };

callsign.substr(0, 3);          // "The"  — (start, count)
callsign.find("se");            // 3      — index, or std::string::npos
callsign.front();               // 'T'
callsign.back();                // 's'
callsign.push_back('!');        // append one character
std::string{ 3, 'x' };          // careful — see below
\`\`\`

\`.find\` returns \`std::string::npos\` (a very large unsigned value) when the text is absent:

\`\`\`cpp
if (callsign.find("xyz") == std::string::npos)
    std::cout << "not found\\n";
\`\`\`

### Comparing

\`==\`, \`!=\`, \`<\` and friends all work and compare character by character — so \`"Apple" < "Banana"\` is true, and uppercase sorts before lowercase in ASCII.

### Numbers to and from text

\`\`\`cpp
#include <string>
std::string text { std::to_string(42) };   // "42"
int value { std::stoi("42") };             // 42 — throws if not a number
\`\`\`

### Your mission

Read a single word (a call sign) and print:

\`\`\`text
Input:  Theseus
Output:
upper=T
prefix=The
contains-se=true
\`\`\`

- \`upper\` is the first character.
- \`prefix\` is the first three characters (if the word is shorter, print the whole word).
- \`contains-se\` is \`true\` when the word contains \`"se"\` anywhere, printed as a word.`,
      objectives: [
        'Use `.substr()`, `.front()` and `.find()`',
        'Compare a result against `std::string::npos`',
      ],
      challenge: {
        starter: `#include <iostream>
#include <string>

int main()
{
    std::string callsign {};
    std::cin >> callsign;

    // Print upper=, prefix= and contains-se=
    
    return 0;
}
`,
        solution: `#include <iostream>
#include <string>

int main()
{
    std::string callsign {};
    std::cin >> callsign;

    std::cout << "upper=" << callsign.front() << '\\n';
    std::cout << "prefix=" << callsign.substr(0, 3) << '\\n';
    std::cout << "contains-se=" << std::boolalpha
              << (callsign.find("se") != std::string::npos) << '\\n';

    return 0;
}
`,
        tests: [
          {
            name: 'Theseus',
            stdin: 'Theseus',
            expected: 'upper=T\nprefix=The\ncontains-se=true',
            match: 'lines',
          },
          {
            name: 'No match',
            stdin: 'Archon',
            expected: 'upper=A\nprefix=Arc\ncontains-se=false',
            match: 'lines',
          },
          {
            name: 'Short word',
            stdin: 'se',
            expected: 'upper=s\nprefix=se\ncontains-se=true',
            match: 'lines',
          },
        ],
        sourceRules: [
          {
            description: 'uses substr',
            pattern: 'substr',
            mustMatch: true,
            violationMessage: 'Use `.substr(0, 3)` to take the prefix.',
          },
          {
            description: 'compares find against npos',
            pattern: 'npos',
            mustMatch: true,
            violationMessage:
              'Test the result of `.find()` against `std::string::npos` — that is how absence is reported.',
          },
        ],
        hints: [
          '`.substr(0, 3)` is safe on short strings: it simply returns what exists.',
          '`.front()` gives the first character (as a `char`).',
          '`callsign.find("se") != std::string::npos` is the "contains" idiom.',
        ],
      },
    },
    {
      id: 'z05-m6',
      title: 'Constant Discipline',
      lesson: '5.1 / 5.6 — const correctness in practice',
      kind: 'code',
      xp: 100,
      tagline: 'Lock down everything that should not move.',
      briefing: `Putting the deck together. A well-written small program has:

- \`constexpr\` for every compile-time constant, named rather than magic.
- \`std::string_view\` for read-only text parameters.
- \`const\` on everything else that does not change.

\`\`\`cpp
constexpr int criticalThreshold { 200 };

bool isCritical(int temperature)
{
    return temperature >= criticalThreshold;
}

void report(std::string_view label, int value)
{
    std::cout << label << '=' << value << '\\n';
}
\`\`\`

### Your mission

Write a program that reads a call sign (one word) and a temperature, then prints a status line.

Requirements:

- Declare \`constexpr int criticalThreshold { 200 };\` and use it.
- Write \`void report(std::string_view label, int value)\` printing \`label=value\` on its own line.
- Use \`report\` for the temperature line.

\`\`\`text
Input:  Theseus 210
Output:
callsign=Theseus
temp=210
status=CRITICAL
\`\`\`

\`status\` is \`CRITICAL\` at or above the threshold, otherwise \`NOMINAL\`.`,
      objectives: [
        'Replace a magic number with a named `constexpr`',
        'Write a helper taking `std::string_view`',
      ],
      challenge: {
        starter: `#include <iostream>
#include <string>
#include <string_view>

// constexpr threshold here


// void report(std::string_view label, int value) here


int main()
{
    std::string callsign {};
    int temperature {};
    std::cin >> callsign >> temperature;

    // callsign=, temp= (via report), status=
    
    return 0;
}
`,
        solution: `#include <iostream>
#include <string>
#include <string_view>

constexpr int criticalThreshold { 200 };

void report(std::string_view label, int value)
{
    std::cout << label << '=' << value << '\\n';
}

int main()
{
    std::string callsign {};
    int temperature {};
    std::cin >> callsign >> temperature;

    std::cout << "callsign=" << callsign << '\\n';
    report("temp", temperature);
    std::cout << "status=" << (temperature >= criticalThreshold ? "CRITICAL" : "NOMINAL") << '\\n';

    return 0;
}
`,
        tests: [
          {
            name: 'Critical',
            stdin: 'Theseus 210',
            expected: 'callsign=Theseus\ntemp=210\nstatus=CRITICAL',
            match: 'lines',
          },
          {
            name: 'Nominal',
            stdin: 'Archon 85',
            expected: 'callsign=Archon\ntemp=85\nstatus=NOMINAL',
            match: 'lines',
          },
          {
            name: 'Exactly at threshold',
            stdin: 'Core 200',
            expected: 'callsign=Core\ntemp=200\nstatus=CRITICAL',
            match: 'lines',
          },
        ],
        sourceRules: [
          {
            description: 'declares a constexpr threshold',
            pattern: 'constexpr\\s+int\\s+criticalThreshold',
            mustMatch: true,
            violationMessage: 'Declare `constexpr int criticalThreshold { 200 };` and compare against it.',
          },
          {
            description: 'report takes a std::string_view',
            pattern: 'report\\s*\\(\\s*std\\s*::\\s*string_view',
            mustMatch: true,
            violationMessage:
              'Give `report` a `std::string_view` first parameter — read-only text should not be copied.',
          },
        ],
        hints: [
          '`constexpr int criticalThreshold { 200 };` goes above the functions.',
          "`report` prints `label << '=' << value << '\\n'`.",
          'The conditional operator makes the status line a one-liner.',
        ],
      },
    },
    {
      id: 'z05-m7',
      title: 'Archive Seal',
      lesson: 'Chapter 5 summary and quiz',
      kind: 'concept',
      xp: 60,
      tagline: 'Seal the Immutable Archive.',
      briefing: `A review of everything this deck covered.

- **\`const\`** — cannot change after initialization.
- **\`constexpr\`** — cannot change *and* known at compile time.
- **Literals** carry types; suffixes and prefixes change them.
- **\`std::string\`** owns its characters and manages memory.
- **\`std::getline\`** reads whole lines; \`>>\` reads one word.
- **\`std::string_view\`** is a non-owning window — fast, and dangerous if it outlives its source.`,
      objectives: ['Consolidate constants and string handling'],
      questions: [
        {
          id: 'z05-m7-q1',
          kind: 'choice',
          prompt: 'Which declaration can be used as an array size?',
          options: [
            'const int size { readInput() };',
            'constexpr int size { 10 };',
            'int size { 10 };',
            'const int size = someOtherVariable;',
          ],
          answerIndex: 1,
          explanation:
            'An array bound must be a compile-time constant, which is exactly what `constexpr` guarantees. (A `const int` initialized from a *literal* also works, but `constexpr` states the intent.)',
        },
        {
          id: 'z05-m7-q2',
          kind: 'choice',
          prompt:
            'After `std::cin >> count;`, a following `std::getline(std::cin, line);` reads an empty string. Why?',
          options: [
            'getline cannot follow >>',
            'The newline left in the buffer by >> is consumed immediately as an empty line',
            'count must be a string',
            'getline requires a third argument',
          ],
          answerIndex: 1,
          explanation:
            '`>>` stops *before* the newline and leaves it in the buffer; `getline` then reads up to that newline and returns nothing. `std::getline(std::cin >> std::ws, line)` skips the leftover whitespace first.',
        },
        {
          id: 'z05-m7-q3',
          kind: 'multi',
          prompt: 'Which are true of `std::string_view`? (Choose all that apply.)',
          options: [
            'It is cheap to copy',
            'It owns the characters it refers to',
            'It can dangle if its source is destroyed',
            'It is ideal for read-only function parameters',
          ],
          answerIndices: [0, 2, 3],
          explanation:
            'Not owning the characters is the entire design: it buys cheap copies and costs you lifetime safety.',
        },
        {
          id: 'z05-m7-q4',
          kind: 'fill',
          prompt:
            'Complete the idiomatic "string contains text" test:\n\n`if (s.find("se") != std::string::______)`',
          accepted: ['npos'],
          explanation:
            '`std::string::npos` is the sentinel meaning "no position". Comparing against it is how you distinguish "found at index 0" from "not found".',
        },
      ],
    },
    {
      id: 'z05-boss',
      title: 'The Shifting Ledger',
      lesson: 'Chapter 5 — boss fight',
      kind: 'boss',
      xp: 210,
      tagline: 'A ledger that can be edited is not a ledger. Make the compiler agree.',
      briefing: `The Archive's promise is simple: some values do not change, and the compiler should be the one enforcing that — not a comment, and not your memory of what the value was for.

This fight asks for both halves of Chapter 5. First a constant the compiler can evaluate before the program even runs, and then a string you can read without copying it.

### How the fight works

- Three points of **hull**. A failed submission costs one, and so does a hint.
- Run the hull out and the fight restarts from the top — nothing you earned before it is lost, only the bonus.
- Finish inside par for a time bonus. The clock cannot end the fight.

A note on phase two: \`std::string_view\` is a window onto characters someone else owns. It is the right parameter type for a function that only *reads* a string, because it copies nothing — and the function below only reads.`,
      objectives: [
        'Declare a compile-time constant with `constexpr` instead of a macro',
        'Read a whole line of input with `std::getline`',
        'Take a read-only string parameter as `std::string_view`',
      ],
      boss: {
        name: 'The Shifting Ledger',
        threat: 'Values that were meant to be fixed, and a line of text nobody should have to copy.',
        hull: 3,
        parSeconds: 420,
        victory:
          'The ledger settles. Every constant in the Archive now refuses to be anything else, and ARCHON files the last scroll of the chapter without a single caveat.',
        phases: [
          {
            name: 'Pin the constant',
            brief:
              'A scroll is always worth twelve crystals. Fix that number at compile time and report what a delivery is worth.',
            challenge: {
              starter: `#include <iostream>

int main()
{
    // A scroll is worth 12 crystals, and that never changes.
    // Declare it as a compile-time constant (not a #define, not a plain int),
    // read a number of scrolls from stdin, and print:
    //   Crystals <scrolls * 12>

    return 0;
}
`,
              solution: `#include <iostream>

int main()
{
    constexpr int crystalsPerScroll { 12 };

    int scrolls {};
    std::cin >> scrolls;

    std::cout << "Crystals " << scrolls * crystalsPerScroll << '\\n';

    return 0;
}
`,
              tests: [
                {
                  name: 'A delivery of five',
                  stdin: '5',
                  expected: 'Crystals 60',
                  match: 'lines',
                  failureHint: 'Five scrolls at twelve crystals each is 60.',
                },
                {
                  name: 'An empty delivery',
                  stdin: '0',
                  expected: 'Crystals 0',
                  match: 'lines',
                  failureHint: 'Zero scrolls is still a valid delivery, and still a line of output.',
                },
              ],
              sourceRules: [
                {
                  description: 'declares the rate as `constexpr`',
                  pattern: 'constexpr\\s+int',
                  mustMatch: true,
                  violationMessage:
                    'Use `constexpr int crystalsPerScroll { 12 };`. `constexpr` says the value is known while the program is being compiled, which is the strongest promise available.',
                },
                {
                  description: 'does not use the preprocessor for a constant',
                  pattern: '#define',
                  mustMatch: false,
                  violationMessage:
                    'A `#define` has no type and obeys no scope — the preprocessor just pastes text. `constexpr` is the modern replacement.',
                },
              ],
              hints: [
                '`constexpr` goes before the type: `constexpr int crystalsPerScroll { 12 };`.',
                'Only the scroll count comes from stdin — the rate is baked into the program.',
                'Multiply in the output statement if you like; there is no need for a second variable.',
              ],
            },
          },
          {
            name: 'A window, not a copy',
            brief:
              'One line of text arrives on stdin, spaces and all. Count the characters that are not spaces — in a function that borrows the string rather than copying it.',
            challenge: {
              starter: `#include <iostream>
#include <string>

int main()
{
    // Read an entire line from stdin, spaces included, and print:
    //   Runes <number of characters that are not spaces>
    //
    // Count them in a function
    //   std::size_t runeCount(std::string_view text)
    // which borrows the characters instead of copying them.

    return 0;
}
`,
              solution: `#include <iostream>
#include <string>
#include <string_view>

std::size_t runeCount(std::string_view text)
{
    std::size_t runes { 0 };
    for (char letter : text)
    {
        if (letter != ' ') ++runes;
    }
    return runes;
}

int main()
{
    std::string line {};
    std::getline(std::cin, line);

    std::cout << "Runes " << runeCount(line) << '\\n';

    return 0;
}
`,
              tests: [
                {
                  name: 'A line with spaces in it',
                  stdin: 'the silent archive',
                  expected: 'Runes 16',
                  match: 'lines',
                  failureHint:
                    '"the silent archive" has 18 characters, two of which are spaces. `std::cin >> word` would only ever see "the".',
                },
                {
                  name: 'A single word',
                  stdin: 'abc',
                  expected: 'Runes 3',
                  match: 'lines',
                  failureHint: 'No spaces means every character counts.',
                },
              ],
              sourceRules: [
                {
                  description: 'takes the text as a `std::string_view`',
                  pattern: 'std::string_view',
                  mustMatch: true,
                  violationMessage:
                    'The parameter should be `std::string_view`, and `<string_view>` has to be included. The function only reads the characters, so it has no reason to own them.',
                },
                {
                  description: 'reads the whole line, spaces included',
                  pattern: 'std::getline\\s*\\(',
                  mustMatch: true,
                  violationMessage:
                    '`std::cin >> line` stops at the first space. Use `std::getline(std::cin, line);` to take the whole line.',
                },
              ],
              hints: [
                '`std::getline(std::cin, line);` fills a `std::string` with everything up to the newline.',
                'A range-based for loop walks a `std::string_view` just like any other sequence: `for (char letter : text)`.',
                "Compare against a space character with `letter != ' '` — single quotes, because it is one character.",
              ],
            },
          },
        ],
      },
    },
  ],
};
