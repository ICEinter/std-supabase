"use client";

import { useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  Camera,
  CheckCircle2,
  Hash,
  Loader2,
  Lock,
  Pencil,
  Phone,
  Trash2,
  Upload,
  User,
  UserPlus,
  X,
} from "lucide-react";
import {
  compressImageToFile,
  MAX_IMAGE_SIZE_KB,
} from "@/lib/imageUtils";
import type { Student } from "@/services/studentService";

export interface StudentFormValues {
  sid: number;
  sname: string;
  phone: string | null;
  imageFile: File | null;
  removeImage: boolean;
}

interface StudentFormModalProps {
  isOpen: boolean;
  student: Student | null;
  onClose: () => void;
  onSubmit: (values: StudentFormValues) => Promise<void>;
}

interface FormErrors {
  sid?: string;
  sname?: string;
  phone?: string;
}

const SID_PATTERN = /^[1-9][0-9]{10}$/;
const PHONE_ALLOWED_CHARS = /^[0-9+\-\s()]+$/;

function validateForm(
  sid: string,
  sname: string,
  phone: string,
  isEditMode: boolean
): FormErrors {
  const errors: FormErrors = {};
  const trimmedSid = sid.trim();
  const trimmedName = sname.trim();
  const trimmedPhone = phone.trim();

  if (!isEditMode && !SID_PATTERN.test(trimmedSid)) {
    errors.sid = "กรุณากรอกรหัสนักเรียนเป็นตัวเลข 11 หลัก เช่น 69319010001";
  }

  if (!trimmedName) {
    errors.sname = "กรุณากรอกชื่อ-นามสกุลนักเรียน";
  } else if (trimmedName.length > 120) {
    errors.sname = "ชื่อ-นามสกุลต้องไม่เกิน 120 ตัวอักษร";
  }

  if (trimmedPhone) {
    const digitsOnly = trimmedPhone.replace(/\D/g, "");
    if (!PHONE_ALLOWED_CHARS.test(trimmedPhone)) {
      errors.phone =
        "เบอร์โทรศัพท์ใช้ได้เฉพาะตัวเลขและเครื่องหมาย + - ( ) เท่านั้น";
    } else if (digitsOnly.length < 8 || digitsOnly.length > 15) {
      errors.phone = "กรุณากรอกเบอร์โทรศัพท์ 8–15 หลัก (เช่น 081-234-5678)";
    }
  }

  return errors;
}

export function StudentFormModal({
  isOpen,
  student,
  onClose,
  onSubmit,
}: StudentFormModalProps) {
  const isEditMode = student !== null;
  const [sid, setSid] = useState("");
  const [sname, setSname] = useState("");
  const [phone, setPhone] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [blobPreviewUrl, setBlobPreviewUrl] = useState<string | null>(null);
  const [removeImage, setRemoveImage] = useState(false);
  const [imageSizeKb, setImageSizeKb] = useState<number | null>(null);
  const [imageDimensions, setImageDimensions] = useState<{
    width: number;
    height: number;
  } | null>(null);
  const [isCompressing, setIsCompressing] = useState(false);
  const [imageError, setImageError] = useState<string | null>(null);
  const [previewLoadError, setPreviewLoadError] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const sidInputRef = useRef<HTMLInputElement>(null);
  const nameInputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const blobPreviewUrlRef = useRef<string | null>(null);

  const revokeBlobPreview = () => {
    if (blobPreviewUrlRef.current) {
      URL.revokeObjectURL(blobPreviewUrlRef.current);
      blobPreviewUrlRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      revokeBlobPreview();
    };
  }, []);

  useEffect(() => {
    if (!isOpen) {
      revokeBlobPreview();
      setBlobPreviewUrl(null);
      return;
    }
    revokeBlobPreview();
    setSid(student ? String(student.sid) : "");
    setSname(student?.sname ?? "");
    setPhone(student?.phone ?? "");
    setImageFile(null);
    setBlobPreviewUrl(null);
    setRemoveImage(false);
    setImageSizeKb(null);
    setImageDimensions(null);
    setIsCompressing(false);
    setImageError(null);
    setPreviewLoadError(false);
    setErrors({});
    setSubmitError(null);
    setIsSubmitting(false);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }

    const focusTimer = window.setTimeout(() => {
      if (student) {
        nameInputRef.current?.focus();
      } else {
        sidInputRef.current?.focus();
      }
    }, 50);
    return () => window.clearTimeout(focusTimer);
  }, [isOpen, student]);

  const isBusy = isSubmitting || isCompressing;

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !isBusy) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, isBusy, onClose]);

  if (!isOpen) return null;

  const existingImageUrl = !removeImage ? (student?.image ?? null) : null;
  const activePreviewUrl = blobPreviewUrl ?? existingImageUrl;

  const handleBackdropClick = (event: React.MouseEvent<HTMLDivElement>) => {
    if (event.target === event.currentTarget && !isBusy) {
      onClose();
    }
  };

  const handleFileChange = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setImageError(null);
    setIsCompressing(true);

    try {
      const result = await compressImageToFile(file);
      revokeBlobPreview();
      blobPreviewUrlRef.current = result.previewUrl;
      setBlobPreviewUrl(result.previewUrl);
      setImageFile(result.file);
      setRemoveImage(false);
      setImageSizeKb(Math.max(1, Math.round(result.sizeBytes / 1024)));
      setImageDimensions({ width: result.width, height: result.height });
      setPreviewLoadError(false);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "ไม่สามารถประมวลผลรูปภาพได้ กรุณาลองเลือกไฟล์อื่น";
      setImageError(message);
    } finally {
      setIsCompressing(false);
      event.target.value = "";
    }
  };

  const handleRemoveImage = () => {
    revokeBlobPreview();
    setBlobPreviewUrl(null);
    setImageFile(null);
    setRemoveImage(Boolean(student?.image));
    setImageSizeKb(null);
    setImageDimensions(null);
    setImageError(null);
    setPreviewLoadError(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isCompressing) return;

    const validationErrors = validateForm(sid, sname, phone, isEditMode);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});
    setSubmitError(null);
    setIsSubmitting(true);

    try {
      const trimmedSid = sid.trim();
      const trimmedName = sname.trim();
      const trimmedPhone = phone.trim();
      await onSubmit({
        sid: isEditMode ? student.sid : Number(trimmedSid),
        sname: trimmedName,
        phone: trimmedPhone ? trimmedPhone : null,
        imageFile,
        removeImage,
      });
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "เกิดข้อผิดพลาดในการบันทึกข้อมูล กรุณาลองใหม่อีกครั้ง";
      setSubmitError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-end justify-center bg-slate-950/55 p-0 backdrop-blur-sm transition-opacity sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="student-form-modal-title"
      onClick={handleBackdropClick}
    >
      <div className="animate-modal-pop flex max-h-[92vh] w-full max-w-md flex-col overflow-hidden rounded-t-3xl border border-slate-200/90 bg-white shadow-2xl sm:rounded-3xl">
        {/* Header */}
        <div className="flex shrink-0 items-center justify-between border-b border-slate-100 bg-gradient-to-r from-sky-50/90 via-blue-50/40 to-white px-6 py-5">
          <div className="flex items-center gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-700 via-blue-600 to-sky-500 text-white shadow-md shadow-blue-500/25">
              {isEditMode ? (
                <Pencil className="h-5 w-5" />
              ) : (
                <UserPlus className="h-5 w-5" />
              )}
            </div>
            <div>
              <h2
                id="student-form-modal-title"
                className="text-base font-bold text-slate-900"
              >
                {isEditMode ? "แก้ไขข้อมูลนักเรียน" : "เพิ่มนักเรียนใหม่"}
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                {isEditMode ? (
                  <span>
                    แก้ไขข้อมูลของรหัส{" "}
                    <span className="font-mono font-semibold tabular-nums text-blue-700">
                      {student.sid}
                    </span>
                  </span>
                ) : (
                  "กรอกรหัสนักเรียน 11 หลัก ชื่อ-นามสกุล และรูปภาพ"
                )}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isBusy}
            aria-label="ปิดหน้าต่าง"
            className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Form */}
        <form
          onSubmit={handleSubmit}
          noValidate
          className="space-y-5 overflow-y-auto p-6"
        >
          {submitError && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-3 text-sm text-rose-700"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
              <span>{submitError}</span>
            </div>
          )}

          {/* Photo Upload Section (Supabase Storage + Auto-Compress <= 800 KB) */}
          <div>
            <span className="mb-2 block text-sm font-semibold text-slate-700">
              รูปภาพนักเรียน{" "}
              <span className="text-xs font-normal text-slate-400">
                (ไม่บังคับ)
              </span>
            </span>
            <div className="flex items-center gap-4 rounded-2xl border border-sky-100 bg-gradient-to-br from-sky-50/60 to-slate-50/80 p-3.5">
              <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-full border-2 border-white bg-sky-50 shadow-sm ring-1 ring-sky-200/80">
                {isCompressing ? (
                  <div className="flex h-full w-full items-center justify-center bg-sky-50 text-blue-600">
                    <Loader2 className="h-6 w-6 animate-spin" />
                  </div>
                ) : activePreviewUrl && !previewLoadError ? (
                  <img
                    src={activePreviewUrl}
                    alt="ตัวอย่างรูปภาพนักเรียน"
                    onError={() => setPreviewLoadError(true)}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-sky-400">
                    <Camera className="h-6 w-6" />
                  </div>
                )}
              </div>

              <div className="min-w-0 flex-1 space-y-2">
                <input
                  ref={fileInputRef}
                  id="student-image"
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  disabled={isBusy}
                  className="hidden"
                />
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isBusy}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 shadow-sm transition-all hover:border-sky-300 hover:bg-sky-50 hover:text-blue-700 active:scale-[0.98] disabled:opacity-50"
                  >
                    <Upload className="h-3.5 w-3.5" />
                    {activePreviewUrl ? "เปลี่ยนรูปภาพ" : "เลือกรูปภาพ"}
                  </button>
                  {activePreviewUrl && !isCompressing && (
                    <button
                      type="button"
                      onClick={handleRemoveImage}
                      disabled={isBusy}
                      className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-rose-200 bg-white px-3 py-1.5 text-xs font-semibold text-rose-600 transition-all hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700 active:scale-[0.98] disabled:opacity-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      ลบรูป
                    </button>
                  )}
                </div>

                {isCompressing ? (
                  <p className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-600">
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    กำลังย่อขนาดรูปภาพ...
                  </p>
                ) : activePreviewUrl && imageSizeKb !== null ? (
                  <p className="inline-flex flex-wrap items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700 ring-1 ring-emerald-200/70">
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                    <span>
                      ขนาดไฟล์: {imageSizeKb} KB (ไม่เกิน {MAX_IMAGE_SIZE_KB}{" "}
                      KB)
                      {imageDimensions
                        ? ` · ${imageDimensions.width}×${imageDimensions.height}`
                        : ""}
                    </span>
                  </p>
                ) : (
                  <p className="text-xs text-slate-500">
                    ระบบจะย่อขนาดรูปภาพให้อัตโนมัติไม่เกิน {MAX_IMAGE_SIZE_KB}{" "}
                    KB
                  </p>
                )}
              </div>
            </div>
            {imageError && (
              <p className="mt-1.5 text-xs font-medium text-rose-600">
                {imageError}
              </p>
            )}
          </div>

          {/* Student ID */}
          <div>
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <label
                htmlFor="student-sid"
                className="block text-sm font-semibold text-slate-700"
              >
                {isEditMode ? (
                  "รหัสนักเรียน"
                ) : (
                  <>
                    รหัสนักเรียน (11 หลัก){" "}
                    <span className="text-rose-500">*</span>
                  </>
                )}
              </label>
              {isEditMode ? (
                <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-500">
                  <Lock className="h-3 w-3" />
                  Primary Key
                </span>
              ) : (
                <span
                  className={`font-mono text-xs font-semibold tabular-nums ${
                    sid.length === 11 ? "text-emerald-600" : "text-slate-400"
                  }`}
                >
                  {sid.length}/11 หลัก
                </span>
              )}
            </div>
            <div className="relative">
              {isEditMode ? (
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              ) : (
                <Hash className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              )}
              <input
                ref={sidInputRef}
                id="student-sid"
                name="sid"
                type="text"
                inputMode="numeric"
                maxLength={isEditMode ? undefined : 11}
                autoComplete="off"
                value={sid}
                readOnly={isEditMode}
                disabled={isEditMode || isBusy}
                onChange={(e) => {
                  if (isEditMode) return;
                  const digitsOnly = e.target.value
                    .replace(/\D/g, "")
                    .slice(0, 11);
                  setSid(digitsOnly);
                  if (errors.sid) {
                    setErrors((prev) => ({ ...prev, sid: undefined }));
                  }
                  if (submitError) {
                    setSubmitError(null);
                  }
                }}
                placeholder="เช่น 69319010001"
                aria-invalid={Boolean(errors.sid)}
                aria-describedby={
                  errors.sid ? "student-sid-error" : "student-sid-hint"
                }
                className={`min-h-[44px] w-full rounded-xl border py-2.5 pl-10 pr-3.5 font-mono text-sm tabular-nums transition-colors focus:outline-none focus:ring-2 ${
                  isEditMode
                    ? "cursor-not-allowed border-slate-200 bg-slate-100 text-slate-600"
                    : errors.sid
                      ? "border-rose-300 bg-white text-slate-900 placeholder:font-sans placeholder:text-slate-400 focus:border-rose-500 focus:ring-rose-500/20 disabled:bg-slate-50 disabled:text-slate-500"
                      : "border-slate-300 bg-white text-slate-900 placeholder:font-sans placeholder:text-slate-400 focus:border-sky-500 focus:ring-sky-500/25 disabled:bg-slate-50 disabled:text-slate-500"
                }`}
              />
            </div>
            {isEditMode ? (
              <p id="student-sid-hint" className="mt-1.5 text-xs text-slate-500">
                รหัสนักเรียน (Primary Key) ไม่สามารถแก้ไขได้
              </p>
            ) : errors.sid ? (
              <p
                id="student-sid-error"
                className="mt-1.5 text-xs font-medium text-rose-600"
              >
                {errors.sid}
              </p>
            ) : (
              <p id="student-sid-hint" className="mt-1.5 text-xs text-slate-400">
                ระบุตัวเลข 11 หลักโดยไม่ขึ้นต้นด้วย 0 (เช่น 69319010001)
              </p>
            )}
          </div>

          {/* Student Name */}
          <div>
            <label
              htmlFor="student-sname"
              className="mb-1.5 block text-sm font-semibold text-slate-700"
            >
              ชื่อ-นามสกุล <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                ref={nameInputRef}
                id="student-sname"
                name="sname"
                type="text"
                autoComplete="name"
                value={sname}
                onChange={(e) => {
                  setSname(e.target.value);
                  if (errors.sname) {
                    setErrors((prev) => ({ ...prev, sname: undefined }));
                  }
                }}
                disabled={isBusy}
                placeholder="เช่น สมชาย ใจดี"
                aria-invalid={Boolean(errors.sname)}
                aria-describedby={
                  errors.sname ? "student-sname-error" : undefined
                }
                className={`min-h-[44px] w-full rounded-xl border bg-white py-2.5 pl-10 pr-3.5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:outline-none focus:ring-2 disabled:bg-slate-50 disabled:text-slate-500 ${
                  errors.sname
                    ? "border-rose-300 focus:border-rose-500 focus:ring-rose-500/20"
                    : "border-slate-300 focus:border-sky-500 focus:ring-sky-500/25"
                }`}
              />
            </div>
            {errors.sname && (
              <p
                id="student-sname-error"
                className="mt-1.5 text-xs font-medium text-rose-600"
              >
                {errors.sname}
              </p>
            )}
          </div>

          {/* Phone */}
          <div>
            <label
              htmlFor="student-phone"
              className="mb-1.5 block text-sm font-semibold text-slate-700"
            >
              เบอร์โทรศัพท์{" "}
              <span className="text-xs font-normal text-slate-400">
                (ไม่บังคับ)
              </span>
            </label>
            <div className="relative">
              <Phone className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="student-phone"
                name="phone"
                type="tel"
                autoComplete="tel"
                value={phone}
                onChange={(e) => {
                  setPhone(e.target.value);
                  if (errors.phone) {
                    setErrors((prev) => ({ ...prev, phone: undefined }));
                  }
                }}
                disabled={isBusy}
                placeholder="เช่น 081-234-5678"
                aria-invalid={Boolean(errors.phone)}
                aria-describedby={
                  errors.phone ? "student-phone-error" : undefined
                }
                className={`min-h-[44px] w-full rounded-xl border bg-white py-2.5 pl-10 pr-3.5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:outline-none focus:ring-2 disabled:bg-slate-50 disabled:text-slate-500 ${
                  errors.phone
                    ? "border-rose-300 focus:border-rose-500 focus:ring-rose-500/20"
                    : "border-slate-300 focus:border-sky-500 focus:ring-sky-500/25"
                }`}
              />
            </div>
            {errors.phone ? (
              <p
                id="student-phone-error"
                className="mt-1.5 text-xs font-medium text-rose-600"
              >
                {errors.phone}
              </p>
            ) : (
              <p className="mt-1.5 text-xs text-slate-400">
                สามารถเว้นว่างไว้ได้หากยังไม่มีเบอร์ติดต่อ
              </p>
            )}
          </div>

          {/* Actions */}
          <div className="flex flex-col-reverse gap-2.5 pt-2 sm:flex-row sm:items-center sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              disabled={isBusy}
              className="min-h-[44px] rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition-all hover:bg-slate-50 active:scale-[0.98] disabled:opacity-50"
            >
              ยกเลิก
            </button>
            <button
              type="submit"
              disabled={isBusy}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-700 via-blue-600 to-sky-500 px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-blue-500/25 transition-all hover:from-blue-800 hover:via-blue-700 hover:to-sky-600 focus:outline-none focus:ring-2 focus:ring-sky-500/30 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
              {isSubmitting
                ? "กำลังบันทึก..."
                : isEditMode
                  ? "บันทึกการแก้ไข"
                  : "เพิ่มนักเรียน"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
