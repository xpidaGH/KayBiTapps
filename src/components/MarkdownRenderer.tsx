import React from 'react';
import { TextDirection } from '../types/tutorial';
import { CodeBlock } from './CodeBlock';

interface MarkdownRendererProps {
  markdown: string;
  dir: TextDirection;
  copyLabel?: string;
  copiedLabel?: string;
}

function renderInlineFormatting(text: string): React.ReactNode[] {
  // Split inline code first so code segments are never parsed for bold/italic
  const codeSegments = text.split(/(`[^`\n]+`)/g);
  return codeSegments.map((seg, i) => {
    if (seg.startsWith('`') && seg.endsWith('`') && seg.length >= 2) {
      return (
        <code
          key={`code-${i}`}
          dir="ltr"
          className="mx-0.5 inline-block rounded bg-[var(--theme-surface-muted)] px-1.5 py-0.5 font-mono text-[0.86em] text-[var(--theme-ink)] border border-[var(--theme-border)]"
        >
          {seg.slice(1, -1)}
        </code>
      );
    }

    // Parse **bold** and *italic*
    const parts = seg.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g);
    return (
      <React.Fragment key={`txt-${i}`}>
        {parts.map((part, j) => {
          if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
            return (
              <strong key={`b-${j}`} className="font-semibold text-[var(--theme-ink)]">
                {part.slice(2, -2)}
              </strong>
            );
          }
          if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
            return (
              <em key={`em-${j}`} className="italic text-[var(--theme-ink)]">
                {part.slice(1, -1)}
              </em>
            );
          }
          return <React.Fragment key={`r-${j}`}>{part}</React.Fragment>;
        })}
      </React.Fragment>
    );
  });
}

export const MarkdownRenderer: React.FC<MarkdownRendererProps> = ({
  markdown,
  dir,
  copyLabel = 'Copy',
  copiedLabel = 'Copied!',
}) => {
  const blocks: React.ReactNode[] = [];
  const lines = markdown.replace(/\r\n/g, '\n').split('\n');
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i++;
      continue;
    }

    // Fenced code block
    if (trimmed.startsWith('```')) {
      const lang = trimmed.slice(3).trim();
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i]);
        i++;
      }
      i++; // skip closing ```
      blocks.push(
        <CodeBlock
          key={`cb-${blocks.length}`}
          headerLabel={lang || 'code'}
          code={codeLines.join('\n')}
          copyLabel={copyLabel}
          copiedLabel={copiedLabel}
          uppercaseHeader
          className="my-4"
        />
      );
      continue;
    }

    // Horizontal rule
    if (/^-{3,}$/.test(trimmed) || /^\*{3,}$/.test(trimmed)) {
      blocks.push(<hr key={`hr-${blocks.length}`} className="my-6 border-[var(--theme-border)]" />);
      i++;
      continue;
    }

    // Headings
    const hMatch = trimmed.match(/^(#{1,4})\s+(.+)$/);
    if (hMatch) {
      const level = hMatch[1].length;
      const content = renderInlineFormatting(hMatch[2]);
      if (level === 1) {
        blocks.push(
          <h1 key={`h-${blocks.length}`} className="mt-2 mb-4 font-display text-2xl font-bold tracking-tight text-[var(--theme-ink)]">
            {content}
          </h1>
        );
      } else if (level === 2) {
        blocks.push(
          <h2 key={`h-${blocks.length}`} className="mt-7 mb-3 font-display text-xl font-semibold tracking-tight text-[var(--theme-ink)]">
            {content}
          </h2>
        );
      } else {
        blocks.push(
          <h3 key={`h-${blocks.length}`} className="mt-5 mb-2 font-display text-base font-semibold text-[var(--theme-ink)]">
            {content}
          </h3>
        );
      }
      i++;
      continue;
    }

    // Unordered list
    if (/^[-*]\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^[-*]\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^[-*]\s+/, ''));
        i++;
      }
      blocks.push(
        <ul key={`ul-${blocks.length}`} className="my-3 list-disc space-y-1.5 ps-6 text-[15px] leading-relaxed text-[var(--theme-ink-muted)]">
          {items.map((item, idx) => (
            <li key={idx}>{renderInlineFormatting(item)}</li>
          ))}
        </ul>
      );
      continue;
    }

    // Ordered list
    if (/^\d+\.\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^\d+\.\s+/, ''));
        i++;
      }
      blocks.push(
        <ol key={`ol-${blocks.length}`} className="my-3 list-decimal space-y-1.5 ps-6 text-[15px] leading-relaxed text-[var(--theme-ink-muted)]">
          {items.map((item, idx) => (
            <li key={idx}>{renderInlineFormatting(item)}</li>
          ))}
        </ol>
      );
      continue;
    }

    // Paragraph (collect contiguous non-empty, non-block lines)
    const paraLines: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() !== '' &&
      !lines[i].trim().startsWith('```') &&
      !/^#{1,4}\s+/.test(lines[i].trim()) &&
      !/^[-*]\s+/.test(lines[i].trim()) &&
      !/^\d+\.\s+/.test(lines[i].trim()) &&
      !/^-{3,}$/.test(lines[i].trim())
    ) {
      paraLines.push(lines[i].trim());
      i++;
    }
    blocks.push(
      <p key={`p-${blocks.length}`} className="my-3 text-[15px] leading-7 text-[var(--theme-ink-muted)]">
        {renderInlineFormatting(paraLines.join(' '))}
      </p>
    );
  }

  return (
    <div dir={dir} className="max-w-none">
      {blocks}
    </div>
  );
};
