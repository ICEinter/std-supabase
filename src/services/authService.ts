import type { AuthError, User } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase";

export interface SignUpResult {
  user: User | null;
  needsEmailConfirmation: boolean;
}

export interface UserDisplayInfo {
  displayName: string;
  username: string | null;
  avatarUrl: string | null;
  provider: string;
  email: string | null;
}

export function getUserDisplayInfo(user: User): UserDisplayInfo {
  const meta = (user.user_metadata ?? {}) as Record<string, unknown>;
  const appMeta = (user.app_metadata ?? {}) as Record<string, unknown>;

  const pickString = (...values: unknown[]): string | null => {
    for (const v of values) {
      if (typeof v === "string" && v.trim().length > 0) {
        return v.trim();
      }
    }
    return null;
  };

  const username = pickString(meta.user_name, meta.preferred_username);
  const fullName = pickString(meta.full_name, meta.name);
  const email = user.email?.trim() || null;
  const emailPrefix = email ? email.split("@")[0] : null;
  const displayName = fullName || username || emailPrefix || "ผู้ใช้งาน";
  const avatarUrl = pickString(meta.avatar_url, meta.picture);
  const provider =
    typeof appMeta.provider === "string" && appMeta.provider.trim().length > 0
      ? appMeta.provider.trim().toLowerCase()
      : "email";

  return {
    displayName,
    username,
    avatarUrl,
    provider,
    email,
  };
}

function mapAuthError(error: AuthError, fallbackMessage: string): Error {
  const msg = (error.message || "").toLowerCase();

  if (
    msg.includes("invalid login credentials") ||
    msg.includes("invalid_credentials")
  ) {
    return new Error("อีเมลหรือรหัสผ่านไม่ถูกต้อง");
  }

  if (msg.includes("email not confirmed")) {
    return new Error("กรุณายืนยันอีเมลก่อนเข้าสู่ระบบ");
  }

  if (
    msg.includes("user already registered") ||
    msg.includes("already been registered")
  ) {
    return new Error("อีเมลนี้ถูกใช้งานแล้ว");
  }

  if (
    msg.includes("password should be at least") ||
    msg.includes("weak password") ||
    msg.includes("at least 6 characters")
  ) {
    return new Error("รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร");
  }

  if (msg.includes("unable to validate email") || msg.includes("invalid email")) {
    return new Error("รูปแบบอีเมลไม่ถูกต้อง");
  }

  if (msg.includes("rate limit") || msg.includes("too many requests")) {
    return new Error("มีการดำเนินการบ่อยเกินไป กรุณารอสักครู่แล้วลองใหม่อีกครั้ง");
  }

  return new Error(`${fallbackMessage}: ${error.message}`);
}

export async function getCurrentUser(): Promise<User | null> {
  const { data, error } = await supabase.auth.getUser();
  if (error) {
    return null;
  }
  return data.user ?? null;
}

export async function signInWithEmail(
  email: string,
  password: string
): Promise<User> {
  const { data, error } = await supabase.auth.signInWithPassword({
    email: email.trim(),
    password,
  });

  if (error) {
    throw mapAuthError(error, "ไม่สามารถเข้าสู่ระบบได้");
  }

  if (!data.user) {
    throw new Error("ไม่สามารถเข้าสู่ระบบได้ กรุณาลองใหม่อีกครั้ง");
  }

  return data.user;
}

export async function signUpWithEmail(
  email: string,
  password: string
): Promise<SignUpResult> {
  const { data, error } = await supabase.auth.signUp({
    email: email.trim(),
    password,
  });

  if (error) {
    throw mapAuthError(error, "ไม่สามารถสมัครสมาชิกได้");
  }

  if (
    data.user &&
    Array.isArray(data.user.identities) &&
    data.user.identities.length === 0
  ) {
    throw new Error("อีเมลนี้ถูกใช้งานแล้ว");
  }

  return {
    user: data.user ?? null,
    needsEmailConfirmation: !data.session,
  };
}

export async function signInWithGitHub(): Promise<void> {
  const redirectTo =
    typeof window !== "undefined" ? window.location.origin : undefined;

  const { error } = await supabase.auth.signInWithOAuth({
    provider: "github",
    options: {
      redirectTo,
    },
  });

  if (error) {
    throw mapAuthError(error, "ไม่สามารถเข้าสู่ระบบด้วย GitHub ได้");
  }
}

export async function signOut(): Promise<void> {
  const { error } = await supabase.auth.signOut();
  if (error) {
    throw new Error(`ไม่สามารถออกจากระบบได้: ${error.message}`);
  }
}

export function onAuthStateChange(
  callback: (user: User | null) => void
): () => void {
  const {
    data: { subscription },
  } = supabase.auth.onAuthStateChange((_event, session) => {
    callback(session?.user ?? null);
  });

  return () => {
    subscription.unsubscribe();
  };
}
