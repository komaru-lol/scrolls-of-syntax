import type { Zone } from '../types';

export const zone08: Zone = {
  id: 'zone-08',
  chapter: 'Chapter 8',
  chapterTitle: 'Control Flow',
  codename: 'The Branching Catacombs',
  summary:
    '`if`/`else`, `switch`, `while`, `do-while`, `for`, `break`, `continue`, early returns, halts, and generating random numbers.',
  story:
    'The Catacombs branch and loop beneath the engine deck. Take the wrong turn and you walk the same corridor forever — which is exactly what an infinite loop feels like from the inside.',
  badge: {
    id: 'badge-pathfinder',
    name: 'Pathfinder',
    glyph: '🜔',
    description: 'Mastered branching, looping and the flow of control.',
  },
  crystals: 35,
  missions: [
    {
      id: 'z08-m1',
      title: 'if, else and the Dangling else',
      lesson: '8.1 / 8.2 — if statements and common problems',
      kind: 'concept',
      xp: 55,
      tagline: 'One misplaced brace changes the meaning entirely.',
      briefing: `\`\`\`cpp
if (temperature > 200)
    std::cout << "critical\\n";
else if (temperature > 150)
    std::cout << "elevated\\n";
else
    std::cout << "nominal\\n";
\`\`\`

An \`if\` governs **one statement**. To govern several, use a block:

\`\`\`cpp
if (critical)
{
    alarm();
    vent();
}
\`\`\`

### Always use braces

\`\`\`cpp
if (critical)
    alarm();
    vent();      // NOT part of the if — runs unconditionally
\`\`\`

The indentation lies. Braces cost two lines and remove an entire class of bug.

### The dangling else

An \`else\` binds to the **nearest unmatched \`if\`**:

\`\`\`cpp
if (a)
    if (b)
        first();
else                 // binds to the inner if, despite the indentation
    second();
\`\`\`

Braces make it unambiguous.

### Common mistakes

\`\`\`cpp
if (x = 5)           // ASSIGNS 5, then tests 5 → always true
if (x == 5)          // what you meant

if (0 < x < 10)      // (0 < x) gives a bool, then bool < 10 → always true
if (0 < x && x < 10) // what you meant

if (ratio == 0.3)    // floating-point equality — unreliable
\`\`\`

### Constexpr if (C++17)

\`if constexpr\` is decided at compile time and the untaken branch is discarded entirely. It becomes essential with templates.`,
      objectives: [
        'Use braces to avoid dangling-else and scope bugs',
        'Recognise `=` vs `==` and chained comparison errors',
      ],
      questions: [
        {
          id: 'z08-m1-q1',
          kind: 'choice',
          prompt: 'What does `if (x = 5)` do?',
          options: [
            'Tests whether x equals 5',
            'Assigns 5 to x, then tests 5 — which is always true',
            'Is a compiler error',
            'Tests whether x is non-zero',
          ],
          answerIndex: 1,
          explanation:
            'Assignment is an expression whose value is the assigned value, and 5 is truthy. Most compilers warn ("suggest parentheses around assignment"), which is another reason warnings pay for themselves.',
        },
        {
          id: 'z08-m1-q2',
          kind: 'choice',
          prompt: 'Why is `if (0 < x < 10)` wrong?',
          options: [
            'Chained comparisons are not allowed',
            '`0 < x` produces a bool, which is then compared with 10 — almost always true',
            'It needs parentheses around each comparison',
            'It is right-associative',
          ],
          answerIndex: 1,
          explanation:
            'It parses as `(0 < x) < 10`. The bool becomes 0 or 1, and both are less than 10, so the condition is true for every `x`. Write `0 < x && x < 10`.',
        },
        {
          id: 'z08-m1-q3',
          kind: 'choice',
          prompt: 'In this code, when does `second()` run?',
          code: 'if (a)\n    if (b)\n        first();\nelse\n    second();',
          options: [
            'When `a` is false',
            'When `a` is true and `b` is false',
            'Never',
            'When both are false',
          ],
          answerIndex: 1,
          explanation:
            'The `else` binds to `if (b)`, not `if (a)`, regardless of indentation. Braces would have prevented the illusion.',
        },
      ],
    },
    {
      id: 'z08-m2',
      title: 'switch',
      lesson: '8.5 / 8.6 — Switch statement basics and fallthrough',
      kind: 'code',
      xp: 100,
      tagline: 'One value, many doors — and they are all open.',
      briefing: `\`switch\` compares one integral value against constant labels:

\`\`\`cpp
switch (grade)
{
case 'A':
    std::cout << "excellent\\n";
    break;
case 'B':
case 'C':
    std::cout << "acceptable\\n";
    break;
default:
    std::cout << "unknown\\n";
    break;
}
\`\`\`

- The condition must be an integral or enumerated type — **not** a string or a \`double\`.
- Labels must be **compile-time constants** and must be unique.
- Execution **jumps to the matching label and keeps going** until a \`break\` or the closing brace.

### Fallthrough

Forgetting \`break\` is the classic switch bug: execution runs straight into the next case. Two adjacent labels with nothing between them ("\`case 'B': case 'C':\`") is *deliberate* fallthrough and is fine.

When you intend to fall through after running code, say so:

\`\`\`cpp
case 1:
    logWarning();
    [[fallthrough]];      // C++17 — documents intent and silences the warning
case 2:
    handle();
    break;
\`\`\`

### Declaring variables inside a switch

All cases share one scope, so you cannot *initialize* a variable in one case and use it in another. Wrap the case body in its own block:

\`\`\`cpp
case 1:
{
    int local { 5 };      // fine — the block scopes it
    break;
}
\`\`\`

### Your mission

Read a single character — a system code — and print the subsystem it refers to:

| Code | Output |
| --- | --- |
| \`n\` | navigation |
| \`p\` | propulsion |
| \`l\` or \`s\` | life-support |
| anything else | unknown |

\`\`\`text
Input:  s
Output: life-support
\`\`\`

Use a \`switch\`.`,
      objectives: [
        'Write a `switch` with `break` and a `default`',
        'Use deliberate fallthrough for shared cases',
      ],
      challenge: {
        starter: `#include <iostream>

int main()
{
    char code {};
    std::cin >> code;

    // switch on code and print the subsystem name
    
    return 0;
}
`,
        solution: `#include <iostream>

int main()
{
    char code {};
    std::cin >> code;

    switch (code)
    {
    case 'n':
        std::cout << "navigation\\n";
        break;
    case 'p':
        std::cout << "propulsion\\n";
        break;
    case 'l':
    case 's':
        std::cout << "life-support\\n";
        break;
    default:
        std::cout << "unknown\\n";
        break;
    }

    return 0;
}
`,
        tests: [
          { name: 'Navigation', stdin: 'n', expected: 'navigation', match: 'lines' },
          { name: 'Propulsion', stdin: 'p', expected: 'propulsion', match: 'lines' },
          { name: 'Life-support via l', stdin: 'l', expected: 'life-support', match: 'lines' },
          { name: 'Life-support via s', stdin: 's', expected: 'life-support', match: 'lines' },
          { name: 'Unknown code', stdin: 'z', expected: 'unknown', match: 'lines' },
        ],
        sourceRules: [
          {
            description: 'uses a switch statement',
            pattern: 'switch\\s*\\(',
            mustMatch: true,
            violationMessage: 'Solve this with a `switch`, not a chain of `if`s — that is the skill being tested.',
          },
          {
            description: 'has a default case',
            pattern: 'default\\s*:',
            mustMatch: true,
            violationMessage: 'Add a `default:` label to handle unrecognised codes.',
          },
        ],
        hints: [
          "Case labels for characters use single quotes: `case 'n':`.",
          "Stack `case 'l':` directly above `case 's':` to share one body.",
          'Every case needs a `break` or execution falls into the next one.',
        ],
      },
    },
    {
      id: 'z08-m3',
      title: 'while Loops',
      lesson: '8.8 — Introduction to loops and while statements',
      kind: 'code',
      xp: 95,
      tagline: 'Repeat while the condition holds. Make sure it stops holding.',
      briefing: `\`\`\`cpp
int count { 0 };
while (count < 5)
{
    std::cout << count << ' ';
    ++count;             // without this the loop never ends
}
\`\`\`

The condition is tested **before** each iteration, so a \`while\` may run zero times.

### The three parts of every loop

1. **Initialize** something before the loop.
2. **Test** a condition that will eventually become false.
3. **Update** that something inside the body.

Missing step 3 is the infinite loop. (The archive terminal will stop a runaway program after a few seconds and tell you — but on a real machine you get to use the task manager.)

### Loop variables should be signed

\`\`\`cpp
unsigned int i { 5 };
while (i >= 0)           // ALWAYS true — unsigned values are never negative
    --i;                 // wraps to 4294967295 and runs forever
\`\`\`

### Nested loops

\`\`\`cpp
int row { 1 };
while (row <= 3)
{
    int col { 1 };
    while (col <= 3)     // the inner counter resets each time
    {
        std::cout << row * col << ' ';
        ++col;
    }
    std::cout << '\\n';
    ++row;
}
\`\`\`

### Your mission

Read a positive integer \`n\` and print the **countdown** from \`n\` to 1, space separated, followed by \`liftoff\`.

\`\`\`text
Input:  5
Output:
5 4 3 2 1
liftoff
\`\`\`

If \`n\` is 0 or negative, print only \`liftoff\`.`,
      objectives: ['Write a terminating `while` loop', 'Handle the zero-iteration case'],
      challenge: {
        starter: `#include <iostream>

int main()
{
    int n {};
    std::cin >> n;

    // Count down from n to 1 on one line, then print liftoff.
    
    return 0;
}
`,
        solution: `#include <iostream>

int main()
{
    int n {};
    std::cin >> n;

    int current { n };
    while (current >= 1)
    {
        std::cout << current;
        if (current > 1)
            std::cout << ' ';
        --current;
    }
    if (n >= 1)
        std::cout << '\\n';

    std::cout << "liftoff\\n";

    return 0;
}
`,
        tests: [
          { name: 'Countdown from 5', stdin: '5', expected: '5 4 3 2 1\nliftoff', match: 'lines' },
          { name: 'Countdown from 1', stdin: '1', expected: '1\nliftoff', match: 'lines' },
          { name: 'Zero', stdin: '0', expected: 'liftoff', match: 'lines' },
          { name: 'Negative', stdin: '-3', expected: 'liftoff', match: 'lines' },
        ],
        sourceRules: [
          {
            description: 'uses a while loop',
            pattern: 'while\\s*\\(',
            mustMatch: true,
            violationMessage: 'Use a `while` loop — this mission is about the `while` form.',
          },
        ],
        hints: [
          'Copy `n` into a counter you can decrement, so you still know the original value.',
          'Print the space *after* each number except the last.',
          'Only print the newline when at least one number was printed.',
        ],
      },
    },
    {
      id: 'z08-m4',
      title: 'do-while',
      lesson: '8.9 — Do while statements',
      kind: 'concept',
      xp: 50,
      tagline: 'Act first, ask later.',
      briefing: `A \`do-while\` tests the condition **after** the body, so the body always runs at least once:

\`\`\`cpp
int choice {};
do
{
    std::cout << "Enter 1-3: ";
    std::cin >> choice;
} while (choice < 1 || choice > 3);
\`\`\`

Note the semicolon after \`while (…)\` — a \`do-while\` is the one loop that needs it.

### When to use it

Only when the body genuinely must run before the condition can be evaluated — menus and input validation being the classic cases. Everything else reads better as a \`while\` or a \`for\`.

\`\`\`cpp
// Prefer:
while (!valid) { … }
\`\`\`

### A variable declared in the body is not visible to the condition

\`\`\`cpp
do
{
    int input {};
    std::cin >> input;
} while (input != 0);     // ERROR — input is out of scope here
\`\`\`

Declare it *before* the loop.`,
      objectives: [
        'Choose between `while` and `do-while`',
        'Scope loop variables correctly for the condition',
      ],
      questions: [
        {
          id: 'z08-m4-q1',
          kind: 'choice',
          prompt: 'How many times does a `do-while` body run if its condition is false from the start?',
          options: ['0', '1', 'Infinitely', 'Undefined'],
          answerIndex: 1,
          explanation:
            'The body runs first and the test happens afterwards, so the minimum is one iteration. That is the entire difference from `while`.',
        },
        {
          id: 'z08-m4-q2',
          kind: 'choice',
          prompt: 'Why does this fail to compile?',
          code: 'do\n{\n    int input {};\n    std::cin >> input;\n} while (input != 0);',
          options: [
            '`do-while` cannot use `std::cin`',
            '`input` is local to the loop body and is out of scope in the condition',
            'The semicolon is missing',
            '`input` must be `const`',
          ],
          answerIndex: 1,
          explanation:
            'The body is a block, and `input` dies at its closing brace — before the condition is evaluated. Declare `input` above the `do`.',
        },
        {
          id: 'z08-m4-q3',
          kind: 'choice',
          prompt: 'Which situation genuinely suits a `do-while`?',
          options: [
            'Iterating over a known count',
            'Prompting for input until a valid value is entered',
            'Searching a collection',
            'Summing values that may be absent',
          ],
          answerIndex: 1,
          explanation:
            'You cannot know whether input is valid until you have read some, so the body must run first. The other three can all be zero-iteration situations.',
        },
      ],
    },
    {
      id: 'z08-m5',
      title: 'for Loops',
      lesson: '8.10 — For statements',
      kind: 'code',
      xp: 100,
      tagline: 'The loop you will write ten thousand times.',
      briefing: `\`for\` gathers initialization, condition and update into one line:

\`\`\`cpp
for (int i { 0 }; i < 5; ++i)
    std::cout << i << ' ';
// 0 1 2 3 4
\`\`\`

Order of execution: init once → test → body → update → test → body → …

\`i\` is scoped to the loop, which is exactly what you want.

### Counting conventions

\`\`\`cpp
for (int i { 0 }; i < count; ++i)      // 0-based — matches indexing
for (int i { 1 }; i <= count; ++i)     // 1-based — matches counting
\`\`\`

Mixing them (\`i = 0; i <= count\`) is the off-by-one error that runs one iteration too many.

### Other steps

\`\`\`cpp
for (int i { 10 }; i > 0; --i)         // downward
for (int i { 0 }; i < 100; i += 10)    // in tens
\`\`\`

### Omitting parts

All three are optional. \`for (;;)\` is an infinite loop, but \`while (true)\` says it more plainly.

### Your mission

Read two integers \`start\` and \`end\`, then print every multiple of 3 from \`start\` to \`end\` inclusive, space separated on one line, then a newline. If none exist, print just \`none\`.

\`\`\`text
Input:  5 20
Output: 6 9 12 15 18

Input:  1 2
Output: none
\`\`\``,
      objectives: ['Write a `for` loop with a correct bound', 'Combine looping with `%` filtering'],
      challenge: {
        starter: `#include <iostream>

int main()
{
    int start {};
    int end {};
    std::cin >> start >> end;

    // Print multiples of 3 in [start, end], or "none".
    
    return 0;
}
`,
        solution: `#include <iostream>

int main()
{
    int start {};
    int end {};
    std::cin >> start >> end;

    bool found { false };
    for (int i { start }; i <= end; ++i)
    {
        if (i % 3 == 0)
        {
            if (found)
                std::cout << ' ';
            std::cout << i;
            found = true;
        }
    }

    if (found)
        std::cout << '\\n';
    else
        std::cout << "none\\n";

    return 0;
}
`,
        tests: [
          { name: 'Range with multiples', stdin: '5 20', expected: '6 9 12 15 18', match: 'lines' },
          { name: 'No multiples', stdin: '1 2', expected: 'none', match: 'lines' },
          { name: 'Single multiple', stdin: '9 9', expected: '9', match: 'lines' },
          { name: 'Includes zero', stdin: '-1 3', expected: '0 3', match: 'lines' },
          { name: 'Empty range', stdin: '10 5', expected: 'none', match: 'lines' },
        ],
        sourceRules: [
          {
            description: 'uses a for loop',
            pattern: 'for\\s*\\(',
            mustMatch: true,
            violationMessage: 'Use a `for` loop — this mission is about the `for` form.',
          },
        ],
        hints: [
          '`i % 3 == 0` identifies a multiple of 3 (and is true for 0 as well).',
          'Track whether anything was printed, so you know whether to print `none`.',
          'Print the separating space before each value except the first.',
        ],
      },
    },
    {
      id: 'z08-m6',
      title: 'break, continue and Early Returns',
      lesson: '8.11 / 8.12 — break, continue, and halts',
      kind: 'concept',
      xp: 55,
      tagline: 'Leave the corridor early — on purpose.',
      briefing: `### \`break\`

Exits the **innermost** loop or \`switch\`:

\`\`\`cpp
for (int i { 0 }; i < 100; ++i)
{
    if (readings[i] < 0)
        break;              // stop at the first bad reading
}
\`\`\`

### \`continue\`

Skips to the next iteration:

\`\`\`cpp
for (int i { 0 }; i < 10; ++i)
{
    if (i % 2 == 0)
        continue;           // skip even numbers
    std::cout << i << ' ';
}
\`\`\`

**Trap:** in a \`while\` loop, \`continue\` jumps straight to the condition — skipping any update at the bottom of the body, giving an infinite loop. A \`for\` loop is safe because the update is part of the loop header.

### Early returns

\`\`\`cpp
int findIndex(int target)
{
    for (int i { 0 }; i < size; ++i)
        if (data[i] == target)
            return i;       // leave the function entirely
    return -1;
}
\`\`\`

Early returns usually *reduce* nesting and are good style — a guard clause at the top of a function beats wrapping its whole body in an \`if\`.

### Halts

\`std::exit(code)\` terminates the program immediately. Local objects are **not** destroyed, so it skips cleanup. \`std::abort()\` is harsher still. Prefer returning from \`main\`; reserve halts for truly unrecoverable situations.

### \`goto\`

C++ has it. Do not use it. Every loop construct exists precisely so you do not need to.`,
      objectives: [
        'Use `break` and `continue` correctly',
        'Know the `continue`-in-`while` infinite-loop trap',
      ],
      questions: [
        {
          id: 'z08-m6-q1',
          kind: 'choice',
          prompt: 'What does `break` exit?',
          options: [
            'The current function',
            'The innermost enclosing loop or switch',
            'All enclosing loops',
            'The current iteration only',
          ],
          answerIndex: 1,
          explanation:
            'Only one level. Breaking out of nested loops needs a flag, a `return`, or restructuring into a function.',
        },
        {
          id: 'z08-m6-q2',
          kind: 'choice',
          prompt: 'Why can `continue` cause an infinite loop in a `while` but not a `for`?',
          options: [
            '`continue` is not allowed in `while`',
            'It jumps to the condition, skipping an update written at the bottom of the body',
            '`while` conditions are evaluated only once',
            'It only affects `do-while`',
          ],
          answerIndex: 1,
          explanation:
            'A `for` keeps its update in the loop header, which always runs. In a `while`, the `++i` usually sits at the end of the body — exactly the code `continue` skips.',
        },
        {
          id: 'z08-m6-q3',
          kind: 'choice',
          prompt: 'Why prefer returning from `main` over calling `std::exit`?',
          options: [
            '`std::exit` is slower',
            '`std::exit` does not destroy local objects, so cleanup is skipped',
            '`std::exit` cannot return a code',
            'Returning is required by the standard',
          ],
          answerIndex: 1,
          explanation:
            'Destructors for local objects never run, so files stay unflushed and resources unreleased. Once you meet RAII this becomes a serious concern.',
        },
      ],
    },
    {
      id: 'z08-m7',
      title: 'Nested Loops',
      lesson: '8.10 — Nested loops and patterns',
      kind: 'code',
      xp: 110,
      tagline: 'A loop inside a loop draws pictures.',
      briefing: `Nesting multiplies iterations: an outer loop of \`n\` around an inner loop of \`m\` runs the inner body \`n × m\` times.

\`\`\`cpp
for (int row { 1 }; row <= 3; ++row)
{
    for (int col { 1 }; col <= row; ++col)   // the inner bound uses the outer variable
        std::cout << '*';
    std::cout << '\\n';
}
// *
// **
// ***
\`\`\`

Each entry to the inner loop re-initializes its counter — that is why \`col\` starts over on every row.

### Your mission

Read an integer \`n\` and print a right-aligned triangle of \`#\` characters, \`n\` rows tall. Row \`i\` has \`i\` hashes, preceded by \`n - i\` spaces.

\`\`\`text
Input: 4
Output:
   #
  ##
 ###
####
\`\`\`

(Row 1 has 3 spaces then 1 hash; row 4 has 0 spaces then 4 hashes.) If \`n\` is 0 or less, print nothing.`,
      objectives: [
        'Write nested loops whose inner bound depends on the outer counter',
        'Produce precise character-art output',
      ],
      challenge: {
        starter: `#include <iostream>

int main()
{
    int n {};
    std::cin >> n;

    // Print a right-aligned triangle of '#'
    
    return 0;
}
`,
        solution: `#include <iostream>

int main()
{
    int n {};
    std::cin >> n;

    for (int row { 1 }; row <= n; ++row)
    {
        for (int space { 0 }; space < n - row; ++space)
            std::cout << ' ';
        for (int hash { 0 }; hash < row; ++hash)
            std::cout << '#';
        std::cout << '\\n';
    }

    return 0;
}
`,
        tests: [
          {
            name: 'Four rows',
            stdin: '4',
            expected: '   #\n  ##\n ###\n####\n',
            match: 'exact',
            failureHint:
              'Every row is exactly n characters wide: (n - row) spaces followed by row hashes.',
          },
          { name: 'One row', stdin: '1', expected: '#\n', match: 'exact' },
          { name: 'Zero rows', stdin: '0', expected: '', match: 'exact' },
          { name: 'Two rows', stdin: '2', expected: ' #\n##\n', match: 'exact' },
        ],
        sourceRules: [
          {
            description: 'uses nested loops',
            pattern: 'for\\s*\\([^)]*\\)[\\s\\S]{0,200}?for\\s*\\(',
            flags: 's',
            mustMatch: true,
            violationMessage: 'Use a loop inside a loop — one for rows, one for the characters in a row.',
          },
        ],
        hints: [
          'The outer loop runs once per row: `for (int row { 1 }; row <= n; ++row)`.',
          'Print `n - row` spaces first, then `row` hashes.',
          'This test uses exact matching, so no trailing spaces after the hashes.',
        ],
      },
    },
    {
      id: 'z08-m8',
      title: 'Random Numbers',
      lesson: '8.13 / 8.14 — Random number generation',
      kind: 'concept',
      xp: 55,
      tagline: 'Unpredictable on purpose.',
      briefing: `C++ generates randomness with a **pseudo-random number generator (PRNG)** — a deterministic sequence that looks random and is reproducible from the same **seed**.

### The old way: do not

\`\`\`cpp
#include <cstdlib>
std::srand(std::time(nullptr));
int roll { std::rand() % 6 + 1 };     // poor distribution; low-quality generator
\`\`\`

\`% 6\` skews the distribution because \`RAND_MAX + 1\` is usually not a multiple of 6.

### The modern way

\`\`\`cpp
#include <random>

std::mt19937 generator { std::random_device{}() };       // seeded Mersenne Twister
std::uniform_int_distribution die { 1, 6 };              // inclusive range

int roll { die(generator) };
\`\`\`

- \`std::mt19937\` is a good, fast PRNG.
- \`std::uniform_int_distribution\` maps its output onto a range *evenly*.
- \`std::random_device\` provides a non-deterministic seed where the platform can.

### Seed once

Create the generator **once** (a \`static\` local or a function-level object), not inside the loop. Re-seeding every call with a low-resolution clock yields the same number repeatedly — the classic "my dice always roll 4" bug.

### Determinism is a feature

Fixing the seed makes a run reproducible, which is invaluable for testing and for game replays.

*(Missions in this game are graded by comparing output, so they use fixed inputs rather than randomness — but you will want this the moment you build a game of your own.)*`,
      objectives: [
        'Use `<random>` rather than `std::rand`',
        'Explain seeding and why to do it once',
      ],
      questions: [
        {
          id: 'z08-m8-q1',
          kind: 'choice',
          prompt: 'Why is `std::rand() % 6` discouraged?',
          options: [
            'It is slow',
            'The distribution is skewed and `rand` is a low-quality generator',
            'It only produces even numbers',
            'It requires a seed every call',
          ],
          answerIndex: 1,
          explanation:
            'Unless the range divides the generator\'s span evenly, low values appear slightly more often. `std::uniform_int_distribution` handles that correctly.',
        },
        {
          id: 'z08-m8-q2',
          kind: 'choice',
          prompt: 'Where should the generator be created?',
          options: [
            'Inside the loop, so each number is fresh',
            'Once — as a static local or a long-lived object',
            'Once per function call',
            'It does not matter',
          ],
          answerIndex: 1,
          explanation:
            'A PRNG produces a *sequence*. Recreating and reseeding it constantly restarts that sequence, often at the same point.',
        },
        {
          id: 'z08-m8-q3',
          kind: 'choice',
          prompt: 'What is the benefit of using a *fixed* seed?',
          options: [
            'Better randomness',
            'Reproducible runs, which makes testing and debugging possible',
            'Faster generation',
            'A wider range of values',
          ],
          answerIndex: 1,
          explanation:
            'Same seed, same sequence, same bug — every time. Being able to replay a failing run is worth a great deal.',
        },
      ],
    },
    {
      id: 'z08-m9',
      title: 'Catacombs Run',
      lesson: 'Chapter 8 summary and quiz',
      kind: 'code',
      xp: 130,
      tagline: 'Loops, branches and a sentinel.',
      briefing: `### Your mission

ARCHON streams readings until it sends the sentinel value \`-1\`. Read integers one at a time until you see \`-1\` (which is not part of the data), then print a summary.

\`\`\`text
Input:  12 8 40 3 -1
Output:
count=4
sum=63
max=40
even=3
\`\`\`

- **count** — how many readings arrived (excluding the sentinel).
- **sum** — their total.
- **max** — the largest (print \`none\` as the value if there were no readings).
- **even** — how many were even.

For empty input (\`-1\` immediately):

\`\`\`text
count=0
sum=0
max=none
even=0
\`\`\``,
      objectives: [
        'Write a sentinel-controlled loop',
        'Track several aggregates in one pass',
      ],
      challenge: {
        starter: `#include <iostream>

int main()
{
    // Read until -1, then print count, sum, max and even.
    
    return 0;
}
`,
        solution: `#include <iostream>

int main()
{
    int count { 0 };
    int sum { 0 };
    int maxValue { 0 };
    int evenCount { 0 };

    int reading {};
    while (std::cin >> reading && reading != -1)
    {
        if (count == 0 || reading > maxValue)
            maxValue = reading;

        ++count;
        sum += reading;
        if (reading % 2 == 0)
            ++evenCount;
    }

    std::cout << "count=" << count << '\\n';
    std::cout << "sum=" << sum << '\\n';
    std::cout << "max=";
    if (count == 0)
        std::cout << "none";
    else
        std::cout << maxValue;
    std::cout << '\\n';
    std::cout << "even=" << evenCount << '\\n';

    return 0;
}
`,
        tests: [
          {
            name: 'Four readings',
            stdin: '12 8 40 3 -1',
            expected: 'count=4\nsum=63\nmax=40\neven=3',
            match: 'lines',
          },
          {
            name: 'No readings',
            stdin: '-1',
            expected: 'count=0\nsum=0\nmax=none\neven=0',
            match: 'lines',
          },
          {
            name: 'Single reading',
            stdin: '7 -1',
            expected: 'count=1\nsum=7\nmax=7\neven=0',
            match: 'lines',
          },
          {
            name: 'All even including zero',
            stdin: '0 2 4 -1',
            expected: 'count=3\nsum=6\nmax=4\neven=3',
            match: 'lines',
          },
        ],
        sourceRules: [
          {
            description: 'loops until the sentinel',
            pattern: '-\\s*1',
            mustMatch: true,
            violationMessage: 'The loop must stop when it reads the sentinel value `-1`.',
          },
        ],
        hints: [
          '`while (std::cin >> reading && reading != -1)` both reads and tests in one condition.',
          'Initialise `max` from the *first* reading rather than from 0, or negative data would break it.',
          '`reading % 2 == 0` counts evens — remember 0 is even.',
        ],
      },
    },
    {
      id: 'z08-duel',
      title: 'The Labyrinth Warden',
      lesson: 'Chapter 8 — prediction duel',
      kind: 'predict',
      xp: 140,
      tagline: 'Four corridors. Each one goes somewhere other than where it looks.',
      briefing: `Control flow is the part of C++ where the **layout** of the code and the **behaviour** of the code can come apart completely. Indentation is for humans; the compiler reads braces and semicolons and nothing else.

Each of these four rounds turns on that gap. One of them is a single stray character that changes which lines are inside a loop. Another is the most famous omission in the language. None of them produce a warning you would notice in passing.

Trace each program by hand — actually walk the loop, actually follow the switch — and write down what comes out.`,
      objectives: [
        'Trace a `switch` that is missing its `break` statements',
        'Spot a loop body that is not what the indentation suggests',
        'Say which loop a `break` leaves when loops are nested',
      ],
      duel: {
        opponent: 'The Labyrinth Warden',
        premise: 'Four corridors of control flow, each one laid out to mislead.',
        rounds: [
          {
            id: 'z08-duel-r1',
            code: `#include <iostream>

int main()
{
    int code { 2 };

    switch (code)
    {
        case 1:
            std::cout << "one ";
        case 2:
            std::cout << "two ";
        case 3:
            std::cout << "three ";
        default:
            std::cout << "end";
    }

    std::cout << '\\n';

    return 0;
}
`,
            output: 'two three end\n',
            trap: 'A `case` without `break` falls through to the next one',
            explanation: `A \`case\` label is a **jump target**, not a block. Execution enters at \`case 2:\` and then simply keeps going — through \`case 3:\`, through \`default:\`, and out of the bottom of the switch — because nothing tells it to stop.

That is why every case normally ends in \`break\` (or \`return\`, or \`[[fallthrough]];\` when you mean it). The feature exists on purpose: stacking labels with no code between them is how you make several values share one body. But an accidental fall-through is one of the oldest bugs in the language, which is why compilers now warn about it and style guides insist on an explicit marker.

Worth noticing: \`default\` ran even though \`case 2\` matched. \`default\` is not an "else" — it is just another label.`,
            hint: 'What actually stops execution leaving one `case` and entering the next?',
          },
          {
            id: 'z08-duel-r2',
            code: `#include <iostream>

int main()
{
    int total { 0 };

    for (int i { 0 }; i < 5; ++i);
        total += 1;

    std::cout << total << '\\n';

    return 0;
}
`,
            output: '1\n',
            trap: 'A semicolon after `for (...)` is the entire loop body',
            explanation: `Look at the end of the \`for\` line: there is a semicolon there. That semicolon is a complete, empty statement, and it is the loop's body. The loop therefore runs five times doing nothing at all.

\`total += 1;\` is simply the next statement after the loop. It is indented as though it belonged to the loop, and it does not — the compiler never looks at indentation. It runs once, so \`total\` is 1.

The same trap works on \`while (...);\`, where it is worse: the condition never changes, so the program hangs. Braces on every loop body, always, and the problem cannot arise.`,
            hint: 'Read the `for` line to its very last character before deciding what the body is.',
          },
          {
            id: 'z08-duel-r3',
            code: `#include <iostream>

int main()
{
    int passes { 0 };

    do
    {
        std::cout << "sweep ";
        ++passes;
    } while (passes < 0);

    std::cout << passes << '\\n';

    return 0;
}
`,
            output: 'sweep 1\n',
            trap: 'A `do-while` tests its condition after the body, not before',
            explanation: `The condition \`passes < 0\` is false from the very start — \`passes\` begins at 0. A \`while\` loop would therefore never run its body at all.

A \`do-while\` checks **after** each pass, so the body always runs at least once. It prints \`sweep\`, increments \`passes\` to 1, then tests the condition, finds it false, and stops.

That guaranteed first pass is the only reason to reach for \`do-while\`: it fits anything shaped like "do the thing, then decide whether to do it again", such as prompting for input until it parses. Everywhere else a plain \`while\` says what you mean more clearly.`,
          },
          {
            id: 'z08-duel-r4',
            code: `#include <iostream>

int main()
{
    for (int i { 0 }; i < 2; ++i)
    {
        for (int j { 0 }; j < 3; ++j)
        {
            if (j == 1) break;
            std::cout << i << j << ' ';
        }
    }

    std::cout << '\\n';

    return 0;
}
`,
            output: '00 10 \n',
            trap: '`break` leaves the innermost loop only',
            explanation: `\`break\` ends the **nearest enclosing loop** and nothing beyond it. The inner loop prints \`00\`, hits \`j == 1\` and stops — but the outer loop is untouched, so \`i\` becomes 1 and the whole inner loop starts again from \`j == 0\`, printing \`10\` before breaking once more.

So the output is two pairs, not one, and the trailing space is real: the program prints a space after each pair and then a newline.

There is no \`break 2;\` in C++. Leaving both loops at once means a flag the outer loop checks, a \`goto\` to a label past the outer loop, or — almost always the best answer — pulling the nested loops into a function of their own and using \`return\`.`,
            hint: 'How many times does the outer loop run? The `break` is inside the inner one.',
          },
        ],
      },
    },
  ],
};
