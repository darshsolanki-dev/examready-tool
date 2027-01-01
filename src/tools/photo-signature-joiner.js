import { downloadBlob, formatBytes } from '/assets/js/files.js';
import { canvasToJpegTargetKb, isCanvasBlank, loadImageFromFile } from '/assets/js/image-kb.js';
import { createInteractiveCropper } from '/assets/js/cropper.js';
import { clearError, showError } from '/assets/js/ui.js';

export function mount(container) {
  let photoFile = null;
  let signFile = null;
  let previewUrl = null;

  container.innerHTML = `
    <div class="tool-options">
      <div>
        <div id="psj-photo-dz" class="dropzone" tabindex="0" role="button" aria-label="Select photo">
          <input id="psj-photo-input" class="sr-only" type="file" accept="image/*">
          <span class="dropzone-icon" aria-hidden="true">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
              <polyline points="17 8 12 3 7 8"/>
              <line x1="12" y1="3" x2="12" y2="15"/>
            </svg>
          </span>
          <p class="dropzone-title">1. Drop photo here, or click to choose</p>
          <p class="dropzone-hint">JPG, PNG, or WebP · Up to 25 MB</p>
        </div>
        <div id="psj-photo-crop" hidden style="margin-top: var(--space-3);"></div>
      </div>

      <div>
        <div id="psj-sign-dz" class="dropzone" tabindex="0" role="button" aria-label="Select signature">
          <input id="psj-sign-input" class="sr-only" type="file" accept="image/*">
          <span class="dropzone-icon" aria-hidden="true">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
              <polyline points="17 8 12 3 7 8"/>
              <line x1="12" y1="3" x2="12" y2="15"/>
            </svg>
          </span>
          <p class="dropzone-title">2. Drop signature here, or click to choose</p>
          <p class="dropzone-hint">JPG, PNG, or WebP · Up to 25 MB</p>
        </div>
        <div id="psj-sign-crop" hidden style="margin-top: var(--space-3);"></div>
      </div>
    </div>

    <div class="tool-options">
      <div class="option-field">
        <label for="psj-width">Width (px)</label>
        <input id="psj-width" class="input" type="number" min="100" max="3000" value="350">
      </div>
      <div class="option-field">
        <label for="psj-photo-h">Photo height (px)</label>
        <input id="psj-photo-h" class="input" type="number" min="100" max="3000" value="450">
      </div>
      <div class="option-field">
        <label for="psj-sign-h">Signature height (px)</label>
        <input id="psj-sign-h" class="input" type="number" min="40" max="1500" value="120">
      </div>
      <div class="option-field">
        <label for="psj-min-kb">Min KB</label>
        <input id="psj-min-kb" class="input" type="number" min="1" max="5000" value="20">
      </div>
      <div class="option-field">
        <label for="psj-max-kb">Max KB</label>
        <input id="psj-max-kb" class="input" type="number" min="1" max="5000" value="60">
      </div>
    </div>
    <p class="preset-note">Check your exam notification for exact requirements.</p>

    <div id="psj-error" class="alert alert-error" role="alert" hidden></div>

    <div class="tool-actions">
      <button id="psj-run" type="button" class="btn btn-primary btn-run" disabled>Join Photo &amp; Signature</button>
      <button id="psj-clear" type="button" class="btn btn-secondary" hidden>Clear</button>
    </div>

    <div id="psj-result" class="result-wrap" hidden aria-live="polite"></div>
  `;

  const photoDz = container.querySelector('#psj-photo-dz');
  const photoInput = container.querySelector('#psj-photo-input');
  const photoCropWrap = container.querySelector('#psj-photo-crop');
  const signDz = container.querySelector('#psj-sign-dz');
  const signInput = container.querySelector('#psj-sign-input');
  const signCropWrap = container.querySelector('#psj-sign-crop');

  const widthEl = container.querySelector('#psj-width');
  const photoHEl = container.querySelector('#psj-photo-h');
  const signHEl = container.querySelector('#psj-sign-h');
  const minKbEl = container.querySelector('#psj-min-kb');
  const maxKbEl = container.querySelector('#psj-max-kb');
  const errorEl = container.querySelector('#psj-error');
  const runBtn = container.querySelector('#psj-run');
  const clearBtn = container.querySelector('#psj-clear');
  const resultEl = container.querySelector('#psj-result');

  const photoCropper = createInteractiveCropper(photoCropWrap);
  const signCropper = createInteractiveCropper(signCropWrap);

  function revokePreview() {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
      previewUrl = null;
    }
  }

  function updateAspects() {
    const w = Number(widthEl.value);
    const ph = Number(photoHEl.value);
    const sh = Number(signHEl.value);
    if (w >= 100 && ph >= 100) photoCropper.setAspect(w, ph);
    if (w >= 100 && sh >= 40) signCropper.setAspect(w, sh);
  }

  function syncButtons() {
    runBtn.disabled = !(photoFile && signFile);
    clearBtn.hidden = !(photoFile || signFile);
  }

  widthEl.addEventListener('input', updateAspects);
  photoHEl.addEventListener('input', updateAspects);
  signHEl.addEventListener('input', updateAspects);

  function bindDropzone(dz, input, onFile) {
    dz.addEventListener('click', (e) => {
      if (e.target !== input) input.click();
    });
    dz.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        input.click();
      }
    });
    input.addEventListener('change', () => {
      onFile(input.files?.[0]);
      input.value = '';
    });
    dz.addEventListener('dragover', (e) => {
      e.preventDefault();
      dz.classList.add('is-dragover');
    });
    dz.addEventListener('dragleave', () => dz.classList.remove('is-dragover'));
    dz.addEventListener('drop', (e) => {
      e.preventDefault();
      dz.classList.remove('is-dragover');
      onFile(e.dataTransfer?.files?.[0]);
    });
  }

  bindDropzone(photoDz, photoInput, async (file) => {
    clearError(errorEl);
    revokePreview();
    resultEl.hidden = true;
    resultEl.innerHTML = '';
    if (!file) return;
    try {
      const img = await loadImageFromFile(file, 'image/*');
      photoFile = file;
      photoCropWrap.hidden = false;
      updateAspects();
      photoCropper.setImage(img);
    } catch (err) {
      photoFile = null;
      photoCropWrap.hidden = true;
      showError(errorEl, err?.message || 'Could not load photo.');
    }
    syncButtons();
  });

  bindDropzone(signDz, signInput, async (file) => {
    clearError(errorEl);
    revokePreview();
    resultEl.hidden = true;
    resultEl.innerHTML = '';
    if (!file) return;
    try {
      const img = await loadImageFromFile(file, 'image/*');
      signFile = file;
      signCropWrap.hidden = false;
      updateAspects();
      signCropper.setImage(img);
    } catch (err) {
      signFile = null;
      signCropWrap.hidden = true;
      showError(errorEl, err?.message || 'Could not load signature.');
    }
    syncButtons();
  });

  clearBtn.addEventListener('click', () => {
    photoFile = null;
    signFile = null;
    revokePreview();
    clearError(errorEl);
    photoCropWrap.hidden = true;
    signCropWrap.hidden = true;
    resultEl.hidden = true;
    resultEl.innerHTML = '';
    syncButtons();
  });

  runBtn.addEventListener('click', async () => {
    clearError(errorEl);
    revokePreview();
    resultEl.hidden = true;
    resultEl.innerHTML = '';

    if (!photoFile || !signFile) {
      showError(errorEl, 'Please choose both a photo and a signature.');
      return;
    }

    const width = Math.round(Number(widthEl.value));
    const photoH = Math.round(Number(photoHEl.value));
    const signH = Math.round(Number(signHEl.value));
    const minKb = Number(minKbEl.value);
    const maxKb = Number(maxKbEl.value);

    if (
      !Number.isFinite(width) || width < 100 || width > 3000 ||
      !Number.isFinite(photoH) || photoH < 100 || photoH > 3000 ||
      !Number.isFinite(signH) || signH < 40 || signH > 1500
    ) {
      showError(errorEl, 'Please enter valid pixel dimensions.');
      return;
    }
    if (!Number.isFinite(minKb) || !Number.isFinite(maxKb) || minKb < 1 || maxKb < minKb) {
      showError(errorEl, 'Min KB must be at least 1 and less than or equal to Max KB.');
      return;
    }

    runBtn.disabled = true;
    runBtn.textContent = 'Processing…';

    try {
      const pCanvas = photoCropper.exportCanvas(width, photoH);
      if (isCanvasBlank(pCanvas)) {
        throw new Error('This image looks blank. Choose another one.');
      }
      const sCanvas = signCropper.exportCanvas(width, signH);
      if (isCanvasBlank(sCanvas)) {
        throw new Error('This image looks blank. Choose another one.');
      }

      const totalH = photoH + signH;
      const outCanvas = document.createElement('canvas');
      outCanvas.width = width;
      outCanvas.height = totalH;
      const ctx = outCanvas.getContext('2d');
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, width, totalH);
      ctx.drawImage(pCanvas, 0, 0);
      ctx.fillStyle = '#D0D5DD';
      ctx.fillRect(0, photoH, width, 1);
      ctx.drawImage(sCanvas, 0, photoH + 1, width, signH - 1);

      const blob = await canvasToJpegTargetKb(outCanvas, minKb, maxKb);
      const beforeTotal = photoFile.size + signFile.size;
      previewUrl = URL.createObjectURL(blob);

      resultEl.hidden = false;
      resultEl.innerHTML = `
        <div class="alert alert-success">
          Ready! ${width} × ${totalH} px · Before: ${formatBytes(beforeTotal)} → After: ${formatBytes(blob.size)}
        </div>
        <div class="result-preview-row">
          <img class="result-thumb" src="${previewUrl}" alt="Joined photo and signature preview" width="${Math.min(140, width)}">
          <button type="button" class="btn btn-primary" id="psj-download">Download photo-signature.jpg (${formatBytes(blob.size)})</button>
        </div>
      `;

      resultEl.querySelector('#psj-download').addEventListener('click', () => {
        downloadBlob(blob, 'photo-signature.jpg');
      });
    } catch (err) {
      showError(errorEl, err?.message || 'Could not join photo and signature.');
    } finally {
      syncButtons();
      runBtn.textContent = 'Join Photo & Signature';
    }
  });
}
