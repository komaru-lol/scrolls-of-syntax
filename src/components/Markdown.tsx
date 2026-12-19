import { useMemo } from 'react';
import { renderMarkdown, renderInlineMarkdown } from '@/lib/markdown';

export interface MarkdownProps {
  source: string;
  /** Render inline formatting only (no paragraphs, headings or code blocks). */
  inline?: boolean;
  className?: string;
}

/**
 * Renders the curriculum's markdown subset. All content is authored in-repo and
 * fully escaped by the renderer before any markup is produced.
 */
export function Markdown({ source, inline = false, className }: MarkdownProps) {
  const html = useMemo(
    () => (inline ? renderInlineMarkdown(source) : renderMarkdown(source)),
    [source, inline],
  );

  if (inline) {
    return <span className={className} dangerouslySetInnerHTML={{ __html: html }} />;
  }

  return (
    <div className={`md-body ${className ?? ''}`} dangerouslySetInnerHTML={{ __html: html }} />
  );
}
