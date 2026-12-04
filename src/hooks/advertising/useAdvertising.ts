"use client";

import { useEffect, useState } from "react";
import { getAdvertising } from "@/lib/advertising/client";
import type {
  AdvertisingPlacement,
  AdvertisingResponse,
} from "@/types/advertising";

const REFRESH_INTERVAL = 60_000;

type Snapshot = {
  placement: AdvertisingPlacement;
  result: AdvertisingResponse | null;
};

export default function useAdvertising(
  placement: AdvertisingPlacement | null,
): AdvertisingResponse | null {
  const [snapshot, setSnapshot] = useState<Snapshot | null>(null);

  useEffect(() => {
    if (!placement) return;

    let disposed = false;
    let inFlight = false;
    const currentPlacement = placement;

    async function refresh() {
      if (
        disposed ||
        inFlight ||
        document.visibilityState === "hidden"
      ) return;

      inFlight = true;

      try {
        const result = await getAdvertising(currentPlacement);

        if (!disposed) {
          // Fail closed: do not keep serving old sponsor campaigns on error.
          setSnapshot((previous) => {
            if (
              previous?.placement === currentPlacement &&
              JSON.stringify(previous.result) === JSON.stringify(result)
            ) return previous;

            return { placement: currentPlacement, result };
          });
        }
      } finally {
        inFlight = false;
      }
    }

    void refresh();

    const timer = window.setInterval(() => {
      void refresh();
    }, REFRESH_INTERVAL);

    const onVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        void refresh();
      }
    };

    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      disposed = true;
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [placement]);

  if (!placement || snapshot?.placement !== placement) return null;

  return snapshot.result;
}
