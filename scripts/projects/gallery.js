function createProjectCover(project) {
  const element = document.createElement('div');
  element.className = 'art';
  if (project.background) element.style.background = project.background;

  if (project.show_motif !== false) {
    const motif = document.createElement('span');
    motif.className = 'motif';
    motif.textContent = project.motif;
    motif.setAttribute('aria-hidden', 'true');
    element.append(motif);
  }

  const image = new Image();
  image.draggable = false;
  let index = 0;
  function loadCover() {
    const photo = project.images[index++];
    if (!photo) return;
    image.alt = photo.alt;
    image.src = photo.src;
  }
  image.addEventListener('load', () => element.replaceChildren(image), { once: true });
  image.addEventListener('error', loadCover);
  loadCover();
  return element;
}
