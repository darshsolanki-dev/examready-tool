import { loadPdfLibDoc } from '/assets/js/pdf-utils.js';

export const options = [
  {
    id: 'password',
    label: 'Set PDF password',
    type: 'password',
    default: '',
    placeholder: 'Enter a password',
  },
  {
    id: 'confirmPassword',
    label: 'Confirm password',
    type: 'password',
    default: '',
    placeholder: 'Re-enter the password',
  },
];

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
      reject(new Error(err?.message || 'Failed to run PDF protection worker.'));
    };
    worker.postMessage({ id, inputBytes: inputBuffer, args }, [inputBuffer]);
  });
}

export async function run(files, values = {}, onProgress = () => {}) {
  const file = files?.[0];
  if (!file) throw new Error('Please select a PDF file.');

  const password = String(values.password || '');
  const confirmPassword = String(values.confirmPassword || '');
  if (!password) {
    throw new Error('Please enter a password to protect the PDF.');
  }
  if (password !== confirmPassword) {
    throw new Error('Passwords do not match. Check both fields and try again.');
  }

  onProgress(20, 'Reading PDF');
  // Validate non-empty, non-corrupt, and non-encrypted PDF first
  await loadPdfLibDoc(file);

  const inputBuffer = await file.arrayBuffer();
  onProgress(55, 'Encrypting PDF');
  const res = await runQpdfInWorker(inputBuffer, [
    'input.pdf',
    '--encrypt',
    password,
    password,
    '256',
    '--',
    'output.pdf',
  ]);

  if (!res.ok) {
    throw new Error(`"${file.name}" could not be protected. It may be corrupt or not a valid PDF.`);
  }

  const blob = new Blob([res.outputBytes], { type: 'application/pdf' });
  if (blob.size === 0) {
    throw new Error('Protected PDF is empty. Please check your input file.');
  }

  const baseName = file.name.replace(/\.pdf$/i, '') || 'document';
  onProgress(95, 'Preparing download');
  return [{ name: `${baseName}-protected.pdf`, blob }];
}
