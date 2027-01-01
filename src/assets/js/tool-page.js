import { MAX_FILE_BYTES, downloadBlob, formatBytes, validateFile } from './files.js';
import { clearError, renderEncryptedError, setProgress, showError } from './ui.js';

const app = document.getElementById('tool-app');

if (app) {
  initToolPage(app);
}

async function initToolPage(root) {
  const slug = root.dataset.slug;
  const accept = root.dataset.accept || '';
  const multiple = root.dataset.multiple === 'true';
  const minFiles = Number.parseInt(root.dataset.minFiles || '1', 10);
  const actionLabel = root.dataset.actionLabel || 'Process';

  const dropzone = document.getElementById('tool-dropzone');
  const fileInput = document.getElementById('tool-file-input');
  const fileListEl = document.getElementById('tool-file-list');
  const optionsEl = document.getElementById('tool-options');
  const errorEl = document.getElementById('tool-error');
  const runBtn = document.getElementById('tool-run');
  const clearBtn = document.getElementById('tool-clear');
  const progressWrap = document.getElementById('tool-progress');
  const progressBar = document.getElementById('tool-progress-bar');
  const progressLabel = document.getElementById('tool-progress-label');
  const resultEl = document.getElementById('tool-result');

  let mod;
  try {
    mod = await import(`/tools/${slug}.js`);
  } catch (err) {
    showError(errorEl, 'Could not load this tool. Please refresh the page and try again.');
    return;
  }

  // Text/calculator tools may export mount(container) instead of run()
  if (typeof mod.mount === 'function') {
    root.innerHTML = '';
    mod.mount(root);
    return;
  }

  let selectedFiles = [];
  const optionValues = {};
  let optionDefaults = {};
  try {
    if (root.dataset.optionDefaults) {
      optionDefaults = JSON.parse(root.dataset.optionDefaults);
    }
  } catch {}

  // Render options from module.options
  const opts = Array.isArray(mod.options) ? mod.options : [];
  if (opts.length > 0 && optionsEl) {
    optionsEl.hidden = false;
    for (const opt of opts) {
      optionValues[opt.id] = optionDefaults[opt.id] !== undefined ? optionDefaults[opt.id] : (opt.default ?? '');
      let input;
      const field = document.createElement('div');
      field.className = 'option-field';

      if (opt.type === 'checkbox') {
        field.className = 'option-field option-field--checkbox';
        const cbLabel = document.createElement('label');
        cbLabel.className = 'checkbox-field';
        cbLabel.setAttribute('for', `opt-${opt.id}`);

        input = document.createElement('input');
        input.type = 'checkbox';
        input.id = `opt-${opt.id}`;
        input.checked = Boolean(opt.default);
        input.addEventListener('change', () => {
          optionValues[opt.id] = input.checked;
        });

        const textSpan = document.createElement('span');
        textSpan.textContent = opt.label;
        cbLabel.append(input, textSpan);
        field.append(cbLabel);
        optionsEl.append(field);
        continue;
      }

      const label = document.createElement('label');
      label.setAttribute('for', `opt-${opt.id}`);
      label.textContent = opt.label;
      field.append(label);

      if (opt.type === 'select' && Array.isArray(opt.choices)) {
        input = document.createElement('select');
        input.className = 'select';
        for (const choice of opt.choices) {
          const o = document.createElement('option');
          o.value = typeof choice === 'object' ? choice.value : choice;
          o.textContent = typeof choice === 'object' ? choice.label : choice;
          if (o.value === String(optionValues[opt.id])) o.selected = true;
          input.append(o);
        }
      } else {
        input = document.createElement('input');
        input.className = 'input';
        input.type = opt.type || 'text';
        input.value = optionValues[opt.id];
        if (opt.type === 'password') input.autocomplete = 'off';
        if (opt.placeholder) input.placeholder = opt.placeholder;
        if (opt.min !== undefined) input.min = String(opt.min);
        if (opt.max !== undefined) input.max = String(opt.max);
      }

      input.id = `opt-${opt.id}`;
      input.addEventListener('change', () => {
        optionValues[opt.id] = opt.type === 'checkbox' ? input.checked : input.value;
      });
      input.addEventListener('input', () => {
        if (opt.type !== 'checkbox') optionValues[opt.id] = input.value;
      });

      field.append(input);
      optionsEl.append(field);
    }
  }

  function renderFileList() {
    fileListEl.innerHTML = '';
    fileListEl.hidden = selectedFiles.length === 0;
    clearBtn.hidden = selectedFiles.length === 0;
    runBtn.disabled = selectedFiles.length < minFiles;

    selectedFiles.forEach((file, idx) => {
      const li = document.createElement('li');
      li.className = 'file-item';

      const info = document.createElement('div');
      info.className = 'file-item-info';

      const nameSpan = document.createElement('span');
      nameSpan.className = 'file-item-name';
      nameSpan.textContent = file.name;

      const sizeSpan = document.createElement('span');
      sizeSpan.className = 'file-item-size';
      sizeSpan.textContent = formatBytes(file.size);

      info.append(nameSpan, sizeSpan);
      li.append(info);

      const controls = document.createElement('div');
      controls.className = 'file-item-controls';

      if (multiple && selectedFiles.length > 1) {
        const upBtn = document.createElement('button');
        upBtn.type = 'button';
        upBtn.className = 'btn btn-secondary btn-sm';
        upBtn.textContent = 'Up';
        upBtn.setAttribute('aria-label', `Move ${file.name} up`);
        upBtn.disabled = idx === 0;
        upBtn.addEventListener('click', () => {
          [selectedFiles[idx - 1], selectedFiles[idx]] = [selectedFiles[idx], selectedFiles[idx - 1]];
          renderFileList();
        });

        const downBtn = document.createElement('button');
        downBtn.type = 'button';
        downBtn.className = 'btn btn-secondary btn-sm';
        downBtn.textContent = 'Down';
        downBtn.setAttribute('aria-label', `Move ${file.name} down`);
        downBtn.disabled = idx === selectedFiles.length - 1;
        downBtn.addEventListener('click', () => {
          [selectedFiles[idx], selectedFiles[idx + 1]] = [selectedFiles[idx + 1], selectedFiles[idx]];
          renderFileList();
        });

        controls.append(upBtn, downBtn);
      }

      const removeBtn = document.createElement('button');
      removeBtn.type = 'button';
      removeBtn.className = 'btn btn-secondary btn-sm';
      removeBtn.textContent = 'Remove';
      removeBtn.setAttribute('aria-label', `Remove ${file.name}`);
      removeBtn.addEventListener('click', () => {
        selectedFiles.splice(idx, 1);
        clearError(errorEl);
        renderFileList();
      });

      controls.append(removeBtn);
      li.append(controls);
      fileListEl.append(li);
    });
  }

  function hideProgress() {
    if (progressWrap) progressWrap.hidden = true;
    if (progressBar) {
      progressBar.style.width = '0%';
      progressBar.setAttribute('aria-valuenow', '0');
    }
    if (progressLabel) progressLabel.textContent = '';
  }

  function addFiles(fileList) {
    clearError(errorEl);
    hideProgress();
    resultEl.hidden = true;
    resultEl.innerHTML = '';

    const incoming = Array.from(fileList || []);
    if (incoming.length === 0) return;

    const errors = [];
    const valid = [];

    for (const file of incoming) {
      const err = validateFile(file, accept, MAX_FILE_BYTES);
      if (err) {
        errors.push(err);
      } else {
        valid.push(file);
      }
    }

    if (multiple) {
      selectedFiles = selectedFiles.concat(valid);
    } else if (valid.length > 0) {
      selectedFiles = [valid[0]];
    }

    if (errors.length > 0) {
      showError(errorEl, errors[0]);
    }

    renderFileList();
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
    addFiles(fileInput.files);
    fileInput.value = '';
  });

  dropzone.addEventListener('dragover', (e) => {
    e.preventDefault();
    dropzone.classList.add('is-dragover');
  });

  dropzone.addEventListener('dragleave', () => {
    dropzone.classList.remove('is-dragover');
  });

  dropzone.addEventListener('drop', (e) => {
    e.preventDefault();
    dropzone.classList.remove('is-dragover');
    addFiles(e.dataTransfer?.files);
  });

  clearBtn.addEventListener('click', () => {
    selectedFiles = [];
    clearError(errorEl);
    hideProgress();
    resultEl.hidden = true;
    resultEl.innerHTML = '';
    renderFileList();
  });

  runBtn.addEventListener('click', async () => {
    clearError(errorEl);
    resultEl.hidden = true;
    resultEl.innerHTML = '';

    if (selectedFiles.length < minFiles) {
      hideProgress();
      showError(
        errorEl,
        minFiles > 1
          ? `Please select at least ${minFiles} files.`
          : 'Please select a file first.',
      );
      return;
    }

    const totalBefore = selectedFiles.reduce((sum, f) => sum + f.size, 0);

    runBtn.disabled = true;
    runBtn.textContent = 'Processing…';
    progressWrap.hidden = false;
    setProgress(progressBar, progressLabel, 0, 'Starting…');

    try {
      const outputs = await mod.run(selectedFiles, { ...optionValues }, (pct, label) => {
        setProgress(progressBar, progressLabel, pct, label);
      });

      if (!Array.isArray(outputs) || outputs.length === 0) {
        throw new Error('No output file was produced.');
      }

      setProgress(progressBar, progressLabel, 100, 'Done');
      const totalAfter = outputs.reduce((sum, o) => sum + (o.blob?.size || 0), 0);

      resultEl.hidden = false;
      const summary = document.createElement('div');
      summary.className = 'alert alert-success result-summary';
      summary.textContent = `Ready! Before: ${formatBytes(totalBefore)} → After: ${formatBytes(totalAfter)}`;
      resultEl.append(summary);

      const list = document.createElement('div');
      list.className = 'result-downloads';
      for (const out of outputs) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'btn btn-primary';
        btn.textContent = `Download ${out.name} (${formatBytes(out.blob.size)})`;
        btn.addEventListener('click', () => downloadBlob(out.blob, out.name));
        list.append(btn);
      }
      resultEl.append(list);
    } catch (err) {
      hideProgress();
      if (err && err.code === 'ENCRYPTED_PDF') {
        renderEncryptedError(errorEl, err.message);
      } else {
        showError(errorEl, err?.message || 'Something went wrong while processing your file.');
      }
    } finally {
      // Never retain password values after execution
      for (const opt of opts) {
        if (opt.type === 'password') {
          optionValues[opt.id] = '';
          const pwEl = document.getElementById(`opt-${opt.id}`);
          if (pwEl) pwEl.value = '';
        }
      }
      runBtn.disabled = selectedFiles.length < minFiles;
      runBtn.textContent = actionLabel;
    }
  });
}
