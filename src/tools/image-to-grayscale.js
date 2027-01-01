import { loadImageFromFile } from '/assets/js/image-kb.js';

export const options = [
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

  const outputs = [];
  for (let i = 0; i < files.length; i += 1) {
    const file = files[i];
    onProgress((i / files.length) * 90, `Converting ${file.name}`);
    const img = await loadImageFromFile(file, 'image/*');
    const { mime, ext } = resolveFormat(file, values.format);

    const canvas = document.createElement('canvas');
    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;
    const ctx = canvas.getContext('2d');
    if (mime === 'image/jpeg') {
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
    ctx.drawImage(img, 0, 0);

    const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const data = imgData.data;
    for (let p = 0; p < data.length; p += 4) {
      const lum = Math.round(0.299 * data[p] + 0.587 * data[p + 1] + 0.114 * data[p + 2]);
      data[p] = lum;
      data[p + 1] = lum;
      data[p + 2] = lum;
    }
    ctx.putImageData(imgData, 0, 0);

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
    outputs.push({ name: `${baseName}-grayscale.${ext}`, blob });
  }

  onProgress(95, 'Done');
  return outputs;
}
