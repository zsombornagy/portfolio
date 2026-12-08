// Draw the photos into the island scene so they pass through the same curved CRT glass.
function createIslandProjectPreview(project, ctx, view, canvas) {
  const image = new Image();
  image.src = project.cover.src;
  let announced = false;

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
    if (!image.complete) return true;
    if (!image.naturalWidth) return false;
    if (!announced) {
      canvas.setAttribute('aria-label', project.name + '. ' + project.cover.alt);
      announced = true;
    }
    ctx.fillStyle = '#050610';
    ctx.fillRect(view.x, view.y, view.width, view.height);
    drawPhoto(image);
    return true;
  };
}
