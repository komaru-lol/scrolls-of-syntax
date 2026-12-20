import type { Zone } from '../types';

export const zone19: Zone = {
  id: 'zone-19',
  chapter: 'Chapter 19+',
  chapterTitle: 'Dynamic Memory, Operators, Inheritance and Modern C++',
  codename: 'The Core Sanctum',
  summary:
    'Dynamic allocation, smart pointers and RAII, operator overloading, copy semantics, move semantics, inheritance, virtual functions, and std::optional.',
  story:
    'The Core Sanctum holds ARCHON itself. Here the constructs allocate their own memory, define their own grammar, and speak through interfaces they share with constructs they have never met. Restore the last Scroll and the archive ship sails again.',
  badge: {
    id: 'badge-scrollkeeper',
    name: 'Scrollkeeper Prime',
    glyph: '✦',
    description: 'Restored ARCHON and mastered modern C++ fundamentals.',
  },
  crystals: 60,
  missions: [
    {
      id: 'z19-m1',
      title: 'Dynamic Memory',
      lesson: '19.1 / 19.2 — Dynamic memory allocation with new and delete',
      kind: 'concept',
      xp: 65,
      tagline: 'Memory whose lifetime you control — and must end.',
      briefing: `Until now, every object's lifetime was decided by scope. **Dynamic allocation** lets you decide instead:

\`\`\`cpp
int* value { new int { 42 } };    // allocated on the heap
std::cout << *value;
delete value;                      // released
value = nullptr;                   // so you cannot use it by accident
\`\`\`

\`new\` returns a pointer to a new object that lives until you \`delete\` it — across function boundaries, for as long as you like.

### Arrays

\`\`\`cpp
int* buffer { new int[100] {} };
delete[] buffer;        // note the [] — mismatching new/delete forms is UB
\`\`\`

### The four ways this goes wrong

1. **Leak** — losing the last pointer without deleting. The memory is unusable until the program exits.
2. **Dangling pointer** — using a pointer after \`delete\`. Undefined behaviour; often appears to work.
3. **Double delete** — deleting twice. Usually corrupts the allocator and crashes somewhere unrelated.
4. **Mismatched forms** — \`delete\` on \`new[]\`, or vice versa.

And crucially: an early \`return\` or a thrown exception between \`new\` and \`delete\` skips the \`delete\` entirely.

\`\`\`cpp
void process()
{
    int* buffer { new int[1000] };

    if (somethingWrong())
        return;             // LEAK

    mayThrow();             // LEAK

    delete[] buffer;
}
\`\`\`

### The modern answer

**Do not write \`new\` and \`delete\` in ordinary code.** Use:

- \`std::vector\` for a dynamic array,
- \`std::string\` for text,
- \`std::unique_ptr\` / \`std::make_unique\` for a single owned object.

Each releases its memory in a destructor, which the compiler calls on *every* exit path. That is RAII, and it is why well-written modern C++ does not leak.

You still need to understand \`new\`/\`delete\` because you will read code that uses them — and because the smart pointers are built on them.`,
      objectives: [
        'Explain dynamic allocation and its failure modes',
        'Justify preferring RAII containers',
      ],
      questions: [
        {
          id: 'z19-m1-q1',
          kind: 'choice',
          prompt: 'What happens to memory from `new` if you never call `delete`?',
          options: [
            'It is freed when the pointer goes out of scope',
            'It leaks — it stays allocated until the program exits',
            'The compiler warns and frees it',
            'It is garbage collected',
          ],
          answerIndex: 1,
          explanation:
            'The pointer\'s lifetime and the object\'s lifetime are unrelated. Losing the pointer loses the only way to free the memory.',
        },
        {
          id: 'z19-m1-q2',
          kind: 'choice',
          prompt: 'Why does an exception thrown between `new` and `delete` leak?',
          options: [
            'Exceptions disable the allocator',
            'Stack unwinding destroys local *objects*, but a raw pointer\'s destruction does not free what it points at',
            'It does not leak — the runtime cleans up',
            'Only if the exception is uncaught',
          ],
          answerIndex: 1,
          explanation:
            'Destroying a raw pointer destroys an address, nothing more. A smart pointer\'s destructor is what turns unwinding into cleanup.',
        },
        {
          id: 'z19-m1-q3',
          kind: 'choice',
          prompt: 'What should you use instead of `new int[n]` for a run-time-sized sequence?',
          options: ['`std::array`', '`std::vector`', '`malloc`', 'A static buffer'],
          answerIndex: 1,
          explanation:
            '`std::vector` allocates dynamically, grows if needed, and frees in its destructor. `std::array` needs a compile-time length.',
        },
      ],
    },
    {
      id: 'z19-m2',
      title: 'Smart Pointers and RAII',
      lesson: '19.3 / 22.x — std::unique_ptr and ownership',
      kind: 'code',
      xp: 115,
      tagline: 'Ownership you cannot forget.',
      briefing: `\`\`\`cpp
#include <memory>

auto probe { std::make_unique<Probe>(7) };   // constructs Probe{7} on the heap

probe->scan();          // use it like a pointer
(*probe).scan();        // same
if (probe) …            // null check

// no delete — the destructor frees it when 'probe' goes out of scope
\`\`\`

\`std::unique_ptr\` represents **exclusive ownership**: exactly one unique_ptr owns the object, and when it dies the object dies.

### It cannot be copied — only moved

\`\`\`cpp
auto a { std::make_unique<Probe>(1) };
auto b { a };                     // ERROR — that would be two owners
auto c { std::move(a) };          // OK — ownership transferred; 'a' is now null
\`\`\`

The compiler enforces single ownership. That is the whole point.

### Prefer make_unique

\`\`\`cpp
std::make_unique<Probe>(7)        // one allocation, exception-safe
std::unique_ptr<Probe>(new Probe{7})   // works, but why
\`\`\`

### Passing around

\`\`\`cpp
void inspect(const Probe& probe);              // just needs to look — pass the object
void consume(std::unique_ptr<Probe> probe);    // takes ownership — pass std::move(p)
\`\`\`

A function that only reads should take a reference, not a smart pointer; ownership is not its concern.

### The others

- \`std::shared_ptr\` — reference-counted shared ownership. Use when ownership genuinely is shared; it costs an atomic counter.
- \`std::weak_ptr\` — a non-owning observer of a shared_ptr, used to break reference cycles.

**Default to \`unique_ptr\`.** Reach for \`shared_ptr\` when you can name the second owner.

### Your mission

Write \`class Probe\` with a private id, a constructor printing \`spin-up <id>\`, a destructor printing
\`spin-down <id>\`, and \`void scan() const\` printing \`scan <id>\`.

\`main\` reads \`n\`, then builds \`n\` probes with \`std::make_unique\` into a
\`std::vector<std::unique_ptr<Probe>>\` and scans each in order. It then releases them one at a time
from the back with \`probes.pop_back()\` until the vector is empty, and prints \`cleared\`.

Each \`pop_back()\` destroys one \`unique_ptr\`, and that destructor deletes its probe — so the probes
spin down in reverse order, before \`main\` ever returns.

\`\`\`text
Input:  2

Output: spin-up 1
        spin-up 2
        scan 1
        scan 2
        spin-down 2
        spin-down 1
        cleared
\`\`\``,
      objectives: [
        'Create owned objects with std::make_unique',
        'Store unique_ptrs in a container and observe automatic cleanup',
      ],
      challenge: {
        starter: `#include <iostream>
#include <memory>
#include <vector>

class Probe
{
private:
    int m_id {};

public:
    // constructor, destructor, scan() const
    
};

int main()
{
    int n {};
    std::cin >> n;

    std::vector<std::unique_ptr<Probe>> probes {};

    // Build n probes, scan each, then pop them one at a time and print "cleared".
    
    return 0;
}
`,
        solution: `#include <iostream>
#include <memory>
#include <vector>

class Probe
{
private:
    int m_id {};

public:
    explicit Probe(int id)
        : m_id { id }
    {
        std::cout << "spin-up " << m_id << '\\n';
    }

    ~Probe()
    {
        std::cout << "spin-down " << m_id << '\\n';
    }

    void scan() const
    {
        std::cout << "scan " << m_id << '\\n';
    }
};

int main()
{
    int n {};
    std::cin >> n;

    std::vector<std::unique_ptr<Probe>> probes {};

    for (int i { 1 }; i <= n; ++i)
        probes.push_back(std::make_unique<Probe>(i));

    for (const auto& probe : probes)
        probe->scan();

    while (!probes.empty())
        probes.pop_back();

    std::cout << "cleared" << '\\n';

    return 0;
}
`,
        tests: [
          {
            name: 'Two probes',
            stdin: '2',
            expected:
              'spin-up 1\nspin-up 2\nscan 1\nscan 2\nspin-down 2\nspin-down 1\ncleared',
            match: 'lines',
          },
          { name: 'No probes', stdin: '0', expected: 'cleared', match: 'lines' },
          {
            name: 'One probe',
            stdin: '1',
            expected: 'spin-up 1\nscan 1\nspin-down 1\ncleared',
            match: 'lines',
          },
        ],
        sourceRules: [
          {
            description: 'uses std::make_unique',
            pattern: 'std\\s*::\\s*make_unique\\s*<',
            mustMatch: true,
            violationMessage: 'Create each probe with `std::make_unique<Probe>(i)` — never a raw `new`.',
          },
          {
            description: 'avoids raw delete',
            pattern: '\\bdelete\\b',
            mustMatch: false,
            violationMessage: 'No `delete` is needed — the unique_ptrs release their probes themselves.',
          },
          {
            description: 'iterates without copying the pointers',
            pattern: 'const\\s+auto\\s*&',
            mustMatch: true,
            violationMessage:
              'Iterate with `for (const auto& probe : probes)` — a unique_ptr cannot be copied.',
          },
        ],
        hints: [
          'A `unique_ptr` cannot be copied, so the range-based loop must take `const auto&`.',
          '`pop_back()` destroys the last element, and that `unique_ptr`\'s destructor deletes its probe.',
          'Ids run 1..n — start the loop at 1.',
        ],
      },
    },
    {
      id: 'z19-m3',
      title: 'Operator Overloading',
      lesson: '21.1 / 21.4 — Overloading operators',
      kind: 'code',
      xp: 120,
      tagline: 'Give your type a grammar.',
      briefing: `Operators are functions with punctuation for names, and you may define them for your own types:

\`\`\`cpp
class Vec2
{
public:
    int x {};
    int y {};
};

Vec2 operator+(const Vec2& a, const Vec2& b)      // non-member
{
    return Vec2 { a.x + b.x, a.y + b.y };
}

Vec2 sum { a + b };     // calls operator+(a, b)
\`\`\`

### Member or non-member?

- **Non-member** when the left operand is not your type, or for symmetry (\`+\`, \`-\`, \`==\`). A non-member \`+\` allows implicit conversion on *both* sides.
- **Member** when the operator modifies the object: \`+=\`, \`-=\`, \`=\`, \`[]\`, \`()\`, \`->\`.

\`\`\`cpp
Vec2& operator+=(const Vec2& other)   // member
{
    x += other.x;
    y += other.y;
    return *this;                      // chaining, as always
}
\`\`\`

Implement \`+\` in terms of \`+=\` so the arithmetic exists in one place.

### Stream output

\`operator<<\` must be a non-member, because the left operand is the stream:

\`\`\`cpp
std::ostream& operator<<(std::ostream& out, const Vec2& v)
{
    out << '(' << v.x << ',' << v.y << ')';
    return out;      // so that chaining works
}
\`\`\`

Make it a \`friend\` if it needs private members.

### Comparison

\`\`\`cpp
bool operator==(const Vec2& a, const Vec2& b) { return a.x == b.x && a.y == b.y; }
bool operator!=(const Vec2& a, const Vec2& b) { return !(a == b); }
\`\`\`

Since C++20, defining \`==\` gives you \`!=\` automatically, and \`auto operator<=>(const Vec2&) const = default;\` generates all four relational operators.

### The rule of good taste

Overload an operator only when its meaning is **obvious and conventional**. \`+\` on a vector type: clear. \`+\` meaning "send over the network": a trap for every reader.

You cannot invent new operators, change precedence, or overload \`.\`, \`::\`, \`?:\` or \`sizeof\`.

### Your mission

Define \`struct Vec2 { int x {}; int y {}; };\` with:

- non-member \`operator+\` and \`operator-\`
- non-member \`operator==\`
- non-member \`operator<<\` printing \`(x,y)\`

\`main\` reads two vectors as \`x1 y1 x2 y2\` and prints their sum, their difference, and \`equal=<yes|no>\`.

\`\`\`text
Input:  1 2 3 4

Output: (4,6)
        (-2,-2)
        equal=no
\`\`\``,
      objectives: [
        'Overload arithmetic, comparison and stream operators',
        'Choose member versus non-member correctly',
      ],
      challenge: {
        starter: `#include <iostream>

struct Vec2
{
    int x {};
    int y {};
};

// operator+, operator-, operator==, operator<<


int main()
{
    Vec2 a {};
    Vec2 b {};
    std::cin >> a.x >> a.y >> b.x >> b.y;

    // Print a + b, a - b, equal=
    
    return 0;
}
`,
        solution: `#include <iostream>

struct Vec2
{
    int x {};
    int y {};
};

Vec2 operator+(const Vec2& a, const Vec2& b)
{
    return Vec2 { a.x + b.x, a.y + b.y };
}

Vec2 operator-(const Vec2& a, const Vec2& b)
{
    return Vec2 { a.x - b.x, a.y - b.y };
}

bool operator==(const Vec2& a, const Vec2& b)
{
    return a.x == b.x && a.y == b.y;
}

std::ostream& operator<<(std::ostream& out, const Vec2& v)
{
    out << '(' << v.x << ',' << v.y << ')';
    return out;
}

int main()
{
    Vec2 a {};
    Vec2 b {};
    std::cin >> a.x >> a.y >> b.x >> b.y;

    std::cout << (a + b) << '\\n';
    std::cout << (a - b) << '\\n';
    std::cout << "equal=" << ((a == b) ? "yes" : "no") << '\\n';

    return 0;
}
`,
        tests: [
          { name: 'Different vectors', stdin: '1 2 3 4', expected: '(4,6)\n(-2,-2)\nequal=no', match: 'lines' },
          { name: 'Equal vectors', stdin: '5 5 5 5', expected: '(10,10)\n(0,0)\nequal=yes', match: 'lines' },
          { name: 'Zero vectors', stdin: '0 0 0 0', expected: '(0,0)\n(0,0)\nequal=yes', match: 'lines' },
          {
            name: 'Negative components',
            stdin: '-3 7 2 -1',
            expected: '(-1,6)\n(-5,8)\nequal=no',
            match: 'lines',
          },
        ],
        sourceRules: [
          {
            description: 'overloads operator<<',
            pattern: 'std\\s*::\\s*ostream\\s*&\\s*operator\\s*<<',
            mustMatch: true,
            violationMessage:
              'Define `std::ostream& operator<<(std::ostream& out, const Vec2& v)` as a non-member.',
          },
          {
            description: 'overloads operator+',
            pattern: 'operator\\s*\\+\\s*\\(',
            mustMatch: true,
            violationMessage: 'Define `operator+` for Vec2.',
          },
          {
            description: 'overloads operator==',
            pattern: 'operator\\s*==\\s*\\(',
            mustMatch: true,
            violationMessage: 'Define `operator==` for Vec2.',
          },
        ],
        hints: [
          '`operator<<` must return the stream by reference so that `<< a << b` chains.',
          'Take both operands as `const Vec2&` and return a new Vec2 by value.',
          'Parenthesise `(a + b)` inside the output expression — `<<` binds tighter than you might expect.',
        ],
      },
    },
    {
      id: 'z19-m4',
      title: 'Copy and Move Semantics',
      lesson: '22.1 / 22.3 — Copy constructors, move semantics and the rule of five',
      kind: 'concept',
      xp: 70,
      tagline: 'Who owns what, and what happens when it is handed over.',
      briefing: `When an object is copied, the compiler uses the **copy constructor** and **copy assignment operator**. If you do not write them, it generates member-wise versions — which is exactly right for \`Vec2\` and exactly wrong for a class holding a raw pointer:

\`\`\`cpp
class Buffer
{
    int* m_data { nullptr };
public:
    explicit Buffer(int n) : m_data { new int[n] {} } {}
    ~Buffer() { delete[] m_data; }
};

Buffer a { 10 };
Buffer b { a };     // member-wise copy: both now hold the SAME pointer
                    // both destructors delete it → double free
\`\`\`

### The rule of five

If you write any of these, you almost certainly need all five:

1. destructor
2. copy constructor — \`Buffer(const Buffer& other)\`
3. copy assignment — \`Buffer& operator=(const Buffer& other)\`
4. move constructor — \`Buffer(Buffer&& other) noexcept\`
5. move assignment — \`Buffer& operator=(Buffer&& other) noexcept\`

### The rule of zero — far better

Hold your resources in types that already manage themselves (\`std::vector\`, \`std::string\`, \`std::unique_ptr\`) and write **none** of the five. The compiler-generated versions then do the right thing automatically.

### Move semantics

\`\`\`cpp
std::vector<int> a { /* a million elements */ };
std::vector<int> b { a };              // copy — allocates and copies everything
std::vector<int> c { std::move(a) };   // move — steals the pointer; O(1)
\`\`\`

A **move** transfers the internals and leaves the source in a valid but unspecified state. After \`std::move(a)\`, \`a\` is still a vector you may destroy or assign to, but you must not assume anything about its contents.

Moves happen automatically from temporaries:

\`\`\`cpp
std::vector<int> makeData();
std::vector<int> data { makeData() };    // moved, not copied — nothing to do
\`\`\`

\`std::move\` does not move anything; it is a cast that says "I am done with this, you may take its guts".

### \`&&\` — rvalue references

\`Buffer(Buffer&& other)\` binds to temporaries and to anything you have \`std::move\`d. That is how the compiler distinguishes "copy this, I still need it" from "take it".`,
      objectives: [
        'Explain the rule of five and prefer the rule of zero',
        'Describe what std::move does and does not do',
      ],
      questions: [
        {
          id: 'z19-m4-q1',
          kind: 'choice',
          prompt: 'A class holds a raw `int*` from `new[]` and has a destructor that deletes it. What does the compiler-generated copy constructor do?',
          options: [
            'Deep-copies the array',
            'Copies the pointer, so two objects own the same memory and both destructors delete it',
            'Is deleted automatically',
            'Throws at run time',
          ],
          answerIndex: 1,
          explanation:
            'Member-wise copy copies the address. The double free is why the rule of five exists — and why holding a `std::vector` instead is better.',
        },
        {
          id: 'z19-m4-q2',
          kind: 'choice',
          prompt: 'What does `std::move(x)` actually do?',
          options: [
            'Moves x immediately',
            'Casts x to an rvalue reference, allowing an overload that takes `&&` to be chosen',
            'Frees x',
            'Copies x and destroys the original',
          ],
          answerIndex: 1,
          explanation:
            'It performs no work at all. The move happens inside whatever move constructor or move assignment then gets selected.',
        },
        {
          id: 'z19-m4-q3',
          kind: 'choice',
          prompt: 'What is the "rule of zero"?',
          options: [
            'Never use classes',
            'Hold resources in self-managing types so the compiler-generated special members are already correct',
            'Always write all five special members',
            'Avoid destructors',
          ],
          answerIndex: 1,
          explanation:
            'If every member cleans up after itself, the default destructor, copies and moves are all correct — and there is no hand-written resource code to get wrong.',
        },
      ],
    },
    {
      id: 'z19-m5',
      title: 'Inheritance',
      lesson: '24.1 / 24.2 — Introduction to inheritance',
      kind: 'concept',
      xp: 65,
      tagline: 'Is-a, not has-a.',
      briefing: `**Inheritance** derives a new class from an existing one:

\`\`\`cpp
class Module
{
public:
    explicit Module(int id) : m_id { id } {}
    int id() const { return m_id; }

protected:               // accessible to derived classes, not to the outside
    int m_id {};
};

class Thruster : public Module
{
public:
    Thruster(int id, int power)
        : Module { id }          // base must be initialized first
        , m_power { power }
    {
    }

private:
    int m_power {};
};
\`\`\`

A \`Thruster\` **is a** \`Module\`: it has everything Module has, plus its own additions. A \`Thruster*\` converts implicitly to a \`Module*\`.

### Construction and destruction order

Base constructor → derived constructor. Destruction is the reverse: derived destructor → base destructor. The base must be initialized in the derived constructor's initializer list, before any derived member.

### protected

\`private\` members are invisible even to derived classes; \`protected\` members are visible to them but not to outside code. Use \`protected\` sparingly — it couples derived classes to the base's representation, so changing it breaks them.

### public, protected, private inheritance

\`\`\`cpp
class D : public B      // is-a; nearly always what you want
class D : private B     // implemented-in-terms-of; prefer composition
\`\`\`

### Prefer composition

Inheritance is the tightest coupling in the language. If the relationship is not genuinely "is-a" — if you are inheriting to reuse code — hold a member instead:

\`\`\`cpp
class Thruster
{
    Module m_module;      // has-a: simpler, more flexible
};
\`\`\`

The classic test: can every \`Thruster\` be used wherever a \`Module\` is expected, without surprising anyone? If not, do not inherit.`,
      objectives: [
        'Derive a class and initialize its base',
        'Choose between inheritance and composition',
      ],
      questions: [
        {
          id: 'z19-m5-q1',
          kind: 'choice',
          prompt: 'In what order do constructors run for `class Thruster : public Module`?',
          options: [
            'Thruster, then Module',
            'Module (base) first, then Thruster (derived)',
            'Whichever is listed first in the initializer list',
            'Undefined',
          ],
          answerIndex: 1,
          explanation:
            'The base sub-object must be fully constructed before the derived constructor body runs. Destruction is the exact reverse.',
        },
        {
          id: 'z19-m5-q2',
          kind: 'choice',
          prompt: 'What does `protected` grant that `private` does not?',
          options: [
            'Access from anywhere in the file',
            'Access from derived classes',
            'Access from friend functions',
            'Nothing — they are synonyms',
          ],
          answerIndex: 1,
          explanation:
            'Derived classes can reach protected members. That convenience couples them to the base\'s internals, so a narrow protected interface is better than wide protected data.',
        },
        {
          id: 'z19-m5-q3',
          kind: 'choice',
          prompt: 'When should you prefer composition over inheritance?',
          options: [
            'Always — inheritance is obsolete',
            'When the relationship is "has-a" or you are only reusing code, rather than a genuine "is-a"',
            'Only for small classes',
            'When the base has no virtual functions',
          ],
          answerIndex: 1,
          explanation:
            'Inheritance commits you to the base\'s whole interface for every derived object. If substitutability is not required, a member is looser and easier to change.',
        },
      ],
    },
    {
      id: 'z19-m6',
      title: 'Virtual Functions and Polymorphism',
      lesson: '25.1 / 25.2 — Virtual functions and polymorphism',
      kind: 'code',
      xp: 135,
      tagline: 'One call, many behaviours.',
      briefing: `Without \`virtual\`, the function called is chosen by the **static** type:

\`\`\`cpp
class Module { public: std::string name() const { return "module"; } };
class Thruster : public Module { public: std::string name() const { return "thruster"; } };

Thruster t {};
Module& ref { t };
ref.name();              // "module" — chosen by the type of 'ref'
\`\`\`

Mark the function \`virtual\` and the **dynamic** type decides:

\`\`\`cpp
class Module
{
public:
    virtual std::string name() const { return "module"; }
    virtual ~Module() = default;         // CRITICAL — see below
};

class Thruster : public Module
{
public:
    std::string name() const override { return "thruster"; }
};

ref.name();              // "thruster"
\`\`\`

### override

\`override\` tells the compiler you intend to replace a base virtual. If the signature does not match one — a missing \`const\`, a different parameter type — it is a compile error instead of a silent new function that is never called. **Always write \`override\`.** (And then drop the redundant \`virtual\`.)

### Virtual destructors

If you ever delete a derived object through a base pointer, the base destructor **must** be virtual:

\`\`\`cpp
Module* m { new Thruster {} };
delete m;        // without a virtual destructor: UB, the Thruster part is never destroyed
\`\`\`

Rule: a class meant to be a polymorphic base gets \`virtual ~Base() = default;\`.

### Pure virtual and abstract classes

\`\`\`cpp
class Module
{
public:
    virtual std::string name() const = 0;    // pure virtual: no implementation
    virtual ~Module() = default;
};
\`\`\`

A class with a pure virtual function is **abstract**: it cannot be instantiated, only derived from. Any derived class must implement every pure virtual, or it is abstract too. This is how C++ expresses an interface.

### Slicing — the trap

\`\`\`cpp
void take(Module m);          // BY VALUE
Thruster t {};
take(t);                      // the Thruster part is sliced off; m is just a Module
\`\`\`

Polymorphism requires a reference or a pointer. Passing a polymorphic type **by value** silently discards the derived part.

### Your mission

Write an abstract \`class Module\` with pure virtual \`std::string_view name() const\` and
\`int draw() const\` (power draw), plus a virtual destructor.

Derive:

- \`class Thruster\` — name \`"thruster"\`, draw = \`power * 2\`
- \`class Sensor\` — name \`"sensor"\`, draw = \`range\`

\`main\` reads \`n\`, then \`n\` lines of \`<kind> <value>\` where kind is \`t\` or \`s\`, storing each as a
\`std::unique_ptr<Module>\` in a vector. Print each module as \`<name> draw=<draw>\`, then
\`total=<sum of draws>\`.

\`\`\`text
Input:
3
t 10
s 40
t 5

Output:
thruster draw=20
sensor draw=40
thruster draw=10
total=70
\`\`\``,
      objectives: [
        'Define an abstract base class with pure virtual functions',
        'Call virtual functions through base pointers',
      ],
      challenge: {
        starter: `#include <iostream>
#include <memory>
#include <string_view>
#include <vector>

class Module
{
public:
    // pure virtual name() and draw(), virtual destructor
    
};

// class Thruster : public Module
// class Sensor : public Module


int main()
{
    int n {};
    std::cin >> n;

    std::vector<std::unique_ptr<Module>> modules {};

    
    return 0;
}
`,
        solution: `#include <iostream>
#include <memory>
#include <string_view>
#include <vector>

class Module
{
public:
    virtual std::string_view name() const = 0;
    virtual int draw() const = 0;
    virtual ~Module() = default;
};

class Thruster : public Module
{
private:
    int m_power {};

public:
    explicit Thruster(int power)
        : m_power { power }
    {
    }

    std::string_view name() const override
    {
        return "thruster";
    }

    int draw() const override
    {
        return m_power * 2;
    }
};

class Sensor : public Module
{
private:
    int m_range {};

public:
    explicit Sensor(int range)
        : m_range { range }
    {
    }

    std::string_view name() const override
    {
        return "sensor";
    }

    int draw() const override
    {
        return m_range;
    }
};

int main()
{
    int n {};
    std::cin >> n;

    std::vector<std::unique_ptr<Module>> modules {};

    for (int i { 0 }; i < n; ++i)
    {
        char kind {};
        int value {};
        std::cin >> kind >> value;

        if (kind == 't')
            modules.push_back(std::make_unique<Thruster>(value));
        else if (kind == 's')
            modules.push_back(std::make_unique<Sensor>(value));
    }

    int total { 0 };

    for (const auto& module : modules)
    {
        std::cout << module->name() << " draw=" << module->draw() << '\\n';
        total += module->draw();
    }

    std::cout << "total=" << total << '\\n';

    return 0;
}
`,
        tests: [
          {
            name: 'Mixed modules',
            stdin: '3\nt 10\ns 40\nt 5',
            expected: 'thruster draw=20\nsensor draw=40\nthruster draw=10\ntotal=70',
            match: 'lines',
          },
          { name: 'No modules', stdin: '0\n', expected: 'total=0', match: 'lines' },
          { name: 'Single sensor', stdin: '1\ns 7', expected: 'sensor draw=7\ntotal=7', match: 'lines' },
          {
            name: 'Only thrusters',
            stdin: '2\nt 1\nt 2',
            expected: 'thruster draw=2\nthruster draw=4\ntotal=6',
            match: 'lines',
          },
        ],
        sourceRules: [
          {
            description: 'declares pure virtual functions',
            pattern: 'virtual[^;]*=\\s*0\\s*;',
            mustMatch: true,
            violationMessage:
              'Make `name()` and `draw()` pure virtual (`= 0`) so Module is an abstract interface.',
          },
          {
            description: 'declares a virtual destructor',
            pattern: 'virtual\\s+~\\s*Module\\s*\\(',
            mustMatch: true,
            violationMessage:
              'Add `virtual ~Module() = default;` — deleting a derived object through a base pointer needs it.',
          },
          {
            description: 'uses override in the derived classes',
            pattern: '\\boverride\\b',
            mustMatch: true,
            violationMessage: 'Mark the derived implementations `override`.',
          },
        ],
        hints: [
          'An abstract class cannot be instantiated — only `std::unique_ptr<Module>` holding a derived object.',
          '`module->name()` through a base pointer calls the derived override.',
          'Store the modules in creation order; the output follows the input order.',
        ],
      },
    },
    {
      id: 'z19-m7',
      title: 'std::optional and Safe Returns',
      lesson: '26.x — std::optional and expressing absence',
      kind: 'code',
      xp: 115,
      tagline: 'A value, or honestly nothing.',
      briefing: `How do you return "no result"? The traditional answers are all bad: a sentinel like \`-1\` (what if \`-1\` is valid?), a bool out-parameter (easy to ignore), or a null pointer (what is it pointing at?).

\`\`\`cpp
#include <optional>

std::optional<int> parsePositive(std::string_view text)
{
    int value { /* … */ };

    if (value <= 0)
        return std::nullopt;       // explicitly: no value

    return value;
}
\`\`\`

### Using it

\`\`\`cpp
const auto result { parsePositive(input) };

if (result)                        // or result.has_value()
    std::cout << *result;          // or result.value()

std::cout << result.value_or(0);   // a default when empty
\`\`\`

\`*result\` on an empty optional is undefined behaviour; \`result.value()\` throws \`std::bad_optional_access\`. Check, or use \`value_or\`.

### Why it is better

The type itself says the result may be absent, so the compiler and every reader can see it — and you cannot use the value without acknowledging the possibility. No sentinel to document, no out-parameter to forget.

### Costs

\`std::optional<T>\` stores a \`T\` plus a flag, so it is slightly larger. It cannot hold a reference. For "failed, and here is why", \`std::expected<T, E>\` (C++23) or an exception is the better tool.

### Your mission

Write \`std::optional<int> firstAbove(const std::vector<int>& values, int threshold)\` returning the
first value strictly greater than the threshold, or \`std::nullopt\`.

\`main\` reads \`n\`, then \`n\` integers, then a threshold, and prints \`found=<value>\` or \`found=none\`.
Then print \`safe=<value or 0>\` using \`value_or\`.

\`\`\`text
Input:
4
1 2 30 4
10

Output:
found=30
safe=30
\`\`\`

With a threshold of 100:

\`\`\`text
found=none
safe=0
\`\`\``,
      objectives: [
        'Return std::optional instead of a sentinel value',
        'Consume an optional safely',
      ],
      challenge: {
        starter: `#include <iostream>
#include <optional>
#include <vector>

// std::optional<int> firstAbove(const std::vector<int>& values, int threshold)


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

    // found= and safe=
    
    return 0;
}
`,
        solution: `#include <iostream>
#include <optional>
#include <vector>

std::optional<int> firstAbove(const std::vector<int>& values, int threshold)
{
    for (const int value : values)
    {
        if (value > threshold)
            return value;
    }

    return std::nullopt;
}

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

    const std::optional<int> found { firstAbove(values, threshold) };

    std::cout << "found=";
    if (found)
        std::cout << *found;
    else
        std::cout << "none";
    std::cout << '\\n';

    std::cout << "safe=" << found.value_or(0) << '\\n';

    return 0;
}
`,
        tests: [
          { name: 'Found', stdin: '4\n1 2 30 4\n10', expected: 'found=30\nsafe=30', match: 'lines' },
          { name: 'Not found', stdin: '4\n1 2 30 4\n100', expected: 'found=none\nsafe=0', match: 'lines' },
          { name: 'Empty vector', stdin: '0\n5', expected: 'found=none\nsafe=0', match: 'lines' },
          {
            name: 'Zero is a valid result',
            stdin: '2\n-5 0\n-1',
            expected: 'found=0\nsafe=0',
            match: 'lines',
          },
        ],
        sourceRules: [
          {
            description: 'returns std::optional',
            pattern: 'std\\s*::\\s*optional\\s*<\\s*int\\s*>\\s+firstAbove',
            mustMatch: true,
            violationMessage: 'Declare `std::optional<int> firstAbove(const std::vector<int>&, int)`.',
          },
          {
            description: 'returns std::nullopt for absence',
            pattern: 'std\\s*::\\s*nullopt',
            mustMatch: true,
            violationMessage: 'Return `std::nullopt` when nothing qualifies — not a sentinel like -1.',
          },
          {
            description: 'uses value_or',
            pattern: 'value_or\\s*\\(',
            mustMatch: true,
            violationMessage: 'Print the safe line with `found.value_or(0)`.',
          },
        ],
        hints: [
          'Returning a plain `int` from a function declared `std::optional<int>` wraps it automatically.',
          'The last test is the point of optional: 0 is a real answer, and a sentinel of 0 could not express it.',
          'Check `if (found)` before dereferencing with `*found`.',
        ],
      },
    },
    {
      id: 'z19-m8',
      title: 'ARCHON Restored',
      lesson: 'Final trial',
      kind: 'code',
      xp: 200,
      tagline: 'Everything you have learned, in one program.',
      briefing: `### The last Scroll

ARCHON's manifest system needs rebuilding. This trial uses enums, structs, classes, inheritance,
virtual dispatch, smart pointers, vectors, algorithms and lambdas together.

Build:

\`\`\`cpp
enum class Priority { low, normal, critical };
\`\`\`

An abstract \`class Task\`:

- pure virtual \`std::string_view label() const\`
- pure virtual \`int cost() const\`
- \`Priority priority() const\` — concrete, returns the stored priority
- a protected or private \`Priority m_priority\`, set by a constructor
- a virtual destructor

Two derived tasks:

- \`class Repair\` — label \`"repair"\`, cost = \`units * 3\`
- \`class Scan\` — label \`"scan"\`, cost = \`units + 1\`

\`main\` reads \`n\`, then \`n\` lines of \`<kind> <units> <priority>\` where kind is \`r\` or \`s\` and priority is
\`0\`, \`1\` or \`2\`. Store each task as a \`std::unique_ptr<Task>\`.

Then:

1. Sort the tasks by **descending priority**, breaking ties by **ascending cost**.
2. Print each as \`<label> p<priority-number> cost=<cost>\`.
3. Print \`total=<sum of all costs>\` using \`std::accumulate\`.
4. Print \`critical=<count of critical tasks>\` using \`std::count_if\`.

\`\`\`text
Input:
4
r 2 1
s 9 2
r 1 2
s 4 0

Output:
repair p2 cost=3
scan p2 cost=10
repair p1 cost=6
scan p0 cost=5
total=24
critical=2
\`\`\`

Sorting a vector of \`unique_ptr\` works: \`std::sort\` moves the elements, and a unique_ptr is movable.
Your comparator takes \`const std::unique_ptr<Task>&\` on both sides.`,
      objectives: [
        'Integrate inheritance, smart pointers and algorithms in one program',
        'Sort polymorphic objects with a multi-key comparator',
      ],
      challenge: {
        starter: `#include <algorithm>
#include <iostream>
#include <memory>
#include <numeric>
#include <string_view>
#include <vector>

// enum class Priority { low, normal, critical };

// class Task  (abstract)
// class Repair : public Task
// class Scan : public Task


int main()
{
    int n {};
    std::cin >> n;

    // Read the tasks, sort, report.
    
    return 0;
}
`,
        solution: `#include <algorithm>
#include <iostream>
#include <memory>
#include <numeric>
#include <string_view>
#include <vector>

enum class Priority
{
    low,
    normal,
    critical,
};

class Task
{
private:
    Priority m_priority { Priority::normal };

public:
    explicit Task(Priority priority)
        : m_priority { priority }
    {
    }

    virtual std::string_view label() const = 0;
    virtual int cost() const = 0;

    Priority priority() const
    {
        return m_priority;
    }

    virtual ~Task() = default;
};

class Repair : public Task
{
private:
    int m_units {};

public:
    Repair(int units, Priority priority)
        : Task { priority }
        , m_units { units }
    {
    }

    std::string_view label() const override
    {
        return "repair";
    }

    int cost() const override
    {
        return m_units * 3;
    }
};

class Scan : public Task
{
private:
    int m_units {};

public:
    Scan(int units, Priority priority)
        : Task { priority }
        , m_units { units }
    {
    }

    std::string_view label() const override
    {
        return "scan";
    }

    int cost() const override
    {
        return m_units + 1;
    }
};

Priority toPriority(int value)
{
    if (value <= 0)
        return Priority::low;
    if (value == 1)
        return Priority::normal;
    return Priority::critical;
}

int main()
{
    int n {};
    std::cin >> n;

    std::vector<std::unique_ptr<Task>> tasks {};

    for (int i { 0 }; i < n; ++i)
    {
        char kind {};
        int units {};
        int priorityValue {};
        std::cin >> kind >> units >> priorityValue;

        const Priority priority { toPriority(priorityValue) };

        if (kind == 'r')
            tasks.push_back(std::make_unique<Repair>(units, priority));
        else if (kind == 's')
            tasks.push_back(std::make_unique<Scan>(units, priority));
    }

    std::sort(tasks.begin(), tasks.end(),
              [](const std::unique_ptr<Task>& a, const std::unique_ptr<Task>& b)
              {
                  if (a->priority() != b->priority())
                      return static_cast<int>(a->priority()) > static_cast<int>(b->priority());
                  return a->cost() < b->cost();
              });

    for (const auto& task : tasks)
    {
        std::cout << task->label()
                  << " p" << static_cast<int>(task->priority())
                  << " cost=" << task->cost() << '\\n';
    }

    const int total { std::accumulate(tasks.begin(), tasks.end(), 0,
                                      [](int acc, const std::unique_ptr<Task>& task)
                                      {
                                          return acc + task->cost();
                                      }) };

    std::cout << "total=" << total << '\\n';

    const auto critical { std::count_if(tasks.begin(), tasks.end(),
                                        [](const std::unique_ptr<Task>& task)
                                        {
                                            return task->priority() == Priority::critical;
                                        }) };

    std::cout << "critical=" << critical << '\\n';

    return 0;
}
`,
        tests: [
          {
            name: 'Four tasks',
            stdin: '4\nr 2 1\ns 9 2\nr 1 2\ns 4 0',
            expected:
              'repair p2 cost=3\nscan p2 cost=10\nrepair p1 cost=6\nscan p0 cost=5\ntotal=24\ncritical=2',
            match: 'lines',
          },
          { name: 'No tasks', stdin: '0\n', expected: 'total=0\ncritical=0', match: 'lines' },
          {
            name: 'Single critical repair',
            stdin: '1\nr 5 2',
            expected: 'repair p2 cost=15\ntotal=15\ncritical=1',
            match: 'lines',
          },
          {
            name: 'Tie broken by cost',
            stdin: '2\nr 4 1\ns 2 1',
            expected: 'scan p1 cost=3\nrepair p1 cost=12\ntotal=15\ncritical=0',
            match: 'lines',
          },
          {
            name: 'All low priority',
            stdin: '3\ns 1 0\ns 2 0\nr 3 0',
            expected:
              'scan p0 cost=2\nscan p0 cost=3\nrepair p0 cost=9\ntotal=14\ncritical=0',
            match: 'lines',
          },
        ],
        sourceRules: [
          {
            description: 'declares a scoped enumeration',
            pattern: 'enum\\s+class\\s+Priority',
            mustMatch: true,
            violationMessage: 'Define `enum class Priority { low, normal, critical };`.',
          },
          {
            description: 'uses an abstract base',
            pattern: 'virtual[^;]*=\\s*0\\s*;',
            mustMatch: true,
            violationMessage: 'Task must declare pure virtual `label()` and `cost()`.',
          },
          {
            description: 'uses unique_ptr',
            pattern: 'std\\s*::\\s*unique_ptr\\s*<\\s*Task\\s*>',
            mustMatch: true,
            violationMessage: 'Own the tasks with `std::unique_ptr<Task>`.',
          },
          {
            description: 'uses std::sort',
            pattern: 'std\\s*::\\s*sort\\s*\\(',
            mustMatch: true,
            violationMessage: 'Order the tasks with `std::sort` and a comparator.',
          },
          {
            description: 'avoids raw new and delete',
            pattern: '\\bdelete\\b',
            mustMatch: false,
            violationMessage: 'No manual `delete` — the unique_ptrs own the tasks.',
          },
        ],
        hints: [
          'A scoped enum has no implicit int conversion — `static_cast<int>(priority)` for comparing and printing.',
          'Sort descending by priority, then ascending by cost; the second test of the comparator runs only when priorities are equal.',
          '`std::accumulate` with a lambda lets you sum a projection: `acc + task->cost()`.',
          'Compare with strict `>` and `<` only — a comparator using `>=` is not a strict weak ordering and can make std::sort read past the end of the range.',
        ],
      },
    },
    {
      id: 'z19-walk',
      title: 'The Block and the Pointer',
      lesson: 'Chapter 19 — memory walk',
      kind: 'memory',
      xp: 160,
      tagline: 'A dangling pointer looks exactly like a working one. Here is the only difference.',
      briefing: `\`delete\` is the one operation in C++ whose effect you genuinely cannot see from the code. The pointer afterwards looks identical to the pointer before — same variable, same value, no warning — and dereferencing it is undefined behaviour that very often appears to work, right up until it does not.

This walk shows the thing the code hides. The program is instrumented to report its own stack and heap, and it is compiled and run in your browser before the first box appears, so the addresses are the ones it actually used.

Watch the last two steps in particular. One pointer gets set to \`nullptr\` and one does not, and the diagram shows precisely what that is worth.

Note what the freed block does **not** show: a value. Reading memory after \`delete\` is undefined behaviour, so the walk refuses to do it — it would be committing the exact mistake it is warning you about in order to illustrate it.`,
      objectives: [
        'See that `new` puts the value somewhere the pointer is not',
        'See what `delete` changes and, more importantly, what it leaves alone',
        'Say why setting a pointer to `nullptr` after `delete` is worth doing',
      ],
      walk: {
        subject: 'What `new` and `delete` actually do',
        premise: 'Six snapshots, one heap block, and two pointers that end up very different.',
        code: `#include <iostream>

int main()
{
    MV_FRAME("main");

    int* cell { nullptr };
    MV_WATCH(cell, "int*");
    MV_SNAPSHOT("A pointer with nowhere to point");

    cell = new int { 7 };
    MV_NEW(cell, sizeof(int), "new int");
    MV_SNAPSHOT("new builds the value somewhere else entirely");

    *cell = 21;
    MV_SNAPSHOT("The pointer is on the stack; the value never was");

    int* second { cell };
    MV_WATCH(second, "int*");
    MV_SNAPSHOT("Two pointers, one block");

    delete cell;
    MV_DELETE(cell);
    MV_SNAPSHOT("delete frees the block and leaves both pointers dangling");

    cell = nullptr;
    MV_SNAPSHOT("Only one of them was made safe");

    std::cout << "block released\\n";

    return 0;
}
`,
        steps: [
          {
            label: 'A pointer with nowhere to point',
            note: 'One box on the stack, holding `nullptr`. The heap is empty. `nullptr` is a real, checkable value meaning "deliberately nowhere" — quite different from a pointer that was never given one.',
          },
          {
            label: 'new builds the value somewhere else entirely',
            note: 'A block appears in the heap holding 7, and `cell` now holds its address. Look at how far apart the two addresses are: the stack and the heap are different regions, and `new` is how you put something in the second one.',
          },
          {
            label: 'The pointer is on the stack; the value never was',
            note: '`*cell = 21` changed the heap block and left `cell` untouched — same address as before. The arrow moved nothing; only what it points at changed.',
          },
          {
            label: 'Two pointers, one block',
            note: 'Copying a pointer copies the address, not the thing. Two boxes on the stack now hold the same number, and there is still exactly one block in the heap. Nothing is reference-counted; nothing knows how many pointers are watching.',
          },
          {
            label: 'delete frees the block and leaves both pointers dangling',
            note: 'The block is marked freed and its value is no longer shown — reading it now would be undefined behaviour. Note what did **not** change: both pointers still hold the old address. `delete` releases the block; it does nothing whatsoever to the variables pointing at it.',
          },
          {
            label: 'Only one of them was made safe',
            note: '`cell` is `nullptr` and can be checked. `second` still holds the dead address and looks, in every way the program can observe, exactly like a working pointer. That is why the advice is to null a pointer after deleting it — and why a second pointer to the same block makes that advice almost useless on its own. Ownership is what smart pointers are for.',
          },
        ],
        questions: [
          {
            id: 'z19-walk-q1',
            kind: 'choice',
            prompt: 'After `delete cell;`, what had changed about the `cell` variable itself?',
            options: [
              'Nothing — it still held the same address',
              'It was set to `nullptr` automatically',
              'It was removed from the stack',
              'Its value became undefined and the diagram showed it as empty',
            ],
            answerIndex: 0,
            explanation:
              '`delete` acts on the block, not the pointer. The variable was still sitting on the stack holding the same number it held before, which is exactly what makes a dangling pointer so hard to spot: nothing about it looks different.',
          },
          {
            id: 'z19-walk-q2',
            kind: 'choice',
            prompt: 'Why did the diagram stop showing a value for the freed block?',
            options: [
              'Reading freed memory is undefined behaviour, so the walk does not do it',
              'The memory was zeroed by `delete`',
              'The block was removed from the heap entirely',
              'The value is only hidden until the block is reused',
            ],
            answerIndex: 0,
            explanation:
              'The walk reports what the program can legally observe. After `delete`, reading through that pointer is undefined behaviour — so showing a value would mean performing the exact mistake the lesson is about. In a real program the old bytes are often still there, which is why dereferencing a dangling pointer so often appears to work.',
          },
          {
            id: 'z19-walk-q3',
            kind: 'choice',
            prompt: 'After the final step, which pointer could be checked safely before use?',
            options: [
              '`cell`, because it was set to `nullptr`',
              '`second`, because it was never deleted',
              'Both, because the block was released cleanly',
              'Neither — a pointer can never be checked',
            ],
            answerIndex: 0,
            explanation:
              '`if (cell != nullptr)` now tells you something true. The same test on `second` returns true and tells you nothing, because it holds a non-null address to a block that no longer exists. There is no way to ask a pointer whether what it points at is still alive.',
          },
          {
            id: 'z19-walk-q4',
            kind: 'multi',
            prompt: 'What does this walk show about who owns the heap block?',
            options: [
              'Nothing in the program tracks how many pointers refer to the block',
              '`delete` must be called exactly once, by whoever is responsible for it',
              'Copying a pointer copies the address but creates no new block',
              'The block is released automatically when the last pointer goes out of scope',
            ],
            answerIndices: [0, 1, 2],
            explanation:
              'A raw pointer carries no ownership information at all, and nothing is released automatically — that only happens with a smart pointer, which is the whole reason they exist. Calling `delete` twice on the same block is undefined behaviour, and never calling it is a leak, so exactly one owner has to be responsible.',
          },
        ],
      },
    },
  ],
};
