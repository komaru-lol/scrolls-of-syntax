# ✦ Scrolls of Syntax

**A gamified, story-driven C++ course that compiles and runs real C++ in your browser.**

Scrolls of Syntax teaches C++ from absolute zero to intermediate, following the
[learncpp.com](https://www.learncpp.com/) chapter sequence. Every chapter becomes a *Zone*
aboard the archive ship *Theseus*; every lesson becomes a short mission. Missions alternate
between **Concept Checks** (multiple choice, multi-select and fill-in-the-blank, with an
explanation for every answer) and **Code Challenges**, where you write C++ in an embedded
editor and it is compiled by a real **clang** — in a Web Worker, on your machine, with no
server anywhere.

- **144 missions** across **20 zones** — 67 hands-on code challenges, **5 boss fights** that
  close a zone under a clock, **4 prediction duels** where you say what a program prints before
  a real clang is allowed to answer, and **2 memory walks** that step through a running
  program's stack and heap
- **Real compilation**: clang + wasm-ld + libc++ running as WebAssembly, offline after the
  first load
- **Plain-language errors**: compiler diagnostics are translated into something a beginner
  can act on, with the raw message one click away
- **Progression**: XP, 21 ranks, Code Crystals, zone badges and achievements, all saved in
  `localStorage`
- **Streaks**: clear missions first-try with no hints and a combo multiplier builds, up to ×1.75

---

## Quick start

```bash
npm install        # also copies the ~110 MB WebAssembly toolchain into public/cdn
npm run dev        # http://localhost:5173
```

That is the whole setup. There is no backend, no database and no API key.

| Command | What it does |
|---|---|
| `npm run dev` | Dev server with hot reload, on port 5173 |
| `npm run build` | Type-check and produce a static bundle in `dist/` |
| `npm run preview` | Serve the production build on port 4173 |
| `npm test` | Unit tests (Vitest) — engine, state, markdown and curriculum integrity |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run verify:toolchain` | Boot the in-browser compiler and smoke-test it end to end |
| `npm run verify:curriculum` | Compile and run **every** reference solution against its own tests, boss phases included |

The two `verify:*` scripts drive a real browser and need Playwright, which is deliberately
not a project dependency because it downloads a browser:

```bash
npm i -D playwright && npx playwright install chromium
```

Run them with `npm run dev` already serving in another terminal.

### Continuous integration

`.github/workflows/ci.yml` runs the typecheck, the unit tests and the production build on
every pull request and on every push to `main`. It sets `SKIP_TOOLCHAIN_SYNC=1`, which tells
`postinstall` not to copy the toolchain payload: nothing in those three steps reads `public/cdn/` — only a
browser actually compiling C++ does — so CI saves ~110 MB of copying. The `verify:*` scripts
are not part of it; they need a real browser and the full payload, and `verify:curriculum`
takes around 25 minutes. They live in `.github/workflows/verify-browser.yml` instead, which
is manual (`workflow_dispatch`) and takes a `scope` of `toolchain`, `curriculum` or `both`.
It installs Playwright with `--no-save`, keeps the toolchain payload, starts the dev server,
and uploads `curriculum-report.json` as a run artifact.

Note that Vite's file watcher will reload the page if you edit anything under the project
root while a `verify:*` script is running, which kills it mid-run. Let it finish.

### Deploying

`npm run build` produces a fully static site. The host should send two headers, because the
toolchain uses `SharedArrayBuffer`:

```
Cross-Origin-Opener-Policy: same-origin
Cross-Origin-Embedder-Policy: require-corp
```

and serves `public/cdn/**` **without** `Content-Encoding` (the `.tar.br` bundles carry their
own Brotli framing — see `scripts/vite-plugin-toolchain.ts`, which does exactly this for the
dev and preview servers).

#### GitHub Pages

`.github/workflows/deploy-pages.yml` publishes the site on every push to `main`. Pages cannot
send those two headers, so `public/coi-serviceworker.js` ([coi-serviceworker][coi], MIT)
installs a service worker that re-serves every response with them; the page reloads once on a
first visit and is cross-origin isolated from then on. Where the server already sends the
headers — the dev server, `npm run preview`, a host with a `_headers` file — the shim detects
`crossOriginIsolated` and does nothing.

A project site is served from `/<repo>/` rather than `/`, so the workflow builds with
`--base`, and everything fetched at run time (the toolchain manifest included) is
base-relative. Nothing else about the build changes.

[coi]: https://github.com/gzuidhof/coi-serviceworker

---

## The curriculum

Each zone maps to a learncpp chapter. Within a zone, missions unlock in order; a zone unlocks
once the previous one is 70% complete.

| learncpp chapter | Topic | Zone | Missions |
|---|---|---|---|
| Chapter 0 | Introduction / Getting Started | Dock Zero — The Cold Boot | 4 |
| Chapter 1 | C++ Basics | Signal Bay | 8 |
| Chapter 2 | Functions and Files | The Modular Foundry | 7 |
| Chapter 3 | Debugging C++ Programs | Fault Line | 5 |
| Chapter 4 | Fundamental Data Types | The Elemental Vault | 8 |
| Chapter 5 | Constants and Strings | The Immutable Archive | 7 |
| Chapter 6 | Operators | The Operator Forge | 6 |
| Chapter 7 | Scope, Duration, and Linkage | The Warded Halls | 7 |
| Chapter 8 | Control Flow | The Branching Catacombs | 9 |
| Chapter 9 | Error Detection and Handling | The Quarantine Ward | 6 |
| Chapter 10 | Type Conversion, Aliases and Deduction | The Transmutation Chamber | 7 |
| Chapter 11 | Function Overloading and Templates | The Pattern Loom | 6 |
| Chapter 12 | References and Pointers | The Mirror Deck | 8 |
| Chapter 13 | Enums and Structs | The Constructs Yard | 7 |
| Chapter 14 | Introduction to Classes | The Living Machines | 6 |
| Chapter 15 | More on Classes | The Deep Workshop | 6 |
| Chapter 16 | Dynamic Arrays: `std::vector` | The Expanding Hold | 6 |
| Chapter 17 | `std::array` and C-style Arrays | The Fixed Lattice | 6 |
| Chapter 18 | Iterators and Algorithms | The Algorithm Spire | 6 |
| Chapter 19+ | Dynamic memory, operator overloading, inheritance, virtual functions, smart pointers, move semantics, `std::optional` | The Core Sanctum | 8 |

Zones 1 to 5 end in a **boss fight**. Zones 1, 4, 6 and 8 carry a **prediction duel**, placed
where that chapter's misconceptions are thickest, and zones 12 and 19 carry a **memory walk**.
The rest will follow the same pattern.

---

## How the browser compiler works

This is the part worth understanding before changing anything.

```
your code ──► harness appended ──► clang -cc1 ──► wasm-ld ──► import audit ──► wasi-run
              (src/engine/           (compile)     (link)      (undefined       (execute,
               harness.ts)                                      symbols)         watchdog)
```

**The toolchain.** [`emception`](https://www.npmjs.com/package/emception) packages clang,
wasm-ld, wasm-opt and a libc++/libc sysroot as WebAssembly. `npm run postinstall` copies the
~110 MB payload into `public/cdn/`, which is git-ignored and regenerated on every install
(set `SKIP_TOOLCHAIN_SYNC=1` to skip it when you only need to typecheck, test or build).
`src/engine/compiler.ts` owns a single worker, serialises every request through a queue, and
exposes a status stream the UI subscribes to.

**The `_start` harness.** The toolchain links with `--entry=main`, so `wasi-run` calls `main`
directly and nothing ever calls `exit()`. libc's `atexit` handlers therefore never run, and
anything still sitting in `std::cout`'s buffer when `main` returns is silently lost —
`std::cout << "Hi";` without a newline would print *nothing*. So the compiler appends a real
WASI `_start` that calls your `main` through an asm-labelled declaration, flushes every
stream, and exits with your return code. Your `main` is never renamed or rewritten, which
keeps its implicit `return 0;` intact, and because the harness is *appended*, compiler
diagnostics keep their original line numbers.

**Compile once, run many.** A challenge's test cases differ only in stdin, so
`compiler.runSuite()` builds the module once and executes it once per case. Compiling is by
far the slow part.

**The import audit.** The link must use `--allow-undefined`, because emscripten's libc
genuinely imports helpers like `_abort_js` from JavaScript. The side effect is that a
function you declared and forgot to define also links cleanly, then does nothing at run
time. `src/engine/importAudit.ts` reads the produced module's import table and reports any
name that is not implementation-reserved — including Itanium-mangled C++ names — as the
missing definition it is.

**The watchdog.** A runaway loop cannot be interrupted inside the worker, so a run that
exceeds its timeout disposes the worker, boots a replacement, and reports exit code 124 with
an explanation about loop conditions.

**Plain-language diagnostics.** `src/engine/diagnostics.ts` parses clang's output into
structured diagnostics and matches ~25 common beginner errors against rewrite rules, each
with a concrete next step. The original compiler text is always one disclosure away, because
learning to read it is part of the point.

---

## Project structure

```
src/
  curriculum/          mission content as plain, type-checked data
    types.ts           Zone / Mission / ConceptQuestion / CodeChallenge / BossFight / PredictionDuel
    zones/zoneNN.ts    one file per learncpp chapter
    index.ts           ordered curriculum + id lookups
  engine/              everything that touches the compiler
    compiler.ts        worker lifecycle, queue, build + run pipeline, watchdog
    harness.ts         the appended _start entry point
    memview.ts         the prepended self-reporting header, and its trace parser
    diagnostics.ts     clang / wasm-ld output → plain language
    importAudit.ts     undefined-symbol detection from the wasm import table
    grading.ts         output comparison, source rules, challenge grading
  state/
    gameStore.ts       zustand + persist: XP, crystals, missions, drafts, badges
    progression.ts     rank thresholds and the XP award formula
  components/          React UI
  lib/markdown.ts      the briefing markdown subset + a small C++ highlighter
scripts/
  sync-toolchain.mjs       copies the WASM toolchain into public/cdn
  vite-plugin-toolchain.ts serves /cdn/** with the right headers
  verify-toolchain.mjs     end-to-end compiler smoke test
  verify-curriculum.mjs    compiles every reference solution
```

### Adding a mission

Mission content is data, so adding one needs no UI changes:

1. Open the zone file in `src/curriculum/zones/`.
2. Append a `Mission` to its `missions` array — `kind: 'concept'` with `questions`, or
   `kind: 'code'` with a `challenge` (starter, solution, tests, optional source rules, hints).
3. `npm test` checks the structure: unique ids, answerable questions, valid regular
   expressions, and that the reference solution satisfies its own source rules while the
   starter does not.
4. `npm run verify:curriculum` proves the solution actually compiles and passes its tests.

### Adding a boss fight

A boss is a mission with `kind: 'boss'` and a `boss` field instead of `challenge`. It holds a
name, a one-line threat, a starting `hull`, a `parSeconds` target time, a victory line, and two
or more `phases` — each of which is an ordinary `CodeChallenge`, so the editor, the compiler
pipeline and the grader are reused untouched.

What changes is the shell around them, in `BossFightView`:

- **Hull integrity.** A failed submission costs a point, and so does revealing a hint. Hitting
  zero restarts the fight from phase one; it never takes away progress already earned, only the
  bonus. Hull is the only place in the game where help is priced.
- **The clock does not fail you.** Finishing inside par pays a bonus and going over simply does
  not. A hard timer would be teaching speed rather than C++.
- **The award.** `bossAward` in `state/progression.ts` pays for hull left and for beating par,
  and docks each restart, with the same 40% floor ordinary missions have.

The unit tests assert that each boss is the last mission in its zone, that it has at least two
phases and two points of hull, and that its briefing actually tells the player what a hint will
cost — a priced mechanic the player cannot see is just a punishment.

### Adding a prediction duel

A duel is a mission with `kind: 'predict'` and a `duel` field: an opponent, a premise, and
three or more `rounds`. Each round is a short program, the output it produces, the
misconception it is aimed at, and an explanation.

The player types the output they expect, and only then is the program compiled and run for
real, with their answer put next to the truth. Predicting before running is the single habit
that turns a surprising result into information rather than something to patch around — so
getting a round wrong is the mechanism, not a failure, and `duelAward` keeps the floor at 50%
of the mission's value with the bonus reserved for a clean sweep.

Two details worth knowing before writing one:

- **The declared `output` is checked.** `verify:curriculum` compiles each round and fails if
  the program does not print exactly what the round claims. A round with the wrong answer in
  it would teach a falsehood with total confidence, so this is not optional.
- **The program must be deterministic.** No unspecified evaluation order, no undefined
  behaviour, nothing that depends on the platform in a way the browser toolchain would decide
  differently — the round only works if there is one right answer. `i++ + ++i` is not a
  prediction round; `7 / 2` is.

Predictions are compared with the `lines` match mode, so edge whitespace is forgiven and the
lines themselves are not. The round's program is compiled in the background while the player
is still reading it, so locking in an answer reveals the result straight away.

### Adding a memory walk

A walk is a mission with `kind: 'memory'` and a `walk` field: a program, one `step` per
snapshot it emits, and concept questions at the end.

The diagram is **not** drawn from a description someone wrote. The walk's program is compiled
with `engine/memview.ts`'s header in front of it and run in the browser, and it reports its own
stack and heap as it goes — so every address and value on screen is one the running program
produced. The vocabulary is small and stays visible in the listing, because "this program is
instrumented to describe itself" is an honest thing for a lesson to show:

```cpp
MV_FRAME("main")                   // which frame the following variables are in
MV_WATCH(x, "int")                 // start reporting a variable
MV_DROP(x)                         // stop — it is about to go out of scope
MV_NEW(p, sizeof(int), "new int")  // record a heap block
MV_DELETE(p)                       // mark it freed
MV_SNAPSHOT("what just happened")  // emit the whole picture, once
```

Three rules worth knowing:

- **Drop before returning.** A watched variable is read at every later snapshot, so one
  belonging to a function that has returned would be read off a dead stack frame. A unit test
  checks that every helper drops as many locals as it watches.
- **A freed block is never read back.** Showing a value after `delete` would mean committing
  the exact undefined behaviour the lesson warns about, so the block is drawn empty instead.
- **Source order is not execution order.** A helper defined above `main` has its snapshots
  written first and reached last, so the unit tests only check that the steps and the
  snapshots are the same *set*. `verify:curriculum` runs each walk and checks the order against
  the real trace, which is the only place it can be known.

A `SourceRule` is how a mission insists on the technique it is teaching — "uses a
range-based for loop", "no raw `delete`" — rather than accepting any program whose output
happens to match. Patterns run against a copy of the source with comments and string bodies
blanked out, so a keyword inside a comment never satisfies or violates a rule.

---

## Design notes

- **Progress is local.** Everything lives in `localStorage` under
  `scrolls-of-syntax:save-v1`. There is no account and nothing is uploaded.
- **XP is earned, not farmed.** The award drops 10% per extra attempt and per hint revealed,
  capped at 30% each and floored at 40% of the mission's value — persistence always pays.
- **A diagram has to be true.** The memory walks draw what the program reported about itself,
  not what someone believed about it. That costs a compile before the first box appears, and it
  is worth it: a hand-drawn diagram of memory is exactly the sort of thing that is subtly wrong
  and never checked again.
- **Being wrong is allowed to be useful.** A prediction duel pays most of its XP whatever the
  accuracy, because a player who guesses badly and then reads the explanation has learned more
  than one who guessed safely. Only the bonus is withheld.
- **Streaks reward mastery, not speed.** A streak counts consecutive missions cleared on the
  first submission with no hints; three in a row starts a multiplier that tops out at ×1.75. A
  boss clear extends a streak only when the hull held, and never breaks one — surviving a hard
  fight should not cost a good run.
- **No media downloads.** The nebula, starfield, glow, shake and scan effects are CSS. The
  only large asset is the compiler itself, and `prefers-reduced-motion` turns the animation
  off.
- **Accessibility.** The editor is a labelled text control, test results are disclosure
  widgets, run outcomes are announced through an ARIA live region, and progress bars carry
  `role="progressbar"` with real values.

## Licence

The curriculum text is original work written for this project. The chapter *sequence* follows
learncpp.com, which is an excellent free tutorial and worth reading alongside this game.
