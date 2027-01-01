import { loadImageFromFile } from '/assets/js/image-kb.js';

export const options = [
  {
    id: 'direction',
    label: 'Flip direction',
    type: 'select',
    default: 'horizontal',
    choices: [
      { value: 'horizontal', label: 'Horizontal (mirror left-right)' },
      { value: 'vertical', label: 'Vertical (top-bottom)' },
      { value: 'both', label: 'Both horizontal & vertical' },
    ],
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

  const dir = values.direction || 'horizontal';
  const flipH = dir === 'horizontal' || dir === 'both';
  const flipV = dir === 'vertical' || dir === 'both';

  const outputs = [];
  for (let i = 0; i < files.length; i += 1) {
    const file = files[i];
    onProgress((i / files.length) * 90, `Flipping ${file.name}`);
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
    ctx.translate(flipH ? w : 0, flipV ? h : 0);
    ctx.scale(flipH ? -1 : 1, flipV ? -1 : 1);
    ctx.drawImage(img, 0, 0);

    const blob = await new Promise((resolve, reject) => {
      canvas.toBlob(
        (b) => (b ? resolve(b) : reject(new Error('Could not encode flipped image.'))),
        mime,
        0.92,
      );
    });

    canvas.width = 0;
    canvas.height = 0;
    const baseName = file.name.replace(/\.[^.]+$/, '') || 'image';
    outputs.push({ name: `${baseName}-flipped.${ext}`, blob });
  }

  onProgress(95, 'Done');
  return outputs;
}
