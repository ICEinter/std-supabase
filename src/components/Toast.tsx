"use client";

import { useEffect } from "react";
import { AlertCircle, CheckCircle2, X } from "lucide-react";

export interface ToastMessage {
  id: number;
  type: "success" | "error";
  message: string;
}

interface ToastProps {
  toast: ToastMessage | null;
  onClose: () => void;
  duration?: number;
}

export function Toast({ toast, onClose, duration = 4000 }: ToastProps) {
  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => {
      onClose();
    }, duration);
    return () => window.clearTimeout(timer);
  }, [toast, duration, onClose]);

  if (!toast) return null;

  const isSuccess = toast.type === "success";

  return (
    <div
      className="no-print fixed bottom-4 left-4 right-4 z-50 sm:bottom-6 sm:left-auto sm:right-6 sm:w-full sm:max-w-sm animate-slide-up"
      role={isSuccess ? "status" : "alert"}
      aria-live={isSuccess ? "polite" : "assertive"}
    >
      <div
        className={`relative flex items-start gap-3 overflow-hidden rounded-2xl border bg-white/95 py-3.5 pl-5 pr-3.5 shadow-xl shadow-slate-900/10 backdrop-blur-md transition-all ${
          isSuccess
            ? "border-emerald-200/90 text-slate-900"
            : "border-rose-200/90 text-slate-900"
        }`}
      >
        {/* Left colored accent bar */}
        <span
          aria-hidden="true"
          className={`absolute inset-y-0 left-0 w-1.5 ${
            isSuccess
              ? "bg-gradient-to-b from-emerald-500 to-teal-500"
              : "bg-gradient-to-b from-rose-500 to-red-600"
          }`}
        />

        <div
          className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${
            isSuccess
              ? "bg-emerald-50 text-emerald-600 ring-1 ring-emerald-200/70"
              : "bg-rose-50 text-rose-600 ring-1 ring-rose-200/70"
          }`}
        >
          {isSuccess ? (
            <CheckCircle2 className="h-4 w-4" />
          ) : (
            <AlertCircle className="h-4 w-4" />
          )}
        </div>
        <p className="flex-1 pt-0.5 text-sm font-medium leading-5 text-slate-800">
          {toast.message}
        </p>
        <button
          type="button"
          onClick={onClose}
          aria-label="ปิดการแจ้งเตือน"
          className="-mr-0.5 -mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
