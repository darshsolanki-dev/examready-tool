import { loadImageFromFile } from '/assets/js/image-kb.js';

export const options = [
  {
    id: 'mode',
    label: 'Compression mode',
    type: 'select',
    default: 'quality',
    choices: [
      { value: 'quality', label: 'By quality (%)' },
      { value: 'maxkb', label: 'Under Max KB target' },
    ],
  },
  {
    id: 'quality',
    label: 'Quality (10–95%)',
    type: 'number',
    default: 80,
    min: 10,
    max: 95,
  },
  {
    id: 'maxKb',
    label: 'Max KB (for Max KB mode)',
    type: 'number',
    default: 100,
    min: 5,
    max: 10000,
  },
  {
    id: 'format',
    label: 'Output format',
    type: 'select',
    default: 'image/jpeg',
    choices: [
      { value: 'image/jpeg', label: 'JPG' },
      { value: 'image/webp', label: 'WebP' },
    ],
  },
];

function canvasToBlob(canvas, mime, quality) {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error('Could not encode compressed image.'))),
      mime,
      quality,
    );
  });
}

async function compressUnderMaxKb(canvas, mime, maxKb) {
  const maxBytes = Math.round(maxKb * 1024);
  let working = canvas;

  for (let step = 0; step < 8; step += 1) {
    const lowBlob = await canvasToBlob(working, mime, 0.1);
    if (lowBlob.size <= maxBytes) {
      let low = 0.1;
      let high = 0.95;
      let best = lowBlob;
      for (let i = 0; i < 8; i += 1) {
        const mid = (low + high) / 2;
        const b = await canvasToBlob(working, mime, mid);
        if (b.size <= maxBytes) {
          best = b;
          low = mid;
        } else {
          high = mid;
        }
      }
      return best;
    }

    const nextW = Math.round(working.width * 0.8);
    const nextH = Math.round(working.height * 0.8);
    if (nextW < 50 || nextH < 50) break;

    const scaled = document.createElement('canvas');
    scaled.width = nextW;
    scaled.height = nextH;
    const sctx = scaled.getContext('2d');
    sctx.fillStyle = '#FFFFFF';
    sctx.fillRect(0, 0, nextW, nextH);
    sctx.drawImage(working, 0, 0, nextW, nextH);
    working = scaled;
  }

  throw new Error(`Could not compress image to ${maxKb} KB or less. Try a higher Max KB.`);
}

export async function run(files, values = {}, onProgress = () => {}) {
  if (!Array.isArray(files) || files.length === 0) {
    throw new Error('Please select at least one image.');
  }

  const mode = values.mode === 'maxkb' ? 'maxkb' : 'quality';
  const quality = Math.max(0.1, Math.min(0.95, (Number(values.quality) || 80) / 100));
  const maxKb = Math.max(5, Number(values.maxKb) || 100);
  const mime = values.format === 'image/webp' ? 'image/webp' : 'image/jpeg';
  const ext = mime === 'image/webp' ? 'webp' : 'jpg';

  const outputs = [];
  for (let i = 0; i < files.length; i += 1) {
    const file = files[i];
    onProgress((i / files.length) * 90, `Compressing ${file.name}`);
    const img = await loadImageFromFile(file, 'image/*');

    const canvas = document.createElement('canvas');
    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0);

    const blob =
      mode === 'maxkb'
        ? await compressUnderMaxKb(canvas, mime, maxKb)
        : await canvasToBlob(canvas, mime, quality);

    canvas.width = 0;
    canvas.height = 0;
    const baseName = file.name.replace(/\.[^.]+$/, '') || 'image';
    outputs.push({ name: `${baseName}-compressed.${ext}`, blob });
  }

  onProgress(95, 'Done');
  return outputs;
}
