import type { Zone } from '../types';

export const zone14: Zone = {
  id: 'zone-14',
  chapter: 'Chapter 14',
  chapterTitle: 'Introduction to Classes',
  codename: 'The Living Machines',
  summary:
    'Classes, member functions, access specifiers, encapsulation, constructors, member initializer lists, and delegating constructors.',
  story:
    'Deep in the Living Machines deck, ARCHON stopped writing data and started writing *behaviour*. Each construct here guards its own state and exposes only the levers it trusts you with.',
  badge: {
    id: 'badge-machinist',
    name: 'Machinist',
    glyph: '⚙',
    description: 'Built your first encapsulated classes.',
  },
  crystals: 40,
  missions: [
    {
      id: 'z14-m1',
      title: 'Procedural to Object-Oriented',
      lesson: '14.1 / 14.2 — Introduction to object-oriented programming',
      kind: 'concept',
      xp: 55,
      tagline: 'Data that knows what it can do.',
      briefing: `So far your programs have been **procedural**: structs hold data, free functions act on it.

\`\`\`cpp
struct Reactor { int output {}; };
void boost(Reactor& r, int amount);
\`\`\`

Nothing stops a caller from writing \`r.output = -9000;\` and nothing connects \`boost\` to \`Reactor\` except convention.

**Object-oriented programming** bundles the data with the functions that operate on it, and controls who may touch what.

\`\`\`cpp
class Reactor
{
private:
    int m_output {};        // nobody outside may touch this

public:
    void boost(int amount)  // a member function
    {
        m_output += amount;
    }

    int output() const { return m_output; }
};

Reactor core {};
core.boost(50);             // the object does the work
\`\`\`

### Terminology

- A **class** defines a type; an **object** (or *instance*) is a value of it.
- Variables inside are **data members**; functions inside are **member functions** (or *methods*).
- Inside a member function, members are reachable by name — no object argument needed.

### \`class\` vs \`struct\`

Technically the only difference is the default access level: \`struct\` members are **public** by default, \`class\` members **private**.

By convention:

- \`struct\` for plain aggregates of public data with no invariants.
- \`class\` when there is an invariant to protect — anything the object must keep true about itself.

### Member naming

The \`m_\` prefix (\`m_output\`) is a widespread convention marking a data member. It makes \`m_output = output;\` in a constructor unambiguous.`,
      objectives: [
        'Distinguish classes from structs',
        'Name data members and member functions',
      ],
      questions: [
        {
          id: 'z14-m1-q1',
          kind: 'choice',
          prompt: 'What is the only *language-level* difference between `class` and `struct`?',
          options: [
            'Classes can have member functions; structs cannot',
            'The default member access level (private vs public)',
            'Structs cannot have constructors',
            'Classes are allocated on the heap',
          ],
          answerIndex: 1,
          explanation:
            'Everything else is identical — structs may have member functions, constructors and private members. The distinction in practice is a convention about invariants.',
        },
        {
          id: 'z14-m1-q2',
          kind: 'choice',
          prompt: 'Inside a member function, how do you refer to the data member `m_output`?',
          options: [
            'By name: `m_output`',
            '`this.m_output`',
            'It must be passed as a parameter',
            '`Reactor::m_output`',
          ],
          answerIndex: 0,
          explanation:
            'The implicit object is in scope, so the plain name works. `this->m_output` also works and is needed only for disambiguation or in templates.',
        },
        {
          id: 'z14-m1-q3',
          kind: 'choice',
          prompt: 'Which is the better choice for `struct Point { double x {}; double y {}; };`?',
          options: [
            'Convert it to a class with getters and setters',
            'Leave it a struct — it has no invariant to protect',
            'Make the members private but keep `struct`',
            'Add a constructor that validates the coordinates',
          ],
          answerIndex: 1,
          explanation:
            'Any pair of doubles is a valid point, so there is nothing to enforce. Wrapping it in accessors adds noise without adding safety.',
        },
      ],
    },
    {
      id: 'z14-m2',
      title: 'Member Functions',
      lesson: '14.3 — Member functions',
      kind: 'code',
      xp: 100,
      tagline: 'Give your type some verbs.',
      briefing: `Member functions are declared inside the class and called on an object:

\`\`\`cpp
class Counter
{
public:
    int m_value {};

    void increment() { ++m_value; }
    void reset()     { m_value = 0; }
    int value() const { return m_value; }
};

Counter c {};
c.increment();
c.increment();
std::cout << c.value();   // 2
\`\`\`

### Order does not matter

Unlike free functions, member functions may call each other and use members **declared later** in the class:

\`\`\`cpp
class Reactor
{
public:
    void start() { m_running = true; }   // m_running declared below — fine
private:
    bool m_running {};
};
\`\`\`

The compiler reads the whole class definition before compiling the bodies.

### \`const\` member functions

A member function that does not modify the object should be marked \`const\`:

\`\`\`cpp
int value() const { return m_value; }
\`\`\`

Why it matters: a \`const\` object can call **only** \`const\` member functions.

\`\`\`cpp
void show(const Counter& c)
{
    std::cout << c.value();      // only compiles because value() is const
}
\`\`\`

Since you should pass class types by \`const&\`, forgetting \`const\` makes a function unusable by most callers. **Mark every non-mutating member function \`const\`.**

### Your mission

Write \`class Counter\` with a private \`int m_value {};\` and public:

- \`void add(int amount)\` — adds, but ignores negative amounts
- \`void reset()\` — sets the value to 0
- \`int value() const\` — returns the value

\`main\` reads commands until end of input: \`a <n>\` adds, \`r\` resets, \`p\` prints the current value on its own line.

\`\`\`text
Input:  a 5 a 3 p r p a -2 p
Output: 8
        0
        0
\`\`\``,
      objectives: [
        'Write public member functions over private data',
        'Mark non-mutating member functions `const`',
      ],
      challenge: {
        starter: `#include <iostream>

class Counter
{
private:
    int m_value {};

public:
    // add, reset, value
    
};

int main()
{
    Counter counter {};
    char command {};

    while (std::cin >> command)
    {
        // Dispatch on the command character.
        
    }

    return 0;
}
`,
        solution: `#include <iostream>

class Counter
{
private:
    int m_value {};

public:
    void add(int amount)
    {
        if (amount > 0)
            m_value += amount;
    }

    void reset()
    {
        m_value = 0;
    }

    int value() const
    {
        return m_value;
    }
};

int main()
{
    Counter counter {};
    char command {};

    while (std::cin >> command)
    {
        if (command == 'a')
        {
            int amount {};
            std::cin >> amount;
            counter.add(amount);
        }
        else if (command == 'r')
        {
            counter.reset();
        }
        else if (command == 'p')
        {
            std::cout << counter.value() << '\\n';
        }
    }

    return 0;
}
`,
        tests: [
          { name: 'Add, print, reset', stdin: 'a 5 a 3 p r p a -2 p', expected: '8\n0\n0', match: 'lines' },
          { name: 'Print only', stdin: 'p', expected: '0', match: 'lines' },
          { name: 'Negatives ignored', stdin: 'a -7 a 4 p', expected: '4', match: 'lines' },
          { name: 'Repeated resets', stdin: 'a 9 r r p', expected: '0', match: 'lines' },
        ],
        sourceRules: [
          {
            description: 'keeps m_value private',
            pattern: 'private\\s*:',
            mustMatch: true,
            violationMessage: 'The data member must stay in a `private:` section.',
          },
          {
            description: 'marks the accessor const',
            pattern: 'int\\s+value\\s*\\(\\s*\\)\\s*const',
            mustMatch: true,
            violationMessage: 'Declare `int value() const` — accessors that do not modify must be const.',
          },
        ],
        hints: [
          '`while (std::cin >> command)` stops cleanly at end of input.',
          'After reading `a`, read the amount with a second extraction.',
          'Reject negative amounts inside `add`, not at the call site — that is the point of encapsulation.',
        ],
      },
    },
    {
      id: 'z14-m3',
      title: 'Access Specifiers and Encapsulation',
      lesson: '14.5 / 14.6 — Access specifiers and encapsulation',
      kind: 'concept',
      xp: 60,
      tagline: 'Protect the invariant, not the fields.',
      briefing: `\`\`\`cpp
class Tank
{
public:      // reachable by anyone
    void fill(int litres);
private:     // reachable only by members of this class
    int m_level {};
protected:   // members and derived classes (see chapter 19)
    int m_capacity { 100 };
};
\`\`\`

You may use each specifier as often as you like, in any order.

### What encapsulation buys you

An **invariant** is something that must always be true of the object. For a tank: \`0 <= m_level <= m_capacity\`.

With a public \`m_level\`, every line of every file could break that. With it private, only the class's own member functions can change it — so the whole proof that the invariant holds fits in one file.

Other benefits:

- **Freedom to change.** Store litres instead of a percentage; the interface stays put.
- **Debuggability.** A bad value means a bug in this class.
- **A smaller interface** to learn.

### Accessors — use with care

\`\`\`cpp
int level() const { return m_level; }     // getter
void setLevel(int l) { m_level = l; }     // setter
\`\`\`

A getter plus a setter for every member is a public struct with extra typing — the invariant is gone again. Prefer operations that mean something:

\`\`\`cpp
void fill(int litres);     // clamps to capacity
void drain(int litres);    // never goes below zero
bool isEmpty() const;
\`\`\`

### Never return a non-const reference to a private member

\`\`\`cpp
int& level() { return m_level; }    // hands out the keys
tank.level() = -50;                  // invariant destroyed
\`\`\`

Return by value, or by \`const&\` for expensive types.`,
      objectives: [
        'Apply access specifiers deliberately',
        'Explain what an invariant is and how encapsulation protects it',
      ],
      questions: [
        {
          id: 'z14-m3-q1',
          kind: 'choice',
          prompt: 'What is wrong with `int& level() { return m_level; }` on a class with a range invariant?',
          options: [
            'Nothing — it avoids a copy',
            'It lets callers assign any value to the private member, defeating encapsulation',
            'References cannot be returned from member functions',
            'It must be marked const',
          ],
          answerIndex: 1,
          explanation:
            'A non-const reference is a writable handle to the member. `obj.level() = -50;` compiles, so the invariant is no longer enforced anywhere.',
        },
        {
          id: 'z14-m3-q2',
          kind: 'choice',
          prompt: 'Which best describes a class invariant?',
          options: [
            'A member that never changes',
            'A condition that must always hold true for the object to be valid',
            'A const member function',
            'A compile-time constant',
          ],
          answerIndex: 1,
          explanation:
            'E.g. "level never exceeds capacity". Encapsulation lets the class guarantee it, because only its own members can modify the state.',
        },
        {
          id: 'z14-m3-q3',
          kind: 'choice',
          prompt: 'A class has a getter and a setter for every private member. What has been achieved?',
          options: [
            'Full encapsulation',
            'Essentially nothing — the state is still freely writable, just more verbosely',
            'Thread safety',
            'Better performance',
          ],
          answerIndex: 1,
          explanation:
            'Encapsulation is about controlling *what operations are possible*, not about the syntax used to reach the data. Design the interface around meaningful operations.',
        },
      ],
    },
    {
      id: 'z14-m4',
      title: 'Constructors',
      lesson: '14.9 / 14.10 — Constructors and member initializer lists',
      kind: 'code',
      xp: 115,
      tagline: 'Born valid, not fixed up later.',
      briefing: `A class with private members cannot be aggregate-initialized. It needs a **constructor**: a special member function, named exactly like the class, with no return type, that runs when an object is created.

\`\`\`cpp
class Tank
{
private:
    int m_level {};
    int m_capacity {};

public:
    Tank(int capacity, int level)
        : m_capacity { capacity }     // member initializer list
        , m_level { level }
    {
        if (m_level > m_capacity)     // body: validation
            m_level = m_capacity;
    }
};

Tank t { 100, 40 };
\`\`\`

### Why the initializer list, not the body?

\`\`\`cpp
Tank(int capacity) { m_capacity = capacity; }   // initialize-then-assign
Tank(int capacity) : m_capacity { capacity } {} // initialize once
\`\`\`

The first default-initializes \`m_capacity\` and then *assigns* to it. For \`int\` that is merely wasteful; for \`const\` members and reference members it does not compile at all, and for expensive types it is a real cost. **Prefer the member initializer list.**

### Initialization order gotcha

Members initialize in **declaration order**, not in the order written in the list. This is a bug:

\`\`\`cpp
class Bad
{
    int m_b {};
    int m_a {};
public:
    Bad(int a) : m_a { a }, m_b { m_a * 2 } {}   // m_b runs FIRST — m_a is garbage
};
\`\`\`

Always write the initializer list in declaration order, and most compilers will warn when you do not.

### Default constructors

\`\`\`cpp
Tank() = default;              // compiler-generated; members use their default initializers
Tank() : m_capacity { 100 } {} // or write your own
\`\`\`

Defining *any* constructor suppresses the implicit default one, so \`Tank t {};\` stops compiling unless you add it back.

### Your mission

Write \`class Tank\` with private \`m_capacity\` and \`m_level\`, and:

- \`Tank(int capacity, int level)\` — clamps \`level\` into \`[0, capacity]\`
- \`void fill(int litres)\` — never exceeds capacity
- \`void drain(int litres)\` — never goes below zero
- \`int level() const\`

\`main\` reads \`capacity level\`, then commands: \`f <n>\`, \`d <n>\`, \`p\`.

\`\`\`text
Input:  100 40 f 80 p d 200 p
Output: 100
        0
\`\`\``,
      objectives: [
        'Write a constructor with a member initializer list',
        'Enforce an invariant in the constructor and in every mutator',
      ],
      challenge: {
        starter: `#include <iostream>

class Tank
{
private:
    int m_capacity {};
    int m_level {};

public:
    // Tank(int capacity, int level), fill, drain, level
    
};

int main()
{
    int capacity {};
    int level {};
    std::cin >> capacity >> level;

    Tank tank { capacity, level };
    char command {};

    while (std::cin >> command)
    {
        
    }

    return 0;
}
`,
        solution: `#include <iostream>

class Tank
{
private:
    int m_capacity {};
    int m_level {};

public:
    Tank(int capacity, int level)
        : m_capacity { capacity }
        , m_level { level }
    {
        if (m_level < 0)
            m_level = 0;
        if (m_level > m_capacity)
            m_level = m_capacity;
    }

    void fill(int litres)
    {
        if (litres <= 0)
            return;

        m_level += litres;
        if (m_level > m_capacity)
            m_level = m_capacity;
    }

    void drain(int litres)
    {
        if (litres <= 0)
            return;

        m_level -= litres;
        if (m_level < 0)
            m_level = 0;
    }

    int level() const
    {
        return m_level;
    }
};

int main()
{
    int capacity {};
    int level {};
    std::cin >> capacity >> level;

    Tank tank { capacity, level };
    char command {};

    while (std::cin >> command)
    {
        if (command == 'f')
        {
            int litres {};
            std::cin >> litres;
            tank.fill(litres);
        }
        else if (command == 'd')
        {
            int litres {};
            std::cin >> litres;
            tank.drain(litres);
        }
        else if (command == 'p')
        {
            std::cout << tank.level() << '\\n';
        }
    }

    return 0;
}
`,
        tests: [
          { name: 'Clamped fill and drain', stdin: '100 40 f 80 p d 200 p', expected: '100\n0', match: 'lines' },
          { name: 'Initial level clamped', stdin: '50 900 p', expected: '50', match: 'lines' },
          { name: 'Negative initial level', stdin: '50 -10 p', expected: '0', match: 'lines' },
          {
            name: 'Ordinary operations',
            stdin: '100 0 f 30 p d 10 p',
            expected: '30\n20',
            match: 'lines',
          },
        ],
        sourceRules: [
          {
            description: 'uses a member initializer list',
            pattern: 'Tank\\s*\\([^)]*\\)\\s*:',
            mustMatch: true,
            violationMessage:
              'Initialize the members in a member initializer list (`Tank(int capacity, int level) : m_capacity { capacity }, …`), not by assignment in the body.',
          },
          {
            description: 'declares level() const',
            pattern: 'int\\s+level\\s*\\(\\s*\\)\\s*const',
            mustMatch: true,
            violationMessage: '`level()` must be a const member function.',
          },
        ],
        hints: [
          'Write the initializer list in declaration order: m_capacity first, then m_level.',
          'Clamp in the constructor body after both members are initialized.',
          'Every mutator must re-check the invariant — that is what makes it an invariant.',
        ],
      },
    },
    {
      id: 'z14-m5',
      title: 'Default and Delegating Constructors',
      lesson: '14.11 / 14.12 — Default constructors and delegation',
      kind: 'concept',
      xp: 60,
      tagline: 'One constructor to rule them all.',
      briefing: `### Default constructors

A constructor callable with no arguments:

\`\`\`cpp
class Tank
{
public:
    Tank() = default;                    // use the members' default initializers
    Tank(int capacity);
private:
    int m_capacity { 100 };
};

Tank a {};     // default constructor
Tank b;        // also the default constructor (but prefer the braces)
Tank c { 50 }; // the int constructor
\`\`\`

If you declare **no** constructors at all, the compiler generates a default one. Declare any constructor and that gift is withdrawn — add \`= default\` to get it back.

### Default arguments instead

\`\`\`cpp
Tank(int capacity = 100, int level = 0);
\`\`\`

One constructor serving both \`Tank t {};\` and \`Tank t { 50, 10 };\`. Careful: if you also declare \`Tank()\`, a no-argument call is ambiguous and will not compile.

### Delegating constructors

A constructor may call another from its initializer list, to keep validation in one place:

\`\`\`cpp
class Tank
{
public:
    Tank(int capacity, int level)
        : m_capacity { capacity }, m_level { level }
    {
        clamp();                                   // the real work
    }

    Tank(int capacity) : Tank { capacity, 0 } {}   // delegates
    Tank() : Tank { 100, 0 } {}                    // delegates
};
\`\`\`

Rules:

- When delegating, the initializer list contains **only** the delegation — you cannot also initialize members there.
- Do not create a delegation cycle; it compiles and loops forever.

### Explicit

\`\`\`cpp
class Tank { public: explicit Tank(int capacity); };

Tank a { 50 };       // fine
Tank b = 50;         // error with explicit — good
void use(Tank t);
use(50);             // error with explicit — good
\`\`\`

**Make single-argument constructors \`explicit\`** unless the implicit conversion is genuinely wanted; it prevents a bare number silently becoming a Tank.`,
      objectives: [
        'Decide between `= default`, default arguments and delegation',
        'Explain what `explicit` prevents',
      ],
      questions: [
        {
          id: 'z14-m5-q1',
          kind: 'choice',
          prompt: 'You add `Tank(int capacity);` to a class that had no constructors. What breaks?',
          options: [
            'Nothing',
            '`Tank t {};` no longer compiles — the implicit default constructor is gone',
            'The class can no longer have private members',
            'Member default initializers are ignored',
          ],
          answerIndex: 1,
          explanation:
            'Declaring any constructor suppresses the implicitly generated default one. Add `Tank() = default;` or a default argument to restore no-argument construction.',
        },
        {
          id: 'z14-m5-q2',
          kind: 'choice',
          prompt: 'What does `explicit` on a single-argument constructor prevent?',
          options: [
            'Inheritance from the class',
            'Implicit conversion from the argument type to the class type',
            'Default construction',
            'Copying the object',
          ],
          answerIndex: 1,
          explanation:
            '`Tank b = 50;` and passing `50` to a `Tank` parameter stop compiling. Direct initialization `Tank b { 50 };` still works.',
        },
        {
          id: 'z14-m5-q3',
          kind: 'choice',
          prompt: 'In a delegating constructor, what else may the initializer list contain?',
          options: [
            'Any members not initialized by the target constructor',
            'Nothing — the delegation must be the only entry',
            'Only const members',
            'Base-class initializers',
          ],
          answerIndex: 1,
          explanation:
            'The delegated-to constructor initializes the whole object. Additional member initializers in the same list are a compile error; adjust members in the body instead.',
        },
      ],
    },
    {
      id: 'z14-m6',
      title: 'The Machine Shop',
      lesson: 'Chapter 14 summary and quiz',
      kind: 'code',
      xp: 130,
      tagline: 'A complete, well-behaved class.',
      briefing: `### Your mission

Build \`class Reactor\`, encapsulating an output level with a hard ceiling.

Private: \`int m_maxOutput {};\`, \`int m_output {};\`, \`bool m_online { false };\`.

Public interface:

- \`explicit Reactor(int maxOutput)\` — delegates to \`Reactor(int maxOutput, int output)\` with output 0
- \`Reactor(int maxOutput, int output)\` — clamps output into \`[0, maxOutput]\`
- \`void start()\` / \`void stop()\` — set the online flag; stopping also drops output to 0
- \`void setOutput(int output)\` — ignored entirely while offline; otherwise clamped into \`[0, maxOutput]\`
- \`int output() const\`, \`bool isOnline() const\`

\`main\` reads \`maxOutput\`, constructs a reactor with the one-argument constructor, then processes commands:
\`s\` start, \`x\` stop, \`o <n\`> set output, \`p\` print \`<output>/<max> <online|offline>\`.

\`\`\`text
Input:  200 o 50 p s o 500 p x p

Output: 0/200 offline
        200/200 online
        0/200 offline
\`\`\`

Note the first line: setting output while offline does nothing.`,
      objectives: [
        'Combine delegation, `explicit`, const accessors and invariant enforcement',
        'Make illegal states unrepresentable from outside the class',
      ],
      challenge: {
        starter: `#include <iostream>

class Reactor
{
private:
    int m_maxOutput {};
    int m_output {};
    bool m_online { false };

public:
    // Two constructors, start, stop, setOutput, output, isOnline
    
};

int main()
{
    int maxOutput {};
    std::cin >> maxOutput;

    Reactor reactor { maxOutput };
    char command {};

    while (std::cin >> command)
    {
        
    }

    return 0;
}
`,
        solution: `#include <iostream>

class Reactor
{
private:
    int m_maxOutput {};
    int m_output {};
    bool m_online { false };

public:
    Reactor(int maxOutput, int output)
        : m_maxOutput { maxOutput }
        , m_output { output }
    {
        if (m_output < 0)
            m_output = 0;
        if (m_output > m_maxOutput)
            m_output = m_maxOutput;
    }

    explicit Reactor(int maxOutput)
        : Reactor { maxOutput, 0 }
    {
    }

    void start()
    {
        m_online = true;
    }

    void stop()
    {
        m_online = false;
        m_output = 0;
    }

    void setOutput(int output)
    {
        if (!m_online)
            return;

        if (output < 0)
            output = 0;
        if (output > m_maxOutput)
            output = m_maxOutput;

        m_output = output;
    }

    int output() const
    {
        return m_output;
    }

    int maxOutput() const
    {
        return m_maxOutput;
    }

    bool isOnline() const
    {
        return m_online;
    }
};

int main()
{
    int maxOutput {};
    std::cin >> maxOutput;

    Reactor reactor { maxOutput };
    char command {};

    while (std::cin >> command)
    {
        if (command == 's')
        {
            reactor.start();
        }
        else if (command == 'x')
        {
            reactor.stop();
        }
        else if (command == 'o')
        {
            int value {};
            std::cin >> value;
            reactor.setOutput(value);
        }
        else if (command == 'p')
        {
            std::cout << reactor.output() << '/' << reactor.maxOutput() << ' '
                      << (reactor.isOnline() ? "online" : "offline") << '\\n';
        }
    }

    return 0;
}
`,
        tests: [
          {
            name: 'Offline writes ignored',
            stdin: '200 o 50 p s o 500 p x p',
            expected: '0/200 offline\n200/200 online\n0/200 offline',
            match: 'lines',
          },
          {
            name: 'Normal operation',
            stdin: '100 s o 40 p',
            expected: '40/100 online',
            match: 'lines',
          },
          {
            name: 'Negative output clamped',
            stdin: '100 s o -20 p',
            expected: '0/100 online',
            match: 'lines',
          },
          {
            name: 'Restart leaves output at zero',
            stdin: '100 s o 60 x s p',
            expected: '0/100 online',
            match: 'lines',
          },
        ],
        sourceRules: [
          {
            description: 'uses an explicit single-argument constructor',
            pattern: 'explicit\\s+Reactor\\s*\\(',
            mustMatch: true,
            violationMessage: 'Mark the one-argument constructor `explicit`.',
          },
          {
            description: 'delegates to the two-argument constructor',
            pattern: ':\\s*Reactor\\s*\\{',
            mustMatch: true,
            violationMessage:
              'The one-argument constructor should delegate: `explicit Reactor(int maxOutput) : Reactor { maxOutput, 0 } {}`.',
          },
        ],
        hints: [
          'Put the clamping logic in the two-argument constructor and delegate to it.',
          '`setOutput` returns early when offline — before any clamping.',
          '`stop()` must zero the output as well as clearing the flag.',
        ],
      },
    },
  ],
};
