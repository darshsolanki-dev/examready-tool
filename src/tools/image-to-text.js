import { MAX_FILE_BYTES, downloadBlob, formatBytes, validateFile } from '/assets/js/files.js';
import { clearError, setProgress, showError } from '/assets/js/ui.js';

export function mount(container) {
  let currentFile = null;

  container.innerHTML = `
    <div id="ocr-dropzone" class="dropzone" tabindex="0" role="button" aria-label="Select an image for OCR">
      <input id="tool-file-input" class="sr-only" type="file" accept="image/*">
      <span class="dropzone-icon" aria-hidden="true">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
          <polyline points="17 8 12 3 7 8"/>
          <line x1="12" y1="3" x2="12" y2="15"/>
        </svg>
      </span>
      <p class="dropzone-title">Drop an image here, or click to choose</p>
      <p class="dropzone-hint">JPG, PNG, or WebP · Up to 25 MB · English &amp; Hindi OCR in your browser</p>
    </div>

    <p id="ocr-file-info" class="preset-note" hidden></p>

    <div class="tool-options">
      <div class="option-field">
        <label for="opt-lang">Language</label>
        <select id="opt-lang" class="select">
          <option value="eng" selected>English</option>
          <option value="hin">Hindi (हिन्दी)</option>
          <option value="eng+hin">English + Hindi</option>
        </select>
      </div>
    </div>

    <div id="ocr-error" class="alert alert-error" role="alert" hidden></div>

    <div class="tool-actions">
      <button id="tool-run" type="button" class="btn btn-primary btn-run" disabled>Extract Text</button>
      <button id="ocr-clear" type="button" class="btn btn-secondary" hidden>Clear</button>
    </div>

    <div id="ocr-progress" class="progress-wrap" hidden>
      <div class="progress-track">
        <div id="ocr-progress-bar" class="progress-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"></div>
      </div>
      <p id="ocr-progress-label" class="progress-label">Loading OCR engine…</p>
    </div>

    <div id="tool-result" class="result-wrap" hidden aria-live="polite"></div>
  `;

  const dropzone = container.querySelector('#ocr-dropzone');
  const fileInput = container.querySelector('#tool-file-input');
  const fileInfo = container.querySelector('#ocr-file-info');
  const langEl = container.querySelector('#opt-lang');
  const errorEl = container.querySelector('#ocr-error');
  const runBtn = container.querySelector('#tool-run');
  const clearBtn = container.querySelector('#ocr-clear');
  const progressWrap = container.querySelector('#ocr-progress');
  const progressBar = container.querySelector('#ocr-progress-bar');
  const progressLabel = container.querySelector('#ocr-progress-label');
  const resultEl = container.querySelector('#tool-result');

  function handleFile(file) {
    clearError(errorEl);
    resultEl.hidden = true;
    resultEl.innerHTML = '';
    progressWrap.hidden = true;
    if (!file) return;

    const err = validateFile(file, 'image/*', MAX_FILE_BYTES);
    if (err) {
      currentFile = null;
      fileInfo.hidden = true;
      runBtn.disabled = true;
      clearBtn.hidden = true;
      showError(errorEl, err);
      return;
    }

    currentFile = file;
    fileInfo.textContent = `Selected: ${file.name} (${formatBytes(file.size)})`;
    fileInfo.hidden = false;
    runBtn.disabled = false;
    clearBtn.hidden = false;
  }

  dropzone.addEventListener('click', (e) => {
    if (e.target !== fileInput) fileInput.click();
  });
  dropzone.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      fileInput.click();
    }
  });
  fileInput.addEventListener('change', () => {
    handleFile(fileInput.files?.[0]);
    fileInput.value = '';
  });
  dropzone.addEventListener('dragover', (e) => {
    e.preventDefault();
    dropzone.classList.add('is-dragover');
  });
  dropzone.addEventListener('dragleave', () => dropzone.classList.remove('is-dragover'));
  dropzone.addEventListener('drop', (e) => {
    e.preventDefault();
    dropzone.classList.remove('is-dragover');
    handleFile(e.dataTransfer?.files?.[0]);
  });

  clearBtn.addEventListener('click', () => {
    currentFile = null;
    fileInfo.hidden = true;
    progressWrap.hidden = true;
    resultEl.hidden = true;
    resultEl.innerHTML = '';
    clearError(errorEl);
    runBtn.disabled = true;
    clearBtn.hidden = true;
  });

  runBtn.addEventListener('click', async () => {
    clearError(errorEl);
    resultEl.hidden = true;
    resultEl.innerHTML = '';
    if (!currentFile) {
      showError(errorEl, 'Please choose an image first.');
      return;
    }

    const lang = langEl.value || 'eng';
    runBtn.disabled = true;
    runBtn.textContent = 'Extracting…';
    progressWrap.hidden = false;
    setProgress(progressBar, progressLabel, 5, 'Loading OCR engine');

    let worker = null;
    let timeoutId = null;
    try {
      const tesseract = await import('/vendor/tesseract/tesseract.esm.min.js');
      const createWorker = tesseract.createWorker || tesseract.default?.createWorker;

      const withTimeout = (promise, ms, msg) =>
        Promise.race([
          promise,
          new Promise((_, reject) => {
            timeoutId = setTimeout(() => reject(new Error(msg)), ms);
          }),
        ]);

      worker = await withTimeout(
        createWorker(lang, 1, {
          workerPath: '/vendor/tesseract/worker.min.js',
          corePath: '/vendor/tesseract/core/',
          logger: (m) => {
            if (m && typeof m.progress === 'number') {
              setProgress(progressBar, progressLabel, m.progress * 100, m.status || 'Recognizing text');
            }
          },
        }),
        28000,
        'Could not load OCR language data within 30 seconds. Check your internet connection and try again.',
      );
      clearTimeout(timeoutId);
      timeoutId = null;

      const { data } = await worker.recognize(currentFile);
      const text = (data?.text || '').trim();
      setProgress(progressBar, progressLabel, 100, 'Done');

      const outName = `${currentFile.name.replace(/\.[^.]+$/, '') || 'ocr'}.txt`;
      const blob = new Blob([text || '(No text detected)'], { type: 'text/plain;charset=utf-8' });

      resultEl.hidden = false;
      resultEl.innerHTML = `
        <div class="alert alert-success">OCR complete! Extracted ${text.length} characters.</div>
        <textarea id="ocr-output" class="textarea" rows="6" readonly aria-label="Extracted text"></textarea>
        <div class="result-downloads">
          <button type="button" class="btn btn-primary" id="ocr-copy">Copy Text</button>
          <button type="button" class="btn btn-secondary" id="ocr-download">Download ${outName}</button>
        </div>
      `;
      const copyBtn = resultEl.querySelector('#ocr-copy');
      const outputArea = resultEl.querySelector('#ocr-output');
      outputArea.value = text || '(No text detected)';
      copyBtn.addEventListener('click', async () => {
        try {
          await navigator.clipboard?.writeText(text);
          copyBtn.textContent = 'Copied!';
          setTimeout(() => {
            copyBtn.textContent = 'Copy Text';
          }, 1500);
        } catch {
          outputArea.select();
          document.execCommand('copy');
        }
      });
      resultEl.querySelector('#ocr-download').addEventListener('click', () => {
        downloadBlob(blob, outName);
      });
    } catch (err) {
      progressWrap.hidden = true;
      const rawMsg = String(err?.message || '');
      const friendly =
        rawMsg.includes('within 30 seconds') ||
        rawMsg.toLowerCase().includes('fetch') ||
        rawMsg.toLowerCase().includes('network')
          ? 'Could not load OCR language data. Check your internet connection and try again.'
          : rawMsg || 'Could not extract text from image.';
      showError(errorEl, friendly);
    } finally {
      if (timeoutId) clearTimeout(timeoutId);
      if (worker) {
        try {
          await worker.terminate();
        } catch {}
      }
      runBtn.disabled = !currentFile;
      runBtn.textContent = 'Extract Text';
    }
  });
}
