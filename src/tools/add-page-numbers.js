import { StandardFonts, rgb } from '/vendor/pdf-lib/pdf-lib.esm.min.js';
import { loadPdfLibDoc } from '/assets/js/pdf-utils.js';

export const options = [
  {
    id: 'position',
    label: 'Position',
    type: 'select',
    default: 'bottom-center',
    choices: [
      { value: 'bottom-center', label: 'Bottom center' },
      { value: 'bottom-right', label: 'Bottom right' },
      { value: 'top-center', label: 'Top center' },
      { value: 'top-right', label: 'Top right' },
    ],
  },
  {
    id: 'format',
    label: 'Number format',
    type: 'select',
    default: 'page-of-total',
    choices: [
      { value: 'page-of-total', label: 'Page 1 of N' },
      { value: 'number-only', label: '1, 2, 3…' },
    ],
  },
  {
    id: 'startAt',
    label: 'Start numbering at',
    type: 'number',
    default: 1,
    min: 1,
    max: 9999,
  },
];

export async function run(files, values = {}, onProgress = () => {}) {
  const file = files?.[0];
  if (!file) throw new Error('Please select a PDF file.');

  onProgress(20, 'Reading PDF');
  const pdfDoc = await loadPdfLibDoc(file);
  const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const pages = pdfDoc.getPages();
  const total = pages.length;
  const startAt = Math.max(1, Number.parseInt(values.startAt || '1', 10));
  const position = values.position || 'bottom-center';
  const format = values.format || 'page-of-total';
  const fontSize = 11;
  const margin = 24;

  for (let i = 0; i < total; i += 1) {
    onProgress(25 + ((i + 1) / total) * 65, `Numbering page ${i + 1} of ${total}`);
    const page = pages[i];
    const { width, height } = page.getSize();
    const num = startAt + i;
    const label = format === 'number-only' ? String(num) : `Page ${num} of ${startAt + total - 1}`;
    const textW = font.widthOfTextAtSize(label, fontSize);

    const x = position.endsWith('right') ? Math.max(margin, width - margin - textW) : (width - textW) / 2;
    const y = position.startsWith('top') ? Math.max(margin, height - margin - fontSize) : margin;

    page.drawText(label, {
      x,
      y,
      size: fontSize,
      font,
      color: rgb(0.2, 0.25, 0.35),
    });
  }

  onProgress(95, 'Saving PDF');
  const bytes = await pdfDoc.save();
  const baseName = file.name.replace(/\.pdf$/i, '') || 'document';
  return [{ name: `${baseName}-numbered.pdf`, blob: new Blob([bytes], { type: 'application/pdf' }) }];
}
