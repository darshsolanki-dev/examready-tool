export const options = [];

function runQpdfInWorker(inputBuffer, args) {
  return new Promise((resolve, reject) => {
    const worker = new Worker('/assets/js/qpdf-worker.js');
    const id = Date.now();
    const cleanup = () => worker.terminate();

    worker.onmessage = (event) => {
      cleanup();
      resolve(event.data);
    };
    worker.onerror = (err) => {
      cleanup();
      reject(new Error(err?.message || 'Failed to run PDF repair worker.'));
    };
    worker.postMessage({ id, inputBytes: inputBuffer, args }, [inputBuffer]);
  });
}

export async function run(files, _values = {}, onProgress = () => {}) {
  const file = files?.[0];
  if (!file) throw new Error('Please select a PDF file.');

  onProgress(20, 'Reading PDF');
  const inputBuffer = await file.arrayBuffer();
  if (inputBuffer.byteLength === 0) {
    throw new Error(`"${file.name}" is empty (0 bytes).`);
  }

  onProgress(55, 'Rebuilding PDF structure');
  const res = await runQpdfInWorker(inputBuffer, ['input.pdf', 'output.pdf']);

  if (!res.ok) {
    const errText = (res.stderr || '').toLowerCase();
    if (errText.includes('password')) {
      const encErr = new Error(
        `"${file.name}" is password-protected. Unlock it first before repairing.`,
      );
      encErr.code = 'ENCRYPTED_PDF';
      throw encErr;
    }
    throw new Error(`"${file.name}" is too damaged to repair or is not a valid PDF.`);
  }

  const blob = new Blob([res.outputBytes], { type: 'application/pdf' });
  if (blob.size === 0) {
    throw new Error('Repaired PDF is empty. Please check your input file.');
  }

  const baseName = file.name.replace(/\.pdf$/i, '') || 'document';
  onProgress(95, 'Preparing download');
  return [{ name: `${baseName}-repaired.pdf`, blob }];
}
