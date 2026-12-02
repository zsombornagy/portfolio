// The grid prints each photo through an ink filter. The dialog uses the original colors.
function createProjectGallery(project, { printed = false } = {}) {
  const element = document.createElement('div');
  element.className = 'art';
  element.dataset.project = project.name;
  if (!printed && project.background) element.style.background = project.background;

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

  function showCover() {
    // Preserve YAML order even when a later photo finishes loading first.
    if (!current && photos[0]?.image.naturalWidth) show(photos[0]);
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

    if (printed) {
      const print = document.createElement('div');
      print.className = 'print';
      print.append(image);
      slide.append(print);
    } else {
      slide.append(image);
    }
    element.append(slide);
    image.src = src;
  }

  function advance() {
    if (!current) return;
    const ready = photos.filter(({ image }) => image.complete && image.naturalWidth);
    const index = ready.indexOf(current);
    if (index >= 0 && ready.length > 1) show(ready[(index + 1) % ready.length]);
  }

  return { element, advance };
}
