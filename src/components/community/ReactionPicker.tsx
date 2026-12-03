
"use client";

import {
  useEffect,
  useRef,
  useState,
} from "react";

import {
  SmilePlus,
  X,
} from "lucide-react";

import { communityConfig } from
  "@/config/community";

interface ReactionPickerProps {
  disabled?: boolean;
  onSelect: (emoji: string) => void;
}

export default function ReactionPicker({
  disabled = false,
  onSelect,
}: ReactionPickerProps) {
  const [open, setOpen] = useState(false);

  const containerRef =
    useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    function handleOutside(event: PointerEvent) {
      if (
        event.target instanceof Node &&
        !containerRef.current?.contains(
          event.target
        )
      ) {
        setOpen(false);
      }
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
      }
    }

    document.addEventListener(
      "pointerdown",
      handleOutside
    );

    document.addEventListener(
      "keydown",
      handleEscape
    );

    return () => {
      document.removeEventListener(
        "pointerdown",
        handleOutside
      );

      document.removeEventListener(
        "keydown",
        handleEscape
      );
    };
  }, [open]);

  function selectEmoji(emoji: string) {
    if (disabled) return;

    onSelect(emoji);
    setOpen(false);
  }

  return (
    <div
      ref={containerRef}
      className="relative"
    >
      <button
        type="button"
        title="Add reaction"
        aria-label="Add reaction"
        aria-expanded={open}
        disabled={disabled}
        onClick={() =>
          setOpen((current) => !current)
        }
        className="
          flex h-8 items-center justify-center
          rounded-md border border-border
          bg-surface px-2 text-muted
          transition-colors
          hover:border-primary/40
          hover:text-primary
          disabled:opacity-40
        "
      >
        <SmilePlus size={16} />
      </button>

      {open && !disabled && (
        <div
          role="dialog"
          aria-label="Reaction picker"
          className="
            absolute bottom-full left-0 z-50
            mb-2 w-60 rounded-xl
            border border-border bg-background
            shadow-2xl
          "
        >
          <div className="
            flex items-center justify-between
            border-b border-border px-4 py-3
          ">
            <h4 className="
              text-xs font-semibold
            ">
              Add reaction
            </h4>

            <button
              type="button"
              aria-label="Close reaction picker"
              onClick={() => setOpen(false)}
              className="
                text-muted hover:text-foreground
              "
            >
              <X size={15} />
            </button>
          </div>

          <div className="
            max-h-64 space-y-4
            overflow-y-auto p-3
          ">
            <section>
              <p className="
                mb-2 text-[10px] font-semibold
                uppercase tracking-wider
                text-muted
              ">
                Quick reactions
              </p>

              <div className="grid grid-cols-6 gap-1">
                {communityConfig.reactions.quick.map(
                  (emoji) => (
                    <button
                      key={emoji}
                      type="button"
                      aria-label={`React with ${emoji}`}
                      onClick={() =>
                        selectEmoji(emoji)
                      }
                      className="
                        flex size-8 items-center
                        justify-center rounded-md
                        text-xl transition-colors
                        hover:bg-surface-hover
                      "
                    >
                      {emoji}
                    </button>
                  )
                )}
              </div>
            </section>

            {communityConfig.reactions.categories.map(
              (category) => (
                <section key={category.name}>
                  <p className="
                    mb-2 text-[10px] font-semibold
                    uppercase tracking-wider
                    text-muted
                  ">
                    {category.name}
                  </p>

                  <div className="
                    grid grid-cols-6 gap-1
                  ">
                    {category.emojis.map(
                      (emoji) => (
                        <button
                          key={emoji}
                          type="button"
                          aria-label={`React with ${emoji}`}
                          onClick={() =>
                            selectEmoji(emoji)
                          }
                          className="
                            flex size-8 items-center
                            justify-center rounded-md
                            text-xl transition-colors
                            hover:bg-surface-hover
                          "
                        >
                          {emoji}
                        </button>
                      )
                    )}
                  </div>
                </section>
              )
            )}
          </div>
        </div>
      )}
    </div>
  );
}
