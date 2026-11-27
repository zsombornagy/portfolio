const {
  projects,
  work,
  gallery,
  island,
  project_dialog: dialogSettings,
} = JSON.parse(document.querySelector('#portfolio-data').textContent);
const portfolio = createPortfolio(projects, work, gallery, dialogSettings);
startIsland(
  projects.filter((project) => project.landmark),
  portfolio,
  island,
);
