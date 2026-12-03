export const legalConfig = {
  platformName: "Trackd",

  operatorName: "Mcauley Jones",

  operatorType: "Individual",

  contactEmail: "trackd.onboarding@gmail.com",

  websiteUrl: "https://trackd-delta.vercel.app",

  minimumAge: 16,

  jurisdiction: "United Kingdom",

  lastUpdated: "2026-12-03",

  advertising: {
    provider: "Google AdSense",
    enabled: false,
  },

  providers: {
    hosting: "Vercel",
    database: "Supabase",
    authentication: "Supabase Auth",
    music: "Deezer",
  },

  links: [
    {
      title: "Privacy Policy",
      href: "/privacy",
    },
    {
      title: "Cookie Policy",
      href: "/cookies",
    },
    {
      title: "Terms of Service",
      href: "/terms",
    },
    {
      title: "About Trackd",
      href: "/about",
    },
    {
      title: "Contact",
      href: "/contact",
    },
  ],
} as const;