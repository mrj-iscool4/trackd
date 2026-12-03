
import Link from "next/link";

import {
  ArrowLeft,
  ArrowUpRight,
  CalendarDays,
  Mail,
  type LucideIcon,
} from "lucide-react";

import type { ReactNode } from "react";

import { legalConfig } from "@/config/legal";

// =========================================
// TYPES
// =========================================

export interface LegalSection {
  id: string;
  title: string;
  content: ReactNode;
}

interface LegalLayoutProps {
  title: string;
  description: string;
  icon: LucideIcon;
  sections: LegalSection[];
  currentPath: string;
  showLastUpdated?: boolean;
}

// =========================================
// COMPONENT
// =========================================

export default function LegalLayout({
  title,
  description,
  icon: Icon,
  sections,
  currentPath,
  showLastUpdated = true,
}: LegalLayoutProps) {
  const lastUpdated = new Date(
    legalConfig.lastUpdated
  ).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });

  return (
    <div className="
      mx-auto w-full max-w-[1200px]
      px-5 pb-16 pt-8 sm:px-8
    ">

      {/* NAVIGATION */}

      <Link
        href="/"
        className="
          group inline-flex items-center
          gap-2 text-sm text-muted
          transition-colors hover:text-foreground
        "
      >
        <ArrowLeft
          size={16}
          className="
            transition-transform
            motion-safe:group-hover:-translate-x-1
          "
        />

        Back to home
      </Link>

      {/* HEADER */}

      <header className="
        relative isolate mt-6 overflow-hidden
        rounded-2xl border border-border
        bg-surface p-7 sm:p-10
      ">

        <Icon
          size={190}
          strokeWidth={0.65}
          aria-hidden="true"
          className="
            pointer-events-none absolute
            -bottom-12 -right-6 -z-10
            rotate-[-15deg]
            text-primary/[0.045]
          "
        />

        <div className="
          flex size-12 items-center
          justify-center rounded-xl
          border border-primary/15
          bg-primary-muted text-primary
        ">
          <Icon size={24} strokeWidth={1.8} />
        </div>

        <h1 className="
          mt-5 text-3xl font-bold
          tracking-tight sm:text-4xl
        ">
          {title}
        </h1>

        <p className="
          mt-3 max-w-xl text-sm
          leading-relaxed text-muted
          sm:text-base
        ">
          {description}
        </p>

        {showLastUpdated && (
          <div className="
            mt-5 flex items-center gap-2
            text-xs text-subtle
          ">
            <CalendarDays size={14} />

            Last updated: {lastUpdated}
          </div>
        )}

      </header>

      {/* PAGE CONTENT */}

      <div className="
        mt-8 grid grid-cols-1
        items-start gap-8
        lg:grid-cols-[220px_minmax(0,1fr)]
        lg:gap-12
      ">

        {/* CONTENTS */}

        <aside className="
          rounded-xl border border-border
          bg-surface p-5 lg:sticky lg:top-24
        ">

          <p className="
            text-[10px] font-semibold
            uppercase tracking-widest
            text-subtle
          ">
            On this page
          </p>

          <nav
            aria-label="Page contents"
            className="mt-4 space-y-1"
          >
            {sections.map((section) => (
              <a
                key={section.id}
                href={`#${section.id}`}
                className="
                  block rounded-lg px-3 py-2
                  text-xs leading-relaxed
                  text-muted transition-colors
                  hover:bg-surface-hover
                  hover:text-primary
                "
              >
                {section.title}
              </a>
            ))}
          </nav>

          <div className="
            mt-5 border-t border-border pt-5
          ">

            <p className="
              text-[10px] font-semibold
              uppercase tracking-widest
              text-subtle
            ">
              Information
            </p>

            <nav
              aria-label="Legal pages"
              className="mt-3 space-y-1"
            >
              {legalConfig.links.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={
                    currentPath === link.href
                      ? "page"
                      : undefined
                  }
                  className={`
                    flex items-center
                    justify-between gap-2
                    rounded-lg px-3 py-2
                    text-xs transition-colors
                    ${
                      currentPath === link.href
                        ? "bg-primary-muted text-primary"
                        : "text-muted hover:bg-surface-hover hover:text-foreground"
                    }
                  `}
                >
                  {link.title}

                  <ArrowUpRight size={12} />
                </Link>
              ))}
            </nav>

          </div>

        </aside>

        {/* MAIN CONTENT */}

        <article className="min-w-0">

          {sections.map((section, index) => (
            <section
              key={section.id}
              id={section.id}
              className="
                scroll-mt-24
                border-b border-border
                py-8 first:pt-0
                last:border-b-0
              "
            >

              <div className="
                flex items-baseline gap-3
              ">
                <span className="
                  text-xs font-medium
                  tabular-nums text-primary
                ">
                  {String(index + 1).padStart(2, "0")}
                </span>

                <h2 className="
                  text-xl font-semibold
                  tracking-tight
                ">
                  {section.title}
                </h2>
              </div>

              <div className="
                mt-4 space-y-4
                text-sm leading-7 text-muted
                [&_a]:break-words
                [&_a]:text-primary
                [&_a:hover]:underline
                [&_strong]:font-semibold
                [&_strong]:text-foreground
                [&_ul]:list-disc
                [&_ul]:space-y-2
                [&_ul]:pl-5
                [&_ol]:list-decimal
                [&_ol]:space-y-2
                [&_ol]:pl-5
                [&_h3]:font-semibold
                [&_h3]:text-foreground
              ">
                {section.content}
              </div>

            </section>
          ))}

          {/* CONTACT CARD */}

          <div className="
            mt-6 flex flex-col
            items-start gap-4
            rounded-xl border border-border
            bg-surface p-5
            sm:flex-row sm:items-center
          ">

            <div className="
              flex size-11 shrink-0
              items-center justify-center
              rounded-lg bg-primary-muted
              text-primary
            ">
              <Mail size={21} />
            </div>

            <div className="min-w-0 flex-1">

              <h3 className="
                text-sm font-semibold
              ">
                Have a question?
              </h3>

              <p className="
                mt-1 text-xs
                leading-relaxed text-muted
              ">
                Contact us for further information.
              </p>

            </div>

            <Link
              href="/contact"
              className="
                shrink-0 rounded-lg
                border border-border
                bg-background px-4 py-2.5
                text-xs font-medium
                transition-colors
                hover:bg-surface-hover
              "
            >
              Contact us
            </Link>

          </div>

        </article>

      </div>

    </div>
  );
}
