// The picture and the pointer use the same column bounds, including during camera zoom.
function createCrtScreen(canvas, view, curvature) {
  const scene = document.createElement('canvas');
  scene.width = seaView.width;
  scene.height = seaView.height;
  const ctx = scene.getContext('2d');
  ctx.translate(-seaView.x, -seaView.y);

  canvas.width = seaView.width * 2;
  canvas.height = seaView.height * 2;
  const { width, height } = canvas;
  const display = canvas.getContext('2d', { alpha: false });
  display.imageSmoothingEnabled = false;
  display.fillStyle = '#050610';
  const stripWidth = 8;
  const columns = [];
  const edgeInset = Math.max(0, Math.min(height * curvature, height / 2 - 1));
  // Follow the same parabola as the scanlines, rounding the last 2% into the side walls.
  const rim = (edgeInset / height) * 0.96 ** 2;
  document.querySelector('#crt-aperture path').setAttribute('d', [
    `M .02 ${rim} Q .5 ${-rim} .98 ${rim}`,
    `Q 1 ${rim + .004} 1 ${rim + .055} V ${1 - rim - .055}`,
    `Q 1 ${1 - rim - .004} .98 ${1 - rim} Q .5 ${1 + rim} .02 ${1 - rim}`,
    `Q 0 ${1 - rim - .004} 0 ${1 - rim - .055} V ${rim + .055} Q 0 ${rim + .004} .02 ${rim} Z`,
  ].join(' '));
  for (let x = 0; x < width; x += stripWidth) {
    const w = Math.min(stripWidth, width - x);
    const distance = (2 * x + w) / width - 1;
    const top = Math.round(edgeInset * distance ** 2);
    columns.push({ x, w, top, h: height - 2 * top });
  }

  // The scanlines belong to the glass, so their pitch stays fixed while the camera zooms.
  const raster = document.createElement('canvas');
  raster.width = width;
  raster.height = height;
  const lines = raster.getContext('2d');
  function drawScanlines(offset, thickness, color) {
    lines.beginPath();
    for (let row = offset; row < height; row += 5) {
      const bend = edgeInset * (1 - 2 * row / height);
      lines.moveTo(0, row + bend);
      lines.quadraticCurveTo(width / 2, row - bend, width, row + bend);
    }
    lines.lineWidth = thickness;
    lines.strokeStyle = color;
    lines.stroke();
  }
  // A faintly lit beam remains visible even over the island's near-black water.
  drawScanlines(1, 1.4, 'rgba(114, 174, 218, 0.18)');
  drawScanlines(3.5, 1.6, 'rgba(0, 2, 14, 0.40)');

  function mapPoint(event) {
    const rect = canvas.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) * height / rect.height;
    const column = columns[Math.floor(x * width / stripWidth)];
    if (!column || y < column.top || y >= column.top + column.h) return null;
    return {
      x: view.x + x * view.width,
      y: view.y + (y - column.top) * view.height / column.h,
    };
  }

  function present() {
    // Clear the rim as well, so the antialiased beam edges never accumulate there.
    display.fillRect(0, 0, width, height);
    for (const { x, w, top, h } of columns) {
      display.drawImage(
        scene,
        view.x - seaView.x + x * view.width / width, view.y - seaView.y,
        w * view.width / width, view.height,
        x, top, w, h,
      );
    }
    display.drawImage(raster, 0, 0);
  }

  return { ctx, mapPoint, present };
}
