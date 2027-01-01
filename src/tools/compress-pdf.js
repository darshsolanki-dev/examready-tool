import { PDFDocument } from '/vendor/pdf-lib/pdf-lib.esm.min.js';
import { loadPdfJs, loadPdfLibDoc } from '/assets/js/pdf-utils.js';

export const options = [
  {
    id: 'mode',
    label: 'Compression mode',
    type: 'select',
    default: 'lossless',
    choices: [
      { value: 'lossless', label: 'Lossless (keep text selectable)' },
      { value: 'smaller', label: 'Smaller file (renders pages as JPEG — text becomes unselectable)' },
    ],
  },
  {
    id: 'quality',
    label: 'JPEG quality for "Smaller file" (30–95%)',
    type: 'number',
    default: 72,
    min: 30,
    max: 95,
  },
];

export async function run(files, values = {}, onProgress = () => {}) {
  const file = files?.[0];
  if (!file) throw new Error('Please select a PDF file.');

  const baseName = file.name.replace(/\.pdf$/i, '') || 'document';
  const mode = values.mode === 'smaller' ? 'smaller' : 'lossless';

  onProgress(15, 'Reading PDF');
  // Detect encryption / corruption cleanly first
  const srcDoc = await loadPdfLibDoc(file);

  if (mode === 'lossless') {
    onProgress(55, 'Optimizing PDF structure');
    const outDoc = await PDFDocument.create();
    const copied = await outDoc.copyPages(srcDoc, srcDoc.getPageIndices());
    for (const page of copied) outDoc.addPage(page);
    const bytes = await outDoc.save({ useObjectStreams: true });
    onProgress(95, 'Finalizing');
    return [
      {
        name: `${baseName}-compressed.pdf`,
        blob: new Blob([bytes], { type: 'application/pdf' }),
      },
    ];
  }

  // "Smaller file": render each page one at a time via pdfjs-dist -> JPEG -> pdf-lib
  const quality = Math.max(0.3, Math.min(0.95, (Number(values.quality) || 72) / 100));
  const pdfjs = await loadPdfJs();
  const data = new Uint8Array(await file.arrayBuffer());
  const loadingTask = pdfjs.getDocument({ data });
  const pdf = await loadingTask.promise;
  const totalPages = pdf.numPages;

  const outDoc = await PDFDocument.create();

  for (let p = 1; p <= totalPages; p += 1) {
    onProgress(20 + (p / totalPages) * 70, `Compressing page ${p} of ${totalPages}`);
    const page = await pdf.getPage(p);
    const viewport = page.getViewport({ scale: 1.5 });
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(viewport.width));
    canvas.height = Math.max(1, Math.round(viewport.height));
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    await page.render({ canvasContext: ctx, viewport }).promise;
    const jpgBlob = await new Promise((resolve, reject) => {
      canvas.toBlob(
        (b) => (b ? resolve(b) : reject(new Error('Failed to encode page as JPEG.'))),
        'image/jpeg',
        quality,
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
  const outBytes = await outDoc.save({ useObjectStreams: true });
  return [
    {
      name: `${baseName}-compressed.pdf`,
      blob: new Blob([outBytes], { type: 'application/pdf' }),
    },
  ];
}
