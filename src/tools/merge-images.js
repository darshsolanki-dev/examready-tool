import { loadImageFromFile } from '/assets/js/image-kb.js';

export const options = [
  {
    id: 'direction',
    label: 'Layout direction',
    type: 'select',
    default: 'vertical',
    choices: [
      { value: 'vertical', label: 'Vertical (top to bottom)' },
      { value: 'horizontal', label: 'Horizontal (left to right)' },
    ],
  },
  {
    id: 'gap',
    label: 'Gap between images (px)',
    type: 'number',
    default: 0,
    min: 0,
    max: 200,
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
  if (!Array.isArray(files) || files.length < 2) {
    throw new Error('Please select at least 2 images to merge.');
  }

  const vertical = values.direction !== 'horizontal';
  const gap = Math.max(0, Math.min(200, Math.round(Number(values.gap) || 0)));
  const mime = ['image/png', 'image/webp'].includes(values.format) ? values.format : 'image/jpeg';
  const ext = mime === 'image/png' ? 'png' : mime === 'image/webp' ? 'webp' : 'jpg';

  const imgs = [];
  for (let i = 0; i < files.length; i += 1) {
    onProgress((i / files.length) * 60, `Loading ${files[i].name}`);
    imgs.push(await loadImageFromFile(files[i], 'image/*'));
  }

  let totalW = 0;
  let totalH = 0;
  if (vertical) {
    totalW = Math.max(...imgs.map((im) => im.naturalWidth));
    totalH = imgs.reduce((s, im) => s + im.naturalHeight, 0) + gap * (imgs.length - 1);
  } else {
    totalW = imgs.reduce((s, im) => s + im.naturalWidth, 0) + gap * (imgs.length - 1);
    totalH = Math.max(...imgs.map((im) => im.naturalHeight));
  }

  if (totalW > 12000 || totalH > 12000) {
    throw new Error('Combined image is too large. Try fewer or smaller images.');
  }

  onProgress(75, 'Combining images');
  const canvas = document.createElement('canvas');
  canvas.width = totalW;
  canvas.height = totalH;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, totalW, totalH);

  let offset = 0;
  for (const im of imgs) {
    if (vertical) {
      const x = Math.round((totalW - im.naturalWidth) / 2);
      ctx.drawImage(im, x, offset);
      offset += im.naturalHeight + gap;
    } else {
      const y = Math.round((totalH - im.naturalHeight) / 2);
      ctx.drawImage(im, offset, y);
      offset += im.naturalWidth + gap;
    }
  }

  onProgress(90, 'Encoding output');
  const blob = await new Promise((resolve, reject) => {
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error('Could not encode merged image.'))),
      mime,
      0.92,
    );
  });

  canvas.width = 0;
  canvas.height = 0;
  return [{ name: `merged-images.${ext}`, blob }];
}
