/**
 * A deliberately small markdown renderer for mission briefings.
 *
 * Supports exactly the subset the curriculum uses: ATX headings, fenced code
 * blocks, unordered/ordered lists, pipe tables, blockquotes, horizontal rules,
 * paragraphs, and the inline forms `code`, **bold** and *italic*.
 *
 * Everything is escaped before any markup is emitted, so the output is safe to
 * inject with `dangerouslySetInnerHTML` even though all current input is authored
 * in-repo.
 */

export function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}


/* ------------------------------------------------------------------ */
/* Minimal C++ highlighter for fenced code blocks in briefings.         */
/* The editor uses CodeMirror's real parser; this only has to make      */
/* static snippets readable, so a token scanner is enough.              */
/* ------------------------------------------------------------------ */

const CPP_KEYWORDS = new Set([
  'alignas', 'alignof', 'and', 'asm', 'auto', 'break', 'case', 'catch', 'class', 'concept',
  'const', 'consteval', 'constexpr', 'constinit', 'const_cast', 'continue', 'co_await',
  'co_return', 'co_yield', 'decltype', 'default', 'delete', 'do', 'dynamic_cast', 'else',
  'enum', 'explicit', 'export', 'extern', 'false', 'for', 'friend', 'goto', 'if', 'inline',
  'mutable', 'namespace', 'new', 'noexcept', 'not', 'nullptr', 'operator', 'or', 'override',
  'private', 'protected', 'public', 'register', 'reinterpret_cast', 'requires', 'return',
  'sizeof', 'static', 'static_assert', 'static_cast', 'struct', 'switch', 'template', 'this',
  'throw', 'true', 'try', 'typedef', 'typeid', 'typename', 'union', 'using', 'virtual',
  'volatile', 'while', 'xor',
]);

const CPP_TYPES = new Set([
  'bool', 'char', 'char8_t', 'char16_t', 'char32_t', 'double', 'float', 'int', 'long',
  'short', 'signed', 'unsigned', 'void', 'wchar_t', 'size_t', 'std', 'string',
  'string_view', 'vector', 'array', 'optional', 'ostream', 'istream', 'uint8_t', 'int8_t',
  'int16_t', 'int32_t', 'int64_t', 'uint16_t', 'uint32_t', 'uint64_t', 'ptrdiff_t',
  'unique_ptr', 'shared_ptr', 'weak_ptr', 'pair', 'tuple', 'map', 'set',
]);

const CPP_TOKEN =
  /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|(^[ \t]*#[^\n]*)|("(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*')|(\b\d[\w.']*\b)|([A-Za-z_]\w*)/gm;

/** Escapes `code` and wraps recognised tokens in spans. */
export function highlightCpp(code: string): string {
  let out = '';
  let last = 0;

  for (const match of code.matchAll(CPP_TOKEN)) {
    const index = match.index ?? 0;
    out += escapeHtml(code.slice(last, index));
    last = index + match[0].length;

    const [, comment, directive, literal, number, word] = match;

    if (comment !== undefined) out += `<span class="tok-comment">${escapeHtml(comment)}</span>`;
    else if (directive !== undefined) out += `<span class="tok-meta">${escapeHtml(directive)}</span>`;
    else if (literal !== undefined) out += `<span class="tok-string">${escapeHtml(literal)}</span>`;
    else if (number !== undefined) out += `<span class="tok-number">${escapeHtml(number)}</span>`;
    else if (word !== undefined) {
      const cls = CPP_KEYWORDS.has(word) ? 'tok-keyword' : CPP_TYPES.has(word) ? 'tok-type' : null;
      out += cls ? `<span class="${cls}">${escapeHtml(word)}</span>` : escapeHtml(word);
    }
  }

  out += escapeHtml(code.slice(last));
  return out;
}

/** Inline formatting. Code spans are extracted first so their contents stay literal. */
export function renderInlineMarkdown(text: string): string {
  const codeSpans: string[] = [];
  const withPlaceholders = text.replace(/`([^`]+)`/g, (_match, code: string) => {
    codeSpans.push(code);
    return `\u0000${codeSpans.length - 1}\u0000`;
  });

  let html = escapeHtml(withPlaceholders);

  html = html.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  html = html.replace(/(^|[^*])\*([^*\n]+)\*(?!\*)/g, '$1<em>$2</em>');

  html = html.replace(/\u0000(\d+)\u0000/g, (_match, index: string) => {
    const code = codeSpans[Number(index)] ?? '';
    return `<code class="md-code">${escapeHtml(code)}</code>`;
  });

  return html;
}

function isTableDivider(line: string): boolean {
  return /^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)*\|?\s*$/.test(line);
}

function splitRow(line: string): string[] {
  const trimmed = line.trim().replace(/^\|/, '').replace(/\|$/, '');
  return trimmed.split('|').map((cell) => cell.trim());
}

/** Renders the briefing markdown subset to an HTML string. */
export function renderMarkdown(source: string): string {
  const lines = source.replace(/\r\n/g, '\n').split('\n');
  const out: string[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    // Fenced code block
    const fence = /^\s*```(\w*)\s*$/.exec(line);
    if (fence) {
      const language = fence[1] || 'text';
      const body: string[] = [];
      i++;
      while (i < lines.length && !/^\s*```\s*$/.test(lines[i])) {
        body.push(lines[i]);
        i++;
      }
      i++; // closing fence
      const text = body.join('\n');
      const rendered =
        language === 'cpp' || language === 'c++' || language === 'c' ? highlightCpp(text) : escapeHtml(text);
      out.push(`<pre class="md-pre" data-lang="${escapeHtml(language)}"><code>${rendered}</code></pre>`);
      continue;
    }

    // Horizontal rule
    if (/^\s*(-{3,}|\*{3,}|_{3,})\s*$/.test(line)) {
      out.push('<hr class="md-hr" />');
      i++;
      continue;
    }

    // Heading
    const heading = /^(#{1,6})\s+(.*)$/.exec(line);
    if (heading) {
      const level = Math.min(6, heading[1].length + 2); // '#' in a briefing is a section, not a page title
      out.push(`<h${level} class="md-h md-h${level}">${renderInlineMarkdown(heading[2])}</h${level}>`);
      i++;
      continue;
    }

    // Table
    if (line.includes('|') && i + 1 < lines.length && isTableDivider(lines[i + 1])) {
      const header = splitRow(line);
      i += 2;
      const rows: string[][] = [];
      while (i < lines.length && lines[i].includes('|') && lines[i].trim() !== '') {
        rows.push(splitRow(lines[i]));
        i++;
      }
      const head = header.map((cell) => `<th>${renderInlineMarkdown(cell)}</th>`).join('');
      const body = rows
        .map((row) => `<tr>${row.map((cell) => `<td>${renderInlineMarkdown(cell)}</td>`).join('')}</tr>`)
        .join('');
      out.push(`<table class="md-table"><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table>`);
      continue;
    }

    // Blockquote
    if (/^\s*>\s?/.test(line)) {
      const body: string[] = [];
      while (i < lines.length && /^\s*>\s?/.test(lines[i])) {
        body.push(lines[i].replace(/^\s*>\s?/, ''));
        i++;
      }
      out.push(`<blockquote class="md-quote">${renderInlineMarkdown(body.join(' '))}</blockquote>`);
      continue;
    }

    // Unordered list
    if (/^\s*[-*]\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\s*[-*]\s+/.test(lines[i])) {
        let item = lines[i].replace(/^\s*[-*]\s+/, '');
        i++;
        // continuation lines, indented
        while (i < lines.length && /^\s{2,}\S/.test(lines[i]) && !/^\s*[-*]\s+/.test(lines[i])) {
          item += ` ${lines[i].trim()}`;
          i++;
        }
        items.push(`<li>${renderInlineMarkdown(item)}</li>`);
      }
      out.push(`<ul class="md-list">${items.join('')}</ul>`);
      continue;
    }

    // Ordered list
    if (/^\s*\d+[.)]\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\s*\d+[.)]\s+/.test(lines[i])) {
        let item = lines[i].replace(/^\s*\d+[.)]\s+/, '');
        i++;
        while (i < lines.length && /^\s{3,}\S/.test(lines[i]) && !/^\s*\d+[.)]\s+/.test(lines[i])) {
          item += ` ${lines[i].trim()}`;
          i++;
        }
        items.push(`<li>${renderInlineMarkdown(item)}</li>`);
      }
      out.push(`<ol class="md-list md-ordered">${items.join('')}</ol>`);
      continue;
    }

    // Blank line
    if (line.trim() === '') {
      i++;
      continue;
    }

    // Paragraph
    const paragraph: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() !== '' &&
      !/^\s*```/.test(lines[i]) &&
      !/^#{1,6}\s/.test(lines[i]) &&
      !/^\s*[-*]\s+/.test(lines[i]) &&
      !/^\s*\d+[.)]\s+/.test(lines[i]) &&
      !/^\s*>\s?/.test(lines[i]) &&
      !/^\s*(-{3,}|\*{3,}|_{3,})\s*$/.test(lines[i])
    ) {
      paragraph.push(lines[i].trim());
      i++;
    }
    if (paragraph.length > 0) {
      out.push(`<p class="md-p">${renderInlineMarkdown(paragraph.join(' '))}</p>`);
    }
  }

  return out.join('\n');
}
