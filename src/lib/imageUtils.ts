export const MAX_IMAGE_SIZE_KB = 800;
export const MAX_IMAGE_SIZE_BYTES = MAX_IMAGE_SIZE_KB * 1024; // 819,200 bytes

export interface CompressedImageFileResult {
  file: File;
  previewUrl: string;
  sizeBytes: number;
  width: number;
  height: number;
}

const INITIAL_MAX_SIDE = 1600;
const MIN_SIDE_PX = 64;
const DIMENSION_SCALE_STEP = 0.75;
const QUALITY_STEPS = [0.9, 0.8, 0.7, 0.6, 0.5, 0.4];

function loadImageElement(objectUrl: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () =>
      reject(new Error("ไม่สามารถอ่านไฟล์รูปภาพได้ กรุณาลองไฟล์อื่น"));
    img.src = objectUrl;
  });
}

function renderJpegBlob(
  img: HTMLImageElement,
  width: number,
  height: number,
  quality: number
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;

    const ctx = canvas.getContext("2d");
    if (!ctx) {
      reject(new Error("เบราว์เซอร์ไม่รองรับการประมวลผลรูปภาพ (Canvas)"));
      return;
    }

    // Fill white background so transparent PNG/WebP areas do not render black in JPEG
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, width, height);
    ctx.drawImage(img, 0, 0, width, height);

    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error("ไม่สามารถบีบอัดรูปภาพได้ กรุณาลองใหม่อีกครั้ง"));
          return;
        }
        resolve(blob);
      },
      "image/jpeg",
      quality
    );
  });
}

function getBaseFileName(fileName: string): string {
  const trimmed = fileName.trim();
  if (!trimmed) {
    return "student-photo";
  }
  const withoutExt = trimmed.replace(/\.[^/.]+$/, "");
  return withoutExt || "student-photo";
}

export async function compressImageToFile(
  file: File,
  maxBytes: number = MAX_IMAGE_SIZE_BYTES
): Promise<CompressedImageFileResult> {
  if (!file.type || !file.type.startsWith("image/")) {
    throw new Error("กรุณาเลือกไฟล์รูปภาพเท่านั้น");
  }

  const sourceObjectUrl = URL.createObjectURL(file);

  try {
    const img = await loadImageElement(sourceObjectUrl);
    const naturalWidth = img.naturalWidth || img.width;
    const naturalHeight = img.naturalHeight || img.height;

    if (!naturalWidth || !naturalHeight) {
      throw new Error("ไฟล์รูปภาพไม่ถูกต้องหรือไม่สามารถอ่านขนาดได้");
    }

    const longestSide = Math.max(naturalWidth, naturalHeight);
    let scale =
      longestSide > INITIAL_MAX_SIDE ? INITIAL_MAX_SIDE / longestSide : 1;

    const baseName = getBaseFileName(file.name);

    while (true) {
      const width = Math.max(1, Math.round(naturalWidth * scale));
      const height = Math.max(1, Math.round(naturalHeight * scale));

      for (const quality of QUALITY_STEPS) {
        const blob = await renderJpegBlob(img, width, height, quality);
        if (blob.size <= maxBytes) {
          const compressedFile = new File([blob], `${baseName}.jpg`, {
            type: "image/jpeg",
          });
          return {
            file: compressedFile,
            previewUrl: URL.createObjectURL(compressedFile),
            sizeBytes: compressedFile.size,
            width,
            height,
          };
        }
      }

      const nextScale = scale * DIMENSION_SCALE_STEP;
      const nextLongest = Math.round(longestSide * nextScale);
      if (nextLongest < MIN_SIDE_PX) {
        break;
      }
      scale = nextScale;
    }

    throw new Error(
      `ไม่สามารถย่อขนาดรูปภาพให้ไม่เกิน ${Math.round(maxBytes / 1024)} KB ได้ กรุณาเลือกรูปภาพอื่น`
    );
  } finally {
    URL.revokeObjectURL(sourceObjectUrl);
  }
}
