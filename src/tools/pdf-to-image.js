import { loadJsZip, loadPdfJs, loadPdfLibDoc } from '/assets/js/pdf-utils.js';

export const options = [
  {
    id: 'format',
    label: 'Image format',
    type: 'select',
    default: 'jpeg',
    choices: [
      { value: 'jpeg', label: 'JPG (smaller file)' },
      { value: 'png', label: 'PNG (lossless)' },
    ],
  },
  {
    id: 'scale',
    label: 'Render scale (1–3)',
    type: 'number',
    default: 2,
    min: 1,
    max: 3,
  },
];

export async function run(files, values = {}, onProgress = () => {}) {
  const file = files?.[0];
  if (!file) throw new Error('Please select a PDF file.');

  onProgress(10, 'Reading PDF');
  // Validate non-empty, valid, non-encrypted PDF first
  await loadPdfLibDoc(file);

  const format = values.format === 'png' ? 'png' : 'jpeg';
  const ext = format === 'png' ? 'png' : 'jpg';
  const mime = format === 'png' ? 'image/png' : 'image/jpeg';
  const scale = Math.max(1, Math.min(3, Number(values.scale) || 2));
  const baseName = file.name.replace(/\.pdf$/i, '') || 'document';

  const pdfjs = await loadPdfJs();
  const data = new Uint8Array(await file.arrayBuffer());
  const pdf = await pdfjs.getDocument({ data }).promise;
  const totalPages = pdf.numPages;

  const JSZip = totalPages > 1 ? await loadJsZip() : null;
  const zip = JSZip ? new JSZip() : null;
  let singleBlob = null;

  for (let p = 1; p <= totalPages; p += 1) {
    onProgress(15 + (p / totalPages) * 75, `Rendering page ${p} of ${totalPages}`);
    const page = await pdf.getPage(p);
    const viewport = page.getViewport({ scale });
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(viewport.width));
    canvas.height = Math.max(1, Math.round(viewport.height));
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    await page.render({ canvasContext: ctx, viewport }).promise;
    const blob = await new Promise((resolve, reject) => {
      canvas.toBlob(
        (b) => (b ? resolve(b) : reject(new Error('Failed to encode page image.'))),
        mime,
        0.92,
      );
    });

    if (zip) {
      const num = String(p).padStart(String(totalPages).length, '0');
      zip.file(`${baseName}-page-${num}.${ext}`, blob);
    } else {
      singleBlob = blob;
    }

    page.cleanup();
    canvas.width = 0;
    canvas.height = 0;
  }

  await pdf.destroy();

  if (zip) {
    onProgress(95, 'Creating ZIP archive');
    const zipBlob = await zip.generateAsync({ type: 'blob' });
    return [{ name: `${baseName}-images.zip`, blob: zipBlob }];
  }

  return [{ name: `${baseName}-page-1.${ext}`, blob: singleBlob }];
}
