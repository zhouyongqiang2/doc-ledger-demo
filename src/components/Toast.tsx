import { useEffect, type ReactNode } from "react";
import { cx } from "../lib/format";

export interface ToastState {
  id: number;
  message: string;
  tone: "success" | "error" | "info";
}

const TONE: Record<ToastState["tone"], { bar: string; icon: ReactNode }> = {
  success: {
    bar: "bg-emerald-500",
    icon: (
      <svg viewBox="0 0 20 20" className="h-4 w-4 text-emerald-600" fill="none" stroke="currentColor" strokeWidth={2.2}>
        <path d="m4.5 10.5 3.5 3.5 7.5-8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  error: {
    bar: "bg-rose-500",
    icon: (
      <svg viewBox="0 0 20 20" className="h-4 w-4 text-rose-600" fill="none" stroke="currentColor" strokeWidth={2.2}>
        <path d="M10 5.5v5.5m0 3.2v.3" strokeLinecap="round" />
        <circle cx="10" cy="10" r="7" />
      </svg>
    ),
  },
  info: {
    bar: "bg-blue-500",
    icon: (
      <svg viewBox="0 0 20 20" className="h-4 w-4 text-blue-600" fill="none" stroke="currentColor" strokeWidth={2.2}>
        <path d="M10 9v5.5M10 6v.3" strokeLinecap="round" />
        <circle cx="10" cy="10" r="7" />
      </svg>
    ),
  },
};

export default function Toast({
  toast,
  onClose,
}: {
  toast: ToastState | null;
  onClose: () => void;
}) {
  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(onClose, 2600);
    return () => window.clearTimeout(timer);
  }, [toast, onClose]);

  if (!toast) return null;
  const tone = TONE[toast.tone];

  return (
    <div className="fixed left-1/2 -translate-x-1/2 bottom-6 z-50 px-4 w-full max-w-sm pointer-events-none">
      <div className="animate-in-up pointer-events-auto flex items-center gap-2.5 overflow-hidden rounded-xl border border-[var(--color-ink-100)] bg-white shadow-xl shadow-slate-900/10">
        <span className={cx("self-stretch w-1", tone.bar)} />
        <span className="py-3 pr-4 flex items-center gap-2 text-sm text-[var(--color-ink-900)]">
          {tone.icon}
          {toast.message}
        </span>
      </div>
    </div>
  );
}
