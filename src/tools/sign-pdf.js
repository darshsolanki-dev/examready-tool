import { PDFDocument } from '/vendor/pdf-lib/pdf-lib.esm.min.js';
import { MAX_FILE_BYTES, downloadBlob, formatBytes, validateFile } from '/assets/js/files.js';
import { loadImageFromFile } from '/assets/js/image-kb.js';
import { loadPdfLibDoc } from '/assets/js/pdf-utils.js';
import { clearError, renderEncryptedError, showError } from '/assets/js/ui.js';

export function mount(container) {
  let pdfFile = null;
  let totalPages = 1;
  let uploadedSigImg = null;
  let hasDrawn = false;
  let sigMode = 'draw';

  container.innerHTML = `
    <div id="sp-dropzone" class="dropzone" tabindex="0" role="button" aria-label="Select a PDF file">
      <input id="sp-file-input" class="sr-only" type="file" accept=".pdf,application/pdf">
      <span class="dropzone-icon" aria-hidden="true">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
          <polyline points="17 8 12 3 7 8"/>
          <line x1="12" y1="3" x2="12" y2="15"/>
        </svg>
      </span>
      <p class="dropzone-title">Drop a PDF here, or click to choose</p>
      <p class="dropzone-hint">Up to 25 MB · Processed locally in your browser</p>
    </div>

    <p id="sp-file-info" class="preset-note" hidden></p>

    <div class="preset-buttons" role="group" aria-label="Signature source">
      <button type="button" class="filter-btn is-active" data-sig-mode="draw" aria-pressed="true">Draw signature</button>
      <button type="button" class="filter-btn" data-sig-mode="upload" aria-pressed="false">Upload signature image</button>
    </div>

    <div id="sp-draw-panel">
      <div class="cropper-stage-wrap" style="flex-direction: column; align-items: center; gap: var(--space-3);">
        <canvas id="sp-pad" width="320" height="130" style="max-width: 100%; background: #FFFFFF; border: 1px solid var(--border-strong); border-radius: 8px; touch-action: none; cursor: crosshair;"></canvas>
        <button type="button" id="sp-pad-clear" class="btn btn-secondary btn-sm">Clear pad</button>
      </div>
    </div>

    <div id="sp-upload-panel" hidden>
      <div class="option-field">
        <label for="sp-sig-input">Choose signature image (PNG or JPG)</label>
        <input id="sp-sig-input" class="input" type="file" accept="image/*">
      </div>
    </div>

    <div class="tool-options">
      <div class="option-field">
        <label for="sp-page">Page number</label>
        <input id="sp-page" class="input" type="number" min="1" max="1" value="1">
      </div>
      <div class="option-field">
        <label for="sp-pos">Position on page</label>
        <select id="sp-pos" class="select">
          <option value="bottom-right" selected>Bottom right</option>
          <option value="bottom-left">Bottom left</option>
          <option value="bottom-center">Bottom center</option>
          <option value="center">Center</option>
        </select>
      </div>
      <div class="option-field">
        <label for="sp-width">Signature width (pt)</label>
        <input id="sp-width" class="input" type="number" min="40" max="400" value="140">
      </div>
    </div>

    <div id="sp-error" class="alert alert-error" role="alert" hidden></div>

    <div class="tool-actions">
      <button id="sp-run" type="button" class="btn btn-primary btn-run" disabled>Sign PDF</button>
      <button id="sp-clear" type="button" class="btn btn-secondary" hidden>Clear</button>
    </div>

    <div id="sp-result" class="result-wrap" hidden aria-live="polite"></div>
  `;

  const dropzone = container.querySelector('#sp-dropzone');
  const fileInput = container.querySelector('#sp-file-input');
  const fileInfo = container.querySelector('#sp-file-info');
  const modeBtns = Array.from(container.querySelectorAll('[data-sig-mode]'));
  const drawPanel = container.querySelector('#sp-draw-panel');
  const uploadPanel = container.querySelector('#sp-upload-panel');
  const pad = container.querySelector('#sp-pad');
  const padCtx = pad.getContext('2d');
  const padClear = container.querySelector('#sp-pad-clear');
  const sigInput = container.querySelector('#sp-sig-input');
  const pageEl = container.querySelector('#sp-page');
  const posEl = container.querySelector('#sp-pos');
  const widthEl = container.querySelector('#sp-width');
  const errorEl = container.querySelector('#sp-error');
  const runBtn = container.querySelector('#sp-run');
  const clearBtn = container.querySelector('#sp-clear');
  const resultEl = container.querySelector('#sp-result');

  // Drawing pad setup
  padCtx.lineWidth = 2.5;
  padCtx.lineCap = 'round';
  padCtx.lineJoin = 'round';
  padCtx.strokeStyle = '#0F1F3D';

  let drawing = false;
  function padCoords(e) {
    const rect = pad.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * pad.width,
      y: ((e.clientY - rect.top) / rect.height) * pad.height,
    };
  }

  pad.addEventListener('pointerdown', (e) => {
    drawing = true;
    hasDrawn = true;
    const pt = padCoords(e);
    padCtx.beginPath();
    padCtx.moveTo(pt.x, pt.y);
    pad.setPointerCapture(e.pointerId);
  });

  pad.addEventListener('pointermove', (e) => {
    if (!drawing) return;
    const pt = padCoords(e);
    padCtx.lineTo(pt.x, pt.y);
    padCtx.stroke();
  });

  const stopDraw = () => {
    drawing = false;
  };
  pad.addEventListener('pointerup', stopDraw);
  pad.addEventListener('pointercancel', stopDraw);

  padClear.addEventListener('click', () => {
    padCtx.clearRect(0, 0, pad.width, pad.height);
    hasDrawn = false;
  });

  for (const btn of modeBtns) {
    btn.addEventListener('click', () => {
      sigMode = btn.dataset.sigMode || 'draw';
      for (const b of modeBtns) {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', String(active));
      }
      drawPanel.hidden = sigMode !== 'draw';
      uploadPanel.hidden = sigMode !== 'upload';
    });
  }

  sigInput.addEventListener('change', async () => {
    clearError(errorEl);
    const f = sigInput.files?.[0];
    if (!f) {
      uploadedSigImg = null;
      return;
    }
    try {
      uploadedSigImg = await loadImageFromFile(f, 'image/*');
    } catch (err) {
      uploadedSigImg = null;
      showError(errorEl, err?.message || 'Could not load signature image.');
    }
  });

  async function handlePdf(file) {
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
      pdfFile = file;
      totalPages = doc.getPageCount();
      pageEl.max = String(totalPages);
      if (Number(pageEl.value) > totalPages) pageEl.value = String(totalPages);
      fileInfo.textContent = `Selected: ${file.name} (${formatBytes(file.size)}, ${totalPages} page${totalPages > 1 ? 's' : ''})`;
      fileInfo.hidden = false;
      runBtn.disabled = false;
      clearBtn.hidden = false;
    } catch (e) {
      pdfFile = null;
      fileInfo.hidden = true;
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
    handlePdf(fileInput.files?.[0]);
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
    handlePdf(e.dataTransfer?.files?.[0]);
  });

  clearBtn.addEventListener('click', () => {
    pdfFile = null;
    fileInfo.hidden = true;
    resultEl.hidden = true;
    resultEl.innerHTML = '';
    clearError(errorEl);
    runBtn.disabled = true;
    clearBtn.hidden = true;
  });

  async function getSignaturePngBytes() {
    if (sigMode === 'draw') {
      if (!hasDrawn) {
        throw new Error('Please draw your signature on the pad first.');
      }
      const blob = await new Promise((resolve, reject) => {
        pad.toBlob((b) => (b ? resolve(b) : reject(new Error('Could not read drawn signature.'))), 'image/png');
      });
      return new Uint8Array(await blob.arrayBuffer());
    }

    if (!uploadedSigImg) {
      throw new Error('Please choose a signature image first.');
    }
    const c = document.createElement('canvas');
    c.width = uploadedSigImg.naturalWidth;
    c.height = uploadedSigImg.naturalHeight;
    c.getContext('2d').drawImage(uploadedSigImg, 0, 0);
    const blob = await new Promise((resolve, reject) => {
      c.toBlob((b) => (b ? resolve(b) : reject(new Error('Could not encode signature image.'))), 'image/png');
    });
    return new Uint8Array(await blob.arrayBuffer());
  }

  runBtn.addEventListener('click', async () => {
    clearError(errorEl);
    resultEl.hidden = true;
    resultEl.innerHTML = '';
    if (!pdfFile) {
      showError(errorEl, 'Please choose a PDF file first.');
      return;
    }

    const pageNum = Math.max(1, Math.min(totalPages, Math.round(Number(pageEl.value) || 1)));
    const sigWidth = Math.max(40, Math.min(400, Number(widthEl.value) || 140));
    const pos = posEl.value || 'bottom-right';

    runBtn.disabled = true;
    runBtn.textContent = 'Signing…';

    try {
      const sigPngBytes = await getSignaturePngBytes();
      const pdfDoc = await loadPdfLibDoc(pdfFile);
      const sigImg = await pdfDoc.embedPng(sigPngBytes);
      const page = pdfDoc.getPages()[pageNum - 1];
      const { width: pw, height: ph } = page.getSize();

      const drawW = Math.min(sigWidth, pw - 40);
      const drawH = (sigImg.height / sigImg.width) * drawW;
      const margin = 32;

      let x = pw - margin - drawW;
      let y = margin;
      if (pos === 'bottom-left') {
        x = margin;
      } else if (pos === 'bottom-center') {
        x = (pw - drawW) / 2;
      } else if (pos === 'center') {
        x = (pw - drawW) / 2;
        y = (ph - drawH) / 2;
      }

      page.drawImage(sigImg, { x, y, width: drawW, height: drawH });
      const outBytes = await pdfDoc.save();
      const blob = new Blob([outBytes], { type: 'application/pdf' });
      const baseName = pdfFile.name.replace(/\.pdf$/i, '') || 'document';
      const outName = `${baseName}-signed.pdf`;

      resultEl.hidden = false;
      resultEl.innerHTML = `
        <div class="alert alert-success">
          Ready! Before: ${formatBytes(pdfFile.size)} → After: ${formatBytes(blob.size)}
        </div>
        <div class="result-downloads">
          <button type="button" class="btn btn-primary" id="sp-download">Download ${outName} (${formatBytes(blob.size)})</button>
        </div>
      `;
      resultEl.querySelector('#sp-download').addEventListener('click', () => {
        downloadBlob(blob, outName);
      });
    } catch (err) {
      if (err && err.code === 'ENCRYPTED_PDF') {
        renderEncryptedError(errorEl, err.message);
      } else {
        showError(errorEl, err?.message || 'Could not sign PDF.');
      }
    } finally {
      runBtn.disabled = !pdfFile;
      runBtn.textContent = 'Sign PDF';
    }
  });
}
