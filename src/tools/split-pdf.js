import { PDFDocument } from '/vendor/pdf-lib/pdf-lib.esm.min.js';
import { loadJsZip, loadPdfLibDoc, parsePageRanges } from '/assets/js/pdf-utils.js';

export const options = [
  {
    id: 'mode',
    label: 'Split mode',
    type: 'select',
    default: 'every',
    choices: [
      { value: 'every', label: 'Every page as a separate PDF (ZIP)' },
      { value: 'range', label: 'Extract specific page range into one PDF' },
    ],
  },
  {
    id: 'ranges',
    label: 'Page range (for range mode, e.g. 1-2, 4)',
    type: 'text',
    default: '',
    placeholder: 'e.g. 1-2, 4',
  },
];

export async function run(files, values = {}, onProgress = () => {}) {
  const file = files?.[0];
  if (!file) throw new Error('Please select a PDF file.');

  onProgress(15, 'Reading PDF');
  const srcDoc = await loadPdfLibDoc(file);
  const totalPages = srcDoc.getPageCount();
  const baseName = file.name.replace(/\.pdf$/i, '') || 'document';

  if (values.mode === 'range' || String(values.ranges || '').trim()) {
    const indices = parsePageRanges(values.ranges, totalPages);
    onProgress(55, 'Extracting selected pages');
    const outDoc = await PDFDocument.create();
    const copied = await outDoc.copyPages(srcDoc, indices);
    for (const p of copied) outDoc.addPage(p);
    const bytes = await outDoc.save();
    return [{ name: `${baseName}-split.pdf`, blob: new Blob([bytes], { type: 'application/pdf' }) }];
  }

  const JSZip = await loadJsZip();
  const zip = new JSZip();

  for (let i = 0; i < totalPages; i += 1) {
    onProgress(20 + ((i + 1) / totalPages) * 65, `Splitting page ${i + 1} of ${totalPages}`);
    const pageDoc = await PDFDocument.create();
    const [copied] = await pageDoc.copyPages(srcDoc, [i]);
    pageDoc.addPage(copied);
    const bytes = await pageDoc.save();
    const pageNum = String(i + 1).padStart(String(totalPages).length, '0');
    zip.file(`${baseName}-page-${pageNum}.pdf`, bytes);
  }

  onProgress(90, 'Creating ZIP archive');
  const zipBlob = await zip.generateAsync({ type: 'blob' });
  return [{ name: `${baseName}-pages.zip`, blob: zipBlob }];
}
