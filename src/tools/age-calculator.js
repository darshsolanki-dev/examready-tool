import { clearError, showError } from '/assets/js/ui.js';

function todayIso() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function parseIsoDate(str) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(str || '');
  if (!m) return null;
  const y = Number(m[1]);
  const mo = Number(m[2]) - 1;
  const d = Number(m[3]);
  const dt = new Date(y, mo, d);
  if (dt.getFullYear() !== y || dt.getMonth() !== mo || dt.getDate() !== d) return null;
  return dt;
}

function calculateAge(dob, cutoff) {
  let years = cutoff.getFullYear() - dob.getFullYear();
  let months = cutoff.getMonth() - dob.getMonth();
  let days = cutoff.getDate() - dob.getDate();

  if (days < 0) {
    months -= 1;
    const prevMonthDays = new Date(cutoff.getFullYear(), cutoff.getMonth(), 0).getDate();
    days += prevMonthDays;
  }
  if (months < 0) {
    years -= 1;
    months += 12;
  }

  const totalDays = Math.round((cutoff.getTime() - dob.getTime()) / (1000 * 60 * 60 * 24));
  return { years, months, days, totalDays };
}

export function mount(container) {
  container.innerHTML = `
    <div class="tool-options">
      <div class="option-field">
        <label for="age-dob">Date of birth</label>
        <input id="age-dob" class="input" type="date" value="2002-05-15">
      </div>
      <div class="option-field">
        <label for="age-cutoff">Age as on (cut-off date)</label>
        <input id="age-cutoff" class="input" type="date" value="${todayIso()}">
      </div>
    </div>

    <div id="age-error" class="alert alert-error" role="alert" hidden></div>

    <div class="tool-actions">
      <button id="age-run" type="button" class="btn btn-primary btn-run">Calculate Age</button>
    </div>

    <div id="age-result" class="result-wrap" hidden aria-live="polite"></div>
  `;

  const dobEl = container.querySelector('#age-dob');
  const cutoffEl = container.querySelector('#age-cutoff');
  const errorEl = container.querySelector('#age-error');
  const runBtn = container.querySelector('#age-run');
  const resultEl = container.querySelector('#age-result');

  function compute() {
    clearError(errorEl);
    resultEl.hidden = true;
    resultEl.innerHTML = '';

    const dob = parseIsoDate(dobEl.value);
    const cutoff = parseIsoDate(cutoffEl.value);
    if (!dob || !cutoff) {
      showError(errorEl, 'Please enter valid dates for both Date of birth and Cut-off date.');
      return;
    }
    if (dob > cutoff) {
      showError(errorEl, 'Date of birth cannot be after the cut-off date.');
      return;
    }

    const { years, months, days, totalDays } = calculateAge(dob, cutoff);
    resultEl.hidden = false;
    resultEl.innerHTML = `
      <div class="alert alert-success">
        <strong>${years} years, ${months} months, ${days} days</strong> (total ${totalDays.toLocaleString()} days)
      </div>
    `;
  }

  runBtn.addEventListener('click', compute);
  compute();
}
