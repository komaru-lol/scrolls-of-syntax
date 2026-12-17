import type { Zone } from '../types';

export const zone13: Zone = {
  id: 'zone-13',
  chapter: 'Chapter 13',
  chapterTitle: 'Compound Types: Enums and Structs',
  codename: 'The Constructs Yard',
  summary:
    'Unscoped and scoped enumerations, structs, member selection, aggregate initialization, designated initializers, and passing structs around.',
  story:
    'In the Constructs Yard, ARCHON assembled simple values into shapes that mean something. A temperature is just a number; a Reading has a sensor, a value and a timestamp.',
  badge: {
    id: 'badge-constructor',
    name: 'Constructor',
    glyph: '⬡',
    description: 'Mastered enumerations and structs.',
  },
  crystals: 35,
  missions: [
    {
      id: 'z13-m1',
      title: 'Unscoped Enumerations',
      lesson: '13.2 / 13.3 — Unscoped enumerations',
      kind: 'concept',
      xp: 55,
      tagline: 'Name your states instead of numbering them.',
      briefing: `An **enumeration** is a type whose values are a fixed list of named constants.

\`\`\`cpp
enum SystemState
{
    offline,
    booting,
    online,
    faulted,
};

SystemState state { booting };
\`\`\`

The alternative — \`int state { 1 };\` — compiles just as well and tells the reader nothing, accepts 47 as happily as 1, and gives the compiler no way to help.

### The enumerators are integers

By default they number from 0 upward, and you can set them explicitly:

\`\`\`cpp
enum ErrorCode
{
    none = 0,
    warning = 10,
    critical = 20,
};
\`\`\`

An unscoped enumerator converts **implicitly** to \`int\`:

\`\`\`cpp
std::cout << online;             // prints 2, not "online"
int value { critical };          // fine, implicit
\`\`\`

### The two problems with unscoped enums

**1. The names leak into the surrounding scope:**

\`\`\`cpp
enum Colour { red, green, blue };
enum Fruit  { apple, banana, cherry, red };   // ERROR: 'red' already defined
\`\`\`

The conventional workaround is to wrap them in a namespace.

**2. They convert to \`int\` silently,** so unrelated enums compare equal to each other and to raw numbers.

Both are fixed by scoped enumerations — the next mission.

### Printing an enum

There is no built-in way to print the *name*. Write a function:

\`\`\`cpp
constexpr std::string_view toString(SystemState state)
{
    switch (state)
    {
    case offline: return "offline";
    case booting: return "booting";
    case online:  return "online";
    case faulted: return "faulted";
    }
    return "unknown";
}
\`\`\``,
      objectives: [
        'Declare an enumeration and use its enumerators',
        'Explain scope leakage and implicit int conversion',
      ],
      questions: [
        {
          id: 'z13-m1-q1',
          kind: 'choice',
          prompt: 'Given `enum State { offline, booting, online };`, what does `std::cout << online;` print?',
          options: ['online', '2', '3', 'A compile error'],
          answerIndex: 1,
          explanation:
            'Enumerators are named integers that start at 0, and an unscoped enumerator converts implicitly to `int`. Printing the *name* requires your own conversion function.',
        },
        {
          id: 'z13-m1-q2',
          kind: 'choice',
          prompt: 'Why does declaring `enum Colour { red };` and `enum Fruit { red };` in the same scope fail?',
          options: [
            'Enums must have unique names',
            'Unscoped enumerators are placed in the surrounding scope, so `red` collides',
            'Colour and Fruit have the same underlying type',
            'It does not fail',
          ],
          answerIndex: 1,
          explanation:
            'The *enumerators*, not just the enum type, land in the enclosing scope. This leakage is the main reason `enum class` exists.',
        },
        {
          id: 'z13-m1-q3',
          kind: 'choice',
          prompt: 'What value does `warning` have in `enum E { none = 0, warning = 10, critical };`?',
          options: ['1', '10', '11', 'Unspecified'],
          answerIndex: 1,
          explanation:
            'Explicitly set to 10. Note that `critical` then becomes 11 — numbering continues from the last value given.',
        },
      ],
    },
    {
      id: 'z13-m2',
      title: 'Scoped Enumerations',
      lesson: '13.6 — Scoped enumerations (enum class)',
      kind: 'code',
      xp: 100,
      tagline: 'Strongly typed, properly contained.',
      briefing: `\`enum class\` (a **scoped enumeration**) fixes both problems at once:

\`\`\`cpp
enum class SystemState
{
    offline,
    booting,
    online,
    faulted,
};

SystemState state { SystemState::online };   // qualification required
\`\`\`

- Enumerators live **inside** the enum, so no leakage and no collisions.
- There is **no implicit conversion** to \`int\`:

\`\`\`cpp
std::cout << state;                              // ERROR
std::cout << static_cast<int>(state);            // 2 — say it explicitly
if (state == 2)                                  // ERROR — good!
if (state == SystemState::online)                // correct
\`\`\`

That last error is the point: a state cannot be accidentally compared with a number or with a different enum.

### Choosing the underlying type

\`\`\`cpp
enum class ErrorCode : std::uint8_t { none, warning, critical };
\`\`\`

Useful for storage or protocol layout.

### Guidance

**Prefer \`enum class\`.** Reach for an unscoped enum only when you genuinely want the implicit \`int\` conversion — which is rare.

### Switching on an enum class

\`\`\`cpp
switch (state)
{
case SystemState::offline: …
}
\`\`\`

If you cover every enumerator and omit \`default\`, most compilers will warn when a new enumerator is added later and you forget to handle it — a feature worth having.

### Your mission

Define \`enum class Subsystem { navigation, propulsion, lifeSupport, unknown };\` and write
\`Subsystem parseCode(char code)\` mapping \`'n'\`, \`'p'\`, \`'l'\` and anything else to the matching enumerator, plus
\`std::string_view toString(Subsystem system)\` returning \`"navigation"\`, \`"propulsion"\`, \`"life-support"\` or \`"unknown"\`.

\`main\` reads a character and prints the name followed by the numeric value:

\`\`\`text
Input:  p
Output: propulsion=1
\`\`\`

(The number is the enumerator's underlying value, obtained with \`static_cast<int>\`.)`,
      objectives: [
        'Define and use a scoped enumeration',
        'Convert explicitly between an enum class and `int`',
      ],
      challenge: {
        starter: `#include <iostream>
#include <string_view>

// enum class Subsystem { navigation, propulsion, lifeSupport, unknown };

// Subsystem parseCode(char code)

// std::string_view toString(Subsystem system)


int main()
{
    char code {};
    std::cin >> code;

    // Print <name>=<numeric value>
    
    return 0;
}
`,
        solution: `#include <iostream>
#include <string_view>

enum class Subsystem
{
    navigation,
    propulsion,
    lifeSupport,
    unknown,
};

Subsystem parseCode(char code)
{
    switch (code)
    {
    case 'n': return Subsystem::navigation;
    case 'p': return Subsystem::propulsion;
    case 'l': return Subsystem::lifeSupport;
    default:  return Subsystem::unknown;
    }
}

std::string_view toString(Subsystem system)
{
    switch (system)
    {
    case Subsystem::navigation:  return "navigation";
    case Subsystem::propulsion:  return "propulsion";
    case Subsystem::lifeSupport: return "life-support";
    case Subsystem::unknown:     return "unknown";
    }
    return "unknown";
}

int main()
{
    char code {};
    std::cin >> code;

    const Subsystem system { parseCode(code) };
    std::cout << toString(system) << '=' << static_cast<int>(system) << '\\n';

    return 0;
}
`,
        tests: [
          { name: 'Propulsion', stdin: 'p', expected: 'propulsion=1', match: 'lines' },
          { name: 'Navigation', stdin: 'n', expected: 'navigation=0', match: 'lines' },
          { name: 'Life support', stdin: 'l', expected: 'life-support=2', match: 'lines' },
          { name: 'Unknown code', stdin: 'x', expected: 'unknown=3', match: 'lines' },
        ],
        sourceRules: [
          {
            description: 'declares a scoped enumeration',
            pattern: 'enum\\s+class\\s+Subsystem',
            mustMatch: true,
            violationMessage: 'Use `enum class Subsystem`, not a plain `enum`.',
          },
          {
            description: 'converts explicitly to int',
            pattern: 'static_cast\\s*<\\s*int\\s*>',
            mustMatch: true,
            violationMessage:
              'A scoped enumerator has no implicit conversion to `int` — use `static_cast<int>(system)`.',
          },
        ],
        hints: [
          'Enumerator order defines the numbers: navigation 0, propulsion 1, lifeSupport 2, unknown 3.',
          'Each `case` in `parseCode` returns a fully qualified `Subsystem::…`.',
          '`toString` returning `std::string_view` avoids copying the literals.',
        ],
      },
    },
    {
      id: 'z13-m3',
      title: 'Structs',
      lesson: '13.7 / 13.8 — Introduction to structs and aggregate initialization',
      kind: 'code',
      xp: 105,
      tagline: 'Bundle related data into one thing.',
      briefing: `A **struct** groups several values into a single type:

\`\`\`cpp
struct Reading
{
    int sensorId {};        // default member initializers
    double value {};
    bool valid { true };
};
\`\`\`

Note the semicolon after the closing brace — a struct definition is a statement.

### Creating and using

\`\`\`cpp
Reading r { 3, 91.5, true };     // aggregate initialization, in order
std::cout << r.sensorId;          // member selection with .
r.value = 92.0;
\`\`\`

### Initialization forms

\`\`\`cpp
Reading a {};                     // every member gets its default initializer
Reading b { 3 };                  // sensorId = 3, the rest default
Reading c { 3, 91.5, true };      // all members
Reading d { .sensorId = 3, .value = 91.5 };   // designated initializers (C++20)
\`\`\`

Designated initializers name each member, which protects you from the bug where someone reorders the struct's members and every positional initializer silently changes meaning. They must appear in declaration order.

**Always give members default initializers.** Then \`Reading r {};\` is guaranteed sane rather than full of garbage.

### Passing structs

\`\`\`cpp
void show(const Reading& r);      // const reference — no copy
Reading makeReading();            // returning by value is fine (RVO)
\`\`\`

Pass class types by \`const&\` unless they are tiny or you need a copy.

### Nesting

\`\`\`cpp
struct Pod
{
    Reading primary {};
    Reading backup {};
};

pod.primary.value = 91.0;
\`\`\`

### Your mission

Define \`struct Reading { int sensorId {}; int value {}; bool valid { true }; };\` and write
\`void show(const Reading& r)\` printing \`sensor<id>:<value>\` for a valid reading, or \`sensor<id>:invalid\` otherwise.

\`main\` reads \`n\`, then \`n\` triples of \`id value validFlag\`, builds a \`Reading\` from each and shows it.

\`\`\`text
Input:
2
3 91 1
7 40 0

Output:
sensor3:91
sensor7:invalid
\`\`\``,
      objectives: [
        'Define a struct with default member initializers',
        'Pass a struct by `const&`',
      ],
      challenge: {
        starter: `#include <iostream>

// struct Reading { ... };

// void show(const Reading& r)


int main()
{
    int n {};
    std::cin >> n;

    for (int i { 0 }; i < n; ++i)
    {
        int id {};
        int value {};
        int flag {};
        std::cin >> id >> value >> flag;
        // Build a Reading and show it.
        
    }

    return 0;
}
`,
        solution: `#include <iostream>

struct Reading
{
    int sensorId {};
    int value {};
    bool valid { true };
};

void show(const Reading& r)
{
    std::cout << "sensor" << r.sensorId << ':';
    if (r.valid)
        std::cout << r.value;
    else
        std::cout << "invalid";
    std::cout << '\\n';
}

int main()
{
    int n {};
    std::cin >> n;

    for (int i { 0 }; i < n; ++i)
    {
        int id {};
        int value {};
        int flag {};
        std::cin >> id >> value >> flag;

        const Reading r { id, value, flag != 0 };
        show(r);
    }

    return 0;
}
`,
        tests: [
          {
            name: 'Valid and invalid',
            stdin: '2\n3 91 1\n7 40 0',
            expected: 'sensor3:91\nsensor7:invalid',
            match: 'lines',
          },
          { name: 'Single valid reading', stdin: '1\n1 0 1', expected: 'sensor1:0', match: 'lines' },
          { name: 'No readings', stdin: '0\n', expected: '', match: 'lines' },
          {
            name: 'All invalid',
            stdin: '2\n5 1 0\n6 2 0',
            expected: 'sensor5:invalid\nsensor6:invalid',
            match: 'lines',
          },
        ],
        sourceRules: [
          {
            description: 'defines the Reading struct',
            pattern: 'struct\\s+Reading',
            mustMatch: true,
            violationMessage: 'Define `struct Reading` with the three specified members.',
          },
          {
            description: 'passes the struct by const reference',
            pattern: 'show\\s*\\(\\s*const\\s+Reading\\s*&',
            mustMatch: true,
            violationMessage:
              'Take the parameter as `const Reading&` — class types should not be copied just to be read.',
          },
        ],
        hints: [
          'Remember the semicolon after the struct\'s closing brace.',
          '`flag != 0` converts the int to a bool explicitly.',
          'Aggregate initialization fills members in declaration order: `{ id, value, flag != 0 }`.',
        ],
      },
    },
    {
      id: 'z13-m4',
      title: 'Struct Functions and Returns',
      lesson: '13.10 — Passing and returning structs',
      kind: 'code',
      xp: 110,
      tagline: 'Return several values as one.',
      briefing: `A struct is the clean way to return more than one value — better than out-parameters, because the result is named and cannot be forgotten:

\`\`\`cpp
struct Stats
{
    int count {};
    int total {};
    int maximum {};
};

Stats analyse(const std::vector<int>& readings);
\`\`\`

The caller reads \`result.maximum\` rather than remembering which of three \`int&\` parameters was which.

### Structured bindings (C++17)

\`\`\`cpp
const auto [count, total, maximum] { analyse(readings) };
\`\`\`

Unpacks a struct's members into named variables in one line. Works with structs, \`std::pair\` and \`std::tuple\`.

### Cost

Returning a struct by value is cheap — the compiler constructs it directly in the caller's storage. Do not contort an interface to avoid it.

### Const-correctness

\`\`\`cpp
void show(const Stats& s);     // reads only
void reset(Stats& s);          // modifies
\`\`\`

The signature alone tells the caller what will happen.

### Your mission

Define \`struct Stats { int count {}; int total {}; int maximum {}; };\` and write
\`Stats analyse(int n)\` which reads \`n\` integers from \`std::cin\` and returns their count, total and maximum
(maximum is 0 when \`n\` is 0).

\`main\` reads \`n\`, calls \`analyse\`, and prints the three fields.

\`\`\`text
Input:
4
5 20 8 1

Output:
count=4
total=34
max=20
\`\`\``,
      objectives: [
        'Return a struct by value to deliver several results',
        'Use the returned struct\'s members at the call site',
      ],
      challenge: {
        starter: `#include <iostream>

// struct Stats { ... };

// Stats analyse(int n)


int main()
{
    int n {};
    std::cin >> n;

    // Call analyse and print count=, total=, max=
    
    return 0;
}
`,
        solution: `#include <iostream>

struct Stats
{
    int count {};
    int total {};
    int maximum {};
};

Stats analyse(int n)
{
    Stats stats {};

    for (int i { 0 }; i < n; ++i)
    {
        int reading {};
        std::cin >> reading;

        if (i == 0 || reading > stats.maximum)
            stats.maximum = reading;

        ++stats.count;
        stats.total += reading;
    }

    return stats;
}

int main()
{
    int n {};
    std::cin >> n;

    const Stats stats { analyse(n) };

    std::cout << "count=" << stats.count << '\\n';
    std::cout << "total=" << stats.total << '\\n';
    std::cout << "max=" << stats.maximum << '\\n';

    return 0;
}
`,
        tests: [
          {
            name: 'Four readings',
            stdin: '4\n5 20 8 1',
            expected: 'count=4\ntotal=34\nmax=20',
            match: 'lines',
          },
          { name: 'No readings', stdin: '0\n', expected: 'count=0\ntotal=0\nmax=0', match: 'lines' },
          {
            name: 'All negative',
            stdin: '3\n-5 -2 -9',
            expected: 'count=3\ntotal=-16\nmax=-2',
            match: 'lines',
          },
          { name: 'Single reading', stdin: '1\n7', expected: 'count=1\ntotal=7\nmax=7', match: 'lines' },
        ],
        sourceRules: [
          {
            description: 'returns a Stats by value',
            pattern: 'Stats\\s+analyse\\s*\\(',
            mustMatch: true,
            violationMessage: 'Declare `Stats analyse(int n)` returning the struct by value.',
          },
        ],
        hints: [
          'Create a `Stats stats {};` inside `analyse` and fill it as you read.',
          'Seed the maximum from the first reading — otherwise all-negative data breaks.',
          'Value-initializing the struct gives all three members 0 for the empty case.',
        ],
      },
    },
    {
      id: 'z13-m5',
      title: 'Member Selection and Nesting',
      lesson: '13.11 — Member selection with pointers and references',
      kind: 'concept',
      xp: 55,
      tagline: 'Dot, arrow, and when each applies.',
      briefing: `\`\`\`cpp
Reading r {};
Reading& ref { r };
Reading* ptr { &r };

r.value = 1;        // object:    .
ref.value = 2;      // reference: .   (a reference IS the object)
ptr->value = 3;     // pointer:   ->
(*ptr).value = 4;   // the same thing, spelled out
\`\`\`

\`ptr->value\` is exactly \`(*ptr).value\`. The arrow exists because the parenthesised form is unbearable when chained.

Use \`.\` on objects and references, \`->\` on pointers. Getting it wrong produces one of the most recognisable compiler messages in C++:

\`\`\`text
error: member reference type 'Reading *' is a pointer; did you mean to use '->'?
\`\`\`

### Chains

\`\`\`cpp
struct Pod { Reading primary {}; };

Pod pod {};
Pod* podPtr { &pod };

pod.primary.value = 1;         // object → member → member
podPtr->primary.value = 2;     // pointer, then plain members
\`\`\`

Only the first step needs the arrow; \`primary\` is a plain member of the pod.

### Nested structs

A struct may be defined inside another, scoping its name:

\`\`\`cpp
struct Pod
{
    struct Sensor { int id {}; };
    Sensor primary {};
};

Pod::Sensor s {};
\`\`\`

### Size and padding

A struct is at least the sum of its members, often more: compilers insert **padding** so each member sits at a suitably aligned address.

\`\`\`cpp
struct Padded { char a {}; int b {}; char c {}; };   // often 12 bytes, not 6
\`\`\`

Grouping members by decreasing size reduces padding — rarely worth doing until you measure.`,
      objectives: [
        'Choose between `.` and `->` correctly',
        'Explain struct padding',
      ],
      questions: [
        {
          id: 'z13-m5-q1',
          kind: 'choice',
          prompt: 'Given `Reading* ptr { &r };`, how do you read the `value` member?',
          options: ['ptr.value', 'ptr->value', '*ptr.value', '&ptr->value'],
          answerIndex: 1,
          explanation:
            '`ptr->value` dereferences and selects in one step. `*ptr.value` would try to select `value` from the pointer first, since `.` binds tighter than `*`.',
        },
        {
          id: 'z13-m5-q2',
          kind: 'choice',
          prompt: 'For a *reference* to a struct, which selection operator applies?',
          options: ['`.`', '`->`', 'Either', 'Neither — references cannot have members'],
          answerIndex: 0,
          explanation:
            'A reference is another name for the object, so it uses `.` exactly as the object does. No dereference is involved.',
        },
        {
          id: 'z13-m5-q3',
          kind: 'choice',
          prompt: 'Why might `struct S { char a; int b; char c; };` be 12 bytes rather than 6?',
          options: [
            'The compiler stores a type tag',
            'Padding is inserted so members are correctly aligned',
            'char is actually 4 bytes',
            'Structs are rounded up to a power of two',
          ],
          answerIndex: 1,
          explanation:
            'The `int` must sit at a 4-byte-aligned address, so padding follows `a`, and trailing padding keeps arrays of the struct aligned too.',
        },
      ],
    },
    {
      id: 'z13-m6',
      title: 'Designated Initializers',
      lesson: '13.8 — Aggregate and designated initialization',
      kind: 'code',
      xp: 95,
      tagline: 'Say which member you mean.',
      briefing: `Positional initialization is fragile:

\`\`\`cpp
struct Config { int width {}; int height {}; int depth {}; };
Config c { 10, 20, 30 };
\`\`\`

If someone reorders the members, every such line silently changes meaning — and still compiles.

**Designated initializers** (C++20) name each member:

\`\`\`cpp
Config c { .width = 10, .height = 20, .depth = 30 };
Config partial { .width = 10, .depth = 30 };   // height gets its default
\`\`\`

Rules:

- They must appear in **declaration order** — \`{ .height = 1, .width = 2 }\` is an error.
- Omitted members get their default member initializer (or are value-initialized).
- You cannot mix designated and positional initializers in one braced list.

Use them for any struct with more than two members, or whenever two adjacent members have the same type — that is where a positional swap is invisible.

### Your mission

Define:

\`\`\`cpp
struct Pod
{
    int id {};
    int crew {};
    int oxygen { 100 };
    bool sealed { true };
};
\`\`\`

Write \`void describe(const Pod& pod)\` printing \`pod<id> crew=<crew> o2=<oxygen> sealed=<true|false>\`.

\`main\` reads an id and a crew count, builds a \`Pod\` using **designated initializers** for just those two members (leaving the others at their defaults), and describes it.

\`\`\`text
Input:  4 6
Output: pod4 crew=6 o2=100 sealed=true
\`\`\``,
      objectives: [
        'Use designated initializers',
        'Rely on default member initializers for omitted fields',
      ],
      challenge: {
        starter: `#include <iostream>

struct Pod
{
    int id {};
    int crew {};
    int oxygen { 100 };
    bool sealed { true };
};

// void describe(const Pod& pod)


int main()
{
    int id {};
    int crew {};
    std::cin >> id >> crew;

    // Build a Pod with designated initializers and describe it.
    
    return 0;
}
`,
        solution: `#include <iostream>

struct Pod
{
    int id {};
    int crew {};
    int oxygen { 100 };
    bool sealed { true };
};

void describe(const Pod& pod)
{
    std::cout << "pod" << pod.id
              << " crew=" << pod.crew
              << " o2=" << pod.oxygen
              << " sealed=" << std::boolalpha << pod.sealed << '\\n';
}

int main()
{
    int id {};
    int crew {};
    std::cin >> id >> crew;

    const Pod pod { .id = id, .crew = crew };
    describe(pod);

    return 0;
}
`,
        tests: [
          { name: 'Defaults applied', stdin: '4 6', expected: 'pod4 crew=6 o2=100 sealed=true', match: 'lines' },
          { name: 'Empty pod', stdin: '1 0', expected: 'pod1 crew=0 o2=100 sealed=true', match: 'lines' },
          {
            name: 'Large crew',
            stdin: '12 40',
            expected: 'pod12 crew=40 o2=100 sealed=true',
            match: 'lines',
          },
        ],
        sourceRules: [
          {
            description: 'uses designated initializers',
            pattern: '\\.\\s*id\\s*=',
            mustMatch: true,
            violationMessage:
              'Build the pod with designated initializers: `Pod pod { .id = id, .crew = crew };`.',
          },
        ],
        hints: [
          'Designated initializers use a leading dot: `{ .id = id, .crew = crew }`.',
          'They must be in declaration order — id before crew.',
          'Leaving `oxygen` and `sealed` out gives them their default member initializers.',
        ],
      },
    },
    {
      id: 'z13-m7',
      title: 'Yard Assembly',
      lesson: 'Chapter 13 summary and quiz',
      kind: 'code',
      xp: 125,
      tagline: 'Enums and structs, working together.',
      briefing: `### Your mission

Combine both constructs:

\`\`\`cpp
enum class Status { nominal, degraded, critical };

struct Pod
{
    int id {};
    int oxygen {};
    Status status { Status::nominal };
};
\`\`\`

Write:

- \`Status classify(int oxygen)\` — \`critical\` below 30, \`degraded\` below 70, otherwise \`nominal\`.
- \`std::string_view toString(Status status)\` — \`"nominal"\`, \`"degraded"\`, \`"critical"\`.
- \`void report(const Pod& pod)\` — prints \`pod<id> o2=<oxygen> <status-name>\`.

\`main\` reads \`n\`, then \`n\` pairs of \`id oxygen\`, classifies each pod and reports it. Finally print how many pods were critical.

\`\`\`text
Input:
3
1 90
2 50
3 10

Output:
pod1 o2=90 nominal
pod2 o2=50 degraded
pod3 o2=10 critical
critical-count=1
\`\`\``,
      objectives: [
        'Use a scoped enum as a struct member',
        'Build a small multi-type program end to end',
      ],
      challenge: {
        starter: `#include <iostream>
#include <string_view>

// enum class Status { nominal, degraded, critical };

// struct Pod { ... };

// Status classify(int oxygen)
// std::string_view toString(Status status)
// void report(const Pod& pod)


int main()
{
    int n {};
    std::cin >> n;

    // Read, classify, report, then print critical-count=
    
    return 0;
}
`,
        solution: `#include <iostream>
#include <string_view>

enum class Status
{
    nominal,
    degraded,
    critical,
};

struct Pod
{
    int id {};
    int oxygen {};
    Status status { Status::nominal };
};

Status classify(int oxygen)
{
    if (oxygen < 30)
        return Status::critical;
    if (oxygen < 70)
        return Status::degraded;
    return Status::nominal;
}

std::string_view toString(Status status)
{
    switch (status)
    {
    case Status::nominal:  return "nominal";
    case Status::degraded: return "degraded";
    case Status::critical: return "critical";
    }
    return "unknown";
}

void report(const Pod& pod)
{
    std::cout << "pod" << pod.id << " o2=" << pod.oxygen << ' ' << toString(pod.status) << '\\n';
}

int main()
{
    int n {};
    std::cin >> n;

    int criticalCount { 0 };

    for (int i { 0 }; i < n; ++i)
    {
        int id {};
        int oxygen {};
        std::cin >> id >> oxygen;

        const Pod pod { id, oxygen, classify(oxygen) };
        report(pod);

        if (pod.status == Status::critical)
            ++criticalCount;
    }

    std::cout << "critical-count=" << criticalCount << '\\n';

    return 0;
}
`,
        tests: [
          {
            name: 'One of each',
            stdin: '3\n1 90\n2 50\n3 10',
            expected:
              'pod1 o2=90 nominal\npod2 o2=50 degraded\npod3 o2=10 critical\ncritical-count=1',
            match: 'lines',
          },
          { name: 'No pods', stdin: '0\n', expected: 'critical-count=0', match: 'lines' },
          {
            name: 'Boundaries',
            stdin: '2\n1 30\n2 70',
            expected: 'pod1 o2=30 degraded\npod2 o2=70 nominal\ncritical-count=0',
            match: 'lines',
          },
          {
            name: 'All critical',
            stdin: '2\n1 0\n2 29',
            expected: 'pod1 o2=0 critical\npod2 o2=29 critical\ncritical-count=2',
            match: 'lines',
          },
        ],
        sourceRules: [
          {
            description: 'declares Status as a scoped enum',
            pattern: 'enum\\s+class\\s+Status',
            mustMatch: true,
            violationMessage: 'Use `enum class Status` for type safety.',
          },
          {
            description: 'compares against a qualified enumerator',
            pattern: 'Status\\s*::\\s*critical',
            mustMatch: true,
            violationMessage:
              'Compare against `Status::critical` — a scoped enumerator cannot be compared with a bare number.',
          },
        ],
        hints: [
          'Check the lowest threshold first in `classify`.',
          'Exactly 30 is `degraded` and exactly 70 is `nominal` — the comparisons are strict `<`.',
          'Count criticals as you go, then print the total after the loop.',
        ],
      },
    },
  ],
};
