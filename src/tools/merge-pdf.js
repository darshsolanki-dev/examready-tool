import { PDFDocument } from '/vendor/pdf-lib/pdf-lib.esm.min.js';

export const options = [
  {
    id: 'outputName',
    label: 'Output filename',
    type: 'text',
    default: 'merged.pdf',
    placeholder: 'merged.pdf',
  },
];

function sanitizePdfFilename(raw) {
  const trimmed = String(raw || '').trim().replace(/[\\/:*?"<>|]+/g, '-');
  if (!trimmed) return 'merged.pdf';
  return trimmed.toLowerCase().endsWith('.pdf') ? trimmed : `${trimmed}.pdf`;
}

export async function run(files, values = {}, onProgress = () => {}) {
  if (!Array.isArray(files) || files.length < 2) {
    throw new Error('Please select at least 2 PDF files to merge.');
  }

  const mergedPdf = await PDFDocument.create();
  const total = files.length;

  for (let i = 0; i < total; i += 1) {
    const file = files[i];
    onProgress((i / total) * 90, `Reading ${file.name}`);

    const bytes = new Uint8Array(await file.arrayBuffer());
    if (bytes.byteLength === 0) {
      throw new Error(`"${file.name}" is empty (0 bytes).`);
    }

    let srcDoc;
    try {
      srcDoc = await PDFDocument.load(bytes);
    } catch (err) {
      const msg = String(err?.message || '').toLowerCase();
      if (msg.includes('encrypt') || msg.includes('password')) {
        const encryptedErr = new Error(
          `"${file.name}" is password-protected. Unlock it first before merging.`,
        );
        encryptedErr.code = 'ENCRYPTED_PDF';
        throw encryptedErr;
      }
      throw new Error(`"${file.name}" appears to be corrupt or not a valid PDF.`);
    }

    const pageIndices = srcDoc.getPageIndices();
    const copiedPages = await mergedPdf.copyPages(srcDoc, pageIndices);
    for (const page of copiedPages) {
      mergedPdf.addPage(page);
    }
  }

  onProgress(95, 'Saving merged PDF');
  const mergedBytes = await mergedPdf.save();
  const blob = new Blob([mergedBytes], { type: 'application/pdf' });
  if (blob.size === 0) {
    throw new Error('Merged PDF is empty. Please check your input files.');
  }

  return [
    {
      name: sanitizePdfFilename(values.outputName),
      blob,
    },
  ];
}
