import type { Zone } from '../types';

export const zone09: Zone = {
  id: 'zone-09',
  chapter: 'Chapter 9',
  chapterTitle: 'Error Detection and Handling',
  codename: 'The Quarantine Ward',
  summary:
    'Testing your code, `assert` and `static_assert`, detecting and recovering from bad input, and handling invalid arguments.',
  story:
    'Nothing leaves the Quarantine Ward unverified. ARCHON learned the hard way that a single unchecked reading can propagate through every subsystem on the ship.',
  badge: {
    id: 'badge-quarantine-officer',
    name: 'Quarantine Officer',
    glyph: '🛡',
    description: 'Learned to validate input and assert your assumptions.',
  },
  crystals: 30,
  missions: [
    {
      id: 'z09-m1',
      title: 'Testing Your Code',
      lesson: '9.1 — Introduction to testing your code',
      kind: 'concept',
      xp: 55,
      tagline: 'Code you have not tested is code you have not written.',
      briefing: `A program that compiles is not a program that works. Testing is how you find out which one you have.

### Test small units

Write a function, then test *that function* before building on it. A fault found in a ten-line function takes a minute; the same fault found in a thousand-line program takes an afternoon.

\`\`\`cpp
bool isCritical(int temperature) { return temperature >= 200; }

// exercise it directly
std::cout << isCritical(199) << isCritical(200) << isCritical(201);   // expect 011
\`\`\`

### Cover the boundaries

Most bugs live at the edges of a range, not in the middle. For a function with a threshold at 200, test **199, 200 and 201**. For a loop over \`n\` items, test \`n = 0\`, \`n = 1\` and \`n = many\`.

### Code coverage

- **Statement coverage** — every statement ran at least once.
- **Branch coverage** — every branch was taken both ways.
- **Loop coverage** — zero, one and many iterations.

Branch coverage is the one worth chasing: an \`else\` that never ran is an \`else\` nobody has checked.

### Keep tests runnable

Throwaway \`std::cout\` checks are better than nothing, but tests you can re-run after every change are what actually protect you. That is what the mission tests in this game are — each one is a named case with an expected output.`,
      objectives: [
        'Test at boundaries rather than in the middle of a range',
        'Explain statement, branch and loop coverage',
      ],
      questions: [
        {
          id: 'z09-m1-q1',
          kind: 'choice',
          prompt:
            'A function returns `true` when a value is 200 or above. Which inputs best test it?',
          options: ['0 and 1000', '199, 200 and 201', '100 and 300', '200 only'],
          answerIndex: 1,
          explanation:
            'Off-by-one errors live exactly at the boundary. Testing 0 and 1000 would pass even if the condition were `> 200` instead of `>= 200`.',
        },
        {
          id: 'z09-m1-q2',
          kind: 'choice',
          prompt: 'Which loop counts deserve a test?',
          options: ['Only a typical count', '0, 1 and many', 'Only the maximum', 'Only odd counts'],
          answerIndex: 1,
          explanation:
            'Zero iterations catches uninitialized accumulators and empty-case bugs; one catches separator logic; many catches accumulation errors.',
        },
        {
          id: 'z09-m1-q3',
          kind: 'choice',
          prompt: 'Why is branch coverage more valuable than statement coverage?',
          options: [
            'It is faster to measure',
            'It ensures each decision was exercised both ways, where opposite-branch bugs hide',
            'It requires fewer tests',
            'It only applies to loops',
          ],
          answerIndex: 1,
          explanation:
            'You can execute every statement while never taking the false branch of a condition — and that untaken branch is exactly where untested code sits.',
        },
      ],
    },
    {
      id: 'z09-m2',
      title: 'assert and static_assert',
      lesson: '9.6 — Assert and static_assert',
      kind: 'concept',
      xp: 60,
      tagline: 'State your assumptions where the machine can check them.',
      briefing: `\`assert\` (from \`<cassert>\`) checks a condition that **must** be true. If it is not, the program prints the failed expression and aborts.

\`\`\`cpp
#include <cassert>

double divide(int numerator, int denominator)
{
    assert(denominator != 0 && "division by zero");
    return static_cast<double>(numerator) / denominator;
}
\`\`\`

The \`&& "message"\` trick works because a string literal is always truthy, so it does not change the condition — but it does appear in the failure output.

### Asserts are for *bugs*, not bad input

| Situation | Tool |
| --- | --- |
| The user typed letters where a number was expected | input validation |
| A file could not be opened | error handling |
| A function was called with a negative size | **assert** — the caller has a bug |

An assert documents a **programmer** error: a condition that should be impossible if the code is correct. Never use one to validate something a user controls.

### They disappear in release builds

Defining \`NDEBUG\` removes every \`assert\`. So:

\`\`\`cpp
assert(++count < 10);   // BUG: the increment vanishes in release builds
\`\`\`

Never put a side effect inside an assert.

### \`static_assert\`

Checked at **compile time**, so a failure is a compiler error rather than a crash:

\`\`\`cpp
static_assert(sizeof(int) == 4, "this code assumes 32-bit ints");
\`\`\`

Free at runtime, and the error arrives before the program ever ships.`,
      objectives: [
        'Use `assert` for programmer errors only',
        'Avoid side effects inside asserts; use `static_assert` for compile-time facts',
      ],
      questions: [
        {
          id: 'z09-m2-q1',
          kind: 'choice',
          prompt: 'Which is an appropriate use of `assert`?',
          options: [
            'Checking that the user entered a number',
            'Checking that an internal index is within bounds',
            'Checking that a file opened successfully',
            'Checking that a network request succeeded',
          ],
          answerIndex: 1,
          explanation:
            'An out-of-range internal index means the *code* is wrong. The other three are runtime conditions outside your control and need real error handling.',
        },
        {
          id: 'z09-m2-q2',
          kind: 'choice',
          prompt: 'What is wrong with `assert(++count < 10);`?',
          options: [
            'It cannot compile',
            'The increment disappears when asserts are disabled in release builds',
            '`assert` only accepts bools',
            'Nothing',
          ],
          answerIndex: 1,
          explanation:
            'With `NDEBUG` defined the whole expression is removed, so `count` stops incrementing — a bug that appears only in release builds, which is the worst kind.',
        },
        {
          id: 'z09-m2-q3',
          kind: 'choice',
          prompt: 'What is the main advantage of `static_assert`?',
          options: [
            'It produces better error messages',
            'It is checked at compile time, so the failure happens before the program runs',
            'It cannot be disabled',
            'It works on runtime values',
          ],
          answerIndex: 1,
          explanation:
            'A compile-time check costs nothing at runtime and cannot ship broken. The trade-off is that its condition must be a constant expression.',
        },
      ],
    },
    {
      id: 'z09-m3',
      title: 'Handling Bad Input',
      lesson: '9.5 — std::cin and handling invalid input',
      kind: 'code',
      xp: 110,
      tagline: 'Users type anything. Plan for it.',
      briefing: `When \`std::cin >> value\` cannot parse the input, three things happen:

1. \`value\` is set to 0 (since C++11).
2. The stream enters a **failure state**.
3. The offending characters stay in the buffer.

Every later extraction then fails immediately — the classic "my program printed the menu 500 times" bug.

### Recovering

\`\`\`cpp
#include <limits>

if (!(std::cin >> value))          // extraction failed
{
    std::cin.clear();              // 1. clear the failure flags
    std::cin.ignore(std::numeric_limits<std::streamsize>::max(), '\\n');   // 2. discard the bad input
    std::cout << "Please enter a number\\n";
}
\`\`\`

\`.clear()\` resets the error state; \`.ignore(…)\` throws away everything up to and including the next newline.

### Detecting end of input

\`std::cin\` also fails at end of input, which is how a sentinel-free loop ends:

\`\`\`cpp
int value {};
while (std::cin >> value)          // false at EOF or on bad input
    total += value;
\`\`\`

### Range validation is separate

Parsing succeeding does not mean the value is sensible. A percentage of 300 parses perfectly.

\`\`\`cpp
if (percent < 0 || percent > 100)
    std::cout << "out of range\\n";
\`\`\`

### Your mission

Read **one token** that should be an integer percentage and print a verdict:

| Input | Output |
| --- | --- |
| \`75\` | \`ok=75\` |
| \`abc\` | \`error=not-a-number\` |
| \`150\` | \`error=out-of-range\` |
| \`-5\` | \`error=out-of-range\` |

Valid means 0–100 inclusive.`,
      objectives: [
        'Detect a failed extraction and distinguish it from a valid but out-of-range value',
        'Recover `std::cin` from a failure state',
      ],
      challenge: {
        starter: `#include <iostream>
#include <limits>

int main()
{
    int percent {};

    // Detect: not-a-number, out-of-range, or ok
    
    return 0;
}
`,
        solution: `#include <iostream>
#include <limits>

int main()
{
    int percent {};

    if (!(std::cin >> percent))
    {
        std::cin.clear();
        std::cin.ignore(std::numeric_limits<std::streamsize>::max(), '\\n');
        std::cout << "error=not-a-number\\n";
        return 0;
    }

    if (percent < 0 || percent > 100)
    {
        std::cout << "error=out-of-range\\n";
        return 0;
    }

    std::cout << "ok=" << percent << '\\n';

    return 0;
}
`,
        tests: [
          { name: 'Valid value', stdin: '75', expected: 'ok=75', match: 'lines' },
          { name: 'Not a number', stdin: 'abc', expected: 'error=not-a-number', match: 'lines' },
          { name: 'Too large', stdin: '150', expected: 'error=out-of-range', match: 'lines' },
          { name: 'Negative', stdin: '-5', expected: 'error=out-of-range', match: 'lines' },
          { name: 'Lower boundary', stdin: '0', expected: 'ok=0', match: 'lines' },
          { name: 'Upper boundary', stdin: '100', expected: 'ok=100', match: 'lines' },
        ],
        sourceRules: [
          {
            description: 'checks whether the extraction succeeded',
            pattern: '!\\s*\\(\\s*std\\s*::\\s*cin|cin\\.fail|!\\s*std\\s*::\\s*cin',
            mustMatch: true,
            violationMessage:
              'Test whether the extraction worked, e.g. `if (!(std::cin >> percent))`. Without that check, `abc` silently becomes 0.',
          },
        ],
        hints: [
          '`std::cin >> percent` can be used directly as a condition — it is false when extraction fails.',
          'Handle the parse failure first, then the range check, then success.',
          'An early `return 0;` after printing an error keeps the branches flat and readable.',
        ],
      },
    },
    {
      id: 'z09-m4',
      title: 'Validating Arguments',
      lesson: '9.4 — Detecting and handling errors',
      kind: 'code',
      xp: 105,
      tagline: 'A function should never be the one that crashes.',
      briefing: `When a function receives an argument it cannot work with, it has four options:

1. **Handle it locally** — clamp, substitute a default, skip.
2. **Return an error indicator** — a sentinel value, a \`bool\`, or \`std::optional\`.
3. **Let the caller handle it** — throw an exception (a later deck).
4. **Halt** — only for genuinely unrecoverable situations.

### Sentinel return values

\`\`\`cpp
int findIndex(int target)   // returns -1 when not found
\`\`\`

Workable, but it steals a value from the valid range and callers forget to check.

### Pass a success flag out

\`\`\`cpp
double safeDivide(int a, int b, bool& ok)
{
    if (b == 0) { ok = false; return 0.0; }
    ok = true;
    return static_cast<double>(a) / b;
}
\`\`\`

### Guard clauses

Validate at the **top** of the function and return early. The alternative — wrapping the whole body in an \`if\` — buries the real work in indentation:

\`\`\`cpp
int process(int value)
{
    if (value < 0)  return 0;      // guard
    if (value > 100) return 100;   // guard
    return value * 2;              // the actual work, unindented
}
\`\`\`

### Your mission

Write \`int safeDivide(int numerator, int denominator)\` that returns the integer quotient, or \`0\` when the denominator is zero — never crashing.

\`main\` reads a count \`n\`, then \`n\` pairs of integers, printing one result per line.

\`\`\`text
Input:
3
10 2
7 0
-9 3

Output:
5
0
-3
\`\`\``,
      objectives: [
        'Write a guard clause that prevents undefined behaviour',
        'Return a defined value for an invalid argument',
      ],
      challenge: {
        starter: `#include <iostream>

// int safeDivide(int numerator, int denominator) — 0 when denominator is 0


int main()
{
    int n {};
    std::cin >> n;

    for (int i { 0 }; i < n; ++i)
    {
        int a {};
        int b {};
        std::cin >> a >> b;
        // print safeDivide(a, b)
    }

    return 0;
}
`,
        solution: `#include <iostream>

int safeDivide(int numerator, int denominator)
{
    if (denominator == 0)
        return 0;
    return numerator / denominator;
}

int main()
{
    int n {};
    std::cin >> n;

    for (int i { 0 }; i < n; ++i)
    {
        int a {};
        int b {};
        std::cin >> a >> b;
        std::cout << safeDivide(a, b) << '\\n';
    }

    return 0;
}
`,
        tests: [
          {
            name: 'Includes a divide by zero',
            stdin: '3\n10 2\n7 0\n-9 3',
            expected: '5\n0\n-3',
            match: 'lines',
          },
          { name: 'Single division', stdin: '1\n100 7', expected: '14', match: 'lines' },
          { name: 'Zero pairs', stdin: '0\n', expected: '', match: 'lines' },
          { name: 'Zero numerator', stdin: '2\n0 5\n0 0', expected: '0\n0', match: 'lines' },
        ],
        sourceRules: [
          {
            description: 'guards against a zero denominator',
            pattern: 'denominator\\s*==\\s*0|0\\s*==\\s*denominator|b\\s*==\\s*0',
            mustMatch: true,
            violationMessage:
              'Guard the division — integer division by zero is undefined behaviour and will abort the program.',
          },
        ],
        hints: [
          'Put the guard first: `if (denominator == 0) return 0;`.',
          'The loop structure is already written for you — just print each result.',
          'When `n` is 0 the program prints nothing at all, which is correct.',
        ],
      },
    },
    {
      id: 'z09-m5',
      title: 'Undefined Behaviour Review',
      lesson: '9.x — Undefined behaviour in practice',
      kind: 'concept',
      xp: 60,
      tagline: 'The bugs that do not announce themselves.',
      briefing: `Collecting every source of undefined behaviour you have met so far, because recognising them on sight is worth more than any debugger.

| Cause | Example |
| --- | --- |
| Reading an uninitialized variable | \`int x; std::cout << x;\` |
| Signed integer overflow | \`INT_MAX + 1\` |
| Integer division or remainder by zero | \`x / 0\` |
| Indexing out of bounds | \`arr[10]\` on a 10-element array |
| Dereferencing a null or dangling pointer | \`*ptr\` after the object died |
| Using a dangling \`std::string_view\` | view outliving its string |
| Flowing off the end of a non-\`void\` function | missing \`return\` |
| Modifying a variable twice in one expression | \`i++ + ++i\` |

### Why it is so dangerous

The compiler is allowed to assume UB never happens, and it **optimises on that assumption**. A null check placed *after* a dereference can be deleted entirely, because the dereference proves the pointer is not null. UB does not merely produce a wrong value — it can delete your error handling.

### Defences

- Initialize everything at the point of definition.
- Prefer \`.at()\` to \`[]\` while learning — it throws instead of corrupting memory.
- Turn warnings on: \`-Wall -Wextra\`.
- Use sanitizers (\`-fsanitize=address,undefined\`) in development builds.
- Prefer standard containers to raw arrays and pointers.

### Implementation-defined vs unspecified vs undefined

- **Implementation-defined** — the implementation must document it (e.g. \`sizeof(int)\`).
- **Unspecified** — the implementation chooses and need not document it (e.g. operand evaluation order).
- **Undefined** — no requirements whatsoever. Anything may happen.`,
      objectives: [
        'Recognise the common sources of undefined behaviour',
        'Distinguish undefined from unspecified and implementation-defined',
      ],
      questions: [
        {
          id: 'z09-m5-q1',
          kind: 'multi',
          prompt: 'Which of these are undefined behaviour? (Choose all that apply.)',
          options: [
            'Reading an uninitialized local variable',
            'Signed integer overflow',
            'Unsigned integer wrap-around',
            'Dividing an integer by zero',
          ],
          answerIndices: [0, 1, 3],
          explanation:
            'Unsigned wrap-around is *defined* — it is modular arithmetic. That makes it quieter, not safer: the wrong value propagates with no diagnostic at all.',
        },
        {
          id: 'z09-m5-q2',
          kind: 'choice',
          prompt: '`sizeof(int)` being 4 on your machine is…',
          options: ['undefined behaviour', 'implementation-defined', 'unspecified', 'guaranteed by the standard'],
          answerIndex: 1,
          explanation:
            'The standard requires at least 16 bits and leaves the exact width to the implementation, which must document it. Use `<cstdint>` when the width must be exact.',
        },
        {
          id: 'z09-m5-q3',
          kind: 'choice',
          prompt: 'Why can undefined behaviour cause a *correct-looking* null check to be removed?',
          options: [
            'Compilers have bugs',
            'The compiler assumes UB never happens, so a prior dereference proves the pointer is non-null',
            'Null checks are always optimised away',
            'It cannot — checks are never removed',
          ],
          answerIndex: 1,
          explanation:
            'If dereferencing already happened, the only UB-free possibility is a non-null pointer, so a later `if (ptr)` is provably true and can be deleted. This is why "it seemed to work" is never evidence.',
        },
      ],
    },
    {
      id: 'z09-m6',
      title: 'Quarantine Protocol',
      lesson: 'Chapter 9 summary and quiz',
      kind: 'code',
      xp: 120,
      tagline: 'Nothing unverified gets through.',
      briefing: `### Your mission

Build a reading validator. Read integers until end of input. For each one, classify it:

- **accepted** — between 0 and 100 inclusive
- **rejected** — outside that range

Then print a summary:

\`\`\`text
Input:  45 150 -2 0 100

Output:
accepted=3
rejected=2
average=48
\`\`\`

- **average** is the mean of the *accepted* readings only, rounded down (integer division).
- If no readings were accepted, print \`average=none\`.
- Non-numeric input ends the stream — treat it like end of input.

\`\`\`text
Input:  200 -1
Output:
accepted=0
rejected=2
average=none
\`\`\``,
      objectives: [
        'Combine input-driven looping with validation and aggregation',
        'Handle the empty-accepted case without dividing by zero',
      ],
      challenge: {
        starter: `#include <iostream>

int main()
{
    // Read until the stream ends; classify, then summarise.
    
    return 0;
}
`,
        solution: `#include <iostream>

int main()
{
    int accepted { 0 };
    int rejected { 0 };
    int total { 0 };

    int reading {};
    while (std::cin >> reading)
    {
        if (reading >= 0 && reading <= 100)
        {
            ++accepted;
            total += reading;
        }
        else
        {
            ++rejected;
        }
    }

    std::cout << "accepted=" << accepted << '\\n';
    std::cout << "rejected=" << rejected << '\\n';
    std::cout << "average=";
    if (accepted == 0)
        std::cout << "none";
    else
        std::cout << total / accepted;
    std::cout << '\\n';

    return 0;
}
`,
        tests: [
          {
            name: 'Mixed readings',
            stdin: '45 150 -2 0 100',
            expected: 'accepted=3\nrejected=2\naverage=48',
            match: 'lines',
          },
          {
            name: 'All rejected',
            stdin: '200 -1',
            expected: 'accepted=0\nrejected=2\naverage=none',
            match: 'lines',
          },
          {
            name: 'No input at all',
            stdin: '',
            expected: 'accepted=0\nrejected=0\naverage=none',
            match: 'lines',
          },
          {
            name: 'Single accepted reading',
            stdin: '7',
            expected: 'accepted=1\nrejected=0\naverage=7',
            match: 'lines',
          },
          {
            name: 'Stops at non-numeric input',
            stdin: '10 20 stop 90',
            expected: 'accepted=2\nrejected=0\naverage=15',
            match: 'lines',
          },
        ],
        sourceRules: [
          {
            description: 'guards the average against division by zero',
            pattern: 'accepted\\s*==\\s*0|accepted\\s*>\\s*0|accepted\\s*!=\\s*0|0\\s*==\\s*accepted',
            mustMatch: true,
            violationMessage:
              'Check whether anything was accepted before dividing — `total / 0` is undefined behaviour.',
          },
        ],
        hints: [
          '`while (std::cin >> reading)` ends on both bad input and end of input.',
          'Accumulate only the accepted readings into the total.',
          'Print `none` when `accepted` is 0 instead of attempting the division.',
        ],
      },
    },
  ],
};
