import type { Metadata } from "next";

import { ShieldCheck } from "lucide-react";

import Link from "next/link";

import LegalLayout, {
  type LegalSection,
} from "@/components/legal/LegalLayout";

import { legalConfig } from "@/config/legal";

// =========================================
// METADATA
// =========================================

export const metadata: Metadata = {
  title: "Privacy Policy",

  description:
    "Learn how Trackd collects, uses and protects your personal information.",
};

// =========================================
// PRIVACY POLICY
// =========================================

const sections: LegalSection[] = [
  {
    id: "introduction",

    title: "Introduction",

    content: (
      <>
        <p>
          Trackd is a daily music guessing platform
          operated by {legalConfig.operatorName},
          an individual based in the United Kingdom.
        </p>

        <p>
          This Privacy Policy explains what personal
          information we collect, why we collect it,
          how we use it and the choices available
          to you.
        </p>

        <p>
          For the purposes of applicable UK data
          protection legislation,
          {" "}{legalConfig.operatorName} is the
          data controller responsible for personal
          information processed by Trackd.
        </p>

        <p>
          If you have any questions about this
          policy or how your information is handled,
          please contact{" "}
          <a href={`mailto:${legalConfig.contactEmail}`}>
            {legalConfig.contactEmail}
          </a>.
        </p>
      </>
    ),
  },

  {
    id: "information-we-collect",

    title: "Information we collect",

    content: (
      <>
        <h3>Account information</h3>

        <p>
          When you register for a Trackd account,
          we collect information necessary to
          create and manage your account.
        </p>

        <ul>
          <li>Email address.</li>
          <li>Username and display name.</li>
          <li>Unique account identifiers.</li>
          <li>Authentication and session information.</li>
          <li>Account creation and update dates.</li>
        </ul>

        <h3>Age eligibility and legal records</h3>

        <p>
          To establish account eligibility and record
          acceptance of our policies, Trackd collects:
        </p>

        <ul>
          <li>Your declared age category.</li>
          <li>The method used to establish age eligibility.</li>
          <li>The date and time of your age declaration.</li>
          <li>The version of the Terms of Service accepted.</li>
          <li>The version of the Privacy Policy acknowledged.</li>
          <li>Acceptance and acknowledgement timestamps.</li>
          <li>The method by which policy acceptance was recorded.</li>
        </ul>

        <p>
          This information is stored separately from
          your public player profile. Age declarations
          are currently self-reported and do not
          constitute independently verified age.
          Registration declarations are also transmitted
          through Supabase authentication metadata.
        </p>

        <p>
          Trackd does not currently require you to
          provide your full date of birth during
          registration.
        </p>

        <p>
          Acknowledging our Privacy Policy does not
          constitute consent to personalised
          advertising or optional tracking.
        </p>

        <h3>Profile information</h3>

        <p>
          You may choose to provide additional
          information to personalise your profile,
          including:
        </p>

        <ul>
          <li>Profile picture.</li>
          <li>Profile banner.</li>
          <li>Biography.</li>
          <li>Selected achievement titles.</li>
        </ul>

        <h3>Gameplay information</h3>

        <p>
          Trackd records gameplay information to
          provide challenges, progression and
          competitive features.
        </p>

        <ul>
          <li>Challenge attempts and submitted guesses.</li>
          <li>Challenge results and completion dates.</li>
          <li>Experience points and progression.</li>
          <li>Win and loss statistics.</li>
          <li>Daily streaks.</li>
          <li>Leaderboard and seasonal rankings.</li>
          <li>Unlocked achievements and titles.</li>
        </ul>

        <h3>Technical and security information</h3>

        <p>
          Our platform and service providers may
          process technical information necessary
          to operate and secure the service,
          including:
        </p>

        <ul>
          <li>IP addresses and request information.</li>
          <li>Browser and device information.</li>
          <li>Authentication and security events.</li>
          <li>Service errors and diagnostic information.</li>
          <li>Moderation and account restriction records.</li>
        </ul>

        <h3>Communications</h3>

        <p>
          If you contact us, we may retain your
          email address, message and relevant
          correspondence to respond to your request.
        </p>
      </>
    ),
  },

  {
    id: "how-we-use-information",

    title: "How we use your information",

    content: (
      <>
        <p>
          We process personal information for
          purposes related to operating, maintaining
          and protecting Trackd.
        </p>

        <p>
          We also process age eligibility and policy
          acceptance records to administer account
          requirements, apply age-related protections
          and maintain records of the terms accepted
          by users.
        </p>

        <ul>
          <li>
            Creating and managing player accounts.
          </li>

          <li>
            Authenticating users and maintaining
            account sessions.
          </li>

          <li>
            Providing daily music challenges and
            recording gameplay progress.
          </li>

          <li>
            Calculating experience points,
            statistics and achievements.
          </li>

          <li>
            Operating competitive leaderboards
            and seasons.
          </li>

          <li>
            Detecting cheating, abuse and
            unauthorised access.
          </li>

          <li>
            Managing account restrictions and
            moderation decisions.
          </li>

          <li>
            Responding to support requests and
            privacy enquiries.
          </li>

          <li>
            Maintaining and improving the
            reliability of the platform.
          </li>

          <li>
            Complying with applicable legal
            obligations.
          </li>
        </ul>
      </>
    ),
  },

  {
    id: "lawful-bases",

    title: "Lawful bases for processing",

    content: (
      <>
        <p>
          Under applicable data protection law,
          we must have a lawful reason to process
          your personal information.
        </p>

        <h3>Contract</h3>

        <p>
          Where necessary to provide the service
          you request, we process information
          to maintain your account, deliver
          gameplay and provide progression features.
        </p>

        <h3>Legitimate interests</h3>

        <p>
          Where our interests are not overridden
          by your rights and freedoms, we may
          process information to maintain platform
          security, prevent cheating and abuse,
          investigate technical issues and improve
          service reliability.
        </p>

        <h3>Legal obligations</h3>

        <p>
          We may process information where necessary
          to comply with applicable legal requirements.
        </p>

        <h3>Consent</h3>

        <p>
          Where consent is required for optional
          processing, such as certain advertising
          or tracking technologies, we will request
          it before undertaking that processing.
        </p>

        <p>
          You may withdraw your consent where
          processing relies on consent.
        </p>

        <p>
          Information necessary to authenticate
          your account is required to provide
          account-based features. Optional profile
          information is not required to create
          an account.
        </p>
      </>
    ),
  },

  {
    id: "public-information",

    title: "Public profiles and rankings",

    content: (
      <>
        <p>
          Trackd includes competitive features
          and player profiles.
        </p>

        <p>
          Depending on your account settings and
          the features you use, information
          displayed to other players may include:
        </p>

        <ul>
          <li>Username and display name.</li>
          <li>Profile picture and banner.</li>
          <li>Profile biography.</li>
          <li>Experience points and player statistics.</li>
          <li>Achievements and equipped titles.</li>
          <li>Leaderboard positions.</li>
          <li>Competitive season results.</li>
        </ul>

        <p>
          Your email address and authentication
          credentials are not intended to be
          publicly displayed.
        </p>

        <p>
          Please avoid including sensitive personal
          information, such as your home address,
          telephone number or date of birth, in
          publicly visible profile fields.
        </p>
      </>
    ),
  },

  {
    id: "third-party-services",

    title: "Third-party services",

    content: (
      <>
        <p>
          Trackd uses external service providers
          to deliver its functionality.
        </p>

        <h3>Supabase</h3>

        <p>
          Supabase provides authentication,
          database and storage infrastructure.
          Account information, gameplay records
          and uploaded profile assets may be
          processed using its services.
        </p>

        <p>
          <a
            href="https://supabase.com/privacy"
            target="_blank"
            rel="noopener noreferrer"
          >
            Supabase Privacy Policy
          </a>
        </p>

        <h3>Vercel</h3>

        <p>
          Vercel provides website hosting and
          application infrastructure. Technical
          request information may be processed
          as part of delivering and securing
          the website.
        </p>

        <p>
          <a
            href="https://vercel.com/legal/privacy-policy"
            target="_blank"
            rel="noopener noreferrer"
          >
            Vercel Privacy Policy
          </a>
        </p>

        <h3>Deezer</h3>

        <p>
          Trackd currently uses Deezer services
          for music catalogue information and
          development-stage preview playback.
        </p>

        <p>
          Music searches, artwork requests and
          preview requests may be processed by
          Deezer or its content delivery services.
        </p>

        <p>
          Visiting external music links may
          subject you to the privacy practices
          of the destination website.
        </p>

        <h3>Google AdSense</h3>

        <p>
          Google AdSense is planned as a future
          advertising provider. Live advertising
          is currently disabled.
        </p>

        <p>
          Before enabling advertising, we will
          update this policy to explain the
          relevant processing and privacy controls.
        </p>

        <p>
          <a
            href="https://policies.google.com/privacy"
            target="_blank"
            rel="noopener noreferrer"
          >
            Google Privacy Policy
          </a>
        </p>
      </>
    ),
  },

  {
    id: "cookies",

    title: "Cookies and similar technologies",

    content: (
      <>
        <p>
          Trackd uses technologies necessary
          to maintain authentication sessions
          and provide essential account features.
        </p>

        <p>
          Optional advertising technologies are
          not currently enabled.
        </p>

        <p>
          Before introducing optional cookies
          or similar technologies that require
          consent, we will provide appropriate
          information and consent controls.
        </p>

        <p>
          For further information, please read
          our{" "}
          <Link href="/cookies">
            Cookie Policy
          </Link>.
        </p>
      </>
    ),
  },

  {
    id: "age-requirements",

    title: "Age requirements",

    content: (
      <>
        <p>
          Trackd is intended for individuals aged
          {" "}{legalConfig.minimumAge} years
          or older.
        </p>

        <p>
          Individuals below this age are not
          permitted to register for an account.
        </p>

        <p>
          Users aged 16 and 17 continue to have
          protections under applicable children&apos;s
          data protection requirements.
        </p>

        <p>
          Trackd does not currently serve live
          advertisements. Our planned advertising
          arrangements will not permit personalised
          advertising to users under 18.
        </p>

        <p>
          If you believe an individual below
          the minimum age has registered,
          please contact us so that we can
          investigate and take appropriate action.
        </p>
      </>
    ),
  },

  {
    id: "data-retention",

    title: "How long we retain information",

    content: (
      <>
        <p>
          Personal information should be retained
          only for as long as necessary for the
          purposes for which it was collected.
        </p>

        <p>
          Relevant retention considerations
          include:
        </p>

        <ul>
          <li>
            Whether an account remains active.
          </li>

          <li>
            The ongoing provision of gameplay
            and progression features.
          </li>

          <li>
            Security and abuse prevention needs.
          </li>

          <li>
            Outstanding support requests or disputes.
          </li>

          <li>
            Applicable legal obligations.
          </li>

          <li>
            Technical backup and recovery requirements.
          </li>
        </ul>

        <p>
          You may contact us to request deletion
          of personal information associated
          with your account.
        </p>

        <p>
          Certain information may need to be
          retained where there is a valid legal
          reason to do so.
        </p>
      </>
    ),
  },

  {
    id: "international-transfers",

    title: "International data transfers",

    content: (
      <>
        <p>
          Trackd uses service providers that
          operate international infrastructure.
          Personal information may therefore
          be processed outside the United Kingdom.
        </p>

        <p>
          International transfers of personal
          information must comply with applicable
          data protection requirements.
        </p>

        <p>
          You may contact us for information
          about the locations and safeguards
          relevant to the processing of your
          personal information.
        </p>
      </>
    ),
  },

  {
    id: "data-security",

    title: "How we protect your information",

    content: (
      <>
        <p>
          Trackd uses technical and organisational
          measures intended to reduce the risk
          of unauthorised access, misuse or
          disclosure of personal information.
        </p>

        <ul>
          <li>Managed authentication infrastructure.</li>
          <li>Database access restrictions.</li>
          <li>Role-based administrative permissions.</li>
          <li>Server-side gameplay validation.</li>
          <li>Request rate limiting.</li>
          <li>Administrative audit and security logging.</li>
        </ul>

        <p>
          No online service can guarantee
          absolute security. You should use
          secure account credentials and
          report suspected unauthorised access.
        </p>
      </>
    ),
  },

  {
    id: "automated-processing",

    title: "Automated processing",

    content: (
      <>
        <p>
          Trackd automatically calculates gameplay
          results, experience points, achievements
          and competitive rankings using game data.
        </p>

        <p>
          Automated security controls may also
          limit requests or prevent unauthorised
          activity.
        </p>

        <p>
          If you believe that an automated result
          or security restriction is incorrect,
          you may contact us to request a review.
        </p>
      </>
    ),
  },

  {
    id: "your-rights",

    title: "Your data protection rights",

    content: (
      <>
        <p>
          Depending on the circumstances and
          applicable legislation, your rights
          may include:
        </p>

        <ul>
          <li>
            <strong>Right of access:</strong>{" "}
            Request a copy of your personal
            information.
          </li>

          <li>
            <strong>Right to rectification:</strong>{" "}
            Request correction of inaccurate
            or incomplete information.
          </li>

          <li>
            <strong>Right to erasure:</strong>{" "}
            Request deletion of personal
            information.
          </li>

          <li>
            <strong>Right to restriction:</strong>{" "}
            Request limits on certain processing.
          </li>

          <li>
            <strong>Right to data portability:</strong>{" "}
            Request eligible information in a
            transferable format.
          </li>

          <li>
            <strong>Right to withdraw consent:</strong>{" "}
            Withdraw consent where it is the
            basis for processing.
          </li>
        </ul>

        <h3>Your right to object</h3>

        <p>
          You have the right to object to
          processing based on legitimate
          interests in certain circumstances.
          You also have the right to object
          to processing for direct marketing.
        </p>

        <p>
          To exercise your rights, please contact{" "}
          <a href={`mailto:${legalConfig.contactEmail}`}>
            {legalConfig.contactEmail}
          </a>.
        </p>

        <p>
          We may need to verify your identity
          before fulfilling a request.
        </p>

        <h3>Making a complaint</h3>

        <p>
          You have the right to complain to the
          Information Commissioner&apos;s Office
          (ICO), the UK&apos;s data protection regulator.
        </p>

        <p>
          <a
            href="https://ico.org.uk/make-a-complaint/"
            target="_blank"
            rel="noopener noreferrer"
          >
            Contact the Information Commissioner&apos;s Office
          </a>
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
          We may update this Privacy Policy
          to reflect changes to Trackd,
          its service providers or applicable
          legal requirements.
        </p>

        <p>
          The last updated date displayed
          at the top of this page identifies
          the current version.
        </p>

        <p>
          Where required, significant changes
          will be communicated to affected
          users.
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
          If you have questions about this
          Privacy Policy, wish to exercise
          your data protection rights or
          want to report a privacy concern,
          please contact us.
        </p>

        <p>
          <strong>Data controller:</strong>{" "}
          {legalConfig.operatorName}
        </p>

        <p>
          <strong>Platform:</strong>{" "}
          {legalConfig.platformName}
        </p>

        <p>
          <strong>Jurisdiction:</strong>{" "}
          {legalConfig.jurisdiction}
        </p>

        <p>
          <strong>Email:</strong>{" "}
          <a href={`mailto:${legalConfig.contactEmail}`}>
            {legalConfig.contactEmail}
          </a>
        </p>
      </>
    ),
  },
];

// =========================================
// PAGE
// =========================================

export default function PrivacyPage() {
  return (
    <LegalLayout
      title="Privacy Policy"
      description="Understand how Trackd collects, uses and protects your personal information."
      icon={ShieldCheck}
      sections={sections}
      currentPath="/privacy"
    />
  );
}
