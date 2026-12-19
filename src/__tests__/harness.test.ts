import { describe, expect, it } from 'vitest';
import {
  buildHarness,
  mainTakesArguments,
  stripCommentsAndStrings,
  userLineCount,
} from '@/engine/harness';

describe('mainTakesArguments', () => {
  it('is false for a plain main', () => {
    expect(mainTakesArguments('int main()\n{\n    return 0;\n}\n')).toBe(false);
  });

  it('is false for `int main(void)`', () => {
    expect(mainTakesArguments('int main(void) { return 0; }')).toBe(false);
  });

  it('is true for argc/argv', () => {
    expect(mainTakesArguments('int main(int argc, char** argv) { return 0; }')).toBe(true);
  });

  it('ignores a main mentioned only in a comment', () => {
    expect(mainTakesArguments('// int main(int argc, char** argv)\nint main() { return 0; }')).toBe(
      false,
    );
  });

  it('ignores a main mentioned only inside a string', () => {
    expect(mainTakesArguments('const char* s = "int main(int, char**)";\nint main() { }')).toBe(false);
  });
});

describe('buildHarness', () => {
  it('targets the `main` symbol for the no-argument form', () => {
    const harness = buildHarness(false);
    expect(harness).toContain('__asm__("main")');
    expect(harness).toContain('extern "C" void _start()');
    expect(harness).toContain('std::_Exit');
  });

  it('targets `__main_argc_argv` for the argc/argv form', () => {
    const harness = buildHarness(true);
    expect(harness).toContain('__asm__("__main_argc_argv")');
    expect(harness).toContain('int, char**');
  });

  it('flushes every stream before exiting', () => {
    const harness = buildHarness(false);
    for (const stream of ['std::cout.flush()', 'std::cerr.flush()', 'std::fflush(nullptr)']) {
      expect(harness).toContain(stream);
    }
  });
});

describe('stripCommentsAndStrings', () => {
  it('preserves length and line count', () => {
    const source = 'int a; // comment\nconst char* s = "text";\n/* block */\n';
    const stripped = stripCommentsAndStrings(source);
    expect(stripped).toHaveLength(source.length);
    expect(stripped.split('\n')).toHaveLength(source.split('\n').length);
  });

  it('removes comment and string bodies but keeps code', () => {
    const stripped = stripCommentsAndStrings('int x = 1; // set x to 99\n');
    expect(stripped).toContain('int x = 1;');
    expect(stripped).not.toContain('99');
  });

  it('does not treat a quote inside a comment as a string start', () => {
    const stripped = stripCommentsAndStrings("// don't\nint x = 1;\n");
    expect(stripped).toContain('int x = 1;');
  });
});

describe('userLineCount', () => {
  it('counts the lines of the submitted source', () => {
    expect(userLineCount('a\nb\nc')).toBe(3);
    expect(userLineCount('a\nb\nc\n')).toBe(4);
  });
});
