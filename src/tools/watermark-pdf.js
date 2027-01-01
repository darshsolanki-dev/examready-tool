import { StandardFonts, degrees, rgb } from '/vendor/pdf-lib/pdf-lib.esm.min.js';
import { loadPdfLibDoc } from '/assets/js/pdf-utils.js';

export const options = [
  {
    id: 'text',
    label: 'Watermark text',
    type: 'text',
    default: 'CONFIDENTIAL',
    placeholder: 'e.g. CONFIDENTIAL or SAMPLE',
  },
  {
    id: 'opacity',
    label: 'Opacity (10–80%)',
    type: 'number',
    default: 25,
    min: 10,
    max: 80,
  },
  {
    id: 'fontSize',
    label: 'Font size (14–96)',
    type: 'number',
    default: 42,
    min: 14,
    max: 96,
  },
];

export async function run(files, values = {}, onProgress = () => {}) {
  const file = files?.[0];
  if (!file) throw new Error('Please select a PDF file.');

  const text = String(values.text || '').trim();
  if (!text) {
    throw new Error('Please enter watermark text.');
  }

  if (!/^[\x20-\x7E]+$/.test(text)) {
    throw new Error('Use English letters, numbers, and common symbols only. Hindi and other scripts are not supported yet.');
  }

  onProgress(20, 'Reading PDF');
  const pdfDoc = await loadPdfLibDoc(file);
  const font = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const opacity = Math.max(0.1, Math.min(0.8, (Number(values.opacity) || 25) / 100));
  const size = Math.max(14, Math.min(96, Number(values.fontSize) || 42));

  const pages = pdfDoc.getPages();
  for (let i = 0; i < pages.length; i += 1) {
    onProgress(25 + ((i + 1) / pages.length) * 65, `Watermarking page ${i + 1} of ${pages.length}`);
    const page = pages[i];
    const { width, height } = page.getSize();
    const textWidth = font.widthOfTextAtSize(text, size);
    const angleRad = (35 * Math.PI) / 180;
    const x = width / 2 - (textWidth / 2) * Math.cos(angleRad);
    const y = height / 2 - (textWidth / 2) * Math.sin(angleRad);

    page.drawText(text, {
      x,
      y,
      size,
      font,
      color: rgb(0.25, 0.32, 0.45),
      opacity,
      rotate: degrees(35),
    });
  }

  onProgress(95, 'Saving PDF');
  const bytes = await pdfDoc.save();
  const baseName = file.name.replace(/\.pdf$/i, '') || 'document';
  return [{ name: `${baseName}-watermarked.pdf`, blob: new Blob([bytes], { type: 'application/pdf' }) }];
}
