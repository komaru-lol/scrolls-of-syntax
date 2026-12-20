import type { Zone } from '../types';

export const zone12: Zone = {
  id: 'zone-12',
  chapter: 'Chapter 12',
  chapterTitle: 'Compound Types: References and Pointers',
  codename: 'The Mirror Deck',
  summary:
    'Value categories, lvalue references, pass by reference, `const` references, pointers, null pointers, pass by address, and return by reference.',
  story:
    'Every surface on the Mirror Deck reflects something elsewhere on the ship. Touch a reflection and the original moves. ARCHON\'s most powerful — and most dangerous — scrolls are stored here.',
  badge: {
    id: 'badge-pointer-wrangler',
    name: 'Pointer Wrangler',
    glyph: '➤',
    description: 'Mastered references, pointers and indirection.',
  },
  crystals: 40,
  missions: [
    {
      id: 'z12-m1',
      title: 'Value Categories',
      lesson: '12.2 — Value categories (lvalues and rvalues)',
      kind: 'concept',
      xp: 55,
      tagline: 'Does this expression have a home, or is it just passing through?',
      briefing: `Every expression in C++ has a type **and** a value category.

- An **lvalue** has an identity — it names an object with a memory address. It can appear on the left of an assignment.
- An **rvalue** is a temporary value with no persistent identity.

\`\`\`cpp
int x { 5 };

x;          // lvalue — names an object
5;          // rvalue — a literal
x + 1;      // rvalue — a computed temporary
x = 5;      // fine: lvalue on the left
5 = x;      // ERROR: an rvalue cannot be assigned to
\`\`\`

The names come from the old "left/right of assignment" rule, which is a useful first approximation.

### Why it matters

1. **References bind to lvalues.** \`int& r { x };\` works; \`int& r { 5 };\` does not.
2. **\`const\` references bind to both**, which is why \`const T&\` parameters accept temporaries.
3. **Move semantics** (a later deck) exist to steal resources from rvalues, which nobody else can be using.

### Lvalue-to-rvalue conversion

\`\`\`cpp
int y { x };   // x is an lvalue, but here its *value* is read
\`\`\`

An lvalue used where a value is wanted converts to an rvalue automatically. That is why \`x + 1\` works at all.`,
      objectives: [
        'Classify expressions as lvalue or rvalue',
        'Explain why `const&` binds to temporaries',
      ],
      questions: [
        {
          id: 'z12-m1-q1',
          kind: 'choice',
          prompt: 'Which of these is an lvalue?',
          options: ['42', 'x + 1', 'x', 'readSensor()  // returns int by value'],
          answerIndex: 2,
          explanation:
            '`x` names an object with an address. The literal, the computed sum and the returned-by-value temporary are all rvalues.',
        },
        {
          id: 'z12-m1-q2',
          kind: 'choice',
          prompt: 'Why does `int& ref { 5 };` fail while `const int& ref { 5 };` succeeds?',
          options: [
            'A non-const reference must bind to an lvalue; a const reference may bind to a temporary',
            'Literals cannot be referenced at all',
            '`const` makes a copy',
            'It is a compiler limitation',
          ],
          answerIndex: 0,
          explanation:
            'A non-const reference promises you may write through it, which would mean writing to a temporary nobody can observe. A `const` reference only reads, so the language extends the temporary\'s lifetime to match.',
        },
        {
          id: 'z12-m1-q3',
          kind: 'choice',
          prompt: 'What makes an expression an lvalue?',
          options: [
            'It is on the left of an assignment',
            'It identifies an object with a persistent address',
            'It is a variable, never a function call',
            'It is const',
          ],
          answerIndex: 1,
          explanation:
            'Identity is the real criterion; position relative to `=` is just the historical mnemonic. A function returning `int&` yields an lvalue even on the right-hand side.',
        },
      ],
    },
    {
      id: 'z12-m2',
      title: 'Lvalue References',
      lesson: '12.3 — Lvalue references',
      kind: 'concept',
      xp: 60,
      tagline: 'A second name for the same object.',
      briefing: `A **reference** is an alias for an existing object:

\`\`\`cpp
int coreTemp { 91 };
int& tempRef { coreTemp };   // tempRef IS coreTemp

tempRef = 95;
std::cout << coreTemp;       // 95 — the same object
\`\`\`

### Rules

- A reference **must** be initialized — there is no "null reference".
- It **cannot be reseated**: once bound, it refers to that object forever.

\`\`\`cpp
int a { 1 };
int b { 2 };
int& ref { a };
ref = b;          // assigns b's VALUE to a; ref still refers to a
\`\`\`

This is the single most common misunderstanding: assignment through a reference writes to the referent, it does not rebind the reference.

- A non-const reference binds only to a **modifiable lvalue** of the same type.

\`\`\`cpp
const int limit { 10 };
int& bad { limit };        // ERROR: would allow writing to a const
int& worse { 5 };          // ERROR: not an lvalue
\`\`\`

### Const references

\`\`\`cpp
const int& safe { limit };   // fine — read-only view
const int& temp { 5 };       // fine — the temporary's lifetime is extended
\`\`\`

### References versus pointers

| | Reference | Pointer |
| --- | --- | --- |
| Can be null | no | yes |
| Can be reseated | no | yes |
| Must be initialized | yes | no (but should be) |
| Syntax to use | as the object | needs \`*\` |

**Prefer references** wherever a pointer's extra abilities are not needed.`,
      objectives: [
        'Bind and use lvalue references',
        'Know that references cannot be reseated',
      ],
      questions: [
        {
          id: 'z12-m2-q1',
          kind: 'choice',
          prompt: 'What does this print?',
          code: 'int a { 1 };\nint b { 2 };\nint& ref { a };\nref = b;\nstd::cout << a << b;',
          options: ['12', '22', '21', '11'],
          answerIndex: 1,
          explanation:
            '`ref = b` assigns b\'s value *into a*, because `ref` is another name for `a`. So `a` becomes 2 and the output is "22". References are never reseated.',
        },
        {
          id: 'z12-m2-q2',
          kind: 'choice',
          prompt: 'Which declaration is illegal?',
          options: [
            'int x { 5 }; int& r { x };',
            'const int c { 5 }; const int& r { c };',
            'const int c { 5 }; int& r { c };',
            'int x { 5 }; const int& r { x };',
          ],
          answerIndex: 2,
          explanation:
            'Binding a non-const reference to a `const` object would hand you a legal way to modify it, so the compiler refuses.',
        },
        {
          id: 'z12-m2-q3',
          kind: 'multi',
          prompt: 'Which are true of references but not pointers? (Choose all that apply.)',
          options: [
            'Must be initialized when declared',
            'Cannot be made to refer to a different object later',
            'Can be null',
            'Are used with the same syntax as the object itself',
          ],
          answerIndices: [0, 1, 3],
          explanation:
            'Being nullable is a *pointer* ability. That is precisely why a reference parameter communicates "this argument is required".',
        },
      ],
    },
    {
      id: 'z12-m3',
      title: 'Pass by Reference',
      lesson: '12.5 / 12.6 — Pass by lvalue reference and const reference',
      kind: 'code',
      xp: 105,
      tagline: 'Let a function reach back and change things.',
      briefing: `By default, arguments are **copied** into parameters. A reference parameter binds to the caller's object instead:

\`\`\`cpp
void boost(int& value)      // reference parameter
{
    value *= 2;             // modifies the caller's variable
}

int power { 50 };
boost(power);
std::cout << power;         // 100
\`\`\`

### Two reasons to pass by reference

**1. To modify the argument.** Use a non-const reference, and make it obvious at the call site what is happening — a reader of \`boost(power);\` cannot tell it will change unless the name says so.

**2. To avoid copying.** For anything bigger than a couple of machine words, copying costs real time:

\`\`\`cpp
void inspect(const std::string& text);   // no copy, read-only
void inspect(std::string text);          // copies every character
\`\`\`

### The guidance

| Parameter | Pass by |
| --- | --- |
| Fundamental type you only read (\`int\`, \`double\`, \`char\`, \`bool\`) | value |
| Class type you only read | \`const T&\` (or \`std::string_view\` for text) |
| Anything you must modify | \`T&\` |

Passing an \`int\` by \`const int&\` is slower than by value — the indirection costs more than the copy it avoids.

### Multiple outputs

A function can return only one value, but reference parameters let it deliver several:

\`\`\`cpp
void splitTime(int totalSeconds, int& hours, int& minutes, int& seconds);
\`\`\`

### Your mission

Write \`void splitTime(int totalSeconds, int& hours, int& minutes, int& seconds)\` that fills the three out-parameters.

\`main\` reads a number of seconds and prints the parts:

\`\`\`text
Input:  3725
Output: 1:2:5
\`\`\``,
      objectives: [
        'Write a function that modifies its caller\'s variables',
        'Use reference parameters for multiple outputs',
      ],
      challenge: {
        starter: `#include <iostream>

// void splitTime(int totalSeconds, int& hours, int& minutes, int& seconds)


int main()
{
    int totalSeconds {};
    std::cin >> totalSeconds;

    int hours {};
    int minutes {};
    int seconds {};
    splitTime(totalSeconds, hours, minutes, seconds);

    std::cout << hours << ':' << minutes << ':' << seconds << '\\n';

    return 0;
}
`,
        solution: `#include <iostream>

void splitTime(int totalSeconds, int& hours, int& minutes, int& seconds)
{
    hours = totalSeconds / 3600;
    minutes = (totalSeconds % 3600) / 60;
    seconds = totalSeconds % 60;
}

int main()
{
    int totalSeconds {};
    std::cin >> totalSeconds;

    int hours {};
    int minutes {};
    int seconds {};
    splitTime(totalSeconds, hours, minutes, seconds);

    std::cout << hours << ':' << minutes << ':' << seconds << '\\n';

    return 0;
}
`,
        tests: [
          { name: 'Over an hour', stdin: '3725', expected: '1:2:5', match: 'lines' },
          { name: 'Zero', stdin: '0', expected: '0:0:0', match: 'lines' },
          { name: 'Exactly a day', stdin: '86400', expected: '24:0:0', match: 'lines' },
          { name: 'Under a minute', stdin: '59', expected: '0:0:59', match: 'lines' },
        ],
        sourceRules: [
          {
            description: 'uses reference parameters',
            pattern: 'int&\\s*\\w+\\s*,\\s*int&\\s*\\w+\\s*,\\s*int&',
            mustMatch: true,
            violationMessage:
              'The three outputs must be `int&` reference parameters so the function can write into `main`\'s variables.',
          },
        ],
        hints: [
          'A reference parameter is declared `int& hours` — assigning to it writes to the caller\'s variable.',
          'The arithmetic is the same as the earlier time-splitting mission.',
          'No `return` is needed; the results travel out through the references.',
        ],
      },
    },
    {
      id: 'z12-m4',
      title: 'Pointers',
      lesson: '12.7 / 12.8 — Introduction to pointers and null pointers',
      kind: 'concept',
      xp: 65,
      tagline: 'A variable whose value is an address.',
      briefing: `\`&\` takes an object's **address**; a **pointer** stores one.

\`\`\`cpp
int coreTemp { 91 };
int* ptr { &coreTemp };     // ptr holds the address of coreTemp

std::cout << ptr;           // an address, e.g. 0x7ffd...
std::cout << *ptr;          // 91 — dereference: the value AT that address
*ptr = 95;                  // writes through the pointer
std::cout << coreTemp;      // 95
\`\`\`

Two uses of each symbol, which is the main source of early confusion:

- \`&\` in a **declaration** (\`int& r\`) means reference; in an **expression** (\`&x\`) it means address-of.
- \`*\` in a **declaration** (\`int* p\`) means pointer; in an **expression** (\`*p\`) means dereference.

### Null pointers

\`\`\`cpp
int* ptr {};                 // value-initialized → nullptr
int* explicit { nullptr };   // the same, said out loud

if (ptr == nullptr) { … }
if (ptr) { … }               // equivalent and idiomatic
\`\`\`

**Dereferencing a null pointer is undefined behaviour.** Always check before dereferencing a pointer that could be null.

Use \`nullptr\`, never \`NULL\` (a macro that is really \`0\` and picks the wrong overload) and never bare \`0\`.

### Dangling pointers

A pointer to an object that no longer exists:

\`\`\`cpp
int* dangling {};
{
    int local { 5 };
    dangling = &local;
}                            // local is destroyed
std::cout << *dangling;      // undefined behaviour
\`\`\`

A dangling pointer is **not** null and testing it tells you nothing. The language gives you no way to detect one — only discipline about lifetimes helps.

### Pointer vs reference, again

Use a reference unless you need: null as a meaningful value, re-pointing, or pointer arithmetic over an array. In modern C++ that is a short list.`,
      objectives: [
        'Use `&` and `*` correctly in declarations and expressions',
        'Distinguish null from dangling pointers',
      ],
      questions: [
        {
          id: 'z12-m4-q1',
          kind: 'choice',
          prompt: 'What does this print?',
          code: 'int value { 10 };\nint* ptr { &value };\n*ptr = 20;\nstd::cout << value;',
          options: ['10', '20', 'An address', 'Undefined behaviour'],
          answerIndex: 1,
          explanation:
            '`*ptr = 20` writes 20 to the object at that address — which is `value`. Writing `ptr = 20` instead would try to set the *pointer* to address 20 and fail to compile.',
        },
        {
          id: 'z12-m4-q2',
          kind: 'choice',
          prompt: 'In `int* ptr { &value };`, what does the `&` mean?',
          options: [
            'Declare a reference',
            'Take the address of `value`',
            'Dereference `value`',
            'Bitwise AND',
          ],
          answerIndex: 1,
          explanation:
            'In an *expression* `&` is address-of. It only means "reference" when it appears in a declaration next to a type.',
        },
        {
          id: 'z12-m4-q3',
          kind: 'choice',
          prompt: 'Why is a dangling pointer more dangerous than a null pointer?',
          options: [
            'It is larger',
            'It is not null, so a null check passes and the program carries on with invalid memory',
            'It cannot be dereferenced',
            'It always crashes immediately',
          ],
          answerIndex: 1,
          explanation:
            'Null failures are loud and usually immediate. A dangling pointer passes every check and reads whatever now occupies that memory — often working by accident until it does not.',
        },
        {
          id: 'z12-m4-q4',
          kind: 'choice',
          prompt: 'Why prefer `nullptr` to `NULL`?',
          options: [
            '`NULL` is deprecated',
            '`nullptr` has a distinct pointer type, so it cannot be mistaken for the integer 0 in overload resolution',
            '`nullptr` is faster',
            'They are identical',
          ],
          answerIndex: 1,
          explanation:
            '`NULL` is typically `0`, so `f(NULL)` can select an `int` overload instead of the pointer one. `nullptr` has type `std::nullptr_t` and resolves unambiguously.',
        },
      ],
    },
    {
      id: 'z12-m5',
      title: 'Pass by Address',
      lesson: '12.9 / 12.10 — Pass by address',
      kind: 'code',
      xp: 105,
      tagline: 'When "no argument" is a meaningful answer.',
      briefing: `Passing a pointer gives a function access to the caller's object — just like a reference, but with one extra ability: the pointer may be **null**.

\`\`\`cpp
void applyBoost(int* value)
{
    if (value == nullptr)    // "nothing to boost" is a valid request
        return;
    *value *= 2;
}

int power { 50 };
applyBoost(&power);          // 100
applyBoost(nullptr);         // does nothing, legally
\`\`\`

### Reference or pointer?

| Question | Answer |
| --- | --- |
| Must the argument always be present? | reference |
| Is "no object" meaningful? | pointer |

A \`T&\` parameter *documents* that the argument is required. A \`T*\` parameter obliges every implementation to handle null — and every caller to wonder whether it does.

### \`const\` with pointers

Read these right to left:

\`\`\`cpp
const int* a;        // pointer to const int — cannot change *a, can change a
int* const b { … };  // const pointer to int — can change *b, cannot change b
const int* const c { … };   // neither
\`\`\`

The rule: \`const\` applies to what is on its **left**, unless there is nothing there, in which case it applies to the right.

### Your mission

Write \`void accumulate(int reading, int* total, int* count)\` that adds \`reading\` to \`*total\` and increments \`*count\` — but **skips any pointer that is null**.

\`main\` reads \`n\` then \`n\` readings, calls \`accumulate\` for each, and prints the results.

\`\`\`text
Input:
3
10 20 30

Output:
total=60
count=3
\`\`\``,
      objectives: [
        'Write a function taking pointer parameters',
        'Guard every dereference with a null check',
      ],
      challenge: {
        starter: `#include <iostream>

// void accumulate(int reading, int* total, int* count)


int main()
{
    int n {};
    std::cin >> n;

    int total { 0 };
    int count { 0 };

    for (int i { 0 }; i < n; ++i)
    {
        int reading {};
        std::cin >> reading;
        accumulate(reading, &total, &count);
    }

    std::cout << "total=" << total << '\\n';
    std::cout << "count=" << count << '\\n';

    return 0;
}
`,
        solution: `#include <iostream>

void accumulate(int reading, int* total, int* count)
{
    if (total != nullptr)
        *total += reading;
    if (count != nullptr)
        ++(*count);
}

int main()
{
    int n {};
    std::cin >> n;

    int total { 0 };
    int count { 0 };

    for (int i { 0 }; i < n; ++i)
    {
        int reading {};
        std::cin >> reading;
        accumulate(reading, &total, &count);
    }

    std::cout << "total=" << total << '\\n';
    std::cout << "count=" << count << '\\n';

    return 0;
}
`,
        tests: [
          { name: 'Three readings', stdin: '3\n10 20 30', expected: 'total=60\ncount=3', match: 'lines' },
          { name: 'No readings', stdin: '0\n', expected: 'total=0\ncount=0', match: 'lines' },
          {
            name: 'Negatives cancel out',
            stdin: '4\n5 -5 10 -10',
            expected: 'total=0\ncount=4',
            match: 'lines',
          },
        ],
        sourceRules: [
          {
            description: 'takes pointer parameters',
            pattern: 'int\\*\\s*\\w+\\s*,\\s*int\\*',
            mustMatch: true,
            violationMessage:
              'The out-parameters must be pointers (`int* total, int* count`) for this mission.',
          },
          {
            description: 'checks for null before dereferencing',
            pattern: 'nullptr|if\\s*\\(\\s*total\\s*\\)',
            mustMatch: true,
            violationMessage:
              'Check each pointer against `nullptr` before dereferencing it — that is the whole reason to pass by address.',
          },
        ],
        hints: [
          'Dereference to modify: `*total += reading;`.',
          'Incrementing through a pointer needs parentheses: `++(*count);`.',
          '`++count` would move the *pointer*, not the value it points at.',
        ],
      },
    },
    {
      id: 'z12-m6',
      title: 'Return by Reference',
      lesson: '12.12 — Return by reference and return by address',
      kind: 'concept',
      xp: 60,
      tagline: 'Return a handle, not a copy — if the object outlives the call.',
      briefing: `A function can return a reference, avoiding a copy:

\`\`\`cpp
const std::string& longestOf(const std::string& a, const std::string& b)
{
    return (a.length() >= b.length()) ? a : b;
}
\`\`\`

The caller gets a reference to one of its *own* objects. No copying, no lifetime problem.

### The fatal mistake

\`\`\`cpp
const std::string& makeLabel()      // BROKEN
{
    std::string label { "core" };
    return label;                   // destroyed the moment we return
}
\`\`\`

Returning a reference to a local is **undefined behaviour** — the object is gone before the caller can look at it. Compilers warn ("reference to stack memory associated with local variable returned"); heed it.

Equally broken: returning a reference to a by-value **parameter**, which is also a local.

### What is safe to return by reference

- A reference parameter that was passed in.
- A member of an object that outlives the call.
- A \`static\` object.

### Returning by value is cheap now

Return value optimisation and move semantics mean returning a \`std::string\` by value usually costs nothing:

\`\`\`cpp
std::string makeLabel() { return "core"; }   // correct and fast
\`\`\`

**Default to returning by value.** Return by reference only for an object you know outlives the call, and when the copy would genuinely hurt.

### Assigning to a returned reference

A non-const returned reference is an lvalue, so this is legal — and surprising if unintended:

\`\`\`cpp
int& largest(int& a, int& b) { return (a > b) ? a : b; }
largest(x, y) = 0;       // sets whichever is larger to 0
\`\`\``,
      objectives: [
        'Identify when returning a reference is safe',
        'Prefer returning by value by default',
      ],
      questions: [
        {
          id: 'z12-m6-q1',
          kind: 'choice',
          prompt: 'What is wrong with returning a reference to a local variable?',
          options: [
            'Nothing — the compiler extends its lifetime',
            'The local is destroyed when the function returns, so the reference dangles',
            'It is slower than returning by value',
            'It only works for fundamental types',
          ],
          answerIndex: 1,
          explanation:
            'The object dies at the closing brace, leaving the caller holding a reference to reclaimed memory. Lifetime extension applies to temporaries bound to `const&` variables, not to this.',
        },
        {
          id: 'z12-m6-q2',
          kind: 'choice',
          prompt: 'Which return is safe?',
          options: [
            'Returning a reference to a parameter that was itself passed by reference',
            'Returning a reference to a local variable',
            'Returning a reference to a by-value parameter',
            'Returning a reference to a temporary',
          ],
          answerIndex: 0,
          explanation:
            'The referenced object belongs to the caller and therefore outlives the call. A by-value parameter is a local like any other.',
        },
        {
          id: 'z12-m6-q3',
          kind: 'choice',
          prompt: 'Why is returning a `std::string` by value usually fine for performance?',
          options: [
            'Strings are small',
            'Return value optimisation and move semantics avoid the copy',
            'The compiler returns a reference automatically',
            'It is not fine — always return by reference',
          ],
          answerIndex: 1,
          explanation:
            'The returned object is typically constructed directly in the caller\'s storage (RVO), so there is nothing to copy at all.',
        },
      ],
    },
    {
      id: 'z12-m7',
      title: 'Swapping Through References',
      lesson: '12.5 — Reference parameters in practice',
      kind: 'code',
      xp: 110,
      tagline: 'The function every sort algorithm is built on.',
      briefing: `A classic exercise, and a genuinely useful building block.

\`\`\`cpp
void swapValues(int& a, int& b)
{
    int temporary { a };
    a = b;
    b = temporary;
}
\`\`\`

Done with pointers it would be \`void swapValues(int* a, int* b)\` with \`*a\`/\`*b\` throughout and a null check at the top — more code, no benefit. (\`std::swap\` from \`<utility>\` already does this for any type; write it yourself once to see how.)

### Your mission

Write:

- \`void swapValues(int& a, int& b)\`
- \`void sortThree(int& a, int& b, int& c)\` — rearranges the three so that \`a <= b <= c\`, using \`swapValues\`.

\`main\` reads three integers, sorts them in place and prints them.

\`\`\`text
Input:  30 10 20
Output: 10 20 30
\`\`\``,
      objectives: [
        'Write a swap using reference parameters',
        'Build a larger operation out of a reference-based primitive',
      ],
      challenge: {
        starter: `#include <iostream>

// void swapValues(int& a, int& b)

// void sortThree(int& a, int& b, int& c)


int main()
{
    int a {};
    int b {};
    int c {};
    std::cin >> a >> b >> c;

    sortThree(a, b, c);

    std::cout << a << ' ' << b << ' ' << c << '\\n';

    return 0;
}
`,
        solution: `#include <iostream>

void swapValues(int& a, int& b)
{
    int temporary { a };
    a = b;
    b = temporary;
}

void sortThree(int& a, int& b, int& c)
{
    if (a > b)
        swapValues(a, b);
    if (b > c)
        swapValues(b, c);
    if (a > b)
        swapValues(a, b);
}

int main()
{
    int a {};
    int b {};
    int c {};
    std::cin >> a >> b >> c;

    sortThree(a, b, c);

    std::cout << a << ' ' << b << ' ' << c << '\\n';

    return 0;
}
`,
        tests: [
          { name: 'Reverse order', stdin: '30 10 20', expected: '10 20 30', match: 'lines' },
          { name: 'Already sorted', stdin: '1 2 3', expected: '1 2 3', match: 'lines' },
          { name: 'All equal', stdin: '5 5 5', expected: '5 5 5', match: 'lines' },
          { name: 'Descending', stdin: '9 8 7', expected: '7 8 9', match: 'lines' },
          { name: 'Negatives', stdin: '0 -5 -10', expected: '-10 -5 0', match: 'lines' },
        ],
        sourceRules: [
          {
            description: 'defines swapValues with references',
            pattern: 'void\\s+swapValues\\s*\\(\\s*int&\\s*\\w+\\s*,\\s*int&\\s*\\w+\\s*\\)',
            mustMatch: true,
            violationMessage: 'Define `void swapValues(int& a, int& b)` with reference parameters.',
          },
          {
            description: 'sortThree uses swapValues',
            pattern: 'swapValues\\s*\\([^)]*\\)\\s*;',
            mustMatch: true,
            violationMessage: 'Build `sortThree` out of `swapValues` calls rather than reassigning by hand.',
          },
        ],
        hints: [
          'A swap needs a temporary: save `a`, copy `b` into `a`, then the temporary into `b`.',
          'Three comparisons suffice: (a,b), then (b,c), then (a,b) again.',
          'The final (a,b) pass is needed because the second swap can move a smaller value into `b`.',
        ],
      },
    },
    {
      id: 'z12-m8',
      title: 'Mirror Deck Trial',
      lesson: 'Chapter 12 summary and quiz',
      kind: 'code',
      xp: 135,
      tagline: 'References out, pointers optional, nothing dangling.',
      briefing: `### Your mission

Write \`bool analyse(int reading, int& runningTotal, int* peak, int* troughOrNull)\`:

- Adds \`reading\` to \`runningTotal\` (always — it is a reference, so it is always present).
- If \`peak\` is not null and \`reading\` is greater than \`*peak\`, store \`reading\` in \`*peak\`.
- If \`troughOrNull\` is not null and \`reading\` is less than \`*troughOrNull\`, store it there.
- Returns \`true\` when the reading updated the peak, otherwise \`false\`.

\`main\` reads \`n\` then \`n\` readings, and prints:

\`\`\`text
Input:
5
10 40 20 90 30

Output:
total=190
peak=90
trough=10
peak-updates=3
\`\`\`

Initialise \`peak\` and \`trough\` from the **first** reading. With no readings:

\`\`\`text
total=0
peak=none
trough=none
peak-updates=0
\`\`\``,
      objectives: [
        'Combine reference and pointer parameters in one interface',
        'Handle the empty-input case without touching uninitialized state',
      ],
      challenge: {
        starter: `#include <iostream>

// bool analyse(int reading, int& runningTotal, int* peak, int* troughOrNull)


int main()
{
    int n {};
    std::cin >> n;

    int total { 0 };
    int peak { 0 };
    int trough { 0 };
    int peakUpdates { 0 };

    for (int i { 0 }; i < n; ++i)
    {
        int reading {};
        std::cin >> reading;
        // First reading seeds peak and trough.
        
    }

    // Report
    
    return 0;
}
`,
        solution: `#include <iostream>

bool analyse(int reading, int& runningTotal, int* peak, int* troughOrNull)
{
    runningTotal += reading;

    bool updatedPeak { false };
    if (peak != nullptr && reading > *peak)
    {
        *peak = reading;
        updatedPeak = true;
    }

    if (troughOrNull != nullptr && reading < *troughOrNull)
        *troughOrNull = reading;

    return updatedPeak;
}

int main()
{
    int n {};
    std::cin >> n;

    int total { 0 };
    int peak { 0 };
    int trough { 0 };
    int peakUpdates { 0 };

    for (int i { 0 }; i < n; ++i)
    {
        int reading {};
        std::cin >> reading;

        if (i == 0)
        {
            peak = reading;
            trough = reading;
            total += reading;
            ++peakUpdates;
            continue;
        }

        if (analyse(reading, total, &peak, &trough))
            ++peakUpdates;
    }

    std::cout << "total=" << total << '\\n';

    std::cout << "peak=";
    if (n <= 0)
        std::cout << "none";
    else
        std::cout << peak;
    std::cout << '\\n';

    std::cout << "trough=";
    if (n <= 0)
        std::cout << "none";
    else
        std::cout << trough;
    std::cout << '\\n';

    std::cout << "peak-updates=" << peakUpdates << '\\n';

    return 0;
}
`,
        tests: [
          {
            name: 'Five readings',
            stdin: '5\n10 40 20 90 30',
            expected: 'total=190\npeak=90\ntrough=10\npeak-updates=3',
            match: 'lines',
          },
          {
            name: 'No readings',
            stdin: '0\n',
            expected: 'total=0\npeak=none\ntrough=none\npeak-updates=0',
            match: 'lines',
          },
          {
            name: 'Single reading',
            stdin: '1\n42',
            expected: 'total=42\npeak=42\ntrough=42\npeak-updates=1',
            match: 'lines',
          },
          {
            name: 'Descending readings',
            stdin: '3\n30 20 10',
            expected: 'total=60\npeak=30\ntrough=10\npeak-updates=1',
            match: 'lines',
          },
        ],
        sourceRules: [
          {
            description: 'mixes a reference and pointer parameters',
            pattern: 'int&\\s*\\w+\\s*,\\s*int\\*',
            mustMatch: true,
            violationMessage:
              'Keep the specified signature: `int& runningTotal` followed by the two `int*` parameters.',
          },
          {
            description: 'null-checks the pointers',
            pattern: 'nullptr',
            mustMatch: true,
            violationMessage: 'Check both pointers against `nullptr` before dereferencing them.',
          },
        ],
        hints: [
          'The first reading is special: it *is* both the peak and the trough, and counts as one peak update.',
          'Use `continue` after handling the first reading so the normal path stays simple.',
          'With `n <= 0`, print `none` rather than the zero-initialized values.',
        ],
      },
    },
    {
      id: 'z12-walk',
      title: 'Watch the Boxes',
      lesson: 'Chapter 12 — memory walk',
      kind: 'memory',
      xp: 150,
      tagline: 'Stop imagining where the values are. Look.',
      briefing: `Almost everything that is hard about references and pointers is hard because you cannot see the thing you are reasoning about. People draw boxes and arrows on paper and then argue about whether the drawing was right.

This mission draws them from the program itself. The code below is **instrumented** — the \`MV_\` lines are a small reporting vocabulary that makes it describe its own memory as it runs — and it is compiled and executed in your browser before the first box appears. Every address on screen is one the running program reported.

### What to watch for

Three questions, and the diagram answers all of them:

- When you make a **reference**, how many boxes exist?
- When you make a **pointer**, how many boxes exist, and what is in the new one?
- When you pass a variable to a function **by value** and **by reference**, what does the function's frame look like?

Step through it, then answer for what you saw. The addresses are long, so only the last digits are shown — that is enough to tell two boxes apart, which is the only thing you need them for.`,
      objectives: [
        'See that a reference has the same address as the thing it refers to',
        'See that a pointer is a variable of its own, holding an address',
        'Tell by-value from by-reference by looking at the called function\'s frame',
      ],
      walk: {
        subject: 'References and pointers, as the program sees them',
        premise: 'Nine snapshots from a running program. Every address is real.',
        code: `#include <iostream>

// Takes a copy. Whatever it does to \`cells\` cannot reach the caller.
void byValue(int cells)
{
    MV_FRAME("byValue");
    MV_WATCH(cells, "int");
    MV_SNAPSHOT("By value: the function gets a box of its own");

    cells = 1000;
    MV_SNAPSHOT("Changing the copy changes nothing outside");

    MV_DROP(cells);
    MV_FRAME("main");
}

// Takes a reference. \`cells\` here is another name for the caller's variable.
void byReference(int& cells)
{
    MV_FRAME("byReference");
    MV_WATCH(cells, "int&");
    MV_SNAPSHOT("By reference: same address as the caller's variable");

    cells = 1000;
    MV_SNAPSHOT("Changing it changes the caller's variable");

    MV_DROP(cells);
    MV_FRAME("main");
}

int main()
{
    MV_FRAME("main");

    int reading { 42 };
    MV_WATCH(reading, "int");
    MV_SNAPSHOT("One variable, one box, one address");

    int& alias { reading };
    MV_WATCH(alias, "int&");
    MV_SNAPSHOT("A reference is a second name, not a second box");

    int* probe { &reading };
    MV_WATCH(probe, "int*");
    MV_SNAPSHOT("A pointer is a box of its own, holding an address");

    *probe = 99;
    MV_SNAPSHOT("Writing through the pointer");

    byValue(reading);
    byReference(reading);

    MV_SNAPSHOT("Back in main, after both calls");

    std::cout << reading << '\\n';

    return 0;
}
`,
        steps: [
          {
            label: 'One variable, one box, one address',
            note: 'A single box holding 42, at an address the program chose. Nothing surprising yet — note the last few digits of that address, because the next step turns on them.',
          },
          {
            label: 'A reference is a second name, not a second box',
            note: '`alias` and `reading` are drawn as **one box with two names**, because the program reported the same address for both. A reference is not a variable that remembers another variable; it is a second label on the one that was already there.',
          },
          {
            label: 'A pointer is a box of its own, holding an address',
            note: 'Now there are two boxes. `probe` has its own address, and the value inside it *is* the address of `reading`. That is the whole difference: a reference has no box, a pointer has one, and what is in it is a number that happens to be somewhere to go.',
          },
          {
            label: 'Writing through the pointer',
            note: '`*probe = 99` never touched `probe`. It followed the address inside it and wrote there, so `reading` and `alias` both show 99 — the same box seen three ways.',
          },
          {
            label: 'By value: the function gets a box of its own',
            note: 'A second frame appears. `byValue`\u2019s `cells` has a **different address** from `main`\u2019s `reading`, which is what "a copy" means in concrete terms.',
          },
          {
            label: 'Changing the copy changes nothing outside',
            note: 'The copy is 1000; `reading` is still 99. Nothing was protected or prevented — the function simply never had the caller\u2019s box.',
          },
          {
            label: 'By reference: same address as the caller\'s variable',
            note: 'A different frame, and this time `cells` carries **the same address** as `main`\u2019s `reading`. The function is working on the caller\u2019s box, under a local name.',
          },
          {
            label: 'Changing it changes the caller\'s variable',
            note: 'One assignment, and every name on that address moves together. This is the reason a function that should not modify its argument takes it as `const T&` rather than `T&`.',
          },
          {
            label: 'Back in main, after both calls',
            note: 'Both called frames are gone. `reading` kept the 1000 that `byReference` wrote and ignored the 1000 that `byValue` wrote, because only one of them was ever writing here.',
          },
        ],
        questions: [
          {
            id: 'z12-walk-q1',
            kind: 'choice',
            prompt: 'In the diagram, `alias` and `reading` were drawn as one box with two names. Why?',
            options: [
              'The program reported the same address for both',
              'References are always drawn next to what they refer to',
              '`alias` was optimised away before the program ran',
              'A reference stores a copy of the value, so they looked the same',
            ],
            answerIndex: 0,
            explanation:
              'The diagram groups variables by the address the program reported, and nothing else. `alias` and `reading` shared an address, so they are the same object under two names. A reference is not stored anywhere of its own.',
          },
          {
            id: 'z12-walk-q2',
            kind: 'choice',
            prompt: 'What was inside the `probe` box?',
            options: [
              'The address of `reading`',
              'The value 42, copied from `reading`',
              'Nothing — a pointer has no storage',
              'The name `reading`',
            ],
            answerIndex: 0,
            explanation:
              'A pointer is an ordinary variable whose value happens to be an address. That is why `probe` had a box of its own at its own address, and why the diagram drew an arrow out of it.',
          },
          {
            id: 'z12-walk-q3',
            kind: 'choice',
            prompt:
              'How could you tell, from the diagram alone, that `byValue` could not change the caller\u2019s variable?',
            options: [
              'Its `cells` had a different address from `main`\u2019s `reading`',
              'Its frame was drawn below `main`\u2019s',
              'Its `cells` showed a different value from the start',
              'Parameters are always read-only',
            ],
            answerIndex: 0,
            explanation:
              'Different address, different box. `byReference`\u2019s `cells` carried the same address as `reading`, and that is exactly why its assignment reached the caller and `byValue`\u2019s did not. Parameters are not read-only — `byValue` assigned to its own quite happily.',
          },
          {
            id: 'z12-walk-q4',
            kind: 'multi',
            prompt: 'Which of these are true of a pointer but not of a reference?',
            options: [
              'It has an address of its own',
              'It can be made to refer to something else later',
              'It can be used to read the value it refers to',
              'It can hold `nullptr`',
            ],
            answerIndices: [0, 1, 3],
            explanation:
              'A pointer is a variable: it has storage, it can be reassigned, and it can hold `nullptr` to mean "nowhere". A reference has none of those properties — it is bound once, to something that already exists. Both can be used to read the value, which is the one thing they have in common and the reason they get confused.',
          },
        ],
      },
    },
  ],
};
