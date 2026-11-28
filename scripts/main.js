const {
  projects,
  work,
  gallery,
  island,
  chat,
  project_dialog: dialogSettings,
} = JSON.parse(document.querySelector('#portfolio-data').textContent);
const portfolio = createPortfolio(projects, work, gallery, dialogSettings);
const pirateChat = setupPirateChat(chat, island.pirates);
startIsland(
  projects.filter((project) => project.landmark),
  portfolio,
  island,
  pirateChat,
);
