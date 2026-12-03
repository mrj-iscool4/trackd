
"use client";

import {
  useRef,
  useState,
} from "react";

import {
  Hash,
  MessagesSquare,
  Megaphone,
  BookOpen,
  ChevronDown,
  Menu,
  LoaderCircle,
  CircleAlert,
} from "lucide-react";

import { fetchMessages } from "@/app/community/actions";

import type {
  CommunityBootstrap,
  CommunityMessage,
} from "@/types/community";

interface CommunityClientProps {
  bootstrap: CommunityBootstrap;
}

export default function CommunityClient({
  bootstrap,
}: CommunityClientProps) {
  const [channelId, setChannelId] =
    useState(bootstrap.initialChannelId);

  const [messages, setMessages] =
    useState<CommunityMessage[]>(
      bootstrap.initialMessages
    );

  const [collapsed, setCollapsed] =
    useState<string[]>([]);

  const [mobileOpen, setMobileOpen] =
    useState(false);

  const [loading, setLoading] =
    useState(false);

  const [error, setError] =
    useState<string | null>(null);

  const requestVersion = useRef(0);

  const channels = bootstrap.categories.flatMap(
    (category) => category.channels
  );

  const channel = channels.find(
    (item) => item.id === channelId
  );

  async function selectChannel(id: string) {
    if (id === channelId) {
      setMobileOpen(false);
      return;
    }

    const version = ++requestVersion.current;

    setChannelId(id);
    setMessages([]);
    setError(null);
    setMobileOpen(false);
    setLoading(true);

    try {
      const result = await fetchMessages({
        channelId: id,
        limit: 50,
      });

      if (version !== requestVersion.current) {
        return;
      }

      if (!result.success) {
        setError(result.error);
        return;
      }

      setMessages(result.messages);
    } catch {
      if (version === requestVersion.current) {
        setError("Unable to load this channel.");
      }
    } finally {
      if (version === requestVersion.current) {
        setLoading(false);
      }
    }
  }

  function toggleCategory(id: string) {
    setCollapsed((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id]
    );
  }

  return (
    <section className="
      relative flex h-[calc(100dvh-80px)]
      min-h-[480px] w-full overflow-hidden
    ">

      {/* MOBILE BACKDROP */}

      {mobileOpen && (
        <button
          type="button"
          aria-label="Close channel navigation"
          onClick={() => setMobileOpen(false)}
          className="
            absolute inset-0 z-20
            bg-black/60 md:hidden
          "
        />
      )}

      {/* CHANNEL SIDEBAR */}

      <aside
        className={`
          absolute inset-y-0 left-0 z-30
          flex w-64 shrink-0 flex-col
          border-r border-border bg-background
          md:static md:z-auto
          ${
            mobileOpen
              ? "flex"
              : "hidden md:flex"
          }
        `}
      >
        <header className="
          flex h-16 shrink-0 items-center
          gap-3 border-b border-border px-5
        ">
          <MessagesSquare
            size={22}
            className="text-primary"
          />

          <div>
            <h1 className="font-semibold">
              Community
            </h1>

            <p className="text-xs text-muted">
              Trackd discussions
            </p>
          </div>
        </header>

        <nav className="
          flex-1 space-y-6
          overflow-y-auto p-3
        ">
          {bootstrap.categories.map(
            (category) => {
              const isCollapsed =
                collapsed.includes(category.id);

              return (
                <div key={category.id}>
                  <button
                    type="button"
                    aria-expanded={!isCollapsed}
                    onClick={() =>
                      toggleCategory(category.id)
                    }
                    className="
                      mb-2 flex w-full
                      items-center gap-1.5 px-2
                      text-[11px] font-semibold
                      uppercase tracking-wider
                      text-muted hover:text-foreground
                    "
                  >
                    <ChevronDown
                      size={12}
                      className={`
                        transition-transform
                        ${
                          isCollapsed
                            ? "-rotate-90"
                            : ""
                        }
                      `}
                    />

                    {category.name}
                  </button>

                  {!isCollapsed && (
                    <div className="space-y-0.5">
                      {category.channels.map(
                        (item) => {
                          const active =
                            item.id === channelId;

                          const Icon =
                            item.type === "announcement"
                              ? Megaphone
                              : item.type === "rules"
                                ? BookOpen
                                : Hash;

                          return (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() =>
                                selectChannel(item.id)
                              }
                              aria-current={
                                active
                                  ? "page"
                                  : undefined
                              }
                              className={`
                                flex w-full items-center
                                gap-2.5 rounded-lg px-3
                                py-2 text-left text-sm
                                transition-colors
                                ${
                                  active
                                    ? "bg-primary-muted text-primary"
                                    : "text-muted hover:bg-surface-hover hover:text-foreground"
                                }
                              `}
                            >
                              <Icon
                                size={17}
                                className="shrink-0"
                              />

                              <span className="truncate">
                                {item.name}
                              </span>
                            </button>
                          );
                        }
                      )}
                    </div>
                  )}
                </div>
              );
            }
          )}
        </nav>

        <div className="
          border-t border-border p-4
        ">
          <p className="
            truncate text-sm font-medium
          ">
            {bootstrap.viewer.displayName}
          </p>

          <p className="
            mt-1 truncate text-xs text-muted
          ">
            @{bootstrap.viewer.username}
          </p>
        </div>
      </aside>

      {/* CHAT PANEL */}

      <div className="
        flex min-w-0 flex-1 flex-col
        bg-surface/30
      ">
        <header className="
          flex h-16 shrink-0 items-center
          gap-3 border-b border-border px-5
        ">
          <button
            type="button"
            aria-label="Open channel navigation"
            onClick={() => setMobileOpen(true)}
            className="
              rounded-lg p-2 text-muted
              hover:bg-surface md:hidden
            "
          >
            <Menu size={20} />
          </button>

          <Hash
            size={22}
            className="shrink-0 text-muted"
          />

          <div className="min-w-0">
            <h2 className="
              truncate font-semibold
            ">
              {channel?.name ?? "Community"}
            </h2>

            <p className="
              truncate text-xs text-muted
            ">
              {channel?.description}
            </p>
          </div>
        </header>

        {/* MESSAGE HISTORY */}

        <div className="
          flex-1 overflow-y-auto p-6
        ">
          {loading ? (
            <div className="
              flex h-full items-center
              justify-center
            ">
              <LoaderCircle
                size={25}
                className="
                  animate-spin text-primary
                "
              />
            </div>
          ) : error ? (
            <div className="
              flex items-center gap-2
              text-sm text-red-400
            ">
              <CircleAlert size={18} />
              {error}
            </div>
          ) : messages.length === 0 ? (
            <div className="
              flex h-full flex-col
              items-center justify-center
              text-center
            ">
              <div className="
                flex size-16 items-center
                justify-center rounded-2xl
                border border-border bg-surface
              ">
                <Hash
                  size={30}
                  className="text-muted"
                />
              </div>

              <h3 className="
                mt-5 text-xl font-semibold
              ">
                {channel
                  ? `Welcome to #${channel.name}`
                  : "No available channels"}
              </h3>

              <p className="
                mt-2 max-w-sm text-sm
                leading-relaxed text-muted
              ">
                {channel
                  ? `This is the beginning of #${channel.name}.`
                  : "There are currently no channels available to your account."}
              </p>
            </div>
          ) : (
            <div className="space-y-5">
              {messages.map((message) => (
                <div key={message.id}>
                  {message.deleted ? (
                    <p className="
                      text-xs italic text-subtle
                    ">
                      Message deleted
                    </p>
                  ) : (
                    <>
                      <div className="
                        flex flex-wrap items-center
                        gap-2
                      ">
                        <span className="
                          text-sm font-semibold
                        ">
                          {message.author.displayName}
                        </span>

                        <span className="
                          text-xs text-muted
                        ">
                          {new Date(
                            message.createdAt
                          ).toLocaleTimeString(
                            "en-GB",
                            {
                              hour: "2-digit",
                              minute: "2-digit",
                            }
                          )}
                        </span>
                      </div>

                      <p className="
                        mt-1 whitespace-pre-wrap
                        break-words text-sm
                        leading-relaxed
                        text-foreground
                      ">
                        {message.content}
                      </p>
                    </>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* COMPOSER PLACEHOLDER */}

        <div className="shrink-0 p-4">
          <div className="
            rounded-xl border border-border
            bg-background p-4
          ">
            <p className="
              text-sm text-muted
            ">
              {channel?.permissions.canSend
                ? "Messaging interface is under development."
                : "You cannot send messages in this channel."}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
