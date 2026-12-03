import type { ReactNode } from "react";

import AdSlot from "./AdSlot";

import { adsConfig } from "@/config/ads";

interface AdLayoutProps {
  children: ReactNode;
}

export default function AdLayout({
  children,
}: AdLayoutProps) {
  const showAds =
    adsConfig.preview && !adsConfig.enabled;

  return (
    <div className="
      mx-auto flex w-full max-w-[1840px]
      flex-1 items-start justify-center
    ">

      {showAds && (
        <div className="
          hidden shrink-0 pl-6 pt-8
          min-[1600px]:block
        ">
          <AdSlot placement="homeLeft" />
        </div>
      )}

      <div className="min-w-0 flex-1">
        {children}
      </div>

      {showAds && (
        <div className="
          hidden shrink-0 pr-6 pt-8
          min-[1600px]:block
        ">
          <AdSlot placement="homeRight" />
        </div>
      )}

    </div>
  );
}