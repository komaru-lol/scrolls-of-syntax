import type { Zone } from '../types';

export const zone18: Zone = {
  id: 'zone-18',
  chapter: 'Chapter 18',
  chapterTitle: 'Iterators and Algorithms',
  codename: 'The Algorithm Spire',
  summary:
    'Iterators, half-open ranges, std::find, std::sort with custom comparators, std::count_if, std::for_each, lambdas, and std::string.',
  story:
    'At the top of the Spire, ARCHON kept no loops at all — only named operations. Sort. Find. Count. Transform. Each one a sentence rather than a paragraph.',
  badge: {
    id: 'badge-spire-adept',
    name: 'Spire Adept',
    glyph: '∴',
    description: 'Replaced hand-written loops with standard algorithms.',
  },
  crystals: 45,
  missions: [
    {
      id: 'z18-m1',
      title: 'Iterators',
      lesson: '18.1 / 18.2 — Introduction to iterators',
      kind: 'concept',
      xp: 60,
      tagline: 'A uniform way to point into a container.',
      briefing: `An **iterator** is an object that identifies a position in a sequence and knows how to advance. It generalises the pointer-into-an-array idea to every container.

\`\`\`cpp
std::vector<int> values { 10, 20, 30 };

auto it { values.begin() };     // points at the first element
std::cout << *it;               // 10 — dereference like a pointer
++it;                           // advance
std::cout << *it;               // 20
\`\`\`

### begin and end

\`\`\`cpp
values.begin()    // first element
values.end()      // ONE PAST the last element
values.cbegin()   // const iterator — read-only
\`\`\`

\`end()\` is a sentinel, not an element. Dereferencing it is undefined behaviour. This is the same **half-open range** \`[begin, end)\` you met with pointers, and it is why:

- An empty container satisfies \`begin() == end()\`.
- The number of elements is \`end() - begin()\`.
- Loops read \`it != end()\`.

\`\`\`cpp
for (auto it { values.begin() }; it != values.end(); ++it)
    std::cout << *it << ' ';
\`\`\`

A range-based for loop is exactly this, written by the compiler.

### Why it matters

Every standard algorithm works on iterators rather than on containers, so \`std::find\` works unchanged on a vector, an array, a C array or a list. The container supplies iterators; the algorithm knows nothing else about it.

### Invalidation, again

Operations that resize a vector invalidate its iterators — same reason as before: the elements may move.

\`\`\`cpp
for (auto it { v.begin() }; it != v.end(); ++it)
{
    if (*it == 0)
        v.push_back(1);      // UB: 'it' and 'v.end()' may now be garbage
}
\`\`\`

Never modify a container's size while iterating it.`,
      objectives: [
        'Use begin/end iterators',
        'Explain the half-open range convention',
      ],
      questions: [
        {
          id: 'z18-m1-q1',
          kind: 'choice',
          prompt: 'What does `values.end()` refer to?',
          options: [
            'The last element',
            'One position past the last element — a sentinel that must not be dereferenced',
            'The container itself',
            'nullptr',
          ],
          answerIndex: 1,
          explanation:
            'The half-open convention makes the empty case (`begin() == end()`) and the element count (`end() - begin()`) fall out naturally.',
        },
        {
          id: 'z18-m1-q2',
          kind: 'choice',
          prompt: 'Why do standard algorithms take iterators instead of containers?',
          options: [
            'Iterators are faster',
            'So one algorithm works with any sequence that can supply iterators, and with sub-ranges',
            'Because containers cannot be passed by reference',
            'To avoid templates',
          ],
          answerIndex: 1,
          explanation:
            'The same `std::sort` sorts a vector, an array or part of either. It is the decoupling that makes the library small.',
        },
        {
          id: 'z18-m1-q3',
          kind: 'choice',
          prompt: 'What is wrong with calling `v.push_back(x)` inside a loop over `v`\'s iterators?',
          options: [
            'Nothing',
            'push_back may reallocate, invalidating the loop\'s iterators and end()',
            'push_back cannot be called on a non-const vector',
            'It only breaks for vectors of class types',
          ],
          answerIndex: 1,
          explanation:
            'Resizing may move the elements. Collect what you want to add and append after the loop, or index with care.',
        },
      ],
    },
    {
      id: 'z18-m2',
      title: 'std::find and std::count',
      lesson: '18.3 — Introduction to standard library algorithms',
      kind: 'code',
      xp: 105,
      tagline: 'Say what you want, not how to loop.',
      briefing: `\`<algorithm>\` contains dozens of named operations. Using them makes code shorter *and* clearer, because the name states the intent.

\`\`\`cpp
#include <algorithm>

auto it { std::find(values.begin(), values.end(), 42) };

if (it == values.end())
    std::cout << "not found";
else
    std::cout << "at index " << (it - values.begin());
\`\`\`

\`std::find\` returns \`end()\` when there is no match — the convention you implemented by hand in the Lattice.

### The family

\`\`\`cpp
std::count(begin, end, value)                 // how many equal to value
std::count_if(begin, end, predicate)          // how many satisfy a condition
std::find_if(begin, end, predicate)           // first satisfying element
std::all_of / std::any_of / std::none_of      // boolean queries
std::min_element / std::max_element           // iterator to the smallest/largest
std::reverse(begin, end)
std::accumulate(begin, end, 0)                // <numeric>, not <algorithm>
\`\`\`

### Predicates

A **predicate** is anything callable returning \`bool\`. The usual form is a **lambda**:

\`\`\`cpp
int big { std::count_if(values.begin(), values.end(),
                        [](int v) { return v > 50; }) };
\`\`\`

Read \`[](int v) { … }\` as "an unnamed function taking an int". The \`[]\` is the capture list — empty here, meaning it uses nothing from the surrounding scope. Capture by value with \`[threshold]\`:

\`\`\`cpp
int threshold { 50 };
std::count_if(v.begin(), v.end(), [threshold](int x) { return x > threshold; });
\`\`\`

### Your mission

Read \`n\`, then \`n\` integers into a vector, then a target and a threshold. Print:

\`\`\`text
Input:
5
4 9 2 9 1
9
3

Output:
index=1
count=2
above=3
\`\`\`

- \`index\` — the index of the first occurrence of the target via \`std::find\`, or \`-1\`
- \`count\` — how many equal the target, via \`std::count\`
- \`above\` — how many are strictly greater than the threshold, via \`std::count_if\` with a lambda`,
      objectives: [
        'Use std::find, std::count and std::count_if',
        'Write a lambda predicate with a capture',
      ],
      challenge: {
        starter: `#include <algorithm>
#include <iostream>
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

    int target {};
    int threshold {};
    std::cin >> target >> threshold;

    // index=, count=, above=
    
    return 0;
}
`,
        solution: `#include <algorithm>
#include <iostream>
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

    int target {};
    int threshold {};
    std::cin >> target >> threshold;

    const auto found { std::find(values.begin(), values.end(), target) };

    if (found == values.end())
        std::cout << "index=-1" << '\\n';
    else
        std::cout << "index=" << (found - values.begin()) << '\\n';

    std::cout << "count=" << std::count(values.begin(), values.end(), target) << '\\n';

    const auto above { std::count_if(values.begin(), values.end(),
                                     [threshold](int value) { return value > threshold; }) };

    std::cout << "above=" << above << '\\n';

    return 0;
}
`,
        tests: [
          {
            name: 'Found twice',
            stdin: '5\n4 9 2 9 1\n9\n3',
            expected: 'index=1\ncount=2\nabove=3',
            match: 'lines',
          },
          { name: 'Not found', stdin: '3\n1 2 3\n7\n0', expected: 'index=-1\ncount=0\nabove=3', match: 'lines' },
          { name: 'Empty vector', stdin: '0\n5\n5', expected: 'index=-1\ncount=0\nabove=0', match: 'lines' },
          {
            name: 'Threshold excludes equals',
            stdin: '4\n5 5 6 4\n5\n5',
            expected: 'index=0\ncount=2\nabove=1',
            match: 'lines',
          },
        ],
        sourceRules: [
          {
            description: 'uses std::find',
            pattern: 'std\\s*::\\s*find\\s*\\(',
            mustMatch: true,
            violationMessage: 'Locate the target with `std::find`, not a hand-written loop.',
          },
          {
            description: 'uses std::count_if with a lambda',
            pattern: 'std\\s*::\\s*count_if\\s*\\([^;]*\\[',
            mustMatch: true,
            violationMessage: 'Count the values above the threshold with `std::count_if` and a lambda predicate.',
          },
        ],
        hints: [
          'Compare the result of `std::find` against `values.end()` before using it.',
          '`found - values.begin()` gives the index.',
          'Capture the threshold by value: `[threshold](int value) { return value > threshold; }`.',
        ],
      },
    },
    {
      id: 'z18-m3',
      title: 'Sorting',
      lesson: '18.4 — std::sort and custom comparators',
      kind: 'code',
      xp: 115,
      tagline: 'Order on demand.',
      briefing: `\`\`\`cpp
std::sort(values.begin(), values.end());                    // ascending
std::sort(values.begin(), values.end(), std::greater{});    // descending
\`\`\`

\`std::sort\` is O(n log n) and sorts **in place**, so it needs a non-const container.

### Custom comparators

A comparator takes two elements and returns \`true\` when the first must come **before** the second:

\`\`\`cpp
std::sort(crates.begin(), crates.end(),
          [](const Crate& a, const Crate& b) { return a.mass > b.mass; });  // heaviest first
\`\`\`

Rules that matter:

- It must be a **strict weak ordering**: in particular \`compare(a, a)\` must be \`false\`. Writing \`>=\` instead of \`>\` breaks this, and \`std::sort\` may then run off the end of the container — a crash, not a wrong answer.
- Equal elements may end up in either order. Use \`std::stable_sort\` when the original order of equals must be preserved.

### Tie-breaking

Compare the next field when the first is equal:

\`\`\`cpp
[](const Crate& a, const Crate& b)
{
    if (a.mass != b.mass)
        return a.mass > b.mass;      // heaviest first
    return a.id < b.id;              // then lowest id first
}
\`\`\`

### Your mission

Define \`struct Crate { int id {}; int mass {}; };\`.

Read \`n\`, then \`n\` pairs of \`id mass\`. Sort heaviest first, breaking ties by **lower id first**, and print
each crate as \`<id>:<mass>\` on its own line.

\`\`\`text
Input:
4
3 50
1 70
4 50
2 70

Output:
1:70
2:70
3:50
4:50
\`\`\``,
      objectives: [
        'Sort with a custom comparator lambda',
        'Implement a tie-break correctly',
      ],
      challenge: {
        starter: `#include <algorithm>
#include <iostream>
#include <vector>

struct Crate
{
    int id {};
    int mass {};
};

int main()
{
    int n {};
    std::cin >> n;

    std::vector<Crate> crates {};

    // Read, sort heaviest first (ties: lower id first), print <id>:<mass>
    
    return 0;
}
`,
        solution: `#include <algorithm>
#include <iostream>
#include <vector>

struct Crate
{
    int id {};
    int mass {};
};

int main()
{
    int n {};
    std::cin >> n;

    std::vector<Crate> crates {};

    for (int i { 0 }; i < n; ++i)
    {
        int id {};
        int mass {};
        std::cin >> id >> mass;
        crates.push_back(Crate { id, mass });
    }

    std::sort(crates.begin(), crates.end(),
              [](const Crate& a, const Crate& b)
              {
                  if (a.mass != b.mass)
                      return a.mass > b.mass;
                  return a.id < b.id;
              });

    for (const Crate& crate : crates)
        std::cout << crate.id << ':' << crate.mass << '\\n';

    return 0;
}
`,
        tests: [
          {
            name: 'Ties broken by id',
            stdin: '4\n3 50\n1 70\n4 50\n2 70',
            expected: '1:70\n2:70\n3:50\n4:50',
            match: 'lines',
          },
          { name: 'No crates', stdin: '0\n', expected: '', match: 'lines' },
          { name: 'Single crate', stdin: '1\n9 5', expected: '9:5', match: 'lines' },
          {
            name: 'Already descending',
            stdin: '3\n1 30\n2 20\n3 10',
            expected: '1:30\n2:20\n3:10',
            match: 'lines',
          },
          {
            name: 'All equal mass',
            stdin: '3\n7 5\n2 5\n9 5',
            expected: '2:5\n7:5\n9:5',
            match: 'lines',
          },
        ],
        sourceRules: [
          {
            description: 'uses std::sort',
            pattern: 'std\\s*::\\s*sort\\s*\\(',
            mustMatch: true,
            violationMessage: 'Order the crates with `std::sort` and a comparator, not a hand-written sort.',
          },
          {
            description: 'comparator takes const references',
            pattern: 'const\\s+Crate\\s*&\\s*\\w+\\s*,\\s*const\\s+Crate\\s*&',
            mustMatch: true,
            violationMessage:
              'The comparator should take `const Crate&` parameters so elements are not copied on every comparison.',
          },
        ],
        hints: [
          'The comparator returns true when its first argument must come first.',
          'Heaviest first is `a.mass > b.mass`; use strict `>`, never `>=`.',
          'Only break the tie when the masses are equal — check `a.mass != b.mass` first.',
        ],
      },
    },
    {
      id: 'z18-m4',
      title: 'Lambdas and Transformation',
      lesson: '18.5 — Lambdas, std::transform and std::accumulate',
      kind: 'code',
      xp: 120,
      tagline: 'Map and reduce, the standard way.',
      briefing: `### Transform

\`\`\`cpp
#include <algorithm>

std::vector<int> doubled(values.size());
std::transform(values.begin(), values.end(), doubled.begin(),
               [](int v) { return v * 2; });
\`\`\`

The third argument is where the output starts, so the destination must already be large enough — hence constructing \`doubled\` with the right size. Transforming in place is allowed: pass \`values.begin()\` as the destination.

### Accumulate

\`\`\`cpp
#include <numeric>

int sum { std::accumulate(values.begin(), values.end(), 0) };
\`\`\`

The third argument is the starting value, and **its type determines the accumulator's type** — a classic bug source:

\`\`\`cpp
std::accumulate(prices.begin(), prices.end(), 0);     // int accumulator — truncates doubles!
std::accumulate(prices.begin(), prices.end(), 0.0);   // correct
\`\`\`

A custom operation makes it a general fold:

\`\`\`cpp
int product { std::accumulate(values.begin(), values.end(), 1,
                              [](int acc, int v) { return acc * v; }) };
\`\`\`

### Capture lists

\`\`\`cpp
[]           // capture nothing
[x]          // x by value (a copy, fixed at creation)
[&x]         // x by reference — beware lifetimes
[=] / [&]    // everything used, by value / by reference
[x, &y]      // mixed
\`\`\`

Prefer naming exactly what you capture. A lambda that captures by reference and outlives the referenced object is a dangling-reference bug.

### Your mission

Read \`n\`, then \`n\` integers, then a factor. Then:

1. Use \`std::transform\` to scale every value by the factor, **in place**.
2. Print the scaled values space-separated on one line (empty line for no values).
3. Print \`sum=<total>\` using \`std::accumulate\`.
4. Print \`max=<largest>\` using \`std::max_element\`, or \`max=none\` when empty.

\`\`\`text
Input:
4
1 2 3 4
3

Output:
3 6 9 12
sum=30
max=12
\`\`\``,
      objectives: [
        'Transform a range in place with a lambda',
        'Fold a range with std::accumulate',
      ],
      challenge: {
        starter: `#include <algorithm>
#include <iostream>
#include <numeric>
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

    int factor {};
    std::cin >> factor;

    // transform in place, print the values, sum= and max=
    
    return 0;
}
`,
        solution: `#include <algorithm>
#include <iostream>
#include <numeric>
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

    int factor {};
    std::cin >> factor;

    std::transform(values.begin(), values.end(), values.begin(),
                   [factor](int value) { return value * factor; });

    for (std::size_t i { 0 }; i < values.size(); ++i)
    {
        if (i > 0)
            std::cout << ' ';
        std::cout << values[i];
    }
    std::cout << '\\n';

    std::cout << "sum=" << std::accumulate(values.begin(), values.end(), 0) << '\\n';

    const auto largest { std::max_element(values.begin(), values.end()) };

    if (largest == values.end())
        std::cout << "max=none" << '\\n';
    else
        std::cout << "max=" << *largest << '\\n';

    return 0;
}
`,
        tests: [
          { name: 'Scale by three', stdin: '4\n1 2 3 4\n3', expected: '3 6 9 12\nsum=30\nmax=12', match: 'lines' },
          { name: 'Empty input', stdin: '0\n5', expected: '\nsum=0\nmax=none', match: 'lines' },
          {
            name: 'Zero factor',
            stdin: '3\n4 5 6\n0',
            expected: '0 0 0\nsum=0\nmax=0',
            match: 'lines',
          },
          {
            name: 'Negative factor',
            stdin: '3\n1 2 3\n-2',
            expected: '-2 -4 -6\nsum=-12\nmax=-2',
            match: 'lines',
          },
        ],
        sourceRules: [
          {
            description: 'uses std::transform',
            pattern: 'std\\s*::\\s*transform\\s*\\(',
            mustMatch: true,
            violationMessage: 'Scale the values with `std::transform` and a lambda.',
          },
          {
            description: 'uses std::accumulate',
            pattern: 'std\\s*::\\s*accumulate\\s*\\(',
            mustMatch: true,
            violationMessage: 'Sum the values with `std::accumulate` from `<numeric>`.',
          },
          {
            description: 'captures the factor',
            pattern: '\\[\\s*factor\\s*\\]',
            mustMatch: true,
            violationMessage:
              'Capture the factor explicitly: `[factor](int value) { return value * factor; }`.',
          },
        ],
        hints: [
          'Pass `values.begin()` as the destination to transform in place.',
          '`std::max_element` returns an iterator — compare it with `end()` before dereferencing.',
          'The empty case still prints an (empty) line before `sum=0`.',
        ],
      },
    },
    {
      id: 'z18-m5',
      title: 'std::string and Text',
      lesson: '18.6 — std::string and string algorithms',
      kind: 'code',
      xp: 120,
      tagline: 'Text is a container too.',
      briefing: `\`std::string\` is, for most purposes, a \`std::vector<char>\` with text-specific extras:

\`\`\`cpp
#include <string>

std::string name { "Nova" };

name.size() / name.length()     // the same thing
name[0]                          // 'N'
name += " Prime";                // append
name.substr(0, 4)                // "Nova"
name.find("Pri")                 // index, or std::string::npos
name.empty()
\`\`\`

It owns its characters, knows its length in O(1), and compares by content:

\`\`\`cpp
if (name == "Nova")              // compares characters, unlike const char*
\`\`\`

### Reading text

\`\`\`cpp
std::string word {};
std::cin >> word;                // one whitespace-delimited word

std::string line {};
std::getline(std::cin, line);    // a whole line, newline consumed and discarded
\`\`\`

Mixing them trips everyone once: after \`std::cin >> n\`, the newline is still in the buffer, so the next \`std::getline\` returns an empty string. Clear it first:

\`\`\`cpp
std::cin >> n;
std::cin.ignore(std::numeric_limits<std::streamsize>::max(), '\\n');
std::getline(std::cin, line);
\`\`\`

### Strings work with algorithms

\`\`\`cpp
std::reverse(s.begin(), s.end());
std::sort(s.begin(), s.end());
int vowels { std::count_if(s.begin(), s.end(),
                           [](char c) { return std::string_view{"aeiou"}.find(c) != std::string_view::npos; }) };
\`\`\`

### Your mission

Read \`n\`, then \`n\` whitespace-separated words into a \`std::vector<std::string>\`. Then print:

1. Each word reversed, one per line, using \`std::reverse\`
2. \`longest=<the longest word>\` — the **first** longest on a tie, or \`longest=none\` when empty

\`\`\`text
Input:
3
alpha be gamma

Output:
ahpla
eb
ammag
longest=alpha
\`\`\`

(The reported longest is the original word, not the reversed one — so reverse a copy, or reverse back.)`,
      objectives: [
        'Use std::string with standard algorithms',
        'Handle vectors of strings',
      ],
      challenge: {
        starter: `#include <algorithm>
#include <iostream>
#include <string>
#include <vector>

int main()
{
    int n {};
    std::cin >> n;

    std::vector<std::string> words {};

    // Read n words, print each reversed, then longest=
    
    return 0;
}
`,
        solution: `#include <algorithm>
#include <iostream>
#include <string>
#include <vector>

int main()
{
    int n {};
    std::cin >> n;

    std::vector<std::string> words {};

    for (int i { 0 }; i < n; ++i)
    {
        std::string word {};
        std::cin >> word;
        words.push_back(word);
    }

    for (const std::string& word : words)
    {
        std::string reversed { word };
        std::reverse(reversed.begin(), reversed.end());
        std::cout << reversed << '\\n';
    }

    if (words.empty())
    {
        std::cout << "longest=none" << '\\n';
        return 0;
    }

    const std::string* longest { &words[0] };

    for (const std::string& word : words)
    {
        if (word.size() > longest->size())
            longest = &word;
    }

    std::cout << "longest=" << *longest << '\\n';

    return 0;
}
`,
        tests: [
          {
            name: 'Three words',
            stdin: '3\nalpha be gamma',
            expected: 'ahpla\neb\nammag\nlongest=alpha',
            match: 'lines',
          },
          { name: 'No words', stdin: '0\n', expected: 'longest=none', match: 'lines' },
          { name: 'Single word', stdin: '1\nreactor', expected: 'rotcaer\nlongest=reactor', match: 'lines' },
          {
            name: 'First longest wins a tie',
            stdin: '3\nabc xyz hi',
            expected: 'cba\nzyx\nih\nlongest=abc',
            match: 'lines',
          },
        ],
        sourceRules: [
          {
            description: 'uses std::reverse',
            pattern: 'std\\s*::\\s*reverse\\s*\\(',
            mustMatch: true,
            violationMessage: 'Reverse each word with `std::reverse(word.begin(), word.end())`.',
          },
          {
            description: 'stores strings in a vector',
            pattern: 'std\\s*::\\s*vector\\s*<\\s*std\\s*::\\s*string\\s*>',
            mustMatch: true,
            violationMessage: 'Collect the words in a `std::vector<std::string>`.',
          },
        ],
        hints: [
          'Reverse a *copy* so the original word is still intact for the longest check.',
          'Strict `>` on `size()` keeps the first of equal-length words.',
          '`std::cin >> word` reads one whitespace-separated token.',
        ],
      },
    },
    {
      id: 'z18-m6',
      title: 'The Spire Trial',
      lesson: 'Chapter 18 summary and quiz',
      kind: 'code',
      xp: 140,
      tagline: 'A pipeline with no raw loops.',
      briefing: `### Your mission

Read \`n\`, then \`n\` integers, then a threshold. Build a report using standard algorithms throughout:

1. \`kept=<count>\` — how many values are strictly greater than the threshold (\`std::count_if\`)
2. The kept values, sorted **descending**, space-separated on one line
   (filter with \`std::copy_if\` into a new vector, then \`std::sort\`; print an empty line if none)
3. \`sum=<total of the kept values>\` (\`std::accumulate\`)
4. \`allpos=<yes|no>\` — whether every kept value is positive (\`std::all_of\`; an empty selection is \`yes\`,
   which is how \`all_of\` behaves and is the mathematically conventional answer)

\`\`\`text
Input:
6
5 -2 40 9 40 1
4

Output:
kept=4
40 40 9 5
sum=94
allpos=yes
\`\`\`

\`std::copy_if\` needs somewhere to write. The idiomatic destination for an unknown count is
\`std::back_inserter\`:

\`\`\`cpp
#include <iterator>

std::vector<int> kept {};
std::copy_if(values.begin(), values.end(), std::back_inserter(kept),
             [threshold](int v) { return v > threshold; });
\`\`\`

\`std::back_inserter\` returns an iterator whose assignment calls \`push_back\`, so the destination grows
as needed.`,
      objectives: [
        'Compose several standard algorithms into one pipeline',
        'Use std::back_inserter as an output iterator',
      ],
      challenge: {
        starter: `#include <algorithm>
#include <iostream>
#include <iterator>
#include <numeric>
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

    int threshold {};
    std::cin >> threshold;

    // kept=, the sorted values, sum=, allpos=
    
    return 0;
}
`,
        solution: `#include <algorithm>
#include <iostream>
#include <iterator>
#include <numeric>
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

    int threshold {};
    std::cin >> threshold;

    const auto keptCount { std::count_if(values.begin(), values.end(),
                                         [threshold](int value) { return value > threshold; }) };

    std::cout << "kept=" << keptCount << '\\n';

    std::vector<int> kept {};
    std::copy_if(values.begin(), values.end(), std::back_inserter(kept),
                 [threshold](int value) { return value > threshold; });

    std::sort(kept.begin(), kept.end(), [](int a, int b) { return a > b; });

    for (std::size_t i { 0 }; i < kept.size(); ++i)
    {
        if (i > 0)
            std::cout << ' ';
        std::cout << kept[i];
    }
    std::cout << '\\n';

    std::cout << "sum=" << std::accumulate(kept.begin(), kept.end(), 0) << '\\n';

    const bool allPositive { std::all_of(kept.begin(), kept.end(),
                                         [](int value) { return value > 0; }) };

    std::cout << "allpos=" << (allPositive ? "yes" : "no") << '\\n';

    return 0;
}
`,
        tests: [
          {
            name: 'Mixed readings',
            stdin: '6\n5 -2 40 9 40 1\n4',
            expected: 'kept=4\n40 40 9 5\nsum=94\nallpos=yes',
            match: 'lines',
          },
          { name: 'Nothing kept', stdin: '3\n1 2 3\n10', expected: 'kept=0\n\nsum=0\nallpos=yes', match: 'lines' },
          { name: 'Empty input', stdin: '0\n0', expected: 'kept=0\n\nsum=0\nallpos=yes', match: 'lines' },
          {
            name: 'Negative values kept',
            stdin: '3\n-5 -2 -9\n-6',
            expected: 'kept=2\n-2 -5\nsum=-7\nallpos=no',
            match: 'lines',
          },
        ],
        sourceRules: [
          {
            description: 'uses std::copy_if',
            pattern: 'std\\s*::\\s*copy_if\\s*\\(',
            mustMatch: true,
            violationMessage: 'Select the values with `std::copy_if`.',
          },
          {
            description: 'uses std::back_inserter',
            pattern: 'std\\s*::\\s*back_inserter\\s*\\(',
            mustMatch: true,
            violationMessage: 'Write into the result with `std::back_inserter(kept)`.',
          },
          {
            description: 'uses std::all_of',
            pattern: 'std\\s*::\\s*all_of\\s*\\(',
            mustMatch: true,
            violationMessage: 'Answer the positivity question with `std::all_of`.',
          },
        ],
        hints: [
          '`std::back_inserter` lives in `<iterator>`.',
          'Descending sort: the comparator is `[](int a, int b) { return a > b; }`.',
          '`std::all_of` on an empty range returns true — do not special-case it.',
        ],
      },
    },
  ],
};
