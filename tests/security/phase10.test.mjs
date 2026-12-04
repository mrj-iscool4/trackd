import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const source = async (path) =>
  readFile(new URL(`../../${path}`, import.meta.url), "utf8");

test("game actions check account access and delegate game limits to protected RPCs", async () => {
  const actions = await source("src/app/play/actions.ts");
  assert.equal((actions.match(/getGameplayAccess\(\)/g) ?? []).length, 1);
  assert.match(actions, /start_daily_game/);
  assert.match(actions, /submit_game_guess/);
  assert.match(actions, /Rate limiting is enforced atomically/);
});

test("audio fallback is feature-flagged, owner-only, and URL-validated", async () => {
  const route = await source("src/app/api/game/audio/route.ts");
  assert.match(route, /get_game_audio_clip_for_user/);
  assert.match(route, /consumeRateLimit\(\s*"game\.audio"\s*\)/);
  assert.match(route, /from\(AUDIO_BUCKET\)/);
  assert.match(route, /DEEZER_PREVIEW_ENABLED !== "true"/);
  assert.match(route, /supabase\.rpc\("is_owner"\)/);
  assert.match(route, /get_deezer_game_audio_for_user/);
  assert.match(route, /isTrustedDeezerUrl/);
  assert.match(route, /NextResponse\.redirect\(previewUrl/);
});

test("external and privileged request handlers consume distributed limits", async () => {
  const search = await source("src/app/api/music/search/route.ts");
  const notifications = await source("src/app/api/notifications/route.ts");
  const staff = await source("src/app/staff/manage/actions.ts");
  const broadcasts = await source("src/app/staff/notifications/actions.ts");
  assert.match(search, /consumeRateLimit\(\s*"music\.search"\s*\)/);
  assert.match(notifications, /consumeRateLimit\(\s*"notifications\.read"\s*\)/);
  assert.match(staff, /consumeRateLimit\(\s*"admin\.mutation"\s*\)/);
  assert.match(broadcasts, /consumeRateLimit\(action\)/);
  assert.match(await source("src/lib/security/rate-limit.ts"), /"notifications\.broadcast"/);
});

test("maintenance gate wraps all route content and fails closed", async () => {
  const layout = await source("src/app/layout.tsx");
  const gate = await source("src/components/security/MaintenanceGate.tsx");
  assert.match(layout, /<MaintenanceGate>\{children\}<\/MaintenanceGate>/);
  assert.match(gate, /if \(error \|\| !data\)/);
  assert.match(gate, /data\.maintenanceMode/);
});

test("application responses include baseline browser security headers", async () => {
  const config = await source("next.config.ts");
  for (const header of [
    "X-Content-Type-Options",
    "X-Frame-Options",
    "Referrer-Policy",
    "Permissions-Policy",
    "Strict-Transport-Security",
  ]) {
    assert.match(config, new RegExp(header));
  }
});

test("Christmas calendar only enables the scheduled daily claim", async () => {
  const calendar = await source("src/components/events/ChristmasCalendar.tsx");
  const admin = await source("src/components/events/EventAdmin.tsx");
  const eventClient = await source("src/lib/events/client.ts");
  assert.match(calendar, /d\.status!=="available"\|\|d\.date!==data\.today/);
  assert.match(calendar, /Missed rewards cannot be recovered/);
  assert.match(admin, /e\.slug==="christmas-2026"\?false:e\.freeCatchup/);
  assert.doesNotMatch(admin, /Enable free catch-up/);
  assert.match(eventClient, /2026-12-05/);
  assert.match(eventClient, /2026-12-25/);
});
