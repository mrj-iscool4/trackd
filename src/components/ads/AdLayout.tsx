import type { ReactNode } from "react";

import AdSlot from "./AdSlot";

interface AdLayoutProps {
  children: ReactNode;
}

export default function AdLayout({ children }: AdLayoutProps) {
  return (
    <div className="flex w-full min-w-0 flex-1 items-start gap-6 px-4 sm:px-6 xl:px-8">
      <AdSlot
        placement="homeLeft"
        desktopOnly
        showPlaceholder={false}
        className="hidden shrink-0 pt-7 min-[1600px]:block"
      />

      <div className="min-w-0 flex-1">
        {children}
      </div>

      <AdSlot
        placement="homeRight"
        desktopOnly
        showPlaceholder={false}
        className="hidden shrink-0 pt-7 min-[1600px]:block"
      />
    </div>
  );
}