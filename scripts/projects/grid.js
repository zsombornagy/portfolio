function setupProjectGrid(projects, work, gallery, dialogSettings) {
  const grid = document.querySelector('#projects');
  const cardTemplate = document.querySelector('#project-card');
  const dialog = document.querySelector('#project-dialog');
  const detail = dialog.querySelector('#detail');

  const showDialog = setupProjectDialog(dialog, detail, dialogSettings);
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

  const cardGalleries = [];
  let detailGallery;

  function openProject(project) {
    detailGallery?.element.remove();
    detailGallery = createProjectGallery(project);
    detail.prepend(detailGallery.element);
    detail.querySelector('.kicker').textContent = project.label;
    detail.querySelector('h2').textContent = project.name;
    detail.querySelector('.project-role').textContent = project.role;
    detail.querySelector('.project-description').textContent = project.body;
    detail.querySelector('.tags').replaceChildren(
      ...project.tags.map((tag) => {
        const span = document.createElement('span');
        span.textContent = tag;
        return span;
      }),
    );
    const link = detail.querySelector('a');
    link.href = project.url;
    link.textContent = project.link_label ?? work.website_label;
    showDialog();
  }

  for (const project of projects) {
    const card = cardTemplate.content.firstElementChild.cloneNode(true);
    card.dataset.project = project.name;
    card.setAttribute('aria-label', work.card_label.replace('{name}', () => project.name));
    const cardGallery = createProjectGallery(project, { printed: true });
    cardGalleries.push(cardGallery);
    card.querySelector('.card-photo').append(cardGallery.element);
    card.querySelector('.kicker').textContent = project.label;
    card.querySelector('h3').textContent = project.name;
    card.querySelector('p').textContent = project.short;
    card.addEventListener('click', () => openProject(project));
    grid.append(card);
  }

  if (projects.some((project) => project.images.length > 1)) {
    window.setInterval(() => {
      if (document.hidden || reducedMotion.matches || grid.classList.contains('is-dragging')) return;
      if (dialog.open) {
        detailGallery?.advance();
      } else {
        for (const cardGallery of cardGalleries) cardGallery.advance();
      }
    }, gallery.interval_ms);
  }

  setupCardDragging(grid);
  return dialog;
}
