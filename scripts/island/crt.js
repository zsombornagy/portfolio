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
  const stripWidth = 8;
  const columns = [];
  const edgeInset = Math.max(0, Math.min(height * curvature, height / 2 - 1));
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
  lines.fillStyle = 'rgba(0, 0, 12, 0.18)';
  for (const { x, w, top, h } of columns) {
    for (let row = 0; row < height; row += 4) {
      lines.fillRect(x, top + Math.round(row * h / height), w, 1);
    }
  }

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
    // Each destination column has fixed bounds. The unused glass around it stays black.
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
