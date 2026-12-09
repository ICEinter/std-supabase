"use client";

import { useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  LogIn,
  Mail,
  ShieldCheck,
  UserPlus,
} from "lucide-react";
import {
  signInWithEmail,
  signInWithGitHub,
  signUpWithEmail,
} from "@/services/authService";

type AuthMode = "signin" | "signup";

interface AuthGateProps {
  onAuthSuccess?: (user: User) => void;
}

interface FieldErrors {
  email?: string;
  password?: string;
  confirmPassword?: string;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function CollegeEmblem({ className }: { className?: string }) {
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
        stroke="#78350f"
        strokeWidth="3"
        strokeLinejoin="round"
        fill="#78350f"
        fillOpacity="0.14"
      />
      <circle
        cx="32"
        cy="28.5"
        r="16.5"
        fill="#fde68a"
        fillOpacity="0.55"
        stroke="#78350f"
        strokeWidth="2.4"
      />
      <path
        d="M20.5 34.5c3.2-1.8 7.4-1.8 11.5.5 4.1-2.3 8.3-2.3 11.5-.5V25c-3.2-1.8-7.4-1.8-11.5.5-4.1-2.3-8.3-2.3-11.5-.5v9.5Z"
        stroke="#78350f"
        strokeWidth="2"
        strokeLinejoin="round"
        fill="#78350f"
        fillOpacity="0.18"
      />
      <path d="M32 25.5v9.5" stroke="#78350f" strokeWidth="1.8" />
      <path
        d="M32 23.5v-7.5M32 19.5l-4-2.5M32 19.5l4-2.5"
        stroke="#78350f"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <circle cx="32" cy="15" r="1.6" fill="#78350f" />
      <circle cx="27.5" cy="16.8" r="1.3" fill="#78350f" />
      <circle cx="36.5" cy="16.8" r="1.3" fill="#78350f" />
    </svg>
  );
}

function GitHubIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z"
      />
    </svg>
  );
}

export function AuthGate({ onAuthSuccess }: AuthGateProps) {
  const [mode, setMode] = useState<AuthMode>("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [errors, setErrors] = useState<FieldErrors>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [githubLoading, setGithubLoading] = useState(false);

  const isBusy = submitting || githubLoading;

  // Reset the GitHub button if the user comes back (e.g. browser Back) from the OAuth page
  useEffect(() => {
    const reset = () => setGithubLoading(false);
    window.addEventListener("pageshow", reset);
    return () => window.removeEventListener("pageshow", reset);
  }, []);

  const handleGitHubSignIn = async () => {
    setErrors({});
    setServerError(null);
    setInfoMessage(null);
    setGithubLoading(true);
    try {
      await signInWithGitHub();
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "ไม่สามารถเชื่อมต่อ GitHub ได้ กรุณาตรวจสอบการตั้งค่า GitHub Provider ใน Supabase";
      setServerError(message);
      setGithubLoading(false);
    }
  };

  const handleSwitchMode = (nextMode: AuthMode) => {
    if (submitting || nextMode === mode) return;
    setMode(nextMode);
    setErrors({});
    setServerError(null);
    setInfoMessage(null);
    setConfirmPassword("");
  };

  const validate = (): FieldErrors => {
    const nextErrors: FieldErrors = {};
    const trimmedEmail = email.trim();

    if (!trimmedEmail || !EMAIL_PATTERN.test(trimmedEmail)) {
      nextErrors.email = "กรุณากรอกอีเมลให้ถูกต้อง (เช่น name@example.com)";
    }

    if (password.length < 6) {
      nextErrors.password = "รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร";
    }

    if (mode === "signup" && confirmPassword !== password) {
      nextErrors.confirmPassword = "รหัสผ่านทั้งสองช่องไม่ตรงกัน";
    }

    return nextErrors;
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});
    setServerError(null);
    setInfoMessage(null);
    setSubmitting(true);

    try {
      if (mode === "signin") {
        const signedInUser = await signInWithEmail(email, password);
        onAuthSuccess?.(signedInUser);
      } else {
        const result = await signUpWithEmail(email, password);
        if (result.needsEmailConfirmation) {
          setInfoMessage(
            "สมัครสมาชิกสำเร็จ! กรุณาตรวจสอบกล่องจดหมายอีเมลของคุณและกดลิงก์ยืนยันบัญชีก่อนเข้าสู่ระบบ"
          );
          setPassword("");
          setConfirmPassword("");
          setMode("signin");
        } else if (result.user) {
          onAuthSuccess?.(result.user);
        }
      }
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "เกิดข้อผิดพลาดในการยืนยันตัวตน กรุณาลองใหม่อีกครั้ง";
      setServerError(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-amber-50 via-white to-yellow-50 px-4 py-8 sm:px-6 lg:px-8">
      <div className="w-full max-w-md overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-2xl shadow-amber-900/10">
        {/* Top Yellow-and-White College Banner */}
        <div className="relative overflow-hidden bg-gradient-to-r from-amber-400 via-yellow-400 to-yellow-300 px-6 py-7 text-amber-950">
          <svg
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full opacity-20"
            xmlns="http://www.w3.org/2000/svg"
          >
            <circle cx="90%" cy="15%" r="90" fill="white" fillOpacity="0.16" />
            <circle
              cx="12%"
              cy="105%"
              r="75"
              fill="#fef08a"
              fillOpacity="0.18"
            />
          </svg>
          <div className="relative z-10 flex flex-col items-center text-center">
            <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-white/50 p-2 shadow-lg ring-1 ring-amber-700/20 backdrop-blur-md">
              <CollegeEmblem className="h-full w-full" />
            </div>
            <h1 className="text-xl font-bold tracking-tight">
              ระบบจัดการข้อมูลนักเรียน
            </h1>
            <p className="mt-1 text-xs font-medium text-amber-900 sm:text-sm">
              วิทยาลัยเทคนิคระยอง • เข้าสู่ระบบเพื่อใช้งาน
            </p>
          </div>
        </div>

        {/* Auth Form Body */}
        <div className="p-6 sm:p-7">
          {/* Mode Switch Tabs */}
          <div
            role="tablist"
            aria-label="เลือกประเภทการยืนยันตัวตน"
            className="mb-6 grid grid-cols-2 rounded-2xl bg-slate-100 p-1 ring-1 ring-slate-200/70"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === "signin"}
              onClick={() => handleSwitchMode("signin")}
              disabled={submitting}
              className={`min-h-[42px] rounded-xl text-sm font-semibold transition-all ${
                mode === "signin"
                  ? "bg-white text-amber-700 shadow-sm ring-1 ring-slate-200/80"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              เข้าสู่ระบบ
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === "signup"}
              onClick={() => handleSwitchMode("signup")}
              disabled={submitting}
              className={`min-h-[42px] rounded-xl text-sm font-semibold transition-all ${
                mode === "signup"
                  ? "bg-white text-amber-700 shadow-sm ring-1 ring-slate-200/80"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              สมัครสมาชิก
            </button>
          </div>

          {/* Info Alert (e.g., Email Confirmation Needed) */}
          {infoMessage && (
            <div
              role="status"
              className="mb-5 flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-3 text-sm text-emerald-800"
            >
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              <span>{infoMessage}</span>
            </div>
          )}

          {/* Error Alert */}
          {serverError && (
            <div
              role="alert"
              className="mb-5 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-3 text-sm text-rose-700"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
              <span>{serverError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            {/* Email */}
            <div>
              <label
                htmlFor="auth-email"
                className="mb-1.5 block text-sm font-semibold text-slate-700"
              >
                อีเมล <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="auth-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (errors.email) {
                      setErrors((prev) => ({ ...prev, email: undefined }));
                    }
                    if (serverError) setServerError(null);
                  }}
                  disabled={submitting}
                  placeholder="name@example.com"
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={errors.email ? "auth-email-error" : undefined}
                  className={`min-h-[44px] w-full rounded-xl border bg-white py-2.5 pl-10 pr-3.5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:outline-none focus:ring-2 disabled:bg-slate-50 disabled:text-slate-500 ${
                    errors.email
                      ? "border-rose-300 focus:border-rose-500 focus:ring-rose-500/20"
                      : "border-slate-300 focus:border-amber-500 focus:ring-amber-500/25"
                  }`}
                />
              </div>
              {errors.email && (
                <p
                  id="auth-email-error"
                  className="mt-1.5 text-xs font-medium text-rose-600"
                >
                  {errors.email}
                </p>
              )}
            </div>

            {/* Password */}
            <div>
              <label
                htmlFor="auth-password"
                className="mb-1.5 block text-sm font-semibold text-slate-700"
              >
                รหัสผ่าน <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="auth-password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete={
                    mode === "signin" ? "current-password" : "new-password"
                  }
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (errors.password) {
                      setErrors((prev) => ({ ...prev, password: undefined }));
                    }
                    if (serverError) setServerError(null);
                  }}
                  disabled={submitting}
                  placeholder="อย่างน้อย 6 ตัวอักษร"
                  aria-invalid={Boolean(errors.password)}
                  aria-describedby={
                    errors.password ? "auth-password-error" : undefined
                  }
                  className={`min-h-[44px] w-full rounded-xl border bg-white py-2.5 pl-10 pr-11 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:outline-none focus:ring-2 disabled:bg-slate-50 disabled:text-slate-500 ${
                    errors.password
                      ? "border-rose-300 focus:border-rose-500 focus:ring-rose-500/20"
                      : "border-slate-300 focus:border-amber-500 focus:ring-amber-500/25"
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  disabled={submitting}
                  aria-label={showPassword ? "ซ่อนรหัสผ่าน" : "แสดงรหัสผ่าน"}
                  className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
              {errors.password && (
                <p
                  id="auth-password-error"
                  className="mt-1.5 text-xs font-medium text-rose-600"
                >
                  {errors.password}
                </p>
              )}
            </div>

            {/* Confirm Password (Sign Up only) */}
            {mode === "signup" && (
              <div>
                <label
                  htmlFor="auth-confirm-password"
                  className="mb-1.5 block text-sm font-semibold text-slate-700"
                >
                  ยืนยันรหัสผ่าน <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="auth-confirm-password"
                    name="confirmPassword"
                    type={showConfirmPassword ? "text" : "password"}
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => {
                      setConfirmPassword(e.target.value);
                      if (errors.confirmPassword) {
                        setErrors((prev) => ({
                          ...prev,
                          confirmPassword: undefined,
                        }));
                      }
                      if (serverError) setServerError(null);
                    }}
                    disabled={submitting}
                    placeholder="กรอกรหัสผ่านอีกครั้ง"
                    aria-invalid={Boolean(errors.confirmPassword)}
                    aria-describedby={
                      errors.confirmPassword
                        ? "auth-confirm-password-error"
                        : undefined
                    }
                    className={`min-h-[44px] w-full rounded-xl border bg-white py-2.5 pl-10 pr-11 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:outline-none focus:ring-2 disabled:bg-slate-50 disabled:text-slate-500 ${
                      errors.confirmPassword
                        ? "border-rose-300 focus:border-rose-500 focus:ring-rose-500/20"
                        : "border-slate-300 focus:border-amber-500 focus:ring-amber-500/25"
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((prev) => !prev)}
                    disabled={submitting}
                    aria-label={
                      showConfirmPassword
                        ? "ซ่อนรหัสผ่านยืนยัน"
                        : "แสดงรหัสผ่านยืนยัน"
                    }
                    className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
                  >
                    {showConfirmPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
                {errors.confirmPassword && (
                  <p
                    id="auth-confirm-password-error"
                    className="mt-1.5 text-xs font-medium text-rose-600"
                  >
                    {errors.confirmPassword}
                  </p>
                )}
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isBusy}
              className="mt-2 inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 via-yellow-400 to-yellow-300 px-5 py-2.5 text-sm font-bold text-amber-950 shadow-md shadow-amber-500/30 transition-all hover:from-amber-600 hover:via-amber-500 hover:to-yellow-400 focus:outline-none focus:ring-2 focus:ring-amber-500/40 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>
                    {mode === "signin"
                      ? "กำลังเข้าสู่ระบบ..."
                      : "กำลังสมัครสมาชิก..."}
                  </span>
                </>
              ) : mode === "signin" ? (
                <>
                  <LogIn className="h-4 w-4" />
                  <span>เข้าสู่ระบบ</span>
                </>
              ) : (
                <>
                  <UserPlus className="h-4 w-4" />
                  <span>สมัครสมาชิก</span>
                </>
              )}
            </button>
          </form>

          {/* Divider */}
          <div className="my-5 flex items-center gap-3">
            <div className="h-px flex-1 bg-slate-200" />
            <span className="text-xs font-medium text-slate-400">หรือ</span>
            <div className="h-px flex-1 bg-slate-200" />
          </div>

          {/* GitHub OAuth Button */}
          <button
            type="button"
            onClick={() => void handleGitHubSignIn()}
            disabled={isBusy}
            className="inline-flex min-h-[46px] w-full items-center justify-center gap-2.5 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-900/30 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {githubLoading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>กำลังเชื่อมต่อ GitHub...</span>
              </>
            ) : (
              <>
                <GitHubIcon className="h-5 w-5" />
                <span>เข้าสู่ระบบด้วย GitHub</span>
              </>
            )}
          </button>

          {/* Security Footer Note */}
          <div className="mt-6 flex items-center justify-center gap-1.5 border-t border-slate-100 pt-4 text-xs text-slate-400">
            <ShieldCheck className="h-4 w-4 text-amber-500" />
            <span>ปกป้องข้อมูลด้วย Supabase Authentication &amp; RLS</span>
          </div>
        </div>
      </div>
    </div>
  );
}
