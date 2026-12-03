
import Link from "next/link";

import {
  AudioLines,
  ArrowUpRight,
} from "lucide-react";

import { siteConfig } from "@/config/site";

// =========================================
// NAVIGATION
// =========================================

const FOOTER_GROUPS = [
  {
    title: "Platform",

    links: [
      {
        label: "Home",
        href: "/",
      },
      {
        label: "Daily challenges",
        href: "/play",
      },
      {
        label: "Leaderboards",
        href: "/leaderboards",
      },
      {
        label: "Seasons",
        href: "/seasons",
      },
      {
        label: "Hall of Fame",
        href: "/hall-of-fame",
      },
    ],
  },

  {
    title: "Information",

    links: [
      {
        label: "About Trackd",
        href: "/about",
      },
      {
        label: "Contact & Support",
        href: "/contact",
      },
      {
        label: "How to play",
        href: "/#how-to-play",
      },
    ],
  },

  {
    title: "Legal",

    links: [
      {
        label: "Privacy Policy",
        href: "/privacy",
      },
      {
        label: "Cookie Policy",
        href: "/cookies",
      },
      {
        label: "Terms of Service",
        href: "/terms",
      },
    ],
  },
];

// =========================================
// FOOTER
// =========================================

export default function Footer() {
  return (
    <footer className="
      mt-auto w-full border-t
      border-border
    ">

      <div className="
        mx-auto w-full max-w-[1400px]
        px-6 sm:px-8
      ">

        {/* =================================
            MAIN FOOTER
        ================================= */}

        <div className="
          grid grid-cols-2 gap-x-8 gap-y-8
          py-9 sm:grid-cols-3
          lg:grid-cols-[1.5fr_1fr_1fr_1fr]
          lg:gap-12 lg:py-10
        ">

          {/* BRANDING */}

          <div className="
            col-span-2 sm:col-span-3
            lg:col-span-1
          ">

            <Link
              href="/"
              aria-label="Trackd home"
              className="
                group inline-flex
                items-center gap-2
              "
            >
              <AudioLines
                size={25}
                strokeWidth={2.8}
                className="
                  text-primary
                  motion-safe:transition-transform
                  motion-safe:group-hover:scale-110
                "
              />

              <span className="
                text-2xl font-bold
                lowercase tracking-tighter
                text-foreground
              ">
                {siteConfig.name}
              </span>
            </Link>

            <p className="
              mt-4 text-sm font-medium
              text-muted
            ">
              Your daily music challenge.
            </p>

            <p className="
              mt-2 max-w-56 text-xs
              leading-relaxed text-subtle
            ">
              Listen. Guess. Compete.
              Discover how well you really
              know your music.
            </p>

          </div>

          {/* NAVIGATION GROUPS */}

          {FOOTER_GROUPS.map((group) => (
            <nav
              key={group.title}
              aria-label={`Footer ${group.title}`}
            >

              <h2 className="
                text-xs font-semibold
                text-foreground
              ">
                {group.title}
              </h2>

              <ul className="mt-4 space-y-3">

                {group.links.map((link) => (
                  <li key={link.href}>

                    <Link
                      href={link.href}
                      className="
                        group inline-flex
                        items-center gap-1
                        text-xs leading-relaxed
                        text-muted
                        transition-colors
                        hover:text-primary
                      "
                    >
                      {link.label}

                      <ArrowUpRight
                        size={11}
                        aria-hidden="true"
                        className="
                          opacity-0
                          transition-opacity
                          group-hover:opacity-100
                          group-focus-visible:opacity-100
                        "
                      />
                    </Link>

                  </li>
                ))}

              </ul>

            </nav>
          ))}

        </div>

        {/* =================================
            BOTTOM FOOTER
        ================================= */}

        <div className="
          flex flex-wrap items-center
          justify-between gap-4
          border-t border-border
          py-5 text-[11px]
          text-subtle
        ">

          {/* COPYRIGHT */}

          <span>
            © {siteConfig.copyrightYear}{" "}
            {siteConfig.name}.
            {" "}All rights reserved.
          </span>

          {/* RELEASE AND VERSION */}

          <div className="
            flex flex-wrap items-center
            gap-4
          ">

            <div className="
              flex items-center gap-2
            ">

              <span className="
                relative flex size-1.5
              ">

                <span className="
                  absolute inline-flex
                  size-full rounded-full
                  bg-primary opacity-50
                  motion-safe:animate-ping
                " />

                <span className="
                  relative inline-flex
                  size-1.5 rounded-full
                  bg-primary
                " />

              </span>

              <span>Pre-release</span>

            </div>

            <span
              aria-hidden="true"
              className="
                h-3 w-px bg-border
              "
            />

            <span className="tabular-nums">
              v{siteConfig.version}
            </span>

          </div>

        </div>

      </div>

    </footer>
  );
}
