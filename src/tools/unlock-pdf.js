export const options = [
  {
    id: 'password',
    label: 'PDF password',
    type: 'password',
    default: '',
    placeholder: 'Enter the PDF password',
  },
  {
    id: 'permission',
    label: 'I own this file or have permission to unlock it',
    type: 'checkbox',
    default: false,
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
      reject(new Error(err?.message || 'Failed to run PDF unlock worker.'));
    };

    worker.postMessage({ id, inputBytes: inputBuffer, args }, [inputBuffer]);
  });
}

function makeUnlockedName(filename) {
  const base = String(filename || 'document.pdf').replace(/\.pdf$/i, '');
  return `${base}-unlocked.pdf`;
}

export async function run(files, values = {}, onProgress = () => {}) {
  const file = files?.[0];
  if (!file) {
    throw new Error('Please select a PDF file.');
  }
  if (!values.permission) {
    throw new Error('Please confirm that you own this file or have permission to unlock it.');
  }
  const password = String(values.password || '');
  if (!password) {
    throw new Error('Please enter the PDF password.');
  }

  onProgress(20, 'Reading PDF');
  const inputBuffer = await file.arrayBuffer();
  if (inputBuffer.byteLength === 0) {
    throw new Error(`"${file.name}" is empty (0 bytes).`);
  }

  onProgress(55, 'Unlocking PDF');
  const res = await runQpdfInWorker(inputBuffer, [
    `--password=${password}`,
    '--decrypt',
    'input.pdf',
    'output.pdf',
  ]);

  if (!res.ok) {
    const errText = (res.stderr || '').toLowerCase();
    if (errText.includes('invalid password') || errText.includes('password')) {
      throw new Error('Wrong password. Check it and try again.');
    }
    throw new Error(`"${file.name}" could not be unlocked. It may be corrupt or not a valid PDF.`);
  }

  const blob = new Blob([res.outputBytes], { type: 'application/pdf' });
  if (blob.size === 0) {
    throw new Error('Unlocked PDF is empty. Please check your input file.');
  }

  onProgress(95, 'Preparing download');
  return [
    {
      name: makeUnlockedName(file.name),
      blob,
    },
  ];
}
