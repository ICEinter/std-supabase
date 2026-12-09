"use client";

import { useEffect, useState } from "react";
import {
  Calendar,
  Hash,
  Pencil,
  Phone,
  Printer,
  SearchX,
  Trash2,
  UserPlus,
  Users,
  X,
  ZoomIn,
} from "lucide-react";
import type { Student } from "@/services/studentService";

interface StudentTableProps {
  students: Student[];
  loading: boolean;
  hasSearchQuery: boolean;
  onEdit: (student: Student) => void;
  onDelete: (student: Student) => void;
  onPrint: (student: Student) => void;
  onAddNew: () => void;
  onClearSearch: () => void;
}

const AVATAR_STYLES = [
  "bg-gradient-to-br from-blue-600 to-sky-500 text-white",
  "bg-gradient-to-br from-sky-500 to-cyan-500 text-white",
  "bg-gradient-to-br from-indigo-600 to-blue-500 text-white",
  "bg-gradient-to-br from-emerald-500 to-teal-500 text-white",
  "bg-gradient-to-br from-blue-700 to-indigo-500 text-white",
  "bg-gradient-to-br from-cyan-600 to-blue-600 text-white",
];

function getAvatarStyle(sid: number): string {
  const index = Math.abs(sid) % AVATAR_STYLES.length;
  return AVATAR_STYLES[index] ?? AVATAR_STYLES[0];
}

function formatCreatedAt(value: string): string {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  try {
    return new Intl.DateTimeFormat("th-TH", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(date);
  } catch {
    return date.toLocaleString();
  }
}

function getInitial(name: string | null): string {
  const trimmed = name?.trim();
  if (!trimmed) return "?";
  return Array.from(trimmed)[0]?.toUpperCase() ?? "?";
}

function StudentAvatar({
  student,
  sizeClass,
  onPreview,
}: {
  student: Student;
  sizeClass: string;
  onPreview: (student: Student) => void;
}) {
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [student.image]);

  const displayName = student.sname?.trim() || `รหัส ${student.sid}`;

  if (student.image && !imgError) {
    return (
      <button
        type="button"
        onClick={() => onPreview(student)}
        aria-label={`ดูรูปภาพของ ${displayName}`}
        title="คลิกเพื่อดูรูปภาพขนาดใหญ่"
        className={`group/avatar relative shrink-0 overflow-hidden rounded-full ring-2 ring-white shadow-sm transition-all duration-150 hover:scale-105 hover:ring-sky-300 focus:outline-none focus:ring-2 focus:ring-sky-500 ${sizeClass}`}
      >
        <img
          src={student.image}
          alt={displayName}
          onError={() => setImgError(true)}
          className="h-full w-full object-cover"
        />
        <span
          aria-hidden="true"
          className="absolute inset-0 flex items-center justify-center bg-slate-900/0 text-white opacity-0 transition-all duration-150 group-hover/avatar:bg-slate-900/35 group-hover/avatar:opacity-100"
        >
          <ZoomIn className="h-4 w-4 drop-shadow" />
        </span>
      </button>
    );
  }

  return (
    <div
      aria-hidden="true"
      className={`flex shrink-0 items-center justify-center rounded-full font-semibold ring-2 ring-white shadow-sm ${sizeClass} ${getAvatarStyle(student.sid)}`}
    >
      {getInitial(student.sname)}
    </div>
  );
}

function ImageLightboxModal({
  student,
  onClose,
}: {
  student: Student | null;
  onClose: () => void;
}) {
  useEffect(() => {
    if (!student) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [student, onClose]);

  if (!student || !student.image) return null;

  const displayName = student.sname?.trim() || "ไม่ระบุชื่อ";

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={`รูปภาพของ ${displayName}`}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="animate-modal-pop relative w-full max-w-lg overflow-hidden rounded-3xl border border-slate-700/60 bg-slate-900 shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-800 px-5 py-3.5">
          <div className="min-w-0 pr-3">
            <p className="truncate text-sm font-semibold text-white">
              {displayName}
            </p>
            <p className="font-mono text-xs tabular-nums text-sky-300">
              SID {student.sid}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดหน้าต่างดูรูปภาพ"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-slate-400 transition-colors hover:bg-slate-800 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="flex items-center justify-center bg-slate-950 p-4">
          <img
            src={student.image}
            alt={displayName}
            className="max-h-[70vh] max-w-full rounded-2xl object-contain"
          />
        </div>
      </div>
    </div>
  );
}

function LoadingSkeleton() {
  return (
    <div className="space-y-4">
      {/* Desktop skeleton */}
      <div className="hidden overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm lg:block">
        <div className="grid grid-cols-12 gap-4 border-b border-sky-100 bg-gradient-to-r from-sky-50/90 via-blue-50/40 to-slate-50/80 px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
          <div className="col-span-2">รหัส (SID)</div>
          <div className="col-span-4">ชื่อ-นามสกุล</div>
          <div className="col-span-2">เบอร์โทรศัพท์</div>
          <div className="col-span-2">วันที่เพิ่มข้อมูล</div>
          <div className="col-span-2 text-right">จัดการ</div>
        </div>
        <div className="divide-y divide-slate-100">
          {Array.from({ length: 5 }).map((_, index) => (
            <div
              key={index}
              className="grid grid-cols-12 items-center gap-4 px-6 py-4 animate-pulse"
            >
              <div className="col-span-2">
                <div className="h-7 w-28 rounded-lg bg-slate-200/80" />
              </div>
              <div className="col-span-4 flex items-center gap-3.5">
                <div className="h-11 w-11 shrink-0 rounded-full bg-slate-200/80" />
                <div className="h-4 w-44 rounded bg-slate-200/80" />
              </div>
              <div className="col-span-2">
                <div className="h-7 w-32 rounded-full bg-slate-200/80" />
              </div>
              <div className="col-span-2">
                <div className="h-4 w-32 rounded bg-slate-200/80" />
              </div>
              <div className="col-span-2 flex justify-end gap-2">
                <div className="h-9 w-16 rounded-xl bg-slate-200/80" />
                <div className="h-9 w-14 rounded-xl bg-slate-200/80" />
                <div className="h-9 w-9 rounded-xl bg-slate-200/80" />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Mobile & Tablet skeleton */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:hidden">
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className="space-y-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm animate-pulse"
          >
            <div className="flex items-center gap-3.5">
              <div className="h-12 w-12 shrink-0 rounded-full bg-slate-200/80" />
              <div className="flex-1 space-y-2">
                <div className="h-4 w-36 rounded bg-slate-200/80" />
                <div className="h-5 w-24 rounded-md bg-slate-200/80" />
              </div>
            </div>
            <div className="space-y-2 rounded-xl bg-slate-50 p-3">
              <div className="h-3.5 w-32 rounded bg-slate-200/80" />
              <div className="h-3.5 w-44 rounded bg-slate-200/80" />
            </div>
            <div className="grid grid-cols-3 gap-2">
              <div className="h-11 rounded-xl bg-slate-200/80" />
              <div className="h-11 rounded-xl bg-slate-200/80" />
              <div className="h-11 rounded-xl bg-slate-200/80" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function StudentTable({
  students,
  loading,
  hasSearchQuery,
  onEdit,
  onDelete,
  onPrint,
  onAddNew,
  onClearSearch,
}: StudentTableProps) {
  const [previewStudent, setPreviewStudent] = useState<Student | null>(null);

  if (loading) {
    return <LoadingSkeleton />;
  }

  if (students.length === 0) {
    return (
      <div className="animate-fade-in flex flex-col items-center justify-center rounded-2xl border border-dashed border-sky-200 bg-white/95 px-6 py-16 text-center shadow-sm">
        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-50 to-sky-100 text-blue-600 ring-1 ring-sky-200/70">
          {hasSearchQuery ? (
            <SearchX className="h-8 w-8" />
          ) : (
            <Users className="h-8 w-8" />
          )}
        </div>
        <h3 className="text-lg font-bold text-slate-900">
          {hasSearchQuery
            ? "ไม่พบข้อมูลนักเรียนที่ตรงกับตัวกรอง"
            : "ยังไม่มีข้อมูลนักเรียนในระบบ"}
        </h3>
        <p className="mt-2 max-w-md text-sm leading-6 text-slate-500">
          {hasSearchQuery
            ? "ลองเปลี่ยนคำค้นหาหรือตัวกรองรูปภาพ หรือล้างตัวกรองทั้งหมดเพื่อดูรายชื่อนักเรียนทั้งหมด"
            : "เริ่มต้นเพิ่มรายชื่อนักเรียนคนแรกเข้าสู่ระบบทะเบียนวิทยาลัยเทคนิคระยองได้ทันที"}
        </p>
        <div className="mt-6">
          {hasSearchQuery ? (
            <button
              type="button"
              onClick={onClearSearch}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition-all hover:border-sky-300 hover:bg-sky-50 hover:text-blue-700 active:scale-[0.98]"
            >
              ล้างคำค้นหาและตัวกรอง
            </button>
          ) : (
            <button
              type="button"
              onClick={onAddNew}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-700 via-blue-600 to-sky-500 px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-blue-500/25 transition-all hover:from-blue-800 hover:via-blue-700 hover:to-sky-600 active:scale-[0.98]"
            >
              <UserPlus className="h-4 w-4" />
              เพิ่มนักเรียนคนแรก
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="animate-fade-in">
      {/* Desktop Table (lg+) */}
      <div className="hidden overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm lg:block">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-sky-100/90 bg-gradient-to-r from-sky-50/90 via-blue-50/40 to-slate-50/80 text-xs font-semibold uppercase tracking-wider text-slate-600">
                <th scope="col" className="px-6 py-4">
                  รหัส (SID)
                </th>
                <th scope="col" className="px-6 py-4">
                  ชื่อ-นามสกุล
                </th>
                <th scope="col" className="px-6 py-4">
                  เบอร์โทรศัพท์
                </th>
                <th scope="col" className="px-6 py-4">
                  วันที่เพิ่มข้อมูล
                </th>
                <th scope="col" className="px-6 py-4 text-right">
                  จัดการ
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {students.map((student) => (
                <tr
                  key={student.sid}
                  className="group transition-colors duration-150 hover:bg-sky-50/70"
                >
                  <td className="whitespace-nowrap px-6 py-4">
                    <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-lg bg-blue-50/70 px-2.5 py-1 font-mono text-xs font-semibold tracking-tight text-blue-900 tabular-nums ring-1 ring-blue-100 transition-colors group-hover:bg-white group-hover:ring-sky-200">
                      <Hash className="h-3 w-3 shrink-0 text-blue-400" />
                      {student.sid}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3.5">
                      <StudentAvatar
                        student={student}
                        sizeClass="h-11 w-11 text-sm"
                        onPreview={setPreviewStudent}
                      />
                      <span className="font-semibold text-slate-900">
                        {student.sname?.trim() || (
                          <span className="font-normal italic text-slate-400">
                            ไม่ระบุชื่อ
                          </span>
                        )}
                      </span>
                    </div>
                  </td>
                  <td className="whitespace-nowrap px-6 py-4 text-slate-600">
                    {student.phone?.trim() ? (
                      <a
                        href={`tel:${student.phone.replace(/\s+/g, "")}`}
                        className="inline-flex items-center gap-1.5 rounded-full bg-slate-50 px-3 py-1 font-mono text-xs font-medium tabular-nums text-slate-700 ring-1 ring-slate-200/80 transition-colors hover:bg-sky-50 hover:text-blue-700 hover:ring-sky-200"
                      >
                        <Phone className="h-3.5 w-3.5 text-sky-500" />
                        {student.phone}
                      </a>
                    ) : (
                      <span className="text-slate-400">-</span>
                    )}
                  </td>
                  <td className="whitespace-nowrap px-6 py-4 text-slate-500">
                    <span className="inline-flex items-center gap-1.5 text-xs xl:text-sm">
                      <Calendar className="h-3.5 w-3.5 text-slate-400" />
                      {formatCreatedAt(student.created_at)}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-6 py-4 text-right">
                    <div className="inline-flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => onEdit(student)}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-sm transition-all hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 focus:outline-none focus:ring-2 focus:ring-sky-500/30 active:scale-[0.98]"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        แก้ไข
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete(student)}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-white px-3.5 py-2 text-xs font-semibold text-rose-600 shadow-sm transition-all hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700 focus:outline-none focus:ring-2 focus:ring-rose-500/30 active:scale-[0.98]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        ลบ
                      </button>
                      <button
                        type="button"
                        onClick={() => onPrint(student)}
                        title="พิมพ์บัตรนักเรียน"
                        aria-label="พิมพ์บัตรนักเรียน"
                        className="inline-flex items-center justify-center rounded-xl border border-sky-200 bg-sky-50/70 p-2 text-sky-700 shadow-sm transition-all hover:border-sky-300 hover:bg-sky-100 hover:text-blue-800 focus:outline-none focus:ring-2 focus:ring-sky-500/30 active:scale-[0.98]"
                      >
                        <Printer className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile & Tablet Responsive Cards (< lg) */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:hidden">
        {students.map((student) => (
          <article
            key={student.sid}
            className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition-all duration-150 hover:border-sky-200 hover:shadow-md"
          >
            <div>
              <div className="flex items-start gap-3.5">
                <StudentAvatar
                  student={student}
                  sizeClass="h-12 w-12 text-base"
                  onPreview={setPreviewStudent}
                />
                <div className="min-w-0 flex-1">
                  <h3 className="truncate text-base font-bold text-slate-900">
                    {student.sname?.trim() || (
                      <span className="font-normal italic text-slate-400">
                        ไม่ระบุชื่อ
                      </span>
                    )}
                  </h3>
                  <span className="mt-1 inline-flex items-center gap-1 whitespace-nowrap rounded-md bg-blue-50/80 px-2 py-0.5 font-mono text-xs font-semibold tracking-tight text-blue-800 tabular-nums ring-1 ring-blue-100">
                    <Hash className="h-3 w-3 shrink-0 text-blue-400" />
                    {student.sid}
                  </span>
                </div>
              </div>

              <div className="mt-4 space-y-2 rounded-xl bg-slate-50/90 px-3.5 py-3 text-xs text-slate-600 ring-1 ring-slate-100">
                <div className="flex items-center gap-2">
                  <Phone className="h-4 w-4 shrink-0 text-sky-500" />
                  {student.phone?.trim() ? (
                    <a
                      href={`tel:${student.phone.replace(/\s+/g, "")}`}
                      className="font-mono text-sm font-medium tabular-nums text-slate-800 underline-offset-2 hover:text-blue-700 hover:underline"
                    >
                      {student.phone}
                    </a>
                  ) : (
                    <span className="text-slate-400">ไม่มีเบอร์โทรศัพท์</span>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 shrink-0 text-slate-400" />
                  <span>เพิ่มเมื่อ {formatCreatedAt(student.created_at)}</span>
                </div>
              </div>
            </div>

            {/* Balanced 3-button action bar: Edit, Delete, Print (immediately after Delete) */}
            <div className="mt-4 grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => onEdit(student)}
                className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 py-2.5 text-xs font-semibold text-slate-700 transition-all hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 active:scale-[0.98]"
              >
                <Pencil className="h-4 w-4 shrink-0" />
                <span>แก้ไข</span>
              </button>
              <button
                type="button"
                onClick={() => onDelete(student)}
                className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-rose-200 bg-white px-2.5 py-2.5 text-xs font-semibold text-rose-600 transition-all hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700 active:scale-[0.98]"
              >
                <Trash2 className="h-4 w-4 shrink-0" />
                <span>ลบ</span>
              </button>
              <button
                type="button"
                onClick={() => onPrint(student)}
                title="พิมพ์บัตรนักเรียน"
                aria-label="พิมพ์บัตรนักเรียน"
                className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-sky-200 bg-sky-50/80 px-2.5 py-2.5 text-xs font-semibold text-sky-700 transition-all hover:border-sky-300 hover:bg-sky-100 hover:text-blue-800 active:scale-[0.98]"
              >
                <Printer className="h-4 w-4 shrink-0" />
                <span>พิมพ์บัตร</span>
              </button>
            </div>
          </article>
        ))}
      </div>

      {/* Photo Preview Lightbox */}
      <ImageLightboxModal
        student={previewStudent}
        onClose={() => setPreviewStudent(null)}
      />
    </div>
  );
}
