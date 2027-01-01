import { PDFDocument } from '/vendor/pdf-lib/pdf-lib.esm.min.js';
import { loadPdfLibDoc, parsePageRanges } from '/assets/js/pdf-utils.js';

export const options = [
  {
    id: 'pages',
    label: 'Pages to extract (e.g. 1, 3 or 1-2)',
    type: 'text',
    default: '1',
    placeholder: 'e.g. 1, 3 or 1-2',
  },
];

export async function run(files, values = {}, onProgress = () => {}) {
  const file = files?.[0];
  if (!file) throw new Error('Please select a PDF file.');
  if (!String(values.pages || '').trim()) {
    throw new Error('Please enter the page numbers to extract.');
  }

  onProgress(20, 'Reading PDF');
  const srcDoc = await loadPdfLibDoc(file);
  const totalPages = srcDoc.getPageCount();
  const indices = parsePageRanges(values.pages, totalPages);

  onProgress(60, 'Extracting selected pages');
  const outDoc = await PDFDocument.create();
  const copied = await outDoc.copyPages(srcDoc, indices);
  for (const page of copied) outDoc.addPage(page);

  onProgress(90, 'Saving PDF');
  const bytes = await outDoc.save();
  const baseName = file.name.replace(/\.pdf$/i, '') || 'document';
  return [{ name: `${baseName}-extracted.pdf`, blob: new Blob([bytes], { type: 'application/pdf' }) }];
}
