import { Zap } from "lucide-react";
import { getLevelProgress } from "@/lib/progression";

interface LevelProgressProps {
  xp: number;
  compact?: boolean;
  className?: string;
}

const formatNumber = (value: number) =>
  value.toLocaleString("en-GB");

export default function LevelProgress({
  xp,
  compact = false,
  className = "",
}: LevelProgressProps) {
  const progress = getLevelProgress(xp);

  return (
    <div className={`w-full ${className}`}>
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Zap
            size={compact ? 14 : 17}
            className="text-primary"
          />

          <span
            className={`font-semibold ${
              compact ? "text-xs" : "text-sm"
            }`}
          >
            Level {progress.level}
          </span>
        </div>

        <span className="text-xs text-muted">
          Level {progress.nextLevel}
        </span>
      </div>

      <div
        role="progressbar"
        aria-label="Level progression"
        aria-valuenow={progress.currentXP}
        aria-valuemin={0}
        aria-valuemax={progress.requiredXP}
        className={`
          w-full overflow-hidden rounded-full bg-border
          ${compact ? "h-1.5" : "h-2"}
        `}
      >
        <div
          className="h-full rounded-full bg-primary transition-all duration-500"
          style={{
            width: `${Math.max(
              0,
              Math.min(100, progress.progress)
            )}%`,
          }}
        />
      </div>

      <div className="mt-2 flex flex-wrap items-center justify-between gap-1 text-xs">
        <span className="tabular-nums text-muted">
          {formatNumber(progress.currentXP)}
          {" / "}
          {formatNumber(progress.requiredXP)} XP
        </span>

        {!compact && (
          <span className="text-subtle">
            {formatNumber(progress.remainingXP)} XP remaining
          </span>
        )}
      </div>
    </div>
  );
}