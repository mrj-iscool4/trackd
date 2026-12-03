import {
  Check,
  X,
  Minus,
} from "lucide-react";

import type { GameSession } from "@/types/game";

interface AttemptIndicatorProps {
  session: GameSession;
  color: string;
}

export default function AttemptIndicator({
  session,
  color,
}: AttemptIndicatorProps) {
  return (
    <div className="grid grid-cols-6 gap-2">
      {Array.from(
        { length: session.challenge.maxAttempts },
        (_, index) => {
          const attempt = session.attempts.find(
            (item) => item.attemptNumber === index + 1
          );

          const active =
            session.status === "in_progress" &&
            index === session.attemptsUsed;

          const result = attempt?.result;

          const borderColor =
            result === "correct"
              ? "#24E26360"
              : result === "incorrect"
                ? "#EF444460"
                : active
                  ? color
                  : undefined;

          const backgroundColor =
            result === "correct"
              ? "#24E26315"
              : result === "incorrect"
                ? "#EF444415"
                : active
                  ? `${color}10`
                  : undefined;

          return (
            <div
              key={index}
              aria-label={`Attempt ${index + 1}: ${
                result ?? (active ? "Current" : "Unused")
              }`}
              style={{
                borderColor,
                backgroundColor,
              }}
              className="flex h-12 items-center justify-center rounded-lg border border-border bg-surface"
            >
              {result === "correct" ? (
                <Check
                  size={22}
                  className="text-primary"
                />
              ) : result === "incorrect" ? (
                <X
                  size={22}
                  className="text-red-400"
                />
              ) : result === "skipped" ? (
                <Minus
                  size={22}
                  className="text-muted"
                />
              ) : (
                <span
                  className="text-sm font-medium text-subtle"
                  style={{
                    color: active ? color : undefined,
                  }}
                >
                  {index + 1}
                </span>
              )}
            </div>
          );
        }
      )}
    </div>
  );
}