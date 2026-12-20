import type { Zone } from '../types';

export const zone03: Zone = {
  id: 'zone-03',
  chapter: 'Chapter 3',
  chapterTitle: 'Debugging C++ Programs',
  codename: 'Fault Line',
  summary:
    'Syntax versus semantic errors, a repeatable debugging process, print-statement tactics, validating assumptions and finding the problems the compiler will not find for you.',
  story:
    'Fault Line is a deck of cracked conduits and misrouted signals. Nothing here is broken enough to stop — everything is broken enough to be wrong. These scrolls teach the single most valuable skill on the ship: finding out *why*.',
  badge: {
    id: 'badge-fault-finder',
    name: 'Fault Finder',
    glyph: '🔍',
    description: 'Learned to hunt semantic errors systematically instead of guessing.',
  },
  crystals: 20,
  missions: [
    {
      id: 'z03-m1',
      title: 'Two Kinds of Wrong',
      lesson: '3.1 — Syntax and semantic errors',
      kind: 'concept',
      xp: 50,
      tagline: 'One kind the compiler catches. The other is yours.',
      briefing: `### Syntax errors

The code is not valid C++. The compiler refuses and tells you where:

\`\`\`cpp
std::cout << "hello"   // missing ;
if x > 5 { }           // missing parentheses
\`\`\`

These are cheap. The compiler points at the line, you fix it, you move on. Fix the **first** error reported and recompile — one missing brace can cascade into twenty confusing messages.

### Semantic errors

The code is valid C++ that does the wrong thing. The compiler is perfectly happy:

\`\`\`cpp
int average { (a + b) / 2 };     // integer division truncates
for (int i { 0 }; i <= 10; ++i)  // runs 11 times, not 10
if (x = 5)                       // assigns, then tests 5 — always true
\`\`\`

No error, no warning, wrong answer. These are the expensive ones, and debugging is the craft of finding them.

### Undefined behaviour

A third category, worse than either: code whose behaviour the standard does not define — reading an uninitialized variable, indexing past the end of an array, dividing by zero.

\`\`\`cpp
int x;                       // uninitialized
std::cout << x;              // undefined behaviour
\`\`\`

Undefined behaviour may *appear* to work. It can produce the right answer on your machine today and garbage after a recompile. Never conclude that UB is harmless because you did not see it misbehave.`,
      objectives: [
        'Classify an error as syntax, semantic or undefined behaviour',
        'Fix the first compiler error first',
      ],
      questions: [
        {
          id: 'z03-m1-q1',
          kind: 'choice',
          prompt: '`int average { (a + b) / 2 };` with `a = 3, b = 4` gives 3, not 3.5. This is…',
          options: [
            'a syntax error',
            'a semantic error',
            'a compiler bug',
            'undefined behaviour',
          ],
          answerIndex: 1,
          explanation:
            'Perfectly valid C++ producing the wrong result: integer division discards the remainder. The compiler cannot know you wanted 3.5.',
        },
        {
          id: 'z03-m1-q2',
          kind: 'choice',
          prompt: 'Your compiler reports 23 errors. What is the best first move?',
          options: [
            'Fix them from the bottom up',
            'Fix the first one and recompile',
            'Fix all 23 before recompiling',
            'Disable warnings to reduce the noise',
          ],
          answerIndex: 1,
          explanation:
            'Errors cascade. One missing `}` can misparse everything after it, so most of those 23 are phantoms. Fix the first real one and the list usually collapses.',
        },
        {
          id: 'z03-m1-q3',
          kind: 'choice',
          prompt: 'Why is undefined behaviour especially dangerous?',
          options: [
            'It always crashes the program',
            'It can appear to work correctly, then fail after an unrelated change',
            'It is reported as a warning rather than an error',
            'It only occurs in optimized builds',
          ],
          answerIndex: 1,
          explanation:
            'UB has no guarantees at all, including the guarantee of failing. Code with UB can behave perfectly until a new compiler version, optimisation level or memory layout changes the outcome.',
        },
      ],
    },
    {
      id: 'z03-m2',
      title: 'The Debugging Process',
      lesson: '3.2 / 3.3 — The debugging process and finding problems',
      kind: 'concept',
      xp: 55,
      tagline: 'Stop guessing. Start halving.',
      briefing: `Debugging is five repeatable steps:

1. **Find the root cause.** Not where the symptom appears — where the wrongness begins.
2. **Understand the problem.** Why does this code produce that result?
3. **Determine a fix.** Address the cause, not the symptom.
4. **Repair.**
5. **Re-test** — including the cases that used to pass.

Step 1 takes the most time, and the technique that shortens it is **bisection**: form a hypothesis about where the data first goes wrong, test the middle of the suspect range, and discard half the search space.

\`\`\`cpp
int total { readSensors() };
// Is total already wrong here, or does calibrate() break it?
total = calibrate(total);
total = normalise(total);
\`\`\`

Print \`total\` between stages. One run tells you which half to look in.

### Reproduce it first

A bug you cannot reproduce is a bug you cannot fix or verify. Find the smallest input that triggers it. Shrinking a failing case is itself a debugging technique — the shrinking usually reveals the cause.

### Question your assumptions

Most stubborn bugs live inside something you are certain about. Print it anyway. "This can't be null" and "that loop obviously runs five times" are where the hours go.`,
      objectives: [
        'Apply bisection to localise a fault',
        'Reproduce a bug before attempting a fix',
      ],
      questions: [
        {
          id: 'z03-m2-q1',
          kind: 'choice',
          prompt: 'The most effective way to narrow down where a value first goes wrong is to…',
          options: [
            'read the whole program carefully from the top',
            'print the value at the midpoint of the suspect range and halve the search',
            'rewrite the function from scratch',
            'add comments explaining what each line should do',
          ],
          answerIndex: 1,
          explanation:
            'Bisection turns a linear search into a logarithmic one. Ten candidate stages become three or four checks.',
        },
        {
          id: 'z03-m2-q2',
          kind: 'choice',
          prompt: 'Why reproduce a bug before fixing it?',
          options: [
            'To make sure it is a real bug',
            'To have a reliable way to confirm the fix actually worked',
            'Because compilers require it',
            'To find out which compiler version is at fault',
          ],
          answerIndex: 1,
          explanation:
            'Without a reproduction you cannot tell a fix from a coincidence. The reproduction *is* your test.',
        },
        {
          id: 'z03-m2-q3',
          kind: 'choice',
          prompt: 'You "fixed" a bug by adding `if (total < 0) total = 0;`. When is that the wrong fix?',
          options: [
            'Whenever the negative value indicates an earlier calculation is wrong',
            'Never — clamping is always safe',
            'Only if `total` is unsigned',
            'Only in release builds',
          ],
          answerIndex: 0,
          explanation:
            'That is symptom treatment. If `total` should never be negative, something upstream is broken and will keep producing wrong (but now hidden) values. Fix the cause.',
        },
      ],
    },
    {
      id: 'z03-m3',
      title: 'Instrumenting the Conduit',
      lesson: '3.4 — Basic debugging tactics',
      kind: 'code',
      xp: 100,
      tagline: 'If you cannot see the value, you cannot fix it.',
      briefing: `Without a debugger, your tool is output — but there is a right way to use it.

### Print to \`std::cerr\`, not \`std::cout\`

\`\`\`cpp
std::cerr << "drift = " << drift << '\\n';
\`\`\`

\`std::cerr\` is unbuffered and separate from your program's real output, so diagnostics cannot be swallowed by a crash or mixed into results. (This terminal shows \`stderr\` in its own colour.)

### Label every trace

\`std::cerr << x;\` tells you nothing an hour later. \`std::cerr << "after calibrate: x=" << x << '\\n';\` tells you everything.

### Trace entry and exit

\`\`\`cpp
int calibrate(int reading)
{
    std::cerr << "calibrate(" << reading << ")\\n";
    ...
}
\`\`\`

If the trace never prints, the function was never called — which is often the whole answer.

### Then remove them

Debug prints left in shipped code become noise. Remove them once the bug is dead.

### Your mission

This function is supposed to return the **average** of three readings, but it returns the wrong value. Find the semantic error and fix it — then print the diagnostic trace the mission expects.

Read three integers. Print to **stderr** the line \`sum=<sum>\`, and to **stdout** the line \`average=<average>\`, where the average is the true arithmetic mean **rounded down**.

\`\`\`text
Input:  10 20 31
stdout: average=20
stderr: sum=61
\`\`\`

(Only stdout is graded, but the trace is part of the exercise — and you will see it in the output panel.)`,
      objectives: [
        'Use `std::cerr` for diagnostics and `std::cout` for results',
        'Fix an off-by-one style semantic error',
      ],
      challenge: {
        starter: `#include <iostream>

int averageOf(int a, int b, int c)
{
    // BUG: this does not compute the average of three values.
    return (a + b + c) / 2;
}

int main()
{
    int a {};
    int b {};
    int c {};
    std::cin >> a >> b >> c;

    // Trace the sum to stderr, print the average to stdout.
    
    return 0;
}
`,
        solution: `#include <iostream>

int averageOf(int a, int b, int c)
{
    return (a + b + c) / 3;
}

int main()
{
    int a {};
    int b {};
    int c {};
    std::cin >> a >> b >> c;

    std::cerr << "sum=" << a + b + c << '\\n';
    std::cout << "average=" << averageOf(a, b, c) << '\\n';

    return 0;
}
`,
        tests: [
          { name: 'Mixed readings', stdin: '10 20 31', expected: 'average=20', match: 'lines' },
          { name: 'All equal', stdin: '7 7 7', expected: 'average=7', match: 'lines' },
          { name: 'Rounds down', stdin: '1 1 2', expected: 'average=1', match: 'lines' },
          { name: 'Zeroes', stdin: '0 0 0', expected: 'average=0', match: 'lines' },
        ],
        sourceRules: [
          {
            description: 'divides by 3, not 2',
            pattern: '/\\s*2\\b',
            mustMatch: false,
            violationMessage:
              'The average of three values divides by 3. The `/ 2` is the planted bug.',
          },
          {
            description: 'traces to std::cerr',
            pattern: 'std\\s*::\\s*cerr',
            mustMatch: true,
            violationMessage:
              'Write the `sum=` trace to `std::cerr`, not `std::cout` — diagnostics belong on the error stream.',
          },
        ],
        hints: [
          'Three values averaged means dividing by 3.',
          "Trace first: `std::cerr << \"sum=\" << a + b + c << '\\n';`",
          "Then the result: `std::cout << \"average=\" << averageOf(a, b, c) << '\\n';`",
        ],
      },
    },
    {
      id: 'z03-m4',
      title: 'Validating Assumptions',
      lesson: '3.5 / 3.6 — More debugging tactics and using a debugger',
      kind: 'concept',
      xp: 55,
      tagline: 'A debugger shows you what *is*, not what you meant.',
      briefing: `Print statements get you a long way. A **debugger** gets you further, by letting you pause a running program and inspect it.

| Action | What it does |
| --- | --- |
| **Breakpoint** | Pause when execution reaches this line |
| **Step over** | Run the next line; do not descend into calls |
| **Step into** | Descend into the function being called |
| **Step out** | Run until the current function returns |
| **Watch** | Show a variable's value as it changes |
| **Call stack** | Show who called whom to get here |

The call stack answers "how did we even get here?", which is frequently the real question.

### Conditional breakpoints

"Break on iteration 4 999" beats pressing *continue* five thousand times.

### What a debugger cannot do

It shows the state the machine is in. It does not know your intent. If your formula is wrong, the debugger faithfully shows the wrong value being computed correctly — you still have to notice that it is wrong.

### Prevention beats detection

- Initialize every variable the moment you create it.
- Keep functions short enough to hold in your head.
- Prefer \`const\` so fewer things can change.
- Turn warnings on and treat them as errors.
- Write the test *before* you believe the code.`,
      objectives: [
        'Name the core debugger operations and when to reach for each',
        'Recognise that prevention is cheaper than debugging',
      ],
      questions: [
        {
          id: 'z03-m4-q1',
          kind: 'choice',
          prompt:
            'Execution is paused on the line `total = calibrate(total);` and you suspect `calibrate` is at fault. Which action do you want?',
          options: ['Step over', 'Step into', 'Step out', 'Continue'],
          answerIndex: 1,
          explanation:
            '*Step into* descends into `calibrate` so you can watch it work. *Step over* would execute it as a single opaque step.',
        },
        {
          id: 'z03-m4-q2',
          kind: 'choice',
          prompt: 'Which question does the call stack answer?',
          options: [
            'What value does this variable hold?',
            'Which sequence of calls led to this point?',
            'How much memory is the program using?',
            'Which lines have executed so far?',
          ],
          answerIndex: 1,
          explanation:
            'The stack is the chain of callers. It is the fastest way to understand how a function was reached — especially one that should never have been reached at all.',
        },
        {
          id: 'z03-m4-q3',
          kind: 'multi',
          prompt: 'Which habits reduce the number of bugs you have to debug? (Choose all that apply.)',
          options: [
            'Initializing variables at the point of definition',
            'Keeping functions short and focused',
            'Using `const` wherever a value should not change',
            'Disabling compiler warnings so the output is readable',
          ],
          answerIndices: [0, 1, 2],
          explanation:
            'Warnings are free bug reports from a tool that has read your entire program. Silencing them hides exactly the mistakes you most want to know about.',
        },
      ],
    },
    {
      id: 'z03-m5',
      title: 'Clearing the Fault',
      lesson: 'Chapter 3 summary and quiz',
      kind: 'code',
      xp: 115,
      tagline: 'Three bugs, no compiler errors.',
      briefing: `This program compiles cleanly and is wrong in three distinct ways. It is supposed to read a count \`n\` followed by \`n\` readings, then print the **sum** and the **count of readings above 50**.

Planted faults:

1. An **off-by-one** loop bound.
2. An **uninitialized accumulator**.
3. A comparison using the wrong operator.

### Expected behaviour

\`\`\`text
Input:
5
10 60 50 90 20

Output:
sum=230
high=2
\`\`\`

Note that \`50\` is *not* above 50.

Fix all three. The structure is yours to change — only the output is graded.`,
      objectives: [
        'Find and fix semantic errors with no compiler help',
        'Reason about loop bounds and boundary conditions',
      ],
      challenge: {
        starter: `#include <iostream>

int main()
{
    int n {};
    std::cin >> n;

    int sum;          // BUG 1: what is in here?
    int high { 0 };

    for (int i { 0 }; i <= n; ++i)   // BUG 2: how many times does this run?
    {
        int reading {};
        std::cin >> reading;
        sum += reading;

        if (reading >= 50)           // BUG 3: "above 50" means what, exactly?
            ++high;
    }

    std::cout << "sum=" << sum << '\\n';
    std::cout << "high=" << high << '\\n';

    return 0;
}
`,
        solution: `#include <iostream>

int main()
{
    int n {};
    std::cin >> n;

    int sum { 0 };
    int high { 0 };

    for (int i { 0 }; i < n; ++i)
    {
        int reading {};
        std::cin >> reading;
        sum += reading;

        if (reading > 50)
            ++high;
    }

    std::cout << "sum=" << sum << '\\n';
    std::cout << "high=" << high << '\\n';

    return 0;
}
`,
        tests: [
          {
            name: 'Five readings',
            stdin: '5\n10 60 50 90 20',
            expected: 'sum=230\nhigh=2',
            match: 'lines',
          },
          { name: 'Exactly 50 is not high', stdin: '1\n50', expected: 'sum=50\nhigh=0', match: 'lines' },
          { name: 'No readings', stdin: '0\n', expected: 'sum=0\nhigh=0', match: 'lines' },
          {
            name: 'All high',
            stdin: '3\n51 100 75',
            expected: 'sum=226\nhigh=3',
            match: 'lines',
          },
        ],
        sourceRules: [
          {
            description: 'accumulator is initialized',
            pattern: 'int\\s+sum\\s*;',
            mustMatch: false,
            violationMessage:
              '`int sum;` leaves the accumulator holding garbage, and `sum += …` then adds to that garbage. Initialize it: `int sum { 0 };`.',
          },
          {
            description: 'loop bound is correct',
            pattern: '<=\\s*n',
            mustMatch: false,
            violationMessage:
              '`i <= n` runs n+1 times. To read exactly n readings, the condition is `i < n`.',
          },
        ],
        hints: [
          'An accumulator must start at a known value — `int sum { 0 };`.',
          'With `i` starting at 0, looping n times means the condition `i < n`.',
          '"Above 50" excludes 50 itself, so the test is `> 50`, not `>= 50`.',
        ],
      },
    },
    {
      id: 'z03-boss',
      title: 'The Phantom Fault',
      lesson: 'Chapter 3 — boss fight',
      kind: 'boss',
      xp: 200,
      tagline: 'Both programs compile. Both programs are wrong. Find out why.',
      briefing: `Every other fight in this game hands you an empty editor. This one hands you two programs that **already build without a single warning** — and both of them answer incorrectly.

That is the whole lesson of Fault Line. The compiler checks that you wrote valid C++; it has no idea what you *meant*. A semantic error gets past it untouched, and the only way to find one is the process you practised in this zone: predict, run, compare, narrow.

### How the fight works

- Three points of **hull**. A failed submission costs one, and so does a hint.
- Run the hull out and the fight restarts from the top — nothing you earned before it is lost, only the bonus.
- Finish inside par for a time bonus. The clock cannot end the fight.

### Before you change anything

Run each program in your head first. Work out what it *should* print for the test input, then what it *will* print. The gap between those two answers is where the bug is, and it is almost always one character wide.`,
      objectives: [
        'Find a semantic error in code that compiles cleanly',
        'Reason about a loop boundary before changing it',
        'See how `&&` and `||` differ in a condition that must reject both ends of a range',
      ],
      boss: {
        name: 'The Phantom Fault',
        threat: 'Two clean builds. Two wrong answers. No error message anywhere.',
        hull: 3,
        parSeconds: 420,
        victory:
          'The conduit reads true. ARCHON notes that the fault was never in the compiler, and you notice that it sounds almost pleased.',
        phases: [
          {
            name: 'The missing term',
            brief:
              'This program should print the sum of every whole number from 1 to n. It builds, it runs, and it is consistently a little too small.',
            challenge: {
              starter: `#include <iostream>

int main()
{
    int n {};
    std::cin >> n;

    int total { 0 };
    for (int i { 1 }; i < n; ++i)
    {
        total += i;
    }

    std::cout << "Sum " << total << '\\n';

    return 0;
}
`,
              solution: `#include <iostream>

int main()
{
    int n {};
    std::cin >> n;

    int total { 0 };
    for (int i { 1 }; i <= n; ++i)
    {
        total += i;
    }

    std::cout << "Sum " << total << '\\n';

    return 0;
}
`,
              tests: [
                {
                  name: 'Sum to 5',
                  stdin: '5',
                  expected: 'Sum 15',
                  match: 'lines',
                  failureHint:
                    '1 + 2 + 3 + 4 + 5 is 15. Write out which values of `i` the loop actually visits.',
                },
                {
                  name: 'Sum to 10',
                  stdin: '10',
                  expected: 'Sum 55',
                  match: 'lines',
                  failureHint: 'The shortfall is always exactly n — which tells you which term never arrives.',
                },
                {
                  name: 'Sum to 1',
                  stdin: '1',
                  expected: 'Sum 1',
                  match: 'lines',
                  failureHint: 'With n of 1 the loop should run once, not zero times.',
                },
              ],
              sourceRules: [
                {
                  description: 'the loop includes n itself',
                  pattern: 'i\\s*<=\\s*n',
                  mustMatch: true,
                  violationMessage:
                    '`i < n` stops one short. The sum is inclusive of n, so the condition has to be `i <= n`.',
                },
              ],
              hints: [
                'For n of 5, list the values `i` takes with `i < n`: 1, 2, 3, 4. What is missing?',
                'The answer is always short by exactly n — the last term never gets added.',
                '`<` becomes `<=`. That is the entire fix.',
              ],
            },
          },
          {
            name: 'The condition that always agrees',
            brief:
              'Three readings arrive on stdin. A reading is in range when it is above 0 **and** below 100. This program calls everything fine.',
            challenge: {
              starter: `#include <iostream>

bool inRange(int reading)
{
    return reading > 0 || reading < 100;
}

int main()
{
    int reading {};

    for (int i { 0 }; i < 3; ++i)
    {
        std::cin >> reading;
        std::cout << reading << (inRange(reading) ? " ok" : " fault") << '\\n';
    }

    return 0;
}
`,
              solution: `#include <iostream>

bool inRange(int reading)
{
    return reading > 0 && reading < 100;
}

int main()
{
    int reading {};

    for (int i { 0 }; i < 3; ++i)
    {
        std::cin >> reading;
        std::cout << reading << (inRange(reading) ? " ok" : " fault") << '\\n';
    }

    return 0;
}
`,
              tests: [
                {
                  name: 'One good reading, two bad',
                  stdin: '50 -3 120',
                  expected: '50 ok\n-3 fault\n120 fault',
                  match: 'lines',
                  failureHint:
                    'Try -3 by hand: is it greater than 0? Is it less than 100? What does `||` do with one true answer?',
                },
                {
                  name: 'Both boundaries excluded',
                  stdin: '0 100 99',
                  expected: '0 fault\n100 fault\n99 ok',
                  match: 'lines',
                  failureHint:
                    'The range is strictly between 0 and 100, so both 0 and 100 are faults and 99 is not.',
                },
              ],
              sourceRules: [
                {
                  description: 'requires both halves of the range',
                  pattern: '&&',
                  mustMatch: true,
                  violationMessage:
                    'Both conditions have to hold at once, which is `&&`. With `||` a reading only has to satisfy one of them — and every integer satisfies at least one.',
                },
                {
                  description: 'no longer accepts either half on its own',
                  pattern: '\\|\\|',
                  mustMatch: false,
                  violationMessage:
                    'There is still an `||` in the condition. Any number is either above 0 or below 100, so that test can never fail.',
                },
              ],
              hints: [
                'Work out `inRange(-3)` on paper: `-3 > 0` is false, `-3 < 100` is true. `false || true` is true.',
                'Any integer at all satisfies one side or the other, which is why nothing is ever reported as a fault.',
                'The fix is one operator, in one place, inside `inRange`.',
              ],
            },
          },
        ],
      },
    },
  ],
};
