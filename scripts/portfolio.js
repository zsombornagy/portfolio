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

  const showDialog = setupProjectDialog(dialog, detail);
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

  function showImage(art, image) {
    for (const photo of art.querySelectorAll('img')) {
      photo.classList.toggle('current', photo === image);
      photo.setAttribute('aria-hidden', String(photo !== image));
    }
  }

  function nextPhoto(art) {
    const photos = [...art.querySelectorAll('img')].filter((image) => image.naturalWidth > 0);
    if (photos.length < 2) return;
    const current = photos.findIndex((image) => image.classList.contains('current'));
    showImage(art, photos[(current + 1) % photos.length]);
  }

  function artwork(project) {
    const art = document.createElement('div');
    art.className = 'art';
    art.dataset.project = project.name;
    const motif = document.createElement('span');
    motif.className = 'motif';
    motif.textContent = project.motif;
    motif.setAttribute('aria-hidden', 'true');
    art.append(motif);

    for (const photo of project.images) {
      const image = new Image();
      image.alt = photo.alt;
      image.draggable = false;
      image.setAttribute('aria-hidden', 'true');
      image.loading = 'lazy';
      image.addEventListener('load', () => {
        if (!art.querySelector('.current') || image === art.querySelector('img')) {
          showImage(art, image);
          motif.hidden = true;
        }
      });
      image.addEventListener('error', () => image.remove());
      image.src = photo.src;
      art.append(image);
    }
    return art;
  }

  if (projects.some((project) => project.images.length > 1)) {
    // Query the mounted cards so filtering or closing a project releases its gallery.
    window.setInterval(() => {
      if (document.hidden || reducedMotion.matches) return;
      const selector = dialog.open ? '#detail .art' : '#projects .art';
      for (const art of document.querySelectorAll(selector)) {
        nextPhoto(art);
      }
    }, 5000);
  }

  function openProject(project) {
    detail.querySelector('.art')?.remove();
    detail.prepend(artwork(project));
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
    link.textContent =
      project.url === groPlayUrl ? 'Browse Gro Play’s games' : 'Visit project website';
    showDialog();
  }

  function visitProject(project) {
    if (!visitedProjects.has(project.name)) {
      visitedProjects.add(project.name);
      try {
        localStorage.setItem(progressKey, JSON.stringify([...visitedProjects]));
      } catch {
        // The current session still tracks progress.
      }
      document.dispatchEvent(new Event('projectvisited'));
    }
    openProject(project);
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

  return { visitedProjects, visitProject, dialog };
}
