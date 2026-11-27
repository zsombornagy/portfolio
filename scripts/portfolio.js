function createPortfolio(projects) {
  const progressKey = 'zsombor-portfolio.project-visits.v1';
  const visitedProjects = new Set();
  try {
    const saved = JSON.parse(localStorage.getItem(progressKey) || '[]');
    if (Array.isArray(saved)) {
      for (const project of projects) {
        if (saved.includes(project.name)) visitedProjects.add(project.name);
      }
    }
  } catch {
    // Keep visits in memory when browser storage is unavailable.
  }

  const grid = document.querySelector('#projects');
  const cardTemplate = document.querySelector('#project-card');
  const filters = document.querySelector('.filters');
  const dialog = document.querySelector('dialog');
  const detail = dialog.querySelector('#detail');

  function artwork(project) {
    const art = document.createElement('div');
    art.className = 'art';
    art.dataset.project = project.name;
    const motif = document.createElement('span');
    motif.className = 'motif';
    motif.textContent = project.motif;
    motif.setAttribute('aria-hidden', 'true');
    art.append(motif);

    if (project.image) {
      const image = new Image();
      image.alt = project.alt;
      image.loading = 'lazy';
      image.addEventListener('load', () => {
        motif.hidden = true;
      });
      image.addEventListener('error', () => image.remove());
      image.src = project.image;
      art.append(image);
    }
    return art;
  }

  function openProject(project, newlyCompleted = false) {
    detail.querySelector('.art')?.remove();
    detail.prepend(artwork(project));
    detail.querySelector('.captain-award').hidden = !newlyCompleted;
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
    detail.querySelector('a').href = project.url;
    dialog.showModal();
  }

  function visitProject(project) {
    const firstVisit = !visitedProjects.has(project.name);
    if (firstVisit) {
      visitedProjects.add(project.name);
      try {
        localStorage.setItem(progressKey, JSON.stringify([...visitedProjects]));
      } catch {
        // The current session still tracks progress.
      }
      for (const card of grid.children) {
        if (card.dataset.project === project.name)
          card.querySelector('.visit-label').hidden = false;
      }
      document.dispatchEvent(new Event('projectvisited'));
    }
    openProject(project, firstVisit && visitedProjects.size === projects.length);
  }

  function filterProjects(type) {
    for (const button of filters.children) {
      button.setAttribute('aria-pressed', String(button.textContent === type));
    }
    grid.replaceChildren();
    for (const project of projects) {
      if (type !== 'All' && project.type !== type) continue;
      const card = cardTemplate.content.firstElementChild.cloneNode(true);
      card.dataset.project = project.name;
      card.setAttribute('aria-label', 'View ' + project.name);
      card.prepend(artwork(project));
      card.querySelector('.kicker').textContent = project.label;
      card.querySelector('h3').textContent = project.name;
      card.querySelector('p').textContent = project.short;
      card.querySelector('.visit-label').hidden = !visitedProjects.has(project.name);
      card.addEventListener('click', () => openProject(project));
      grid.append(card);
    }
  }

  for (const type of ['All', 'iOS', 'Games', 'VR', '3D']) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = type;
    button.addEventListener('click', () => filterProjects(type));
    filters.append(button);
  }
  filterProjects('All');

  dialog.querySelector('.close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (event) => {
    if (event.target !== dialog) return;
    const { left, right, top, bottom } = dialog.getBoundingClientRect();
    if (
      event.clientX < left ||
      event.clientX > right ||
      event.clientY < top ||
      event.clientY > bottom
    )
      dialog.close();
  });

  return { visitedProjects, visitProject, dialog };
}
