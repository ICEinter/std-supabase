"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { User } from "@supabase/supabase-js";
import {
  AlertCircle,
  ArrowUpDown,
  Camera,
  Loader2,
  LogOut,
  Mail,
  RefreshCw,
  Search,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import {
  getCurrentUser,
  getUserDisplayInfo,
  onAuthStateChange,
  signOut,
} from "@/services/authService";
import {
  createStudent,
  deleteStudent,
  deleteStudentImage,
  getStudents,
  updateStudent,
  uploadStudentImage,
  type Student,
} from "@/services/studentService";
import { AuthGate } from "@/components/AuthGate";
import { StudentTable } from "@/components/StudentTable";
import {
  StudentFormModal,
  type StudentFormValues,
} from "@/components/StudentFormModal";
import { DeleteConfirmModal } from "@/components/DeleteConfirmModal";
import { StudentIdCardModal } from "@/components/StudentIdCardModal";
import { Toast, type ToastMessage } from "@/components/Toast";

type SortOption = "sid-asc" | "sid-desc" | "created-desc" | "created-asc";
type PhotoFilter = "all" | "with-photo" | "without-photo";

function CollegeHeroEmblem({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M28.5 4h7l1.4 5.5a22.5 22.5 0 0 1 5.1 2.1l4.9-2.9 5 5-2.9 4.9c.9 1.6 1.6 3.3 2.1 5.1L56.5 25v7l-5.5 1.4a22.5 22.5 0 0 1-2.1 5.1l2.9 4.9-5 5-4.9-2.9a22.5 22.5 0 0 1-5.1 2.1L35.5 53h-7l-1.4-5.5a22.5 22.5 0 0 1-5.1-2.1l-4.9 2.9-5-5 2.9-4.9a22.5 22.5 0 0 1-2.1-5.1L7.5 32v-7l5.5-1.4a22.5 22.5 0 0 1 2.1-5.1l-2.9-4.9 5-5 4.9 2.9a22.5 22.5 0 0 1 5.1-2.1L28.5 4Z"
        stroke="white"
        strokeWidth="3"
        strokeLinejoin="round"
        fill="white"
        fillOpacity="0.14"
      />
      <circle
        cx="32"
        cy="28.5"
        r="16.5"
        fill="#1e40af"
        fillOpacity="0.55"
        stroke="white"
        strokeWidth="2.4"
      />
      <path
        d="M20.5 34.5c3.2-1.8 7.4-1.8 11.5.5 4.1-2.3 8.3-2.3 11.5-.5V25c-3.2-1.8-7.4-1.8-11.5.5-4.1-2.3-8.3-2.3-11.5-.5v9.5Z"
        stroke="white"
        strokeWidth="2"
        strokeLinejoin="round"
        fill="white"
        fillOpacity="0.18"
      />
      <path d="M32 25.5v9.5" stroke="white" strokeWidth="1.8" />
      <path
        d="M32 23.5v-7.5M32 19.5l-4-2.5M32 19.5l4-2.5"
        stroke="white"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <circle cx="32" cy="15" r="1.6" fill="white" />
      <circle cx="27.5" cy="16.8" r="1.3" fill="white" />
      <circle cx="36.5" cy="16.8" r="1.3" fill="white" />
    </svg>
  );
}

export default function HomePage() {
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [signingOut, setSigningOut] = useState(false);

  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [photoFilter, setPhotoFilter] = useState<PhotoFilter>("all");
  const [sortBy, setSortBy] = useState<SortOption>("sid-asc");

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [deletingStudent, setDeletingStudent] = useState<Student | null>(null);
  const [printingStudent, setPrintingStudent] = useState<Student | null>(null);

  const [toast, setToast] = useState<ToastMessage | null>(null);

  const showToast = useCallback((type: "success" | "error", message: string) => {
    setToast({ id: Date.now(), type, message });
  }, []);

  const clearToast = useCallback(() => {
    setToast(null);
  }, []);

  const fetchStudents = useCallback(async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    setError(null);

    try {
      const data = await getStudents();
      setStudents(data);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "ไม่สามารถโหลดข้อมูลนักเรียนได้ กรุณาลองใหม่อีกครั้ง";
      setError(message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    void getCurrentUser()
      .then((currentUser) => {
        if (!active) return;
        setUser(currentUser);
      })
      .catch(() => {
        if (!active) return;
        setUser(null);
      })
      .finally(() => {
        if (!active) return;
        setAuthLoading(false);
      });

    const unsubscribe = onAuthStateChange((nextUser) => {
      if (!active) return;
      setUser(nextUser);
      setAuthLoading(false);
      if (!nextUser) {
        setStudents([]);
        setError(null);
        setIsFormOpen(false);
        setEditingStudent(null);
        setDeletingStudent(null);
        setPrintingStudent(null);
      }
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (authLoading || !user) return;
    void fetchStudents(false);
  }, [authLoading, user, fetchStudents]);

  const handleSignOut = async () => {
    setSigningOut(true);
    try {
      await signOut();
      setStudents([]);
      setError(null);
      setIsFormOpen(false);
      setEditingStudent(null);
      setDeletingStudent(null);
      setPrintingStudent(null);
      setUser(null);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "ไม่สามารถออกจากระบบได้ กรุณาลองใหม่อีกครั้ง";
      showToast("error", message);
    } finally {
      setSigningOut(false);
    }
  };

  const studentsWithPhotoCount = useMemo(
    () => students.filter((s) => Boolean(s.image?.trim())).length,
    [students]
  );

  const photoCoveragePercent = useMemo(() => {
    if (students.length === 0) return 0;
    return Math.round((studentsWithPhotoCount / students.length) * 100);
  }, [students.length, studentsWithPhotoCount]);

  const filteredAndSortedStudents = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const filtered = students.filter((student) => {
      if (photoFilter === "with-photo" && !student.image?.trim()) {
        return false;
      }
      if (photoFilter === "without-photo" && Boolean(student.image?.trim())) {
        return false;
      }
      if (!query) return true;
      const nameMatch = (student.sname ?? "").toLowerCase().includes(query);
      const phoneMatch = (student.phone ?? "").toLowerCase().includes(query);
      const sidMatch = String(student.sid).includes(query);
      return nameMatch || phoneMatch || sidMatch;
    });

    return [...filtered].sort((a, b) => {
      switch (sortBy) {
        case "sid-asc":
          return a.sid - b.sid;
        case "sid-desc":
          return b.sid - a.sid;
        case "created-desc":
          return (
            new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
          );
        case "created-asc":
          return (
            new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
          );
        default:
          return a.sid - b.sid;
      }
    });
  }, [students, searchQuery, photoFilter, sortBy]);

  const handleOpenCreate = () => {
    setEditingStudent(null);
    setIsFormOpen(true);
  };

  const handleOpenEdit = (student: Student) => {
    setEditingStudent(student);
    setIsFormOpen(true);
  };

  const handleCloseForm = () => {
    setIsFormOpen(false);
    setEditingStudent(null);
  };

  const handleFormSubmit = async (values: StudentFormValues) => {
    try {
      if (editingStudent) {
        const oldImageUrl = editingStudent.image;
        let newlyUploadedUrl: string | null = null;

        try {
          let imagePayload: string | null | undefined;
          if (values.imageFile) {
            newlyUploadedUrl = await uploadStudentImage(
              values.imageFile,
              editingStudent.sid
            );
            imagePayload = newlyUploadedUrl;
          } else if (values.removeImage) {
            imagePayload = null;
          }

          const updated = await updateStudent(editingStudent.sid, {
            sname: values.sname,
            phone: values.phone,
            ...(imagePayload !== undefined ? { image: imagePayload } : {}),
          });

          if ((newlyUploadedUrl || values.removeImage) && oldImageUrl) {
            void deleteStudentImage(oldImageUrl);
          }

          setStudents((prev) =>
            prev.map((item) => (item.sid === updated.sid ? updated : item))
          );
          handleCloseForm();
          showToast(
            "success",
            `อัปเดตข้อมูล "${updated.sname ?? updated.sid}" เรียบร้อยแล้ว`
          );
        } catch (err) {
          if (newlyUploadedUrl) {
            void deleteStudentImage(newlyUploadedUrl);
          }
          throw err;
        }
      } else {
        let uploadedUrl: string | null = null;
        try {
          if (values.imageFile) {
            uploadedUrl = await uploadStudentImage(
              values.imageFile,
              values.sid
            );
          }
          const created = await createStudent({
            sid: values.sid,
            sname: values.sname,
            phone: values.phone,
            image: uploadedUrl,
          });
          setStudents((prev) => [...prev, created]);
          handleCloseForm();
          showToast(
            "success",
            `เพิ่มนักเรียน "${created.sname ?? created.sid}" เรียบร้อยแล้ว`
          );
        } catch (err) {
          if (uploadedUrl) {
            void deleteStudentImage(uploadedUrl);
          }
          throw err;
        }
      }
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "เกิดข้อผิดพลาดในการบันทึกข้อมูล กรุณาลองใหม่อีกครั้ง";
      showToast("error", message);
      throw err;
    }
  };

  const handleConfirmDelete = async (student: Student) => {
    try {
      await deleteStudent(student.sid, student.image);
      setStudents((prev) => prev.filter((item) => item.sid !== student.sid));
      setDeletingStudent(null);
      showToast(
        "success",
        `ลบข้อมูล "${student.sname?.trim() || `#${student.sid}`}" เรียบร้อยแล้ว`
      );
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "ไม่สามารถลบข้อมูลนักเรียนได้ กรุณาลองใหม่อีกครั้ง";
      showToast("error", message);
    }
  };

  const hasSearchQuery = searchQuery.trim().length > 0;
  const hasActiveFilter = hasSearchQuery || photoFilter !== "all";

  const handleClearFilters = () => {
    setSearchQuery("");
    setPhotoFilter("all");
  };

  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center px-4">
        <div className="flex flex-col items-center gap-4 rounded-3xl border border-slate-200/80 bg-white/95 px-8 py-9 text-center shadow-lg backdrop-blur-sm">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-700 via-blue-600 to-sky-500 p-2.5 text-white shadow-md shadow-blue-500/25">
            <CollegeHeroEmblem className="h-full w-full" />
          </div>
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-700">
            <Loader2 className="h-4 w-4 animate-spin text-blue-600" />
            <span>กำลังตรวจสอบสิทธิ์การเข้าใช้งาน...</span>
          </div>
        </div>
      </div>
    );
  }

  if (!user) {
    return <AuthGate onAuthSuccess={setUser} />;
  }

  const userInfo = getUserDisplayInfo(user);

  return (
    <>
      <div className="no-print min-h-screen text-slate-900">
        <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
          {/* Royal-Blue to Sky-Blue Hero Header Banner */}
          <header className="relative mb-6 overflow-hidden rounded-3xl bg-gradient-to-r from-blue-800 via-blue-600 to-sky-500 text-white shadow-xl shadow-blue-900/15">
            {/* Decorative subtle geometric / grid SVG overlay */}
            <svg
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full opacity-20"
              xmlns="http://www.w3.org/2000/svg"
            >
              <defs>
                <pattern
                  id="hero-grid-pattern"
                  width="32"
                  height="32"
                  patternUnits="userSpaceOnUse"
                >
                  <path
                    d="M 32 0 L 0 0 0 32"
                    fill="none"
                    stroke="white"
                    strokeWidth="0.8"
                    strokeOpacity="0.45"
                  />
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill="url(#hero-grid-pattern)" />
              <circle cx="92%" cy="18%" r="140" fill="white" fillOpacity="0.12" />
              <circle cx="78%" cy="110%" r="120" fill="#bae6fd" fillOpacity="0.16" />
            </svg>

            <div className="relative z-10 flex flex-col gap-5 p-5 sm:p-7">
              {/* Top User Account Bar */}
              <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-white/15 pb-3.5">
                <div className="inline-flex max-w-full items-center gap-2.5 rounded-full bg-white/15 py-1 pl-1.5 pr-3.5 text-xs text-white ring-1 ring-white/25 backdrop-blur-md">
                  {userInfo.avatarUrl ? (
                    <img
                      src={userInfo.avatarUrl}
                      alt={userInfo.displayName}
                      className="h-7 w-7 shrink-0 rounded-full object-cover ring-1 ring-white/40"
                    />
                  ) : (
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/20 text-sky-100">
                      <Mail className="h-3.5 w-3.5" />
                    </span>
                  )}
                  <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-0.5">
                    <span className="truncate font-semibold text-white">
                      {userInfo.displayName}
                    </span>
                    {userInfo.username &&
                      userInfo.username !== userInfo.displayName && (
                        <span className="truncate text-sky-100/90">
                          @{userInfo.username}
                        </span>
                      )}
                    {userInfo.email && (
                      <span className="hidden truncate text-sky-100/80 sm:inline">
                        ({userInfo.email})
                      </span>
                    )}
                    <span className="rounded-full bg-white/20 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white">
                      {userInfo.provider === "github" ? "GitHub" : "Email"}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => void handleSignOut()}
                  disabled={signingOut}
                  className="inline-flex min-h-[34px] items-center gap-1.5 rounded-full bg-white/15 px-3.5 py-1 text-xs font-semibold text-white ring-1 ring-white/25 backdrop-blur-md transition-all hover:bg-rose-500/80 hover:ring-rose-300/60 focus:outline-none focus:ring-2 focus:ring-white/60 active:scale-[0.98] disabled:opacity-60"
                >
                  {signingOut ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <LogOut className="h-3.5 w-3.5" />
                  )}
                  <span>{signingOut ? "กำลังออก..." : "ออกจากระบบ"}</span>
                </button>
              </div>

              <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex items-start gap-4">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white/15 p-2 shadow-lg shadow-blue-950/15 ring-1 ring-white/25 backdrop-blur-md sm:h-16 sm:w-16">
                  <CollegeHeroEmblem className="h-full w-full" />
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h1 className="text-xl font-bold tracking-tight text-white sm:text-2xl lg:text-[26px]">
                      ระบบจัดการข้อมูลนักเรียน
                    </h1>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-white ring-1 ring-white/25 backdrop-blur-md">
                      <Users className="h-3.5 w-3.5 text-sky-200" />
                      {loading ? "กำลังโหลด..." : `ทั้งหมด ${students.length} คน`}
                    </span>
                  </div>
                  <p className="mt-1.5 text-sm text-sky-100/95">
                    วิทยาลัยเทคนิคระยอง • ระบบทะเบียนและออกบัตรประจำตัวนักเรียน
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5 sm:flex sm:items-center lg:shrink-0">
                <button
                  type="button"
                  onClick={() => void fetchStudents(true)}
                  disabled={loading || refreshing}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-white/15 px-4 py-2.5 text-sm font-semibold text-white ring-1 ring-white/25 backdrop-blur-md transition-all hover:bg-white/25 focus:outline-none focus:ring-2 focus:ring-white/50 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <RefreshCw
                    className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`}
                  />
                  <span>รีเฟรช</span>
                </button>
                <button
                  type="button"
                  onClick={handleOpenCreate}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-bold text-blue-700 shadow-lg shadow-blue-950/20 transition-all hover:bg-sky-50 focus:outline-none focus:ring-2 focus:ring-white/70 active:scale-[0.98]"
                >
                  <UserPlus className="h-4 w-4" />
                  <span>+ เพิ่มนักเรียน</span>
                </button>
              </div>
              </div>
            </div>
          </header>

          {/* 3-Column Responsive KPI Summary Cards */}
          <section
            aria-label="สรุปข้อมูลนักเรียน"
            className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3"
          >
            {/* Total Students */}
            <div className="flex items-center gap-4 rounded-2xl border border-slate-200/80 bg-white/95 p-4 shadow-sm backdrop-blur-sm transition-shadow hover:shadow-md sm:p-5">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 ring-1 ring-blue-100">
                <Users className="h-6 w-6" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-medium text-slate-500">
                  นักเรียนทั้งหมด
                </p>
                <p className="mt-0.5 text-2xl font-bold tracking-tight text-slate-900 tabular-nums">
                  {loading ? "—" : students.length}
                  <span className="ml-1.5 text-xs font-medium text-slate-400">
                    คน
                  </span>
                </p>
              </div>
            </div>

            {/* Students with Photo + Progress Bar */}
            <div className="flex items-center gap-4 rounded-2xl border border-slate-200/80 bg-white/95 p-4 shadow-sm backdrop-blur-sm transition-shadow hover:shadow-md sm:p-5">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 ring-1 ring-emerald-100">
                <Camera className="h-6 w-6" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline justify-between gap-2">
                  <p className="text-xs font-medium text-slate-500">
                    มีรูปประจำตัวแล้ว
                  </p>
                  {!loading && (
                    <span className="font-mono text-xs font-semibold tabular-nums text-emerald-600">
                      {photoCoveragePercent}%
                    </span>
                  )}
                </div>
                <p className="mt-0.5 text-2xl font-bold tracking-tight text-slate-900 tabular-nums">
                  {loading ? "—" : studentsWithPhotoCount}
                  <span className="ml-1.5 text-xs font-medium text-slate-400">
                    คน
                  </span>
                </p>
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-400 transition-all duration-500"
                    style={{ width: `${loading ? 0 : photoCoveragePercent}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Filtered Count */}
            <div className="flex items-center gap-4 rounded-2xl border border-slate-200/80 bg-white/95 p-4 shadow-sm backdrop-blur-sm transition-shadow hover:shadow-md sm:p-5">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-sky-50 text-sky-600 ring-1 ring-sky-100">
                <Search className="h-6 w-6" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-medium text-slate-500">
                  ผลการค้นหาปัจจุบัน
                </p>
                <p className="mt-0.5 text-2xl font-bold tracking-tight text-slate-900 tabular-nums">
                  {loading ? "—" : filteredAndSortedStudents.length}
                  <span className="ml-1.5 text-xs font-medium text-slate-400">
                    คน
                  </span>
                </p>
              </div>
            </div>
          </section>

          {/* Refined Search, Quick Photo Filter Pills & Sort Toolbar */}
          <section
            aria-label="ค้นหา กรอง และเรียงลำดับข้อมูล"
            className="mb-5 flex flex-col gap-3 rounded-2xl border border-slate-200/80 bg-white/95 p-4 shadow-sm backdrop-blur-sm"
          >
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              {/* Search input */}
              <div className="relative flex-1 lg:max-w-md">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="ค้นหาด้วยชื่อ เบอร์โทรศัพท์ หรือรหัสนักเรียน..."
                  aria-label="ค้นหานักเรียนด้วยชื่อหรือเบอร์โทรศัพท์"
                  className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-slate-50/80 py-2.5 pl-10 pr-10 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-sky-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-sky-500/25"
                />
                {hasSearchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    aria-label="ล้างคำค้นหา"
                    className="absolute right-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-200/70 hover:text-slate-700"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>

              {/* Quick filter pills + Sort selector */}
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between lg:justify-end">
                {/* Filter Pills */}
                <div
                  role="group"
                  aria-label="กรองตามสถานะรูปภาพ"
                  className="inline-flex rounded-xl bg-slate-100/90 p-1 ring-1 ring-slate-200/60"
                >
                  {(
                    [
                      { key: "all", label: "ทั้งหมด" },
                      { key: "with-photo", label: "มีรูปภาพ" },
                      { key: "without-photo", label: "ยังไม่มีรูป" },
                    ] as const
                  ).map((pill) => {
                    const active = photoFilter === pill.key;
                    return (
                      <button
                        key={pill.key}
                        type="button"
                        onClick={() => setPhotoFilter(pill.key)}
                        aria-pressed={active}
                        className={`min-h-[36px] flex-1 whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold transition-all sm:flex-none ${
                          active
                            ? "bg-blue-600 text-white shadow-sm"
                            : "text-slate-600 hover:text-slate-900"
                        }`}
                      >
                        {pill.label}
                      </button>
                    );
                  })}
                </div>

                {/* Sort Selector */}
                <div className="relative flex w-full items-center sm:w-auto">
                  <ArrowUpDown className="pointer-events-none absolute left-3.5 h-4 w-4 text-slate-400" />
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as SortOption)}
                    aria-label="เรียงลำดับข้อมูล"
                    className="min-h-[44px] w-full cursor-pointer rounded-xl border border-slate-200 bg-slate-50/80 py-2.5 pl-10 pr-8 text-sm font-medium text-slate-700 transition-colors focus:border-sky-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-sky-500/25 sm:w-auto"
                  >
                    <option value="sid-asc">รหัสนักเรียน (น้อย → มาก)</option>
                    <option value="sid-desc">รหัสนักเรียน (มาก → น้อย)</option>
                    <option value="created-desc">วันที่เพิ่ม (ใหม่ → เก่า)</option>
                    <option value="created-asc">วันที่เพิ่ม (เก่า → ใหม่)</option>
                  </select>
                </div>
              </div>
            </div>
          </section>

          {/* Error Alert */}
          {error && (
            <div
              role="alert"
              className="mb-6 flex flex-col gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-rose-900 shadow-sm sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex items-start gap-3">
                <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
                <div>
                  <h2 className="text-sm font-bold">
                    เกิดข้อผิดพลาดในการโหลดข้อมูล
                  </h2>
                  <p className="mt-0.5 text-sm text-rose-700">{error}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => void fetchStudents(false)}
                className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition-all hover:bg-rose-700 active:scale-[0.98]"
              >
                <RefreshCw className="h-4 w-4" />
                ลองใหม่อีกครั้ง
              </button>
            </div>
          )}

          {/* Main Table / Cards */}
          <main>
            <StudentTable
              students={filteredAndSortedStudents}
              loading={loading}
              hasSearchQuery={hasActiveFilter}
              onEdit={handleOpenEdit}
              onDelete={(student) => setDeletingStudent(student)}
              onPrint={setPrintingStudent}
              onAddNew={handleOpenCreate}
              onClearSearch={handleClearFilters}
            />
          </main>
        </div>

        {/* Create / Edit Modal */}
        <StudentFormModal
          isOpen={isFormOpen}
          student={editingStudent}
          onClose={handleCloseForm}
          onSubmit={handleFormSubmit}
        />

        {/* Delete Confirmation Modal */}
        <DeleteConfirmModal
          student={deletingStudent}
          onClose={() => setDeletingStudent(null)}
          onConfirm={handleConfirmDelete}
        />

        {/* Floating Toast */}
        <Toast toast={toast} onClose={clearToast} />
      </div>

      {/* ATM-Size Student ID Card Print Modal (kept outside .no-print) */}
      <StudentIdCardModal
        student={printingStudent}
        onClose={() => setPrintingStudent(null)}
      />
    </>
  );
}
