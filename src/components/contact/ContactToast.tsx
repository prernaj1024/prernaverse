"use client";

import { useEffect } from "react";

export function ContactToast({
  open,
  message,
  actionLabel,
  onAction,
  onClose,
  durationMs = 5000,
}: {
  open: boolean;
  message: string;
  actionLabel: string;
  onAction: () => void;
  onClose: () => void;
  durationMs?: number;
}) {
  useEffect(() => {
    if (!open) return;
    const id = window.setTimeout(onClose, durationMs);
    return () => window.clearTimeout(id);
  }, [open, durationMs, onClose]);

  if (!open) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="contact-toast pointer-events-auto fixed top-20 left-1/2 z-50 flex w-[min(28rem,calc(100vw-2rem))] -translate-x-1/2 items-center gap-4 rounded-2xl border border-line bg-paper/95 px-5 py-3.5 shadow-[0_16px_48px_rgba(0,0,0,0.14)] backdrop-blur-md"
    >
      <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-full border border-line bg-ivory">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/avatar/toast-thumb.svg" alt="" className="h-full w-full object-cover" />
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2.5">
          <span
            aria-hidden
            className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-plum text-xs font-semibold leading-none text-paper"
          >
            ✓
          </span>
          <p className="text-base font-medium leading-snug text-ink">{message}</p>
        </div>
        <button
          type="button"
          onClick={onAction}
          className="mt-2 text-sm font-medium text-plum transition-colors hover:text-plum-deep"
        >
          {actionLabel}
        </button>
      </div>
      <button
        type="button"
        onClick={onClose}
        className="shrink-0 self-start rounded-md px-1.5 py-0.5 text-base leading-none text-muted transition-colors hover:text-ink"
        aria-label="Dismiss"
      >
        ×
      </button>
    </div>
  );
}
