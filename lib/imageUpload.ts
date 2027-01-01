export type CompressOptions = {
  maxSide: number;
  quality: number;
  square?: boolean;
  keepPng?: boolean;
};

export type ImageUploadErrorCode = "NOT_IMAGE" | "TOO_BIG";

export class ImageUploadError extends Error {
  code: ImageUploadErrorCode;
  constructor(code: ImageUploadErrorCode, message: string) {
    super(message);
    this.code = code;
  }
}

export type CloudinarySign = {
  cloudName: string;
  apiKey: string;
  uploadUrl: string;
  params: Record<string, string | number>;
};

export type UploadedImage = {
  publicId: string;
  url: string;
  width: number;
  height: number;
  bytes: number;
};

const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const MAX_INPUT_BYTES = 15 * 1024 * 1024;

function loadImage(file: Blob): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Image load failed"));
    };
    img.src = url;
  });
}

async function drawToBlob(
  source: ImageBitmap | HTMLImageElement,
  sx: number,
  sy: number,
  sw: number,
  sh: number,
  options: { maxSide: number; quality: number; mime: string },
): Promise<Blob> {
  const scale = Math.min(1, options.maxSide / Math.max(sw, sh));
  const targetW = Math.max(1, Math.round(sw * scale));
  const targetH = Math.max(1, Math.round(sh * scale));

  const canvas = document.createElement("canvas");
  canvas.width = targetW;
  canvas.height = targetH;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas not supported");
  ctx.drawImage(source, sx, sy, sw, sh, 0, 0, targetW, targetH);

  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, options.mime, options.quality),
  );
  if (!blob) throw new Error("Image export failed");
  return blob;
}

export async function compressImage(
  file: File,
  options?: Partial<CompressOptions>,
): Promise<Blob> {
  if (!ALLOWED_TYPES.has(file.type)) {
    throw new ImageUploadError("NOT_IMAGE", "Only JPG, PNG, or WebP images are allowed");
  }
  if (file.size > MAX_INPUT_BYTES) {
    throw new ImageUploadError("TOO_BIG", "Image is too large");
  }

  const maxSide = options?.maxSide ?? 1600;
  const quality = options?.quality ?? 0.72;
  const square = options?.square ?? false;
  const keepPng = options?.keepPng ?? false;
  const mime = keepPng && file.type === "image/png" ? "image/png" : "image/jpeg";

  let source: ImageBitmap | HTMLImageElement;
  let width = 0;
  let height = 0;
  let bitmap: ImageBitmap | null = null;

  if (typeof createImageBitmap === "function") {
    try {
      bitmap = await createImageBitmap(file, { imageOrientation: "from-image" } as ImageBitmapOptions);
      source = bitmap;
      width = bitmap.width;
      height = bitmap.height;
    } catch {
      const img = await loadImage(file);
      source = img;
      width = img.naturalWidth;
      height = img.naturalHeight;
    }
  } else {
    const img = await loadImage(file);
    source = img;
    width = img.naturalWidth;
    height = img.naturalHeight;
  }

  try {
    let sx = 0;
    let sy = 0;
    let sw = width;
    let sh = height;
    if (square) {
      const side = Math.min(width, height);
      sx = Math.floor((width - side) / 2);
      sy = Math.floor((height - side) / 2);
      sw = side;
      sh = side;
    }

    let blob = await drawToBlob(source, sx, sy, sw, sh, { maxSide, quality, mime });
    // For JPEGs, do a fallback pass if still very large (keeps old written-exam behavior).
    if (mime === "image/jpeg" && blob.size > 1.2 * 1024 * 1024) {
      const fallbackMax = Math.min(maxSide, 1400);
      const fallbackQuality = Math.min(quality, 0.6);
      blob = await drawToBlob(source, sx, sy, sw, sh, {
        maxSide: fallbackMax,
        quality: fallbackQuality,
        mime,
      });
    }
    return blob;
  } finally {
    if (bitmap) bitmap.close();
  }
}

export function uploadToCloudinary(
  sign: CloudinarySign,
  blob: Blob,
  onProgress?: (percent: number) => void,
  filename = "upload.jpg",
): Promise<UploadedImage> {
  return new Promise((resolve, reject) => {
    const form = new FormData();
    for (const [key, value] of Object.entries(sign.params || {})) {
      form.append(key, String(value));
    }
    form.append("api_key", sign.apiKey);
    form.append("file", blob, filename);

    const xhr = new XMLHttpRequest();
    xhr.open("POST", sign.uploadUrl);
    xhr.upload.onprogress = (event) => {
      if (!event.lengthComputable) return;
      const percent = Math.min(100, Math.round((event.loaded / event.total) * 100));
      onProgress?.(percent);
    };
    xhr.onerror = () => reject(new Error("Network error"));
    xhr.onload = () => {
      try {
        const data = JSON.parse(xhr.responseText || "{}") as {
          secure_url?: string;
          public_id?: string;
          width?: number;
          height?: number;
          bytes?: number;
          error?: { message?: string };
        };
        if (xhr.status >= 200 && xhr.status < 300 && data.secure_url && data.public_id) {
          resolve({
            publicId: data.public_id,
            url: data.secure_url,
            width: data.width || 0,
            height: data.height || 0,
            bytes: data.bytes || 0,
          });
        } else {
          reject(new Error(data.error?.message || "Upload failed"));
        }
      } catch {
        reject(new Error("Upload failed"));
      }
    };
    xhr.send(form);
  });
}
