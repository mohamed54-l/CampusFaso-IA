import React from "react";
import { isSafeHttpUrl } from "../utils/knowledge";

function renderInlineFormatting(text: string): React.ReactNode[] {
  const tokens: React.ReactNode[] = [];
  // Match **bold** or URLs https://... / http://...
  const pattern = /(\*\*[^*]+\*\*|https?:\/\/[^\s)<>]+)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let keyCounter = 0;

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      tokens.push(text.slice(lastIndex, match.index));
    }
    const token = match[0];
    if (token.startsWith("**") && token.endsWith("**")) {
      tokens.push(
        <strong key={`b-${keyCounter++}`} className="font-semibold text-stone-900">
          {token.slice(2, -2)}
        </strong>,
      );
    } else if (isSafeHttpUrl(token)) {
      const cleanUrl = token.replace(/[.,;:!?]+$/, "");
      const trailingPunct = token.slice(cleanUrl.length);
      tokens.push(
        <a
          key={`u-${keyCounter++}`}
          href={cleanUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="font-medium text-emerald-800 underline decoration-emerald-700/40 underline-offset-2 hover:text-emerald-950"
        >
          {cleanUrl}
        </a>,
      );
      if (trailingPunct) {
        tokens.push(trailingPunct);
      }
    } else {
      tokens.push(token);
    }
    lastIndex = pattern.lastIndex;
  }

  if (lastIndex < text.length) {
    tokens.push(text.slice(lastIndex));
  }
  return tokens;
}

export function MarkdownText({ content }: { content: string }) {
  const lines = content.split("\n");
  const blocks: React.ReactNode[] = [];
  let listItems: { ordered: boolean; text: string }[] = [];
  let blockKey = 0;

  const flushList = () => {
    if (listItems.length === 0) return;
    const isOrdered = listItems[0].ordered;
    const ListTag = isOrdered ? "ol" : "ul";
    blocks.push(
      <ListTag
        key={`list-${blockKey++}`}
        className={`my-2 space-y-1.5 pl-5 ${isOrdered ? "list-decimal" : "list-disc"} text-stone-700`}
      >
        {listItems.map((item, idx) => (
          <li key={idx} className="leading-relaxed">
            {renderInlineFormatting(item.text)}
          </li>
        ))}
      </ListTag>,
    );
    listItems = [];
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) {
      flushList();
      continue;
    }

    const unorderedMatch = /^[-*•]\s+(.+)$/.exec(line);
    const orderedMatch = /^(\d+)[.)]\s+(.+)$/.exec(line);

    if (unorderedMatch) {
      if (listItems.length > 0 && listItems[0].ordered) flushList();
      listItems.push({ ordered: false, text: unorderedMatch[1] });
      continue;
    }

    if (orderedMatch) {
      if (listItems.length > 0 && !listItems[0].ordered) flushList();
      listItems.push({ ordered: true, text: orderedMatch[2] });
      continue;
    }

    flushList();

    if (line.startsWith("### ")) {
      blocks.push(
        <h4
          key={`h4-${blockKey++}`}
          className="mt-3 mb-1 text-sm font-semibold text-stone-900"
        >
          {renderInlineFormatting(line.slice(4))}
        </h4>,
      );
    } else if (line.startsWith("## ") || line.startsWith("# ")) {
      const text = line.replace(/^#{1,2}\s+/, "");
      blocks.push(
        <h3
          key={`h3-${blockKey++}`}
          className="mt-3 mb-1.5 text-base font-semibold text-stone-900"
        >
          {renderInlineFormatting(text)}
        </h3>,
      );
    } else {
      blocks.push(
        <p key={`p-${blockKey++}`} className="my-1.5 leading-relaxed text-stone-700">
          {renderInlineFormatting(line)}
        </p>,
      );
    }
  }

  flushList();

  return <div className="text-[15px]">{blocks}</div>;
}
