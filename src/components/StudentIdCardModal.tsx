"use client";

import { useEffect, useState } from "react";
import { CreditCard, Printer, User, X } from "lucide-react";
import type { Student } from "@/services/studentService";

interface StudentIdCardModalProps {
  student: Student | null;
  onClose: () => void;
}

function formatThaiPhone(phone: string | null): string {
  const trimmed = phone?.trim();
  if (!trimmed) return "-";
  const digits = trimmed.replace(/\D/g, "");
  if (digits.length === 10 && digits.startsWith("0")) {
    return `${digits.slice(0, 3)}-${digits.slice(3, 6)}-${digits.slice(6)}`;
  }
  if (digits.length === 9 && digits.startsWith("0")) {
    return `${digits.slice(0, 2)}-${digits.slice(2, 5)}-${digits.slice(5)}`;
  }
  return trimmed;
}

function TechnicalCollegeEmblem({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      {/* Outer technical gear teeth */}
      <path
        d="M28.5 4h7l1.4 5.5a22.5 22.5 0 0 1 5.1 2.1l4.9-2.9 5 5-2.9 4.9c.9 1.6 1.6 3.3 2.1 5.1L56.5 25v7l-5.5 1.4a22.5 22.5 0 0 1-2.1 5.1l2.9 4.9-5 5-4.9-2.9a22.5 22.5 0 0 1-5.1 2.1L35.5 53h-7l-1.4-5.5a22.5 22.5 0 0 1-5.1-2.1l-4.9 2.9-5-5 2.9-4.9a22.5 22.5 0 0 1-2.1-5.1L7.5 32v-7l5.5-1.4a22.5 22.5 0 0 1 2.1-5.1l-2.9-4.9 5-5 4.9 2.9a22.5 22.5 0 0 1 5.1-2.1L28.5 4Z"
        stroke="white"
        strokeWidth="3"
        strokeLinejoin="round"
        fill="white"
        fillOpacity="0.12"
      />
      {/* Inner ring */}
      <circle
        cx="32"
        cy="28.5"
        r="16.5"
        fill="#0d52bc"
        stroke="white"
        strokeWidth="2.4"
      />
      {/* Open book */}
      <path
        d="M20.5 34.5c3.2-1.8 7.4-1.8 11.5.5 4.1-2.3 8.3-2.3 11.5-.5V25c-3.2-1.8-7.4-1.8-11.5.5-4.1-2.3-8.3-2.3-11.5-.5v9.5Z"
        stroke="white"
        strokeWidth="2"
        strokeLinejoin="round"
        fill="white"
        fillOpacity="0.15"
      />
      <path d="M32 25.5v9.5" stroke="white" strokeWidth="1.8" />
      {/* Subtle circuit / torch stem above book */}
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

function CardWatermarkSvg() {
  return (
    <svg
      viewBox="0 0 360 170"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
      preserveAspectRatio="none"
    >
      {/* Flowing light-blue wave lines */}
      <path
        d="M120 168C185 152 245 102 365 62"
        stroke="#bfdbfe"
        strokeWidth="1.2"
        strokeOpacity="0.7"
      />
      <path
        d="M145 170C205 150 262 108 365 74"
        stroke="#bae6fd"
        strokeWidth="1.1"
        strokeOpacity="0.65"
      />
      <path
        d="M170 172C225 152 278 116 365 88"
        stroke="#cbd5e1"
        strokeWidth="1"
        strokeOpacity="0.5"
      />
      <path
        d="M195 174C246 154 294 126 365 102"
        stroke="#bae6fd"
        strokeWidth="1"
        strokeOpacity="0.55"
      />
      {/* Subtle circuit geometry bottom-right */}
      <path
        d="M250 168L278 140H320L336 124H360"
        stroke="#bfdbfe"
        strokeWidth="1.2"
        strokeOpacity="0.65"
      />
      <path
        d="M286 168L308 146H342L356 132"
        stroke="#93c5fd"
        strokeWidth="1.1"
        strokeOpacity="0.5"
      />
      <circle cx="278" cy="140" r="2.2" fill="#93c5fd" fillOpacity="0.6" />
      <circle cx="320" cy="140" r="2" fill="#7dd3fc" fillOpacity="0.6" />
      <circle cx="308" cy="146" r="2" fill="#93c5fd" fillOpacity="0.55" />
    </svg>
  );
}

export function StudentIdCardModal({
  student,
  onClose,
}: StudentIdCardModalProps) {
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [student?.image, student?.sid]);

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

  if (!student) return null;

  const displayName = student.sname?.trim() || "-";
  const formattedPhone = formatThaiPhone(student.phone);

  const handleBackdropClick = (event: React.MouseEvent<HTMLDivElement>) => {
    if (event.target === event.currentTarget) {
      onClose();
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div
      className="student-id-card-print-root fixed inset-0 z-50 flex items-end justify-center bg-slate-900/60 p-0 backdrop-blur-sm sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="student-id-card-modal-title"
      onClick={handleBackdropClick}
    >
      <div className="w-full max-w-xl overflow-hidden rounded-t-3xl border border-slate-200 bg-white shadow-2xl sm:rounded-2xl print:w-auto print:max-w-none print:rounded-none print:border-0 print:bg-transparent print:shadow-none">
        {/* Modal Header (hidden in print) */}
        <div className="no-print flex items-center justify-between border-b border-slate-100 bg-gradient-to-r from-sky-50/80 via-white to-white px-5 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-sky-500 text-white shadow-sm">
              <CreditCard className="h-5 w-5" />
            </div>
            <div>
              <h2
                id="student-id-card-modal-title"
                className="text-base font-bold text-slate-900"
              >
                บัตรประจำตัวนักเรียน
              </h2>
              <p className="text-xs text-slate-500">
                ตัวอย่างก่อนพิมพ์ขนาดมาตรฐานบัตร ATM
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดหน้าต่าง"
            className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Card Preview Container */}
        <div className="flex flex-col items-center justify-center bg-slate-100/80 px-4 py-6 sm:px-6 sm:py-8 print:block print:bg-transparent print:p-0">
          {/* ATM-size Landscape Student ID Card (85.6mm x 53.98mm) */}
          <div
            className="student-id-card-print-card relative flex aspect-[85.6/53.98] w-full max-w-[460px] flex-col overflow-hidden rounded-2xl bg-white shadow-xl ring-1 ring-slate-900/10 print:rounded-none print:ring-0"
            style={{
              WebkitPrintColorAdjust: "exact",
              printColorAdjust: "exact",
            }}
          >
            {/* Top Royal-Blue to Sky-Blue Header Bar */}
            <div
              className="relative z-10 flex h-[28.5%] shrink-0 items-center gap-2.5 px-4 sm:gap-3 sm:px-5 print:h-[15.4mm] print:gap-[2.5mm] print:px-[4mm]"
              style={{
                background:
                  "linear-gradient(90deg, #0b4db8 0%, #1d78d8 52%, #1aa6cf 100%)",
              }}
            >
              <TechnicalCollegeEmblem className="h-9 w-9 shrink-0 sm:h-11 sm:w-11 print:h-[10.5mm] print:w-[10.5mm]" />
              <div className="min-w-0">
                <p className="truncate text-base font-bold leading-tight tracking-tight text-white sm:text-xl print:text-[12.5pt] print:leading-[1.15]">
                  วิทยาลัยเทคนิคระยอง
                </p>
                <p className="mt-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-sky-100 sm:text-xs print:mt-[0.3mm] print:text-[6.5pt]">
                  STUDENT ID CARD
                </p>
              </div>
            </div>

            {/* Pure White Card Body with Subtle Wave/Circuit Watermark */}
            <div className="relative flex flex-1 items-center gap-3.5 overflow-hidden bg-white px-4 py-3 sm:gap-5 sm:px-5 sm:py-4 print:gap-[4.2mm] print:px-[4.2mm] print:py-[3mm]">
              <CardWatermarkSvg />

              {/* Left: Portrait Photo Frame */}
              <div className="relative z-10 h-full max-h-[146px] w-[29%] shrink-0 overflow-hidden rounded-xl border-2 border-sky-200 bg-gradient-to-b from-sky-50 to-slate-100 shadow-sm print:h-[29.5mm] print:max-h-none print:w-[23mm] print:rounded-[2.2mm] print:border-[0.45mm] print:border-sky-200 print:shadow-none">
                {student.image && !imgError ? (
                  <img
                    src={student.image}
                    alt={displayName}
                    onError={() => setImgError(true)}
                    className="h-full w-full object-cover object-top"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-b from-sky-50 to-blue-100/80 text-sky-500">
                    <User className="h-10 w-10 sm:h-12 sm:w-12 print:h-[9mm] print:w-[9mm]" />
                  </div>
                )}
              </div>

              {/* Right: Student Details */}
              <div className="relative z-10 flex min-w-0 flex-1 flex-col justify-center gap-1.5 sm:gap-2.5 print:gap-[1.8mm]">
                <div>
                  <p className="text-[10px] font-medium leading-tight text-slate-500 sm:text-xs print:text-[6.2pt] print:leading-tight">
                    รหัสนักเรียน
                  </p>
                  <p className="font-mono text-sm font-bold leading-snug tracking-tight text-[#0f2447] tabular-nums sm:text-lg print:text-[10.5pt] print:leading-[1.2]">
                    {student.sid}
                  </p>
                </div>

                <div>
                  <p className="text-[10px] font-medium leading-tight text-slate-500 sm:text-xs print:text-[6.2pt] print:leading-tight">
                    ชื่อ-นามสกุล
                  </p>
                  <p className="line-clamp-2 text-sm font-bold leading-snug text-[#0f2447] sm:text-base print:text-[9.5pt] print:leading-[1.2]">
                    {displayName}
                  </p>
                </div>

                <div>
                  <p className="text-[10px] font-medium leading-tight text-slate-500 sm:text-xs print:text-[6.2pt] print:leading-tight">
                    เบอร์โทรศัพท์
                  </p>
                  <p className="font-mono text-sm font-bold leading-snug text-[#0f2447] tabular-nums sm:text-base print:text-[9.5pt] print:leading-[1.2]">
                    {formattedPhone}
                  </p>
                </div>
              </div>
            </div>

            {/* Bottom Royal-Blue to Sky-Blue Accent Stripe */}
            <div
              className="relative z-10 h-2 w-full shrink-0 sm:h-2.5 print:h-[2.2mm]"
              style={{
                background:
                  "linear-gradient(90deg, #0b4db8 0%, #1d78d8 52%, #1aa6cf 100%)",
              }}
            />
          </div>

          {/* Standard Size Note (hidden in print) */}
          <p className="no-print mt-4 text-center text-xs font-medium text-slate-500">
            ขนาดมาตรฐานบัตร ATM (85.6 × 53.98 มม.)
          </p>
        </div>

        {/* Modal Footer Actions (hidden in print) */}
        <div className="no-print flex flex-col-reverse gap-2.5 border-t border-slate-100 bg-white px-5 py-4 sm:flex-row sm:items-center sm:justify-end sm:px-6">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition-all hover:bg-slate-50 active:scale-[0.98]"
          >
            ปิด
          </button>
          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-sky-500 px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-blue-500/25 transition-all hover:from-blue-700 hover:to-sky-600 focus:outline-none focus:ring-2 focus:ring-blue-500/30 active:scale-[0.98]"
          >
            <Printer className="h-4 w-4" />
            พิมพ์บัตรนักเรียน
          </button>
        </div>
      </div>
    </div>
  );
}
