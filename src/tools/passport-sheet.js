import { downloadBlob, formatBytes } from '/assets/js/files.js';
import { isCanvasBlank, loadImageFromFile } from '/assets/js/image-kb.js';
import { createInteractiveCropper } from '/assets/js/cropper.js';
import { clearError, showError } from '/assets/js/ui.js';

const PAGES = {
  '4x6': { label: '4×6 in (1800×1200 px at 300 DPI)', width: 1800, height: 1200 },
  a4: { label: 'A4 (2480×3508 px at 300 DPI)', width: 2480, height: 3508 },
};

export function mount(container) {
  let currentFile = null;
  let previewUrl = null;

  container.innerHTML = `
    <div id="ps-dropzone" class="dropzone" tabindex="0" role="button" aria-label="Select a passport photo">
      <input id="ps-file-input" class="sr-only" type="file" accept="image/*">
      <span class="dropzone-icon" aria-hidden="true">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
          <polyline points="17 8 12 3 7 8"/>
          <line x1="12" y1="3" x2="12" y2="15"/>
        </svg>
      </span>
      <p class="dropzone-title">Drop a passport photo here, or click to choose</p>
      <p class="dropzone-hint">JPG, PNG, or WebP · Up to 25 MB · Processed locally in your browser</p>
    </div>

    <div class="tool-options">
      <div class="option-field">
        <label for="ps-page">Paper size</label>
        <select id="ps-page" class="select">
          <option value="4x6" selected>${PAGES['4x6'].label}</option>
          <option value="a4">${PAGES.a4.label}</option>
        </select>
      </div>
      <div class="option-field">
        <label for="ps-gap">Gap between photos (px)</label>
        <input id="ps-gap" class="input" type="number" min="10" max="120" value="30">
      </div>
      <div class="option-field option-field--checkbox">
        <label class="checkbox-field" for="ps-guides">
          <input id="ps-guides" type="checkbox" checked>
          <span>Draw thin cut border around each photo</span>
        </label>
      </div>
    </div>

    <div id="ps-cropper-wrap" hidden></div>

    <div id="ps-error" class="alert alert-error" role="alert" hidden></div>

    <div class="tool-actions">
      <button id="ps-run" type="button" class="btn btn-primary btn-run" disabled>Create Photo Sheet</button>
      <button id="ps-clear" type="button" class="btn btn-secondary" hidden>Clear</button>
    </div>

    <div id="ps-result" class="result-wrap" hidden aria-live="polite"></div>
  `;

  const dropzone = container.querySelector('#ps-dropzone');
  const fileInput = container.querySelector('#ps-file-input');
  const pageEl = container.querySelector('#ps-page');
  const gapEl = container.querySelector('#ps-gap');
  const guidesEl = container.querySelector('#ps-guides');
  const cropperWrap = container.querySelector('#ps-cropper-wrap');
  const errorEl = container.querySelector('#ps-error');
  const runBtn = container.querySelector('#ps-run');
  const clearBtn = container.querySelector('#ps-clear');
  const resultEl = container.querySelector('#ps-result');

  const cropper = createInteractiveCropper(cropperWrap);
  cropper.setAspect(350, 450);

  function revokePreview() {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
      previewUrl = null;
    }
  }

  async function handleFile(file) {
    clearError(errorEl);
    revokePreview();
    resultEl.hidden = true;
    resultEl.innerHTML = '';

    if (!file) return;
    try {
      const img = await loadImageFromFile(file, 'image/*');
      currentFile = file;
      cropperWrap.hidden = false;
      cropper.setAspect(350, 450);
      cropper.setImage(img);
      runBtn.disabled = false;
      clearBtn.hidden = false;
    } catch (err) {
      currentFile = null;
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

    if (!currentFile) {
      showError(errorEl, 'Please choose a photo first.');
      return;
    }

    const page = PAGES[pageEl.value] || PAGES['4x6'];
    const gap = Math.max(10, Math.min(120, Math.round(Number(gapEl.value) || 30)));
    const drawGuides = guidesEl.checked;

    runBtn.disabled = true;
    runBtn.textContent = 'Processing…';

    try {
      // 35×45 mm at 300 DPI ≈ 413×531 px
      const photoW = 413;
      const photoH = 531;
      const cropped = cropper.exportCanvas(photoW, photoH);
      if (isCanvasBlank(cropped)) {
        throw new Error('This image looks blank. Choose another one.');
      }

      const margin = 40;
      const usableW = page.width - margin * 2;
      const usableH = page.height - margin * 2;
      const cols = Math.max(1, Math.floor((usableW + gap) / (photoW + gap)));
      const rows = Math.max(1, Math.floor((usableH + gap) / (photoH + gap)));

      const gridW = cols * photoW + (cols - 1) * gap;
      const gridH = rows * photoH + (rows - 1) * gap;
      const startX = Math.round((page.width - gridW) / 2);
      const startY = Math.round((page.height - gridH) / 2);

      const sheet = document.createElement('canvas');
      sheet.width = page.width;
      sheet.height = page.height;
      const ctx = sheet.getContext('2d');
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, page.width, page.height);

      for (let r = 0; r < rows; r += 1) {
        for (let c = 0; c < cols; c += 1) {
          const x = startX + c * (photoW + gap);
          const y = startY + r * (photoH + gap);
          ctx.drawImage(cropped, x, y);
          if (drawGuides) {
            ctx.strokeStyle = '#D0D5DD';
            ctx.lineWidth = 2;
            ctx.strokeRect(x, y, photoW, photoH);
          }
        }
      }

      const blob = await new Promise((resolve, reject) => {
        sheet.toBlob(
          (b) => (b ? resolve(b) : reject(new Error('Could not encode sheet JPEG.'))),
          'image/jpeg',
          0.95,
        );
      });

      const count = cols * rows;
      previewUrl = URL.createObjectURL(blob);
      resultEl.hidden = false;
      resultEl.innerHTML = `
        <div class="alert alert-success">
          Ready! ${count} photos (${cols}×${rows}) on ${pageEl.value.toUpperCase()} · ${formatBytes(blob.size)}
        </div>
        <div class="result-preview-row">
          <img class="result-thumb" src="${previewUrl}" alt="Printable passport photo sheet preview" width="180">
          <button type="button" class="btn btn-primary" id="ps-download">Download passport-sheet.jpg (${formatBytes(blob.size)})</button>
        </div>
      `;

      resultEl.querySelector('#ps-download').addEventListener('click', () => {
        downloadBlob(blob, 'passport-sheet.jpg');
      });
    } catch (err) {
      showError(errorEl, err?.message || 'Could not create passport sheet.');
    } finally {
      runBtn.disabled = !currentFile;
      runBtn.textContent = 'Create Photo Sheet';
    }
  });
}
