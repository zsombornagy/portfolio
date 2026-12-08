function createProjectGallery(project, gallery) {
  const element = document.createElement('div');
  element.className = 'art';
  if (project.background) element.style.background = project.background;

  const motif = document.createElement('span');
  motif.className = 'motif';
  motif.textContent = project.motif;
  motif.setAttribute('aria-hidden', 'true');
  if (project.show_motif !== false) element.append(motif);

  const photos = [];
  let current;
  let previous;

  function show(photo) {
    previous?.slide.classList.remove('previous');
    previous = current;
    if (previous) {
      previous.slide.classList.replace('current', 'previous');
      previous.slide.setAttribute('aria-hidden', 'true');
    }
    current = photo;
    current.slide.classList.add('current');
    current.slide.setAttribute('aria-hidden', 'false');
    motif.hidden = true;
  }

  const next = document.createElement('button');
  next.className = 'next-screenshot';
  next.type = 'button';
  next.textContent = gallery.next_label;
  next.setAttribute('aria-label', gallery.next_accessible_label);
  next.hidden = true;
  next.addEventListener('click', advance);
  element.append(next);

  function showCover() {
    // Preserve YAML order even when a later photo finishes loading first.
    if (!current && photos[0]?.image.naturalWidth) show(photos[0]);
    next.hidden = !current || photos.filter(photo => photo.image.naturalWidth).length < 2;
  }

  for (const { src, alt } of project.images) {
    const slide = document.createElement('div');
    slide.className = 'slide';
    slide.setAttribute('aria-hidden', 'true');

    const image = new Image();
    image.alt = alt;
    image.draggable = false;
    image.loading = 'lazy';
    const photo = { slide, image };
    photos.push(photo);
    image.addEventListener('load', showCover, { once: true });
    image.addEventListener('error', () => {
      slide.remove();
      photos.splice(photos.indexOf(photo), 1);
      showCover();
    }, { once: true });

    slide.append(image);
    element.append(slide);
    image.src = src;
  }

  function advance() {
    if (!current) return;
    const ready = photos.filter(({ image }) => image.complete && image.naturalWidth);
    const index = ready.indexOf(current);
    if (index >= 0 && ready.length > 1) show(ready[(index + 1) % ready.length]);
  }

  return element;
}
