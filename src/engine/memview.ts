/**
 * The memory view.
 *
 * A diagram of the stack and heap is only worth drawing if it is *true*, and
 * the only way to be sure of that is to have the running program say so itself.
 * So a memory walk's program is compiled with the header below in front of it,
 * and it reports on itself as it runs: real addresses, real values, real
 * allocations, written to stdout on lines the UI picks out and the player never
 * sees as output.
 *
 * The vocabulary the walk's source uses is deliberately small and visible in
 * the listing, because "this program is instrumented to describe itself" is an
 * honest thing for a lesson to show:
 *
 *   MV_FRAME("main")                 which frame the following variables are in
 *   MV_WATCH(x, "int")               start reporting a variable
 *   MV_DROP(x)                       stop — the variable went out of scope
 *   MV_NEW(p, sizeof(int), "label")  record a heap block
 *   MV_DELETE(p)                     mark it freed
 *   MV_SNAPSHOT("what just happened") emit the whole picture, once
 *
 * A freed block is never read back. Showing the value in a block after
 * `delete` would mean committing the exact undefined behaviour the lesson is
 * warning about, so the block is drawn empty instead.
 *
 * The header is *prepended*, so a diagnostic's line number is offset by
 * `MEMVIEW_HEADER_LINES` from the line the author wrote. Walk programs are
 * fixed content verified by `verify:curriculum`, not something a player edits,
 * so that costs nobody anything at run time.
 */

export const MEMVIEW_HEADER = `/* ---- Scrolls of Syntax memory view (prepended automatically) ---- */
#include <cstdint>
#include <iostream>
#include <string>
#include <vector>

namespace memview {

inline const char*& current_frame() { static const char* f = "main"; return f; }

inline unsigned long long address_of(const void* p) {
  return static_cast<unsigned long long>(reinterpret_cast<std::uintptr_t>(p));
}

inline std::string clean(std::string text) {
  for (char& c : text) {
    if (c == '|' || c == '\\n' || c == '\\r') c = ' ';
  }
  return text;
}

inline std::string value_of(int v) { return std::to_string(v); }
inline std::string value_of(long v) { return std::to_string(v); }
inline std::string value_of(long long v) { return std::to_string(v); }
inline std::string value_of(unsigned v) { return std::to_string(v); }
inline std::string value_of(unsigned long v) { return std::to_string(v); }
inline std::string value_of(double v) { return std::to_string(v); }
inline std::string value_of(bool v) { return v ? "true" : "false"; }
inline std::string value_of(char v) { return std::string("'") + v + "'"; }
inline std::string value_of(const std::string& v) { return "\\"" + v + "\\""; }
template <typename T> std::string value_of(T* p) {
  return p == nullptr ? std::string("nullptr") : std::to_string(address_of(p));
}

struct Entry {
  const char* frame;
  const char* name;
  const char* type;
  const void* address;
  std::string (*render)(const void*);
};

inline std::vector<Entry>& entries() { static std::vector<Entry> list; return list; }

struct Block {
  unsigned long long address;
  unsigned long bytes;
  const char* label;
  bool live;
  const void* pointer;
  std::string (*render)(const void*);
};

inline std::vector<Block>& blocks() { static std::vector<Block> list; return list; }

template <typename T>
void watch(const char* name, const char* type, const T* pointer) {
  entries().push_back(Entry{current_frame(), name, type, pointer, [](const void* raw) {
    return value_of(*static_cast<const T*>(raw));
  }});
}

inline void drop(const void* pointer) {
  auto& list = entries();
  for (std::size_t i = list.size(); i > 0; --i) {
    if (list[i - 1].address == pointer) { list.erase(list.begin() + (i - 1)); return; }
  }
}

template <typename T>
void allocated(const T* p, unsigned long bytes, const char* label) {
  blocks().push_back(Block{address_of(p), bytes, label, true, p, [](const void* raw) {
    return value_of(*static_cast<const T*>(raw));
  }});
}

inline void freed(const void* p) {
  for (Block& b : blocks()) {
    if (b.address == address_of(p)) b.live = false;
  }
}

inline void snapshot(const char* label) {
  std::cout << "##MV|step|" << label << '\\n';
  for (const Entry& e : entries()) {
    std::cout << "##MV|var|" << e.frame << '|' << e.name << '|' << e.type << '|'
              << address_of(e.address) << '|' << clean(e.render(e.address)) << '\\n';
  }
  for (const Block& b : blocks()) {
    // A freed block is never read back: the value is gone, and reaching into
    // it would be undefined behaviour in the very lesson warning against it.
    std::cout << "##MV|heap|" << b.address << '|' << b.bytes << '|' << b.label << '|'
              << (b.live ? 1 : 0) << '|' << (b.live ? clean(b.render(b.pointer)) : std::string())
              << '\\n';
  }
  std::cout << "##MV|endstep\\n";
}

}  // namespace memview

#define MV_FRAME(name) ::memview::current_frame() = (name)
#define MV_WATCH(variable, type) ::memview::watch(#variable, type, &(variable))
#define MV_DROP(variable) ::memview::drop(&(variable))
#define MV_NEW(pointer, bytes, label) ::memview::allocated((pointer), (bytes), (label))
#define MV_DELETE(pointer) ::memview::freed((pointer))
#define MV_SNAPSHOT(label) ::memview::snapshot(label)
`;

/** Lines the prepended header occupies, for mapping diagnostics back. */
export const MEMVIEW_HEADER_LINES = MEMVIEW_HEADER.split('\n').length;

/** The prefix marking a line as trace output rather than program output. */
const MARKER = '##MV|';

export interface WatchedValue {
  /** The frame the variable lives in, e.g. `main`. */
  frame: string;
  name: string;
  /** How the walk describes the type, e.g. `int`, `int&`, `int*`. */
  type: string;
  /** The variable's own address, as the running program reported it. */
  address: number;
  /** The rendered value. For a pointer, the address it holds, or `nullptr`. */
  value: string;
}

export interface HeapBlock {
  address: number;
  bytes: number;
  label: string;
  live: boolean;
  /** Empty once freed — a dead block is never read. */
  value: string;
}

export interface Snapshot {
  label: string;
  variables: WatchedValue[];
  heap: HeapBlock[];
}

export interface Trace {
  snapshots: Snapshot[];
  /** Everything the program printed that was not trace output. */
  output: string;
}

/** Puts the reporting header in front of a walk's program. */
export function instrument(code: string): string {
  return `${MEMVIEW_HEADER}\n${code}`;
}

function toNumber(text: string): number {
  const value = Number(text);
  return Number.isFinite(value) ? value : 0;
}

/**
 * Splits a trace line into at most `count` fields, keeping anything after the
 * last separator in the final field — a rendered value may itself contain
 * whatever the program put in it.
 */
function fields(line: string, count: number): string[] {
  const parts = line.split('|');
  if (parts.length <= count) return parts;
  return [...parts.slice(0, count - 1), parts.slice(count - 1).join('|')];
}

/**
 * Separates a run's stdout into the snapshots the program reported and the
 * output it actually meant to print. Anything malformed is skipped rather than
 * thrown: a half-written trace line from a program that died mid-run should
 * still leave the snapshots before it readable.
 */
export function parseTrace(stdout: string): Trace {
  const snapshots: Snapshot[] = [];
  const output: string[] = [];
  let current: Snapshot | null = null;

  for (const line of stdout.split('\n')) {
    if (!line.startsWith(MARKER)) {
      output.push(line);
      continue;
    }

    const body = line.slice(MARKER.length);
    const kind = body.slice(0, body.indexOf('|') === -1 ? undefined : body.indexOf('|'));

    if (kind === 'step') {
      const [, label = ''] = fields(body, 2);
      current = { label, variables: [], heap: [] };
      continue;
    }

    if (kind === 'endstep') {
      if (current) snapshots.push(current);
      current = null;
      continue;
    }

    if (!current) continue;

    if (kind === 'var') {
      const parts = fields(body, 6);
      if (parts.length < 6) continue;
      const [, frame, name, type, address, value] = parts;
      current.variables.push({ frame, name, type, address: toNumber(address), value });
      continue;
    }

    if (kind === 'heap') {
      const parts = fields(body, 6);
      if (parts.length < 5) continue;
      const [, address, bytes, label, live, value = ''] = parts;
      current.heap.push({
        address: toNumber(address),
        bytes: toNumber(bytes),
        label,
        live: live === '1',
        value,
      });
    }
  }

  // Trailing newline from the last line of real output, if there was any.
  return { snapshots, output: output.join('\n') };
}

/**
 * Variables sharing an address are the same object under different names — a
 * reference and its referent, most often. The walk draws them as one box, which
 * is the whole point of the reference lesson.
 */
export function groupByAddress(variables: WatchedValue[]): WatchedValue[][] {
  const groups = new Map<number, WatchedValue[]>();
  for (const variable of variables) {
    const existing = groups.get(variable.address);
    if (existing) existing.push(variable);
    else groups.set(variable.address, [variable]);
  }
  return [...groups.values()];
}

/** The address a pointer holds, or `null` when it is null or not a pointer. */
export function pointerTarget(variable: WatchedValue): number | null {
  if (!variable.type.includes('*')) return null;
  if (variable.value === 'nullptr') return null;
  const target = Number(variable.value);
  return Number.isFinite(target) && target > 0 ? target : null;
}
