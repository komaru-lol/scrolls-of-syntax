import { describe, expect, it } from 'vitest';
import { explainRuntimeFailure, parseCompilerOutput, parseLinkerOutput } from '@/engine/diagnostics';

describe('parseCompilerOutput', () => {
  it('extracts line, column, severity and message', () => {
    const stderr = "main.cpp:5:30: error: expected ';' after expression";
    const [diagnostic] = parseCompilerOutput(stderr, 20);
    expect(diagnostic.line).toBe(5);
    expect(diagnostic.column).toBe(30);
    expect(diagnostic.severity).toBe('error');
    expect(diagnostic.message).toContain("expected ';'");
  });

  it('rewrites a missing semicolon into plain language with a fix', () => {
    const [diagnostic] = parseCompilerOutput("main.cpp:5:30: error: expected ';' after expression", 20);
    expect(diagnostic.plain).toMatch(/semicolon/i);
    expect(diagnostic.fix).toBeTruthy();
  });

  it('explains an undeclared identifier', () => {
    const [diagnostic] = parseCompilerOutput(
      "main.cpp:4:5: error: use of undeclared identifier 'cout'",
      20,
    );
    expect(diagnostic.plain).toMatch(/cout/);
  });

  it('drops diagnostics that point into the appended harness', () => {
    const stderr = [
      'main.cpp:3:1: error: real problem',
      'main.cpp:120:1: error: harness noise',
    ].join('\n');
    const diagnostics = parseCompilerOutput(stderr, 10);
    expect(diagnostics).toHaveLength(1);
    expect(diagnostics[0].line).toBe(3);
  });

  it('ignores lines that are not diagnostics', () => {
    expect(parseCompilerOutput('1 error generated.\nnote: some note\n', 10)).toHaveLength(0);
  });

  it('keeps warnings', () => {
    const [diagnostic] = parseCompilerOutput('main.cpp:2:9: warning: unused variable', 10);
    expect(diagnostic.severity).toBe('warning');
  });
});

describe('parseLinkerOutput', () => {
  it('explains an undefined symbol', () => {
    const [diagnostic] = parseLinkerOutput('wasm-ld: error: undefined symbol: greet()');
    expect(diagnostic.severity).toBe('error');
    expect(diagnostic.message).toContain('undefined symbol');
    expect(diagnostic.plain).toBeTruthy();
  });

  it('de-duplicates repeated linker lines', () => {
    const stderr = 'wasm-ld: error: undefined symbol: f()\nwasm-ld: error: undefined symbol: f()';
    expect(parseLinkerOutput(stderr)).toHaveLength(1);
  });

  it('ignores unrelated chatter', () => {
    expect(parseLinkerOutput('linking 3 objects\n')).toHaveLength(0);
  });
});

describe('explainRuntimeFailure', () => {
  it('says nothing when the program succeeded', () => {
    expect(explainRuntimeFailure(0, '', 'output')).toBe('');
  });

  it('translates the generic unreachable trap', () => {
    const explanation = explainRuntimeFailure(1, 'RuntimeError: unreachable', '');
    expect(explanation).toMatch(/exception|crash|abort/i);
  });

  it('mentions the exit code for an ordinary non-zero exit', () => {
    expect(explainRuntimeFailure(3, '', 'done')).toMatch(/3/);
  });
});
