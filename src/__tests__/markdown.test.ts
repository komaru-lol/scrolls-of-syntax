import { describe, expect, it } from 'vitest';
import { escapeHtml, highlightCpp, renderInlineMarkdown, renderMarkdown } from '@/lib/markdown';

describe('escapeHtml', () => {
  it('escapes every HTML-significant character', () => {
    expect(escapeHtml('<a href="x">&\'</a>')).toBe(
      '&lt;a href=&quot;x&quot;&gt;&amp;&#39;&lt;/a&gt;',
    );
  });
});

describe('renderInlineMarkdown', () => {
  it('renders bold, italic and code', () => {
    const html = renderInlineMarkdown('**bold** *italic* `code`');
    expect(html).toContain('<strong>bold</strong>');
    expect(html).toContain('<em>italic</em>');
    expect(html).toContain('<code class="md-code">code</code>');
  });

  it('does not interpret markup inside a code span', () => {
    expect(renderInlineMarkdown('`**not bold**`')).toContain('**not bold**');
  });

  it('escapes HTML in a code span', () => {
    expect(renderInlineMarkdown('`<iostream>`')).toContain('&lt;iostream&gt;');
  });

  it('leaves a lone asterisk alone', () => {
    expect(renderInlineMarkdown('a * b')).toBe('a * b');
  });
});

describe('renderMarkdown', () => {
  it('renders headings', () => {
    expect(renderMarkdown('### Section')).toContain('<h5 class="md-h md-h5">Section</h5>');
  });

  it('renders fenced code without interpreting it', () => {
    const html = renderMarkdown('```text\n**x** <y>\n```');
    expect(html).toContain('<pre class="md-pre" data-lang="text">');
    expect(html).toContain('**x** &lt;y&gt;');
  });

  it('highlights fenced C++', () => {
    const html = renderMarkdown('```cpp\nint x { 1 };\n```');
    expect(html).toContain('tok-type');
    expect(html).toContain('tok-number');
  });

  it('renders unordered and ordered lists', () => {
    expect(renderMarkdown('- one\n- two')).toContain('<ul class="md-list">');
    expect(renderMarkdown('1. one\n2. two')).toContain('<ol class="md-list md-ordered">');
  });

  it('renders a pipe table', () => {
    const html = renderMarkdown('| a | b |\n|---|---|\n| 1 | 2 |');
    expect(html).toContain('<table class="md-table">');
    expect(html).toContain('<th>a</th>');
    expect(html).toContain('<td>2</td>');
  });

  it('renders blockquotes and horizontal rules', () => {
    expect(renderMarkdown('> quoted')).toContain('<blockquote class="md-quote">quoted</blockquote>');
    expect(renderMarkdown('---')).toContain('<hr class="md-hr" />');
  });

  it('joins wrapped paragraph lines', () => {
    expect(renderMarkdown('one\ntwo')).toContain('<p class="md-p">one two</p>');
  });

  it('never emits raw user angle brackets outside code', () => {
    expect(renderMarkdown('<script>alert(1)</script>')).not.toContain('<script>');
  });
});

describe('highlightCpp', () => {
  it('marks keywords, types, strings, numbers and comments', () => {
    const html = highlightCpp('// note\n#include <iostream>\nint x { 42 }; // "s"\nreturn "hi";');
    expect(html).toContain('tok-comment');
    expect(html).toContain('tok-meta');
    expect(html).toContain('tok-type');
    expect(html).toContain('tok-number');
    expect(html).toContain('tok-keyword');
    expect(html).toContain('tok-string');
  });

  it('escapes the code it highlights', () => {
    expect(highlightCpp('a < b && c > d')).not.toMatch(/<(?!\/?span)/);
  });

  it('round-trips plain text unchanged', () => {
    expect(highlightCpp('foo bar')).toBe('foo bar');
  });
});
