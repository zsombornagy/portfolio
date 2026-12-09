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
    print.className = unframed ? 'plain-screenshot' : 'hanging-print';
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

  board.querySelectorAll('.project-entry').forEach(entry => {
    const summary = entry.querySelector('summary');
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'card';
    card.setAttribute('aria-label', summary.getAttribute('aria-label'));
    card.append(...summary.children);
    entry.replaceWith(card);
    card.setAttribute('aria-haspopup', 'dialog');
    card.addEventListener('click', event => {
      event.preventDefault();
      heading.querySelector('h2').textContent = card.querySelector('h3').textContent;
      const cover = card.querySelector('img');
      const slides = [{ src: cover.getAttribute('src'), alt: cover.alt }, ...JSON.parse(entry.dataset.slides)];
      detail.replaceChildren(createPhotoLine(slides, entry.hasAttribute('data-unframed')), heading,
        entry.querySelector('.detailbody').cloneNode(true));
      showDialog();
    });
  });
  setupCardDragging(board);
  return dialog;
}
