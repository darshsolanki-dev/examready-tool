import { clearError, showError } from '/assets/js/ui.js';

export function mount(container) {
  container.innerHTML = `
    <div class="tool-options">
      <div class="option-field">
        <label for="cgpa-mode">Conversion</label>
        <select id="cgpa-mode" class="select">
          <option value="to-pct" selected>CGPA to Percentage</option>
          <option value="to-cgpa">Percentage to CGPA</option>
        </select>
      </div>
      <div class="option-field">
        <label for="cgpa-value" id="cgpa-value-label">CGPA</label>
        <input id="cgpa-value" class="input" type="number" step="0.01" min="0" max="100" value="8.4">
      </div>
      <div class="option-field">
        <label for="cgpa-mult">Formula multiplier</label>
        <input id="cgpa-mult" class="input" type="number" step="0.1" min="1" max="20" value="9.5">
      </div>
    </div>
    <p class="preset-note">Common university multipliers are 9.5 or 10. Check your university marksheet or notification for the exact formula.</p>

    <div id="cgpa-error" class="alert alert-error" role="alert" hidden></div>

    <div class="tool-actions">
      <button id="cgpa-run" type="button" class="btn btn-primary btn-run">Calculate</button>
    </div>

    <div id="cgpa-result" class="result-wrap" hidden aria-live="polite"></div>
  `;

  const modeEl = container.querySelector('#cgpa-mode');
  const valLabel = container.querySelector('#cgpa-value-label');
  const valEl = container.querySelector('#cgpa-value');
  const multEl = container.querySelector('#cgpa-mult');
  const errorEl = container.querySelector('#cgpa-error');
  const runBtn = container.querySelector('#cgpa-run');
  const resultEl = container.querySelector('#cgpa-result');

  function syncLabel() {
    if (modeEl.value === 'to-cgpa') {
      valLabel.textContent = 'Percentage (%)';
      if (Number(valEl.value) <= 10) valEl.value = '79.8';
    } else {
      valLabel.textContent = 'CGPA';
      if (Number(valEl.value) > 10) valEl.value = '8.4';
    }
  }

  function compute() {
    clearError(errorEl);
    resultEl.hidden = true;
    resultEl.innerHTML = '';

    const val = Number(valEl.value);
    const mult = Number(multEl.value);

    if (!Number.isFinite(mult) || mult <= 0 || mult > 25) {
      showError(errorEl, 'Please enter a valid multiplier (greater than 0).');
      return;
    }

    if (modeEl.value === 'to-cgpa') {
      if (!Number.isFinite(val) || val < 0 || val > 100) {
        showError(errorEl, 'Percentage must be between 0 and 100.');
        return;
      }
      const cgpa = val / mult;
      resultEl.hidden = false;
      resultEl.innerHTML = `
        <div class="alert alert-success">
          <strong>${cgpa.toFixed(2)} CGPA</strong> (${val}% ÷ ${mult})
        </div>
      `;
    } else {
      if (!Number.isFinite(val) || val < 0 || val > 10) {
        showError(errorEl, 'CGPA must be between 0 and 10.');
        return;
      }
      const pct = Math.min(100, val * mult);
      resultEl.hidden = false;
      resultEl.innerHTML = `
        <div class="alert alert-success">
          <strong>${pct.toFixed(2)}%</strong> (${val} × ${mult})
        </div>
      `;
    }
  }

  modeEl.addEventListener('change', () => {
    syncLabel();
    compute();
  });
  runBtn.addEventListener('click', compute);
  compute();
}
