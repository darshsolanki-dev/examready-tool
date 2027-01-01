import { MAX_FILE_BYTES, validateFile } from './files.js';

export async function loadImageFromFile(file, accept = 'image/*') {
  const err = validateFile(file, accept, MAX_FILE_BYTES);
  if (err) throw new Error(err);

  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error(`"${file.name}" could not be decoded as an image.`));
      el.src = url;
    });
    return img;
  } finally {
    URL.revokeObjectURL(url);
  }
}

function canvasToJpegBlob(canvas, quality) {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) reject(new Error('Failed to encode JPEG image.'));
        else resolve(blob);
      },
      'image/jpeg',
      quality,
    );
  });
}

function padJpegWithComment(bytes, targetMinBytes) {
  if (bytes.length < 2 || bytes[0] !== 0xff || bytes[1] !== 0xd8) {
    throw new Error('Unexpected JPEG header.');
  }

  let needed = targetMinBytes - bytes.length;
  const segments = [];

  while (needed > 0) {
    // COM segment: 0xFF 0xFE + 2-byte length (includes the 2 length bytes) + payload
    const payloadLen = Math.min(needed - 4, 65531);
    const actualPayload = Math.max(1, payloadLen);
    const segLen = actualPayload + 2;
    const seg = new Uint8Array(4 + actualPayload);
    seg[0] = 0xff;
    seg[1] = 0xfe;
    seg[2] = (segLen >> 8) & 0xff;
    seg[3] = segLen & 0xff;
    seg.fill(0x20, 4);
    segments.push(seg);
    needed -= seg.length;
  }

  const totalExtra = segments.reduce((sum, s) => sum + s.length, 0);
  const out = new Uint8Array(bytes.length + totalExtra);
  out.set(bytes.subarray(0, 2), 0);
  let offset = 2;
  for (const seg of segments) {
    out.set(seg, offset);
    offset += seg.length;
  }
  out.set(bytes.subarray(2), offset);
  return out;
}

export function isCanvasBlank(canvas, tolerance = 8) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return false;
  const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height);
  if (data.length < 4) return true;

  const r0 = data[0];
  const g0 = data[1];
  const b0 = data[2];

  for (let i = 4; i < data.length; i += 4) {
    if (
      Math.abs(data[i] - r0) > tolerance ||
      Math.abs(data[i + 1] - g0) > tolerance ||
      Math.abs(data[i + 2] - b0) > tolerance
    ) {
      return false;
    }
  }
  return true;
}

export async function canvasToJpegTargetKb(canvas, minKb, maxKb) {
  const minBytes = Math.max(0, Math.round(minKb * 1024));
  const maxBytes = Math.round(maxKb * 1024);

  if (maxBytes <= 0 || minBytes > maxBytes) {
    throw new Error('Min KB must be less than or equal to Max KB.');
  }

  const minQualityBlob = await canvasToJpegBlob(canvas, 0.05);
  if (minQualityBlob.size > maxBytes) {
    throw new Error(
      `Image is still ${Math.ceil(minQualityBlob.size / 1024)} KB at lowest quality, above the ${maxKb} KB limit. Try smaller dimensions.`,
    );
  }

  let low = 0.05;
  let high = 0.98;
  let bestBlob = minQualityBlob;

  for (let i = 0; i < 10; i += 1) {
    const mid = (low + high) / 2;
    const blob = await canvasToJpegBlob(canvas, mid);
    if (blob.size <= maxBytes) {
      bestBlob = blob;
      low = mid;
    } else {
      high = mid;
    }
  }

  if (bestBlob.size < minBytes) {
    const raw = new Uint8Array(await bestBlob.arrayBuffer());
    const padded = padJpegWithComment(raw, minBytes);
    bestBlob = new Blob([padded], { type: 'image/jpeg' });
  }

  if (bestBlob.size < minBytes || bestBlob.size > maxBytes) {
    throw new Error(
      `Final size (${Math.round(bestBlob.size / 1024)} KB) fell outside ${minKb}–${maxKb} KB.`,
    );
  }

  return bestBlob;
}
