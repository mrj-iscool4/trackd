
import type { Metadata } from "next";

import Link from "next/link";

import { Scale } from "lucide-react";

import LegalLayout, {
  type LegalSection,
} from "@/components/legal/LegalLayout";

import { legalConfig } from "@/config/legal";

// =========================================
// METADATA
// =========================================

export const metadata: Metadata = {
  title: "Terms of Service",

  description:
    "Read the terms and conditions governing your use of Trackd.",
};

// =========================================
// TERMS OF SERVICE
// =========================================

const sections: LegalSection[] = [
  {
    id: "introduction",

    title: "Introduction",

    content: (
      <>
        <p>
          Welcome to {legalConfig.platformName},
          a daily music guessing and competitive
          gaming platform operated by{" "}
          {legalConfig.operatorName}, an individual
          based in the United Kingdom.
        </p>

        <p>
          These Terms of Service establish the
          conditions under which you may access
          and use Trackd, including its website,
          accounts, games and competitive features.
        </p>

        <p>
          Please read these terms before creating
          an account. By accepting these terms
          during registration, you agree to
          comply with them.
        </p>

        <p>
          Our{" "}
          <Link href="/privacy">
            Privacy Policy
          </Link>{" "}
          and{" "}
          <Link href="/cookies">
            Cookie Policy
          </Link>{" "}
          explain how we handle personal
          information and website technologies.
        </p>
      </>
    ),
  },

  {
    id: "eligibility",

    title: "Eligibility",

    content: (
      <>
        <p>
          You must be at least{" "}
          {legalConfig.minimumAge} years old
          to register for a Trackd account.
        </p>

        <p>
          By registering, you confirm that:
        </p>

        <ul>
          <li>
            You meet the minimum age requirement.
          </li>

          <li>
            The information you provide is accurate.
          </li>

          <li>
            You are permitted to use the service
            under applicable laws.
          </li>

          <li>
            You are not attempting to circumvent
            an existing account restriction.
          </li>
        </ul>

        <p>
          Where parental or guardian permission
          is legally required, you must obtain
          that permission before registering.
        </p>

        <p>
          Trackd may request proportionate
          confirmation of your eligibility
          where reasonably necessary.
        </p>
      </>
    ),
  },

  {
    id: "accounts",

    title: "Your account",

    content: (
      <>
        <p>
          Certain Trackd features require
          a registered account.
        </p>

        <p>
          You are responsible for taking
          reasonable steps to protect your
          account and authentication credentials.
        </p>

        <p>You must not:</p>

        <ul>
          <li>
            Provide deliberately misleading
            registration information.
          </li>

          <li>
            Impersonate another individual
            or organisation.
          </li>

          <li>
            Share or transfer your account
            to circumvent competitive rules.
          </li>

          <li>
            Sell, purchase or trade
            Trackd accounts.
          </li>

          <li>
            Access another person&apos;s account
            without authorisation.
          </li>
        </ul>

        <p>
          If you suspect unauthorised access
          to your account, please contact us
          as soon as possible.
        </p>
      </>
    ),
  },

  {
    id: "gameplay",

    title: "Gameplay and daily challenges",

    content: (
      <>
        <p>
          Trackd provides music guessing challenges
          in which players attempt to identify
          mystery songs from short audio clips.
        </p>

        <p>
          Challenges may vary in difficulty,
          available attempts, audio duration
          and experience rewards.
        </p>

        <p>
          Daily challenges operate according
          to the platform&apos;s published schedule.
          Unfinished challenges may expire
          when their availability period ends.
        </p>

        <p>
          Gameplay results are determined by
          Trackd&apos;s server-side game systems.
          If you believe a result is incorrect,
          you may contact us to request a review.
        </p>

        <p>
          Song availability may change because
          of licensing requirements, technical
          issues or third-party restrictions.
        </p>
      </>
    ),
  },

  {
    id: "fair-play",

    title: "Fair play and competitive integrity",

    content: (
      <>
        <p>
          Trackd is designed to provide a fair
          competitive experience for all players.
        </p>

        <p>
          Players must participate honestly
          and must not obtain an unfair
          competitive advantage.
        </p>

        <p>Prohibited activities include:</p>

        <ul>
          <li>
            Using automated scripts, bots or
            software to complete challenges.
          </li>

          <li>
            Using song recognition services
            to identify mystery tracks during
            active competitive challenges.
          </li>

          <li>
            Inspecting or manipulating application
            data to discover concealed answers.
          </li>

          <li>
            Exploiting bugs, vulnerabilities
            or unintended gameplay behaviour.
          </li>

          <li>
            Manipulating experience points,
            statistics or leaderboard positions.
          </li>

          <li>
            Using multiple accounts to obtain
            an unfair competitive advantage.
          </li>

          <li>
            Deliberately sharing active challenge
            answers to manipulate competitive results.
          </li>

          <li>
            Circumventing account restrictions,
            gameplay limits or security controls.
          </li>
        </ul>

        <p>
          Accidental discovery of a technical
          issue is not itself prohibited.
          Players are encouraged to report
          vulnerabilities responsibly and
          avoid exploiting them.
        </p>
      </>
    ),
  },

  {
    id: "acceptable-use",

    title: "Acceptable use",

    content: (
      <>
        <p>
          You must use Trackd lawfully and
          respectfully.
        </p>

        <p>
          You must not use the platform
          to publish, upload or distribute
          content that:
        </p>

        <ul>
          <li>
            Is unlawful, threatening or abusive.
          </li>

          <li>
            Promotes hatred or discrimination.
          </li>

          <li>
            Harasses, intimidates or targets others.
          </li>

          <li>
            Infringes intellectual property rights.
          </li>

          <li>
            Discloses another person&apos;s private
            information without permission.
          </li>

          <li>
            Contains sexually explicit or
            exploitative material.
          </li>

          <li>
            Promotes fraud, scams or malicious software.
          </li>
        </ul>

        <p>
          You must not deliberately disrupt
          Trackd&apos;s infrastructure, interfere
          with other users or attempt to gain
          unauthorised access to protected systems.
        </p>
      </>
    ),
  },

  {
    id: "player-profiles",

    title: "Player profiles and uploaded content",

    content: (
      <>
        <p>
          Trackd allows users to personalise
          their profiles using usernames,
          display names, biographies,
          profile pictures and banners.
        </p>

        <p>
          You retain ownership of original
          content that you upload, subject
          to any existing third-party rights.
        </p>

        <p>
          By uploading content, you grant
          Trackd a limited, non-exclusive,
          royalty-free permission to store,
          reproduce and display that content
          as necessary to operate the service.
        </p>

        <p>
          This permission lasts while the
          content remains on the platform,
          subject to necessary backup retention
          and applicable legal obligations.
        </p>

        <p>
          You must have the appropriate rights
          or permission to upload content.
        </p>

        <p>
          Trackd may remove or restrict access
          to content that reasonably appears
          to violate these terms or applicable law.
        </p>
      </>
    ),
  },

  {
    id: "experience-and-achievements",

    title: "Experience points and achievements",

    content: (
      <>
        <p>
          Trackd may award virtual progression
          items, including:
        </p>

        <ul>
          <li>Experience points (XP).</li>
          <li>Player statistics and streaks.</li>
          <li>Achievement titles.</li>
          <li>Competitive season rewards.</li>
          <li>Leaderboard positions.</li>
          <li>Other virtual recognition.</li>
        </ul>

        <p>
          These rewards are intended for use
          within Trackd and cannot be redeemed
          for money or transferred between
          accounts unless expressly stated.
        </p>

        <p>
          Trackd may correct rewards or statistics
          that were incorrectly awarded because
          of technical errors, cheating or
          other violations of competitive rules.
        </p>

        <p>
          Corrections will be made reasonably
          and proportionately.
        </p>
      </>
    ),
  },

  {
    id: "competitive-seasons",

    title: "Leaderboards and competitive seasons",

    content: (
      <>
        <p>
          Trackd operates competitive rankings
          and seasonal progression features.
        </p>

        <p>
          Rankings may depend on experience
          earned, gameplay performance and
          other published eligibility criteria.
        </p>

        <p>
          Players who violate competitive rules
          may be excluded from relevant rankings
          or seasonal rewards following an
          appropriate review.
        </p>

        <p>
          Season rules, durations and rewards
          may differ between competitive periods.
          Material changes will be communicated
          where reasonably practicable.
        </p>

        <p>
          Participation does not guarantee
          a particular ranking, reward
          or competitive outcome.
        </p>
      </>
    ),
  },

  {
    id: "moderation",

    title: "Moderation and enforcement",

    content: (
      <>
        <p>
          Trackd uses moderation and security
          controls to protect its users,
          infrastructure and competitive systems.
        </p>

        <p>
          Where there is a reasonable basis
          to believe these terms have been
          breached, appropriate actions may include:
        </p>

        <ul>
          <li>Issuing a warning.</li>
          <li>Removing prohibited profile content.</li>
          <li>Restricting individual features.</li>
          <li>Correcting improperly obtained rewards.</li>
          <li>Excluding an account from rankings.</li>
          <li>Temporarily suspending an account.</li>
          <li>Permanently restricting an account.</li>
        </ul>

        <p>
          Enforcement decisions should take
          account of the seriousness, frequency
          and circumstances of the violation.
        </p>

        <p>
          Immediate restrictions may be necessary
          where there is a serious security,
          safety or legal concern.
        </p>

        <p>
          Where appropriate and legally permitted,
          we will provide information about the
          reason for an account restriction.
        </p>
      </>
    ),
  },

  {
    id: "appeals",

    title: "Appeals and reporting",

    content: (
      <>
        <p>
          If you believe that a moderation
          decision, account restriction or
          competitive result is incorrect,
          you may request a review.
        </p>

        <p>
          Appeals and reports can be submitted
          by contacting{" "}
          <a href={`mailto:${legalConfig.contactEmail}`}>
            {legalConfig.contactEmail}
          </a>.
        </p>

        <p>
          Please include relevant information,
          such as your username, the decision
          being challenged and any supporting
          evidence.
        </p>

        <p>
          Reports should be submitted honestly.
          Deliberately false or abusive reports
          may themselves constitute a violation
          of these terms.
        </p>

        <p>
          We will aim to consider appeals
          fairly and within a reasonable time.
        </p>
      </>
    ),
  },

  {
    id: "music-content",

    title: "Music content and third-party services",

    content: (
      <>
        <p>
          Trackd uses third-party music
          catalogue services, including
          Deezer, to support music discovery
          and gameplay development.
        </p>

        <p>
          Music recordings, compositions,
          album artwork, artist names and
          other third-party materials remain
          the property of their respective
          rights holders.
        </p>

        <p>
          Trackd does not transfer ownership
          of third-party music or grant
          users independent rights to
          reproduce or distribute recordings.
        </p>

        <p>
          Music content is subject to applicable
          rights, permissions and third-party
          service conditions.
        </p>

        <p>
          Users must not use Trackd to
          download, redistribute or commercially
          exploit music content without
          appropriate authorisation.
        </p>

        <p>
          Some tracks may contain explicit
          lyrics or mature themes.
        </p>

        <p>
          External links may direct you to
          services governed by their own terms
          and privacy policies.
        </p>
      </>
    ),
  },

  {
    id: "intellectual-property",

    title: "Trackd intellectual property",

    content: (
      <>
        <p>
          Trackd&apos;s original branding, interface,
          software, graphics and written content
          are protected by applicable intellectual
          property laws.
        </p>

        <p>
          You may access and use the platform
          for its intended purposes, subject
          to these terms.
        </p>

        <p>
          Except where permitted by law or
          authorised by the relevant rights
          holder, you must not reproduce,
          redistribute or commercially exploit
          protected Trackd materials.
        </p>

        <p>
          Third-party software and content
          remain subject to their respective
          licences and ownership rights.
        </p>
      </>
    ),
  },

  {
    id: "advertising",

    title: "Advertising",

    content: (
      <>
        <p>
          Trackd may introduce advertising
          to support its operation and
          continued development.
        </p>

        <p>
          Live advertisements are not currently
          enabled during development.
        </p>

        <p>
          Any future advertising will be
          subject to applicable privacy,
          consent and age-related requirements.
        </p>

        <p>
          Users must not deliberately generate
          fraudulent advertising impressions
          or clicks, including through automated
          systems or repeated artificial activity.
        </p>

        <p>
          Further information about planned
          advertising technologies is available
          in our{" "}
          <Link href="/privacy">
            Privacy Policy
          </Link>{" "}
          and{" "}
          <Link href="/cookies">
            Cookie Policy
          </Link>.
        </p>
      </>
    ),
  },

  {
    id: "availability",

    title: "Service availability and development",

    content: (
      <>
        <p>
          Trackd is currently a pre-release
          platform undergoing active development.
        </p>

        <p>
          Certain features may be restricted
          to authorised testing accounts.
        </p>

        <p>
          The service may experience temporary
          interruptions because of maintenance,
          technical issues, security incidents
          or third-party service availability.
        </p>

        <p>
          Features may be modified where reasonably
          necessary to improve reliability,
          security, gameplay or legal compliance.
        </p>

        <p>
          We will aim to minimise unnecessary
          disruption and communicate significant
          planned changes where practicable.
        </p>

        <p>
          If paid features are introduced in
          the future, additional information
          and applicable payment terms will
          be provided before purchase.
        </p>
      </>
    ),
  },

  {
    id: "account-closure",

    title: "Account closure",

    content: (
      <>
        <p>
          You may stop using Trackd at any time.
        </p>

        <p>
          You may request closure of your account
          by contacting our support email.
        </p>

        <p>
          Personal information associated with
          closed accounts will be handled in
          accordance with our Privacy Policy
          and applicable legal requirements.
        </p>

        <p>
          Account closure may result in loss
          of access to account-specific gameplay
          progress, achievements and profile
          functionality.
        </p>

        <p>
          Nothing in this section limits
          your applicable data protection
          or consumer rights.
        </p>
      </>
    ),
  },

  {
    id: "liability",

    title: "Responsibility and liability",

    content: (
      <>
        <p>
          We aim to operate Trackd with
          reasonable care and skill.
        </p>

        <p>
          As a developing online service,
          Trackd may occasionally experience
          technical errors or interruptions.
        </p>

        <p>
          We are responsible for loss or damage
          that is a reasonably foreseeable result
          of our breach of these terms or failure
          to exercise reasonable care and skill,
          where applicable law provides such
          responsibility.
        </p>

        <p>
          Nothing in these terms excludes
          or restricts liability for:
        </p>

        <ul>
          <li>
            Death or personal injury caused
            by negligence.
          </li>

          <li>
            Fraud or fraudulent misrepresentation.
          </li>

          <li>
            Any liability that cannot lawfully
            be excluded or restricted.
          </li>
        </ul>

        <p>
          Nothing in these terms affects
          your statutory consumer rights
          or other mandatory legal protections.
        </p>
      </>
    ),
  },

  {
    id: "changes",

    title: "Changes to these terms",

    content: (
      <>
        <p>
          We may update these terms to reflect
          changes to Trackd, applicable law,
          security requirements or the
          services we provide.
        </p>

        <p>
          We will provide reasonable notice
          of significant changes where
          practicable, unless an urgent legal,
          safety or security issue requires
          earlier action.
        </p>

        <p>
          Where fresh agreement is legally
          required, we will request it.
        </p>

        <p>
          If you do not agree with updated
          terms, you may stop using the
          service and request account closure.
        </p>

        <p>
          Changes will not retrospectively
          remove rights you have already
          acquired under applicable law.
        </p>
      </>
    ),
  },

  {
    id: "governing-law",

    title: "Governing law",

    content: (
      <>
        <p>
          These terms are governed by the
          laws of England and Wales.
        </p>

        <p>
          This does not remove mandatory
          consumer protections available
          under the laws of your usual
          country of residence.
        </p>

        <p>
          Any dispute may be brought before
          a court with appropriate jurisdiction,
          including any court you are entitled
          to use under applicable consumer law.
        </p>

        <p>
          If any provision of these terms
          is found to be unenforceable,
          the remaining provisions will
          continue to apply where possible.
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
          For questions regarding these terms,
          account issues, moderation decisions,
          copyright concerns or other matters,
          please contact us.
        </p>

        <p>
          <strong>Platform:</strong>{" "}
          {legalConfig.platformName}
        </p>

        <p>
          <strong>Operator:</strong>{" "}
          {legalConfig.operatorName}
        </p>

        <p>
          <strong>Location:</strong>{" "}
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

export default function TermsPage() {
  return (
    <LegalLayout
      title="Terms of Service"
      description="The rules, responsibilities and conditions governing your use of Trackd."
      icon={Scale}
      sections={sections}
      currentPath="/terms"
    />
  );
}
