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
      const cover = document.createElement('div');
      cover.className = 'art';
      cover.append(card.querySelector('img').cloneNode());
      detail.replaceChildren(heading, cover,
        entry.querySelector('.detailbody').cloneNode(true));
      showDialog();
    });
  });
  setupCardDragging(board);
  return dialog;
}
