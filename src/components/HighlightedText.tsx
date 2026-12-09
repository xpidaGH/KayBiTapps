import React, { useMemo } from 'react';

interface HighlightedTextProps {
  text: string;
  query?: string;
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export const HighlightedText: React.FC<HighlightedTextProps> = ({ text, query }) => {
  const segments = useMemo(() => {
    const trimmed = (query ?? '').trim();
    if (!trimmed) {
      return [{ text, matched: false }];
    }

    const tokens = Array.from(
      new Set(
        [trimmed, ...trimmed.split(/\s+/)]
          .map((t) => t.trim())
          .filter((t) => t.length > 0)
      )
    ).sort((a, b) => b.length - a.length);

    if (tokens.length === 0) {
      return [{ text, matched: false }];
    }

    const pattern = new RegExp(`(${tokens.map(escapeRegExp).join('|')})`, 'gi');
    const parts = text.split(pattern);

    return parts
      .filter((part) => part.length > 0)
      .map((part) => {
        const lower = part.toLowerCase();
        const isMatch = tokens.some((tok) => lower === tok.toLowerCase());
        return { text: part, matched: isMatch };
      });
  }, [text, query]);

  return (
    <>
      {segments.map((seg, idx) =>
        seg.matched ? (
          <mark
            key={idx}
            className="rounded-xs bg-[var(--theme-highlight-bg)] px-0.5 text-[var(--theme-highlight-ink)] font-semibold"
          >
            {seg.text}
          </mark>
        ) : (
          <React.Fragment key={idx}>{seg.text}</React.Fragment>
        )
      )}
    </>
  );
};
