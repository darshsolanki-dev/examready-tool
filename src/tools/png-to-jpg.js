import { loadImageFromFile } from '/assets/js/image-kb.js';

export const options = [
  {
    id: 'quality',
    label: 'JPEG quality (30–95%)',
    type: 'number',
    default: 90,
    min: 30,
    max: 95,
  },
];

export async function run(files, values = {}, onProgress = () => {}) {
  if (!Array.isArray(files) || files.length === 0) {
    throw new Error('Please select at least one PNG image.');
  }

  const quality = Math.max(0.3, Math.min(0.95, (Number(values.quality) || 90) / 100));
  const outputs = [];

  for (let i = 0; i < files.length; i += 1) {
    const file = files[i];
    onProgress((i / files.length) * 90, `Converting ${file.name}`);
    const img = await loadImageFromFile(file, '.png,image/png');

    const canvas = document.createElement('canvas');
    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;
    const ctx = canvas.getContext('2d');
    // Fill transparent areas with white before encoding JPEG
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0);

    const blob = await new Promise((resolve, reject) => {
      canvas.toBlob(
        (b) => (b ? resolve(b) : reject(new Error(`Could not convert "${file.name}" to JPG.`))),
        'image/jpeg',
        quality,
      );
    });

    canvas.width = 0;
    canvas.height = 0;
    const baseName = file.name.replace(/\.[^.]+$/, '') || 'image';
    outputs.push({ name: `${baseName}.jpg`, blob });
  }

  onProgress(95, 'Done');
  return outputs;
}
