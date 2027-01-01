import { PDFDocument } from '/vendor/pdf-lib/pdf-lib.esm.min.js';
import { loadPdfLibDoc, parsePageRanges } from '/assets/js/pdf-utils.js';

export const options = [
  {
    id: 'pages',
    label: 'Pages to delete (e.g. 2 or 1-2, 4)',
    type: 'text',
    default: '1',
    placeholder: 'e.g. 2 or 1-2, 4',
  },
];

export async function run(files, values = {}, onProgress = () => {}) {
  const file = files?.[0];
  if (!file) throw new Error('Please select a PDF file.');
  if (!String(values.pages || '').trim()) {
    throw new Error('Please enter the page numbers to delete.');
  }

  onProgress(20, 'Reading PDF');
  const srcDoc = await loadPdfLibDoc(file);
  const totalPages = srcDoc.getPageCount();
  const toDelete = new Set(parsePageRanges(values.pages, totalPages));
  const keepIndices = [];
  for (let i = 0; i < totalPages; i += 1) {
    if (!toDelete.has(i)) keepIndices.push(i);
  }

  if (keepIndices.length === 0) {
    throw new Error('You cannot delete all pages from a PDF.');
  }

  onProgress(60, 'Removing selected pages');
  const outDoc = await PDFDocument.create();
  const copied = await outDoc.copyPages(srcDoc, keepIndices);
  for (const page of copied) outDoc.addPage(page);

  onProgress(90, 'Saving PDF');
  const bytes = await outDoc.save();
  const baseName = file.name.replace(/\.pdf$/i, '') || 'document';
  return [{ name: `${baseName}-trimmed.pdf`, blob: new Blob([bytes], { type: 'application/pdf' }) }];
}
