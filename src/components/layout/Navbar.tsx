import UserProfile from "./UserProfile";
import type { User } from "@/types/user";

const demoUser: User = {
  id: "1",
  username: "username",
  displayName: "Display Name",
  avatar: null,
  rank: "Member",
  verified: true,
};

export default function Navbar() {
  return (
    <header className="flex h-[76px] w-full items-center justify-between px-5 sm:px-8">

      <div className="flex items-center gap-2">
        <span className="size-2 rounded-full bg-primary" />

        <span className="text-xs font-medium text-muted">
          Pre-release
        </span>
      </div>

      <UserProfile user={demoUser} />
    </header>
  );
}