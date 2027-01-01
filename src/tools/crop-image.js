import { downloadBlob, formatBytes } from '/assets/js/files.js';
import { loadImageFromFile } from '/assets/js/image-kb.js';
import { createInteractiveCropper } from '/assets/js/cropper.js';
import { clearError, showError } from '/assets/js/ui.js';

const ASPECTS = {
  original: { label: 'Original ratio', w: 0, h: 0 },
  '1:1': { label: '1:1 (Square)', w: 1, h: 1 },
  '4:3': { label: '4:3', w: 4, h: 3 },
  '16:9': { label: '16:9', w: 16, h: 9 },
  '3:4': { label: '3:4 (Portrait)', w: 3, h: 4 },
};

export function mount(container) {
  let currentFile = null;
  let loadedImg = null;
  let previewUrl = null;

  container.innerHTML = `
    <div id="ci-dropzone" class="dropzone" tabindex="0" role="button" aria-label="Select an image to crop">
      <input id="tool-file-input" class="sr-only" type="file" accept="image/*">
      <span class="dropzone-icon" aria-hidden="true">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
          <polyline points="17 8 12 3 7 8"/>
          <line x1="12" y1="3" x2="12" y2="15"/>
        </svg>
      </span>
      <p class="dropzone-title">Drop an image here, or click to choose</p>
      <p class="dropzone-hint">JPG, PNG, or WebP · Up to 25 MB · Processed locally in your browser</p>
    </div>

    <div class="tool-options">
      <div class="option-field">
        <label for="ci-aspect">Aspect ratio</label>
        <select id="ci-aspect" class="select">
          ${Object.entries(ASPECTS)
            .map(([k, v]) => `<option value="${k}">${v.label}</option>`)
            .join('')}
        </select>
      </div>
      <div class="option-field">
        <label for="ci-format">Output format</label>
        <select id="ci-format" class="select">
          <option value="image/jpeg" selected>JPG</option>
          <option value="image/png">PNG</option>
          <option value="image/webp">WebP</option>
        </select>
      </div>
    </div>

    <div id="ci-cropper-wrap" hidden></div>

    <div id="ci-error" class="alert alert-error" role="alert" hidden></div>

    <div class="tool-actions">
      <button id="tool-run" type="button" class="btn btn-primary btn-run" disabled>Crop Image</button>
      <button id="ci-clear" type="button" class="btn btn-secondary" hidden>Clear</button>
    </div>

    <div id="tool-result" class="result-wrap" hidden aria-live="polite"></div>
  `;

  const dropzone = container.querySelector('#ci-dropzone');
  const fileInput = container.querySelector('#tool-file-input');
  const aspectEl = container.querySelector('#ci-aspect');
  const formatEl = container.querySelector('#ci-format');
  const cropperWrap = container.querySelector('#ci-cropper-wrap');
  const errorEl = container.querySelector('#ci-error');
  const runBtn = container.querySelector('#tool-run');
  const clearBtn = container.querySelector('#ci-clear');
  const resultEl = container.querySelector('#tool-result');

  const cropper = createInteractiveCropper(cropperWrap);

  function revokePreview() {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
      previewUrl = null;
    }
  }

  function applyAspect() {
    if (!loadedImg) return;
    const choice = ASPECTS[aspectEl.value] || ASPECTS.original;
    if (choice.w === 0) {
      cropper.setAspect(loadedImg.naturalWidth, loadedImg.naturalHeight);
    } else {
      cropper.setAspect(choice.w, choice.h);
    }
  }

  aspectEl.addEventListener('change', applyAspect);

  async function handleFile(file) {
    clearError(errorEl);
    revokePreview();
    resultEl.hidden = true;
    resultEl.innerHTML = '';

    if (!file) return;
    try {
      const img = await loadImageFromFile(file, 'image/*');
      currentFile = file;
      loadedImg = img;
      cropperWrap.hidden = false;
      applyAspect();
      cropper.setImage(img);
      runBtn.disabled = false;
      clearBtn.hidden = false;
    } catch (err) {
      currentFile = null;
      loadedImg = null;
      cropperWrap.hidden = true;
      runBtn.disabled = true;
      clearBtn.hidden = true;
      showError(errorEl, err?.message || 'Could not load image.');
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
    loadedImg = null;
    revokePreview();
    clearError(errorEl);
    cropperWrap.hidden = true;
    resultEl.hidden = true;
    resultEl.innerHTML = '';
    runBtn.disabled = true;
    clearBtn.hidden = true;
  });

  runBtn.addEventListener('click', async () => {
    clearError(errorEl);
    revokePreview();
    resultEl.hidden = true;
    resultEl.innerHTML = '';

    if (!currentFile || !loadedImg) {
      showError(errorEl, 'Please choose an image first.');
      return;
    }

    const mime = ['image/png', 'image/webp'].includes(formatEl.value) ? formatEl.value : 'image/jpeg';
    const ext = mime === 'image/png' ? 'png' : mime === 'image/webp' ? 'webp' : 'jpg';

    const choice = ASPECTS[aspectEl.value] || ASPECTS.original;
    let targetW = loadedImg.naturalWidth;
    let targetH = loadedImg.naturalHeight;
    if (choice.w > 0) {
      const ratio = choice.w / choice.h;
      if (targetW / targetH > ratio) {
        targetW = Math.max(1, Math.round(targetH * ratio));
      } else {
        targetH = Math.max(1, Math.round(targetW / ratio));
      }
    }

    runBtn.disabled = true;
    runBtn.textContent = 'Cropping…';

    try {
      const outCanvas = cropper.exportCanvas(targetW, targetH);
      const blob = await new Promise((resolve, reject) => {
        outCanvas.toBlob(
          (b) => (b ? resolve(b) : reject(new Error('Could not encode cropped image.'))),
          mime,
          0.92,
        );
      });

      const baseName = currentFile.name.replace(/\.[^.]+$/, '') || 'image';
      const outName = `${baseName}-cropped.${ext}`;
      previewUrl = URL.createObjectURL(blob);
      resultEl.hidden = false;
      resultEl.innerHTML = `
        <div class="alert alert-success">
          Ready! ${targetW} × ${targetH} px · Before: ${formatBytes(currentFile.size)} → After: ${formatBytes(blob.size)}
        </div>
        <div class="result-preview-row">
          <img class="result-thumb" src="${previewUrl}" alt="Cropped image preview" width="160">
          <button type="button" class="btn btn-primary" id="ci-download">Download ${outName} (${formatBytes(blob.size)})</button>
        </div>
      `;
      resultEl.querySelector('#ci-download').addEventListener('click', () => {
        downloadBlob(blob, outName);
      });
    } catch (err) {
      showError(errorEl, err?.message || 'Could not crop image.');
    } finally {
      runBtn.disabled = !currentFile;
      runBtn.textContent = 'Crop Image';
    }
  });
}
