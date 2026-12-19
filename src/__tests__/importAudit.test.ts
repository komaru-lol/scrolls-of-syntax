import { describe, expect, it } from 'vitest';
import { auditImports, demangle } from '@/engine/importAudit';

describe('demangle', () => {
  it('leaves an unmangled name alone', () => {
    expect(demangle('main')).toBe('main');
    expect(demangle('_abort_js')).toBe('_abort_js');
  });

  it('demangles a free function with no parameters', () => {
    expect(demangle('_Z5greetv')).toBe('greet()');
  });

  it('demangles a free function with parameters', () => {
    expect(demangle('_Z3addii')).toBe('add(…)');
  });

  it('demangles a qualified name', () => {
    expect(demangle('_ZN5Robot4scanEv')).toBe('Robot::scan()');
  });

  it('returns anything it cannot parse unchanged', () => {
    expect(demangle('_Zxyzzy')).toBe('_Zxyzzy');
  });
});

describe('auditImports', () => {
  it('reports nothing for bytes that are not a module', () => {
    expect(auditImports(new Uint8Array([0, 1, 2, 3]))).toEqual([]);
  });

  it('reports a user symbol the module imports', () => {
    // A hand-built module importing `env._Z5greetv` — the shape wasm-ld
    // produces when a declared-but-undefined function survives
    // `--allow-undefined`.
    const bytes = new Uint8Array([
      0x00, 0x61, 0x73, 0x6d, 0x01, 0x00, 0x00, 0x00, // magic + version
      0x01, 0x04, 0x01, 0x60, 0x00, 0x00, // type section: () -> ()
      0x02, 0x11, 0x01, // import section, one entry
      0x03, 0x65, 0x6e, 0x76, // module "env"
      0x09, 0x5f, 0x5a, 0x35, 0x67, 0x72, 0x65, 0x65, 0x74, 0x76, // "_Z5greetv"
      0x00, 0x00, // function, type 0
    ]);
    expect(auditImports(bytes)).toEqual(['greet()']);
  });

  it('ignores implementation-reserved imports', () => {
    const bytes = new Uint8Array([
      0x00, 0x61, 0x73, 0x6d, 0x01, 0x00, 0x00, 0x00,
      0x01, 0x04, 0x01, 0x60, 0x00, 0x00,
      0x02, 0x11, 0x01,
      0x03, 0x65, 0x6e, 0x76,
      0x09, 0x5f, 0x61, 0x62, 0x6f, 0x72, 0x74, 0x5f, 0x6a, 0x73, // "_abort_js"
      0x00, 0x00,
    ]);
    expect(auditImports(bytes)).toEqual([]);
  });
});
