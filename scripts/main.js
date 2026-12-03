setupSectionLinks();
const {
  projects,
  experiments,
  work,
  gallery,
  island,
  chat,
  project_dialog: dialogSettings,
} = JSON.parse(document.querySelector('#portfolio-data').textContent);
const projectDialog = setupProjectGrids(projects, experiments, work, gallery, dialogSettings);
const pirateChat = setupPirateChat(chat, island.pirates);
startIsland(
  projects.filter((project) => project.landmark),
  projectDialog,
  island,
  pirateChat,
  gallery,
);
