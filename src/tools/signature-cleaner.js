import { isCanvasBlank, loadImageFromFile } from '/assets/js/image-kb.js';

export const options = [
  {
    id: 'paperThreshold',
    label: 'Paper whiteness threshold (100–240)',
    type: 'number',
    default: 185,
    min: 100,
    max: 240,
  },
  {
    id: 'inkStrength',
    label: 'Ink darkness boost (0–100)',
    type: 'number',
    default: 60,
    min: 0,
    max: 100,
  },
  {
    id: 'mode',
    label: 'Ink style',
    type: 'select',
    default: 'black',
    choices: [
      { value: 'black', label: 'Crisp black ink' },
      { value: 'preserve', label: 'Keep original ink color' },
    ],
  },
];

export async function run(files, values = {}, onProgress = () => {}) {
  const file = files?.[0];
  if (!file) {
    throw new Error('Please select a signature image.');
  }

  onProgress(20, 'Reading image');
  const img = await loadImageFromFile(file, 'image/*');

  const threshold = Math.max(100, Math.min(240, Number(values.paperThreshold) || 185));
  const strength = Math.max(0, Math.min(100, Number(values.inkStrength) ?? 60));
  const mode = values.mode === 'preserve' ? 'preserve' : 'black';

  const canvas = document.createElement('canvas');
  canvas.width = img.naturalWidth;
  canvas.height = img.naturalHeight;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(img, 0, 0);

  onProgress(55, 'Cleaning paper and ink');
  const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const data = imgData.data;
  const factor = 1 - strength / 120;

  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    const lum = 0.299 * r + 0.587 * g + 0.114 * b;

    if (lum >= threshold) {
      data[i] = 255;
      data[i + 1] = 255;
      data[i + 2] = 255;
    } else if (mode === 'black') {
      const dark = Math.max(0, Math.min(255, Math.round(lum * factor)));
      data[i] = dark;
      data[i + 1] = dark;
      data[i + 2] = dark;
    } else {
      data[i] = Math.max(0, Math.round(r * factor));
      data[i + 1] = Math.max(0, Math.round(g * factor));
      data[i + 2] = Math.max(0, Math.round(b * factor));
    }
    data[i + 3] = 255;
  }

  ctx.putImageData(imgData, 0, 0);

  if (isCanvasBlank(canvas)) {
    throw new Error('This image looks blank. Lower the paper threshold or choose another image.');
  }

  onProgress(90, 'Encoding PNG');
  const blob = await new Promise((resolve, reject) => {
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error('Could not encode cleaned signature.'))),
      'image/png',
    );
  });

  const baseName = file.name.replace(/\.[^.]+$/, '') || 'signature';
  return [
    {
      name: `${baseName}-cleaned.png`,
      blob,
    },
  ];
}
