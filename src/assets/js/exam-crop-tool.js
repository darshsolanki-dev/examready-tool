import { downloadBlob, formatBytes } from './files.js';
import { canvasToJpegTargetKb, isCanvasBlank, loadImageFromFile } from './image-kb.js';
import { createInteractiveCropper } from './cropper.js';
import { clearError, showError } from './ui.js';

export function mountExamCropTool(container, config) {
  const {
    presets = [],
    defaultWidth = 300,
    defaultHeight = 120,
    defaultMinKb = 10,
    defaultMaxKb = 20,
    actionLabel = 'Resize Image',
    outputFilename = 'output.jpg',
    dropzoneTitle = 'Drop an image here, or click to choose',
    resultAlt = 'Resized image preview',
  } = config;

  let currentFile = null;
  let previewUrl = null;

  const initialPreset = presets[0] || {
    width: defaultWidth,
    height: defaultHeight,
    minKb: defaultMinKb,
    maxKb: defaultMaxKb,
  };

  const presetButtonsHtml = presets.length
    ? `
      <div class="preset-buttons" role="group" aria-label="Common size presets">
        ${presets
          .map(
            (p, i) => `
          <button type="button" class="filter-btn ${i === 0 ? 'is-active' : ''}" data-ect-preset="${p.id}" aria-pressed="${i === 0 ? 'true' : 'false'}">${p.label}</button>`,
          )
          .join('')}
      </div>`
    : '';

  container.innerHTML = `
    <div id="ect-dropzone" class="dropzone" tabindex="0" role="button" aria-label="${dropzoneTitle}">
      <input id="ect-file-input" class="sr-only" type="file" accept="image/*">
      <span class="dropzone-icon" aria-hidden="true">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
          <polyline points="17 8 12 3 7 8"/>
          <line x1="12" y1="3" x2="12" y2="15"/>
        </svg>
      </span>
      <p class="dropzone-title">${dropzoneTitle}</p>
      <p class="dropzone-hint">JPG, PNG, or WebP · Up to 25 MB · Processed locally in your browser</p>
    </div>

    <div class="preset-row">
      ${presetButtonsHtml}
      <p class="preset-note">Check your exam notification for exact requirements.</p>
    </div>

    <div class="tool-options">
      <div class="option-field">
        <label for="ect-width">Width (px)</label>
        <input id="ect-width" class="input" type="number" min="50" max="3000" value="${initialPreset.width}">
      </div>
      <div class="option-field">
        <label for="ect-height">Height (px)</label>
        <input id="ect-height" class="input" type="number" min="50" max="3000" value="${initialPreset.height}">
      </div>
      <div class="option-field">
        <label for="ect-min-kb">Min KB</label>
        <input id="ect-min-kb" class="input" type="number" min="1" max="5000" value="${initialPreset.minKb}">
      </div>
      <div class="option-field">
        <label for="ect-max-kb">Max KB</label>
        <input id="ect-max-kb" class="input" type="number" min="1" max="5000" value="${initialPreset.maxKb}">
      </div>
    </div>

    <div id="ect-cropper-wrap" hidden></div>

    <div id="ect-error" class="alert alert-error" role="alert" hidden></div>

    <div class="tool-actions">
      <button id="ect-run" type="button" class="btn btn-primary btn-run" disabled>${actionLabel}</button>
      <button id="ect-clear" type="button" class="btn btn-secondary" hidden>Clear</button>
    </div>

    <div id="ect-result" class="result-wrap" hidden aria-live="polite"></div>
  `;

  const dropzone = container.querySelector('#ect-dropzone');
  const fileInput = container.querySelector('#ect-file-input');
  const presetBtns = Array.from(container.querySelectorAll('[data-ect-preset]'));
  const widthEl = container.querySelector('#ect-width');
  const heightEl = container.querySelector('#ect-height');
  const minKbEl = container.querySelector('#ect-min-kb');
  const maxKbEl = container.querySelector('#ect-max-kb');
  const cropperWrap = container.querySelector('#ect-cropper-wrap');
  const errorEl = container.querySelector('#ect-error');
  const runBtn = container.querySelector('#ect-run');
  const clearBtn = container.querySelector('#ect-clear');
  const resultEl = container.querySelector('#ect-result');

  const cropper = createInteractiveCropper(cropperWrap);

  function revokePreview() {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
      previewUrl = null;
    }
  }

  function updateAspect() {
    const w = Number(widthEl.value);
    const h = Number(heightEl.value);
    if (w >= 50 && h >= 50) cropper.setAspect(w, h);
  }

  for (const btn of presetBtns) {
    btn.addEventListener('click', () => {
      const preset = presets.find((p) => p.id === btn.dataset.ectPreset);
      if (!preset) return;
      widthEl.value = String(preset.width);
      heightEl.value = String(preset.height);
      minKbEl.value = String(preset.minKb);
      maxKbEl.value = String(preset.maxKb);
      for (const b of presetBtns) {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', String(active));
      }
      updateAspect();
    });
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
      showError(errorEl, 'Please choose an image first.');
      return;
    }

    const width = Math.round(Number(widthEl.value));
    const height = Math.round(Number(heightEl.value));
    const minKb = Number(minKbEl.value);
    const maxKb = Number(maxKbEl.value);

    if (!Number.isFinite(width) || width < 50 || width > 3000 || !Number.isFinite(height) || height < 50 || height > 3000) {
      showError(errorEl, 'Width and height must be between 50 and 3000 pixels.');
      return;
    }
    if (!Number.isFinite(minKb) || !Number.isFinite(maxKb) || minKb < 1 || maxKb < minKb) {
      showError(errorEl, 'Min KB must be at least 1 and less than or equal to Max KB.');
      return;
    }

    runBtn.disabled = true;
    runBtn.textContent = 'Processing…';

    try {
      const outCanvas = cropper.exportCanvas(width, height);
      if (isCanvasBlank(outCanvas)) {
        throw new Error('This image looks blank. Choose another one.');
      }
      const blob = await canvasToJpegTargetKb(outCanvas, minKb, maxKb);

      previewUrl = URL.createObjectURL(blob);
      resultEl.hidden = false;
      resultEl.innerHTML = `
        <div class="alert alert-success">
          Ready! ${width} × ${height} px · Before: ${formatBytes(currentFile.size)} → After: ${formatBytes(blob.size)}
        </div>
        <div class="result-preview-row">
          <img class="result-thumb" src="${previewUrl}" alt="${resultAlt}" width="${Math.min(180, width)}">
          <button type="button" class="btn btn-primary" id="ect-download">Download ${outputFilename} (${formatBytes(blob.size)})</button>
        </div>
      `;

      resultEl.querySelector('#ect-download').addEventListener('click', () => {
        downloadBlob(blob, outputFilename);
      });
    } catch (err) {
      showError(errorEl, err?.message || 'Could not process image.');
    } finally {
      runBtn.disabled = !currentFile;
      runBtn.textContent = actionLabel;
    }
  });
}
