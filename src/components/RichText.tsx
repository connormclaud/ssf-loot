import React from 'react';

interface RichTextProps {
  text: string;
  queryTokens?: string[];
  strongClassName?: string;
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function highlightPlainText(text: string, queryTokens: string[], keyPrefix: string): React.ReactNode {
  if (!queryTokens.length || !text) {
    return text;
  }

  const validTokens = queryTokens.filter((t) => t.length >= 2);
  if (!validTokens.length) {
    return text;
  }

  const pattern = new RegExp(`(${validTokens.map(escapeRegExp).join('|')})`, 'gi');
  const parts = text.split(pattern);

  return parts.map((part, idx) => {
    const isMatch = validTokens.some((token) => part.toLowerCase() === token.toLowerCase());
    if (isMatch) {
      return (
        <mark
          key={`${keyPrefix}-m-${idx}`}
          className="bg-[#C89B54]/25 text-[#FAF0D7] rounded-[2px] px-0.5 font-medium"
        >
          {part}
        </mark>
      );
    }
    return <React.Fragment key={`${keyPrefix}-t-${idx}`}>{part}</React.Fragment>;
  });
}

/**
 * Safely renders inline **bold**, `code`, and *italic* segments without HTML injection,
 * while applying search-term highlighting inside every segment.
 */
export function RichText({
  text,
  queryTokens = [],
  strongClassName = 'font-semibold text-[#F4EFE6]',
}: RichTextProps) {
  const tokenRegex = /(\*\*`[^`]+`\*\*|\*\*[^*]+\*\*|`[^`]+`|\*[^*]+\*)/g;
  const segments = text.split(tokenRegex);

  return (
    <>
      {segments.map((segment, index) => {
        if (!segment) return null;

        if (segment.startsWith('**`') && segment.endsWith('`**')) {
          const inner = segment.slice(3, -3);
          return (
            <code
              key={index}
              className="font-mono-tabular text-[0.875em] font-semibold text-[#F2DFB6] bg-[#1E1C18] px-1.5 py-0.5 rounded-[4px]"
            >
              {highlightPlainText(inner, queryTokens, `bc-${index}`)}
            </code>
          );
        }

        if (segment.startsWith('**') && segment.endsWith('**')) {
          const inner = segment.slice(2, -2);
          return (
            <strong key={index} className={strongClassName}>
              {highlightPlainText(inner, queryTokens, `b-${index}`)}
            </strong>
          );
        }

        if (segment.startsWith('`') && segment.endsWith('`')) {
          const inner = segment.slice(1, -1);
          return (
            <code
              key={index}
              className="font-mono-tabular text-[0.875em] text-[#E8D5AC] bg-[#1B1B22] px-1.5 py-0.5 rounded-[4px]"
            >
              {highlightPlainText(inner, queryTokens, `c-${index}`)}
            </code>
          );
        }

        if (segment.startsWith('*') && segment.endsWith('*')) {
          const inner = segment.slice(1, -1);
          return (
            <em key={index} className="italic text-[#A49F95]">
              {highlightPlainText(inner, queryTokens, `i-${index}`)}
            </em>
          );
        }

        return (
          <React.Fragment key={index}>
            {highlightPlainText(segment, queryTokens, `p-${index}`)}
          </React.Fragment>
        );
      })}
    </>
  );
}
