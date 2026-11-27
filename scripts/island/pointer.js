function createMapPointer(map, ctx, view, touchLabelMs, labelAt) {
  const font = '600 11px "Pixelify Sans", monospace';
  document.fonts.load(font).catch(() => {});
  let mouse = null;
  let touch = null;

  function mapPoint(event) {
    const rect = map.getBoundingClientRect();
    return {
      x: view.x + ((event.clientX - rect.left) * view.width) / rect.width,
      y: view.y + ((event.clientY - rect.top) * view.height) / rect.height,
    };
  }

  function clearMouse() {
    mouse = null;
    map.classList.remove('has-crosshair');
  }

  function track(event) {
    if (event.pointerType === 'touch') {
      clearMouse();
      touch = null;
      return;
    }
    mouse = { clientX: event.clientX, clientY: event.clientY };
    touch = null;
    map.classList.add('has-crosshair');
  }
  map.addEventListener('pointerenter', track);
  map.addEventListener('pointermove', track);
  map.addEventListener('pointerleave', clearMouse);
  map.addEventListener('pointercancel', clearMouse);
  window.addEventListener('blur', clearMouse);
  map.addEventListener('pointerup', (event) => {
    if (event.pointerType !== 'touch' || !event.isPrimary) return;
    const point = mapPoint(event);
    touch = { point, label: labelAt(point), until: performance.now() + touchLabelMs };
  });

  function crosshair(x, y, clock) {
    const pulse = Math.round(170 + 74 * Math.cos(clock * 2.5));
    ctx.fillStyle = `rgb(${pulse}, ${pulse}, ${pulse})`;
    ctx.fillRect(x - 7, y, 6, 1);
    ctx.fillRect(x + 2, y, 6, 1);
    ctx.fillRect(x, y - 7, 1, 6);
    ctx.fillRect(x, y + 2, 1, 6);
  }

  function draw(clock, dialogOpen) {
    if (dialogOpen) {
      clearMouse();
      touch = null;
      return;
    }
    if (touch && performance.now() >= touch.until) touch = null;
    if (!mouse && !touch) return;
    const point = mouse ? mapPoint(mouse) : touch.point;
    const x = Math.round(point.x);
    const y = Math.round(point.y);
    if (mouse) crosshair(x, y, clock);
    const label = mouse ? labelAt(point) : touch.label;
    if (!label) return;

    ctx.font = touch ? '600 14px "Pixelify Sans", monospace' : font;
    const width = Math.ceil(ctx.measureText(label).width);
    const left = Math.round(
      Math.max(view.x + 2, Math.min(x - width / 2, view.x + view.width - width - 2)),
    );
    const below = y + (touch ? 20 : 16);
    const baseline = below < view.y + view.height - 2 ? below : y - 9;
    ctx.lineWidth = 2;
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#060510';
    ctx.strokeText(label, left, baseline);
    ctx.fillStyle = '#fffdf3';
    ctx.fillText(label, left, baseline);
  }

  return { mapPoint, draw };
}
