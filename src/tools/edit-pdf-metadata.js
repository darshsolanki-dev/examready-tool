import { MAX_FILE_BYTES, downloadBlob, formatBytes, validateFile } from '/assets/js/files.js';
import { loadPdfLibDoc } from '/assets/js/pdf-utils.js';
import { clearError, renderEncryptedError, showError } from '/assets/js/ui.js';

export function mount(container) {
  let currentFile = null;

  container.innerHTML = `
    <div id="epm-dropzone" class="dropzone" tabindex="0" role="button" aria-label="Select a PDF file">
      <input id="tool-file-input" class="sr-only" type="file" accept=".pdf,application/pdf">
      <span class="dropzone-icon" aria-hidden="true">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
          <polyline points="17 8 12 3 7 8"/>
          <line x1="12" y1="3" x2="12" y2="15"/>
        </svg>
      </span>
      <p class="dropzone-title">Drop a PDF here, or click to choose</p>
      <p class="dropzone-hint">Up to 25 MB · View or edit metadata locally in your browser</p>
    </div>

    <div id="epm-fields" class="tool-options" hidden>
      <div class="option-field">
        <label for="opt-title">Title</label>
        <input id="opt-title" class="input" type="text" placeholder="Document title">
      </div>
      <div class="option-field">
        <label for="opt-author">Author</label>
        <input id="opt-author" class="input" type="text" placeholder="Author name">
      </div>
      <div class="option-field">
        <label for="opt-subject">Subject</label>
        <input id="opt-subject" class="input" type="text" placeholder="Document subject">
      </div>
      <div class="option-field">
        <label for="opt-keywords">Keywords (comma-separated)</label>
        <input id="opt-keywords" class="input" type="text" placeholder="e.g. exam, certificate">
      </div>
    </div>

    <div id="epm-error" class="alert alert-error" role="alert" hidden></div>

    <div class="tool-actions">
      <button id="tool-run" type="button" class="btn btn-primary btn-run" disabled>Save Metadata</button>
      <button id="epm-clear" type="button" class="btn btn-secondary" hidden>Clear</button>
    </div>

    <div id="tool-result" class="result-wrap" hidden aria-live="polite"></div>
  `;

  const dropzone = container.querySelector('#epm-dropzone');
  const fileInput = container.querySelector('#tool-file-input');
  const fieldsEl = container.querySelector('#epm-fields');
  const titleEl = container.querySelector('#opt-title');
  const authorEl = container.querySelector('#opt-author');
  const subjectEl = container.querySelector('#opt-subject');
  const keywordsEl = container.querySelector('#opt-keywords');
  const errorEl = container.querySelector('#epm-error');
  const runBtn = container.querySelector('#tool-run');
  const clearBtn = container.querySelector('#epm-clear');
  const resultEl = container.querySelector('#tool-result');

  async function handleFile(file) {
    clearError(errorEl);
    resultEl.hidden = true;
    resultEl.innerHTML = '';
    if (!file) return;

    const err = validateFile(file, '.pdf,application/pdf', MAX_FILE_BYTES);
    if (err) {
      showError(errorEl, err);
      return;
    }

    try {
      const doc = await loadPdfLibDoc(file);
      currentFile = file;
      titleEl.value = doc.getTitle() || '';
      authorEl.value = doc.getAuthor() || '';
      subjectEl.value = doc.getSubject() || '';
      keywordsEl.value = doc.getKeywords() || '';
      fieldsEl.hidden = false;
      runBtn.disabled = false;
      clearBtn.hidden = false;
    } catch (e) {
      currentFile = null;
      fieldsEl.hidden = true;
      runBtn.disabled = true;
      clearBtn.hidden = true;
      if (e && e.code === 'ENCRYPTED_PDF') {
        renderEncryptedError(errorEl, e.message);
      } else {
        showError(errorEl, e?.message || 'Could not read PDF.');
      }
    }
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
    fieldsEl.hidden = true;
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
      showError(errorEl, 'Please choose a PDF file first.');
      return;
    }

    runBtn.disabled = true;
    runBtn.textContent = 'Saving…';

    try {
      const doc = await loadPdfLibDoc(currentFile);
      doc.setTitle(titleEl.value.trim());
      doc.setAuthor(authorEl.value.trim());
      doc.setSubject(subjectEl.value.trim());
      const kw = keywordsEl.value
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      doc.setKeywords(kw);

      const bytes = await doc.save();
      const blob = new Blob([bytes], { type: 'application/pdf' });
      const baseName = currentFile.name.replace(/\.pdf$/i, '') || 'document';
      const outName = `${baseName}-metadata.pdf`;

      resultEl.hidden = false;
      resultEl.innerHTML = `
        <div class="alert alert-success">
          Ready! Before: ${formatBytes(currentFile.size)} → After: ${formatBytes(blob.size)}
        </div>
        <div class="result-downloads">
          <button type="button" class="btn btn-primary" id="epm-download">Download ${outName} (${formatBytes(blob.size)})</button>
        </div>
      `;
      resultEl.querySelector('#epm-download').addEventListener('click', () => {
        downloadBlob(blob, outName);
      });
    } catch (e) {
      showError(errorEl, e?.message || 'Could not update PDF metadata.');
    } finally {
      runBtn.disabled = !currentFile;
      runBtn.textContent = 'Save Metadata';
    }
  });
}
