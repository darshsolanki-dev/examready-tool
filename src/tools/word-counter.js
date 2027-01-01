export function mount(container) {
  container.innerHTML = `
    <div class="option-field">
      <label for="wc-input">Paste or type your text</label>
      <textarea id="wc-input" class="textarea" rows="8" placeholder="Type or paste your essay, SOP, or form answer here..."></textarea>
    </div>

    <div class="tool-options" aria-live="polite">
      <div class="card" style="padding: var(--space-4);">
        <div style="font-size: var(--text-xs); color: var(--text-muted);">Words</div>
        <strong id="wc-words" style="font-size: var(--text-2xl);">0</strong>
      </div>
      <div class="card" style="padding: var(--space-4);">
        <div style="font-size: var(--text-xs); color: var(--text-muted);">Characters (with spaces)</div>
        <strong id="wc-chars" style="font-size: var(--text-2xl);">0</strong>
      </div>
      <div class="card" style="padding: var(--space-4);">
        <div style="font-size: var(--text-xs); color: var(--text-muted);">Characters (no spaces)</div>
        <strong id="wc-chars-no-space" style="font-size: var(--text-2xl);">0</strong>
      </div>
      <div class="card" style="padding: var(--space-4);">
        <div style="font-size: var(--text-xs); color: var(--text-muted);">Sentences / Lines</div>
        <strong id="wc-sentences" style="font-size: var(--text-2xl);">0 / 0</strong>
      </div>
    </div>

    <div class="tool-actions">
      <button id="wc-copy" type="button" class="btn btn-primary">Copy Text</button>
      <button id="wc-clear" type="button" class="btn btn-secondary">Clear</button>
    </div>
  `;

  const inputEl = container.querySelector('#wc-input');
  const wordsEl = container.querySelector('#wc-words');
  const charsEl = container.querySelector('#wc-chars');
  const charsNoSpaceEl = container.querySelector('#wc-chars-no-space');
  const sentencesEl = container.querySelector('#wc-sentences');
  const copyBtn = container.querySelector('#wc-copy');
  const clearBtn = container.querySelector('#wc-clear');

  function updateCounts() {
    const text = inputEl.value;
    const trimmed = text.trim();
    const words = trimmed ? trimmed.split(/\s+/).length : 0;
    const chars = text.length;
    const charsNoSpace = text.replace(/\s/g, '').length;
    const sentences = trimmed
      ? trimmed.split(/[.!?।]+/).filter((s) => s.trim().length > 0).length
      : 0;
    const lines = text ? text.split(/\r\n|\r|\n/).length : 0;

    wordsEl.textContent = String(words);
    charsEl.textContent = String(chars);
    charsNoSpaceEl.textContent = String(charsNoSpace);
    sentencesEl.textContent = `${sentences} / ${lines}`;
  }

  inputEl.addEventListener('input', updateCounts);

  copyBtn.addEventListener('click', async () => {
    try {
      await navigator.clipboard?.writeText(inputEl.value);
      copyBtn.textContent = 'Copied!';
      setTimeout(() => {
        copyBtn.textContent = 'Copy Text';
      }, 1500);
    } catch {
      inputEl.select();
      document.execCommand('copy');
    }
  });

  clearBtn.addEventListener('click', () => {
    inputEl.value = '';
    updateCounts();
    inputEl.focus();
  });
}
