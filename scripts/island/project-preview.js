// Draw the photos into the island scene so they pass through the same curved CRT glass.
function createIslandProjectPreview(project, ctx, view, gallery, canvas) {
  const photos = project.images.map(({ src, alt }) => {
    const image = new Image();
    image.alt = alt;
    image.src = src;
    return image;
  });
  let current = null;
  let previous = null;
  let elapsed = 0;

  // Fit the same 16:9 thumbnail crop as the project grid inside the monitor.
  function drawPhoto(image) {
    const width = Math.min(view.width, view.height * 16 / 9);
    const height = width * 9 / 16;
    const scale = Math.max(width / image.naturalWidth, height / image.naturalHeight);
    const sw = width / scale;
    const sh = height / scale;
    ctx.drawImage(image,
      (image.naturalWidth - sw) / 2, (image.naturalHeight - sh) / 2, sw, sh,
      view.x + (view.width - width) / 2, view.y + (view.height - height) / 2, width, height);
  }

  return function drawPreview(deltaMs, reducedMotion) {
    elapsed += deltaMs;
    if (!current || (!reducedMotion && elapsed >= gallery.interval_ms)) {
      const ready = photos.filter(image => image.complete && image.naturalWidth);
      if (!ready.length) return photos.some(image => !image.complete);
      previous = current;
      current = ready[(ready.indexOf(current) + 1) % ready.length];
      canvas.setAttribute('aria-label', project.name + '. ' + current.alt);
      elapsed = 0;
    }
    ctx.fillStyle = '#050610';
    ctx.fillRect(view.x, view.y, view.width, view.height);
    if (previous && previous !== current && !reducedMotion && elapsed < gallery.fade_ms) {
      drawPhoto(previous);
      ctx.globalAlpha = elapsed / gallery.fade_ms;
    }
    drawPhoto(current);
    ctx.globalAlpha = 1;
    return true;
  };
}
