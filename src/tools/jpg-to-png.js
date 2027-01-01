import { loadImageFromFile } from '/assets/js/image-kb.js';

export const options = [];

export async function run(files, _values = {}, onProgress = () => {}) {
  if (!Array.isArray(files) || files.length === 0) {
    throw new Error('Please select at least one JPG image.');
  }

  const outputs = [];
  for (let i = 0; i < files.length; i += 1) {
    const file = files[i];
    onProgress((i / files.length) * 90, `Converting ${file.name}`);
    const img = await loadImageFromFile(file, '.jpg,.jpeg,image/jpeg');

    const canvas = document.createElement('canvas');
    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;
    canvas.getContext('2d').drawImage(img, 0, 0);

    const blob = await new Promise((resolve, reject) => {
      canvas.toBlob(
        (b) => (b ? resolve(b) : reject(new Error(`Could not convert "${file.name}" to PNG.`))),
        'image/png',
      );
    });

    canvas.width = 0;
    canvas.height = 0;
    const baseName = file.name.replace(/\.[^.]+$/, '') || 'image';
    outputs.push({ name: `${baseName}.png`, blob });
  }

  onProgress(95, 'Done');
  return outputs;
}
