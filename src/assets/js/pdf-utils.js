import { PDFDocument } from '/vendor/pdf-lib/pdf-lib.esm.min.js';

export async function loadPdfLibDoc(file) {
  const bytes = new Uint8Array(await file.arrayBuffer());
  if (bytes.byteLength === 0) {
    throw new Error(`"${file.name}" is empty (0 bytes).`);
  }
  try {
    return await PDFDocument.load(bytes);
  } catch (err) {
    const msg = String(err?.message || '').toLowerCase();
    if (msg.includes('encrypt') || msg.includes('password')) {
      const encErr = new Error(
        `"${file.name}" is password-protected. Unlock it first before using this tool.`,
      );
      encErr.code = 'ENCRYPTED_PDF';
      throw encErr;
    }
    throw new Error(`"${file.name}" appears to be corrupt or not a valid PDF.`);
  }
}

export function parsePageRanges(rangeStr, totalPages) {
  const raw = String(rangeStr || '').trim();
  if (!raw) {
    return Array.from({ length: totalPages }, (_, i) => i);
  }

  const indices = new Set();
  const parts = raw.split(',').map((s) => s.trim()).filter(Boolean);
  for (const part of parts) {
    const match = /^(\d+)(?:\s*-\s*(\d+))?$/.exec(part);
    if (!match) {
      throw new Error(`Invalid page range "${part}". Use numbers like "1-3, 5".`);
    }
    const start = Number.parseInt(match[1], 10);
    const end = match[2] ? Number.parseInt(match[2], 10) : start;
    if (start < 1 || end < 1 || start > totalPages || end > totalPages || start > end) {
      throw new Error(`Page range "${part}" is out of bounds (1–${totalPages}).`);
    }
    for (let p = start; p <= end; p += 1) {
      indices.add(p - 1);
    }
  }
  if (indices.size === 0) {
    throw new Error('No pages matched that range.');
  }
  return Array.from(indices).sort((a, b) => a - b);
}

let jsZipPromise = null;
export function loadJsZip() {
  if (globalThis.JSZip) return Promise.resolve(globalThis.JSZip);
  if (!jsZipPromise) {
    jsZipPromise = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = '/vendor/jszip/jszip.min.js';
      script.onload = () => {
        if (globalThis.JSZip) resolve(globalThis.JSZip);
        else reject(new Error('Could not initialize ZIP library.'));
      };
      script.onerror = () => reject(new Error('Failed to load ZIP library.'));
      document.head.append(script);
    });
  }
  return jsZipPromise;
}

let pdfJsPromise = null;
export async function loadPdfJs() {
  if (!pdfJsPromise) {
    pdfJsPromise = import('/vendor/pdfjs/pdf.min.mjs').then((pdfjs) => {
      pdfjs.GlobalWorkerOptions.workerSrc = '/vendor/pdfjs/pdf.worker.min.mjs';
      return pdfjs;
    });
  }
  return pdfJsPromise;
}
