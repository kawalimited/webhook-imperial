import React from "react";

/**
 * Renderer Markdown Discord yang aman (tanpa dangerouslySetInnerHTML).
 * Mendukung: code block ```...```, inline code `...`, **bold**, __underline__,
 * ~~strikethrough~~, *italic*, [label](https://...), @everyone, @here, <@&roleId>.
 *
 * PENTING: Menggunakan instance RegExp lokal di setiap pemanggilan rekursif
 * agar `lastIndex` tidak pernah saling menimpa dan menyebabkan infinite loop.
 */

const TOKEN_PATTERN =
  "(```[\\s\\S]*?```|`[^`\\n]+`|\\*\\*[^*\\n]+\\*\\*|__[^_\\n]+__|~~[^~\\n]+~~|\\*[^*\\n]+\\*|\\[[^\\]]+\\]\\(https?:\\/\\/[^\\s)]+\\)|@everyone|@here|<@&\\d{17,20}>)";

const MAX_NESTING_DEPTH = 6;

function renderInlineTokens(
  text: string,
  keyPrefix: string,
  depth = 0
): React.ReactNode[] {
  if (!text || depth >= MAX_NESTING_DEPTH) {
    return [text];
  }

  const regex = new RegExp(TOKEN_PATTERN, "g");
  const parts: React.ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let idx = 0;

  while ((match = regex.exec(text)) !== null) {
    // Pengaman tambahan jika terjadi zero-length match
    if (match[0].length === 0) {
      regex.lastIndex += 1;
      continue;
    }

    if (match.index > lastIndex) {
      parts.push(
        <React.Fragment key={`${keyPrefix}-t-${idx}`}>
          {text.slice(lastIndex, match.index)}
        </React.Fragment>
      );
      idx += 1;
    }

    const token = match[0];
    const tokenKey = `${keyPrefix}-m-${idx}`;
    idx += 1;

    if (token.startsWith("```") && token.endsWith("```")) {
      const inner = token.slice(3, -3).replace(/^\w*\n/, "");
      parts.push(
        <pre
          key={tokenKey}
          className="my-1.5 overflow-x-auto rounded border border-[#1e1f22] bg-[#2b2d31] p-2.5 font-mono text-xs text-[#dbdee1]"
        >
          <code>{inner}</code>
        </pre>
      );
    } else if (token.startsWith("`") && token.endsWith("`")) {
      parts.push(
        <code
          key={tokenKey}
          className="rounded bg-[#1e1f22] px-1.5 py-0.5 font-mono text-[0.85em] text-[#e3e5e8]"
        >
          {token.slice(1, -1)}
        </code>
      );
    } else if (token.startsWith("**") && token.endsWith("**")) {
      parts.push(
        <strong key={tokenKey} className="font-bold text-white">
          {renderInlineTokens(token.slice(2, -2), `${tokenKey}-b`, depth + 1)}
        </strong>
      );
    } else if (token.startsWith("__") && token.endsWith("__")) {
      parts.push(
        <span key={tokenKey} className="underline">
          {renderInlineTokens(token.slice(2, -2), `${tokenKey}-u`, depth + 1)}
        </span>
      );
    } else if (token.startsWith("~~") && token.endsWith("~~")) {
      parts.push(
        <del key={tokenKey} className="line-through opacity-80">
          {renderInlineTokens(token.slice(2, -2), `${tokenKey}-s`, depth + 1)}
        </del>
      );
    } else if (token.startsWith("*") && token.endsWith("*")) {
      parts.push(
        <em key={tokenKey} className="italic">
          {renderInlineTokens(token.slice(1, -1), `${tokenKey}-i`, depth + 1)}
        </em>
      );
    } else if (token.startsWith("[")) {
      const linkMatch = token.match(/^\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)$/);
      if (linkMatch) {
        parts.push(
          <a
            key={tokenKey}
            href={linkMatch[2]}
            target="_blank"
            rel="noopener noreferrer"
            className="text-discord-link hover:underline"
          >
            {linkMatch[1]}
          </a>
        );
      } else {
        parts.push(token);
      }
    } else if (
      token === "@everyone" ||
      token === "@here" ||
      token.startsWith("<@&")
    ) {
      const label = token.startsWith("<@&")
        ? `@role:${token.slice(3, -1).slice(-4)}`
        : token;
      parts.push(
        <span
          key={tokenKey}
          className="rounded bg-[#5865f2]/30 px-1 py-0.5 font-medium text-[#c9cdfb]"
        >
          {label}
        </span>
      );
    } else {
      parts.push(token);
    }

    lastIndex = match.index + token.length;
  }

  if (lastIndex < text.length) {
    parts.push(
      <React.Fragment key={`${keyPrefix}-end`}>
        {text.slice(lastIndex)}
      </React.Fragment>
    );
  }

  return parts;
}

export function DiscordMarkdown({ text }: { text: string }) {
  if (!text) return null;
  return (
    <div className="whitespace-pre-wrap break-words leading-[1.4]">
      {renderInlineTokens(text, "md", 0)}
    </div>
  );
}
