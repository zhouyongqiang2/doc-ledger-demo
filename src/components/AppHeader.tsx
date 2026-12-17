import { useEffect, useRef, useState } from "react";
import type { User } from "../types";

interface Props {
  currentUser: User;
  users: User[];
  onSwitchUser: (user: User) => void;
  onNavigateList: () => void;
}

export default function AppHeader({ currentUser, users, onSwitchUser, onNavigateList }: Props) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    function onClick(event: MouseEvent) {
      if (wrapRef.current && !wrapRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const initials = currentUser.name.slice(-2);

  return (
    <header className="sticky top-0 z-30 border-b border-[var(--color-ink-100)] bg-white/90 backdrop-blur-md">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={onNavigateList}
          className="flex items-center gap-3 min-w-0 text-left"
        >
          <span className="h-9 w-9 shrink-0 rounded-xl bg-[var(--color-brand-600)] text-white grid place-items-center shadow-sm shadow-brand-600/30">
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={1.9}>
              <path d="M7 3.75h7.5L19 8.25v12A1.75 1.75 0 0 1 17.25 22H7a1.75 1.75 0 0 1-1.75-1.75V5.5A1.75 1.75 0 0 1 7 3.75Z" strokeLinejoin="round" />
              <path d="M14 3.75v4.5h4.5M9 12.5h6M9 16.5h4.5" strokeLinecap="round" />
            </svg>
          </span>
          <span className="min-w-0">
            <span className="block text-[15px] font-semibold leading-tight text-[var(--color-ink-900)] truncate">
              文档台账管理
            </span>
            <span className="block text-xs text-[var(--color-ink-500)] leading-tight mt-0.5">
              团队文档统一记录与追踪
            </span>
          </span>
        </button>

        <div ref={wrapRef} className="relative shrink-0">
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="flex items-center gap-2.5 rounded-full border border-[var(--color-ink-100)] bg-white pl-1 pr-3 py-1 hover:border-[var(--color-brand-500)] hover:shadow-sm transition"
            aria-haspopup="listbox"
            aria-expanded={open}
          >
            <span className="h-7 w-7 rounded-full bg-[var(--color-brand-100)] text-[var(--color-brand-700)] grid place-items-center text-xs font-semibold">
              {initials}
            </span>
            <span className="hidden sm:block text-left leading-tight">
              <span className="block text-[13px] font-medium text-[var(--color-ink-900)]">
                {currentUser.name}
              </span>
              <span className="block text-[11px] text-[var(--color-ink-500)]">
                {currentUser.department}
              </span>
            </span>
            <svg
              viewBox="0 0 20 20"
              className={`h-3.5 w-3.5 text-[var(--color-ink-500)] transition ${open ? "rotate-180" : ""}`}
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path d="m5 7.5 5 5 5-5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>

          {open && (
            <div className="animate-fade absolute right-0 mt-2 w-64 rounded-xl border border-[var(--color-ink-100)] bg-white shadow-lg shadow-slate-900/5 p-1.5 z-40">
              <p className="px-2.5 pt-1.5 pb-2 text-[11px] font-medium text-[var(--color-ink-500)]">
                切换演示身份（用于验证编辑权限）
              </p>
              {users.map((user) => {
                const active = user.id === currentUser.id;
                return (
                  <button
                    key={user.id}
                    type="button"
                    onClick={() => {
                      onSwitchUser(user);
                      setOpen(false);
                    }}
                    className={`w-full flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-left transition ${
                      active ? "bg-[var(--color-brand-50)]" : "hover:bg-[var(--color-ink-50)]"
                    }`}
                  >
                    <span className="h-7 w-7 shrink-0 rounded-full bg-[var(--color-ink-100)] text-[var(--color-ink-700)] grid place-items-center text-[11px] font-semibold">
                      {user.name.slice(-2)}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-[13px] font-medium text-[var(--color-ink-900)]">
                        {user.name}
                        <span className="ml-1.5 text-[11px] font-normal text-[var(--color-ink-500)]">
                          {user.role}
                        </span>
                      </span>
                      <span className="block text-[11px] text-[var(--color-ink-500)]">
                        {user.department}
                      </span>
                    </span>
                    {active && (
                      <svg viewBox="0 0 20 20" className="h-4 w-4 text-[var(--color-brand-600)]" fill="none" stroke="currentColor" strokeWidth={2.2}>
                        <path d="m4.5 10.5 3.5 3.5 7.5-8" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
