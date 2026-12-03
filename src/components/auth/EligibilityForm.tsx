
"use client";

import { useActionState, useState } from "react";

import Link from "next/link";

import {
  ShieldCheck,
  AudioLines,
  FileText,
  ArrowUpRight,
  ArrowRight,
  ChevronDown,
  CircleAlert,
  LockKeyhole,
  LoaderCircle,
} from "lucide-react";

import {
  completeEligibility,
  type EligibilityState,
} from "@/app/account/eligibility/actions";

import type { LegalStatus } from "@/lib/legal/status";

import { legalConfig } from "@/config/legal";

// =========================================
// TYPES
// =========================================

interface EligibilityFormProps {
  status: LegalStatus;
}

const initialState: EligibilityState = {};

// =========================================
// COMPONENT
// =========================================

export default function EligibilityForm({
  status,
}: EligibilityFormProps) {
  const [state, formAction, pending] =
    useActionState(
      completeEligibility,
      initialState
    );

  const [ageGroup, setAgeGroup] = useState(
    status.ageGroup === "unknown"
      ? ""
      : status.ageGroup
  );

  const [termsAccepted, setTermsAccepted] =
    useState(status.termsAccepted);

  const [
    privacyAcknowledged,
    setPrivacyAcknowledged,
  ] = useState(status.privacyAcknowledged);

  const ageLocked =
    status.ageGroup !== "unknown";

  const eligible =
    ageGroup === "16_17" ||
    ageGroup === "18_plus";

  const canSubmit =
    eligible &&
    termsAccepted &&
    privacyAcknowledged &&
    !pending;

  return (
    <div className="w-full max-w-[460px]">

      {/* BRANDING */}

      <Link
        href="/"
        className="
          mb-9 flex items-center
          justify-center gap-2.5
        "
      >
        <AudioLines
          size={34}
          strokeWidth={2.8}
          className="text-primary"
        />

        <span className="
          text-4xl font-bold tracking-tighter
        ">
          trackd.
        </span>
      </Link>

      {/* CONTAINER */}

      <div className="
        rounded-xl border border-border
        bg-surface p-6 sm:p-8
      ">

        {/* HEADER */}

        <div className="
          flex size-12 items-center
          justify-center rounded-xl
          border border-primary/15
          bg-primary-muted text-primary
        ">
          <ShieldCheck
            size={25}
            strokeWidth={1.8}
          />
        </div>

        <h1 className="
          mt-5 text-2xl font-semibold
          tracking-tight
        ">
          Complete your account requirements
        </h1>

        <p className="
          mt-3 text-sm leading-relaxed
          text-muted
        ">
          Before continuing to Trackd,
          please confirm your eligibility
          and review our current policies.
        </p>

        {/* ERROR */}

        {state.error && (
          <div
            role="alert"
            className="
              mt-5 flex items-start gap-2.5
              rounded-lg border
              border-red-500/20
              bg-red-500/5 p-3
              text-sm text-red-400
            "
          >
            <CircleAlert
              size={17}
              className="mt-0.5 shrink-0"
            />

            <span>{state.error}</span>
          </div>
        )}

        {/* FORM */}

        <form
          action={formAction}
          className="
            mt-6 space-y-6
            border-t border-border pt-6
          "
        >

          {/* AGE DECLARATION */}

          <div>
            <label
              htmlFor="ageGroup"
              className="
                mb-2 block text-sm
                font-medium
              "
            >
              Age group
            </label>

            <div className="relative">

              <select
                id="ageGroup"
                name={
                  ageLocked
                    ? undefined
                    : "ageGroup"
                }
                required={!ageLocked}
                disabled={ageLocked}
                value={ageGroup}
                onChange={(event) =>
                  setAgeGroup(event.target.value)
                }
                aria-describedby="age-description"
                className="
                  w-full appearance-none
                  rounded-lg border border-border
                  bg-background px-4 py-3
                  pr-10 text-sm
                  text-foreground outline-none
                  transition-colors
                  focus:border-primary
                  focus:ring-1 focus:ring-primary
                  disabled:opacity-60
                "
              >

                <option value="" disabled>
                  Select your age group
                </option>

                <option value="under_16">
                  Under 16
                </option>

                <option value="16_17">
                  16–17 years old
                </option>

                <option value="18_plus">
                  18 years or older
                </option>

              </select>

              <ChevronDown
                size={16}
                className="
                  pointer-events-none absolute
                  right-4 top-1/2
                  -translate-y-1/2 text-muted
                "
              />

            </div>

            {ageLocked && (
              <input
                type="hidden"
                name="ageGroup"
                value={ageGroup}
              />
            )}

            <p
              id="age-description"
              className="
                mt-2 text-xs leading-relaxed
                text-muted
              "
            >
              {ageLocked
                ? "Your existing age declaration is recorded. Contact support if it requires updating."
                : `You must be at least ${status.minimumAge} years old to use Trackd.`}
            </p>

          </div>

          {/* UNDERAGE MESSAGE */}

          {ageGroup === "under_16" && (
            <div
              role="alert"
              className="
                flex items-start gap-2
                rounded-lg border
                border-red-500/20
                bg-red-500/5 p-3
                text-xs text-red-400
              "
            >
              <CircleAlert
                size={16}
                className="shrink-0"
              />

              <div>
                <p className="font-medium">
                  Age requirement not met
                </p>

                <p className="mt-1">
                  You must be at least{" "}
                  {status.minimumAge} years old
                  to continue.
                </p>

                <Link
                  href="/contact"
                  className="
                    mt-2 inline-block underline
                  "
                >
                  Contact support
                </Link>
              </div>

            </div>
          )}

          {/* POLICY DOCUMENTS */}

          <div className="
            divide-y divide-border
            overflow-hidden rounded-lg
            border border-border bg-background/50
          ">

            <Link
              href="/terms"
              target="_blank"
              rel="noopener noreferrer"
              className="
                flex items-center gap-3 p-4
                transition-colors
                hover:bg-surface-hover
              "
            >
              <FileText
                size={19}
                className="text-primary"
              />

              <div className="flex-1">
                <p className="
                  text-sm font-medium
                ">
                  Terms of Service
                </p>

                <p className="
                  mt-1 text-xs text-muted
                ">
                  Version {status.termsVersion}
                </p>
              </div>

              <ArrowUpRight
                size={16}
                className="text-muted"
              />
            </Link>

            <Link
              href="/privacy"
              target="_blank"
              rel="noopener noreferrer"
              className="
                flex items-center gap-3 p-4
                transition-colors
                hover:bg-surface-hover
              "
            >
              <ShieldCheck
                size={19}
                className="text-primary"
              />

              <div className="flex-1">
                <p className="
                  text-sm font-medium
                ">
                  Privacy Policy
                </p>

                <p className="
                  mt-1 text-xs text-muted
                ">
                  Version {status.privacyVersion}
                </p>
              </div>

              <ArrowUpRight
                size={16}
                className="text-muted"
              />
            </Link>

          </div>

          {/* TERMS */}

          <label className="
            flex cursor-pointer
            items-start gap-3
          ">

            <input
              name="termsAccepted"
              type="checkbox"
              required
              checked={termsAccepted}
              onChange={(event) =>
                setTermsAccepted(
                  event.target.checked
                )
              }
              className="
                mt-0.5 size-4 shrink-0
                accent-primary
              "
            />

            <span className="
              text-xs leading-relaxed
              text-muted
            ">
              I agree to the current{" "}
              <strong className="text-foreground">
                Terms of Service
              </strong>{" "}
              and confirm that my age
              declaration is accurate.
            </span>

          </label>

          {/* PRIVACY */}

          <label className="
            flex cursor-pointer
            items-start gap-3
          ">

            <input
              name="privacyAcknowledged"
              type="checkbox"
              required
              checked={privacyAcknowledged}
              onChange={(event) =>
                setPrivacyAcknowledged(
                  event.target.checked
                )
              }
              className="
                mt-0.5 size-4 shrink-0
                accent-primary
              "
            />

            <span className="
              text-xs leading-relaxed
              text-muted
            ">
              I acknowledge that I have read
              the current{" "}
              <strong className="text-foreground">
                Privacy Policy
              </strong>.
            </span>

          </label>

          {/* VERSIONS */}

          <input
            type="hidden"
            name="termsVersion"
            value={status.termsVersion}
          />

          <input
            type="hidden"
            name="privacyVersion"
            value={status.privacyVersion}
          />

          {/* SUBMIT */}

          <button
            type="submit"
            disabled={!canSubmit}
            className="
              flex w-full items-center
              justify-center gap-2
              rounded-lg bg-primary
              px-4 py-3 text-sm font-semibold
              text-background transition-colors
              hover:bg-primary-hover
              disabled:cursor-not-allowed
              disabled:opacity-50
            "
          >

            {pending ? (
              <>
                <LoaderCircle
                  size={17}
                  className="animate-spin"
                />

                Saving requirements...
              </>
            ) : (
              <>
                Continue to Trackd

                <ArrowRight size={17} />
              </>
            )}

          </button>

        </form>

        {/* PRIVACY INFORMATION */}

        <div className="
          mt-6 flex items-start gap-2.5
          border-t border-border pt-5
        ">
          <LockKeyhole
            size={15}
            className="
              mt-0.5 shrink-0 text-muted
            "
          />

          <p className="
            text-xs leading-relaxed
            text-muted
          ">
            Your age information is private.
            These requirements do not constitute
            consent to personalised advertising.
          </p>
        </div>

      </div>

      {/* SUPPORT */}

      <p className="
        mt-5 text-center
        text-xs text-muted
      ">
        Need assistance?{" "}

        <a
          href={`mailto:${legalConfig.contactEmail}`}
          className="
            text-primary hover:underline
          "
        >
          Contact support
        </a>
      </p>

    </div>
  );
}
