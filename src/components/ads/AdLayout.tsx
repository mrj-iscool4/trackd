import type { ReactNode } from "react";

import AdSlot from "./AdSlot";

interface AdLayoutProps {
  children: ReactNode;
}

export default function AdLayout({ children }: AdLayoutProps) {
  return (
    <div className="
      mx-auto flex w-full max-w-[1840px]
      flex-1 items-start justify-center
    ">
      <AdSlot
        placement="homeLeft"
        desktopOnly
        className="hidden shrink-0 pl-6 pt-8 min-[1600px]:block"
      />

      <div className="min-w-0 flex-1">
        {children}
      </div>

      <AdSlot
        placement="homeRight"
        desktopOnly
        className="hidden shrink-0 pr-6 pt-8 min-[1600px]:block"
      />
    </div>
  );
}
