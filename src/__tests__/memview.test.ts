import { describe, expect, it } from 'vitest';
import {
  groupByAddress,
  instrument,
  MEMVIEW_HEADER,
  parseTrace,
  pointerTarget,
} from '@/engine/memview';

/** A trace captured from a real run of the references walk. */
const SAMPLE = [
  '##MV|step|One variable, one box, one address',
  '##MV|var|main|reading|int|140725495316008|42',
  '##MV|endstep',
  '##MV|step|A reference is a second name',
  '##MV|var|main|reading|int|140725495316008|99',
  '##MV|var|main|alias|int&|140725495316008|99',
  '##MV|var|main|probe|int*|140725495315992|140725495316008',
  '##MV|heap|94341952348912|4|new int|1|21',
  '##MV|endstep',
  'program output here',
  '',
].join('\n');

describe('parseTrace', () => {
  it('separates snapshots from the program\u2019s own output', () => {
    const trace = parseTrace(SAMPLE);
    expect(trace.snapshots).toHaveLength(2);
    expect(trace.output.trim()).toBe('program output here');
  });

  it('reads variables with their frame, type, address and value', () => {
    const [, second] = parseTrace(SAMPLE).snapshots;
    expect(second.label).toBe('A reference is a second name');
    expect(second.variables).toHaveLength(3);
    expect(second.variables[1]).toEqual({
      frame: 'main',
      name: 'alias',
      type: 'int&',
      address: 140725495316008,
      value: '99',
    });
  });

  it('reads heap blocks, live and freed', () => {
    const [, second] = parseTrace(SAMPLE).snapshots;
    expect(second.heap).toEqual([
      { address: 94341952348912, bytes: 4, label: 'new int', live: true, value: '21' },
    ]);

    const freed = parseTrace(
      ['##MV|step|after delete', '##MV|heap|500|4|new int|0|', '##MV|endstep'].join('\n'),
    );
    expect(freed.snapshots[0].heap[0].live).toBe(false);
    expect(freed.snapshots[0].heap[0].value).toBe('');
  });

  it('keeps separators that appear inside a value', () => {
    const trace = parseTrace(
      ['##MV|step|s', '##MV|var|main|text|std::string|40|"a|b|c"', '##MV|endstep'].join('\n'),
    );
    expect(trace.snapshots[0].variables[0].value).toBe('"a|b|c"');
  });

  it('drops an unterminated snapshot rather than losing the ones before it', () => {
    // A program that dies mid-run should still leave what it had already said.
    const trace = parseTrace(
      [
        '##MV|step|first',
        '##MV|var|main|a|int|10|1',
        '##MV|endstep',
        '##MV|step|second',
        '##MV|var|main|a|int|10|2',
      ].join('\n'),
    );
    expect(trace.snapshots).toHaveLength(1);
    expect(trace.snapshots[0].label).toBe('first');
  });

  it('ignores malformed lines instead of throwing', () => {
    const trace = parseTrace(
      ['##MV|step|s', '##MV|var|broken', '##MV|nonsense|x', '##MV|endstep'].join('\n'),
    );
    expect(trace.snapshots[0].variables).toEqual([]);
  });

  it('returns nothing useful, and no error, for output with no trace in it', () => {
    const trace = parseTrace('just a program\nsaying things\n');
    expect(trace.snapshots).toEqual([]);
    expect(trace.output).toBe('just a program\nsaying things\n');
  });
});

describe('groupByAddress', () => {
  it('puts variables that share an address together', () => {
    const trace = parseTrace(SAMPLE);
    const groups = groupByAddress(trace.snapshots[1].variables);
    expect(groups).toHaveLength(2);
    expect(groups[0].map((v) => v.name)).toEqual(['reading', 'alias']);
    expect(groups[1].map((v) => v.name)).toEqual(['probe']);
  });
});

describe('pointerTarget', () => {
  const base = { frame: 'main', name: 'p', address: 10 };

  it('reads the address a pointer holds', () => {
    expect(pointerTarget({ ...base, type: 'int*', value: '4096' })).toBe(4096);
  });

  it('is null for a null pointer and for anything that is not one', () => {
    expect(pointerTarget({ ...base, type: 'int*', value: 'nullptr' })).toBeNull();
    expect(pointerTarget({ ...base, type: 'int', value: '42' })).toBeNull();
    expect(pointerTarget({ ...base, type: 'int&', value: '42' })).toBeNull();
  });
});

describe('instrument', () => {
  it('puts the reporting header in front of the program', () => {
    const source = instrument('int main() { return 0; }');
    expect(source.startsWith(MEMVIEW_HEADER)).toBe(true);
    expect(source).toContain('int main() { return 0; }');
  });

  it('defines every macro a walk is allowed to use', () => {
    for (const macro of [
      'MV_FRAME',
      'MV_WATCH',
      'MV_DROP',
      'MV_NEW',
      'MV_DELETE',
      'MV_SNAPSHOT',
    ]) {
      expect(MEMVIEW_HEADER).toContain(`#define ${macro}`);
    }
  });
});
