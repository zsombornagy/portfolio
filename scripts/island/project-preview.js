// Draw the photos into the island scene so they pass through the same curved CRT glass.
function createIslandProjectPreview(project, ctx, view, canvas) {
  const photos = project.images.map(({ src, alt }) => {
    const image = new Image();
    image.alt = alt;
    image.src = src;
    return image;
  });
  let current = null;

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

  return function drawPreview() {
    if (!current) {
      // Prefer the cover, skipping failed images in publication order.
      const candidate = photos.find(image => !image.complete || image.naturalWidth);
      if (!candidate) return false;
      if (!candidate.naturalWidth) return true;
      current = candidate;
      canvas.setAttribute('aria-label', project.name + '. ' + current.alt);
    }
    ctx.fillStyle = '#050610';
    ctx.fillRect(view.x, view.y, view.width, view.height);
    drawPhoto(current);
    return true;
  };
}
