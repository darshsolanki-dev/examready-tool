import { PDFDocument } from '/vendor/pdf-lib/pdf-lib.esm.min.js';
import { loadImageFromFile } from '/assets/js/image-kb.js';

export const options = [
  {
    id: 'pageSize',
    label: 'Page size',
    type: 'select',
    default: 'a4',
    choices: [
      { value: 'a4', label: 'A4 (fit with margin)' },
      { value: 'letter', label: 'Letter (fit with margin)' },
      { value: 'fit', label: 'Exact image size' },
    ],
  },
  {
    id: 'outputName',
    label: 'Output filename',
    type: 'text',
    default: 'images.pdf',
    placeholder: 'images.pdf',
  },
];

function sanitizePdfName(raw) {
  const cleaned = String(raw || '').trim().replace(/[\\/:*?"<>|]+/g, '-');
  if (!cleaned) return 'images.pdf';
  return cleaned.toLowerCase().endsWith('.pdf') ? cleaned : `${cleaned}.pdf`;
}

export async function run(files, values = {}, onProgress = () => {}) {
  if (!Array.isArray(files) || files.length === 0) {
    throw new Error('Please select at least one image.');
  }

  const pdfDoc = await PDFDocument.create();
  const pageSize = values.pageSize || 'a4';
  const total = files.length;

  for (let i = 0; i < total; i += 1) {
    const file = files[i];
    onProgress((i / total) * 85, `Adding ${file.name}`);

    const img = await loadImageFromFile(file, 'image/*');
    const canvas = document.createElement('canvas');
    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0);

    const jpgBlob = await new Promise((resolve, reject) => {
      canvas.toBlob(
        (b) => (b ? resolve(b) : reject(new Error(`Could not encode "${file.name}".`))),
        'image/jpeg',
        0.92,
      );
    });
    const jpgBytes = new Uint8Array(await jpgBlob.arrayBuffer());
    const embedded = await pdfDoc.embedJpg(jpgBytes);

    let pageW;
    let pageH;
    let margin = 24;
    if (pageSize === 'fit') {
      pageW = img.naturalWidth;
      pageH = img.naturalHeight;
      margin = 0;
    } else if (pageSize === 'letter') {
      pageW = 612;
      pageH = 792;
    } else {
      pageW = 595.28;
      pageH = 841.89;
    }

    const page = pdfDoc.addPage([pageW, pageH]);
    const availW = Math.max(1, pageW - margin * 2);
    const availH = Math.max(1, pageH - margin * 2);
    const scale = Math.min(availW / img.naturalWidth, availH / img.naturalHeight);
    const drawW = img.naturalWidth * scale;
    const drawH = img.naturalHeight * scale;

    page.drawImage(embedded, {
      x: (pageW - drawW) / 2,
      y: (pageH - drawH) / 2,
      width: drawW,
      height: drawH,
    });

    canvas.width = 0;
    canvas.height = 0;
  }

  onProgress(95, 'Saving PDF');
  const bytes = await pdfDoc.save();
  return [
    {
      name: sanitizePdfName(values.outputName),
      blob: new Blob([bytes], { type: 'application/pdf' }),
    },
  ];
}
