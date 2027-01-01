import QRCode from '/vendor/qrcode/qrcode.mjs';
import { downloadBlob, formatBytes } from '/assets/js/files.js';
import { clearError, showError } from '/assets/js/ui.js';

export function mount(container) {
  let pngBlob = null;
  let svgBlob = null;

  container.innerHTML = `
    <div class="option-field">
      <label for="qr-text">Text or URL</label>
      <textarea id="qr-text" class="textarea" rows="3" placeholder="Enter URL, roll number, or text...">https://examready-tool.vercel.app</textarea>
    </div>

    <div class="tool-options">
      <div class="option-field">
        <label for="qr-size">Size (px)</label>
        <input id="qr-size" class="input" type="number" min="120" max="1000" value="320">
      </div>
      <div class="option-field">
        <label for="qr-ecc">Error correction</label>
        <select id="qr-ecc" class="select">
          <option value="M" selected>Medium (M)</option>
          <option value="L">Low (L)</option>
          <option value="Q">Quartile (Q)</option>
          <option value="H">High (H)</option>
        </select>
      </div>
    </div>

    <div id="qr-error" class="alert alert-error" role="alert" hidden></div>

    <div class="tool-actions">
      <button id="qr-run" type="button" class="btn btn-primary btn-run">Generate QR Code</button>
    </div>

    <div id="qr-result" class="result-wrap" hidden aria-live="polite">
      <div class="result-preview-row">
        <canvas id="qr-canvas" class="result-thumb" width="320" height="320"></canvas>
        <div class="result-downloads">
          <button type="button" class="btn btn-primary" id="qr-dl-png">Download PNG</button>
          <button type="button" class="btn btn-secondary" id="qr-dl-svg">Download SVG</button>
        </div>
      </div>
    </div>
  `;

  const textEl = container.querySelector('#qr-text');
  const sizeEl = container.querySelector('#qr-size');
  const eccEl = container.querySelector('#qr-ecc');
  const errorEl = container.querySelector('#qr-error');
  const runBtn = container.querySelector('#qr-run');
  const resultEl = container.querySelector('#qr-result');
  const canvas = container.querySelector('#qr-canvas');
  const dlPngBtn = container.querySelector('#qr-dl-png');
  const dlSvgBtn = container.querySelector('#qr-dl-svg');

  async function generate() {
    clearError(errorEl);
    const text = textEl.value.trim();
    if (!text) {
      resultEl.hidden = true;
      showError(errorEl, 'Please enter text or a URL for the QR code.');
      return;
    }

    const width = Math.max(120, Math.min(1000, Math.round(Number(sizeEl.value) || 320)));
    const ecc = ['L', 'M', 'Q', 'H'].includes(eccEl.value) ? eccEl.value : 'M';

    try {
      await QRCode.toCanvas(canvas, text, {
        width,
        margin: 2,
        errorCorrectionLevel: ecc,
        color: { dark: '#101828', light: '#FFFFFF' },
      });

      pngBlob = await new Promise((resolve, reject) => {
        canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Failed to encode PNG.'))), 'image/png');
      });

      const svgStr = await QRCode.toString(text, {
        type: 'svg',
        width,
        margin: 2,
        errorCorrectionLevel: ecc,
        color: { dark: '#101828', light: '#FFFFFF' },
      });
      svgBlob = new Blob([svgStr], { type: 'image/svg+xml;charset=utf-8' });

      dlPngBtn.textContent = `Download PNG (${formatBytes(pngBlob.size)})`;
      dlSvgBtn.textContent = `Download SVG (${formatBytes(svgBlob.size)})`;
      resultEl.hidden = false;
    } catch (err) {
      resultEl.hidden = true;
      showError(errorEl, err?.message || 'Could not generate QR code.');
    }
  }

  runBtn.addEventListener('click', generate);
  dlPngBtn.addEventListener('click', () => {
    if (pngBlob) downloadBlob(pngBlob, 'qrcode.png');
  });
  dlSvgBtn.addEventListener('click', () => {
    if (svgBlob) downloadBlob(svgBlob, 'qrcode.svg');
  });

  generate();
}
