function setupProjectGrids(dialogSettings) {
  const board = document.querySelector('#project-board');
  const dialog = document.querySelector('#project-dialog');
  const detail = dialog.querySelector('#detail');
  const showDialog = setupProjectDialog(dialog, detail, dialogSettings);
  const heading = detail.querySelector('.project-heading');

  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let slideTimer;
  dialog.addEventListener('close', () => {
    if (!dialog.open) clearInterval(slideTimer);
  });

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
      const cover = document.createElement('div');
      cover.className = 'art';
      const image = card.querySelector('img').cloneNode();
      cover.append(image);
      detail.replaceChildren(heading, cover,
        entry.querySelector('.detailbody').cloneNode(true));
      showDialog();
      clearInterval(slideTimer);
      const slides = [{ src: image.getAttribute('src'), alt: image.alt }, ...JSON.parse(entry.dataset.slides)];
      let index = 0;
      if (slides.length > 1) {
        slideTimer = setInterval(() => {
          if (!dialog.open || document.hidden || reducedMotion.matches) return;
          index = (index + 1) % slides.length;
          image.alt = slides[index].alt;
          image.src = slides[index].src;
        }, 4000);
      }
    });
  });
  setupCardDragging(board);
  return dialog;
}
