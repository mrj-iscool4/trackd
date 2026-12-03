import Link from "next/link";

import {
  STAFF_PERMISSIONS,
  STAFF_ROLES,
  hasPermission,
  type StaffModule,
} from "@/config/staff";

import { staffRead } from "@/lib/staff/server";

import StaffForm from "./StaffForm";

import {
  FIELD,
  ReasonField,
} from "./PlayerManagement";

interface PlayerRow {
  id: string;
  username: string | null;
  displayName: string | null;
  avatar: string | null;
  role: string;
  verified: boolean;
  restricted: boolean;
  xp: number;
}

interface PlayerList {
  totalCount: number;
  players: PlayerRow[];
}

interface TitleRow {
  id: string;
  name: string;
  description: string;
  rarity: string;
  color: string;
  icon: string;
  hidden: boolean;
  requirement_type: string;
  owners: number;
}

interface TrackRow {
  id: string;
  title: string;
  artist: string;
  album: string | null;
  artwork: string | null;
  explicit: boolean;
  enabled: boolean;
}

interface AuditRow {
  id: string;
  actor: string;
  target: string | null;
  action: string;
  reason: string | null;
  source: string;
  details: Record<string, unknown>;
  created_at: string;
}

interface SettingsData {
  maintenanceMode: boolean;
  maintenanceMessage: string;
  registrationEnabled: boolean;
  gameplayEnabled: boolean;
}

interface HealthData {
  database: string;
  serverTime: string;

  lastSchedulerRun: {
    status: string;
    created: number;
    skipped: number;
    startedAt: string;
    completedAt: string | null;
  } | null;

  notificationCount: number;
  activeSeasons: number;
  settings: SettingsData;
}

interface PermissionRow {
  role: string;
  permission: string;
}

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

function Pagination({
  page,
  hasNext,
  href,
}: {
  page: number;
  hasNext: boolean;
  href: string;
}) {
  return (
    <div className="flex items-center justify-between text-xs text-muted">
      <span>Page {page}</span>

      <div className="flex gap-4">
        {page > 1 && (
          <Link href={`${href}&page=${page - 1}`}>
            Previous
          </Link>
        )}

        {hasNext && (
          <Link href={`${href}&page=${page + 1}`}>
            Next
          </Link>
        )}
      </div>
    </div>
  );
}

function Search({
  query,
  placeholder,
  roles = false,
  role = "",
}: {
  query: string;
  placeholder: string;
  roles?: boolean;
  role?: string;
}) {
  return (
    <form method="GET" className="flex flex-wrap gap-2">

      <input
        name="q"
        defaultValue={query}
        placeholder={placeholder}
        maxLength={100}
        className={`${FIELD} min-w-40 flex-1`}
      />

      {roles && (
        <select
          name="role"
          defaultValue={role}
          className="rounded-lg border border-border bg-surface px-3 text-sm"
        >
          <option value="">All roles</option>
          <option value="member">Member</option>
          <option value="moderator">Moderator</option>
          <option value="developer">Developer</option>
          <option value="administrator">Administrator</option>
          <option value="owner">Owner</option>
        </select>
      )}

      <button className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-background">
        Search
      </button>

    </form>
  );
}

// ─────────────────────────────────────
// PLAYER DIRECTORY
// ─────────────────────────────────────

async function PlayersModule({
  module,
  query,
  page,
  role,
}: {
  module: StaffModule;
  query: string;
  page: number;
  role: string;
}) {
  const data = await staffRead<PlayerList>(
    "admin_search_players",
    {
      p_search: query,
      p_role: role || null,
      p_limit: 25,
      p_offset: (page - 1) * 25,
    }
  );

  const href =
    `/staff/manage/${module}?q=${encodeURIComponent(query)}` +
    `&role=${encodeURIComponent(role)}`;

  return (
    <div className="space-y-4">

      <Search
        query={query}
        placeholder="Search username, display name or ID..."
        roles
        role={role}
      />

      <p className="text-xs text-muted">
        {data.totalCount} matching accounts
      </p>

      <div className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-surface">

        {data.players.length === 0 && (
          <p className="p-8 text-center text-sm text-muted">
            No matching players.
          </p>
        )}

        {data.players.map((player) => (
          <Link
            key={player.id}
            href={`/staff/manage/players/${player.id}`}
            className="flex flex-wrap items-center gap-3 p-4 hover:bg-surface-hover"
          >
            {player.avatar && (
              <img
                src={player.avatar}
                alt=""
                className="size-10 rounded-full object-cover"
              />
            )}

            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">
                {player.displayName ?? "Incomplete profile"}
              </p>

              <p className="text-xs text-muted">
                @{player.username ?? "unregistered"}
                {" · "}
                {player.role}
                {player.verified ? " · Verified" : ""}
              </p>
            </div>

            <div className="text-right">
              <p className="text-sm">
                {player.xp.toLocaleString("en-GB")} XP
              </p>

              <p className={`text-xs ${
                player.restricted
                  ? "text-red-400"
                  : "text-muted"
              }`}>
                {player.restricted ? "Restricted" : "Unrestricted"}
              </p>
            </div>
          </Link>
        ))}

      </div>

      <Pagination
        page={page}
        hasNext={page * 25 < data.totalCount}
        href={href}
      />
    </div>
  );
}

// ─────────────────────────────────────
// TITLE MANAGEMENT
// ─────────────────────────────────────

function TitleFields({
  title,
  rarities,
}: {
  title?: TitleRow;
  rarities: string[];
}) {
  return (
    <>
      <input
        name="titleId"
        required
        readOnly={Boolean(title)}
        defaultValue={title?.id}
        placeholder="Title ID (e.g. founding_player)"
        pattern="[a-z0-9_]{3,64}"
        className={FIELD}
      />

      <input
        name="name"
        required
        maxLength={64}
        defaultValue={title?.name}
        placeholder="Display name"
        className={FIELD}
      />

      <textarea
        name="description"
        maxLength={300}
        defaultValue={title?.description ?? ""}
        placeholder="Title description"
        className={FIELD}
      />

      <div className="grid gap-3 sm:grid-cols-2">

        <select
          name="rarity"
          defaultValue={title?.rarity ?? rarities[0]}
          required
          className={FIELD}
        >
          {rarities.map((rarity) => (
            <option key={rarity} value={rarity}>
              {rarity}
            </option>
          ))}
        </select>

        <input
          name="color"
          type="color"
          defaultValue={title?.color ?? "#24e263"}
          className="h-11 w-full rounded-lg border border-border bg-background"
          aria-label="Title colour"
        />

      </div>

      <input
        name="icon"
        required
        defaultValue={title?.icon ?? "trophy"}
        placeholder="Lucide icon name"
        className={FIELD}
      />

      <label className="flex items-center gap-2 text-sm text-muted">
        <input
          type="checkbox"
          name="hidden"
          value="true"
          defaultChecked={title?.hidden ?? true}
          className="accent-primary"
        />
        Hidden from unowned title catalogue
      </label>
    </>
  );
}

async function TitlesModule({
  permissions,
}: {
  permissions: string[];
}) {
  const canEdit = hasPermission(permissions, "titles.manage");

  const [titles, rarities] = await Promise.all([
    staffRead<TitleRow[]>("admin_get_titles"),

    canEdit
      ? staffRead<string[]>("admin_get_title_rarities")
      : Promise.resolve([]),
  ]);

  return (
    <div className="space-y-4">

      {canEdit && (
        <Panel title="Create manual title">
          <StaffForm action="saveTitle" label="Create title">
            <TitleFields rarities={rarities} />
          </StaffForm>
        </Panel>
      )}

      <Panel title="Title catalogue">
        <p className="text-xs text-muted">
          To award or revoke a manual title, open the player’s management page.
        </p>

        {titles.map((title) => (
          <details
            key={title.id}
            className="rounded-lg border border-border bg-background p-4"
          >
            <summary className="cursor-pointer">
              <span
                className="font-medium"
                style={{ color: title.color }}
              >
                {title.name}
              </span>

              <span className="ml-3 text-xs text-muted">
                {title.rarity} · {title.owners} owners
              </span>
            </summary>

            <div className="mt-4 space-y-4">
              <p className="text-sm text-muted">
                {title.description}
              </p>

              <p className="text-xs text-muted">
                Requirement: {title.requirement_type}
              </p>

              {canEdit && !title.id.startsWith("season_") && (
                <StaffForm action="saveTitle" label="Save title">
                  <TitleFields title={title} rarities={rarities} />
                </StaffForm>
              )}
            </div>
          </details>
        ))}
      </Panel>
    </div>
  );
}

// ─────────────────────────────────────
// MUSIC CATALOGUE
// ─────────────────────────────────────

async function MusicModule({
  query,
  page,
}: {
  query: string;
  page: number;
}) {
  const tracks = await staffRead<TrackRow[]>(
    "admin_search_tracks",
    {
      p_search: query,
      p_limit: 25,
      p_offset: (page - 1) * 25,
    }
  );

  return (
    <div className="space-y-4">

      <Search query={query} placeholder="Search tracks or artists..." />

      {tracks.length === 0 && (
        <p className="text-sm text-muted">
          No matching tracks.
        </p>
      )}

      {tracks.map((track) => (
        <details
          key={track.id}
          className="rounded-xl border border-border bg-surface p-4"
        >
          <summary className="cursor-pointer">
            <span className="font-medium">
              {track.title}
            </span>

            <span className="ml-2 text-sm text-muted">
              — {track.artist}
            </span>

            <span className={`ml-3 text-xs ${
              track.enabled ? "text-primary" : "text-red-400"
            }`}>
              {track.enabled ? "Enabled" : "Disabled"}
            </span>
          </summary>

          <div className="mt-4 space-y-4">

            {track.artwork && (
              <img
                src={track.artwork}
                alt=""
                className="size-20 rounded-lg object-cover"
              />
            )}

            <p className="text-sm text-muted">
              {track.album ?? "Unknown album"}
              {track.explicit ? " · Explicit" : ""}
            </p>

            <StaffForm
              action="track"
              label={track.enabled ? "Disable track" : "Enable track"}
            >
              <input type="hidden" name="trackId" value={track.id} />

              <input
                type="hidden"
                name="enabled"
                value={String(!track.enabled)}
              />

              <ReasonField />
            </StaffForm>

          </div>
        </details>
      ))}

      <Pagination
        page={page}
        hasNext={tracks.length === 25}
        href={`/staff/manage/music?q=${encodeURIComponent(query)}`}
      />

    </div>
  );
}

// ─────────────────────────────────────
// AUDIT LOGS
// ─────────────────────────────────────

async function AuditModule({ page }: { page: number }) {
  const logs = await staffRead<AuditRow[]>(
    "admin_get_audit_logs",
    {
      p_limit: 50,
      p_offset: (page - 1) * 50,
    }
  );

  return (
    <div className="space-y-3">

      {logs.length === 0 && (
        <p className="text-sm text-muted">
          No audit records on this page.
        </p>
      )}

      {logs.map((log) => (
        <details
          key={`${log.source}-${log.id}`}
          className="rounded-lg border border-border bg-surface p-4"
        >
          <summary className="cursor-pointer">
            <span className="text-sm font-medium">
              {log.action}
            </span>

            <span className="ml-2 text-xs text-muted">
              @{log.actor}
            </span>
          </summary>

          <div className="mt-4 space-y-3 text-sm">
            <p className="text-muted">
              Target: {log.target ?? "Platform"}
            </p>

            <p className="text-muted">
              Reason: {log.reason ?? "Not applicable"}
            </p>

            <p className="text-xs text-subtle">
              {new Date(log.created_at).toISOString()}
            </p>

            <pre className="overflow-x-auto rounded-lg bg-background p-3 text-xs text-muted">
              {JSON.stringify(log.details, null, 2)}
            </pre>
          </div>
        </details>
      ))}

      <Pagination
        page={page}
        hasNext={logs.length === 50}
        href="/staff/manage/audit?view=all"
      />
    </div>
  );
}

// ─────────────────────────────────────
// SECURITY EVENTS
// ─────────────────────────────────────

interface SecurityEventRow {
  id: string;
  user_id: string | null;
  username: string | null;
  event_type: string;
  severity: "info" | "warning" | "critical";
  details: Record<string, unknown>;
  created_at: string;
}

const SECURITY_PAGE_SIZE = 50;

const severityStyles = {
  info: "border-border text-muted",
  warning: "border-amber-500/30 text-amber-400",
  critical: "border-red-500/30 text-red-400",
} as const;

async function SecurityModule({ page, canViewPlayers }: {
  page: number;
  canViewPlayers: boolean;
}) {
  const safePage = Number.isSafeInteger(page) && page > 0
    ? Math.min(page, 1000000)
    : 1;

  const events = await staffRead<SecurityEventRow[]>(
    "admin_get_security_events",
    {
      p_limit: SECURITY_PAGE_SIZE + 1,
      p_offset: (safePage - 1) * SECURITY_PAGE_SIZE,
    }
  );

  const visibleEvents = events.slice(0, SECURITY_PAGE_SIZE);

  return (
    <div className="space-y-4">
      <Panel title="Security activity">
        <p className="text-sm text-muted">
          Review rejected requests, permission violations and other recorded
          security events. An event alone is not proof of cheating.
        </p>
        <p className="text-xs text-subtle">
          Read-only · Newest first · All times UTC
        </p>
      </Panel>

      {visibleEvents.length === 0 && (
        <p className="rounded-xl border border-border bg-surface p-8 text-center text-sm text-muted">
          No security events on this page.
        </p>
      )}

      {visibleEvents.map((event) => (
        <details
          key={event.id}
          className="rounded-xl border border-border bg-surface p-4"
        >
          <summary className="cursor-pointer">
            <span className={`mr-3 inline-flex rounded-md border px-2 py-1 text-xs font-medium capitalize ${severityStyles[event.severity] ?? severityStyles.info}`}>
              {event.severity}
            </span>
            <span className="break-words text-sm font-medium">
              {event.event_type.replace(/_/g, " ")}
            </span>
            <span className="ml-3 text-xs text-muted">
              {event.username ? `@${event.username}` : "Unknown account"}
            </span>
          </summary>
          <div className="mt-4 space-y-3 text-sm">
            <p className="text-xs text-muted">
              {new Date(event.created_at).toISOString()}
            </p>
            <p className="break-all text-xs text-muted">
              Event ID: {event.id}
            </p>
            {event.user_id && (
              <div className="space-y-2">
                <p className="break-all text-xs text-muted">
                  Account ID: {event.user_id}
                </p>
                {canViewPlayers && <Link
                  href={`/staff/manage/players/${encodeURIComponent(event.user_id)}`}
                  className="text-sm text-primary hover:underline"
                >
                  Open player record
                </Link>}
              </div>
            )}
            <pre className="max-h-80 overflow-auto whitespace-pre-wrap break-all rounded-lg bg-background p-3 text-xs text-muted">
              {JSON.stringify(event.details, null, 2)}
            </pre>
          </div>
        </details>
      ))}

      <Pagination
        page={safePage}
        hasNext={events.length > SECURITY_PAGE_SIZE}
        href="/staff/manage/security?view=all"
      />
    </div>
  );
}

// ─────────────────────────────────────
// STAFF PERMISSIONS
// ─────────────────────────────────────

async function PermissionsModule() {
  const rows = await staffRead<PermissionRow[]>(
    "admin_get_staff_permissions"
  );

  return (
    <div className="space-y-4">

      <Link
        href="/staff/manage/players"
        className="text-sm text-primary"
      >
        Manage individual staff roles →
      </Link>

      {STAFF_ROLES.map((role) => (
        <Panel
          key={role}
          title={role.charAt(0).toUpperCase() + role.slice(1)}
        >
          <div className="divide-y divide-border">

            {STAFF_PERMISSIONS.map((permission) => {
              const enabled = rows.some(
                (row) =>
                  row.role === role &&
                  row.permission === permission
              );

              return (
                <div
                  key={permission}
                  className="flex flex-wrap items-center justify-between gap-3 py-3"
                >
                  <div>
                    <p className="text-sm">
                      {permission}
                    </p>

                    <p className={`text-xs ${
                      enabled ? "text-primary" : "text-muted"
                    }`}>
                      {enabled ? "Granted" : "Not granted"}
                    </p>
                  </div>

                  <StaffForm
                    action="permission"
                    label={enabled ? "Revoke" : "Grant"}
                  >
                    <input type="hidden" name="role" value={role} />

                    <input
                      type="hidden"
                      name="permission"
                      value={permission}
                    />

                    <input
                      type="hidden"
                      name="enabled"
                      value={String(!enabled)}
                    />
                  </StaffForm>
                </div>
              );
            })}

          </div>
        </Panel>
      ))}
    </div>
  );
}

// ─────────────────────────────────────
// WEBSITE SETTINGS
// ─────────────────────────────────────

async function SettingsModule() {
  const settings = await staffRead<SettingsData>(
    "get_platform_settings"
  );

  return (
    <Panel title="Platform configuration">
      <StaffForm action="settings" label="Save website settings">

        {[
          {
            key: "maintenance",
            label: "Maintenance mode",
            value: settings.maintenanceMode,
          },
          {
            key: "registration",
            label: "New account registration",
            value: settings.registrationEnabled,
          },
          {
            key: "gameplay",
            label: "Gameplay availability",
            value: settings.gameplayEnabled,
          },
        ].map((item) => (
          <label
            key={item.key}
            className="flex items-center justify-between gap-3 rounded-lg border border-border bg-background p-4 text-sm"
          >
            <span>{item.label}</span>

            <input
              name={item.key}
              type="checkbox"
              value="true"
              defaultChecked={item.value}
              className="size-5 accent-primary"
            />
          </label>
        ))}

        <label className="block space-y-2">
          <span className="text-xs text-muted">
            Maintenance message
          </span>

          <textarea
            name="message"
            defaultValue={settings.maintenanceMessage}
            required
            maxLength={500}
            className={FIELD}
            rows={4}
          />
        </label>

      </StaffForm>
    </Panel>
  );
}

// ─────────────────────────────────────
// SYSTEM HEALTH
// ─────────────────────────────────────

async function HealthModule() {
  const health = await staffRead<HealthData>(
    "admin_get_system_health"
  );

  return (
    <div className="space-y-4">

      <Panel title="Database connectivity">
        <p className="text-sm text-primary">
          Database reachable
        </p>

        <p className="text-xs text-muted">
          Checked at {health.serverTime}
        </p>
      </Panel>

      <Panel title="Latest scheduler execution">
        {health.lastSchedulerRun ? (
          <div className="space-y-2 text-sm">
            <p>Status: {health.lastSchedulerRun.status}</p>
            <p>Created: {health.lastSchedulerRun.created}</p>
            <p>Skipped: {health.lastSchedulerRun.skipped}</p>
            <p className="text-muted">
              Started: {health.lastSchedulerRun.startedAt}
            </p>
          </div>
        ) : (
          <p className="text-sm text-muted">
            No scheduler executions recorded.
          </p>
        )}
      </Panel>

      <Panel title="Platform services">
        <p className="text-sm">
          Notification records: {health.notificationCount}
        </p>

        <p className="text-sm">
          Active seasons: {health.activeSeasons}
        </p>

        <p className="text-sm">
          Maintenance mode:{" "}
          {health.settings.maintenanceMode ? "Enabled" : "Disabled"}
        </p>
      </Panel>

    </div>
  );
}

// ─────────────────────────────────────
// MODULE ROUTER
// ─────────────────────────────────────

export default async function StaffModules({
  module,
  permissions,
  query,
  role,
  page,
}: {
  module: StaffModule;
  permissions: string[];
  query: string;
  role: string;
  page: number;
}) {
  // Security is a read-only module governed by the existing audit permission.
  if (String(module) === "security") {
    if (!hasPermission(permissions, "audit.view")) {
      return (
        <p className="text-sm text-muted">
          Security event access requires audit permission.
        </p>
      );
    }

    return <SecurityModule page={page} canViewPlayers={hasPermission(permissions, "players.view")} />;
  }

  switch (module) {
    case "players":
    case "moderation":
    case "xp":
    case "verification":
      if (!hasPermission(permissions, "players.view")) {
        return (
          <p className="text-sm text-muted">
            Player directory permission is required.
          </p>
        );
      }

      return (
        <PlayersModule
          module={module}
          query={query}
          role={role}
          page={page}
        />
      );

    case "titles":
      return <TitlesModule permissions={permissions} />;

    case "music":
      return <MusicModule query={query} page={page} />;

    case "audit":
      return <AuditModule page={page} />;

    case "staff":
      return <PermissionsModule />;

    case "settings":
      return <SettingsModule />;

    case "health":
      return <HealthModule />;
  }
}
