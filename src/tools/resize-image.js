import { loadImageFromFile } from '/assets/js/image-kb.js';

export const options = [
  {
    id: 'mode',
    label: 'Resize by',
    type: 'select',
    default: 'pixels',
    choices: [
      { value: 'pixels', label: 'Exact pixels (Width × Height)' },
      { value: 'percent', label: 'Percentage (%)' },
    ],
  },
  {
    id: 'width',
    label: 'Width (px)',
    type: 'number',
    default: 800,
    min: 1,
    max: 6000,
  },
  {
    id: 'height',
    label: 'Height (px, or 0 to keep aspect ratio)',
    type: 'number',
    default: 0,
    min: 0,
    max: 6000,
  },
  {
    id: 'percent',
    label: 'Scale % (for Percentage mode)',
    type: 'number',
    default: 50,
    min: 5,
    max: 400,
  },
  {
    id: 'keepAspect',
    label: 'Keep aspect ratio',
    type: 'checkbox',
    default: true,
  },
  {
    id: 'format',
    label: 'Output format',
    type: 'select',
    default: 'image/jpeg',
    choices: [
      { value: 'image/jpeg', label: 'JPG' },
      { value: 'image/png', label: 'PNG' },
      { value: 'image/webp', label: 'WebP' },
    ],
  },
];

export async function run(files, values = {}, onProgress = () => {}) {
  if (!Array.isArray(files) || files.length === 0) {
    throw new Error('Please select at least one image.');
  }

  const mode = values.mode === 'percent' ? 'percent' : 'pixels';
  const keepAspect = values.keepAspect !== false;
  const mime = ['image/png', 'image/webp'].includes(values.format) ? values.format : 'image/jpeg';
  const ext = mime === 'image/png' ? 'png' : mime === 'image/webp' ? 'webp' : 'jpg';

  const outputs = [];
  for (let i = 0; i < files.length; i += 1) {
    const file = files[i];
    onProgress((i / files.length) * 90, `Resizing ${file.name}`);
    const img = await loadImageFromFile(file, 'image/*');

    let targetW;
    let targetH;
    if (mode === 'percent') {
      const pct = Math.max(5, Math.min(400, Number(values.percent) || 50)) / 100;
      targetW = Math.max(1, Math.round(img.naturalWidth * pct));
      targetH = Math.max(1, Math.round(img.naturalHeight * pct));
    } else {
      const reqW = Math.round(Number(values.width) || 0);
      const reqH = Math.round(Number(values.height) || 0);
      if (reqW <= 0 && reqH <= 0) {
        throw new Error('Please enter a valid width or height.');
      }
      if (reqW > 0 && reqH > 0) {
        if (keepAspect) {
          const scale = Math.min(reqW / img.naturalWidth, reqH / img.naturalHeight);
          targetW = Math.max(1, Math.round(img.naturalWidth * scale));
          targetH = Math.max(1, Math.round(img.naturalHeight * scale));
        } else {
          targetW = reqW;
          targetH = reqH;
        }
      } else if (reqW > 0) {
        targetW = reqW;
        targetH = Math.max(1, Math.round((img.naturalHeight / img.naturalWidth) * reqW));
      } else {
        targetH = reqH;
        targetW = Math.max(1, Math.round((img.naturalWidth / img.naturalHeight) * reqH));
      }
    }

    if (targetW > 6000 || targetH > 6000) {
      throw new Error('Output dimensions cannot exceed 6000 × 6000 pixels.');
    }

    const canvas = document.createElement('canvas');
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext('2d');
    if (mime === 'image/jpeg') {
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, targetW, targetH);
    }
    ctx.drawImage(img, 0, 0, targetW, targetH);

    const blob = await new Promise((resolve, reject) => {
      canvas.toBlob(
        (b) => (b ? resolve(b) : reject(new Error('Could not encode resized image.'))),
        mime,
        0.92,
      );
    });

    canvas.width = 0;
    canvas.height = 0;
    const baseName = file.name.replace(/\.[^.]+$/, '') || 'image';
    outputs.push({ name: `${baseName}-${targetW}x${targetH}.${ext}`, blob });
  }

  onProgress(95, 'Done');
  return outputs;
}
