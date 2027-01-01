export function createInteractiveCropper(mountEl) {
  let image = null;
  let aspect = 350 / 450;
  let zoom = 1;
  let panX = 0; // normalized -1..1 relative to available slack
  let panY = 0;

  mountEl.innerHTML = `
    <div class="cropper-stage-wrap">
      <div class="cropper-viewport" tabindex="0" role="application" aria-label="Image crop area. Drag or use arrow keys to position, plus and minus to zoom.">
        <canvas class="cropper-canvas"></canvas>
      </div>
    </div>
    <div class="cropper-controls">
      <button type="button" class="btn btn-secondary btn-sm" data-zoom-out aria-label="Zoom out">-</button>
      <label class="cropper-zoom-label">
        <span class="sr-only">Zoom</span>
        <input type="range" min="1" max="4" step="0.05" value="1" data-zoom-range>
      </label>
      <button type="button" class="btn btn-secondary btn-sm" data-zoom-in aria-label="Zoom in">+</button>
      <button type="button" class="btn btn-secondary btn-sm" data-crop-reset>Reset</button>
    </div>
    <p class="cropper-hint">Drag image or use arrow keys to center face. Use slider or +/- to zoom.</p>
  `;

  const viewport = mountEl.querySelector('.cropper-viewport');
  const canvas = mountEl.querySelector('.cropper-canvas');
  const ctx = canvas.getContext('2d');
  const zoomRange = mountEl.querySelector('[data-zoom-range]');
  const zoomInBtn = mountEl.querySelector('[data-zoom-in]');
  const zoomOutBtn = mountEl.querySelector('[data-zoom-out]');
  const resetBtn = mountEl.querySelector('[data-crop-reset]');

  function getLayout() {
    const vw = canvas.width;
    const vh = canvas.height;
    if (!image) return { drawW: vw, drawH: vh, offsetX: 0, offsetY: 0 };

    const imgAspect = image.naturalWidth / image.naturalHeight;
    let baseW;
    let baseH;
    if (imgAspect > vw / vh) {
      baseH = vh;
      baseW = vh * imgAspect;
    } else {
      baseW = vw;
      baseH = vw / imgAspect;
    }

    const drawW = baseW * zoom;
    const drawH = baseH * zoom;
    const maxOffsetX = Math.max(0, (drawW - vw) / 2);
    const maxOffsetY = Math.max(0, (drawH - vh) / 2);
    const offsetX = (vw - drawW) / 2 + panX * maxOffsetX;
    const offsetY = (vh - drawH) / 2 + panY * maxOffsetY;

    return { drawW, drawH, offsetX, offsetY, maxOffsetX, maxOffsetY };
  }

  function render() {
    const maxW = Math.min(300, Math.max(220, viewport.clientWidth || 280));
    const vw = Math.round(maxW);
    const vh = Math.max(80, Math.round(vw / aspect));
    if (canvas.width !== vw || canvas.height !== vh) {
      canvas.width = vw;
      canvas.height = vh;
    }

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, vw, vh);
    if (!image) return;

    const { drawW, drawH, offsetX, offsetY } = getLayout();
    ctx.drawImage(image, offsetX, offsetY, drawW, drawH);
  }

  function setZoom(nextZoom) {
    zoom = Math.max(1, Math.min(4, Number(nextZoom) || 1));
    zoomRange.value = String(zoom);
    render();
  }

  function clampPan() {
    panX = Math.max(-1, Math.min(1, panX));
    panY = Math.max(-1, Math.min(1, panY));
  }

  let dragging = false;
  let lastX = 0;
  let lastY = 0;

  viewport.addEventListener('pointerdown', (e) => {
    if (!image) return;
    dragging = true;
    lastX = e.clientX;
    lastY = e.clientY;
    viewport.setPointerCapture(e.pointerId);
  });

  viewport.addEventListener('pointermove', (e) => {
    if (!dragging || !image) return;
    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    lastX = e.clientX;
    lastY = e.clientY;

    const { maxOffsetX, maxOffsetY } = getLayout();
    if (maxOffsetX > 0) panX += dx / maxOffsetX;
    if (maxOffsetY > 0) panY += dy / maxOffsetY;
    clampPan();
    render();
  });

  const endDrag = () => {
    dragging = false;
  };
  viewport.addEventListener('pointerup', endDrag);
  viewport.addEventListener('pointercancel', endDrag);

  viewport.addEventListener('keydown', (e) => {
    if (!image) return;
    const step = 0.1;
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      panX -= step;
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      panX += step;
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      panY -= step;
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      panY += step;
    } else if (e.key === '+' || e.key === '=') {
      e.preventDefault();
      setZoom(zoom + 0.15);
      return;
    } else if (e.key === '-') {
      e.preventDefault();
      setZoom(zoom - 0.15);
      return;
    } else {
      return;
    }
    clampPan();
    render();
  });

  zoomRange.addEventListener('input', () => setZoom(zoomRange.value));
  zoomInBtn.addEventListener('click', () => setZoom(zoom + 0.2));
  zoomOutBtn.addEventListener('click', () => setZoom(zoom - 0.2));
  resetBtn.addEventListener('click', () => {
    panX = 0;
    panY = 0;
    setZoom(1);
  });

  return {
    setImage(img) {
      image = img;
      panX = 0;
      panY = 0;
      setZoom(1);
    },
    setAspect(width, height) {
      if (width > 0 && height > 0) {
        aspect = width / height;
        render();
      }
    },
    exportCanvas(targetWidth, targetHeight) {
      if (!image) throw new Error('Please choose an image first.');
      const out = document.createElement('canvas');
      out.width = targetWidth;
      out.height = targetHeight;
      const octx = out.getContext('2d');
      octx.fillStyle = '#FFFFFF';
      octx.fillRect(0, 0, targetWidth, targetHeight);

      const { drawW, drawH, offsetX, offsetY } = getLayout();
      const scaleX = targetWidth / canvas.width;
      const scaleY = targetHeight / canvas.height;
      octx.drawImage(
        image,
        offsetX * scaleX,
        offsetY * scaleY,
        drawW * scaleX,
        drawH * scaleY,
      );
      return out;
    },
  };
}
