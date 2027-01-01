import { loadImageFromFile } from '/assets/js/image-kb.js';

export const options = [
  {
    id: 'targetFormat',
    label: 'Convert to',
    type: 'select',
    default: 'image/webp',
    choices: [
      { value: 'image/webp', label: 'WebP' },
      { value: 'image/jpeg', label: 'JPG' },
      { value: 'image/png', label: 'PNG' },
    ],
  },
  {
    id: 'quality',
    label: 'Quality for WebP/JPG (30–95%)',
    type: 'number',
    default: 88,
    min: 30,
    max: 95,
  },
];

export async function run(files, values = {}, onProgress = () => {}) {
  if (!Array.isArray(files) || files.length === 0) {
    throw new Error('Please select at least one image.');
  }

  const mime = ['image/webp', 'image/jpeg', 'image/png'].includes(values.targetFormat)
    ? values.targetFormat
    : 'image/webp';
  const ext = mime === 'image/png' ? 'png' : mime === 'image/jpeg' ? 'jpg' : 'webp';
  const quality = Math.max(0.3, Math.min(0.95, (Number(values.quality) || 88) / 100));

  const outputs = [];
  for (let i = 0; i < files.length; i += 1) {
    const file = files[i];
    onProgress((i / files.length) * 90, `Converting ${file.name}`);
    const img = await loadImageFromFile(file, 'image/*');

    const canvas = document.createElement('canvas');
    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;
    const ctx = canvas.getContext('2d');
    if (mime === 'image/jpeg') {
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
    ctx.drawImage(img, 0, 0);

    const blob = await new Promise((resolve, reject) => {
      canvas.toBlob(
        (b) => (b ? resolve(b) : reject(new Error(`Could not convert "${file.name}".`))),
        mime,
        quality,
      );
    });

    canvas.width = 0;
    canvas.height = 0;
    const baseName = file.name.replace(/\.[^.]+$/, '') || 'image';
    outputs.push({ name: `${baseName}.${ext}`, blob });
  }

  onProgress(95, 'Done');
  return outputs;
}
