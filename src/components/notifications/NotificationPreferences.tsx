"use client";

import { useState, useTransition } from "react";

import { Settings } from "lucide-react";

import {
  saveNotificationPreferences,
} from "@/app/notifications/actions";

import type {
  NotificationPreferences as Preferences,
} from "@/types/notification";

const SETTINGS: {
  key: keyof Preferences;
  label: string;
  description: string;
}[] = [
  {
    key: "achievements",
    label: "Achievements",
    description: "New titles and achievement unlocks.",
  },
  {
    key: "seasons",
    label: "Competitive seasons",
    description: "Season announcements and reward notifications.",
  },
  {
    key: "dailyReminders",
    label: "Daily reminders",
    description: "Reminders when new challenges are available.",
  },
  {
    key: "progression",
    label: "Progression",
    description: "Lifetime XP milestone notifications.",
  },
];

export default function NotificationPreferences({
  preferences,
}: {
  preferences: Preferences;
}) {
  const [values, setValues] = useState(preferences);

  const [pending, startTransition] = useTransition();

  const [feedback, setFeedback] = useState("");

  function save() {
    startTransition(async () => {
      try {
        const result =
          await saveNotificationPreferences(values);

        setFeedback(result.message);
      } catch {
        setFeedback("Unable to save preferences.");
      }
    });
  }

  return (
    <section className="rounded-xl border border-border bg-surface p-5">

      <div className="flex items-center gap-2">

        <Settings size={18} className="text-primary" />

        <h2 className="font-semibold">
          Notification preferences
        </h2>

      </div>

      <div className="mt-4 divide-y divide-border">

        {SETTINGS.map((setting) => (

          <label
            key={setting.key}
            className="flex cursor-pointer items-center justify-between gap-4 py-4"
          >

            <div>

              <p className="text-sm font-medium">
                {setting.label}
              </p>

              <p className="mt-1 text-xs text-muted">
                {setting.description}
              </p>

            </div>

            <input
              type="checkbox"
              checked={values[setting.key]}
              disabled={pending}
              onChange={(event) =>
                setValues({
                  ...values,
                  [setting.key]: event.target.checked,
                })
              }
              className="size-5 accent-primary"
            />

          </label>

        ))}

        <div className="flex items-center justify-between py-4">

          <div>

            <p className="text-sm font-medium">
              Official announcements
            </p>

            <p className="mt-1 text-xs text-muted">
              Important administrative and service notifications.
            </p>

          </div>

          <span className="text-xs text-primary">
            Always enabled
          </span>

        </div>

      </div>

      <button
        onClick={save}
        disabled={pending}
        className="mt-3 rounded-lg bg-primary px-4 py-3 text-sm font-semibold text-background disabled:opacity-50"
      >
        {pending ? "Saving..." : "Save preferences"}
      </button>

      {feedback && (
        <p role="status" className="mt-3 text-xs text-muted">
          {feedback}
        </p>
      )}

    </section>
  );
}