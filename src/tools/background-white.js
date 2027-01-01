import { downloadBlob, formatBytes } from '/assets/js/files.js';
import { isCanvasBlank, loadImageFromFile } from '/assets/js/image-kb.js';
import { clearError, showError } from '/assets/js/ui.js';

export function mount(container) {
  let currentFile = null;
  let loadedImg = null;
  let pickedColor = { r: 255, g: 255, b: 255 };
  let previewUrl = null;

  container.innerHTML = `
    <div id="bw-dropzone" class="dropzone" tabindex="0" role="button" aria-label="Select a photo with a plain background">
      <input id="bw-file-input" class="sr-only" type="file" accept="image/*">
      <span class="dropzone-icon" aria-hidden="true">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
          <polyline points="17 8 12 3 7 8"/>
          <line x1="12" y1="3" x2="12" y2="15"/>
        </svg>
      </span>
      <p class="dropzone-title">Drop a photo here, or click to choose</p>
      <p class="dropzone-hint">Plain backgrounds only · JPG, PNG, or WebP · Up to 25 MB</p>
    </div>

    <div id="bw-editor" hidden>
      <p class="preset-note" style="margin-bottom: var(--space-3);"><strong>Plain backgrounds only.</strong> Click or tap on the background in the image below to pick its color, then adjust tolerance.</p>

      <div class="cropper-stage-wrap" style="margin-bottom: var(--space-4);">
        <canvas id="bw-canvas" style="max-width: 100%; max-height: 360px; cursor: crosshair; border-radius: 6px;"></canvas>
      </div>

      <div class="tool-options">
        <div class="option-field">
          <label>Picked background color</label>
          <div style="display: flex; align-items: center; gap: var(--space-3); min-height: var(--tap-min);">
            <span id="bw-swatch" style="width: 32px; height: 32px; border-radius: 6px; border: 1px solid var(--border-strong); background: #FFFFFF;"></span>
            <span id="bw-rgb" style="font-size: var(--text-sm); color: var(--text-muted);">rgb(255, 255, 255)</span>
          </div>
        </div>
        <div class="option-field">
          <label for="bw-tolerance">Tolerance (<span id="bw-tol-val">35</span>)</label>
          <input id="bw-tolerance" type="range" min="5" max="120" step="1" value="35" style="min-height: var(--tap-min);">
        </div>
        <div class="option-field">
          <label for="bw-max-kb">Max KB</label>
          <input id="bw-max-kb" class="input" type="number" min="10" max="5000" value="200">
        </div>
      </div>
    </div>

    <div id="bw-error" class="alert alert-error" role="alert" hidden></div>

    <div class="tool-actions">
      <button id="bw-run" type="button" class="btn btn-primary btn-run" disabled>Make Background White</button>
      <button id="bw-clear" type="button" class="btn btn-secondary" hidden>Clear</button>
    </div>

    <div id="bw-result" class="result-wrap" hidden aria-live="polite"></div>
  `;

  const dropzone = container.querySelector('#bw-dropzone');
  const fileInput = container.querySelector('#bw-file-input');
  const editorEl = container.querySelector('#bw-editor');
  const canvas = container.querySelector('#bw-canvas');
  const ctx = canvas.getContext('2d');
  const swatchEl = container.querySelector('#bw-swatch');
  const rgbEl = container.querySelector('#bw-rgb');
  const tolEl = container.querySelector('#bw-tolerance');
  const tolValEl = container.querySelector('#bw-tol-val');
  const maxKbEl = container.querySelector('#bw-max-kb');
  const errorEl = container.querySelector('#bw-error');
  const runBtn = container.querySelector('#bw-run');
  const clearBtn = container.querySelector('#bw-clear');
  const resultEl = container.querySelector('#bw-result');

  function revokePreview() {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
      previewUrl = null;
    }
  }

  function updateSwatch() {
    const css = `rgb(${pickedColor.r}, ${pickedColor.g}, ${pickedColor.b})`;
    swatchEl.style.background = css;
    rgbEl.textContent = css;
  }

  function renderPreviewCanvas() {
    if (!loadedImg) return;
    const w = loadedImg.naturalWidth;
    const h = loadedImg.naturalHeight;
    canvas.width = w;
    canvas.height = h;
    ctx.drawImage(loadedImg, 0, 0);

    const imgData = ctx.getImageData(0, 0, w, h);
    const data = imgData.data;
    const tol = Number(tolEl.value);
    const softStart = tol * 0.7;

    for (let i = 0; i < data.length; i += 4) {
      const dr = data[i] - pickedColor.r;
      const dg = data[i + 1] - pickedColor.g;
      const db = data[i + 2] - pickedColor.b;
      const dist = Math.sqrt(dr * dr + dg * dg + db * db);

      if (dist <= softStart) {
        data[i] = 255;
        data[i + 1] = 255;
        data[i + 2] = 255;
        data[i + 3] = 255;
      } else if (dist <= tol) {
        const t = 1 - (dist - softStart) / Math.max(1, tol - softStart);
        data[i] = Math.round(data[i] + (255 - data[i]) * t);
        data[i + 1] = Math.round(data[i + 1] + (255 - data[i + 1]) * t);
        data[i + 2] = Math.round(data[i + 2] + (255 - data[i + 2]) * t);
      }
    }

    ctx.putImageData(imgData, 0, 0);
  }

  canvas.addEventListener('click', (e) => {
    if (!loadedImg) return;
    const rect = canvas.getBoundingClientRect();
    const x = Math.max(0, Math.min(loadedImg.naturalWidth - 1, Math.floor(((e.clientX - rect.left) / rect.width) * loadedImg.naturalWidth)));
    const y = Math.max(0, Math.min(loadedImg.naturalHeight - 1, Math.floor(((e.clientY - rect.top) / rect.height) * loadedImg.naturalHeight)));

    // Sample from original image so re-clicking picks true source color
    const tmp = document.createElement('canvas');
    tmp.width = 1;
    tmp.height = 1;
    const tctx = tmp.getContext('2d');
    tctx.drawImage(loadedImg, x, y, 1, 1, 0, 0, 1, 1);
    const [r, g, b] = tctx.getImageData(0, 0, 1, 1).data;
    pickedColor = { r, g, b };
    updateSwatch();
    renderPreviewCanvas();
  });

  tolEl.addEventListener('input', () => {
    tolValEl.textContent = tolEl.value;
    renderPreviewCanvas();
  });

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

      // Default pick from top-left pixel
      const tmp = document.createElement('canvas');
      tmp.width = 1;
      tmp.height = 1;
      tmp.getContext('2d').drawImage(img, 0, 0, 1, 1, 0, 0, 1, 1);
      const [r, g, b] = tmp.getContext('2d').getImageData(0, 0, 1, 1).data;
      pickedColor = { r, g, b };
      updateSwatch();

      editorEl.hidden = false;
      renderPreviewCanvas();
      runBtn.disabled = false;
      clearBtn.hidden = false;
    } catch (err) {
      currentFile = null;
      loadedImg = null;
      editorEl.hidden = true;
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
    editorEl.hidden = true;
    resultEl.hidden = true;
    resultEl.innerHTML = '';
    runBtn.disabled = true;
    clearBtn.hidden = true;
  });

  function canvasToJpeg(c, quality) {
    return new Promise((resolve, reject) => {
      c.toBlob(
        (b) => (b ? resolve(b) : reject(new Error('Could not encode JPEG.'))),
        'image/jpeg',
        quality,
      );
    });
  }

  async function encodeUnderMaxKb(sourceCanvas, maxKb) {
    const maxBytes = Math.round(maxKb * 1024);
    let working = sourceCanvas;

    for (let step = 0; step < 8; step += 1) {
      const lowBlob = await canvasToJpeg(working, 0.1);
      if (lowBlob.size <= maxBytes) {
        let low = 0.1;
        let high = 0.95;
        let best = lowBlob;
        for (let i = 0; i < 8; i += 1) {
          const mid = (low + high) / 2;
          const b = await canvasToJpeg(working, mid);
          if (b.size <= maxBytes) {
            best = b;
            low = mid;
          } else {
            high = mid;
          }
        }
        return { blob: best, width: working.width, height: working.height };
      }

      const nextW = Math.round(working.width * 0.8);
      const nextH = Math.round(working.height * 0.8);
      if (nextW < 100 || nextH < 100) break;

      const scaled = document.createElement('canvas');
      scaled.width = nextW;
      scaled.height = nextH;
      const sctx = scaled.getContext('2d');
      sctx.fillStyle = '#FFFFFF';
      sctx.fillRect(0, 0, nextW, nextH);
      sctx.drawImage(working, 0, 0, nextW, nextH);
      working = scaled;
    }

    throw new Error(`Could not reduce image to ${maxKb} KB or less. Try increasing Max KB.`);
  }

  runBtn.addEventListener('click', async () => {
    clearError(errorEl);
    revokePreview();
    resultEl.hidden = true;
    resultEl.innerHTML = '';

    if (!currentFile || !loadedImg) {
      showError(errorEl, 'Please choose a photo first.');
      return;
    }

    const maxKb = Number(maxKbEl.value);
    if (!Number.isFinite(maxKb) || maxKb < 10 || maxKb > 5000) {
      showError(errorEl, 'Max KB must be between 10 and 5000.');
      return;
    }

    runBtn.disabled = true;
    runBtn.textContent = 'Processing…';

    try {
      renderPreviewCanvas();
      if (isCanvasBlank(canvas)) {
        throw new Error('This image looks blank. Lower the tolerance or choose another photo.');
      }

      const { blob, width, height } = await encodeUnderMaxKb(canvas, maxKb);

      previewUrl = URL.createObjectURL(blob);
      resultEl.hidden = false;
      resultEl.innerHTML = `
        <div class="alert alert-success">
          Ready! ${width} × ${height} px · Before: ${formatBytes(currentFile.size)} → After: ${formatBytes(blob.size)}
        </div>
        <div class="result-preview-row">
          <img class="result-thumb" src="${previewUrl}" alt="White background preview" width="140">
          <button type="button" class="btn btn-primary" id="bw-download">Download white-background.jpg (${formatBytes(blob.size)})</button>
        </div>
      `;

      resultEl.querySelector('#bw-download').addEventListener('click', () => {
        downloadBlob(blob, 'white-background.jpg');
      });
    } catch (err) {
      showError(errorEl, err?.message || 'Could not process image.');
    } finally {
      runBtn.disabled = !currentFile;
      runBtn.textContent = 'Make Background White';
    }
  });
}
