function setupProjectGrids(projects, experiments, gallery, dialogSettings) {
  const board = document.querySelector('#project-board');
  const dialog = document.querySelector('#project-dialog');
  const detail = dialog.querySelector('#detail');
  const showDialog = setupProjectDialog(dialog, detail, dialogSettings);
  const heading = detail.querySelector('.project-heading');

  function enhanceGrid(id, entries) {
    document.querySelectorAll('#' + id + ' .project-entry').forEach((entry, index) => {
      const project = entries[index];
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
        heading.querySelector('h2').textContent = project.name;
        heading.querySelector('.kicker').textContent = project.label;
        detail.replaceChildren(heading, createProjectGallery(project, gallery),
          entry.querySelector('.detailbody').cloneNode(true));
        showDialog();
      });
    });
  }

  enhanceGrid('projects', projects);
  enhanceGrid('experiment-projects', experiments);
  setupCardDragging(board);
  return dialog;
}
