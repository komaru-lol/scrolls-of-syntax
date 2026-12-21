import type { Zone } from '../types';

export const zone06: Zone = {
  id: 'zone-06',
  chapter: 'Chapter 6',
  chapterTitle: 'Operators',
  codename: 'The Operator Forge',
  summary:
    'Precedence and associativity, arithmetic, the remainder operator, increment/decrement and their side effects, the conditional operator, relational and logical operators.',
  story:
    'The Forge is where ARCHON transformed data. Its scrolls are short, sharp and full of traps — precedence mistakes and side-effect ordering have sunk more ships than any pointer ever did.',
  badge: {
    id: 'badge-forge-master',
    name: 'Forge Master',
    glyph: '⚙',
    description: 'Mastered operator precedence, arithmetic and logic.',
  },
  crystals: 30,
  missions: [
    {
      id: 'z06-m1',
      title: 'Precedence and Associativity',
      lesson: '6.1 — Operator precedence and associativity',
      kind: 'concept',
      xp: 55,
      tagline: 'The order is not the order you read in.',
      briefing: `**Precedence** decides which operator binds first. **Associativity** decides the order among operators of equal precedence.

\`\`\`cpp
2 + 3 * 4        // 14, not 20 — * binds tighter than +
(2 + 3) * 4      // 20 — parentheses override everything
\`\`\`

### The levels you need now (tightest first)

1. \`()\` — function call, grouping
2. \`++\` \`--\` (prefix), unary \`-\`, \`!\`
3. \`*\` \`/\` \`%\`
4. \`+\` \`-\`
5. \`<<\` \`>>\` (stream insertion/extraction)
6. \`<\` \`<=\` \`>\` \`>=\`
7. \`==\` \`!=\`
8. \`&&\`
9. \`||\`
10. \`?:\` and \`=\` (right-to-left)

### Two classic bites

\`\`\`cpp
std::cout << x < y;        // parses as (std::cout << x) < y — nonsense
std::cout << (x < y);      // what you meant
\`\`\`

\`\`\`cpp
if (a & 1 == 0)            // == binds tighter than &: a & (1 == 0)
if ((a & 1) == 0)          // what you meant
\`\`\`

### The rule that saves you

Memorise the first four levels. **Parenthesise everything else.** Nobody has ever complained about a clarifying parenthesis, and the compiler charges nothing for it.

### Order of evaluation is a separate question

Precedence says how expressions *group*. It says almost nothing about the *order operands are evaluated in*:

\`\`\`cpp
int result { f() + g() };   // f and g may run in either order
\`\`\`

If both have side effects, the outcome is unspecified. Do not write code that depends on it.`,
      objectives: [
        'Apply precedence to predict grouping',
        'Separate grouping from order of evaluation',
      ],
      questions: [
        {
          id: 'z06-m1-q1',
          kind: 'choice',
          prompt: 'What is the value of `2 + 3 * 4 - 1`?',
          options: ['19', '13', '20', '16'],
          answerIndex: 1,
          explanation:
            '`*` binds first: 3 × 4 = 12, then 2 + 12 − 1 = 13. Left-to-right associativity settles the + and − .',
        },
        {
          id: 'z06-m1-q2',
          kind: 'choice',
          prompt: 'Why does `std::cout << x < y;` not compile the way you expect?',
          options: [
            '`<` cannot be used with streams',
            '`<<` has higher precedence than `<`, so it groups as `(std::cout << x) < y`',
            '`y` must be parenthesised',
            'It does work correctly',
          ],
          answerIndex: 1,
          explanation:
            'Stream insertion binds tighter than comparison, so the comparison ends up between the *stream* and `y`. Always parenthesise a comparison being printed.',
        },
        {
          id: 'z06-m1-q3',
          kind: 'choice',
          prompt: 'In `int total { readA() + readB() };`, which function runs first?',
          options: [
            'readA, always',
            'readB, always',
            'Unspecified — the compiler may choose either',
            'They run simultaneously',
          ],
          answerIndex: 2,
          explanation:
            'Precedence groups the addition but does not sequence the operands. If the order matters, split it into two statements with named variables.',
        },
      ],
    },
    {
      id: 'z06-m2',
      title: 'Arithmetic and Remainder',
      lesson: '6.2 / 6.3 — Arithmetic operators and remainder',
      kind: 'code',
      xp: 95,
      tagline: 'The modulo operator is the Swiss army knife of loops.',
      briefing: `\`+\` \`-\` \`*\` \`/\` behave as expected, with one caveat you have already met: **integer division truncates**.

### The remainder operator \`%\`

\`\`\`cpp
17 % 5     // 2  — what is left after dividing
20 % 5     // 0  — divides evenly
\`\`\`

\`%\` works on integers only. Uses:

\`\`\`cpp
if (n % 2 == 0)         // even?
if (n % 3 == 0)         // divisible by 3?
index = (index + 1) % size;   // wrap around a ring buffer
\`\`\`

### Negative operands

In C++11 and later, \`%\` takes the sign of the **left** operand:

\`\`\`cpp
-17 % 5    // -2
17 % -5    //  2
\`\`\`

So \`n % 2 == 1\` fails for negative odd numbers — \`-3 % 2\` is \`-1\`. Use \`n % 2 != 0\` to test oddness.

### Division by zero

Integer division or remainder by zero is **undefined behaviour** — typically a crash. Always guard it:

\`\`\`cpp
if (divisor != 0)
    result = value / divisor;
\`\`\`

### Compound assignment

\`\`\`cpp
total += 5;    // total = total + 5
total *= 2;
total %= 7;
\`\`\`

### Your mission

Read a total number of seconds and print it as hours, minutes and seconds:

\`\`\`text
Input:  3725
Output: 1h 2m 5s
\`\`\`

Use \`/\` and \`%\`. (3725 = 1×3600 + 2×60 + 5.)`,
      objectives: [
        'Use `/` and `%` together to decompose a value',
        'Remember that `%` takes the sign of its left operand',
      ],
      challenge: {
        starter: `#include <iostream>

int main()
{
    int totalSeconds {};
    std::cin >> totalSeconds;

    // Print: <h>h <m>m <s>s
    
    return 0;
}
`,
        solution: `#include <iostream>

int main()
{
    int totalSeconds {};
    std::cin >> totalSeconds;

    const int hours { totalSeconds / 3600 };
    const int minutes { (totalSeconds % 3600) / 60 };
    const int seconds { totalSeconds % 60 };

    std::cout << hours << "h " << minutes << "m " << seconds << "s\\n";

    return 0;
}
`,
        tests: [
          { name: 'Over an hour', stdin: '3725', expected: '1h 2m 5s', match: 'lines' },
          { name: 'Exactly one hour', stdin: '3600', expected: '1h 0m 0s', match: 'lines' },
          { name: 'Under a minute', stdin: '45', expected: '0h 0m 45s', match: 'lines' },
          { name: 'Zero', stdin: '0', expected: '0h 0m 0s', match: 'lines' },
          { name: 'Many hours', stdin: '86399', expected: '23h 59m 59s', match: 'lines' },
        ],
        sourceRules: [
          {
            description: 'uses the remainder operator',
            pattern: '%',
            mustMatch: true,
            violationMessage: 'This mission is about `%` — use it to extract the leftover minutes and seconds.',
          },
        ],
        hints: [
          'Hours is `totalSeconds / 3600` (integer division discards the rest).',
          'Minutes is the leftover seconds divided by 60: `(totalSeconds % 3600) / 60`.',
          'Seconds is simply `totalSeconds % 60`.',
        ],
      },
    },
    {
      id: 'z06-m3',
      title: 'Increment and Side Effects',
      lesson: '6.4 / 6.5 — Increment/decrement and side effects',
      kind: 'concept',
      xp: 60,
      tagline: 'The difference between ++i and i++ is a value you usually ignore.',
      briefing: `\`\`\`cpp
++x;     // pre-increment:  add 1, then yield the NEW value
x++;     // post-increment: yield the OLD value, then add 1
\`\`\`

\`\`\`cpp
int x { 5 };
std::cout << ++x;   // prints 6, x is 6
int y { 5 };
std::cout << y++;   // prints 5, y is 6
\`\`\`

As a statement on its own the two are equivalent. **Prefer \`++x\`** — for class types, post-increment has to copy the old value in order to return it.

### Where it goes wrong

\`\`\`cpp
int x { 5 };
std::cout << x << ' ' << ++x;   // UNSPECIFIED: may print "5 6" or "6 6"
\`\`\`

The operands may be evaluated in either order, and one of them modifies \`x\`. The result is not reliably predictable.

\`\`\`cpp
int i { 3 };
int bad { i++ + ++i };          // undefined behaviour — do not write this
\`\`\`

### The rule

**Never modify a variable more than once in a single expression, and never read it elsewhere in an expression that modifies it.** Split it up:

\`\`\`cpp
std::cout << x << ' ';
++x;
std::cout << x;
\`\`\`

Clear, correct, and the generated code is identical.`,
      objectives: [
        'Distinguish pre- and post-increment',
        'Avoid multiple side effects within one expression',
      ],
      questions: [
        {
          id: 'z06-m3-q1',
          kind: 'choice',
          prompt: 'What does this print?',
          code: 'int x { 5 };\nstd::cout << x++;\nstd::cout << x;',
          options: ['55', '56', '66', '65'],
          answerIndex: 1,
          explanation:
            'Post-increment yields the old value (5) and then increments, so the second statement prints 6 — "56".',
        },
        {
          id: 'z06-m3-q2',
          kind: 'choice',
          prompt: 'Why prefer `++i` to `i++` in a loop?',
          options: [
            'It is the only correct form',
            'Post-increment must produce a copy of the old value, which can cost for class types',
            'Pre-increment increments by 1, post-increment by 2',
            'Compilers reject post-increment in for loops',
          ],
          answerIndex: 1,
          explanation:
            'For `int` any compiler produces identical code. For iterators and other class types, post-increment has to keep a copy to return — so `++i` is the habit worth having.',
        },
        {
          id: 'z06-m3-q3',
          kind: 'choice',
          prompt: "What is wrong with `std::cout << x << ' ' << ++x;`?",
          options: [
            'Nothing',
            'The order in which the operands are evaluated is unspecified, so the output is unpredictable',
            '`++x` cannot appear in a stream expression',
            'It is a compiler error',
          ],
          answerIndex: 1,
          explanation:
            'One operand reads `x` and another modifies it, with no guaranteed ordering between them. Split the statement in two.',
        },
      ],
    },
    {
      id: 'z06-m4',
      title: 'The Conditional Operator',
      lesson: '6.7 — The conditional operator',
      kind: 'code',
      xp: 90,
      tagline: 'An if that produces a value.',
      briefing: `\`condition ? valueIfTrue : valueIfFalse\` is the only **ternary** operator in C++ — it takes three operands.

\`\`\`cpp
int larger { (a > b) ? a : b };
std::cout << (critical ? "ALERT" : "nominal") << '\\n';
\`\`\`

The crucial difference from \`if\`: this is an **expression**, so it has a value and can appear where only an expression is allowed:

\`\`\`cpp
constexpr int limit { isDebugBuild ? 10 : 1000 };   // an if cannot do this
\`\`\`

### Parenthesise it

\`?:\` has very low precedence, so wrap it whenever it sits inside a larger expression:

\`\`\`cpp
std::cout << (critical ? "ALERT" : "ok");   // without the parens, this misparses
\`\`\`

### Both branches must share a type

\`\`\`cpp
auto x { condition ? 1 : 2.5 };       // both convert to double
auto y { condition ? 1 : "text" };    // ERROR — no common type
\`\`\`

### When to use it

Good for picking between two **values**. Bad for running two blocks of logic — nested ternaries become unreadable fast:

\`\`\`cpp
// don't
auto g { s >= 90 ? "A" : s >= 80 ? "B" : s >= 70 ? "C" : "F" };
\`\`\`

### Your mission

Read two integers and print, on separate lines, the larger and the absolute difference — using the conditional operator for both.

\`\`\`text
Input:  12 47
Output:
larger=47
diff=35
\`\`\``,
      objectives: [
        'Use `?:` to choose between two values',
        'Parenthesise a conditional expression inside a stream',
      ],
      challenge: {
        starter: `#include <iostream>

int main()
{
    int a {};
    int b {};
    std::cin >> a >> b;

    // Use the conditional operator for both lines.
    
    return 0;
}
`,
        solution: `#include <iostream>

int main()
{
    int a {};
    int b {};
    std::cin >> a >> b;

    std::cout << "larger=" << ((a > b) ? a : b) << '\\n';
    std::cout << "diff=" << ((a > b) ? a - b : b - a) << '\\n';

    return 0;
}
`,
        tests: [
          { name: 'Second is larger', stdin: '12 47', expected: 'larger=47\ndiff=35', match: 'lines' },
          { name: 'First is larger', stdin: '80 5', expected: 'larger=80\ndiff=75', match: 'lines' },
          { name: 'Equal', stdin: '9 9', expected: 'larger=9\ndiff=0', match: 'lines' },
          { name: 'Negatives', stdin: '-10 -3', expected: 'larger=-3\ndiff=7', match: 'lines' },
        ],
        sourceRules: [
          {
            description: 'uses the conditional operator',
            pattern: '\\?[^;]*:',
            mustMatch: true,
            violationMessage:
              'Use the conditional operator `cond ? a : b` — this mission is specifically about it.',
          },
        ],
        hints: [
          '`(a > b) ? a : b` yields the larger value.',
          'For the difference, choose the subtraction order that cannot go negative.',
          'Wrap the whole conditional in parentheses inside a `<<` chain.',
        ],
      },
    },
    {
      id: 'z06-m5',
      title: 'Relational and Logical Operators',
      lesson: '6.6 / 6.8 — Relational and logical operators',
      kind: 'concept',
      xp: 60,
      tagline: 'And, or, not — and the short circuit that saves you.',
      briefing: `### Relational

\`<\` \`<=\` \`>\` \`>=\` \`==\` \`!=\` — each produces a \`bool\`.

\`\`\`cpp
bool hot { temperature > 150 };
\`\`\`

**Never use \`==\` on floating-point values.** \`0.1 + 0.2 == 0.3\` is false. Compare against a tolerance.

### Logical

| Operator | Meaning |
| --- | --- |
| \`&&\` | and — true when both sides are true |
| \`\\|\\|\` | or — true when either side is true |
| \`!\` | not — flips a bool |

\`\`\`cpp
if (hot && !shielded)
    std::cout << "evacuate\\n";
\`\`\`

### Short-circuit evaluation

\`&&\` and \`||\` stop as soon as the answer is known:

\`\`\`cpp
if (divisor != 0 && value / divisor > 10)   // safe: the division never runs when divisor is 0
if (ptr != nullptr && ptr->ready)           // safe: no dereference of null
\`\`\`

This is a guarantee, not an optimisation — and it is the standard way to write a guarded test. Order your conditions so the cheap or protective one comes first.

The flip side: a function call on the right-hand side may never happen. Do not hide a needed side effect there.

### \`&&\` binds tighter than \`||\`

\`\`\`cpp
a || b && c      // means a || (b && c)
(a || b) && c    // say what you mean
\`\`\`

### De Morgan's laws

\`\`\`cpp
!(a && b)  ==  !a || !b
!(a || b)  ==  !a && !b
\`\`\`

Useful for turning a negated compound condition into something readable.`,
      objectives: [
        'Use short-circuit evaluation as a guard',
        'Apply De Morgan\'s laws and `&&`/`||` precedence',
      ],
      questions: [
        {
          id: 'z06-m5-q1',
          kind: 'choice',
          prompt: 'Why is `if (divisor != 0 && total / divisor > 5)` safe?',
          options: [
            'Division by zero is well defined in C++',
            '`&&` short-circuits: when the left side is false the right side never runs',
            'The compiler reorders the test',
            'It is not safe',
          ],
          answerIndex: 1,
          explanation:
            'Short-circuiting is guaranteed by the standard, which is why this guard idiom is reliable rather than merely lucky.',
        },
        {
          id: 'z06-m5-q2',
          kind: 'choice',
          prompt: '`a || b && c` is equivalent to…',
          options: ['(a || b) && c', 'a || (b && c)', 'Either, depending on the compiler', '(a && b) || c'],
          answerIndex: 1,
          explanation:
            '`&&` has higher precedence than `||`, exactly as `*` does over `+`. Parenthesise when the intent is the other grouping.',
        },
        {
          id: 'z06-m5-q3',
          kind: 'choice',
          prompt: '`!(hot && shielded)` is the same as…',
          options: [
            '!hot && !shielded',
            '!hot || !shielded',
            'hot || shielded',
            '!hot && shielded',
          ],
          answerIndex: 1,
          explanation:
            "De Morgan's law: negating an AND distributes the negation and flips the operator to OR.",
        },
        {
          id: 'z06-m5-q4',
          kind: 'choice',
          prompt: 'What is wrong with `if (0.1 + 0.2 == 0.3)`?',
          options: [
            'Nothing',
            'Floating-point values are approximations, so the test is false',
            '`==` cannot be used on doubles',
            'It requires `<cmath>`',
          ],
          answerIndex: 1,
          explanation:
            'Neither 0.1 nor 0.2 is exactly representable in binary floating point, so the sum differs from 0.3 by a tiny amount. Compare `std::abs(a - b) < tolerance`.',
        },
      ],
    },
    {
      id: 'z06-m6',
      title: 'The Forge Test',
      lesson: 'Chapter 6 summary and quiz',
      kind: 'code',
      xp: 115,
      tagline: 'Precision arithmetic under pressure.',
      briefing: `### Your mission

ARCHON needs a fuel-cell classifier. Read three integers: \`charge\` (0–100), \`cycles\`, and \`faults\`.

Print exactly three lines:

\`\`\`text
health=<int>
usable=<true|false>
tier=<char>
\`\`\`

- **health** = \`charge - (cycles / 10) - (faults * 5)\`, clamped to the range 0–100.
- **usable** = health is at least 40 **and** faults is below 3.
- **tier** = \`'A'\` when health ≥ 80, \`'B'\` when ≥ 60, \`'C'\` when ≥ 40, otherwise \`'D'\`.

\`\`\`text
Input:  95 120 1
Output:
health=78
usable=true
tier=B
\`\`\`

(95 − 12 − 5 = 78.)`,
      objectives: [
        'Combine integer arithmetic, clamping, logic and selection',
        'Use short-circuit logic in a composite condition',
      ],
      challenge: {
        starter: `#include <iostream>

int main()
{
    int charge {};
    int cycles {};
    int faults {};
    std::cin >> charge >> cycles >> faults;

    // health, usable, tier
    
    return 0;
}
`,
        solution: `#include <iostream>

int main()
{
    int charge {};
    int cycles {};
    int faults {};
    std::cin >> charge >> cycles >> faults;

    int health { charge - (cycles / 10) - (faults * 5) };
    if (health < 0)
        health = 0;
    if (health > 100)
        health = 100;

    const bool usable { health >= 40 && faults < 3 };

    char tier { 'D' };
    if (health >= 80)
        tier = 'A';
    else if (health >= 60)
        tier = 'B';
    else if (health >= 40)
        tier = 'C';

    std::cout << "health=" << health << '\\n';
    std::cout << "usable=" << std::boolalpha << usable << '\\n';
    std::cout << "tier=" << tier << '\\n';

    return 0;
}
`,
        tests: [
          {
            name: 'Worked example',
            stdin: '95 120 1',
            expected: 'health=78\nusable=true\ntier=B',
            match: 'lines',
          },
          {
            name: 'Clamped to zero',
            stdin: '10 200 5',
            expected: 'health=0\nusable=false\ntier=D',
            match: 'lines',
          },
          {
            name: 'Top tier',
            stdin: '100 0 0',
            expected: 'health=100\nusable=true\ntier=A',
            match: 'lines',
          },
          {
            name: 'Healthy but too many faults',
            stdin: '100 0 3',
            expected: 'health=85\nusable=false\ntier=A',
            match: 'lines',
          },
          {
            name: 'Boundary at 40',
            stdin: '45 50 0',
            expected: 'health=40\nusable=true\ntier=C',
            match: 'lines',
          },
        ],
        sourceRules: [
          {
            description: 'uses logical AND for usability',
            pattern: '&&',
            mustMatch: true,
            violationMessage: 'Combine the two usability conditions with `&&`.',
          },
          {
            description: 'prints booleans as words',
            pattern: 'boolalpha',
            mustMatch: true,
            violationMessage: 'Print `usable` with `std::boolalpha` so it reads `true`/`false`.',
          },
        ],
        hints: [
          'Compute health first, then clamp it with two `if` statements.',
          '`cycles / 10` is integer division — 120/10 is 12, 125/10 is also 12.',
          'Check the tiers from highest to lowest with `else if`.',
        ],
      },
    },
    {
      id: 'z06-duel',
      title: 'The Precedence Engine',
      lesson: 'Chapter 6 — prediction duel',
      kind: 'predict',
      xp: 130,
      tagline: 'The Forge does exactly what you wrote. Four chances to prove you know what that was.',
      briefing: `Operators are where C++ is least forgiving of a vague mental model, because the mistakes are invisible. Nothing here fails to compile. Everything here produces *a* number, and sometimes it is the wrong one.

The four rounds cover the traps the Forge is built around: evaluation that stops early, an operator whose result depends on whether it is written before or after its operand, a compound assignment that quietly converts, and a remainder whose sign surprises people who learned modular arithmetic in a maths class.

Predict first. The explanations will mean considerably more if you have committed to an answer.`,
      objectives: [
        'Predict which side of `&&` and `||` actually runs',
        'Tell `i++` from `++i` by what each one evaluates to',
        'Explain why a compound assignment can lose information',
      ],
      duel: {
        opponent: 'The Precedence Engine',
        premise: 'Four expressions, each doing precisely what it says and not what it looks like.',
        rounds: [
          {
            id: 'z06-duel-r1',
            code: `#include <iostream>

bool probe(const char* label, bool value)
{
    std::cout << label;
    return value;
}

int main()
{
    if (probe("A", false) && probe("B", true))
    {
        std::cout << "!";
    }
    std::cout << '\\n';

    if (probe("C", true) || probe("D", false))
    {
        std::cout << "!";
    }
    std::cout << '\\n';

    return 0;
}
`,
            output: 'A\nC!\n',
            trap: 'Short-circuit evaluation skips the second operand entirely',
            explanation: `\`&&\` and \`||\` are **short-circuiting**: they evaluate the left operand, and only touch the right one if the answer is still in doubt.

\`false && anything\` is false, so \`probe("B", ...)\` is never called and \`B\` is never printed. \`true || anything\` is true, so \`probe("D", ...)\` is never called either — but the condition is true, so the body runs and prints \`!\`.

This is not an optimisation you can take or leave; it is guaranteed, and real code leans on it — \`if (p != nullptr && p->value > 0)\` is only safe because the right side does not run when \`p\` is null. It also means that putting a function call with a side effect on the right of \`&&\` is a way to write a bug that happens sometimes.`,
            hint: 'Does `&&` need to look at its right operand when the left one is already false?',
          },
          {
            id: 'z06-duel-r2',
            code: `#include <iostream>

int main()
{
    int i { 5 };

    std::cout << i++ << '\\n';
    std::cout << i << '\\n';
    std::cout << ++i << '\\n';

    return 0;
}
`,
            output: '5\n6\n7\n',
            trap: 'Post-increment evaluates to the old value',
            explanation: `\`i++\` increments \`i\` **and evaluates to the value it had before**, so the first line prints 5 while \`i\` becomes 6. The second line confirms it.

\`++i\` increments first and evaluates to the new value, so the third line prints 7. Both forms change \`i\` by one; they differ only in what the expression itself is worth.

Each of these is a separate statement, which is what makes the result well defined. Writing something like \`i++ + ++i\` in one expression is a different matter entirely, and not a question with a reliable answer.`,
          },
          {
            id: 'z06-duel-r3',
            code: `#include <iostream>

int main()
{
    int charge { 7 };
    charge /= 2;
    std::cout << charge << '\\n';

    charge += 1.9;
    std::cout << charge << '\\n';

    return 0;
}
`,
            output: '3\n4\n',
            trap: 'A compound assignment converts back to the variable\'s type',
            explanation: `\`charge /= 2\` is integer division — 7 becomes 3, and the remainder is gone.

\`charge += 1.9\` is the interesting one. The addition really does happen in floating point: 3 + 1.9 is 4.9. But the result has to be stored back into an \`int\`, so it is truncated to 4. A compound assignment always converts back to the type of the left-hand side, and that conversion is implicit — no error, and often no warning.

Written as \`charge = charge + 1.9;\` instead, the same truncation happens, and brace initialization would have refused it. That is exactly why the braces are worth preferring.`,
            hint: 'The second line adds a `double` to an `int`. Where does the answer have to be put afterwards?',
          },
          {
            id: 'z06-duel-r4',
            code: `#include <iostream>

int main()
{
    std::cout << -7 / 2 << '\\n';
    std::cout << -7 % 2 << '\\n';

    return 0;
}
`,
            output: '-3\n-1\n',
            trap: 'Integer division truncates toward zero, so the remainder takes the dividend\'s sign',
            explanation: `C++ rounds integer division **toward zero**, not downward: \`-7 / 2\` is −3, not −4.

The remainder then has to make the arithmetic work out, since \`(a / b) * b + a % b\` must equal \`a\`. With −3 × 2 = −6, the remainder has to be −1. So \`%\` in C++ follows the sign of the *dividend*, and \`-7 % 2\` is −1 rather than the +1 that mathematical modular arithmetic would give.

This is why \`n % 2 == 1\` is a broken test for oddness when \`n\` can be negative — \`-7 % 2\` is −1, not 1. Use \`n % 2 != 0\`.`,
          },
        ],
      },
    },
  ],
};
