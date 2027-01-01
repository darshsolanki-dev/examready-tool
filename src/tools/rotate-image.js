import { loadImageFromFile } from '/assets/js/image-kb.js';

export const options = [
  {
    id: 'angle',
    label: 'Rotation angle (degrees clockwise)',
    type: 'select',
    default: '90',
    choices: [
      { value: '90', label: '90° clockwise' },
      { value: '180', label: '180°' },
      { value: '270', label: '270° (90° counter-clockwise)' },
      { value: 'custom', label: 'Custom angle below' },
    ],
  },
  {
    id: 'customAngle',
    label: 'Custom angle (-360 to 360)',
    type: 'number',
    default: 45,
    min: -360,
    max: 360,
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

  const deg =
    values.angle === 'custom'
      ? Number(values.customAngle) || 0
      : Number.parseInt(values.angle || '90', 10);
  const rad = (deg * Math.PI) / 180;
  const mime = ['image/png', 'image/webp'].includes(values.format) ? values.format : 'image/jpeg';
  const ext = mime === 'image/png' ? 'png' : mime === 'image/webp' ? 'webp' : 'jpg';

  const outputs = [];
  for (let i = 0; i < files.length; i += 1) {
    const file = files[i];
    onProgress((i / files.length) * 90, `Rotating ${file.name}`);
    const img = await loadImageFromFile(file, 'image/*');

    const w = img.naturalWidth;
    const h = img.naturalHeight;
    const cos = Math.abs(Math.cos(rad));
    const sin = Math.abs(Math.sin(rad));
    const outW = Math.max(1, Math.round(w * cos + h * sin));
    const outH = Math.max(1, Math.round(w * sin + h * cos));

    const canvas = document.createElement('canvas');
    canvas.width = outW;
    canvas.height = outH;
    const ctx = canvas.getContext('2d');
    if (mime === 'image/jpeg') {
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, outW, outH);
    }
    ctx.translate(outW / 2, outH / 2);
    ctx.rotate(rad);
    ctx.drawImage(img, -w / 2, -h / 2);

    const blob = await new Promise((resolve, reject) => {
      canvas.toBlob(
        (b) => (b ? resolve(b) : reject(new Error('Could not encode rotated image.'))),
        mime,
        0.92,
      );
    });

    canvas.width = 0;
    canvas.height = 0;
    const baseName = file.name.replace(/\.[^.]+$/, '') || 'image';
    outputs.push({ name: `${baseName}-rotated.${ext}`, blob });
  }

  onProgress(95, 'Done');
  return outputs;
}
