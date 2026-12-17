import type { Zone } from '../types';

export const zone17: Zone = {
  id: 'zone-17',
  chapter: 'Chapter 17',
  chapterTitle: 'Fixed-size Arrays: std::array and C-style Arrays',
  codename: 'The Fixed Lattice',
  summary:
    'std::array, compile-time length, C-style arrays, array decay, pointer arithmetic, C-style strings, and two-dimensional arrays.',
  story:
    'The Fixed Lattice never changes shape. Its cells were cut at construction time and cannot grow — which is exactly why ARCHON trusted them with the ship\'s most time-critical tables.',
  badge: {
    id: 'badge-lattice-walker',
    name: 'Lattice Walker',
    glyph: '▦',
    description: 'Navigated fixed-size arrays and pointer arithmetic.',
  },
  crystals: 40,
  missions: [
    {
      id: 'z17-m1',
      title: 'std::array',
      lesson: '17.1 / 17.2 — Introduction to std::array',
      kind: 'concept',
      xp: 60,
      tagline: 'A fixed-length array that behaves itself.',
      briefing: `\`std::vector\` allocates on the heap and can grow. When the length is known at compile time and never changes, \`std::array\` is cheaper: the elements live right inside the object, with no allocation at all.

\`\`\`cpp
#include <array>

std::array<int, 5> thrusters { 10, 20, 30, 40, 50 };
std::array<int, 5> zeros {};              // all 0
std::array heights { 1, 2, 3 };           // CTAD: std::array<int, 3>
\`\`\`

The length is **part of the type**. \`std::array<int, 5>\` and \`std::array<int, 6>\` are different types, and the length must be a compile-time constant:

\`\`\`cpp
int n {};
std::cin >> n;
std::array<int, n> bad {};     // ERROR — n is not a constant expression
\`\`\`

If the length is only known at run time, you want \`std::vector\`.

### Mostly the same interface as vector

\`\`\`cpp
thrusters[2]            // unchecked
thrusters.at(2)         // throws std::out_of_range
thrusters.size()        // 5, known at compile time
thrusters.front() / .back() / .empty()
for (const int t : thrusters) …
\`\`\`

What it does **not** have: \`push_back\`, \`resize\`, \`reserve\`, \`capacity\` — the length is fixed.

### Compile-time indexing

\`\`\`cpp
std::cout << std::get<2>(thrusters);     // bounds checked AT COMPILE TIME
std::cout << std::get<9>(thrusters);     // compile error, not a crash
\`\`\`

### Passing to functions

The length is part of the type, so a function taking \`const std::array<int, 5>&\` accepts only that exact length. To accept any length, use a template:

\`\`\`cpp
template <std::size_t N>
int total(const std::array<int, N>& values);
\`\`\`

### Choosing

| Need | Use |
|---|---|
| Length fixed and known at compile time | \`std::array\` |
| Length varies at run time | \`std::vector\` |
| Very large and fixed | \`std::vector\` (avoid a huge object on the stack) |`,
      objectives: [
        'Declare and use std::array',
        'Choose between array and vector',
      ],
      questions: [
        {
          id: 'z17-m1-q1',
          kind: 'choice',
          prompt: 'Why does `std::array<int, n> a {};` fail when `n` was read from `std::cin`?',
          options: [
            'Arrays cannot hold ints',
            'The length is part of the type and must be a compile-time constant',
            '`n` must be unsigned',
            'It needs `new`',
          ],
          answerIndex: 1,
          explanation:
            'Template arguments are fixed at compile time. A run-time length means `std::vector`.',
        },
        {
          id: 'z17-m1-q2',
          kind: 'choice',
          prompt: 'Which member does `std::array` NOT have?',
          options: ['`size()`', '`at()`', '`push_back()`', '`front()`'],
          answerIndex: 2,
          explanation:
            'The length is fixed, so nothing can be appended. There is no `resize`, `reserve` or `capacity` either.',
        },
        {
          id: 'z17-m1-q3',
          kind: 'choice',
          prompt: 'What is the advantage of `std::get<2>(arr)` over `arr[2]`?',
          options: [
            'It is faster',
            'The index is bounds-checked at compile time',
            'It returns a copy',
            'It works on vectors too',
          ],
          answerIndex: 1,
          explanation:
            'An out-of-range `std::get` is a compile error. `operator[]` is unchecked and `at()` checks at run time.',
        },
      ],
    },
    {
      id: 'z17-m2',
      title: 'Working with std::array',
      lesson: '17.3 / 17.4 — Passing and returning std::array',
      kind: 'code',
      xp: 105,
      tagline: 'Fixed cells, full control.',
      briefing: `### A fixed set of slots

A common use: a fixed number of counters or buckets.

\`\`\`cpp
std::array<int, 4> counts {};    // all zero

++counts[index];                  // index must be 0..3
\`\`\`

Guard the index yourself when it comes from input — \`operator[]\` will not.

### Returning an array

\`\`\`cpp
std::array<int, 4> tally(const std::vector<int>& values);
\`\`\`

Returning by value is fine; the elements are copied, but for a small fixed array that is nothing.

### Your mission

Classify readings into four severity buckets:

- bucket 0: value < 25
- bucket 1: 25 to 49
- bucket 2: 50 to 74
- bucket 3: 75 and above

Write \`std::array<int, 4> tally(int n)\` which reads \`n\` integers from \`std::cin\` and returns the counts.

\`main\` reads \`n\`, calls \`tally\`, and prints each bucket on its own line as \`b<index>=<count>\`.

\`\`\`text
Input:
5
10 30 80 60 99

Output:
b0=1
b1=1
b2=1
b3=2
\`\`\``,
      objectives: [
        'Use std::array as a fixed set of buckets',
        'Return a std::array by value',
      ],
      challenge: {
        starter: `#include <array>
#include <iostream>

// std::array<int, 4> tally(int n)


int main()
{
    int n {};
    std::cin >> n;

    // Call tally and print b0..b3
    
    return 0;
}
`,
        solution: `#include <array>
#include <iostream>

std::array<int, 4> tally(int n)
{
    std::array<int, 4> counts {};

    for (int i { 0 }; i < n; ++i)
    {
        int value {};
        std::cin >> value;

        if (value < 25)
            ++counts[0];
        else if (value < 50)
            ++counts[1];
        else if (value < 75)
            ++counts[2];
        else
            ++counts[3];
    }

    return counts;
}

int main()
{
    int n {};
    std::cin >> n;

    const std::array<int, 4> counts { tally(n) };

    for (std::size_t i { 0 }; i < counts.size(); ++i)
        std::cout << 'b' << i << '=' << counts[i] << '\\n';

    return 0;
}
`,
        tests: [
          {
            name: 'Mixed readings',
            stdin: '5\n10 30 80 60 99',
            expected: 'b0=1\nb1=1\nb2=1\nb3=2',
            match: 'lines',
          },
          { name: 'No readings', stdin: '0\n', expected: 'b0=0\nb1=0\nb2=0\nb3=0', match: 'lines' },
          {
            name: 'Boundaries',
            stdin: '4\n24 25 49 75',
            expected: 'b0=1\nb1=2\nb2=0\nb3=1',
            match: 'lines',
          },
          {
            name: 'Negative values',
            stdin: '2\n-100 0',
            expected: 'b0=2\nb1=0\nb2=0\nb3=0',
            match: 'lines',
          },
        ],
        sourceRules: [
          {
            description: 'returns a std::array of four ints',
            pattern: 'std\\s*::\\s*array\\s*<\\s*int\\s*,\\s*4\\s*>\\s+tally',
            mustMatch: true,
            violationMessage: 'Declare `std::array<int, 4> tally(int n)`.',
          },
          {
            description: 'value-initializes the counts',
            pattern: 'std\\s*::\\s*array\\s*<\\s*int\\s*,\\s*4\\s*>\\s+\\w+\\s*\\{\\s*\\}',
            mustMatch: true,
            violationMessage:
              'Value-initialize the array with `std::array<int, 4> counts {};` so every count starts at 0.',
          },
        ],
        hints: [
          'An empty brace initializer zeroes every element — do not rely on it being zero otherwise.',
          'Chain the comparisons: once you know the value is not < 25, testing < 50 means "25 to 49".',
          '`counts.size()` is 4 and known at compile time.',
        ],
      },
    },
    {
      id: 'z17-m3',
      title: 'C-style Arrays and Decay',
      lesson: '17.7 / 17.8 — C-style arrays and array decay',
      kind: 'concept',
      xp: 65,
      tagline: 'The old way, and why it bites.',
      briefing: `C-style arrays are built into the language:

\`\`\`cpp
int readings[5] { 10, 20, 30, 40, 50 };
int zeros[5] {};                 // all 0
int deduced[] { 1, 2, 3 };       // length 3 deduced
\`\`\`

Indexing looks the same, and is just as unchecked.

### Decay — the central problem

In almost any expression, an array **decays** to a pointer to its first element:

\`\`\`cpp
int readings[5] {};
int* p { readings };             // no & needed — decay
std::cout << *readings;          // the first element
\`\`\`

The length is lost in the conversion. So when you pass an array to a function:

\`\`\`cpp
void process(int readings[5]);   // the 5 is a LIE — ignored by the compiler
void process(int* readings);     // what it actually means
\`\`\`

Inside, \`sizeof(readings)\` is the size of a *pointer*, not of the array. The length must be passed separately:

\`\`\`cpp
void process(const int* readings, std::size_t length);
\`\`\`

This is why almost every buffer-overrun bug in C and C++ history exists.

\`std::array\` and \`std::vector\` do not decay; they carry their length with them.

### Pointer arithmetic

Adding to a pointer moves it by whole elements, not bytes:

\`\`\`cpp
int* p { readings };
*(p + 2)        // readings[2]
p[2]            // identical — subscript IS pointer arithmetic
++p;            // now points at readings[1]
\`\`\`

\`readings[i]\` is defined as \`*(readings + i)\`. (Which is why the notorious \`2[readings]\` also compiles.)

### Getting the length

\`\`\`cpp
std::size(readings)              // C++17, on an actual array — not a pointer
sizeof(readings) / sizeof(readings[0])    // the old idiom; breaks after decay
\`\`\`

### Guidance

**Prefer \`std::array\` or \`std::vector\`.** Learn C-style arrays because you will read them — in C APIs, in older code, and in string literals, which *are* C-style arrays of \`const char\`.`,
      objectives: [
        'Explain array decay and its consequences',
        'Read pointer arithmetic as indexing',
      ],
      questions: [
        {
          id: 'z17-m3-q1',
          kind: 'choice',
          prompt: 'What does `sizeof(readings)` give inside `void f(int readings[5])`?',
          options: [
            '20 — five ints',
            'The size of a pointer (typically 4 or 8), because the parameter decayed',
            '5',
            'A compile error',
          ],
          answerIndex: 1,
          explanation:
            'The declared bound in a parameter is ignored; the parameter is really `int*`. The length must travel as a separate argument.',
        },
        {
          id: 'z17-m3-q2',
          kind: 'choice',
          prompt: 'Given `int* p { readings };`, what is `*(p + 3)`?',
          options: ['readings[3]', 'The byte 3 positions along', 'readings[0] + 3', 'Undefined'],
          answerIndex: 0,
          explanation:
            'Pointer arithmetic counts elements, not bytes. `p[3]` is literally defined as `*(p + 3)`.',
        },
        {
          id: 'z17-m3-q3',
          kind: 'choice',
          prompt: 'Why do `std::array` and `std::vector` avoid the decay problem?',
          options: [
            'They are allocated on the heap',
            'They are objects that carry their length, and pass as objects (by reference) rather than converting to a bare pointer',
            'They use exceptions',
            'They are checked at compile time',
          ],
          answerIndex: 1,
          explanation:
            'Passing `const std::vector<int>&` keeps `size()` available inside the function. Nothing is silently reduced to a pointer.',
        },
      ],
    },
    {
      id: 'z17-m4',
      title: 'Pointers Through an Array',
      lesson: '17.9 — Pointer arithmetic and traversal',
      kind: 'code',
      xp: 115,
      tagline: 'Walk the lattice by address.',
      briefing: `A function taking a C-style array must take the length too:

\`\`\`cpp
int total(const int* values, std::size_t length)
{
    int sum { 0 };
    for (std::size_t i { 0 }; i < length; ++i)
        sum += values[i];
    return sum;
}
\`\`\`

Or by pointer traversal, the way the standard algorithms do it:

\`\`\`cpp
int total(const int* begin, const int* end)
{
    int sum { 0 };
    for (const int* p { begin }; p != end; ++p)
        sum += *p;
    return sum;
}

total(values, values + length);     // one past the last element
\`\`\`

The **one-past-the-end** pointer is legal to form and compare, but **never to dereference**. This half-open \`[begin, end)\` convention is the foundation of every iterator in the standard library.

### Your mission

Write both:

- \`int total(const int* values, std::size_t length)\` — using indexing
- \`const int* findFirst(const int* begin, const int* end, int target)\` — pointer traversal, returning
  \`end\` when the target is not found (exactly the convention \`std::find\` uses)

\`main\` reads \`n\` (at most 32) into a C-style \`int values[32]\`, then a target, and prints:

\`\`\`text
Input:
5
4 9 2 9 1
9

Output:
total=25
index=1
\`\`\`

When the target is absent, print \`index=-1\`. Compute the index by subtracting \`values\` from the
returned pointer — pointer subtraction yields the distance in elements.`,
      objectives: [
        'Pass a C-style array with an explicit length',
        'Traverse with pointers using the half-open range convention',
      ],
      challenge: {
        starter: `#include <iostream>

// int total(const int* values, std::size_t length)

// const int* findFirst(const int* begin, const int* end, int target)


int main()
{
    int n {};
    std::cin >> n;

    int values[32] {};
    for (int i { 0 }; i < n; ++i)
        std::cin >> values[i];

    int target {};
    std::cin >> target;

    // Print total= and index=
    
    return 0;
}
`,
        solution: `#include <iostream>

int total(const int* values, std::size_t length)
{
    int sum { 0 };

    for (std::size_t i { 0 }; i < length; ++i)
        sum += values[i];

    return sum;
}

const int* findFirst(const int* begin, const int* end, int target)
{
    for (const int* p { begin }; p != end; ++p)
    {
        if (*p == target)
            return p;
    }

    return end;
}

int main()
{
    int n {};
    std::cin >> n;

    int values[32] {};
    for (int i { 0 }; i < n; ++i)
        std::cin >> values[i];

    int target {};
    std::cin >> target;

    const std::size_t length { static_cast<std::size_t>(n) };

    std::cout << "total=" << total(values, length) << '\\n';

    const int* found { findFirst(values, values + length, target) };

    if (found == values + length)
        std::cout << "index=-1" << '\\n';
    else
        std::cout << "index=" << (found - values) << '\\n';

    return 0;
}
`,
        tests: [
          { name: 'Found at index 1', stdin: '5\n4 9 2 9 1\n9', expected: 'total=25\nindex=1', match: 'lines' },
          { name: 'Not found', stdin: '3\n1 2 3\n7', expected: 'total=6\nindex=-1', match: 'lines' },
          { name: 'Empty array', stdin: '0\n5', expected: 'total=0\nindex=-1', match: 'lines' },
          { name: 'Found at index 0', stdin: '2\n8 8\n8', expected: 'total=16\nindex=0', match: 'lines' },
        ],
        sourceRules: [
          {
            description: 'uses pointer traversal',
            pattern: 'const\\s+int\\s*\\*\\s*\\w+\\s*\\{\\s*begin\\s*\\}',
            mustMatch: true,
            violationMessage:
              'Traverse with a pointer: `for (const int* p { begin }; p != end; ++p)`.',
          },
          {
            description: 'returns end when not found',
            pattern: 'return\\s+end\\s*;',
            mustMatch: true,
            violationMessage:
              'Return `end` for "not found" — that is the convention the standard algorithms use.',
          },
        ],
        hints: [
          'Compare pointers with `!=`, not `<`, when walking a range.',
          'Never dereference `end` — it is one past the last element.',
          '`found - values` is pointer subtraction and gives the index directly.',
        ],
      },
    },
    {
      id: 'z17-m5',
      title: 'C-style Strings',
      lesson: '17.10 — C-style strings',
      kind: 'concept',
      xp: 60,
      tagline: 'Arrays of char with a terminator.',
      briefing: `A **C-style string** is a C-style array of \`char\` ending in a null character \`'\\0'\`:

\`\`\`cpp
char name[] { "Nova" };     // 5 chars: 'N','o','v','a','\\0'
const char* label { "Bay 7" };   // points to a string literal
\`\`\`

The terminator is why \`"Nova"\` occupies 5 bytes, and why every C string function must walk the whole string to find its length — there is no stored size.

### String literals

A string literal is an array of \`const char\` with **static duration**: it exists for the whole program, so returning a pointer to one is safe (unlike returning a pointer to a local array).

Attempting to modify one is undefined behaviour:

\`\`\`cpp
char* p { "hello" };   // ill-formed in C++11 and later
p[0] = 'H';            // would be UB anyway
\`\`\`

Use \`const char*\`.

### The classic hazards

\`\`\`cpp
std::strlen(s)            // walks until '\\0' — O(length)
std::strcpy(dst, src)     // NO bounds check — the canonical buffer overflow
s1 == s2                  // compares POINTERS, not characters
std::strcmp(s1, s2) == 0  // compares characters
\`\`\`

Forgetting the terminator means every function reads off the end of your buffer until it finds a zero byte somewhere in memory.

### What to use instead

- \`std::string\` — owns and manages its characters, knows its length, compares with \`==\`.
- \`std::string_view\` — a non-owning view of characters, with a length; the right parameter type for read-only text.

\`\`\`cpp
void greet(std::string_view name);   // accepts literals, std::string, char arrays
\`\`\`

Learn C strings to read C APIs and to understand why \`std::string\` exists — then use \`std::string\`.`,
      objectives: [
        'Explain null termination and its costs',
        'Know why `==` on C strings is wrong',
      ],
      questions: [
        {
          id: 'z17-m5-q1',
          kind: 'choice',
          prompt: 'How many bytes does `char name[] { "Nova" };` occupy?',
          options: ['4', '5', '8', 'Implementation-defined'],
          answerIndex: 1,
          explanation: 'Four characters plus the null terminator.',
        },
        {
          id: 'z17-m5-q2',
          kind: 'choice',
          prompt: 'What does `s1 == s2` compare when both are `const char*`?',
          options: [
            'The characters',
            'The pointer addresses',
            'The lengths',
            'It does not compile',
          ],
          answerIndex: 1,
          explanation:
            'They are pointers, so it is an address comparison. Use `std::strcmp` — or better, `std::string`/`std::string_view`, where `==` compares content.',
        },
        {
          id: 'z17-m5-q3',
          kind: 'choice',
          prompt: 'Why is `std::strlen` O(n)?',
          options: [
            'It allocates memory',
            'There is no stored length — it must scan for the null terminator',
            'It compares against every character',
            'It is actually O(1)',
          ],
          answerIndex: 1,
          explanation:
            '`std::string::size()` is O(1) precisely because the length is stored alongside the data.',
        },
      ],
    },
    {
      id: 'z17-m6',
      title: 'Two-Dimensional Arrays',
      lesson: '17.12 — Multidimensional arrays',
      kind: 'code',
      xp: 120,
      tagline: 'A grid of cells.',
      briefing: `\`\`\`cpp
int grid[3][4] {};                 // 3 rows of 4 columns, all zero

int table[2][3] {
    { 1, 2, 3 },
    { 4, 5, 6 },
};

grid[1][2] = 9;                    // row 1, column 2
\`\`\`

The memory is **row-major**: all of row 0, then all of row 1. Iterating rows in the outer loop and columns in the inner one walks memory in order, which is markedly faster on large grids than the other way round.

### With std::array

\`\`\`cpp
std::array<std::array<int, 4>, 3> grid {};
grid[1][2] = 9;
\`\`\`

Verbose, but it carries its dimensions and does not decay.

### Traversal

\`\`\`cpp
for (std::size_t row { 0 }; row < rows; ++row)
{
    for (std::size_t col { 0 }; col < cols; ++col)
        std::cout << grid[row][col] << ' ';
    std::cout << '\\n';
}
\`\`\`

### Your mission

Read \`rows\` and \`cols\` (each at most 8), then \`rows * cols\` integers into
\`std::array<std::array<int, 8>, 8> grid {};\`.

Then print:

1. Each row's sum, one per line, as \`row<i>=<sum>\`
2. \`total=<grand total>\`
3. \`peak=<r>,<c>\` — the row and column of the largest value, scanning row by row, left to right
   (the first maximum wins). For an empty grid print \`peak=none\`.

\`\`\`text
Input:
2 3
1 2 3
4 9 6

Output:
row0=6
row1=19
total=25
peak=1,1
\`\`\``,
      objectives: [
        'Declare and traverse a two-dimensional array',
        'Track a position, not just a value, while scanning',
      ],
      challenge: {
        starter: `#include <array>
#include <iostream>

int main()
{
    int rows {};
    int cols {};
    std::cin >> rows >> cols;

    // Declare an 8x8 grid, read the values, then report the row sums,
    // the total, and the peak position.
    
    return 0;
}
`,
        solution: `#include <array>
#include <iostream>

int main()
{
    int rows {};
    int cols {};
    std::cin >> rows >> cols;

    std::array<std::array<int, 8>, 8> grid {};

    for (int r { 0 }; r < rows; ++r)
    {
        for (int c { 0 }; c < cols; ++c)
            std::cin >> grid[static_cast<std::size_t>(r)][static_cast<std::size_t>(c)];
    }

    int total { 0 };
    bool havePeak { false };
    int peakValue { 0 };
    int peakRow { 0 };
    int peakCol { 0 };

    for (int r { 0 }; r < rows; ++r)
    {
        int rowSum { 0 };

        for (int c { 0 }; c < cols; ++c)
        {
            const int value { grid[static_cast<std::size_t>(r)][static_cast<std::size_t>(c)] };
            rowSum += value;

            if (!havePeak || value > peakValue)
            {
                havePeak = true;
                peakValue = value;
                peakRow = r;
                peakCol = c;
            }
        }

        std::cout << "row" << r << '=' << rowSum << '\\n';
        total += rowSum;
    }

    std::cout << "total=" << total << '\\n';

    if (havePeak)
        std::cout << "peak=" << peakRow << ',' << peakCol << '\\n';
    else
        std::cout << "peak=none" << '\\n';

    return 0;
}
`,
        tests: [
          {
            name: 'Two by three',
            stdin: '2 3\n1 2 3\n4 9 6',
            expected: 'row0=6\nrow1=19\ntotal=25\npeak=1,1',
            match: 'lines',
          },
          { name: 'Empty grid', stdin: '0 0\n', expected: 'total=0\npeak=none', match: 'lines' },
          {
            name: 'Single cell',
            stdin: '1 1\n7',
            expected: 'row0=7\ntotal=7\npeak=0,0',
            match: 'lines',
          },
          {
            name: 'First maximum wins',
            stdin: '2 2\n5 5\n5 1',
            expected: 'row0=10\nrow1=6\ntotal=16\npeak=0,0',
            match: 'lines',
          },
          {
            name: 'All negative',
            stdin: '1 3\n-4 -9 -2',
            expected: 'row0=-15\ntotal=-15\npeak=0,2',
            match: 'lines',
          },
        ],
        sourceRules: [
          {
            description: 'uses a nested array',
            pattern: 'std\\s*::\\s*array\\s*<\\s*std\\s*::\\s*array',
            mustMatch: true,
            violationMessage: 'Store the grid in a `std::array<std::array<int, 8>, 8>`.',
          },
        ],
        hints: [
          'Row-major traversal: rows in the outer loop, columns in the inner one.',
          'Use strict `>` against the current peak so the first maximum is kept.',
          'A `havePeak` flag handles the empty grid and all-negative data in one stroke.',
        ],
      },
    },
  ],
};
