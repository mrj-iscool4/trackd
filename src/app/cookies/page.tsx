
import type { Metadata } from "next";

import Link from "next/link";

import { Cookie } from "lucide-react";

import LegalLayout, {
  type LegalSection,
} from "@/components/legal/LegalLayout";

import { legalConfig } from "@/config/legal";

// =========================================
// METADATA
// =========================================

export const metadata: Metadata = {
  title: "Cookie Policy",

  description:
    "Learn how Trackd uses cookies and similar technologies, and how to manage your preferences.",
};

// =========================================
// COOKIE POLICY
// =========================================

const sections: LegalSection[] = [
  {
    id: "introduction",

    title: "Introduction",

    content: (
      <>
        <p>
          This Cookie Policy explains how
          {` ${legalConfig.platformName} `}
          uses cookies and similar technologies
          when you visit or interact with our
          website.
        </p>

        <p>
          Trackd is operated by
          {` ${legalConfig.operatorName}, `}
          an individual based in the United Kingdom.
        </p>

        <p>
          This policy should be read alongside
          our{" "}
          <Link href="/privacy">
            Privacy Policy
          </Link>, which explains how we process
          and protect your personal information.
        </p>
      </>
    ),
  },

  {
    id: "what-are-cookies",

    title: "What are cookies?",

    content: (
      <>
        <p>
          Cookies are small pieces of information
          stored on your device when you visit
          a website.
        </p>

        <p>
          They allow websites to maintain
          authenticated sessions, remember
          preferences and support other
          functionality.
        </p>

        <p>
          Similar technologies may include
          local storage, session storage,
          tracking pixels and other methods
          of storing or accessing information
          on your device.
        </p>

        <h3>Session cookies</h3>

        <p>
          Session cookies are temporary and
          generally expire when your browser
          session ends.
        </p>

        <h3>Persistent cookies</h3>

        <p>
          Persistent cookies remain on your
          device for a specified period or
          until you remove them.
        </p>

        <h3>First-party and third-party cookies</h3>

        <p>
          First-party cookies are associated
          with the website you are visiting.
          Third-party cookies are associated
          with external services or domains.
        </p>
      </>
    ),
  },

  {
    id: "essential-cookies",

    title: "Essential cookies",

    content: (
      <>
        <p>
          Trackd uses technologies necessary
          to provide requested functionality,
          particularly account authentication
          and session management.
        </p>

        <ul>
          <li>
            Maintaining authenticated user
            sessions.
          </li>

          <li>
            Supporting secure sign-in and
            sign-out functionality.
          </li>

          <li>
            Refreshing authentication sessions
            where necessary.
          </li>

          <li>
            Supporting essential account
            and security functionality.
          </li>
        </ul>

        <p>
          Where these technologies are strictly
          necessary to provide a service you
          have requested, they may be used
          without optional cookie consent.
        </p>

        <p>
          Disabling essential cookies through
          your browser settings may prevent
          you from signing in or accessing
          account-based features.
        </p>
      </>
    ),
  },

  {
    id: "cookie-categories",

    title: "Cookie categories",

    content: (
      <>
        <div className="
          overflow-x-auto rounded-xl
          border border-border
        ">
          <table className="
            w-full min-w-[480px]
            text-left text-xs
          ">
            <thead className="
              border-b border-border
              bg-surface
            ">
              <tr>
                <th className="px-4 py-3">
                  Category
                </th>

                <th className="px-4 py-3">
                  Purpose
                </th>

                <th className="px-4 py-3">
                  Status
                </th>
              </tr>
            </thead>

            <tbody className="
              divide-y divide-border
            ">
              <tr>
                <td className="
                  px-4 py-4 font-medium
                  text-foreground
                ">
                  Essential
                </td>

                <td className="px-4 py-4">
                  Authentication and necessary
                  account functionality.
                </td>

                <td className="
                  px-4 py-4 text-primary
                ">
                  In use
                </td>
              </tr>

              <tr>
                <td className="
                  px-4 py-4 font-medium
                  text-foreground
                ">
                  Preferences
                </td>

                <td className="px-4 py-4">
                  Remembering optional user
                  settings and preferences.
                </td>

                <td className="px-4 py-4">
                  Under review
                </td>
              </tr>

              <tr>
                <td className="
                  px-4 py-4 font-medium
                  text-foreground
                ">
                  Analytics
                </td>

                <td className="px-4 py-4">
                  Understanding website usage
                  and performance.
                </td>

                <td className="px-4 py-4">
                  Under review
                </td>
              </tr>

              <tr>
                <td className="
                  px-4 py-4 font-medium
                  text-foreground
                ">
                  Advertising
                </td>

                <td className="px-4 py-4">
                  Delivering and measuring
                  advertisements.
                </td>

                <td className="px-4 py-4">
                  Not enabled
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <p>
          Trackd is currently under development.
          This overview will be updated as
          additional technologies are introduced
          and existing storage technologies
          are reviewed.
        </p>
      </>
    ),
  },

  {
    id: "authentication",

    title: "Authentication and Supabase",

    content: (
      <>
        <p>
          Trackd uses Supabase Auth to provide
          authentication and account session
          management.
        </p>

        <p>
          Authentication cookies may contain
          or reference session information
          necessary to maintain a user&apos;s
          authenticated state.
        </p>

        <p>
          Their duration depends on the
          authentication configuration,
          session expiry and account activity.
        </p>

        <p>
          Removing authentication cookies
          may sign you out of Trackd.
        </p>

        <p>
          Further information about Supabase
          and its privacy practices is available
          in the{" "}
          <a
            href="https://supabase.com/privacy"
            target="_blank"
            rel="noopener noreferrer"
          >
            Supabase Privacy Policy
          </a>.
        </p>
      </>
    ),
  },

  {
    id: "browser-storage",

    title: "Browser storage",

    content: (
      <>
        <p>
          In addition to cookies, websites may
          use browser storage technologies
          such as local storage and session
          storage.
        </p>

        <p>
          These technologies may support user
          preferences, interface functionality
          and session-related features.
        </p>

        <p>
          Where Trackd introduces optional
          browser storage that requires consent,
          we will provide appropriate information
          and controls before using it.
        </p>
      </>
    ),
  },

  {
    id: "advertising",

    title: "Advertising and Google AdSense",

    content: (
      <>
        <p>
          Trackd plans to use Google AdSense
          to display advertisements on
          selected areas of the website.
        </p>

        <p>
          <strong>
            Live advertising is currently disabled.
          </strong>
        </p>

        <p>
          If advertising is introduced, Google
          and its advertising partners may
          process information or use cookies
          and similar technologies for purposes
          including:
        </p>

        <ul>
          <li>Displaying advertisements.</li>

          <li>
            Measuring advertising performance.
          </li>

          <li>
            Limiting repeated advertisements.
          </li>

          <li>
            Detecting advertising fraud and
            invalid activity.
          </li>

          <li>
            Personalising advertisements for
            eligible adult users where permitted.
          </li>
        </ul>

        <p>
          Non-personalised advertisements may
          also involve cookies or similar
          technologies.
        </p>

        <p>
          Trackd will not enable live advertising
          until appropriate consent and
          age-related safeguards are implemented.
        </p>

        <p>
          Further information is available from
          Google:
        </p>

        <ul>
          <li>
            <a
              href="https://policies.google.com/privacy"
              target="_blank"
              rel="noopener noreferrer"
            >
              Google Privacy Policy
            </a>
          </li>

          <li>
            <a
              href="https://policies.google.com/technologies/ads"
              target="_blank"
              rel="noopener noreferrer"
            >
              Google Advertising Technologies
            </a>
          </li>

          <li>
            <a
              href="https://myadcenter.google.com/"
              target="_blank"
              rel="noopener noreferrer"
            >
              Google My Ad Center
            </a>
          </li>
        </ul>
      </>
    ),
  },

  {
    id: "consent",

    title: "Cookie consent",

    content: (
      <>
        <p>
          Trackd will request consent before
          using optional storage or access
          technologies where consent is required
          by applicable law.
        </p>

        <p>
          Our planned consent management
          system will allow users to:
        </p>

        <ul>
          <li>Accept eligible optional cookies.</li>

          <li>Reject optional cookies.</li>

          <li>Manage individual preferences.</li>

          <li>Withdraw previously granted consent.</li>
        </ul>

        <p>
          Rejecting optional cookies will not
          prevent users from accessing
          otherwise available essential
          Trackd functionality.
        </p>

        <p>
          Where applicable, we intend to use
          a Google-certified consent management
          platform for advertising consent.
        </p>

        <p>
          Advertising consent controls are
          not currently active because live
          advertisements remain disabled.
        </p>
      </>
    ),
  },

  {
    id: "younger-users",

    title: "Younger users",

    content: (
      <>
        <p>
          Trackd is intended for individuals
          aged {legalConfig.minimumAge} years
          or older.
        </p>

        <p>
          Users aged 16 and 17 are entitled
          to additional privacy protections
          under applicable data protection
          requirements.
        </p>

        <p>
          Trackd&apos;s planned advertising system
          will not serve personalised
          advertisements to users under
          the age of 18.
        </p>

        <p>
          Appropriate protective defaults
          will be applied where a user&apos;s
          age cannot be established reliably.
        </p>
      </>
    ),
  },

  {
    id: "managing-cookies",

    title: "Managing cookies",

    content: (
      <>
        <p>
          Most web browsers allow you to
          manage, block or delete cookies
          and stored website information.
        </p>

        <p>
          Information about managing cookies
          is available from the following
          browser providers:
        </p>

        <ul>
          <li>
            <a
              href="https://support.google.com/chrome/answer/95647"
              target="_blank"
              rel="noopener noreferrer"
            >
              Google Chrome
            </a>
          </li>

          <li>
            <a
              href="https://support.microsoft.com/microsoft-edge"
              target="_blank"
              rel="noopener noreferrer"
            >
              Microsoft Edge
            </a>
          </li>

          <li>
            <a
              href="https://support.mozilla.org/"
              target="_blank"
              rel="noopener noreferrer"
            >
              Mozilla Firefox
            </a>
          </li>

          <li>
            <a
              href="https://support.apple.com/safari"
              target="_blank"
              rel="noopener noreferrer"
            >
              Apple Safari
            </a>
          </li>
        </ul>

        <p>
          Please note that blocking essential
          cookies may prevent certain account
          and gameplay features from
          functioning correctly.
        </p>
      </>
    ),
  },

  {
    id: "third-party-websites",

    title: "Third-party websites",

    content: (
      <>
        <p>
          Trackd may contain links to external
          websites, including music providers
          such as Deezer.
        </p>

        <p>
          External websites may operate their
          own cookies, storage technologies
          and privacy practices.
        </p>

        <p>
          We encourage users to review the
          privacy and cookie policies of
          external websites they visit.
        </p>
      </>
    ),
  },

  {
    id: "policy-changes",

    title: "Changes to this policy",

    content: (
      <>
        <p>
          We may update this Cookie Policy
          when our technologies, service
          providers or legal requirements
          change.
        </p>

        <p>
          Where new consent is required,
          we will request it before introducing
          the relevant processing.
        </p>

        <p>
          The last updated date displayed
          on this page identifies the current
          policy version.
        </p>
      </>
    ),
  },

  {
    id: "contact",

    title: "Contact information",

    content: (
      <>
        <p>
          If you have any questions about
          cookies, browser storage or your
          privacy preferences, please
          contact us.
        </p>

        <p>
          <strong>Operator:</strong>{" "}
          {legalConfig.operatorName}
        </p>

        <p>
          <strong>Platform:</strong>{" "}
          {legalConfig.platformName}
        </p>

        <p>
          <strong>Email:</strong>{" "}
          <a href={`mailto:${legalConfig.contactEmail}`}>
            {legalConfig.contactEmail}
          </a>.
        </p>

        <p>
          You can also find further information
          about your data protection rights
          in our{" "}
          <Link href="/privacy">
            Privacy Policy
          </Link>.
        </p>
      </>
    ),
  },
];

// =========================================
// PAGE
// =========================================

export default function CookiesPage() {
  return (
    <LegalLayout
      title="Cookie Policy"
      description="Understand how Trackd uses cookies and similar technologies, and how to manage your preferences."
      icon={Cookie}
      sections={sections}
      currentPath="/cookies"
    />
  );
}
