/**
 * Strip studio backdrops from avatar stills by flooding from the frame edges.
 * Interior cream/ivory clothing stays — only bg connected to the border is keyed out.
 */

const cache = new Map<string, Promise<string>>();

/** Bump when the keying algorithm changes so stale blob URLs are rebuilt. */
const CACHE_REV = "v2";

const CORNER = 12;
/** Hard key: near sampled studio color + neutral + bright (avoids cream blazer). */
const COLOR_DIST = 26;
const SOFT = 16;
const NEUTRAL_CHROMA = 18;
const MIN_LUMA = 210;

function colorDist(r: number, g: number, b: number, br: number, bg: number, bb: number) {
  const dr = r - br;
  const dg = g - bg;
  const db = b - bb;
  return Math.sqrt(dr * dr + dg * dg + db * db);
}

function luma(r: number, g: number, b: number) {
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function chromaSpread(r: number, g: number, b: number) {
  return Math.max(r, g, b) - Math.min(r, g, b);
}

function sampleBackdrop(data: Uint8ClampedArray, width: number, height: number) {
  let r = 0;
  let g = 0;
  let b = 0;
  let n = 0;
  const push = (x: number, y: number) => {
    const i = (y * width + x) * 4;
    r += data[i];
    g += data[i + 1];
    b += data[i + 2];
    n += 1;
  };

  for (let y = 0; y < CORNER; y++) {
    for (let x = 0; x < CORNER; x++) {
      push(x, y);
      push(width - 1 - x, y);
      push(x, height - 1 - y);
      push(width - 1 - x, height - 1 - y);
    }
  }

  return { r: r / n, g: g / n, b: b / n };
}

/** Studio plates are bright + low-chroma; warm clothing fails this gate. */
function backdropLikeness(
  r: number,
  g: number,
  b: number,
  bg: { r: number; g: number; b: number },
) {
  const dist = colorDist(r, g, b, bg.r, bg.g, bg.b);
  if (dist > COLOR_DIST + SOFT) return Number.POSITIVE_INFINITY;
  if (luma(r, g, b) < MIN_LUMA) return Number.POSITIVE_INFINITY;
  if (chromaSpread(r, g, b) > NEUTRAL_CHROMA) return Number.POSITIVE_INFINITY;
  return dist;
}

function knockoutImageData(imageData: ImageData) {
  const { data, width, height } = imageData;
  const bg = sampleBackdrop(data, width, height);
  const match = new Uint8Array(width * height);
  const queue = new Int32Array(width * height);
  let qh = 0;
  let qt = 0;

  const tryEnqueue = (x: number, y: number) => {
    if (x < 0 || y < 0 || x >= width || y >= height) return;
    const idx = y * width + x;
    if (match[idx]) return;
    const i = idx * 4;
    if (!Number.isFinite(backdropLikeness(data[i], data[i + 1], data[i + 2], bg))) return;
    match[idx] = 1;
    queue[qt++] = idx;
  };

  for (let x = 0; x < width; x++) {
    tryEnqueue(x, 0);
    tryEnqueue(x, height - 1);
  }
  for (let y = 0; y < height; y++) {
    tryEnqueue(0, y);
    tryEnqueue(width - 1, y);
  }

  while (qh < qt) {
    const idx = queue[qh++];
    const x = idx % width;
    const y = (idx / width) | 0;
    tryEnqueue(x - 1, y);
    tryEnqueue(x + 1, y);
    tryEnqueue(x, y - 1);
    tryEnqueue(x, y + 1);
  }

  for (let idx = 0; idx < match.length; idx++) {
    if (!match[idx]) continue;
    const i = idx * 4;
    const dist = backdropLikeness(data[i], data[i + 1], data[i + 2], bg);
    if (!Number.isFinite(dist) || dist <= COLOR_DIST) {
      data[i + 3] = 0;
    } else {
      const t = (dist - COLOR_DIST) / SOFT;
      data[i + 3] = Math.round(Math.min(1, Math.max(0, t)) * data[i + 3]);
    }
  }

  return imageData;
}

async function decodeToCanvas(src: string) {
  const img = new Image();
  img.decoding = "async";
  img.src = src;
  if (img.decode) {
    try {
      await img.decode();
    } catch {
      await new Promise<void>((resolve, reject) => {
        img.onload = () => resolve();
        img.onerror = () => reject(new Error(`Failed to load ${src}`));
      });
    }
  } else {
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error(`Failed to load ${src}`));
    });
  }

  const canvas = document.createElement("canvas");
  canvas.width = img.naturalWidth || img.width;
  canvas.height = img.naturalHeight || img.height;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) throw new Error("2D canvas unavailable");
  ctx.drawImage(img, 0, 0);
  return { canvas, ctx };
}

/** Returns a blob: URL with studio backdrop removed. Cached per src. */
export function knockoutBackground(src: string): Promise<string> {
  const key = `${CACHE_REV}:${src}`;
  const hit = cache.get(key);
  if (hit) return hit;

  const job = (async () => {
    const { canvas, ctx } = await decodeToCanvas(src);
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    knockoutImageData(imageData);
    ctx.putImageData(imageData, 0, 0);

    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (value) => (value ? resolve(value) : reject(new Error("toBlob failed"))),
        "image/png",
      );
    });
    return URL.createObjectURL(blob);
  })().catch((error) => {
    cache.delete(key);
    throw error;
  });

  cache.set(key, job);
  return job;
}
