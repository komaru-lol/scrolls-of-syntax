import type { Zone } from '../types';

export const zone16: Zone = {
  id: 'zone-16',
  chapter: 'Chapter 16',
  chapterTitle: 'Dynamic Arrays: std::vector',
  codename: 'The Expanding Hold',
  summary:
    'std::vector construction, indexing, bounds, length and capacity, push_back, range-based for loops, and passing vectors to functions.',
  story:
    'The Expanding Hold grows to fit whatever you put in it. ARCHON stored its longest manifests here — sequences with no fixed length, resizing themselves as the ship took on cargo.',
  badge: {
    id: 'badge-hold-keeper',
    name: 'Hold Keeper',
    glyph: '▤',
    description: 'Commanded dynamic arrays with std::vector.',
  },
  crystals: 40,
  missions: [
    {
      id: 'z16-m1',
      title: 'Introduction to Containers',
      lesson: '16.1 / 16.2 — Containers and std::vector',
      kind: 'concept',
      xp: 55,
      tagline: 'One variable, many values.',
      briefing: `When you need 100 readings, you do not want 100 variables. You want a **container**: an object holding a collection of values, with a length.

\`std::vector\` is the one you should reach for first.

\`\`\`cpp
#include <vector>

std::vector<int> readings { 5, 20, 8, 1 };   // list initialization
std::vector<int> empty {};                    // length 0
std::vector<int> zeros( 10 );                 // 10 ints, all 0 — note the PARENTHESES
\`\`\`

\`std::vector<int>\` is a **class template**: \`int\` is the element type, and \`std::vector<double>\` is a different type entirely.

### Braces versus parentheses — a real trap

\`\`\`cpp
std::vector<int> a { 10 };    // ONE element, the value 10
std::vector<int> b ( 10 );    // TEN elements, all value-initialized to 0
\`\`\`

Braces mean "these are my elements". Parentheses reach the length constructor. The rule: **braces for a list of values, parentheses for a length.**

### Accessing elements

\`\`\`cpp
readings[0]          // first element — index 0
readings[3]          // fourth element
readings.at(3)       // bounds-checked: throws std::out_of_range if invalid
readings.front()     // first
readings.back()      // last
\`\`\`

Indices run \`0\` to \`length - 1\`. \`readings[4]\` on a 4-element vector is **undefined behaviour** — no error, no exception, just whatever happens to be in memory. Use \`.at()\` when the index comes from outside your control.

### Length

\`\`\`cpp
readings.size()         // std::size_t — unsigned!
std::ssize(readings)    // signed (C++20) — nicer for loops
readings.empty()        // true when size() == 0
\`\`\`

\`size()\` returning an **unsigned** type is the source of one of the classic C++ bugs:

\`\`\`cpp
for (std::size_t i { readings.size() - 1 }; i >= 0; --i)   // INFINITE LOOP
\`\`\`

An unsigned value is never negative, so \`i >= 0\` is always true — and on an empty vector \`size() - 1\` wraps to a vast number. Prefer \`std::ssize()\` or a range-based for loop.`,
      objectives: [
        'Construct vectors correctly with braces or parentheses',
        'Avoid the unsigned size() trap',
      ],
      questions: [
        {
          id: 'z16-m1-q1',
          kind: 'choice',
          prompt: 'What is the difference between `std::vector<int> a { 10 };` and `std::vector<int> b ( 10 );`?',
          options: [
            'None',
            '`a` has one element (10); `b` has ten elements, all 0',
            '`a` has ten elements; `b` has one',
            '`b` does not compile',
          ],
          answerIndex: 1,
          explanation:
            'Braces prefer the initializer-list constructor, so the 10 is an element. Parentheses reach the count constructor.',
        },
        {
          id: 'z16-m1-q2',
          kind: 'choice',
          prompt: 'Why does `for (std::size_t i { v.size() - 1 }; i >= 0; --i)` loop forever?',
          options: [
            'Because `--i` on size_t is undefined',
            'Because `size()` is unsigned, so `i >= 0` is always true',
            'Because size() is re-evaluated each iteration',
            'It does not — it works correctly',
          ],
          answerIndex: 1,
          explanation:
            'An unsigned value can never be negative. When `i` is 0 and decremented it wraps to the maximum value, and the condition still holds.',
        },
        {
          id: 'z16-m1-q3',
          kind: 'choice',
          prompt: 'What does `v[7]` do when `v` holds 4 elements?',
          options: [
            'Throws std::out_of_range',
            'Returns 0',
            'Undefined behaviour — no check is performed',
            'A compile error',
          ],
          answerIndex: 2,
          explanation:
            '`operator[]` does not bounds check, by design. `v.at(7)` is the checked version and throws.',
        },
      ],
    },
    {
      id: 'z16-m2',
      title: 'Reading Into a Vector',
      lesson: '16.3 / 16.5 — Accessing elements and passing vectors',
      kind: 'code',
      xp: 105,
      tagline: 'Fill it, then walk it.',
      briefing: `### Growing a vector

\`\`\`cpp
std::vector<int> readings {};
readings.push_back(5);      // append
readings.push_back(20);     // size is now 2
\`\`\`

### Looping

Three ways, in increasing order of preference:

\`\`\`cpp
for (std::size_t i { 0 }; i < readings.size(); ++i)   // index loop
    std::cout << readings[i];

for (int i { 0 }; i < std::ssize(readings); ++i)      // signed index
    std::cout << readings[i];

for (const int reading : readings)                     // range-based for
    std::cout << reading;
\`\`\`

The range-based loop cannot go out of bounds and cannot get the condition wrong. Use it whenever you do not need the index. For non-trivial element types, take \`const auto&\` to avoid copying each element:

\`\`\`cpp
for (const auto& name : names)   // no copy per iteration
\`\`\`

### Passing vectors to functions

\`\`\`cpp
int total(const std::vector<int>& readings);   // read-only: const reference
void scaleAll(std::vector<int>& readings);     // modifies the caller's vector
int total(std::vector<int> readings);          // COPIES the whole vector
\`\`\`

The third form copies every element on every call. Pass by \`const&\` unless you need to modify or genuinely want a copy.

### Your mission

Write \`int total(const std::vector<int>& readings)\` and \`int largest(const std::vector<int>& readings)\`
(largest returns 0 for an empty vector).

\`main\` reads \`n\`, then \`n\` integers into a \`std::vector<int>\` with \`push_back\`, then prints:

\`\`\`text
Input:
4
5 20 8 1

Output:
size=4
total=34
largest=20
\`\`\``,
      objectives: [
        'Build a vector with push_back',
        'Pass a vector by const reference',
      ],
      challenge: {
        starter: `#include <iostream>
#include <vector>

// int total(const std::vector<int>& readings)

// int largest(const std::vector<int>& readings)


int main()
{
    int n {};
    std::cin >> n;

    std::vector<int> readings {};

    // Read n values with push_back.
    
    // Print size=, total=, largest=
    
    return 0;
}
`,
        solution: `#include <iostream>
#include <vector>

int total(const std::vector<int>& readings)
{
    int sum { 0 };

    for (const int reading : readings)
        sum += reading;

    return sum;
}

int largest(const std::vector<int>& readings)
{
    if (readings.empty())
        return 0;

    int best { readings[0] };

    for (const int reading : readings)
    {
        if (reading > best)
            best = reading;
    }

    return best;
}

int main()
{
    int n {};
    std::cin >> n;

    std::vector<int> readings {};

    for (int i { 0 }; i < n; ++i)
    {
        int reading {};
        std::cin >> reading;
        readings.push_back(reading);
    }

    std::cout << "size=" << readings.size() << '\\n';
    std::cout << "total=" << total(readings) << '\\n';
    std::cout << "largest=" << largest(readings) << '\\n';

    return 0;
}
`,
        tests: [
          {
            name: 'Four readings',
            stdin: '4\n5 20 8 1',
            expected: 'size=4\ntotal=34\nlargest=20',
            match: 'lines',
          },
          { name: 'Empty vector', stdin: '0\n', expected: 'size=0\ntotal=0\nlargest=0', match: 'lines' },
          {
            name: 'All negative',
            stdin: '3\n-5 -2 -9',
            expected: 'size=3\ntotal=-16\nlargest=-2',
            match: 'lines',
          },
          { name: 'Single reading', stdin: '1\n42', expected: 'size=1\ntotal=42\nlargest=42', match: 'lines' },
        ],
        sourceRules: [
          {
            description: 'passes the vector by const reference',
            pattern: 'const\\s+std\\s*::\\s*vector\\s*<\\s*int\\s*>\\s*&',
            mustMatch: true,
            violationMessage:
              'Take the parameter as `const std::vector<int>&` — passing by value copies every element.',
          },
          {
            description: 'uses push_back',
            pattern: 'push_back',
            mustMatch: true,
            violationMessage: 'Append each value with `readings.push_back(reading);`.',
          },
        ],
        hints: [
          'Seed `largest` from `readings[0]`, not 0 — negative data otherwise reports 0.',
          'Guard the empty case before touching `readings[0]`.',
          'A range-based `for (const int reading : readings)` cannot run off the end.',
        ],
      },
    },
    {
      id: 'z16-m3',
      title: 'Length and Capacity',
      lesson: '16.9 / 16.10 — Resizing, capacity and push_back',
      kind: 'concept',
      xp: 60,
      tagline: 'Two numbers that are not the same.',
      briefing: `A vector keeps two numbers:

- **size** — how many elements it holds (\`size()\`)
- **capacity** — how many it could hold before reallocating (\`capacity()\`)

\`\`\`cpp
std::vector<int> v {};
v.push_back(1);    // size 1, capacity maybe 1
v.push_back(2);    // size 2, capacity maybe 2
v.push_back(3);    // size 3, capacity maybe 4 — it grew
\`\`\`

### What reallocation costs

When \`push_back\` finds \`size() == capacity()\`, it allocates a larger block (typically 1.5× or 2×), **copies or moves every element**, and frees the old block. Growing geometrically means the *average* cost of \`push_back\` is constant, even though individual calls occasionally do a lot of work.

### reserve

If you know roughly how many elements are coming:

\`\`\`cpp
std::vector<int> v {};
v.reserve(1000);      // capacity >= 1000, size still 0
\`\`\`

This does all the allocation once. \`reserve\` never changes the size and never destroys elements.

### resize

\`\`\`cpp
v.resize(5);     // size becomes 5 — new elements value-initialized to 0
v.resize(2);     // size becomes 2 — elements beyond are destroyed
\`\`\`

\`resize\` changes the size; \`reserve\` changes only the capacity. Confusing the two is a common bug: \`resize(100)\` followed by \`push_back\` gives you 101 elements, the first 100 of them zeros.

### Invalidation

Reallocation moves the elements to a new address, so any pointer, reference or iterator into the vector becomes **dangling**:

\`\`\`cpp
int& first { v[0] };
v.push_back(99);      // may reallocate
first = 7;            // undefined behaviour
\`\`\`

Never hold a reference into a vector across an operation that can change its size.

### Clearing

\`\`\`cpp
v.clear();            // size 0 — capacity usually unchanged
\`\`\``,
      objectives: [
        'Distinguish size from capacity',
        'Explain reference invalidation on reallocation',
      ],
      questions: [
        {
          id: 'z16-m3-q1',
          kind: 'choice',
          prompt: 'What does `v.reserve(1000)` do to a vector that currently has 3 elements?',
          options: [
            'Makes size 1000, filling with zeros',
            'Makes capacity at least 1000; size stays 3',
            'Nothing until the next push_back',
            'Throws if the vector is non-empty',
          ],
          answerIndex: 1,
          explanation:
            '`reserve` only allocates. `resize(1000)` is what would create 997 extra zero elements.',
        },
        {
          id: 'z16-m3-q2',
          kind: 'choice',
          prompt: 'Why is `int& first { v[0] }; v.push_back(9); first = 7;` undefined behaviour?',
          options: [
            'push_back invalidates only iterators, not references',
            'push_back may reallocate, moving the elements and leaving `first` dangling',
            '`v[0]` cannot bind to a reference',
            'It is fine — references track the vector',
          ],
          answerIndex: 1,
          explanation:
            'When capacity is exceeded the elements move to a new block. Any reference, pointer or iterator into the old block is invalid.',
        },
        {
          id: 'z16-m3-q3',
          kind: 'choice',
          prompt: 'Why is push_back described as *amortized* constant time?',
          options: [
            'Because the compiler optimizes it away',
            'Because capacity grows geometrically, so the occasional expensive reallocation averages out across many cheap calls',
            'Because reallocation is free',
            'Because vectors preallocate 1024 slots',
          ],
          answerIndex: 1,
          explanation:
            'Doubling means n pushes do at most ~2n element moves in total, so the per-push average stays constant.',
        },
      ],
    },
    {
      id: 'z16-m4',
      title: 'Filtering and Building',
      lesson: '16.4 / 16.11 — Loops, reserve and building vectors',
      kind: 'code',
      xp: 115,
      tagline: 'Produce a new sequence from an old one.',
      briefing: `A very common shape: walk one vector, build another.

\`\`\`cpp
std::vector<int> evens {};
evens.reserve(numbers.size());          // at most this many

for (const int n : numbers)
{
    if (n % 2 == 0)
        evens.push_back(n);
}
\`\`\`

Reserving up front avoids every intermediate reallocation when you already know the upper bound.

### Printing a sequence with separators

Getting the separators right is fiddly. The idiom:

\`\`\`cpp
for (std::size_t i { 0 }; i < values.size(); ++i)
{
    if (i > 0)
        std::cout << ' ';
    std::cout << values[i];
}
std::cout << '\\n';
\`\`\`

Print the separator *before* each element except the first, rather than after each element and then trying to remove a trailing one.

### Your mission

Write \`std::vector<int> aboveThreshold(const std::vector<int>& readings, int threshold)\`
returning a new vector of the readings strictly greater than the threshold, in their original order.

\`main\` reads \`n\`, then \`n\` readings, then a threshold, and prints the kept count followed by the kept
values space-separated on one line. When nothing is kept, print \`kept=0\` and then an empty line.

\`\`\`text
Input:
5
5 20 8 1 14
7

Output:
kept=3
20 8 14
\`\`\``,
      objectives: [
        'Return a vector by value from a function',
        'Build a result vector with reserve and push_back',
      ],
      challenge: {
        starter: `#include <iostream>
#include <vector>

// std::vector<int> aboveThreshold(const std::vector<int>& readings, int threshold)


int main()
{
    int n {};
    std::cin >> n;

    std::vector<int> readings {};
    for (int i { 0 }; i < n; ++i)
    {
        int reading {};
        std::cin >> reading;
        readings.push_back(reading);
    }

    int threshold {};
    std::cin >> threshold;

    // Filter, print kept=<count>, then the values on one line.
    
    return 0;
}
`,
        solution: `#include <iostream>
#include <vector>

std::vector<int> aboveThreshold(const std::vector<int>& readings, int threshold)
{
    std::vector<int> kept {};
    kept.reserve(readings.size());

    for (const int reading : readings)
    {
        if (reading > threshold)
            kept.push_back(reading);
    }

    return kept;
}

int main()
{
    int n {};
    std::cin >> n;

    std::vector<int> readings {};
    for (int i { 0 }; i < n; ++i)
    {
        int reading {};
        std::cin >> reading;
        readings.push_back(reading);
    }

    int threshold {};
    std::cin >> threshold;

    const std::vector<int> kept { aboveThreshold(readings, threshold) };

    std::cout << "kept=" << kept.size() << '\\n';

    for (std::size_t i { 0 }; i < kept.size(); ++i)
    {
        if (i > 0)
            std::cout << ' ';
        std::cout << kept[i];
    }
    std::cout << '\\n';

    return 0;
}
`,
        tests: [
          {
            name: 'Three kept',
            stdin: '5\n5 20 8 1 14\n7',
            expected: 'kept=3\n20 8 14',
            match: 'lines',
          },
          { name: 'Nothing kept', stdin: '3\n1 2 3\n10', expected: 'kept=0', match: 'lines' },
          {
            name: 'All kept',
            stdin: '3\n1 2 3\n0',
            expected: 'kept=3\n1 2 3',
            match: 'lines',
          },
          { name: 'Threshold is exclusive', stdin: '2\n7 8\n7', expected: 'kept=1\n8', match: 'lines' },
        ],
        sourceRules: [
          {
            description: 'returns a vector by value',
            pattern: 'std\\s*::\\s*vector\\s*<\\s*int\\s*>\\s+aboveThreshold',
            mustMatch: true,
            violationMessage: 'Declare `std::vector<int> aboveThreshold(const std::vector<int>&, int)`.',
          },
          {
            description: 'reserves capacity',
            pattern: 'reserve\\s*\\(',
            mustMatch: true,
            violationMessage:
              'Call `kept.reserve(readings.size());` — the upper bound is known, so allocate once.',
          },
        ],
        hints: [
          'Strictly greater: `reading > threshold`, so a value equal to the threshold is dropped.',
          'Print the space *before* each element after the first.',
          'Returning the vector by value is cheap — the compiler moves it out.',
        ],
      },
    },
    {
      id: 'z16-m5',
      title: 'Vectors of Structs',
      lesson: '16.6 / 16.7 — Arrays of class types and range-based for',
      kind: 'code',
      xp: 120,
      tagline: 'A manifest, not just a list of numbers.',
      briefing: `A vector's element type can be anything — including your own structs and classes:

\`\`\`cpp
struct Crate
{
    int id {};
    int mass {};
};

std::vector<Crate> hold {};
hold.push_back(Crate { 1, 50 });
hold.push_back({ 2, 30 });            // the type can be deduced
hold.emplace_back(3, 20);             // constructs in place, no temporary

for (const Crate& crate : hold)        // const& — no copy per element
    std::cout << crate.id << ':' << crate.mass << '\\n';
\`\`\`

### push_back vs emplace_back

\`push_back\` takes an object and copies or moves it in. \`emplace_back\` takes the *constructor arguments* and builds the element directly in the vector's storage, skipping the temporary. For cheap types it makes no difference; prefer \`emplace_back\` when constructing in place is natural.

### Modifying in place

\`\`\`cpp
for (Crate& crate : hold)     // non-const reference
    crate.mass *= 2;
\`\`\`

Omit the \`&\` and you modify a copy that is thrown away at the end of each iteration — a silent, very common bug.

### Your mission

Define \`struct Crate { int id {}; int mass {}; };\` and write:

- \`int totalMass(const std::vector<Crate>& hold)\`
- \`const Crate* heaviest(const std::vector<Crate>& hold)\` — a pointer to the heaviest crate, or \`nullptr\`
  when the hold is empty. On ties, the **first** heaviest wins.

\`main\` reads \`n\`, then \`n\` pairs of \`id mass\`, and prints:

\`\`\`text
Input:
3
1 50
2 30
3 70

Output:
crates=3
mass=150
heaviest=3
\`\`\`

For an empty hold, print \`crates=0\`, \`mass=0\`, \`heaviest=none\`.`,
      objectives: [
        'Store class types in a vector',
        'Return a pointer to an element, handling the empty case',
      ],
      challenge: {
        starter: `#include <iostream>
#include <vector>

struct Crate
{
    int id {};
    int mass {};
};

// int totalMass(const std::vector<Crate>& hold)

// const Crate* heaviest(const std::vector<Crate>& hold)


int main()
{
    int n {};
    std::cin >> n;

    std::vector<Crate> hold {};

    
    return 0;
}
`,
        solution: `#include <iostream>
#include <vector>

struct Crate
{
    int id {};
    int mass {};
};

int totalMass(const std::vector<Crate>& hold)
{
    int sum { 0 };

    for (const Crate& crate : hold)
        sum += crate.mass;

    return sum;
}

const Crate* heaviest(const std::vector<Crate>& hold)
{
    if (hold.empty())
        return nullptr;

    const Crate* best { &hold[0] };

    for (const Crate& crate : hold)
    {
        if (crate.mass > best->mass)
            best = &crate;
    }

    return best;
}

int main()
{
    int n {};
    std::cin >> n;

    std::vector<Crate> hold {};
    hold.reserve(static_cast<std::size_t>(n > 0 ? n : 0));

    for (int i { 0 }; i < n; ++i)
    {
        int id {};
        int mass {};
        std::cin >> id >> mass;
        hold.push_back(Crate { id, mass });
    }

    std::cout << "crates=" << hold.size() << '\\n';
    std::cout << "mass=" << totalMass(hold) << '\\n';

    const Crate* best { heaviest(hold) };
    std::cout << "heaviest=";
    if (best)
        std::cout << best->id;
    else
        std::cout << "none";
    std::cout << '\\n';

    return 0;
}
`,
        tests: [
          {
            name: 'Three crates',
            stdin: '3\n1 50\n2 30\n3 70',
            expected: 'crates=3\nmass=150\nheaviest=3',
            match: 'lines',
          },
          { name: 'Empty hold', stdin: '0\n', expected: 'crates=0\nmass=0\nheaviest=none', match: 'lines' },
          {
            name: 'First heaviest wins a tie',
            stdin: '3\n4 10\n5 10\n6 9',
            expected: 'crates=3\nmass=29\nheaviest=4',
            match: 'lines',
          },
          { name: 'Single crate', stdin: '1\n9 5', expected: 'crates=1\nmass=5\nheaviest=9', match: 'lines' },
        ],
        sourceRules: [
          {
            description: 'returns a pointer to a crate',
            pattern: 'const\\s+Crate\\s*\\*\\s*heaviest',
            mustMatch: true,
            violationMessage: 'Declare `const Crate* heaviest(const std::vector<Crate>& hold)`.',
          },
          {
            description: 'handles the empty hold with nullptr',
            pattern: 'nullptr',
            mustMatch: true,
            violationMessage: 'Return `nullptr` when the hold is empty — there is no heaviest crate.',
          },
          {
            description: 'iterates by const reference',
            pattern: 'const\\s+Crate\\s*&\\s*\\w+\\s*:',
            mustMatch: true,
            violationMessage:
              'Iterate with `for (const Crate& crate : hold)` so each element is not copied.',
          },
        ],
        hints: [
          'Use strict `>` when comparing masses so the first of equal crates is kept.',
          '`&crate` inside a range-based loop over a const vector gives you a `const Crate*`.',
          'Check the returned pointer against null before dereferencing it with `->`.',
        ],
      },
    },
    {
      id: 'z16-m6',
      title: 'Hold Inventory',
      lesson: 'Chapter 16 summary and quiz',
      kind: 'code',
      xp: 130,
      tagline: 'Read, transform, report.',
      briefing: `### Your mission

A full pass over the hold.

Read \`n\`, then \`n\` integers into a \`std::vector<int>\`. Then:

1. Print \`size=<n>\`.
2. Print \`sum=<total>\` and \`avg=<integer average>\` (truncating division; \`avg=0\` for an empty hold).
3. Print \`min=<smallest> max=<largest>\`, or \`min=none max=none\` when empty.
4. Print the values **reversed**, space-separated, on one line — print nothing but the newline when empty.

\`\`\`text
Input:
5
4 9 2 9 1

Output:
size=5
sum=25
avg=5
min=1 max=9
1 9 2 9 4
\`\`\`

Iterate backwards safely: use \`for (std::size_t i { values.size() }; i-- > 0; )\`, which handles
the empty case correctly, or loop with a signed index from \`std::ssize(values) - 1\`.`,
      objectives: [
        'Combine reading, aggregating and reversing a vector',
        'Iterate backwards without unsigned underflow',
      ],
      challenge: {
        starter: `#include <iostream>
#include <vector>

int main()
{
    int n {};
    std::cin >> n;

    // Read n values into a container, then report size, sum, avg,
    // min/max, and the values in reverse.
    
    return 0;
}
`,
        solution: `#include <iostream>
#include <vector>

int main()
{
    int n {};
    std::cin >> n;

    std::vector<int> values {};
    for (int i { 0 }; i < n; ++i)
    {
        int value {};
        std::cin >> value;
        values.push_back(value);
    }

    std::cout << "size=" << values.size() << '\\n';

    int sum { 0 };
    for (const int value : values)
        sum += value;

    std::cout << "sum=" << sum << '\\n';
    std::cout << "avg=" << (values.empty() ? 0 : sum / static_cast<int>(values.size())) << '\\n';

    if (values.empty())
    {
        std::cout << "min=none max=none" << '\\n';
    }
    else
    {
        int smallest { values[0] };
        int largest { values[0] };

        for (const int value : values)
        {
            if (value < smallest)
                smallest = value;
            if (value > largest)
                largest = value;
        }

        std::cout << "min=" << smallest << " max=" << largest << '\\n';
    }

    bool first { true };
    for (std::size_t i { values.size() }; i-- > 0; )
    {
        if (!first)
            std::cout << ' ';
        std::cout << values[i];
        first = false;
    }
    std::cout << '\\n';

    return 0;
}
`,
        tests: [
          {
            name: 'Five values',
            stdin: '5\n4 9 2 9 1',
            expected: 'size=5\nsum=25\navg=5\nmin=1 max=9\n1 9 2 9 4',
            match: 'lines',
          },
          {
            name: 'Empty hold',
            stdin: '0\n',
            expected: 'size=0\nsum=0\navg=0\nmin=none max=none',
            match: 'lines',
          },
          {
            name: 'Single value',
            stdin: '1\n7',
            expected: 'size=1\nsum=7\navg=7\nmin=7 max=7\n7',
            match: 'lines',
          },
          {
            name: 'Negatives and truncation',
            stdin: '3\n-5 2 2',
            expected: 'size=3\nsum=-1\navg=0\nmin=-5 max=2\n2 2 -5',
            match: 'lines',
          },
        ],
        sourceRules: [
          {
            description: 'uses std::vector',
            pattern: 'std\\s*::\\s*vector\\s*<\\s*int\\s*>',
            mustMatch: true,
            violationMessage: 'Store the values in a `std::vector<int>`.',
          },
        ],
        hints: [
          'Integer division truncates toward zero: -1 / 3 is 0.',
          '`for (std::size_t i { values.size() }; i-- > 0; )` decrements *after* testing, so it stops at 0 without wrapping.',
          'Compute min and max in a single pass, seeded from the first element.',
        ],
      },
    },
  ],
};
