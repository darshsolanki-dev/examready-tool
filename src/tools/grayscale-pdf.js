import { PDFDocument } from '/vendor/pdf-lib/pdf-lib.esm.min.js';
import { loadPdfJs, loadPdfLibDoc } from '/assets/js/pdf-utils.js';

export const options = [
  {
    id: 'scale',
    label: 'Render quality scale (1–2.5)',
    type: 'number',
    default: 1.5,
    min: 1,
    max: 2.5,
  },
];

export async function run(files, values = {}, onProgress = () => {}) {
  const file = files?.[0];
  if (!file) throw new Error('Please select a PDF file.');

  onProgress(10, 'Reading PDF');
  await loadPdfLibDoc(file);

  const scale = Math.max(1, Math.min(2.5, Number(values.scale) || 1.5));
  const pdfjs = await loadPdfJs();
  const data = new Uint8Array(await file.arrayBuffer());
  const pdf = await pdfjs.getDocument({ data }).promise;
  const totalPages = pdf.numPages;

  const outDoc = await PDFDocument.create();

  for (let p = 1; p <= totalPages; p += 1) {
    onProgress(15 + (p / totalPages) * 75, `Converting page ${p} of ${totalPages}`);
    const page = await pdf.getPage(p);
    const viewport = page.getViewport({ scale });
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(viewport.width));
    canvas.height = Math.max(1, Math.round(viewport.height));
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    await page.render({ canvasContext: ctx, viewport }).promise;
    const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const px = imgData.data;
    for (let i = 0; i < px.length; i += 4) {
      const lum = Math.round(0.299 * px[i] + 0.587 * px[i + 1] + 0.114 * px[i + 2]);
      px[i] = lum;
      px[i + 1] = lum;
      px[i + 2] = lum;
    }
    ctx.putImageData(imgData, 0, 0);

    const jpgBlob = await new Promise((resolve, reject) => {
      canvas.toBlob(
        (b) => (b ? resolve(b) : reject(new Error('Failed to encode grayscale page.'))),
        'image/jpeg',
        0.88,
      );
    });
    const jpgBytes = new Uint8Array(await jpgBlob.arrayBuffer());
    const jpgImg = await outDoc.embedJpg(jpgBytes);

    const origViewport = page.getViewport({ scale: 1 });
    const outPage = outDoc.addPage([origViewport.width, origViewport.height]);
    outPage.drawImage(jpgImg, {
      x: 0,
      y: 0,
      width: origViewport.width,
      height: origViewport.height,
    });

    page.cleanup();
    canvas.width = 0;
    canvas.height = 0;
  }

  await pdf.destroy();
  onProgress(95, 'Saving PDF');
  const bytes = await outDoc.save();
  const baseName = file.name.replace(/\.pdf$/i, '') || 'document';
  return [{ name: `${baseName}-grayscale.pdf`, blob: new Blob([bytes], { type: 'application/pdf' }) }];
}
