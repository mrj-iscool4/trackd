import type { ReactNode } from "react";

import AdSlot from "./AdSlot";

interface AdLayoutProps {
  children: ReactNode;
}

export default function AdLayout({ children }: AdLayoutProps) {
  return (
    <div className="
      mx-auto flex w-full max-w-[1640px]
      flex-1 items-start justify-center gap-5 px-4 sm:px-6 xl:gap-6
    ">
      <AdSlot
        placement="homeLeft"
        desktopOnly
        showPlaceholder={false}
        className="hidden shrink-0 pt-7 min-[1600px]:block"
      />

      <div className="min-w-0 max-w-[1240px] flex-1">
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
