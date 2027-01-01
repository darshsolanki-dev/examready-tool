export function showError(container, message) {
  if (!container) return;
  container.textContent = message;
  container.className = 'alert alert-error';
  container.hidden = false;
}

export function renderEncryptedError(container, message) {
  if (!container) return;
  container.innerHTML = '';
  container.className = 'alert alert-error';

  const span = document.createElement('span');
  span.textContent = `${message} `;

  const link = document.createElement('a');
  link.href = '/tools/unlock-pdf';
  link.textContent = 'Open Unlock PDF';

  container.append(span, link);
  container.hidden = false;
}

export function clearError(container) {
  if (!container) return;
  container.textContent = '';
  container.hidden = true;
}

export function setProgress(barEl, labelEl, percent, label = '') {
  const clamped = Math.max(0, Math.min(100, Math.round(percent)));
  if (barEl) {
    barEl.setAttribute('aria-valuenow', String(clamped));
    barEl.style.width = `${clamped}%`;
  }
  if (labelEl) {
    labelEl.textContent = label ? `${label} (${clamped}%)` : `${clamped}%`;
  }
}
