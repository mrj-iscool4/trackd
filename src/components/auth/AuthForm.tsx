"use client";

import { useActionState, useState } from "react";
import Link from "next/link";

import {
  AudioLines,
  Mail,
  LockKeyhole,
  UserRound,
  AtSign,
  Eye,
  EyeOff,
  ArrowRight,
  LoaderCircle,
  CircleAlert,
  CircleCheck,
} from "lucide-react";

import {
  login,
  register,
  completeSetup,
  type AuthState,
} from "@/app/auth/actions";

import RegistrationRequirements from "@/components/auth/RegistrationRequirements";

interface AuthFormProps {
  mode: "login" | "register" | "setup";
  initialError?: string;
}

const initialState: AuthState = {};

const inputClass = `
  w-full rounded-lg border border-border
  bg-background py-3 pl-11 pr-4
  text-sm text-foreground
  placeholder:text-subtle
  outline-none transition
  focus:border-primary
  focus:ring-1 focus:ring-primary
`;

export default function AuthForm({
  mode,
  initialError,
}: AuthFormProps) {
  const [showPassword, setShowPassword] = useState(false);

  const action =
    mode === "login"
      ? login
      : mode === "register"
        ? register
        : completeSetup;

  const [state, formAction, pending] = useActionState(
    action,
    initialState
  );

  const content = {
    login: {
      title: "Welcome back",
      description: "Sign in to your Trackd account.",
      button: "Sign in",
    },
    register: {
      title: "Create an account",
      description: "Join the Trackd community.",
      button: "Create account",
    },
    setup: {
      title: "Complete your profile",
      description: "Choose how other players will see you.",
      button: "Continue",
    },
  }[mode];

  const error =
    state.error ?? (state.success ? undefined : initialError);

  return (
    <div className="w-full max-w-[420px]">

      {/* Branding */}
      <Link
        href="/"
        className="mb-10 flex items-center justify-center gap-2.5"
      >
        <AudioLines
          size={34}
          strokeWidth={2.8}
          className="text-primary"
        />

        <span className="text-4xl font-bold tracking-tighter">
          trackd.
        </span>
      </Link>

      {/* Authentication container */}
      <div className="rounded-xl border border-border bg-surface p-6 sm:p-8">

        {/* Heading */}
        <div className="mb-7">
          <h1 className="text-2xl font-semibold tracking-tight">
            {content.title}
          </h1>

          <p className="mt-2 text-sm leading-relaxed text-muted">
            {content.description}
          </p>
        </div>

        {/* Error message */}
        {error && (
          <div
            role="alert"
            className="mb-5 flex items-start gap-2.5 rounded-lg border border-red-500/20 bg-red-500/5 p-3 text-sm text-red-400"
          >
            <CircleAlert size={17} className="mt-0.5 shrink-0" />

            <span>{error}</span>
          </div>
        )}

        {/* Success message */}
        {state.success && (
          <div
            role="status"
            className="mb-5 flex items-start gap-2.5 rounded-lg border border-primary/20 bg-primary/5 p-3 text-sm text-primary"
          >
            <CircleCheck size={17} className="mt-0.5 shrink-0" />

            <span>{state.success}</span>
          </div>
        )}

        <form action={formAction} className="space-y-5">

          {mode === "setup" ? (
            <>
              {/* Username */}
              <div>
                <label
                  htmlFor="username"
                  className="mb-2 block text-sm font-medium"
                >
                  Username
                </label>

                <div className="relative">
                  <AtSign
                    size={17}
                    className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted"
                  />

                  <input
                    id="username"
                    name="username"
                    placeholder="username"
                    autoComplete="username"
                    minLength={3}
                    maxLength={24}
                    pattern="[a-zA-Z0-9_]{3,24}"
                    required
                    className={inputClass}
                  />
                </div>

                <p className="mt-2 text-xs text-muted">
                  3–24 characters. Letters, numbers and
                  underscores only.
                </p>
              </div>

              {/* Display name */}
              <div>
                <label
                  htmlFor="displayName"
                  className="mb-2 block text-sm font-medium"
                >
                  Display name
                </label>

                <div className="relative">
                  <UserRound
                    size={17}
                    className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted"
                  />

                  <input
                    id="displayName"
                    name="displayName"
                    placeholder="Display Name"
                    minLength={1}
                    maxLength={32}
                    required
                    className={inputClass}
                  />
                </div>

                <p className="mt-2 text-xs text-muted">
                  This name will appear on your public profile.
                </p>
              </div>
            </>
          ) : (
            <>
              {/* Email address */}
              <div>
                <label
                  htmlFor="email"
                  className="mb-2 block text-sm font-medium"
                >
                  Email address
                </label>

                <div className="relative">
                  <Mail
                    size={17}
                    className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted"
                  />

                  <input
                    id="email"
                    name="email"
                    type="email"
                    placeholder="you@example.com"
                    autoComplete="email"
                    maxLength={254}
                    required
                    className={inputClass}
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <label
                  htmlFor="password"
                  className="mb-2 block text-sm font-medium"
                >
                  Password
                </label>

                <div className="relative">
                  <LockKeyhole
                    size={17}
                    className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted"
                  />

                  <input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
                    minLength={8}
                    maxLength={72}
                    autoComplete={
                      mode === "register"
                        ? "new-password"
                        : "current-password"
                    }
                    required
                    className={`${inputClass} pr-12`}
                  />

                  <button
                    type="button"
                    onClick={() =>
                      setShowPassword((previous) => !previous)
                    }
                    aria-label={
                      showPassword
                        ? "Hide password"
                        : "Show password"
                    }
                    aria-pressed={showPassword}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-muted transition hover:text-foreground"
                  >
                    {showPassword ? (
                      <EyeOff size={17} />
                    ) : (
                      <Eye size={17} />
                    )}
                  </button>
                </div>

                {mode === "register" && (
                  <p className="mt-2 text-xs text-muted">
                    Use at least 8 characters.
                  </p>
                )}
              </div>

              {/* Confirm password */}
              {mode === "register" && (
                <div>
                  <label
                    htmlFor="confirmPassword"
                    className="mb-2 block text-sm font-medium"
                  >
                    Confirm password
                  </label>

                  <div className="relative">
                    <LockKeyhole
                      size={17}
                      className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted"
                    />

                    <input
                      id="confirmPassword"
                      name="confirmPassword"
                      type={showPassword ? "text" : "password"}
                      placeholder="Confirm your password"
                      autoComplete="new-password"
                      minLength={8}
                      maxLength={72}
                      required
                      className={inputClass}
                    />
                  </div>
                </div>
              )}
            </>
          )}
{/* Registration requirements */}

{mode === "register" && (
  <RegistrationRequirements />
)}
          {/* Submit */}
          <button
            type="submit"
            disabled={pending}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-3 text-sm font-semibold text-background transition-colors hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
          >
            {pending ? (
              <>
                <LoaderCircle
                  size={17}
                  className="animate-spin"
                />
                Please wait...
              </>
            ) : (
              <>
                {content.button}
                <ArrowRight size={17} />
              </>
            )}
          </button>
        </form>

        {/* Alternative authentication */}
        {mode !== "setup" && (
          <div className="mt-6 border-t border-border pt-6">
            <p className="text-center text-sm text-muted">
              {mode === "login"
                ? "New to Trackd?"
                : "Already have an account?"}

              {" "}

              <Link
                href={
                  mode === "login"
                    ? "/auth/register"
                    : "/auth/login"
                }
                className="font-medium text-primary hover:underline"
              >
                {mode === "login"
                  ? "Create an account"
                  : "Sign in"}
              </Link>
            </p>
          </div>
        )}
      </div>

      <p className="mt-6 text-center text-xs text-subtle">
        Trackd · Pre-release
      </p>
    </div>
  );
}