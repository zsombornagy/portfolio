function createPhotoLine(slides, unframed) {
  const line = document.createElement('div');
  line.className = 'photo-line';
  if (unframed) line.classList.add('unframed');
  const track = document.createElement('div');
  track.className = 'photo-track';
  const group = document.createElement('div');
  group.className = 'photo-group';
  for (const slide of slides) {
    const print = document.createElement('div');
    print.className = 'hanging-print';
    const image = new Image();
    image.src = slide.src;
    image.alt = slide.alt;
    image.draggable = false;
    print.append(image);
    group.append(print);
  }
  track.append(group);
  line.append(track);
  if (slides.length > 1) {
    const copy = group.cloneNode(true);
    copy.setAttribute('aria-hidden', 'true');
    track.append(copy);
    track.classList.add('scrolling');
    track.style.animationDuration = slides.length * 12 + 's';
    const pause = document.createElement('button');
    pause.type = 'button';
    pause.className = 'photo-pause';
    function setPaused(paused) {
      track.style.animationPlayState = paused ? 'paused' : 'running';
      pause.textContent = paused ? '▶' : 'Ⅱ';
      pause.setAttribute('aria-label', paused ? 'Resume photo scrolling' : 'Pause photo scrolling');
    }
    setPaused(false);
    pause.addEventListener('click', () => setPaused(track.style.animationPlayState !== 'paused'));
    line.append(pause);
  }
  return line;
}

function setupProjectGrids(dialogSettings) {
  const board = document.querySelector('#project-board');
  const dialog = document.querySelector('#project-dialog');
  const detail = dialog.querySelector('#detail');
  const showDialog = setupProjectDialog(dialog, detail, dialogSettings);
  const heading = detail.querySelector('.project-heading');

  const prepareCards = new WeakMap();
  let latestOpen = 0;
  const nearby = 'IntersectionObserver' in window && new IntersectionObserver(entries => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue;
      nearby.unobserve(target);
      prepareCards.get(target)();
    }
  }, { rootMargin: '200px' });

  board.querySelectorAll('.project-entry').forEach(entry => {
    const summary = entry.querySelector('summary');
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'card';
    card.setAttribute('aria-label', summary.getAttribute('aria-label'));
    card.append(...summary.children);
    entry.replaceWith(card);
    card.setAttribute('aria-haspopup', 'dialog');
    let prepared;
    function prepare() {
      if (!prepared) {
        const cover = card.querySelector('img');
        const slides = [{ src: cover.getAttribute('src'), alt: cover.alt }, ...JSON.parse(entry.dataset.slides)];
        const line = createPhotoLine(slides, entry.hasAttribute('data-unframed'));
        const images = Array.from(line.querySelectorAll('img'));
        prepared = Promise.all(images.map(image => {
          if (image.decode) return image.decode().catch(() => {});
          if (image.complete) return;
          return new Promise(resolve => { image.onload = image.onerror = resolve; });
        })).then(() => line);
      }
      return prepared;
    }
    prepareCards.set(card, prepare);
    if (nearby) nearby.observe(card);
    card.addEventListener('focus', prepare);
    card.addEventListener('pointerenter', prepare);
    card.addEventListener('click', async event => {
      event.preventDefault();
      const request = ++latestOpen;
      const line = await prepare();
      if (request !== latestOpen || document.querySelector('dialog[open]')) return;
      prepared = null;
      heading.querySelector('h2').textContent = card.querySelector('h3').textContent;
      detail.replaceChildren(line, heading, entry.querySelector('.detailbody').cloneNode(true));
      showDialog();
    });
  });
  setupCardDragging(board);
  return dialog;
}
