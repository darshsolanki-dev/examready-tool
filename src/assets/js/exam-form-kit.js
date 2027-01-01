import { downloadBlob, formatBytes } from './files.js';
import { canvasToJpegTargetKb, isCanvasBlank, loadImageFromFile } from './image-kb.js';
import { createInteractiveCropper } from './cropper.js';
import { loadJsZip } from './pdf-utils.js';
import { clearError, showError } from './ui.js';

const STEPS = [
  {
    id: 'photo',
    stepNum: 1,
    title: 'Step 1: Passport Photo',
    filename: 'passport-photo.jpg',
    width: 350,
    height: 450,
    minKb: 20,
    maxKb: 50,
  },
  {
    id: 'signature',
    stepNum: 2,
    title: 'Step 2: Signature',
    filename: 'signature.jpg',
    width: 300,
    height: 120,
    minKb: 10,
    maxKb: 20,
  },
  {
    id: 'declaration',
    stepNum: 3,
    title: 'Step 3: Handwritten Declaration',
    filename: 'declaration.jpg',
    width: 800,
    height: 400,
    minKb: 50,
    maxKb: 100,
  },
];

const app = document.getElementById('efk-app');
if (app) {
  initExamFormKit(app);
}

function initExamFormKit(root) {
  root.innerHTML = `
    <p class="preset-note">Default sizes are common examples and are editable. Check your exam notification for exact requirements.</p>
    <div id="efk-steps" style="display: flex; flex-direction: column; gap: var(--space-5);"></div>
    <div id="efk-error" class="alert alert-error" role="alert" hidden></div>
    <div class="tool-actions">
      <button id="efk-zip-btn" type="button" class="btn btn-primary btn-run" disabled>Download All as ZIP (0/3 ready)</button>
    </div>
    <div id="efk-result" class="result-wrap" hidden aria-live="polite"></div>
  `;

  const stepsContainer = root.querySelector('#efk-steps');
  const errorEl = root.querySelector('#efk-error');
  const zipBtn = root.querySelector('#efk-zip-btn');
  const resultEl = root.querySelector('#efk-result');

  const state = {};

  function updateZipButton() {
    const readyCount = STEPS.filter((s) => Boolean(state[s.id]?.file)).length;
    zipBtn.disabled = readyCount < STEPS.length;
    zipBtn.textContent =
      readyCount === STEPS.length
        ? 'Download All as ZIP (3/3 ready)'
        : `Download All as ZIP (${readyCount}/3 ready)`;
  }

  for (const cfg of STEPS) {
    const section = document.createElement('section');
    section.className = 'card';
    section.style.padding = 'var(--space-5)';
    section.innerHTML = `
      <h2 style="margin-bottom: var(--space-3); font-size: var(--text-lg);">${cfg.title}</h2>
      <div id="efk-dz-${cfg.id}" class="dropzone" tabindex="0" role="button" aria-label="Select ${cfg.title} image" style="min-height: 130px; padding: var(--space-4);">
        <input id="efk-in-${cfg.id}" class="sr-only" type="file" accept="image/*">
        <p class="dropzone-title">Drop ${cfg.id} image here, or click to choose</p>
        <p class="dropzone-hint" id="efk-hint-${cfg.id}">JPG, PNG, or WebP · Up to 25 MB</p>
      </div>
      <div class="tool-options" style="margin-top: var(--space-4);">
        <div class="option-field">
          <label for="efk-w-${cfg.id}">Width (px)</label>
          <input id="efk-w-${cfg.id}" class="input" type="number" min="50" max="3000" value="${cfg.width}">
        </div>
        <div class="option-field">
          <label for="efk-h-${cfg.id}">Height (px)</label>
          <input id="efk-h-${cfg.id}" class="input" type="number" min="50" max="3000" value="${cfg.height}">
        </div>
        <div class="option-field">
          <label for="efk-min-${cfg.id}">Min KB</label>
          <input id="efk-min-${cfg.id}" class="input" type="number" min="1" max="5000" value="${cfg.minKb}">
        </div>
        <div class="option-field">
          <label for="efk-max-${cfg.id}">Max KB</label>
          <input id="efk-max-${cfg.id}" class="input" type="number" min="1" max="5000" value="${cfg.maxKb}">
        </div>
      </div>
      <div id="efk-crop-${cfg.id}" hidden style="margin-top: var(--space-4);"></div>
    `;
    stepsContainer.append(section);

    const dz = section.querySelector(`#efk-dz-${cfg.id}`);
    const input = section.querySelector(`#efk-in-${cfg.id}`);
    const hint = section.querySelector(`#efk-hint-${cfg.id}`);
    const wEl = section.querySelector(`#efk-w-${cfg.id}`);
    const hEl = section.querySelector(`#efk-h-${cfg.id}`);
    const minEl = section.querySelector(`#efk-min-${cfg.id}`);
    const maxEl = section.querySelector(`#efk-max-${cfg.id}`);
    const cropWrap = section.querySelector(`#efk-crop-${cfg.id}`);

    const cropper = createInteractiveCropper(cropWrap);
    cropper.setAspect(cfg.width, cfg.height);
    state[cfg.id] = { cfg, file: null, cropper, wEl, hEl, minEl, maxEl };

    const updateAspect = () => {
      const w = Number(wEl.value);
      const h = Number(hEl.value);
      if (w >= 50 && h >= 50) cropper.setAspect(w, h);
    };
    wEl.addEventListener('input', updateAspect);
    hEl.addEventListener('input', updateAspect);

    const onFile = async (file) => {
      clearError(errorEl);
      resultEl.hidden = true;
      resultEl.innerHTML = '';
      if (!file) return;
      try {
        const img = await loadImageFromFile(file, 'image/*');
        state[cfg.id].file = file;
        hint.textContent = `Selected: ${file.name} (${formatBytes(file.size)})`;
        cropWrap.hidden = false;
        updateAspect();
        cropper.setImage(img);
      } catch (err) {
        state[cfg.id].file = null;
        cropWrap.hidden = true;
        showError(errorEl, `${cfg.title}: ${err?.message || 'Could not load image.'}`);
      }
      updateZipButton();
    };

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

  zipBtn.addEventListener('click', async () => {
    clearError(errorEl);
    resultEl.hidden = true;
    resultEl.innerHTML = '';

    zipBtn.disabled = true;
    zipBtn.textContent = 'Building ZIP…';

    try {
      const JSZip = await loadJsZip();
      const zip = new JSZip();
      const summaryLines = [];

      for (const cfg of STEPS) {
        const s = state[cfg.id];
        if (!s.file) throw new Error(`Please select an image for ${cfg.title}.`);

        const width = Math.round(Number(s.wEl.value));
        const height = Math.round(Number(s.hEl.value));
        const minKb = Number(s.minEl.value);
        const maxKb = Number(s.maxEl.value);

        if (!Number.isFinite(width) || width < 50 || width > 3000 || !Number.isFinite(height) || height < 50 || height > 3000) {
          throw new Error(`${cfg.title}: Width and height must be between 50 and 3000 pixels.`);
        }
        if (!Number.isFinite(minKb) || !Number.isFinite(maxKb) || minKb < 1 || maxKb < minKb) {
          throw new Error(`${cfg.title}: Min KB must be at least 1 and <= Max KB.`);
        }

        const outCanvas = s.cropper.exportCanvas(width, height);
        if (isCanvasBlank(outCanvas)) {
          throw new Error(`${cfg.title}: This image looks blank. Choose another one.`);
        }
        const blob = await canvasToJpegTargetKb(outCanvas, minKb, maxKb);
        zip.file(cfg.filename, blob);
        summaryLines.push(`${cfg.filename}: ${width}×${height} px, ${formatBytes(blob.size)}`);
      }

      const zipBlob = await zip.generateAsync({ type: 'blob' });
      resultEl.hidden = false;
      resultEl.innerHTML = `
        <div class="alert alert-success">
          <strong>All 3 files ready!</strong> ${summaryLines.join(' · ')}
        </div>
        <div class="result-downloads">
          <button type="button" class="btn btn-primary" id="efk-download-zip">Download exam-form-kit.zip (${formatBytes(zipBlob.size)})</button>
        </div>
      `;
      resultEl.querySelector('#efk-download-zip').addEventListener('click', () => {
        downloadBlob(zipBlob, 'exam-form-kit.zip');
      });
    } catch (err) {
      showError(errorEl, err?.message || 'Could not create Exam Form Kit ZIP.');
    } finally {
      updateZipButton();
    }
  });
}
