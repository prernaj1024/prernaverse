export type WebpInspection = {
  ok: boolean;
  message: string;
  width?: number;
  height?: number;
  alpha?: boolean;
  icc?: boolean;
  animation?: boolean;
};

const ALPHA_FLAG = 0x10;
const ICC_FLAG = 0x20;
const ANIMATION_FLAG = 0x02;

function fourcc(bytes: Uint8Array, offset: number) {
  if (offset + 4 > bytes.length) return "";
  return String.fromCharCode(bytes[offset], bytes[offset + 1], bytes[offset + 2], bytes[offset + 3]);
}

function readUint24(bytes: Uint8Array, offset: number) {
  return bytes[offset] + (bytes[offset + 1] << 8) + (bytes[offset + 2] << 16);
}

function readUint32(bytes: Uint8Array, offset: number) {
  return (
    bytes[offset] +
    (bytes[offset + 1] << 8) +
    (bytes[offset + 2] << 16) +
    (bytes[offset + 3] * 0x1000000)
  );
}

function inspectVp8x(payload: Uint8Array): WebpInspection {
  if (payload.length < 10) {
    return { ok: false, message: "The VP8X header is shorter than 10 bytes." };
  }

  const flags = payload[0];
  return {
    ok: true,
    message: "WebP extended header read.",
    width: readUint24(payload, 4) + 1,
    height: readUint24(payload, 7) + 1,
    alpha: (flags & ALPHA_FLAG) !== 0,
    icc: (flags & ICC_FLAG) !== 0,
    animation: (flags & ANIMATION_FLAG) !== 0,
  };
}

function inspectVp8(payload: Uint8Array): WebpInspection {
  if (payload.length < 10 || payload[3] !== 0x9d || payload[4] !== 0x01 || payload[5] !== 0x2a) {
    return { ok: false, message: "The VP8 frame header is not a still lossy WebP." };
  }

  return {
    ok: true,
    message: "WebP lossy header read. This container does not declare an alpha channel.",
    width: payload[6] + ((payload[7] & 0x3f) << 8),
    height: payload[8] + ((payload[9] & 0x3f) << 8),
    alpha: false,
    icc: false,
    animation: false,
  };
}

function inspectVp8l(payload: Uint8Array): WebpInspection {
  if (payload.length < 5 || payload[0] !== 0x2f) {
    return { ok: false, message: "The VP8L header is not a still lossless WebP." };
  }

  const bits = readUint32(payload, 1);
  return {
    ok: true,
    message: "WebP lossless header read.",
    width: (bits & 0x3fff) + 1,
    height: ((bits >> 14) & 0x3fff) + 1,
    alpha: ((bits >> 28) & 1) === 1,
    icc: false,
    animation: false,
  };
}

export function inspectWebp(bytes: Uint8Array): WebpInspection {
  if (bytes.length < 30 || fourcc(bytes, 0) !== "RIFF" || fourcc(bytes, 8) !== "WEBP") {
    return { ok: false, message: "File is not a WebP. Production frames must be individual still WebP images." };
  }

  const kind = fourcc(bytes, 12);
  const size = readUint32(bytes, 16);
  const payload = bytes.subarray(20, Math.min(bytes.length, 20 + size));

  if (kind === "VP8X") return inspectVp8x(payload);
  if (kind === "VP8 ") return inspectVp8(payload);
  if (kind === "VP8L") return inspectVp8l(payload);

  return {
    ok: false,
    message: `Unsupported WebP chunk "${kind}". Use a still VP8X, VP8, or VP8L image, not an animated WebP.`,
  };
}

export function webpInspectorSelfCheck(): string | null {
  const payload = new Uint8Array(10);
  payload[0] = ALPHA_FLAG;
  const widthMinus = 1079;
  const heightMinus = 1349;
  payload[4] = widthMinus & 0xff;
  payload[5] = (widthMinus >> 8) & 0xff;
  payload[6] = (widthMinus >> 16) & 0xff;
  payload[7] = heightMinus & 0xff;
  payload[8] = (heightMinus >> 8) & 0xff;
  payload[9] = (heightMinus >> 16) & 0xff;

  const file = new Uint8Array(30);
  file.set([0x52, 0x49, 0x46, 0x46, 22, 0, 0, 0, 0x57, 0x45, 0x42, 0x50], 0);
  file.set([0x56, 0x50, 0x38, 0x58, 10, 0, 0, 0], 12);
  file.set(payload, 20);

  const info = inspectWebp(file);
  if (!info.ok || info.width !== 1080 || info.height !== 1350 || info.alpha !== true || info.icc || info.animation) {
    return "The WebP header inspector failed its internal check and did not read a 1080×1350 alpha frame.";
  }
  return null;
}
