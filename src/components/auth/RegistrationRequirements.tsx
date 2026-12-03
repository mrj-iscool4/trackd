
"use client";

import { useState } from "react";
import Link from "next/link";

import {
  ShieldCheck,
  ChevronDown,
  CircleAlert,
  LockKeyhole,
} from "lucide-react";

import { legalConfig } from "@/config/legal";

// =========================================
// TYPES
// =========================================

type AgeGroup =
  | ""
  | "under_16"
  | "16_17"
  | "18_plus";

// =========================================
// COMPONENT
// =========================================

export default function RegistrationRequirements() {
  const [ageGroup, setAgeGroup] =
    useState<AgeGroup>("");

  const underage = ageGroup === "under_16";

  return (
    <fieldset className="
      min-w-0 space-y-5
      border-t border-border pt-5
    ">

      {/* SECTION HEADING */}

      <div className="flex items-start gap-3">

        <div className="
          flex size-9 shrink-0
          items-center justify-center
          rounded-lg bg-primary-muted
          text-primary
        ">
          <ShieldCheck
            size={19}
            strokeWidth={1.8}
          />
        </div>

        <div>
          <legend className="
            text-sm font-semibold
            text-foreground
          ">
            Eligibility & privacy
          </legend>

          <p className="
            mt-1 text-xs leading-relaxed
            text-muted
          ">
            A few requirements before
            creating your account.
          </p>
        </div>

      </div>

      {/* AGE GROUP */}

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
            name="ageGroup"
            value={ageGroup}
            required
            onChange={(event) =>
              setAgeGroup(
                event.target.value as AgeGroup
              )
            }
            aria-describedby="ageGroupDescription"
            aria-invalid={underage}
            className={`
              w-full appearance-none rounded-lg
              border bg-background
              px-4 py-3 pr-10
              text-sm outline-none
              transition-colors
              focus:ring-1
              ${
                underage
                  ? "border-red-500/50 focus:ring-red-500"
                  : "border-border focus:border-primary focus:ring-primary"
              }
              ${
                ageGroup
                  ? "text-foreground"
                  : "text-subtle"
              }
            `}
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
            size={17}
            aria-hidden="true"
            className="
              pointer-events-none absolute
              right-4 top-1/2
              -translate-y-1/2 text-muted
            "
          />

        </div>

        <p
          id="ageGroupDescription"
          className="
            mt-2 text-xs leading-relaxed
            text-muted
          "
        >
          You must be at least{" "}
          {legalConfig.minimumAge} years old
          to create an account.
        </p>

      </div>

      {/* UNDERAGE WARNING */}

      {underage && (
        <div
          role="alert"
          className="
            flex items-start gap-2.5
            rounded-lg border
            border-red-500/20
            bg-red-500/5 p-3
            text-xs text-red-400
          "
        >

          <CircleAlert
            size={16}
            className="mt-0.5 shrink-0"
          />

          <div>
            <p className="font-semibold">
              Age requirement not met
            </p>

            <p className="
              mt-1 leading-relaxed
            ">
              Trackd is only available
              to individuals aged 16
              or older.
            </p>
          </div>

        </div>
      )}

      {/* PRIVATE AGE INFORMATION */}

      <div className="
        flex items-start gap-2.5
        rounded-lg border border-border
        bg-background/50 p-3
      ">

        <LockKeyhole
          size={15}
          className="mt-0.5 shrink-0 text-muted"
        />

        <p className="
          text-xs leading-relaxed
          text-muted
        ">
          Your age declaration is private
          and will not be displayed
          on your public profile.
        </p>

      </div>

      {/* TERMS ACCEPTANCE */}

      <div className="flex items-start gap-3">

        <input
          id="termsAccepted"
          name="termsAccepted"
          type="checkbox"
          required
          className="
            mt-0.5 size-4 shrink-0
            cursor-pointer rounded
            accent-primary
          "
        />

        <label
          htmlFor="termsAccepted"
          className="
            cursor-pointer text-xs
            leading-relaxed text-muted
          "
        >
          I agree to the{" "}

          <Link
            href="/terms"
            target="_blank"
            rel="noopener noreferrer"
            className="
              font-medium text-primary
              hover:underline
            "
          >
            Terms of Service
          </Link>

          {" "}and confirm that my age
          declaration is accurate.
        </label>

      </div>

      {/* PRIVACY ACKNOWLEDGEMENT */}

      <div className="flex items-start gap-3">

        <input
          id="privacyAcknowledged"
          name="privacyAcknowledged"
          type="checkbox"
          required
          className="
            mt-0.5 size-4 shrink-0
            cursor-pointer rounded
            accent-primary
          "
        />

        <label
          htmlFor="privacyAcknowledged"
          className="
            cursor-pointer text-xs
            leading-relaxed text-muted
          "
        >
          I acknowledge that I have read
          the{" "}

          <Link
            href="/privacy"
            target="_blank"
            rel="noopener noreferrer"
            className="
              font-medium text-primary
              hover:underline
            "
          >
            Privacy Policy
          </Link>

          .
        </label>

      </div>

      {/* POLICY VERSIONS */}

      <input
        type="hidden"
        name="termsVersion"
        value={
          legalConfig.policyVersions.terms
        }
      />

      <input
        type="hidden"
        name="privacyVersion"
        value={
          legalConfig.policyVersions.privacy
        }
      />

    </fieldset>
  );
}
