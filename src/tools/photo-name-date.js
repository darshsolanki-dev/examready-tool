import { downloadBlob, formatBytes } from '/assets/js/files.js';
import { canvasToJpegTargetKb, isCanvasBlank, loadImageFromFile } from '/assets/js/image-kb.js';
import { createInteractiveCropper } from '/assets/js/cropper.js';
import { clearError, showError } from '/assets/js/ui.js';

function getTodayFormatted() {
  const now = new Date();
  const dd = String(now.getDate()).padStart(2, '0');
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const yyyy = now.getFullYear();
  return `${dd}-${mm}-${yyyy}`;
}

export function mount(container) {
  let currentFile = null;
  let previewUrl = null;

  container.innerHTML = `
    <div id="pnd-dropzone" class="dropzone" tabindex="0" role="button" aria-label="Select a portrait photo">
      <input id="pnd-file-input" class="sr-only" type="file" accept="image/*">
      <span class="dropzone-icon" aria-hidden="true">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
          <polyline points="17 8 12 3 7 8"/>
          <line x1="12" y1="3" x2="12" y2="15"/>
        </svg>
      </span>
      <p class="dropzone-title">Drop a photo here, or click to choose</p>
      <p class="dropzone-hint">JPG, PNG, or WebP · Up to 25 MB · Processed locally in your browser</p>
    </div>

    <div class="tool-options">
      <div class="option-field">
        <label for="pnd-name">Name on photo</label>
        <input id="pnd-name" class="input" type="text" placeholder="e.g. ANANYA VERMA" maxlength="60">
      </div>
      <div class="option-field">
        <label for="pnd-date">Date of photo (DOP)</label>
        <input id="pnd-date" class="input" type="text" value="${getTodayFormatted()}" placeholder="DD-MM-YYYY" maxlength="30">
      </div>
      <div class="option-field">
        <label for="pnd-width">Width (px)</label>
        <input id="pnd-width" class="input" type="number" min="150" max="3000" value="350">
      </div>
      <div class="option-field">
        <label for="pnd-height">Height (px)</label>
        <input id="pnd-height" class="input" type="number" min="200" max="3000" value="450">
      </div>
      <div class="option-field">
        <label for="pnd-min-kb">Min KB</label>
        <input id="pnd-min-kb" class="input" type="number" min="1" max="5000" value="20">
      </div>
      <div class="option-field">
        <label for="pnd-max-kb">Max KB</label>
        <input id="pnd-max-kb" class="input" type="number" min="1" max="5000" value="50">
      </div>
    </div>
    <p class="preset-note">Check your exam notification for exact requirements.</p>

    <div id="pnd-cropper-wrap" hidden></div>

    <div id="pnd-error" class="alert alert-error" role="alert" hidden></div>

    <div class="tool-actions">
      <button id="pnd-run" type="button" class="btn btn-primary btn-run" disabled>Add Name &amp; Date</button>
      <button id="pnd-clear" type="button" class="btn btn-secondary" hidden>Clear</button>
    </div>

    <div id="pnd-result" class="result-wrap" hidden aria-live="polite"></div>
  `;

  const dropzone = container.querySelector('#pnd-dropzone');
  const fileInput = container.querySelector('#pnd-file-input');
  const nameEl = container.querySelector('#pnd-name');
  const dateEl = container.querySelector('#pnd-date');
  const widthEl = container.querySelector('#pnd-width');
  const heightEl = container.querySelector('#pnd-height');
  const minKbEl = container.querySelector('#pnd-min-kb');
  const maxKbEl = container.querySelector('#pnd-max-kb');
  const cropperWrap = container.querySelector('#pnd-cropper-wrap');
  const errorEl = container.querySelector('#pnd-error');
  const runBtn = container.querySelector('#pnd-run');
  const clearBtn = container.querySelector('#pnd-clear');
  const resultEl = container.querySelector('#pnd-result');

  const cropper = createInteractiveCropper(cropperWrap);

  function revokePreview() {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
      previewUrl = null;
    }
  }

  function getStripHeight(h) {
    return Math.max(54, Math.round(h * 0.18));
  }

  function updateAspect() {
    const w = Number(widthEl.value);
    const h = Number(heightEl.value);
    if (w >= 150 && h >= 200) {
      cropper.setAspect(w, h - getStripHeight(h));
    }
  }

  widthEl.addEventListener('input', updateAspect);
  heightEl.addEventListener('input', updateAspect);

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
      updateAspect();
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

    const candidateName = nameEl.value.trim();
    const dateText = dateEl.value.trim();
    if (!candidateName && !dateText) {
      showError(errorEl, 'Please enter a name or date for the strip.');
      return;
    }

    const width = Math.round(Number(widthEl.value));
    const height = Math.round(Number(heightEl.value));
    const minKb = Number(minKbEl.value);
    const maxKb = Number(maxKbEl.value);

    if (!Number.isFinite(width) || width < 150 || width > 3000 || !Number.isFinite(height) || height < 200 || height > 3000) {
      showError(errorEl, 'Width must be 150–3000 px and height must be 200–3000 px.');
      return;
    }
    if (!Number.isFinite(minKb) || !Number.isFinite(maxKb) || minKb < 1 || maxKb < minKb) {
      showError(errorEl, 'Min KB must be at least 1 and less than or equal to Max KB.');
      return;
    }

    runBtn.disabled = true;
    runBtn.textContent = 'Processing…';

    try {
      const stripH = getStripHeight(height);
      const photoH = height - stripH;
      const photoCanvas = cropper.exportCanvas(width, photoH);
      if (isCanvasBlank(photoCanvas)) {
        throw new Error('This image looks blank. Choose another one.');
      }

      const outCanvas = document.createElement('canvas');
      outCanvas.width = width;
      outCanvas.height = height;
      const ctx = outCanvas.getContext('2d');
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, width, height);
      ctx.drawImage(photoCanvas, 0, 0);

      // Divider line
      ctx.fillStyle = '#D0D5DD';
      ctx.fillRect(0, photoH, width, 1);

      // Name & Date text centered in strip
      ctx.fillStyle = '#101828';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      const padX = Math.max(12, Math.round(width * 0.04));
      const maxTextW = width - padX * 2;
      const baseFont = Math.max(12, Math.round(stripH * 0.28));

      if (candidateName && dateText) {
        ctx.font = `700 ${baseFont}px Inter, Arial, sans-serif`;
        ctx.fillText(candidateName, width / 2, photoH + stripH * 0.34, maxTextW);
        ctx.font = `600 ${Math.max(11, Math.round(baseFont * 0.88))}px Inter, Arial, sans-serif`;
        ctx.fillText(`DOP: ${dateText}`, width / 2, photoH + stripH * 0.72, maxTextW);
      } else {
        const single = candidateName || `DOP: ${dateText}`;
        ctx.font = `700 ${baseFont}px Inter, Arial, sans-serif`;
        ctx.fillText(single, width / 2, photoH + stripH * 0.52, maxTextW);
      }

      const blob = await canvasToJpegTargetKb(outCanvas, minKb, maxKb);
      previewUrl = URL.createObjectURL(blob);
      resultEl.hidden = false;
      resultEl.innerHTML = `
        <div class="alert alert-success">
          Ready! ${width} × ${height} px · Before: ${formatBytes(currentFile.size)} → After: ${formatBytes(blob.size)}
        </div>
        <div class="result-preview-row">
          <img class="result-thumb" src="${previewUrl}" alt="Photo with name and date strip preview" width="${Math.min(140, width)}">
          <button type="button" class="btn btn-primary" id="pnd-download">Download photo-name-date.jpg (${formatBytes(blob.size)})</button>
        </div>
      `;

      resultEl.querySelector('#pnd-download').addEventListener('click', () => {
        downloadBlob(blob, 'photo-name-date.jpg');
      });
    } catch (err) {
      showError(errorEl, err?.message || 'Could not create photo with name and date.');
    } finally {
      runBtn.disabled = !currentFile;
      runBtn.textContent = 'Add Name & Date';
    }
  });
}
