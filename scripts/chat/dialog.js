async function postPirateMessage(payload, controller, verification) {
  const timeout = setTimeout(() => controller.abort(), 30000);
  try {
    const response = await fetch('/api/pirate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...payload, verification }),
      signal: controller.signal,
    });
    const data = await response.json();
    if (response.status === 403 && data.code === 'verification_required' && !verification) return data;
    if (!response.ok) throw new Error(data.code || String(response.status));
    return data;
  } finally {
    clearTimeout(timeout);
  }
}

function setupPirateChat(copy, pirates) {
  const dialog = document.querySelector('#pirate-chat');
  const talkButton = document.querySelector('#talk-to-pirate');
  const name = dialog.querySelector('h2');
  const log = dialog.querySelector('[role="log"]');
  const form = dialog.querySelector('form');
  const input = form.querySelector('input');
  const send = form.querySelector('[type="submit"]');
  const choices = form.querySelector('.chat-suggestions');
  function pickChoices(suggestions = [], excluded = []) {
    const picked = suggestions.filter(label => !excluded.includes(label)).slice(0, 3);
    const pool = copy.starters.filter(label => !picked.includes(label) && !excluded.includes(label));
    while (pool.length && picked.length < 3) {
      const index = Math.floor(Math.random() * pool.length);
      picked.push(pool.splice(index, 1)[0]);
    }
    return picked;
  }

  function showChoices(labels) {
    choices.replaceChildren();
    for (const label of labels) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'secondary';
      button.textContent = label;
      button.addEventListener('click', () => submitMessage(label));
      choices.append(button);
    }
  }
  const status = form.querySelector('[role="status"]');
  let history = [];
  let greeting;
  let pending = null;
  let finishReveal = null;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

  function atLogBottom() {
    return log.scrollHeight - log.clientHeight - log.scrollTop <= 2;
  }

  function line(speaker, text) {
    const row = document.createElement('p');
    const label = document.createElement('strong');
    label.textContent = speaker;
    row.append(label, text);
    log.append(row);
    log.scrollTop = log.scrollHeight;
    return row;
  }

  function revealReply(reply, onComplete) {
    const delay = Number(copy.character_ms ?? 20);
    if (reducedMotion.matches || !Number.isFinite(delay) || delay <= 0) {
      line(name.textContent, reply);
      onComplete();
      return;
    }
    // Announce the complete line once while revealing its visible copy.
    const spoken = document.createElement('span');
    spoken.className = 'visually-hidden';
    spoken.textContent = reply;
    const visible = document.createElement('span');
    visible.setAttribute('aria-hidden', 'true');
    const content = document.createDocumentFragment();
    content.append(spoken, visible);
    line(name.textContent, content);

    const characters = typeof Intl.Segmenter === 'function'
      ? Array.from(new Intl.Segmenter().segment(reply), part => part.segment)
      : Array.from(reply);
    const start = performance.now();
    let count = 0;
    let frame;
    function draw(now) {
      const end = reducedMotion.matches ? characters.length :
        Math.min(characters.length, 1 + Math.floor((now - start) / delay));
      if (end > count) {
        const atBottom = atLogBottom();
        visible.append(characters.slice(count, end).join(''));
        count = end;
        if (atBottom) log.scrollTop = log.scrollHeight;
      }
      if (count < characters.length) frame = requestAnimationFrame(draw);
      else {
        finishReveal = null;
        onComplete();
      }
    }
    finishReveal = () => {
      cancelAnimationFrame(frame);
      visible.textContent = reply;
      finishReveal = null;
    };
    draw(start);
  }

  const viewport = window.visualViewport;
  let layoutFrame = 0;
  function fitViewport() {
    layoutFrame = 0;
    if (!viewport) return;
    const atBottom = atLogBottom();
    dialog.style.setProperty('--chat-top', Math.round(viewport.offsetTop) + 'px');
    dialog.style.setProperty('--chat-left', Math.round(viewport.offsetLeft) + 'px');
    dialog.style.setProperty('--chat-width', Math.round(viewport.width) + 'px');
    dialog.style.setProperty('--chat-height', Math.round(viewport.height) + 'px');
    if (atBottom) log.scrollTop = log.scrollHeight;
  }
  function scheduleFit() {
    // Safari can report the keyboard's pan and resize in separate events in the same frame.
    if (!layoutFrame) layoutFrame = requestAnimationFrame(fitViewport);
  }

  function stopConversation() {
    finishReveal?.();
    pending?.abort();
    pending = null;
  }

  function open(pirate) {
    if (dialog.open) return;
    stopConversation();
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
    choices.hidden = false;
    showChoices(input.disabled ? [] : pickChoices());
    dialog.showModal();
    fitViewport();
    viewport?.addEventListener('resize', scheduleFit);
    viewport?.addEventListener('scroll', scheduleFit);
    if (!input.disabled && matchMedia('(pointer: fine)').matches) input.focus({ preventScroll: true });
  }

  talkButton.addEventListener('click', () => open(pirates[Math.floor(Math.random() * pirates.length)].name));
  talkButton.hidden = pirates.length === 0;
  dialog.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !event.isComposing) event.preventDefault();
  });
  dialog.querySelector('.close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => {
    if (dialog.open) return;
    viewport?.removeEventListener('resize', scheduleFit);
    viewport?.removeEventListener('scroll', scheduleFit);
    cancelAnimationFrame(layoutFrame);
    layoutFrame = 0;
    stopConversation();
  });
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    submitMessage(input.value.trim());
  });
  async function submitMessage(message) {
    if (!message || pending || input.disabled) return;
    finishReveal?.();
    const controller = new AbortController();
    pending = controller;
    choices.hidden = true;
    const isCurrent = () => pending === controller && dialog.open;
    const row = line(copy.player, message);
    input.value = '';
    input.readOnly = true;
    send.disabled = true;
    status.textContent = copy.waiting;
    const payload = { pirate: name.textContent, greeting, message, history };
    try {
      let result = await postPirateMessage(payload, controller);
      if (result.code === 'verification_required') {
        if (!isCurrent()) return;
        status.textContent = copy.verifying;
        const token = await verifyPirateVisitor(result.sitekey, form.querySelector('.visitor-check'), controller.signal);
        if (!isCurrent()) return;
        status.textContent = copy.waiting;
        result = await postPirateMessage(payload, controller, token);
      }
      const { reply } = result;
      if (typeof reply !== 'string' || !reply.trim()) throw new Error();
      if (!isCurrent()) return;
      const previous = Array.from(choices.children, button => button.textContent);
      const next = pickChoices(result.suggestions, [...previous, message]);
      revealReply(reply, () => {
        const atBottom = atLogBottom();
        showChoices(next);
        choices.hidden = false;
        if (atBottom) log.scrollTop = log.scrollHeight;
      });
      history.push({ question: message, reply });
      history = history.slice(-4);
      status.textContent = '';
    } catch (error) {
      if (!isCurrent()) return;
      choices.hidden = false;
      row.remove();
      input.value = message;
      const notices = { '429': copy.busy, daily_limit: copy.daily_limit,
        verification_failed: copy.verification_failed, verification_required: copy.verification_failed };
      status.textContent = notices[error.message] ?? copy.unavailable;
    } finally {
      if (pending === controller) {
        pending = null;
        input.readOnly = false;
        send.disabled = false;
      }
    }
  }
  return { open, dialog };
}
