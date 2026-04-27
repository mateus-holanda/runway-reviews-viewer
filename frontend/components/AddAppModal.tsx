"use client";

import { useState, useActionState, useEffect, useRef } from "react";
import { addAppAction } from "@/app/actions";

export function AddAppModal() {
  const [open, setOpen] = useState(false);
  const [state, formAction, isPending] = useActionState(addAppAction, null);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state?.success) {
      setOpen(false);
      formRef.current?.reset();
    }
  }, [state?.success]);

  const close = () => {
    setOpen(false);
    formRef.current?.reset();
  };

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-1.5 px-4 py-2 bg-runway-orange hover:bg-runway-orange-light text-white rounded-lg text-sm font-medium transition-colors"
      >
        <svg
          className="h-4 w-4"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M12 4v16m8-8H4"
          />
        </svg>
        Add App
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
          onClick={close}
        >
          <div
            className="bg-runway-card border border-runway-border rounded-2xl w-full max-w-md shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-6 pt-6 pb-5 border-b border-runway-border">
              <h2 className="text-base font-semibold text-runway-text">
                Track New App
              </h2>
              <button
                onClick={close}
                className="text-runway-text-muted hover:text-runway-text transition-colors p-1 -mr-1"
                aria-label="Close"
              >
                <svg
                  className="h-4 w-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>

            <form ref={formRef} action={formAction} className="px-6 py-5 space-y-4">
              <div>
                <label
                  htmlFor="modal-appId"
                  className="block text-sm text-runway-text-secondary mb-1.5"
                >
                  App ID
                </label>
                <input
                  id="modal-appId"
                  name="appId"
                  required
                  placeholder="e.g. 447188370"
                  className="w-full bg-runway-bg border border-runway-border rounded-lg px-3 py-2.5 text-runway-text text-sm placeholder:text-runway-text-muted focus:outline-none focus:border-runway-orange transition-colors"
                />
                <p className="mt-1.5 text-xs text-runway-text-muted">
                  Find it in the App Store URL:{" "}
                  <span className="text-runway-text-secondary font-mono">
                    apps.apple.com/…/id<strong>XXXXXXXX</strong>
                  </span>
                </p>
              </div>

              <div>
                <label
                  htmlFor="modal-name"
                  className="block text-sm text-runway-text-secondary mb-1.5"
                >
                  App Name
                </label>
                <input
                  id="modal-name"
                  name="name"
                  required
                  placeholder="e.g. Snapchat"
                  className="w-full bg-runway-bg border border-runway-border rounded-lg px-3 py-2.5 text-runway-text text-sm placeholder:text-runway-text-muted focus:outline-none focus:border-runway-orange transition-colors"
                />
              </div>

              {state?.error && (
                <p className="text-red-400 text-sm bg-red-400/10 border border-red-400/20 rounded-lg px-3 py-2.5">
                  {state.error}
                </p>
              )}

              <div className="flex gap-3 pt-1">
                <button
                  type="button"
                  onClick={close}
                  className="flex-1 px-4 py-2.5 border border-runway-border rounded-lg text-runway-text-secondary hover:text-runway-text hover:border-runway-border-light text-sm transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isPending}
                  className="flex-1 px-4 py-2.5 bg-runway-orange hover:bg-runway-orange-light disabled:opacity-60 text-white rounded-lg text-sm font-medium transition-colors"
                >
                  {isPending ? "Adding…" : "Add App"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
