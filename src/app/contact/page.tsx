
import type { Metadata } from "next";

import Link from "next/link";

import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Headset,
  MessageSquare,
  Bug,
  Shield,
  Lightbulb,
  LockKeyhole,
  Scale,
  Mail,
  ChevronDown,
  CircleHelp,
  Info,
} from "lucide-react";

import { legalConfig } from "@/config/legal";

// =========================================
// METADATA
// =========================================

export const metadata: Metadata = {
  title: "Contact & Support",
  description:
    "Get help with Trackd, report issues, submit feedback or contact us about your account.",
};

// =========================================
// SUPPORT CATEGORIES
// =========================================

const CATEGORIES = [
  {
    icon: MessageSquare,
    title: "General enquiries",
    description:
      "Questions about Trackd, your account or how the platform works.",
    color: "#24E263",
    subject: "Trackd - General Enquiry",
    body: "Hello Trackd,\n\nMy enquiry is:\n\n",
  },
  {
    icon: Bug,
    title: "Report a bug",
    description:
      "Report technical problems, gameplay errors or unexpected behaviour.",
    color: "#60A5FA",
    subject: "Trackd - Bug Report",
    body:
      "Username:\n\n" +
      "Description of the issue:\n\n" +
      "Steps to reproduce:\n\n" +
      "Expected behaviour:\n\n" +
      "Actual behaviour:\n\n" +
      "Browser and device:\n\n" +
      "Date and time:\n\n",
  },
  {
    icon: Shield,
    title: "Moderation appeals",
    description:
      "Request a review of an account restriction or moderation decision.",
    color: "#FBBF24",
    subject: "Trackd - Moderation Appeal",
    body:
      "Username:\n\n" +
      "Decision being appealed:\n\n" +
      "Date of restriction:\n\n" +
      "Reason for appeal:\n\n" +
      "Supporting information:\n\n",
  },
  {
    icon: Lightbulb,
    title: "Feedback & suggestions",
    description:
      "Share ideas, suggest improvements and help shape the future of Trackd.",
    color: "#C084FC",
    subject: "Trackd - Feedback",
    body:
      "My suggestion or feedback:\n\n" +
      "How this could improve Trackd:\n\n",
  },
  {
    icon: LockKeyhole,
    title: "Privacy & data requests",
    description:
      "Exercise your data protection rights or raise a privacy concern.",
    color: "#2DD4BF",
    subject: "Trackd - Privacy Request",
    body:
      "Nature of request:\n\n" +
      "Username, if applicable:\n\n" +
      "Additional information:\n\n",
  },
  {
    icon: Scale,
    title: "Copyright & legal",
    description:
      "Report copyright concerns, intellectual property issues or legal matters.",
    color: "#F87171",
    subject: "Trackd - Copyright or Legal Enquiry",
    body:
      "Nature of concern:\n\n" +
      "Affected content or URL:\n\n" +
      "Relevant information:\n\n",
  },
];

// =========================================
// FREQUENTLY ASKED QUESTIONS
// =========================================

const FAQS = [
  {
    question: "How do I report a gameplay issue?",
    answer:
      "Select Report a bug above and provide a clear description of the issue, the affected challenge and any relevant screenshots. Including the approximate date and time can help us investigate.",
  },
  {
    question: "Can I appeal an account restriction?",
    answer:
      "Yes. Select Moderation appeals and explain why you believe the decision should be reviewed. Include your username and any relevant supporting information.",
  },
  {
    question: "How do I delete my account?",
    answer:
      "You can request account closure or deletion by contacting us through the Privacy & data requests category. We may need to verify your identity before processing your request.",
  },
  {
    question: "Can I suggest new features?",
    answer:
      "Absolutely. Use the Feedback & suggestions category to share your ideas. Trackd is actively developing, and player feedback helps inform future improvements.",
  },
  {
    question: "How long will it take to receive a response?",
    answer:
      "Trackd is independently operated. Response times may vary depending on the nature of your enquiry and the volume of requests. We aim to respond within a reasonable time, subject to applicable legal deadlines.",
  },
  {
    question: "Why can't I access certain features?",
    answer:
      "Trackd is currently undergoing active development. Some features, including gameplay, may temporarily be restricted to authorised testing accounts.",
  },
  {
    question: "Will Trackd ask for my password?",
    answer:
      "No. You should never send your password, authentication codes, session tokens or recovery credentials in a support email.",
  },
];

// =========================================
// UTILITIES
// =========================================

function createEmailLink(
  subject: string,
  body = ""
) {
  return (
    `mailto:${legalConfig.contactEmail}` +
    `?subject=${encodeURIComponent(subject)}` +
    `&body=${encodeURIComponent(body)}`
  );
}

// =========================================
// CONTACT PAGE
// =========================================

export default function ContactPage() {
  return (
    <div className="
      relative isolate mx-auto
      w-full max-w-[1200px]
      space-y-10 px-5 pb-16 pt-8
      sm:px-8 lg:space-y-12
    ">

      {/* NAVIGATION */}

      <Link
        href="/"
        className="
          group inline-flex items-center
          gap-2 text-sm text-muted
          transition-colors
          hover:text-foreground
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

      {/* =================================
          HERO
      ================================= */}

      <header className="
        relative isolate overflow-hidden
        rounded-2xl border border-border
        bg-surface p-7 sm:p-10
      ">

        <div
          aria-hidden="true"
          className="
            pointer-events-none absolute
            inset-0 -z-10
          "
          style={{
            background:
              "radial-gradient(ellipse at 100% 0%, #24e2630d, transparent 70%)",
          }}
        />

        <Headset
          size={220}
          strokeWidth={0.6}
          aria-hidden="true"
          className="
            pointer-events-none absolute
            -bottom-12 -right-6 -z-10
            rotate-[-12deg]
            text-primary/[0.045]
          "
        />

        <div className="
          flex size-12 items-center
          justify-center rounded-xl
          border border-primary/15
          bg-primary-muted text-primary
        ">
          <Headset
            size={25}
            strokeWidth={1.8}
          />
        </div>

        <p className="
          mt-6 text-[10px] font-semibold
          uppercase tracking-widest
          text-primary
        ">
          Trackd Support
        </p>

        <h1 className="
          mt-2 text-3xl font-bold
          tracking-tight sm:text-4xl
        ">
          How can we help?
        </h1>

        <p className="
          mt-3 max-w-xl text-sm
          leading-relaxed text-muted
          sm:text-base
        ">
          Whether you have a question,
          have encountered an issue or
          want to share feedback,
          we&apos;re here to help.
        </p>

      </header>

      {/* =================================
          SUPPORT CATEGORIES
      ================================= */}

      <section className="space-y-5">

        <div>
          <h2 className="
            text-xl font-semibold
            tracking-tight
          ">
            Contact support
          </h2>

          <p className="mt-1.5 text-sm text-muted">
            Choose the category that best
            describes your enquiry.
          </p>
        </div>

        <div className="
          grid grid-cols-1 gap-4
          sm:grid-cols-2 xl:grid-cols-3
        ">

          {CATEGORIES.map((category) => {
            const Icon = category.icon;

            return (
              <a
                key={category.title}
                href={createEmailLink(
                  category.subject,
                  category.body
                )}
                className="
                  group relative flex flex-col
                  rounded-xl border border-border
                  bg-surface p-5
                  transition-colors
                  hover:border-primary/25
                  hover:bg-surface-hover
                  motion-safe:transition-transform
                  motion-safe:hover:-translate-y-1
                "
              >

                <div className="
                  flex items-center
                  justify-between
                ">

                  <div
                    className="
                      flex size-11 items-center
                      justify-center rounded-xl
                      border
                    "
                    style={{
                      color: category.color,

                      backgroundColor:
                        `${category.color}10`,

                      borderColor:
                        `${category.color}20`,
                    }}
                  >
                    <Icon
                      size={22}
                      strokeWidth={1.8}
                    />
                  </div>

                  <ArrowUpRight
                    size={17}
                    className="
                      text-subtle
                      transition-colors
                      group-hover:text-foreground
                    "
                  />

                </div>

                <h3 className="
                  mt-5 text-sm font-semibold
                ">
                  {category.title}
                </h3>

                <p className="
                  mt-2 flex-1 text-xs
                  leading-relaxed text-muted
                ">
                  {category.description}
                </p>

                <div
                  className="
                    mt-5 flex items-center
                    gap-2 text-xs font-medium
                  "
                  style={{
                    color: category.color,
                  }}
                >
                  Get in touch

                  <ArrowRight
                    size={14}
                    className="
                      transition-transform
                      motion-safe:group-hover:translate-x-1
                    "
                  />
                </div>

              </a>
            );
          })}

        </div>

        <p className="
          text-xs leading-relaxed
          text-subtle
        ">
          Selecting a category opens your
          email application with a prepared
          enquiry template.
        </p>

      </section>

      {/* =================================
          DIRECT EMAIL SUPPORT
      ================================= */}

      <section className="
        flex flex-col items-start
        gap-5 rounded-xl border
        border-border bg-surface p-6
        sm:flex-row sm:items-center
      ">

        <div className="
          flex size-12 shrink-0
          items-center justify-center
          rounded-xl border border-primary/15
          bg-primary-muted text-primary
        ">
          <Mail size={24} />
        </div>

        <div className="min-w-0 flex-1">

          <h2 className="font-semibold">
            Email support directly
          </h2>

          <a
            href={`mailto:${legalConfig.contactEmail}`}
            className="
              mt-1 inline-block break-all
              text-sm text-primary
              hover:underline
            "
          >
            {legalConfig.contactEmail}
          </a>

          <p className="
            mt-2 text-xs leading-relaxed
            text-muted
          ">
            Contact us directly if your
            enquiry does not fit one
            of the categories above.
          </p>

        </div>

        <a
          href={createEmailLink(
            "Trackd - Support Enquiry"
          )}
          className="
            inline-flex shrink-0 items-center
            justify-center gap-2 rounded-lg
            bg-primary px-5 py-3
            text-sm font-semibold
            text-background transition-colors
            hover:bg-primary-hover
          "
        >
          <Mail size={16} />
          Send email
        </a>

      </section>

      {/* =================================
          IMPORTANT INFORMATION
      ================================= */}

      <div className="
        flex items-start gap-3
        rounded-xl border border-border
        bg-surface/50 p-4
      ">
        <Info
          size={18}
          className="shrink-0 text-muted"
        />

        <div>
          <h3 className="
            text-xs font-semibold
            text-foreground
          ">
            Keep your account secure
          </h3>

          <p className="
            mt-1 text-xs leading-relaxed
            text-muted
          ">
            Never include passwords,
            verification codes, session
            tokens or other sensitive
            credentials when contacting
            Trackd support.
          </p>
        </div>
      </div>

      {/* =================================
          FREQUENTLY ASKED QUESTIONS
      ================================= */}

      <section className="space-y-5">

        <div className="flex items-start gap-3">

          <CircleHelp
            size={23}
            className="mt-0.5 text-primary"
          />

          <div>
            <h2 className="
              text-xl font-semibold
              tracking-tight
            ">
              Frequently asked questions
            </h2>

            <p className="
              mt-1.5 text-sm text-muted
            ">
              Quick answers to common questions.
            </p>
          </div>

        </div>

        <div className="
          overflow-hidden rounded-xl
          border border-border bg-surface
          divide-y divide-border
        ">

          {FAQS.map((faq) => (
            <details
              key={faq.question}
              className="group"
            >

              <summary className="
                flex cursor-pointer
                list-none items-center
                justify-between gap-4
                px-5 py-4 text-sm
                font-medium
                transition-colors
                hover:bg-surface-hover
                [&::-webkit-details-marker]:hidden
              ">
                {faq.question}

                <ChevronDown
                  size={17}
                  className="
                    shrink-0 text-muted
                    motion-safe:transition-transform
                    group-open:rotate-180
                  "
                />
              </summary>

              <div className="
                px-5 pb-5 text-sm
                leading-relaxed text-muted
              ">
                {faq.answer}
              </div>

            </details>
          ))}

        </div>

      </section>

      {/* =================================
          LEGAL RESOURCES
      ================================= */}

      <section className="
        border-t border-border pt-8
      ">

        <h2 className="
          text-base font-semibold
        ">
          Useful information
        </h2>

        <p className="
          mt-2 text-sm text-muted
        ">
          Learn more about Trackd,
          our policies and your rights.
        </p>

        <div className="
          mt-5 grid grid-cols-1
          gap-3 sm:grid-cols-2
        ">

          {legalConfig.links
            .filter(
              (link) => link.href !== "/contact"
            )
            .map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="
                  group flex items-center
                  justify-between gap-3
                  rounded-lg border border-border
                  bg-surface px-4 py-3.5
                  text-sm text-muted
                  transition-colors
                  hover:bg-surface-hover
                  hover:text-foreground
                "
              >
                {link.title}

                <ArrowUpRight
                  size={15}
                  className="
                    text-subtle
                    transition-colors
                    group-hover:text-primary
                  "
                />
              </Link>
            ))}

        </div>

      </section>

    </div>
  );
}
