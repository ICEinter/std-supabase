"use client";

import { useEffect, useState } from "react";
import { AlertTriangle, Loader2, Trash2, X } from "lucide-react";
import type { Student } from "@/services/studentService";

interface DeleteConfirmModalProps {
  student: Student | null;
  onClose: () => void;
  onConfirm: (student: Student) => Promise<void>;
}

function getInitial(name: string | null): string {
  const trimmed = name?.trim();
  if (!trimmed) return "?";
  return Array.from(trimmed)[0]?.toUpperCase() ?? "?";
}

export function DeleteConfirmModal({
  student,
  onClose,
  onConfirm,
}: DeleteConfirmModalProps) {
  const [isDeleting, setIsDeleting] = useState(false);
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    if (!student) return;
    setIsDeleting(false);
    setImgError(false);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !isDeleting) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [student, isDeleting, onClose]);

  if (!student) return null;

  const handleBackdropClick = (event: React.MouseEvent<HTMLDivElement>) => {
    if (event.target === event.currentTarget && !isDeleting) {
      onClose();
    }
  };

  const handleConfirm = async () => {
    setIsDeleting(true);
    try {
      await onConfirm(student);
    } finally {
      setIsDeleting(false);
    }
  };

  const displayName = student.sname?.trim() || "ไม่ระบุชื่อ";

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-end justify-center bg-slate-950/55 p-0 backdrop-blur-sm transition-opacity sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-confirm-modal-title"
      onClick={handleBackdropClick}
    >
      <div className="animate-modal-pop w-full max-w-md overflow-hidden rounded-t-3xl border border-slate-200/90 bg-white shadow-2xl sm:rounded-3xl">
        <div className="flex items-start justify-between bg-gradient-to-r from-rose-50/70 via-white to-white px-6 pt-6">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-100/80 text-rose-600 ring-1 ring-rose-200/70">
            <AlertTriangle className="h-6 w-6" />
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isDeleting}
            aria-label="ปิดหน้าต่าง"
            className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="px-6 pt-4 pb-6">
          <h2
            id="delete-confirm-modal-title"
            className="text-lg font-bold text-slate-900"
          >
            ยืนยันการลบข้อมูลนักเรียน
          </h2>

          {/* Student Preview Card */}
          <div className="mt-3.5 flex items-center gap-3.5 rounded-2xl border border-slate-200/80 bg-slate-50/90 px-4 py-3.5">
            {student.image && !imgError ? (
              <img
                src={student.image}
                alt={displayName}
                onError={() => setImgError(true)}
                className="h-12 w-12 shrink-0 rounded-full object-cover ring-2 ring-white shadow-sm"
              />
            ) : (
              <div
                aria-hidden="true"
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-blue-600 to-sky-500 text-sm font-semibold text-white shadow-sm"
              >
                {getInitial(student.sname)}
              </div>
            )}
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-slate-900">
                {displayName}
              </p>
              <span className="mt-1 inline-flex items-center whitespace-nowrap rounded-md bg-white px-2 py-0.5 font-mono text-xs font-semibold tracking-tight text-blue-800 tabular-nums ring-1 ring-blue-100">
                SID {student.sid}
              </span>
            </div>
          </div>

          <p className="mt-3.5 text-sm leading-6 text-slate-600">
            คุณต้องการลบข้อมูลของนักเรียนคนนี้ออกจากระบบใช่หรือไม่?
            เมื่อลบแล้วจะไม่สามารถกู้คืนได้
          </p>

          <div className="mt-6 flex flex-col-reverse gap-2.5 sm:flex-row sm:items-center sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              disabled={isDeleting}
              className="min-h-[44px] rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition-all hover:bg-slate-50 active:scale-[0.98] disabled:opacity-50"
            >
              ยกเลิก
            </button>
            <button
              type="button"
              onClick={handleConfirm}
              disabled={isDeleting}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-rose-600 to-red-600 px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-rose-500/25 transition-all hover:from-rose-700 hover:to-red-700 focus:outline-none focus:ring-2 focus:ring-rose-500/30 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isDeleting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Trash2 className="h-4 w-4" />
              )}
              {isDeleting ? "กำลังลบ..." : "ยืนยันการลบ"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
