import { degrees } from '/vendor/pdf-lib/pdf-lib.esm.min.js';
import { loadPdfLibDoc, parsePageRanges } from '/assets/js/pdf-utils.js';

export const options = [
  {
    id: 'angle',
    label: 'Rotation angle',
    type: 'select',
    default: '90',
    choices: [
      { value: '90', label: '90° clockwise' },
      { value: '180', label: '180°' },
      { value: '270', label: '90° counter-clockwise (270°)' },
    ],
  },
  {
    id: 'pages',
    label: 'Pages to rotate (blank = all pages, e.g. 1-2, 4)',
    type: 'text',
    default: '',
    placeholder: 'All pages',
  },
];

export async function run(files, values = {}, onProgress = () => {}) {
  const file = files?.[0];
  if (!file) throw new Error('Please select a PDF file.');

  onProgress(20, 'Reading PDF');
  const pdfDoc = await loadPdfLibDoc(file);
  const totalPages = pdfDoc.getPageCount();
  const indices = parsePageRanges(values.pages, totalPages);
  const delta = Number.parseInt(values.angle || '90', 10);

  onProgress(60, 'Rotating pages');
  const allPages = pdfDoc.getPages();
  for (const idx of indices) {
    const page = allPages[idx];
    const current = page.getRotation().angle || 0;
    page.setRotation(degrees((current + delta) % 360));
  }

  onProgress(90, 'Saving PDF');
  const bytes = await pdfDoc.save();
  const baseName = file.name.replace(/\.pdf$/i, '') || 'document';
  return [{ name: `${baseName}-rotated.pdf`, blob: new Blob([bytes], { type: 'application/pdf' }) }];
}
