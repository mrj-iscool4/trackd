import {
  CircleCheck,
  Circle,
  LoaderCircle,
  Activity,
} from "lucide-react";

const milestones = [
  {
    name: "Core platform",
    status: "Completed",
  },
  {
    name: "Gameplay systems",
    status: "In progress",
  },
  {
    name: "Closed beta",
    status: "Upcoming",
  },
  {
    name: "Public release",
    status: "Upcoming",
  },
];

export default function DevelopmentStatus() {
  return (
    <section className="w-full max-w-md overflow-hidden rounded-xl border border-border bg-surface">

      <div className="flex items-center justify-between border-b border-border px-5 py-4">
        <div className="flex items-center gap-2.5">
          <Activity size={17} className="text-primary" />

          <h2 className="text-sm font-semibold">
            Development status
          </h2>
        </div>

        <span className="text-xs font-medium text-primary">
          Pre-release
        </span>
      </div>

      <div className="space-y-4 px-5 py-5">
        {milestones.map((milestone) => (
          <div
            key={milestone.name}
            className="flex items-center justify-between gap-3"
          >
            <div className="flex items-center gap-3">
              {milestone.status === "Completed" ? (
                <CircleCheck
                  size={17}
                  className="text-primary"
                />
              ) : milestone.status === "In progress" ? (
                <LoaderCircle
                  size={17}
                  className="text-amber-400"
                />
              ) : (
                <Circle
                  size={17}
                  className="text-subtle"
                />
              )}

              <span className="text-sm">
                {milestone.name}
              </span>
            </div>

            <span className="text-xs text-muted">
              {milestone.status}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}