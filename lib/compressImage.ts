export type CompressOptions = {
  maxSide: number;
  quality: number;
};

const DEFAULTS: CompressOptions = { maxSide: 1600, quality: 0.72 };
const FALLBACK: CompressOptions = { maxSide: 1400, quality: 0.6 };
const MAX_BYTES = 1.2 * 1024 * 1024;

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
  width: number,
  height: number,
  options: CompressOptions,
): Promise<Blob> {
  const scale = Math.min(1, options.maxSide / Math.max(width, height));
  const targetW = Math.max(1, Math.round(width * scale));
  const targetH = Math.max(1, Math.round(height * scale));

  const canvas = document.createElement("canvas");
  canvas.width = targetW;
  canvas.height = targetH;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas not supported");
  ctx.drawImage(source, 0, 0, targetW, targetH);

  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, "image/jpeg", options.quality),
  );
  if (!blob) throw new Error("Image export failed");
  return blob;
}

export async function compressImage(file: File): Promise<Blob> {
  let source: ImageBitmap | HTMLImageElement;
  let width = 0;
  let height = 0;
  let bitmap: ImageBitmap | null = null;

  if (typeof createImageBitmap === "function") {
    try {
      bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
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
    let blob = await drawToBlob(source, width, height, DEFAULTS);
    if (blob.size > MAX_BYTES) {
      blob = await drawToBlob(source, width, height, FALLBACK);
    }
    return blob;
  } finally {
    if (bitmap) bitmap.close();
  }
}
