export const adsConfig = {
  enabled:
    process.env.NEXT_PUBLIC_ADS_ENABLED === "true",

  preview:
    process.env.NEXT_PUBLIC_ADS_PREVIEW === "true",

  client:
    process.env.NEXT_PUBLIC_ADSENSE_CLIENT ?? "",

  placements: {
    homeLeft: {
      id: "home-left",
      slot:
        process.env.NEXT_PUBLIC_ADSENSE_LEFT_SLOT ?? "",
      width: 160,
      height: 600,
    },

    homeRight: {
      id: "home-right",
      slot:
        process.env.NEXT_PUBLIC_ADSENSE_RIGHT_SLOT ?? "",
      width: 160,
      height: 600,
    },
  },
} as const;

export type AdPlacement =
  keyof typeof adsConfig.placements;