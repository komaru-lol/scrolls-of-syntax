import type { Zone } from '../types';

export const zone00: Zone = {
  id: 'zone-00',
  chapter: 'Chapter 0',
  chapterTitle: 'Introduction / Getting Started',
  codename: 'Dock Zero — The Cold Boot',
  summary:
    'What a C++ program is, how source becomes a running program, and what the compiler, linker and standard library each do.',
  story:
    'Emergency lighting. You wake in a cryo-bay aboard the archive ship *Theseus*. The central intelligence, ARCHON, is speaking in fragments: its source code has shattered into Scrolls of Syntax scattered across the decks above you. Dock Zero still has power. Start here.',
  badge: {
    id: 'badge-cold-boot',
    name: 'Cold Boot',
    glyph: '⏻',
    description: 'Brought the archive terminal back online and ran your first program.',
  },
  crystals: 10,
  missions: [
    {
      id: 'z00-m1',
      title: 'Signal from ARCHON',
      lesson: '0.1 — Introduction to these tutorials',
      kind: 'briefing',
      xp: 20,
      tagline: 'The ship speaks. Barely.',
      briefing: `> *"Cadet… I am ARCHON. My source has… frag—mented. Nineteen decks. Recover the Scrolls."*

Here is the deal. Every scroll you recover is a **real C++ skill**, and the archive terminal in front of you runs a **real C++ compiler** — clang, compiled to WebAssembly, running inside this page. Nothing is simulated. When your code fails to compile, it fails for the same reason it would on a workstation.

The decks ahead follow a deliberate order, from "what is a statement" to templates, classes, containers and algorithms. Each deck assumes the one before it.

### How a mission works

- **Concept checks** — short questions with an explanation after every answer, right or wrong.
- **Code challenges** — you write C++, press *Compile & Run*, and the real compiler judges it.

You earn XP for both, Code Crystals for finishing a deck, and badges for mastering specific topics.`,
      objectives: [
        'Understand what this game expects of you',
        'Know that the compiler in this page is the real thing',
      ],
    },
    {
      id: 'z00-m2',
      title: 'Anatomy of a Program',
      lesson: '0.2 — Introduction to programs and programming languages',
      kind: 'concept',
      xp: 45,
      tagline: 'Before you repair the machine, learn what it is made of.',
      briefing: `A **program** is a list of instructions a computer carries out. The CPU only understands **machine code** — raw numbers. Nobody writes that by hand any more.

Instead we write **source code** in a high-level language such as C++, in ordinary text files, and a **compiler** translates it into machine code.

### Why C++

C++ is *compiled* (translated ahead of time, not interpreted line-by-line while running) and *statically typed* (the type of every variable is fixed and known while compiling). That combination is why it stays the language of choice for games, operating systems, databases and anything where microseconds matter: the compiler can check a great deal before your program ever runs, and the result runs directly on the hardware with no interpreter in the way.

C++ is also **portable**: the same source can be compiled for different machines. That is exactly what is happening here — your code is compiled for WebAssembly and runs in this browser tab.`,
      objectives: [
        'Distinguish source code, machine code and the compiler',
        'Explain what "compiled" and "statically typed" buy you',
      ],
      questions: [
        {
          id: 'z00-m2-q1',
          kind: 'choice',
          prompt: 'What does a compiler actually do?',
          options: [
            'Runs your source code one line at a time',
            'Translates your source code into machine code the CPU can execute',
            'Formats your source code so it is easier to read',
            'Downloads the libraries your program needs',
          ],
          answerIndex: 1,
          explanation:
            'A compiler translates (compiles) human-readable source code into machine code. Running the source line-by-line is what an *interpreter* does — Python and JavaScript work that way. C++ is compiled ahead of time, which is one reason it is fast.',
          hint: 'Think about the difference between a translator and a narrator.',
        },
        {
          id: 'z00-m2-q2',
          kind: 'choice',
          prompt: '"C++ is statically typed" means that…',
          options: [
            'Variables cannot be changed once set',
            'The type of every variable is known at compile time',
            'All variables are stored in static memory',
            'Types are decided while the program runs',
          ],
          answerIndex: 1,
          explanation:
            'Static typing means types are fixed and known when the program is compiled, so the compiler can reject `int x = "hello";` before you ever run it. A variable whose *value* cannot change is `const` — a separate idea you will meet on the Immutable Archive deck.',
        },
        {
          id: 'z00-m2-q3',
          kind: 'choice',
          prompt: 'Which statement about portability is true?',
          options: [
            'C++ source can be compiled for different kinds of machine',
            'A compiled C++ program runs unchanged on any machine',
            'C++ programs must be recompiled every time they are run',
            'C++ cannot target anything other than desktop computers',
          ],
          answerIndex: 0,
          explanation:
            'The *source* is portable; the *compiled output* is not. Machine code is built for one target architecture. That is why this game ships a compiler that targets WebAssembly: same source, different target.',
        },
      ],
    },
    {
      id: 'z00-m3',
      title: 'The Build Pipeline',
      lesson: '0.5 — Introduction to the compiler, linker, and libraries',
      kind: 'concept',
      xp: 55,
      tagline: 'Two machines stand between your text and a running program.',
      briefing: `Turning your \`.cpp\` file into a program takes two distinct tools. Knowing which one is complaining is half of debugging.

### 1. The compiler

Reads each source file on its own and checks that it is valid C++ — syntax, types, everything. If it is, the compiler emits an **object file** (\`.o\`) holding the machine code for *that file alone*.

A compiler error always points at a line in your source:

\`\`\`text
main.cpp:4:14: error: expected ';' at end of declaration
\`\`\`

### 2. The linker

Takes every object file plus any **libraries** and stitches them into one executable. Its job is to connect each *call* to the matching *definition*.

A linker error has no line number, because the problem is not on any one line — something was promised and never delivered:

\`\`\`text
wasm-ld: error: undefined symbol: calculateDrift()
\`\`\`

### The standard library

The **C++ Standard Library** ships with every compiler: \`std::cout\` for output, \`std::string\` for text, \`std::vector\` for growable arrays, and much more. You get at it by including a **header**:

\`\`\`cpp
#include <iostream>   // now std::cout exists
\`\`\`

When you press *Compile & Run*, this page runs exactly that pipeline: **clang** (compiler) → **wasm-ld** (linker) → run.`,
      objectives: [
        'Tell a compiler error from a linker error at a glance',
        'Know what a header `#include` brings in',
      ],
      questions: [
        {
          id: 'z00-m3-q1',
          kind: 'choice',
          prompt: 'You forgot a semicolon. Which tool complains?',
          options: ['The linker', 'The compiler', 'The operating system', 'Nothing — it is only a warning'],
          answerIndex: 1,
          explanation:
            'Missing punctuation is a *syntax* problem, caught by the compiler, which reports the exact file, line and column. The linker never sees your source text at all.',
        },
        {
          id: 'z00-m3-q2',
          kind: 'choice',
          prompt:
            'You declare `int readCore();` and call it, but never write its body. Which error appears?',
          options: [
            "A compiler error: 'readCore' has no definition",
            'A linker error: undefined symbol readCore()',
            'A runtime crash the first time it is called',
            'No error — the function returns 0',
          ],
          answerIndex: 1,
          explanation:
            'The declaration is a promise that a definition exists *somewhere*, so the compiler is satisfied. The linker is the one that has to find the body — and when it cannot, you get "undefined symbol". This is the classic reason to understand which tool is speaking.',
          hint: 'The compiler only ever looks at one file. Who has to connect the pieces?',
        },
        {
          id: 'z00-m3-q3',
          kind: 'fill',
          prompt:
            'Complete the line that makes `std::cout` available:\n\n`#include <______>`',
          accepted: ['iostream', '<iostream>'],
          explanation:
            '`<iostream>` declares the standard input/output streams — `std::cout`, `std::cin`, `std::cerr`. Standard C++ headers have no `.h` suffix.',
        },
        {
          id: 'z00-m3-q4',
          kind: 'choice',
          prompt: 'What is in an object (`.o`) file?',
          options: [
            'The complete, runnable program',
            'Machine code for one source file, not yet connected to anything else',
            'A human-readable copy of your source',
            'The compiler settings used to build the project',
          ],
          answerIndex: 1,
          explanation:
            'Each source file compiles to its own object file. Calls to code living elsewhere are left as unresolved references for the linker to fill in.',
        },
      ],
    },
    {
      id: 'z00-m4',
      title: 'Cold Boot',
      lesson: '0.6 — Installing an IDE / your first program',
      kind: 'code',
      xp: 80,
      tagline: 'Make the terminal say something. Anything.',
      briefing: `The archive terminal is live. Time for the oldest ritual in programming.

Here is the smallest complete C++ program that produces output:

\`\`\`cpp
#include <iostream>

int main()
{
    std::cout << "Hello, world!\\n";
    return 0;
}
\`\`\`

Line by line:

- \`#include <iostream>\` — a **preprocessor directive**. Before compiling, it pastes in the declarations for the I/O streams. It has no semicolon.
- \`int main()\` — every C++ program starts by calling the function named \`main\`, which returns an \`int\`. There is exactly one.
- \`std::cout << "…"\` — \`std::cout\` is the console output stream; \`<<\` shoves data into it.
- \`\\n\` — inside a string, this is one character: a newline.
- \`return 0;\` — the **exit code** handed back to the operating system. \`0\` means success.

### Your mission

Make the program print exactly:

\`\`\`text
ARCHON online
\`\`\``,
      objectives: [
        'Write, compile and run a complete C++ program',
        'Use `std::cout` and `\\n` to produce an exact line of output',
      ],
      challenge: {
        starter: `#include <iostream>

int main()
{
    // Print exactly: ARCHON online
    
    return 0;
}
`,
        solution: `#include <iostream>

int main()
{
    std::cout << "ARCHON online\\n";
    return 0;
}
`,
        tests: [
          {
            name: 'Prints the boot message',
            expected: 'ARCHON online',
            match: 'lines',
            failureHint:
              'Check spelling and capitalisation — output is compared character by character.',
          },
          {
            name: 'Exactly one line, nothing else',
            expected: 'ARCHON online\n',
            match: 'exact',
            failureHint:
              'The program must print that line and nothing more — no extra text, no second newline.',
          },
        ],
        sourceRules: [
          {
            description: 'uses std::cout',
            pattern: 'std\\s*::\\s*cout',
            mustMatch: true,
            violationMessage:
              'This mission is about `std::cout`. Send your text to the console with `std::cout << …`.',
          },
        ],
        hints: [
          'Inside `main`, write `std::cout << ` followed by your text in double quotes.',
          'Strings need double quotes: `"ARCHON online"`. Finish the statement with a semicolon.',
          'Full line: `std::cout << "ARCHON online\\n";`',
        ],
      },
    },
  ],
};
