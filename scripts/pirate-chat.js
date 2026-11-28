function setupPirateChat(copy, pirates) {
  const dialog = document.querySelector('#pirate-chat');
  const talkButton = document.querySelector('#talk-to-pirate');
  const name = dialog.querySelector('h2');
  const log = dialog.querySelector('[role="log"]');
  const form = dialog.querySelector('form');
  const input = form.querySelector('input');
  const send = form.querySelector('button');
  const status = form.querySelector('[role="status"]');
  let history = [];
  let greeting;
  let pending = null;

  function line(speaker, text) {
    const row = document.createElement('p');
    const label = document.createElement('strong');
    label.textContent = speaker;
    row.append(label, document.createTextNode(text));
    log.append(row);
    log.scrollTop = log.scrollHeight;
    return row;
  }

  function open(pirate) {
    if (dialog.open) return;
    pending?.abort();
    pending = null;
    name.textContent = pirate;
    history = [];
    log.replaceChildren();
    input.value = '';
    input.readOnly = false;
    input.disabled = location.protocol === 'file:';
    send.disabled = input.disabled;
    status.textContent = input.disabled ? copy.preview : '';
    greeting = copy.greetings[Math.floor(Math.random() * copy.greetings.length)];
    line(pirate, greeting);
    dialog.showModal();
    if (!input.disabled) input.focus();
  }

  talkButton.addEventListener('click', () => open(pirates[Math.floor(Math.random() * pirates.length)].name));
  talkButton.hidden = pirates.length === 0;
  dialog.querySelector('.close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => {
    if (dialog.open) return;
    pending?.abort();
    pending = null;
  });
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const message = input.value.trim();
    if (!message || pending || input.disabled) return;
    const controller = new AbortController();
    pending = controller;
    const row = line(copy.player, message);
    input.value = '';
    input.readOnly = true;
    send.disabled = true;
    status.textContent = copy.waiting;
    const timeout = setTimeout(() => controller.abort(), 30000);
    try {
      const response = await fetch('/api/pirate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pirate: name.textContent, greeting, message, history }),
        signal: controller.signal,
      });
      if (!response.ok) throw new Error(String(response.status));
      const { reply } = await response.json();
      if (typeof reply !== 'string' || !reply.trim()) throw new Error();
      if (pending !== controller || !dialog.open) return;
      line(name.textContent, reply);
      history.push({ question: message, reply });
      history = history.slice(-4);
      status.textContent = '';
    } catch (error) {
      if (pending !== controller || !dialog.open) return;
      row.remove();
      input.value = message;
      status.textContent = error.message === '429' ? copy.busy : copy.unavailable;
    } finally {
      clearTimeout(timeout);
      if (pending === controller) {
        pending = null;
        input.readOnly = false;
        send.disabled = false;
      }
    }
  });
  return { open, dialog };
}
