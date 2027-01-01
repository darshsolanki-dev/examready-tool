import { loadImageFromFile } from '/assets/js/image-kb.js';

export const options = [
  {
    id: 'text',
    label: 'Watermark text',
    type: 'text',
    default: 'CONFIDENTIAL',
    placeholder: 'e.g. CONFIDENTIAL',
  },
  {
    id: 'position',
    label: 'Position',
    type: 'select',
    default: 'center',
    choices: [
      { value: 'center', label: 'Center (diagonal)' },
      { value: 'bottom-right', label: 'Bottom right' },
      { value: 'bottom-left', label: 'Bottom left' },
      { value: 'top-right', label: 'Top right' },
    ],
  },
  {
    id: 'opacity',
    label: 'Opacity (10–90%)',
    type: 'number',
    default: 40,
    min: 10,
    max: 90,
  },
  {
    id: 'format',
    label: 'Output format',
    type: 'select',
    default: 'original',
    choices: [
      { value: 'original', label: 'Keep original format' },
      { value: 'image/jpeg', label: 'JPG' },
      { value: 'image/png', label: 'PNG' },
      { value: 'image/webp', label: 'WebP' },
    ],
  },
];

function resolveFormat(file, choice) {
  let mime = choice;
  if (!choice || choice === 'original') {
    const t = (file.type || '').toLowerCase();
    const n = (file.name || '').toLowerCase();
    if (t === 'image/png' || n.endsWith('.png')) mime = 'image/png';
    else if (t === 'image/webp' || n.endsWith('.webp')) mime = 'image/webp';
    else mime = 'image/jpeg';
  }
  const ext = mime === 'image/png' ? 'png' : mime === 'image/webp' ? 'webp' : 'jpg';
  return { mime, ext };
}

export async function run(files, values = {}, onProgress = () => {}) {
  if (!Array.isArray(files) || files.length === 0) {
    throw new Error('Please select at least one image.');
  }

  const text = String(values.text || '').trim();
  if (!text) throw new Error('Please enter watermark text.');

  const opacity = Math.max(0.1, Math.min(0.9, (Number(values.opacity) || 40) / 100));
  const position = values.position || 'center';

  const outputs = [];
  for (let i = 0; i < files.length; i += 1) {
    const file = files[i];
    onProgress((i / files.length) * 90, `Watermarking ${file.name}`);
    const img = await loadImageFromFile(file, 'image/*');
    const { mime, ext } = resolveFormat(file, values.format);

    const w = img.naturalWidth;
    const h = img.naturalHeight;
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (mime === 'image/jpeg') {
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, w, h);
    }
    ctx.drawImage(img, 0, 0);

    const fontSize = Math.max(14, Math.round(Math.min(w, h) * 0.08));
    ctx.save();
    ctx.globalAlpha = opacity;
    ctx.font = `700 ${fontSize}px Inter, Arial, sans-serif`;
    ctx.fillStyle = '#101828';
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = Math.max(2, Math.round(fontSize * 0.08));

    const pad = Math.max(12, Math.round(Math.min(w, h) * 0.04));
    if (position === 'center') {
      ctx.translate(w / 2, h / 2);
      ctx.rotate((-30 * Math.PI) / 180);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.strokeText(text, 0, 0, w * 0.9);
      ctx.fillText(text, 0, 0, w * 0.9);
    } else {
      ctx.textAlign = position.endsWith('right') ? 'right' : 'left';
      ctx.textBaseline = position.startsWith('top') ? 'top' : 'bottom';
      const x = position.endsWith('right') ? w - pad : pad;
      const y = position.startsWith('top') ? pad : h - pad;
      ctx.strokeText(text, x, y, w - pad * 2);
      ctx.fillText(text, x, y, w - pad * 2);
    }
    ctx.restore();

    const blob = await new Promise((resolve, reject) => {
      canvas.toBlob(
        (b) => (b ? resolve(b) : reject(new Error(`Could not encode "${file.name}".`))),
        mime,
        0.92,
      );
    });

    canvas.width = 0;
    canvas.height = 0;
    const baseName = file.name.replace(/\.[^.]+$/, '') || 'image';
    outputs.push({ name: `${baseName}-watermarked.${ext}`, blob });
  }

  onProgress(95, 'Done');
  return outputs;
}
