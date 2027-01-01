import { loadPdfJs, loadPdfLibDoc } from '/assets/js/pdf-utils.js';

export const options = [
  {
    id: 'includePageHeaders',
    label: 'Include "--- Page N ---" headers between pages',
    type: 'checkbox',
    default: true,
  },
];

export async function run(files, values = {}, onProgress = () => {}) {
  const file = files?.[0];
  if (!file) throw new Error('Please select a PDF file.');

  onProgress(10, 'Reading PDF');
  await loadPdfLibDoc(file);

  const pdfjs = await loadPdfJs();
  const data = new Uint8Array(await file.arrayBuffer());
  const pdf = await pdfjs.getDocument({ data }).promise;
  const totalPages = pdf.numPages;
  const includeHeaders = Boolean(values.includePageHeaders);

  const chunks = [];
  for (let p = 1; p <= totalPages; p += 1) {
    onProgress(15 + (p / totalPages) * 75, `Extracting page ${p} of ${totalPages}`);
    const page = await pdf.getPage(p);
    const content = await page.getTextContent();
    const text = content.items
      .map((item) => (typeof item.str === 'string' ? item.str : ''))
      .join(' ')
      .replace(/\s+/g, ' ')
      .trim();
    page.cleanup();

    if (includeHeaders) {
      chunks.push(`--- Page ${p} ---\n${text}`);
    } else if (text) {
      chunks.push(text);
    }
  }

  await pdf.destroy();

  const fullText = chunks.join('\n\n').trim();
  if (!fullText) {
    throw new Error('No selectable text found in this PDF. It may be a scanned image PDF.');
  }

  const baseName = file.name.replace(/\.pdf$/i, '') || 'document';
  onProgress(95, 'Preparing text file');
  return [
    {
      name: `${baseName}.txt`,
      blob: new Blob([fullText], { type: 'text/plain;charset=utf-8' }),
    },
  ];
}
