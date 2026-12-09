import type { PostgrestError } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase";

export interface Student {
  sid: number;
  sname: string | null;
  phone: string | null;
  image: string | null;
  created_at: string;
}

export interface StudentInput {
  sid: number;
  sname: string;
  phone: string | null;
  image?: string | null;
}

export interface StudentUpdateInput {
  sname: string;
  phone: string | null;
  image?: string | null;
}

const TABLE_NAME = "student" as const;
export const STUDENT_IMAGE_BUCKET = "student-images" as const;
const PUBLIC_BUCKET_MARKER = `/storage/v1/object/public/${STUDENT_IMAGE_BUCKET}/`;
const MAX_UPLOAD_SIZE_BYTES = 5 * 1024 * 1024;

const ALLOWED_IMAGE_MIME_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
};

function normalizeFields(input: StudentUpdateInput): {
  sname: string;
  phone: string | null;
} {
  const sname = input.sname.trim();
  const rawPhone = input.phone?.trim() ?? "";
  const phone = rawPhone.length > 0 ? rawPhone : null;
  return { sname, phone };
}

function mapStudentError(
  error: PostgrestError | null,
  fallbackMessage: string
): Error {
  if (error?.code === "23505") {
    return new Error("รหัสนักเรียนนี้มีอยู่ในระบบแล้ว");
  }
  if (error?.code === "23514") {
    return new Error("รหัสนักเรียนต้องเป็นตัวเลข 11 หลัก (เช่น 69319010001)");
  }
  return new Error(
    `${fallbackMessage}: ${error?.message ?? "ไม่พบข้อมูลที่บันทึก"}`
  );
}

export async function uploadStudentImage(
  file: File,
  sid: number
): Promise<string> {
  const ext = ALLOWED_IMAGE_MIME_TYPES[file.type];
  if (!ext) {
    throw new Error(
      "รองรับเฉพาะไฟล์รูปภาพประเภท JPG, PNG, WebP หรือ GIF เท่านั้น"
    );
  }

  if (file.size > MAX_UPLOAD_SIZE_BYTES) {
    throw new Error("ขนาดไฟล์รูปภาพต้องไม่เกิน 5 MB");
  }

  const filePath = `${sid}-${Date.now()}.${ext}`;

  const { error: uploadError } = await supabase.storage
    .from(STUDENT_IMAGE_BUCKET)
    .upload(filePath, file, {
      contentType: file.type,
      cacheControl: "3600",
      upsert: false,
    });

  if (uploadError) {
    throw new Error(`ไม่สามารถอัปโหลดรูปภาพได้: ${uploadError.message}`);
  }

  const { data } = supabase.storage
    .from(STUDENT_IMAGE_BUCKET)
    .getPublicUrl(filePath);

  if (!data?.publicUrl) {
    throw new Error("ไม่สามารถสร้างลิงก์รูปภาพได้");
  }

  return data.publicUrl;
}

export async function deleteStudentImage(
  imageUrl: string | null | undefined
): Promise<void> {
  if (!imageUrl || imageUrl.startsWith("data:")) {
    return;
  }

  try {
    const markerIndex = imageUrl.indexOf(PUBLIC_BUCKET_MARKER);
    if (markerIndex === -1) {
      return;
    }

    const rawPath = imageUrl
      .slice(markerIndex + PUBLIC_BUCKET_MARKER.length)
      .split("?")[0];
    const objectPath = decodeURIComponent(rawPath);

    if (!objectPath) {
      return;
    }

    await supabase.storage.from(STUDENT_IMAGE_BUCKET).remove([objectPath]);
  } catch {
    // Best-effort cleanup; ignore non-fatal storage errors
  }
}

export async function getStudents(): Promise<Student[]> {
  const { data, error } = await supabase
    .from(TABLE_NAME)
    .select("*")
    .order("sid", { ascending: true });

  if (error) {
    throw new Error(`ไม่สามารถโหลดข้อมูลนักเรียนได้: ${error.message}`);
  }

  return (data ?? []) as Student[];
}

export async function createStudent(input: StudentInput): Promise<Student> {
  const fields = normalizeFields(input);

  const { data, error } = await supabase
    .from(TABLE_NAME)
    .insert({
      sid: input.sid,
      ...fields,
      image: input.image ?? null,
    })
    .select("*")
    .single();

  if (error || !data) {
    throw mapStudentError(error, "ไม่สามารถเพิ่มข้อมูลนักเรียนได้");
  }

  return data as Student;
}

export async function updateStudent(
  sid: number,
  input: StudentUpdateInput
): Promise<Student> {
  const fields = normalizeFields(input);
  const payload: {
    sname: string;
    phone: string | null;
    image?: string | null;
  } = {
    ...fields,
  };

  if (input.image !== undefined) {
    payload.image = input.image;
  }

  const { data, error } = await supabase
    .from(TABLE_NAME)
    .update(payload)
    .eq("sid", sid)
    .select("*")
    .single();

  if (error || !data) {
    throw mapStudentError(error, "ไม่สามารถแก้ไขข้อมูลนักเรียนได้");
  }

  return data as Student;
}

export async function deleteStudent(
  sid: number,
  imageUrl?: string | null
): Promise<void> {
  const { error } = await supabase.from(TABLE_NAME).delete().eq("sid", sid);

  if (error) {
    throw new Error(`ไม่สามารถลบข้อมูลนักเรียนได้: ${error.message}`);
  }

  await deleteStudentImage(imageUrl);
}
