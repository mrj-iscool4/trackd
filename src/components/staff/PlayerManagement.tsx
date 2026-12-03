import Link from "next/link";

import StaffForm from "./StaffForm";
import { hasPermission } from "@/config/staff";

export interface ManagedPlayer {
  id: string;
  username: string | null;
  displayName: string | null;
  avatar: string | null;
  role: string;
  verified: boolean;
  createdAt: string;

  statistics: {
    total_xp?: number;
    games_played?: number;
    games_won?: number;
    games_lost?: number;
    longest_streak?: number;
  };

  titles: {
    id: string;
    name: string;
    color: string;
  }[];

  restrictions: {
    id: string;
    type: string;
    reason: string;
    issuedAt: string;
    issuedBy: string | null;
    expiresAt: string | null;
    revokedAt: string | null;
    active: boolean;
  }[];
}

export interface ManagedTitle {
  id: string;
  name: string;
  requirement_type: string;
}

export const FIELD =
  "w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-primary";

const WEIGHTS: Record<string, number> = {
  owner: 100,
  administrator: 80,
  developer: 60,
  moderator: 40,
  member: 10,
};

function Panel({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="space-y-4 rounded-xl border border-border bg-surface p-5">
      <h2 className="font-semibold">{title}</h2>
      {children}
    </section>
  );
}

export function ReasonField() {
  return (
    <label className="block space-y-1">
      <span className="text-xs text-muted">
        Reason
      </span>
      <textarea
        name="reason"
        required
        minLength={5}
        maxLength={500}
        rows={2}
        placeholder="Explain this administrative action..."
        className={FIELD}
      />
    </label>
  );
}

export default function PlayerManagement({
  player,
  actorId,
  actorRole,
  permissions,
  catalogue,
}: {
  player: ManagedPlayer;
  actorId: string;
  actorRole: string;
  permissions: string[];
  catalogue: ManagedTitle[];
}) {
  const manageable =
    actorId !== player.id &&
    (WEIGHTS[actorRole] ?? 0) >
    (WEIGHTS[player.role] ?? 0);

  function allowed(permission: string) {
    return manageable &&
      hasPermission(permissions, permission);
  }

  const availableTitles = catalogue.filter(
    (title) =>
      title.requirement_type === "manual" &&
      !title.id.startsWith("season_") &&
      !player.titles.some((owned) => owned.id === title.id)
  );

  return (
    <div className="space-y-6">
      <Link
        href="/staff/manage/players"
        className="text-sm text-muted"
      >
        ← All players
      </Link>

      <Panel title="Player account">
        <div className="flex flex-wrap items-center gap-4">

          {player.avatar && (
            <img
              src={player.avatar}
              alt=""
              className="size-16 rounded-full object-cover"
            />
          )}

          <div className="min-w-0 flex-1">

            <h1 className="text-xl font-bold">
              {player.displayName ?? "Incomplete profile"}
            </h1>

            <p className="text-sm text-muted">
              @{player.username ?? "unregistered"}
            </p>

            <p className="mt-1 text-xs capitalize text-primary">
              {player.role}
              {player.verified ? " · Verified" : ""}
            </p>

          </div>

          {player.username && (
            <Link
              href={`/profile/${player.username}`}
              className="text-sm text-primary"
            >
              Public profile
            </Link>
          )}

        </div>

        <p className="break-all text-xs text-muted">
          User ID: {player.id}
        </p>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            ["Lifetime XP", player.statistics.total_xp ?? 0],
            ["Games played", player.statistics.games_played ?? 0],
            ["Games won", player.statistics.games_won ?? 0],
            ["Best streak", player.statistics.longest_streak ?? 0],
          ].map(([label, value]) => (
            <div
              key={label}
              className="rounded-lg bg-background p-3"
            >
              <p className="text-xs text-muted">{label}</p>
              <p className="mt-2 font-semibold">
                {Number(value).toLocaleString("en-GB")}
              </p>
            </div>
          ))}
        </div>
      </Panel>

      {!manageable && (
        <p className="rounded-lg border border-border p-4 text-sm text-muted">
          This account is protected from your administrative actions.
        </p>
      )}

      {allowed("moderation.suspend") && (
        <Panel title="Temporary suspension">
          <StaffForm action="restrict" label="Suspend player">
            <input type="hidden" name="userId" value={player.id} />
            <input type="hidden" name="type" value="suspension" />

            <label className="block space-y-1">
              <span className="text-xs text-muted">Duration</span>

              <select name="hours" className={FIELD}>
                <option value="1">1 hour</option>
                <option value="24">24 hours</option>
                <option value="72">3 days</option>
                <option value="168">7 days</option>

                {actorRole !== "moderator" && (
                  <>
                    <option value="336">14 days</option>
                    <option value="720">30 days</option>
                    <option value="2160">90 days</option>
                    <option value="8760">365 days</option>
                  </>
                )}
              </select>
            </label>

            <ReasonField />
          </StaffForm>
        </Panel>
      )}

      {allowed("moderation.ban") && (
        <Panel title="Permanent ban">
          <StaffForm action="restrict" label="Ban player">
            <input type="hidden" name="userId" value={player.id} />
            <input type="hidden" name="type" value="ban" />
            <ReasonField />
          </StaffForm>
        </Panel>
      )}

      <Panel title="Restriction history">

        {player.restrictions.length === 0 && (
          <p className="text-sm text-muted">
            No recorded restrictions.
          </p>
        )}

        {player.restrictions.map((restriction) => (
          <article
            key={restriction.id}
            className="space-y-3 rounded-lg border border-border bg-background p-4"
          >
            <div className="flex justify-between gap-3">
              <p className="capitalize font-medium">
                {restriction.type}
              </p>

              <span className={`text-xs ${
                restriction.active
                  ? "text-red-400"
                  : "text-muted"
              }`}>
                {restriction.active
                  ? "Active"
                  : restriction.revokedAt
                    ? "Revoked"
                    : "Expired"}
              </span>
            </div>

            <p className="text-sm text-muted">
              {restriction.reason}
            </p>

            <p className="text-xs text-subtle">
              Issued: {new Date(restriction.issuedAt).toISOString()}
            </p>

            <p className="text-xs text-subtle">
              Expires: {restriction.expiresAt ?? "Never"}
            </p>

            {restriction.active &&
              allowed("moderation.revoke") &&
              (
                actorRole !== "moderator" ||
                (
                  restriction.type === "suspension" &&
                  restriction.issuedBy === actorId
                )
              ) && (
                <StaffForm
                  action="revokeRestriction"
                  label="Remove restriction"
                >
                  <input
                    type="hidden"
                    name="restrictionId"
                    value={restriction.id}
                  />
                  <ReasonField />
                </StaffForm>
              )}
          </article>
        ))}

      </Panel>

      {allowed("xp.manage") && (
        <Panel title="Lifetime XP adjustment">
          <StaffForm action="xp" label="Apply XP adjustment">

            <input type="hidden" name="userId" value={player.id} />

            <input
              type="number"
              name="amount"
              required
              min={-1000000}
              max={1000000}
              placeholder="e.g. 500 or -500"
              className={FIELD}
              aria-label="XP adjustment"
            />

            <ReasonField />
          </StaffForm>
        </Panel>
      )}

      {allowed("verification.manage") && (
        <Panel title="Account verification">
          <StaffForm
            action="verification"
            label={player.verified ? "Remove verification" : "Verify player"}
          >
            <input type="hidden" name="userId" value={player.id} />

            <input
              type="hidden"
              name="verified"
              value={String(!player.verified)}
            />

            <ReasonField />
          </StaffForm>
        </Panel>
      )}

      {allowed("staff.manage") && (
        <Panel title="Account role">
          <StaffForm action="role" label="Change role">
            <input type="hidden" name="userId" value={player.id} />

            <select
              name="role"
              defaultValue={player.role}
              className={FIELD}
            >
              <option value="member">Member</option>
              <option value="moderator">Moderator</option>
              <option value="developer">Developer</option>
              <option value="administrator">Administrator</option>
            </select>

            <ReasonField />
          </StaffForm>
        </Panel>
      )}

      <Panel title="Owned titles">

        {player.titles.length === 0 && (
          <p className="text-sm text-muted">No owned titles.</p>
        )}

        {player.titles.map((title) => (
          <div
            key={title.id}
            className="space-y-3 rounded-lg border border-border p-3"
          >
            <p style={{ color: title.color }}>
              {title.name}
            </p>

            {allowed("titles.award") &&
              catalogue.some(
                (item) =>
                  item.id === title.id &&
                  item.requirement_type === "manual" &&
                  !item.id.startsWith("season_")
              ) && (
                <StaffForm action="playerTitle" label="Revoke title">
                  <input type="hidden" name="userId" value={player.id} />
                  <input type="hidden" name="titleId" value={title.id} />
                  <input type="hidden" name="award" value="false" />

                  <ReasonField />
                </StaffForm>
              )}
          </div>
        ))}

        {allowed("titles.award") && availableTitles.length > 0 && (
          <StaffForm action="playerTitle" label="Award title">

            <input type="hidden" name="userId" value={player.id} />
            <input type="hidden" name="award" value="true" />

            <select name="titleId" required className={FIELD}>
              {availableTitles.map((title) => (
                <option key={title.id} value={title.id}>
                  {title.name}
                </option>
              ))}
            </select>

            <ReasonField />
          </StaffForm>
        )}

      </Panel>

    </div>
  );
}