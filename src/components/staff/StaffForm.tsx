"use client";

import { useActionState, useRef, type ReactNode } from "react";
import { LoaderCircle } from "lucide-react";

import {
  executeStaffAction,
  type StaffActionState,
} from "@/app/staff/manage/actions";

const INITIAL_STATE: StaffActionState = {
  success: false,
  message: "",
};

export default function StaffForm({
  action,
  label,
  children,
  confirm = true,
}: {
  action: string;
  label: string;
  children: ReactNode;
  confirm?: boolean;
}) {
  const requestId = useRef<string | null>(null);

  const [state, submit, pending] = useActionState(
    async (
      previous: StaffActionState,
      form: FormData
    ) => {
      if (confirm && !window.confirm(
        `Confirm administrative action: ${label}?`
      )) {
        return {
          success: false,
          message: "Action cancelled.",
        };
      }

      if (action === "xp") {
        requestId.current ??= crypto.randomUUID();

        form.set("requestId", requestId.current);
      }

      const result = await executeStaffAction(
        previous,
        form
      );

      if (result.success) {
        requestId.current = null;
      }

      return result;
    },
    INITIAL_STATE
  );

  return (
    <form action={submit} className="space-y-3">
      <input type="hidden" name="action" value={action} />

      <fieldset disabled={pending} className="space-y-3">
        {children}
      </fieldset>

      <button
        type="submit"
        disabled={pending}
        className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-background disabled:opacity-40"
      >
        {pending && (
          <LoaderCircle size={16} className="animate-spin" />
        )}

        {pending ? "Processing..." : label}
      </button>

      {state.message && (
        <p
          role="status"
          className={`text-xs ${
            state.success
              ? "text-primary"
              : "text-red-400"
          }`}
        >
          {state.message}
        </p>
      )}
    </form>
  );
}