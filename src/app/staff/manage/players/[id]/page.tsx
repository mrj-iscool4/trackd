import { Suspense } from "react";
import { notFound } from "next/navigation";
import { z } from "zod";

import {
  requirePermission,
  staffRead,
} from "@/lib/staff/server";

import { hasPermission } from "@/config/staff";

import PlayerManagement, {
  type ManagedPlayer,
  type ManagedTitle,
} from "@/components/staff/PlayerManagement";

interface Props {
  params: Promise<{ id: string }>;
}

async function PlayerContent({ params }: Props) {
  const { id } = await params;

  if (!z.uuid().safeParse(id).success) {
    notFound();
  }

  const { user, permissions } =
    await requirePermission("players.view");

  const [player, catalogue] = await Promise.all([
    staffRead<ManagedPlayer | null>(
      "admin_get_player",
      { p_user_id: id }
    ),

    hasPermission(permissions, "titles.award")
      ? staffRead<ManagedTitle[]>("admin_get_titles")
      : Promise.resolve([]),
  ]);

  if (!player) {
    notFound();
  }

  return (
    <PlayerManagement
      player={player}
      actorId={user.id}
      actorRole={user.role}
      permissions={permissions}
      catalogue={catalogue}
    />
  );
}

export default function PlayerManagementPage(props: Props) {
  return (
    <Suspense fallback={<div className="text-muted">Loading player...</div>}>
      <PlayerContent {...props} />
    </Suspense>
  );
}