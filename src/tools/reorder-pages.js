import { PDFDocument } from '/vendor/pdf-lib/pdf-lib.esm.min.js';
import { loadPdfLibDoc } from '/assets/js/pdf-utils.js';

export const options = [
  {
    id: 'order',
    label: 'New page order (e.g. 3, 1, 2 or leave blank to reverse)',
    type: 'text',
    default: '',
    placeholder: 'e.g. 3, 1, 2 (blank reverses all pages)',
  },
];

function parseOrderList(raw, totalPages) {
  const trimmed = String(raw || '').trim();
  if (!trimmed) {
    return Array.from({ length: totalPages }, (_, i) => totalPages - 1 - i);
  }

  const parts = trimmed.split(',').map((s) => s.trim()).filter(Boolean);
  const indices = [];
  for (const part of parts) {
    const match = /^(\d+)(?:\s*-\s*(\d+))?$/.exec(part);
    if (!match) {
      throw new Error(`Invalid page entry "${part}". Use numbers like "3, 1, 2".`);
    }
    const start = Number.parseInt(match[1], 10);
    const end = match[2] ? Number.parseInt(match[2], 10) : start;
    if (start < 1 || end < 1 || start > totalPages || end > totalPages) {
      throw new Error(`Page "${part}" is out of bounds (1–${totalPages}).`);
    }
    if (start <= end) {
      for (let p = start; p <= end; p += 1) indices.push(p - 1);
    } else {
      for (let p = start; p >= end; p -= 1) indices.push(p - 1);
    }
  }

  if (indices.length === 0) {
    throw new Error('Please enter at least one page number.');
  }
  return indices;
}

export async function run(files, values = {}, onProgress = () => {}) {
  const file = files?.[0];
  if (!file) throw new Error('Please select a PDF file.');

  onProgress(20, 'Reading PDF');
  const srcDoc = await loadPdfLibDoc(file);
  const totalPages = srcDoc.getPageCount();
  const order = parseOrderList(values.order, totalPages);

  if (order.length !== totalPages || new Set(order).size !== totalPages) {
    throw new Error(`Enter every page from 1 to ${totalPages} exactly once. To remove pages, use Delete Pages.`);
  }

  onProgress(60, 'Reordering pages');
  const outDoc = await PDFDocument.create();
  const copied = await outDoc.copyPages(srcDoc, order);
  for (const page of copied) outDoc.addPage(page);

  onProgress(90, 'Saving PDF');
  const bytes = await outDoc.save();
  const baseName = file.name.replace(/\.pdf$/i, '') || 'document';
  return [{ name: `${baseName}-reordered.pdf`, blob: new Blob([bytes], { type: 'application/pdf' }) }];
}
