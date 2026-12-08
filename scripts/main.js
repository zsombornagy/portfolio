setupSectionLinks();
const {
  projects,
  island,
  chat,
  project_dialog: dialogSettings,
} = JSON.parse(document.querySelector('#portfolio-data').textContent);
const projectDialog = setupProjectGrids(dialogSettings);
const pirateChat = setupPirateChat(chat, island.pirates);
startIsland(
  projects,
  projectDialog,
  island,
  pirateChat,
);
