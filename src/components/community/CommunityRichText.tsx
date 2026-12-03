
"use client";

import {
  useState,
  type ReactNode,
} from "react";

import type {
  ResolvedMention,
} from "@/types/community-room";

interface Props {
  content: string;
  mentions?: ResolvedMention[];
  viewerId?: string;
  onMention?: (mention: ResolvedMention) => void;
}

function Spoiler({
  children,
}: {
  children: ReactNode;
}) {
  const [revealed, setRevealed] = useState(false);

  return (
    <button
      type="button"
      aria-expanded={revealed}
      aria-label={revealed ? "Hide spoiler" : "Reveal spoiler"}
      onClick={() => setRevealed((value) => !value)}
      className="rounded bg-surface-hover px-1 text-foreground"
    >
      {revealed ? children : "••••••"}
    </button>
  );
}

function SafeLink({ url }: { url: string }) {
  let parsed: URL;

  try {
    parsed = new URL(url);
  } catch {
    return url;
  }

  if (
    parsed.protocol !== "https:" ||
    parsed.username ||
    parsed.password
  ) return url;

  return (
    <a
      href={parsed.href}
      target="_blank"
      rel="noopener noreferrer nofollow ugc"
      referrerPolicy="no-referrer"
      className="text-primary underline underline-offset-2"
    >
      {url}
    </a>
  );
}

export default function CommunityRichText({
  content,
  mentions = [],
  viewerId,
  onMention,
}: Props) {
  const mentionMap = new Map(
    mentions.map((item) => [
      item.username.toLowerCase(),
      item,
    ])
  );

  const pattern =
    /(```[\s\S]*?```|`[^`\n]+`|\|\|[^|\n]+?\|\||\*\*[^*\n]+?\*\*|__[^_\n]+?__|~~[^~\n]+?~~|\*[^*\n]+?\*|https:\/\/[^\s<>]+|(?<![a-zA-Z0-9_@])@[a-zA-Z0-9_]{3,24}(?![a-zA-Z0-9_]))/g;

  const parts = content.split(pattern);

  return (
    <div className="
      whitespace-pre-wrap text-sm leading-relaxed
      [overflow-wrap:anywhere]
    ">
      {parts.map((part, index) => {
        if (!part) return null;

        const key = `${index}:${part}`;

        if (
          part.startsWith("```") &&
          part.endsWith("```") &&
          part.length > 6
        ) {
          return (
            <pre
              key={key}
              className="
                my-2 max-w-full overflow-x-auto
                rounded-lg border border-border
                bg-background p-3 text-xs
              "
            >
              <code>{part.slice(3, -3).trim()}</code>
            </pre>
          );
        }

        if (
          part.startsWith("`") &&
          part.endsWith("`") &&
          part.length > 2
        ) {
          return (
            <code
              key={key}
              className="rounded bg-background px-1.5 py-0.5 text-xs"
            >
              {part.slice(1, -1)}
            </code>
          );
        }

        if (
          part.startsWith("||") &&
          part.endsWith("||") &&
          part.length > 4
        ) {
          return (
            <Spoiler key={key}>
              {part.slice(2, -2)}
            </Spoiler>
          );
        }

        if (
          part.startsWith("**") &&
          part.endsWith("**") &&
          part.length > 4
        ) {
          return (
            <strong key={key}>
              {part.slice(2, -2)}
            </strong>
          );
        }

        if (
          part.startsWith("__") &&
          part.endsWith("__") &&
          part.length > 4
        ) {
          return <u key={key}>{part.slice(2, -2)}</u>;
        }

        if (
          part.startsWith("~~") &&
          part.endsWith("~~") &&
          part.length > 4
        ) {
          return <s key={key}>{part.slice(2, -2)}</s>;
        }

        if (
          part.startsWith("*") &&
          part.endsWith("*") &&
          part.length > 2
        ) {
          return <em key={key}>{part.slice(1, -1)}</em>;
        }

        if (part.startsWith("https://")) {
          return <SafeLink key={key} url={part} />;
        }

        if (part.startsWith("@")) {
          const mention = mentionMap.get(
            part.slice(1).toLowerCase()
          );

          if (mention) {
            const className = `
              rounded px-1 font-medium text-primary
              ${mention.userId === viewerId
                ? "bg-primary/25"
                : "bg-primary/10"}
            `;

            return onMention ? (
              <button
                key={key}
                type="button"
                onClick={() => onMention(mention)}
                className={className}
              >
                @{mention.username}
              </button>
            ) : (
              <span key={key} className={className}>
                @{mention.username}
              </span>
            );
          }
        }

        return <span key={key}>{part}</span>;
      })}
    </div>
  );
}
