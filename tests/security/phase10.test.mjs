import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const source = async (path) =>
  readFile(new URL(`../../${path}`, import.meta.url), "utf8");

test("game actions require the owner role, account access, and rate limits", async () => {
  const actions = await source("src/app/play/actions.ts");
  assert.equal((actions.match(/supabase\.rpc\("is_owner"\)/g) ?? []).length, 2);
  assert.equal((actions.match(/getGameplayAccess\(\)/g) ?? []).length, 2);
  assert.match(actions, /consumeRateLimit\("game\.start"\)/);
  assert.match(actions, /consumeRateLimit\("game\.guess"\)/);
});

test("audio only serves private stored clips and has no provider preview redirect", async () => {
  const route = await source("src/app/api/game/audio/route.ts");
  assert.match(route, /supabase\.rpc\("is_owner"\)/);
  assert.match(route, /consumeRateLimit\("game\.audio"\)/);
  assert.match(route, /from\("music-audio"\)/);
  assert.doesNotMatch(route, /getDeezerPreview|NextResponse\.redirect|DEEZER_PREVIEW_ENABLED/);
});

test("external and privileged request handlers consume distributed limits", async () => {
  const search = await source("src/app/api/music/search/route.ts");
  const notifications = await source("src/app/api/notifications/route.ts");
  const staff = await source("src/app/staff/manage/actions.ts");
  const broadcasts = await source("src/app/staff/notifications/actions.ts");
  assert.match(search, /consumeRateLimit\("music\.search"\)/);
  assert.match(notifications, /consumeRateLimit\("notifications\.read"\)/);
  assert.match(staff, /consumeRateLimit\("admin\.mutation"\)/);
  assert.match(broadcasts, /consumeRateLimit\("notifications\.broadcast"\)/);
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
