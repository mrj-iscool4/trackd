
"use client";

import {
  useEffect,
  useState,
} from "react";

import { searchMentions } from
  "@/app/community/mentions";

import type { CommunityViewer } from
  "@/types/community";

interface MentionToken {
  start: number;
  end: number;
  query: string;
}

function findMention(
  content: string,
  cursor: number
): MentionToken | null {
  const before = content.slice(0, cursor);

  const match = before.match(
    /(?:^|[^a-zA-Z0-9_@])@([a-zA-Z0-9_]{0,24})$/
  );

  if (!match) return null;

  const query = match[1].toLowerCase();

  const after = content.slice(cursor);
  const suffix =
    after.match(/^[a-zA-Z0-9_]*/)?.[0] ?? "";

  return {
    start: cursor - query.length - 1,
    end: cursor + suffix.length,
    query,
  };
}

export function useCommunityMentions(
  channelId: string,
  content: string,
  cursor: number,
  enabled: boolean
) {
  const [players, setPlayers] =
    useState<CommunityViewer[]>([]);

  const [loading, setLoading] =
    useState(false);

  const [selectedIndex, setSelectedIndex] =
    useState(0);

  const [dismissedKey, setDismissedKey] =
    useState<string | null>(null);

  const [resultKey, setResultKey] =
    useState<string | null>(null);

  const token = enabled
    ? findMention(content, cursor)
    : null;

  const query = token?.query ?? "";

  const key = token
    ? `${channelId}:${token.start}:${query}`
    : null;

  const open =
    Boolean(token) &&
    key !== dismissedKey;

  useEffect(() => {
    if (
      !enabled ||
      !open ||
      !key ||
      query.length < 2
    ) {
      return;
    }

    let cancelled = false;

    const timer = setTimeout(async () => {
      setLoading(true);

      try {
        const result = await searchMentions({
          channelId,
          query,
        });

        if (cancelled) return;

        setPlayers(
          result.success
            ? result.players
            : []
        );

        setResultKey(key);
        setSelectedIndex(0);
      } catch {
        if (!cancelled) {
          setPlayers([]);
          setResultKey(key);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }, 350);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [
    channelId,
    enabled,
    key,
    open,
    query,
  ]);

  const suggestions =
    open && resultKey === key
      ? players
      : [];

  const activeIndex = Math.min(
    selectedIndex,
    Math.max(0, suggestions.length - 1)
  );

  function move(direction: 1 | -1) {
    if (!suggestions.length) return;

    setSelectedIndex((current) =>
      (
        current +
        direction +
        suggestions.length
      ) % suggestions.length
    );
  }

  function dismiss() {
    setDismissedKey(key);
  }

  function select(player: CommunityViewer) {
    if (!token) return null;

    const mention = `@${player.username} `;

    const nextContent =
      content.slice(0, token.start) +
      mention +
      content.slice(token.end);

    dismiss();

    return {
      content: nextContent,
      cursor: token.start + mention.length,
    };
  }

  return {
    open,
    query,

    loading:
      open &&
      query.length >= 2 &&
      (loading || resultKey !== key),

    players: suggestions,

    selectedIndex: activeIndex,

    selectedPlayer:
      suggestions[activeIndex] ?? null,

    move,
    select,
    dismiss,
  };
}
