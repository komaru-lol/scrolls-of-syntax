import type { Zone } from '../types';

export const zone15: Zone = {
  id: 'zone-15',
  chapter: 'Chapter 15',
  chapterTitle: 'More on Classes',
  codename: 'The Deep Workshop',
  summary:
    'The hidden `this` pointer, header/source separation, nested types, destructors, static members, and friend functions.',
  story:
    'The Deep Workshop is where ARCHON refined its constructs: lifetimes that clean up after themselves, counters shared by every instance, and the private doors it granted to a trusted few.',
  badge: {
    id: 'badge-deep-smith',
    name: 'Deep Smith',
    glyph: '⚒',
    description: 'Mastered the finer mechanics of classes.',
  },
  crystals: 40,
  missions: [
    {
      id: 'z15-m1',
      title: 'The Hidden this Pointer',
      lesson: '15.1 — The hidden "this" pointer',
      kind: 'concept',
      xp: 60,
      tagline: 'Every member function has a secret parameter.',
      briefing: `When you write:

\`\`\`cpp
counter.increment();
\`\`\`

the compiler effectively calls \`Counter::increment(&counter)\`. Inside, that address is available as \`this\`:

\`\`\`cpp
void increment()
{
    ++m_value;          // shorthand for
    ++this->m_value;    // this
}
\`\`\`

\`this\` is a **pointer to the implicit object**, so member access uses \`->\`. In a \`const\` member function, \`this\` points to const.

### When you actually need it

**1. Disambiguating a shadowed name:**

\`\`\`cpp
void setValue(int value) { this->value = value; }   // member = parameter
\`\`\`

(The \`m_\` prefix removes the need for this.)

**2. Returning the object for chaining:**

\`\`\`cpp
class Builder
{
public:
    Builder& withWidth(int w)  { m_width = w;  return *this; }
    Builder& withHeight(int h) { m_height = h; return *this; }
};

builder.withWidth(10).withHeight(20);
\`\`\`

Note \`*this\` — dereferencing the pointer to get the object, returned by reference.

**3. Passing the object to something else:**

\`\`\`cpp
registry.add(this);
\`\`\`

### What it is not

\`this\` is not a variable you can assign to, and it never appears in a static member function — there is no object. In a non-member function there is no \`this\` at all.`,
      objectives: [
        'Explain what `this` is and when it is needed',
        'Return `*this` to support method chaining',
      ],
      questions: [
        {
          id: 'z15-m1-q1',
          kind: 'choice',
          prompt: 'What is the type of `this` inside a `const` member function of `class Tank`?',
          options: ['`Tank*`', '`const Tank*`', '`Tank* const`', '`const Tank&`'],
          answerIndex: 1,
          explanation:
            'It points to a const object, so members cannot be modified through it. (Strictly `const Tank* const` — the pointer itself is also non-reassignable.)',
        },
        {
          id: 'z15-m1-q2',
          kind: 'choice',
          prompt: 'To support `b.withWidth(10).withHeight(20);`, what should `withWidth` return?',
          options: ['`void`', '`Builder` by value', '`Builder&`, returning `*this`', '`Builder*`, returning `this`'],
          answerIndex: 2,
          explanation:
            'Returning a reference to the same object lets the next call act on it. Returning by value would copy and the chained calls would modify the copy.',
        },
        {
          id: 'z15-m1-q3',
          kind: 'choice',
          prompt: 'Why is `this` unavailable in a static member function?',
          options: [
            'Static functions cannot access members',
            'A static member function is called on the class, not on an object — there is no implicit object',
            '`this` is only available in constructors',
            'It is available, but const',
          ],
          answerIndex: 1,
          explanation:
            '`Counter::total()` has no object to point at. That is why static member functions can only touch static members.',
        },
      ],
    },
    {
      id: 'z15-m2',
      title: 'Headers and Source Files',
      lesson: '15.2 — Classes and header files',
      kind: 'concept',
      xp: 55,
      tagline: 'Interface in the header, work in the source.',
      briefing: `A class in a real project is usually split:

\`\`\`cpp
// Tank.h
#ifndef TANK_H
#define TANK_H

class Tank
{
private:
    int m_capacity {};
    int m_level {};

public:
    Tank(int capacity, int level);   // declaration only

    void fill(int litres);
    int level() const { return m_level; }   // trivial: define inline
};

#endif
\`\`\`

\`\`\`cpp
// Tank.cpp
#include "Tank.h"

Tank::Tank(int capacity, int level)
    : m_capacity { capacity }, m_level { level }
{
}

void Tank::fill(int litres)
{
    m_level += litres;
    if (m_level > m_capacity) m_level = m_capacity;
}
\`\`\`

Note the \`Tank::\` qualifier — it says which class the function belongs to.

### Why this works despite the ODR

A member function **defined inside the class body** is implicitly \`inline\`, so including the header in many translation units is fine. A function defined **outside** the class body in a header is not, and you get duplicate-definition link errors — define it in the .cpp, or mark it \`inline\`.

The class *definition* itself is exempt: a type may be defined in every translation unit, as long as every definition is identical.

### What goes where

- **Header:** the class definition, trivial one-line functions, templates (which must be visible where instantiated).
- **Source:** everything non-trivial. Changing it only recompiles that one file.

### Header guards

\`#ifndef\`/\`#define\`/\`#endif\`, or the near-universal \`#pragma once\`. Without one, a header included twice in a translation unit redefines the class and fails to compile.

**Everything in this game is a single file,** so you will write classes inline — but structure your real projects this way.`,
      objectives: [
        'Split a class between header and source',
        'Explain header guards and the implicit inline rule',
      ],
      questions: [
        {
          id: 'z15-m2-q1',
          kind: 'choice',
          prompt: 'Why can a member function defined *inside* the class body live in a header included by many .cpp files?',
          options: [
            'Headers are exempt from the one-definition rule',
            'Such functions are implicitly `inline`',
            'The linker deduplicates all functions',
            'It cannot — that is always an error',
          ],
          answerIndex: 1,
          explanation:
            'Implicit `inline` permits identical definitions across translation units. A function defined outside the class in a header needs an explicit `inline`.',
        },
        {
          id: 'z15-m2-q2',
          kind: 'choice',
          prompt: 'What does `Tank::` mean in `void Tank::fill(int litres) { … }`?',
          options: [
            'It creates a new Tank',
            'It identifies `fill` as a member of class Tank, defined outside the class body',
            'It makes the function static',
            'It is a namespace alias',
          ],
          answerIndex: 1,
          explanation:
            'The qualified name tells the compiler this definition belongs to the member declared in `Tank`, giving the body access to `this` and the members.',
        },
        {
          id: 'z15-m2-q3',
          kind: 'choice',
          prompt: 'What happens if a header with a class definition has no header guard and is included twice?',
          options: [
            'Nothing — the compiler skips duplicates',
            'A compile error: redefinition of the class',
            'A link error only',
            'The second include silently wins',
          ],
          answerIndex: 1,
          explanation:
            'A class may be defined only once per translation unit. The guard (or `#pragma once`) makes repeated inclusion a no-op.',
        },
      ],
    },
    {
      id: 'z15-m3',
      title: 'Destructors',
      lesson: '15.4 — Introduction to destructors',
      kind: 'code',
      xp: 105,
      tagline: 'Cleanup that cannot be forgotten.',
      briefing: `A **destructor** runs automatically when an object is destroyed:

\`\`\`cpp
class Channel
{
public:
    explicit Channel(int id) : m_id { id }
    {
        std::cout << "open " << m_id << '\\n';
    }

    ~Channel()                      // no parameters, no return type
    {
        std::cout << "close " << m_id << '\\n';
    }

private:
    int m_id {};
};
\`\`\`

A class has exactly one destructor; it cannot be overloaded.

### When it runs

- A local object: at the end of its scope.
- A member: when the enclosing object is destroyed.
- A \`new\`-ed object: on \`delete\` — and **not before**.

Destruction is in **reverse order of construction**:

\`\`\`cpp
{
    Channel a { 1 };    // open 1
    Channel b { 2 };    // open 2
}                       // close 2, then close 1
\`\`\`

### Why it matters — RAII

**Resource Acquisition Is Initialization**: acquire a resource in the constructor, release it in the destructor. Then the resource is released on *every* exit path — an early \`return\`, a thrown exception, anything.

This is why \`std::vector\`, \`std::string\` and \`std::unique_ptr\` never leak: their destructors free their memory, and the compiler guarantees the call.

### Caveats

- A destructor must not throw.
- \`std::exit()\` destroys no local objects — their destructors never run.
- If your class manages a raw resource, you probably need the copy constructor and copy assignment too (the "rule of three").

### Your mission

Write \`class Channel\` printing \`open <id>\` from its constructor and \`close <id>\` from its destructor.

\`main\` reads \`n\`, then inside a block creates \`n\` channels with ids \`1..n\` one after another using a nested helper — specifically, write \`void openChannels(int remaining, int nextId)\` which, while \`remaining > 0\`, creates a local \`Channel { nextId }\` and recurses with \`remaining - 1, nextId + 1\`. The recursion means all \`n\` channels are alive at once, and they close in reverse as the calls unwind.

\`\`\`text
Input:  3
Output: open 1
        open 2
        open 3
        close 3
        close 2
        close 1
\`\`\``,
      objectives: [
        'Write a destructor',
        'Observe reverse-order destruction',
      ],
      challenge: {
        starter: `#include <iostream>

class Channel
{
private:
    int m_id {};

public:
    // constructor prints "open <id>", destructor prints "close <id>"
    
};

void openChannels(int remaining, int nextId)
{
    
}

int main()
{
    int n {};
    std::cin >> n;

    openChannels(n, 1);

    return 0;
}
`,
        solution: `#include <iostream>

class Channel
{
private:
    int m_id {};

public:
    explicit Channel(int id)
        : m_id { id }
    {
        std::cout << "open " << m_id << '\\n';
    }

    ~Channel()
    {
        std::cout << "close " << m_id << '\\n';
    }
};

void openChannels(int remaining, int nextId)
{
    if (remaining <= 0)
        return;

    Channel channel { nextId };
    openChannels(remaining - 1, nextId + 1);
}

int main()
{
    int n {};
    std::cin >> n;

    openChannels(n, 1);

    return 0;
}
`,
        tests: [
          {
            name: 'Three channels',
            stdin: '3',
            expected: 'open 1\nopen 2\nopen 3\nclose 3\nclose 2\nclose 1',
            match: 'lines',
          },
          { name: 'One channel', stdin: '1', expected: 'open 1\nclose 1', match: 'lines' },
          { name: 'No channels', stdin: '0', expected: '', match: 'lines' },
          {
            name: 'Two channels',
            stdin: '2',
            expected: 'open 1\nopen 2\nclose 2\nclose 1',
            match: 'lines',
          },
        ],
        sourceRules: [
          {
            description: 'defines a destructor',
            pattern: '~\\s*Channel\\s*\\(',
            mustMatch: true,
            violationMessage: 'Define `~Channel()` to print the closing message.',
          },
        ],
        hints: [
          'The destructor is `~Channel()` — no parameters, no return type.',
          'Create the local `Channel` *before* recursing, so it is still alive during the nested calls.',
          'Each local channel is destroyed as its call returns, giving reverse order for free.',
        ],
      },
    },
    {
      id: 'z15-m4',
      title: 'Static Members',
      lesson: '15.6 / 15.7 — Static member variables and functions',
      kind: 'code',
      xp: 110,
      tagline: 'State that belongs to the class, not the object.',
      briefing: `A **static data member** is shared by every object of the class — there is exactly one, whether you create a thousand objects or none:

\`\`\`cpp
class Probe
{
private:
    static inline int s_count { 0 };   // one shared counter
    int m_id {};

public:
    Probe() : m_id { ++s_count } {}

    static int count() { return s_count; }   // static member function
    int id() const { return m_id; }
};

Probe a {};
Probe b {};
std::cout << Probe::count();    // 2 — called on the class
\`\`\`

### Defining static members

A \`static\` data member is only *declared* in the class; it normally needs a definition in a source file:

\`\`\`cpp
int Probe::s_count { 0 };     // in exactly one .cpp
\`\`\`

Since C++17, \`static inline\` lets you define it inside the class, which is what you should prefer. (\`static constexpr\` is implicitly inline too.)

### Static member functions

- Called as \`Probe::count()\`, or on an object (\`a.count()\` — legal but misleading).
- Have **no \`this\`**, so they can use only static members.
- Cannot be \`const\` — there is no object to protect.

### Use for

- Instance counters and ID generators
- Class-wide configuration and limits
- Factory functions returning objects of the class
- Grouping related constants: \`static constexpr int maxProbes { 64 };\`

### Watch out

Static members are global state wearing a class's clothes: shared, with lifetime from program start to program end, and not thread-safe without care. Use them for genuinely class-wide facts, not as a convenient hiding place for globals.

### Your mission

Write \`class Probe\` which assigns each new probe the next id starting at 1, using a \`static inline\` counter. Provide \`int id() const\` and \`static int count()\`.

\`main\` reads \`n\`, creates \`n\` probes, printing each probe's id on its own line, then prints \`total=<count>\` using the **static** function called on the class.

\`\`\`text
Input:  3
Output: probe1
        probe2
        probe3
        total=3
\`\`\``,
      objectives: [
        'Declare a `static inline` data member',
        'Write and call a static member function',
      ],
      challenge: {
        starter: `#include <iostream>

class Probe
{
private:
    // static counter, m_id

public:
    // constructor, id(), static count()
    
};

int main()
{
    int n {};
    std::cin >> n;

    for (int i { 0 }; i < n; ++i)
    {
        
    }

    // print total=<count>
    
    return 0;
}
`,
        solution: `#include <iostream>

class Probe
{
private:
    static inline int s_count { 0 };
    int m_id {};

public:
    Probe()
        : m_id { ++s_count }
    {
    }

    int id() const
    {
        return m_id;
    }

    static int count()
    {
        return s_count;
    }
};

int main()
{
    int n {};
    std::cin >> n;

    for (int i { 0 }; i < n; ++i)
    {
        const Probe probe {};
        std::cout << "probe" << probe.id() << '\\n';
    }

    std::cout << "total=" << Probe::count() << '\\n';

    return 0;
}
`,
        tests: [
          { name: 'Three probes', stdin: '3', expected: 'probe1\nprobe2\nprobe3\ntotal=3', match: 'lines' },
          { name: 'No probes', stdin: '0', expected: 'total=0', match: 'lines' },
          { name: 'One probe', stdin: '1', expected: 'probe1\ntotal=1', match: 'lines' },
          {
            name: 'Five probes',
            stdin: '5',
            expected: 'probe1\nprobe2\nprobe3\nprobe4\nprobe5\ntotal=5',
            match: 'lines',
          },
        ],
        sourceRules: [
          {
            description: 'uses a static inline counter',
            pattern: 'static\\s+inline\\s+int',
            mustMatch: true,
            violationMessage:
              'Declare the shared counter as `static inline int s_count { 0 };` so it is defined in the class.',
          },
          {
            description: 'calls the static function on the class',
            pattern: 'Probe\\s*::\\s*count\\s*\\(',
            mustMatch: true,
            violationMessage: 'Print the total with `Probe::count()` — a static function belongs to the class.',
          },
        ],
        hints: [
          '`m_id { ++s_count }` increments the shared counter and uses the new value.',
          'Note the destruction of each probe does not decrement — `count()` reports probes ever created.',
          '`static int count()` must not be marked const.',
        ],
      },
    },
    {
      id: 'z15-m5',
      title: 'Friend Functions',
      lesson: '15.8 / 15.9 — Friend non-member functions and classes',
      kind: 'concept',
      xp: 55,
      tagline: 'A deliberate, documented exception.',
      briefing: `A **friend** is a function or class granted access to the private members of another class:

\`\`\`cpp
class Tank
{
private:
    int m_level {};

public:
    explicit Tank(int level) : m_level { level } {}

    friend void dump(const Tank& t);              // grant
    friend bool operator==(const Tank& a, const Tank& b);
};

void dump(const Tank& t)
{
    std::cout << t.m_level;     // allowed: it is a friend
}
\`\`\`

Key points:

- The \`friend\` declaration goes **inside** the class granting access — a class chooses its own friends; nothing can force its way in.
- A friend is **not a member**: no \`this\`, no \`Tank::\` qualifier, and access specifiers do not apply to the declaration (put it anywhere).
- Friendship is not inherited and not transitive.

### Friend classes

\`\`\`cpp
class Reactor
{
private:
    int m_core {};
    friend class Diagnostics;     // Diagnostics may see everything
};
\`\`\`

### When it is justified

Mostly for **operator overloads that cannot be members**, which you will meet later in your journey — \`operator<<\` for a stream, for instance, must take the stream as its left operand, so it cannot be a member of your class.

Also for two tightly coupled classes designed together, where splitting the implementation across both is the honest design.

### When it is not

If you reach for \`friend\` to avoid writing an accessor, or to let unrelated code poke at internals, the encapsulation was wrong to begin with. A friend expands the set of code that can break an invariant — keep the list short and deliberate.

**Prefer, in order:** a public member function → a non-member function using the public interface → a friend.`,
      objectives: [
        'Explain what friendship grants and who may grant it',
        'Judge when a friend is justified',
      ],
      questions: [
        {
          id: 'z15-m5-q1',
          kind: 'choice',
          prompt: 'Where must the `friend` declaration appear?',
          options: [
            'In the function that wants access',
            'Inside the class whose private members are being opened up',
            'In both',
            'In a header shared by both',
          ],
          answerIndex: 1,
          explanation:
            'Access is granted by the class, not taken by the function. Outside code cannot declare itself a friend of anything.',
        },
        {
          id: 'z15-m5-q2',
          kind: 'choice',
          prompt: 'Is a friend function a member of the class?',
          options: [
            'Yes, a private one',
            'No — it is a non-member with access to private members, and has no `this`',
            'Yes, but static',
            'Only if declared in the public section',
          ],
          answerIndex: 1,
          explanation:
            'It is an ordinary function. That is exactly why it suits operators whose left operand is not your class.',
        },
        {
          id: 'z15-m5-q3',
          kind: 'choice',
          prompt: 'Class A declares class B a friend, and B declares C a friend. Can C access A\'s privates?',
          options: [
            'Yes — friendship is transitive',
            'No — friendship is neither transitive nor inherited',
            'Only through B',
            'Only if C derives from B',
          ],
          answerIndex: 1,
          explanation:
            'Each grant is explicit and local. This is what keeps the set of code that can break A\'s invariant enumerable.',
        },
      ],
    },
    {
      id: 'z15-m6',
      title: 'The Workshop Trial',
      lesson: 'Chapter 15 summary and quiz',
      kind: 'code',
      xp: 135,
      tagline: 'this, static, destructors and friends in one machine.',
      briefing: `### Your mission

Build \`class Relay\` modelling a numbered signal relay:

- \`static inline int s_built { 0 };\` and \`static inline int s_live { 0 };\` — private
- \`int m_id {};\` and \`int m_charge {};\` — private
- \`Relay()\` — assigns the next id from \`s_built\`, increments \`s_live\`, prints \`built <id>\`
- \`~Relay()\` — decrements \`s_live\`, prints \`scrapped <id>\`
- \`Relay& charge(int amount)\` — adds to the charge (ignoring non-positive amounts) and returns \`*this\` so calls chain
- \`int id() const\`, \`int charge() const\` — wait: \`charge\` is taken, so name the accessor \`int level() const\`
- \`static int live()\` — how many relays currently exist
- \`friend void inspect(const Relay& relay);\` — a non-member printing \`relay<id> charge=<level>\` using the private members directly

\`main\` reads \`n\`, and in an inner scope creates \`n\` relays in a loop; each one is charged twice via a **chained** call (\`+10\` then \`+5\`) and inspected. After the loop, inside the same scope, print \`live=<n>\`. After the scope closes, print \`live=0\`.

Because each relay is a loop-local object it is destroyed at the end of each iteration, so \`live\` is 1 during each inspection.

\`\`\`text
Input:  2

Output: built 1
        relay1 charge=15
        scrapped 1
        built 2
        relay2 charge=15
        scrapped 2
        live=0
        live=0
\`\`\``,
      objectives: [
        'Combine static members, a destructor, chaining via `*this` and a friend function',
        'Reason about object lifetime inside a loop',
      ],
      challenge: {
        starter: `#include <iostream>

class Relay
{
private:
    static inline int s_built { 0 };
    static inline int s_live { 0 };
    int m_id {};
    int m_charge {};

public:
    // Relay(), ~Relay(), charge(int) returning Relay&, id(), level(), static live()
    // friend void inspect(const Relay& relay);
    
};

// void inspect(const Relay& relay)


int main()
{
    int n {};
    std::cin >> n;

    {
        for (int i { 0 }; i < n; ++i)
        {
            
        }

        std::cout << "live=" << Relay::live() << '\\n';
    }

    std::cout << "live=" << Relay::live() << '\\n';

    return 0;
}
`,
        solution: `#include <iostream>

class Relay
{
private:
    static inline int s_built { 0 };
    static inline int s_live { 0 };
    int m_id {};
    int m_charge {};

public:
    Relay()
        : m_id { ++s_built }
    {
        ++s_live;
        std::cout << "built " << m_id << '\\n';
    }

    ~Relay()
    {
        --s_live;
        std::cout << "scrapped " << m_id << '\\n';
    }

    Relay& charge(int amount)
    {
        if (amount > 0)
            m_charge += amount;

        return *this;
    }

    int id() const
    {
        return m_id;
    }

    int level() const
    {
        return m_charge;
    }

    static int live()
    {
        return s_live;
    }

    friend void inspect(const Relay& relay);
};

void inspect(const Relay& relay)
{
    std::cout << "relay" << relay.m_id << " charge=" << relay.m_charge << '\\n';
}

int main()
{
    int n {};
    std::cin >> n;

    {
        for (int i { 0 }; i < n; ++i)
        {
            Relay relay {};
            relay.charge(10).charge(5);
            inspect(relay);
        }

        std::cout << "live=" << Relay::live() << '\\n';
    }

    std::cout << "live=" << Relay::live() << '\\n';

    return 0;
}
`,
        tests: [
          {
            name: 'Two relays',
            stdin: '2',
            expected:
              'built 1\nrelay1 charge=15\nscrapped 1\nbuilt 2\nrelay2 charge=15\nscrapped 2\nlive=0\nlive=0',
            match: 'lines',
          },
          { name: 'No relays', stdin: '0', expected: 'live=0\nlive=0', match: 'lines' },
          {
            name: 'One relay',
            stdin: '1',
            expected: 'built 1\nrelay1 charge=15\nscrapped 1\nlive=0\nlive=0',
            match: 'lines',
          },
        ],
        sourceRules: [
          {
            description: 'returns *this for chaining',
            pattern: 'return\\s+\\*\\s*this',
            mustMatch: true,
            violationMessage: '`charge` must `return *this;` so that calls can be chained.',
          },
          {
            description: 'declares the friend function',
            pattern: 'friend\\s+void\\s+inspect',
            mustMatch: true,
            violationMessage: 'Grant access with `friend void inspect(const Relay& relay);` inside the class.',
          },
          {
            description: 'chains the two charge calls',
            pattern: 'charge\\s*\\(\\s*10\\s*\\)\\s*\\.\\s*charge\\s*\\(\\s*5\\s*\\)',
            mustMatch: true,
            violationMessage:
              'Charge the relay with a single chained expression: `relay.charge(10).charge(5);`.',
          },
        ],
        hints: [
          '`charge` returns `Relay&`, and its body ends with `return *this;`.',
          '`inspect` is a free function — no `Relay::` qualifier — but may read `relay.m_charge`.',
          'The relay is declared inside the loop body, so it is destroyed at the end of every iteration.',
        ],
      },
    },
  ],
};
